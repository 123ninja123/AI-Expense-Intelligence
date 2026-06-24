import os
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from backend.app.services.storage_service import storage_service
from backend.app.services.database_service import database_service
from backend.app.services.rapids_service import rapids_service
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Max file size limit: 5MB
MAX_FILE_SIZE = 5 * 1024 * 1024

@router.post("/upload")
async def upload_expenses(file: UploadFile = File(...)):
    """
    Validates CSV file size, structure, cleans and aggregates data using GPU (cuDF) or CPU (pandas),
    uploads to Cloud Storage or local cache, and records values in the database.
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only CSV files are supported."
        )

    # Read a chunk to inspect size/validate
    contents = await file.read()
    file_size = len(contents)
    
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {MAX_FILE_SIZE / (1024*1024)}MB."
        )
        
    # Reset file pointer for saving
    file.file.seek(0)
    
    # Save the file to storage first (Local storage dir or Google Cloud Storage)
    # Generate unique file name
    import uuid
    safe_filename = f"{uuid.uuid4()}_{file.filename}"
    
    try:
        storage_path = storage_service.save_file(file, safe_filename)
        local_path = storage_service.get_local_path(storage_path)
    except Exception as e:
        logger.error(f"Storage save error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to write file to storage: {str(e)}"
        )

    # Process and Clean via RAPIDS/pandas
    try:
        df_cleaned, perf_metrics = rapids_service.clean_and_validate(local_path)
    except ValueError as val_err:
        logger.warning(f"CSV Validation Failed: {val_err}")
        # Clean local temporary file if failed validation
        if os.path.exists(local_path) and "cache" in local_path:
            os.remove(local_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Processing failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error cleaning dataset: {str(e)}"
        )

    # Insert into Database (BigQuery/SQLite)
    try:
        rows_saved = database_service.save_expenses(df_cleaned)
    except Exception as e:
        logger.error(f"Database write failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to persist expenses in database: {str(e)}"
        )

    return {
        "message": "Expenses loaded successfully",
        "rows_processed": rows_saved,
        "storage_path": storage_path,
        "performance_metrics": perf_metrics
    }

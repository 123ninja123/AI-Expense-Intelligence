from fastapi import APIRouter
from backend.app.config import settings
from backend.app.services.rapids_service import rapids_service
from backend.app.services.database_service import database_service
from backend.app.services.storage_service import storage_service
from backend.app.services.gemini_service import gemini_service

router = APIRouter()

@router.get("/health")
def health_check():
    """
    Returns API health status along with diagnostic details about integrations.
    """
    return {
        "status": "healthy",
        "gpu_acceleration": {
            "available": rapids_service.is_gpu_available(),
            "enabled": settings.ENABLE_RAPIDS
        },
        "cloud_integrations": {
            "bigquery_enabled": settings.is_bigquery_enabled,
            "google_cloud_storage_enabled": settings.is_cloud_storage_enabled,
            "gemini_api_enabled": settings.is_gemini_enabled,
            "using_fallbacks": not (settings.is_bigquery_enabled and settings.is_cloud_storage_enabled)
        },
        "local_paths": {
            "db_path": settings.LOCAL_DB_PATH,
            "storage_dir": settings.LOCAL_STORAGE_DIR
        }
    }

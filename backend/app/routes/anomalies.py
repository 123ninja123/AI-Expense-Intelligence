from fastapi import APIRouter, HTTPException, status
from backend.app.services.database_service import database_service
from backend.app.services.ml_service import MlService
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/anomalies")
def get_expense_anomalies():
    """
    Runs Isolation Forest to identify anomalous spending entries.
    """
    try:
        df = database_service.get_expenses()
        anomalies = MlService.detect_anomalies(df)
        return {
            "anomaly_count": len(anomalies),
            "anomalies": anomalies
        }
    except Exception as e:
        logger.error(f"Anomaly detection error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to identify anomalies: {str(e)}"
        )

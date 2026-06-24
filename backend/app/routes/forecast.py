from fastapi import APIRouter, HTTPException, status
from backend.app.services.database_service import database_service
from backend.app.services.ml_service import MlService
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/forecast")
def get_spending_forecast():
    """
    Fits Linear Regression on monthly expenditures and returns spending forecasts.
    """
    try:
        df = database_service.get_expenses()
        forecast_result = MlService.forecast_spending(df)
        return forecast_result
    except Exception as e:
        logger.error(f"Forecasting error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate spending forecast: {str(e)}"
        )

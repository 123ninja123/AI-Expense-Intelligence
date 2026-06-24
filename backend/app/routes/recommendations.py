from fastapi import APIRouter, HTTPException, status
from backend.app.services.database_service import database_service
from backend.app.services.ml_service import MlService
from backend.app.services.gemini_service import gemini_service
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/recommendations")
def get_financial_recommendations():
    """
    Synthesizes financial data patterns and query Gemini (or rule-based fallback) for insights.
    """
    try:
        df = database_service.get_expenses()
        
        # Calculate ML insights to supply to advisory service
        savings_info = MlService.calculate_savings_score(df)
        anomalies = MlService.detect_anomalies(df)
        
        recommendations = gemini_service.generate_financial_recommendations(
            df=df,
            savings_info=savings_info,
            anomalies=anomalies
        )
        
        return recommendations
        
    except Exception as e:
        logger.error(f"Failed to generate recommendations: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to compile AI insights: {str(e)}"
        )

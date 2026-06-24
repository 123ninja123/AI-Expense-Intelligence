import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config import settings
from backend.app.routes import health, upload, dashboard, forecast, anomalies, recommendations

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("backend.main")

app = FastAPI(
    title="AI Expense Intelligence API",
    description="REST API for AI-powered CSV financial intelligence processing, running RAPIDS (cuDF), and Vertex AI Gemini integrations.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints (No prefixes to match exact requirement specs)
app.include_router(health.router, tags=["Utility"])
app.include_router(upload.router, tags=["Data Pipeline"])
app.include_router(dashboard.router, tags=["Analytics"])
app.include_router(forecast.router, tags=["Machine Learning"])
app.include_router(anomalies.router, tags=["Machine Learning"])
app.include_router(recommendations.router, tags=["Generative AI"])

@app.on_event("startup")
def on_startup():
    logger.info("=========================================")
    logger.info("AI Expense Intelligence API is starting...")
    logger.info(f"Environment: {settings.ENV}")
    logger.info(f"RAPIDS GPU Support: {settings.ENABLE_RAPIDS}")
    logger.info(f"Cloud Storage Enabled: {settings.is_cloud_storage_enabled}")
    logger.info(f"BigQuery Enabled: {settings.is_bigquery_enabled}")
    logger.info(f"Gemini API Enabled: {settings.is_gemini_enabled}")
    logger.info("=========================================")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "backend.app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=(settings.ENV == "development")
    )

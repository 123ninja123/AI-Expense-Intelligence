import os
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator

class Settings(BaseSettings):
    ENV: str = "development"
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Google Cloud Settings
    GCP_PROJECT_ID: Optional[str] = None
    GCP_SERVICE_ACCOUNT_JSON: Optional[str] = None
    GCS_BUCKET_NAME: Optional[str] = None
    BQ_DATASET_NAME: Optional[str] = None
    BQ_TABLE_NAME: str = "expenses"

    # Gemini Settings
    GEMINI_API_KEY: Optional[str] = None

    # Local Fallback Settings
    LOCAL_STORAGE_DIR: str = "./data/storage"
    LOCAL_DB_PATH: str = "./data/expenses.db"

    # Performance Settings
    ENABLE_RAPIDS: bool = True

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def is_cloud_storage_enabled(self) -> bool:
        return bool(self.GCS_BUCKET_NAME)

    @property
    def is_bigquery_enabled(self) -> bool:
        return bool(self.GCP_PROJECT_ID and self.BQ_DATASET_NAME)

    @property
    def is_gemini_enabled(self) -> bool:
        return bool(self.GEMINI_API_KEY)

settings = Settings()

# Ensure local directories exist if running in fallback mode
os.makedirs(settings.LOCAL_STORAGE_DIR, exist_ok=True)
os.makedirs(os.path.dirname(settings.LOCAL_DB_PATH), exist_ok=True)

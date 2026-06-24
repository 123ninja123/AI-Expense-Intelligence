import os
import shutil
import logging
from typing import Optional
from fastapi import UploadFile
from backend.app.config import settings

logger = logging.getLogger(__name__)

# Try to import Google Cloud Storage client
try:
    from google.cloud import storage
    GCS_CLIENT_AVAILABLE = True
except ImportError:
    GCS_CLIENT_AVAILABLE = False
    logger.warning("google-cloud-storage not installed or not importable. Running GCS in mocked local fallback mode.")

class StorageService:
    def __init__(self):
        self.bucket_name = settings.GCS_BUCKET_NAME
        self.local_dir = settings.LOCAL_STORAGE_DIR
        self.client: Optional[storage.Client] = None
        
        if settings.is_cloud_storage_enabled and GCS_CLIENT_AVAILABLE:
            try:
                # If credentials JSON path is explicitly configured
                if settings.GCP_SERVICE_ACCOUNT_JSON and os.path.exists(settings.GCP_SERVICE_ACCOUNT_JSON):
                    self.client = storage.Client.from_service_account_json(settings.GCP_SERVICE_ACCOUNT_JSON)
                else:
                    self.client = storage.Client()
                logger.info(f"Initialized Google Cloud Storage client for bucket: {self.bucket_name}")
            except Exception as e:
                logger.error(f"Failed to initialize GCS client: {e}. Falling back to local storage.")
                self.client = None

    def save_file(self, file: UploadFile, filename: str) -> str:
        """
        Saves the file either to Google Cloud Storage (if enabled) or to the local filesystem.
        Returns the storage path or URL.
        """
        # Save local copy first for pandas/cuDF consumption
        local_path = os.path.join(self.local_dir, filename)
        with open(local_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Reset file pointer just in case
        file.file.seek(0)
        
        if self.client and self.bucket_name:
            try:
                bucket = self.client.bucket(self.bucket_name)
                blob = bucket.blob(filename)
                # Upload the file
                blob.upload_from_filename(local_path)
                logger.info(f"Uploaded {filename} to GCS bucket {self.bucket_name}")
                return f"gs://{self.bucket_name}/{filename}"
            except Exception as e:
                logger.error(f"GCS Upload failed: {e}. File is saved locally at: {local_path}")
                return local_path
        else:
            logger.info(f"Local storage used. Saved file to: {local_path}")
            return local_path

    def get_local_path(self, storage_path: str) -> str:
        """
        Resolves the storage path to a local file path.
        If it's a gs:// URL and client is available, it downloads the file to local cache.
        """
        if storage_path.startswith("gs://"):
            filename = storage_path.split("/")[-1]
            local_cache_path = os.path.join(self.local_dir, f"cache_{filename}")
            
            if os.path.exists(local_cache_path):
                return local_cache_path
                
            if self.client and self.bucket_name:
                try:
                    bucket = self.client.bucket(self.bucket_name)
                    blob = bucket.blob(filename)
                    blob.download_to_filename(local_cache_path)
                    return local_cache_path
                except Exception as e:
                    logger.error(f"Failed to download from GCS: {e}")
                    raise e
            else:
                # Fallback: look for the raw file locally
                raw_local = os.path.join(self.local_dir, filename)
                if os.path.exists(raw_local):
                    return raw_local
                raise FileNotFoundError(f"Cloud storage was referenced but credentials/connection failed, and local file does not exist: {filename}")
        
        return storage_path
storage_service = StorageService()

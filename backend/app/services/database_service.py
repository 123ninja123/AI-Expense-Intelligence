import os
import sqlite3
import logging
from typing import Optional
import pandas as pd
from backend.app.config import settings

logger = logging.getLogger(__name__)

try:
    from google.cloud import bigquery
    BQ_CLIENT_AVAILABLE = True
except ImportError:
    BQ_CLIENT_AVAILABLE = False
    logger.warning("google-cloud-bigquery not installed or not importable. Running BigQuery in mocked local fallback mode.")

class DatabaseService:
    def __init__(self):
        self.project_id = settings.GCP_PROJECT_ID
        self.dataset_id = settings.BQ_DATASET_NAME
        self.table_name = settings.BQ_TABLE_NAME
        self.local_db_path = settings.LOCAL_DB_PATH
        self.client: Optional[bigquery.Client] = None
        
        # Initialize SQLite schema
        self._init_sqlite()
        
        if settings.is_bigquery_enabled and BQ_CLIENT_AVAILABLE:
            try:
                if settings.GCP_SERVICE_ACCOUNT_JSON and os.path.exists(settings.GCP_SERVICE_ACCOUNT_JSON):
                    self.client = bigquery.Client.from_service_account_json(settings.GCP_SERVICE_ACCOUNT_JSON)
                else:
                    self.client = bigquery.Client(project=self.project_id)
                logger.info(f"Initialized Google BigQuery client for dataset: {self.dataset_id}")
                self._init_bigquery()
            except Exception as e:
                logger.error(f"Failed to initialize BigQuery client: {e}. Falling back to SQLite.")
                self.client = None

    def _init_sqlite(self):
        """Creates the local SQLite table if it doesn't exist."""
        conn = sqlite3.connect(self.local_db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT NOT NULL,
                category TEXT NOT NULL,
                amount REAL NOT NULL,
                description TEXT
            )
        """)
        conn.commit()
        conn.close()

    def _init_bigquery(self):
        """Helper to ensure BigQuery dataset and table exist."""
        if not self.client:
            return
        try:
            dataset_ref = bigquery.DatasetReference(self.project_id, self.dataset_id)
            try:
                self.client.get_dataset(dataset_ref)
                logger.info(f"Dataset {self.dataset_id} already exists.")
            except Exception:
                dataset = bigquery.Dataset(dataset_ref)
                dataset.location = "US"
                self.client.create_dataset(dataset, timeout=30)
                logger.info(f"Created dataset {self.dataset_id}.")

            table_ref = dataset_ref.table(self.table_name)
            schema = [
                bigquery.SchemaField("date", "TIMESTAMP", mode="REQUIRED"),
                bigquery.SchemaField("category", "STRING", mode="REQUIRED"),
                bigquery.SchemaField("amount", "FLOAT", mode="REQUIRED"),
                bigquery.SchemaField("description", "STRING", mode="NULLABLE"),
            ]
            try:
                self.client.get_table(table_ref)
                logger.info(f"Table {self.table_name} already exists.")
            except Exception:
                table = bigquery.Table(table_ref, schema=schema)
                self.client.create_table(table)
                logger.info(f"Created table {self.table_name}.")
        except Exception as e:
            logger.error(f"Error initializing BigQuery dataset/table: {e}. Falling back to SQLite for writes.")
            self.client = None

    def save_expenses(self, df: pd.DataFrame) -> int:
        """
        Saves clean expenses dataframe to BigQuery (if enabled) and/or SQLite (local storage fallback).
        Returns number of rows saved.
        """
        # Ensure column format matches
        db_df = df[['date', 'category', 'amount', 'description']].copy()
        
        # Convert date to string format for SQLite, Keep Timestamp for BQ
        sqlite_df = db_df.copy()
        sqlite_df['date'] = sqlite_df['date'].dt.strftime('%Y-%m-%d %H:%M:%S')

        rows_written = 0
        
        # 1. Write to SQLite (always write locally for offline resilience and fast queries)
        try:
            conn = sqlite3.connect(self.local_db_path)
            sqlite_df.to_sql("expenses", conn, if_exists="append", index=False)
            conn.commit()
            conn.close()
            rows_written = len(sqlite_df)
            logger.info(f"Saved {rows_written} rows to SQLite database at {self.local_db_path}")
        except Exception as e:
            logger.error(f"Error saving to SQLite: {e}")
            raise e

        # 2. Write to BigQuery if enabled
        if self.client and self.dataset_id:
            try:
                table_ref = bigquery.TableReference(
                    bigquery.DatasetReference(self.project_id, self.dataset_id),
                    self.table_name
                )
                job_config = bigquery.LoadJobConfig(
                    write_disposition="WRITE_APPEND",
                )
                # BQ client expects Datetime objects for TIMESTAMP columns
                bq_df = db_df.copy()
                bq_df['date'] = pd.to_datetime(bq_df['date'])
                
                job = self.client.load_table_from_dataframe(bq_df, table_ref, job_config=job_config)
                job.result() # Wait for job to complete
                logger.info(f"Uploaded {len(bq_df)} rows to BigQuery table {self.table_name}")
            except Exception as e:
                logger.error(f"Error saving to BigQuery: {e}. SQLite copy is active.")
                
        return rows_written

    def get_expenses(self) -> pd.DataFrame:
        """
        Loads all expenses from database.
        Queries BigQuery if enabled, or falls back to SQLite.
        """
        # We check BigQuery first, but SQLite is a local clone. To keep things fast and offline-resilient,
        # we will fetch from local SQLite unless local SQLite is empty and BigQuery is enabled.
        try:
            conn = sqlite3.connect(self.local_db_path)
            df = pd.read_sql("SELECT date, category, amount, description FROM expenses", conn)
            conn.close()
            
            if not df.empty:
                df['date'] = pd.to_datetime(df['date'])
                return df
        except Exception as e:
            logger.error(f"Error reading from SQLite: {e}")

        # BigQuery fallback
        if self.client and self.dataset_id:
            try:
                query = f"SELECT date, category, amount, description FROM `{self.project_id}.{self.dataset_id}.{self.table_name}`"
                query_job = self.client.query(query)
                df = query_job.to_dataframe()
                df['date'] = pd.to_datetime(df['date'])
                logger.info("Loaded expenses from BigQuery.")
                return df
            except Exception as e:
                logger.error(f"Error querying BigQuery: {e}")
                
        return pd.DataFrame(columns=['date', 'category', 'amount', 'description'])

    def clear_expenses(self) -> bool:
        """Clears all expenses from the active local database."""
        try:
            conn = sqlite3.connect(self.local_db_path)
            cursor = conn.cursor()
            cursor.execute("DELETE FROM expenses")
            conn.commit()
            conn.close()
            logger.info("Cleared all rows from SQLite database.")
            
            # Optionally delete from BigQuery table if client exists
            if self.client and self.dataset_id:
                try:
                    query = f"DELETE FROM `{self.project_id}.{self.dataset_id}.{self.table_name}` WHERE 1=1"
                    self.client.query(query).result()
                    logger.info("Cleared all rows from BigQuery table.")
                except Exception as e:
                    logger.error(f"Failed to clear BigQuery table: {e}")
            return True
        except Exception as e:
            logger.error(f"Failed to clear SQLite: {e}")
            return False

database_service = DatabaseService()

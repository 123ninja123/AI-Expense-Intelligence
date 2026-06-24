import os
import pytest
from fastapi.testclient import TestClient
import pandas as pd
from backend.app.main import app
from backend.app.services.database_service import database_service

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_and_teardown():
    # Make sure we start with a clean test database environment
    database_service.clear_expenses()
    yield
    # Cleanup after tests
    database_service.clear_expenses()

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "gpu_acceleration" in data
    assert "cloud_integrations" in data

def test_upload_invalid_file_format():
    # Send a text file instead of CSV
    files = {"file": ("test.txt", b"some dummy data", "text/plain")}
    response = client.post("/upload", files=files)
    assert response.status_code == 400
    assert "Only CSV files are supported" in response.json()["detail"]

def test_upload_missing_columns():
    # Send a CSV missing the required "date" column
    csv_data = b"category,amount,description\nFood,25.50,Lunch at diner\n"
    files = {"file": ("test.csv", csv_data, "text/csv")}
    response = client.post("/upload", files=files)
    assert response.status_code == 400
    assert "missing required columns" in response.json()["detail"]

def test_successful_ingestion_and_analytics():
    # 1. Upload valid CSV
    csv_data = (
        "date,category,amount,description\n"
        "2026-06-01,Food,20.00,Starbucks Coffee\n"
        "2026-06-02,Transport,15.50,Uber ride\n"
        "2026-06-03,Food,950.00,Michelin Star catering\n"  # Anomaly
        "2026-06-04,Rent,1200.00,Monthly rent payment\n"
    )
    files = {"file": ("statement.csv", csv_data.encode("utf-8"), "text/csv")}
    
    response = client.post("/upload", files=files)
    assert response.status_code == 200
    res_data = response.json()
    assert res_data["rows_processed"] == 4
    assert "performance_metrics" in res_data

    # 2. Test Dashboard stats
    dash_response = client.get("/dashboard")
    assert dash_response.status_code == 200
    dash_data = dash_response.json()
    assert dash_data["total_spending"] == 2185.50
    assert dash_data["highest_expense"] == 1200.00
    assert dash_data["average_expense"] == 546.38  # (20 + 15.50 + 950 + 1200) / 4
    assert len(dash_data["category_summary"]) == 3  # Food, Transport, Rent
    assert len(dash_data["recent_transactions"]) == 4

    # 3. Test Forecast endpoint
    forecast_response = client.get("/forecast")
    assert forecast_response.status_code == 200
    forecast_data = forecast_response.json()
    assert "predicted_next_month" in forecast_data
    assert forecast_data["confidence"] != ""

    # 4. Test Anomalies endpoint (should find the $950 food catering charge)
    # Note: Isolation Forest needs at least 5 rows to calculate, let's upload 3 more rows to trigger IF
    extra_csv_data = (
        "date,category,amount,description\n"
        "2026-06-05,Food,12.00,Snacks\n"
        "2026-06-06,Transport,8.50,Bus fare\n"
        "2026-06-07,Utilities,110.00,Electricity\n"
    )
    files_extra = {"file": ("statement_extra.csv", extra_csv_data.encode("utf-8"), "text/csv")}
    client.post("/upload", files=files_extra)

    anomaly_response = client.get("/anomalies")
    assert anomaly_response.status_code == 200
    anomaly_data = anomaly_response.json()
    assert anomaly_data["anomaly_count"] >= 1
    assert len(anomaly_data["anomalies"]) >= 1

    # 5. Test AI Recommendations endpoint
    rec_response = client.get("/recommendations")
    assert rec_response.status_code == 200
    rec_data = rec_response.json()
    assert "expense_summary" in rec_data
    assert len(rec_data["savings_tips"]) > 0
    assert "financial_health_score" in rec_data
    assert len(rec_data["risk_alerts"]) > 0

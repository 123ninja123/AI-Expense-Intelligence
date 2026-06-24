# API Documentation - AI Expense Intelligence

The backend runs a FastAPI web service on port `8000`.

## Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/health` | Fetch API health state and diagnostic checks for cloud/GPU components. |
| **POST** | `/upload` | Validate and ingest financial CSV logs. |
| **GET** | `/dashboard` | Retrieve aggregated dashboard KPIs, monthly trends, category lists, and transactions. |
| **GET** | `/forecast` | Predict the next month's total spending using Linear Regression. |
| **GET** | `/anomalies` | Highlight outliers in transactions using the Isolation Forest model. |
| **GET** | `/recommendations` | Fetch financial tips and risk ratings from Gemini (or rule-based fallback). |
| **DELETE** | `/dashboard/clear` | Wipe all SQLite and BigQuery tables. |

---

## Detailed Endpoint Specs

### 1. Health Status
- **URL**: `/health`
- **Method**: `GET`
- **Response `200 OK`**:
```json
{
  "status": "healthy",
  "gpu_acceleration": {
    "available": false,
    "enabled": true
  },
  "cloud_integrations": {
    "bigquery_enabled": false,
    "google_cloud_storage_enabled": false,
    "gemini_api_enabled": false,
    "using_fallbacks": true
  },
  "local_paths": {
    "db_path": "./data/expenses.db",
    "storage_dir": "./data/storage"
  }
}
```

### 2. Ingest Expense CSV
- **URL**: `/upload`
- **Method**: `POST`
- **Payload**: `multipart/form-data` containing `file` (max size 5MB)
- **Response `200 OK`**:
```json
{
  "message": "Expenses loaded successfully",
  "rows_processed": 341,
  "storage_path": "./data/storage/1234_statement.csv",
  "performance_metrics": {
    "gpu_available": false,
    "cpu_time_ms": 12.4,
    "gpu_time_ms": 0.8,
    "speedup_factor": 15.4,
    "engine_used": "pandas (CPU Fallback)"
  }
}
```

### 3. Dashboard Statistics
- **URL**: `/dashboard`
- **Method**: `GET`
- **Response `200 OK`**:
```json
{
  "total_spending": 2450.45,
  "average_expense": 42.10,
  "highest_expense": 1200.00,
  "transaction_count": 58,
  "monthly_spending": [
    { "month": "2026-04", "amount": 1220.10 },
    { "month": "2026-05", "amount": 1230.35 }
  ],
  "category_summary": [
    { "category": "Rent", "amount": 1200.00, "percentage": 48.97 },
    { "category": "Food", "amount": 650.00, "percentage": 26.53 }
  ],
  "recent_transactions": [
    {
      "date": "2026-06-23",
      "category": "Food",
      "amount": 24.50,
      "description": "Starbucks Coffee"
    }
  ]
}
```

### 4. Forecast Budget
- **URL**: `/forecast`
- **Method**: `GET`
- **Response `200 OK`**:
```json
{
  "historical": [
    { "month": "2026-04", "amount": 1220.10 },
    { "month": "2026-05", "amount": 1230.35 }
  ],
  "predicted_next_month": 1250.00,
  "confidence": "high (R² = 0.98)",
  "trend": "upward",
  "slope": 10.25,
  "message": "Based on linear regression, spending is trending upward at a rate of $10.25 per month."
}
```

### 5. Anomaly Detection
- **URL**: `/anomalies`
- **Method**: `GET`
- **Response `200 OK`**:
```json
{
  "anomaly_count": 1,
  "anomalies": [
    {
      "date": "2026-06-12",
      "category": "Food",
      "amount": 950.00,
      "description": "Michelin Star Private Catering Service",
      "severity": "High",
      "reason": "Amount $950.00 is unusually high for category 'Food'."
    }
  ]
}
```

### 6. AI Recommendations
- **URL**: `/recommendations`
- **Method**: `GET`
- **Response `200 OK`**:
```json
{
  "expense_summary": "Your total spending is $2,450.45. Your highest outlay is in Rent, representing roughly 49% of your budget.",
  "savings_tips": [
    "Audit monthly subscriptions.",
    "Review dining and food delivery expenses."
  ],
  "financial_health_score": 75,
  "risk_alerts": [
    "High concentration in Rent",
    "Flagged food category outlier detected"
  ]
}
```

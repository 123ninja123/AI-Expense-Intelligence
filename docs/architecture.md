# System Architecture - AI Expense Intelligence

This document details the system design, components, and data pipeline for the AI Expense Intelligence application.

## High-Level Architecture Diagram

```mermaid
graph TD
    %% Users
    User((User / Browser)) -->|Upload CSV| FE[React Frontend - Vite / Tailwind / Recharts]
    FE -->|API Requests| BE[FastAPI Backend - Uvicorn]
    
    %% Ingestion Pipeline
    subgraph Data Ingestion Pipeline
        BE -->|Check GPU Support| RAPIDS{RAPIDS cuDF?}
        RAPIDS -->|Yes - CUDA| GPU[GPU cleaning & aggregation]
        RAPIDS -->|No| CPU[Pandas CPU Fallback]
    end

    %% Storage & Database Layers
    subgraph Storage & Database Layers
        GPU & CPU -->|Upload file| Storage[Storage Router]
        Storage -->|Cloud Mode| GCS[(Google Cloud Storage)]
        Storage -->|Local Mode| LocalFS[(Local Filesystem - data/storage)]
        
        GPU & CPU -->|Save records| DB[Database Router]
        DB -->|Cloud Mode| BQ[(Google BigQuery)]
        DB -->|Local Mode| SQLite[(Local SQLite - data/expenses.db)]
    end

    %% Analytics & AI Processing
    subgraph Analytics & Prediction Engine
        SQLite & BQ -->|Read aggregated tables| ML[ML Service]
        ML -->|Isolation Forest| Anomaly[Anomaly Detection]
        ML -->|Linear Regression| Forecast[Budget Forecast]
        
        ML -->|Generate context payload| AI[Gemini Advisor Service]
        AI -->|Live API Key| Gemini[Google Vertex AI / Gemini API]
        AI -->|No Key Fallback| RuleEngine[Rule-based Insights Engine]
    end

    %% Output
    Anomaly & Forecast & Gemini & RuleEngine -->|Dashboard payload JSON| BE
    BE -->|API Response| FE
```

## Component Breakdown

1. **Frontend (React + Vite + Tailwind CSS)**: 
   - A single-page dashboard using Recharts for budget telemetry visualization.
   - Dual theme support (dark/light) with local storage memory.
   - Diagnostic status banner indicating if the backend is using Local or Cloud mode, and GPU or CPU runtimes.

2. **Backend (FastAPI + Python)**:
   - A REST API server implementing fast asynchronous route handlers.
   - Structured settings using Pydantic, pulling configurations from a central `.env` file.

3. **Ingestion & Acceleration**:
   - Dynamic GPU detection. If NVIDIA cuDF is present, dataset cleaning is computed on GPU threads.
   - Timing comparative measurements between Pandas and cuDF, displayed on the user's dashboard.

4. **Machine Learning**:
   - **Isolation Forest**: Fits an anomaly detection classifier on transaction volumes, categories, and weekday schedules. Outliers (anomalies) are flagged for verification.
   - **Linear Regression**: Bin historical transactions into monthly totals and trends a linear line equation to forecast next month's spending limits.

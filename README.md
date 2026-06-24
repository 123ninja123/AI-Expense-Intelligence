# AI Expense Intelligence

AI Expense Intelligence is a production-ready, data-driven intelligence tool designed to clean, store, and analyze financial transactions to help users make smarter budgeting decisions. 

It leverages **NVIDIA RAPIDS (cuDF)** for GPU-accelerated dataset loading and cleaning, mirrors records securely to **Google Cloud Storage (GCS)** and **BigQuery**, runs Machine Learning models for forecasts and anomaly filters, and queries **Google Gemini** for actionable financial insights.

---

## 🚀 Key Features

- **⚡ Dual Ingestion Engine**: Automatically runs cleaning and deduplication on GPU threads via **NVIDIA RAPIDS (cuDF)** when running on CUDA-enabled hosts, falling back to standard **pandas** otherwise. Measures execution times and graphs the speedup factor.
- **📈 Spend Forecasting**: Uses **Linear Regression** to bin transactions by month and project next month's spending run rates.
- **🛡️ Anomaly Detection**: Uses **Isolation Forest** algorithms to scan transaction frequencies and flag abnormal cash outlays.
- **🤖 Gemini Financial Advisor**: Feeds budget breakdowns to Gemini (Vertex AI / standard Gemini API) to generate savings checklists, executive summaries, and risk ratings.
- **🔄 Local Offline Resilience (Fallback Mode)**: Works instantly out-of-the-box using local SQLite databases, local folder caches, and smart local financial recommendation templates if GCP credentials are not supplied.
- **💻 Premium Dark Mode UI**: responsive glassmorphic dashboard built using React, Tailwind CSS, and Recharts.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite, React Router, Tailwind CSS, Recharts, Axios, Lucide Icons)
- **Backend**: Python (FastAPI, Uvicorn, scikit-learn, pandas, pydantic-settings)
- **Database & Storage**: Google BigQuery, Google Cloud Storage, SQLite (local fallback)
- **Generative AI**: Google Gemini API / Vertex AI SDK
- **GPU Acceleration**: NVIDIA RAPIDS (cuDF, cudf.pandas)
- **Deployment**: Docker, Docker Compose, Cloud Run

---

## 📂 Project Structure

```
AI-Expense-Intelligence/
├── backend/               # FastAPI python backend
│   ├── app/               # Server router and services logic
│   └── requirements.txt   # Python dependencies
├── frontend/              # React Vite client dashboard
│   ├── src/               # React components and pages
│   └── package.json       # JS dependencies
├── docs/                  # System design and deployment manuals
├── docker/                # Isolated docker compose assets
├── scripts/               # Utility scripts (sample data generators)
├── sample_data/           # Test statements ready for upload
├── docker-compose.yml     # Multi-container conductor
├── requirements.txt       # Unified requirements list
├── .env.example           # Variables template
└── README.md              # Project documentation
```

---

## 🏁 Quick Start (Run Locally)

### 1. Clone & Set Environment
Make sure you copy the example configuration:
```bash
cp .env.example .env
```
*(By default, leaving variables empty boots the application in **Local Fallback Mode** so it runs instantly without credentials!)*

### 2. Run with Docker Compose
Start both services in the background:
```bash
docker compose up --build
```

### 3. Generate Test Data & Upload
Run the script to generate realistic transactions:
```bash
python scripts/generate_sample_data.py
```
This writes a 6-month statement to `sample_data/sample_expenses.csv`.

Open the browser at [http://localhost:5173](http://localhost:5173), go to **Upload Data** and drop `sample_expenses.csv` to populate the dashboards!

---

## 📚 Detailed Documentation

Explore our supplementary manuals under `/docs`:
- 🛠️ [Installation & Deployment Guide](docs/deployment_guide.md)
- 📐 [Pipeline & Architecture Diagram](docs/architecture.md)
- 🔌 [FastAPI Rest Enpoints documentation](docs/api_docs.md)

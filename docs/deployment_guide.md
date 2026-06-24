# Deployment Guide - AI Expense Intelligence

This guide walks you through setting up, configuring, and deploying the AI Expense Intelligence application.

---

## 1. Local Deployment (Docker Compose)

The easiest way to run the full stack locally is with Docker Compose. This packages both the React UI and the FastAPI backend.

### Prerequisites
- Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Running
1. Configure your `.env` settings (copy from `.env.example`).
2. Run the compose up command:
   ```bash
   docker compose up --build
   ```
3. Open your browser:
   - **Frontend UI**: [http://localhost:5173](http://localhost:5173)
   - **Backend OpenAPI docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 2. Google Cloud Platform Setup

To unlock the production Cloud Storage and BigQuery features, follow these GCP configuration steps:

### A. Enable Cloud APIs
In the GCP Console, search for and enable:
- **Google Cloud Storage API**
- **Google BigQuery API**
- **Vertex AI API** (to run Gemini models under Vertex AI default credentials)

### B. Create Service Account & Keys
1. In the console, navigate to **IAM & Admin** > **Service Accounts**.
2. Click **Create Service Account**. Give it a descriptive name (e.g., `expense-intel-sa`).
3. Assign the following roles to the account:
   - **Storage Object Admin** (to upload and read CSV statements in GCS buckets)
   - **BigQuery Admin** (to construct and append data tables in BigQuery)
4. Click on the newly created Service Account, go to **Keys** tab, click **Add Key** > **Create New Key**, and select **JSON**.
5. Save the JSON key file inside the project directory (e.g. as `credentials-key.json`).

### C. Create Cloud Storage Bucket
1. Go to **Cloud Storage** > **Buckets** > **Create**.
2. Name it uniquely (e.g. `expense-intel-storage-xxx`).
3. Set the region and standard access controls, then click **Create**.

### D. Configure Environment Variables
Edit your `.env` file to reference these resources:
```ini
GCP_PROJECT_ID=your-project-id
GCP_SERVICE_ACCOUNT_JSON=./credentials-key.json
GCS_BUCKET_NAME=expense-intel-storage-xxx
BQ_DATASET_NAME=expense_intelligence_dataset
BQ_TABLE_NAME=expenses
GEMINI_API_KEY=your_gemini_api_key
```

---

## 3. Deploying to Google Cloud Run

To host the application online using Google Cloud Run:

### A. Deploy Backend API
1. Build and push the backend container to Google Artifact Registry:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/expense-backend ./backend
   ```
2. Deploy the container to Cloud Run, referencing your cloud environment variables:
   ```bash
   gcloud run deploy expense-backend \
     --image gcr.io/YOUR_PROJECT_ID/expense-backend \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars="ENV=production,GCP_PROJECT_ID=YOUR_PROJECT_ID,GCS_BUCKET_NAME=YOUR_BUCKET,BQ_DATASET_NAME=YOUR_DATASET"
   ```
3. Take note of the generated **Service URL** (e.g. `https://expense-backend-xxx.run.app`).

### B. Deploy Frontend
1. Open `frontend/src/pages/` files and configure the Axios base URL to point to your deployed backend URL.
2. Build and push the Nginx frontend container:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/expense-frontend ./frontend
   ```
3. Deploy to Cloud Run:
   ```bash
   gcloud run deploy expense-frontend \
     --image gcr.io/YOUR_PROJECT_ID/expense-frontend \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```
4. Access your live application at the frontend Service URL!

# PredictIQ AI — Deployment & Production Guide

This guide details the single-service Render Web Service deployment and local Docker containerization for **PredictIQ AI**.

---

## 1. Architecture Overview

PredictIQ AI is engineered as a unified single-service architecture:
- **Frontend:** React 18, TypeScript, Tailwind CSS, Recharts, and Three.js compiled to static production bundles in `frontend/dist/`.
- **Backend:** FastAPI (Python 3.12) which serves all REST API endpoints under `/api` and acts as the SPA static web server for all 15 React routes with wildcard fallback.
- **Benefits:** Zero cross-origin latency, no need for paid multi-tier hosting, and 100% compatible with Render Free Web Service tier (512MB RAM).

---

## 2. GitHub Repository Configuration

To push the codebase to your GitHub repository:

```powershell
# Navigate to project root
cd "c:\Users\Dell\OneDrive\Desktop\THIRANX PROJECT 2"

# Initialize git if not already present
git init

# Verify gitignore excludes node_modules and cache
git status

# Stage all project files
git add .

# Create initial commit
git commit -m "feat: complete PredictIQ AI predictive platform with 15 routes and 8 ML engines"

# Set main branch
git branch -M main

# Add remote origin
git remote add origin https://github.com/NARENKARTHICK1234/PredictIQ-AI.git

# Push to GitHub
git push -u origin main
```

---

## 3. Render Single Web Service Setup

Follow these exact steps to deploy PredictIQ AI on Render:

1. Sign in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** at the top right and select **Web Service**.
3. Connect your GitHub account and choose the repository `NARENKARTHICK1234/PredictIQ-AI`.
4. Configure the Web Service settings:
   - **Name:** `predictiq-ai`
   - **Region:** `Singapore` (or closest region)
   - **Branch:** `main`
   - **Root Directory:** Leave blank (root of repository)
   - **Runtime:** `Docker`
   - **Dockerfile Path:** `./Dockerfile`
   - **Docker Build Context:** `.`
   - **Instance Type:** `Free`
5. Click **Create Web Service**.

### Health Check Configuration
Render will automatically monitor:
- **Health Check Path:** `/api/health`
- Expected response: `{"status":"healthy","service":"PredictIQ AI","version":"1.0.0"}` with HTTP 200.

---

## 4. Alternative Native Python Build (Without Docker)

If you prefer deploying via native Python runtime instead of Docker:
- **Build Command:**
  ```bash
  pip install -r backend/requirements.txt && cd frontend && npm ci --legacy-peer-deps && npm run build && cd ..
  ```
- **Start Command:**
  ```bash
  uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
  ```
- **Environment Variables:**
  - `PYTHONPATH`: `.`
  - `PORT`: `10000`

---

## 5. Post-Deployment Verification Checklist

Once Render deploys your service, verify the following:
- [ ] Visit `https://<your-render-subdomain>.onrender.com/` — The 3D neural brain landing page loads.
- [ ] Visit `https://<your-render-subdomain>.onrender.com/api/health` — Returns status 200 healthy.
- [ ] Visit `https://<your-render-subdomain>.onrender.com/dashboard` — Overview KPI cards display 8 models and 10,050 records.
- [ ] Visit `https://<your-render-subdomain>.onrender.com/evaluation` — Confusion matrices and ROC curves render interactively.
- [ ] Visit `https://<your-render-subdomain>.onrender.com/prediction` — Submit an input record and verify on-demand prediction.
- [ ] Visit `https://<your-render-subdomain>.onrender.com/reports` — Generate and download a PDF analytical report.

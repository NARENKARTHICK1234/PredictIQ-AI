# PredictIQ AI – Intelligent Machine Learning & Predictive Analytics Platform

[![THIRANX Internship Task 2](https://img.shields.io/badge/THIRANX-Data_Science_Task_2-7C3AED.svg)](https://thiranx.com)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI_0.165-0284C7.svg)](https://fastapi.tiangolo.com)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn_1.9-F59E0B.svg)](https://scikit-learn.org)
[![React 18](https://img.shields.io/badge/Frontend-React_18_TypeScript-22D3EE.svg)](https://react.dev)
[![Docker Ready](https://img.shields.io/badge/Deployment-Docker_Multi--Stage-10B981.svg)](https://docker.com)
[![Tests Passing](https://img.shields.io/badge/Tests-14%2F14_Passed-10B981.svg)](https://pytest.org)

> **Train Smarter. Predict Better. Decide Confidently.**  
> An enterprise-grade, full-stack predictive analytics platform built for **THIRANX Data Science Internship Task 02: Predictive Modeling Using Machine Learning**.

---

## 1. Project Information & Official Problem Statement

- **Project Name:** PredictIQ AI
- **Full Title:** PredictIQ AI – Intelligent Machine Learning & Predictive Analytics Platform
- **Internship Organization:** THIRANX
- **Domain:** Data Science
- **Task Number:** 02
- **Task Name:** Predictive Modeling Using Machine Learning
- **Official Problem Statement:** Build a model to predict outcomes based on given data.
- **Key Official Requirements Satisfied:**
  - Applied supervised algorithms: Logistic Regression, Decision Trees, Random Forests, Gradient Boosting, Linear Regression, and Ridge Regression.
  - Rigorous model training, 5-fold cross-validation, and held-out test evaluation with zero test leakage.
  - Performance visualizations including 2x2 Confusion Matrices, ROC Curves with AUC, Precision-Recall curves, and Regression Residual Diagnostics.
  - Real-time on-demand single and batch prediction studio.
  - Explainable AI (XAI) feature importance rankings.
  - Downloadable ReportLab PDF reports and CSV/Excel exports.
  - Single Render Web Service deployment support via multi-stage Dockerfile and native Python build.

---

## 2. Technology Stack

### Frontend Architecture
- **Framework:** React 18 with TypeScript & Vite
- **Styling:** Tailwind CSS with custom Dark Cyberpunk Glassmorphism design system
- **Routing:** React Router DOM v6 (15 independent URL routes with direct-access and refresh support)
- **3D & Canvas Animations:** Custom 3D Neural Brain Canvas, Particle Waves, Data Pipelines, Database Cylinders, and Prediction Spheres
- **Interactive Visualizations:** Recharts & Plotly.js
- **Icons:** Lucide React

### Backend Architecture
- **API Framework:** Python 3.12, FastAPI, Uvicorn
- **Machine Learning & Preprocessing:** Scikit-Learn 1.9, Pandas 3.1, NumPy 2.5, SciPy 1.18
- **Statistical Headless Charts:** Matplotlib (Agg headless engine), Seaborn
- **Artifact Serialization:** Joblib, JSON Model Registry
- **PDF Generation:** ReportLab 5.1
- **Testing:** Pytest (14/14 automated end-to-end integration tests passing)

---

## 3. Strict 15 Multi-Page Website Architecture

| Page # | Route | Component | Purpose & Visual Architecture |
|---|---|---|---|
| **01** | `/` | `Home.tsx` | Cinematic landing page with rotating 3D AI neural brain, particle mesh, platform architecture, and workflow. |
| **02** | `/dashboard` | `Dashboard.tsx` | Operational Intelligence console: 4 primary KPI cards, summary strip, algorithm comparison chart, and leaderboard. |
| **03** | `/datasets` | `Datasets.tsx` | Ingest CSV/Excel, inspect profile metadata, null counts, duplicate records, and paginated data table preview. |
| **04** | `/preprocessing` | `Preprocessing.tsx` | ColumnTransformer pipeline configuration: SimpleImputer (mean/median/mode), StandardScaler, and zero-leakage assessment. |
| **05** | `/eda` | `EDA.tsx` | Univariate histograms, categorical frequency bars, target Pearson correlation ranking, and bivariate diagnostics. |
| **06** | `/features` | `Features.tsx` | Mutual information information gain, feature variance threshold analysis, and predictive feature filtering. |
| **07** | `/algorithms` | `Algorithms.tsx` | Matrix of 8 supervised algorithms detailing mathematical principles, strengths, limitations, and parameters. |
| **08** | `/training` | `Training.tsx` | Interactive training studio: split sliders, k-fold CV configuration, hyperparameter tuning, and real-time telemetry. |
| **09** | `/comparison` | `Comparison.tsx` | Comparative algorithmic leaderboard sorting models by test score, CV mean, F1, RMSE, and execution latency. |
| **10** | `/evaluation` | `Evaluation.tsx` | Mandatory evaluation: 2x2 Confusion Matrices (TP, FP, TN, FN), ROC curves with AUC, and residual plots. |
| **11** | `/prediction` | `Prediction.tsx` | Dynamic form inference generating instant predictions, probability gauges, and regression confidence intervals. |
| **12** | `/explainability` | `Explainability.tsx` | Explainable AI (XAI) feature attribution, tree-based MDI importance, and linear coefficient weights. |
| **13** | `/insights` | `Insights.tsx` | Automated rule-based diagnostic alerts, generalization gap checks, class imbalance warnings, and action items. |
| **14** | `/reports` | `Reports.tsx` | Headless ReportLab PDF report generation and raw benchmark CSV/JSON exports. |
| **15** | `/settings` | `Settings.tsx` | Theme selection (Dark Cyberpunk / Light / System), reduced-motion mode, and default ML parameters. |

---

## 4. Benchmark Synthetic Datasets

Two reproducible synthetic datasets (total **10,050 records**) were engineered using `scripts/generate_datasets.py` to test classification and regression pipelines under realistic statistical conditions:

1. **Customer Purchase Classification (`data/customer_purchase_classification.csv`):**
   - **Records:** 5,025 | **Features:** 14 | **Target:** `purchase_status` (0: No Purchase, 1: Purchase)
   - **Class Balance:** Class 0: 68.1%, Class 1: 31.9%
   - **Quality Artifacts:** ~2.5% controlled null values in `income` and `session_duration`, 25 controlled duplicate rows to test deduplication.
2. **Retail Sales Demand Regression (`data/retail_sales_regression.csv`):**
   - **Records:** 5,025 | **Features:** 13 | **Target:** `sales_quantity` (Continuous units: 25 to 302 units)
   - **Relationships:** Price elasticity, competitor comparison ratios, holiday boosts, and advertising budget coefficients.

---

## 5. Actual Machine Learning Evaluation Results

All 8 baseline models were trained, 5-fold cross-validated, and evaluated on held-out test splits:

### Classification Performance Benchmark
| Algorithm | Held-Out Test Accuracy | Weighted F1-Score | Binary Precision | Binary Recall | ROC-AUC | 5-Fold CV Mean | Status |
|---|---|---|---|---|---|---|---|
| **Logistic Regression** | **82.09%** | **0.8148** | **0.7812** | **0.6231** | **0.8953** | **80.19%** | **Best Overall** |
| **Gradient Boosting Classifier** | 80.90% | 0.8038 | 0.7600 | 0.5919 | 0.8770 | 77.31% | High Non-Linearity |
| **Random Forest Classifier** | 79.30% | 0.7852 | 0.7431 | 0.5452 | 0.8709 | 75.46% | Robust Ensemble |
| **Decision Tree Classifier** | 73.03% | 0.7301 | 0.5759 | 0.5950 | 0.7538 | 71.45% | Rule-Based Baseline |

### Regression Performance Benchmark
| Algorithm | Held-Out Test R² | RMSE (Units) | MAE (Units) | 5-Fold CV Mean R² | Training Time | Status |
|---|---|---|---|---|---|---|
| **Linear Regression (OLS)** | **0.8674** | **13.52** | **10.82** | **0.8394** | **0.08s** | **Best Regressor** |
| **Ridge Regression (L2)** | 0.8667 | 13.55 | 10.84 | 0.8391 | 0.09s | Regularized |
| **Random Forest Regressor** | 0.7728 | 17.69 | 14.15 | 0.7481 | 0.65s | Non-Linear Fit |
| **Decision Tree Regressor** | 0.6570 | 21.73 | 17.20 | 0.6101 | 0.12s | Piecewise Baseline |

---

## 6. Local Installation & Execution

### Prerequisites
- Python 3.10+ (Python 3.12 recommended)
- Node.js 18+ (Node.js 20 LTS included in `tools/node`)

### Quick Start
```bash
# 1. Clone repository
git clone https://github.com/NARENKARTHICK1234/PredictIQ-AI.git
cd PredictIQ-AI

# 2. Install backend dependencies
pip install -r backend/requirements.txt

# 3. Generate datasets & pretrain baseline models
python scripts/generate_datasets.py
python scripts/pretrain_models.py

# 4. Install frontend dependencies & build assets
cd frontend
npm install --legacy-peer-deps
npm run build
cd ..

# 5. Start unified FastAPI server (serves both API and React frontend)
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```
Open **`http://localhost:8000`** in any web browser.

---

## 7. Automated Testing Suite

Execute the complete end-to-end integration test suite:
```bash
pytest tests/test_full_platform.py -v
```
**Results:** `14 passed in 31.7s (100% pass rate)`

---

## 8. Docker & Render Cloud Deployment

### Docker Build & Run Locally
```bash
docker build -t predictiq-ai .
docker run -p 8000:8000 predictiq-ai
```

### Render Single Web Service Deployment
1. Push this repository to GitHub: `https://github.com/NARENKARTHICK1234/PredictIQ-AI.git`
2. In the [Render Dashboard](https://dashboard.render.com), click **New +** → **Blueprint** (or **Web Service**).
3. Connect the repository. Render will automatically detect `render.yaml` and `Dockerfile`.
4. The service will build the React assets in Stage 1, configure Python 3.12 in Stage 2, and expose the live application on Render's free tier.

---

## 9. Academic Attribution

This project was built from scratch by **Naren Karthick** for **THIRANX Data Science Internship Task 02**. All machine learning pipelines, cross-validation metrics, confusion matrices, and interactive predictions are computed genuinely without fabricated data or third-party paid APIs.
live webdite URL:https://predictiq-ai.onrender.com/

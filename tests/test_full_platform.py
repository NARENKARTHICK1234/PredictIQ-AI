"""
Comprehensive End-to-End Test Suite for PredictIQ AI
Tests all FastAPI REST endpoints, ML pipelines, evaluation metrics, predictions, reports, and SPA routing.
"""
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "PredictIQ AI" in data["service"]

def test_overview():
    res = client.get("/api/overview")
    assert res.status_code == 200
    data = res.json()
    assert data["total_records"] >= 10000
    assert data["models_trained"] >= 8
    assert data["best_accuracy"] is not None
    assert data["best_r2"] is not None

def test_datasets():
    res = client.get("/api/datasets")
    assert res.status_code == 200
    datasets = res.json()
    assert len(datasets) >= 2
    ids = [d["id"] for d in datasets]
    assert "customer_purchase_classification" in ids
    assert "retail_sales_regression" in ids

def test_dataset_profile_and_preview():
    # Profile
    res_prof = client.get("/api/datasets/customer_purchase_classification/profile")
    assert res_prof.status_code == 200
    prof = res_prof.json()
    assert prof["rows"] >= 5000
    assert prof["target_column"] == "purchase_status"
    assert len(prof["column_details"]) > 10

    # Preview
    res_prev = client.get("/api/datasets/customer_purchase_classification/preview?limit=10")
    assert res_prev.status_code == 200
    prev = res_prev.json()
    assert len(prev["rows"]) == 10
    assert "purchase_status" in prev["columns"]

def test_preprocessing_preview():
    payload = {
        "dataset_id": "customer_purchase_classification",
        "imputation_strategy_num": "mean",
        "imputation_strategy_cat": "most_frequent",
        "scaling_method": "standard",
        "remove_duplicates": True
    }
    res = client.post("/api/preprocessing/preview", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["missing_after"] == 0
    assert data["quality_score_after"] >= 95

def test_eda():
    res = client.get("/api/eda/customer_purchase_classification")
    assert res.status_code == 200
    data = res.json()
    assert "numeric_distributions" in data
    assert "target_correlations" in data

def test_features_analyze():
    payload = {
        "dataset_id": "customer_purchase_classification",
        "target_column": "purchase_status",
        "task_type": "classification"
    }
    res = client.post("/api/features/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "mutual_information" in data
    assert "variance_analysis" in data

def test_algorithms():
    res = client.get("/api/algorithms")
    assert res.status_code == 200
    data = res.json()
    assert len(data["classification"]) == 4
    assert len(data["regression"]) == 4

def test_models_and_evaluation():
    res = client.get("/api/models")
    assert res.status_code == 200
    models = res.json()
    assert len(models) >= 8

    # Find a classification model
    clf_mod = next(m for m in models if m["task_type"] == "classification")
    cm_res = client.get(f"/api/models/{clf_mod['id']}/confusion-matrix")
    assert cm_res.status_code == 200
    cm_data = cm_res.json()
    assert len(cm_data["confusion_matrix"]) == 2

    roc_res = client.get(f"/api/models/{clf_mod['id']}/roc-curve")
    assert roc_res.status_code == 200
    roc_data = roc_res.json()
    assert "roc_curve" in roc_data
    assert roc_data["roc_auc"] > 0.65

    # Find a regression model
    reg_mod = next(m for m in models if m["task_type"] == "regression")
    res_reg = client.get(f"/api/models/{reg_mod['id']}/residuals")
    assert res_reg.status_code == 200
    res_data = res_reg.json()
    assert "pred_vs_actual" in res_data
    assert res_data["rmse"] > 0

def test_single_and_batch_prediction():
    res_mods = client.get("/api/models")
    clf_mod = next(m for m in res_mods.json() if m["task_type"] == "classification")

    # Single prediction
    single_input = {
        "model_id": clf_mod["id"],
        "inputs": {
            "age": 42,
            "income": 75000,
            "customer_segment": "Gold",
            "website_visits": 12,
            "session_duration": 450,
            "pages_viewed": 15,
            "previous_purchases": 6,
            "average_order_value": 140.5,
            "days_since_last_purchase": 14,
            "marketing_channel": "Email",
            "device_type": "Desktop",
            "discount_offered": 20,
            "membership_status": "Premium"
        }
    }
    p_res = client.post("/api/predict", json=single_input)
    assert p_res.status_code == 200
    p_data = p_res.json()
    assert p_data["prediction"] in [0, 1]
    assert "probability" in p_data

    # Batch prediction
    batch_input = {
        "model_id": clf_mod["id"],
        "records": [single_input["inputs"], single_input["inputs"]]
    }
    b_res = client.post("/api/predict/batch", json=batch_input)
    assert b_res.status_code == 200
    b_data = b_res.json()
    assert len(b_data["predictions"]) == 2

def test_explainability():
    res_mods = client.get("/api/models")
    mod = res_mods.json()[0]
    res = client.post("/api/explain", json={"model_id": mod["id"]})
    assert res.status_code == 200
    exp = res.json()
    assert "feature_importances" in exp
    assert len(exp["feature_importances"]) > 0

def test_insights():
    res = client.get("/api/insights")
    assert res.status_code == 200
    insights = res.json()
    assert len(insights) > 0
    assert "recommendation" in insights[0]

def test_report_generation():
    res_mods = client.get("/api/models")
    mod = res_mods.json()[0]
    payload = {
        "report_type": "full_project",
        "model_id": mod["id"]
    }
    res = client.post("/api/reports/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "download_url" in data
    assert data["filename"].endswith(".pdf")

    # Test report download
    dl_res = client.get(data["download_url"])
    assert dl_res.status_code == 200
    assert dl_res.headers["content-type"] == "application/pdf"
    assert len(dl_res.content) > 1000

def test_spa_routes():
    # Test public and dashboard SPA routing
    for path in ["/", "/dashboard", "/datasets", "/preprocessing", "/eda", "/training", "/evaluation", "/prediction"]:
        res = client.get(path)
        assert res.status_code == 200
        assert "<!doctype html>" in res.text.lower()

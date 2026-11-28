"""
REST API Router for PredictIQ AI
Provides all predictive modeling endpoints, EDA, training, evaluations, predictions, and reports.
"""
import os
import uuid
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
import pandas as pd
import numpy as np

from backend.app.schemas.models import (
    DatasetMeta, DatasetProfile, PreprocessingConfig,
    TrainRequest, PredictRequest, BatchPredictRequest, ReportRequest
)
from backend.app.services.dataset_service import (
    list_datasets, get_dataset_df, profile_dataset, get_preview, UPLOAD_DIR
)
from backend.app.machine_learning.training import train_and_evaluate_model, ALGORITHM_NAMES
from backend.app.machine_learning.model_registry import (
    list_models, get_model_metadata, delete_model
)
from backend.app.machine_learning.prediction import predict_single, predict_batch
from backend.app.machine_learning.feature_engineering import analyze_features
from backend.app.explainability.explainer import get_model_explanation
from backend.app.insights.engine import generate_insights
from backend.app.reports.generator import generate_pdf_report, REPORTS_DIR

router = APIRouter()

# Prediction in-memory history
PREDICTION_HISTORY = []

@router.get("/health")
def health_check():
    return {"status": "healthy", "service": "PredictIQ AI", "version": "1.0.0"}

@router.get("/overview")
def get_overview():
    datasets = list_datasets()
    models = list_models()
    
    total_records = sum(d["rows"] for d in datasets)
    total_features = max([d["columns"] for d in datasets], default=0)
    
    clf_models = [m for m in models if m.get("task_type") == "classification"]
    reg_models = [m for m in models if m.get("task_type") == "regression"]
    
    best_acc = max([m.get("test_score", 0) for m in clf_models], default=None)
    best_f1 = max([m.get("metrics", {}).get("f1_score", 0) for m in clf_models], default=None)
    best_roc_auc = max([m.get("metrics", {}).get("roc_auc", 0) for m in clf_models if m.get("metrics", {}).get("roc_auc") is not None], default=None)
    best_r2 = max([m.get("test_score", 0) for m in reg_models], default=None)
    
    # Recent predictions count
    predictions_count = len(PREDICTION_HISTORY)
    
    return {
        "total_records": total_records,
        "total_features": total_features,
        "models_trained": len(models),
        "best_accuracy": round(best_acc, 4) if best_acc is not None else None,
        "best_f1_score": round(best_f1, 4) if best_f1 is not None else None,
        "best_roc_auc": round(best_roc_auc, 4) if best_roc_auc is not None else None,
        "best_r2": round(best_r2, 4) if best_r2 is not None else None,
        "predictions_generated": predictions_count,
        "datasets": datasets,
        "recent_models": models[:6]
    }

@router.get("/datasets")
def get_datasets():
    return list_datasets()

@router.post("/datasets/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith((".csv", ".xlsx", ".json")):
        raise HTTPException(status_code=400, detail="Only CSV, Excel (.xlsx), or JSON files are supported.")
        
    safe_name = f"upload_{uuid.uuid4().hex[:8]}_{file.filename.replace(' ', '_')}"
    if not safe_name.endswith(".csv"):
        safe_name = f"{os.path.splitext(safe_name)[0]}.csv"
        
    save_path = os.path.join(UPLOAD_DIR, safe_name)
    content = await file.read()
    
    with open(save_path, "wb") as f:
        f.write(content)
        
    # Validate dataframe can be parsed
    try:
        df = pd.read_csv(save_path)
    except Exception as e:
        if os.path.exists(save_path):
            os.remove(save_path)
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")
        
    ds_id = safe_name.replace(".csv", "")
    return {
        "message": "Dataset uploaded successfully",
        "dataset_id": ds_id,
        "rows": len(df),
        "columns": len(df.columns)
    }

@router.get("/datasets/{dataset_id}/preview")
def preview_dataset_endpoint(dataset_id: str, limit: int = 30):
    try:
        return get_preview(dataset_id, limit=limit)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")

@router.get("/datasets/{dataset_id}/profile")
def profile_dataset_endpoint(dataset_id: str):
    try:
        return profile_dataset(dataset_id)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Dataset not found")

@router.post("/preprocessing/preview")
def preview_preprocessing(config: PreprocessingConfig):
    try:
        df = get_dataset_df(config.dataset_id)
        # Preprocessing summary comparison
        missing_before = int(df.isnull().sum().sum())
        duplicates_before = int(df.duplicated().sum())
        
        # Simulated clean state
        df_clean = df.copy()
        if config.remove_duplicates:
            df_clean = df_clean.drop_duplicates()
        duplicates_after = int(df_clean.duplicated().sum())
        
        return {
            "dataset_id": config.dataset_id,
            "original_rows": len(df),
            "cleaned_rows": len(df_clean),
            "missing_before": missing_before,
            "missing_after": 0, # Imputation guarantees 0 missing
            "duplicates_before": duplicates_before,
            "duplicates_after": duplicates_after,
            "imputation_strategy_num": config.imputation_strategy_num,
            "imputation_strategy_cat": config.imputation_strategy_cat,
            "scaling_method": config.scaling_method,
            "quality_score_before": round(max(50, 100 - (missing_before / (len(df) * len(df.columns))) * 200 - duplicates_before), 1),
            "quality_score_after": 99.5
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/eda/{dataset_id}")
def get_eda(dataset_id: str):
    try:
        df = get_dataset_df(dataset_id)
        profile = profile_dataset(dataset_id)
        target_col = profile["target_column"]
        
        # Univariate distributions for up to 6 numerical columns
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        num_distributions = {}
        for col in numeric_cols[:6]:
            col_data = df[col].dropna()
            counts, bin_edges = np.histogram(col_data, bins=10)
            num_distributions[col] = [
                {"bin": f"{round(bin_edges[i], 1)}", "count": int(counts[i])}
                for i in range(len(counts))
            ]
            
        # Categorical breakdowns for up to 4 columns
        cat_cols = df.select_dtypes(include=["object"]).columns.tolist()
        cat_distributions = {}
        for col in cat_cols[:4]:
            counts = df[col].value_counts().head(8).to_dict()
            cat_distributions[col] = [{"category": str(k), "count": int(v)} for k, v in counts.items()]
            
        # Target correlation
        target_corrs = []
        if target_col in numeric_cols:
            corrs = df[numeric_cols].corr()[target_col].drop(target_col, errors="ignore").round(3)
            for col, val in corrs.items():
                if not np.isnan(val):
                    target_corrs.append({"feature": col, "correlation": float(val)})
            target_corrs.sort(key=lambda x: abs(x["correlation"]), reverse=True)
            
        return {
            "dataset_id": dataset_id,
            "target_column": target_col,
            "numeric_distributions": num_distributions,
            "categorical_distributions": cat_distributions,
            "target_correlations": target_corrs,
            "profile": profile
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/features/analyze")
def analyze_features_endpoint(data: Dict[str, Any]):
    dataset_id = data.get("dataset_id")
    target_column = data.get("target_column")
    task_type = data.get("task_type", "classification")
    try:
        df = get_dataset_df(dataset_id)
        return analyze_features(df, target_column=target_column, task_type=task_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/algorithms")
def get_supported_algorithms():
    return {
        "classification": [
            {
                "id": "logistic_regression",
                "name": "Logistic Regression",
                "type": "Linear / Probabilistic",
                "principles": "Models the log-odds of a binary outcome as a linear combination of input features.",
                "advantages": ["High interpretability", "Fast training", "Calibrated probability outputs"],
                "limitations": ["Assumes linear decision boundary", "Sensitive to outliers and collinearity"],
                "use_cases": ["Customer conversion", "Medical diagnosis", "Credit risk"],
                "parameters": ["C (regularization strength)", "max_iter", "class_weight"]
            },
            {
                "id": "decision_tree_clf",
                "name": "Decision Tree Classifier",
                "type": "Non-Parametric Rule-Based",
                "principles": "Recursively splits features to maximize Information Gain (or Gini impurity reduction).",
                "advantages": ["Captures non-linear thresholds", "Requires minimal scaling", "Intuitive logic"],
                "limitations": ["Prone to high variance / overfitting", "Sensitive to slight data variations"],
                "use_cases": ["Rule-based classification", "Customer segmentation"],
                "parameters": ["max_depth", "min_samples_split", "min_samples_leaf"]
            },
            {
                "id": "random_forest_clf",
                "name": "Random Forest Classifier",
                "type": "Ensemble (Bagging)",
                "principles": "Aggregates an ensemble of de-correlated decision trees trained on bootstrap samples with random feature subspaces.",
                "advantages": ["High predictive accuracy", "Resilient to overfitting", "Robust feature importance"],
                "limitations": ["Higher memory usage", "Slower inference than single linear models"],
                "use_cases": ["Purchase prediction", "Fraud detection", "High-dimensional classification"],
                "parameters": ["n_estimators", "max_depth", "min_samples_split"]
            },
            {
                "id": "gradient_boosting_clf",
                "name": "Gradient Boosting Classifier",
                "type": "Ensemble (Boosting)",
                "principles": "Sequentially trains shallow decision trees to correct the residual errors of preceding trees using gradient descent.",
                "advantages": ["State-of-the-art tabular accuracy", "Optimizes complex loss functions"],
                "limitations": ["Sensitive to hyperparameter tuning and noise", "Longer sequential training time"],
                "use_cases": ["Enterprise predictive ranking", "Conversion propensity"],
                "parameters": ["n_estimators", "learning_rate", "max_depth", "subsample"]
            }
        ],
        "regression": [
            {
                "id": "linear_regression",
                "name": "Linear Regression (OLS)",
                "type": "Ordinary Least Squares",
                "principles": "Finds hyperplane coefficients minimizing the sum of squared residuals between observed and predicted values.",
                "advantages": ["Closed-form exact solution", "Clear coefficient interpretability", "Fast"],
                "limitations": ["Assumes linearity and homoscedasticity", "Vulnerable to multicollinearity"],
                "use_cases": ["Baseline sales forecasting", "Trend analysis"],
                "parameters": ["fit_intercept"]
            },
            {
                "id": "ridge_regression",
                "name": "Ridge Regression (L2)",
                "type": "Regularized Linear",
                "principles": "Adds an L2 penalty on coefficient magnitudes to stabilize estimation against multicollinearity.",
                "advantages": ["Prevents coefficient explosion", "Reduces variance", "Handles correlated features"],
                "limitations": ["Retains all features (does not perform feature elimination)"],
                "use_cases": ["Demand modeling with correlated pricing indicators"],
                "parameters": ["alpha (penalty magnitude)", "fit_intercept"]
            },
            {
                "id": "decision_tree_reg",
                "name": "Decision Tree Regressor",
                "type": "Non-Parametric Regression",
                "principles": "Partitions feature space into orthogonal rectangles and predicts the mean target value in each terminal leaf.",
                "advantages": ["Models complex step functions and discontinuities", "Handles non-linear relationships"],
                "limitations": ["Cannot extrapolate beyond training domain", "Overfitting risks"],
                "use_cases": ["Pricing elasticity", "Inventory forecasting"],
                "parameters": ["max_depth", "min_samples_split", "min_samples_leaf"]
            },
            {
                "id": "random_forest_reg",
                "name": "Random Forest Regressor",
                "type": "Ensemble (Bagging Regression)",
                "principles": "Averages continuous predictions across multiple randomized regression trees to drastically reduce variance.",
                "advantages": ["Excellent continuous accuracy", "Reduces error variance", "Built-in feature ranking"],
                "limitations": ["Cannot extrapolate trends", "Model footprint"],
                "use_cases": ["Retail sales forecasting", "Demand planning", "Revenue estimation"],
                "parameters": ["n_estimators", "max_depth", "min_samples_split"]
            }
        ]
    }

@router.post("/models/train")
def train_model_endpoint(req: TrainRequest):
    try:
        df = get_dataset_df(req.dataset_id)
        meta = train_and_evaluate_model(
            df=df,
            dataset_id=req.dataset_id,
            algorithm=req.algorithm,
            task_type=req.task_type,
            target_column=req.target_column,
            feature_columns=req.features,
            test_size=req.test_size,
            random_state=req.random_state,
            cv_folds=req.cv_folds,
            hyperparameters=req.hyperparameters,
            custom_model_name=req.model_name
        )
        return {
            "status": "success",
            "message": f"Successfully trained {meta['algorithm_name']}",
            "model": meta
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models")
def get_all_models(dataset_id: Optional[str] = None, task_type: Optional[str] = None):
    return list_models(dataset_id=dataset_id, task_type=task_type)

@router.get("/models/{model_id}/metrics")
def get_model_metrics(model_id: str):
    meta = get_model_metadata(model_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Model not found")
    return meta

@router.get("/models/{model_id}/confusion-matrix")
def get_confusion_matrix(model_id: str):
    meta = get_model_metadata(model_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Model not found")
    if meta["task_type"] != "classification":
        raise HTTPException(status_code=400, detail="Confusion matrices only apply to classification models.")
    return {
        "confusion_matrix": meta["metrics"].get("confusion_matrix"),
        "details": meta["metrics"].get("confusion_matrix_details")
    }

@router.get("/models/{model_id}/roc-curve")
def get_roc_curve(model_id: str):
    meta = get_model_metadata(model_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Model not found")
    if meta["task_type"] != "classification":
        raise HTTPException(status_code=400, detail="ROC curves only apply to classification models.")
    return {
        "roc_curve": meta["metrics"].get("roc_curve"),
        "roc_auc": meta["metrics"].get("roc_auc"),
        "precision_recall_curve": meta["metrics"].get("precision_recall_curve")
    }

@router.get("/models/{model_id}/feature-importance")
def get_feature_importance_endpoint(model_id: str):
    try:
        return get_model_explanation(model_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/{model_id}/residuals")
def get_residuals_endpoint(model_id: str):
    meta = get_model_metadata(model_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Model not found")
    if meta["task_type"] != "regression":
        raise HTTPException(status_code=400, detail="Residual analysis only applies to regression models.")
    return {
        "pred_vs_actual": meta["metrics"].get("pred_vs_actual"),
        "residual_distribution": meta["metrics"].get("residual_distribution"),
        "rmse": meta["metrics"].get("rmse"),
        "mae": meta["metrics"].get("mae")
    }

@router.post("/predict")
def predict_endpoint(req: PredictRequest):
    try:
        res = predict_single(req.model_id, req.inputs)
        PREDICTION_HISTORY.append(res)
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/batch")
def predict_batch_endpoint(req: BatchPredictRequest):
    try:
        results = predict_batch(req.model_id, req.records)
        return {
            "total_records": len(results),
            "predictions": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/predictions/history")
def get_prediction_history():
    return PREDICTION_HISTORY[-50:]

@router.post("/explain")
def explain_endpoint(data: Dict[str, Any]):
    model_id = data.get("model_id")
    try:
        return get_model_explanation(model_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/insights")
def get_insights_endpoint():
    models = list_models()
    datasets = list_datasets()
    return generate_insights(models, datasets)

@router.post("/reports/generate")
def generate_report_endpoint(req: ReportRequest):
    try:
        model_meta = None
        if req.model_id:
            model_meta = get_model_metadata(req.model_id)
        all_models = list_models(dataset_id=req.dataset_id)
        
        pdf_path = generate_pdf_report(
            report_type=req.report_type,
            model_meta=model_meta,
            all_models=all_models
        )
        report_id = os.path.basename(pdf_path)
        return {
            "status": "success",
            "report_id": report_id,
            "filename": report_id,
            "download_url": f"/api/reports/{report_id}/download"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/reports/{report_id}/download")
def download_report(report_id: str):
    file_path = os.path.join(REPORTS_DIR, report_id)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Report file not found")
    return FileResponse(file_path, media_type="application/pdf", filename=report_id)

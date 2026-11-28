"""
Prediction Service for PredictIQ AI
Executes single-record and batch predictions using fitted pipelines with input schema validation.
"""
from datetime import datetime
from typing import Dict, List, Any
import pandas as pd
import numpy as np

from backend.app.machine_learning.model_registry import load_model, get_model_metadata

def predict_single(model_id: str, input_data: Dict[str, Any]) -> Dict[str, Any]:
    meta = get_model_metadata(model_id)
    if not meta:
        raise ValueError(f"Model not found: {model_id}")
        
    pipeline = load_model(model_id)
    features = meta["features"]
    
    # Format input into a single-row DataFrame
    row_dict = {}
    for f in features:
        val = input_data.get(f)
        # Type coercion
        if f in meta.get("numeric_features", []):
            try:
                row_dict[f] = float(val) if val is not None and str(val).strip() != "" else np.nan
            except (ValueError, TypeError):
                row_dict[f] = np.nan
        else:
            row_dict[f] = str(val) if val is not None else np.nan
            
    df_input = pd.DataFrame([row_dict])
    pred = pipeline.predict(df_input)[0]
    
    prob_dict = None
    if meta["task_type"] == "classification" and hasattr(pipeline, "predict_proba"):
        try:
            probabilities = pipeline.predict_proba(df_input)[0]
            classes = pipeline.classes_
            prob_dict = {str(classes[i]): round(float(probabilities[i]), 4) for i in range(len(classes))}
        except Exception as e:
            print(f"Prediction probability error: {e}")
            
    # For regression, compute simple residual standard error bound if available
    confidence_interval = None
    if meta["task_type"] == "regression":
        pred_val = float(pred)
        rmse = meta.get("metrics", {}).get("rmse", 10.0)
        confidence_interval = {
            "lower_bound": round(max(0, pred_val - 1.96 * rmse), 2),
            "upper_bound": round(pred_val + 1.96 * rmse, 2)
        }
        prediction_output = round(pred_val, 2)
    else:
        prediction_output = int(pred) if isinstance(pred, (np.integer, int)) else str(pred)
        
    return {
        "prediction": prediction_output,
        "probability": prob_dict,
        "confidence_interval": confidence_interval,
        "model_id": model_id,
        "model_name": meta.get("name", model_id),
        "task_type": meta["task_type"],
        "target_column": meta["target_column"],
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

def predict_batch(model_id: str, records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    meta = get_model_metadata(model_id)
    if not meta:
        raise ValueError(f"Model not found: {model_id}")
        
    pipeline = load_model(model_id)
    features = meta["features"]
    
    clean_records = []
    for r in records:
        row = {}
        for f in features:
            val = r.get(f)
            if f in meta.get("numeric_features", []):
                try:
                    row[f] = float(val) if val is not None and str(val).strip() != "" else np.nan
                except (ValueError, TypeError):
                    row[f] = np.nan
            else:
                row[f] = str(val) if val is not None else np.nan
        clean_records.append(row)
        
    df_batch = pd.DataFrame(clean_records)
    preds = pipeline.predict(df_batch)
    
    probs = None
    if meta["task_type"] == "classification" and hasattr(pipeline, "predict_proba"):
        try:
            probs = pipeline.predict_proba(df_batch)
        except Exception:
            pass
            
    results = []
    for i in range(len(preds)):
        p = preds[i]
        res = {
            "index": i + 1,
            "prediction": int(p) if isinstance(p, (np.integer, int)) else (round(float(p), 2) if meta["task_type"] == "regression" else str(p))
        }
        if probs is not None:
            classes = pipeline.classes_
            res["probability"] = {str(classes[j]): round(float(probs[i][j]), 4) for j in range(len(classes))}
        results.append(res)
        
    return results

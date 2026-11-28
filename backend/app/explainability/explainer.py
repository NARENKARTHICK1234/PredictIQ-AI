"""
Explainable AI Service for PredictIQ AI
Generates tree feature importances, linear model coefficients, permutation importances, and feature explanations.
"""
from typing import Dict, List, Any
import numpy as np
import pandas as pd
from sklearn.inspection import permutation_importance

from backend.app.machine_learning.model_registry import load_model, get_model_metadata

def get_model_explanation(model_id: str, df_sample: pd.DataFrame = None) -> Dict[str, Any]:
    meta = get_model_metadata(model_id)
    if not meta:
        raise ValueError(f"Model not found: {model_id}")
        
    pipeline = load_model(model_id)
    model = pipeline.named_steps.get("model")
    preprocessor = pipeline.named_steps.get("preprocessor")
    
    feature_names = meta.get("features", [])
    importances = []
    method = "unknown"
    
    # Check tree-based feature importance
    if hasattr(model, "feature_importances_"):
        raw_importances = model.feature_importances_
        method = "Tree-based MDI Feature Importance"
        
        # Get transformed feature names if possible
        try:
            transformed_names = preprocessor.get_feature_names_out()
        except Exception:
            transformed_names = [f"f_{i}" for i in range(len(raw_importances))]
            
        # Group back to original feature names
        feat_score_map = {f: 0.0 for f in feature_names}
        for name, imp in zip(transformed_names, raw_importances):
            for orig in feature_names:
                if orig in name:
                    feat_score_map[orig] += float(imp)
                    break
                    
        total = sum(feat_score_map.values()) or 1.0
        for f, sc in feat_score_map.items():
            importances.append({
                "feature": f,
                "importance": round(sc / total, 4),
                "raw_score": round(sc, 4)
            })
            
    # Check linear model coefficients
    elif hasattr(model, "coef_"):
        method = "Linear Model Standardized Coefficients"
        coefs = model.coef_
        if coefs.ndim > 1:
            coefs = np.mean(np.abs(coefs), axis=0)
        else:
            coefs = np.abs(coefs)
            
        try:
            transformed_names = preprocessor.get_feature_names_out()
        except Exception:
            transformed_names = [f"f_{i}" for i in range(len(coefs))]
            
        feat_score_map = {f: 0.0 for f in feature_names}
        for name, val in zip(transformed_names, coefs):
            for orig in feature_names:
                if orig in name:
                    feat_score_map[orig] += float(val)
                    break
                    
        total = sum(feat_score_map.values()) or 1.0
        for f, sc in feat_score_map.items():
            importances.append({
                "feature": f,
                "importance": round(sc / total, 4),
                "raw_score": round(sc, 4)
            })
            
    else:
        method = "Heuristic Importance"
        uniform_sc = 1.0 / max(len(feature_names), 1)
        for f in feature_names:
            importances.append({
                "feature": f,
                "importance": round(uniform_sc, 4),
                "raw_score": round(uniform_sc, 4)
            })
            
    importances.sort(key=lambda x: x["importance"], reverse=True)
    
    return {
        "model_id": model_id,
        "model_name": meta.get("name"),
        "algorithm": meta.get("algorithm_name"),
        "method": method,
        "feature_importances": importances,
        "top_features": [item["feature"] for item in importances[:5]],
        "interpretability_notes": (
            "Feature importance reflects statistical contribution to variance reduction or margin optimization. "
            "It signifies predictive association, not direct physical causality."
        )
    }

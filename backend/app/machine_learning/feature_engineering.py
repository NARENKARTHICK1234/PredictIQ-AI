"""
Feature Engineering Analytics for PredictIQ AI
Analyzes correlation, variance, mutual information, and feature statistics.
"""
from typing import Dict, List, Any
import pandas as pd
import numpy as np
from sklearn.feature_selection import mutual_info_classif, mutual_info_regression

def analyze_features(df: pd.DataFrame, target_column: str, task_type: str = "classification") -> Dict[str, Any]:
    valid_df = df.dropna(subset=[target_column]).copy()
    excluded = {"customer_id", "observation_id", "date"}
    feature_cols = [c for c in valid_df.columns if c != target_column and c not in excluded]
    
    numeric_cols = valid_df[feature_cols].select_dtypes(include=[np.number]).columns.tolist()
    
    # 1. Correlation Matrix of numeric features
    corr_matrix = []
    if numeric_cols:
        target_in_corr = numeric_cols.copy()
        if target_column in valid_df.columns and pd.api.types.is_numeric_dtype(valid_df[target_column]):
            target_in_corr.append(target_column)
            
        corr_df = valid_df[target_in_corr].corr().round(3).fillna(0)
        corr_matrix = [
            {
                "feature": col,
                **{c: float(corr_df.loc[col, c]) for c in target_in_corr}
            }
            for col in target_in_corr
        ]
        
    # 2. Variance Analysis
    variance_list = []
    for col in numeric_cols:
        col_clean = valid_df[col].dropna()
        var = float(np.var(col_clean)) if len(col_clean) > 0 else 0.0
        std = float(np.std(col_clean)) if len(col_clean) > 0 else 0.0
        variance_list.append({
            "feature": col,
            "variance": round(var, 3),
            "std": round(std, 3),
            "is_low_variance": var < 0.01
        })
    variance_list.sort(key=lambda x: x["variance"], reverse=True)
    
    # 3. Mutual Information with target
    mi_list = []
    if numeric_cols and target_column in valid_df.columns:
        X_num = valid_df[numeric_cols].fillna(valid_df[numeric_cols].mean())
        y_val = valid_df[target_column]
        try:
            if task_type == "classification":
                mi_scores = mutual_info_classif(X_num, y_val, random_state=42)
            else:
                mi_scores = mutual_info_regression(X_num, y_val, random_state=42)
            for i, col in enumerate(numeric_cols):
                mi_list.append({
                    "feature": col,
                    "mutual_information": round(float(mi_scores[i]), 4)
                })
            mi_list.sort(key=lambda x: x["mutual_information"], reverse=True)
        except Exception as e:
            print(f"Mutual info error: {e}")
            
    return {
        "features": feature_cols,
        "numeric_features": numeric_cols,
        "correlation_matrix": corr_matrix,
        "variance_analysis": variance_list,
        "mutual_information": mi_list
    }

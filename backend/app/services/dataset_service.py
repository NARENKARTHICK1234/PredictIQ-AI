"""
Dataset Management Service for PredictIQ AI
Provides dataset profiling, statistics, previews, and safe file uploads.
"""
import os
import json
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Optional, Any

DATA_DIR = "data"
UPLOAD_DIR = os.path.join("data", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

DATASET_CATALOG = [
    {
        "id": "customer_purchase_classification",
        "name": "Customer Purchase Classification (Synthetic)",
        "filename": "customer_purchase_classification.csv",
        "task_type": "classification",
        "target_column": "purchase_status",
        "description": "5,025 customer records with behavioral and demographic attributes predicting purchase conversion."
    },
    {
        "id": "retail_sales_regression",
        "name": "Retail Sales Demand Regression (Synthetic)",
        "filename": "retail_sales_regression.csv",
        "task_type": "regression",
        "target_column": "sales_quantity",
        "description": "5,025 retail transaction observations forecasting continuous unit sales demand."
    }
]

def list_datasets() -> List[Dict[str, Any]]:
    datasets = []
    
    # 1. Base synthetic datasets
    for item in DATASET_CATALOG:
        path = os.path.join(DATA_DIR, item["filename"])
        if os.path.exists(path):
            size = os.path.getsize(path)
            # Fast shape reading
            df_head = pd.read_csv(path, nrows=2)
            total_rows = sum(1 for _ in open(path, "r", encoding="utf-8")) - 1
            datasets.append({
                "id": item["id"],
                "name": item["name"],
                "filename": item["filename"],
                "rows": total_rows,
                "columns": len(df_head.columns),
                "task_type": item["task_type"],
                "target_column": item["target_column"],
                "created_at": "2026-11-28",
                "description": item["description"],
                "file_size_bytes": size,
                "is_sample": True
            })
            
    # 2. Uploaded user datasets
    if os.path.exists(UPLOAD_DIR):
        for f in os.listdir(UPLOAD_DIR):
            if f.endswith(".csv"):
                file_path = os.path.join(UPLOAD_DIR, f)
                try:
                    size = os.path.getsize(file_path)
                    df_head = pd.read_csv(file_path, nrows=2)
                    total_rows = sum(1 for _ in open(file_path, "r", encoding="utf-8", errors="ignore")) - 1
                    ds_id = f.replace(".csv", "")
                    datasets.append({
                        "id": ds_id,
                        "name": f.replace("_", " ").title(),
                        "filename": f,
                        "rows": total_rows,
                        "columns": len(df_head.columns),
                        "task_type": "classification", # Default, can be toggled by user
                        "target_column": df_head.columns[-1],
                        "created_at": datetime.fromtimestamp(os.path.getmtime(file_path)).strftime("%Y-%m-%d"),
                        "description": "User uploaded dataset.",
                        "file_size_bytes": size,
                        "is_sample": False
                    })
                except Exception:
                    pass
                    
    return datasets

def get_dataset_df(dataset_id: str) -> pd.DataFrame:
    # Check catalog
    for item in DATASET_CATALOG:
        if item["id"] == dataset_id:
            path = os.path.join(DATA_DIR, item["filename"])
            if os.path.exists(path):
                return pd.read_csv(path)
                
    # Check upload dir
    upload_path = os.path.join(UPLOAD_DIR, f"{dataset_id}.csv")
    if os.path.exists(upload_path):
        return pd.read_csv(upload_path)
        
    raise FileNotFoundError(f"Dataset with id '{dataset_id}' not found.")

def profile_dataset(dataset_id: str) -> Dict[str, Any]:
    df = get_dataset_df(dataset_id)
    
    # Target column lookup
    target_col = None
    task_type = "classification"
    for item in DATASET_CATALOG:
        if item["id"] == dataset_id:
            target_col = item["target_column"]
            task_type = item["task_type"]
            break
            
    if not target_col:
        target_col = df.columns[-1]
        
    col_details = []
    for col in df.columns:
        null_count = int(df[col].isnull().sum())
        null_pct = round((null_count / len(df)) * 100, 2)
        unique_cnt = int(df[col].nunique())
        
        sample_vals = df[col].dropna().head(5).tolist()
        # Coerce for JSON serialization
        sample_vals = [int(v) if isinstance(v, (np.integer, int)) else (float(v) if isinstance(v, (np.floating, float)) else str(v)) for v in sample_vals]
        
        stats = {}
        if pd.api.types.is_numeric_dtype(df[col]):
            col_clean = df[col].dropna()
            if len(col_clean) > 0:
                stats = {
                    "mean": round(float(col_clean.mean()), 2),
                    "std": round(float(col_clean.std()), 2),
                    "min": round(float(col_clean.min()), 2),
                    "max": round(float(col_clean.max()), 2),
                    "median": round(float(col_clean.median()), 2)
                }
                
        col_details.append({
            "name": col,
            "dtype": str(df[col].dtype),
            "null_count": null_count,
            "null_percentage": null_pct,
            "unique_count": unique_cnt,
            "sample_values": sample_vals,
            "stats": stats
        })
        
    # Duplicate rows
    duplicate_rows = int(df.duplicated().sum())
    missing_total = int(df.isnull().sum().sum())
    
    # Target distribution
    target_dist = {}
    if target_col in df.columns:
        counts = df[target_col].value_counts().head(10).to_dict()
        target_dist = {str(k): int(v) for k, v in counts.items()}
        
    return {
        "id": dataset_id,
        "name": dataset_id.replace("_", " ").title(),
        "rows": len(df),
        "columns": len(df.columns),
        "task_type": task_type,
        "target_column": target_col,
        "column_details": col_details,
        "missing_total": missing_total,
        "duplicate_rows": duplicate_rows,
        "target_distribution": target_dist
    }

def get_preview(dataset_id: str, limit: int = 25) -> Dict[str, Any]:
    df = get_dataset_df(dataset_id)
    preview_df = df.head(limit).replace({np.nan: None})
    return {
        "columns": df.columns.tolist(),
        "rows": preview_df.to_dict(orient="records"),
        "total_rows": len(df)
    }

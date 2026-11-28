"""
Model Registry and Experiment Tracking for PredictIQ AI
Saves and loads Scikit-learn pipelines with metadata using joblib and local json registry.
"""
import os
import json
import joblib
from datetime import datetime
from typing import Dict, List, Optional, Any

REGISTRY_DIR = "models"
METADATA_FILE = os.path.join(REGISTRY_DIR, "registry.json")

def _init_registry():
    os.makedirs(REGISTRY_DIR, exist_ok=True)
    if not os.path.exists(METADATA_FILE):
        with open(METADATA_FILE, "w") as f:
            json.dump({"models": []}, f, indent=2)

def save_model(model_id: str, pipeline_obj: Any, metadata: Dict[str, Any]) -> str:
    _init_registry()
    model_path = os.path.join(REGISTRY_DIR, f"{model_id}.joblib")
    joblib.dump(pipeline_obj, model_path)
    
    with open(METADATA_FILE, "r") as f:
        data = json.load(f)
        
    # Remove existing with same id if any
    data["models"] = [m for m in data["models"] if m.get("id") != model_id]
    data["models"].append(metadata)
    
    # Recalculate is_best per task_type and dataset_id
    for task in ["classification", "regression"]:
        for ds_id in set(m.get("dataset_id") for m in data["models"] if m.get("task_type") == task):
            group = [m for m in data["models"] if m.get("task_type") == task and m.get("dataset_id") == ds_id]
            if not group:
                continue
            if task == "classification":
                best = max(group, key=lambda x: x.get("test_score", 0))
            else:
                best = max(group, key=lambda x: x.get("test_score", -999))
            for m in group:
                m["is_best"] = (m.get("id") == best.get("id"))
                
    with open(METADATA_FILE, "w") as f:
        json.dump(data, f, indent=2)
        
    return model_path

def load_model(model_id: str):
    model_path = os.path.join(REGISTRY_DIR, f"{model_id}.joblib")
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model artifact not found for id: {model_id}")
    return joblib.load(model_path)

def list_models(dataset_id: Optional[str] = None, task_type: Optional[str] = None) -> List[Dict[str, Any]]:
    _init_registry()
    with open(METADATA_FILE, "r") as f:
        data = json.load(f)
    models = data.get("models", [])
    if dataset_id:
        models = [m for m in models if m.get("dataset_id") == dataset_id]
    if task_type:
        models = [m for m in models if m.get("task_type") == task_type]
    return models

def get_model_metadata(model_id: str) -> Optional[Dict[str, Any]]:
    _init_registry()
    with open(METADATA_FILE, "r") as f:
        data = json.load(f)
    for m in data.get("models", []):
        if m.get("id") == model_id:
            return m
    return None

def delete_model(model_id: str) -> bool:
    _init_registry()
    model_path = os.path.join(REGISTRY_DIR, f"{model_id}.joblib")
    if os.path.exists(model_path):
        os.remove(model_path)
    with open(METADATA_FILE, "r") as f:
        data = json.load(f)
    data["models"] = [m for m in data["models"] if m.get("id") != model_id]
    with open(METADATA_FILE, "w") as f:
        json.dump(data, f, indent=2)
    return True

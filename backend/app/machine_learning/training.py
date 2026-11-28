"""
Model Training Studio Service for PredictIQ AI
Fits complete preprocessor + model pipelines, calculates cross-validation, evaluates on held-out test set.
"""
import time
import uuid
from datetime import datetime
import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold, KFold

from backend.app.preprocessing.pipeline import build_preprocessor
from backend.app.machine_learning.classification import get_classifier
from backend.app.machine_learning.regression import get_regressor
from backend.app.machine_learning.evaluation import evaluate_classification, evaluate_regression
from backend.app.machine_learning.model_registry import save_model

ALGORITHM_NAMES = {
    "logistic_regression": "Logistic Regression",
    "decision_tree_clf": "Decision Tree Classifier",
    "random_forest_clf": "Random Forest Classifier",
    "gradient_boosting_clf": "Gradient Boosting Classifier",
    "linear_regression": "Linear Regression",
    "ridge_regression": "Ridge Regression",
    "decision_tree_reg": "Decision Tree Regressor",
    "random_forest_reg": "Random Forest Regressor"
}

def train_and_evaluate_model(
    df: pd.DataFrame,
    dataset_id: str,
    algorithm: str,
    task_type: str,
    target_column: str,
    feature_columns: list,
    test_size: float = 0.2,
    random_state: int = 42,
    cv_folds: int = 5,
    hyperparameters: dict = None,
    scaling_method: str = "standard",
    impute_num: str = "mean",
    impute_cat: str = "most_frequent",
    custom_model_name: str = None
) -> dict:
    if hyperparameters is None:
        hyperparameters = {}
        
    start_time = time.time()
    
    # 1. Clean missing target rows if any (never impute target)
    valid_df = df.dropna(subset=[target_column]).copy()
    
    # Exclude identifiers and post-outcome columns automatically if present
    excluded = {"customer_id", "observation_id"}
    features = [f for f in feature_columns if f in valid_df.columns and f != target_column and f not in excluded]
    
    if not features:
        raise ValueError("At least one valid predictive feature must be provided.")
        
    X = valid_df[features]
    y = valid_df[target_column]
    
    # Identify numeric and categorical columns
    numeric_features = X.select_dtypes(include=[np.number]).columns.tolist()
    categorical_features = [c for c in X.columns if c not in numeric_features]
    
    # 2. Train-test split (stratified if classification)
    stratify = y if task_type == "classification" and len(y.unique()) > 1 else None
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=stratify
    )
    
    # 3. Build preprocessing + model pipeline
    preprocessor = build_preprocessor(
        numeric_features=numeric_features,
        categorical_features=categorical_features,
        impute_strategy_num=impute_num,
        impute_strategy_cat=impute_cat,
        scaling_method=scaling_method
    )
    
    if task_type == "classification":
        estimator = get_classifier(algorithm, hyperparameters, random_state=random_state)
    else:
        estimator = get_regressor(algorithm, hyperparameters, random_state=random_state)
        
    pipeline = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("model", estimator)
    ])
    
    # 4. Cross-validation on training partition strictly
    cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=random_state) if task_type == "classification" else KFold(n_splits=cv_folds, shuffle=True, random_state=random_state)
    scoring = "f1_weighted" if task_type == "classification" else "r2"
    
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=cv, scoring=scoring, n_jobs=1)
    cv_mean = float(np.mean(cv_scores))
    cv_std = float(np.std(cv_scores))
    
    # 5. Fit pipeline on full training data
    pipeline.fit(X_train, y_train)
    
    # Evaluate on training set
    train_pred = pipeline.predict(X_train)
    
    # 6. Evaluate on held-out test partition
    test_pred = pipeline.predict(X_test)
    
    training_duration = time.time() - start_time
    
    model_id = f"mod_{uuid.uuid4().hex[:10]}"
    alg_name = ALGORITHM_NAMES.get(algorithm, algorithm)
    display_name = custom_model_name if custom_model_name else f"{alg_name} ({dataset_id})"
    
    if task_type == "classification":
        train_score = float(np.mean(train_pred == y_train))
        test_score = float(np.mean(test_pred == y_test))
        
        y_prob = None
        if hasattr(pipeline, "predict_proba"):
            try:
                y_prob = pipeline.predict_proba(X_test)
            except Exception:
                pass
                
        metrics = evaluate_classification(y_test.values, test_pred, y_prob=y_prob)
    else:
        from sklearn.metrics import r2_score
        train_score = float(r2_score(y_train, train_pred))
        test_score = float(r2_score(y_test, test_pred))
        metrics = evaluate_regression(y_test.values, test_pred)
        
    metadata = {
        "id": model_id,
        "name": display_name,
        "algorithm": algorithm,
        "algorithm_name": alg_name,
        "task_type": task_type,
        "dataset_id": dataset_id,
        "target_column": target_column,
        "features": features,
        "numeric_features": numeric_features,
        "categorical_features": categorical_features,
        "train_score": round(train_score, 4),
        "test_score": round(test_score, 4),
        "cv_mean": round(cv_mean, 4),
        "cv_std": round(cv_std, 4),
        "cv_scores": [round(float(s), 4) for s in cv_scores],
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "training_duration_seconds": round(training_duration, 2),
        "hyperparameters": hyperparameters,
        "metrics": metrics,
        "is_best": False
    }
    
    save_model(model_id, pipeline, metadata)
    return metadata

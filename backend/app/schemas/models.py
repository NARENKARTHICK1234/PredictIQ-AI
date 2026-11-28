from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class DatasetMeta(BaseModel):
    id: str
    name: str
    filename: str
    rows: int
    columns: int
    task_type: str # 'classification' or 'regression'
    target_column: str
    created_at: str
    description: Optional[str] = None
    file_size_bytes: int

class ColumnInfo(BaseModel):
    name: str
    dtype: str
    null_count: int
    null_percentage: float
    unique_count: int
    sample_values: List[Any]
    stats: Optional[Dict[str, Any]] = None

class DatasetProfile(BaseModel):
    id: str
    name: str
    rows: int
    columns: int
    task_type: str
    target_column: str
    column_details: List[ColumnInfo]
    missing_total: int
    duplicate_rows: int
    target_distribution: Dict[str, Any]

class PreprocessingConfig(BaseModel):
    dataset_id: str
    imputation_strategy_num: str = "mean" # 'mean', 'median', 'constant'
    imputation_strategy_cat: str = "most_frequent" # 'most_frequent', 'constant'
    scaling_method: str = "standard" # 'standard', 'minmax', 'robust', 'none'
    encoding_method: str = "onehot" # 'onehot', 'label'
    remove_duplicates: bool = True
    handle_outliers: bool = False
    outlier_method: str = "iqr"

class FeatureConfig(BaseModel):
    dataset_id: str
    selected_features: List[str]
    target_column: str
    excluded_features: List[str] = []

class TrainRequest(BaseModel):
    dataset_id: str
    algorithm: str # 'logistic_regression', 'decision_tree_clf', 'random_forest_clf', 'gradient_boosting_clf', 'linear_regression', 'ridge_regression', 'decision_tree_reg', 'random_forest_reg'
    task_type: str # 'classification' or 'regression'
    target_column: str
    features: List[str]
    test_size: float = 0.2
    random_state: int = 42
    cv_folds: int = 5
    hyperparameters: Dict[str, Any] = Field(default_factory=dict)
    model_name: Optional[str] = None

class ModelSummary(BaseModel):
    id: str
    name: str
    algorithm: str
    algorithm_name: str
    task_type: str
    dataset_id: str
    target_column: str
    features: List[str]
    train_score: float
    test_score: float
    cv_mean: float
    cv_std: float
    created_at: str
    training_duration_seconds: float
    metrics: Dict[str, Any]
    is_best: bool = False

class PredictRequest(BaseModel):
    model_id: str
    inputs: Dict[str, Any]

class BatchPredictRequest(BaseModel):
    model_id: str
    records: List[Dict[str, Any]]

class PredictionResult(BaseModel):
    prediction: Any
    probability: Optional[Dict[str, float]] = None
    confidence_interval: Optional[Dict[str, float]] = None
    model_id: str
    model_name: str
    task_type: str
    timestamp: str

class ReportRequest(BaseModel):
    report_type: str # 'full_project', 'dataset', 'classification', 'regression', 'comparison'
    dataset_id: Optional[str] = None
    model_id: Optional[str] = None
    format: str = "pdf" # 'pdf', 'json', 'csv'

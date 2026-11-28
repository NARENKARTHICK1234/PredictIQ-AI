export interface DatasetMeta {
  id: string;
  name: string;
  filename: string;
  rows: number;
  columns: number;
  task_type: 'classification' | 'regression';
  target_column: string;
  created_at: string;
  description?: string;
  file_size_bytes: number;
  is_sample?: boolean;
}

export interface ColumnInfo {
  name: string;
  dtype: string;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  sample_values: any[];
  stats?: {
    mean?: number;
    std?: number;
    min?: number;
    max?: number;
    median?: number;
  };
}

export interface DatasetProfile {
  id: string;
  name: string;
  rows: number;
  columns: number;
  task_type: 'classification' | 'regression';
  target_column: string;
  column_details: ColumnInfo[];
  missing_total: number;
  duplicate_rows: number;
  target_distribution: Record<string, number>;
}

export interface ModelSummary {
  id: string;
  name: string;
  algorithm: string;
  algorithm_name: string;
  task_type: 'classification' | 'regression';
  dataset_id: string;
  target_column: string;
  features: string[];
  numeric_features: string[];
  categorical_features: string[];
  train_score: number;
  test_score: number;
  cv_mean: number;
  cv_std: number;
  cv_scores: number[];
  created_at: string;
  training_duration_seconds: number;
  hyperparameters: Record<string, any>;
  metrics: {
    accuracy?: number;
    precision?: number;
    recall?: number;
    f1_score?: number;
    binary_precision?: number;
    binary_recall?: number;
    binary_f1?: number;
    roc_auc?: number;
    confusion_matrix?: number[][];
    confusion_matrix_details?: {
      true_negative: number;
      false_positive: number;
      false_negative: number;
      true_positive: number;
      specificity: number;
      sensitivity: number;
    };
    classification_report?: Record<string, any>;
    roc_curve?: Array<{ fpr: number; tpr: number; threshold: number }>;
    precision_recall_curve?: Array<{ precision: number; recall: number }>;
    mae?: number;
    mse?: number;
    rmse?: number;
    r2_score?: number;
    residuals_mean?: number;
    residuals_std?: number;
    pred_vs_actual?: Array<{ index: number; actual: number; predicted: number; residual: number }>;
    residual_distribution?: Array<{ bin: string; count: number; midpoint: number }>;
  };
  is_best?: boolean;
}

export interface PredictionResult {
  prediction: any;
  probability?: Record<string, number>;
  confidence_interval?: { lower_bound: number; upper_bound: number };
  model_id: string;
  model_name: string;
  task_type: string;
  target_column: string;
  timestamp: string;
}

export interface InsightItem {
  id: string;
  type: 'info' | 'warning' | 'success';
  title: string;
  metric: string;
  explanation: string;
  recommendation: string;
  severity: 'low' | 'medium' | 'high';
}

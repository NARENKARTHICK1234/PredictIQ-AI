"""
Model Evaluation Module for PredictIQ AI
Generates rigorous classification & regression metrics, confusion matrices, ROC/PR curves, and residual analysis.
"""
import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, roc_auc_score,
    confusion_matrix, classification_report, roc_curve, precision_recall_curve,
    mean_absolute_error, mean_squared_error, r2_score
)

def evaluate_classification(y_true, y_pred, y_prob=None, labels=None):
    acc = float(accuracy_score(y_true, y_pred))
    prec = float(precision_score(y_true, y_pred, average="weighted", zero_division=0))
    rec = float(recall_score(y_true, y_pred, average="weighted", zero_division=0))
    f1 = float(f1_score(y_true, y_pred, average="weighted", zero_division=0))
    
    # Binary metrics if applicable
    is_binary = len(np.unique(y_true)) <= 2
    binary_prec = None
    binary_rec = None
    binary_f1 = None
    roc_auc = None
    roc_points = []
    pr_points = []
    
    if is_binary:
        binary_prec = float(precision_score(y_true, y_pred, pos_label=1, zero_division=0))
        binary_rec = float(recall_score(y_true, y_pred, pos_label=1, zero_division=0))
        binary_f1 = float(f1_score(y_true, y_pred, pos_label=1, zero_division=0))
        
        if y_prob is not None:
            try:
                # Handle 2D probability array or 1D positive class
                prob_pos = y_prob[:, 1] if y_prob.ndim == 2 and y_prob.shape[1] > 1 else y_prob
                roc_auc = float(roc_auc_score(y_true, prob_pos))
                
                fpr, tpr, thresholds = roc_curve(y_true, prob_pos)
                # Sample down points if too dense (up to 50 points)
                idx = np.linspace(0, len(fpr) - 1, min(len(fpr), 50), dtype=int)
                roc_points = [
                    {
                        "fpr": round(float(fpr[i]), 4),
                        "tpr": round(float(tpr[i]), 4),
                        "threshold": round(float(thresholds[i]), 4) if np.isfinite(thresholds[i]) else 1.0
                    }
                    for i in idx
                ]
                
                p_curve, r_curve, pr_thresh = precision_recall_curve(y_true, prob_pos)
                pr_idx = np.linspace(0, len(p_curve) - 1, min(len(p_curve), 50), dtype=int)
                pr_points = [
                    {
                        "precision": round(float(p_curve[i]), 4),
                        "recall": round(float(r_curve[i]), 4)
                    }
                    for i in pr_idx
                ]
            except Exception as e:
                print(f"ROC calculation warning: {e}")
                
    cm = confusion_matrix(y_true, y_pred).tolist()
    
    # Structured 2x2 interpretation if binary
    cm_details = {}
    if is_binary and len(cm) == 2 and len(cm[0]) == 2:
        tn, fp, fn, tp = int(cm[0][0]), int(cm[0][1]), int(cm[1][0]), int(cm[1][1])
        cm_details = {
            "true_negative": tn,
            "false_positive": fp,
            "false_negative": fn,
            "true_positive": tp,
            "specificity": round(tn / max(tn + fp, 1), 4),
            "sensitivity": round(tp / max(tp + fn, 1), 4)
        }
        
    clf_report = classification_report(y_true, y_pred, output_dict=True, zero_division=0)
    
    return {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1_score": round(f1, 4),
        "binary_precision": round(binary_prec, 4) if binary_prec is not None else round(prec, 4),
        "binary_recall": round(binary_rec, 4) if binary_rec is not None else round(rec, 4),
        "binary_f1": round(binary_f1, 4) if binary_f1 is not None else round(f1, 4),
        "roc_auc": round(roc_auc, 4) if roc_auc is not None else None,
        "confusion_matrix": cm,
        "confusion_matrix_details": cm_details,
        "classification_report": clf_report,
        "roc_curve": roc_points,
        "precision_recall_curve": pr_points
    }


def evaluate_regression(y_true, y_pred):
    mae = float(mean_absolute_error(y_true, y_pred))
    mse = float(mean_squared_error(y_true, y_pred))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(y_true, y_pred))
    
    residuals = (np.array(y_true) - np.array(y_pred)).tolist()
    
    # Sample 60 representative points for scatter visualizations
    n_sample = min(len(y_true), 60)
    step = max(1, len(y_true) // n_sample)
    sampled_indices = range(0, len(y_true), step)[:n_sample]
    
    pred_vs_actual = [
        {
            "index": int(i),
            "actual": round(float(y_true[i]), 2),
            "predicted": round(float(y_pred[i]), 2),
            "residual": round(float(y_true[i] - y_pred[i]), 2)
        }
        for i in sampled_indices
    ]
    
    # Residual distribution histogram bins
    res_arr = np.array(residuals)
    counts, bin_edges = np.histogram(res_arr, bins=12)
    residual_distribution = [
        {
            "bin": f"{round(bin_edges[i], 1)} to {round(bin_edges[i+1], 1)}",
            "count": int(counts[i]),
            "midpoint": round(float((bin_edges[i] + bin_edges[i+1]) / 2), 2)
        }
        for i in range(len(counts))
    ]
    
    return {
        "mae": round(mae, 4),
        "mse": round(mse, 4),
        "rmse": round(rmse, 4),
        "r2_score": round(r2, 4),
        "pred_vs_actual": pred_vs_actual,
        "residual_distribution": residual_distribution,
        "residuals_mean": round(float(np.mean(res_arr)), 4),
        "residuals_std": round(float(np.std(res_arr)), 4)
    }

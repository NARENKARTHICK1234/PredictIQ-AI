"""
Headless Matplotlib & Seaborn Chart Generator for PredictIQ AI
Generates high-resolution statistical visualizations for downloadable reports.
Configured for Agg backend to operate safely on headless servers.
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

# Apply futuristic dark theme styling for report exports
plt.style.use("dark_background")

CHARTS_DIR = os.path.join("backend", "static", "generated_charts")
os.makedirs(CHARTS_DIR, exist_ok=True)

def generate_confusion_matrix_plot(cm, labels=None, filename="cm_plot.png") -> str:
    fig, ax = plt.subplots(figsize=(6, 5), dpi=150)
    sns.heatmap(
        cm, annot=True, fmt="d", cmap="Purples", cbar=True,
        xticklabels=labels if labels else ["No Purchase", "Purchase"],
        yticklabels=labels if labels else ["No Purchase", "Purchase"],
        ax=ax
    )
    ax.set_title("Confusion Matrix Evaluation", fontsize=14, color="#A855F7", pad=12)
    ax.set_xlabel("Predicted Class", fontsize=11, color="#E2E8F0")
    ax.set_ylabel("True Class", fontsize=11, color="#E2E8F0")
    plt.tight_layout()
    
    out_path = os.path.join(CHARTS_DIR, filename)
    fig.savefig(out_path, facecolor="#0B1020", edgecolor="none")
    plt.close(fig)
    return out_path

def generate_roc_curve_plot(roc_points, auc_score, filename="roc_plot.png") -> str:
    fig, ax = plt.subplots(figsize=(6, 5), dpi=150)
    
    fpr = [p["fpr"] for p in roc_points]
    tpr = [p["tpr"] for p in roc_points]
    
    ax.plot(fpr, tpr, color="#22D3EE", lw=2.5, label=f"ROC Curve (AUC = {auc_score:.3f})")
    ax.plot([0, 1], [0, 1], color="#64748B", lw=1.5, linestyle="--", label="Random Classifier (AUC = 0.500)")
    
    ax.set_xlim([0.0, 1.0])
    ax.set_ylim([0.0, 1.05])
    ax.set_xlabel("False Positive Rate (1 - Specificity)", fontsize=11, color="#E2E8F0")
    ax.set_ylabel("True Positive Rate (Sensitivity / Recall)", fontsize=11, color="#E2E8F0")
    ax.set_title("Receiver Operating Characteristic (ROC)", fontsize=14, color="#22D3EE", pad=12)
    ax.legend(loc="lower right", facecolor="#11162B", edgecolor="#334155")
    ax.grid(True, linestyle=":", alpha=0.3)
    plt.tight_layout()
    
    out_path = os.path.join(CHARTS_DIR, filename)
    fig.savefig(out_path, facecolor="#0B1020", edgecolor="none")
    plt.close(fig)
    return out_path

def generate_regression_residuals_plot(pred_vs_actual, filename="residuals_plot.png") -> str:
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.5), dpi=150)
    
    actuals = [p["actual"] for p in pred_vs_actual]
    predicted = [p["predicted"] for p in pred_vs_actual]
    residuals = [p["residual"] for p in pred_vs_actual]
    
    # 1. Actual vs Predicted
    ax1.scatter(actuals, predicted, color="#A855F7", alpha=0.7, edgecolors="none", s=40)
    min_val = min(min(actuals), min(predicted))
    max_val = max(max(actuals), max(predicted))
    ax1.plot([min_val, max_val], [min_val, max_val], color="#22D3EE", linestyle="--", lw=2, label="Ideal Fit (y = x)")
    ax1.set_xlabel("Actual Values", fontsize=10, color="#E2E8F0")
    ax1.set_ylabel("Predicted Values", fontsize=10, color="#E2E8F0")
    ax1.set_title("Actual vs. Predicted", fontsize=12, color="#A855F7")
    ax1.legend(facecolor="#11162B", edgecolor="#334155")
    ax1.grid(True, linestyle=":", alpha=0.3)
    
    # 2. Residuals vs Predicted
    ax2.scatter(predicted, residuals, color="#38BDF8", alpha=0.7, edgecolors="none", s=40)
    ax2.axhline(y=0, color="#F43F5E", linestyle="--", lw=1.5)
    ax2.set_xlabel("Predicted Values", fontsize=10, color="#E2E8F0")
    ax2.set_ylabel("Residual (Actual - Predicted)", fontsize=10, color="#E2E8F0")
    ax2.set_title("Residual Plot (Homoscedasticity Check)", fontsize=12, color="#38BDF8")
    ax2.grid(True, linestyle=":", alpha=0.3)
    
    plt.tight_layout()
    out_path = os.path.join(CHARTS_DIR, filename)
    fig.savefig(out_path, facecolor="#0B1020", edgecolor="none")
    plt.close(fig)
    return out_path

def generate_feature_importance_plot(importances, top_n=8, filename="feature_importance_plot.png") -> str:
    fig, ax = plt.subplots(figsize=(7, 4.5), dpi=150)
    
    top_items = importances[:top_n]
    features = [item["feature"] for item in reversed(top_items)]
    scores = [item["importance"] for item in reversed(top_items)]
    
    colors = plt.cm.viridis(np.linspace(0.4, 0.9, len(features)))
    ax.barh(features, scores, color=colors, height=0.6)
    ax.set_xlabel("Relative Importance Score", fontsize=10, color="#E2E8F0")
    ax.set_title("Top Predictive Features", fontsize=13, color="#A855F7", pad=10)
    ax.grid(True, axis="x", linestyle=":", alpha=0.3)
    plt.tight_layout()
    
    out_path = os.path.join(CHARTS_DIR, filename)
    fig.savefig(out_path, facecolor="#0B1020", edgecolor="none")
    plt.close(fig)
    return out_path

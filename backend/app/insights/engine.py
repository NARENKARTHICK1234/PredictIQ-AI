"""
Smart Insights Engine for PredictIQ AI
Generates rule-based diagnostic findings, bias/variance checks, and model improvement recommendations.
"""
from typing import List, Dict, Any

def generate_insights(models_metadata: List[Dict[str, Any]], dataset_profiles: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    insights = []
    
    if not models_metadata:
        insights.append({
            "id": "ins_no_models",
            "type": "info",
            "title": "Initial Model Training Recommended",
            "metric": "0 Models Trained",
            "explanation": "No predictive models have been trained yet. Train baseline classification or regression algorithms to unlock diagnostic insights.",
            "recommendation": "Navigate to the Algorithm Selection or Model Training Studio to initialize your first experiments.",
            "severity": "low"
        })
        return insights
        
    # Group by task type
    clf_models = [m for m in models_metadata if m.get("task_type") == "classification"]
    reg_models = [m for m in models_metadata if m.get("task_type") == "regression"]
    
    # 1. Classification Insights
    if clf_models:
        best_clf = max(clf_models, key=lambda x: x.get("test_score", 0))
        test_acc = best_clf.get("test_score", 0)
        train_acc = best_clf.get("train_score", 0)
        gap = train_acc - test_acc
        
        # Overfitting check
        if gap > 0.08:
            insights.append({
                "id": f"ins_overfit_{best_clf['id']}",
                "type": "warning",
                "title": f"High Generalization Gap in {best_clf['algorithm_name']}",
                "metric": f"Training: {train_acc*100:.1f}% vs Testing: {test_acc*100:.1f}% (Δ {gap*100:.1f}%)",
                "explanation": "The model performs noticeably better on training data than held-out test data, indicating slight overfitting.",
                "recommendation": "Consider regularizing hyperparameters (e.g. decrease max_depth, increase min_samples_leaf, or use Ridge penalty).",
                "severity": "medium"
            })
        else:
            insights.append({
                "id": f"ins_balance_{best_clf['id']}",
                "type": "success",
                "title": f"Strong Model Generalization ({best_clf['algorithm_name']})",
                "metric": f"Test Accuracy: {test_acc*100:.1f}%, CV Mean: {best_clf.get('cv_mean', 0)*100:.1f}%",
                "explanation": "The cross-validation mean score closely aligns with held-out test performance, validating robust generalization.",
                "recommendation": "This model is ready for single and batch predictions in the Prediction Studio.",
                "severity": "low"
            })
            
        # Class imbalance insight
        cm_details = best_clf.get("metrics", {}).get("confusion_matrix_details", {})
        if cm_details:
            sens = cm_details.get("sensitivity", 0)
            spec = cm_details.get("specificity", 0)
            if abs(sens - spec) > 0.15:
                insights.append({
                    "id": f"ins_asymmetry_{best_clf['id']}",
                    "type": "warning",
                    "title": "Sensitivity vs. Specificity Disparity",
                    "metric": f"Sensitivity: {sens*100:.1f}% | Specificity: {spec*100:.1f}%",
                    "explanation": "The model predicts the majority class better than minority conversions, typical with naturally imbalanced data.",
                    "recommendation": "Adjust the decision threshold in Settings or configure class_weight='balanced' in Logistic Regression.",
                    "severity": "medium"
                })
                
    # 2. Regression Insights
    if reg_models:
        best_reg = max(reg_models, key=lambda x: x.get("test_score", -999))
        r2 = best_reg.get("test_score", 0)
        rmse = best_reg.get("metrics", {}).get("rmse", 0)
        
        if r2 > 0.70:
            insights.append({
                "id": f"ins_reg_high_r2_{best_reg['id']}",
                "type": "success",
                "title": f"High Explanatory Power ({best_reg['algorithm_name']})",
                "metric": f"R² = {r2:.3f} | RMSE = {rmse:.2f} units",
                "explanation": f"The model accounts for {r2*100:.1f}% of sales variance on unobserved test observations.",
                "recommendation": "Deploy model for automated demand and sales forecasting reports.",
                "severity": "low"
            })
        else:
            insights.append({
                "id": f"ins_reg_improve_{best_reg['id']}",
                "type": "info",
                "title": "Ensemble Opportunity for Regression",
                "metric": f"Current Best R²: {r2:.3f}",
                "explanation": "Linear relationships alone may not capture non-linear demand shocks such as holidays and price elasticity.",
                "recommendation": "Train Random Forest Regressor with 150 estimators to capture non-linear feature interactions.",
                "severity": "medium"
            })
            
    return insights

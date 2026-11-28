"""
Pre-train and validate demonstration models for PredictIQ AI
Trains:
1. Classification: Logistic Regression, Decision Tree Classifier, Random Forest Classifier, Gradient Boosting Classifier
2. Regression: Linear Regression, Ridge Regression, Decision Tree Regressor, Random Forest Regressor
Saves real artifacts into models/
"""
import os
import pandas as pd
from backend.app.machine_learning.training import train_and_evaluate_model
from backend.app.machine_learning.model_registry import list_models

def run():
    print("--- Pretraining Classification Models ---")
    class_path = os.path.join("data", "customer_purchase_classification.csv")
    df_class = pd.read_csv(class_path)
    
    clf_features = [
        "age", "income", "customer_segment", "website_visits", "session_duration",
        "pages_viewed", "previous_purchases", "average_order_value", "days_since_last_purchase",
        "marketing_channel", "device_type", "discount_offered", "membership_status"
    ]
    
    clf_algorithms = [
        ("logistic_regression", {"C": 1.0, "max_iter": 500}),
        ("decision_tree_clf", {"max_depth": 6, "min_samples_split": 10}),
        ("random_forest_clf", {"n_estimators": 80, "max_depth": 10}),
        ("gradient_boosting_clf", {"n_estimators": 60, "learning_rate": 0.1, "max_depth": 4})
    ]
    
    for alg, params in clf_algorithms:
        print(f"Training {alg}...")
        meta = train_and_evaluate_model(
            df=df_class,
            dataset_id="customer_purchase_classification",
            algorithm=alg,
            task_type="classification",
            target_column="purchase_status",
            feature_columns=clf_features,
            hyperparameters=params
        )
        print(f"  -> Test Accuracy: {meta['test_score']*100:.2f}%, CV Mean: {meta['cv_mean']*100:.2f}%, ROC-AUC: {meta['metrics'].get('roc_auc')}")
        
    print("\n--- Pretraining Regression Models ---")
    reg_path = os.path.join("data", "retail_sales_regression.csv")
    df_reg = pd.read_csv(reg_path)
    
    reg_features = [
        "product_category", "product_price", "discount_percentage", "advertising_spend",
        "historical_sales", "inventory_level", "store_region", "holiday_indicator",
        "weekend_indicator", "season", "competitor_price"
    ]
    
    reg_algorithms = [
        ("linear_regression", {"fit_intercept": True}),
        ("ridge_regression", {"alpha": 10.0, "fit_intercept": True}),
        ("decision_tree_reg", {"max_depth": 8, "min_samples_split": 8}),
        ("random_forest_reg", {"n_estimators": 80, "max_depth": 10})
    ]
    
    for alg, params in reg_algorithms:
        print(f"Training {alg}...")
        meta = train_and_evaluate_model(
            df=df_reg,
            dataset_id="retail_sales_regression",
            algorithm=alg,
            task_type="regression",
            target_column="sales_quantity",
            feature_columns=reg_features,
            hyperparameters=params
        )
        print(f"  -> Test R²: {meta['test_score']:.4f}, RMSE: {meta['metrics']['rmse']:.2f}, CV Mean: {meta['cv_mean']:.4f}")
        
    print(f"\n[SUCCESS] Total models in registry: {len(list_models())}")

if __name__ == '__main__':
    run()

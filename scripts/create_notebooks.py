"""
Generates reproducible Jupyter notebooks for:
1. Classification Modeling (Logistic Regression, Decision Tree, Random Forest, Gradient Boosting)
2. Regression Modeling (Linear Regression, Ridge Regression, Decision Tree, Random Forest)
"""
import os
import json

def make_cell(cell_type, source):
    return {
        "cell_type": cell_type,
        "metadata": {},
        "source": [line + "\n" for line in source.split("\n")]
    }

def create_classification_notebook():
    cells = [
        make_cell("markdown", "# PredictIQ AI — Classification Modeling Notebook\n**THIRANX Data Science Internship Task 02: Predictive Modeling**\n\nThis notebook demonstrates end-to-end supervised binary classification: data ingestion, exploratory data analysis, pipeline preprocessing, model training, cross-validation, and performance evaluation using Confusion Matrices and ROC Curves."),
        make_cell("code", "import numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nfrom sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler, OneHotEncoder\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier\nfrom sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, roc_curve, classification_report"),
        make_cell("markdown", "## 1. Load and Inspect Classification Dataset"),
        make_cell("code", "df = pd.read_csv('../data/customer_purchase_classification.csv')\nprint(f'Dataset shape: {df.shape}')\ndf.head()"),
        make_cell("code", "print(df.info())\nprint('\\nTarget distribution:')\nprint(df['purchase_status'].value_counts(normalize=True))"),
        make_cell("markdown", "## 2. Define Features and Preprocessing Pipeline\nTo prevent data leakage, we separate features and build a ColumnTransformer that is strictly fitted on training data."),
        make_cell("code", "target_col = 'purchase_status'\nfeature_cols = [\n    'age', 'income', 'customer_segment', 'website_visits', 'session_duration',\n    'pages_viewed', 'previous_purchases', 'average_order_value', 'days_since_last_purchase',\n    'marketing_channel', 'device_type', 'discount_offered', 'membership_status'\n]\n\nX = df[feature_cols]\ny = df[target_col]\n\nnumeric_cols = X.select_dtypes(include=[np.number]).columns.tolist()\ncategoric_cols = [c for c in X.columns if c not in numeric_cols]\n\npreprocessor = ColumnTransformer(\n    transformers=[\n        ('num', Pipeline([('imputer', SimpleImputer(strategy='mean')), ('scaler', StandardScaler())]), numeric_cols),\n        ('cat', Pipeline([('imputer', SimpleImputer(strategy='most_frequent')), ('onehot', OneHotEncoder(handle_unknown='ignore'))]), categoric_cols)\n    ]\n)\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)\nprint(f'Training shape: {X_train.shape}, Testing shape: {X_test.shape}')"),
        make_cell("markdown", "## 3. Train & Evaluate Supervised Classification Algorithms"),
        make_cell("code", "models = {\n    'Logistic Regression': LogisticRegression(max_iter=500, random_state=42),\n    'Decision Tree': DecisionTreeClassifier(max_depth=6, random_state=42),\n    'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42),\n    'Gradient Boosting': GradientBoostingClassifier(n_estimators=80, learning_rate=0.1, random_state=42)\n}\n\nresults = []\nfor name, model in models.items():\n    pipe = Pipeline([('prep', preprocessor), ('clf', model)])\n    cv_scores = cross_val_score(pipe, X_train, y_train, cv=StratifiedKFold(5, shuffle=True, random_state=42), scoring='f1_weighted')\n    pipe.fit(X_train, y_train)\n    preds = pipe.predict(X_test)\n    probs = pipe.predict_proba(X_test)[:, 1]\n    \n    acc = accuracy_score(y_test, preds)\n    f1 = f1_score(y_test, preds, average='weighted')\n    auc = roc_auc_score(y_test, probs)\n    results.append({'Algorithm': name, 'Accuracy': acc, 'F1-Score': f1, 'ROC-AUC': auc, 'CV Mean': np.mean(cv_scores)})\n\nres_df = pd.DataFrame(results)\nres_df"),
        make_cell("markdown", "## 4. Visualizations: Confusion Matrix and ROC Curve"),
        make_cell("code", "best_pipe = Pipeline([('prep', preprocessor), ('clf', models['Logistic Regression'])])\nbest_pipe.fit(X_train, y_train)\ny_pred = best_pipe.predict(X_test)\ny_prob = best_pipe.predict_proba(X_test)[:, 1]\n\nfig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))\ncm = confusion_matrix(y_test, y_pred)\nsns.heatmap(cm, annot=True, fmt='d', cmap='Purples', ax=ax1, xticklabels=['No Purchase', 'Purchase'], yticklabels=['No Purchase', 'Purchase'])\nax1.set_title('Confusion Matrix - Logistic Regression')\nax1.set_xlabel('Predicted')\nax1.set_ylabel('Actual')\n\nfpr, tpr, _ = roc_curve(y_test, y_prob)\nax2.plot(fpr, tpr, color='#22D3EE', lw=2, label=f'AUC = {roc_auc_score(y_test, y_prob):.3f}')\nax2.plot([0, 1], [0, 1], 'k--', lw=1)\nax2.set_title('ROC Curve')\nax2.set_xlabel('False Positive Rate')\nax2.set_ylabel('True Positive Rate')\nax2.legend()\nplt.tight_layout()\nplt.show()"),
        make_cell("markdown", "## 5. Sample Real-Time Predictions"),
        make_cell("code", "sample_input = pd.DataFrame([{\n    'age': 38, 'income': 85000, 'customer_segment': 'Platinum', 'website_visits': 14,\n    'session_duration': 620, 'pages_viewed': 18, 'previous_purchases': 7, 'average_order_value': 165.0,\n    'days_since_last_purchase': 12, 'marketing_channel': 'Email', 'device_type': 'Desktop',\n    'discount_offered': 20, 'membership_status': 'Premium'\n}])\npred = best_pipe.predict(sample_input)[0]\nprob = best_pipe.predict_proba(sample_input)[0]\nprint(f'Prediction: {pred} (1: Purchase, 0: No Purchase)')\nprint(f'Probability of Purchase: {prob[1]*100:.1f}%')")
    ]
    return {
        "cells": cells,
        "metadata": {
            "language_info": {"name": "python", "version": "3.12"},
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}
        },
        "nbformat": 4,
        "nbformat_minor": 4
    }

def create_regression_notebook():
    cells = [
        make_cell("markdown", "# PredictIQ AI — Regression Modeling Notebook\n**THIRANX Data Science Internship Task 02: Predictive Modeling**\n\nThis notebook demonstrates continuous demand forecasting: exploratory analysis, feature transformations, linear/ridge/tree/ensemble regressors, and residual diagnostics."),
        make_cell("code", "import numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nfrom sklearn.model_selection import train_test_split, cross_val_score, KFold\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler, OneHotEncoder\nfrom sklearn.linear_model import LinearRegression, Ridge\nfrom sklearn.tree import DecisionTreeRegressor\nfrom sklearn.ensemble import RandomForestRegressor\nfrom sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score"),
        make_cell("markdown", "## 1. Load and Inspect Regression Dataset"),
        make_cell("code", "df = pd.read_csv('../data/retail_sales_regression.csv')\nprint(f'Dataset shape: {df.shape}')\ndf.head()"),
        make_cell("markdown", "## 2. Define Features and ColumnTransformer Pipeline"),
        make_cell("code", "target_col = 'sales_quantity'\nfeature_cols = [\n    'product_category', 'product_price', 'discount_percentage', 'advertising_spend',\n    'historical_sales', 'inventory_level', 'store_region', 'holiday_indicator',\n    'weekend_indicator', 'season', 'competitor_price'\n]\n\nX = df[feature_cols]\ny = df[target_col]\n\nnumeric_cols = X.select_dtypes(include=[np.number]).columns.tolist()\ncategoric_cols = [c for c in X.columns if c not in numeric_cols]\n\npreprocessor = ColumnTransformer(\n    transformers=[\n        ('num', Pipeline([('imputer', SimpleImputer(strategy='mean')), ('scaler', StandardScaler())]), numeric_cols),\n        ('cat', Pipeline([('imputer', SimpleImputer(strategy='most_frequent')), ('onehot', OneHotEncoder(handle_unknown='ignore'))]), categoric_cols)\n    ]\n)\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\nprint(f'Training shape: {X_train.shape}, Testing shape: {X_test.shape}')"),
        make_cell("markdown", "## 3. Train & Evaluate Supervised Regression Models"),
        make_cell("code", "models = {\n    'Linear Regression': LinearRegression(),\n    'Ridge Regression': Ridge(alpha=10.0, random_state=42),\n    'Decision Tree Regressor': DecisionTreeRegressor(max_depth=8, random_state=42),\n    'Random Forest Regressor': RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)\n}\n\nresults = []\nfor name, model in models.items():\n    pipe = Pipeline([('prep', preprocessor), ('reg', model)])\n    cv_scores = cross_val_score(pipe, X_train, y_train, cv=KFold(5, shuffle=True, random_state=42), scoring='r2')\n    pipe.fit(X_train, y_train)\n    preds = pipe.predict(X_test)\n    \n    r2 = r2_score(y_test, preds)\n    mae = mean_absolute_error(y_test, preds)\n    rmse = np.sqrt(mean_squared_error(y_test, preds))\n    results.append({'Algorithm': name, 'R2': r2, 'MAE': mae, 'RMSE': rmse, 'CV Mean R2': np.mean(cv_scores)})\n\nres_df = pd.DataFrame(results)\nres_df"),
        make_cell("markdown", "## 4. Visualizations: Actual vs. Predicted & Residual Distribution"),
        make_cell("code", "best_pipe = Pipeline([('prep', preprocessor), ('reg', models['Linear Regression'])])\nbest_pipe.fit(X_train, y_train)\ny_pred = best_pipe.predict(X_test)\nresiduals = y_test - y_pred\n\nfig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5))\nax1.scatter(y_test[:100], y_pred[:100], color='#A855F7', alpha=0.7)\nmin_val, max_val = min(y_test[:100]), max(y_test[:100])\nax1.plot([min_val, max_val], [min_val, max_val], 'c--', lw=2, label='Perfect Fit')\nax1.set_title('Actual vs Predicted Sales Quantity')\nax1.set_xlabel('Actual Sales')\nax1.set_ylabel('Predicted Sales')\nax1.legend()\n\nsns.histplot(residuals, kde=True, color='#22D3EE', ax=ax2)\nax2.set_title('Residuals Distribution (Homoscedasticity Check)')\nax2.set_xlabel('Residual (Actual - Predicted)')\nplt.tight_layout()\nplt.show()"),
        make_cell("markdown", "## 5. Sample Continuous Sales Demand Forecast"),
        make_cell("code", "sample_input = pd.DataFrame([{\n    'product_category': 'Electronics', 'product_price': 249.99, 'discount_percentage': 15,\n    'advertising_spend': 1200, 'historical_sales': 180, 'inventory_level': 800,\n    'store_region': 'North America', 'holiday_indicator': 1, 'weekend_indicator': 0,\n    'season': 'Winter', 'competitor_price': 239.99\n}])\npredicted_sales = best_pipe.predict(sample_input)[0]\nprint(f'Forecasted Sales Demand: {predicted_sales:.1f} units')")
    ]
    return {
        "cells": cells,
        "metadata": {
            "language_info": {"name": "python", "version": "3.12"},
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}
        },
        "nbformat": 4,
        "nbformat_minor": 4
    }

if __name__ == '__main__':
    os.makedirs('notebooks', exist_ok=True)
    nb1 = create_classification_notebook()
    with open(os.path.join('notebooks', '01_Classification_Modeling.ipynb'), 'w') as f:
        json.dump(nb1, f, indent=2)
    print("Created notebooks/01_Classification_Modeling.ipynb")

    nb2 = create_regression_notebook()
    with open(os.path.join('notebooks', '02_Regression_Modeling.ipynb'), 'w') as f:
        json.dump(nb2, f, indent=2)
    print("Created notebooks/02_Regression_Modeling.ipynb")

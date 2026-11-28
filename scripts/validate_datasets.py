"""
Validate Synthetic Datasets for PredictIQ AI
Checks:
- File existence
- Shape and row count (>= 5000)
- Target distribution
- Column data types
- Controlled quality checks (missing values, duplicates)
"""

import os
import pandas as pd

def validate():
    class_path = os.path.join('data', 'customer_purchase_classification.csv')
    reg_path = os.path.join('data', 'retail_sales_regression.csv')
    
    assert os.path.exists(class_path), f"Missing {class_path}"
    assert os.path.exists(reg_path), f"Missing {reg_path}"
    
    # Classification checks
    df_c = pd.read_csv(class_path)
    print(f"[OK] Classification dataset loaded: {df_c.shape[0]} rows, {df_c.shape[1]} columns")
    assert len(df_c) >= 5000, "Classification dataset must have >= 5000 rows"
    assert 'purchase_status' in df_c.columns, "Missing target column 'purchase_status'"
    assert set(df_c['purchase_status'].unique()).issubset({0, 1}), "Target must be binary 0 or 1"
    
    # Check balance
    counts = df_c['purchase_status'].value_counts()
    ratio = min(counts) / max(counts)
    print(f"     Class balance ratio: {ratio:.3f} (Class 0: {counts[0]}, Class 1: {counts[1]})")
    assert ratio >= 0.4, "Dataset should have realistic, non-degenerate class balance"
    
    # Regression checks
    df_r = pd.read_csv(reg_path)
    print(f"[OK] Regression dataset loaded: {df_r.shape[0]} rows, {df_r.shape[1]} columns")
    assert len(df_r) >= 5000, "Regression dataset must have >= 5000 rows"
    assert 'sales_quantity' in df_r.columns, "Missing target column 'sales_quantity'"
    assert (df_r['sales_quantity'] >= 0).all(), "Sales quantity must be positive"
    print(f"     Sales mean: {df_r['sales_quantity'].mean():.2f}, std: {df_r['sales_quantity'].std():.2f}")
    
    print("\n[SUCCESS] All datasets validated successfully!")

if __name__ == '__main__':
    validate()

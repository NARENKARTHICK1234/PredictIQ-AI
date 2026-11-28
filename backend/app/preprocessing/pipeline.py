"""
Data Preprocessing Pipeline builder using Scikit-Learn Pipeline and ColumnTransformer.
Ensures zero data leakage: transformations are fitted strictly on training data.
"""
from typing import List, Tuple
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, MinMaxScaler, RobustScaler, OneHotEncoder

def build_preprocessor(
    numeric_features: List[str],
    categorical_features: List[str],
    impute_strategy_num: str = "mean",
    impute_strategy_cat: str = "most_frequent",
    scaling_method: str = "standard"
) -> ColumnTransformer:
    transformers = []
    
    # 1. Numeric pipeline
    if numeric_features:
        num_steps = []
        if impute_strategy_num == "median":
            num_steps.append(("imputer", SimpleImputer(strategy="median")))
        elif impute_strategy_num == "constant":
            num_steps.append(("imputer", SimpleImputer(strategy="constant", fill_value=0)))
        else:
            num_steps.append(("imputer", SimpleImputer(strategy="mean")))
            
        if scaling_method == "minmax":
            num_steps.append(("scaler", MinMaxScaler()))
        elif scaling_method == "robust":
            num_steps.append(("scaler", RobustScaler()))
        elif scaling_method == "standard":
            num_steps.append(("scaler", StandardScaler()))
        # if 'none', no scaler step
        
        numeric_transformer = Pipeline(steps=num_steps)
        transformers.append(("num", numeric_transformer, numeric_features))
        
    # 2. Categorical pipeline
    if categorical_features:
        cat_steps = []
        if impute_strategy_cat == "constant":
            cat_steps.append(("imputer", SimpleImputer(strategy="constant", fill_value="Missing")))
        else:
            cat_steps.append(("imputer", SimpleImputer(strategy="most_frequent")))
            
        cat_steps.append(("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)))
        categorical_transformer = Pipeline(steps=cat_steps)
        transformers.append(("cat", categorical_transformer, categorical_features))
        
    preprocessor = ColumnTransformer(transformers=transformers, remainder="drop")
    return preprocessor

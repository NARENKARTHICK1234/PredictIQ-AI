"""
Regression algorithms factory and parameter mapping for PredictIQ AI
"""
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor

def get_regressor(algorithm: str, params: dict, random_state: int = 42):
    p = params.copy()
    
    if algorithm == "linear_regression":
        fit_intercept = bool(p.get("fit_intercept", True))
        return LinearRegression(fit_intercept=fit_intercept)
        
    elif algorithm == "ridge_regression":
        alpha = float(p.get("alpha", 1.0))
        fit_intercept = bool(p.get("fit_intercept", True))
        return Ridge(alpha=alpha, fit_intercept=fit_intercept, random_state=random_state)
        
    elif algorithm == "decision_tree_reg":
        max_depth = p.get("max_depth")
        if max_depth is not None and max_depth != "None" and str(max_depth).strip():
            max_depth = int(max_depth)
        else:
            max_depth = None
        min_samples_split = int(p.get("min_samples_split", 2))
        min_samples_leaf = int(p.get("min_samples_leaf", 1))
        return DecisionTreeRegressor(
            max_depth=max_depth,
            min_samples_split=min_samples_split,
            min_samples_leaf=min_samples_leaf,
            random_state=random_state
        )
        
    elif algorithm == "random_forest_reg":
        n_estimators = int(p.get("n_estimators", 100))
        max_depth = p.get("max_depth")
        if max_depth is not None and max_depth != "None" and str(max_depth).strip():
            max_depth = int(max_depth)
        else:
            max_depth = 12
        min_samples_split = int(p.get("min_samples_split", 2))
        min_samples_leaf = int(p.get("min_samples_leaf", 1))
        return RandomForestRegressor(
            n_estimators=min(n_estimators, 200),
            max_depth=max_depth,
            min_samples_split=min_samples_split,
            min_samples_leaf=min_samples_leaf,
            random_state=random_state,
            n_jobs=1
        )
        
    else:
        raise ValueError(f"Unsupported regression algorithm: {algorithm}")

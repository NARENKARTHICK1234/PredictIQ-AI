"""
Classification algorithms factory and parameter mapping for PredictIQ AI
"""
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier

def get_classifier(algorithm: str, params: dict, random_state: int = 42):
    p = params.copy()
    
    if algorithm == "logistic_regression":
        C = float(p.get("C", 1.0))
        max_iter = int(p.get("max_iter", 1000))
        class_weight = p.get("class_weight", None)
        return LogisticRegression(C=C, max_iter=max_iter, class_weight=class_weight, random_state=random_state)
        
    elif algorithm == "decision_tree_clf":
        max_depth = p.get("max_depth")
        if max_depth is not None and max_depth != "None" and str(max_depth).strip():
            max_depth = int(max_depth)
        else:
            max_depth = None
        min_samples_split = int(p.get("min_samples_split", 2))
        min_samples_leaf = int(p.get("min_samples_leaf", 1))
        criterion = p.get("criterion", "gini")
        return DecisionTreeClassifier(
            max_depth=max_depth,
            min_samples_split=min_samples_split,
            min_samples_leaf=min_samples_leaf,
            criterion=criterion,
            random_state=random_state
        )
        
    elif algorithm == "random_forest_clf":
        n_estimators = int(p.get("n_estimators", 100))
        max_depth = p.get("max_depth")
        if max_depth is not None and max_depth != "None" and str(max_depth).strip():
            max_depth = int(max_depth)
        else:
            max_depth = 12
        min_samples_split = int(p.get("min_samples_split", 2))
        min_samples_leaf = int(p.get("min_samples_leaf", 1))
        return RandomForestClassifier(
            n_estimators=min(n_estimators, 200),
            max_depth=max_depth,
            min_samples_split=min_samples_split,
            min_samples_leaf=min_samples_leaf,
            random_state=random_state,
            n_jobs=1
        )
        
    elif algorithm == "gradient_boosting_clf":
        n_estimators = int(p.get("n_estimators", 80))
        learning_rate = float(p.get("learning_rate", 0.1))
        max_depth = int(p.get("max_depth", 4))
        subsample = float(p.get("subsample", 1.0))
        return GradientBoostingClassifier(
            n_estimators=min(n_estimators, 150),
            learning_rate=learning_rate,
            max_depth=max_depth,
            subsample=subsample,
            random_state=random_state
        )
        
    else:
        raise ValueError(f"Unsupported classification algorithm: {algorithm}")

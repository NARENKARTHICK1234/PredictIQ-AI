import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Activity, Play, CheckCircle2, AlertCircle, Layers, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export const Training: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [datasetId, setDatasetId] = useState(
    searchParams.get('task') === 'regression' ? 'retail_sales_regression' : 'customer_purchase_classification'
  );
  const [algorithm, setAlgorithm] = useState(searchParams.get('alg') || 'random_forest_clf');
  const [testSize, setTestSize] = useState(0.2);
  const [cvFolds, setCvFolds] = useState(5);
  const [randomSeed, setRandomSeed] = useState(42);

  // Hyperparameters
  const [nEstimators, setNEstimators] = useState(100);
  const [maxDepth, setMaxDepth] = useState(10);
  const [cParam, setCParam] = useState(1.0);
  const [alphaParam, setAlphaParam] = useState(10.0);

  const [training, setTraining] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const taskType = datasetId === 'customer_purchase_classification' ? 'classification' : 'regression';

  // Available features per dataset
  const classificationFeatures = [
    "age", "income", "customer_segment", "website_visits", "session_duration",
    "pages_viewed", "previous_purchases", "average_order_value", "days_since_last_purchase",
    "marketing_channel", "device_type", "discount_offered", "membership_status"
  ];

  const regressionFeatures = [
    "product_category", "product_price", "discount_percentage", "advertising_spend",
    "historical_sales", "inventory_level", "store_region", "holiday_indicator",
    "weekend_indicator", "season", "competitor_price"
  ];

  const features = taskType === 'classification' ? classificationFeatures : regressionFeatures;
  const targetCol = taskType === 'classification' ? 'purchase_status' : 'sales_quantity';

  const handleTrain = async () => {
    setTraining(true);
    setError(null);
    setResult(null);

    const hyperparams: Record<string, any> = {};
    if (algorithm.includes('random_forest') || algorithm.includes('gradient_boosting')) {
      hyperparams.n_estimators = nEstimators;
      hyperparams.max_depth = maxDepth;
    }
    if (algorithm === 'decision_tree_clf' || algorithm === 'decision_tree_reg') {
      hyperparams.max_depth = maxDepth;
    }
    if (algorithm === 'logistic_regression') {
      hyperparams.C = cParam;
    }
    if (algorithm === 'ridge_regression') {
      hyperparams.alpha = alphaParam;
    }

    try {
      const res = await api.trainModel({
        dataset_id: datasetId,
        algorithm: algorithm,
        task_type: taskType,
        target_column: targetCol,
        features: features,
        test_size: testSize,
        random_state: randomSeed,
        cv_folds: cvFolds,
        hyperparameters: hyperparams
      });
      setResult(res.model);
    } catch (err: any) {
      setError(err.message || 'Failed to train model');
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Model Training Studio</h2>
        <p className="text-xs text-slate-300">
          Configure train-test splits, cross-validation folds, hyperparameters, and train supervised ML pipelines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
          <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Training Configuration
          </h3>

          <div className="space-y-4 text-xs">
            {/* Dataset */}
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold">Active Dataset</label>
              <select
                value={datasetId}
                onChange={(e) => {
                  setDatasetId(e.target.value);
                  setAlgorithm(e.target.value === 'customer_purchase_classification' ? 'random_forest_clf' : 'random_forest_reg');
                }}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                <option value="customer_purchase_classification">Customer Purchase Classification</option>
                <option value="retail_sales_regression">Retail Sales Demand Regression</option>
              </select>
            </div>

            {/* Algorithm */}
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold">Supervised Algorithm</label>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                {taskType === 'classification' ? (
                  <>
                    <option value="logistic_regression">Logistic Regression</option>
                    <option value="decision_tree_clf">Decision Tree Classifier</option>
                    <option value="random_forest_clf">Random Forest Classifier</option>
                    <option value="gradient_boosting_clf">Gradient Boosting Classifier</option>
                  </>
                ) : (
                  <>
                    <option value="linear_regression">Linear Regression</option>
                    <option value="ridge_regression">Ridge Regression</option>
                    <option value="decision_tree_reg">Decision Tree Regressor</option>
                    <option value="random_forest_reg">Random Forest Regressor</option>
                  </>
                )}
              </select>
            </div>

            {/* Train/Test Split Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span className="font-semibold">Held-Out Test Split</span>
                <span className="text-cyan-400 font-bold">{Math.round(testSize * 100)}% ({Math.round((1 - testSize) * 100)}% Train)</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.4"
                step="0.05"
                value={testSize}
                onChange={(e) => setTestSize(parseFloat(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Cross-Validation Folds */}
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold">Cross-Validation Folds (k)</label>
              <select
                value={cvFolds}
                onChange={(e) => setCvFolds(parseInt(e.target.value))}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                <option value={3}>3-Fold Cross-Validation</option>
                <option value={5}>5-Fold Stratified CV (Recommended)</option>
                <option value={10}>10-Fold Cross-Validation</option>
              </select>
            </div>

            {/* Hyperparameter Inputs */}
            {(algorithm.includes('random_forest') || algorithm.includes('gradient_boosting')) && (
              <div className="space-y-2 pt-2 border-t border-white/5">
                <label className="text-purple-300 font-semibold block">Hyperparameters</label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-400">n_estimators</span>
                    <input
                      type="number"
                      value={nEstimators}
                      onChange={(e) => setNEstimators(parseInt(e.target.value) || 50)}
                      className="w-full bg-[#0B1020] border border-white/10 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-400">max_depth</span>
                    <input
                      type="number"
                      value={maxDepth}
                      onChange={(e) => setMaxDepth(parseInt(e.target.value) || 6)}
                      className="w-full bg-[#0B1020] border border-white/10 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Train CTA */}
            <button
              onClick={handleTrain}
              disabled={training}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-xs shadow-glow-purple hover:opacity-95 transition-all disabled:opacity-50"
            >
              {training ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  Fitting Pipeline & Cross-Validating...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Execute Model Training
                </>
              )}
            </button>
          </div>
        </div>

        {/* Training Results Panel */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white">Execution Telemetry</h3>
            {result && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Training Succeeded
              </span>
            )}
          </div>

          {training && (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center animate-pulse">
                <Sparkles className="w-6 h-6 animate-spin" />
              </div>
              <p className="text-sm font-semibold text-white">Executing Supervised ML Pipeline...</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Fitting ColumnTransformer on training partition, running {cvFolds}-fold cross validation, and evaluating test split.
              </p>
            </div>
          )}

          {!training && result && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Test Score</span>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {result.task_type === 'classification' ? `${(result.test_score * 100).toFixed(1)}%` : `R² ${result.test_score.toFixed(3)}`}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">CV Mean Score</span>
                  <p className="text-2xl font-bold font-display text-cyan-400 mt-1">
                    {result.task_type === 'classification' ? `${(result.cv_mean * 100).toFixed(1)}%` : result.cv_mean.toFixed(3)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Training Duration</span>
                  <p className="text-2xl font-bold font-display text-purple-400 mt-1">
                    {result.training_duration_seconds}s
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Features Used</span>
                  <p className="text-2xl font-bold font-display text-emerald-400 mt-1">
                    {result.features.length}
                  </p>
                </div>
              </div>

              {/* Cross-Validation Folds Breakdown */}
              <div className="p-4 rounded-2xl bg-[#080B16]/60 border border-white/5 space-y-2">
                <span className="text-xs font-semibold text-slate-300">Individual Fold Scores:</span>
                <div className="flex flex-wrap gap-2">
                  {result.cv_scores?.map((sc: number, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-white/5 text-slate-200 text-xs font-mono">
                      Fold {idx + 1}: {(sc * (result.task_type === 'classification' ? 100 : 1)).toFixed(2)}%
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => navigate('/evaluation')}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-xs shadow-glow-purple hover:bg-purple-700 transition-all"
                >
                  View Performance & ROC Curves →
                </button>
                <button
                  onClick={() => navigate('/prediction')}
                  className="px-5 py-2.5 rounded-xl glass-card text-white font-semibold text-xs border border-white/10 hover:border-purple-500/40 transition-all"
                >
                  Test On-Demand Predictions →
                </button>
              </div>
            </div>
          )}

          {!training && !result && (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
              <Clock className="w-10 h-10 text-slate-400" />
              <p className="text-sm font-semibold text-white">No Active Training Job in Progress</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Select your algorithm and hyperparameter options on the left, then click "Execute Model Training".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

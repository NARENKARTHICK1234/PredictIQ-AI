import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, CheckCircle2, ChevronRight, Zap, Layers, Activity, TrendingUp, BarChart3 } from 'lucide-react';

export const Algorithms: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTask, setSelectedTask] = useState<'classification' | 'regression'>('classification');

  const classificationAlgorithms = [
    {
      id: 'logistic_regression',
      name: 'Logistic Regression',
      type: 'Linear / Probabilistic',
      icon: Activity,
      color: 'purple',
      principles: 'Models the log-odds of a binary event using the logistic sigmoid function, calculating optimal maximum-likelihood hyperplane boundaries.',
      advantages: ['High interpretability with direct odds-ratio weights', 'Calibrated prediction probabilities', 'Low computational overhead'],
      limitations: ['Assumes linear boundary in logit space', 'Prone to underfitting on complex feature interactions'],
      useCases: ['Customer purchase conversion', 'Lead qualification', 'Default risk assessment'],
      params: 'C (Regularization strength), max_iter, class_weight'
    },
    {
      id: 'decision_tree_clf',
      name: 'Decision Tree Classifier',
      type: 'Non-Parametric Rule-Based',
      icon: BrainCircuit,
      color: 'cyan',
      principles: 'Recursively partitions data points by evaluating Gini impurity or Shannon entropy to build hierarchical if-then decision paths.',
      advantages: ['Interpretable decision rules', 'Invariant to monotonic feature scaling', 'Captures non-linear thresholds'],
      limitations: ['High variance and susceptibility to overfitting', 'Sensitive to minor data shifts'],
      useCases: ['Customer segment profiling', 'Automated decision trees'],
      params: 'max_depth, min_samples_split, min_samples_leaf'
    },
    {
      id: 'random_forest_clf',
      name: 'Random Forest Classifier',
      type: 'Ensemble (Bagging)',
      icon: Layers,
      color: 'magenta',
      principles: 'Builds an ensemble of de-correlated decision trees across bootstrap samples with randomized feature subspaces, aggregating predictions by majority voting.',
      advantages: ['High accuracy on tabular data', 'Resilient to overfitting', 'Built-in Gini feature importance'],
      limitations: ['Higher memory footprint', 'Ensemble black-box complexity'],
      useCases: ['Customer conversion modeling', 'High-dimensional fraud detection'],
      params: 'n_estimators, max_depth, min_samples_split'
    },
    {
      id: 'gradient_boosting_clf',
      name: 'Gradient Boosting Classifier',
      type: 'Ensemble (Boosting)',
      icon: Zap,
      color: 'emerald',
      principles: 'Iteratively trains shallow decision trees where each subsequent tree fits the negative gradient (pseudo-residuals) of the preceding loss function.',
      advantages: ['Top tabular predictive power', 'Optimizes customized loss functions', 'High precision on edge cases'],
      limitations: ['Sequential training is slower', 'Sensitive to noisy labels'],
      useCases: ['Propensity modeling', 'Enterprise conversion ranking'],
      params: 'n_estimators, learning_rate, max_depth, subsample'
    }
  ];

  const regressionAlgorithms = [
    {
      id: 'linear_regression',
      name: 'Linear Regression (OLS)',
      type: 'Ordinary Least Squares',
      icon: BarChart3,
      color: 'purple',
      principles: 'Estimates model coefficients by minimizing the sum of squared differences between observed and predicted continuous outcomes.',
      advantages: ['Exact closed-form analytical solution', 'Direct coefficient interpretation', 'Blazing fast training'],
      limitations: ['Vulnerable to collinearity and leverage outliers', 'Strict linearity assumption'],
      useCases: ['Baseline demand forecasting', 'Trend trajectory modeling'],
      params: 'fit_intercept'
    },
    {
      id: 'ridge_regression',
      name: 'Ridge Regression (L2)',
      type: 'Regularized Linear',
      icon: TrendingUp,
      color: 'cyan',
      principles: 'Incorporates an L2 penalty on coefficient magnitudes, reducing variance and mitigating multicollinearity among correlated inputs.',
      advantages: ['Prevents coefficient inflation', 'Stabilizes ill-conditioned matrices', 'Better generalization'],
      limitations: ['Retains all feature dimensions without sparsity'],
      useCases: ['Sales forecasting with multiple promotional indicators'],
      params: 'alpha (L2 regularization strength), fit_intercept'
    },
    {
      id: 'decision_tree_reg',
      name: 'Decision Tree Regressor',
      type: 'Non-Parametric Partitioning',
      icon: BrainCircuit,
      color: 'magenta',
      principles: 'Partitions continuous feature space into hyper-rectangles, assigning the mean target value of training samples within each terminal leaf.',
      advantages: ['Models non-linear step functions and interaction effects', 'No normalization needed'],
      limitations: ['Step-wise piecewise output', 'Cannot extrapolate beyond training domain'],
      useCases: ['Elasticity step pricing', 'Regional inventory demand'],
      params: 'max_depth, min_samples_split, min_samples_leaf'
    },
    {
      id: 'random_forest_reg',
      name: 'Random Forest Regressor',
      type: 'Ensemble (Bagging Regression)',
      icon: Layers,
      color: 'emerald',
      principles: 'Averages continuous outputs across dozens of randomized regression trees, canceling out individual tree variance and delivering robust predictions.',
      advantages: ['Exceptional R² accuracy', 'Resistant to outlier distortion', 'Automatic non-linear interaction detection'],
      limitations: ['Cannot extrapolate global trends outside historical ranges'],
      useCases: ['Product sales demand forecasting', 'Inventory optimization'],
      params: 'n_estimators, max_depth, min_samples_split'
    }
  ];

  const algorithms = selectedTask === 'classification' ? classificationAlgorithms : regressionAlgorithms;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Algorithm Selection Matrix</h2>
          <p className="text-xs text-slate-300">
            Compare algorithmic architectures, mathematical principles, trade-offs, and launch targeted training experiments.
          </p>
        </div>

        {/* Task Type Switcher */}
        <div className="flex items-center p-1 rounded-2xl glass-card border border-white/10">
          <button
            onClick={() => setSelectedTask('classification')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTask === 'classification'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-glow-purple'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Classification (4 Engines)
          </button>
          <button
            onClick={() => setSelectedTask('regression')}
            className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTask === 'regression'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-glow-cyan'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Regression (4 Engines)
          </button>
        </div>
      </div>

      {/* Algorithm Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {algorithms.map((alg) => {
          const Icon = alg.icon;
          return (
            <div
              key={alg.id}
              className="p-6 rounded-3xl glass-panel border border-white/10 hover:border-purple-500/40 transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{alg.name}</h3>
                      <span className="text-[11px] text-cyan-400 font-medium">{alg.type}</span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/5 text-slate-300 font-semibold uppercase">
                    {selectedTask}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <strong className="text-purple-300 font-semibold block mb-0.5">Working Principle:</strong>
                    <p className="text-slate-300 leading-relaxed">{alg.principles}</p>
                  </div>

                  <div>
                    <strong className="text-emerald-300 font-semibold block mb-0.5">Key Strengths:</strong>
                    <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                      {alg.advantages.map((adv, idx) => (
                        <li key={idx}>{adv}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <strong className="text-amber-300 font-semibold block mb-0.5">Configurable Hyperparameters:</strong>
                    <p className="text-slate-400 font-mono text-[11px]">{alg.params}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate(`/training?alg=${alg.id}&task=${selectedTask}`)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600/40 to-cyan-500/30 text-cyan-300 font-semibold text-xs border border-purple-500/30 hover:border-cyan-400/60 hover:text-white transition-all shadow-glow-purple"
              >
                Configure & Train Model
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

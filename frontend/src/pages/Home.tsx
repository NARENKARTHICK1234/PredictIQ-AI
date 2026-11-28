import React from 'react';
import { Link } from 'react-router-dom';
import {
  BrainCircuit, ArrowRight, Sparkles, CheckCircle2, ShieldCheck,
  Zap, Database, BarChart3, Binary, Layers, Activity, Lock
} from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="relative pt-28 pb-20 px-6 max-w-7xl mx-auto space-y-32">
      {/* 1. Hero Section */}
      <section className="relative min-h-[75vh] flex flex-col items-center justify-center text-center">
        {/* Task 2 Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel-glow text-xs font-semibold text-cyan-300 mb-8 border border-cyan-500/30">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>THIRANX Data Science Internship — Task 02: Predictive Modeling</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-display tracking-tight text-white max-w-5xl leading-[1.1] mb-6">
          Train Smarter.{' '}
          <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
            Predict Better.
          </span>
          <br />
          Decide Confidently.
        </h1>

        {/* Hero Subtitle */}
        <p className="text-base sm:text-xl text-slate-300 max-w-3xl leading-relaxed mb-10">
          Transform raw data into intelligent predictions using supervised machine learning, 
          rigorous cross-validation, interactive ROC curves, confusion matrices, and explainable AI.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-semibold text-sm shadow-glow-purple hover:scale-105 transition-all"
          >
            Explore Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/training"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl glass-panel text-slate-200 font-semibold text-sm border border-purple-500/30 hover:border-purple-500/60 hover:text-white transition-all"
          >
            <BrainCircuit className="w-4 h-4 text-purple-400" />
            Launch Training Studio
          </Link>
        </div>

        {/* Floating Quick Metric Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 w-full max-w-4xl">
          <div className="glass-card p-4 rounded-xl border border-purple-500/20 text-center">
            <span className="text-2xl font-bold font-display text-white">8 Models</span>
            <p className="text-xs text-purple-300 mt-1 font-medium">Classification & Regression</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-cyan-500/20 text-center">
            <span className="text-2xl font-bold font-display text-white">10,050+</span>
            <p className="text-xs text-cyan-300 mt-1 font-medium">Validated Records</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-fuchsia-500/20 text-center">
            <span className="text-2xl font-bold font-display text-white">5-Fold CV</span>
            <p className="text-xs text-fuchsia-300 mt-1 font-medium">Zero Data Leakage</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-emerald-500/20 text-center">
            <span className="text-2xl font-bold font-display text-white">XAI Ready</span>
            <p className="text-xs text-emerald-300 mt-1 font-medium">Feature Importances</p>
          </div>
        </div>
      </section>

      {/* 2. Supported Supervised Algorithms Section */}
      <section id="features" className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold font-display text-white">
            Supervised Machine Learning Engines
          </h2>
          <p className="text-sm text-slate-300">
            Powered by genuine Scikit-Learn algorithms with automated hyperparameter tuning and evaluation metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Logistic Regression */}
          <div className="glass-card p-6 rounded-2xl border border-purple-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Logistic Regression</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Calculates calibrated log-odds for binary conversion with L2 regularization and probability scoring.
            </p>
            <div className="pt-2 text-[11px] text-cyan-400 font-semibold">Classification Engine</div>
          </div>

          {/* Random Forest Classifier */}
          <div className="glass-card p-6 rounded-2xl border border-cyan-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Random Forest Classifier</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ensemble bagging of decision trees reducing variance and ranking predictive feature importances.
            </p>
            <div className="pt-2 text-[11px] text-cyan-400 font-semibold">Classification Engine</div>
          </div>

          {/* Gradient Boosting Classifier */}
          <div className="glass-card p-6 rounded-2xl border border-fuchsia-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Gradient Boosting Classifier</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sequentially minimizes residual deviance with shrinkage learning rates for non-linear decision boundaries.
            </p>
            <div className="pt-2 text-[11px] text-cyan-400 font-semibold">Classification Engine</div>
          </div>

          {/* Ridge & Linear Regression */}
          <div className="glass-card p-6 rounded-2xl border border-emerald-500/20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Linear & Ridge Regression</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Forecasts continuous sales quantities with L2 weight penalties and residual error diagnostics.
            </p>
            <div className="pt-2 text-[11px] text-emerald-400 font-semibold">Regression Engine</div>
          </div>
        </div>
      </section>

      {/* 3. How It Works Workflow */}
      <section id="workflow" className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold font-display text-white">
            End-to-End Supervised ML Pipeline
          </h2>
          <p className="text-sm text-slate-300">
            A verified 4-phase architecture adhering strictly to the THIRANX internship requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3">
            <span className="text-xs font-bold text-purple-400">PHASE 01</span>
            <h3 className="font-bold text-white text-sm">Data Ingestion & EDA</h3>
            <p className="text-xs text-slate-300">
              Load synthetic datasets, profile null values, inspect distributions, and compute correlation matrices.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3">
            <span className="text-xs font-bold text-cyan-400">PHASE 02</span>
            <h3 className="font-bold text-white text-sm">Pipeline Preprocessing</h3>
            <p className="text-xs text-slate-300">
              Transform features with ColumnTransformer, SimpleImputer, and StandardScaler with zero test set leakage.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3">
            <span className="text-xs font-bold text-fuchsia-400">PHASE 03</span>
            <h3 className="font-bold text-white text-sm">Training & Cross-Val</h3>
            <p className="text-xs text-slate-300">
              Train 8 supervised algorithms with 5-fold cross-validation and evaluate on held-out test splits.
            </p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-3">
            <span className="text-xs font-bold text-emerald-400">PHASE 04</span>
            <h3 className="font-bold text-white text-sm">Inference & Explainability</h3>
            <p className="text-xs text-slate-300">
              Generate real-time predictions, inspect feature importance rankings, and export ReportLab PDF briefs.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Footer Attribution */}
      <footer id="about" className="pt-16 border-t border-white/10 text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <BrainCircuit className="w-5 h-5 text-cyan-400" />
          <span className="font-display font-bold text-white">PredictIQ AI</span>
        </div>
        <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
          Developed as a comprehensive project submission for the{' '}
          <strong className="text-purple-300">THIRANX Data Science Internship (Task 02: Predictive Modeling)</strong>. 
          Built with React, Three.js, Python, Scikit-learn, and FastAPI.
        </p>
        <p className="text-[11px] text-slate-400">
          © 2026 PredictIQ AI. All machine learning models, cross-validation metrics, and predictions are genuinely computed.
        </p>
      </footer>
    </div>
  );
};

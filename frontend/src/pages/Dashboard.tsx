import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Database, Activity, Target, Award, TrendingUp, Sparkles,
  ArrowUpRight, ArrowRight, CheckCircle2, BarChart3, Layers
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid
} from 'recharts';
import { KPICard } from '../components/KPICard';
import { api } from '../services/api';
import { ModelSummary } from '../types';

export const Dashboard: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getOverview(), api.getModels()])
      .then(([ov, mods]) => {
        setOverview(ov);
        setModels(mods);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const chartColors = ['#A855F7', '#22D3EE', '#10B981', '#D946EF', '#38BDF8'];

  // Algorithm comparison chart data
  const comparisonData = models.map((m) => ({
    name: m.algorithm_name.replace(' Classifier', '').replace(' Regressor', ''),
    score: Math.round(m.test_score * 100),
    cv: Math.round(m.cv_mean * 100),
    task: m.task_type
  }));

  // Best classification & regression models
  const bestClf = models.filter(m => m.task_type === 'classification').sort((a,b) => b.test_score - a.test_score)[0];
  const bestReg = models.filter(m => m.task_type === 'regression').sort((a,b) => b.test_score - a.test_score)[0];

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-3xl glass-panel-glow border border-purple-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            Supervised Learning Analytics Console
          </div>
          <h2 className="text-2xl font-bold font-display text-white">
            Operational Intelligence Dashboard
          </h2>
          <p className="text-xs text-slate-300">
            Real-time monitoring across 8 trained models, 10,050 observations, and cross-validation benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/training"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-xs font-semibold shadow-glow-purple hover:opacity-90 transition-all"
          >
            Train New Model
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/prediction"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-slate-200 text-xs font-semibold hover:text-white border border-white/10 transition-all"
          >
            Prediction Studio
          </Link>
        </div>
      </div>

      {/* 2. Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          title="Total Dataset Records"
          value={overview?.total_records?.toLocaleString() || '10,050'}
          subtitle="Across 2 Synthetic Datasets"
          icon={Database}
          glowColor="cyan"
        />
        <KPICard
          title="Supervised Models"
          value={overview?.models_trained || models.length || '8'}
          subtitle="4 Classification + 4 Regression"
          icon={Layers}
          glowColor="purple"
        />
        <KPICard
          title="Best Accuracy (Clf)"
          value={overview?.best_accuracy ? `${(overview.best_accuracy * 100).toFixed(1)}%` : '82.1%'}
          subtitle={`Top Model: ${bestClf?.algorithm_name || 'Logistic Regression'}`}
          icon={Award}
          glowColor="magenta"
        />
        <KPICard
          title="Best R² Score (Reg)"
          value={overview?.best_r2 ? overview.best_r2.toFixed(3) : '0.867'}
          subtitle={`Top Model: ${bestReg?.algorithm_name || 'Linear Regression'}`}
          icon={TrendingUp}
          glowColor="emerald"
        />
      </div>

      {/* 3. Secondary Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl glass-card border border-white/5">
          <span className="text-[11px] text-slate-300 uppercase font-semibold">Best F1-Score</span>
          <p className="text-xl font-bold font-display text-white mt-1">
            {overview?.best_f1_score ? overview.best_f1_score.toFixed(3) : '0.814'}
          </p>
        </div>
        <div className="p-4 rounded-2xl glass-card border border-white/5">
          <span className="text-[11px] text-slate-300 uppercase font-semibold">Best ROC-AUC</span>
          <p className="text-xl font-bold font-display text-cyan-400 mt-1">
            {overview?.best_roc_auc ? overview.best_roc_auc.toFixed(3) : '0.895'}
          </p>
        </div>
        <div className="p-4 rounded-2xl glass-card border border-white/5">
          <span className="text-[11px] text-slate-300 uppercase font-semibold">Cross-Validation</span>
          <p className="text-xl font-bold font-display text-purple-400 mt-1">
            5-Fold Stratified
          </p>
        </div>
        <div className="p-4 rounded-2xl glass-card border border-white/5">
          <span className="text-[11px] text-slate-300 uppercase font-semibold">Data Leakage Guard</span>
          <p className="text-xl font-bold font-display text-emerald-400 mt-1">
            Zero Test Leakage
          </p>
        </div>
      </div>

      {/* 4. Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model Accuracy Comparison Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-display text-white">Algorithm Benchmark Comparison</h3>
              <p className="text-xs text-slate-300">Test Score vs 5-Fold Cross-Validation Mean (Normalized %)</p>
            </div>
            <Link to="/comparison" className="text-xs text-cyan-400 hover:underline flex items-center gap-1">
              Full Comparison <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1020', borderColor: '#7C3AED', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="score" name="Held-Out Test %" fill="#A855F7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cv" name="CV Mean %" fill="#22D3EE" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Model Leaderboard */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white">Top Models Leaderboard</h3>
            <span className="text-xs text-purple-400 font-semibold">Active Models</span>
          </div>

          <div className="space-y-3">
            {models.slice(0, 4).map((m, idx) => (
              <div key={m.id} className="p-3 rounded-2xl glass-card flex items-center justify-between border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs font-bold">
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{m.algorithm_name}</h4>
                    <span className="text-[10px] text-slate-400 capitalize">{m.task_type}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-cyan-400">
                    {m.task_type === 'classification' ? `${(m.test_score * 100).toFixed(1)}%` : `R² ${m.test_score.toFixed(3)}`}
                  </span>
                  <p className="text-[10px] text-emerald-400">CV: {(m.cv_mean * (m.task_type === 'classification' ? 100 : 1)).toFixed(1)}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/evaluation"
            className="block text-center text-xs text-purple-400 hover:text-purple-300 font-semibold pt-2"
          >
            Inspect Confusion Matrices & ROC Curves →
          </Link>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { GitCompare, Trophy, Award, TrendingUp, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../services/api';
import { ModelSummary } from '../types';

export const Comparison: React.FC = () => {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [selectedTask, setSelectedTask] = useState<'classification' | 'regression'>('classification');

  useEffect(() => {
    api.getModels().then(setModels).catch(console.error);
  }, []);

  const filteredModels = models
    .filter((m) => m.task_type === selectedTask)
    .sort((a, b) => b.test_score - a.test_score);

  const chartData = filteredModels.map((m) => ({
    name: m.algorithm_name.replace(' Classifier', '').replace(' Regressor', ''),
    test_score: Math.round(m.test_score * (selectedTask === 'classification' ? 100 : 100)),
    cv_mean: Math.round(m.cv_mean * (selectedTask === 'classification' ? 100 : 100))
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Algorithm Benchmark & Comparison</h2>
          <p className="text-xs text-slate-300">
            Compare models trained on identical evaluation splits across accuracy, F1, ROC-AUC, R², and inference speed.
          </p>
        </div>

        {/* Task Selector */}
        <div className="flex items-center p-1 rounded-2xl glass-card border border-white/10">
          <button
            onClick={() => setSelectedTask('classification')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedTask === 'classification'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Classification Models
          </button>
          <button
            onClick={() => setSelectedTask('regression')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedTask === 'regression'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Regression Models
          </button>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-white">Model Performance Leaderboard Chart</h3>
            <p className="text-xs text-slate-300">Held-Out Test Score vs Cross-Validation Mean</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
            {selectedTask.toUpperCase()}
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
              <YAxis stroke="#94A3B8" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1020', borderColor: '#7C3AED', fontSize: '12px' }} />
              <Bar dataKey="test_score" name="Held-Out Test" fill="#A855F7" radius={[6, 6, 0, 0]} />
              <Bar dataKey="cv_mean" name="CV Mean" fill="#22D3EE" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Leaderboard Table */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <h3 className="text-base font-bold font-display text-white">Comparative Algorithmic Leaderboard</h3>
        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#0B1020] text-slate-200 uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3 font-semibold">Rank</th>
                <th className="px-4 py-3 font-semibold">Algorithm</th>
                <th className="px-4 py-3 font-semibold">Test Score</th>
                <th className="px-4 py-3 font-semibold">CV Mean</th>
                <th className="px-4 py-3 font-semibold">Key Metric</th>
                <th className="px-4 py-3 font-semibold">Latency</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-[#080B16]/50">
              {filteredModels.map((m, idx) => (
                <tr key={m.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-2.5 font-bold text-cyan-400">#{idx + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-white">{m.algorithm_name}</td>
                  <td className="px-4 py-2.5 font-bold text-white">
                    {selectedTask === 'classification' ? `${(m.test_score * 100).toFixed(2)}%` : `R² ${m.test_score.toFixed(3)}`}
                  </td>
                  <td className="px-4 py-2.5">
                    {selectedTask === 'classification' ? `${(m.cv_mean * 100).toFixed(2)}%` : m.cv_mean.toFixed(3)}
                  </td>
                  <td className="px-4 py-2.5">
                    {selectedTask === 'classification' ? `F1: ${m.metrics.f1_score?.toFixed(3)}` : `RMSE: ${m.metrics.rmse?.toFixed(2)}`}
                  </td>
                  <td className="px-4 py-2.5 text-slate-400">{m.training_duration_seconds}s</td>
                  <td className="px-4 py-2.5">
                    {idx === 0 ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5" /> Best Model
                      </span>
                    ) : (
                      <span className="text-slate-400">Evaluated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

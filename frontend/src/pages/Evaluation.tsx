import React, { useState, useEffect } from 'react';
import { CheckCircle2, Award, AlertCircle, HelpCircle } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ScatterChart, Scatter
} from 'recharts';
import { api } from '../services/api';
import { ModelSummary } from '../types';

export const Evaluation: React.FC = () => {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getModels().then((mods) => {
      setModels(mods);
      if (mods.length > 0) setSelectedModelId(mods[0].id);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const activeModel = models.find((m) => m.id === selectedModelId);
  const metrics = activeModel?.metrics || {};
  const isClassification = activeModel?.task_type === 'classification';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Model Performance Evaluation</h2>
          <p className="text-xs text-slate-300">
            Mandatory internship evaluation: Confusion matrices, ROC curves, Precision-Recall, and residual distributions.
          </p>
        </div>

        {/* Model Selector */}
        <select
          value={selectedModelId}
          onChange={(e) => setSelectedModelId(e.target.value)}
          className="bg-[#0B1020] border border-purple-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none cursor-pointer"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.algorithm_name} ({m.task_type}) — Score: {(m.test_score * (m.task_type === 'classification' ? 100 : 1)).toFixed(1)}
            </option>
          ))}
        </select>
      </div>

      {activeModel && (
        <>
          {/* Classification Evaluation Section */}
          {isClassification && (
            <div className="space-y-6">
              {/* Metrics KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Test Accuracy</span>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {(metrics.accuracy * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Weighted F1-Score</span>
                  <p className="text-2xl font-bold font-display text-cyan-400 mt-1">
                    {metrics.f1_score?.toFixed(4)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Binary Precision</span>
                  <p className="text-2xl font-bold font-display text-purple-400 mt-1">
                    {metrics.binary_precision?.toFixed(4)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">ROC-AUC Score</span>
                  <p className="text-2xl font-bold font-display text-emerald-400 mt-1">
                    {metrics.roc_auc ? metrics.roc_auc.toFixed(4) : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Grid: Confusion Matrix & ROC Curve */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 2x2 Confusion Matrix Heatmap */}
                <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold font-display text-white">Confusion Matrix (Held-Out Test)</h3>
                      <p className="text-xs text-slate-300">True Positives, False Positives, True Negatives, False Negatives</p>
                    </div>
                  </div>

                  {metrics.confusion_matrix && (
                    <div className="grid grid-cols-2 gap-3 p-4 bg-[#080B16]/60 rounded-2xl border border-white/5 max-w-sm mx-auto">
                      {/* TN */}
                      <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/30 text-center">
                        <span className="text-[10px] text-purple-300 uppercase font-semibold block">True Negative (TN)</span>
                        <span className="text-2xl font-bold text-white mt-1 block">
                          {metrics.confusion_matrix[0][0]}
                        </span>
                      </div>
                      {/* FP */}
                      <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/20 text-center">
                        <span className="text-[10px] text-rose-300 uppercase font-semibold block">False Positive (FP)</span>
                        <span className="text-2xl font-bold text-white mt-1 block">
                          {metrics.confusion_matrix[0][1]}
                        </span>
                      </div>
                      {/* FN */}
                      <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/20 text-center">
                        <span className="text-[10px] text-rose-300 uppercase font-semibold block">False Negative (FN)</span>
                        <span className="text-2xl font-bold text-white mt-1 block">
                          {metrics.confusion_matrix[1][0]}
                        </span>
                      </div>
                      {/* TP */}
                      <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-center">
                        <span className="text-[10px] text-emerald-300 uppercase font-semibold block">True Positive (TP)</span>
                        <span className="text-2xl font-bold text-white mt-1 block">
                          {metrics.confusion_matrix[1][1]}
                        </span>
                      </div>
                    </div>
                  )}

                  {metrics.confusion_matrix_details && (
                    <div className="flex justify-around text-xs text-slate-300 pt-2 border-t border-white/5">
                      <div>Sensitivity (Recall): <strong className="text-white">{(metrics.confusion_matrix_details.sensitivity * 100).toFixed(1)}%</strong></div>
                      <div>Specificity: <strong className="text-white">{(metrics.confusion_matrix_details.specificity * 100).toFixed(1)}%</strong></div>
                    </div>
                  )}
                </div>

                {/* Receiver Operating Characteristic (ROC) Curve */}
                <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold font-display text-white">ROC Curve</h3>
                      <p className="text-xs text-slate-300">True Positive Rate vs False Positive Rate (AUC = {metrics.roc_auc?.toFixed(3)})</p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-semibold">
                      Probabilistic Score
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    {metrics.roc_curve && metrics.roc_curve.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={metrics.roc_curve} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                          <XAxis dataKey="fpr" stroke="#94A3B8" fontSize={10} domain={[0, 1]} />
                          <YAxis stroke="#94A3B8" fontSize={10} domain={[0, 1]} />
                          <Tooltip contentStyle={{ backgroundColor: '#0B1020', borderColor: '#22D3EE', fontSize: '11px' }} />
                          <Line type="monotone" dataKey="tpr" stroke="#22D3EE" strokeWidth={2.5} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        ROC curve requires probability estimates from classifier.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Regression Evaluation Section */}
          {!isClassification && (
            <div className="space-y-6">
              {/* Metrics KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">R² Determination</span>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {metrics.r2_score?.toFixed(4)}
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">RMSE</span>
                  <p className="text-2xl font-bold font-display text-cyan-400 mt-1">
                    {metrics.rmse?.toFixed(2)} units
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Mean Absolute Error</span>
                  <p className="text-2xl font-bold font-display text-purple-400 mt-1">
                    {metrics.mae?.toFixed(2)} units
                  </p>
                </div>
                <div className="p-4 rounded-2xl glass-card border border-white/5">
                  <span className="text-[11px] text-slate-300 uppercase font-semibold">Residuals Std Dev</span>
                  <p className="text-2xl font-bold font-display text-emerald-400 mt-1">
                    {metrics.residuals_std?.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Actual vs Predicted Scatter */}
              <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold font-display text-white">Actual vs. Predicted Values</h3>
                    <p className="text-xs text-slate-300">Evaluating linearity and residual dispersion on held-out test data</p>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                      <XAxis dataKey="actual" name="Actual" stroke="#94A3B8" fontSize={10} />
                      <YAxis dataKey="predicted" name="Predicted" stroke="#94A3B8" fontSize={10} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0B1020', fontSize: '11px' }} />
                      <Scatter data={metrics.pred_vs_actual} fill="#A855F7" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

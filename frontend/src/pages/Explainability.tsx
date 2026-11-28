import React, { useState, useEffect } from 'react';
import { Compass, Sparkles, HelpCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../services/api';
import { ModelSummary } from '../types';

export const Explainability: React.FC = () => {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [explanation, setExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getModels().then((mods) => {
      setModels(mods);
      if (mods.length > 0) {
        setSelectedModelId(mods[0].id);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedModelId) return;
    setLoading(true);
    api.getModelExplanation(selectedModelId).then((exp) => {
      setExplanation(exp);
      setLoading(false);
    }).catch(console.error);
  }, [selectedModelId]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Explainable AI (XAI) Studio</h2>
          <p className="text-xs text-slate-300">
            Interpret global feature contributions, tree-based impurity rankings, and linear model coefficients.
          </p>
        </div>

        <select
          value={selectedModelId}
          onChange={(e) => setSelectedModelId(e.target.value)}
          className="bg-[#0B1020] border border-purple-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none cursor-pointer"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.algorithm_name} ({m.task_type})
            </option>
          ))}
        </select>
      </div>

      {explanation && (
        <div className="space-y-6">
          {/* Methodology Banner */}
          <div className="p-4 rounded-2xl glass-panel border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Explanation Method</span>
              <h4 className="text-sm font-bold text-cyan-300 mt-0.5">{explanation.method}</h4>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
              Global Feature Attribution
            </span>
          </div>

          {/* Feature Importance Bar Chart */}
          <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-display text-white">Global Feature Importance Ranking</h3>
                <p className="text-xs text-slate-300">Relative contribution of predictive features to model decision variance</p>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={explanation.feature_importances} layout="vertical" margin={{ top: 10, right: 20, left: 60, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                  <XAxis type="number" stroke="#94A3B8" fontSize={10} />
                  <YAxis dataKey="feature" type="category" stroke="#94A3B8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1020', borderColor: '#7C3AED', fontSize: '12px' }} />
                  <Bar dataKey="importance" name="Relative Importance" fill="#A855F7" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interpretability Guidance Note */}
          <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs text-slate-300 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-purple-400 min-w-5 mt-0.5" />
            <div>
              <strong className="text-white block font-medium">Statistical Attribution Notice:</strong>
              {explanation.interpretability_notes}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

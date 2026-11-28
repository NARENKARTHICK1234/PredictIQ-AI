import React, { useState, useEffect } from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { InsightItem } from '../types';

export const Insights: React.FC = () => {
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getInsights().then((res) => {
      setInsights(res);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const getIcon = (type: string) => {
    if (type === 'warning') return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    if (type === 'success') return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    return <Info className="w-5 h-5 text-cyan-400" />;
  };

  const getBorderColor = (type: string) => {
    if (type === 'warning') return 'border-amber-500/30';
    if (type === 'success') return 'border-emerald-500/30';
    return 'border-cyan-500/30';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Smart Intelligence & Diagnostic Insights</h2>
        <p className="text-xs text-slate-300">
          Automated rule-based diagnostic alerts, generalization analysis, class imbalance warnings, and actionable recommendations.
        </p>
      </div>

      {/* Insights Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((ins) => (
          <div
            key={ins.id}
            className={`p-6 rounded-3xl glass-panel border ${getBorderColor(ins.type)} space-y-4 flex flex-col justify-between`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/5">
                    {getIcon(ins.type)}
                  </div>
                  <h3 className="text-base font-bold text-white">{ins.title}</h3>
                </div>
                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300">
                  {ins.severity} Severity
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#080B16]/60 border border-white/5 font-mono text-xs text-cyan-300 font-semibold">
                {ins.metric}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {ins.explanation}
              </p>
            </div>

            <div className="pt-3 border-t border-white/5 text-xs">
              <strong className="text-purple-300 font-semibold block mb-1">Recommended Action:</strong>
              <p className="text-slate-300">{ins.recommendation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

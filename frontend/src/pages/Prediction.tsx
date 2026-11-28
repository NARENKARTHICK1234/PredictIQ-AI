import React, { useState, useEffect } from 'react';
import { Wand2, Sparkles, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { ModelSummary, PredictionResult } from '../types';

export const Prediction: React.FC = () => {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [formInputs, setFormInputs] = useState<Record<string, any>>({});
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getModels().then((mods) => {
      setModels(mods);
      if (mods.length > 0) {
        setSelectedModelId(mods[0].id);
        initForm(mods[0]);
      }
    }).catch(console.error);
  }, []);

  const activeModel = models.find((m) => m.id === selectedModelId);

  const initForm = (model: ModelSummary) => {
    const initial: Record<string, any> = {};
    if (model.task_type === 'classification') {
      initial.age = 35;
      initial.income = 65000;
      initial.customer_segment = 'Gold';
      initial.website_visits = 8;
      initial.session_duration = 240;
      initial.pages_viewed = 10;
      initial.previous_purchases = 4;
      initial.average_order_value = 120;
      initial.days_since_last_purchase = 30;
      initial.marketing_channel = 'Organic Search';
      initial.device_type = 'Desktop';
      initial.discount_offered = 15;
      initial.membership_status = 'Standard';
    } else {
      initial.product_category = 'Electronics';
      initial.product_price = 199.99;
      initial.discount_percentage = 10;
      initial.advertising_spend = 850;
      initial.historical_sales = 135;
      initial.inventory_level = 500;
      initial.store_region = 'North America';
      initial.holiday_indicator = 0;
      initial.weekend_indicator = 1;
      initial.season = 'Winter';
      initial.competitor_price = 195.00;
    }
    setFormInputs(initial);
  };

  const handleModelChange = (id: string) => {
    setSelectedModelId(id);
    const mod = models.find((m) => m.id === id);
    if (mod) initForm(mod);
    setPredictionResult(null);
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModelId) return;
    setLoading(true);
    try {
      const res = await api.predictSingle(selectedModelId, formInputs);
      setPredictionResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Prediction Studio</h2>
          <p className="text-xs text-slate-300">
            Interactive real-time supervised inference with dynamic form validation and estimated class probabilities.
          </p>
        </div>

        <select
          value={selectedModelId}
          onChange={(e) => handleModelChange(e.target.value)}
          className="bg-[#0B1020] border border-purple-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none cursor-pointer"
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.algorithm_name} ({m.task_type})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dynamic Input Form */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-cyan-400" />
              Dynamic Input Parameters
            </h3>
            <span className="text-xs text-purple-400 font-semibold">
              Target: {activeModel?.target_column}
            </span>
          </div>

          <form onSubmit={handlePredict} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              {activeModel?.features.map((feat) => {
                const isNum = activeModel.numeric_features.includes(feat);
                return (
                  <div key={feat} className="space-y-1">
                    <label className="text-slate-300 font-medium capitalize truncate block">
                      {feat.replace(/_/g, ' ')}
                    </label>
                    <input
                      type={isNum ? 'number' : 'text'}
                      step={isNum ? 'any' : undefined}
                      value={formInputs[feat] !== undefined ? formInputs[feat] : ''}
                      onChange={(e) =>
                        setFormInputs({
                          ...formInputs,
                          [feat]: isNum ? (parseFloat(e.target.value) || 0) : e.target.value
                        })
                      }
                      className="w-full bg-[#0B1020] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500/50"
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs shadow-glow-purple hover:opacity-95 transition-all"
            >
              {loading ? (
                <>Calculating Inference...</>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Model Prediction
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Output Card */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 flex flex-col justify-between space-y-6">
          <h3 className="text-base font-bold font-display text-white">Inference Result</h3>

          {predictionResult ? (
            <div className="space-y-5 text-center my-auto">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-400 p-[2px] shadow-glow-purple mx-auto">
                <div className="w-full h-full bg-[#080B16] rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-cyan-400" />
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold block mb-1">
                  Estimated {activeModel?.target_column}
                </span>
                <span className="text-4xl font-extrabold font-display text-white tracking-tight">
                  {predictionResult.prediction}
                </span>
                {activeModel?.task_type === 'classification' && (
                  <span className="text-xs text-cyan-300 block mt-1 font-semibold">
                    {predictionResult.prediction === 1 ? 'Customer Likely to Purchase' : 'No Purchase Predicted'}
                  </span>
                )}
                {activeModel?.task_type === 'regression' && (
                  <span className="text-xs text-cyan-300 block mt-1 font-semibold">
                    Units Expected Demand
                  </span>
                )}
              </div>

              {/* Class probabilities if classification */}
              {predictionResult.probability && (
                <div className="p-4 rounded-2xl bg-[#080B16]/80 border border-white/5 space-y-2 text-left">
                  <span className="text-[11px] text-slate-300 font-semibold block">Model Estimated Probabilities:</span>
                  {Object.entries(predictionResult.probability).map(([cls, prob]) => (
                    <div key={cls} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Class {cls} ({cls === '1' ? 'Purchase' : 'No Purchase'}):</span>
                        <span className="text-white font-mono font-bold">{(prob * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full"
                          style={{ width: `${prob * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Confidence interval if regression */}
              {predictionResult.confidence_interval && (
                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs text-slate-300">
                  Estimated 95% Confidence Interval: <strong className="text-cyan-300">[{predictionResult.confidence_interval.lower_bound} - {predictionResult.confidence_interval.upper_bound}]</strong> units
                </div>
              )}
            </div>
          ) : (
            <div className="my-auto text-center space-y-2 py-12">
              <Wand2 className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-400">
                Adjust input parameters on the left and submit to generate on-demand predictions.
              </p>
            </div>
          )}

          <div className="text-[10px] text-slate-400 text-center border-t border-white/5 pt-3">
            Inference executed through trained Scikit-learn Pipeline
          </div>
        </div>
      </div>
    </div>
  );
};

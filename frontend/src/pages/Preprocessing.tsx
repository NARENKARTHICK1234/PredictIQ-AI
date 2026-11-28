import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, CheckCircle2, ShieldCheck, ArrowRight, Sparkles, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export const Preprocessing: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState('customer_purchase_classification');
  const [imputeNum, setImputeNum] = useState('mean');
  const [imputeCat, setImputeCat] = useState('most_frequent');
  const [scaling, setScaling] = useState('standard');
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [previewResult, setPreviewResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    handleRunPreview();
  }, [selectedDataset, imputeNum, imputeCat, scaling, removeDuplicates]);

  const handleRunPreview = async () => {
    setLoading(true);
    try {
      const res = await api.previewPreprocessing({
        dataset_id: selectedDataset,
        imputation_strategy_num: imputeNum,
        imputation_strategy_cat: imputeCat,
        scaling_method: scaling,
        remove_duplicates: removeDuplicates
      });
      setPreviewResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Data Preprocessing Studio</h2>
        <p className="text-xs text-slate-300">
          Configure Scikit-Learn ColumnTransformer and Pipeline to impute, scale, and clean features with zero data leakage.
        </p>
      </div>

      {/* Grid: Controls vs Pipeline Quality Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Card */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-6">
          <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            Pipeline Configuration
          </h3>

          <div className="space-y-4 text-xs">
            {/* Numerical Imputation */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold">Numerical Imputation Strategy</label>
              <select
                value={imputeNum}
                onChange={(e) => setImputeNum(e.target.value)}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                <option value="mean">Mean Imputation (SimpleImputer)</option>
                <option value="median">Median Imputation (Robust to outliers)</option>
                <option value="constant">Constant Value (Fill 0)</option>
              </select>
            </div>

            {/* Categorical Imputation */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold">Categorical Imputation Strategy</label>
              <select
                value={imputeCat}
                onChange={(e) => setImputeCat(e.target.value)}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                <option value="most_frequent">Most Frequent (Mode)</option>
                <option value="constant">Constant ("Missing" token)</option>
              </select>
            </div>

            {/* Feature Scaling */}
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold">Feature Scaling Method</label>
              <select
                value={scaling}
                onChange={(e) => setScaling(e.target.value)}
                className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-3 py-2 text-white outline-none"
              >
                <option value="standard">StandardScaler (Zero mean, unit variance)</option>
                <option value="minmax">MinMaxScaler (Normalized [0, 1])</option>
                <option value="robust">RobustScaler (Median & IQR)</option>
                <option value="none">None (Raw inputs for tree models)</option>
              </select>
            </div>

            {/* Deduplication Switch */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-300 font-semibold">Remove Duplicate Observations</span>
              <input
                type="checkbox"
                checked={removeDuplicates}
                onChange={(e) => setRemoveDuplicates(e.target.checked)}
                className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Quality Score & Diagnostics */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white">Pipeline Quality Assessment</h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
              Fit Strictly on Train Partition
            </span>
          </div>

          {previewResult && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl glass-card border border-white/5">
                <span className="text-xs text-slate-400">Quality Score Before</span>
                <p className="text-2xl font-bold font-display text-amber-400 mt-1">
                  {previewResult.quality_score_before}%
                </p>
              </div>
              <div className="p-4 rounded-2xl glass-card border border-white/5">
                <span className="text-xs text-slate-400">Quality Score After</span>
                <p className="text-2xl font-bold font-display text-emerald-400 mt-1">
                  {previewResult.quality_score_after}%
                </p>
              </div>
              <div className="p-4 rounded-2xl glass-card border border-white/5">
                <span className="text-xs text-slate-400">Missing Values Handled</span>
                <p className="text-2xl font-bold font-display text-cyan-400 mt-1">
                  {previewResult.missing_before} → 0
                </p>
              </div>
              <div className="p-4 rounded-2xl glass-card border border-white/5">
                <span className="text-xs text-slate-400">Duplicates Removed</span>
                <p className="text-2xl font-bold font-display text-purple-400 mt-1">
                  {previewResult.duplicates_before} rows
                </p>
              </div>
            </div>
          )}

          {/* Leakage Prevention Statement */}
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex items-start gap-3 text-xs text-slate-300">
            <ShieldCheck className="w-5 h-5 text-purple-400 min-w-5 mt-0.5" />
            <div>
              <strong className="text-white block font-medium">Data Leakage Prevention Guarantee:</strong>
              Scikit-Learn ColumnTransformer calculates scaling means, standard deviations, and imputation modes strictly 
              from the training fold. Held-out validation and testing records are transformed using the fitted pipeline parameters without prior exposure.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

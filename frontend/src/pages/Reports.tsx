import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle2, FileSpreadsheet, Sparkles, Activity } from 'lucide-react';
import { api } from '../services/api';
import { ModelSummary } from '../types';

export const Reports: React.FC = () => {
  const [models, setModels] = useState<ModelSummary[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    api.getModels().then((mods) => {
      setModels(mods);
      if (mods.length > 0) setSelectedModelId(mods[0].id);
    }).catch(console.error);
  }, []);

  const handleGeneratePdf = async (reportType: string) => {
    setGenerating(true);
    setDownloadUrl(null);
    try {
      const res = await api.generateReport(reportType, undefined, selectedModelId);
      setDownloadUrl(res.download_url);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Reports & Analytical Exports</h2>
        <p className="text-xs text-slate-300">
          Generate comprehensive ReportLab PDF analytical reports and export data in CSV/JSON formats for internship submission.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PDF Generator Panel */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              Official THIRANX Internship PDF Report
            </h3>
            <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
              ReportLab Engine
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Exports a formatted document with task description, data preprocessing methodologies, 
            confusion matrices, ROC curves, residual scatter charts, and conclusion summaries.
          </p>

          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 block">Select Target Model for Detailed Analysis:</label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full bg-[#0B1020] border border-purple-500/20 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.algorithm_name} ({m.task_type}) — Score: {(m.test_score * (m.task_type === 'classification' ? 100 : 1)).toFixed(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => handleGeneratePdf('full_project')}
              disabled={generating}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold text-xs shadow-glow-purple hover:opacity-95 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  Generating Headless ReportLab PDF...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Comprehensive PDF Report
                </>
              )}
            </button>
          </div>

          {downloadUrl && (
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-bold text-white">PDF Report Ready!</span>
              </div>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs flex items-center gap-1.5 hover:bg-emerald-500 transition-all shadow-glow-emerald"
              >
                <Download className="w-4 h-4" />
                Download Report Now
              </a>
            </div>
          )}
        </div>

        {/* Dataset Raw Exports */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Data & Artifact Exports</h3>
          <p className="text-xs text-slate-300">Download raw benchmark datasets and model metadata for external verification.</p>

          <div className="space-y-3 pt-2">
            <a
              href="/data/customer_purchase_classification.csv"
              download
              className="w-full flex items-center justify-between p-3.5 rounded-xl glass-card border border-white/5 hover:border-purple-500/30 text-xs text-white transition-all"
            >
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-purple-400" />
                <span>Classification Dataset (CSV)</span>
              </div>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <a
              href="/data/retail_sales_regression.csv"
              download
              className="w-full flex items-center justify-between p-3.5 rounded-xl glass-card border border-white/5 hover:border-purple-500/30 text-xs text-white transition-all"
            >
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                <span>Regression Dataset (CSV)</span>
              </div>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Database, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Search, Layers, Download } from 'lucide-react';
import { api } from '../services/api';
import { DatasetMeta, DatasetProfile } from '../types';

export const Datasets: React.FC = () => {
  const [datasets, setDatasets] = useState<DatasetMeta[]>([]);
  const [selectedId, setSelectedId] = useState<string>('customer_purchase_classification');
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [preview, setPreview] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getDatasets().then((ds) => {
      setDatasets(ds);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    Promise.all([api.getDatasetProfile(selectedId), api.getDatasetPreview(selectedId, 15)])
      .then(([prof, prev]) => {
        setProfile(prof);
        setPreview(prev);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedId]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Dataset Management</h2>
          <p className="text-xs text-slate-300">
            Ingest, profile, and validate classification and regression datasets for machine learning.
          </p>
        </div>
      </div>

      {/* Dataset Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {datasets.map((d) => (
          <div
            key={d.id}
            onClick={() => setSelectedId(d.id)}
            className={`p-5 rounded-2xl cursor-pointer transition-all ${
              selectedId === d.id
                ? 'glass-panel-glow border-purple-500/50 shadow-glow-purple'
                : 'glass-card border-white/10 hover:border-purple-500/30'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                {d.task_type}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
                {d.is_sample ? 'Synthetic Benchmark' : 'User Upload'}
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-1">{d.name}</h3>
            <p className="text-xs text-slate-300 line-clamp-2 mb-4">{d.description}</p>
            <div className="flex items-center gap-6 text-xs text-slate-400">
              <div><strong className="text-white">{d.rows?.toLocaleString()}</strong> Rows</div>
              <div><strong className="text-white">{d.columns}</strong> Columns</div>
              <div>Target: <strong className="text-cyan-300">{d.target_column}</strong></div>
            </div>
          </div>
        ))}
      </div>

      {/* Profile Overview Stats */}
      {profile && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl glass-card border border-white/5">
            <span className="text-xs text-slate-300 uppercase font-semibold">Target Variable</span>
            <p className="text-lg font-bold font-display text-cyan-400 mt-1">{profile.target_column}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5">
            <span className="text-xs text-slate-300 uppercase font-semibold">Missing Values</span>
            <p className="text-lg font-bold font-display text-amber-400 mt-1">{profile.missing_total} cells</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5">
            <span className="text-xs text-slate-300 uppercase font-semibold">Controlled Duplicates</span>
            <p className="text-lg font-bold font-display text-purple-400 mt-1">{profile.duplicate_rows} rows</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5">
            <span className="text-xs text-slate-300 uppercase font-semibold">Task Format</span>
            <p className="text-lg font-bold font-display text-emerald-400 mt-1 capitalize">{profile.task_type}</p>
          </div>
        </div>
      )}

      {/* Dataset Preview Table */}
      {preview && (
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-white">Dataset Records Preview</h3>
            <span className="text-xs text-slate-400">Showing first {preview.rows?.length} records</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-[#0B1020] text-slate-200 uppercase text-[10px] tracking-wider border-b border-white/10">
                <tr>
                  {preview.columns?.map((col: string) => (
                    <th key={col} className="px-4 py-3 font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-[#080B16]/50">
                {preview.rows?.map((row: any, idx: number) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    {preview.columns?.map((col: string) => (
                      <td key={col} className="px-4 py-2.5 truncate max-w-[150px]">
                        {row[col] !== null && row[col] !== undefined ? String(row[col]) : <span className="text-amber-400 italic">null</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

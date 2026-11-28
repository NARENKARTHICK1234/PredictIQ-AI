import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Sparkles, Database, Search, Bell, Activity } from 'lucide-react';

interface HeaderProps {
  currentDataset?: string;
  onDatasetChange?: (id: string) => void;
  datasets?: Array<{ id: string; name: string }>;
}

export const Header: React.FC<HeaderProps> = ({ currentDataset, onDatasetChange, datasets = [] }) => {
  const location = useLocation();

  // Convert current pathname into title & breadcrumb
  const getPageTitle = (path: string) => {
    const map: Record<string, string> = {
      '/dashboard': 'Overview Dashboard',
      '/datasets': 'Dataset Management',
      '/preprocessing': 'Data Preprocessing',
      '/eda': 'Exploratory Data Analysis',
      '/features': 'Feature Engineering',
      '/algorithms': 'Algorithm Selection',
      '/training': 'Model Training Studio',
      '/comparison': 'Model Comparison',
      '/evaluation': 'Model Performance Evaluation',
      '/prediction': 'Prediction Studio',
      '/explainability': 'Explainable AI',
      '/insights': 'Smart Insights',
      '/reports': 'Reports & Export',
      '/settings': 'Platform Settings'
    };
    return map[path] || 'PredictIQ AI';
  };

  return (
    <header className="sticky top-0 z-30 px-6 py-4 glass-panel border-b border-purple-500/15 flex items-center justify-between">
      {/* Title & Breadcrumbs */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link to="/dashboard" className="hover:text-purple-400 transition-colors">App</Link>
          <span>/</span>
          <span className="text-cyan-400 font-medium">{getPageTitle(location.pathname)}</span>
        </div>
        <h1 className="text-lg font-bold font-display text-white tracking-tight">
          {getPageTitle(location.pathname)}
        </h1>
      </div>

      {/* Dataset quick selector & Global controls */}
      <div className="flex items-center gap-4">
        {/* Dataset Selector */}
        {datasets.length > 0 && (
          <div className="flex items-center gap-2 bg-[#0B1020] border border-purple-500/20 px-3 py-1.5 rounded-xl text-xs">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={currentDataset || datasets[0]?.id}
              onChange={(e) => onDatasetChange && onDatasetChange(e.target.value)}
              className="bg-transparent text-slate-200 outline-none cursor-pointer text-xs"
            >
              {datasets.map((d) => (
                <option key={d.id} value={d.id} className="bg-[#0B1020] text-slate-200">
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Task indicator badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-medium">
          <Activity className="w-3.5 h-3.5 text-purple-400" />
          <span>Task 02: Supervised Learning</span>
        </div>
      </div>
    </header>
  );
};

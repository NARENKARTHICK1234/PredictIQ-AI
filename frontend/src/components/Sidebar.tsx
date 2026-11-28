import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, Database, SlidersHorizontal, BarChart3, Binary,
  BrainCircuit, Activity, GitCompare, CheckCircle2, Wand2,
  FileText, Settings, Home, Compass, Sparkles, ChevronLeft
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onToggle }) => {
  const navSections = [
    {
      group: 'OVERVIEW',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Dataset Management', path: '/datasets', icon: Database },
        { name: 'Exploratory Data Analysis', path: '/eda', icon: BarChart3 },
      ]
    },
    {
      group: 'DATA PREPARATION',
      items: [
        { name: 'Data Preprocessing', path: '/preprocessing', icon: SlidersHorizontal },
        { name: 'Feature Engineering', path: '/features', icon: Binary },
      ]
    },
    {
      group: 'MACHINE LEARNING',
      items: [
        { name: 'Algorithm Selection', path: '/algorithms', icon: BrainCircuit },
        { name: 'Model Training Studio', path: '/training', icon: Activity },
        { name: 'Model Comparison', path: '/comparison', icon: GitCompare },
        { name: 'Model Evaluation', path: '/evaluation', icon: CheckCircle2 },
      ]
    },
    {
      group: 'PREDICTIVE INTELLIGENCE',
      items: [
        { name: 'Prediction Studio', path: '/prediction', icon: Wand2 },
        { name: 'Explainable AI', path: '/explainability', icon: Compass },
        { name: 'Smart Insights', path: '/insights', icon: Sparkles },
      ]
    },
    {
      group: 'MANAGEMENT',
      items: [
        { name: 'Reports & Export', path: '/reports', icon: FileText },
        { name: 'Settings', path: '/settings', icon: Settings },
        { name: 'Back to Home', path: '/', icon: Home, isHome: true },
      ]
    }
  ];

  return (
    <aside className={`h-screen sticky top-0 flex flex-col glass-panel border-r border-purple-500/15 z-40 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-white/5">
        <Link to="/" className="flex items-center gap-3 overflow-hidden">
          <div className="min-w-10 w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-400 p-[1px] shadow-glow-purple">
            <div className="w-full h-full bg-[#080B16] rounded-xl flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-display font-bold text-base text-white tracking-tight">
                PredictIQ<span className="text-cyan-400">.AI</span>
              </span>
              <span className="text-[10px] text-purple-400 uppercase tracking-widest font-semibold">
                Enterprise Studio
              </span>
            </div>
          )}
        </Link>
        {onToggle && (
          <button 
            onClick={onToggle}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Nav Items List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((sec, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
                {sec.group}
              </p>
            )}
            {sec.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600/30 via-indigo-600/20 to-cyan-500/10 text-cyan-300 border border-purple-500/40 shadow-glow-purple'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`
                  }
                  title={collapsed ? item.name : undefined}
                >
                  <Icon className="w-4 h-4 min-w-4 text-purple-400" />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      {!collapsed && (
        <div className="p-4 border-t border-white/5 bg-[#080B16]/40">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] text-slate-300 font-medium">FastAPI Engine Online</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">8 Supervised Models Ready</p>
        </div>
      )}
    </aside>
  );
};

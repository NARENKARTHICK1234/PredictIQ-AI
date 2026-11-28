import React, { useState } from 'react';
import { Settings as SettingsIcon, Sliders, Moon, Sun, Monitor, CheckCircle2 } from 'lucide-react';

export const Settings: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>('dark');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [defaultAlgorithm, setDefaultAlgorithm] = useState('random_forest_clf');
  const [defaultSplit, setDefaultSplit] = useState(0.2);
  const [defaultFolds, setDefaultFolds] = useState(5);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('predictiq_settings', JSON.stringify({
      theme, reducedMotion, defaultAlgorithm, defaultSplit, defaultFolds
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">Platform Settings & Preferences</h2>
        <p className="text-xs text-slate-300">
          Customize UI aesthetics, animation rendering intensities, and default machine learning parameters.
        </p>
      </div>

      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-6">
        {/* Theme Preference */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-white uppercase tracking-wider block">Interface Theme</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'dark', label: 'Dark Cyberpunk', icon: Moon },
              { id: 'light', label: 'Light Studio', icon: Sun },
              { id: 'system', label: 'System Default', icon: Monitor },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as any)}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-semibold border transition-all ${
                    theme === t.id
                      ? 'bg-purple-600/30 border-purple-500 text-white shadow-glow-purple'
                      : 'glass-card border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animation & Visuals */}
        <div className="pt-4 border-t border-white/5 space-y-3">
          <label className="text-xs font-bold text-white uppercase tracking-wider block">Display & Performance</label>
          <div className="flex items-center justify-between p-4 rounded-2xl glass-card border border-white/5">
            <div>
              <span className="text-xs font-semibold text-white block">Reduced Motion Mode</span>
              <p className="text-[11px] text-slate-400">Diminishes 3D background particle velocities for low-power devices.</p>
            </div>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="w-4 h-4 accent-purple-600 cursor-pointer"
            />
          </div>
        </div>

        {/* Machine Learning Defaults */}
        <div className="pt-4 border-t border-white/5 space-y-4">
          <label className="text-xs font-bold text-white uppercase tracking-wider block">Machine Learning Training Defaults</label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <span className="text-slate-300 font-medium">Default Train-Test Split</span>
              <select
                value={defaultSplit}
                onChange={(e) => setDefaultSplit(parseFloat(e.target.value))}
                className="w-full bg-[#0B1020] border border-white/10 rounded-xl px-3 py-2 text-white"
              >
                <option value={0.15}>85% Train / 15% Test</option>
                <option value={0.20}>80% Train / 20% Test (Standard)</option>
                <option value={0.25}>75% Train / 25% Test</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="text-slate-300 font-medium">Default Cross-Validation Folds</span>
              <select
                value={defaultFolds}
                onChange={(e) => setDefaultFolds(parseInt(e.target.value))}
                className="w-full bg-[#0B1020] border border-white/10 rounded-xl px-3 py-2 text-white"
              >
                <option value={3}>3-Fold Cross Validation</option>
                <option value={5}>5-Fold Stratified Cross Validation</option>
                <option value={10}>10-Fold Cross Validation</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="pt-4 border-t border-white/5 flex items-center justify-between">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-purple transition-all"
          >
            Save Preferences
          </button>
          {saved && (
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Preferences Saved Locally
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

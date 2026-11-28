import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  glowColor?: 'purple' | 'cyan' | 'emerald' | 'magenta' | 'amber';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon: Icon,
  glowColor = 'purple'
}) => {
  const glowMap = {
    purple: 'border-purple-500/25 hover:border-purple-500/50 shadow-glow-purple',
    cyan: 'border-cyan-500/25 hover:border-cyan-500/50 shadow-glow-cyan',
    emerald: 'border-emerald-500/25 hover:border-emerald-500/50',
    magenta: 'border-fuchsia-500/25 hover:border-fuchsia-500/50 shadow-glow-magenta',
    amber: 'border-amber-500/25 hover:border-amber-500/50',
  };

  const iconColorMap = {
    purple: 'text-purple-400 bg-purple-500/15',
    cyan: 'text-cyan-400 bg-cyan-500/15',
    emerald: 'text-emerald-400 bg-emerald-500/15',
    magenta: 'text-fuchsia-400 bg-fuchsia-500/15',
    amber: 'text-amber-400 bg-amber-500/15',
  };

  return (
    <div className={`p-5 rounded-2xl glass-card border transition-all duration-300 ${glowMap[glowColor]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {title}
        </span>
        <div className={`p-2 rounded-xl ${iconColorMap[glowColor]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold font-display text-white tracking-tight">
          {value !== undefined && value !== null ? value : 'Not Trained'}
        </span>
        {change && (
          <span className={`text-xs font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-[11px] text-slate-300 mt-1 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};

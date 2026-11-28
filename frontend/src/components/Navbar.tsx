import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cpu, ArrowRight, Sparkles, Layers, ShieldCheck } from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-3 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-2xl glass-panel-glow gap-2">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-[1px] shadow-glow-purple">
            <div className="w-full h-full bg-[#080B16] rounded-xl flex items-center justify-center">
              <Cpu className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-300 bg-clip-text text-transparent">
              PredictIQ<span className="text-cyan-400">.AI</span>
            </span>
            <span className="text-[9px] text-purple-400 tracking-wider uppercase font-semibold whitespace-nowrap">
              THIRANX DS Task 2
            </span>
          </div>
        </Link>

        {/* Center Links */}
        <div className="hidden lg:flex items-center gap-6 text-xs sm:text-sm font-medium text-slate-300">
          <Link to="/" className="hover:text-cyan-400 transition-colors">Home</Link>
          <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
          <Link to="/algorithms" className="hover:text-cyan-400 transition-colors">Algorithms</Link>
          <a href="#workflow" className="hover:text-cyan-400 transition-colors">Workflow</a>
          <a href="#about" className="hover:text-cyan-400 transition-colors">About</a>
        </div>

        {/* Action CTAs */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/training"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl text-slate-300 hover:text-white transition-colors border border-purple-500/30 hover:border-purple-500/60"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Train Model
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-purple hover:opacity-95 transition-all"
          >
            Explore Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </nav>
  );
};

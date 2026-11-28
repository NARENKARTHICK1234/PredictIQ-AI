import React, { useState, useEffect } from 'react';
import { BarChart3, Database, TrendingUp, Sparkles } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { api } from '../services/api';

export const EDA: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState('customer_purchase_classification');
  const [edaData, setEdaData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getEDA(selectedDataset).then((data) => {
      setEdaData(data);
      setLoading(false);
    }).catch(console.error);
  }, [selectedDataset]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Exploratory Data Analysis</h2>
          <p className="text-xs text-slate-300">
            Univariate statistical distributions, category frequencies, and feature relationships with the target variable.
          </p>
        </div>

        <select
          value={selectedDataset}
          onChange={(e) => setSelectedDataset(e.target.value)}
          className="bg-[#0B1020] border border-purple-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none cursor-pointer"
        >
          <option value="customer_purchase_classification">Customer Purchase Classification</option>
          <option value="retail_sales_regression">Retail Sales Demand Regression</option>
        </select>
      </div>

      {/* Target Correlation Bar Chart */}
      {edaData?.target_correlations && edaData.target_correlations.length > 0 && (
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-display text-white">Target Correlation Ranking</h3>
              <p className="text-xs text-slate-300">Pearson correlation coefficient (r) with target: {edaData.target_column}</p>
            </div>
            <span className="text-xs text-cyan-400 font-semibold">Bivariate Analysis</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={edaData.target_correlations} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                <XAxis dataKey="feature" stroke="#94A3B8" fontSize={10} angle={-25} textAnchor="end" />
                <YAxis stroke="#94A3B8" fontSize={10} domain={[-1, 1]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1020', borderColor: '#7C3AED', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="correlation" fill="#22D3EE" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Numerical Feature Distribution Histograms */}
      {edaData?.numeric_distributions && (
        <div className="space-y-4">
          <h3 className="text-base font-bold font-display text-white">Univariate Numerical Distributions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(edaData.numeric_distributions).map(([feat, bins]: [string, any]) => (
              <div key={feat} className="p-5 rounded-2xl glass-card border border-white/5 space-y-3">
                <span className="text-xs font-bold text-white capitalize">{feat.replace(/_/g, ' ')}</span>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bins}>
                      <XAxis dataKey="bin" stroke="#94A3B8" fontSize={8} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={8} width={25} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1020', fontSize: '11px' }} />
                      <Bar dataKey="count" fill="#A855F7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

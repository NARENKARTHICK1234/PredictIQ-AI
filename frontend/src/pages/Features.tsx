import React, { useState, useEffect } from 'react';
import { Binary, CheckCircle2, Sliders, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../services/api';

export const Features: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState('customer_purchase_classification');
  const [featureData, setFeatureData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.analyzeFeatures({
      dataset_id: selectedDataset,
      target_column: selectedDataset === 'customer_purchase_classification' ? 'purchase_status' : 'sales_quantity',
      task_type: selectedDataset === 'customer_purchase_classification' ? 'classification' : 'regression'
    }).then((data) => {
      setFeatureData(data);
      setLoading(false);
    }).catch(console.error);
  }, [selectedDataset]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Feature Engineering Studio</h2>
          <p className="text-xs text-slate-300">
            Inspect mutual information scores, variance thresholds, and feature selection relevance.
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

      {/* Mutual Information Chart */}
      {featureData?.mutual_information && (
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-display text-white">Mutual Information with Target</h3>
              <p className="text-xs text-slate-300">Non-linear dependency measure between predictive features and target outcome</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
              Information Gain
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureData.mutual_information} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2545" />
                <XAxis dataKey="feature" stroke="#94A3B8" fontSize={10} angle={-25} textAnchor="end" />
                <YAxis stroke="#94A3B8" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1020', borderColor: '#7C3AED', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="mutual_information" name="MI Score" fill="#A855F7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Variance Analysis Table */}
      {featureData?.variance_analysis && (
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Feature Variance Threshold Analysis</h3>
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-[#0B1020] text-slate-200 uppercase text-[10px] tracking-wider border-b border-white/10">
                <tr>
                  <th className="px-4 py-3 font-semibold">Feature</th>
                  <th className="px-4 py-3 font-semibold">Variance</th>
                  <th className="px-4 py-3 font-semibold">Std Deviation</th>
                  <th className="px-4 py-3 font-semibold">Variance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-[#080B16]/50">
                {featureData.variance_analysis.map((row: any) => (
                  <tr key={row.feature} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-white">{row.feature}</td>
                    <td className="px-4 py-2.5">{row.variance}</td>
                    <td className="px-4 py-2.5">{row.std}</td>
                    <td className="px-4 py-2.5">
                      {row.is_low_variance ? (
                        <span className="text-amber-400 font-semibold">Low Variance (&lt; 0.01)</span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">Optimal Variance</span>
                      )}
                    </td>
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

import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { PageBackground } from '../components/backgrounds/PageBackground';
import { api } from '../services/api';
import { DatasetMeta } from '../types';

export const DashboardLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [datasets, setDatasets] = useState<DatasetMeta[]>([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('customer_purchase_classification');

  useEffect(() => {
    api.getDatasets().then((ds) => {
      setDatasets(ds);
      if (ds.length > 0 && !selectedDatasetId) {
        setSelectedDatasetId(ds[0].id);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="relative min-h-screen flex text-slate-100 overflow-x-hidden">
      <PageBackground />
      
      {/* Collapsible Left Sidebar */}
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        <Header 
          currentDataset={selectedDatasetId}
          onDatasetChange={setSelectedDatasetId}
          datasets={datasets.map(d => ({ id: d.id, name: d.name }))}
        />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet context={{ selectedDatasetId, setSelectedDatasetId, datasets }} />
        </main>
      </div>
    </div>
  );
};

import { DatasetMeta, DatasetProfile, ModelSummary, PredictionResult, InsightItem } from '../types';

const API_BASE = '/api';

export const api = {
  getOverview: async () => {
    const res = await fetch(`${API_BASE}/overview`);
    return res.json();
  },

  getDatasets: async (): Promise<DatasetMeta[]> => {
    const res = await fetch(`${API_BASE}/datasets`);
    return res.json();
  },

  getDatasetPreview: async (id: string, limit = 25) => {
    const res = await fetch(`${API_BASE}/datasets/${id}/preview?limit=${limit}`);
    return res.json();
  },

  getDatasetProfile: async (id: string): Promise<DatasetProfile> => {
    const res = await fetch(`${API_BASE}/datasets/${id}/profile`);
    return res.json();
  },

  getEDA: async (id: string) => {
    const res = await fetch(`${API_BASE}/eda/${id}`);
    return res.json();
  },

  previewPreprocessing: async (config: any) => {
    const res = await fetch(`${API_BASE}/preprocessing/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return res.json();
  },

  analyzeFeatures: async (data: { dataset_id: string; target_column: string; task_type: string }) => {
    const res = await fetch(`${API_BASE}/features/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  getAlgorithms: async () => {
    const res = await fetch(`${API_BASE}/algorithms`);
    return res.json();
  },

  trainModel: async (data: any) => {
    const res = await fetch(`${API_BASE}/models/train`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  getModels: async (datasetId?: string, taskType?: string): Promise<ModelSummary[]> => {
    let url = `${API_BASE}/models`;
    const params = new URLSearchParams();
    if (datasetId) params.append('dataset_id', datasetId);
    if (taskType) params.append('task_type', taskType);
    if (params.toString()) url += `?${params.toString()}`;
    const res = await fetch(url);
    return res.json();
  },

  getModelMetrics: async (modelId: string): Promise<ModelSummary> => {
    const res = await fetch(`${API_BASE}/models/${modelId}/metrics`);
    return res.json();
  },

  getModelExplanation: async (modelId: string) => {
    const res = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId })
    });
    return res.json();
  },

  predictSingle: async (modelId: string, inputs: Record<string, any>): Promise<PredictionResult> => {
    const res = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId, inputs })
    });
    return res.json();
  },

  predictBatch: async (modelId: string, records: any[]) => {
    const res = await fetch(`${API_BASE}/predict/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId, records })
    });
    return res.json();
  },

  getPredictionHistory: async (): Promise<PredictionResult[]> => {
    const res = await fetch(`${API_BASE}/predictions/history`);
    return res.json();
  },

  getInsights: async (): Promise<InsightItem[]> => {
    const res = await fetch(`${API_BASE}/insights`);
    return res.json();
  },

  generateReport: async (reportType: string, datasetId?: string, modelId?: string) => {
    const res = await fetch(`${API_BASE}/reports/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_type: reportType, dataset_id: datasetId, model_id: modelId })
    });
    return res.json();
  }
};

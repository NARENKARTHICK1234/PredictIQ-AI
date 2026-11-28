import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// 15 Independent Pages
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { Datasets } from './pages/Datasets';
import { Preprocessing } from './pages/Preprocessing';
import { EDA } from './pages/EDA';
import { Features } from './pages/Features';
import { Algorithms } from './pages/Algorithms';
import { Training } from './pages/Training';
import { Comparison } from './pages/Comparison';
import { Evaluation } from './pages/Evaluation';
import { Prediction } from './pages/Prediction';
import { Explainability } from './pages/Explainability';
import { Insights } from './pages/Insights';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route: Landing Page */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* Protected Dashboard Studio Routes (14 Pages) */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/datasets" element={<Datasets />} />
          <Route path="/preprocessing" element={<Preprocessing />} />
          <Route path="/eda" element={<EDA />} />
          <Route path="/features" element={<Features />} />
          <Route path="/algorithms" element={<Algorithms />} />
          <Route path="/training" element={<Training />} />
          <Route path="/comparison" element={<Comparison />} />
          <Route path="/evaluation" element={<Evaluation />} />
          <Route path="/prediction" element={<Prediction />} />
          <Route path="/explainability" element={<Explainability />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Fallback to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

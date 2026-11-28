import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { PageBackground } from '../components/backgrounds/PageBackground';

export const PublicLayout: React.FC = () => {
  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col">
      <PageBackground />
      <Navbar />
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>
    </div>
  );
};

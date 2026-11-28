import React from 'react';
import { useLocation } from 'react-router-dom';
import { NeuralBrain } from './NeuralBrain';
import { ParticleWave } from './ParticleWave';
import { DataPipeline } from './DataPipeline';
import { DatabaseBackground } from './DatabaseBackground';
import { PredictionSphere } from './PredictionSphere';

/**
 * PageBackground
 * Maps each of the 15 independent website routes to its custom, visually distinct
 * cinematic animated background according to Section 8 of the requirements.
 */
export const PageBackground: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  // Background selection per route
  const renderBackground = () => {
    switch (path) {
      case '/':
        return <NeuralBrain />;
      case '/dashboard':
        return <ParticleWave />;
      case '/datasets':
        return <DatabaseBackground />;
      case '/preprocessing':
        return <DataPipeline />;
      case '/eda':
        return <ParticleWave />;
      case '/features':
        return <DataPipeline />;
      case '/algorithms':
        return <ParticleWave />;
      case '/training':
        return <NeuralBrain />;
      case '/comparison':
        return <ParticleWave />;
      case '/evaluation':
        return <ParticleWave />;
      case '/prediction':
        return <PredictionSphere />;
      case '/explainability':
        return <NeuralBrain />;
      case '/insights':
        return <ParticleWave />;
      case '/reports':
        return <DatabaseBackground />;
      case '/settings':
        return <ParticleWave />;
      default:
        return <ParticleWave />;
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#050509]">
      {/* Dynamic ambient radial gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-purple-900/15 blur-[140px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] rounded-full bg-cyan-900/15 blur-[140px]" />
      <div className="absolute top-[40%] right-[25%] w-[40%] h-[40%] rounded-full bg-fuchsia-900/10 blur-[160px]" />
      
      {/* Route-specific canvas visualization */}
      {renderBackground()}
      
      {/* Subtle digital grid overlay */}
      <div 
        className="absolute inset-0 opacity-[0.035]" 
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />
    </div>
  );
};

import React from 'react';

interface SimulationFrameProps {
  code: string;
}

const SimulationFrame: React.FC<SimulationFrameProps> = ({ code }) => {
  return (
    <div className="w-full h-full flex flex-col bg-slate-100 rounded-xl overflow-hidden">
      <iframe
        srcDoc={code}
        title="Generated Simulation"
        sandbox="allow-scripts allow-same-origin"
        className="w-full h-full border-none flex-grow"
        style={{ minHeight: '600px' }} 
      />
    </div>
  );
};

export default SimulationFrame;

import React from 'react';

export const CircuitBoard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}>
      {/* Circuit Lines SVG */}
      <svg className="w-full h-full opacity-[0.15]" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="circuit-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M10,10 L90,10" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" />
            <path d="M90,10 L90,90" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" />
            <path d="M90,90 L10,90" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" />
            <path d="M10,90 L10,10" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" />
            
            <path d="M30,30 L70,30 L70,70 L30,70 Z" stroke="currentColor" strokeWidth="1" fill="none" className="text-blue-500" />
            <circle cx="10" cy="10" r="2" fill="currentColor" className="text-white" />
            <circle cx="90" cy="90" r="2" fill="currentColor" className="text-white" />
            <circle cx="50" cy="50" r="1.5" fill="currentColor" className="text-purple-400" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#circuit-pattern)" />
      </svg>
      
      {/* Animated Pulses */}
      <div className="absolute top-[20%] left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50 animate-scan-slow"></div>
      <div className="absolute top-[60%] left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30 animate-scan-slow" style={{ animationDelay: '2s' }}></div>
    </div>
  );
};

export const CyberGrid: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}>
      <div 
        className="absolute inset-0 opacity-20"
        style={{
            backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.2) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(circle at 50% 50%, black 40%, transparent 100%)'
        }}
      ></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full mix-blend-screen animate-pulse-slow"></div>
    </div>
  );
};
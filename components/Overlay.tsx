
import React from 'react';

interface OverlayProps {
  progress: number;
}

const Overlay: React.FC<OverlayProps> = ({ progress }) => {
  // Calculate current page based on progress for 6 items
  const currentPage = Math.min(6, Math.max(1, Math.round(progress * 5) + 1));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex flex-col justify-between p-8 md:p-12">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="group pointer-events-auto cursor-pointer">
          <h1 className="text-xl font-medium tracking-[0.2em] text-white">ASMOBIUS</h1>
          <p className="text-[10px] tracking-[0.3em] text-white/40 mt-1 uppercase">Architectural Studio</p>
        </div>
        
        <nav className="hidden md:flex space-x-12 pointer-events-auto">
          {['Projects', 'Studio', 'Vision', 'Contact'].map((item) => (
            <a key={item} href="#" className="text-xs uppercase tracking-widest text-white/50 hover:text-white transition-colors duration-300">
              {item}
            </a>
          ))}
        </nav>
      </div>

      {/* Footer / Progress */}
      <div className="flex justify-between items-end">
        <div className="text-[10px] uppercase tracking-widest text-white/40 flex flex-col gap-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-white text-lg font-light">0{currentPage}</span>
            <span className="text-white/20">/</span>
            <span>06</span>
          </div>
          <div className="w-32 h-[1px] bg-white/10 relative">
            <div 
              className="absolute h-full bg-white transition-all duration-500 ease-out" 
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-[9px] uppercase tracking-[0.4em] text-white/30 rotate-90 origin-right whitespace-nowrap">
            Explore Space
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overlay;

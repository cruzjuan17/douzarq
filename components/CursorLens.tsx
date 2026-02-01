
import React, { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../constants';
import ProjectCard from './ProjectCard';
import Overlay from './Overlay';

interface CursorLensProps {
  currentX: number;
  parallaxOffset: { x: number; y: number };
  windowWidth: number;
  progress: number;
}

const CursorLens: React.FC<CursorLensProps> = ({ currentX, parallaxOffset, windowWidth, progress }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  // Fix: Provide initial value for useRef to resolve "Expected 1 arguments, but got 0" error on line 18 (shifted from 17)
  const rafRef = useRef<number | null>(null);

  const ZOOM_LEVEL = 1.45;
  const LENS_SIZE = 150; // Increased as requested

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      const lerpFactor = 0.2;
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * lerpFactor;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * lerpFactor;

      setPosition({
        x: currentPos.current.x,
        y: currentPos.current.y
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Magnification offset calculations
  const lensCenterX = position.x;
  const lensCenterY = position.y;

  const magnifiedContentX = -lensCenterX * ZOOM_LEVEL + (LENS_SIZE / 2);
  const magnifiedContentY = -lensCenterY * ZOOM_LEVEL + (LENS_SIZE / 2);

  return (
    <div
      className="fixed pointer-events-none z-[60] will-change-transform"
      style={{
        left: 0,
        top: 0,
        width: `${LENS_SIZE}px`,
        height: `${LENS_SIZE}px`,
        transform: `translate3d(${position.x - LENS_SIZE / 2}px, ${position.y - LENS_SIZE / 2}px, 0)`,
      }}
    >
      {/* The Lens Container */}
      <div 
        className="w-full h-full rounded-full border border-white/50 overflow-hidden bg-black shadow-[0_0_50px_rgba(0,0,0,0.7)]"
        style={{
          maskImage: 'radial-gradient(circle, black 65%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle, black 65%, transparent 72%)',
        }}
      >
        {/* Magnified Stage */}
        <div 
          className="absolute will-change-transform"
          style={{
            width: '100vw',
            height: '100vh',
            transform: `translate3d(${magnifiedContentX}px, ${magnifiedContentY}px, 0) scale(${ZOOM_LEVEL})`,
            transformOrigin: '0 0'
          }}
        >
            <Overlay progress={progress} />

            <div 
                className="absolute top-0 left-0 h-full flex"
                style={{
                    transform: `translate3d(${currentX + parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
                }}
            >
                {PROJECTS.map((project, index) => (
                    <ProjectCard 
                        key={`zoom-${project.id}`} 
                        project={project} 
                        index={index} 
                        containerX={currentX} 
                        windowWidth={windowWidth}
                    />
                ))}
            </div>

            <div className="fixed inset-0 pointer-events-none flex justify-between px-12 md:px-24">
              <div className="w-[1px] h-full bg-white/10"></div>
              <div className="w-[1px] h-full bg-white/10"></div>
              <div className="w-[1px] h-full bg-white/10"></div>
            </div>
        </div>
      </div>
      
      {/* Precision Crosshair / Pointer - Slightly larger */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 pointer-events-none opacity-90">
        <div className="absolute top-1/2 left-0 w-full h-[0.5px] bg-white"></div>
        <div className="absolute left-1/2 top-0 w-[0.5px] h-full bg-white"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full"></div>
      </div>
    </div>
  );
};

export default CursorLens;

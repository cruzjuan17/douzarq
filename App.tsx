
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PROJECTS, LERP_FACTOR, MOUSE_PARALLAX_STRENGTH } from './constants';
import ProjectCard from './components/ProjectCard';
import Overlay from './components/Overlay';
import CursorLens from './components/CursorLens';

const App: React.FC = () => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [currentX, setCurrentX] = useState(0);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [progress, setProgress] = useState(0);
  const [isBlurring, setIsBlurring] = useState(false);

  const activeIndexRef = useRef(0);
  const targetXRef = useRef(0);
  const currentXRef = useRef(0);
  // Fix: Provide initial value for useRef to resolve "Expected 1 arguments, but got 0" error on line 18 (shifted from 17)
  const rafRef = useRef<number | null>(null);
  const isWheeling = useRef(false);
  const wheelTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync window width
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Inertial movement loop
  const animate = useCallback(() => {
    const diff = targetXRef.current - currentXRef.current;
    
    // Manage blur effect based on motion speed
    const movingSpeed = Math.abs(diff);
    if (movingSpeed > 150) {
      if (!isBlurring) setIsBlurring(true);
    } else if (movingSpeed < 20) {
      if (isBlurring) setIsBlurring(false);
    }

    if (Math.abs(diff) > 0.01) {
      currentXRef.current += diff * LERP_FACTOR;
      setCurrentX(currentXRef.current);
      
      const totalScrollable = (PROJECTS.length - 1) * windowWidth;
      const p = Math.abs(currentXRef.current) / (totalScrollable || 1);
      setProgress(Math.min(1, Math.max(0, p)));
    }

    rafRef.current = requestAnimationFrame(animate);
  }, [windowWidth, isBlurring]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  // Handle Page Snapping Logic
  const navigateTo = useCallback((index: number) => {
    const newIndex = Math.min(Math.max(0, index), PROJECTS.length - 1);
    activeIndexRef.current = newIndex;
    targetXRef.current = -newIndex * windowWidth;
  }, [windowWidth]);

  // Robust Wheel Navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      
      if (isWheeling.current) return;

      const delta = e.deltaY || e.deltaX;
      if (Math.abs(delta) < 5) return; 

      isWheeling.current = true;
      
      if (delta > 0) {
        navigateTo(activeIndexRef.current + 1);
      } else {
        navigateTo(activeIndexRef.current - 1);
      }

      if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
      wheelTimeout.current = setTimeout(() => {
        isWheeling.current = false;
      }, 300); // Faster cooldown for snappier multi-page scrolling
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
    };
  }, [navigateTo]);

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isWheeling.current) return;

      let nextIdx = activeIndexRef.current;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
          nextIdx = activeIndexRef.current + 1;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          nextIdx = activeIndexRef.current - 1;
          break;
        default:
          return;
      }

      if (nextIdx !== activeIndexRef.current) {
        isWheeling.current = true;
        navigateTo(nextIdx);

        if (wheelTimeout.current) clearTimeout(wheelTimeout.current);
        wheelTimeout.current = setTimeout(() => {
          isWheeling.current = false;
        }, 300);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateTo]);

  useEffect(() => {
    targetXRef.current = -activeIndexRef.current * windowWidth;
  }, [windowWidth]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const normX = (clientX / windowWidth) - 0.5;
    const normY = (clientY / window.innerHeight) - 0.5;

    setParallaxOffset({
      x: normX * MOUSE_PARALLAX_STRENGTH,
      y: normY * MOUSE_PARALLAX_STRENGTH
    });
  };

  return (
    <main 
      className="relative w-screen h-screen overflow-hidden bg-black cursor-none"
      onMouseMove={handleMouseMove}
    >
      <Overlay progress={progress} />
      <CursorLens 
        currentX={currentX} 
        parallaxOffset={parallaxOffset} 
        windowWidth={windowWidth} 
        progress={progress}
      />

      <div 
        className="absolute top-0 left-0 h-full flex transition-[filter] duration-200 ease-in-out will-change-transform"
        style={{
          transform: `translate3d(${currentX + parallaxOffset.x}px, ${parallaxOffset.y}px, 0)`,
          filter: isBlurring ? 'blur(5px) brightness(0.95)' : 'blur(0px) brightness(1)',
        }}
      >
        {PROJECTS.map((project, index) => (
          <ProjectCard 
            key={project.id} 
            project={project} 
            index={index} 
            containerX={currentX} 
            windowWidth={windowWidth}
          />
        ))}
      </div>

      <div className="fixed inset-0 pointer-events-none z-10 flex justify-between px-12 md:px-24">
        <div className="w-[1px] h-full bg-white/5"></div>
        <div className="w-[1px] h-full bg-white/5"></div>
        <div className="w-[1px] h-full bg-white/5"></div>
      </div>
    </main>
  );
};

export default App;

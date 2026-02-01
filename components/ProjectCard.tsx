
import React from 'react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  index: number;
  containerX: number;
  windowWidth: number;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, index, containerX, windowWidth }) => {
  // Each project is exactly the width of the viewport
  const absoluteX = index * windowWidth;
  const relativeX = absoluteX + containerX;
  
  // Normalized distance from center (0 = center of viewport)
  const distanceFromCenter = Math.abs(relativeX) / windowWidth;
  
  // Subtle parallax for the image inside the card
  const imageTranslate = -relativeX * 0.2;

  return (
    <div 
      className="flex-shrink-0 relative w-screen h-screen overflow-hidden bg-neutral-900 will-change-transform"
      style={{
        opacity: Math.max(0.5, 1 - (distanceFromCenter * 0.5)),
      }}
    >
      {/* Full Bleed Image with Internal Parallax */}
      <div className="absolute inset-0 w-full h-full scale-110">
        <img 
          src={project.imageUrl} 
          alt={project.title}
          className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-75 ease-out"
          style={{
            transform: `translateX(${imageTranslate}px)`,
          }}
        />
        {/* Darkening Overlay */}
        <div className="absolute inset-0 bg-black/20" />
      </div>
      
      {/* Content Overlay - Minimalist Japanese aesthetic */}
      <div className="absolute inset-0 flex flex-col justify-end p-12 md:p-24 pointer-events-none">
        <div 
          className="max-w-2xl transition-transform duration-1000 ease-out"
          style={{
            transform: `translateY(${distanceFromCenter * 50}px)`,
            opacity: 1 - distanceFromCenter
          }}
        >
          <div className="flex items-center space-x-4 mb-4">
             <span className="h-[1px] w-12 bg-white/60"></span>
             <span className="text-xs tracking-[0.4em] uppercase text-white/80 font-light">{project.category}</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-light tracking-tighter text-white mb-6 leading-none">
            {project.title}
          </h2>
          <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-12 text-white/60">
            <p className="text-sm tracking-widest uppercase font-light italic">{project.location}</p>
            <p className="text-sm tracking-widest font-light">{project.year}</p>
          </div>
        </div>
      </div>

      {/* Side Numbers (Architectural reference) */}
      <div className="absolute top-1/2 right-12 -translate-y-1/2 hidden md:block">
        <span className="text-[12rem] font-bold text-white/[0.03] select-none leading-none">
          0{index + 1}
        </span>
      </div>
    </div>
  );
};

export default ProjectCard;

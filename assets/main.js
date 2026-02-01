/**
 * DOUZ Architectural Engine
 * Production Ready Vanilla Script
 */

const LERP_FACTOR = 0.25;
const MOUSE_PARALLAX_STRENGTH = 40;
const ZOOM_LEVEL = 1.45;
const LENS_SIZE = 150;

let currentX = 0;
let targetX = 0;
let activeIndex = 0;
let windowWidth = window.innerWidth;

let mouseX = 0;
let mouseY = 0;
let lensX = 0;
let lensY = 0;
let parallaxX = 0;
let parallaxY = 0;

let isWheeling = false;
let wheelTimeout = null;

let itemsData = [];

const canvas = document.getElementById('canvas');
const lens = document.getElementById('lens');
const lensContent = document.getElementById('lens-content');
const progressBar = document.getElementById('progress-bar');
const pageCurrent = document.getElementById('page-current');

function initApp(data) {
  itemsData = data;
  
  renderCards();
  renderLensStage();
  
  window.addEventListener('resize', onResize);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('keydown', onKeyDown);
  
  requestAnimationFrame(animate);
}

function renderCards() {
  canvas.innerHTML = '';
  itemsData.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.id = `card-${index}`;
    card.innerHTML = `
      <div class="absolute inset-0 w-full h-full scale-105">
        <img src="${item.imageUrl}" alt="${item.title}" class="project-image" id="img-${index}">
        <div class="image-overlay"></div>
      </div>
      <div class="absolute inset-0 flex flex-col justify-end p-12 md:p-24 pointer-events-none content-layer" id="content-${index}">
        <div class="max-w-2xl">
          <div class="flex items-center space-x-4 mb-6">
             <span class="h-[1px] w-12 bg-white/60"></span>
             <span class="text-xs tracking-[0.4em] uppercase text-white/80 font-light">${item.category}</span>
          </div>
          <h2 class="text-5xl md:text-7xl font-light tracking-tighter text-white mb-8 leading-none">
            ${item.title}
          </h2>
          <div class="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-12 text-white/60">
            <p class="text-sm tracking-widest uppercase font-light italic">${item.location}</p>
            <p class="text-sm tracking-widest font-light">${item.year}</p>
          </div>
        </div>
      </div>
      <div class="absolute top-1/2 right-12 -translate-y-1/2 hidden md:block">
        <span class="text-[12rem] font-bold text-white/[0.03] select-none leading-none">0${index + 1}</span>
      </div>
    `;
    canvas.appendChild(card);
  });
}

function renderLensStage() {
    lensContent.innerHTML = `<div id="lens-canvas" class="absolute top-0 left-0 h-full flex"></div>`;
    const lensCanvas = document.getElementById('lens-canvas');
    itemsData.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            <div class="absolute inset-0 w-full h-full scale-105">
                <img src="${item.imageUrl}" alt="${item.title}" class="project-image" style="filter: grayscale(0)">
                <div class="absolute inset-0 bg-black/10"></div>
            </div>
        `;
        lensCanvas.appendChild(card);
    });
}

function onResize() {
  windowWidth = window.innerWidth;
  targetX = -activeIndex * windowWidth;
}

function onWheel(e) {
  e.preventDefault();
  if (isWheeling) return;

  const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (Math.abs(delta) < 5) return;

  isWheeling = true;
  if (delta > 0) activeIndex++;
  else activeIndex--;

  activeIndex = Math.max(0, Math.min(activeIndex, itemsData.length - 1));
  targetX = -activeIndex * windowWidth;

  if (wheelTimeout) clearTimeout(wheelTimeout);
  wheelTimeout = setTimeout(() => { isWheeling = false; }, 300);
}

function onMouseMove(e) {
  mouseX = e.clientX;
  mouseY = e.clientY;

  const nx = (mouseX / windowWidth) - 0.5;
  const ny = (mouseY / window.innerHeight) - 0.5;
  parallaxX = nx * MOUSE_PARALLAX_STRENGTH;
  parallaxY = ny * MOUSE_PARALLAX_STRENGTH;
}

function onKeyDown(e) {
    if (isWheeling) return;
    if (['ArrowRight', 'ArrowDown', ' '].includes(e.key)) activeIndex++;
    else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) activeIndex--;
    else return;

    activeIndex = Math.max(0, Math.min(activeIndex, itemsData.length - 1));
    targetX = -activeIndex * windowWidth;
    isWheeling = true;
    setTimeout(() => { isWheeling = false; }, 300);
}

function animate() {
  currentX += (targetX - currentX) * LERP_FACTOR;
  lensX += (mouseX - lensX) * 0.2;
  lensY += (mouseY - lensY) * 0.2;

  canvas.style.transform = `translate3d(${currentX + parallaxX}px, ${parallaxY}px, 0)`;
  lens.style.transform = `translate3d(${lensX - LENS_SIZE / 2}px, ${lensY - LENS_SIZE / 2}px, 0)`;
  
  const mX = -lensX * ZOOM_LEVEL + (LENS_SIZE / 2);
  const mY = -lensY * ZOOM_LEVEL + (LENS_SIZE / 2);
  lensContent.style.transformOrigin = '0 0';
  lensContent.style.transform = `translate3d(${mX}px, ${mY}px, 0) scale(${ZOOM_LEVEL})`;
  
  const lensCanvas = document.getElementById('lens-canvas');
  if(lensCanvas) lensCanvas.style.transform = `translate3d(${currentX + parallaxX}px, ${parallaxY}px, 0)`;

  const progress = Math.abs(currentX) / ((itemsData.length - 1) * windowWidth || 1);
  if(progressBar) progressBar.style.width = `${progress * 100}%`;
  if(pageCurrent) {
      const p = Math.min(6, Math.max(1, Math.round(progress * 5) + 1));
      pageCurrent.innerText = `0${p}`;
  }

  if (Math.abs(targetX - currentX) > 150) {
      document.body.classList.add('blur-state');
  } else if (Math.abs(targetX - currentX) < 20) {
      document.body.classList.remove('blur-state');
  }

  itemsData.forEach((_, i) => {
      const img = document.getElementById(`img-${i}`);
      const content = document.getElementById(`content-${i}`);
      const card = document.getElementById(`card-${i}`);
      
      if(img) {
          const absoluteX = i * windowWidth;
          const relativeX = absoluteX + currentX;
          img.style.transform = `translateX(${-relativeX * 0.2}px)`;
          
          if(card) {
            const dist = Math.abs(relativeX) / windowWidth;
            card.style.opacity = Math.max(0.5, 1 - (dist * 0.5));
          }
          
          if(content) {
            const dist = Math.abs(relativeX) / windowWidth;
            content.style.transform = `translateY(${dist * 50}px)`;
            content.style.opacity = 1 - dist;
          }
      }
  });

  requestAnimationFrame(animate);
}

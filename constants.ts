
import { Project } from './types';

export const LERP_FACTOR = 0.25; // Increased for extremely responsive transitions
export const MOUSE_PARALLAX_STRENGTH = 40;
export const WHEEL_SENSITIVITY = 1.2;

export const PROJECTS: Project[] = [
  {
    id: 1,
    title: "Minimalist Pavilion",
    location: "Kyoto, Japan",
    year: "2023",
    imageUrl: "https://picsum.photos/id/10/1600/900",
    category: "Residential"
  },
  {
    id: 2,
    title: "The Concrete Edge",
    location: "Tokyo, Japan",
    year: "2022",
    imageUrl: "https://picsum.photos/id/11/1600/900",
    category: "Office"
  },
  {
    id: 3,
    title: "Zen Terrace",
    location: "Osaka, Japan",
    year: "2023",
    imageUrl: "https://picsum.photos/id/12/1600/900",
    category: "Hospitality"
  },
  {
    id: 4,
    title: "Silent Courtyard",
    location: "Nara, Japan",
    year: "2021",
    imageUrl: "https://picsum.photos/id/13/1600/900",
    category: "Residential"
  },
  {
    id: 5,
    title: "Monolithic Void",
    location: "Sapporo, Japan",
    year: "2024",
    imageUrl: "https://picsum.photos/id/14/1600/900",
    category: "Public Space"
  },
  {
    id: 6,
    title: "Light & Shadow House",
    location: "Yokohama, Japan",
    year: "2023",
    imageUrl: "https://picsum.photos/id/15/1600/900",
    category: "Residential"
  }
];
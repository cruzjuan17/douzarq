
export interface Project {
  id: number;
  title: string;
  location: string;
  year: string;
  imageUrl: string;
  category: string;
}

export interface InteractionState {
  currentX: number;
  targetX: number;
  mouseX: number;
  mouseY: number;
}

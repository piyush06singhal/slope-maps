export type Node = {
  id: string;
  name: string;
};

export type Edge = {
  from: string;
  to: string;
  distance: number;
  stepFree: boolean;
  instruction: string;
};

export const nodes: Node[] = [
  { id: "gate-1", name: "Gate 1" },
  { id: "lobby", name: "Main Lobby" },
  { id: "escalator", name: "Escalator" },
  { id: "lift", name: "Lift" },
  { id: "food-court", name: "Food Court" },
  { id: "cinema", name: "Cinema" },
  { id: "parking", name: "Parking" },
];

export const edges: Edge[] = [
  { from: "gate-1", to: "lobby", distance: 40, stepFree: true, instruction: "Walk straight to the Main Lobby" },
  { from: "lobby", to: "escalator", distance: 25, stepFree: true, instruction: "Walk towards the Escalator" },
  { from: "escalator", to: "food-court", distance: 35, stepFree: false, instruction: "Take the escalator up to the Food Court" },
  { from: "lobby", to: "lift", distance: 55, stepFree: true, instruction: "Walk past the shops to the Lift" },
  { from: "lift", to: "food-court", distance: 30, stepFree: true, instruction: "Take the lift up, then walk to the Food Court" },
  { from: "lobby", to: "cinema", distance: 70, stepFree: true, instruction: "Walk along the main corridor to the Cinema" },
  { from: "gate-1", to: "parking", distance: 90, stepFree: true, instruction: "Walk outside towards Parking" },
  { from: "parking", to: "cinema", distance: 60, stepFree: true, instruction: "Enter through the side entrance and walk to the Cinema" },
];

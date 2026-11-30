// Physics Playground — bridge-builder sandbox: constants for the world geometry,
// materials, budget and scoring. One gap, two cliffs, a river below.
export const VIEW = { width: 1280, height: 720 };
export const GRAVITY = 0.45;
export const PHYSICS_STEPS = 8;
export const GROUND_Y = 560;
export const GAP = { left: 430, right: 850 };
export const RIVER_Y = 648;
export const GRID = 20;
export const SNAP = 26;
export const BEAM_COST = 10;
export const START_BUDGET = 240;
export const BREAK_STRAIN = 0.14;
export const WARN_STRAIN = 0.06;
// Anchor bolts fixed into the cliff faces; beams may only start/end on anchors or joints.
export const ANCHORS = [
  { x: 430, y: 560 }, { x: 430, y: 500 }, { x: 430, y: 440 }, { x: 430, y: 380 },
  { x: 850, y: 560 }, { x: 850, y: 500 }, { x: 850, y: 440 }, { x: 850, y: 380 },
  { x: 370, y: 560 }, { x: 910, y: 560 },
];
export const MATERIALS = {
  wood: { name: 'Wood beam', cost: 10, breakStrain: 0.14, color: '#b07a3e', dark: '#7d5426' },
  steel: { name: 'Steel beam', cost: 25, breakStrain: 0.30, color: '#7f8ea3', dark: '#4d5a6e' },
};
export const VEHICLES = {
  car: { name: 'Car', weight: 1.0, wheelR: 14, bodyW: 64, bodyH: 22, speed: 1.6, color: '#e74c3c' },
  truck: { name: 'Truck', weight: 2.2, wheelR: 17, bodyW: 92, bodyH: 26, speed: 1.1, color: '#f39c12' },
  crate: { name: 'Crate drop', weight: 1.6, wheelR: 0, bodyW: 0, bodyH: 0, speed: 0, color: '#8e44ad' },
};
export const LEVELS = [
  { name: 'First Crossing', gap: '430-850', hint: 'Span the river. Triangles hold, flat lines snap.' },
];

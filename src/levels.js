// Level 1: controlled tutorial, no cornices, no bridge blocks
const L1 = {
  name: "Basecamp: First Divide",
  hint: "Drag the wiper (or A/D, arrows) until each motor gets 6V. Hold steady to lock.",
  supply: 12,
  tol: 0.5,
  time: 75,
  targets: [0.5],
  slots: 0,
  conveyor: 0,
  cornices: [],
};

// Level 2: two different ratios
const L2 = {
  name: "Blue Ice: Uneven Loads",
  hint: "Two ratios now. Hold Shift for fine control. Lock one, then the next.",
  supply: 12,
  tol: 0.45,
  time: 70,
  targets: [0.3, 0.8],
  slots: 0,
  conveyor: 0,
  cornices: [],
};

// Level 3: polarity blocks build the bridge
const L3 = {
  name: "Crevasse Crossing",
  hint: "Click conveyor blocks to build the bridge. Each block must be OPPOSITE to the last.",
  supply: 12,
  tol: 0.4,
  time: 85,
  targets: [0.35, 0.65],
  slots: 4,
  conveyor: 80,
  cornices: [],
};

// Level 4: one shearing cornice
const L4 = {
  name: "Cornice Wind",
  hint: "A snow cornice shears your wiper sideways. Keep correcting before ice stress hits 100.",
  supply: 12,
  tol: 0.4,
  time: 100,
  targets: [0.25, 0.75],
  slots: 5,
  conveyor: 95,
  cornices: [{ x: 300, y: 268, w: 130, h: 64, speed: 95, dir: 1 }],
};

// Level 5: finale
const L5 = {
  name: "Summit Finale",
  hint: "Three ratios, six-block bridge, two cornices. Stay calm and stay precise.",
  supply: 12,
  tol: 0.4,
  time: 130,
  targets: [0.2, 0.5, 0.8],
  slots: 6,
  conveyor: 115,
  cornices: [
    { x: 250, y: 268, w: 130, h: 64, speed: 115, dir: 1 },
    { x: 600, y: 272, w: 110, h: 56, speed: 150, dir: -1 },
  ],
};

export const LEVELS = [L1, L2, L3, L4, L5];
// Level 1: controlled tutorial, no cornices, no bridge blocks
const L1 = {
  name: "Basecamp: First Divide",
  hint: "Drag the wiper (or A/D, arrows) until each motor gets 6V. Hold steady to lock.",
  supply: 12,
  tol: 0.5,
  time: 60,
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
  tol: 0.4,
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
  time: 80,
  targets: [0.35, 0.65],
  slots: 4,
  conveyor: 80,
  cornices: [],
};
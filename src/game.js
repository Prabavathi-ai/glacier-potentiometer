import { LEVELS } from "./levels.js";
import { input } from "./input.js";
import { sfx } from "./audio.js";

export const TRACK = { x1: 200, x2: 760, y: 300 };
export const BRIDGE = { x1: 250, x2: 710, y: 404, h: 30 };
export const CONVEYOR_Y = 503;
export const LOCK_TIME = 1.2;
export const BLOCK_SIZE = 44;

function randPol() {
  return Math.random() < 0.5 ? "+" : "-";
}

function flash(g, text) {
  g.msg = text;
  g.msgT = 1.8;
}

export function wiperX(g) {
  return TRACK.x1 + g.t * (TRACK.x2 - TRACK.x1);
}

export function loadLevel(g, index) {
  const L = LEVELS[index];
  g.levelIndex = index;
  g.level = L;
  g.mode = "play"; // play | won | lost | complete
  g.t = 0.12;      // wiper position 0..1
  g.shear = 0;
  g.dragging = false;
  g.timeLeft = L.time;
  g.stage = 0;
  g.hold = 0;
  g.stress = 0;
  g.vA = 0;
  g.vB = 0;
  g.inZone = false;
  g.spinA = 0;
  g.spinB = 0;
  g.shake = 0;
  g.msg = "";
  g.msgT = 0;
  g.loseReason = "";
  g.bridge = L.slots > 0 ? ["+"] : []; // first block is the anchor
  g.blocks = [];
  if (L.slots > 0) {
    for (let i = 0; i < 7; i++) g.blocks.push({ x: 60 + i * 140, pol: randPol() });
  }
  g.cornices = L.cornices.map((c) => ({ ...c, touching: false }));
}

export function createGame() {
  const g = {};
  loadLevel(g, 0);
  return g;
}
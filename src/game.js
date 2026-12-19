import { LEVELS } from "./levels.js";
import { input } from "./input.js";
import { sfx, toggleMute } from "./audio.js";
import { burst, clearParticles } from "./particles.js";

export const TRACK = { x1: 200, x2: 760, y: 300 };
export const BRIDGE = { x1: 250, x2: 710, y: 404, h: 30 };
export const CONVEYOR_Y = 503;
export const LOCK_TIME = 1.2;
export const BLOCK_SIZE = 44;

const SAVE_KEY = "glacier-potentiometer-best";

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveBest(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    /* storage blocked, ignore */
  }
}

export function bestFor(index) {
  const v = loadBest()[index];
  return typeof v === "number" ? v : null;
}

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
  clearParticles();
  g.levelIndex = index;
  g.level = L;
  g.mode = "play"; // title | play | won | lost | complete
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
  g.clearTime = 0;
  g.newBest = false;
  g.best = bestFor(index);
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
  g.mode = "title";
  return g;
}

function updateWiper(g, dt) {
  const m = input.mouse;
  const span = TRACK.x2 - TRACK.x1;
  const fine = input.keys.has("shift") ? 0.3 : 1;

  if (input.keys.has("arrowleft") || input.keys.has("a")) g.t -= 0.45 * fine * dt;
  if (input.keys.has("arrowright") || input.keys.has("d")) g.t += 0.45 * fine * dt;

  const onTrack = Math.abs(m.y - TRACK.y) < 45 && m.x > TRACK.x1 - 20 && m.x < TRACK.x2 + 20;
  if (m.pressed && onTrack) {
    g.dragging = true;
    g.shear = 0;
  }
  if (!m.down) g.dragging = false;
  if (g.dragging) g.t = (m.x - TRACK.x1) / span + g.shear;

  g.t = Math.min(1, Math.max(0, g.t));
}

function updateVoltage(g, dt) {
  const L = g.level;
  g.vA = L.supply * g.t;
  g.vB = L.supply - g.vA;
  g.spinA += g.vA * dt * 1.2;
  g.spinB += g.vB * dt * 1.2;

  if (g.stage >= L.targets.length) {
    g.inZone = false;
    return;
  }
  const target = L.targets[g.stage] * L.supply;
  g.inZone = Math.abs(g.vA - target) < L.tol;
  if (g.inZone) g.hold += dt;
  else g.hold = Math.max(0, g.hold - dt * 2);

  if (g.hold >= LOCK_TIME) {
    g.stage++;
    g.hold = 0;
    sfx.lock();
    burst(wiperX(g), TRACK.y, "#2ed573", 26, 190);
    burst(wiperX(g), TRACK.y, "#ffffff", 12, 120);
    flash(g, g.stage >= L.targets.length ? "Voltage locked!" : "Ratio locked! Next one...");
  }
}

function updateBlocks(g, dt) {
  const L = g.level;
  if (L.slots === 0) return;

  for (const b of g.blocks) {
    b.x -= L.conveyor * dt;
    if (b.x < -40) {
      b.x += g.blocks.length * 140;
      b.pol = randPol();
    }
  }

  const m = input.mouse;
  if (!m.pressed || g.bridge.length >= L.slots) return;
  const half = BLOCK_SIZE / 2;
  const hit = g.blocks.find((b) => Math.abs(m.x - b.x) < half && Math.abs(m.y - CONVEYOR_Y) < half);
  if (!hit) return;

  const last = g.bridge[g.bridge.length - 1];
  if (hit.pol !== last) {
    g.bridge.push(hit.pol);
    const sw = (BRIDGE.x2 - BRIDGE.x1) / L.slots;
    const slotX = BRIDGE.x1 + (g.bridge.length - 0.5) * sw;
    burst(slotX, BRIDGE.y + BRIDGE.h / 2, hit.pol === "+" ? "#ff7a59" : "#4d9bff", 14, 130);
    hit.pol = randPol();
    sfx.place();
  } else {
    g.stress += 8;
    g.shake = 0.3;
    burst(hit.x, CONVEYOR_Y, "#d63031", 10, 110);
    sfx.reject();
    flash(g, "Same polarity repels! Pick the opposite.");
  }
}

function updateCornices(g, dt) {
  const span = TRACK.x2 - TRACK.x1;
  const wx = wiperX(g);
  let anyTouch = false;

  for (const c of g.cornices) {
    c.x += c.dir * c.speed * dt;
    if (c.x < TRACK.x1 - 10) { c.x = TRACK.x1 - 10; c.dir = 1; }
    if (c.x + c.w > TRACK.x2 + 10) { c.x = TRACK.x2 + 10 - c.w; c.dir = -1; }

    const overlap =
      wx + 14 > c.x && wx - 14 < c.x + c.w &&
      TRACK.y + 24 > c.y && TRACK.y - 24 < c.y + c.h;

    if (overlap) {
      anyTouch = true;
      const push = (c.dir * c.speed * 0.8 * dt) / span;
      g.t += push;
      if (g.dragging) g.shear += push;
      g.stress += 5 * dt;
      if (!c.touching) {
        g.stress += 10;
        g.shake = 0.25;
        burst(wx, TRACK.y, "#ffffff", 22, 170);
        sfx.hit();
      }
    }
    c.touching = overlap;
  }

  if (!anyTouch) g.stress = Math.max(0, g.stress - 3 * dt);
  g.t = Math.min(1, Math.max(0, g.t));
}

function lose(g, reason) {
  g.mode = "lost";
  g.loseReason = reason;
  sfx.lose();
}

function confetti() {
  const colors = ["#ff7a59", "#4d9bff", "#2ed573", "#ffd166", "#ffffff"];
  for (let i = 0; i < 5; i++) {
    burst(160 + i * 160, 120, colors[i], 30, 220);
  }
}

function win(g) {
  g.mode = "won";
  g.clearTime = g.level.time - g.timeLeft;

  const saved = loadBest();
  const prev = typeof saved[g.levelIndex] === "number" ? saved[g.levelIndex] : null;
  if (prev === null || g.clearTime < prev) {
    saved[g.levelIndex] = g.clearTime;
    saveBest(saved);
    g.best = g.clearTime;
    g.newBest = true;
  } else {
    g.best = prev;
    g.newBest = false;
  }

  sfx.win();
  confetti();
}

export function update(g, dt) {
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
  if (g.msgT > 0) g.msgT -= dt;

  const confirm = input.pressed.has("enter") || input.pressed.has(" ");

  // Mute toggle works on every screen
  if (input.pressed.has("m")) {
    const nowMuted = toggleMute();
    flash(g, nowMuted ? "Sound off" : "Sound on");
  }

  // Level select: keys 1 to 5 jump straight to that level
  for (let i = 0; i < LEVELS.length; i++) {
    if (input.pressed.has(String(i + 1))) {
      loadLevel(g, i);
      return;
    }
  }

  if (g.mode === "title") {
    if (confirm || input.mouse.pressed) loadLevel(g, 0);
    return;
  }

  if (input.pressed.has("r")) {
    loadLevel(g, g.mode === "complete" ? 0 : g.levelIndex);
    return;
  }
  if (g.mode === "won" && confirm) {
    if (g.levelIndex + 1 < LEVELS.length) loadLevel(g, g.levelIndex + 1);
    else {
      g.mode = "complete";
      confetti();
    }
    return;
  }
  if (g.mode === "lost" && confirm) {
    loadLevel(g, g.levelIndex);
    return;
  }
  if (g.mode !== "play") return;

  g.timeLeft -= dt;
  updateWiper(g, dt);
  updateCornices(g, dt);
  updateVoltage(g, dt);
  updateBlocks(g, dt);

  const L = g.level;
  if (g.stage >= L.targets.length && g.bridge.length >= L.slots) {
    win(g);
  } else if (g.stress >= 100) {
    lose(g, "Cornices sheared the bridge apart!");
  } else if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    lose(g, "Time ran out!");
  }
}
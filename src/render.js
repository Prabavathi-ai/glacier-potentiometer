import { LEVELS } from "./levels.js";
import { drawParticles } from "./particles.js";
import { isMuted } from "./audio.js";
import { TRACK, BRIDGE, CONVEYOR_Y, LOCK_TIME, wiperX } from "./game.js";

const W = 960;
const H = 540;

const flakes = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137) % W,
  y: (i * 61) % H,
  r: 1 + (i % 3),
  s: 15 + (i % 5) * 8,
}));

// Fixed crack shapes; each appears once ice stress passes its threshold
const cracks = Array.from({ length: 10 }, (_, i) => {
  const x = BRIDGE.x1 + 20 + ((i * 97) % 420);
  const pts = [[x, BRIDGE.y]];
  for (let k = 1; k <= 3; k++) {
    const dx = (((i * 7 + k * 13) % 11) - 5) * 1.6;
    pts.push([pts[k - 1][0] + dx, BRIDGE.y + (BRIDGE.h / 3) * k]);
  }
  return { pts, threshold: 8 + i * 8 };
});

function drawBackground(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#7cc4f0");
  sky.addColorStop(1, "#d6efff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#b5d6ee";
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(150, 170);
  ctx.lineTo(300, 400);
  ctx.lineTo(480, 120);
  ctx.lineTo(680, 400);
  ctx.lineTo(820, 190);
  ctx.lineTo(960, 400);
  ctx.lineTo(960, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.85;
  for (const f of flakes) {
    const y = (f.y + time * f.s) % H;
    const x = (f.x + Math.sin(time + f.y) * 12 + W) % W;
    ctx.beginPath();
    ctx.arc(x, y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCliffs(ctx, g) {
  const L = g.level;
  const bottom = 466;

  ctx.fillStyle = "#eaf6ff";
  ctx.fillRect(0, BRIDGE.y, W, H - BRIDGE.y);

  const gap = ctx.createLinearGradient(0, BRIDGE.y, 0, bottom);
  gap.addColorStop(0, "#2a5d8f");
  gap.addColorStop(1, "#06101f");
  ctx.fillStyle = gap;
  ctx.fillRect(BRIDGE.x1, BRIDGE.y, BRIDGE.x2 - BRIDGE.x1, bottom - BRIDGE.y);

  if (L.slots === 0) {
    ctx.fillStyle = "#8fd3ff";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(BRIDGE.x1 - 10, BRIDGE.y, BRIDGE.x2 - BRIDGE.x1 + 20, BRIDGE.h, 8);
    ctx.fill();
    ctx.stroke();
    return;
  }

  const sw = (BRIDGE.x2 - BRIDGE.x1) / L.slots;
  for (let i = 0; i < L.slots; i++) {
    const x = BRIDGE.x1 + i * sw + 3;
    const w = sw - 6;
    const pol = g.bridge[i];
    ctx.beginPath();
    ctx.roundRect(x, BRIDGE.y, w, BRIDGE.h, 8);
    if (pol) {
      ctx.fillStyle = pol === "+" ? "#ff7a59" : "#4d9bff";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pol === "+" ? "+" : "−", x + w / 2, BRIDGE.y + BRIDGE.h / 2 + 1);
    } else {
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = "#cfe9ff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function drawCracks(ctx, g) {
  if (g.stress < 8) return;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0b1f33";
  for (const c of cracks) {
    if (g.stress < c.threshold) continue;
    ctx.beginPath();
    c.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
}

function drawWires(ctx, g) {
  const intensityA = Math.max(0.15, g.vA / g.level.supply);
  const intensityB = Math.max(0.15, g.vB / g.level.supply);
  const wires = [
    { pts: [[150, 200], [170, 200], [170, TRACK.y], [TRACK.x1 - 16, TRACK.y]], color: "#ff9f43", k: intensityA },
    { pts: [[810, 200], [790, 200], [790, TRACK.y], [TRACK.x2 + 16, TRACK.y]], color: "#54a0ff", k: intensityB },
  ];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const w of wires) {
    ctx.beginPath();
    w.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = "#3b4f66";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.globalAlpha = w.k;
    ctx.strokeStyle = w.color;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function motor(ctx, x, y, label, v, target, supply, spin, color, ok) {
  ctx.fillStyle = "#2e3f55";
  ctx.strokeStyle = ok ? "#2ed573" : color;
  ctx.lineWidth = 6;
  if (ok) {
    ctx.shadowColor = "#2ed573";
    ctx.shadowBlur = 24;
  }
  ctx.beginPath();
  ctx.arc(x, y, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.strokeStyle = "#dfe9f3";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 34);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#dfe9f3";
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0b2239";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText(label, x, y - 62);
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(`${v.toFixed(1)}V`, x, y + 84);

  ctx.fillStyle = "#1d2b3c";
  ctx.fillRect(x - 60, y + 94, 120, 10);
  ctx.fillStyle = ok ? "#2ed573" : color;
  ctx.fillRect(x - 60, y + 94, 120 * (v / supply), 10);
  ctx.fillStyle = "#0b2239";
  ctx.fillRect(x - 60 + 120 * (target / supply) - 1, y + 90, 3, 18);

  ctx.font = "13px sans-serif";
  ctx.fillText(`target ${target.toFixed(1)}V`, x, y + 124);
}

function drawMotors(ctx, g) {
  const L = g.level;
  const idx = Math.min(g.stage, L.targets.length - 1);
  const tA = L.targets[idx] * L.supply;
  motor(ctx, 100, 200, "MOTOR A", g.vA, tA, L.supply, g.spinA, "#ff9f43", g.inZone);
  motor(ctx, 860, 200, "MOTOR B", g.vB, L.supply - tA, L.supply, g.spinB, "#54a0ff", g.inZone);
}

function drawTrack(ctx, g) {
  const L = g.level;
  const span = TRACK.x2 - TRACK.x1;

  ctx.fillStyle = "#2b3a4d";
  ctx.beginPath();
  ctx.roundRect(TRACK.x1 - 16, TRACK.y - 14, span + 32, 28, 14);
  ctx.fill();

  const strip = ctx.createLinearGradient(TRACK.x1, 0, TRACK.x2, 0);
  strip.addColorStop(0, "#ff9f43");
  strip.addColorStop(1, "#54a0ff");
  ctx.fillStyle = strip;
  ctx.fillRect(TRACK.x1, TRACK.y - 6, span, 12);

  ctx.strokeStyle = "#2b3a4d";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const x = TRACK.x1 + (span * i) / 12;
    ctx.beginPath();
    ctx.moveTo(x, TRACK.y + 16);
    ctx.lineTo(x, TRACK.y + 24);
    ctx.stroke();
  }

  L.targets.forEach((tt, i) => {
    const cx = TRACK.x1 + tt * span;
    const hw = (L.tol / L.supply) * span;
    const done = i < g.stage;
    const cur = i === g.stage;
    ctx.fillStyle = done
      ? "rgba(46,213,115,0.4)"
      : cur
      ? g.inZone ? "rgba(46,213,115,0.85)" : "rgba(255,255,255,0.7)"
      : "rgba(255,255,255,0.3)";
    if (done || (cur && g.inZone)) {
      ctx.shadowColor = "#2ed573";
      ctx.shadowBlur = 16;
    }
    ctx.fillRect(cx - hw, TRACK.y - 22, hw * 2, 44);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0b2239";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(done ? "✔" : `${(tt * L.supply).toFixed(1)}V`, cx, TRACK.y - 30);
  });

  ctx.fillStyle = "#0b2239";
  ctx.font = "13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${L.supply}V supply divided by the wiper`, 480, TRACK.y + 62);
}

function drawCornices(ctx, g) {
  for (const c of g.cornices) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = c.touching ? "#ffd1d1" : "#ffffff";
    ctx.strokeStyle = "#9ec5e0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#6fa8d6";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.dir > 0 ? "»»" : "««", c.x + c.w / 2, c.y + c.h / 2);
  }
}

function drawWiper(ctx, g) {
  const wx = wiperX(g);
  const y = TRACK.y;
  ctx.fillStyle = "#ffb142";
  ctx.strokeStyle = g.inZone ? "#2ed573" : "#b33939";
  ctx.lineWidth = 4;
  if (g.inZone) {
    ctx.shadowColor = "#2ed573";
    ctx.shadowBlur = 20;
  }
  ctx.beginPath();
  ctx.roundRect(wx - 14, y - 24, 28, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#7a4a00";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx, y - 16);
  ctx.lineTo(wx, y + 16);
  ctx.stroke();

  if (g.mode === "play" && g.stage < g.level.targets.length && g.hold > 0) {
    ctx.fillStyle = "#1d2b3c";
    ctx.fillRect(wx - 40, y + 32, 80, 8);
    ctx.fillStyle = "#2ed573";
    ctx.fillRect(wx - 40, y + 32, 80 * Math.min(1, g.hold / LOCK_TIME), 8);
  }
}

function drawConveyor(ctx, g) {
  if (g.level.slots === 0) return;
  ctx.fillStyle = "#1d2b3c";
  ctx.fillRect(0, 466, W, H - 466);
  ctx.fillStyle = "#2c3f55";
  ctx.fillRect(0, 474, W, 58);

  for (const b of g.blocks) {
    if (b.x < -30 || b.x > W + 30) continue;
    ctx.fillStyle = b.pol === "+" ? "#ff7a59" : "#4d9bff";
    ctx.beginPath();
    ctx.roundRect(b.x - 22, CONVEYOR_Y - 22, 44, 44, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(b.pol === "+" ? "+" : "−", b.x, CONVEYOR_Y + 1);
  }

  if (g.bridge.length < g.level.slots) {
    const need = g.bridge[g.bridge.length - 1] === "+" ? "−" : "+";
    ctx.fillStyle = "rgba(11,34,57,0.95)";
    ctx.beginPath();
    ctx.roundRect(10, 438, 200, 24, 8);
    ctx.fill();
    ctx.fillStyle = need === "+" ? "#ff9a80" : "#8cbcff";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`Next block needed: ${need}`, 20, 451);
  }
}

function drawVignette(ctx, g) {
  if (g.mode !== "play" || g.stress <= 50) return;
  const a = Math.min(0.5, ((g.stress - 50) / 50) * 0.5);
  const grad = ctx.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 560);
  grad.addColorStop(0, "rgba(214,48,49,0)");
  grad.addColorStop(1, `rgba(214,48,49,${a})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

function drawHUD(ctx, g, time) {
  const L = g.level;
  ctx.textBaseline = "alphabetic";

  ctx.textAlign = "left";
  ctx.fillStyle = "#0b2239";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(`Level ${g.levelIndex + 1}/${LEVELS.length}: ${L.name}`, 20, 34);
  ctx.font = "15px sans-serif";
  ctx.fillStyle = "#1f4568";
  ctx.fillText(L.hint, 20, 58);

  const urgent = g.mode === "play" && g.timeLeft < 10;
  ctx.textAlign = "right";
  ctx.font = `bold ${urgent ? 22 + Math.round(4 * Math.abs(Math.sin(time * 6))) : 22}px sans-serif`;
  ctx.fillStyle = urgent ? "#d63031" : "#0b2239";
  ctx.fillText(`${Math.ceil(g.timeLeft)}s`, 940, 34);

  ctx.textAlign = "left";
  ctx.font = "bold 12px sans-serif";
  ctx.fillStyle = "#0b2239";
  ctx.fillText("ICE STRESS", 780, 54);
  ctx.fillStyle = "#1d2b3c";
  ctx.fillRect(780, 60, 160, 12);
  ctx.fillStyle = `hsl(${Math.max(0, 120 - 1.2 * g.stress)}, 80%, 50%)`;
  ctx.fillRect(780, 60, 160 * Math.min(1, g.stress / 100), 12);

  ctx.fillStyle = "#0b2239";
  ctx.font = "bold 15px sans-serif";
  const bridgeTxt = L.slots > 0 ? `   |   Bridge: ${g.bridge.length}/${L.slots}` : "";
  ctx.fillText(`Locks: ${g.stage}/${L.targets.length}${bridgeTxt}`, 20, 90);

  ctx.textAlign = "right";
  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#1f4568";
  ctx.fillText(g.best === null ? "Best: --" : `Best: ${g.best.toFixed(1)}s`, 940, 92);
  ctx.font = "12px sans-serif";
  ctx.fillText(`Sound: ${isMuted() ? "OFF" : "ON"} (M)   Levels: 1-5`, 940, 110);

  if (g.msgT > 0 && g.msg) {
    ctx.globalAlpha = Math.min(1, g.msgT);
    ctx.textAlign = "center";
    ctx.font = "bold 20px sans-serif";
    ctx.fillStyle = "#d63031";
    ctx.fillText(g.msg, 480, 135);
    ctx.globalAlpha = 1;
  }
}

function drawOverlay(ctx, g) {
  if (g.mode === "play") return;
  ctx.fillStyle = "rgba(8,22,43,0.75)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";

  let title = "";
  let sub = "";
  if (g.mode === "won") {
    title = "BRIDGE LOCKED!";
    const last = g.levelIndex === LEVELS.length - 1;
    sub = `Press ENTER ${last ? "to finish" : "for the next glacier"}`;
  } else if (g.mode === "lost") {
    title = "YOU FELL IN THE CREVASSE";
    sub = `${g.loseReason}  Press R or ENTER to retry`;
  } else {
    title = "ALL 5 GLACIERS CROSSED!";
    sub = "Press R to play again from Level 1";
  }
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(title, W / 2, 250);
  ctx.font = "20px sans-serif";
  ctx.fillText(sub, W / 2, 295);

  if (g.mode === "won") {
    ctx.font = "bold 22px sans-serif";
    ctx.fillStyle = "#9fd8ff";
    ctx.fillText(`Cleared in ${g.clearTime.toFixed(1)}s`, W / 2, 335);
    if (g.newBest) {
      ctx.fillStyle = "#ffd166";
      ctx.fillText("NEW BEST!", W / 2, 367);
    } else if (g.best !== null) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px sans-serif";
      ctx.fillText(`Best: ${g.best.toFixed(1)}s`, W / 2, 367);
    }
  }
}

function drawTitle(ctx, time) {
  ctx.fillStyle = "rgba(8,22,43,0.6)";
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText("GLACIER POTENTIOMETER", W / 2, 120);
  ctx.fillStyle = "#9fd8ff";
  ctx.font = "20px sans-serif";
  ctx.fillText("Divide the voltage. Build the bridge. Cross the ice.", W / 2, 156);

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.roundRect(210, 180, 540, 260, 16);
  ctx.fill();

  const lines = [
    ["Slide the wiper", "Mouse drag, or A / D, or arrow keys"],
    ["Fine control", "Hold Shift"],
    ["Lock a ratio", "Hold the wiper in the green zone for 1.2s"],
    ["Build the bridge", "Click conveyor blocks of OPPOSITE polarity"],
    ["Survive the cornices", "Keep ice stress below 100"],
    ["Restart instantly", "Press R"],
    ["Jump to a level", "Press 1, 2, 3, 4 or 5"],
    ["Sound", `Press M to mute / unmute (now ${isMuted() ? "OFF" : "ON"})`],
  ];
  lines.forEach(([k, v], i) => {
    const y = 216 + i * 29;
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(k, 400, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "16px sans-serif";
    ctx.fillText(v, 416, y);
  });

  ctx.textAlign = "center";
  ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 4);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("Press ENTER or click to start", W / 2, 490);
  ctx.globalAlpha = 1;
}

export function draw(ctx, g, time) {
  if (g.mode === "title") {
    drawBackground(ctx, time);
    drawTitle(ctx, time);
    return;
  }
  ctx.save();
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  drawBackground(ctx, time);
  drawCliffs(ctx, g);
  drawCracks(ctx, g);
  drawWires(ctx, g);
  drawMotors(ctx, g);
  drawTrack(ctx, g);
  drawCornices(ctx, g);
  drawWiper(ctx, g);
  drawConveyor(ctx, g);
  drawParticles(ctx);
  ctx.restore();
  drawVignette(ctx, g);
  drawHUD(ctx, g, time);
  drawOverlay(ctx, g);
}
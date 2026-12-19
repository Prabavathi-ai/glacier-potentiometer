import { LEVELS } from "./levels.js";
import { TRACK, BRIDGE, CONVEYOR_Y, LOCK_TIME, wiperX } from "./game.js";

const W = 960;
const H = 540;

const flakes = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137) % W,
  y: (i * 61) % H,
  r: 1 + (i % 3),
  s: 15 + (i % 5) * 8,
}));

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
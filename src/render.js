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
import { createGame, update } from "./game.js";
import { draw } from "./render.js";
import { initInput, endFrame } from "./input.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

initInput(canvas);
const game = createGame();

let last = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  update(game, dt);
  draw(ctx, game, now / 1000);
  endFrame();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
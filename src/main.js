const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let last = 0;

function loop(time) {
  const dt = (time - last) / 1000;
  last = time;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b1320";
  ctx.font = "32px sans-serif";
  ctx.fillText("Glacier Potentiometer", 300, 270);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
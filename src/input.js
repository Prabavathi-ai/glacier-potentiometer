export const input = {
  keys: new Set(),    // keys currently held
  pressed: new Set(), // keys pressed this frame
  mouse: { x: 0, y: 0, down: false, pressed: false },
};

function bindKeyboard() {
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (!input.keys.has(k)) input.pressed.add(k);
    input.keys.add(k);
  });
  window.addEventListener("keyup", (e) => input.keys.delete(e.key.toLowerCase()));
}

function bindPointer(canvas) {
  canvas.style.touchAction = "none";
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  };
  canvas.addEventListener("pointerdown", (e) => {
    toCanvas(e);
    input.mouse.down = true;
    input.mouse.pressed = true;
  });
  window.addEventListener("pointermove", toCanvas);
  window.addEventListener("pointerup", () => { input.mouse.down = false; });
}

export function initInput(canvas) {
  bindKeyboard();
  bindPointer(canvas);
}

export function endFrame() {
  input.pressed.clear();
  input.mouse.pressed = false;
}
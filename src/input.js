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
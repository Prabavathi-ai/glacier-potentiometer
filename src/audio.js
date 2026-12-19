let ac = null;
const MUTE_KEY = "glacier-potentiometer-muted";

let muted = false;
try {
  muted = localStorage.getItem(MUTE_KEY) === "1";
} catch (e) {
  /* storage blocked, ignore */
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch (e) {
    /* storage blocked, ignore */
  }
  return muted;
}

function tone(freq, dur = 0.12, type = "sine", vol = 0.06, delay = 0) {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch (e) {
    /* audio blocked, ignore */
  }
}

export const sfx = {
  place() { tone(520, 0.08, "square", 0.04); },
  reject() { tone(130, 0.22, "sawtooth", 0.05); },
  hit() { tone(80, 0.12, "triangle", 0.08); },
  lock() { tone(660, 0.12); tone(990, 0.18, "sine", 0.06, 0.1); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.06, i * 0.12)); },
  lose() { [330, 262, 196].forEach((f, i) => tone(f, 0.25, "sawtooth", 0.05, i * 0.15)); },
};
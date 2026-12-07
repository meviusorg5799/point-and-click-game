// WebAudio blips for The Lantern Keeper: click, pickup, unlock, ignite.
// The context is created lazily on the first user gesture; every call is
// guarded so a headless run or a muted tab never throws.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function audioContext() {
  if (muted) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** One short oscillator blip. */
function blip(freq, dur, type, when, gainValue) {
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    const t = ac.currentTime + (when || 0);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue || 0.08, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Sound is garnish; a failed blip never breaks the game.
  }
}

export function soundClick() { blip(660, 0.07, 'triangle', 0, 0.05); }
export function soundStep() { blip(190, 0.05, 'sine', 0, 0.03); }
export function soundPickup() { blip(520, 0.09, 'sine', 0, 0.08); blip(780, 0.12, 'sine', 0.08, 0.08); }
export function soundUnlock() { blip(392, 0.1, 'triangle', 0, 0.08); blip(523, 0.14, 'triangle', 0.1, 0.08); }
export function soundMeow() { blip(880, 0.12, 'sine', 0, 0.05); blip(660, 0.16, 'sine', 0.1, 0.05); }
export function soundFail() { blip(330, 0.2, 'sawtooth', 0, 0.04); blip(220, 0.3, 'sawtooth', 0.18, 0.04); }
export function soundIgnite() {
  blip(262, 0.12, 'triangle', 0, 0.08);
  blip(392, 0.12, 'triangle', 0.1, 0.08);
  blip(523, 0.2, 'triangle', 0.2, 0.09);
  blip(784, 0.35, 'sine', 0.32, 0.09);
}

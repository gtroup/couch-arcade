// Arcade sound effects, made in code with the browser's Web Audio (no sound files needed).
// Browsers only allow sound after someone clicks or presses a key on the page,
// so call unlockSound() from a click or keypress on the TV page.
let ctx = null;

export function unlockSound() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}
export const soundOn = () => !!ctx && ctx.state === 'running';

// One beep: frequency (Hz), length (seconds), wave shape, volume, and optional pitch slide.
function tone(freq, dur, type = 'square', vol = 0.15, slideTo = null, delay = 0) {
  if (!soundOn()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);   // quick fade out
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur);
}

export const sounds = {
  paddle: () => tone(660, 0.08, 'square', 0.15),
  wall:   () => tone(330, 0.06, 'triangle', 0.12),
  point:  () => { tone(523, 0.12, 'square', 0.12); tone(784, 0.2, 'square', 0.12, null, 0.1); },
  miss:   () => tone(300, 0.35, 'sawtooth', 0.1, 90),
  win:    () => [523, 659, 784, 1047].forEach((f, k) => tone(f, k === 3 ? 0.5 : 0.15, 'square', 0.13, null, k * 0.14)),
};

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
  // The Hole (Dec 19): laser pew, alien pop, icy stun, lost life, new wave.
  pew:    () => tone(1200, 0.12, 'square', 0.08, 300),
  pop:    () => { tone(180, 0.15, 'sawtooth', 0.12, 60); tone(900, 0.08, 'square', 0.08, 1500, 0.02); },
  stun:   () => { tone(1500, 0.3, 'sine', 0.12, 400); tone(1000, 0.3, 'sine', 0.08, 250, 0.08); },
  ouch:   () => { tone(220, 0.25, 'sawtooth', 0.14, 70); tone(110, 0.35, 'square', 0.1, 50, 0.1); },
  wave:   () => [392, 523, 659].forEach((f, k) => tone(f, 0.18, 'triangle', 0.14, null, k * 0.12)),
  // Lobby (Dec 19): a sci-fi "teleport in" shimmer when someone joins, and a click for each menu pick.
  teleport: () => { tone(200, 0.5, 'sine', 0.12, 1600); tone(400, 0.5, 'triangle', 0.06, 2400, 0.05);
                    [0.1, 0.2, 0.3, 0.4].forEach((d, k) => tone(1200 + k * 300, 0.06, 'square', 0.04, null, d)); },
  select: () => { tone(880, 0.05, 'square', 0.1); tone(1320, 0.07, 'square', 0.08, null, 0.05); },
  win:    () => [523, 659, 784, 1047].forEach((f, k) => tone(f, k === 3 ? 0.5 : 0.15, 'square', 0.13, null, k * 0.14)),
};

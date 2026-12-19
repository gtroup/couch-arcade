// Shared phone controls. Each control turns the player's movement into a position 0..1
// and calls onPos(pos). Games only ever see that number, so any control works with any game.

// Tilt needs permission on iPhone, and the request must come from a tap.
// Returns true if tilt can be used.
export async function askTiltPermission() {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {   // iPhone / iPad
    try { return (await DeviceOrientationEvent.requestPermission()) === 'granted'; }
    catch (e) { return false; }
  }
  return true; // Android and others: allowed without asking (needs HTTPS, which GitHub Pages has)
}

const TILT_RANGE = 25; // degrees of tilt from the starting angle to reach the end of the wall

// Tilt control. horiz = paddle slides left/right (tip the phone like a steering wheel);
// otherwise up/down (tip the top of the phone away from you = up).
// The angle you hold the phone at when the game starts counts as "middle"; recenter() resets it.
export function startTilt({ horiz, onPos }) {
  let middle = null;
  function onTilt(e) {
    const angle = horiz ? e.gamma : e.beta;   // gamma: left/right tip; beta: forward/back tip
    if (angle == null) return;
    if (middle === null) middle = angle;
    const pos = 0.5 + (angle - middle) / (2 * TILT_RANGE);
    onPos(Math.max(0, Math.min(1, pos)));
  }
  addEventListener('deviceorientation', onTilt);
  return {
    recenter() { middle = null; },
    stop() { removeEventListener('deviceorientation', onTilt); },
  };
}

// Swipe control for hop games: a quick finger flick on `el` calls onHop('up'|'down'|'left'|'right').
// One swipe = one hop. Tiny touches (under 30 pixels) are ignored.
export function startSwipe(el, onHop) {
  let sx = null, sy = null;
  const down = (e) => { sx = e.clientX; sy = e.clientY; };
  const up = (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    onHop(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  return { stop() { el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); } };
}

// Tilt steering for games where you keep moving while the phone is tipped (The Hole).
// Hold the phone sideways and turn it like a racing-game steering wheel (Greg, Dec 19).
// onSteer(v) gets -1 (turned left) .. 0 (level) .. 1 (turned right).
// It works out which way is "up" as seen by the phone, so it works held sideways either way round
// (or upright). The angle you hold the phone at when it starts counts as "level"; recenter() resets it.
const STEER_DEAD = 4;    // degrees of wobble ignored around level, so a still hand doesn't drift
const STEER_FULL = 45;   // degrees of turn for full speed (was 25; Greg wanted speed to follow tilt more, Dec 19)
export function startTiltSteer(onSteer) {
  let level = null, lastSent = 0, lastV = 0;
  const rad = Math.PI / 180;
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    // "Up" in the phone's own flat plane, from its tilt angles. Its angle is the wheel angle.
    const ux = -Math.cos(e.beta * rad) * Math.sin(e.gamma * rad), uy = Math.sin(e.beta * rad);
    const wheel = Math.atan2(ux, uy) / rad;
    if (level === null) level = wheel;
    const d = -((((wheel - level) % 360) + 540) % 360 - 180);   // turned clockwise (right) = positive
    const mag = Math.max(0, Math.abs(d) - STEER_DEAD) / (STEER_FULL - STEER_DEAD);
    const v = Math.sign(d) * Math.min(1, mag);
    // Send at most ~20 times a second, unless the value changed a lot.
    const now = performance.now();
    if (Math.abs(v - lastV) > 0.15 || now - lastSent > 50) { lastSent = now; lastV = v; onSteer(v); }
  }
  addEventListener('deviceorientation', onTilt);
  return {
    recenter() { level = null; },
    stop() { removeEventListener('deviceorientation', onTilt); onSteer(0); },
  };
}

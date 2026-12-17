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

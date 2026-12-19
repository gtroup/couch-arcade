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
const STEER_DEAD = 10;   // degrees of wobble ignored around level, so holding still is easy (was 4; Greg, Dec 19)
const AIM_DEAD = 5, AIM_FULL = 30;   // fore-aft degrees: ignored wobble, and full aim (The Hole, Greg Dec 19)
const STEER_FULL = 45;   // degrees of turn for full speed (was 25; Greg wanted speed to follow tilt more, Dec 19)
export function startTiltSteer(onSteer) {
  // onSteer(v, aim): v = wheel turn, aim = fore-aft tip (top edge away = positive), both -1..1.
  let level = null, pitch0 = null, side = 1, lastSent = 0, lastV = 0, lastAim = 0;
  const rad = Math.PI / 180;
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    // "Up" seen from the phone: x = across, y = along the long side, z = out of the screen.
    const ux = -Math.cos(e.beta * rad) * Math.sin(e.gamma * rad), uy = Math.sin(e.beta * rad);
    const uz = Math.cos(e.beta * rad) * Math.cos(e.gamma * rad);
    // Held sideways, the long side is level. Turning the wheel tips the long side; tipping the top edge
    // toward/away from you doesn't. So the wheel angle comes only from the long side's slope, and the
    // fore-aft tip only from how much the screen faces the sky. The two never mix (Greg, Dec 19).
    if (level === null) { side = ux >= 0 ? 1 : -1; }
    const wheel = side * Math.asin(Math.max(-1, Math.min(1, uy))) / rad;
    const pitch = Math.asin(Math.max(-1, Math.min(1, uz))) / rad;
    if (level === null) { level = wheel; pitch0 = pitch; }
    const d = wheel - level;   // turned clockwise (right) = positive
    const mag = Math.max(0, Math.abs(d) - STEER_DEAD) / (STEER_FULL - STEER_DEAD);
    const v = Math.sign(d) * Math.min(1, mag) ** 1.5;   // gentle just past the dead zone, full speed still at 45 degrees
    const p = pitch - pitch0;
    const aim = Math.sign(p) * Math.min(1, Math.max(0, Math.abs(p) - AIM_DEAD) / (AIM_FULL - AIM_DEAD));
    // Send at most ~20 times a second, unless a value changed a lot.
    const now = performance.now();
    if (Math.abs(v - lastV) > 0.15 || Math.abs(aim - lastAim) > 0.15 || now - lastSent > 50) { lastSent = now; lastV = v; lastAim = aim; onSteer(v, aim); }
  }
  addEventListener('deviceorientation', onTilt);
  return {
    recenter() { level = null; },
    stop() { removeEventListener('deviceorientation', onTilt); onSteer(0, 0); },
  };
}

// ---- Shared tilt switch (audit, Dec 19) ----
// One place that knows whether this phone's tilt is on, for every game.
// iPhones must allow tilt with a tap (tilt.ask() from a tap handler). Androids are on as soon as
// the phone reports a tilt reading. tilt.onChange(fn) runs fn(ok) whenever it changes.
const needsTap = () => typeof DeviceOrientationEvent !== 'undefined' &&
                       typeof DeviceOrientationEvent.requestPermission === 'function';
const listeners = [];
export const tilt = {
  ok: false,
  needsTap: needsTap(),   // true on iPhone / iPad
  async ask() {
    set(await askTiltPermission());
    return tilt.ok;
  },
  onChange(fn) { listeners.push(fn); },
};
function set(ok) {
  if (ok === tilt.ok) return;
  tilt.ok = ok;
  listeners.forEach((fn) => fn(ok));
}
// Android and others: turn on by itself once real readings arrive (don't trust "is it a touch screen?").
addEventListener('deviceorientation', function seen(e) {
  if (e.beta == null || e.gamma == null || needsTap()) return;
  removeEventListener('deviceorientation', seen);
  set(true);
});

// ---- Tap to fire (audit, Dec 19) ----
// Any tap on `el` fires, except taps near the screen edges, where phones start their own swipe
// gestures (going home, notifications). The first tap also goes full screen (Android; iPhones ignore it).
// Options: landscape: true also asks Android to hold the standard sideways view.
// skip(e): return true to ignore a tap (e.g. it landed on a button).
// onTap(e): runs for every accepted tap before onFire, and can return false to not fire (e.g. it was used to turn on tilt).
export function startTapToFire(el, { onFire, onTap = () => true, skip = () => false, landscape = false, edge = 0.1 }) {
  function down(e) {
    if (skip(e)) return;
    e.preventDefault();
    if (document.documentElement.requestFullscreen && !document.fullscreenElement)
      document.documentElement.requestFullscreen().catch(() => {});
    if (landscape) setTimeout(() => { try { screen.orientation.lock('landscape-primary').catch(() => {}); } catch (err) {} }, 500);
    const fx = e.clientX / innerWidth, fy = e.clientY / innerHeight;
    if (fx < edge || fx > 1 - edge || fy < edge || fy > 1 - edge) return;
    if (onTap(e) === false) return;
    onFire();
  }
  const menu = (e) => e.preventDefault();   // stop the phone's long-press menu
  el.addEventListener('pointerdown', down);
  el.addEventListener('contextmenu', menu);
  return { stop() { el.removeEventListener('pointerdown', down); el.removeEventListener('contextmenu', menu); } };
}

// ---- Locked sideways screen (audit, Dec 19) ----
// Shows `el` sideways the standard way: phone turned a quarter turn left, so its top is on your left
// (Greg, Dec 19). With rotation lock on, the page stays upright, so we turn the content ourselves.
export function lockSideways(el) {
  function fit() {
    for (const k of ['inset', 'width', 'height', 'top', 'left', 'transform']) el.style[k] = '';
    if (innerHeight <= innerWidth) return;   // the browser already shows it sideways
    Object.assign(el.style, { inset: 'auto', width: innerHeight + 'px', height: innerWidth + 'px',
      top: (innerHeight - innerWidth) / 2 + 'px', left: (innerWidth - innerHeight) / 2 + 'px', transform: 'rotate(90deg)' });
  }
  fit();
  addEventListener('resize', fit);
  return { stop() { removeEventListener('resize', fit); } };
}

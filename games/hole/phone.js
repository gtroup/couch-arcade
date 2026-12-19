// The Hole's part of the phone page (audit, Dec 19): tilt-only steering, tap to fire, the clock dial,
// and the screen locked sideways. The reusable pieces come from shared/controls.js.
import { tilt as tiltSwitch, startTiltSteer, startTapToFire, lockSideways } from '../../shared/controls.js';

const STEER_HINT = 'Hold sideways and tilt left or right to move. Tilt right = clockwise. Hold steady, then tap Re-center.';
export default {
  id: 'hole', name: 'The Hole',
  css: `
    /* Clock dial: the hand points where your cannon is on the TV's square; red hand, two turns per lap (Greg, Dec 19). */
    #pad-hole .dial { width: 42vmin; height: 42vmin; pointer-events: none; }
    #pad-hole .steerWords { margin-top: 1vh; font-size: 1.2rem; }
    /* Fire zone: a big glowing area kept away from the screen edges, where phones have their own swipe gestures. */
    #pad-hole .fireZone { position: absolute; inset: 14% 14%; border: 3px dashed currentColor; border-radius: 2rem; opacity: 0.5;
                display: flex; align-items: flex-start; justify-content: center; padding-top: 0.6rem; box-sizing: border-box;
                font-size: 1.6rem; font-weight: bold; pointer-events: none; }
    #pad-hole .recenter { display: block; }
    .waveStep { display: flex; align-items: center; justify-content: center; gap: 4vw; margin-top: 0.3rem;
                border: 2px solid #f0f; border-radius: 1rem; padding: 0.3rem; }
    .waveStep button { font-size: 1.6rem; padding: 0.2em 0.9em; background: #111; color: #fff; }
    .waveStep .waveNum { font-size: 2rem; font-weight: bold; min-width: 2ch; text-align: center; }`,
  // The Hole: tilt only. iPhones must allow tilt with a tap, so ask here in the lobby.
  lobbyHtml: `
    <p class="pickLabel">Hold your phone sideways and tilt it left or right to ride the border. Tap anywhere to fire.</p>
    <button class="tiltOn">📱 Turn on tilt</button>
    <div class="leaderOnly">
      <p class="pickLabel">Mode</p>
      <div class="opts" data-key="mode"><button data-v="team">Team</button><button data-v="versus">Everyone for themselves</button></div>
      <div class="timeBox"><p class="pickLabel">Round length</p>
      <div class="opts" data-key="holeSeconds" data-num="1"><button data-v="60">1 min</button><button data-v="120">2 min</button><button data-v="180">3 min</button></div></div>
      <p class="pickLabel">Shots on screen per player</p>
      <div class="opts" data-key="shots" data-num="1"><button data-v="1">1</button><button data-v="2">2</button><button data-v="3">3</button></div>
      <p class="pickLabel">Player speed</p>
      <div class="opts" data-key="playerSpeed"><button data-v="slow">Slow</button><button data-v="normal">Normal</button><button data-v="fast">Fast</button></div>
      <p class="pickLabel">Critter speed</p>
      <div class="opts" data-key="critterSpeed"><button data-v="slow">Slow</button><button data-v="normal">Normal</button><button data-v="fast">Fast</button></div>
      <p class="pickLabel">Aiming (tip phone toward/away to aim, crosshair on TV)</p>
      <div class="opts" data-key="aim"><button data-v="on">On</button><button data-v="off">Off</button></div>
      <p class="pickLabel">Starting wave</p>
      <!-- One box with up/down arrows (Greg, Dec 19): start further along for a harder game. -->
      <div class="waveStep"><button class="waveDown">▼</button><span class="waveNum">1</span><button class="waveUp">▲</button></div>
    </div>`,
  padHtml: `<div class="hint"></div>
    <svg class="dial" viewBox="-50 -50 100 100"><circle r="46" fill="none" stroke="currentColor" stroke-width="3"/>
      <g fill="currentColor"><circle cx="0" cy="-40" r="2.5"/><circle cx="40" cy="0" r="2.5"/><circle cx="0" cy="40" r="2.5"/><circle cx="-40" cy="0" r="2.5"/></g>
      <line class="hand" x1="0" y1="0" x2="36" y2="0" stroke="#ff2a2a" stroke-width="6" stroke-linecap="round"/>
      <circle r="5" fill="currentColor"/></svg>
    <div class="steerWords">Hold level to stop</div>
    <div class="fireZone">TAP HERE TO FIRE</div>
    <button class="recenter">Re-center tilt</button>`,

  init(ui) {
    const pad = ui.pad, q = (sel) => ui.lobby.querySelector(sel) || pad.querySelector(sel);
    let steer = null, playing = false;
    function sendSteer(v, aim = 0) {
      q('.steerWords').textContent = v > 0.05 ? 'Clockwise ↻' : v < -0.05 ? '↺ Counter-clockwise' : 'Hold level to stop';
      ui.send({ type: 'steer', v, aim });   // aim: tip the top edge away/toward you (Greg, Dec 19)
    }
    function showTiltOn() {
      ui.send({ type: 'tilt', ok: tiltSwitch.ok });   // tell the TV right away (Start waits for everyone's tilt)
      q('.tiltOn').textContent = tiltSwitch.ok ? '✅ Tilt is on' : '📱 Turn on tilt';
      q('.tiltOn').classList.toggle('chosen', tiltSwitch.ok);
    }
    // When tilt turns on (Android: by itself; iPhone: after a tap), start steering if we're playing.
    tiltSwitch.onChange((ok) => {
      showTiltOn();
      if (ok && playing && !steer) { steer = startTiltSteer(sendSteer); q('.hint').textContent = STEER_HINT; }
    });
    // Starting wave: up/down arrows, 1 to 8. The TV keeps the real value and sends it back to everyone.
    let wave = 1;
    q('.waveUp').onclick = () => ui.send({ type: 'settings', startWave: Math.min(8, wave + 1) });
    q('.waveDown').onclick = () => ui.send({ type: 'settings', startWave: Math.max(1, wave - 1) });
    q('.tiltOn').onclick = async () => {
      ui.say('');
      if (!(await tiltSwitch.ask())) ui.say("Tilt isn't allowed on this phone. In Settings > Safari, allow Motion & Orientation Access.");
      showTiltOn();
    };
    // The screen is LOCKED sideways, the standard way (Greg, Dec 19).
    lockSideways(pad);
    q('.recenter').onclick = () => steer && steer.recenter();
    // Tap anywhere to fire (edge taps ignored, first tap goes full screen and holds the sideways view on Android).
    startTapToFire(pad, {
      landscape: true,
      skip: (e) => e.target.classList.contains('recenter'),
      onTap(e) {
        // Phones steer by tilt only (Greg). If tilt isn't on yet, this tap asks for it (iPhone needs a tap to ask).
        if (!tiltSwitch.ok && e.pointerType !== 'mouse') {
          tiltSwitch.ask().then((ok) => {
            if (!ok) q('.hint').textContent = 'Tilt is blocked. In Settings > Safari, allow Motion & Orientation Access.';
          });
        }
        // Laptop test window only (a mouse, no tilt): hold the right third (clockwise) or left third.
        const third = e.clientX / innerWidth;
        if (!tiltSwitch.ok && e.pointerType === 'mouse' && third > 2 / 3) { sendSteer(1); return false; }
        if (!tiltSwitch.ok && e.pointerType === 'mouse' && third < 1 / 3) { sendSteer(-1); return false; }
      },
      onFire: () => ui.send({ type: 'fire' }),
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(ev, () => { if (!tiltSwitch.ok) sendSteer(0); });
    showTiltOn();
    return {
      summary: (m) => m.mode === 'versus' ? `Everyone for themselves · ${m.holeSeconds / 60}-minute round` : 'Team game',
      settings(m) {
        q('.timeBox').style.display = m.mode === 'versus' ? 'block' : 'none';
        wave = m.startWave || 1; q('.waveNum').textContent = wave;
      },
      // Messages only The Hole uses. Return true if handled.
      message(m) {
        // Clock dial: the hand turns twice per lap (Greg, Dec 19).
        if (m.type === 'pos') { q('.hand').setAttribute('transform', `rotate(${m.deg * 2})`); return true; }
        if (m.type === 'needTilt') { ui.say('👉 Tap "Turn on tilt" so the game can start!'); return true; }
      },
      // Tilt steering runs only while playing.
      playing(on) {
        playing = on;
        if (on && !steer && tiltSwitch.ok) steer = startTiltSteer(sendSteer);
        if (!on && steer) { steer.stop(); steer = null; }
        if (on) q('.hint').textContent = tiltSwitch.ok ? STEER_HINT
          : (matchMedia('(pointer: coarse)').matches ? 'Tap once to turn on tilt' : 'Laptop: hold the right third (clockwise) or left third; click the middle to fire');
      },
    };
  },
};

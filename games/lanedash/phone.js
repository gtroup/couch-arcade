// Lane Dash's part of the phone page (audit, Dec 19): swipe or arrow hops.
import { startSwipe } from '../../shared/controls.js';

export default {
  id: 'lanedash', name: 'Lane Dash',
  css: `
    #pad-lanedash .arrows { display: none; position: absolute; inset: 0; pointer-events: none; }
    #pad-lanedash.arrowMode .arrows { display: block; }
    #pad-lanedash .arrows svg { width: 100%; height: 100%; }
    #pad-lanedash .zone { fill: currentColor; opacity: 0; }
    #pad-lanedash .zone.lit { opacity: 0.35; }
    #pad-lanedash text { fill: currentColor; font-size: 14px; text-anchor: middle; dominant-baseline: middle; }
    #pad-lanedash .swipeArt { font-size: 6rem; opacity: 0.5; pointer-events: none; }
    #pad-lanedash.arrowMode .swipeArt { display: none; }`,
  lobbyHtml: `
    <p class="pickLabel">How do you want to hop?</p>
    <div class="picks">
      <button class="pick" data-kind="swipe">👆 Swipe<small>Flick to hop</small></button>
      <button class="pick" data-kind="arrows">⬆️ Arrows<small>Tap to hop</small></button>
    </div>
    <div class="leaderOnly">
      <p class="pickLabel">Round length</p>
      <div class="opts" data-key="seconds" data-num="1"><button data-v="30">30 sec</button><button data-v="60">60 sec</button><button data-v="90">90 sec</button></div>
      <p class="pickLabel">Difficulty</p>
      <div class="opts" data-key="difficulty"><button data-v="easy">Easy</button><button data-v="normal">Normal</button><button data-v="hard">Hard</button></div>
    </div>`,
  // Arrows: the whole screen is split into 4 triangles (an X). Tap a triangle to hop that way.
  padHtml: `<div class="hint"></div><div class="swipeArt">👆</div>
    <div class="arrows"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon class="zone" data-dir="up" points="0,0 100,0 50,50"/><polygon class="zone" data-dir="down" points="0,100 100,100 50,50"/>
      <polygon class="zone" data-dir="left" points="0,0 0,100 50,50"/><polygon class="zone" data-dir="right" points="100,0 100,100 50,50"/>
      <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" stroke-width="0.6"/><line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" stroke-width="0.6"/>
      <text x="50" y="16">▲</text><text x="50" y="86">▼</text><text x="14" y="50">◀</text><text x="86" y="50">▶</text>
    </svg></div>`,

  init(ui) {
    const pad = ui.pad;
    let mode = localStorage.getItem('hopControl') || 'swipe';
    function pick(kind) {
      mode = kind;
      localStorage.setItem('hopControl', kind);
      ui.lobby.querySelectorAll('.pick').forEach((b) => b.classList.toggle('chosen', b.dataset.kind === kind));
      pad.classList.toggle('arrowMode', kind === 'arrows');
      pad.querySelector('.hint').textContent = kind === 'arrows'
        ? 'Tap the top, bottom, left or right of the screen. Hold to keep hopping.' : 'Swipe to hop. Up = forward.';
    }
    ui.lobby.querySelectorAll('.pick').forEach((b) => b.onclick = () => pick(b.dataset.kind));
    const hop = (dir) => ui.send({ type: 'hop', dir });
    startSwipe(pad, (dir) => { if (mode === 'swipe') hop(dir); });
    // Holding an arrow keeps hopping: one hop right away, then after a short pause, one every 0.2s.
    let holdTimer = null;
    const stopHold = () => { clearTimeout(holdTimer); clearInterval(holdTimer); holdTimer = null; };
    // Which quarter of the screen a finger is in: compare it to the screen's two diagonals.
    function quarter(e) {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
    }
    const light = (dir) => pad.querySelectorAll('.zone').forEach((z) => z.classList.toggle('lit', z.dataset.dir === dir));
    pad.addEventListener('pointerdown', (e) => {
      if (mode !== 'arrows') return;
      e.preventDefault();
      const dir = quarter(e);
      stopHold(); light(dir); hop(dir);
      holdTimer = setTimeout(() => { holdTimer = setInterval(() => hop(dir), 200); }, 330);
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(ev, () => { stopHold(); light(null); });
    pad.oncontextmenu = (e) => e.preventDefault();   // stop the phone's long-press menu
    pick(mode);
    return { summary: (m) => `${m.seconds}-second round · ${m.difficulty}` };
  },
};

// Pong's part of the phone page (audit, Dec 19): its lobby picks, its play screen, and its controls.
// controller.html calls these; see games/phones.js for the shape every game follows.
import { tilt as tiltSwitch, startTilt } from '../../shared/controls.js';

export default {
  id: 'pong', name: 'Pong',
  css: `
    #pad-pong .knob { position: absolute; left: 20%; right: 20%; height: 18%; top: 41%; border-radius: 1rem;
            background: currentColor; box-shadow: 0 0 30px currentColor; pointer-events: none; }
    /* Bottom/top players slide left-right, so their bar stands upright and moves sideways. */
    #pad-pong.horiz .knob { left: 41%; right: auto; width: 18%; top: 20%; height: 60%; }
    #pad-pong .recenter { display: none; }
    #pad-pong.tilt .recenter { display: block; }`,
  // Shown to everyone in the lobby once Pong is picked. .leaderOnly parts only show for the first player.
  // Option rows with data-key send that setting to the TV when tapped (data-num = it's a number).
  lobbyHtml: `
    <p class="wallText"></p>
    <p class="pickLabel">How do you want to control your paddle?</p>
    <div class="picks">
      <button class="pick" data-kind="slider">👆 Slider<small>Drag your finger</small></button>
      <button class="pick" data-kind="tilt">📱 Tilt<small>Tip your phone</small></button>
    </div>
    <div class="leaderOnly">
      <p class="pickLabel">Points to win</p>
      <div class="opts" data-key="winScore" data-num="1"><button data-v="3">3</button><button data-v="5">5</button><button data-v="7">7</button><button data-v="11">11</button></div>
      <p class="pickLabel">Ball speed</p>
      <div class="opts" data-key="speed"><button data-v="slow">Slow</button><button data-v="normal">Normal</button><button data-v="fast">Fast</button></div>
    </div>`,
  padHtml: `<div class="hint"></div><div class="knob"></div><button class="recenter">Re-center tilt</button>`,

  // Runs once. ui: { lobby, pad, send(msg), say(text) } where lobby and pad are this game's elements.
  init(ui) {
    const q = (sel) => ui.lobby.querySelector(sel) || ui.pad.querySelector(sel);
    let control = localStorage.getItem('control') || 'slider', horiz = false, tilt = null;
    // iPhones forget tilt permission between visits, so start them on the slider.
    if (control === 'tilt' && tiltSwitch.needsTap) control = 'slider';
    const hint = () => control === 'tilt'
      ? (horiz ? 'Tip your phone left and right' : 'Tip the top of your phone away (up) or toward you (down)')
      : (horiz ? 'Drag left and right to move your paddle' : 'Drag up and down to move your paddle');
    function pick(kind) {
      control = kind;
      localStorage.setItem('control', kind);
      ui.lobby.querySelectorAll('.pick').forEach((b) => b.classList.toggle('chosen', b.dataset.kind === kind));
      ui.pad.classList.toggle('tilt', kind === 'tilt');
      q('.hint').textContent = hint();
    }
    ui.lobby.querySelectorAll('.pick').forEach((b) => b.onclick = async () => {
      if (b.dataset.kind === 'tilt') {
        ui.say('');
        // iPhone asks for permission here; this has to happen on a tap.
        if (!(await tiltSwitch.ask())) { ui.say("Tilt isn't allowed on this phone. Using the slider."); return pick('slider'); }
      }
      pick(b.dataset.kind);
    });
    // Move the on-screen bar and tell the TV where the paddle is (pos 0..1 along the wall).
    function setPos(pos) {
      const at = Math.min(82, Math.max(0, pos * 100 - 9)) + '%';
      const k = q('.knob');
      if (horiz) { k.style.left = at; k.style.top = ''; } else { k.style.top = at; k.style.left = ''; }
      ui.send({ type: 'paddle', pos });
    }
    // Slider: finger position on the screen = paddle position along its wall on the TV.
    function slide(e) {
      if (control !== 'slider') return;
      if (e.pointerType === 'mouse' && !e.buttons) return;
      setPos(Math.max(0, Math.min(1, horiz ? e.clientX / innerWidth : e.clientY / innerHeight)));
    }
    ui.pad.addEventListener('pointerdown', slide);
    ui.pad.addEventListener('pointermove', slide);
    q('.recenter').onclick = () => tilt && tilt.recenter();
    pick(control);
    return {
      // The TV told us which wall we're on. Bottom/top players move sideways.
      status(m) {
        q('.wallText').textContent = `In Pong you're on the ${m.wall} wall.`;
        horiz = m.wall === 'bottom' || m.wall === 'top';
        ui.pad.classList.toggle('horiz', horiz);
        q('.hint').textContent = hint();
      },
      summary: (m) => `First to ${m.winScore} · ${m.speed} ball`,
      // The play screen opened (on = true) or closed. Tilt only runs while playing.
      playing(on) {
        if (on && control === 'tilt' && !tilt) tilt = startTilt({ horiz, onPos: setPos });
        if (!on && tilt) { tilt.stop(); tilt = null; }
      },
    };
  },
};

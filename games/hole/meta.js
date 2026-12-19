// The Hole's setup for the TV page: name, lobby settings, sounds and buzzes (audit, Dec 19).
import { createHole } from './hole.js';
const SPEED = ['slow', 'normal', 'fast'];
import howto from './howto.js';   // the TV's How to play demo (Greg, Dec 19)
export default {
  howto,
  id: 'hole', name: 'The Hole',
  // mode: 'team' or 'versus'; holeSeconds: versus round; shots on screen; player and critter speed (Greg, Dec 19).
  defaults: { mode: 'team', holeSeconds: 120, shots: 3, playerSpeed: 'normal', critterSpeed: 'normal', startWave: 1, aim: 'on' },
  accept(d, s) {
    if (['team', 'versus'].includes(d.mode)) s.mode = d.mode;
    if ([60, 120, 180].includes(d.holeSeconds)) s.holeSeconds = d.holeSeconds;
    if ([1, 2, 3].includes(d.shots)) s.shots = d.shots;
    if (SPEED.includes(d.playerSpeed)) s.playerSpeed = d.playerSpeed;
    if (SPEED.includes(d.critterSpeed)) s.critterSpeed = d.critterSpeed;
    if (['on', 'off'].includes(d.aim)) s.aim = d.aim;   // crosshair aiming by fore-aft tilt (Greg, Dec 19)
    if (Number.isInteger(d.startWave) && d.startWave >= 1 && d.startWave <= 8) s.startWave = d.startWave;   // Greg, Dec 19
  },
  describe: (s) => (s.mode === 'versus'
    ? `The Hole · Everyone for themselves · ${s.holeSeconds / 60}-minute round` : 'The Hole · Team')
    + ` · ${s.shots} shot${s.shots > 1 ? 's' : ''} · players ${s.playerSpeed} · critters ${s.critterSpeed} · aiming ${s.aim}` + (s.startWave > 1 ? ` · starts on wave ${s.startWave}` : ''),
  needsTilt: true,   // Start waits until every phone has tilt on (Greg, Dec 19)
  create(players, settings, end, { sounds, buzz }) {
    return createHole(players, {
      settings,
      onGameOver({ wave, score, text }) {
        end(text || `The Hole wins! Wave ${wave}, score ${score}`, text ? sounds.win : sounds.miss);
      },
      // Stronger buzz patterns (Android only; iPhones can't vibrate from a web page).
      onEvent(type, info) {
        if (type === 'leak') sounds.miss();
        if (type === 'wave') sounds.wave();
        if (type === 'fire') sounds.pew();
        if (type === 'pop') { sounds.pop(); buzz(info.player, 80); }
        if (type === 'frozen') { sounds.stun(); buzz(info.player, [250, 100, 250, 100, 250]); }
        if (type === 'hit') { sounds.ouch(); buzz(info.player, [400, 100, 200]); }
        if (type === 'out') { sounds.ouch(); buzz(info.player, [600, 150, 600]); }
      },
    });
  },
};

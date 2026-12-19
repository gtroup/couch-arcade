// Pong's setup for the TV page: name, lobby settings, sounds and buzzes (audit, Dec 19).
// The TV page reads this instead of having Pong's details written into it.
import { createPong, WIN_SCORE } from './pong.js';
const SPEED_NAMES = { slow: 'Slow', normal: 'Normal', fast: 'Fast' };
import howto from './howto.js';   // the TV's How to play demo (Greg, Dec 19)
export default {
  howto,
  id: 'pong', name: 'Pong',
  defaults: { winScore: WIN_SCORE, speed: 'normal' },
  // Copy only allowed values from a lobby tap into the settings.
  accept(d, s) {
    if ([3, 5, 7, 11].includes(d.winScore)) s.winScore = d.winScore;
    if (d.speed in SPEED_NAMES) s.speed = d.speed;
  },
  describe: (s) => `Pong · First to ${s.winScore} points · ${SPEED_NAMES[s.speed]} ball`,
  showWalls: true,   // the TV lobby shows which wall each player defends
  // Start a game. end(text, sound) finishes it; fx gives sounds and buzz(player, ms).
  create(players, settings, end, { sounds, buzz }) {
    return createPong(players, {
      settings,
      onGameOver: (winner) => end(`${winner.name} wins!`),
      onEvent(type, info) {
        if (type === 'paddle') { sounds.paddle(); buzz(info.player, 40); }
        if (type === 'wall') sounds.wall();
        if (type === 'point') { info.scorer ? sounds.point() : sounds.miss(); buzz(info.loser, 300); }
        if (type === 'win') sounds.win();
      },
    });
  },
};

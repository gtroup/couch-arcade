// Lane Dash's setup for the TV page: name, lobby settings, sounds and buzzes (audit, Dec 19).
import { createLaneDash } from './lanedash.js';
const DIFF_NAMES = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
import howto from './howto.js';   // the TV's How to play demo (Greg, Dec 19)
export default {
  howto,
  id: 'lanedash', name: 'Lane Dash',
  defaults: { seconds: 60, difficulty: 'normal' },
  accept(d, s) {
    if ([30, 60, 90].includes(d.seconds)) s.seconds = d.seconds;
    if (d.difficulty in DIFF_NAMES) s.difficulty = d.difficulty;
  },
  describe: (s) => `Lane Dash · ${s.seconds}-second round · ${DIFF_NAMES[s.difficulty]}`,
  create(players, settings, end, { sounds, buzz }) {
    return createLaneDash(players, {
      settings,
      onGameOver(winners) {
        const names = winners.map((p) => p.name);
        end(names.length > 1 ? `Tie: ${names.join(' & ')}!` : `${names[0]} wins!`, sounds.win);
      },
      onEvent(type, info) {
        if (type === 'hop') sounds.wall();
        if (type === 'hit') { sounds.miss(); buzz(info.player, 300); }
        if (type === 'cross') { sounds.point(); buzz(info.player, 150); }
      },
    });
  },
};

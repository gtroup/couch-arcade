// Lane Dash rules and drawing (milestone L1: hop around the board, no obstacles yet).
// Knows nothing about phones: the TV page passes in players and their hops,
// and calls update() and draw() every frame.

export const COLS = 15, ROWS = 11;  // board size in squares; row 0 is the start (bottom), last row the goal (top)
const CELL = 80;                    // size of one square in board units
const HOP_TIME = 0.12;              // seconds a hop takes to animate
const W = COLS * CELL, H = ROWS * CELL;

// Each player starts in their own column along the bottom, spread out.
const START_COLS = [3, 11, 5, 9];

// players: the lobby's player list (null = empty slot).
// onEvent(type, info) reports moments for sounds and buzzes: 'hop' {player}, 'cross' {player}.
export function createLaneDash(players, { onEvent = () => {} } = {}) {
  const racers = players.map((p, i) => p && {
    player: p, col: START_COLS[i], row: 0,
    fromCol: START_COLS[i], fromRow: 0, t: 1,   // t: hop animation progress, 0..1
    crossings: 0,
  }).filter(Boolean);

  // One hop. dir is 'up', 'down', 'left' or 'right'. Players pass through each other (decided Dec 16).
  function hop(r, dir) {
    if (r.t < 1) return;                         // still mid-hop; ignore extra swipes
    const d = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[dir];
    if (!d) return;
    const col = Math.max(0, Math.min(COLS - 1, r.col + d[0]));
    const row = Math.max(0, Math.min(ROWS - 1, r.row + d[1]));
    if (col === r.col && row === r.row) return;  // edge of the board
    Object.assign(r, { fromCol: r.col, fromRow: r.row, col, row, t: 0 });
    onEvent('hop', { player: r.player });
  }

  return {
    input(p, data) {
      const r = racers.find((r) => r.player === p);
      if (r && data.type === 'hop') hop(r, data.dir);
    },

    update(dt) {
      for (const r of racers) {
        if (r.t >= 1) continue;
        r.t = Math.min(1, r.t + dt / HOP_TIME);
        // Landed on the goal row: score a crossing and go back to the start.
        if (r.t === 1 && r.row === ROWS - 1) {
          r.crossings++;
          onEvent('cross', { player: r.player });
          const c = START_COLS[r.player.slot];
          Object.assign(r, { col: c, row: 0, fromCol: c, fromRow: 0 });
        }
      }
    },

    draw(ctx, sw, sh) {
      ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, sw, sh);
      // Fit the board on screen with room for scores above it.
      const scale = Math.min(sw / W, (sh * 0.88) / H);
      const ox = (sw - W * scale) / 2, oy = sh * 0.1 + (sh * 0.9 - H * scale) / 2;
      ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);

      // Rows: start and goal are glowing strips; the middle rows are the future lanes.
      for (let row = 0; row < ROWS; row++) {
        const y = H - (row + 1) * CELL;
        const edge = row === 0 || row === ROWS - 1;
        ctx.fillStyle = edge ? '#1a0a33' : row % 2 ? '#0b0620' : '#0e0828';
        ctx.fillRect(0, y, W, CELL);
      }
      ctx.shadowBlur = 20; ctx.shadowColor = '#0ff'; ctx.strokeStyle = '#0ff'; ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, W, H);
      ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f0f'; ctx.shadowColor = '#f0f';
      ctx.fillText('GOAL', W / 2, CELL / 2);
      ctx.fillStyle = '#0ff'; ctx.shadowColor = '#0ff';
      ctx.fillText('START', W / 2, H - CELL / 2);

      // Players: glowing squares that arc a little when hopping.
      for (const r of racers) {
        const e = r.t;
        const col = r.fromCol + (r.col - r.fromCol) * e, row = r.fromRow + (r.row - r.fromRow) * e;
        const lift = Math.sin(e * Math.PI) * 0.15;          // bigger mid-hop, like a jump
        const size = CELL * (0.6 + lift);
        const x = (col + 0.5) * CELL, y = H - (row + 0.5) * CELL;
        ctx.fillStyle = r.player.color; ctx.shadowColor = r.player.color; ctx.shadowBlur = 25;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.restore();

      // Scores along the top: crossings per player.
      ctx.font = `bold ${Math.round(sh * 0.045)}px system-ui`; ctx.textBaseline = 'middle';
      racers.forEach((r, k) => {
        ctx.fillStyle = r.player.color; ctx.shadowColor = r.player.color; ctx.shadowBlur = 15;
        ctx.textAlign = 'center';
        ctx.fillText(`${r.player.name}: ${r.crossings}`, sw * (k + 1) / (racers.length + 1), sh * 0.05);
      });
      ctx.shadowBlur = 0;
    },
  };
}

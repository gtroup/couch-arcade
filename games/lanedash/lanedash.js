// Lane Dash rules and drawing: hop across lanes of moving blocks. Red/orange blocks send you back
// to start; green blocks are rafts you can ride (L4).
// Knows nothing about phones: the TV page passes in players and their hops,
// and calls update() and draw() every frame.

export const COLS = 15, ROWS = 11;  // board size in squares; row 0 is the start (bottom), last row the goal (top)
const CELL = 80;                    // size of one square in board units
const HOP_TIME = 0.12;              // seconds a hop takes to animate
const W = COLS * CELL, H = ROWS * CELL;

// Each player starts in their own column along the bottom, spread out.
const START_COLS = [3, 11, 5, 9];

// The middle rows are lanes of sliding blocks. Lanes alternate direction.
// speed: squares per second. len: block length in squares. gap: empty squares between blocks.
const LANES = [   // slowed down and spaced out after Greg's first try (was too fast and crowded)
  { speed: 1.0, len: 2, gap: 6 }, { speed: 1.3, len: 1, gap: 5 }, { speed: 0.8, len: 2, gap: 6 },
  { speed: 1.6, len: 1, gap: 6 }, { speed: 1.1, len: 2, gap: 5 }, { speed: 1.4, len: 2, gap: 7 },
  { speed: 0.9, len: 3, gap: 6 }, { speed: 1.7, len: 1, gap: 5 }, { speed: 1.2, len: 2, gap: 6 },
];
const SAFE_AFTER_HIT = 0.8;  // seconds a player can't be hit again after being sent back
const RIDE_CHANCE = 0.25;    // about 1 in 4 blocks is a green ride block (decided Dec 16)
export const DIFFICULTY = { easy: 0.75, normal: 1, hard: 1.3 };  // block speed setting (L4)
const HITBOX = 0.35;         // how far (in squares) from a player's center a block must reach to hit

// players: the lobby's player list (null = empty slot).
// onEvent(type, info) reports moments for sounds and buzzes: 'hop' {player}, 'cross' {player}.
const END_SPEEDUP = 1.5;     // lanes end the round 50% faster than they start (decided Dec 16)

// settings.seconds: round length. onGameOver(winners) gets the player(s) with the most crossings.
export function createLaneDash(players, { onEvent = () => {}, onGameOver = () => {}, settings = {} } = {}) {
  const roundTime = settings.seconds || 60;
  const diff = DIFFICULTY[settings.difficulty] || 1;
  let timeLeft = roundTime, over = false, result = '', resultColor = '#fff';  // result: winner text shown on the TV
  const racers = players.map((p, i) => p && {
    player: p, col: START_COLS[i], row: 0,
    fromCol: START_COLS[i], fromRow: 0, t: 1,   // t: hop animation progress, 0..1
    crossings: 0, safe: 0,   // safe: seconds left of no-hit time
  }).filter(Boolean);

  // Lane rows 1..9. Each lane is a moving loop of blocks; offset slides along over time.
  // Each lane is a loop ("ring") of blocks a bit longer than the screen, so each block keeps its own color.
  const lanes = LANES.map((l, k) => {
    const period = l.len + l.gap, count = Math.ceil((COLS + period) / period);
    const green = Array.from({ length: count }, () => Math.random() < RIDE_CHANCE);
    return { ...l, row: k + 1, dir: k % 2 ? -1 : 1, period, ring: count * period, green, offset: Math.random() * period };
  });
  const mod = (a, n) => ((a % n) + n) % n;
  // What is at spot x (in squares, 0 = left edge) of this lane? Returns 'ride', 'hit' or null.
  // A green block must be under the player's middle; a red one only has to touch them (HITBOX).
  function whatIsAt(lane, x) {
    const p = mod(x - lane.offset * lane.dir, lane.ring);         // position along the ring
    const i = Math.floor(p / lane.period), within = p - i * lane.period;
    if (within < lane.len) return lane.green[i] ? 'ride' : 'hit';
    // Touching the edge of the next or previous block?
    const next = (i + 1) % lane.green.length;
    if (within > lane.period - HITBOX && !lane.green[next]) return 'hit';
    if (within < lane.len + HITBOX && !lane.green[i]) return 'hit';
    return null;
  }
  // Sparks: small glowing bits that fly out on a hit or a crossing (board units).
  const sparks = [];
  function burst(x, y, color, count) {
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 300;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4 + Math.random() * 0.4, color });
    }
  }
  const centerOf = (r) => [(r.col + 0.5) * CELL, H - (r.row + 0.5) * CELL];
  function sendBack(r) {
    const c = START_COLS[r.player.slot];
    Object.assign(r, { col: c, row: 0, fromCol: c, fromRow: 0, t: 1, safe: SAFE_AFTER_HIT });
  }

  // One hop. dir is 'up', 'down', 'left' or 'right'. Players pass through each other (decided Dec 16).
  function hop(r, dir) {
    if (r.t < 1) return;                         // still mid-hop; ignore extra swipes
    const d = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[dir];
    if (!d) return;
    const col = Math.max(0, Math.min(COLS - 1, r.col + d[0]));   // col can be fractional after riding
    const row = Math.max(0, Math.min(ROWS - 1, r.row + d[1]));
    if (col === r.col && row === r.row) return;  // edge of the board
    // Leaving the lanes (start or goal row): line back up with the squares.
    Object.assign(r, { fromCol: r.col, fromRow: r.row, col: row === 0 || row === ROWS - 1 ? Math.round(col) : col, row, t: 0 });
    onEvent('hop', { player: r.player });
  }

  return {
    input(p, data) {
      const r = racers.find((r) => r.player === p);
      if (r && data.type === 'hop') hop(r, data.dir);
    },

    update(dt) {
      if (over) return;
      timeLeft = Math.max(0, timeLeft - dt);
      if (timeLeft === 0) {
        over = true;
        const best = Math.max(...racers.map((r) => r.crossings));
        const winners = racers.filter((r) => r.crossings === best).map((r) => r.player);
        result = winners.length > 1 ? `Tie: ${winners.map((p) => p.name).join(' & ')}!` : `${winners[0].name} wins!`;
        resultColor = winners.length > 1 ? '#fff' : winners[0].color;
        onGameOver(winners);
        return;
      }
      // Lanes speed up steadily: normal speed at the start, END_SPEEDUP times faster at the end.
      const boost = 1 + (END_SPEEDUP - 1) * (1 - timeLeft / roundTime);
      for (const lane of lanes) lane.offset += lane.speed * diff * boost * dt;
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
      for (const r of racers) {
        r.safe = Math.max(0, r.safe - dt);
        // Hit check, using where the player is right now (also mid-hop).
        const row = Math.round(r.fromRow + (r.row - r.fromRow) * r.t);
        const lane = lanes.find((l) => l.row === row);
        const x = r.fromCol + (r.col - r.fromCol) * r.t + 0.5;
        const at = lane ? whatIsAt(lane, x) : null;
        if (at === 'hit' && r.safe === 0) {
          burst(...centerOf(r), '#ff5a3c', 24);
          onEvent('hit', { player: r.player });
          sendBack(r);
          continue;
        }
        // Standing on a green block: it carries you. Carried off the screen edge counts as a hit (Greg, Dec 16).
        if (at === 'ride' && r.t >= 1) {
          const moved = r.col + lane.speed * diff * boost * lane.dir * dt;
          if (moved < 0 || moved > COLS - 1) {
            burst(...centerOf(r), '#ff5a3c', 24);
            onEvent('hit', { player: r.player });
            sendBack(r);
            continue;
          }
          r.col = r.fromCol = moved;
        }
        if (r.t >= 1) continue;
        r.t = Math.min(1, r.t + dt / HOP_TIME);
        // Landed on the goal row: score a crossing and go back to the start.
        if (r.t === 1 && r.row === ROWS - 1) {
          r.crossings++;
          burst(...centerOf(r), r.player.color, 40);
          onEvent('cross', { player: r.player });
          sendBack(r);
          r.safe = 0;
        }
      }
    },

    draw(ctx, sw, sh) {
      ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, sw, sh);
      // Fit the board on screen with room for scores above it.
      const scale = Math.min(sw / W, (sh * 0.88) / H);
      const ox = (sw - W * scale) / 2, oy = sh * 0.1 + (sh * 0.9 - H * scale) / 2;
      ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();   // keep blocks inside the board

      // Rows: start and goal are glowing strips; the middle rows are the future lanes.
      for (let row = 0; row < ROWS; row++) {
        const y = H - (row + 1) * CELL;
        const edge = row === 0 || row === ROWS - 1;
        ctx.fillStyle = edge ? '#1a0a33' : row % 2 ? '#0b0620' : '#0e0828';
        ctx.fillRect(0, y, W, CELL);
      }
      // Blocks: draw each lane's loop of blocks, wrapping around the edges.
      ctx.shadowBlur = 18;
      for (const lane of lanes) {
        const y = H - (lane.row + 1) * CELL + CELL * 0.15;
        const shift = mod(lane.offset * lane.dir, lane.ring);
        lane.green.forEach((green, i) => {
          const x0 = mod(i * lane.period + shift, lane.ring);
          for (const x of [x0, x0 - lane.ring]) {          // draw twice so blocks wrap around smoothly
            if (x > COLS || x + lane.len < 0) continue;
            if (green) {
              // Ride block: green outline with stripes, so it reads as "safe to stand on".
              ctx.shadowColor = ctx.strokeStyle = ctx.fillStyle = '#7dff4d'; ctx.lineWidth = 5;
              ctx.strokeRect(x * CELL + 8, y + 2, lane.len * CELL - 16, CELL * 0.7 - 4);
              ctx.globalAlpha = 0.3;
              for (let sx = x * CELL + 24; sx < (x + lane.len) * CELL - 16; sx += 24) ctx.fillRect(sx, y + 8, 8, CELL * 0.7 - 16);
              ctx.globalAlpha = 1;
            } else {
              const color = lane.dir > 0 ? '#ff2bd6' : '#ff8c1a';
              ctx.fillStyle = ctx.shadowColor = color;
              ctx.fillRect(x * CELL + 6, y, lane.len * CELL - 12, CELL * 0.7);
            }
          }
        });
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
        if (r.safe > 0 && Math.floor(r.safe * 10) % 2) continue;   // blink just after a hit
        const e = r.t;
        const col = r.fromCol + (r.col - r.fromCol) * e, row = r.fromRow + (r.row - r.fromRow) * e;
        const lift = Math.sin(e * Math.PI) * 0.15;          // bigger mid-hop, like a jump
        const size = CELL * (0.6 + lift);
        const x = (col + 0.5) * CELL, y = H - (row + 0.5) * CELL;
        ctx.fillStyle = r.player.color; ctx.shadowColor = r.player.color; ctx.shadowBlur = 25;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      // Sparks fade out as they fly.
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 2));
        ctx.fillStyle = ctx.shadowColor = s.color;
        ctx.fillRect(s.x - 5, s.y - 5, 10, 10);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Scores along the top: crossings per player.
      ctx.font = `bold ${Math.round(sh * 0.045)}px system-ui`; ctx.textBaseline = 'middle';
      racers.forEach((r, k) => {
        ctx.fillStyle = r.player.color; ctx.shadowColor = r.player.color; ctx.shadowBlur = 15;
        ctx.textAlign = 'center';
        ctx.fillText(`${r.player.name}: ${r.crossings}`, sw * (k + 1) / (racers.length + 1), sh * 0.05);
      });
      // Countdown clock, top right. Turns pink in the last 10 seconds.
      const secs = Math.ceil(timeLeft);
      ctx.textAlign = 'right';
      ctx.fillStyle = ctx.shadowColor = secs <= 10 ? '#f0f' : '#fff'; ctx.shadowBlur = 15;
      ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, sw * 0.97, sh * 0.05);
      // Round over: dim the board and show the winner (or tie) in big glowing letters.
      if (over) {
        ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(5, 1, 15, 0.75)'; ctx.fillRect(0, 0, sw, sh);
        ctx.textAlign = 'center';
        ctx.font = `bold ${Math.round(sh * 0.12)}px system-ui`;
        ctx.fillStyle = ctx.shadowColor = resultColor; ctx.shadowBlur = 40;
        ctx.fillText(result, sw / 2, sh * 0.42);
        ctx.font = `${Math.round(sh * 0.04)}px system-ui`; ctx.fillStyle = '#aaa'; ctx.shadowBlur = 0;
        ctx.fillText('First player: tap Play again on your phone (or press Enter)', sw / 2, sh * 0.58);
      }
      ctx.shadowBlur = 0;
    },
  };
}

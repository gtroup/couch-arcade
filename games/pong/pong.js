// Pong rules and drawing. Knows nothing about phones or connections:
// the TV page passes in players and their inputs, and calls update() and draw() every frame.

const PADDLE_LEN = 160, PADDLE_THICK = 18, PADDLE_GAP = 40; // gap = distance from the wall
const FACE = PADDLE_GAP + PADDLE_THICK;  // how far a paddle's hitting face sits from its wall
const BALL = 14;                         // ball size
const START_SPEED = 690;                 // court units per second (raised 15% after first playtest)
const SQUARE_START_SPEED = 480;          // 3-4 players: ~30% slower, the square court gives less time to react
const SPEEDUP = 1.06, MAX_SPEED = 1500;  // +6% per paddle hit (decided Dec 16)
const SQUARE_MAX_SPEED = 1050;
const MIN_ANGLE = 0.26;                  // ~15°: no dead-straight returns (decided Dec 16)
const MAX_ANGLE = 1.0;                   // ~57°: hitting the paddle's very end
export const WIN_SCORE = 7;              // default; the first player can change it in the lobby (M6)
export const SPEEDS = { slow: 0.8, normal: 1, fast: 1.2 }; // ball speed setting (M6)
const SERVE_DELAY = 1.2;                 // seconds of pause before each serve

// The four walls, in lobby slot order. "normal" points from the wall into the court.
// Left/right paddles slide along y; bottom/top paddles slide along x.
const WALLS = [
  { name: 'left',   nx: 1,  ny: 0,  axis: 'y' },
  { name: 'right',  nx: -1, ny: 0,  axis: 'y' },
  { name: 'bottom', nx: 0,  ny: -1, axis: 'x' },
  { name: 'top',    nx: 0,  ny: 1,  axis: 'x' },
];

// players: the lobby's player list (slot i plays on WALLS[i]; null = empty wall, which bounces).
// onEvent(type, info) reports moments for sounds and phone buzzes:
//   'paddle' {wall}, 'wall', 'point' {scorer, loser}, 'win' {winner}.
// settings: { winScore, speed } chosen in the lobby.
export function createPong(players, { onGameOver, onEvent = () => {}, settings = {} }) {
  const winScore = settings.winScore || WIN_SCORE;
  const speedMult = SPEEDS[settings.speed] || 1;
  // Two players (left + right only): wide court. Three or four: square court (decided Dec 16).
  const square = !!(players[2] || players[3]);
  const W = square ? 900 : 1600, H = 900;
  const startSpeed = (square ? SQUARE_START_SPEED : START_SPEED) * speedMult;
  const maxSpeed = (square ? SQUARE_MAX_SPEED : MAX_SPEED) * speedMult;

  // Neon effects: a fading trail behind the ball, spark bursts, and a screen flash on points.
  const trail = [];       // recent ball positions
  const sparks = [];      // {x, y, vx, vy, life, color}
  let flash = 0, flashColor = '#fff';
  function burst(x, y, color, count) {
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2, v = 150 + Math.random() * 350;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, color });
    }
  }
  const sides = [0, 1, 2, 3].map((i) => players[i] || null);
  const active = [0, 1, 2, 3].filter((i) => sides[i]);
  const len = (i) => (WALLS[i].axis === 'y' ? H : W);          // length of wall i
  const paddle = sides.map((_, i) => len(i) / 2);               // paddle centers along each wall
  const score = [0, 0, 0, 0];
  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: startSpeed };
  let lastTouch = null;                                         // wall index of last paddle hit
  let wait = SERVE_DELAY, winner = null;
  let serveTo = active[Math.floor(Math.random() * active.length)];

  // Distance from the ball's center to wall i, and the ball's position along that wall.
  const dist = (i) => [ball.x, W - ball.x, H - ball.y, ball.y][i];
  const along = (i) => (WALLS[i].axis === 'y' ? ball.y : ball.x);

  // Send the ball away from wall i at an angle (radians) from straight out.
  function launch(i, angle) {
    const w = WALLS[i];
    const tx = w.axis === 'x' ? 1 : 0, ty = w.axis === 'y' ? 1 : 0; // direction along the wall
    ball.vx = (w.nx * Math.cos(angle) + tx * Math.sin(angle)) * ball.speed;
    ball.vy = (w.ny * Math.cos(angle) + ty * Math.sin(angle)) * ball.speed;
  }

  // Serve from the center toward the player who just lost the point, on a diagonal.
  function serve() {
    ball.x = W / 2; ball.y = H / 2; ball.speed = startSpeed; lastTouch = null;
    const angle = (0.35 + Math.random() * 0.35) * (Math.random() < 0.5 ? -1 : 1); // 20°–40°
    launch(serveTo, angle);
    ball.vx = -ball.vx; ball.vy = -ball.vy;  // launch() points away from the wall; flip toward it
  }

  // Ball got past wall i's paddle. The last player to touch it scores (decided Dec 16, option A).
  // Nobody scores if no one touched it, or if it went into the toucher's own wall.
  function missed(i) {
    const scorer = lastTouch !== null && lastTouch !== i ? lastTouch : null;
    burst(ball.x, ball.y, sides[i].color, 40);
    flash = 1; flashColor = scorer !== null ? sides[scorer].color : '#ffffff';
    ball.vx = ball.vy = 0; ball.x = W / 2; ball.y = H / 2; trail.length = 0;
    serveTo = i;
    if (scorer !== null) {
      score[scorer]++;
      if (score[scorer] >= winScore) {
        winner = scorer; onEvent('win', { winner: sides[winner] }); onGameOver(sides[winner]); return;
      }
    }
    onEvent('point', { scorer: scorer !== null ? sides[scorer] : null, loser: sides[i] });
    wait = SERVE_DELAY;
  }

  // Bounce off wall i's paddle. Where it hits sets the angle; edges send it off steeply.
  function hitPaddle(i) {
    const offset = (along(i) - paddle[i]) / (PADDLE_LEN / 2);      // -1 .. 1 along the paddle
    let angle = Math.max(-1, Math.min(1, offset)) * MAX_ANGLE;
    if (Math.abs(angle) < MIN_ANGLE) angle = (angle < 0 || (angle === 0 && Math.random() < 0.5) ? -1 : 1) * MIN_ANGLE;
    ball.speed = Math.min(ball.speed * SPEEDUP, maxSpeed);
    lastTouch = i;
    launch(i, angle);
    burst(ball.x, ball.y, sides[i].color, 14);
    onEvent('paddle', { player: sides[i] });
  }

  return {
    // A phone moved its slider: pos is 0..1 along its wall (top→bottom, or left→right).
    input(player, data) {
      const i = sides.indexOf(player);
      if (i === -1 || data.type !== 'paddle') return;
      // In the square court, keep paddles out of the corners where they'd overlap.
      const margin = square ? FACE : 0, half = PADDLE_LEN / 2;
      paddle[i] = Math.max(margin + half, Math.min(len(i) - margin - half, data.pos * len(i)));
    },

    update(dt) {
      // Effects keep animating even between points.
      for (const sp of sparks) { sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vx *= 0.94; sp.vy *= 0.94; sp.life -= dt; }
      for (let k = sparks.length - 1; k >= 0; k--) if (sparks[k].life <= 0) sparks.splice(k, 1);
      flash = Math.max(0, flash - dt * 2.5);
      if (winner !== null) {   // celebrate: keep throwing sparks in the winner's color
        if (Math.random() < 0.3) burst(Math.random() * W, Math.random() * H, sides[winner].color, 12);
        return;
      }
      if (wait > 0) { wait -= dt; if (wait <= 0) serve(); return; }
      const before = [0, 1, 2, 3].map(dist);
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      trail.push({ x: ball.x, y: ball.y }); if (trail.length > 14) trail.shift();
      const r = BALL / 2;

      for (let i = 0; i < 4; i++) {
        const w = WALLS[i];
        const toward = ball.vx * w.nx + ball.vy * w.ny < 0;   // moving toward wall i?
        if (!toward) continue;
        const d = dist(i);
        if (!sides[i]) {
          // Empty wall: solid. Bounce straight back off it.
          if (d - r < 0) {
            if (w.nx) { ball.vx = -ball.vx; ball.x = w.nx > 0 ? r : W - r; }
            else      { ball.vy = -ball.vy; ball.y = w.ny > 0 ? r : H - r; }
            onEvent('wall');
          }
          continue;
        }
        // Player's wall: did the ball just cross the paddle's face, and is the paddle there?
        if (before[i] - r >= FACE && d - r < FACE &&
            Math.abs(along(i) - paddle[i]) <= PADDLE_LEN / 2 + r) {
          if (w.nx) ball.x = w.nx > 0 ? FACE + r : W - FACE - r;
          else      ball.y = w.ny > 0 ? FACE + r : H - FACE - r;
          hitPaddle(i);
        } else if (d < -BALL) {
          missed(i);
          return;
        }
      }
    },

    draw(ctx, screenW, screenH) {
      // Fit the court to the screen, centered.
      const s = Math.min(screenW / W, screenH / H);
      ctx.save();
      ctx.translate((screenW - W * s) / 2, (screenH - H * s) / 2);
      ctx.scale(s, s);
      ctx.textAlign = 'center';

      // Court outline (walls with a player are drawn in their color, faintly).
      ctx.lineWidth = 4; ctx.shadowBlur = 20;
      const ends = [[0, 0, 0, H], [W, 0, W, H], [0, H, W, H], [0, 0, W, 0]];
      ends.forEach(([x1, y1, x2, y2], i) => {
        ctx.strokeStyle = ctx.shadowColor = sides[i] ? sides[i].color + '55' : '#a050ff';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      });
      if (!square) {  // dashed center line on the wide court
        ctx.strokeStyle = '#5a2a8a'; ctx.setLineDash([20, 24]);
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
      }

      // Scores and names, near each player's wall.
      const labelAt = square
        ? [[150, H / 2], [W - 150, H / 2], [W / 2, H - 150], [W / 2, 190]]
        : [[W * 0.3, 140], [W * 0.7, 140]];
      sides.forEach((p, i) => {
        if (!p || !labelAt[i]) return;
        const [x, y] = labelAt[i];
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 25;
        ctx.font = `bold ${square ? 90 : 120}px system-ui, sans-serif`; ctx.fillText(score[i], x, y);
        ctx.font = '30px system-ui, sans-serif';
        ctx.fillText(p.name + (p.connected ? '' : ' (reconnecting…)'), x, y + 45);
      });

      // Paddles (dim if that phone is reconnecting).
      sides.forEach((p, i) => {
        if (!p) return;
        ctx.globalAlpha = p.connected ? 1 : 0.35;
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 30;
        const a = paddle[i] - PADDLE_LEN / 2;
        if (i === 0) ctx.fillRect(PADDLE_GAP, a, PADDLE_THICK, PADDLE_LEN);
        if (i === 1) ctx.fillRect(W - FACE, a, PADDLE_THICK, PADDLE_LEN);
        if (i === 2) ctx.fillRect(a, H - FACE, PADDLE_LEN, PADDLE_THICK);
        if (i === 3) ctx.fillRect(a, PADDLE_GAP, PADDLE_LEN, PADDLE_THICK);
        ctx.globalAlpha = 1;
      });

      // Sparks.
      for (const sp of sparks) {
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life * 2));
        ctx.fillStyle = ctx.shadowColor = sp.color; ctx.shadowBlur = 15;
        ctx.fillRect(sp.x - 3, sp.y - 3, 6, 6);
      }
      ctx.globalAlpha = 1;

      if (winner === null) {
        // Ball and its fading trail, tinted the color of whoever touched it last.
        const c = lastTouch !== null ? sides[lastTouch].color : '#ffffff';
        ctx.fillStyle = ctx.shadowColor = c;
        trail.forEach((t, k) => {
          const f = (k + 1) / trail.length;
          ctx.globalAlpha = f * 0.45; ctx.shadowBlur = 10;
          const sz = BALL * (0.4 + 0.6 * f);
          ctx.fillRect(t.x - sz / 2, t.y - sz / 2, sz, sz);
        });
        ctx.globalAlpha = 1; ctx.shadowBlur = 35;
        ctx.fillRect(ball.x - BALL / 2, ball.y - BALL / 2, BALL, BALL);
      } else {
        // Winner banner.
        const p = sides[winner];
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 40;
        ctx.font = `bold ${square ? 80 : 110}px system-ui, sans-serif`; ctx.fillText(p.name + ' wins!', W / 2, H / 2 + 20);
        ctx.font = `${square ? 28 : 36}px system-ui, sans-serif`; ctx.fillStyle = '#fff'; ctx.shadowBlur = 0;
        ctx.fillText('First player taps Play again (or press Enter)', W / 2, H / 2 + 80);
      }
      // Point flash: the whole court glows briefly in the scorer's color.
      if (flash > 0) {
        ctx.globalAlpha = flash * 0.25; ctx.fillStyle = flashColor; ctx.shadowBlur = 0;
        ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }
      ctx.restore();
    },
  };
}

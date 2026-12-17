// Pong rules and drawing. Knows nothing about phones or connections:
// the TV page passes in players and their inputs, and calls update() and draw() every frame.

// The arena is a fixed 1600 x 900 "virtual court", scaled to fit any screen.
const W = 1600, H = 900;
const PADDLE_LEN = 160, PADDLE_THICK = 18, PADDLE_GAP = 40; // gap = distance from the wall
const BALL = 14;                  // ball size
const START_SPEED = 690;          // court units per second (raised 15% after first playtest)
const SPEEDUP = 1.06, MAX_SPEED = 1500; // +6% per paddle hit (decided Dec 16)
export const WIN_SCORE = 7;       // first to 7 wins (decided Dec 16; settings screen in M6)
const SERVE_DELAY = 1.2;          // seconds of pause before each serve

// players: the lobby's player list. Slot 0 = left wall, slot 1 = right wall.
export function createPong(players, { onGameOver }) {
  const sides = [players[0], players[1]];        // M3: two players, left and right
  const paddle = [H / 2, H / 2];                 // paddle centers (y)
  const score = [0, 0];
  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: START_SPEED };
  let wait = SERVE_DELAY, serveTo = Math.random() < 0.5 ? 0 : 1, winner = null;

  function serve() {
    ball.x = W / 2; ball.y = H / 2; ball.speed = START_SPEED;
    const angle = (Math.random() - 0.5) * 0.8;   // up to ~23° up or down
    const dir = serveTo === 0 ? -1 : 1;          // toward the player who lost the last point
    ball.vx = Math.cos(angle) * ball.speed * dir;
    ball.vy = Math.sin(angle) * ball.speed;
  }

  function point(scorer) {
    score[scorer]++;
    serveTo = 1 - scorer;
    ball.vx = ball.vy = 0; ball.x = W / 2; ball.y = H / 2;
    if (score[scorer] >= WIN_SCORE) { winner = scorer; onGameOver(sides[scorer]); }
    else wait = SERVE_DELAY;
  }

  // Bounce off a paddle. Where it hits changes the angle: edges send it off steeply.
  function hitPaddle(side) {
    const offset = (ball.y - paddle[side]) / (PADDLE_LEN / 2); // -1 (top end) .. 1 (bottom end)
    const angle = offset * 1.0;                                // up to ~57°
    ball.speed = Math.min(ball.speed * SPEEDUP, MAX_SPEED);
    const dir = side === 0 ? 1 : -1;
    ball.vx = Math.cos(angle) * ball.speed * dir;
    ball.vy = Math.sin(angle) * ball.speed;
  }

  return {
    // A phone moved its slider: pos is 0 (top) .. 1 (bottom).
    input(player, data) {
      const side = sides.indexOf(player);
      if (side === -1 || data.type !== 'paddle') return;
      const half = PADDLE_LEN / 2;
      paddle[side] = Math.max(half, Math.min(H - half, data.pos * H));
    },

    update(dt) {
      if (winner !== null) return;
      if (wait > 0) { wait -= dt; if (wait <= 0) serve(); return; }
      const prevX = ball.x;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;

      // Top and bottom walls always bounce in 2-player Pong.
      if (ball.y < BALL / 2) { ball.y = BALL / 2; ball.vy = Math.abs(ball.vy); }
      if (ball.y > H - BALL / 2) { ball.y = H - BALL / 2; ball.vy = -Math.abs(ball.vy); }

      for (const side of [0, 1]) {
        // The paddle face the ball must cross, and whether the ball is moving toward it.
        const face = side === 0 ? PADDLE_GAP + PADDLE_THICK : W - PADDLE_GAP - PADDLE_THICK;
        const towards = side === 0 ? ball.vx < 0 : ball.vx > 0;
        const crossed = side === 0 ? prevX - BALL / 2 >= face && ball.x - BALL / 2 < face
                                   : prevX + BALL / 2 <= face && ball.x + BALL / 2 > face;
        if (!towards || !crossed) continue;
        if (!sides[side]) {                       // empty side: acts as a solid wall
          ball.vx = -ball.vx; continue;
        }
        if (Math.abs(ball.y - paddle[side]) <= PADDLE_LEN / 2 + BALL / 2) {
          ball.x = side === 0 ? face + BALL / 2 : face - BALL / 2;
          hitPaddle(side);
        }
      }
      // Ball got past a paddle: the other player scores.
      if (ball.x < -BALL) point(1);
      if (ball.x > W + BALL) point(0);
    },

    draw(ctx, screenW, screenH) {
      // Fit the court to the screen, centered.
      const s = Math.min(screenW / W, screenH / H);
      ctx.save();
      ctx.translate((screenW - W * s) / 2, (screenH - H * s) / 2);
      ctx.scale(s, s);

      // Court outline and dashed center line.
      ctx.strokeStyle = '#5a2a8a'; ctx.lineWidth = 4; ctx.shadowColor = '#a050ff'; ctx.shadowBlur = 20;
      ctx.strokeRect(0, 0, W, H);
      ctx.setLineDash([20, 24]); ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.setLineDash([]);

      // Scores and names, in each player's color.
      ctx.textAlign = 'center';
      sides.forEach((p, i) => {
        if (!p) return;
        const x = i === 0 ? W * 0.3 : W * 0.7;
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 25;
        ctx.font = 'bold 120px system-ui, sans-serif'; ctx.fillText(score[i], x, 140);
        ctx.font = '32px system-ui, sans-serif';
        ctx.fillText(p.name + (p.connected ? '' : ' (reconnecting…)'), x, 190);
      });

      // Paddles (dim if that phone is reconnecting).
      sides.forEach((p, i) => {
        if (!p) return;
        ctx.globalAlpha = p.connected ? 1 : 0.35;
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 30;
        const x = i === 0 ? PADDLE_GAP : W - PADDLE_GAP - PADDLE_THICK;
        ctx.fillRect(x, paddle[i] - PADDLE_LEN / 2, PADDLE_THICK, PADDLE_LEN);
        ctx.globalAlpha = 1;
      });

      // Ball.
      if (winner === null) {
        ctx.fillStyle = ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 30;
        ctx.fillRect(ball.x - BALL / 2, ball.y - BALL / 2, BALL, BALL);
      }

      // Winner banner.
      if (winner !== null) {
        const p = sides[winner];
        ctx.fillStyle = ctx.shadowColor = p.color; ctx.shadowBlur = 40;
        ctx.font = 'bold 110px system-ui, sans-serif'; ctx.fillText(p.name + ' wins!', W / 2, H / 2 + 20);
        ctx.font = '36px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.shadowBlur = 0;
        ctx.fillText('First player taps Play again (or press Enter)', W / 2, H / 2 + 90);
      }
      ctx.restore();
    },
  };
}

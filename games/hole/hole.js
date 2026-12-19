// The Hole: aliens crawl out of a hole in the middle; players ride the square border and shoot inward.
// H1: only riding the border. Knows nothing about phones: the TV page passes in players and their
// steering, and calls update() and draw() every frame.

const A = 1000;            // the square arena is A x A board units
const LAP_TIME = 4;        // seconds for one full lap at full tilt (one wall per second)
// Where each player starts on the border, measured in walls: 0..1 top (left to right), 1..2 right
// (top to bottom), 2..3 bottom (right to left), 3..4 left (bottom to top). Going up = clockwise.
const STARTS = [3.5, 1.5, 2.5, 0.5];   // players 1-4 start on the left, right, bottom, top walls (like Pong)

// Turn a spot on the border (0..4) into x, y on the board.
function borderPoint(s) {
  const w = Math.floor(s) % 4, f = s - Math.floor(s);
  if (w === 0) return [f * A, 0];
  if (w === 1) return [A, f * A];
  if (w === 2) return [A - f * A, A];
  return [0, A - f * A];
}

export function createHole(players) {
  const cannons = players.map((p, i) => p && { player: p, s: STARTS[i], steer: 0 }).filter(Boolean);
  let spin = 0;   // the hole's swirl, just for looks

  return {
    // steer: -1..1 from the phone's tilt. Right (positive) = clockwise, always (Greg, Dec 19).
    input(p, data) {
      const c = cannons.find((c) => c.player === p);
      if (c && data.type === 'steer') c.steer = Math.max(-1, Math.min(1, Number(data.v) || 0));
    },

    update(dt) {
      spin += dt;
      // Players pass through each other, so each cannon just moves on its own (Greg, Dec 19).
      for (const c of cannons) c.s = (((c.s + c.steer * 4 / LAP_TIME * dt) % 4) + 4) % 4;
    },

    draw(ctx, sw, sh) {
      ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, sw, sh);
      // Fit the square in the middle of the screen with a margin for the cannons.
      const scale = Math.min(sw, sh) * 0.86 / A;
      ctx.save(); ctx.translate(sw / 2, sh / 2); ctx.scale(scale, scale); ctx.translate(-A / 2, -A / 2);

      // The hole: a dark swirl of glowing rings in the center.
      for (let k = 6; k >= 1; k--) {
        ctx.beginPath();
        ctx.arc(A / 2, A / 2, k * 14, spin * (k % 2 ? 1.5 : -1) , spin * (k % 2 ? 1.5 : -1) + Math.PI * 1.4);
        ctx.strokeStyle = ctx.shadowColor = k % 2 ? '#a020ff' : '#3a0a80'; ctx.shadowBlur = 20; ctx.lineWidth = 6;
        ctx.stroke();
      }
      // The border track.
      ctx.shadowColor = ctx.strokeStyle = '#0ff'; ctx.shadowBlur = 20; ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, A, A);

      // Cannons: a glowing triangle pointing at the hole, with an arrow showing which way it's moving.
      for (const c of cannons) {
        const [x, y] = borderPoint(c.s);
        const aim = Math.atan2(A / 2 - y, A / 2 - x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(aim);
        ctx.fillStyle = ctx.shadowColor = c.player.color; ctx.shadowBlur = 25;
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-22, -28); ctx.lineTo(-22, 28); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (Math.abs(c.steer) > 0.05) {
          // Direction arrow: a small chevron a little ahead of the cannon along the border.
          const ahead = borderPoint((((c.s + Math.sign(c.steer) * 0.08) % 4) + 4) % 4);
          const dir = Math.atan2(ahead[1] - y, ahead[0] - x);
          ctx.save(); ctx.translate(ahead[0], ahead[1]); ctx.rotate(dir);
          ctx.strokeStyle = c.player.color; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(4, 0); ctx.lineTo(-14, 16); ctx.stroke();
          ctx.restore();
        }
        // Name just inside the border.
        ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = c.player.color;
        ctx.fillText(c.player.name, x + Math.cos(aim) * 80, y + Math.sin(aim) * 80);
      }
      ctx.restore();
      ctx.shadowBlur = 0;
    },
  };
}

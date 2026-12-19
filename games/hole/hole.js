// The Hole: aliens crawl out of a hole in the middle; players ride the square border and shoot inward.
// H1: riding the border. H2: shooting aliens that crawl out of the hole. Knows nothing about phones: the TV page passes in players and their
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

const SHOT_SPEED = 900;     // board units per second
const ALIEN_SPEED = 70;     // how fast aliens drift out from the hole
const ALIEN_R = 30;         // alien size (radius) for hits
const SPAWN_EVERY = 2.5;    // seconds between new aliens (H2; waves come in H3)
const ALIEN_COLORS = ['#ff4fd8', '#7dff4d', '#ffb31a', '#4dc3ff'];

// onEvent(type, info) reports moments for sounds and buzzes: 'fire' {player}, 'pop' {player}.
export function createHole(players, { onEvent = () => {} } = {}) {
  const cannons = players.map((p, i) => p && { player: p, s: STARTS[i], steer: 0, shot: null }).filter(Boolean);
  let spin = 0;   // the hole's swirl, just for looks
  const aliens = [], sparks = [];
  let spawnIn = 1;
  function burst(x, y, color, count) {
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2, v = 100 + Math.random() * 300;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.3 + Math.random() * 0.4, color });
    }
  }
  // A new alien crawls out of the hole, heading for a random spot on the border.
  function spawn() {
    const [tx, ty] = borderPoint(Math.random() * 4);
    const d = Math.hypot(tx - A / 2, ty - A / 2);
    aliens.push({ x: A / 2, y: A / 2, vx: (tx - A / 2) / d * ALIEN_SPEED, vy: (ty - A / 2) / d * ALIEN_SPEED,
                  color: ALIEN_COLORS[Math.floor(Math.random() * ALIEN_COLORS.length)], age: 0 });
  }

  return {
    // steer: -1..1 from the phone's tilt. Right (positive) = clockwise, always (Greg, Dec 19).
    input(p, data) {
      const c = cannons.find((c) => c.player === p);
      if (c && data.type === 'steer') c.steer = Math.max(-1, Math.min(1, Number(data.v) || 0));
      // Fire: one shot on screen per player, aimed straight at the hole.
      if (c && data.type === 'fire' && !c.shot) {
        const [x, y] = borderPoint(c.s), d = Math.hypot(A / 2 - x, A / 2 - y) || 1;
        c.shot = { x, y, vx: (A / 2 - x) / d * SHOT_SPEED, vy: (A / 2 - y) / d * SHOT_SPEED };
        onEvent('fire', { player: p });
      }
    },

    update(dt) {
      spin += dt;
      // Players pass through each other, so each cannon just moves on its own (Greg, Dec 19).
      for (const c of cannons) c.s = (((c.s + c.steer * 4 / LAP_TIME * dt) % 4) + 4) % 4;
      spawnIn -= dt;
      if (spawnIn <= 0) { spawn(); spawnIn = SPAWN_EVERY; }
      // Aliens drift out. Reaching the border: for now they just vanish (health comes in H3).
      for (let i = aliens.length - 1; i >= 0; i--) {
        const a = aliens[i];
        a.x += a.vx * dt; a.y += a.vy * dt; a.age += dt;
        if (a.x < ALIEN_R || a.x > A - ALIEN_R || a.y < ALIEN_R || a.y > A - ALIEN_R) aliens.splice(i, 1);
      }
      // Shots fly across; a miss disappears at the far wall. A hit pops the alien (not while it is still hatching).
      for (const c of cannons) {
        const sh = c.shot;
        if (!sh) continue;
        sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        if (sh.x < -5 || sh.x > A + 5 || sh.y < -5 || sh.y > A + 5) { c.shot = null; continue; }
        const hit = aliens.findIndex((a) => a.age > 0.6 && Math.hypot(a.x - sh.x, a.y - sh.y) < ALIEN_R + 8);
        if (hit >= 0) {
          const a = aliens[hit];
          burst(a.x, a.y, a.color, 30);
          aliens.splice(hit, 1); c.shot = null;
          onEvent('pop', { player: c.player });
        }
      }
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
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

      // Aliens: original neon critters, a round body with two big eyes and wiggling legs.
      for (const a of aliens) {
        const grow = Math.min(1, a.age / 0.6);              // they swell up as they crawl out of the hole
        const r = ALIEN_R * grow, wig = Math.sin(a.age * 10) * 6;
        ctx.save(); ctx.translate(a.x, a.y);
        ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = a.color; ctx.shadowBlur = 20; ctx.lineWidth = 5;
        for (let k = 0; k < 6; k++) {                        // legs all around
          const ang = k * Math.PI / 3 + wig * 0.03;
          ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8);
          ctx.lineTo(Math.cos(ang) * (r * 1.4 + wig), Math.sin(ang) * (r * 1.4 + wig)); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05010f'; ctx.shadowBlur = 0;      // eyes
        ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.15, r * 0.25, 0, Math.PI * 2); ctx.arc(r * 0.35, -r * 0.15, r * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Shots: short glowing bolts in the shooter's color.
      for (const c of cannons) {
        if (!c.shot) continue;
        ctx.fillStyle = ctx.shadowColor = c.player.color; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(c.shot.x, c.shot.y, 9, 0, Math.PI * 2); ctx.fill();
      }
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 2));
        ctx.fillStyle = ctx.shadowColor = s.color; ctx.fillRect(s.x - 5, s.y - 5, 10, 10);
      }
      ctx.globalAlpha = 1;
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

// The Hole: aliens crawl out of a hole in the middle; players ride the square border and shoot inward.
// H1: riding the border. H2: shooting aliens that crawl out of the hole. H3: Team game
// (shared health, waves, alien spit, friendly fire freezes). Knows nothing about phones: the TV page passes in players and their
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
const SPAWN_EVERY = 2.5;    // seconds between new aliens in wave 1; a bit quicker each wave
const MAX_HEALTH = 10;      // shared team health; each alien that reaches the border takes 1 (Greg, Dec 19)
const WAVE_HEAL = 2;        // health given back for clearing a wave
const FIRST_WAVE = 8, WAVE_GROWTH = 3, WAVE_SPEEDUP = 1.1;   // wave 1: 8 aliens; +3 aliens and 10% faster each wave
const FREEZE = 2;           // seconds a cannon is frozen by alien spit or a teammate's shot
const SPIT_CHANCE = 0.08;   // chance per second that each alien spits at the nearest cannon
const SPIT_SPEED = 220;
const CANNON_R = 35;        // cannon size for hits
const POINTS = 10;          // team score per alien
const ALIEN_COLORS = ['#ff4fd8', '#7dff4d', '#ffb31a', '#4dc3ff'];

// onEvent(type, info) reports moments for sounds and buzzes: 'fire', 'pop', 'frozen' {player}; 'leak', 'wave'.
// onGameOver({ wave, score }) when the team's health runs out.
export function createHole(players, { onEvent = () => {}, onGameOver = () => {} } = {}) {
  const cannons = players.map((p, i) => p && { player: p, s: STARTS[i], steer: 0, shot: null, frozen: 0 }).filter(Boolean);
  let spin = 0;   // the hole's swirl, just for looks
  const aliens = [], sparks = [], globs = [];   // globs: alien spit
  let spawnIn = 1, health = MAX_HEALTH, wave = 1, toSpawn = FIRST_WAVE, banner = 2, score = 0, over = false, hurt = 0;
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
    const speed = ALIEN_SPEED * WAVE_SPEEDUP ** (wave - 1);
    aliens.push({ x: A / 2, y: A / 2, vx: (tx - A / 2) / d * speed, vy: (ty - A / 2) / d * speed,
                  color: ALIEN_COLORS[Math.floor(Math.random() * ALIEN_COLORS.length)], age: 0 });
  }

  function freeze(c) {
    if (c.frozen) return;
    c.frozen = FREEZE;
    const [x, y] = borderPoint(c.s);
    burst(x, y, '#bff', 20);
    onEvent('frozen', { player: c.player });
  }

  return {
    // steer: -1..1 from the phone's tilt. Right (positive) = clockwise, always (Greg, Dec 19).
    input(p, data) {
      const c = cannons.find((c) => c.player === p);
      if (c && data.type === 'steer') c.steer = Math.max(-1, Math.min(1, Number(data.v) || 0));
      // Fire: one shot on screen per player, aimed straight at the hole.
      if (c && data.type === 'fire' && !c.shot && !c.frozen && !over) {
        const [x, y] = borderPoint(c.s), d = Math.hypot(A / 2 - x, A / 2 - y) || 1;
        c.shot = { x, y, vx: (A / 2 - x) / d * SHOT_SPEED, vy: (A / 2 - y) / d * SHOT_SPEED };
        onEvent('fire', { player: p });
      }
    },

    update(dt) {
      spin += dt;
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
      if (over) return;
      banner = Math.max(0, banner - dt); hurt = Math.max(0, hurt - dt);
      // Players pass through each other, so each cannon just moves on its own (Greg, Dec 19). Frozen cannons can't move.
      for (const c of cannons) {
        c.frozen = Math.max(0, c.frozen - dt);
        if (!c.frozen) c.s = (((c.s + c.steer * 4 / LAP_TIME * dt) % 4) + 4) % 4;
      }
      // Waves: let this wave's aliens out one by one; when they're all gone, the next, bigger wave starts.
      spawnIn -= dt;
      if (toSpawn > 0 && spawnIn <= 0) { spawn(); toSpawn--; spawnIn = Math.max(0.8, SPAWN_EVERY - 0.2 * (wave - 1)); }
      if (toSpawn === 0 && aliens.length === 0) {
        wave++; toSpawn = FIRST_WAVE + WAVE_GROWTH * (wave - 1);
        health = Math.min(MAX_HEALTH, health + WAVE_HEAL);
        banner = 2; spawnIn = 2.5;
        onEvent('wave', { wave });
      }
      // Aliens drift out. One that reaches the border costs the team 1 health.
      for (let i = aliens.length - 1; i >= 0; i--) {
        const a = aliens[i];
        a.x += a.vx * dt; a.y += a.vy * dt; a.age += dt;
        // A critter that runs into a cannon stuns it for 2 seconds and is used up (Greg, Dec 19).
        // The player blocked it, so the team loses no health.
        const bumped = cannons.find((c) => { const [x, y] = borderPoint(c.s); return Math.hypot(x - a.x, y - a.y) < CANNON_R + ALIEN_R; });
        if (bumped && a.age > 0.6) { aliens.splice(i, 1); burst(a.x, a.y, a.color, 20); freeze(bumped); continue; }
        if (a.x < ALIEN_R || a.x > A - ALIEN_R || a.y < ALIEN_R || a.y > A - ALIEN_R) {
          aliens.splice(i, 1);
          burst(a.x, a.y, '#ff3030', 30);
          health--; hurt = 0.4;
          onEvent('leak', {});
          if (health <= 0) { over = true; onGameOver({ wave, score }); return; }
          continue;
        }
        // Now and then an alien spits a slow glob at the nearest cannon.
        if (a.age > 1.5 && cannons.length && Math.random() < SPIT_CHANCE * dt) {
          let best = null, bd = Infinity;
          for (const c of cannons) { const [x, y] = borderPoint(c.s), d = Math.hypot(x - a.x, y - a.y); if (d < bd) { bd = d; best = [x, y]; } }
          globs.push({ x: a.x, y: a.y, vx: (best[0] - a.x) / bd * SPIT_SPEED, vy: (best[1] - a.y) / bd * SPIT_SPEED });
        }
      }
      // Spit that reaches a cannon freezes it.
      for (let i = globs.length - 1; i >= 0; i--) {
        const g = globs[i];
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.x < -20 || g.x > A + 20 || g.y < -20 || g.y > A + 20) { globs.splice(i, 1); continue; }
        const c = cannons.find((c) => { const [x, y] = borderPoint(c.s); return Math.hypot(x - g.x, y - g.y) < CANNON_R; });
        if (c) { globs.splice(i, 1); freeze(c); }
      }
      // Shots fly across; a miss disappears at the far wall. A hit pops the alien (not while it is still hatching).
      for (const c of cannons) {
        const sh = c.shot;
        if (!sh) continue;
        sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        if (sh.x < -5 || sh.x > A + 5 || sh.y < -5 || sh.y > A + 5) { c.shot = null; continue; }
        // Friendly fire: a shot that crosses the arena and hits a teammate freezes them.
        const mate = cannons.find((o) => { if (o === c) return false; const [x, y] = borderPoint(o.s); return Math.hypot(x - sh.x, y - sh.y) < CANNON_R; });
        if (mate) { c.shot = null; freeze(mate); continue; }
        const hit = aliens.findIndex((a) => a.age > 0.6 && Math.hypot(a.x - sh.x, a.y - sh.y) < ALIEN_R + 8);
        if (hit >= 0) {
          const a = aliens[hit];
          burst(a.x, a.y, a.color, 30);
          aliens.splice(hit, 1); c.shot = null; score += POINTS;
          onEvent('pop', { player: c.player });
        }
      }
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
      // Alien spit: wobbly yellow-green globs.
      ctx.fillStyle = ctx.shadowColor = '#d4ff3a'; ctx.shadowBlur = 15;
      for (const g of globs) { ctx.beginPath(); ctx.arc(g.x, g.y, 10 + Math.sin(spin * 12) * 2, 0, Math.PI * 2); ctx.fill(); }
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
        // Frozen: icy white and blinking.
        const col = c.frozen ? (Math.floor(c.frozen * 8) % 2 ? '#ffffff' : '#9ff') : c.player.color;
        ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 25;
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-22, -28); ctx.lineTo(-22, 28); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (Math.abs(c.steer) > 0.05 && !c.frozen) {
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
      // Red flash around the border when an alien gets through.
      if (hurt) { ctx.strokeStyle = ctx.shadowColor = '#ff3030'; ctx.globalAlpha = hurt / 0.4; ctx.lineWidth = 16; ctx.strokeRect(0, 0, A, A); ctx.globalAlpha = 1; }
      ctx.restore();

      // Top bar: team health, wave and score.
      const fs = Math.round(sh * 0.04);
      ctx.font = `bold ${fs}px system-ui`; ctx.textBaseline = 'middle'; ctx.shadowBlur = 15;
      ctx.textAlign = 'left'; ctx.fillStyle = ctx.shadowColor = '#fff';
      ctx.fillText('TEAM HEALTH', sw * 0.02, sh * 0.06);
      for (let k = 0; k < MAX_HEALTH; k++) {
        ctx.fillStyle = ctx.shadowColor = k < health ? (health <= 3 ? '#ff3030' : '#39ff14') : '#222';
        ctx.fillRect(sw * 0.02 + k * fs * 0.8, sh * 0.1, fs * 0.6, fs * 0.9);
      }
      ctx.textAlign = 'right'; ctx.fillStyle = ctx.shadowColor = '#0ff';
      ctx.fillText(`WAVE ${wave}`, sw * 0.98, sh * 0.06);
      ctx.fillStyle = ctx.shadowColor = '#ff0';
      ctx.fillText(`SCORE ${score}`, sw * 0.98, sh * 0.12);
      // "Wave N" banner at the start of each wave.
      if (banner && !over) {
        ctx.globalAlpha = Math.min(1, banner); ctx.textAlign = 'center';
        ctx.font = `bold ${Math.round(sh * 0.1)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 40;
        ctx.fillText(`WAVE ${wave}`, sw / 2, sh * 0.3);
        ctx.globalAlpha = 1;
      }
      // Game over: dim everything and show how far the team got.
      if (over) {
        ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(5, 1, 15, 0.75)'; ctx.fillRect(0, 0, sw, sh);
        ctx.textAlign = 'center';
        ctx.font = `bold ${Math.round(sh * 0.12)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#ff3030'; ctx.shadowBlur = 40;
        ctx.fillText('THE HOLE WINS', sw / 2, sh * 0.36);
        ctx.font = `bold ${Math.round(sh * 0.06)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#fff';
        ctx.fillText(`Wave ${wave} · Score ${score}`, sw / 2, sh * 0.5);
        ctx.font = `${Math.round(sh * 0.04)}px system-ui`; ctx.fillStyle = '#aaa'; ctx.shadowBlur = 0;
        ctx.fillText('First player: tap Play again on your phone (or press Enter)', sw / 2, sh * 0.62);
      }
      ctx.shadowBlur = 0;
    },
  };
}

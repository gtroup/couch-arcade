// The Hole: aliens crawl out of a hole in the middle; players ride the square border and shoot inward.
// H1: riding the border. H2: shooting aliens that crawl out of the hole. H3: Team game
// (shared health, waves, alien spit, friendly fire freezes). H4: Everyone for themselves
// (timed round, own scores, 3 lives, hits cost a life, back in 3 seconds with points kept). Knows nothing about phones: the TV page passes in players and their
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

const AIM_MAX = 45 * Math.PI / 180;   // full fore-aft tip aims 45 degrees off straight-at-the-hole (Greg, Dec 19)
const SHOT_SPEED = 900;     // board units per second
const ALIEN_SPEED = 70;     // how fast aliens drift out from the hole
const ALIEN_R = 30;         // alien size (radius) for hits
const SPAWN_EVERY = 2.5;    // seconds between new aliens in wave 1; a bit quicker each wave
const MAX_HEALTH = 10;      // shared team health; each alien that reaches the border takes 1 (Greg, Dec 19)
const WAVE_HEAL = 2;        // health given back for clearing a wave
const FIRST_WAVE = 8, WAVE_GROWTH = 4, WAVE_SPEEDUP = 1.2;   // wave 1: 8 aliens; +4 aliens and 20% faster each wave (was +3 and 10%; Greg wanted a steeper climb, Dec 19)
const MAX_SHOTS = 3;        // default shots on screen per player; the lobby can pick 1-3 (Greg, Dec 19)
export const SPEEDS = { slow: 0.7, normal: 1, fast: 1.35 };   // lobby choices for player and critter speed
const FREEZE = 2;           // seconds a cannon is frozen by alien spit or a teammate's shot
const SPIT_CHANCE = 0.25;   // chance per second that each alien spits at the nearest cannon (raised from 0.08: Greg barely saw any)
const SPIT_SPEED = 220;
const CANNON_R = 35;        // cannon size for hits
const POINTS = 10;          // score per alien
const LIVES = 3;            // Everyone for themselves: lives per player (decided Dec 19)
const HIT_PENALTY = 10;     // Everyone for themselves: points lost when you are hit by anything, never below 0 (Greg, Dec 19)
const HIT_BONUS = 25;       // Everyone for themselves: bonus for hitting another player
const RESPAWN = 3;          // seconds out after losing your last life; you come back with full lives and keep your points
const RAGE_STEP = 0.05, RAGE_MAX = 2;   // every hit on a player makes all critters 5% faster, up to double (Greg, Dec 19)
const TOP_SPEED = 1.5;      // full tilt is 1.5x the old top speed (Greg, Dec 19)
const SELF_HIT_AFTER = 300; // your own shot can hit you once it has flown this far (you drove into its path)
const SAFE = 1.5;           // seconds you blink and can't be hit again after losing a life
// H5: three kinds of critter (size, speed, points, hits to pop). Picked at random as they hatch.
const KINDS = [
  { name: 'zip',   chance: 0.25, size: 0.65, speed: 1.5, pts: 20, hp: 1 },   // small and fast
  { name: 'crawl', chance: 0.55, size: 1,    speed: 1,   pts: 10, hp: 1 },   // the regular one
  { name: 'brute', chance: 0.20, size: 1.4,  speed: 0.7, pts: 30, hp: 2 },   // big and slow, takes 2 hits
];
const STARS = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 0.5, t: Math.random() * 6 }));
const ALIEN_COLORS = ['#ff4fd8', '#7dff4d', '#ffb31a', '#4dc3ff'];

// settings.mode: 'team' (default) or 'versus' (Everyone for themselves). settings.holeSeconds: versus round length.
// onEvent(type, info) reports moments for sounds and buzzes: 'fire', 'pop', 'frozen', 'hit', 'out' {player}; 'leak', 'wave'.
// onGameOver(info): team: { wave, score } when health runs out; versus: { winners } when time runs out.
export function createHole(players, { onEvent = () => {}, onGameOver = () => {}, settings = {} } = {}) {
  const versus = settings.mode === 'versus';
  const maxShots = [1, 2, 3].includes(settings.shots) ? settings.shots : MAX_SHOTS;
  const playerSpeed = SPEEDS[settings.playerSpeed] || 1, critterSpeed = SPEEDS[settings.critterSpeed] || 1;
  let timeLeft = settings.holeSeconds || 120, result = '', resultColor = '#fff';
  const cannons = players.map((p, i) => p && { player: p, s: STARTS[i], steer: 0, aim: 0, shots: [], frozen: 0,
                                               lives: LIVES, score: 0, out: 0, safe: 0 }).filter(Boolean);
  const live = (c) => !c.out;
  let rage = 1;   // critter speed multiplier; grows each time a player is hit   // out of lives and waiting to come back
  let spin = 0;   // the hole's swirl, just for looks
  const aliens = [], sparks = [], globs = [];   // globs: alien spit
  let spawnIn = 1, health = MAX_HEALTH, wave = [1, 2, 3, 4, 5, 6, 7, 8].includes(settings.startWave) ? settings.startWave : 1,   // starting wave picked in the lobby (Greg, Dec 19)
      toSpawn = FIRST_WAVE + WAVE_GROWTH * (wave - 1), banner = 2, score = 0, over = false, hurt = 0, shake = 0;   // shake: screen shake time left (H5)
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
    let roll = Math.random(), kind = KINDS[1];
    for (const k of KINDS) { if (roll < k.chance) { kind = k; break; } roll -= k.chance; }
    const speed = ALIEN_SPEED * kind.speed * critterSpeed * WAVE_SPEEDUP ** (wave - 1);
    aliens.push({ x: A / 2, y: A / 2, vx: (tx - A / 2) / d * speed, vy: (ty - A / 2) / d * speed,
                  color: ALIEN_COLORS[Math.floor(Math.random() * ALIEN_COLORS.length)], age: 0,
                  r: ALIEN_R * kind.size, hp: kind.hp, pts: kind.pts, flash: 0 });
  }

  // Something hit cannon c (alien spit, a critter, or shooter's shot). Team: freeze 2s. Versus: lose a life.
  // Which way a cannon fires: at the hole, turned by its aim. Positive aim leans the shot the way
  // clockwise steering would carry you along the border (Greg: same direction as steering right).
  function aimDir(c) { const [x, y] = borderPoint(c.s); return Math.atan2(A / 2 - y, A / 2 - x) - c.aim * AIM_MAX; }

  function hitCannon(c, shooter = null) {
    shake = 0.3;   // every hit on a player shakes the screen (H5)
    if (!versus) {   // Team: a player shooting a teammate (or themselves) costs the team points (Greg, Dec 19)
      if (shooter) score = Math.max(0, score - HIT_PENALTY);
      return freeze(c);
    }
    if (c.safe || c.out) return;
    rage = Math.min(RAGE_MAX, rage + RAGE_STEP);
    const [x, y] = borderPoint(c.s);
    burst(x, y, c.player.color, 30);
    if (shooter && shooter !== c) shooter.score += HIT_BONUS;
    c.score = Math.max(0, c.score - HIT_PENALTY);
    c.lives--;
    if (c.lives <= 0) { c.out = RESPAWN; c.shots = []; onEvent('out', { player: c.player }); }
    else { c.safe = SAFE; c.frozen = FREEZE; onEvent('hit', { player: c.player }); }   // also frozen 2s (Greg, Dec 19)
  }
  function freeze(c) {
    if (c.frozen) return;
    c.frozen = FREEZE;
    rage = Math.min(RAGE_MAX, rage + RAGE_STEP);
    const [x, y] = borderPoint(c.s);
    burst(x, y, '#bff', 20);
    onEvent('frozen', { player: c.player });
  }

  return {
    // Where each player's cannon is, as an angle seen from the hole (0 = right, clockwise in degrees),
    // so the phones can show it on their clock dial.
    positions() {
      return cannons.map((c) => { const [x, y] = borderPoint(c.s); return { player: c.player, deg: Math.atan2(y - A / 2, x - A / 2) * 180 / Math.PI }; });
    },
    // steer: -1..1 from the phone's tilt. Right (positive) = clockwise, always (Greg, Dec 19).
    input(p, data) {
      const c = cannons.find((c) => c.player === p);
      if (c && data.type === 'steer') {
        c.steer = Math.max(-1, Math.min(1, Number(data.v) || 0));
        c.aim = Math.max(-1, Math.min(1, Number(data.aim) || 0));   // top edge away = aim clockwise
      }
      // Fire: up to MAX_SHOTS on screen per player, aimed straight at the hole.
      if (c && data.type === 'fire' && c.shots.length < maxShots && !c.frozen && !c.out && !over) {
        // Straight at the hole when the phone is level; tipped fore-aft, it turns up to 45 degrees.
        const [x, y] = borderPoint(c.s), dir = aimDir(c);
        c.shots.push({ x, y, ox: x, oy: y, vx: Math.cos(dir) * SHOT_SPEED, vy: Math.sin(dir) * SHOT_SPEED });
        onEvent('fire', { player: p });
      }
    },

    update(dt) {
      spin += dt;
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
      if (over) return;
      banner = Math.max(0, banner - dt); hurt = Math.max(0, hurt - dt); shake = Math.max(0, shake - dt);
      // Versus: the round clock. Top score when it runs out wins.
      if (versus) {
        timeLeft = Math.max(0, timeLeft - dt);
        if (timeLeft === 0) {
          over = true;
          const best = Math.max(...cannons.map((c) => c.score));
          const winners = cannons.filter((c) => c.score === best).map((c) => c.player);
          result = winners.length > 1 ? `Tie: ${winners.map((p) => p.name).join(' & ')}!` : `${winners[0].name} wins!`;
          resultColor = winners.length > 1 ? '#fff' : winners[0].color;
          onGameOver({ winners, text: result });
          return;
        }
      }
      // Players pass through each other, so each cannon just moves on its own (Greg, Dec 19). Frozen cannons can't move.
      for (const c of cannons) {
        c.frozen = Math.max(0, c.frozen - dt); c.safe = Math.max(0, c.safe - dt);
        if (c.out) { c.out = Math.max(0, c.out - dt); if (!c.out) { c.lives = LIVES; c.safe = SAFE; } continue; }
        if (!c.frozen) c.s = (((c.s + (c.player.connected ? c.steer : 0) * playerSpeed * 4 / LAP_TIME * dt) % 4) + 4) % 4;
      }
      // Waves: let this wave's aliens out one by one; when they're all gone, the next, bigger wave starts.
      spawnIn -= dt;
      if (toSpawn > 0 && spawnIn <= 0) { spawn(); toSpawn--; spawnIn = Math.max(0.8, SPAWN_EVERY - 0.2 * (wave - 1)); }
      if (toSpawn === 0 && aliens.length === 0) {
        wave++; toSpawn = FIRST_WAVE + WAVE_GROWTH * (wave - 1);
        if (!versus) health = Math.min(MAX_HEALTH, health + WAVE_HEAL);
        banner = 2; spawnIn = 2.5;
        onEvent('wave', { wave });
      }
      // Aliens drift out. One that reaches the border costs the team 1 health.
      for (let i = aliens.length - 1; i >= 0; i--) {
        const a = aliens[i];
        a.x += a.vx * rage * dt; a.y += a.vy * rage * dt; a.age += dt; a.flash = Math.max(0, a.flash - dt);
        // A critter that runs into a cannon stuns it for 2 seconds and is used up (Greg, Dec 19).
        // The player blocked it, so the team loses no health.
        const bumped = cannons.find((c) => { if (!live(c)) return false; const [x, y] = borderPoint(c.s); return Math.hypot(x - a.x, y - a.y) < CANNON_R + a.r; });
        if (bumped && a.age > 0.6) { aliens.splice(i, 1); burst(a.x, a.y, a.color, 20); hitCannon(bumped); continue; }
        if (a.x < a.r || a.x > A - a.r || a.y < a.r || a.y > A - a.r) {
          aliens.splice(i, 1);
          if (versus) continue;   // Everyone for themselves has no border health: it just vanishes
          burst(a.x, a.y, '#ff3030', 30);
          health--; hurt = 0.4; shake = 0.25;
          onEvent('leak', {});
          if (health <= 0) { over = true; onGameOver({ wave, score }); return; }
          continue;
        }
        // Now and then an alien spits a slow glob at the nearest cannon.
        if (a.age > 1.5 && cannons.length && Math.random() < SPIT_CHANCE * dt) {
          let best = null, bd = Infinity;
          for (const c of cannons.filter(live)) { const [x, y] = borderPoint(c.s), d = Math.hypot(x - a.x, y - a.y); if (d < bd) { bd = d; best = [x, y]; } }
          if (best) globs.push({ x: a.x, y: a.y, vx: (best[0] - a.x) / bd * SPIT_SPEED, vy: (best[1] - a.y) / bd * SPIT_SPEED });
        }
      }
      // Spit that reaches a cannon freezes it.
      for (let i = globs.length - 1; i >= 0; i--) {
        const g = globs[i];
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.x < -20 || g.x > A + 20 || g.y < -20 || g.y > A + 20) { globs.splice(i, 1); continue; }
        const c = cannons.find((c) => { if (!live(c)) return false; const [x, y] = borderPoint(c.s); return Math.hypot(x - g.x, y - g.y) < CANNON_R; });
        if (c) { globs.splice(i, 1); hitCannon(c); }
      }
      // Shots fly across; a miss disappears at the far wall. A hit pops the alien (not while it is still hatching).
      for (const c of cannons) for (const sh of [...c.shots]) {
        const gone = () => c.shots.splice(c.shots.indexOf(sh), 1);
        sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        if (sh.x < -5 || sh.x > A + 5 || sh.y < -5 || sh.y > A + 5) { gone(); continue; }
        // Friendly fire: a shot that crosses the arena and hits a teammate freezes them.
        // Your own shot counts too, once it has flown far enough (you drove into its path; Greg, Dec 19).
        const flown = Math.hypot(sh.x - sh.ox, sh.y - sh.oy);
        const mate = cannons.find((o) => { if (!live(o) || (o === c && flown < SELF_HIT_AFTER)) return false; const [x, y] = borderPoint(o.s); return Math.hypot(x - sh.x, y - sh.y) < CANNON_R; });
        if (mate) { gone(); hitCannon(mate, c); continue; }
        const hit = aliens.findIndex((a) => a.age > 0.6 && Math.hypot(a.x - sh.x, a.y - sh.y) < a.r + 8);
        if (hit >= 0) {
          const a = aliens[hit];
          gone();
          if (--a.hp > 0) { a.flash = 0.2; burst(a.x, a.y, '#fff', 10); continue; }   // a brute takes 2 hits
          burst(a.x, a.y, a.color, a.r > ALIEN_R ? 50 : 30);
          aliens.splice(hit, 1); score += a.pts; c.score += a.pts;
          onEvent('pop', { player: c.player });
        }
      }
    },

    draw(ctx, sw, sh) {
      ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, sw, sh);
      // H5: a slowly twinkling starfield behind everything.
      ctx.fillStyle = '#fff';
      for (const st of STARS) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(spin * 0.8 + st.t)); ctx.fillRect(st.x * sw, st.y * sh, st.r, st.r); }
      ctx.globalAlpha = 1;
      ctx.save();
      if (shake) ctx.translate((Math.random() - 0.5) * 30 * shake / 0.3, (Math.random() - 0.5) * 30 * shake / 0.3);   // H5: screen shake
      // Fit the square in the middle of the screen with a margin for the cannons.
      const scale = Math.min(sw, sh) * 0.86 / A;
      ctx.save(); ctx.translate(sw / 2, sh / 2); ctx.scale(scale, scale); ctx.translate(-A / 2, -A / 2);

      // The hole: a dark swirl of glowing rings in the center.
      for (let k = 6; k >= 1; k--) {
        ctx.beginPath();
        ctx.arc(A / 2, A / 2, k * 14 * (1 + 0.12 * Math.sin(spin * 3 - k * 0.5)), spin * (k % 2 ? 1.5 : -1) , spin * (k % 2 ? 1.5 : -1) + Math.PI * 1.4);
        ctx.strokeStyle = ctx.shadowColor = k % 2 ? '#a020ff' : '#3a0a80'; ctx.shadowBlur = 20; ctx.lineWidth = 6;
        ctx.stroke();
      }
      // The border track.
      ctx.shadowColor = ctx.strokeStyle = '#0ff'; ctx.shadowBlur = 20; ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, A, A);

      // Aliens: original neon critters, a round body with two big eyes and wiggling legs.
      for (const a of aliens) {
        const grow = Math.min(1, a.age / 0.6);              // they swell up as they crawl out of the hole
        const r = a.r * grow, wig = Math.sin(a.age * 10) * 6;
        ctx.save(); ctx.translate(a.x, a.y);
        ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = a.flash ? '#fff' : a.color; ctx.shadowBlur = 20; ctx.lineWidth = 5;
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
      for (const c of cannons) for (const sh of c.shots) {
        ctx.fillStyle = ctx.shadowColor = c.player.color; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(sh.x, sh.y, 9, 0, Math.PI * 2); ctx.fill();
      }
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life * 2));
        ctx.fillStyle = ctx.shadowColor = s.color; ctx.fillRect(s.x - 5, s.y - 5, 10, 10);
      }
      ctx.globalAlpha = 1;
      // Cannons: a glowing triangle pointing at the hole, with an arrow showing which way it's moving.
      for (const c of cannons) {
        if (c.out) continue;                                         // waiting to come back
        if (c.safe && Math.floor(c.safe * 10) % 2) continue;         // blink after losing a life
        const [x, y] = borderPoint(c.s);
        const aim = Math.atan2(A / 2 - y, A / 2 - x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(aim);
        // Frozen: icy white and blinking.
        const col = c.frozen ? (Math.floor(c.frozen * 8) % 2 ? '#ffffff' : '#9ff') : c.player.color;
        ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 25;
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-22, -28); ctx.lineTo(-22, 28); ctx.closePath(); ctx.fill();
        ctx.restore();
        // Aim: a faint line and a crosshair where the next shot will go (Greg, Dec 19).
        if (!c.out) {
          const dir = aimDir(c), cx = x + Math.cos(dir) * 260, cy = y + Math.sin(dir) * 260;
          ctx.strokeStyle = ctx.shadowColor = c.player.color; ctx.shadowBlur = 10; ctx.lineWidth = 3;
          ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x + Math.cos(dir) * 50, y + Math.sin(dir) * 50); ctx.lineTo(cx, cy); ctx.stroke();
          ctx.globalAlpha = 1; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2);
          ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
          ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26); ctx.stroke();
        }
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
      ctx.restore();   // end of screen shake

      const fs = Math.round(sh * 0.04);
      if (versus) {
        // Top bar: each player's score and lives (dots), and the round clock.
        ctx.font = `bold ${fs}px system-ui`; ctx.textBaseline = 'middle'; ctx.shadowBlur = 15; ctx.textAlign = 'center';
        cannons.forEach((c, k) => {
          const x = sw * (k + 1) / (cannons.length + 1);
          ctx.fillStyle = ctx.shadowColor = c.player.color;
          ctx.fillText(`${c.player.name}: ${c.score}`, x, sh * 0.04);
          const dots = c.out ? `back in ${Math.ceil(c.out)}` : '● '.repeat(c.lives).trim();
          ctx.font = `${Math.round(fs * 0.7)}px system-ui`; ctx.fillText(dots, x, sh * 0.085);
          ctx.font = `bold ${fs}px system-ui`;
        });
        const secs = Math.ceil(timeLeft);
        ctx.textAlign = 'right'; ctx.fillStyle = ctx.shadowColor = secs <= 10 ? '#f0f' : '#fff';
        ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, sw * 0.98, sh * 0.04);
        ctx.textAlign = 'left'; ctx.fillStyle = ctx.shadowColor = '#0ff';
        ctx.fillText(`WAVE ${wave}`, sw * 0.02, sh * 0.04);
        if (over) {
          ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(5, 1, 15, 0.75)'; ctx.fillRect(0, 0, sw, sh);
          ctx.textAlign = 'center';
          ctx.font = `bold ${Math.round(sh * 0.12)}px system-ui`; ctx.fillStyle = ctx.shadowColor = resultColor; ctx.shadowBlur = 40;
          ctx.fillText(result, sw / 2, sh * 0.42);
          ctx.font = `${Math.round(sh * 0.04)}px system-ui`; ctx.fillStyle = '#aaa'; ctx.shadowBlur = 0;
          ctx.fillText('First player: tap Play again on your phone (or press Enter)', sw / 2, sh * 0.58);
        } else if (banner) {
          ctx.globalAlpha = Math.min(1, banner); ctx.textAlign = 'center';
          ctx.font = `bold ${Math.round(sh * 0.1)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 40;
          ctx.fillText(`WAVE ${wave}`, sw / 2, sh * 0.3); ctx.globalAlpha = 1;
        }
        ctx.shadowBlur = 0;
        return;
      }
      // Top bar: team health, wave and score.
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

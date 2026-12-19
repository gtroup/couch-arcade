// The Hole's "How to play" demo for the TV (Greg, Dec 19). Each rule is highlighted for 3 seconds
// while the cartoon phone and the mini arena act it out.
import { drawPhone, drawTap, drawTurnArrow, drawTipHint, caption } from '../../shared/howto.js';

export default {
  title: 'The Hole',
  rules: [
    { text: 'Hold your phone sideways and tilt it left or right to ride the border. Tilt right = clockwise.' },
    { text: 'Tap inside the box on your phone to fire at the critters crawling out of the hole.' },
    { text: 'Aiming on: tip the top edge toward or away from you to swing your crosshair.' },
    { text: 'Critters spit at where you are. Keep moving or you will get hit and frozen.' },
    { text: 'Team: critters that reach the border cost the team health. Versus: top score wins.' },
    { text: 'Hitting another player, or yourself, costs points.' },
  ],
  // i = which rule, p = 0..1 through its 3 seconds, t = total seconds.
  draw(ctx, box, i, p, t) {
    const wave = Math.sin(p * Math.PI * 2);
    const ph = { x: box.x + box.w * 0.24, y: box.y + box.h * 0.45 }, len = Math.min(box.w * 0.4, box.h * 0.5);
    const turn = i === 0 ? wave * 0.45 : 0, tip = i === 2 ? wave : 0, tapping = i === 1 || i === 5;
    drawPhone(ctx, ph.x, ph.y, len, { sideways: true, turn, tip, screen(c, w, h) {
      c.strokeStyle = '#0ff'; c.setLineDash([8, 8]); c.lineWidth = 3; c.strokeRect(w * 0.15, h * 0.15, w * 0.7, h * 0.7); c.setLineDash([]);
      c.fillStyle = '#0ff'; c.font = `bold ${Math.round(h * 0.11)}px system-ui`; c.textAlign = 'center'; c.fillText('TAP HERE TO FIRE', w / 2, h * 0.3);
      if (tapping) drawTap(c, w / 2, h * 0.6, h * 0.15, Math.min(1, p * 3));
    } });
    // Turning right (clockwise) and the cannon moves clockwise: on the bottom wall that is to the LEFT.
    if (i === 0) { drawTurnArrow(ctx, ph.x, ph.y - len * 0.42, len * 0.3, Math.cos(p * Math.PI * 2) > 0 ? 1 : -1);
      caption(ctx, wave > 0.1 ? 'right = clockwise' : wave < -0.1 ? 'left = counter-clockwise' : '', ph.x, ph.y - len * 0.95, Math.round(box.h * 0.045), '#fff'); }
    if (i === 2 && Math.abs(tip) > 0.1) drawTipHint(ctx, ph.x, ph.y - len * 0.5, len * 0.25, tip);
    const words = ['Tilt left / right to move', 'Tap to fire', 'Tip to aim', 'Keep moving!', 'Guard the border', 'Careful where you shoot'][i];
    caption(ctx, words, ph.x, ph.y + len * 0.45, Math.round(box.h * 0.055), '#ff0');

    // Mini arena on the right.
    const s = Math.min(box.w * 0.42, box.h * 0.7), ax = box.x + box.w * 0.55, ay = box.y + (box.h - s) / 2, mid = [ax + s / 2, ay + s / 2];
    const hurt = i === 4 && p > 0.55;
    ctx.strokeStyle = ctx.shadowColor = hurt ? '#ff3030' : '#0ff'; ctx.shadowBlur = 12; ctx.lineWidth = hurt ? 8 : 3; ctx.strokeRect(ax, ay, s, s);
    ctx.strokeStyle = '#a020ff'; ctx.lineWidth = 3;
    for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(mid[0], mid[1], r * s * 0.03 * (1 + 0.1 * Math.sin(t * 3)), 0, 6.3); ctx.stroke(); }
    ctx.shadowBlur = 0;

    // Your cannon on the bottom wall. It rides while steering; sits still while the spit comes.
    const cx = ax + s * (0.5 - (i === 0 ? wave * 0.3 : 0)), cy = ay + s;   // clockwise on the bottom wall = leftward
    const aim = i === 2 ? wave * 0.9 : i === 1 ? 0.35 : 0;
    const dir = Math.atan2(mid[1] - cy, mid[0] - cx) - aim;   // tip away = lean the clockwise way, like the game
    const frozen = i === 3 && p > 0.6;
    cannon(ctx, cx, cy, dir, s, frozen ? (Math.floor(t * 8) % 2 ? '#fff' : '#9ff') : '#0ff');
    if (i === 2 || i === 1) {   // crosshair
      const hx = cx + Math.cos(dir) * s * 0.3, hy = cy + Math.sin(dir) * s * 0.3;
      ctx.strokeStyle = '#0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, s * 0.02, 0, 6.3); ctx.stroke();
    }
    if (i === 0) critter(ctx, ax + s * 0.65, ay + s * 0.35, s * 0.035);

    if (i === 1) {   // shot flies to a critter and pops it
      const tx = cx + Math.cos(dir) * s * 0.55, ty = cy + Math.sin(dir) * s * 0.55, shot = Math.min(1, Math.max(0, (p - 0.15) * 2.5));
      if (shot < 1) { critter(ctx, tx, ty, s * 0.035); if (shot > 0) dot(ctx, cx + (tx - cx) * shot, cy + (ty - cy) * shot, s * 0.012, '#0ff'); }
      else pop(ctx, tx, ty, s, (p - 0.55) * 3);
      if (shot >= 1) label(ctx, '+10', tx, ty - s * 0.08, s, '#ff0');
    }
    if (i === 3) {   // a critter spits a glob at where you sit; it hits and you freeze
      const sx = ax + s * 0.5, sy = ay + s * 0.45, g = Math.min(1, p / 0.6);
      critter(ctx, sx, sy, s * 0.035);
      if (g < 1) dot(ctx, sx + (cx - sx) * g, sy + (cy - sy) * g, s * 0.018, '#d4ff3a');
      else label(ctx, 'FROZEN 2s', cx, cy - s * 0.12, s, '#9ff');
    }
    if (i === 4) {   // a critter crawls out to the border; the team health bar drops
      const g = Math.min(1, p / 0.55), ex = ax + s, ey = ay + s * 0.3;
      if (g < 1) critter(ctx, mid[0] + (ex - mid[0]) * g, mid[1] + (ey - mid[1]) * g, s * 0.035);
      const bars = hurt ? 7 : 8;
      for (let k = 0; k < 10; k++) { ctx.fillStyle = k < bars ? '#3f3' : '#222'; ctx.fillRect(ax + k * s * 0.07, ay - s * 0.1, s * 0.055, s * 0.05); }
      label(ctx, 'TEAM HEALTH', ax + s * 0.35, ay - s * 0.15, s, '#fff');
    }
    if (i === 5) {   // your shot hits another player on the top wall: they freeze, you lose points
      const ox = ax + s * 0.5, oy = ay, g = Math.min(1, Math.max(0, (p - 0.1) * 2));
      cannon(ctx, ox, oy, Math.PI / 2, s, g >= 1 ? '#fff' : '#f0f');
      if (g < 1) dot(ctx, cx + (ox - cx) * g, cy + (oy - cy) * g, s * 0.012, '#0ff');
      else { label(ctx, 'FROZEN', ox, oy + s * 0.1, s, '#f0f'); label(ctx, '-10', cx, cy - s * 0.1, s, '#ff4060'); }
    }
  },
};

function cannon(ctx, x, y, dir, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir); ctx.fillStyle = ctx.shadowColor = color; ctx.shadowBlur = 15;
  ctx.beginPath(); ctx.moveTo(s * 0.05, 0); ctx.lineTo(-s * 0.03, -s * 0.035); ctx.lineTo(-s * 0.03, s * 0.035); ctx.fill(); ctx.restore();
}
function critter(ctx, x, y, r) {
  ctx.fillStyle = ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#05010f'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.15, r * 0.25, 0, 6.3); ctx.arc(x + r * 0.35, y - r * 0.15, r * 0.25, 0, 6.3); ctx.fill();
}
function dot(ctx, x, y, r, color) { ctx.fillStyle = ctx.shadowColor = color; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0; }
function pop(ctx, x, y, s, k) { ctx.fillStyle = '#ff4fd8'; for (let n = 0; n < 8; n++) { const a = n * 0.785, d = s * 0.08 * Math.min(1, k); ctx.fillRect(x + Math.cos(a) * d - 3, y + Math.sin(a) * d - 3, 6, 6); } }
function label(ctx, text, x, y, s, color) { ctx.font = `bold ${Math.round(s * 0.05)}px system-ui`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y); }

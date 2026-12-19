// The Hole's "How to play" demo for the TV (Greg, Dec 19). A 9-second loop:
// 0-3 s turn the phone like a wheel to ride the border, 3-6 s tip it to aim, 6-9 s tap to fire.
import { drawPhone, drawTap, drawTurnArrow, caption } from '../../shared/howto.js';

export default {
  title: 'The Hole',
  rules: [
    'Hold your phone sideways and turn it like a steering wheel to ride the border. Right = clockwise.',
    'Tap inside the box on your phone to fire at the critters crawling out of the hole.',
    'Aiming on: tip the top edge toward or away from you to swing your crosshair.',
    'Critters spit at where you are. Keep moving or you will get hit and frozen.',
    'Team: stop critters reaching the border or the team loses health. Versus: top score wins.',
    'Hitting another player, or yourself, costs points.',
  ],
  draw(ctx, box, t) {
    const k = t % 9, phase = k < 3 ? 0 : k < 6 ? 1 : 2, p = (k % 3) / 3;
    const ph = { x: box.x + box.w * 0.25, y: box.y + box.h * 0.45 };
    const len = Math.min(box.w * 0.4, box.h * 0.5);
    const turn = phase === 0 ? Math.sin(p * Math.PI * 2) * 0.45 : 0;
    const tip = phase === 1 ? Math.sin(p * Math.PI * 2) : 0;
    drawPhone(ctx, ph.x, ph.y, len, { sideways: true, turn, tip, screen(c, w, h) {
      c.strokeStyle = '#0ff'; c.setLineDash([8, 8]); c.lineWidth = 3; c.strokeRect(w * 0.15, h * 0.15, w * 0.7, h * 0.7); c.setLineDash([]);
      c.fillStyle = '#0ff'; c.font = `bold ${Math.round(h * 0.11)}px system-ui`; c.textAlign = 'center'; c.fillText('TAP HERE TO FIRE', w / 2, h * 0.3);
      if (phase === 2) drawTap(c, w / 2, h * 0.6, h * 0.15, (p * 3) % 1);
    } });
    if (phase === 0) drawTurnArrow(ctx, ph.x, ph.y - len * 0.42, len * 0.3, Math.cos(p * Math.PI * 2) > 0 ? 1 : -1);
    const words = ['Turn like a wheel to move', 'Tip toward / away to aim', 'Tap to fire'][phase];
    caption(ctx, words, ph.x, ph.y + len * 0.45, Math.round(box.h * 0.055), '#ff0');

    // Mini arena on the right: the hole, a cannon on the bottom wall, crosshair and a critter.
    const s = Math.min(box.w * 0.42, box.h * 0.7), ax = box.x + box.w * 0.55, ay = box.y + (box.h - s) / 2;
    ctx.strokeStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 12; ctx.lineWidth = 3; ctx.strokeRect(ax, ay, s, s);
    ctx.strokeStyle = '#a020ff'; for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(ax + s / 2, ay + s / 2, r * s * 0.03 * (1 + 0.1 * Math.sin(t * 3)), 0, 6.3); ctx.stroke(); }
    ctx.shadowBlur = 0;
    const cxp = ax + s * (0.5 + (phase === 0 ? Math.sin(p * Math.PI * 2) * 0.3 : 0)), cyp = ay + s;   // cannon rides the bottom wall
    const aim = (phase === 1 ? Math.sin(p * Math.PI * 2) * 0.7 : phase === 2 ? 0.35 : 0);
    const dir = Math.atan2(ay + s / 2 - cyp, ax + s / 2 - cxp) + aim;
    ctx.save(); ctx.translate(cxp, cyp); ctx.rotate(dir); ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.moveTo(s * 0.05, 0); ctx.lineTo(-s * 0.03, -s * 0.035); ctx.lineTo(-s * 0.03, s * 0.035); ctx.fill(); ctx.restore();
    // Crosshair
    const hx = cxp + Math.cos(dir) * s * 0.3, hy = cyp + Math.sin(dir) * s * 0.3;
    ctx.strokeStyle = '#0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, s * 0.02, 0, 6.3); ctx.stroke();
    // Critter, popped by the shot in the fire phase
    const tx = cxp + Math.cos(dir) * s * 0.55, ty = cyp + Math.sin(dir) * s * 0.55;
    if (phase === 2) {
      const shot = Math.min(1, p * 2.5);
      if (shot < 1) { ctx.fillStyle = '#0ff'; ctx.beginPath(); ctx.arc(cxp + (tx - cxp) * shot, cyp + (ty - cyp) * shot, s * 0.012, 0, 6.3); ctx.fill(); }
      else { ctx.fillStyle = '#ff4fd8'; for (let i = 0; i < 8; i++) { const a = i * 0.785, d = s * 0.08 * (p * 2.5 - 1); ctx.fillRect(tx + Math.cos(a) * d - 3, ty + Math.sin(a) * d - 3, 6, 6); } }
      if (shot < 1) critter(ctx, tx, ty, s * 0.035);
    } else critter(ctx, ax + s * 0.65, ay + s * 0.35, s * 0.035);
  },
};

function critter(ctx, x, y, r) {
  ctx.fillStyle = ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#05010f'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.15, r * 0.25, 0, 6.3); ctx.arc(x + r * 0.35, y - r * 0.15, r * 0.25, 0, 6.3); ctx.fill();
}

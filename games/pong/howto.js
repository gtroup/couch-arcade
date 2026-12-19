// Pong's "How to play" demo for the TV (Greg, Dec 19). Each rule is highlighted for 3 seconds
// while the cartoon phone and a mini court act it out.
import { drawPhone, drawTipHint, caption } from '../../shared/howto.js';

export default {
  title: 'Pong',
  rules: [
    { text: 'Each player guards a wall. Players 1 and 2 get left and right; 3 and 4 get bottom and top.' },
    { text: 'Slider: drag your finger along the phone to move your paddle.' },
    { text: 'Tilt: tip your phone to move your paddle (tap Re-center to reset).' },
    { text: 'If the ball gets past your paddle, the last player to touch it scores.' },
    { text: 'The ball speeds up with every hit. First to the winning score wins.' },
  ],
  draw(ctx, box, i, p, t) {
    const pos = i === 1 || i === 2 ? Math.sin(p * Math.PI * 2) : 0;   // -1..1 paddle position
    const len = Math.min(box.w * 0.3, box.h * 0.6), px = box.x + box.w * 0.2, py = box.y + box.h * 0.42;
    drawPhone(ctx, px, py, len, { tip: i === 2 ? pos : 0, screen(c, w, h) {
      c.fillStyle = '#123'; c.fillRect(w * 0.42, h * 0.08, w * 0.16, h * 0.84);
      c.fillStyle = c.shadowColor = '#0ff'; c.shadowBlur = 15;
      c.fillRect(w * 0.25, h * (0.5 - 0.35 * pos) - h * 0.06, w * 0.5, h * 0.12); c.shadowBlur = 0;
      if (i === 1) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(w * 0.75, h * (0.5 - 0.35 * pos), w * 0.12, 0, 6.3); c.fill(); }
    } });
    if (i === 2 && Math.abs(pos) > 0.1) drawTipHint(ctx, px, py - len * 0.62, len * 0.3, pos);
    caption(ctx, ['Guard your wall', 'Drag', 'Tip forward / back', 'Miss = they score', 'Faster each hit'][i], px, py + len * 0.58, Math.round(box.h * 0.05), '#ff0');

    const s = Math.min(box.w * 0.48, box.h * 0.72), ax = box.x + box.w * 0.48, ay = box.y + (box.h - s) / 2;
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(ax, ay, s, s);
    const pl = (x, y, vert, color, n) => {
      ctx.fillStyle = ctx.shadowColor = color; ctx.shadowBlur = 12;
      if (vert) ctx.fillRect(x - s * 0.015, y - s * 0.1, s * 0.03, s * 0.2); else ctx.fillRect(x - s * 0.1, y - s * 0.015, s * 0.2, s * 0.03);
      ctx.shadowBlur = 0;
      if (n) { ctx.font = `bold ${Math.round(s * 0.06)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, vert ? x + (x < ax + s / 2 ? s * 0.07 : -s * 0.07) : x, vert ? y : y + (y < ay + s / 2 ? s * 0.08 : -s * 0.08)); }
    };
    const leftY = ay + s * (0.5 - 0.35 * pos);
    pl(ax + s * 0.04, leftY, true, '#0ff', i === 0 ? '1' : '');
    pl(ax + s * 0.96, ay + s * 0.5, true, '#f0f', i === 0 ? '2' : '');
    if (i === 0) { pl(ax + s * 0.5, ay + s * 0.96, false, '#ff0', '3'); pl(ax + s * 0.5, ay + s * 0.04, false, '#7dff4d', '4'); }
    let bx, by, r = s * 0.02;
    if (i === 3) {   // right player (pink) hits it, left (cyan) misses: pink scores
      const k = p; bx = ax + s * (0.9 - 0.95 * k); by = ay + s * (0.5 + 0.35 * k);
      if (k > 0.8) { ctx.font = `bold ${Math.round(s * 0.08)}px system-ui`; ctx.fillStyle = '#f0f'; ctx.textAlign = 'center'; ctx.fillText('+1 pink', ax + s * 0.5, ay + s * 0.3); }
    } else if (i === 4) {   // bounces back and forth, faster each hit
      const k = (p * p * 4) % 1, leg = Math.floor(p * p * 4);
      bx = ax + s * (0.08 + 0.84 * (leg % 2 ? 1 - k : k)); by = ay + s * 0.5;
      ctx.font = `bold ${Math.round(s * 0.06)}px system-ui`; ctx.fillStyle = '#ff0'; ctx.textAlign = 'center'; ctx.fillText('First to 7 wins', ax + s * 0.5, ay + s * 0.2);
    } else { const k = (t % 2) / 2; bx = ax + s * (0.08 + 0.84 * Math.abs(1 - 2 * k)); by = i === 1 || i === 2 ? leftY : ay + s * 0.5; }
    ctx.fillStyle = ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  },
};

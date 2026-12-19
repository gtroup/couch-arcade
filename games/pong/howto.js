// Pong's "How to play" demo for the TV (Greg, Dec 19). A 6-second loop:
// 0-3 s drag a finger on the slider, 3-6 s tip the phone (tilt); the paddle follows either way.
import { drawPhone, caption } from '../../shared/howto.js';

export default {
  title: 'Pong',
  rules: [
    'Each player guards a wall. Players 1 and 2 get left and right; 3 and 4 get bottom and top.',
    'Slider: drag your finger along the phone to move your paddle.',
    'Tilt: tip your phone to move your paddle (tap Re-center to reset).',
    "Let the ball past your paddle and the last player to touch it scores.",
    'The ball speeds up with every hit. First to the winning score wins.',
  ],
  draw(ctx, box, t) {
    const k = t % 6, tiltMode = k >= 3, p = (k % 3) / 3, pos = Math.sin(p * Math.PI * 2);   // -1..1
    const len = Math.min(box.w * 0.3, box.h * 0.6), px = box.x + box.w * 0.22, py = box.y + box.h * 0.42;
    drawPhone(ctx, px, py, len, { turn: tiltMode ? pos * 0.35 : 0, screen(c, w, h) {
      // A knob on a track, like the real slider
      c.fillStyle = '#123'; c.fillRect(w * 0.42, h * 0.08, w * 0.16, h * 0.84);
      c.fillStyle = c.shadowColor = '#0ff'; c.shadowBlur = 15;
      c.fillRect(w * 0.25, h * (0.5 - 0.35 * pos) - h * 0.06, w * 0.5, h * 0.12); c.shadowBlur = 0;
      if (!tiltMode) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(w * 0.75, h * (0.5 - 0.35 * pos), w * 0.12, 0, 6.3); c.fill(); }
    } });
    caption(ctx, tiltMode ? 'Tilt: tip it' : 'Slider: drag', px, py + len * 0.58, Math.round(box.h * 0.055), '#ff0');
    // Court: left wall paddle follows the phone; ball bounces off it.
    const s = Math.min(box.w * 0.45, box.h * 0.7), ax = box.x + box.w * 0.5, ay = box.y + (box.h - s) / 2;
    ctx.strokeStyle = '#0ff'; ctx.lineWidth = 3; ctx.strokeRect(ax, ay, s, s);
    const padY = ay + s * (0.5 - 0.35 * pos);
    ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 15; ctx.fillRect(ax + s * 0.03, padY - s * 0.1, s * 0.03, s * 0.2);
    const bt = (t % 2) / 2, bx = ax + s * (0.08 + 0.85 * Math.abs(1 - 2 * bt)), by = padY + (bt - 0.5) * s * 0.3 * (bt < 0.5 ? 0 : 1);
    ctx.fillStyle = ctx.shadowColor = '#fff'; ctx.beginPath(); ctx.arc(bx, Math.max(ay + 10, Math.min(ay + s - 10, by)), s * 0.02, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  },
};

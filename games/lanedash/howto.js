// Lane Dash's "How to play" demo for the TV (Greg, Dec 19). A 6-second loop:
// 0-3 s swipe up to hop, 3-6 s tap the arrow zones to hop; the runner hops across a lane each time.
import { drawPhone, drawTap, caption } from '../../shared/howto.js';

export default {
  title: 'Lane Dash',
  rules: [
    'Get across the moving lanes to the top as many times as you can before time runs out.',
    'Swipe: flick your finger up, down, left or right to hop that way.',
    'Arrows: tap the top, bottom, left or right part of your phone. Hold to keep hopping.',
    'Get hit by a block and you go back to the start.',
    'Green blocks are safe to ride, but riding off the edge sends you back to the start.',
  ],
  draw(ctx, box, t) {
    const k = t % 6, arrows = k >= 3, p = (k % 3) / 3;
    const len = Math.min(box.w * 0.3, box.h * 0.6), px = box.x + box.w * 0.22, py = box.y + box.h * 0.42;
    drawPhone(ctx, px, py, len, { color: '#7dff4d', screen(c, w, h) {
      if (arrows) {
        c.strokeStyle = '#7dff4d'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
        c.fillStyle = '#7dff4d'; c.font = `bold ${Math.round(w * 0.16)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('▲', w / 2, h * 0.14); c.fillText('▼', w / 2, h * 0.86); c.fillText('◀', w * 0.14, h / 2); c.fillText('▶', w * 0.86, h / 2);
        drawTap(c, w / 2, h * 0.18, w * 0.2, (p * 3) % 1);
      } else {
        const f = (p * 3) % 1, y = h * (0.75 - 0.5 * f);   // finger flicking up
        c.fillStyle = `rgba(255,255,255,${1 - f})`; c.beginPath(); c.arc(w / 2, y, w * 0.1, 0, 6.3); c.fill();
        c.strokeStyle = '#7dff4d'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, h * 0.8); c.lineTo(w / 2, h * 0.25); c.stroke();
      }
    } });
    caption(ctx, arrows ? 'Arrows: tap ▲' : 'Swipe up', px, py + len * 0.58, Math.round(box.h * 0.055), '#ff0');
    // Lanes: blocks slide sideways, the runner hops up one lane per hop (3 hops per loop).
    const s = Math.min(box.w * 0.45, box.h * 0.7), ax = box.x + box.w * 0.5, ay = box.y + (box.h - s) / 2, lanes = 5, lh = s / lanes;
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    for (let i = 0; i <= lanes; i++) { ctx.beginPath(); ctx.moveTo(ax, ay + i * lh); ctx.lineTo(ax + s, ay + i * lh); ctx.stroke(); }
    for (let i = 1; i < lanes - 1; i++) {
      const off = ((t * 0.15 * (i % 2 ? 1 : -1)) % 1 + 1) % 1;
      ctx.fillStyle = i === 2 ? '#7dff4d' : '#ff4fd8';
      for (let j = 0; j < 2; j++) ctx.fillRect(ax + ((off + j * 0.5) % 1) * s * 0.8, ay + i * lh + lh * 0.2, s * 0.18, lh * 0.6);
    }
    const hops = Math.floor(p * 3 + 0.0001), row = lanes - 1 - Math.min(3, hops);
    ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.arc(ax + s * 0.12, ay + row * lh + lh / 2, lh * 0.3, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  },
};

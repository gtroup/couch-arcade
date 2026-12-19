// Lane Dash's "How to play" demo for the TV (Greg, Dec 19). Each rule is highlighted for 3 seconds
// while the cartoon phone and mini lanes act it out.
import { drawPhone, drawTap, caption } from '../../shared/howto.js';

export default {
  title: 'Lane Dash',
  rules: [
    { text: 'Get across the moving lanes to the top as many times as you can before time runs out.' },
    { text: 'Swipe: flick your finger up, down, left or right to hop that way.' },
    { text: 'Arrows: tap the top, bottom, left or right part of your phone. Hold to keep hopping.' },
    { text: 'Get hit by a block and you go back to the start.' },
    { text: 'Green blocks are safe to ride, but riding off the edge sends you back to the start.' },
  ],
  draw(ctx, box, i, p, t) {
    const len = Math.min(box.w * 0.3, box.h * 0.6), px = box.x + box.w * 0.2, py = box.y + box.h * 0.42;
    const arrows = i === 2, hopK = (p * 4) % 1;   // 4 hops per rule
    drawPhone(ctx, px, py, len, { color: '#7dff4d', screen(c, w, h) {
      if (arrows) {
        c.strokeStyle = '#7dff4d'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
        c.fillStyle = '#7dff4d'; c.font = `bold ${Math.round(w * 0.16)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('▲', w / 2, h * 0.14); c.fillText('▼', w / 2, h * 0.86); c.fillText('◀', w * 0.14, h / 2); c.fillText('▶', w * 0.86, h / 2);
        drawTap(c, w / 2, h * 0.18, w * 0.2, hopK);
      } else if (i === 1 || i === 0) {   // finger flicking up
        c.fillStyle = `rgba(255,255,255,${1 - hopK})`; c.beginPath(); c.arc(w / 2, h * (0.75 - 0.5 * hopK), w * 0.1, 0, 6.3); c.fill();
      }
    } });
    caption(ctx, ['Reach the top', 'Swipe up', 'Tap ▲', 'Dodge!', 'Ride green'][i], px, py + len * 0.58, Math.round(box.h * 0.05), '#ff0');

    // Lanes: row 0 = top (goal), row 5 = start. Pink blocks hit; the green lane (row 2) can be ridden.
    const s = Math.min(box.w * 0.48, box.h * 0.72), ax = box.x + box.w * 0.48, ay = box.y + (box.h - s) / 2, rows = 6, lh = s / rows;
    ctx.fillStyle = '#123'; ctx.fillRect(ax, ay, s, lh); ctx.fillRect(ax, ay + s - lh, s, lh);
    ctx.font = `bold ${Math.round(lh * 0.4)}px system-ui`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7dff4d';
    ctx.fillText('GOAL', ax + s - 6, ay + lh / 2); ctx.fillText('START', ax + s - 6, ay + s - lh / 2);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(ax, ay + r * lh); ctx.lineTo(ax + s, ay + r * lh); ctx.stroke(); }
    const blockX = (r, j) => ax + ((((t * 0.12 * (r % 2 ? 1 : -1)) + j * 0.5) % 1 + 1) % 1) * s * 0.82;
    for (let r = 1; r < rows - 1; r++) for (let j = 0; j < 2; j++) {
      if (i === 3 && r === 4) continue;   // drawn below, aimed at the runner
      if (i === 4 && r === 2 && j === 0) continue;
      ctx.fillStyle = r === 2 ? '#7dff4d' : '#ff4fd8'; ctx.fillRect(blockX(r, j), ay + r * lh + lh * 0.2, s * 0.18, lh * 0.6);
    }
    let rx = ax + s * 0.12, row = rows - 1, note = '';
    if (i <= 2) {   // hop up one lane per hop; at the top, +1
      const hops = Math.floor(p * 4 + 1e-6) + 1; row = Math.max(0, rows - 1 - hops);
      if (i === 0) { row = Math.max(0, rows - 1 - Math.floor(p * 6)); if (row === 0) note = '+1 crossing!'; }
    } else if (i === 3) {   // a pink block slides into the runner: back to start
      row = p < 0.5 ? 4 : rows - 1;
      const bx = ax + s * (0.6 - 0.9 * Math.min(p, 0.5));
      if (p < 0.5) { ctx.fillStyle = '#ff4fd8'; ctx.fillRect(bx, ay + 4 * lh + lh * 0.2, s * 0.18, lh * 0.6); }
      else note = 'Hit! Back to start';
    } else {   // ride a green block to the edge: back to start
      row = p < 0.7 ? 2 : rows - 1;
      const gx = ax + s * (0.1 + 0.85 * Math.min(p / 0.7, 1));
      if (p < 0.7) { ctx.fillStyle = '#7dff4d'; ctx.fillRect(gx - s * 0.09, ay + 2 * lh + lh * 0.2, s * 0.18, lh * 0.6); rx = gx; }
      else note = 'Off the edge! Back to start';
    }
    ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.arc(rx, ay + row * lh + lh / 2, lh * 0.3, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
    if (note) { ctx.font = `bold ${Math.round(s * 0.06)}px system-ui`; ctx.textAlign = 'center'; ctx.fillStyle = '#ff0'; ctx.fillText(note, ax + s / 2, ay + s * 0.5); }
  },
};

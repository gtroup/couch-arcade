// "How to play" demo screen for the TV (Greg, Dec 19). Shown only when a player taps "How to play"
// on their phone in the lobby. Each game gives { title, rules: [...], draw(ctx, box, t) } in its howto.js;
// draw() animates a cartoon phone (and a bit of the game) inside box = { x, y, w, h }, t = seconds.

// Draw a cartoon phone. cx, cy = center; len = long side; turn = wheel turn in radians;
// sideways = held landscape; tip = -1..1 fore-aft tip (drawn as a squash, like the top edge leaning).
// screen(ctx, w, h) draws what's on its screen, in the phone's own upright frame.
export function drawPhone(ctx, cx, cy, len, { turn = 0, sideways = false, tip = 0, color = '#0ff', screen } = {}) {
  const w = sideways ? len : len * 0.5, h = sideways ? len * 0.5 : len;
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(turn);
  // Tip toward/away: shown in perspective. The far edge looks narrower and the phone looks shorter.
  const k = Math.abs(tip) * 0.35, far = tip > 0 ? -1 : 1;   // tip > 0 = top edge away from you
  ctx.scale(1, 1 - k * 0.8);
  ctx.shadowColor = color; ctx.shadowBlur = 25;
  ctx.fillStyle = '#111'; ctx.strokeStyle = color; ctx.lineWidth = len * 0.025;
  trapezoid(ctx, w, h, tip ? far : 0, k); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  const m = len * 0.05;
  ctx.fillStyle = '#05010f'; trapezoid(ctx, w - 2 * m, h - 2 * m, tip ? far : 0, k); ctx.fill();
  if (screen) { ctx.save(); trapezoid(ctx, w - 2 * m, h - 2 * m, tip ? far : 0, k); ctx.clip(); ctx.translate(-w / 2 + m, -h / 2 + m); screen(ctx, w - 2 * m, h - 2 * m); ctx.restore(); }
  ctx.restore();
}
// A phone outline centered on 0,0. narrow = -1 shrinks the top edge, 1 the bottom edge, by fraction k.
function trapezoid(ctx, w, h, narrow, k) {
  const top = narrow < 0 ? w * (1 - k) : w, bot = narrow > 0 ? w * (1 - k) : w;
  ctx.beginPath(); ctx.moveTo(-top / 2, -h / 2); ctx.lineTo(top / 2, -h / 2); ctx.lineTo(bot / 2, h / 2); ctx.lineTo(-bot / 2, h / 2); ctx.closePath();
}

// A small up/down arrow above the phone with words, for tipping the top edge away (dir 1) or toward you (dir -1).
export function drawTipHint(ctx, x, y, size, dir) {
  ctx.save(); ctx.fillStyle = '#ff0'; ctx.font = `bold ${Math.round(size * 0.35)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(dir > 0 ? '⤴ top edge tips AWAY' : '⤵ top edge tips TOWARD you', x, y);
  ctx.restore();
}

// A finger tap: a circle that grows and fades. k = 0..1 through the tap.
export function drawTap(ctx, x, y, size, k) {
  if (k < 0 || k > 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff'; ctx.lineWidth = size * 0.12;
  ctx.beginPath(); ctx.arc(x, y, size * (0.4 + k), 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// A curved arrow showing which way to turn (dir = 1 clockwise, -1 counter-clockwise).
export function drawTurnArrow(ctx, cx, cy, r, dir, color = '#ff0') {
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = r * 0.08;
  const a0 = -Math.PI / 2 - 0.6 * dir, a1 = -Math.PI / 2 + 0.6 * dir;
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
  const ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r, ang = a1 + dir * Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(ex + Math.cos(ang) * r * 0.2, ey + Math.sin(ang) * r * 0.2);
  ctx.lineTo(ex + Math.cos(ang + 2.4) * r * 0.2, ey + Math.sin(ang + 2.4) * r * 0.2);
  ctx.lineTo(ex + Math.cos(ang - 2.4) * r * 0.2, ey + Math.sin(ang - 2.4) * r * 0.2); ctx.fill();
  ctx.restore();
}

// A caption under part of the demo.
export function caption(ctx, text, x, y, size, color = '#fff') {
  ctx.save(); ctx.font = `bold ${size}px system-ui`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(text, x, y); ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// The whole screen: title, the demo on the left, the rules on the right. Each rule gets RULE_SECS seconds:
// it is highlighted and the demo acts it out (Greg, Dec 19). howto.rules = [{ text, ... }],
// howto.draw(ctx, box, i, p, t): i = which rule, p = 0..1 through its turn, t = total seconds.
export const RULE_SECS = 6;   // each rule shows this long (was 3; Greg, Dec 19). Its 3-second action plays twice.
const ACT_SECS = 3;
export function drawHowto(ctx, W, H, howto, t) {
  ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.font = `bold ${Math.round(H * 0.07)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 20;
  ctx.fillText(`How to play ${howto.title}`, W / 2, H * 0.04); ctx.shadowBlur = 0;
  const n = howto.rules.length, i = Math.floor(t / RULE_SECS) % n, p = (t % RULE_SECS) / RULE_SECS, act = (t % RULE_SECS % ACT_SECS) / ACT_SECS;
  ctx.save(); howto.draw(ctx, { x: W * 0.03, y: H * 0.16, w: W * 0.5, h: H * 0.74 }, i, act, t); ctx.restore();
  // Rules, one per bullet, wrapped to fit. The one being shown is highlighted.
  const fs = Math.round(H * 0.032), x = W * 0.57, maxW = W * 0.39;
  ctx.font = `${fs}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  let y = H * 0.18;
  howto.rules.forEach((rule, k) => {
    const lines = []; let line = '';
    for (const word of rule.text.split(' ')) {
      if (ctx.measureText(line + word).width > maxW && line) { lines.push(line); line = ''; }
      line += word + ' ';
    }
    lines.push(line);
    const hgt = lines.length * fs * 1.25;
    if (k === i) {   // highlight box with a little progress bar for the 3 seconds
      ctx.fillStyle = 'rgba(255, 255, 0, 0.15)'; roundRect(ctx, x - W * 0.025, y - fs * 0.35, maxW + W * 0.04, hgt + fs * 0.5, fs * 0.4); ctx.fill();
      ctx.fillStyle = '#ff0'; ctx.fillRect(x - W * 0.025, y + hgt + fs * 0.1, (maxW + W * 0.04) * p, fs * 0.12);
    }
    ctx.fillStyle = k === i ? '#ff0' : '#888';
    ctx.fillText('•', x - W * 0.015, y);
    lines.forEach((l, j) => ctx.fillText(l, x, y + j * fs * 1.25));
    y += hgt + fs * 0.9;
  });
  ctx.textAlign = 'center'; ctx.font = `${Math.round(H * 0.03)}px system-ui`; ctx.fillStyle = '#f9f';
  ctx.fillText('Tap "Got it" on the phone to close', W / 2, H * 0.93);
}

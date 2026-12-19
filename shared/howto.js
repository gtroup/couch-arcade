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
  ctx.scale(1, 1 - Math.abs(tip) * 0.35);   // looks like the phone leaning toward/away from you
  ctx.shadowColor = color; ctx.shadowBlur = 25;
  ctx.fillStyle = '#111'; ctx.strokeStyle = color; ctx.lineWidth = len * 0.025;
  roundRect(ctx, -w / 2, -h / 2, w, h, len * 0.07); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  // Screen area
  const m = len * 0.05;
  ctx.fillStyle = '#05010f'; roundRect(ctx, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, len * 0.03); ctx.fill();
  if (screen) { ctx.save(); ctx.translate(-w / 2 + m, -h / 2 + m); screen(ctx, w - 2 * m, h - 2 * m); ctx.restore(); }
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

// The whole screen: title, the game's animated demo on the left, its rules on the right.
export function drawHowto(ctx, W, H, howto, t) {
  ctx.fillStyle = '#05010f'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.font = `bold ${Math.round(H * 0.07)}px system-ui`; ctx.fillStyle = ctx.shadowColor = '#0ff'; ctx.shadowBlur = 20;
  ctx.fillText(`How to play ${howto.title}`, W / 2, H * 0.04); ctx.shadowBlur = 0;
  howto.draw(ctx, { x: W * 0.03, y: H * 0.16, w: W * 0.5, h: H * 0.74 }, t);
  // Rules, one per line, wrapped to fit.
  const fs = Math.round(H * 0.034), x = W * 0.56, maxW = W * 0.4;
  ctx.font = `${fs}px system-ui`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
  let y = H * 0.2;
  for (const rule of howto.rules) {
    const words = ('• ' + rule).split(' '); let line = '';
    for (const word of words) {
      if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, y); y += fs * 1.25; line = '   '; }
      line += word + ' ';
    }
    ctx.fillText(line, x, y); y += fs * 1.8;
  }
  ctx.textAlign = 'center'; ctx.font = `${Math.round(H * 0.03)}px system-ui`; ctx.fillStyle = '#f9f';
  ctx.fillText('Tap "Got it" on the phone to close', W / 2, H * 0.93);
}

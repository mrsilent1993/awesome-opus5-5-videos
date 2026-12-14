// Transparent HUD overlay, 1080x1920. window.renderFrame(t). Data in window.HUD, head icon in window.HEAD (Image).
const W = 1080, H = 1920;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const Y = '#F6C21C', K = '#16130f', R = '#E4392B', WH = '#ffffff';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const back = (x) => { x = clamp(x); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, color, opt = {}) {
  g.font = `${opt.weight || 900} ${size}px ${opt.font || 'Inter'}`; g.textAlign = opt.align || 'center'; g.textBaseline = 'middle';
  if (opt.stroke) { g.lineJoin = 'round'; g.lineWidth = opt.stroke; g.strokeStyle = opt.strokeColor || K; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
function tape(x, y, w, h, color = Y) { // hazard tape strip
  g.save(); rr(x, y, w, h, 10); g.fillStyle = color; g.fill(); g.clip();
  g.fillStyle = 'rgba(0,0,0,0.13)'; for (let i = -h; i < w + h; i += 46) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + 22, y + h); g.lineTo(x + i + 22 + h, y); g.lineTo(x + i + h, y); g.fill(); }
  g.restore(); rr(x, y, w, h, 10); g.lineWidth = 6; g.strokeStyle = K; g.stroke();
}
function current(list, t) { let c = list[0], i = 0; list.forEach((e, j) => { if (t >= e[0]) { c = e; i = j; } }); return [c, i]; }
function counterAt(t) { const k = HUD.counter; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i]; return Math.floor(a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0] || 1))); } return k[k.length - 1][1]; }

window.renderFrame = function (t) {
  g.clearRect(0, 0, W, H);
  const D = HUD.duration;
  // --- speed badge (top-left) ---
  const [sp, si] = current(HUD.speed, t); const sa = back((t - sp[0]) / 0.35);
  g.save(); g.translate(60, 150); g.scale(0.85 + 0.15 * sa, 0.85 + 0.15 * sa);
  g.font = '900 46px Inter'; const sw = g.measureText(sp[1]).width + 120;
  rr(0, -48, sw, 96, 18); g.fillStyle = K; g.fill(); rr(0, -48, sw, 96, 18); g.lineWidth = 5; g.strokeStyle = Y; g.stroke();
  // little clock icon
  g.beginPath(); g.arc(50, 0, 24, 0, 7); g.lineWidth = 5; g.strokeStyle = Y; g.stroke();
  const ang = /SLOWER/.test(sp[1]) ? t * 0.8 : t * 8; g.beginPath(); g.moveTo(50, 0); g.lineTo(50 + Math.cos(ang) * 17, Math.sin(ang) * 17); g.stroke();
  txt(sp[1], 92, 2, 46, /SLOWER/.test(sp[1]) ? Y : WH, { align: 'left' });
  g.restore();
  // --- counter (top-right) ---
  const n = counterAt(t); g.save(); g.translate(W - 60, 150);
  rr(-330, -48, 330, 96, 18); g.fillStyle = K; g.fill(); rr(-330, -48, 330, 96, 18); g.lineWidth = 5; g.strokeStyle = WH; g.stroke();
  txt('BILLS CHECKED', -310, -20, 22, Y, { align: 'left', weight: 800 });
  txt(String(n).padStart(4, '0'), -310, 20, 44, WH, { align: 'left', font: '"DejaVu Sans Mono"', weight: 700 });
  g.restore();
  // --- thickness gauge (under counter) ---
  const G = HUD.gauge;
  if (t >= G.t0 - 0.3 && t <= G.t1 + 0.3) {
    const a = ease((t - G.t0 + 0.3) / 0.4) * (1 - ease((t - G.t1) / 0.3));
    const dbl = t >= G.double_at && t < 27.0; const v = dbl ? G.double : G.single;
    g.save(); g.globalAlpha = a; g.translate(W - 60, 270);
    rr(-330, -40, 330, 170, 18); g.fillStyle = 'rgba(22,19,15,0.88)'; g.fill(); g.lineWidth = 5; g.strokeStyle = dbl ? R : WH; g.stroke();
    txt('THICKNESS', -310, -12, 22, Y, { align: 'left', weight: 800 });
    txt(v.toFixed(2) + ' mm', -310, 34, 48, dbl ? R : WH, { align: 'left', font: '"DejaVu Sans Mono"', weight: 700 });
    rr(-310, 80, 290, 22, 11); g.fillStyle = '#3a342c'; g.fill();
    const fill = (dbl ? 0.92 : 0.46) * (0.97 + 0.03 * Math.sin(t * 20)); rr(-310, 80, 290 * fill, 22, 11); g.fillStyle = dbl ? R : Y; g.fill();
    if (dbl && Math.floor(t * 6) % 2 === 0) txt('DOUBLE!', -165, 150, 40, R, { stroke: 10, strokeColor: K });
    g.restore();
  }
  // --- hook big number ---
  const hk = HUD.hook;
  if (t < hk.t1 + 0.4) {
    const a = back(t / 0.45), out = 1 - ease((t - hk.t1) / 0.4);
    g.save(); g.globalAlpha = out; g.translate(W / 2, 760); g.scale(a * (1 + 0.03 * Math.sin(t * 9)), a * (1 + 0.03 * Math.sin(t * 9)));
    txt(hk.big, 0, 0, 230, WH, { stroke: 26 }); g.restore();
    g.save(); g.globalAlpha = out * ease((t - 0.35) / 0.3); const tw = 820; tape(W / 2 - tw / 2, 900, tw, 92); txt(hk.sub, W / 2, 948, 44, K); g.restore();
  }
  // --- chapter cards ---
  HUD.chapters.forEach(([t0, s]) => {
    const dt = t - t0; if (dt < 0 || dt > 2.6) return;
    const a = back(dt / 0.4), out = 1 - ease((dt - 2.2) / 0.4);
    g.save(); g.globalAlpha = out; g.translate(W / 2, 360); g.rotate(-0.03); g.scale(a, a);
    g.font = '900 64px Inter'; const w = Math.min(980, g.measureText(s).width + 90);
    tape(-w / 2, -62, w, 124); txt(s, 0, 4, 64, K); g.restore();
  });
  // --- stamps ---
  HUD.stamps.forEach(([t0, s]) => {
    const dt = t - t0; if (dt < 0 || dt > 1.4) return;
    const a = 1 + 1.4 * (1 - ease(dt / 0.18)), out = 1 - ease((dt - 1.1) / 0.3);
    g.save(); g.globalAlpha = out * clamp(dt / 0.06); g.translate(W / 2 + (t0 > 28 ? 120 : -100), 1000); g.rotate(t0 > 28 ? 0.18 : -0.14); g.scale(a, a);
    rr(-260, -70, 520, 140, 18); g.lineWidth = 14; g.strokeStyle = R; g.stroke(); txt(s, 0, 4, 86, R); g.restore();
  });
  // --- progress bar with chapter ticks + engineer head playhead ---
  const by = 1470, bx = 90, bw = W - 180;
  let p = clamp(t / D); if (t >= HUD.loop_reset) p = (1 - ease((t - HUD.loop_reset) / (D - HUD.loop_reset))) * clamp(HUD.loop_reset / D);
  rr(bx, by - 14, bw, 28, 14); g.fillStyle = 'rgba(22,19,15,0.75)'; g.fill();
  rr(bx, by - 14, Math.max(28, bw * p), 28, 14); g.fillStyle = Y; g.fill();
  rr(bx, by - 14, bw, 28, 14); g.lineWidth = 4; g.strokeStyle = K; g.stroke();
  HUD.chapters.forEach(([t0]) => { const x = bx + bw * t0 / D; g.fillStyle = K; g.fillRect(x - 3, by - 22, 6, 44); });
  if (window.HEAD) { const s = 92, x = bx + bw * p; g.save(); g.beginPath(); g.arc(x, by, s / 2, 0, 7); g.closePath(); g.fillStyle = WH; g.fill(); g.clip(); g.drawImage(HEAD, x - s / 2, by - s / 2, s, s); g.restore(); g.beginPath(); g.arc(x, by, s / 2, 0, 7); g.lineWidth = 5; g.strokeStyle = K; g.stroke(); }
};

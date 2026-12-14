// 15s pixel-art cutaway sample (ATM). Low-res 270x480 scene upscaled x4 + crisp HUD. window.renderFrame(t)
const W = 1080, H = 1920, LW = 270, LH = 480;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const lo = document.createElement('canvas'); lo.width = LW; lo.height = LH; const p = lo.getContext('2d');
const C = { bg: '#1b2238', bg2: '#232c48', steel: '#8b95a8', steelD: '#5a6377', steelL: '#c3cad6', cass: '#3f6b8f', cassD: '#2c4d69', bill: '#7fbf6a', billD: '#4f8a43', belt: '#2a2a2a', roll: '#d9d9d9', red: '#e4392b', yel: '#f6c21c', glass: '#89d3e8', wood: '#a0683a', skin: '#f2c9a0', hair: '#141414', coat: '#f2c51c', scarf: '#d83a2e', pack: '#2c4a8c', boot: '#3f8f3f', gog: '#5fb0ff' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const R = (x, y, w, h, c) => { p.fillStyle = c; p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function engineer(x, y, f) { // 10x18 sprite, feet at (x,y)
  x = Math.round(x); y = Math.round(y) - 18; const b = f % 2;
  R(x + 7, y + 6, 4, 7, C.pack); R(x + 8, y + 5, 2, 1, C.steelL); R(x + 10, y + 2, 1, 4, C.steelD); // backpack + antenna
  R(x + 2, y, 6, 3, C.hair); R(x + 1, y + 1, 1, 2, C.hair); R(x + 2, y + 3, 6, 3, C.skin);
  R(x + 2, y + 3, 2, 2, C.gog); R(x + 5, y + 3, 2, 2, C.gog); R(x + 4, y + 3, 1, 1, C.hair);
  R(x + 2, y + 6, 6, 1, C.scarf); R(x + 1, y + 7, 7, 7, C.coat); R(x + 7, y + 8, 1, 3, C.scarf);
  R(x + 2, y + 14, 2, 3 - b, C.boot); R(x + 5, y + 14, 2, 2 + b, C.boot); R(x, y + 9, 1, 3, C.steel); // remote
}
function bill(x, y, w = 22, c = C.bill) { R(x, y, w, 3, c); R(x + 2, y + 1, w - 4, 1, C.billD); }
// timeline: 0-2 hook, 2-6 grab (real), 6-11 slow-mo sensor + reject, 11-14 all together, 14-15 loop back
function speedAt(t) { if (t < 6) return [1, 'REAL SPEED']; if (t < 7.2) return [4, '4x SLOWER']; if (t < 8.3) return [64, '64x SLOWER']; if (t < 10) return [1024, '1024x SLOWER']; if (t < 11) return [1, 'REAL SPEED']; return [1, 'ALL TOGETHER']; }
// "scene time" advances slower when slowed down, so motion really slows
function sceneT(t) { let s = 0, dt = 1 / 120; for (let u = 0; u < t; u += dt) s += dt / speedAt(u)[0] ** 0.5 * (u >= 11 && u < 14 ? 3 : 1); return s; }
const ST = []; for (let i = 0; i <= 15 * 30; i++) ST.push(sceneT(i / 30));
function scene(t) {
  const s = ST[Math.min(ST.length - 1, Math.round(t * 30))];
  R(0, 0, LW, LH, C.bg); for (let y = 0; y < LH; y += 8) R(0, y, LW, 4, C.bg2);
  // ATM body (cutaway)
  R(20, 60, 230, 380, C.steelD); R(24, 64, 222, 372, '#0f1424');
  const open = ease((t - 0.6) / 1.0) * (t < 14 ? 1 : 1 - ease((t - 14) / 0.8));
  R(20 - open * 240, 60, 230, 380, C.steel); R(40 - open * 240, 100, 120, 70, C.glass); R(60 - open * 240, 300, 80, 8, C.belt); // front panel slides away
  // cassettes
  [[34, 300], [34, 360]].forEach(([x, y]) => { R(x, y, 90, 50, C.cass); R(x + 2, y + 2, 86, 6, C.cassD); for (let i = 0; i < 10; i++) bill(x + 6, y + 12 + i * 3.5, 78); });
  // pick roller
  const ang = s * 6; R(132, 296, 16, 16, C.roll); R(139 + Math.cos(ang) * 5, 303 + Math.sin(ang) * 5, 3, 3, C.belt);
  // belt path up to sensor, then to stack
  R(140, 120, 6, 190, C.belt); R(140, 120, 90, 6, C.belt);
  for (let i = 0; i < 9; i++) R(141, 300 - ((s * 30 + i * 22) % 180), 4, 2, '#555');
  // sensor between two rollers
  R(150, 180, 12, 12, C.roll); R(150, 200, 12, 12, C.roll); const dbl = t > 8.6 && t < 10.3;
  R(166, 188 - (dbl ? 4 : 0), 26, 4, dbl ? C.red : C.yel); R(188, 184 - (dbl ? 4 : 0), 6, 12, C.steelL);
  // moving bills: phase by scene time
  const nb = t >= 11 && t < 14 ? 6 : 2;
  for (let k = 0; k < nb; k++) { const ph = ((s * 0.9 + k / nb) % 1); const y = 300 - ph * 180; if (y > 120) { bill(135, y, 4, C.bill); R(135, y, 16, 3, C.bill); } }
  if (t >= 6 && t < 11) { const yy = 214 - clamp((t - 6) / 4.3) * 24; bill(140, yy, 18); if (dbl) bill(140, yy + 3, 18, '#9ad38a'); }
  // reject flipper + bin
  R(196, 300, 48, 50, '#0b0f1a'); R(196, 300, 48, 3, C.red);
  const fl = t > 10.2 && t < 11 ? ease((t - 10.2) / 0.3) : 0; R(170, 230 + fl * 20, 26, 4, C.steelL);
  if (t > 10.3) { const fy = clamp((t - 10.3) / 0.6); bill(200, 240 + fy * 80, 18); }
  // output stack + door
  const stack = Math.floor(clamp((t - 2.5) / 3) * 3 + (t >= 11 ? clamp((t - 11) / 3) * 18 : 0)) * (t < 14 ? 1 : 0);
  for (let i = 0; i < stack; i++) bill(206, 140 - i * 3, 30);
  const door = t > 12.8 && t < 14 ? ease((t - 12.8) / 0.4) : 0; R(244, 100, 6, 60 * (1 - door), C.steelL); if (door) R(250, 100, 20, 60, `rgba(255,240,180,${0.5 * door})`);
  // engineer walks / reacts
  const ex = t < 2 ? 60 : t < 6 ? 60 + (t - 2) * 18 : t < 11 ? 132 : t < 14 ? 110 : 60;
  engineer(ex, t < 6 ? 296 : t < 11 ? 236 : 296, Math.floor(s * 6));
  if (t >= 6 && t < 11) R(146, 236, 22, 2, C.steelD); // ledge
}
function hud(t) {
  const txt = (s, x, y, size, col, al = 'center', st = 0) => { g.font = `900 ${size}px "DejaVu Sans Mono"`; g.textAlign = al; g.textBaseline = 'middle'; if (st) { g.lineWidth = st; g.strokeStyle = '#000'; g.lineJoin = 'miter'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  const box = (x, y, w, h, c, b) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.lineWidth = 8; g.strokeStyle = b; g.strokeRect(x, y, w, h); };
  const [, lab] = speedAt(t);
  box(48, 96, 470, 96, '#000', /SLOWER/.test(lab) ? C.yel : '#fff'); txt(lab, 283, 146, 44, /SLOWER/.test(lab) ? C.yel : '#fff');
  const n = Math.floor(clamp((t - 2.5) / 3) * 3 + (t >= 6 ? 1 : 0) + (t >= 11 ? clamp((t - 11) / 3) * 37 : 0));
  box(W - 400, 96, 352, 96, '#000', '#fff'); txt('BILLS', W - 370, 146, 30, C.yel, 'left'); txt(String(n).padStart(4, '0'), W - 72, 148, 52, '#fff', 'right');
  if (t < 2.2) { const a = ease(t / 0.3); g.save(); g.globalAlpha = a * (1 - ease((t - 1.8) / 0.4)); txt('0.1 mm', W / 2, 820, 200, '#fff', 'center', 30); box(W / 2 - 400, 940, 800, 90, C.yel, '#000'); txt('ONE BILL. THAT THIN.', W / 2, 987, 46, '#000'); g.restore(); }
  [[2.2, 'HOW DOES IT GRAB ONE?'], [6.0, 'HOW DOES IT KNOW?'], [11.0, 'ALL TOGETHER']].forEach(([t0, s]) => { const d = t - t0; if (d < 0 || d > 2) return; g.save(); g.globalAlpha = 1 - ease((d - 1.6) / 0.4); const w = Math.min(1000, s.length * 46 + 80); box(W / 2 - w / 2, 300, w, 110, C.yel, '#000'); txt(s, W / 2, 357, 54, '#000'); g.restore(); });
  if (t > 8.6 && t < 10.3) { box(W - 400, 220, 352, 120, '#000', C.red); txt('0.22 mm', W - 224, 280, 58, C.red); if (Math.floor(t * 6) % 2) txt('DOUBLE!', W / 2, 1180, 110, C.red, 'center', 22); }
  else if (t >= 6 && t <= 10.3) { box(W - 400, 220, 352, 120, '#000', '#fff'); txt('0.11 mm', W - 224, 280, 58, '#fff'); }
  if (t > 10.4 && t < 11.6) { g.save(); g.translate(W / 2, 1180); g.rotate(-0.12); g.scale(1 + 1.2 * (1 - ease((t - 10.4) / 0.15)), 1 + 1.2 * (1 - ease((t - 10.4) / 0.15))); g.lineWidth = 14; g.strokeStyle = C.red; g.strokeRect(-280, -70, 560, 140); txt('REJECTED', 0, 4, 90, C.red); g.restore(); }
  const pr = t < 14 ? t / 14 : 1 - ease((t - 14) / 1); g.fillStyle = '#000'; g.fillRect(80, 1740, W - 160, 36); g.fillStyle = C.yel; g.fillRect(86, 1746, (W - 172) * pr, 24);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, i * 48, W, 4); } // scanlines
}
window.renderFrame = function (t) {
  scene(t); g.imageSmoothingEnabled = false; g.drawImage(lo, 0, 0, LW, LH, 0, 0, W, H); hud(t);
};

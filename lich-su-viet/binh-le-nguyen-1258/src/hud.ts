import * as THREE from 'three';
import { CALLOUTS, COL, GROUPS, HEIGHT, KING_LANDING, PHASES, TEXT, WIDTH } from './battle.config';
import { S, type Sim } from './sim';
import { clamp, h2, lerp, ss } from './util';
import type { View } from './view';
const L = 60, R = 940, TOP = 148, BOT = 1570, UIF = '"Be Vietnam Pro"', MONO = '"JetBrains Mono"', W85 = 'rgba(255,255,255,.88)';
const FONTS = [`800 64px ${UIF}`, `700 30px ${UIF}`, `600 34px ${UIF}`, `500 24px ${UIF}`, `700 26px ${MONO}`, `500 24px ${MONO}`];
export async function loadFonts() { const all = PHASES.map(p => p.title + p.caption).join('') + Object.values(TEXT).join('') + CALLOUTS.map(c => c.text).join('') + 'ỆỬỮỖ0123456789'; await Promise.all(FONTS.map(f => document.fonts.load(f, all))); for (const f of FONTS) if (!document.fonts.check(f, 'ỆỬỮỖ')) throw new Error('font missing: ' + f); }
interface Box { a: number; x: number; y: number; w: number; px: number; py: number; text: string; side: number }
export class Hud {
  c: CanvasRenderingContext2D; private noise: HTMLCanvasElement; private vig: CanvasGradient; private v = new THREE.Vector3(); boxes: Box[] = []; private hdg = 0; private alt = 0; private zoom = 1; private tick = -1; private pos = new Map<string, number>();
  /** every text box drawn in the last frame, for the safe-area check */
  drawn: { s: string; x0: number; x1: number; y0: number; y1: number }[] = [];
  constructor(public canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d')!; this.noise = document.createElement('canvas'); this.noise.width = this.noise.height = 256; const n = this.noise.getContext('2d')!, d = n.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = h2(i, 900) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 8; } n.putImageData(d, 0, 0);
    this.vig = this.c.createRadialGradient(540, 960, 620, 540, 960, 1180); this.vig.addColorStop(0, 'rgba(0,0,0,0)'); this.vig.addColorStop(1, 'rgba(0,0,0,.3)');
  }
  private txt(s: string, x: number, y: number, font: string, col = W85, al: CanvasTextAlign = 'left', sh = true) { const c = this.c; c.font = font; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = col; if (sh) { c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 9; c.shadowOffsetY = 1; } c.fillText(s, x, y); c.shadowBlur = 0; c.shadowOffsetY = 0; const m = c.measureText(s), x0 = x - m.actualBoundingBoxLeft; this.drawn.push({ s, x0, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent }); return m.width; }
  private line(x: number, y: number, x2: number, y2: number, col: string, w = 2) { const c = this.c; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); }
  draw(sim: Sim, view: View, t: number, frame: number) {
    const c = this.c; c.clearRect(0, 0, WIDTH, HEIGHT); this.drawn.length = 0; c.fillStyle = this.vig; c.fillRect(0, 0, WIDTH, HEIGHT);
    let g = c.createLinearGradient(0, 90, 0, 420); g.addColorStop(0, 'rgba(6,10,14,.42)'); g.addColorStop(.7, 'rgba(6,10,14,.28)'); g.addColorStop(1, 'rgba(6,10,14,0)'); c.fillStyle = g; c.fillRect(0, 0, WIDTH, 420); g = c.createLinearGradient(0, 1260, 0, 1640); g.addColorStop(0, 'rgba(6,10,14,0)'); g.addColorStop(.5, 'rgba(6,10,14,.36)'); g.addColorStop(1, 'rgba(6,10,14,.12)'); c.fillStyle = g; c.fillRect(0, 1260, WIDTH, 660);
    const ox = Math.floor(h2(frame, 901) * 256), oy = Math.floor(h2(frame, 902) * 256); for (let y = -oy; y < HEIGHT; y += 256) for (let x = -ox; x < WIDTH; x += 256) c.drawImage(this.noise, x, y); c.fillStyle = 'rgba(255,255,255,.028)'; const sy = (t * 170) % 2200 - 140; c.fillRect(0, sy, WIDTH, 90);
    // top bar
    if (t % 1 < .55) { c.fillStyle = '#ff4338'; c.beginPath(); c.arc(L + 9, TOP + 13, 9, 0, 7); c.fill(); } const s = Math.floor(t + 1e-6), f = Math.floor((t - s) * 30 + .01); this.txt('REC', L + 28, TOP + 23, `700 26px ${MONO}`); this.txt(`T+00:${String(s).padStart(2, '0')}` + (s >= 60 ? '' : ''), L + 96, TOP + 23, `700 26px ${MONO}`); void f;
    if (s >= 60) { /* one minute rolls over */ this.drawn.pop(); c.clearRect(L + 92, TOP - 6, 150, 40); this.shade(L + 92, TOP - 6, 150, 40); this.txt(`T+01:${String(s - 60).padStart(2, '0')}`, L + 96, TOP + 23, `700 26px ${MONO}`); }
    this.txt(TEXT.sim, R, TOP + 22, `700 25px ${UIF}`, W85, 'right');
    const mid = (L + R) / 2, by = TOP + 82, bw = mid - L - 14; [0, 1].forEach(k => { const v = clamp(sim.sc[5 + k]), col = k ? COL.moHud : COL.viHud, x0 = k ? mid + 14 : L; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x0, by, bw, 13); c.fillStyle = col; const w = bw * v; c.fillRect(k ? x0 : x0 + bw - w, by, w, 13); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.strokeRect(x0 - .5, by - .5, bw + 1, 14); const pc = Math.round(v * 100) + '%'; this.txt(TEXT.side[k], k ? R : L, by - 13, `700 28px ${UIF}`, col, k ? 'right' : 'left'); this.txt(pc, k ? x0 : x0 + bw, by - 13, `700 28px ${MONO}`, W85, k ? 'left' : 'right'); });
    this.txt(TEXT.note, mid, by + 43, `500 21px ${UIF}`, 'rgba(255,255,255,.8)', 'center');
    // heading strip, 10 Hz
    const tk = Math.floor(t * 10 + 1e-6); if (tk !== this.tick) { this.tick = tk; this.hdg = view.hdg; this.alt = view.alt; this.zoom = view.zoom; }
    const hy = by + 74; this.txt(`HDG ${String(Math.round(this.hdg) % 360).padStart(3, '0')}°`, L, hy + 22, `700 24px ${MONO}`); this.txt(`ALT ${Math.round(this.alt / 5) * 5} M`, 690, hy + 22, `700 24px ${MONO}`, W85, 'right'); this.txt(`ZOOM ${this.zoom.toFixed(1)}X`, R, hy + 22, `700 24px ${MONO}`, W85, 'right');
    c.save(); c.beginPath(); c.rect(215, hy - 6, 310, 44); c.clip(); for (let d = Math.ceil((view.hdg - 40) / 5) * 5; d <= view.hdg + 40; d += 5) { const x = 370 + (d - view.hdg) * 4.2, a = 1 - Math.abs(d - view.hdg) / 40; this.line(x, hy + 4, x, hy + (d % 15 ? 12 : 20), `rgba(255,255,255,${(.8 * a).toFixed(3)})`); } c.restore(); c.fillStyle = W85; c.beginPath(); c.moveTo(370, hy + 24); c.lineTo(364, hy + 34); c.lineTo(376, hy + 34); c.fill();
    // brackets + reticle
    const bc = 'rgba(255,255,255,.35)', x0 = 40, x1 = 1040, y0 = 420, y1 = 1300, q = 46; for (const [x, y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { this.line(x, y, x + q * a, y, bc); this.line(x, y, x, y + q * b, bc); } const cx = 540, cy = 860; if (t < TEXT.finalAt) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.line(cx + a * 12, cy + b * 12, cx + a * 32, cy + b * 32, bc); c.strokeStyle = bc; c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.stroke(); }
    if (t > 42 && t < 53.4) this.elephants(sim, view, Math.min(ss(42.3, 42.8, t), 1 - ss(53, 53.4, t)));
    this.callouts(sim, view, t);
    // lower third
    let ph = 0; while (ph < PHASES.length - 1 && t >= PHASES[ph + 1].t) ph++; const P = PHASES[ph], u = ph === 0 && t < .4 ? .6 + t : ss(P.t, P.t + .4, t), out = 1 - ss(P.end - .25, P.end, t) * (ph < PHASES.length - 1 ? 1 : 0), al = u * out, dx = (1 - u) * -46; c.globalAlpha = al; const ty = 1462; c.fillStyle = ph === 0 || ph === 2 || ph === 4 ? COL.moHud : COL.viHud; c.fillRect(L + dx, ty - 78, 5, 170);
    this.txt(`${TEXT.phase} 0${ph + 1}/0${PHASES.length}`, L + 24 + dx, ty - 58, `700 26px ${MONO}`, 'rgba(255,255,255,.85)'); let size = 64; c.font = `800 ${size}px ${UIF}`; while (c.measureText(P.title).width > R - L - 26) c.font = `800 ${--size}px ${UIF}`; this.txt(P.title, L + 22 + dx, ty + 14, `800 ${size}px ${UIF}`, '#fff'); c.font = `600 34px ${UIF}`; const rows: string[] = ['']; for (const w of P.caption.split(' ')) { const k = rows.length - 1, n = rows[k] ? rows[k] + ' ' + w : w; if (c.measureText(n).width > R - L - 26) rows.push(w); else rows[k] = n; } rows.forEach((r, i) => this.txt(r, L + 24 + dx, ty + 72 + i * 42 - (rows.length > 1 ? 12 : 0), `600 34px ${UIF}`, 'rgba(255,255,255,.92)')); c.globalAlpha = 1;
    this.txt(TEXT.ai, R, ty - 58, `500 21px ${UIF}`, 'rgba(255,255,255,.72)', 'right');
    if (t > TEXT.finalAt) { const a = ss(TEXT.finalAt, TEXT.finalAt + .6, t); c.globalAlpha = a; c.fillStyle = 'rgba(6,10,14,.46)'; c.fillRect(0, 780, WIDTH, 150); this.line(130, 780, 950, 780, 'rgba(255,255,255,.5)'); this.line(130, 930, 950, 930, 'rgba(255,255,255,.5)'); let z = 62; c.font = `800 ${z}px ${UIF}`; while (c.measureText(TEXT.final).width > 800) c.font = `800 ${--z}px ${UIF}`; this.txt(TEXT.final, 540, 877, `800 ${z}px ${UIF}`, '#fff', 'center'); c.globalAlpha = 1; }
  }
  /** corner marks on every elephant: green while they obey, amber once they turn */
  private elephants(sim: Sim, view: View, al: number) {
    const c = this.c, a = sim.a; c.globalAlpha = al; c.lineWidth = 2.5; for (const i of sim.eles) { if (i === sim.kingI) continue; const v = this.v.set(a.x[i], a.y[i] + 2.6, a.z[i]), d = v.distanceTo(view.cam.position); v.project(view.cam); if (v.z > 1 || Math.abs(v.x) > .93 || v.y > .56 || v.y < -.36) continue; const x = (v.x * .5 + .5) * WIDTH, y = (.5 - v.y * .5) * HEIGHT, r = clamp(4.6 * view.focal / d, 15, 190), q = r * .36, pan = a.st[i] === S.PANIC && a.tm[i] <= 0; c.strokeStyle = pan ? '#FFB938' : COL.viHud; c.beginPath(); for (const [p, s] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(x + p * r, y + s * (r - q)); c.lineTo(x + p * r, y + s * r); c.lineTo(x + p * (r - q), y + s * r); } c.stroke(); } c.globalAlpha = 1;
  }
  private shade(x: number, y: number, w: number, h: number) { const c = this.c; c.fillStyle = 'rgba(6,10,14,.5)'; c.fillRect(x, y, w, h); }
  private callouts(sim: Sim, view: View, t: number) {
    const c = this.c, a = sim.a, B = this.boxes; B.length = 0; c.font = `700 25px ${UIF}`;
    for (const q of CALLOUTS) {
      if (t < q.from || t > q.to || B.length >= 3) continue; let x = KING_LANDING[0] + 48, y = 2, z = KING_LANDING[1] + 14;
      if (q.on !== 'landing') { const k = GROUPS.findIndex(g => g.id === q.on); let i = sim.start[k]; if (q.on === 'voi') i = sim.firstEle; x = a.x[i]; z = a.z[i]; y = a.y[i] + (q.on === 'voi' || q.on === 'vua' ? 6 : 4); if ((q.on === 'vua' && sim.sc[1]) || (q.on === 'le-phu-tran' && sim.sc[7])) { const b = q.on === 'vua' ? 0 : 0; const w = sim.kingWalk(t); x = lerp(x, sim.b.bx[b], w); z = lerp(z, sim.b.bz[b], w); y = 4; if (q.on === 'le-phu-tran') continue; } if (a.st[i] === S.GONE) continue; }
      const v = this.v.set(x, y, z).project(view.cam); if (v.z > 1 || Math.abs(v.x) > .96 || v.y > .55 || v.y < -.4) continue; const px = (v.x * .5 + .5) * WIDTH, py = (.5 - v.y * .5) * HEIGHT, w = c.measureText(q.text).width + 26, al = Math.min(ss(q.from, q.from + .35, t), 1 - ss(q.to - .3, q.to, t)); let bx = clamp(px + 46, L, R - w), by = clamp(py - 120, 440, 1230); if (bx < px - w * .5) by -= 10; B.push({ a: al, x: bx, y: by, w, px, py, text: q.text, side: q.side });
    }
    for (let k = 0; k < 6; k++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j]; if (p.x < q.x + q.w + 10 && q.x < p.x + p.w + 10 && Math.abs(p.y - q.y) < 54) { const d = (54 - Math.abs(p.y - q.y)) / 2 + .5, s = p.y <= q.y ? 1 : -1; p.y -= d * s; q.y += d * s; } }
    for (const b of B) { c.globalAlpha = b.a; const col = b.side ? COL.moHud : COL.viHud, ex = clamp(b.px, b.x, b.x + b.w); this.line(b.px, b.py, ex, b.y + 21, 'rgba(255,255,255,.85)', 2); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(b.px - 9, b.py - 9, 18, 18); c.fillStyle = 'rgba(8,12,16,.72)'; c.fillRect(b.x, b.y - 21, b.w, 42); c.fillStyle = col; c.fillRect(b.x, b.y - 21, 4, 42); this.txt(b.text, b.x + 15, b.y + 9, `700 25px ${UIF}`, '#fff', 'left', false); } c.globalAlpha = 1;
  }
}
void BOT;

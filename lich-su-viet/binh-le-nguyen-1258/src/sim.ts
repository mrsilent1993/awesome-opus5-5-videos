import { FPS, GROUPS, KING_LANDING, SCRIPT, TERRAIN, type Order, type UnitType } from './battle.config';
import { GC, GX, GX0, GZ, GZ0, fx } from './shared';
import { creekAt, height, riverAt, roadX } from './terrain';
import { clamp, h2, lerp, RAD, ss, TAU, wrap } from './util';
export const DT = 1 / FPS;
export const TYPES: UnitType[] = ['viSpear', 'viArcher', 'elephant', 'king', 'hero', 'horseArcher', 'heavyCav', 'foot', 'commander'];
/** agent states; the group orders (MARCH, HOLD, CHARGE ...) apply while the state is FORM */
export const enum S { FORM, ENGAGE, PANIC, ROUT, EMBARK, ABOARD, DEAD, GONE }
const RAD_ = [.55, .55, 3.2, 3.2, 1.3, 1.3, 1.4, .55, 1.4], HP = [1, .8, 40, 1e9, 1e9, 1.3, 2.2, 1, 1e9], WEIGHT = [1, 1, 10, 10, 1, 1.4, 2, 1, 2];
const isHorse = (t: number) => t === 4 || t === 5 || t === 6 || t === 8, isEle = (t: number) => t === 2 || t === 3;
export const NB = 60, NAR = 1500, NP = 3200;
const G = GROUPS.length;
const F = ['x', 'z', 'y', 'vx', 'vz', 'yaw', 'ph', 'gait', 'atk', 'hp', 'st', 'tm', 'cd', 'fall', 'ox', 'oz', 'boat', 'fear'] as const, GF = ['ax', 'az', 'ah', 'av', 'ord', 'mor', 'alive', 'rt'] as const;
const BF = ['bx', 'bz', 'byaw', 'bv', 'bn', 'bgo'] as const, AF = ['ax0', 'ay0', 'az0', 'avx', 'avy', 'avz', 'at0', 'atl', 'akd', 'adn'] as const, PF = ['px', 'py', 'pz', 'pvx', 'pvy', 'pvz', 'page', 'plife', 'psz', 'pkd'] as const;
type Rec<K extends readonly string[]> = Record<K[number], Float32Array>;
/** draw slots for the camera's tracked units */
export const TRACK = ['elephant', 'king', 'hero', 'boat'] as const;

export class Sim {
  N = 0; grp!: Uint16Array; type!: Uint8Array; side!: Uint8Array; idx!: Uint16Array; h!: Float32Array; start!: number[]; cnt!: number[];
  a!: Rec<typeof F>; g!: Rec<typeof GF>; b!: Rec<typeof BF>; ar!: Rec<typeof AF>; p!: Rec<typeof PF>; trk = new Float32Array(16);
  /** scalars: 0 step, 1 king aboard, 2 planks, 3 arrow head, 4 particle head, 5/6 strength now, 7 hero aboard, 8 camera shake */
  sc = new Float64Array(12); tramp = new Uint8Array(GX * GZ); foam = new Float32Array(GX * GZ); base = [1, 1];
  private all: (Float32Array | Float64Array | Uint8Array)[] = []; private snaps = new Map<number, ArrayBufferView[]>();
  private cs = new Int32Array(GX * GZ + 2); private ci!: Int32Array; private cell!: Int32Array; eles: number[] = []; firstEle = 0; kingI = 0; heroI = 0; private lists: number[][] = [[], []];
  constructor(public quality: number) { this.build(); }
  get step() { return this.sc[0]; } get time() { return this.sc[0] * DT; }
  build() {
    const cnt = GROUPS.map(g => g.fixed ? g.count : Math.max(6, Math.round(g.count * this.quality))); let N = 0; this.start = cnt.map(c => { const s = N; N += c; return s; }); this.cnt = cnt; this.N = N;
    const mk = <K extends readonly string[]>(k: K, n: number) => { const o = {} as Record<string, Float32Array>; for (const f of k) this.all.push(o[f] = new Float32Array(n)); return o as Rec<K>; };
    this.all = [this.sc, this.trk, this.tramp, this.foam]; this.a = mk(F, N); this.g = mk(GF, G); this.b = mk(BF, NB); this.ar = mk(AF, NAR); this.p = mk(PF, NP);
    this.grp = new Uint16Array(N); this.type = new Uint8Array(N); this.side = new Uint8Array(N); this.idx = new Uint16Array(N); this.h = new Float32Array(N); this.ci = new Int32Array(N); this.cell = new Int32Array(N);
    const { a, g } = this;
    GROUPS.forEach((c, k) => {
      g.ax[k] = c.at[0]; g.az[k] = c.at[1]; g.ah[k] = c.hdg; g.ord[k] = 0; g.mor[k] = 1; g.alive[k] = cnt[k]; g.rt[k] = 1e9; const ty = TYPES.indexOf(c.type);
      for (let n = 0; n < cnt[k]; n++) {
        const i = this.start[k] + n; this.grp[i] = k; this.type[i] = ty; this.side[i] = c.side; this.idx[i] = n; this.h[i] = h2(i, 1); if (isEle(ty)) this.eles.push(i); else this.lists[c.side].push(i);
        this.slot(k, i, c.orders[0]); this.place(k, i); a.hp[i] = HP[ty]; a.boat[i] = -1; a.ph[i] = this.h[i] * TAU; a.yaw[i] = Math.PI - c.hdg * RAD; a.cd[i] = 1 + h2(i, 5) * 3;
        if (c.id === 'vua') this.kingI = i; if (c.id === 'le-phu-tran') this.heroI = i; if (c.id === 'voi' && n === 12) this.firstEle = i;
      }
    });
    for (let k = 0; k < NB; k++) {
      let x: number, z = 380, yaw = 0; if (k === 0) x = KING_LANDING[0] + 1; else if (k < 40) { x = 42 + (k - 1) * 4.5 + (h2(k, 3) - .5); if (Math.abs(x - KING_LANDING[0] - 1) < 5) x += 178; } else { x = 226 + (k - 40) * 9.5; yaw = Math.PI / 2 - .1; }
      for (z = 360; z < 430 && creekAt(x, z) > (k < 40 ? -5.6 : -3.2); z += .5); this.b.bx[k] = x; this.b.bz[k] = z; this.b.byaw[k] = yaw + (h2(k, 4) - .5) * .35;
    }
    this.p.plife.fill(0); this.ar.at0.fill(-99); this.ar.adn.fill(1); this.strength(); this.base = [this.sc[5], this.sc[6]]; this.sc[5] = this.sc[6] = 1; this.track(1); this.snaps.clear(); this.snap(0);
  }
  // ---------- snapshots ----------
  snap(key: number) { if (!this.snaps.has(key)) this.snaps.set(key, this.all.map(x => x.slice())); }
  restore(key: number) { const s = this.snaps.get(key)!; this.all.forEach((x, i) => (x as Float32Array).set(s[i] as Float32Array)); }
  /** exact state for a step: nearest snapshot at or before it, then re-simulate */
  seek(step: number, marks: number[]) {
    let best = -1; for (const k of this.snaps.keys()) if (k <= step && k > best) best = k;
    if (this.step > step || best > this.step) this.restore(best);
    while (this.step < step) { this.advance(); if (marks.includes(this.step)) this.snap(this.step); }
  }
  // ---------- formations ----------
  private slot(k: number, i: number, o: Order) {
    const c = GROUPS[k], n = this.idx[i], N = this.cnt[k], cols = o.cols ?? c.cols, dx = o.dx ?? c.dx, dz = o.dz ?? c.dz, j1 = h2(i, 21) - .5, j2 = h2(i, 22) - .5; let x: number, z: number;
    if (N === 1) { x = z = 0; } else if (o.form === 'wedge') { let r = 0, s = 0; while (s + 2 * r + 1 <= n) { s += 2 * r + 1; r++; } x = (n - s - r) * dx; z = r * dz; }
    else if (o.form === 'ring') { this.a.ox[i] = n / N * TAU + j1 * .25; this.a.oz[i] = 1 + j2 * .3; return; }
    else if (o.form === 'arc') { const r = Math.floor(n / cols), u = (n % cols) - (Math.min(cols, N - r * cols) - 1) / 2; x = u * dx; z = r * dz - u * u * .06; }
    else { const r = Math.floor(n / cols), m = Math.min(cols, N - r * cols); x = ((n % cols) - (m - 1) / 2) * dx; z = r * dz; }
    const jit = c.type === 'elephant' ? 5 : 1; this.a.ox[i] = x + j1 * dx * .75 * (jit > 1 ? .35 : 1); this.a.oz[i] = z + j2 * dz * .75 * (c.type === 'elephant' ? 1.3 : 1);
  }
  private tx = 0; private tz = 0;
  /** world position of agent i's formation slot */
  private target(k: number, i: number, o: Order) {
    const { a, g } = this, t = this.time;
    if (o.form === 'ring') { const w = a.ox[i] + t * .5, r = a.oz[i]; this.tx = g.ax[k] + Math.cos(w) * 27 * r; this.tz = g.az[k] + Math.sin(w) * 13 * r; return; }
    const H = g.ah[k] * RAD, s = Math.sin(H), c = Math.cos(H), ox = a.ox[i], oz = a.oz[i]; let x = g.ax[k] + ox * c - oz * s, z = g.az[k] + ox * s + oz * c;
    if (o.road) { z = g.az[k] - oz; x = roadX(z) + ox; } this.tx = x; this.tz = z;
  }
  private place(k: number, i: number) { this.target(k, i, GROUPS[k].orders[0]); this.a.x[i] = this.tx; this.a.z[i] = this.tz; this.a.y[i] = height(this.tx, this.tz); }
  // ---------- effects ----------
  puff(kind: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number) { const p = this.p, k = this.sc[4]; this.sc[4] = (k + 1) % NP; p.px[k] = x; p.py[k] = y; p.pz[k] = z; p.pvx[k] = vx; p.pvy[k] = vy; p.pvz[k] = vz; p.page[k] = 0; p.plife[k] = life; p.psz[k] = size; p.pkd[k] = kind; }
  /** kind 0 ordinary arrow, 1 arrow aimed at the elephants' feet */
  shoot(x: number, y: number, z: number, tx: number, tz: number, T: number, kind: number, late = 0) {
    const r = this.ar, k = this.sc[3]; this.sc[3] = (k + 1) % NAR; const ty = Math.max(0, height(tx, tz)) + (kind ? .3 : .8); r.ax0[k] = x; r.ay0[k] = y; r.az0[k] = z; r.avx[k] = (tx - x) / T; r.avz[k] = (tz - z) / T; r.avy[k] = (ty - y) / T + 4.905 * T; r.at0[k] = this.time + late; r.atl[k] = T; r.akd[k] = kind; r.adn[k] = 0;
  }
  private hurt(i: number, d: number) {
    const a = this.a, t = this.type[i]; if (a.st[i] >= S.ABOARD || t === 3 || t === 4 || t === 8) return; a.hp[i] -= d; if (a.hp[i] > 0) return;
    if (t === 2) { a.hp[i] = 5; return; } a.st[i] = S.DEAD; a.tm[i] = 0; const k = this.grp[i]; this.g.alive[k]--; this.g.mor[k] -= 1.1 / this.cnt[k]; for (let n = 0; n < 2; n++) this.puff(0, a.x[i], a.y[i] + .4, a.z[i], (h2(i, n) - .5) * 2, .8, (h2(i, n + 5) - .5) * 2, 2.2, 1.7);
  }
  private strength() { const s = [0, 0], a = this.a; for (let i = 0; i < this.N; i++) { const st = a.st[i], w = WEIGHT[this.type[i]]; s[this.side[i]] += st >= S.DEAD ? 0 : st === S.ROUT || st === S.PANIC || st === S.EMBARK || st === S.ABOARD ? w * (st === S.PANIC ? .2 : .45) : w; } this.sc[5] = s[0] / this.base[0]; this.sc[6] = s[1] / this.base[1]; }
  private track(k: number) { const a = this.a, b = this.b, T = this.trk, e = this.firstEle, put = (n: number, x: number, z: number) => { T[n * 2] = lerp(T[n * 2], x, k); T[n * 2 + 1] = lerp(T[n * 2 + 1], z, k); }; put(0, a.x[e], a.z[e]); put(1, a.x[this.kingI], a.z[this.kingI]); put(2, a.x[this.heroI], a.z[this.heroI]); put(3, b.bx[0], b.bz[0]); }

  // ---------- one fixed step ----------
  advance() {
    const { a, g, N } = this, n0 = this.sc[0], t = n0 * DT; if (n0 === 0) this.track(1);
    // group orders and anchors
    for (let k = 0; k < G; k++) {
      const c = GROUPS[k]; let o = g.ord[k]; while (o + 1 < c.orders.length && c.orders[o + 1].t <= t) { o++; g.ord[k] = o; const q = c.orders[o]; if (q.form || q.cols || q.dx || c.orders[o - 1].form === 'ring') for (let n = 0; n < this.cnt[k]; n++) this.slot(k, this.start[k] + n, q); }
      const q = c.orders[o]; let v = 0; if (q.to) {
        const tx = q.road ? roadX(q.to[1]) : q.to[0], dx = tx - g.ax[k], dz = q.to[1] - g.az[k], d = Math.hypot(dx, dz), sp = q.speed ?? 4; v = Math.min(sp, d / DT);
        if (d > .01) { g.ax[k] += dx / d * v * DT; g.az[k] += dz / d * v * DT; if (q.hdg === undefined && d > 8 && (c.side === 1 || c.type === 'king' || c.type === 'hero' || c.id === 'can-ve') && (c.type !== 'king' || t > 58)) g.ah[k] += wrap((Math.atan2(dx, -dz)) - g.ah[k] * RAD) / RAD * Math.min(1, DT * 3); }
        if (q.hdg !== undefined) g.ah[k] += wrap((q.hdg - g.ah[k]) * RAD) / RAD * DT * 2.5; else if (d < 8 && c.side === 1) g.ah[k] += wrap((180 - g.ah[k]) * RAD) / RAD * DT * 2;
      } g.av[k] = v;
      if (c.side === 0 && c.id !== 'can-ve' && c.count > 1 && c.type !== 'elephant') { const forced = SCRIPT.routFrom + (SCRIPT.routAllBy - SCRIPT.routFrom) * clamp((g.az[k] - 140) / 130) * (.75 + .25 * h2(k, 8)); if (g.rt[k] > 1e8 && t > SCRIPT.routFrom - 1.6 && (g.mor[k] < .3 || t > forced)) g.rt[k] = t; }
    }
    // spatial hash (4 m cells, counting sort)
    const cs = this.cs, ci = this.ci, cell = this.cell; cs.fill(0);
    for (let i = 0; i < N; i++) { const st = a.st[i]; if (st >= S.ABOARD) { cell[i] = -1; continue; } const c = clamp((a.z[i] - GZ0) / GC | 0, 0, GZ - 1) * GX + clamp((a.x[i] - GX0) / GC | 0, 0, GX - 1); cell[i] = c; cs[c + 1]++; }
    for (let c = 1; c <= GX * GZ; c++) cs[c] += cs[c - 1]; cs[GX * GZ + 1] = cs[GX * GZ]; for (let i = N - 1; i >= 0; i--) if (cell[i] >= 0) ci[--cs[cell[i] + 1]] = i;
    // now cs[c + 1] is the start of cell c and cs[c + 2] its end
    const feet = t >= SCRIPT.volleyAt;
    for (let i = 0; i < N; i++) {
      let st = a.st[i]; if (st === S.GONE) continue; const ty = this.type[i], k = this.grp[i], horse = isHorse(ty), ele = isEle(ty), sd = this.side[i], hi = this.h[i];
      if (st === S.DEAD) { a.tm[i] += DT; a.fall[i] = Math.min(1, a.tm[i] / .45); a.vx[i] *= .9; a.vz[i] *= .9; if (a.tm[i] > 1.6) a.y[i] -= DT * .75; if (a.tm[i] > 4) a.st[i] = S.GONE; continue; }
      if (st === S.ABOARD) { const b = a.boat[i]; a.gait[i] = 0; a.x[i] = this.b.bx[b]; a.z[i] = this.b.bz[b]; continue; }
      const c = GROUPS[k], o = c.orders[g.ord[k]], x = a.x[i], z = a.z[i]; let wx = 0, wz = 0, sp = o.speed ?? 3, face = NaN;
      a.cd[i] -= DT;
      if (st === S.FORM && g.rt[k] < t - hi * 1.4) { st = a.st[i] = S.ROUT; }
      if (st === S.FORM && ty === 0 && c.id === 'can-ve' && t > 63.5 + hi * 3 && this.idx[i] < 26) st = a.st[i] = S.EMBARK;
      // ---- wanted velocity
      if (st === S.PANIC) {
        a.tm[i] -= DT; if (a.tm[i] > 0) { a.atk[i] = lerp(a.atk[i], 1, .15); } else { const west = x < 45; let fxx = (hi - .5) * 34 + Math.sin(t * 1.3 + hi * 20) * 9, fz = 60; if (z > 262) { fxx = west ? -60 : 60; fz = z > 330 ? 4 : 34; } if (Math.abs(x) > 250) fz = 50; const l = Math.hypot(fxx, fz); sp = 11; wx = fxx / l * sp; wz = fz / l * sp; }
      } else if (st === S.ROUT || st === S.EMBARK) {
        let gx: number, gz: number; const land = st === S.EMBARK || (hi < .7 && x > -130); sp = 7 + 1.8 * h2(i, 9);
        if (land) {
          gx = 46 + h2(i, 10) * 172; gz = 366 + h2(i, 11) * 9;
          if (t > SCRIPT.boatsFrom - 6 && z > 340) { let best = -1, bd = 1e9; for (let b = 1; b < NB; b++) if (this.b.bn[b] < 8 && !this.b.bgo[b]) { const d = (this.b.bx[b] - x) ** 2 + (this.b.bz[b] - z) ** 2; if (d < bd) { bd = d; best = b; } } if (best > 0) { gx = this.b.bx[best]; gz = this.b.bz[best]; if (bd < 95) { a.st[i] = S.ABOARD; a.boat[i] = best; a.ox[i] = x; a.oz[i] = z; a.cd[i] = t; a.tm[i] = this.b.bn[best]; this.b.bn[best]++; continue; } } else if (z > 355) { gx = -40; gz = 420; } }
        } else { gx = -110 - h2(i, 12) * 260; gz = 700; if (x > 0 && z > 330) { gx = -60; gz = z; } }
        const dx = gx - x, dz = gz - z, d = Math.hypot(dx, dz) + .01, q = Math.min(1, d / 5); wx = dx / d * sp * q; wz = dz / d * sp * q;
        if (d > 6) { const w = Math.sin(t * 1.7 + hi * 40) * 1.5; wx += -wz / sp * w; wz += wx / sp * w * .4; }
      } else {
        this.target(k, i, o); let tx = this.tx, tz = this.tz; const late = t - o.t < h2(i, 7) * .9 && g.ord[k] > 0; if (sd === 1 && z < 66 && tz > z + 8 && tz > -50) { // ride to the ford first, then straight across
          let bx = 0, bh = 0, bd = 1e9; for (const q of TERRAIN.fords) { const d = Math.abs(x - q.x); if (d < bd) { bd = d; bx = q.x; bh = q.half; } } const px = bx + clamp(tx - bx, -bh * .7, bh * .7); if (z < -66 && Math.abs(x - bx) > bh * .75) { tx = px; tz = Math.max(z, -84); } else if (z >= -72) { tx = px + (x - px) * .6; tz = Math.max(Math.min(tz, 74), z + 14); } }
        const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz), mx = Math.max(2.2, sp * 1.4);
        if (!late) { let v = Math.min(mx, d * 1.35); if (d < .35) v = 0; wx = dx / (d + .001) * v; wz = dz / (d + .001) * v; }
        if (ele || ty === 8) { const l = Math.hypot(wx, wz); if (l < .5) { wx = wz = 0; } }
        if (o.state === 'SKIRMISH') { const w = Math.sin(a.ox[i] + t * .5); if (w > .55) { face = Math.PI * 0; if (a.cd[i] < 0 && t < 44) { a.cd[i] = 2.6 + h2(i, n0 & 63) * 2.4; this.aim(i, 125, n0); } a.atk[i] = lerp(a.atk[i], 1, .2); } else a.atk[i] *= .93; }
        else if (o.state === 'VOLLEY') {
          if (sd === 0) { if (a.cd[i] < 0 && t > 27.5) { a.cd[i] = 3 + h2(i, n0 & 31) * 2.2; this.aim(i, 150, n0); a.atk[i] = 1; } else a.atk[i] = lerp(a.atk[i], a.cd[i] < 1 ? 1 : .2, .08); }
          else { const T0 = SCRIPT.volleyAt + hi * .28; a.atk[i] = lerp(a.atk[i], t > SCRIPT.volleyAt - 1.7 && t < T0 ? 1 : .15, .12); if (t >= T0 && t - DT < T0 && ty === 5) this.feet(i); if (t > 47 && a.cd[i] < 0) { a.cd[i] = 1.6 + hi; this.aim(i, 130, n0); } }
        } else if (o.state === 'PURSUE' && ty === 5 && z > 318 && t > 62) { if (a.cd[i] < 0) { a.cd[i] = 1.3 + h2(i, n0 & 31) * 2; this.atBoats(i, n0); } a.atk[i] = lerp(a.atk[i], .9, .1); }
        else if (o.state === 'PURSUE' && ty === 5 && a.cd[i] < 0) { a.cd[i] = 2.4 + hi * 3; this.aim(i, 70, n0); }
        else a.atk[i] *= .92;
        if (o.state === 'CHARGE' && !ele) a.atk[i] = lerp(a.atk[i], ty === 6 || ty === 8 ? 1 : .8, .05);
      }
      // ---- neighbours: separation + enemies
      const cc = cell[i], R = RAD_[ty]; let sx = 0, sz = 0, foe = -1, fd = 1e9, avx = 0, avz = 0, an = 0; const reach = ele ? 5.5 : horse ? 3.4 : 2.7;
      for (let dz = -1; dz <= 1; dz++) { const r0 = cc + dz * GX; if (r0 < 1 || r0 >= GX * GZ - 1) continue; for (let q = cs[r0], e = cs[r0 + 3]; q < e; q++) {
        const j = ci[q]; if (j === i) continue; const ddx = x - a.x[j], ddz = z - a.z[j], d2 = ddx * ddx + ddz * ddz, rr = R + RAD_[this.type[j]];
        if (this.side[j] !== sd) { if (d2 < fd) { fd = d2; foe = j; } } else if (d2 < 12 && !ele) { avx += a.vx[j]; avz += a.vz[j]; an++; }
        if (d2 < rr * rr * 1.5 && !ele) { const d = Math.sqrt(d2) + .01, w = (rr * 1.22 - d) / rr; if (w > 0) { sx += ddx / d * w; sz += ddz / d * w; } }
      } }
      if (an > 1 && st !== S.ROUT && o.state !== 'SKIRMISH' && Math.hypot(wx, wz) > 1) { wx += (avx / an - a.vx[i]) * .12; wz += (avz / an - a.vz[i]) * .12; }
      const spd = Math.max(2.4, Math.hypot(wx, wz)); wx += sx * spd * 1.1; wz += sz * spd * 1.1;
      if (foe >= 0 && fd < (reach + RAD_[this.type[foe]] * .6) ** 2 && st !== S.PANIC) {
        if (st === S.FORM) { const e = isEle(this.type[foe]); const slow = o.state === 'PURSUE' ? .8 : .22; if (!ele && !e) { wx *= slow; wz *= slow; } face = Math.atan2(a.x[foe] - x, a.z[foe] - z); a.atk[i] = lerp(a.atk[i], 1, .25); }
        if (st === S.FORM) this.hurt(foe, DT * (ele ? 3.2 : ty === 6 ? .55 : horse ? .38 : .3) * (sd === 1 && a.st[foe] === S.ROUT ? .55 : 1) * (.4 + 1.2 * h2(i, n0)) * (this.type[foe] === 2 ? .1 : 1));
      }
      // ---- elephants: frighten horses, trample whoever is in the way when they panic
      if (!ele) for (let e = 0; e < this.eles.length; e++) {
        const j = this.eles[e], ddx = x - a.x[j], ddz = z - a.z[j], d2 = ddx * ddx + ddz * ddz; if (d2 > 625) continue; const d = Math.sqrt(d2) + .01, pan = a.st[j] === S.PANIC && a.tm[j] <= 0;
        if (horse && sd === 1 && d < 20 && !(pan && z < a.z[j])) { const f = (1 - d / 20) * (hi < .3 && d > 5 ? 2 : 15); wx += ddx / d * f; wz += ddz / d * f; a.fear[i] = 1; }
        if (pan && sd === 0) { g.mor[k] -= DT * 1.2 / this.cnt[k]; const ahead = ddx * a.vx[j] + ddz * a.vz[j]; if (d < 11 && ahead > -8) { const f = (1 - d / 11) * 17; wx += ddx / d * f; wz += ddz / d * f * .7; } if (d < 3.4) { a.x[i] += ddx / d * .16; a.z[i] += ddz / d * .16; if (ty !== 4) this.hurt(i, DT * 1.1); } }
        else if (d < 4.2) { wx += ddx / d * 5; wz += ddz / d * 5; }
      } else if (ty === 2 || ty === 3) { for (let e = 0; e < this.eles.length; e++) { const j = this.eles[e]; if (j === i) continue; const ddx = x - a.x[j], ddz = z - a.z[j], d = Math.hypot(ddx, ddz) + .01, rr = j === this.kingI ? 34 : 8.5; if (d < rr && ty === 2) { const f = (1 - d / rr) * 8; wx += ddx / d * f; wz += ddz / d * f; } } }
      if (a.st[i] === S.DEAD) continue; if (ele && st === S.FORM && Math.hypot(wx, wz) < 1.6) wx = wz = 0;
      // ---- terrain: fords, mud, deep water
      const hh = height(x, z), dr = riverAt(x, z), wet = hh < -.05; let f = 1; if (wet) f = ele ? .7 : horse ? .95 : .35; else if (hh < .7 && dr < 90) f = ele ? .8 : horse ? .9 : .6;
      if (dr < 74 && creekAt(x, z) > 20) { let bx = 0, bh = 0, bd = 1e9; for (const q of TERRAIN.fords) { const d = Math.abs(x - q.x); if (d < bd) { bd = d; bx = q.x; bh = q.half; } } const over = Math.abs(x - bx) - bh * .78; if (over > 0) wx += Math.sign(bx - x) * Math.min(9, over); }
      const acc = ele ? (st === S.PANIC || (ty === 3 && t > 58) ? 3.2 : 1.6) : horse ? 3.4 : 5.2, m = Math.min(1, DT * acc * (sp > 25 ? 3 : 1)); a.vx[i] += (wx * f - a.vx[i]) * m; a.vz[i] += (wz * f - a.vz[i]) * m;
      let vx = a.vx[i], vz = a.vz[i], v = Math.hypot(vx, vz);
      if (ele && v > .05) { const w = Math.atan2(vx, vz), dy = wrap(w - a.yaw[i]), mt = (st === S.PANIC ? 3.4 : 1.4) * DT; a.yaw[i] += clamp(dy, -mt, mt); const al = Math.max(.12, Math.cos(wrap(w - a.yaw[i]))); vx = Math.sin(a.yaw[i]) * v * al; vz = Math.cos(a.yaw[i]) * v * al; v *= al; a.vx[i] = lerp(a.vx[i], vx, .3); a.vz[i] = lerp(a.vz[i], vz, .3); }
      if (ele && st === S.FORM && v < .7) a.yaw[i] += clamp(wrap(Math.PI - g.ah[k] * RAD + (hi - .5) * .3 - a.yaw[i]), -.8 * DT, .8 * DT);
      let nx = x + vx * DT, nz = z + vz * DT; const bad = (px: number, pz: number) => creekAt(px, pz) < 1.2 || height(px, pz) < -1.35;
      if (bad(nx, nz)) { if (!bad(nx, z)) nz = z; else if (!bad(x, nz)) nx = x; else if (!bad(x, z)) { nx = x; nz = z; } a.vx[i] = (nx - x) / DT; a.vz[i] = (nz - z) / DT; v = Math.hypot(a.vx[i], a.vz[i]); }
      a.x[i] += nx - x; a.z[i] += nz - z; const gy = height(a.x[i], a.z[i]); a.y[i] = Math.max(gy, horse ? -.75 : ele ? -1 : -.5);
      if (!ele) { let w = v > .7 ? Math.atan2(a.vx[i], a.vz[i]) : NaN; if (!isNaN(face)) w = face; else if (isNaN(w)) w = Math.PI - g.ah[k] * RAD + (h2(i, 31) - .5) * .5; if (a.fear[i] > .3 && horse) w += Math.sin(t * 7 + hi * 30) * .5 * a.fear[i]; a.yaw[i] += clamp(wrap(w - a.yaw[i]), -7 * DT, 7 * DT); }
      a.fear[i] *= .95; a.ph[i] += v * DT * (ele ? 1.15 : horse ? (v > 6 ? 1.55 : 2.0) : 2.7); a.gait[i] = lerp(a.gait[i], ele ? Math.min(.42, v * .13) : horse ? Math.min(.72, v * .13) : Math.min(.75, v * .24), .2); if (st === S.PANIC && a.tm[i] <= 0) a.atk[i] = lerp(a.atk[i], .9, .1); if (st === S.ROUT) a.atk[i] *= .9; if (ele && st !== S.PANIC) a.atk[i] = lerp(a.atk[i], o.state === 'CHARGE' ? .55 + .4 * Math.sin(t * 2 + hi * 9) : 0, .06);
      // ---- traces and particles
      const e = h2(i, n0 + 77); if (v > .8) {
        const cl = clamp((a.z[i] - GZ0) / GC | 0, 0, GZ - 1) * GX + clamp((a.x[i] - GX0) / GC | 0, 0, GX - 1);
        if (wet) { this.foam[cl] = Math.min(1, this.foam[cl] + v * (ele ? .06 : horse ? .035 : .015)); if (e < v * (horse ? .028 : .008)) for (let q = 0; q < 2; q++) this.puff(1, a.x[i] + (h2(i, q) - .5), .1, a.z[i], a.vx[i] * .35 + (h2(i, n0 + q) - .5) * 4, 2.5 + e * 60, a.vz[i] * .35 + (h2(i, n0 + q + 9) - .5) * 4, .75, .55); }
        else { if (((n0 + i) & 7) === 0) this.tramp[cl] = Math.min(255, this.tramp[cl] + (ele ? (st === S.PANIC ? 70 : 34) : horse ? 9 : 4)); const near = sp > 25 ? 0 : 1; if (near && gy > .7 && e < v * (ele ? .035 : horse ? .009 : .0014) * ss(16, 24, t)) this.puff(0, a.x[i], gy + .3, a.z[i], a.vx[i] * .18 + .5, .5 + e * 4, a.vz[i] * .18, 3 + hi * 2, ele ? 2.8 : horse ? 1.9 : 1.1); if (ele && st === S.PANIC && e > .8) this.puff(3, a.x[i] + (e - .9) * 14, gy + .4, a.z[i], (e - .9) * 30, 3, a.vz[i] * .3, 1, .25); }
      }
      if ((c.torch ?? 0) > h2(i, 41) && t < 17 && e < .05) this.puff(2, x + .5, a.y[i] + 3.4, z, .4, 1.1, .2, 2.6, .8);
    }
    this.boats(t); this.arrows(t, n0); if (feet) for (const i of this.eles) if (this.type[i] === 2 && a.st[i] !== S.PANIC && t > SCRIPT.allElephantsHitBy) this.spook(i);
    const p = this.p; for (let k = 0; k < NP; k++) if (p.plife[k] > 0) { p.page[k] += DT; if (p.page[k] > p.plife[k]) { p.plife[k] = 0; continue; } p.px[k] += p.pvx[k] * DT; p.py[k] += p.pvy[k] * DT; p.pz[k] += p.pvz[k] * DT; if (p.pkd[k] === 1 || p.pkd[k] === 3) p.pvy[k] -= 9.8 * DT; else { p.pvx[k] = lerp(p.pvx[k], .9, .03); p.pvz[k] = lerp(p.pvz[k], .3, .03); p.pvy[k] *= .975; } }
    for (let c = 0; c < this.foam.length; c++) if (this.foam[c] > 0) this.foam[c] = this.foam[c] < .01 ? 0 : this.foam[c] * .962;
    // king boards, planks go up
    if (!this.sc[1] && ((t > SCRIPT.planksUp - 1 && Math.hypot(a.x[this.kingI] - KING_LANDING[0], a.z[this.kingI] - KING_LANDING[1]) < 9) || t > SCRIPT.kingSails)) this.sc[1] = t; /* the moment the king steps down */ if (!this.sc[7] && t > SCRIPT.kingSails - .5) this.sc[7] = 1; if (this.sc[1] && t > this.sc[1] + 1.1) this.sc[2] = Math.min(1, this.sc[2] + DT * 1.3);
    this.track(.16); if ((n0 & 3) === 0) this.strength(); this.sc[0]++;
  }
  private spook(i: number) { const a = this.a; a.st[i] = S.PANIC; a.tm[i] = i === this.firstEle ? .5 : .5 + 2 * h2(i, 51); }
  private aim(i: number, range: number, n: number) {
    const L = this.lists[1 - this.side[i]], a = this.a; let best = -1, bd = range * range; for (let q = 0; q < 16; q++) { const j = L[Math.floor(h2(i + q * 5003, n) * L.length)]; if (a.st[j] >= S.ABOARD) continue; const d = (a.x[j] - a.x[i]) ** 2 + (a.z[j] - a.z[i]) ** 2; if (d < bd) { bd = d; best = j; } }
    if (best < 0) { a.cd[i] = Math.min(a.cd[i], .5); return; } const T = Math.sqrt(bd) / 52 + .25, e = h2(i, n + 3) - .5, f = h2(i, n + 4) - .5; this.shoot(a.x[i], a.y[i] + 2.2, a.z[i], a.x[best] + a.vx[best] * T + e * 3, a.z[best] + a.vz[best] * T + f * 3, T, 0);
  }
  private feet(i: number) { const a = this.a; let best = this.eles[0], bd = 1e9; for (const j of this.eles) { if (this.type[j] !== 2) continue; const d = ((a.x[j] - a.x[i]) ** 2 + (a.z[j] - a.z[i]) ** 2) * (.25 + 1.5 * h2(i, j)); if (d < bd) { bd = d; best = j; } } for (let q = 0; q < 2; q++) this.shoot(a.x[i], a.y[i] + 2.4, a.z[i], a.x[best] + (h2(i, 61 + q) - .5) * 6, a.z[best] - 1 + (h2(i, 63 + q) - .5) * 6, SCRIPT.volleyFlight + h2(i, 65) * .25, 1, q * .22); }
  /** the king on foot from his elephant to the boat: 0 at the elephant, 1 aboard */
  kingWalk(t: number) { return this.sc[1] ? Math.min(1, Math.max(0, (t - this.sc[1]) / 1.6)) : 0; }
  private atBoats(i: number, n: number) { const a = this.a, b = this.b, king = h2(i, n) < .4 && this.sc[1] > 0, k = king ? 0 : 1 + Math.floor(h2(i, n + 1) * 39); const T = 1 + Math.hypot(b.bx[k] - a.x[i], b.bz[k] - a.z[i]) / 85; if (T > 3) return; this.shoot(a.x[i], a.y[i] + 2.4, a.z[i], b.bx[k] + Math.sin(b.byaw[k]) * b.bv[k] * T + (h2(i, n + 2) - .5) * 10, b.bz[k] + Math.cos(b.byaw[k]) * b.bv[k] * T + (h2(i, n + 3) - .5) * 9, T, 0); }
  private arrows(t: number, n0: number) {
    const r = this.ar, a = this.a, cs = this.cs, ci = this.ci;
    for (let k = 0; k < NAR; k++) if (!r.adn[k] && t >= r.at0[k] + r.atl[k]) {
      r.adn[k] = 1; const x = r.ax0[k] + r.avx[k] * r.atl[k], z = r.az0[k] + r.avz[k] * r.atl[k];
      if (r.akd[k] === 1) { for (const i of this.eles) if (this.type[i] === 2 && i !== this.firstEle && a.st[i] !== S.PANIC && (a.x[i] - x) ** 2 + (a.z[i] - z) ** 2 < 14 && h2(i, k) < .3) this.spook(i); if (h2(k, 3) < .2) this.puff(0, x, 1.9, z, 0, .7, 0, 1.6, .9); continue; }
      if (height(x, z) < 0) { this.puff(1, x, .1, z, 0, 2.6, 0, .5, .4); continue; }
      const cx = (x - GX0) / GC | 0, cz = (z - GZ0) / GC | 0; if (cx < 1 || cz < 1 || cx > GX - 2 || cz > GZ - 2) continue; const c = cz * GX + cx, from = r.avz[k] > 0 ? 0 : 1; for (let q = cs[c + 1]; q < this.N && this.cell[ci[q]] === c; q++) { const i = ci[q]; if (this.side[i] === from && (a.x[i] - x) ** 2 + (a.z[i] - z) ** 2 < (from ? 6 : 2.2)) { this.hurt(i, (from ? 2.6 : this.type[i] === 0 && a.st[i] === S.FORM ? .35 : .8) * h2(i, n0 + k)); break; } }
    }
  }
  private boats(t: number) {
    const b = this.b, C = TERRAIN.creek;
    for (let k = 0; k < NB; k++) {
      const go = k === 0 ? SCRIPT.kingSails : k < 4 ? SCRIPT.kingSails + .3 * k : lerp(SCRIPT.boatsFrom, SCRIPT.boatsAllBy, h2(k, 71)); if (!b.bgo[k] && t > go && (k === 0 || b.bn[k] >= (t > 67 ? 1 : 3))) b.bgo[k] = 1; if (!b.bgo[k]) continue;
      const x = b.bx[k], z = b.bz[k]; let bi = 0, bu = 0, bd = 1e9; for (let i = 0; i < C.length - 1; i++) { const dx = C[i + 1][0] - C[i][0], dz = C[i + 1][1] - C[i][1], u = clamp(((x - C[i][0]) * dx + (z - C[i][1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - C[i][0] - dx * u, z - C[i][1] - dz * u); if (d < bd) { bd = d; bi = i; bu = u; } }
      let rest = 17; let i = bi, u = bu; while (i < C.length - 1) { const L = Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1]), left = (1 - u) * L; if (left >= rest) { u += rest / L; break; } rest -= left; i++; u = 0; } if (i >= C.length - 1) { i = C.length - 2; u = 1; }
      const dx = C[i + 1][0] - C[i][0], dz = C[i + 1][1] - C[i][1], L = Math.hypot(dx, dz), lane = k === 0 ? 0 : (h2(k, 72) - .5) * 17; let wx = C[i][0] + dx * u - dz / L * lane - x, wz = C[i][1] + dz * u + dx / L * lane - z; const l = Math.hypot(wx, wz) + .01; wx /= l; wz /= l;
      let slow = 1; for (let j = 0; j < NB; j++) if (j !== k) { const ex = x - b.bx[j], ez = z - b.bz[j], d = Math.hypot(ex, ez) + .01; if (d < 8) { const f = (1 - d / 8) * (k === 0 ? .5 : 1.3); wx += ex / d * f; wz += ez / d * f; if (ex * wx + ez * wz < 0 && k) slow = .7; } }
      const mt = 1.15 * DT, w = clamp(wrap(Math.atan2(wx, wz) - b.byaw[k]), -mt, mt); b.byaw[k] += w; b.bv[k] = lerp(b.bv[k], (k === 0 ? 7 : 4.6 + 1.8 * h2(k, 73)) * slow, DT * .9); b.bx[k] += Math.sin(b.byaw[k]) * b.bv[k] * DT; b.bz[k] += Math.cos(b.byaw[k]) * b.bv[k] * DT;
      const cl = clamp((b.bz[k] - GZ0) / GC | 0, 0, GZ - 1) * GX + clamp((b.bx[k] - GX0) / GC | 0, 0, GX - 1); this.foam[cl] = Math.min(.55, this.foam[cl] + b.bv[k] * .008);
    }
  }
  /** copies the traces into the texture the shaders read; torch light is splatted by the renderer */
  writeFx() { for (let c = 0; c < this.tramp.length; c++) { fx[c * 4] = this.tramp[c]; fx[c * 4 + 1] = this.foam[c] * 255; fx[c * 4 + 2] = 0; } }
}

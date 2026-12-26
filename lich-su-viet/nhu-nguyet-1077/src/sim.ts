import { CATS, FPS, GROUPS, SCRIPT, SHOTS, TENTS, TERRAIN, VEHICLES, type Order, type UnitType } from './battle.config';
import { GC, GX, GX0, GZ, GZ0, fx } from './shared';
import { height, rel, riverZ, roadX } from './terrain';
import { clamp, h2, lerp, RAD, ss, TAU, wrap } from './util';
import { blockedRow, bridgeUp, land, onBridge, pose, type Pose } from './vehicles';
export const DT = 1 / FPS;
export const TYPES: UnitType[] = ['viSpear', 'viArcher', 'general', 'foot', 'heavyCav', 'commander'];
/** agent states; the group orders apply while the state is FORM */
export const enum S { FORM, RIDE, DEAD, GONE }
const RAD_ = [.55, .55, .6, .55, 1.4, 1.4], WEIGHT = [1, 1, 1, 1, 2, 1];
const isHorse = (t: number) => t > 3;
export const NAR = 1500, NP = 3200;
const G = GROUPS.length;
const F = ['x', 'z', 'y', 'vx', 'vz', 'yaw', 'ph', 'gait', 'atk', 'st', 'tm', 'cd', 'fall', 'ox', 'oz', 'hop'] as const, GF = ['ax', 'az', 'ah', 'ord', 'alive'] as const;
const AF = ['ax0', 'ay0', 'az0', 'avx', 'avy', 'avz', 'at0', 'atl', 'akd', 'adn'] as const, PF = ['px', 'py', 'pz', 'pvx', 'pvy', 'pvz', 'page', 'plife', 'psz', 'pkd'] as const;
type Rec<K extends readonly string[]> = Record<K[number], Float32Array>;
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, roll: 0, v: 0, shown: false }, POSES = VEHICLES.map(() => ({ ...P0 }));
/** where a stone is aimed, and when it lands */
export const shotAt = (n: number) => { const [t, c, x, z] = SHOTS[n]; if (!Number.isNaN(x)) return { x, z: z + riverZ(x), T: 2 }; const p = pose(z, t + 2, { ...P0 }); return { x: p.x, z: p.z, T: 2 }; };

export class Sim {
  N = 0; grp!: Uint16Array; type!: Uint8Array; side!: Uint8Array; idx!: Uint16Array; h!: Float32Array; start!: number[]; cnt!: number[]; private due!: Float32Array; private veh!: Int16Array; private seat!: Uint16Array; private off!: Float32Array;
  a!: Rec<typeof F>; g!: Rec<typeof GF>; ar!: Rec<typeof AF>; p!: Rec<typeof PF>;
  /** scalars: 0 step, 3 arrow head, 4 particle head, 5/6 strength now */
  sc = new Float64Array(8); tramp = new Uint8Array(GX * GZ); foam = new Float32Array(GX * GZ); base = [1, 1];
  private all: (Float32Array | Float64Array | Uint8Array)[] = []; private snaps = new Map<number, ArrayBufferView[]>();
  private cs = new Int32Array(GX * GZ + 2); private ci!: Int32Array; private cell!: Int32Array; private lists: number[][] = [[], []];
  constructor(public quality: number) { this.build(); }
  get step() { return this.sc[0]; } get time() { return this.sc[0] * DT; }
  build() {
    const cnt = GROUPS.map(g => g.fixed ? g.count : Math.max(6, Math.round(g.count * this.quality))); let N = 0; this.start = cnt.map(c => { const s = N; N += c; return s; }); this.cnt = cnt; this.N = N;
    const mk = <K extends readonly string[]>(k: K, n: number) => { const o = {} as Record<string, Float32Array>; for (const f of k) this.all.push(o[f] = new Float32Array(n)); return o as Rec<K>; };
    this.all = [this.sc, this.tramp, this.foam]; this.a = mk(F, N); this.g = mk(GF, G); this.ar = mk(AF, NAR); this.p = mk(PF, NP);
    this.grp = new Uint16Array(N); this.type = new Uint8Array(N); this.side = new Uint8Array(N); this.idx = new Uint16Array(N); this.h = new Float32Array(N); this.ci = new Int32Array(N); this.cell = new Int32Array(N); this.due = new Float32Array(N).fill(1e9); this.veh = new Int16Array(N).fill(-1); this.seat = new Uint16Array(N); this.off = new Float32Array(N);
    const { a, g } = this;
    GROUPS.forEach((c, k) => {
      g.ax[k] = c.at[0]; g.az[k] = c.at[1]; g.ah[k] = c.hdg; g.alive[k] = cnt[k]; const ty = TYPES.indexOf(c.type);
      for (let n = 0; n < cnt[k]; n++) {
        const i = this.start[k] + n; this.grp[i] = k; this.type[i] = ty; this.side[i] = c.side; this.idx[i] = n; this.h[i] = h2(i, 1); this.lists[c.side].push(i);
        let u = h2(i, 60); for (const [t0, t1, f] of c.doom ?? []) { if (u < f) { this.due[i] = lerp(t0, t1, h2(i, 61)); break; } u -= f; }
        if (c.ride) { const v = c.ride.first + n % c.ride.n; this.veh[i] = v; this.seat[i] = c.type === 'general' ? 999 : Math.floor(n / c.ride.n); this.off[i] = land(v) + .1 + h2(i, 62) * (VEHICLES[v].kind ? 1.3 : .9); }
        this.slot(k, i, c.orders[0]); this.target(k, i, c.orders[0]); a.x[i] = this.tx; a.z[i] = this.tz; a.y[i] = height(this.tx, this.tz); a.ph[i] = this.h[i] * TAU; a.yaw[i] = Math.PI - c.hdg * RAD; a.cd[i] = h2(i, 5) * 3; a.hop[i] = 9;
      }
    });
    for (const q of TENTS) for (let n = 0; n < 9; n++) { const c = this.cellOf(q.x + (n % 3 - 1) * 5, q.z + (Math.floor(n / 3) - 1) * 5); this.tramp[c] = 90 + h2(c, 3) * 80; }
    this.p.plife.fill(0); this.ar.at0.fill(-99); this.ar.adn.fill(1); this.strength(); this.base = [this.sc[5], this.sc[6]]; this.sc[5] = this.sc[6] = 1; this.snaps.clear(); this.snap(0);
  }
  private cellOf(x: number, z: number) { return clamp((z - GZ0) / GC | 0, 0, GZ - 1) * GX + clamp((x - GX0) / GC | 0, 0, GX - 1); }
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
    const c = GROUPS[k], n = this.idx[i], N = this.cnt[k], cols = o.cols ?? c.cols, dx = o.dx ?? c.dx, dz = o.dz ?? c.dz; if (N === 1) { this.a.ox[i] = this.a.oz[i] = 0; return; }
    const r = Math.floor(n / cols), m = Math.min(cols, N - r * cols); this.a.ox[i] = ((n % cols) - (m - 1) / 2) * dx + (h2(i, 21) - .5) * dx * .75; this.a.oz[i] = r * dz + (h2(i, 22) - .5) * dz * .75;
  }
  private tx = 0; private tz = 0;
  /** world position of agent i's formation slot */
  private target(k: number, i: number, o: Order) {
    const { a, g } = this, H = g.ah[k] * RAD, s = Math.sin(H), c = Math.cos(H), ox = a.ox[i], oz = a.oz[i]; let x = g.ax[k] + ox * c - oz * s, z = g.az[k] + ox * s + oz * c;
    if (o.road) { z = g.az[k] - oz; x = roadX(z) + ox; } if (GROUPS[k].bank || o.bank) z += riverZ(x); this.tx = x; this.tz = z;
  }
  // ---------- effects ----------
  /** kinds: 0 dust, 1 water, 2 smoke, 3 splinters */
  puff(kind: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number) { const p = this.p, k = this.sc[4]; this.sc[4] = (k + 1) % NP; p.px[k] = x; p.py[k] = y; p.pz[k] = z; p.pvx[k] = vx; p.pvy[k] = vy; p.pvz[k] = vz; p.page[k] = 0; p.plife[k] = life; p.psz[k] = size; p.pkd[k] = kind; }
  /** kind 0 arrow, 2 stone */
  shoot(x: number, y: number, z: number, tx: number, tz: number, T: number, kind: number) {
    const r = this.ar, k = this.sc[3]; this.sc[3] = (k + 1) % NAR; const ty = Math.max(0, height(tx, tz)) + (kind ? 0 : .8); r.ax0[k] = x; r.ay0[k] = y; r.az0[k] = z; r.avx[k] = (tx - x) / T; r.avz[k] = (tz - z) / T; r.avy[k] = (ty - y) / T + 4.905 * T; r.at0[k] = this.time; r.atl[k] = T; r.akd[k] = kind; r.adn[k] = 0;
  }
  private kill(i: number) { const a = this.a; a.st[i] = S.DEAD; a.tm[i] = 0; this.g.alive[this.grp[i]]--; for (let n = 0; n < 2; n++) this.puff(0, a.x[i], a.y[i] + .4, a.z[i], (h2(i, n) - .5) * 2, .8, (h2(i, n + 5) - .5) * 2, 2, 1.6); }
  private strength() { const s = [0, 0], a = this.a; for (let i = 0; i < this.N; i++) if (a.st[i] < S.DEAD) s[this.side[i]] += WEIGHT[this.type[i]]; this.sc[5] = s[0] / this.base[0]; this.sc[6] = s[1] / this.base[1]; }

  // ---------- one fixed step ----------
  advance() {
    const { a, g, N } = this, n0 = this.sc[0], t = n0 * DT, up = bridgeUp(t); for (let v = 0; v < VEHICLES.length; v++) pose(v, t, POSES[v]);
    for (let k = 0; k < G; k++) {
      const c = GROUPS[k]; let o = g.ord[k]; while (o + 1 < c.orders.length && c.orders[o + 1].t <= t) { o++; g.ord[k] = o; const q = c.orders[o]; if (q.jump) { g.ax[k] = q.jump[0]; g.az[k] = q.jump[1]; g.ah[k] = q.hdg ?? c.hdg; } for (let n = 0; n < this.cnt[k]; n++) this.slot(k, this.start[k] + n, q); }
      const q = c.orders[o]; if (q.to) { const tx = q.road ? roadX(q.to[1]) : q.to[0], dx = tx - g.ax[k], dz = q.to[1] - g.az[k], d = Math.hypot(dx, dz), v = Math.min(q.speed ?? 4, d / DT); if (d > .01) { g.ax[k] += dx / d * v * DT; g.az[k] += dz / d * v * DT; } }
      g.ah[k] += wrap(((q.hdg ?? c.hdg) - g.ah[k]) * RAD) / RAD * DT * 2.5;
    }
    // spatial hash (4 m cells, counting sort)
    const cs = this.cs, ci = this.ci, cell = this.cell; cs.fill(0);
    for (let i = 0; i < N; i++) { if (a.st[i] === S.GONE || a.st[i] === S.RIDE) { cell[i] = -1; continue; } const c = this.cellOf(a.x[i], a.z[i]); cell[i] = c; cs[c + 1]++; }
    for (let c = 1; c <= GX * GZ; c++) cs[c] += cs[c - 1]; cs[GX * GZ + 1] = cs[GX * GZ]; for (let i = N - 1; i >= 0; i--) if (cell[i] >= 0) ci[--cs[cell[i] + 1]] = i;
    // now cs[c + 1] is the start of cell c and cs[c + 2] its end
    for (let i = 0; i < N; i++) {
      let st = a.st[i]; if (st === S.GONE) continue; const ty = this.type[i], k = this.grp[i], horse = isHorse(ty), sd = this.side[i], hi = this.h[i], c = GROUPS[k], o = c.orders[g.ord[k]];
      if (st === S.DEAD) { a.tm[i] += DT; a.fall[i] = Math.min(1, a.tm[i] / .45); a.gait[i] *= .8; if (a.tm[i] > 1.6) a.y[i] -= DT * .75; if (a.tm[i] > 4) a.st[i] = S.GONE; continue; }
      // ---- aboard
      const v = this.veh[i]; if (v >= 0 && t >= c.ride!.from && t < this.off[i]) {
        const q = POSES[v], n = this.seat[i], raft = VEHICLES[v].kind === 1, lx = n === 999 ? 0 : raft ? (n % 9 - 4) * 1.5 + (hi - .5) * .5 : (n % 2 ? .95 : -.95) + (hi - .5) * .3, lz = n === 999 ? 7.6 : raft ? (Math.floor(n / 9) - 6) * 1.75 + (h2(i, 8) - .5) * .6 : -5.6 + Math.floor(n / 2) * 1.15; a.st[i] = S.RIDE; a.x[i] = q.x + Math.cos(q.yaw) * lx + Math.sin(q.yaw) * lz; a.z[i] = q.z - Math.sin(q.yaw) * lx + Math.cos(q.yaw) * lz; a.y[i] = q.y + (raft ? .75 : n === 999 ? 1.35 : .5); a.yaw[i] = q.yaw; a.vx[i] = a.vz[i] = 0; a.gait[i] = 0; a.atk[i] *= .95;
        if (q.y < -1.1) { a.st[i] = S.GONE; g.alive[k]--; } continue;
      }
      if (st === S.RIDE) { st = a.st[i] = S.FORM; a.hop[i] = 0; a.x[i] += Math.sin(a.yaw[i]) * 1.5; a.z[i] += Math.cos(a.yaw[i]) * 1.5; }
      if (t >= this.due[i]) { this.kill(i); continue; }
      const x = a.x[i], z = a.z[i], r = rel(x, z); if (Math.abs(r) < 50 && Math.abs(x) < 7 && !up && t > 20) { this.kill(i); for (let q = 0; q < 3; q++) this.puff(1, x, .1, z, (h2(i, q) - .5) * 4, 3 + h2(i, q + 3) * 2, (h2(i, q + 6) - .5) * 4, .9, .8); continue; }
      let wx = 0, wz = 0, face = NaN; const sp = o.speed ?? 3; a.cd[i] -= DT; a.hop[i] += DT;
      // ---- wanted velocity: own slot, but over the bridge and through the gate when these are in the way
      this.target(k, i, o); let tx = this.tx, tz = this.tz; const tr = rel(tx, tz), fast = sp > 25, late = t - o.t < h2(i, 7) * .8 && g.ord[k] > 0;
      if (!fast) {
        const row = TERRAIN.rows[0], back = TERRAIN.rows[2];
        if (r < 66 && tr > 60 && r > -400 && c.id !== 'be-0' && sd === 1 && r > -130 && t < 40) { if (r < -60 && Math.abs(x) > 4.6) { tx = clamp(x, -3, 3); tz = Math.min(Math.max(z, -76 - Math.abs(x) * .5), -70); } else { tx = clamp(tx, -4.2, 4.2); tz = z + 18; } }
        else if (r < -60 && tr < -60) { /* north bank, nothing in the way */ }
        else if (r > row - 9 && r < back + 3 && tr > back + 2 || (r < row - 9 && r > 50 && tr > back + 2)) { if (Math.abs(x) > TERRAIN.gate - 2) { tx = clamp(x, -9, 9); tz = riverZ(x) + Math.min(r, row - 5); } else { tx = clamp(tx, -10, 10); tz = z + 18; } }
        else if (r > row - 2 && tr < row - 2) { if (Math.abs(x) > TERRAIN.gate - 2 && r < TERRAIN.ramp + 24) { tx = clamp(x, -9, 9); tz = riverZ(x) + Math.max(r, back + 6); } else if (r < TERRAIN.ramp + 24) { tx = clamp(tx, -10, 10); tz = z - 18; } }
      }
      const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz), mx = Math.max(2.2, sp * 1.3); if (!late) { let q = Math.min(mx, d * 1.35); if (d < .4) q = 0; wx = dx / (d + .001) * q; wz = dz / (d + .001) * q; }
      if (o.state === 'VOLLEY') { if (a.cd[i] < 0) { a.cd[i] = 2.4 + h2(i, n0 & 31) * 2.4; a.atk[i] = 1; this.aim(i, 112, n0); } else a.atk[i] = lerp(a.atk[i], a.cd[i] < .8 ? 1 : .15, .08); } else a.atk[i] = lerp(a.atk[i], o.state === 'CHARGE' ? .75 : 0, .05);
      // ---- neighbours: separation + enemies
      const cc = cell[i], R = RAD_[ty]; let sx = 0, sz = 0, foe = -1, fd = 1e9, avx = 0, avz = 0, an = 0; const reach = horse ? 3.4 : 2.8;
      for (let e = -1; e <= 1; e++) { const r0 = cc + e * GX; if (r0 < 1 || r0 >= GX * GZ - 1) continue; for (let q = cs[r0], f = cs[r0 + 3]; q < f; q++) {
        const j = ci[q]; if (j === i || a.st[j] >= S.DEAD) continue; const ddx = x - a.x[j], ddz = z - a.z[j], d2 = ddx * ddx + ddz * ddz, rr = R + RAD_[this.type[j]];
        if (this.side[j] !== sd) { if (d2 < fd) { fd = d2; foe = j; } } else if (d2 < 12) { avx += a.vx[j]; avz += a.vz[j]; an++; }
        if (d2 < rr * rr * 1.5) { const l = Math.sqrt(d2) + .01, w = (rr * 1.22 - l) / rr; if (w > 0) { sx += ddx / l * w; sz += ddz / l * w; } }
      } }
      if (an > 1 && Math.hypot(wx, wz) > 1) { wx += (avx / an - a.vx[i]) * .12; wz += (avz / an - a.vz[i]) * .12; }
      const spd = Math.max(2.4, Math.hypot(wx, wz)); wx += sx * spd * 1.1; wz += sz * spd * 1.1;
      if (foe >= 0 && fd < (reach + RAD_[this.type[foe]] * .6) ** 2) { const slow = sd === 1 && t > 24 && t < 42 ? (t < 30 || t > 34 ? .8 : .35) : .28; wx *= slow; wz *= slow; face = Math.atan2(a.x[foe] - x, a.z[foe] - z); a.atk[i] = lerp(a.atk[i], 1, .25); }
      // ---- terrain
      const deck = up && onBridge(x, z), hh = height(x, z), wet = hh < -.05 && !deck; let f = 1; if (wet) f = a.hop[i] < 3.5 ? .95 : .5; else if (r > 105 && r < 127 && Math.abs(x) > 16) f = .8; if (deck) { wx += clamp(-x - Math.sign(-x) * 4, -9, 9) * (Math.abs(x) > 4 ? 4 : 0); }
      const m = Math.min(1, DT * (horse ? 3.4 : 5.2) * (fast ? 3 : 1)); a.vx[i] += (wx * f - a.vx[i]) * m; a.vz[i] += (wz * f - a.vz[i]) * m;
      let nx = x + a.vx[i] * DT, nz = z + a.vz[i] * DT; const bad = (px: number, pz: number) => { if (!fast && a.hop[i] > 3.5 && !(up && onBridge(px, pz)) && height(px, pz) < -.75 && height(px, pz) < hh) return true; if (fast) return false; const q = rel(px, pz); for (let w = 0; w < 3; w++) { const s0 = TERRAIN.rows[w]; if (Math.abs(q - s0) < 1.1 && Math.abs(q - s0) < Math.abs(r - s0) && blockedRow(px, w, t)) return true; } return false; };
      if (bad(nx, nz)) { if (!bad(nx, z)) nz = z; else if (!bad(x, nz)) nx = x; else { nx = x; nz = z; } a.vx[i] = (nx - x) / DT; a.vz[i] = (nz - z) / DT; }
      const vv = Math.hypot(a.vx[i], a.vz[i]); a.x[i] = nx; a.z[i] = nz; const gy = up && onBridge(nx, nz) ? Math.max(.95, height(nx, nz)) : Math.max(height(nx, nz), horse ? -.75 : -.5); a.y[i] = a.hop[i] < .5 ? lerp(a.y[i], gy, .2) : gy;
      let w = vv > .7 ? Math.atan2(a.vx[i], a.vz[i]) : NaN; if (!isNaN(face)) w = face; else if (isNaN(w)) w = Math.PI - g.ah[k] * RAD + (h2(i, 31) - .5) * .5; a.yaw[i] += clamp(wrap(w - a.yaw[i]), -7 * DT, 7 * DT);
      a.ph[i] += vv * DT * (horse ? (vv > 6 ? 1.55 : 2.0) : vv > 8 ? 1.9 : 2.7); a.gait[i] = lerp(a.gait[i], horse ? Math.min(.72, vv * .13) : Math.min(.8, vv * .24), .2);
      // ---- traces and particles
      const e = h2(i, n0 + 77); if (vv > .8 && !deck) {
        const cl = this.cellOf(nx, nz); if (wet) { this.foam[cl] = Math.min(1, this.foam[cl] + vv * .015); if (e < vv * .008) this.puff(1, nx, .1, nz, (e * 90 % 1 - .5) * 3, 2.6, 0, .7, .5); }
        else { if (((n0 + i) & 7) === 0) this.tramp[cl] = Math.min(255, this.tramp[cl] + (horse ? 9 : 5)); if (!fast && gy > .7 && e < vv * (horse ? .008 : .0016) * ss(9, 14, t)) this.puff(0, nx, gy + .3, nz, a.vx[i] * .18 + .5, .5 + e * 4, a.vz[i] * .18, 2.6 + hi * 2, horse ? 1.8 : 1.15); }
      }
    }
    // stones leave the catapults
    for (let n = 0; n < SHOTS.length; n++) if (SHOTS[n][0] <= t && SHOTS[n][0] > t - DT) { const q = shotAt(n), C = CATS[SHOTS[n][1]], cz = C[1] + riverZ(C[0]); this.shoot(C[0], 9.5, cz + 3, q.x, q.z, q.T, 2); }
    // panels crash down
    for (let w = 0; w < 3; w++) { const T = SCRIPT.gateFalls + w * .55 + .5; if (t >= T && t < T + DT) for (let q = 0; q < 34; q++) this.puff(q % 3 ? 0 : 3, (h2(q, 81 + w) - .5) * 26, 1, TERRAIN.rows[w] + 2 + h2(q, 84) * 3, (h2(q, 82) - .5) * 5, 1 + h2(q, 83) * 4, 2, 2 + h2(q, 85), q % 3 ? 2.4 : .35); }
    if (t >= 34.4 && t < 35.6) for (let q = 0; q < 5; q++) this.puff(q % 2 ? 1 : 3, (h2(q, n0) - .5) * 10, .6, (h2(q, n0 + 1) - .5) * 100, (h2(q, n0 + 2) - .5) * 6, 3 + h2(q, n0 + 3) * 4, (h2(q, n0 + 4) - .5) * 6, 1, q % 2 ? 1.2 : .35);
    for (let v = 0; v < VEHICLES.length; v++) { const q = POSES[v]; if (q.shown && q.v > 1) { const cl = this.cellOf(q.x, q.z); this.foam[cl] = Math.min(.6, this.foam[cl] + q.v * .009); if (h2(v, n0) < .12) this.puff(1, q.x + Math.sin(q.yaw) * 7, .1, q.z + Math.cos(q.yaw) * 7, (h2(v, n0 + 1) - .5) * 4, 1.6, 0, .7, .8); } }
    this.arrows(t, n0);
    const p = this.p; for (let k = 0; k < NP; k++) if (p.plife[k] > 0) { p.page[k] += DT; if (p.page[k] > p.plife[k]) { p.plife[k] = 0; continue; } p.px[k] += p.pvx[k] * DT; p.py[k] += p.pvy[k] * DT; p.pz[k] += p.pvz[k] * DT; if (p.pkd[k] === 1 || p.pkd[k] === 3) p.pvy[k] -= 9.8 * DT; else { p.pvx[k] = lerp(p.pvx[k], .9, .03); p.pvz[k] = lerp(p.pvz[k], .3, .03); p.pvy[k] *= .975; } }
    for (let c = 0; c < this.foam.length; c++) if (this.foam[c] > 0) this.foam[c] = this.foam[c] < .01 ? 0 : this.foam[c] * .962;
    if ((n0 & 3) === 0) this.strength(); this.sc[0]++;
  }
  private aim(i: number, range: number, n: number) {
    const L = this.lists[1 - this.side[i]], a = this.a; let best = -1, bd = range * range; for (let q = 0; q < 26; q++) { const j = L[Math.floor(h2(i + q * 5003, n) * L.length)]; if (a.st[j] >= S.DEAD) continue; const d = (a.x[j] - a.x[i]) ** 2 + (a.z[j] - a.z[i]) ** 2; if (d < bd) { bd = d; best = j; } }
    if (best < 0) { a.cd[i] = Math.min(a.cd[i], .5); return; } const T = Math.sqrt(bd) / 52 + .25, e = h2(i, n + 3) - .5, f = h2(i, n + 4) - .5; this.shoot(a.x[i], a.y[i] + 2.2, a.z[i], a.x[best] + a.vx[best] * T + e * 5, a.z[best] + a.vz[best] * T + f * 5, T, 0);
  }
  private arrows(t: number, n0: number) {
    const r = this.ar; for (let k = 0; k < NAR; k++) if (!r.adn[k] && t >= r.at0[k] + r.atl[k]) {
      r.adn[k] = 1; const x = r.ax0[k] + r.avx[k] * r.atl[k], z = r.az0[k] + r.avz[k] * r.atl[k], wet = height(x, z) < 0; if (r.akd[k] === 2) { for (let q = 0; q < 26; q++) this.puff(wet ? 1 : 0, x + (h2(q, n0) - .5) * 4, .3, z + (h2(q, n0 + 1) - .5) * 4, (h2(q, n0 + 2) - .5) * 7, wet ? 5 + h2(q, n0 + 3) * 8 : 2 + h2(q, n0 + 3) * 3, (h2(q, n0 + 4) - .5) * 7, wet ? 1.7 : 2.4, wet ? 1.5 : 2.2); this.foam[this.cellOf(x, z)] = 1; }
      else if (wet) this.puff(1, x, .1, z, 0, 2.6, 0, .5, .4);
    }
  }
  /** copies the traces into the texture the shaders read; torch light is splatted by the renderer */
  writeFx() { for (let c = 0; c < this.tramp.length; c++) { fx[c * 4] = this.tramp[c]; fx[c * 4 + 1] = this.foam[c] * 255; fx[c * 4 + 2] = 0; } }
}

import * as THREE from 'three';
import { TERRAIN } from './battle.config';
import { clamp, fbm, lerp, noise2, ss } from './util';
export const X0 = -1600, X1 = 1600, Z0 = -2400, Z1 = 1800, CELL = 4, NX = (X1 - X0) / CELL + 1, NZ = (Z1 - Z0) / CELL + 1;

const R0 = 24 * Math.sin(.6) + 12 * Math.sin(1.3);
export const riverZ = (x: number) => 24 * Math.sin(x / 310 + .6) + 12 * Math.sin(x / 127 + 1.3) - R0 + (Math.abs(x) > 800 ? Math.sin((Math.abs(x) - 800) / 500) * 90 : 0);
export const roadX = (z: number) => z < 0 ? 26 * Math.sin((z + 60) / 210) * ss(-70, -260, z) : lerp(0, -70, ss(150, 620, z)) + 10 * Math.sin(z / 90) * ss(140, 240, z);
export const dRiver = (x: number, z: number) => { const s = (riverZ(x + 2) - riverZ(x - 2)) / 4; return Math.abs(z - riverZ(x)) / Math.sqrt(1 + s * s); };
/** z counted from the river centre line: + south, - north */
export const rel = (x: number, z: number) => z - riverZ(x);
/** signed distance to the foot of the earth rampart (open at the gate) */
export const dRamp = (x: number, z: number) => Math.max(Math.abs(rel(x, z) - TERRAIN.ramp) - TERRAIN.rampHalf, TERRAIN.gate + 2 - Math.abs(x), Math.abs(x) - TERRAIN.rampX);
function rawHeight(x: number, z: number, dr: number, dc: number) {
  let h = 1.9 + (fbm(x / 240 + 5, z / 240 + 9) - .5) * 2.4;
  h += ss(-1250, -2400, z) * (18 + 95 * fbm(x / 420 + 3, z / 420 + 1)) * ss(.36, .62, fbm(x / 600 + 8, z / 600));
  const rd = Math.abs(x - roadX(z)); h += .75 * (1 - ss(3.6, 7.5, rd)) * ss(60, 82, dr);
  const wob = (noise2(x / 23, z / 23) - .5) * 9;
  h = lerp(-2.8, h, ss(TERRAIN.riverHalf - 13, TERRAIN.riverHalf + 9, dr + wob * ss(8, 24, Math.abs(x))));
  return h + TERRAIN.rampH * (1 - ss(-7, 2.5, dc + (noise2(x / 14, z / 14) - .5) * 1.6));
}
/** r = height, g = distance to river centre line, b = signed distance to the rampart, a = signed distance to road */
export const field = new Float32Array(NX * NZ * 4);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = X0 + i * CELL, z = Z0 + j * CELL, o = (j * NX + i) * 4, dr = dRiver(x, z), dc = dRamp(x, z);
  field[o] = rawHeight(x, z, dr, dc); field[o + 1] = dr; field[o + 2] = dc; field[o + 3] = x - roadX(z);
}
const samp = (x: number, z: number, c: number) => {
  const u = clamp((x - X0) / CELL, 0, NX - 1.001), v = clamp((z - Z0) / CELL, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = (j * NX + i) * 4 + c, p = o + NX * 4;
  return (field[o] * (1 - a) + field[o + 4] * a) * (1 - b) + (field[p] * (1 - a) + field[p + 4] * a) * b;
};
export const height = (x: number, z: number) => samp(x, z, 0), rampAt = (x: number, z: number) => samp(x, z, 2), riverAt = (x: number, z: number) => samp(x, z, 1), roadAt = (x: number, z: number) => Math.abs(samp(x, z, 3));
export function fieldTexture() {
  const h = new Uint16Array(field.length); for (let i = 0; i < field.length; i++) h[i] = THREE.DataUtils.toHalfFloat(clamp(field[i], -6e4, 6e4));
  const t = new THREE.DataTexture(h, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** one mesh, fine where the battle is, coarse outside; split in strips so that it can be culled */
export function terrainGeometries() {
  const line = (a: number, b: number, segs: [number, number][]) => { const r = [a]; for (const [to, st] of segs) while (r[r.length - 1] < to - 1e-6) r.push(Math.min(to, r[r.length - 1] + st)); if (r[r.length - 1] < b) r.push(b); return r; };
  const xs = line(X0, X1, [[-480, 32], [480, 6], [X1, 32]]), zs = line(Z0, Z1, [[-1000, 28], [-110, 12], [470, 6], [Z1, 32]]), out: THREE.BufferGeometry[] = [], S = 6;
  for (let s = 0; s < S; s++) {
    const a = Math.floor(s * (zs.length - 1) / S), b = Math.floor((s + 1) * (zs.length - 1) / S), n = xs.length, m = b - a + 1, p = new Float32Array(n * m * 3), q = new Float32Array(n * m * 3), ix: number[] = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const x = xs[i], z = zs[a + j], o = (j * n + i) * 3, nx = height(x - 4, z) - height(x + 4, z), nz = height(x, z - 4) - height(x, z + 4), l = Math.hypot(nx, 8, nz);
      p[o] = x; p[o + 1] = height(x, z); p[o + 2] = z; q[o] = nx / l; q[o + 1] = 8 / l; q[o + 2] = nz / l;
      if (i < n - 1 && j < m - 1) { const k = j * n + i; ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(ix); g.computeBoundingSphere(); out.push(g);
  }
  return out;
}

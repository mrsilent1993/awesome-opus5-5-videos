import { SCRIPT, VEHICLES } from './battle.config';
import { riverZ } from './terrain';
import { clamp, h2, lerp, ss } from './util';
/** pose of a boat or raft at time t; nothing is stored, so seeking is exact */
export interface Pose { x: number; y: number; z: number; yaw: number; roll: number; v: number; shown: boolean }
const pos = (p: [number, number, number][], t: number, o: number[]) => {
  const n = p.length - 1; t = clamp(t, p[0][0], p[n][0]); let i = 0; while (i < n - 1 && p[i + 1][0] <= t) i++; const A = p[i], B = p[i + 1], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u;
  for (let c = 1; c < 3; c++) { const m1 = i === 0 ? 0 : (B[c] - p[i - 1][c]) / (B[0] - p[i - 1][0]), m2 = i + 2 > n ? (B[c] - A[c]) / h * .35 : (p[i + 2][c] - A[c]) / (p[i + 2][0] - A[0]); o[c - 1] = (2 * u3 - 3 * u2 + 1) * A[c] + (u3 - 2 * u2 + u) * h * m1 + (3 * u2 - 2 * u3) * B[c] + (u3 - u2) * h * m2; }
  o[1] += riverZ(o[0]);
};
const a = [0, 0], b = [0, 0];
export const land = (k: number) => VEHICLES[k].path[VEHICLES[k].path.length - 1][0];
export function pose(k: number, t: number, o: Pose): Pose {
  const V = VEHICLES[k], p = V.path, T0 = p[0][0], T1 = land(k), s = V.sink ?? 1e9, tt = Math.min(t, s); pos(p, tt, a); const q = clamp(tt, T0 + .5, T1 - .15); pos(p, q - .15, b); const bx = b[0], bz = b[1]; pos(p, q + .15, b);
  o.x = a[0]; o.z = a[1]; o.yaw = V.kind ? 0 : Math.atan2(b[0] - bx, b[1] - bz); o.v = tt > T0 && tt < T1 && t < s ? Math.hypot(b[0] - bx, b[1] - bz) / .3 : 0; const d = clamp((t - s) / 2.6); o.y = .05 * Math.sin(t * 1.7 + k) - d * d * 3.4; o.roll = d * (h2(k, 9) < .5 ? .9 : -.9); o.shown = t >= V.show && t < V.hide && d < 1; return o;
}
export const NPONT = 15;
/** pontoons slide out from the north bank one by one; after the break they drift downstream (east) */
export function pontoon(k: number, t: number, o: Pose): Pose {
  const at = SCRIPT.bridgeFrom + k * SCRIPT.bridgeEach, u = ss(at - 2.2, at, t), d = Math.max(0, t - SCRIPT.bridgeBreak - Math.abs(k - 8) * .16), z = -60 + k * 8.6; o.x = lerp(-34 - k * 2, 0, u) + (k > 1 && k < 14 ? d * d * 1.1 / (1 + d * .28) : 0); o.z = lerp(-52, z, u) + (h2(k, 40) - .5) * d * 1.6; o.yaw = k > 1 && k < 14 ? (h2(k, 41) - .5) * Math.min(d, 6) * .5 : 0; o.y = -Math.max(0, d - 3) * .16; o.roll = (h2(k, 42) - .5) * Math.min(d, 3) * .16; o.v = 0; o.shown = t > at - 2.2 && d < 9; return o;
}
export const bridgeUp = (t: number) => t > SCRIPT.bridgeFrom + NPONT * SCRIPT.bridgeEach && t < SCRIPT.bridgeBreak;
export const onBridge = (x: number, z: number) => Math.abs(x) < 5.2 && Math.abs(z) < 68;
/** how far a palisade panel has fallen, 0 standing .. 1 flat */
export function panelFall(x: number, row: number, t: number) {
  if (Math.abs(x) < 14) return ss(0, .55, t - SCRIPT.gateFalls - row * .55 - Math.abs(x) * .03) * (t < SCRIPT.gateBack ? 1 : 0);
  if (row === 0 && x > SCRIPT.burnX[0] && x < SCRIPT.burnX[1] && h2(Math.round(x), 44) < .66) return ss(0, .7, t - SCRIPT.burnRow - h2(Math.round(x), 45) * 1.6) * (t < SCRIPT.gateBack ? 1 : 0); return 0;
}
export const blockedRow = (x: number, row: number, t: number) => Math.abs(x) < 14 ? t < SCRIPT.gateFalls + row * .55 + .3 || t > SCRIPT.gateBack : !(row === 0 && x > SCRIPT.burnX[0] && x < SCRIPT.burnX[1] && t > SCRIPT.burnRow + .6);

// ALL battle data lives here.
// Map: x = east, z = SOUTH (north is -z), metres. Heading in degrees: 0 north, 90 east, 180 south.
// "bank" coordinates: z counted from the winding river centre line, + south, - north.
export type V2 = [number, number];
export type UnitType = 'viSpear' | 'viArcher' | 'general' | 'foot' | 'heavyCav' | 'commander';
export type OrderState = 'MARCH' | 'HOLD' | 'CHARGE' | 'VOLLEY';
export interface Order { t: number; state: OrderState; to?: V2; jump?: V2; speed?: number; hdg?: number; cols?: number; dx?: number; dz?: number; road?: boolean; /** z counted from the river line */ bank?: boolean }
export interface Group {
  id: string; side: 0 | 1; type: UnitType; count: number; fixed?: boolean; at: V2; hdg: number; cols: number; dx: number; dz: number; bank?: boolean; torch?: number; flag?: boolean;
  /** aboard vehicles first .. first + n - 1 from time `from` until they land */ ride?: { from: number; first: number; n: number };
  /** scripted losses: [from, to, share of the original group] */ doom?: [number, number, number][]; orders: Order[];
}
export const DURATION = 75, FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const COL = { viHud: '#58E08A', moHud: '#FF5A4F' };

export const TERRAIN = {
  riverHalf: 60, gate: 14, rows: [82, 90, 98], ramp: 116, rampHalf: 9, rampH: 4.6, rampX: 700, shrine: [96, 172] as V2,
  hamlets: [{ x: -300, z: 420, r: 70, n: 16 }, { x: 260, z: 400, r: 62, n: 14 }],
};
// ---- scripted events ----
export const SCRIPT = { bridgeFrom: 6, bridgeEach: .4, bridgeBreak: 34.4, gateFalls: 24.2, gateBack: 56, burnRow: 47.6, burnX: [-205, -25] as V2, order: [49.2, 52] as V2, poem: [52.9, 56.2] as V2 };

// ---- vehicles: the pose is a pure function of time ----
export interface Vehicle { kind: 0 | 1; /** [t, x, bank z] */ path: [number, number, number][]; show: number; hide: number; sink?: number }
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const VEHICLES: Vehicle[] = [
  // 0-35 Lý Thường Kiệt's crossing, two ranks
  ...Array.from({ length: 36 }, (_, i): Vehicle => { const r = i % 2, x = -262 + (i >> 1) * 13 + r * 5, d = rnd(i, 1) * 1.1 + (i === 16 ? -1 : 0); return { kind: 0, show: 53, hide: 99, path: [[57.6 + d, x, r ? 26 : 48], [60 + d, x * .985, r ? 14 : 36], [65.3 + d * .6 + (1 - r) * .6, -150 + (x + 150) * .8, -51 + (rnd(i, 2) - .5) * 3]] }; }),
  // 36-59 the two princes' fleet, from downstream
  ...Array.from({ length: 24 }, (_, i): Vehicle => { const r = i % 2, x = 158 + (i >> 1) * 11 + r * 4, d = rnd(i, 3) * 1.2 + r * .6; return { kind: 0, show: 48, hide: 99, sink: [41, 46, 51, 55].includes(i + 36) ? 57.9 + rnd(i, 4) * 1.9 : undefined, path: [[50 + d, x + 142, 22 - r * 16], [55.4 + d, x + 70, 14 - r * 14], [60.3 + d * .6, x, -51]] }; }),
  // 60-63 the big rafts
  ...[-190, -140, -90, -40].map((x, i): Vehicle => ({ kind: 1, show: 36, hide: 55, path: [[36.8 + i * .2, x + 8, -40], [39.4 + i * .2, x + 6, -18], [43.8 + i * .3, x, 52]] })),
];
export const CATS: V2[] = [[160, -74], [196, -72], [232, -74], [268, -72], [-190, -76], [-96, -76]];
/** stones: [release time, catapult, target x, target bank z] */
export const SHOTS: [number, number, number, number][] = [
  ...[42.2, 43.4, 44.9, 46.4].map((t, i): [number, number, number, number] => [t, 4 + i % 2, -160 + i * 32, 104 + rnd(i, 6) * 16]),
  ...Array.from({ length: 22 }, (_, i): [number, number, number, number] => { const v = [41, 46, 51, 55][i >> 2], hit = i % 4 === 3 && i < 16, q = VEHICLES[v ?? 41], ts = q.sink!; const x = q.path[2][1]; return hit ? [ts - 2, (i >> 2) % 4, NaN, v] : [56.2 + i * .3, i % 4, x + 40 - i + (rnd(i, 7) - .5) * 60, -18 + (rnd(i, 8) - .5) * 40]; }),
];
// ---- camps ----
export interface Tent { x: number; z: number; r: number; s: number; burn: number }
export const TENTS: Tent[] = [[-150, -178, 1], [212, -178, 0]].flatMap(([cx, cz, w], c) => Array.from({ length: 40 }, (_, i): Tent => { const u = i % 8, v = i >> 3, k = i + c * 50, x = cx + (u - 3.5) * 17 + (rnd(k, 11) - .5) * 5, z = cz + (v - 2) * 17 + (rnd(k, 12) - .5) * 5; return { x, z, r: (rnd(k, 13) - .5) * .3, s: i === 20 ? 2 : .95 + rnd(k, 14) * .25, burn: w ? (v > 1 && rnd(k, 15) < .7 ? 68.2 + (4 - v) * 1.1 + rnd(k, 16) * 1.6 : 99) : v > 2 && rnd(k, 15) < .3 ? 62.6 + rnd(k, 16) * 3 : 99 }; }));
/** fires: x, z, from, to, size */
export interface Fire { x: number; z: number; t0: number; t1: number; r: number; bank?: boolean }
export const FIRES: Fire[] = [
  ...TENTS.filter(q => q.burn < 90).map(q => ({ x: q.x, z: q.z, t0: q.burn, t1: 99, r: 3.6 * q.s })),
  ...Array.from({ length: 20 }, (_, i) => ({ x: -203 + i * 9.3 + rnd(i, 21) * 4, z: 82, t0: 46.6 + rnd(i, 22) * 1.8, t1: 53, r: 2 + rnd(i, 23), bank: true })),
  ...TENTS.filter((_, i) => i % 7 === 3).flatMap(q => [{ x: q.x + 8, z: q.z + 6, t0: -9, t1: 9.5, r: 1.1 }, { x: q.x + 8, z: q.z + 6, t0: 51, t1: 99, r: 1.1 }]),
];

const column = (z0: number): Order => ({ t: 0, state: 'MARCH', to: [0, z0 + 46], speed: 4.6, road: true });
/** vanguard over the pontoon bridge */
const van = (i: number, z0: number, type: UnitType, n: number, x: number, deep: number): Group => ({
  id: 'tien-quan-' + i, side: 1, type, count: n, at: [0, z0], hdg: 180, cols: 10, dx: 2.1, dz: 2.3, torch: .1, flag: i !== 4, doom: i < 3 ? [[27, 31, .08], [32, 36, .24], [36, 41.4, .68]] : [[34.5, 41, 1]], orders: [
    column(z0), { t: 10, state: 'MARCH', to: [0, -72 - i * 19], speed: 60, cols: type === 'foot' ? 9 : 5, dx: type === 'foot' ? 1.15 : 1.9, dz: type === 'foot' ? 1.55 : 3 },
    { t: [11.7, 11.8, 12, 18.6, 20.4][i], state: 'CHARGE', to: [0, 74], speed: 12 }, { t: [22.6, 24, 25.6, 32, 33][i], state: 'CHARGE', to: [x, deep], speed: 12, cols: 20, dx: 2.4, dz: 2.6 },
    { t: 34, state: 'MARCH', to: [x * .3, 70], speed: 8.5, hdg: 0 }],
});
const camp = (id: string, z0: number, to: V2, type: UnitType, n: number, rest: Order[], doom: Group['doom'] = []): Group => ({
  id, side: 1, type, count: n, at: [0, z0], hdg: 180, cols: 10, dx: type === 'foot' ? 2.1 : 3.2, dz: type === 'foot' ? 2.3 : 4.6, torch: .1, flag: true, doom, orders: [column(z0), { t: 10.4, state: 'MARCH', to, speed: 90, cols: 24, dx: 2.4, dz: 2.6 }, ...rest],
});
const raft = (i: number, z0: number): Group => { const v = 60 + i, x = VEHICLES[v].path[2][1]; return { id: 'be-' + i, side: 1, type: 'foot', count: 110, at: [0, z0], hdg: 180, cols: 10, dx: 2.1, dz: 2.3, torch: .09, flag: true, ride: { from: 36, first: v, n: 1 }, doom: [[46.8, 52, 1]], orders: [column(z0), { t: 10.4, state: 'MARCH', to: [x, -90], speed: 90, cols: 16 }, { t: 43.9 + i * .3, state: 'CHARGE', jump: [x, 66], to: [x, 77], speed: 9, cols: 26, dx: 1.6, dz: 1.8, bank: true }, { t: 48.8, state: 'CHARGE', to: [x, 87], speed: 4, bank: true }] }; };
const wall = (i: number): Group => ({ id: 'luy-' + i, side: 0, type: 'viSpear', count: 60, at: [(i % 2 ? 1 : -1) * (53 + (i >> 1) * 78), 114], hdg: 0, cols: 30, dx: 2.5, dz: 2.4, bank: true, torch: .1, flag: true, doom: i < 2 ? [[25.5, 34, .22]] : [[44, 50, .06]], orders: [{ t: 0, state: 'HOLD' }] });
const arch = (i: number): Group => ({ id: 'cung-' + i, side: 0, type: 'viArcher', count: 46, at: [(i % 2 ? 1 : -1) * (55 + (i >> 1) * 78), 120], hdg: 0, cols: 23, dx: 3.2, dz: 2.6, bank: true, doom: [[27, 33, i < 2 ? .1 : 0]], orders: [{ t: 0, state: 'HOLD' }, { t: 21, state: 'VOLLEY' }, { t: 40, state: 'HOLD' }, { t: 43, state: 'VOLLEY' }, { t: 52, state: 'HOLD' }] });
/** reserve: counter-attack from three sides, later the crossing by boat */
const res = (i: number, at: V2, hdg: number, hit: V2, push: V2): Group => { const x = -150 + ((-262 + (i * 3 + 1) * 13) + 150) * .8; return { id: 'du-binh-' + i, side: 0, type: 'viSpear', count: 130, at, hdg: 0, cols: 18, dx: 2.4, dz: 2.6, torch: .12, flag: true, ride: { from: 56.7, first: i * 6, n: 6 }, doom: [[31.5, 40, .1], [68, 75, .1]], orders: [
  { t: 0, state: 'HOLD' }, { t: 29.4, state: 'CHARGE', to: hit, speed: 11, hdg }, { t: 34.6, state: 'CHARGE', to: push, speed: 7, hdg: 0, cols: 13 }, { t: 41.4, state: 'MARCH', to: [at[0], at[1] - 40], speed: 6 },
  { t: 65.3, state: 'CHARGE', jump: [x, -84], to: [x * .75 - 37, -128], speed: 7.5, hdg: 0, cols: 20, dx: 2 }, { t: 70, state: 'CHARGE', to: [x * .75 - 37, -178], speed: 6 }] }; };
const fleet = (i: number): Group => { const x = 176 + i * 33; return { id: 'thuy-quan-' + i, side: 0, type: 'viSpear', count: 108, at: [x + 140, 10], hdg: 0, cols: 18, dx: 2, dz: 2.4, torch: .14, flag: true, ride: { from: 0, first: 36 + i * 6, n: 6 }, doom: [[62.5, 73, .55]], orders: [{ t: 0, state: 'HOLD' }, { t: 60.5, state: 'CHARGE', jump: [x, -70], to: [x, -112], speed: 7 }, { t: 70, state: 'MARCH', to: [x, -66], speed: 5 }] }; };
export const GROUPS: Group[] = [
  // --- Đại Việt ---
  { id: 'ly-thuong-kiet', side: 0, type: 'general', count: 1, fixed: true, at: [23, 112], hdg: 0, cols: 1, dx: 1, dz: 1, bank: true, ride: { from: 56.7, first: 16, n: 1 }, orders: [{ t: 0, state: 'HOLD' }, { t: 65.2, state: 'CHARGE', jump: [-139, -58], to: [-141, -98], speed: 5.5 }] },
  { id: 'hoang-chan', side: 0, type: 'general', count: 1, fixed: true, at: [300, 10], hdg: 0, cols: 1, dx: 1, dz: 1, ride: { from: 0, first: 42, n: 1 }, orders: [{ t: 0, state: 'HOLD' }, { t: 60.7, state: 'CHARGE', jump: [196, -64], to: [196, -84], speed: 5 }] },
  { id: 'chieu-van', side: 0, type: 'general', count: 1, fixed: true, at: [300, 10], hdg: 0, cols: 1, dx: 1, dz: 1, ride: { from: 0, first: 52, n: 1 }, orders: [{ t: 0, state: 'HOLD' }, { t: 60.7, state: 'CHARGE', jump: [246, -64], to: [246, -84], speed: 5 }] },
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(wall), ...[0, 1, 2, 3, 4, 5].map(arch),
  res(0, [-104, 184], 75, [-24, 160], [-12, 100]), res(1, [-74, 226], 50, [-18, 190], [-8, 124]), res(2, [-24, 262], 0, [-12, 206], [-6, 148]), res(3, [28, 262], 0, [14, 206], [6, 148]), res(4, [80, 226], 310, [18, 190], [8, 124]), res(5, [108, 184], 285, [24, 160], [12, 100]),
  ...[0, 1, 2, 3].map(fleet),
  // --- Tống ---
  { id: 'mieu-ly', side: 1, type: 'commander', count: 1, fixed: true, at: [4, -104], hdg: 180, cols: 1, dx: 1, dz: 1, torch: 1, doom: [[42.6, 43, 1]], orders: [{ t: 0, state: 'MARCH', to: [0, -78], speed: 3, road: true }, { t: 10, state: 'MARCH', to: [0, -84], speed: 10 }, { t: 12.4, state: 'CHARGE', to: [2, 74], speed: 11 }, { t: 25.4, state: 'CHARGE', to: [2, 164], speed: 11 }, { t: 33, state: 'MARCH', to: [1, 71], speed: 9 }] },
  { id: 'quach-quy', side: 1, type: 'commander', count: 1, fixed: true, at: [0, -262], hdg: 180, cols: 1, dx: 1, dz: 1, torch: 1, orders: [{ t: 0, state: 'MARCH', to: [0, -216], speed: 4.6, road: true }, { t: 10.4, state: 'MARCH', to: [214, -140], speed: 60 }] },
  { id: 'trieu-tiet', side: 1, type: 'commander', count: 1, fixed: true, at: [0, -430], hdg: 180, cols: 1, dx: 1, dz: 1, torch: 1, orders: [{ t: 0, state: 'MARCH', to: [0, -384], speed: 4.6, road: true }, { t: 10.4, state: 'MARCH', to: [-150, -152], speed: 60 }, { t: 70.5, state: 'MARCH', to: [-150, -330], speed: 12 }] },
  van(0, -118, 'foot', 110, -14, 206), van(1, -152, 'foot', 110, 12, 184), van(2, -186, 'foot', 110, -4, 152), van(3, -220, 'foot', 110, 4, 112), van(4, -254, 'heavyCav', 30, 0, 84),
  camp('dong-0', -300, [170, -118], 'foot', 120, [{ t: 59.6, state: 'CHARGE', to: [186, -84], speed: 5, cols: 30 }], [[61.5, 72, .3]]), camp('dong-1', -334, [246, -118], 'foot', 120, [{ t: 59.6, state: 'CHARGE', to: [246, -84], speed: 5, cols: 30 }], [[61.5, 72, .3]]), camp('dong-2', -368, [212, -238], 'foot', 120, [{ t: 60, state: 'CHARGE', to: [212, -112], speed: 8 }], [[66, 74, .15]]),
  camp('dong-ky', -400, [292, -150], 'heavyCav', 40, [{ t: 62, state: 'CHARGE', to: [282, -88], speed: 11, cols: 10, dx: 3.4 }]),
  camp('tay-0', -456, [-196, -112], 'foot', 120, [{ t: 71.4, state: 'MARCH', to: [-230, -330], speed: 8, hdg: 0 }], [[67.2, 74, .6]]), camp('tay-1', -490, [-118, -112], 'foot', 120, [{ t: 71.2, state: 'MARCH', to: [-110, -330], speed: 8, hdg: 0 }], [[67.2, 74, .6]]),
  camp('tay-2', -524, [-52, -170], 'foot', 120, [{ t: 57, state: 'MARCH', to: [120, -150], speed: 10, hdg: 90, cols: 6 }]), camp('tay-3', -558, [-160, -240], 'foot', 120, [{ t: 69, state: 'CHARGE', to: [-160, -196], speed: 5 }], [[70, 75, .4]]),
  raft(0, -592), raft(1, -626), raft(2, -660), raft(3, -694),
];

// ---- camera ----  p = [x, altitude, z], look = [x, y, z]; both relative to group `on` when given
export interface Way { t: number; p: [number, number, number]; look: [number, number, number]; on?: string }
export const CAMERA: Way[] = [
  { t: 0, p: [70, 300, -700], look: [0, 0, -455] },
  { t: 5, p: [46, 250, -500], look: [0, 0, -270] },
  { t: 9.2, p: [20, 200, -290], look: [4, 0, -95] },
  { t: 12.4, p: [-60, 150, -80], look: [-14, 0, 84] },
  { t: 15.4, p: [-150, 84, 34], look: [-46, 3, 104] },
  { t: 17.8, p: [-36, 60, 48], look: [22, 5, 111] },
  { t: 19.7, p: [-22, 62, 42], look: [22, 5, 110] },
  { t: 21.4, p: [-100, 84, -58], look: [0, 0, -2] },
  { t: 24.6, p: [-84, 74, 18], look: [0, 1, 66] },
  { t: 27.6, p: [-86, 92, 66], look: [-2, 1, 108] },
  { t: 30.6, p: [-96, 120, 66], look: [0, 1, 134] },
  { t: 33, p: [-100, 132, 70], look: [0, 0, 158] },
  { t: 35, p: [-92, 88, -26], look: [2, 0, 26] },
  { t: 37.4, p: [-86, 92, 44], look: [0, 1, 124] },
  { t: 40.6, p: [-78, 86, 78], look: [0, 1, 146] },
  { t: 42.8, p: [-214, 138, -78], look: [-116, 0, 22] },
  { t: 45.6, p: [-190, 92, -30], look: [-110, 1, 50] },
  { t: 48.6, p: [-168, 78, -14], look: [-106, 1, 57] },
  { t: 51.6, p: [-90, 126, -48], look: [-106, 0, 50] },
  { t: 53, p: [44, 74, 98], look: [102, 3, 160] },
  { t: 55.8, p: [56, 72, 90], look: [102, 3, 160] },
  { t: 57.6, p: [160, 106, 70], look: [252, 0, -6] },
  { t: 60.2, p: [146, 96, 34], look: [222, 0, -52] },
  { t: 62.4, p: [138, 98, 6], look: [214, 0, -76] },
  { t: 63.9, p: [-60, 92, 34], look: [-150, 0, -48] },
  { t: 67.4, p: [-70, 92, 0], look: [-150, 0, -84] },
  { t: 69, p: [-74, 116, 6], look: [-152, 0, -116] },
  { t: 70.4, p: [-70, 140, 8], look: [-150, 0, -140] },
  { t: 75, p: [40, 640, 500], look: [30, 0, -80] },
];
export const ZOOM: V2[] = [[0, 1.4], [9, 1.35], [12, 1.3], [16.4, 1.45], [17.3, 2.5], [19.8, 2.6], [21, 1.6], [23.8, 1.6], [24.2, 1.95], [27, 1.7], [31, 1.45], [34, 1.4], [34.5, 1.85], [36.4, 1.6], [40.8, 1.9], [42.6, 1.1], [45.6, 1.4], [46.1, 1.9], [49.4, 1.8], [51.8, 1.4], [53.4, 1.9], [56, 2.05], [57.6, 1.6], [60, 1.6], [60.4, 1.9], [62.4, 1.7], [64.2, 1.6], [67, 1.8], [67.4, 2], [69, 1.5], [70.4, 1.5], [73.5, 1.05], [75, 1]];

// ---- light ---- az = compass bearing of the sun/moon, el = elevation (deg)
/** night factor for torches */
export const NIGHT: V2[] = [[0, 1], [7, .8], [11, 0], [50, 0], [53, 1], [75, 1]];
/** the sun becomes the moon here: light dips to hide the turn */
export const DIPS: [number, number][] = [[7.6, 1.6], [51.6, 1.3]];
export interface Light { t: number; az: number; el: number; sun: string; sunI: number; sky: string; ground: string; hemiI: number; fog: string; fogD: number; mist: number; exp: number; top: string; glow: number }
export const LIGHT: Light[] = [
  { t: 0, az: 250, el: 30, sun: '#a9bfff', sunI: 1.1, sky: '#6b88c4', ground: '#222a38', hemiI: 1.15, fog: '#2c3d5c', fogD: .00062, mist: .9, exp: 1.2, top: '#142040', glow: 0 },
  { t: 6, az: 240, el: 26, sun: '#b9c6ec', sunI: 1.05, sky: '#8aa2cc', ground: '#343b48', hemiI: 1.45, fog: '#5d7396', fogD: .0006, mist: .85, exp: 1.45, top: '#354f7a', glow: .05 },
  { t: 9.4, az: 112, el: 9, sun: '#ffc08a', sunI: 2.2, sky: '#a9bfdc', ground: '#5a5248', hemiI: 1.45, fog: '#b89c8c', fogD: .0006, mist: .7, exp: 1.65, top: '#6e8cb4', glow: .7 },
  { t: 14, az: 114, el: 14, sun: '#ffb870', sunI: 3.5, sky: '#b9c6d8', ground: '#75604a', hemiI: 1.25, fog: '#dcb48c', fogD: .0006, mist: .5, exp: 1.6, top: '#87a3c4', glow: .9 },
  { t: 23, az: 126, el: 26, sun: '#ffdcae', sunI: 3.5, sky: '#c6d2de', ground: '#80705a', hemiI: 1.35, fog: '#d9cbb0', fogD: .0004, mist: .3, exp: 1.57, top: '#93b0cd', glow: .5 },
  { t: 34, az: 165, el: 42, sun: '#fff1d8', sunI: 3.3, sky: '#d8e0e6', ground: '#8b7d66', hemiI: 1.5, fog: '#d8d2c4', fogD: .0003, mist: .15, exp: 1.55, top: '#a9bfd1', glow: .3 },
  { t: 43, az: 215, el: 24, sun: '#ffd9a4', sunI: 2.6, sky: '#c2ccd4', ground: '#756c60', hemiI: 1.45, fog: '#c2b7a6', fogD: .00035, mist: .3, exp: 1.55, top: '#94a6b6', glow: .4 },
  { t: 49.4, az: 248, el: 9, sun: '#ff9a5c', sunI: 2.0, sky: '#a3a4bc', ground: '#554a48', hemiI: 1.25, fog: '#a5796c', fogD: .0005, mist: .5, exp: 1.5, top: '#66729a', glow: .8 },
  { t: 53, az: 130, el: 36, sun: '#a9bfff', sunI: 1.05, sky: '#6683c0', ground: '#1f2734', hemiI: 1.1, fog: '#22314e', fogD: .0005, mist: .7, exp: 1.25, top: '#0e1832', glow: 0 },
  { t: 75, az: 140, el: 42, sun: '#a9bfff', sunI: 1.15, sky: '#6b88c4', ground: '#222a38', hemiI: 1.15, fog: '#24344f', fogD: .0004, mist: .5, exp: 1.25, top: '#101b36', glow: 0 },
];

// ---- on-screen text ----
export interface Phase { t: number; end: number; title: string; caption: string; side: 0 | 1 }
export const PHASES: Phase[] = [
  { t: 0, end: 10, side: 1, title: 'QUÂN TỐNG TỚI BỜ BẮC', caption: 'Đầu năm 1077. Trước mặt là sông Như Nguyệt.' },
  { t: 10, end: 20, side: 0, title: 'BỜ NAM ĐÃ CHỜ SẴN', caption: 'Lũy đất, giậu tre. Lý Thường Kiệt trấn giữ.' },
  { t: 20, end: 31, side: 1, title: 'MIÊU LÝ QUA CẦU PHAO', caption: 'Khoảng 2.000 quân tràn sang, chọc thủng lũy.' },
  { t: 31, end: 41, side: 0, title: 'CẦU ĐÃ ĐỨT', caption: 'Bị đánh ép ba phía. Đường về không còn.' },
  { t: 41, end: 52, side: 1, title: 'BÈ LỚN, GIẬU TRE', caption: 'Mỗi bè chừng 500 người. Đợt hai cũng thất bại.' },
  { t: 52, end: 63, side: 0, title: 'NAM QUỐC SƠN HÀ', caption: 'Hai hoàng tử đánh trại Quách Quỳ, tổn thất nặng.' },
  { t: 63, end: 75, side: 0, title: 'ĐÊM QUA SÔNG', caption: 'Lý Thường Kiệt đánh thẳng trại Triệu Tiết.' },
];
export const TEXT = {
  sim: 'MÔ PHỎNG · NHƯ NGUYỆT 1077', side: ['ĐẠI VIỆT', 'TỐNG'], note: 'Quân số thật còn tranh luận · số liệu mô phỏng', ai: 'AI tái hiện · mô phỏng', phase: 'GIAI ĐOẠN',
  order: 'AI BÀN ĐÁNH, SẼ CHÉM!', orderBy: 'Lệnh của Quách Quỳ', poem: ['Nam quốc sơn hà Nam đế cư,', 'Tiệt nhiên định phận tại thiên thư.'], poemBy: 'Tương truyền', final: 'RỒI ÔNG CHỦ ĐỘNG BÀN HÒA', finalAt: 71.6,
};
/** callouts: a group id, or a fixed point [x, y, z] */
export const CALLOUTS: { on: string | [number, number, number]; text: string; side: 0 | 1; from: number; to: number }[] = [
  { on: 'trieu-tiet', text: 'TRIỆU TIẾT', side: 1, from: .8, to: 4.6 }, { on: 'quach-quy', text: 'QUÁCH QUỲ', side: 1, from: 2.6, to: 7.4 }, { on: 'mieu-ly', text: 'MIÊU LÝ', side: 1, from: 6.6, to: 10 },
  { on: [-52, 2, 58], text: 'GIẬU TRE', side: 0, from: 12, to: 16.4 }, { on: [44, 5, 114], text: 'LŨY ĐẤT', side: 0, from: 11.6, to: 15.8 }, { on: 'ly-thuong-kiet', text: 'LÝ THƯỜNG KIỆT', side: 0, from: 16.6, to: 20.2 },
  { on: 'mieu-ly', text: 'MIÊU LÝ', side: 1, from: 21, to: 33 }, { on: [0, 1, -20], text: 'CẦU PHAO', side: 1, from: 20.6, to: 24.6 }, { on: [0, 1, 8], text: 'CẦU BỊ PHÁ', side: 0, from: 34.6, to: 38 }, { on: 'mieu-ly', text: 'MIÊU LÝ', side: 1, from: 36, to: 40.8 },
  { on: 'be-1', text: 'BÈ LỚN', side: 1, from: 42, to: 46.4 }, { on: [96, 9, 172], text: 'ĐỀN BÊN SÔNG', side: 0, from: 53.6, to: 55.1 },
  { on: 'hoang-chan', text: 'HOẰNG CHÂN', side: 0, from: 57.4, to: 62.8 }, { on: 'chieu-van', text: 'CHIÊU VĂN', side: 0, from: 57.4, to: 62.8 }, { on: 'ly-thuong-kiet', text: 'LÝ THƯỜNG KIỆT', side: 0, from: 63.8, to: 71 }, { on: 'trieu-tiet', text: 'TRẠI TRIỆU TIẾT', side: 1, from: 66.6, to: 71 },
];

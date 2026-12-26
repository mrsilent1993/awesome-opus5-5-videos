// ALL battle data lives here. Replace this file to stage another battle.
// Map: x = east, z = SOUTH (north is -z), metres. Heading in degrees: 0 north, 90 east, 180 south.
export type V2 = [number, number];
export type UnitType = 'viSpear' | 'viArcher' | 'elephant' | 'king' | 'hero' | 'horseArcher' | 'heavyCav' | 'foot' | 'commander';
export type OrderState = 'MARCH' | 'HOLD' | 'CHARGE' | 'SKIRMISH' | 'VOLLEY' | 'PURSUE';
export interface Order {
  t: number; state: OrderState; to?: V2; speed?: number; hdg?: number;
  form?: 'block' | 'wedge' | 'ring' | 'arc'; cols?: number; dx?: number; dz?: number;
  /** slots follow the road's bends */ road?: boolean;
}
export interface Group {
  id: string; side: 0 | 1; type: UnitType; count: number; fixed?: boolean;
  at: V2; hdg: number; cols: number; dx: number; dz: number; road?: boolean; torch?: number; flag?: boolean; orders: Order[];
}
export const DURATION = 75, FPS = 30, WIDTH = 1080, HEIGHT = 1920, SEED = 12580117;
export const COL = { viHud: '#58E08A', moHud: '#FF5A4F' };

export const TERRAIN = {
  riverHalf: 60, fords: [{ x: 0, half: 62 }, { x: -230, half: 48 }],
  creek: [[70, 402], [130, 408], [215, 416], [330, 408], [450, 360], [560, 250], [640, 130], [700, 30]] as V2[],
  creekHalf: 17, basin: { a: [55, 402] as V2, b: [190, 412] as V2, half: 29 },
  hamlets: [{ x: -430, z: 330, r: 70, n: 17 }, { x: 330, z: -330, r: 62, n: 14 }],
};
export const KING_LANDING: V2 = [92, 371];

const hc = (i: number, x: number, z: number, z0: number): Group => ({
  id: 'thiet-ky-' + i, side: 1, type: 'heavyCav', count: 65, at: [0, z0], hdg: 180, cols: 8, dx: 3.2, dz: 4.6, road: true, torch: .1, flag: true, orders: [
    { t: 0, state: 'MARCH', to: [0, z0 + 42], speed: 5, road: true },
    { t: 10.2, state: 'MARCH', to: [x, z - 34], speed: 45, form: 'wedge', dx: 3.2, dz: 4.6 },
    { t: 13.4 + (i >> 1) * .5, state: 'CHARGE', to: [x * 1.1, 74 + (z + 95)], speed: 13 },
    { t: 27.5, state: 'CHARGE', to: [x * 1.6, 124 + (z + 95) * .7], speed: 11 },
    { t: 37, state: 'MARCH', to: [x * 2.4, 62 + (z + 95) * .6], speed: 8 },
    { t: 48.8, state: 'PURSUE', to: [x * 2.2, 225], speed: 15, form: 'block', cols: 13, dx: 5, dz: 6 },
    { t: 56, state: 'PURSUE', to: [x * 2.4 + 20, 352], speed: 16 },
  ],
});
/** squad of horse archers: column -> ford -> ring (shoot, wheel away, return) -> arc for the volley -> pursuit */
const ha = (i: number, n: number, z0: number, stage: V2, go: number, ford: number, ring: V2, arc: V2, arcH: number, end: V2): Group => ({
  id: 'cung-ky-' + i, side: 1, type: 'horseArcher', count: n, at: [0, z0], hdg: 180, cols: 8, dx: 3.2, dz: 4.6, road: true, torch: .1, flag: i % 2 === 0, orders: [
    { t: 0, state: 'MARCH', to: [0, z0 + 42], speed: 5, road: true },
    { t: 11, state: 'MARCH', to: stage, speed: 34, form: 'block', cols: 10, dx: 3.6, dz: 4.6 },
    { t: go, state: 'MARCH', to: [ford, 40], speed: 13 },
    { t: go + 9.5, state: 'SKIRMISH', to: ring, speed: 11, form: 'ring' },
    { t: 40, state: 'VOLLEY', to: arc, speed: 13, hdg: arcH, form: 'arc', cols: 20, dx: 3.4, dz: 4.6 },
    { t: 49.2 + (i % 4) * .3, state: 'PURSUE', to: [arc[0] * .8 + 10, 225], speed: 17, form: 'block', cols: 12, dx: 6, dz: 7 },
    { t: 55.5, state: 'PURSUE', to: end, speed: 17.5, cols: 15, dx: 4.6, dz: 5 },
  ],
});
const foot = (i: number, z0: number, x: number): Group => ({
  id: 'bo-binh-' + i, side: 1, type: 'foot', count: 170, at: [0, z0], hdg: 180, cols: 10, dx: 2.1, dz: 2.3, road: true, torch: .09, flag: true, orders: [
    { t: 0, state: 'MARCH', to: [0, z0 + 34], speed: 3.6, road: true },
    { t: 11, state: 'MARCH', to: [x, -92 - (i % 2) * 34], speed: 70, form: 'block', cols: 17, dx: 2.3, dz: 2.5 },
    { t: 38 + i * .8, state: 'MARCH', to: [x < -90 ? -230 : x * .55, 62], speed: 8 },
    { t: 57, state: 'PURSUE', to: [x * .8, 190], speed: 7 },
  ],
});
const inf = (i: number, x: number, z: number, fwd = 60): Group => ({
  id: 'bo-viet-' + i, side: 0, type: 'viSpear', count: 150, at: [x, z], hdg: 0, cols: 15, dx: 2.4, dz: 2.6, flag: true, orders: [
    { t: 0, state: 'HOLD' },
    { t: 31.5, state: 'MARCH', to: [x * .97, z - fwd], speed: 5 },
    { t: 46, state: 'HOLD' },
  ],
});
const arch = (i: number, x: number): Group => ({
  id: 'cung-viet-' + i, side: 0, type: 'viArcher', count: 60, at: [x, 254], hdg: 0, cols: 20, dx: 2.4, dz: 3, orders: [
    { t: 0, state: 'HOLD' }, { t: 26, state: 'VOLLEY', to: [x, 246], speed: 4 }, { t: 33, state: 'VOLLEY', to: [x, 206], speed: 4 },
  ],
});
export const GROUPS: Group[] = [
  // --- Đại Việt ---
  { id: 'voi', side: 0, type: 'elephant', count: 24, fixed: true, at: [0, 170], hdg: 0, cols: 24, dx: 15.5, dz: 8, orders: [
    { t: 0, state: 'HOLD' }, { t: 28.8, state: 'CHARGE', to: [0, 124], speed: 5 }, { t: 40, state: 'CHARGE', to: [0, 116], speed: 3 }] },
  inf(0, -190, 206), inf(1, -114, 204), inf(2, -38, 206), inf(3, 38, 206), inf(4, 114, 204), inf(5, 190, 206),
  inf(6, -150, 246, 16), inf(7, -64, 292, 8), inf(8, 112, 288, 8), inf(9, 150, 246, 16),
  arch(0, -165), arch(1, -58), arch(2, 58), arch(3, 165),
  { id: 'vua', side: 0, type: 'king', count: 1, fixed: true, at: [34, 326], hdg: 0, cols: 1, dx: 1, dz: 1, orders: [
    { t: 0, state: 'HOLD' }, { t: 33, state: 'MARCH', to: [34, 312], speed: 1.6 }, { t: 59.2, state: 'MARCH', to: KING_LANDING, speed: 11.5 }] },
  { id: 'can-ve', side: 0, type: 'viSpear', count: 60, fixed: true, at: [34, 326], hdg: 0, cols: 12, dx: 2.8, dz: 2.8, orders: [
    { t: 0, state: 'HOLD' }, { t: 33, state: 'MARCH', to: [34, 312], speed: 1.6 }, { t: 59.4, state: 'MARCH', to: [84, 362], speed: 10.5 }] },
  { id: 'le-phu-tran', side: 0, type: 'hero', count: 1, fixed: true, at: [132, 362], hdg: 300, cols: 1, dx: 1, dz: 1, orders: [
    { t: 0, state: 'HOLD' }, { t: 52.4, state: 'MARCH', to: [43, 317], speed: 15 }, { t: 59.4, state: 'MARCH', to: [101, 365], speed: 11 }] },
  // --- Mông Cổ ---
  { id: 'triet-triet-do', side: 1, type: 'commander', count: 1, fixed: true, at: [0, -138], hdg: 180, cols: 1, dx: 1, dz: 1, road: true, torch: 1, orders: [
    { t: 0, state: 'MARCH', to: [0, -92], speed: 5, road: true }, { t: 15.4, state: 'CHARGE', to: [2, 80], speed: 13 }, { t: 27.5, state: 'CHARGE', to: [6, 118], speed: 10 },
    { t: 36, state: 'MARCH', to: [14, 66], speed: 8 }, { t: 49, state: 'PURSUE', to: [20, 190], speed: 12 }, { t: 57, state: 'PURSUE', to: [40, 330], speed: 12 }] },
  hc(0, -21, -95, -146), hc(1, 21, -95, -186), hc(2, -21, -138, -226), hc(3, 21, -138, -266),
  ha(0, 60, -308, [-60, -150], 20, -34, [-104, 92], [-118, 90], 165, [-10, 352]),
  ha(1, 60, -346, [60, -150], 20.6, 34, [104, 92], [118, 90], 195, [140, 362]),
  ha(2, 60, -384, [-230, -92], 20, -230, [-182, 90], [-190, 92], 155, [-70, 366]),
  ha(3, 60, -422, [-60, -190], 22, -30, [-40, 62], [-48, 82], 176, [40, 340]),
  ha(4, 57, -460, [-250, -130], 22, -236, [-240, 88], [-250, 98], 125, [-120, 370]),
  ha(5, 57, -498, [60, -190], 23, 30, [40, 60], [48, 82], 184, [80, 345]),
  ha(6, 57, -536, [-210, -165], 24, -226, [-150, 90], [-176, 80], 160, [-40, 345]),
  ha(7, 57, -574, [110, -190], 24, 48, [160, 92], [188, 92], 205, [190, 368]),
  ha(8, 57, -612, [-110, -230], 26, -40, [-20, 40], [0, 52], 180, [20, 366]),
  // squad 9 slips round the east flank and cuts across Lê Phụ Trần's path
  (g => { g.orders.splice(5, 2, { t: 48, state: 'PURSUE', to: [236, 240], speed: 34, form: 'block', cols: 8, dx: 6, dz: 8 }, { t: 53.6, state: 'PURSUE', to: [92, 334], speed: 19 }, { t: 60, state: 'PURSUE', to: [190, 352], speed: 13 }); return g; })(ha(9, 57, -650, [20, -235], 26.5, 20, [136, 90], [244, 100], 230, [230, 372])),
  ha(10, 58, -688, [-60, -270], 28, -10, [10, 28], [10, 32], 180, [110, 344]),
  ha(11, 60, -726, [100, -270], 28.5, 40, [20, 50], [-222, 62], 160, [160, 344]),
  { id: 'a-truat', side: 1, type: 'commander', count: 1, fixed: true, at: [0, -452], hdg: 180, cols: 1, dx: 1, dz: 1, road: true, torch: 1, orders: [
    { t: 0, state: 'MARCH', to: [0, -406], speed: 5, road: true }, { t: 11, state: 'MARCH', to: [-70, -120], speed: 40 }, { t: 24, state: 'MARCH', to: [-50, 66], speed: 12 },
    { t: 40, state: 'VOLLEY', to: [-82, 88], speed: 8, hdg: 165 }, { t: 50, state: 'PURSUE', to: [-60, 190], speed: 13 }, { t: 57, state: 'PURSUE', to: [10, 338], speed: 13 }] },
  { id: 'ngot-luong-hop-thai', side: 1, type: 'commander', count: 1, fixed: true, at: [0, -774], hdg: 180, cols: 1, dx: 1, dz: 1, road: true, torch: 1, orders: [
    { t: 0, state: 'MARCH', to: [0, -728], speed: 5, road: true }, { t: 11, state: 'MARCH', to: [16, -84], speed: 90 }] },
  foot(0, -804, -70), foot(1, -846, -22), foot(2, -888, 30), foot(3, -930, 78), foot(4, -972, -205),
];

// ---- scripted triggers that guarantee the historical outcome ----
export const SCRIPT = {
  volleyAt: 44.0, volleyFlight: 1.25, silence: [45.4, 46.4] as V2, allElephantsHitBy: 45.9,
  routFrom: 50.0, routAllBy: 52.0, boatsFrom: 59.5, boatsAllBy: 73, kingSails: 67.8, planksUp: 67.2, edgeStop: 374,
};

// ---- camera ----  p = [x, altitude, z], look = [x, y, z]; both relative to `on` (a tracked unit) when given
export type Anchor = 'elephant' | 'king' | 'hero' | 'boat';
export interface Way { t: number; p: [number, number, number]; look: [number, number, number]; on?: Anchor }
export const CAMERA: Way[] = [
  { t: 0, p: [60, 420, -770], look: [0, 0, -520] },
  { t: 5, p: [38, 350, -560], look: [0, 0, -330] },
  { t: 10, p: [16, 262, -300], look: [0, 0, -78] },
  { t: 12.6, p: [-20, 240, -120], look: [0, 0, 130] },
  { t: 16, p: [-80, 238, 10], look: [10, 0, 210] },
  { t: 19.4, p: [-130, 236, 130], look: [34, 0, 316] },
  { t: 22.2, p: [-170, 122, 20], look: [-4, 0, -32] },
  { t: 26, p: [-150, 90, 18], look: [2, 2, 10] },
  { t: 30.4, p: [-134, 88, 58], look: [4, 2, 66] },
  { t: 33, p: [-116, 74, 84], look: [4, 2, 98] },
  { t: 37, p: [-92, 70, 80], look: [6, 2, 112] },
  { t: 41.2, p: [-60, 70, 66], look: [14, 2, 110] },
  { t: 42.9, p: [-24, 86, 2], look: [-92, 2, 96] },
  { t: 44.7, p: [-84, 62, -78], look: [0, 2, 0], on: 'elephant' },
  { t: 47, p: [-70, 62, -88], look: [0, 2, 0], on: 'elephant' },
  { t: 49.6, p: [-40, 300, -90], look: [0, 0, 144] },
  { t: 52.4, p: [-20, 292, -40], look: [6, 0, 176] },
  { t: 54.6, p: [64, 70, 66], look: [0, 1, 0], on: 'hero' },
  { t: 58.2, p: [52, 60, 66], look: [-3, 1, 2], on: 'hero' },
  { t: 60.2, p: [66, 60, 54], look: [6, 1, 7], on: 'king' },
  { t: 65, p: [72, 60, 74], look: [2, 1, 6], on: 'king' },
  { t: 68.6, p: [56, 60, 74], look: [0, 1, 0], on: 'boat' },
  { t: 71.4, p: [46, 90, 84], look: [0, 1, -4], on: 'boat' },
  { t: 75, p: [150, 450, 660], look: [150, 0, 378] },
];
/** zoom keys: [time, zoom]; a pair closer than 0.4 s reads as an optical zoom jump */
export const ZOOM: V2[] = [[0, 1.4], [10, 1.4], [13, 1.45], [16.9, 1.5], [17.2, 1.8], [20, 1.8], [22, 1.4], [27.4, 1.4], [27.7, 2.2], [31, 1.8], [33, 1.7], [41.6, 1.8], [44.2, 1.8], [44.55, 2.8], [47.1, 2.8], [49, 1.7], [52.6, 1.75], [54.4, 2.4], [63.5, 2.4], [70.5, 2.4], [73.5, 1.5], [75, 1.45]];

// ---- light ---- az = compass bearing of the sun/moon, el = elevation (deg)
export interface Light { t: number; az: number; el: number; sun: string; sunI: number; sky: string; ground: string; hemiI: number; fog: string; fogD: number; mist: number; exp: number; top: string; glow: number }
export const LIGHT: Light[] = [
  { t: 0, az: 215, el: 38, sun: '#9db8ff', sunI: 1.15, sky: '#5d7bb8', ground: '#1c2430', hemiI: .95, fog: '#18243a', fogD: .00062, mist: .9, exp: 1.12, top: '#0a1224', glow: 0 },
  { t: 9, az: 215, el: 34, sun: '#a3bcff', sunI: 1.15, sky: '#6684c0', ground: '#202834', hemiI: 1.05, fog: '#20304a', fogD: .0006, mist: .9, exp: 1.12, top: '#0e1830', glow: 0 },
  { t: 15, az: 118, el: 16, sun: '#b7c8e8', sunI: 1.2, sky: '#9db8dc', ground: '#3c444c', hemiI: 1.6, fog: '#7189a8', fogD: .00055, mist: .75, exp: 1.6, top: '#4a688f', glow: .1 },
  { t: 20, az: 114, el: 9, sun: '#ffc89a', sunI: 2.0, sky: '#a9bfdc', ground: '#5a5248', hemiI: 1.5, fog: '#b09a90', fogD: .0006, mist: .7, exp: 1.7, top: '#6e8cb4', glow: .6 },
  { t: 25, az: 112, el: 11, sun: '#ffb066', sunI: 3.6, sky: '#b9c6d8', ground: '#75604a', hemiI: 1.25, fog: '#e0b184', fogD: .0007, mist: .6, exp: 1.62, top: '#87a3c4', glow: 1 },
  { t: 34, az: 122, el: 22, sun: '#ffd29a', sunI: 3.6, sky: '#c6d2de', ground: '#80705a', hemiI: 1.35, fog: '#dcc9a8', fogD: .0004, mist: .3, exp: 1.59, top: '#93b0cd', glow: .7 },
  { t: 45, az: 140, el: 40, sun: '#fff1d8', sunI: 3.5, sky: '#d8e0e6', ground: '#8b7d66', hemiI: 1.5, fog: '#ddd6c6', fogD: .00028, mist: .15, exp: 1.56, top: '#a9bfd1', glow: .4 },
  { t: 56, az: 165, el: 46, sun: '#fff0da', sunI: 3.1, sky: '#d6dde2', ground: '#857a68', hemiI: 1.5, fog: '#d3cec2', fogD: .00028, mist: .15, exp: 1.56, top: '#a7b8c6', glow: .3 },
  { t: 65, az: 200, el: 40, sun: '#e6ebee', sunI: 1.9, sky: '#c4cfd6', ground: '#6f7270', hemiI: 1.7, fog: '#b4bfc6', fogD: .00028, mist: .3, exp: 1.56, top: '#93a4b0', glow: .1 },
  { t: 75, az: 205, el: 36, sun: '#d9e2e8', sunI: 1.6, sky: '#b9c6cf', ground: '#666c6d', hemiI: 1.7, fog: '#a4b1ba', fogD: .00028, mist: .35, exp: 1.56, top: '#8496a4', glow: .05 },
];

// ---- on-screen text ----
export interface Phase { t: number; end: number; title: string; caption: string }
export const PHASES: Phase[] = [
  { t: 0, end: 10, title: 'TRONG SƯƠNG ĐÊM', caption: '17/1/1258. Quân Mông Cổ tới bờ bắc.' },
  { t: 10, end: 20, title: 'BỜ NAM ĐÃ CHỜ SẴN', caption: 'Vua Trần Thái Tông đích thân ra trận.' },
  { t: 20, end: 31, title: 'TIỀN QUÂN VƯỢT SÔNG', caption: 'Triệt Triệt Đô trái lệnh, đánh trước.' },
  { t: 31, end: 42, title: 'VOI TIẾN', caption: 'Đàn voi xô vào kỵ binh, ngựa hoảng.' },
  { t: 42, end: 53, title: 'NHẮM VÀO CHÂN VOI', caption: 'A Truật cho bắn chân voi. Đàn voi quay đầu.' },
  { t: 53, end: 64, title: 'MỘT NGƯỜI, MỘT NGỰA', caption: 'Lê Phụ Trần tới bên vua, khuyên lui.' },
  { t: 64, end: 75, title: 'THUA TRẬN, CÒN VUA', caption: 'Lấy ván thuyền che tên. Vua Trần thoát.' },
];
export const TEXT = {
  sim: 'MÔ PHỎNG · BÌNH LỆ NGUYÊN 1258', side: ['ĐẠI VIỆT', 'MÔNG CỔ'], note: 'Quân số thật chưa rõ · số liệu mô phỏng', ai: 'AI tái hiện · mô phỏng', phase: 'GIAI ĐOẠN',
  final: '12 NGÀY SAU: ĐÔNG BỘ ĐẦU', finalAt: 72,
};
/** callouts: unit group id (or 'landing'), text, visible from..to */
export const CALLOUTS: { on: string; text: string; side: 0 | 1; from: number; to: number }[] = [
  { on: 'ngot-luong-hop-thai', text: 'NGỘT LƯƠNG HỢP THAI', side: 1, from: 1.2, to: 5.4 },
  { on: 'triet-triet-do', text: 'TRIỆT TRIỆT ĐÔ', side: 1, from: 5.8, to: 10 },
  { on: 'voi', text: 'ĐÀN VOI', side: 0, from: 12.4, to: 17 },
  { on: 'vua', text: 'TRẦN THÁI TÔNG', side: 0, from: 14.6, to: 20.4 },
  { on: 'triet-triet-do', text: 'TRIỆT TRIỆT ĐÔ', side: 1, from: 21.8, to: 30.6 },
  { on: 'voi', text: 'ĐÀN VOI', side: 0, from: 31.8, to: 41.8 },
  { on: 'a-truat', text: 'A TRUẬT', side: 1, from: 42.4, to: 52.6 },
  { on: 'voi', text: 'ĐÀN VOI', side: 0, from: 42.8, to: 52.6 },
  { on: 'le-phu-tran', text: 'LÊ PHỤ TRẦN', side: 0, from: 53.6, to: 66.6 },
  { on: 'vua', text: 'TRẦN THÁI TÔNG', side: 0, from: 55, to: 71.8 },
  { on: 'landing', text: 'BẾN THUYỀN', side: 0, from: 59, to: 66.6 },
];

export const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ss = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
/** stateless hash -> [0,1) */
export const h2 = (i: number, k: number) => { let x = Math.imul(i + 1, 374761393) ^ Math.imul(k + 11, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const lat = (x: number, y: number) => h2(x * 7919 + 17, y * 104729 + 3);
export const noise2 = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(lat(i, j), lat(i + 1, j), u), lerp(lat(i, j + 1), lat(i + 1, j + 1), u), v); };
export const fbm = (x: number, y: number, n = 4) => { let a = .5, s = 0, w = 0; for (let k = 0; k < n; k++) { s += a * noise2(x, y); w += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / w; };
/** wrap to -PI..PI */
export const wrap = (a: number) => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };

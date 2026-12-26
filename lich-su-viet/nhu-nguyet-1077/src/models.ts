import * as THREE from 'three';
type P3 = [number, number, number];
/** vertex animation: kind (0 rigid, 1 leg, 2 weapon arm, 3 trunk/tail, 4 ear, 5 neck, 6 cloth, 7 oar), pivot y, pivot z, parameter */
type Anim = [number, number, number, number];
const NO: Anim = [0, 0, 0, 0], Y = new THREE.Vector3(0, 1, 0);
export class Build {
  p: number[] = []; n: number[] = []; c: number[] = []; a: number[] = []; k: number[] = []; ix: number[] = [];
  constructor(public q: number) { }
  add(g: THREE.BufferGeometry, col: string, m: THREE.Matrix4, an: Anim = NO, cloth = 0) {
    g = g.index ? g : g; const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), c = new THREE.Color(col);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.a.push(...an); this.k.push(cloth); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.ix.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.ix.push(b + i); return this;
  }
  limb(a: P3, b: P3, r0: number, r1: number, col: string, an?: Anim, cloth = 0, seg = 0) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), s = seg || (this.q ? 7 : 4);
    return this.add(new THREE.CylinderGeometry(r1, r0, L, s, 1, r0 < .03), col, new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()), new THREE.Vector3(1, 1, 1)), an, cloth);
  }
  ell(c: P3, r: P3, col: string, an?: Anim, cloth = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.SphereGeometry(1, this.q ? 10 : 6, this.q ? 7 : 4), col, new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...r)), an, cloth); }
  box(c: P3, s: P3, col: string, an?: Anim, cloth = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(...s), col, new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)), an, cloth); }
  cone(c: P3, r: number, h: number, col: string, an?: Anim, cloth = 0, r1 = 0, seg = 0) { return this.add(new THREE.CylinderGeometry(r1, r, h, seg || (this.q ? 9 : 5), 1), col, new THREE.Matrix4().makeTranslation(...c), an, cloth); }
  done() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aAnim', new THREE.Float32BufferAttribute(this.a, 4)); g.setAttribute('aCloth', new THREE.Float32BufferAttribute(this.k, 1)); g.setIndex(this.ix); return g;
  }
}
const SKIN = '#b98560', HAIR = '#17130f', WOOD = '#7a5836', WHITE = '#ffffff';
// cloth: 1 = instance cloth colour, 2 = instance horse coat
function torso(b: Build, y: number, z = 0, robe = false, an: Anim = NO) {
  b.limb([0, y, z], [0, y + .62, z], robe ? .27 : .22, .2, WHITE, an, 1); b.ell([0, y + .58, z], [.25, .13, .17], WHITE, an, 1); b.limb([0, y + .04, z], [0, y + .1, z], .235, .235, '#3a2c20', an);
  b.ell([0, y + .86, z + .01], [.115, .14, .125], SKIN, an);
}
function hairBun(b: Build, y: number, z = 0) { b.ell([0, y + .92, z - .02], [.125, .11, .13], HAIR); b.ell([0, y + 1.04, z - .06], [.055, .06, .055], HAIR); b.limb([0, y + .9, z], [0, y + .935, z], .132, .132, '#6b4a2c'); }
function legs(b: Build, trousers: string, cloth = 0) { for (const s of [-1, 1]) { const an: Anim = [1, .82, 0, s > 0 ? 0 : Math.PI]; b.limb([.1 * s, .85, 0], [.11 * s, .42, .02], .105, .08, trousers, an, cloth); b.limb([.11 * s, .42, .02], [.11 * s, .05, 0], .07, .05, SKIN, an); if (b.q) b.box([.11 * s, .04, .05], [.09, .07, .22], SKIN, an); } }
const ARM: Anim = [2, 1.32, .02, 1];
function man(b: Build, kind: 'spear' | 'archer' | 'foot') {
  legs(b, kind === 'foot' ? '#4a4844' : '#3b3228'); b.limb([0, .72, 0], [0, .95, 0], .27, .22, WHITE, NO, 1); torso(b, .84);
  if (kind === 'foot') { b.cone([0, 1.82, 0], .19, .17, '#5b5249', NO, 0, .05); b.limb([0, 1.74, 0], [0, 1.79, 0], .16, .16, '#7c2a22'); }
  else hairBun(b, .84);
  if (kind === 'spear') {
    b.limb([.24, 1.36, 0], [.3, 1.1, .24], .06, .045, WHITE, ARM, 1); b.limb([.3, .2, .26], [.3, 2.75, .26], .022, .02, WOOD, ARM); b.cone([.3, 2.87, .26], .045, .28, '#9aa0a2', ARM);
    b.limb([-.24, 1.36, 0], [-.27, 1.08, .24], .06, .045, WHITE, NO, 1); b.add(new THREE.CylinderGeometry(.36, .4, .07, b.q ? 14 : 8), '#b48a4e', new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(-.24, 1.06, .33)); b.ell([-.24, 1.06, .37], [.13, .13, .07], '#7d5a2e');
  } else if (kind === 'archer') {
    b.limb([-.24, 1.36, 0], [-.2, 1.34, .5], .055, .04, WHITE, ARM, 1); for (const s of [-1, 1]) b.limb([-.2, 1.34, .55], [-.2, 1.34 + .66 * s, .36], .022, .014, '#5e3d1e', ARM); b.limb([.24, 1.36, 0], [.02, 1.33, .28], .055, .04, WHITE, ARM, 1); b.limb([.12, 1.0, -.2], [.2, 1.55, -.22], .06, .07, '#5a3a22');
  } else {
    b.limb([.24, 1.36, 0], [.3, 1.1, .24], .06, .045, WHITE, ARM, 1); b.limb([.3, .4, .26], [.3, 2.35, .26], .024, .02, '#4d3a28', ARM); b.box([.3, 2.48, .26], [.03, .36, .1], '#a4a8aa', ARM); b.limb([-.24, 1.36, 0], [-.27, 1.08, .24], .06, .045, WHITE, NO, 1); b.box([-.27, 1.02, .32], [.46, .82, .05], '#6f3b2c', NO, 0, 0, .1);
  }
}
function horse(b: Build, bard = false) {
  const N: Anim = [5, 1.2, .6, 1]; b.ell([0, 1.18, 0], [.31, .34, .78], WHITE, NO, 2); b.ell([0, 1.22, -.5], [.3, .34, .36], WHITE, NO, 2); b.ell([0, 1.2, .5], [.27, .35, .34], WHITE, NO, 2);
  b.limb([0, 1.3, .62], [0, 1.88, 1.02], .23, .13, WHITE, N, 2); b.ell([0, 1.86, 1.2], [.11, .14, .3], WHITE, N, 2, .55); b.limb([0, 1.78, 1.3], [0, 1.66, 1.46], .1, .075, '#3a2c22', N); b.box([0, 1.66, .74], [.05, .5, .14], '#1c1612', N, 0, .62);
  for (const s of [-1, 1]) { b.cone([.06 * s, 2.03, 1.06], .035, .12, '#3a2c22', N); }
  b.limb([0, 1.35, -.78], [0, .75, -1.02], .07, .035, '#1c1612', [3, 1.35, -.78, .5]);
  const off = [0, .55, Math.PI + .3, Math.PI + .95]; let i = 0; for (const z of [.52, -.55]) for (const s of [-1, 1]) { const an: Anim = [1, 1.0, z, off[i++]]; b.limb([.15 * s, 1.1, z], [.15 * s, .55, z + (z > 0 ? .03 : -.06)], .12, .06, WHITE, an, 2); b.limb([.15 * s, .55, z + (z > 0 ? .03 : -.06)], [.15 * s, .04, z], .05, .05, '#2a211b', an); }
  if (bard) { b.ell([0, 1.16, -.1], [.38, .4, .74], '#5e6266'); b.limb([0, 1.24, .6], [0, 1.72, .95], .27, .17, '#6b6f73', N); b.ell([0, 1.92, 1.16], [.125, .12, .2], '#777b7e', N, 0, .55); }
  else b.box([0, 1.5, -.02], [.5, .06, .55], '#5a3322');
}
function rider(b: Build, kind: 'bow' | 'lance' | 'plain' | 'chief') {
  const y = 1.46; for (const s of [-1, 1]) { b.limb([.14 * s, y + .08, 0], [.36 * s, y - .22, .24], .105, .08, '#3c3833'); b.limb([.36 * s, y - .22, .24], [.37 * s, y - .62, .1], .075, .055, '#2a2420'); }
  b.limb([0, y - .02, 0], [0, y + .2, 0], .27, .22, WHITE, NO, 1); torso(b, y);
  if (kind === 'plain') hairBun(b, y); else if (kind === 'bow') { b.ell([0, y + .95, 0], [.15, .08, .15], '#4a3a30'); b.cone([0, y + 1.04, 0], .1, .14, '#6a2620', NO, 0, .02); }
  else { b.ell([0, y + .92, 0], [.145, .13, .15], '#7f8487'); b.cone([0, y + 1.1, 0], .04, .2, '#8d2b22'); b.limb([0, y + .1, 0], [0, y + .6, 0], .25, .235, '#62666a'); }
  if (kind === 'bow') { b.limb([-.24, y + .52, 0], [-.3, y + .5, .5], .055, .04, WHITE, [2, y + .5, 0, .2], 1); for (const s of [-1, 1]) b.limb([-.3, y + .5, .54], [-.3, y + .5 + .5 * s, .34], .024, .014, '#4e3018', [2, y + .5, 0, .2]); b.limb([.24, y + .52, 0], [0, y + .49, .26], .055, .04, WHITE, [2, y + .5, 0, .2], 1); b.limb([.26, y - .1, -.2], [.32, y + .4, -.28], .07, .08, '#5a2f20'); }
  else { const an: Anim = kind === 'plain' ? NO : [2, y + .4, 0, .8]; b.limb([.24, y + .52, 0], [.34, y + .26, .24], .06, .045, WHITE, an, 1); b.limb([-.24, y + .52, 0], [-.12, y + .24, .34], .06, .045, WHITE, NO, 1); if (kind !== 'plain') { b.limb([.34, y - .7, .26], [.34, y + 1.9, .26], .026, .02, '#4d3a28', an); b.cone([.34, y + 2.05, .26], .05, .32, '#a9adb0', an); } }
}
/** foot commander: lacquered armour over blue, cloak, plain standard */
function general(b: Build) {
  legs(b, '#2a2c3c'); b.limb([0, .68, 0], [0, .98, 0], .31, .24, '#27408f'); torso(b, .84); b.limb([0, .98, 0], [0, 1.42, 0], .27, .25, '#b8862f'); for (const y of [1.05, 1.17, 1.29]) b.limb([0, y, 0], [0, y + .03, 0], .285, .285, '#6e4a1c');
  for (const s of [-1, 1]) b.ell([.3 * s, 1.42, 0], [.14, .1, .15], '#8a5f22'); b.ell([0, 1.76, 0], [.145, .12, .15], '#c79a3c'); b.cone([0, 1.94, 0], .045, .2, '#a8301f');
  b.box([0, 1.05, -.27], [.72, .95, .04], '#a8301f', [6, 1.5, -.2, 0], 0, .14); b.limb([.3, 1.36, 0], [.42, 1.2, .34], .065, .05, '#27408f', ARM); b.limb([.42, 1.1, .36], [.5, 1.95, .95], .025, .012, '#cfd3d4', ARM); b.limb([-.3, 1.36, 0], [-.4, 1.05, .16], .065, .05, '#27408f');
  b.limb([-.55, 0, -.25], [-.55, 4.1, -.25], .035, .028, WOOD); b.add(new THREE.PlaneGeometry(.95, 2.1, 6, 3), '#c23a24', new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(-.55, 3.0, -.75), [6, 3, -.25, 1]);
}
export const MODELS: Record<string, (q: number) => THREE.BufferGeometry> = {
  viSpear: q => { const b = new Build(q); man(b, 'spear'); return b.done(); }, viArcher: q => { const b = new Build(q); man(b, 'archer'); return b.done(); }, foot: q => { const b = new Build(q); man(b, 'foot'); return b.done(); },
  general: q => { const b = new Build(q); general(b); return b.done(); },
  heavyCav: q => { const b = new Build(q); horse(b, true); rider(b, 'lance'); return b.done(); }, commander: q => { const b = new Build(q); horse(b, true); rider(b, 'chief'); b.box([0, 2.15, -.24], [.6, .9, .05], '#8d2b22', [6, 2.6, -.2, 0], 0, .5); return b.done(); },
};
/** plain pennant, no emblem: cloth hangs along -z from the pole */
export function flagGeo() { const b = new Build(1); b.limb([0, 0, 0], [0, 5.2, 0], .04, .03, WOOD); const g = new THREE.PlaneGeometry(1.9, 1.05, 8, 1); b.add(g, WHITE, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 4.6, -.97), [6, 4.6, 0, 1], 1); return b.done(); }
export function torchGeo() { const b = new Build(0); b.limb([.42, 1.2, .1], [.46, 2.75, .2], .03, .04, '#4a3524'); return b.done(); }
/** open war boat, 18 m, oars on both sides, no emblem */
export function shipGeo() {
  const b = new Build(1), L = 9.2, n = 16, P: number[] = [], I: number[] = []; const sec = (k: number) => { const u = k / n * 2 - 1, w = 1.75 * Math.pow(1 - Math.pow(Math.abs(u), 2.8), .55) + .1, r = .95 + 1.15 * Math.pow(Math.abs(u), 3.4); return [u * L, w, r, .1 + .9 * Math.pow(Math.abs(u), 4)]; };
  for (let k = 0; k <= n; k++) { const [z, w, r, f] = sec(k); P.push(-w, r, z, -w * .62, f - .5, z, w * .62, f - .5, z, w, r, z, w * .88, r, z, w * .6, f + .2, z, -w * .6, f + .2, z, -w * .88, r, z); if (k < n) for (let j = 0; j < 8; j++) { const a = k * 8 + j, c = k * 8 + (j + 1) % 8; I.push(a, a + 8, c, c, a + 8, c + 8); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.add(g, '#453022', new THREE.Matrix4());
  for (let i = 0; i < 8; i++) { const z = -5.8 + i * 1.6; b.box([0, .5, z], [2.8, .08, .34], '#7c5a38'); for (const s of [-1, 1]) { b.limb([1.6 * s, 1.05, z], [3.9 * s, -.15, z - .7], .045, .05, '#9a784c', [7, 1.6 * s, z, s]); b.box([3.95 * s, -.18, z - .72], [.55, .05, .24], '#9a784c', [7, 1.6 * s, z, s]); } }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box([1.74 * s, 1.3, -6 + i * 1.5], [.06, .62, 1.2], i % 2 ? '#5b3528' : '#7a6040'); b.limb([0, 1.2, 8.4], [0, 2.7, 9.9], .16, .09, '#7a4a28'); b.limb([.4, 1.3, -8], [1.1, -.2, -10.4], .06, .09, '#8a6a44'); return b.done();
}
/** big bamboo raft, 15 x 24 m */
export function raftGeo() { const b = new Build(1); for (let i = 0; i < 22; i++) b.limb([-7.3 + i * .695, .3, -12 - h(i) * .8], [-7.3 + i * .695, .3, 12 + h(i + 9) * .8], .36, .34, i % 3 ? '#9a9148' : '#847a3a'); for (const z of [-10, -5, 0, 5, 10]) b.limb([-7.7, .66, z], [7.7, .66, z], .14, .14, '#6b5130'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.limb([7.4 * s, .8, -8 + i * 5], [9.6 * s, -.4, -9.5 + i * 5], .06, .07, '#8a6a44'); b.box([0, 1.5, 11.7], [14, 1.6, .16], '#6a4a2c', NO, 0, -.2); return b.done(); }
const h = (i: number) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };
/** one section of the pontoon bridge: small boat across the current plus its deck */
export function pontoonGeo() { const b = new Build(1); b.ell([0, .1, 0], [8.4, .8, 1.5], '#5d4028'); b.box([0, .5, 0], [14, .12, 1.7], '#7c5a38'); for (let i = 0; i < 9; i++) b.box([0, .74, -4.1 + i * 1.02], [10.6 + h(i) * .8, .14, .92], i % 2 ? '#a5824f' : '#8d6c40', NO, 0, 0, (h(i + 5) - .5) * .05); for (const s of [-1, 1]) b.limb([5.1 * s, .85, -4.3], [5.1 * s, .85, 4.3], .11, .11, '#6b5130'); return b.done(); }
/** 4 m of bamboo palisade; its width runs along z and it falls towards -x */
export function panelGeo() { const b = new Build(0); for (let i = 0; i < 13; i++) { const z = -2 + i * .325, H = 3.1 + h(i) * .9, c = ['#8d9446', '#76803a', '#a39a52'][i % 3]; b.limb([(h(i + 3) - .5) * .25, -.4, z], [(h(i + 5) - .5) * .5 + .3, H, z + (h(i + 7) - .5) * .3], .1, .075, c); b.cone([(h(i + 5) - .5) * .5 + .33, H + .16, z + (h(i + 7) - .5) * .3], .075, .36, '#d8cf9c'); } for (const y of [1, 2.3]) b.limb([.2, y, -2.1], [.2, y, 2.1], .07, .07, '#6b5130'); for (let i = 0; i < 4; i++) b.limb([-.2, 0, -1.6 + i], [1.7, 1.35, -1.6 + i], .07, .015, '#b8ad6a'); return b.done(); }
/** crew-pulled stone thrower: frame, and beam (weapon arm channel) */
export function catGeo() { const b = new Build(1), A: Anim = [2, 4.6, 0, 1]; for (const s of [-1, 1]) { b.limb([1.5 * s, 0, 1.9], [.9 * s, 4.7, 0], .17, .13, '#6b4a2c'); b.limb([1.5 * s, 0, -1.9], [.9 * s, 4.7, 0], .17, .13, '#6b4a2c'); b.limb([1.4 * s, .7, -1.6], [1.4 * s, .7, 1.6], .1, .1, '#7a5836'); } b.limb([-1.1, 4.65, 0], [1.1, 4.65, 0], .16, .16, '#4d3a28'); b.limb([0, 5.7, 2.6], [0, 1.5, -5.4], .17, .09, '#8a6438', A); b.box([0, 1.35, -5.6], [.7, .2, .7], '#4d3a28', A); for (let i = 0; i < 5; i++) b.limb([(i - 2) * .22, 5.6, 2.5], [(i - 2) * .7, .9, 4.6], .025, .025, '#c9b27a', A); return b.done(); }
export function tentGeo() { const b = new Build(1), R = 4.1; b.add(new THREE.CylinderGeometry(3.5, R, 1.5, 10, 1, true), '#b9a989', new THREE.Matrix4().makeTranslation(0, .75, 0)); b.add(new THREE.CylinderGeometry(.18, 4.4, 2.7, 10, 1, true), '#cdbd9a', new THREE.Matrix4().makeTranslation(0, 2.75, 0)); b.limb([0, 4, 0], [0, 5.2, 0], .07, .05, WOOD); b.box([0, .85, 3.95], [1.5, 1.7, .12], '#3a2c20', NO, 0, -.2); b.limb([0, 1.42, 0], [0, 1.58, 0], 3.62, 3.62, '#8f3a2a', NO, 0, 10); return b.done(); }
export function stoneGeo() { const b = new Build(1); b.ell([0, 0, 0], [.75, .62, .7], '#5d5a55'); return b.done(); }
/** vertex-stage animation shared by lit, depth and impostor materials. iA = phase, gait, attack, fall ; iB = cloth rgb, coat */
export const ANIM_PARS = `attribute vec4 aAnim;attribute float aCloth;attribute vec4 iA;attribute vec4 iB;varying vec3 vTint;
mat2 rr(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void deform(inout vec3 p,inout vec3 n){float k=aAnim.x,a=0.;
 if(k<.5){}else if(k<1.5){a=sin(iA.x+aAnim.w)*iA.y;p.yz=rr(a)*(p.yz-aAnim.yz)+aAnim.yz;n.yz=rr(a)*n.yz;p.y+=max(0.,cos(iA.x+aAnim.w))*iA.y*.22;}
 else if(k<2.5){a=iA.z*aAnim.w*(1.25+.16*sin(uT*9.+iA.x*3.+iB.w*40.));p.yz=rr(a)*(p.yz-aAnim.yz)+aAnim.yz;n.yz=rr(a)*n.yz;}
 else if(k<3.5){float d=clamp((aAnim.y-p.y)*.55,0.,1.);a=(sin(uT*1.6+iB.w*30.)*.22+iA.z*.75)*aAnim.w*d;p.yz=rr(-a)*(p.yz-aAnim.yz)+aAnim.yz;p.x+=sin(uT*1.1+iB.w*50.)*.16*d;}
 else if(k<4.5){a=(sin(uT*2.6+iB.w*30.)*.22+.1+iA.z*.45)*aAnim.w;vec2 q=rr(a)*(p.zx-vec2(aAnim.z,aAnim.y));p.zx=q+vec2(aAnim.z,aAnim.y);}
 else if(k<5.5){a=sin(iA.x*2.)*.09*iA.y*aAnim.w;p.yz=rr(a)*(p.yz-aAnim.yz)+aAnim.yz;}
 else if(k<6.5){float d=abs(p.z-aAnim.z)+abs(p.y-aAnim.y)*.3;p.x+=sin(d*2.6-uT*7.+iB.w*20.)*.16*d;p.y-=d*d*.05;n=normalize(n+vec3(0,0,cos(d*2.6-uT*7.+iB.w*20.)*.6));}
 else {a=sin(uT*4.6+iB.w*20.)*.42*iA.y*aAnim.w;p.xz=rr(a)*(p.xz-aAnim.yz)+aAnim.yz;p.y+=max(0.,cos(uT*4.6+iB.w*20.))*.16*iA.y*abs(p.x-aAnim.y);}
 p.y+=abs(sin(iA.x))*iA.y*.11;
 a=iA.w*1.5;p.xy=rr(a)*p.xy;n.xy=rr(a)*n.xy;p.y+=iA.w*.22;}
vec3 coat(float h){return h<.3?vec3(.16,.085,.05):h<.55?vec3(.25,.14,.075):h<.72?vec3(.075,.055,.045):h<.88?vec3(.3,.22,.14):h<.995?vec3(.34,.32,.29):vec3(.74,.71,.65);}
`;

import * as THREE from 'three';
import { CATS, FIRES, GROUPS, SHOTS, TENTS, TERRAIN, VEHICLES } from './battle.config';
import { ANIM_PARS, catGeo, flagGeo, MODELS, panelGeo, pontoonGeo, raftGeo, shipGeo, stoneGeo, tentGeo, torchGeo } from './models';
import { FOG, fx, GC, GX, GX0, GZ, GZ0, HEAD, patch, U } from './shared';
import { NOISE } from './glsl';
import { NAR, NP, S, TYPES, type Sim } from './sim';
import { height, riverZ } from './terrain';
import { clamp, h2, lerp, ss } from './util';
import { NPONT, panelFall, pontoon, pose, type Pose } from './vehicles';
export const SCALE = [1.32, 1.32, 1.5, 1.3, 1.32, 1.42];
const TALL = [2.9, 2, 4, 2.6, 3.4, 3.4];
const L = (h: string) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const CLOTH: number[][][] = [
  ['#2b3c86', '#31489a', '#25336f', '#70492b', '#7d5533', '#3a4a8c'].map(L), ['#34509c', '#7d5533', '#2b3c86'].map(L), ['#27408f'].map(L),
  ['#8c2a20', '#7a2a24', '#6f6a66', '#99362a', '#5f5450'].map(L), ['#7a221b', '#8f2c22', '#5d5c5e'].map(L), ['#a3281c'].map(L)];
const FLAG = [L('#3350b4'), L('#b0301f')], WHT = [1, 1, 1];
const VERT = { pars: ANIM_PARS, normal: `vec3 pp=position;deform(pp,objectNormal);`, begin: `transformed=pp;vTint=aCloth>1.5?coat(iB.w)/max(color.rgb,vec3(.01)):aCloth>.5?iB.rgb/max(color.rgb,vec3(.01)):vec3(1.);` };
export const unitMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { ...VERT, key: 'unit', fpars: 'varying vec3 vTint;', color: 'diffuseColor.rgb*=vTint;' });
const twoSided = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { ...VERT, key: 'unit', fpars: 'varying vec3 vTint;', color: 'diffuseColor.rgb*=vTint;' });
const depthMat = new THREE.MeshDepthMaterial(); depthMat.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT;${ANIM_PARS}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 nn=vec3(0.,1.,0.);deform(transformed,nn);`); };

/** fixed on purpose: three.js would compute it from the first frame drawn, and the draw order (so ties in depth) would depend on where playback started */
const EVERYWHERE = new THREE.Sphere(new THREE.Vector3(), 1e4);
/** one instanced draw with the shared animation channels */
class Batch {
  mesh: THREE.InstancedMesh; A: Float32Array; B: Float32Array; M: Float32Array; n = 0; private ia: THREE.InstancedBufferAttribute; private ib: THREE.InstancedBufferAttribute;
  constructor(scene: THREE.Scene, g: THREE.BufferGeometry, public cap: number, shadow = true, mat: THREE.Material = unitMat) {
    this.A = new Float32Array(cap * 4); this.B = new Float32Array(cap * 4); this.ia = new THREE.InstancedBufferAttribute(this.A, 4); this.ib = new THREE.InstancedBufferAttribute(this.B, 4); this.ia.setUsage(THREE.DynamicDrawUsage); this.ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.ia); g.setAttribute('iB', this.ib);
    this.mesh = new THREE.InstancedMesh(g, mat, cap); this.mesh.boundingSphere = EVERYWHERE; this.mesh.customDepthMaterial = depthMat; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.M = this.mesh.instanceMatrix.array as Float32Array; this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; scene.add(this.mesh);
  }
  put(x: number, y: number, z: number, yaw: number, s: number, ph: number, gait: number, atk: number, fall: number, c: number[], coat: number) {
    if (this.n >= this.cap) return; const k = this.n++, m = this.M, o = k * 16, q = k * 4, cs = Math.cos(yaw) * s, sn = Math.sin(yaw) * s; m[o] = cs; m[o + 1] = 0; m[o + 2] = -sn; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0; m[o + 8] = sn; m[o + 9] = 0; m[o + 10] = cs; m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
    this.A[q] = ph; this.A[q + 1] = gait; this.A[q + 2] = atk; this.A[q + 3] = fall; this.B[q] = c[0]; this.B[q + 1] = c[1]; this.B[q + 2] = c[2]; this.B[q + 3] = coat;
  }
  end() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; const f = (a: THREE.InstancedBufferAttribute, k: number) => { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; }; f(this.mesh.instanceMatrix, 16); f(this.ia, 4); f(this.ib, 4); }
}
/** camera-facing quads (dust, glows, arrows) */
class Quads {
  mesh: THREE.Mesh; a: Float32Array; b: Float32Array; n = 0; private A: THREE.InstancedBufferAttribute; private B: THREE.InstancedBufferAttribute; g = new THREE.InstancedBufferGeometry();
  constructor(scene: THREE.Scene, public cap: number, vert: string, frag: string, add = false, order = 3) {
    this.a = new Float32Array(cap * 4); this.b = new Float32Array(cap * 4); this.A = new THREE.InstancedBufferAttribute(this.a, 4); this.B = new THREE.InstancedBufferAttribute(this.b, 4); this.A.setUsage(THREE.DynamicDrawUsage); this.B.setUsage(THREE.DynamicDrawUsage);
    this.g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); this.g.setIndex([0, 1, 2, 0, 2, 3]); this.g.setAttribute('qa', this.A); this.g.setAttribute('qb', this.B);
    this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: `${HEAD}attribute vec4 qa,qb;varying vec2 vP;varying vec4 vB;varying vec3 vW;${NOISE}void main(){vP=position.xy;vB=qb;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);${vert}gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `${HEAD}varying vec2 vP;varying vec4 vB;varying vec3 vW;${NOISE}${FOG}void main(){${frag}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = order; scene.add(this.mesh);
  }
  put(x: number, y: number, z: number, w: number, a: number, b: number, c: number, d: number) { if (this.n >= this.cap) return; const q = this.n++ * 4; this.a[q] = x; this.a[q + 1] = y; this.a[q + 2] = z; this.a[q + 3] = w; this.b[q] = a; this.b[q + 1] = b; this.b[q + 2] = c; this.b[q + 3] = d; }
  end() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; for (const t of [this.A, this.B]) { t.clearUpdateRanges(); t.addUpdateRange(0, this.n * 4); t.needsUpdate = true; } }
}
const TAU2 = Math.PI * 2, PO: Pose = { x: 0, y: 0, z: 0, yaw: 0, roll: 0, v: 0, shown: false };
/** every palisade panel: x, z, ground height, row, yaw, size */
const PANELS: number[][] = TERRAIN.rows.flatMap((z0, row) => Array.from({ length: 220 }, (_, i) => { const x = -438 + i * 4, z = z0 + riverZ(x) + (h2(i, 610 + row) - .5) * .7, sl = Math.atan2(riverZ(x + 2) - riverZ(x - 2), 4); return [x, z, height(x, z) - .1, row, Math.PI / 2 - sl, .95 + h2(i, 620 + row) * .2]; }));
export class Units {
  hi: Batch[] = []; lo: Batch[] = []; flags: Batch; torches: Batch; ship: Batch; raft: Batch; pont: Batch; panel: Batch; cat: Batch; tent: Batch; stone: Batch; fire: Quads; dust: Quads; glow: Quads; arrow: Quads; mist: Quads; bill!: THREE.InstancedMesh; bill4: Float32Array; billA: THREE.InstancedBufferAttribute; billN = 0; billC: THREE.InstancedBufferAttribute; carriers: number[] = []; bearers: number[] = []; lodPx = 14; billPx = 6;
  private v = new THREE.Vector3(); private cloth: number[][]; private atlas: THREE.WebGLRenderTarget;
  constructor(private scene: THREE.Scene, private sim: Sim, ren: THREE.WebGLRenderer) {
    const cnt = TYPES.map((_, t) => { let n = 0; for (let i = 0; i < sim.N; i++) if (sim.type[i] === t) n++; return n; });
    TYPES.forEach((t, k) => { this.hi.push(new Batch(scene, MODELS[t](1), cnt[k])); this.lo.push(new Batch(scene, MODELS[t](0), cnt[k])); });
    this.cloth = Array.from({ length: sim.N }, (_, i) => { const p = CLOTH[sim.type[i]], c = p[Math.floor(h2(i, 201) * p.length)], v = .85 + h2(i, 202) * .35; return [c[0] * v, c[1] * v, c[2] * v]; });
    for (let i = 0; i < sim.N; i++) { const g = GROUPS[sim.grp[i]]; if ((g.torch ?? 0) > h2(i, 41)) this.carriers.push(i); if (g.flag && (sim.idx[i] === 3 || (g.count > 100 && sim.idx[i] === 48))) this.bearers.push(i); }
    this.flags = new Batch(scene, flagGeo(), 90, true, twoSided); this.torches = new Batch(scene, torchGeo(), this.carriers.length + 1, false); this.ship = new Batch(scene, shipGeo(), 60, true, twoSided); this.raft = new Batch(scene, raftGeo(), 4); this.pont = new Batch(scene, pontoonGeo(), NPONT); this.panel = new Batch(scene, panelGeo(), PANELS.length); this.cat = new Batch(scene, catGeo(), CATS.length); this.tent = new Batch(scene, tentGeo(), TENTS.length, true, twoSided); this.stone = new Batch(scene, stoneGeo(), 40);
    this.fire = new Quads(scene, 200, `float D=length(cameraPosition-qa.xyz);vW=qa.xyz+R*position.x*qa.w*.8+Up*(position.y+.75)*qa.w*1.5+(cameraPosition-qa.xyz)/D*2.;`, `vec2 q=vP;float y=q.y*.5+.5;q.x+=(vnoise(vec2(vB.w*31.+q.y*1.6-uT*2.6,vB.w*7.))-.5)*.9*y;float n=fbm3(vec2(q.x*2.2+vB.w*50.,q.y*1.5-uT*2.4));float w=mix(.8,.12,y*y);float f=smoothstep(w,w*.15,abs(q.x))*smoothstep(1.,.55,y+n*.35)*smoothstep(0.,.1,y);f*=.45+n*1.1;vec3 c=mix(vec3(1.,.13,.015),vec3(1.,.5,.12),smoothstep(.3,1.1,f));gl_FragColor=vec4(c*f*.95*vB.x,1.);`, true, 5);
    this.dust = new Quads(scene, NP, `float r=qa.w;float a=vB.w*6.;mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));vP=position.xy;vec2 q=m*position.xy*r;vW=qa.xyz+R*q.x+Up*q.y;`,
      `float d=length(vP);if(d>1.)discard;float n=fbm3(vP*1.9+vB.w*37.);float a=smoothstep(1.,.15,d)*(.35+.9*n)*vB.z;vec3 lit=uSkyC*.30+uSunC*(.12+.16*max(uSunD.y,0.));float back=pow(max(dot(normalize(vW-cameraPosition),uSunD),0.),4.)*uGlow;vec3 c=vB.x<.5?vec3(.66,.52,.36):vB.x<1.5?vec3(.9,.92,.92):vB.x<2.5?vec3(.2,.19,.19):vec3(.75,.6,.3);c=c*(lit+uSunC*back*.25);c+=c*vec3(1.,.5,.17)*fxAt(vW.xz).b*3.;gl_FragColor=vec4(fogIt(c,vW),a);`);
    this.glow = new Quads(scene, 1400, `float f=.85+.3*vnoise(vec2(uT*7.,qb.w*90.));vW=qa.xyz;float D=length(cameraPosition-vW);float r=max(qa.w,D*2.1/uFocal)*f;vW+=R*position.x*r+Up*position.y*r;`, `float d=length(vP);float c=smoothstep(.34,.0,d),h=pow(max(1.-d,0.),3.);gl_FragColor=vec4((vec3(1.,.82,.5)*c*2.2+vec3(1.,.42,.1)*h*.5)*vB.x,1.);`, true, 5);
    // arrows: thin streaks along the velocity
    this.arrow = new Quads(scene, NAR, `vec3 V=qb.xyz;vec3 d=normalize(V);vec3 c=cameraPosition-qa.xyz;float D=length(c);vec3 s=normalize(cross(d,c));float w=max(.035,D*.85/uFocal);vW=qa.xyz+d*position.y*qa.w+s*position.x*w;`, `float a=1.-smoothstep(.5,1.,abs(vP.x))*.6;gl_FragColor=vec4(vec3(.055,.045,.035),a*vB.w*mix(1.,.38,smoothstep(150.,420.,length(vW-cameraPosition))));`, false, 4);
    this.mist = new Quads(scene, 90, `float r=qa.w;vW=qa.xyz+R*position.x*r+Up*position.y*r*.32;`, `float d=length(vP);if(d>1.)discard;float a=smoothstep(1.,.0,d)*fbm3(vP*2.2+vB.w*50.+uT*.02)*vB.x;gl_FragColor=vec4(fogIt(uFogC*1.12,vW),a);`, false, 2);
    // impostors for units only a few pixels tall: 8 view angles per type
    this.atlas = this.bake(ren); this.bill4 = new Float32Array(sim.N * 4); this.billA = new THREE.InstancedBufferAttribute(this.bill4, 4); this.billC = new THREE.InstancedBufferAttribute(new Float32Array(sim.N * 4), 4); const g = new THREE.PlaneGeometry(1, 1); g.setAttribute('qa', this.billA); g.setAttribute('qb', this.billC);
    this.bill = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uAtlas: { value: this.atlas.texture } }, vertexShader: `attribute vec4 qa,qb;varying vec2 vU;varying vec3 vW;void main(){float s=qb.y;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 c=qa.xyz+vec3(0.,s*.22,0.);vW=c+R*position.x*s+Up*position.y*s;vec3 d=cameraPosition-c;float a=atan(d.x,d.z)-qa.w;float k=floor(mod(a/6.28318+.0625,1.)*8.);vU=vec2((k+uv.x)/8.,(qb.x+uv.y)/${TYPES.length}.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `${HEAD}uniform sampler2D uAtlas;varying vec2 vU;varying vec3 vW;${NOISE}${FOG}void main(){vec4 t=texture2D(uAtlas,vU);if(t.a<.4)discard;vec3 c=t.rgb*(uSkyC*.33+uSunC*.2);c+=t.rgb*vec3(1.,.5,.17)*fxAt(vW.xz).b*3.;gl_FragColor=vec4(fogIt(c,vW),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }), sim.N); this.bill.boundingSphere = EVERYWHERE; this.bill.frustumCulled = false; scene.add(this.bill); const I = new THREE.Matrix4(); for (let i = 0; i < sim.N; i++) this.bill.setMatrixAt(i, I);
  }
  dispose() { for (const b of [...this.hi, ...this.lo, ...this.extra()]) { this.scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.dispose(); } for (const q of [this.dust, this.glow, this.arrow, this.mist, this.fire]) { this.scene.remove(q.mesh); q.g.dispose(); } this.scene.remove(this.bill); this.bill.dispose(); this.atlas.dispose(); }
  private extra() { return [this.flags, this.torches, this.ship, this.raft, this.pont, this.panel, this.cat, this.tent, this.stone]; }
  private bake(ren: THREE.WebGLRenderer) {
    const S0 = 64, rt = new THREE.WebGLRenderTarget(S0 * 8, S0 * TYPES.length, { type: THREE.HalfFloatType }), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.5, .5, .5, -.5, -20, 20), mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    const old = ren.getClearAlpha(), tm = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping; ren.setClearAlpha(0); ren.setRenderTarget(rt); ren.clear(); ren.autoClear = false; rt.scissorTest = true;
    TYPES.forEach((t, k) => { const g = MODELS[t](0), c = g.attributes.color, cl = g.attributes.aCloth, a = CLOTH[k][0]; for (let i = 0; i < c.count; i++) if (cl.getX(i) > 1.5) c.setXYZ(i, .24, .15, .09); else if (cl.getX(i) > .5) c.setXYZ(i, a[0], a[1], a[2]); const m = new THREE.Mesh(g, mat); sc.add(m); const s = 3.9; m.scale.setScalar(1 / s); m.position.y = -.24;
      for (let q = 0; q < 8; q++) { const an = q / 8 * Math.PI * 2, e = .7; cam.position.set(Math.sin(an) * Math.cos(e), Math.sin(e), Math.cos(an) * Math.cos(e)); cam.lookAt(0, 0, 0); rt.viewport.set(q * S0, k * S0, S0, S0); rt.scissor.set(q * S0, k * S0, S0, S0); ren.render(sc, cam); } sc.remove(m); g.dispose(); });
    ren.setRenderTarget(null); ren.autoClear = true; ren.setClearAlpha(old); ren.toneMapping = tm; return rt;
  }
  /** fills every batch for this frame; `ex` = seconds since the last fixed step (0 while recording) */
  update(cam: THREE.PerspectiveCamera, focal: number, ex: number, night: number, mist: number) {
    const s = this.sim, a = s.a, v = this.v, t = s.time + ex, X = this.extra(), Qs = [this.dust, this.glow, this.arrow, this.mist, this.fire]; for (const b of [...this.hi, ...this.lo, ...X, ...Qs]) b.n = 0; this.billN = 0;
    const VP = cam.projectionMatrix, e = cam.matrixWorldInverse, fx1 = VP.elements[0], fy1 = VP.elements[5], C = this.billC.array as Float32Array;
    for (let i = 0; i < s.N; i++) {
      const st = a.st[i]; if (st === S.GONE) continue; const ty = s.type[i], x = a.x[i] + a.vx[i] * ex, y = a.y[i] + (a.hop[i] < .5 && st === S.FORM ? Math.sin(a.hop[i] * TAU2) * .7 : 0), z = a.z[i] + a.vz[i] * ex, yaw = a.yaw[i];
      v.set(x, y + 1.5, z).applyMatrix4(e); const d = -v.z, mg = 9 + d * .02; if (d < -mg || Math.abs(v.x) * fx1 > d + mg * fx1 * 2 || Math.abs(v.y) * fy1 > d + mg * fy1 * 2) continue;
      const sc = SCALE[ty] * (.95 + .1 * s.h[i]), px = TALL[ty] * sc * focal / Math.max(d, 1); if (px < this.billPx && ty !== 2) { const q = this.billN++ * 4; this.bill4[q] = x; this.bill4[q + 1] = y; this.bill4[q + 2] = z; this.bill4[q + 3] = yaw; C[q] = ty; C[q + 1] = 3.9 * sc; continue; }
      (px > this.lodPx ? this.hi : this.lo)[ty].put(x, y, z, yaw, sc, a.ph[i], a.gait[i], a.atk[i], a.fall[i], this.cloth[i], s.h[i] * .994);
    }
    this.billA.needsUpdate = this.billC.needsUpdate = true; this.bill.count = this.billN; this.bill.visible = this.billN > 0;
    for (const i of this.bearers) if (a.st[i] < S.DEAD) this.flags.put(a.x[i] + a.vx[i] * ex, a.y[i] + .6, a.z[i] + a.vz[i] * ex, a.yaw[i], 1.35, 0, 0, 0, 0, FLAG[s.side[i]], s.h[i]);
    const lamp = (x: number, y: number, z: number, size: number, k: number, h: number) => { this.glow.put(x, y, z, size, k, 0, 0, h); this.splat(x, z, k * (.8 + .2 * Math.sin(t * 11 + h * 90))); const cy = cam.position.y, u = y / (y + cy), rx = x + (cam.position.x - x) * u, rz = z + (cam.position.z - z) * u; if (height(rx, rz) < -.2) this.glow.put(rx, .15, rz, size * .75, k * .5, 0, 0, h + .3); };
    const tor = clamp(night); if (tor > .01) { for (const i of this.carriers) { if (a.st[i] >= S.DEAD) continue; const x = a.x[i] + a.vx[i] * ex, z = a.z[i] + a.vz[i] * ex, w = a.yaw[i], hy = a.y[i] + (s.type[i] < 4 ? 0 : 1.1); this.torches.put(x, hy, z, w, 1.3, 0, 0, 0, 0, WHT, 0); lamp(x + Math.cos(w) * .6, hy + 3.75, z - Math.sin(w) * .6, 1.5, tor, s.h[i]); }
      const [hx, hz] = TERRAIN.shrine; for (let k = 0; k < 6; k++) lamp(hx - 6.5 + k * 2.6, height(hx, hz) + (k % 5 ? 3.1 : 1.6), hz - 6.4, k % 5 ? .8 : 1.1, tor * .5, k * .13); }
    // vehicles, bridge, palisade, camps
    for (let k = 0; k < VEHICLES.length; k++) { const q = pose(k, t, PO); if (!q.shown) continue; if (VEHICLES[k].kind) this.raft.put(q.x, q.y, q.z, q.yaw, 1, 0, 0, 0, 0, WHT, 0); else this.ship.put(q.x, q.y, q.z, q.yaw, 1, 0, clamp(q.v / 5), 0, q.roll * .5, WHT, h2(k, 5)); }
    for (let k = 0; k < NPONT; k++) { const q = pontoon(k, t, PO); if (q.shown) this.pont.put(q.x, q.y, q.z, q.yaw, 1, 0, 0, 0, q.roll, WHT, 0); }
    for (const [x, z, y, row, yaw, sc] of PANELS) { const f = panelFall(x, row, t), burnt = row === 0 && t > 49.4 && f > .5; this.panel.put(x, y - (burnt ? 1.2 : 0), z, yaw, sc, 0, 0, 0, f * .92, WHT, 0); }
    for (let c = 0; c < CATS.length; c++) { let last = -9, next = 99; for (const q of SHOTS) if (q[1] === c) { if (q[0] <= t) last = Math.max(last, q[0]); else next = Math.min(next, q[0]); } const u = t - last, arm = Math.max(u < 1.6 ? 1 - ss(.35, 1.5, u) : 0, 0) + (next - t < .16 ? ss(.16, 0, next - t) : 0); const [x, z] = CATS[c], zz = z + riverZ(x); this.cat.put(x, height(x, zz), zz, 0, 1.15, 0, 0, -clamp(arm) * 1.05, 0, WHT, 0); }
    for (const q of TENTS) { const b = clamp((t - q.burn) / 6); this.tent.put(q.x, height(q.x, q.z) - .1 - b * 2.4 * q.s, q.z, q.r, q.s * (1 - b * .12), 0, 0, 0, 0, WHT, 0); }
    // fire and its smoke, stateless
    for (let k = 0; k < FIRES.length; k++) { const q = FIRES[k], on = ss(q.t0, q.t0 + 1.2, t) * (1 - ss(q.t1 - 1.5, q.t1, t)); if (on < .01) continue; const z = q.z + (q.bank ? riverZ(q.x) : 0), y = Math.max(0, height(q.x, z)), h = h2(k, 501), big = q.r > 1.5; for (let j = 0; j < (big ? 3 : 1); j++) this.fire.put(q.x + (j - 1) * q.r * .55 * (big ? 1 : 0), y, z + (h2(k, j + 510) - .5) * q.r, q.r * (.75 + .4 * h2(k, j + 520)) * on, on, 0, 0, (h + j * .31) % 1); lamp(q.x, y + q.r * .9, z, q.r * (big ? 1.7 : 1.2), on * (big ? .22 : .4), h); if (big) for (let j = -2; j <= 2; j++) this.splat(q.x + j * 4, z + (j % 2) * 5, on * .55);
      if (big) for (let j = 0; j < 4; j++) { const u = (t * .16 + h + j / 4) % 1, age = u * 6.2; if (t - q.t0 < age) continue; this.dust.put(q.x + age * 2.1 + Math.sin(age + h * 9) * 1.4, y + 2.5 + age * 3.3, z + age * .8, q.r * (.8 + u * 2.6), 2, 0, .34 * Math.min(1, u * 6) * (1 - u) * on, (h * 7 + j * .37) % 1); } }
    const p = s.p; for (let k = 0; k < NP; k++) if (p.plife[k] > 0) { const u = p.page[k] / p.plife[k], kd = p.pkd[k], r = p.psz[k] * (kd === 1 || kd === 3 ? .55 + u * .8 : .8 + u * 2.2), al = (kd === 0 ? .36 : kd === 1 ? .75 : kd === 2 ? .22 : .8) * Math.min(1, u * 7) * (1 - u); this.dust.put(p.px[k] + p.pvx[k] * ex, p.py[k] + p.pvy[k] * ex, p.pz[k] + p.pvz[k] * ex, r, kd, 0, al, (k * .6180339) % 1); }
    const r = s.ar; for (let k = 0; k < NAR; k++) { const T = t - r.at0[k], st = r.akd[k] === 2; if (T < 0 || T > r.atl[k] + (st ? 0 : 2.4)) continue; const l = Math.min(T, r.atl[k]), stuck = T > r.atl[k], x = r.ax0[k] + r.avx[k] * l, y = r.ay0[k] + r.avy[k] * l - 4.905 * l * l, z = r.az0[k] + r.avz[k] * l; if (st) { this.stone.put(x, y, z, T * 5, 1.25, 0, 0, 0, 0, WHT, 0); continue; } if (stuck && height(x, z) < .1) continue; this.arrow.put(x, y, z, stuck ? .45 : .85, r.avx[k], r.avy[k] - 9.81 * l, r.avz[k], stuck ? .8 * (1 - (T - r.atl[k]) / 2.4) : .92); }
    if (mist > .05) for (let k = 0; k < 90; k++) { const x = -420 + ((h2(k, 301) * 840 + t * 1.6) % 840), z = k < 60 ? -80 + h2(k, 302) * 160 : -700 + h2(k, 302) * 1080; this.mist.put(x, 3 + h2(k, 303) * 4, z, 38 + h2(k, 304) * 45, mist * .30, 0, 0, h2(k, 305)); }
    for (const b of [...this.hi, ...this.lo, ...X, ...Qs]) b.end();
  }
  private splat(x: number, z: number, v: number) { const cx = (x - GX0) / GC, cz = (z - GZ0) / GC, i0 = Math.floor(cx), j0 = Math.floor(cz); for (let j = j0 - 3; j <= j0 + 3; j++) for (let i = i0 - 3; i <= i0 + 3; i++) { if (i < 0 || j < 0 || i >= GX || j >= GZ) continue; const d = ((i + .5 - cx) ** 2 + (j + .5 - cz) ** 2), q = (j * GX + i) * 4 + 2; fx[q] = Math.min(255, fx[q] + v * 105 * Math.exp(-d * .42)); } }
}


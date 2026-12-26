import * as THREE from 'three';
import { COL, GROUPS } from './battle.config';
import { ANIM_PARS, boatGeo, flagGeo, kingParty, MODELS, planksGeo, torchGeo } from './models';
import { FOG, fx, GC, GX, GX0, GZ, GZ0, HEAD, patch, U } from './shared';
import { NOISE } from './glsl';
import { NAR, NB, NP, S, TYPES, type Sim } from './sim';
import { height } from './terrain';
import { clamp, h2, lerp, wrap } from './util';
export const SCALE = [1.32, 1.32, 1.34, 1.42, 1.34, 1.3, 1.3, 1.32, 1.4];
const TALL = [2.9, 2, 5, 4.5, 2.7, 2.6, 3.4, 2.6, 3.4];
const L = (h: string) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const CLOTH: number[][][] = [
  ['#2b3c86', '#31489a', '#25336f', '#70492b', '#7d5533', '#3a4a8c'].map(L), ['#34509c', '#7d5533', '#2b3c86'].map(L), ['#2f4390', '#6d4a2c'].map(L), ['#2f4390'].map(L), ['#3557b8'].map(L),
  ['#8c2a20', '#7a2a24', '#6f6a66', '#99362a', '#5f5450'].map(L), ['#7a221b', '#8f2c22', '#5d5c5e'].map(L), ['#8a3426', '#6e6761', '#7c3a2c', '#594f4a'].map(L), ['#a3281c'].map(L)];
const FLAG = [L('#3350b4'), L('#b0301f')];
const VERT = { pars: ANIM_PARS, normal: `vec3 pp=position;deform(pp,objectNormal);`, begin: `transformed=pp;vTint=aCloth>1.5?coat(iB.w)/max(color.rgb,vec3(.01)):aCloth>.5?iB.rgb/max(color.rgb,vec3(.01)):vec3(1.);` };
export const unitMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { ...VERT, key: 'unit', fpars: 'varying vec3 vTint;', color: 'diffuseColor.rgb*=vTint;' });
const boatMat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { ...VERT, key: 'unit', fpars: 'varying vec3 vTint;', color: 'diffuseColor.rgb*=vTint;' });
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
export class Units {
  hi: Batch[] = []; lo: Batch[] = []; flags: Batch; torches: Batch; boat: Batch; planks: Batch; kingE: Batch; kingB: Batch; horseless: number[] = []; dust: Quads; glow: Quads; arrow: Quads; mist: Quads; bill!: THREE.InstancedMesh; bill4: Float32Array; billA: THREE.InstancedBufferAttribute; billN = 0; billC: THREE.InstancedBufferAttribute; carriers: number[] = []; bearers: number[] = []; lodPx = 14; billPx = 6;
  private v = new THREE.Vector3(); private cloth: number[][]; private atlas: THREE.WebGLRenderTarget;
  constructor(private scene: THREE.Scene, private sim: Sim, ren: THREE.WebGLRenderer) {
    const cnt = TYPES.map((_, t) => { let n = 0; for (let i = 0; i < sim.N; i++) if (sim.type[i] === t) n++; return n; });
    TYPES.forEach((t, k) => { this.hi.push(new Batch(scene, MODELS[t](1), cnt[k])); this.lo.push(new Batch(scene, MODELS[t](0), cnt[k])); });
    this.cloth = Array.from({ length: sim.N }, (_, i) => { const p = CLOTH[sim.type[i]], c = p[Math.floor(h2(i, 201) * p.length)], v = .85 + h2(i, 202) * .35; return [c[0] * v, c[1] * v, c[2] * v]; });
    for (let i = 0; i < sim.N; i++) { const g = GROUPS[sim.grp[i]]; if ((g.torch ?? 0) > h2(i, 41)) this.carriers.push(i); if (g.flag && (sim.idx[i] === 3 || (g.count > 100 && sim.idx[i] === 48))) this.bearers.push(i); }
    this.flags = new Batch(scene, flagGeo(), 80, true, boatMat); this.torches = new Batch(scene, torchGeo(), this.carriers.length + 1, false); this.boat = new Batch(scene, boatGeo(), NB, true, boatMat); this.planks = new Batch(scene, planksGeo(), 1); this.kingE = new Batch(scene, kingParty(1, 2.9, -.35), 1, true, boatMat); this.kingB = new Batch(scene, kingParty(1, .55, -.6), 1, true, boatMat);
    this.dust = new Quads(scene, NP, `float r=qa.w;float a=vB.w*6.;mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));vP=position.xy;vec2 q=m*position.xy*r;vW=qa.xyz+R*q.x+Up*q.y;`,
      `float d=length(vP);if(d>1.)discard;float n=fbm3(vP*1.9+vB.w*37.);float a=smoothstep(1.,.15,d)*(.35+.9*n)*vB.z;vec3 lit=uSkyC*.30+uSunC*(.12+.16*max(uSunD.y,0.));float back=pow(max(dot(normalize(vW-cameraPosition),uSunD),0.),4.)*uGlow;vec3 c=vB.x<.5?vec3(.66,.52,.36):vB.x<1.5?vec3(.9,.92,.92):vB.x<2.5?vec3(.2,.19,.19):vec3(.75,.6,.3);c=c*(lit+uSunC*back*.25);c+=c*vec3(1.,.5,.17)*fxAt(vW.xz).b*3.;gl_FragColor=vec4(fogIt(c,vW),a);`);
    this.glow = new Quads(scene, 400, `float f=.85+.3*vnoise(vec2(uT*7.,qb.w*90.));vW=qa.xyz;float D=length(cameraPosition-vW);float r=max(qa.w,D*2.1/uFocal)*f;vW+=R*position.x*r+Up*position.y*r;`, `float d=length(vP);float c=smoothstep(.34,.0,d),h=pow(max(1.-d,0.),3.);gl_FragColor=vec4((vec3(1.,.82,.5)*c*2.2+vec3(1.,.42,.1)*h*.5)*vB.x,1.);`, true, 5);
    // arrows: thin streaks along the velocity
    this.arrow = new Quads(scene, NAR, `vec3 V=qb.xyz;vec3 d=normalize(V);vec3 c=cameraPosition-qa.xyz;float D=length(c);vec3 s=normalize(cross(d,c));float w=max(.035,D*.85/uFocal);vW=qa.xyz+d*position.y*qa.w+s*position.x*w;`, `float a=1.-smoothstep(.5,1.,abs(vP.x))*.6;gl_FragColor=vec4(vec3(.055,.045,.035),a*vB.w*mix(1.,.38,smoothstep(150.,420.,length(vW-cameraPosition))));`, false, 4);
    this.mist = new Quads(scene, 90, `float r=qa.w;vW=qa.xyz+R*position.x*r+Up*position.y*r*.32;`, `float d=length(vP);if(d>1.)discard;float a=smoothstep(1.,.0,d)*fbm3(vP*2.2+vB.w*50.+uT*.02)*vB.x;gl_FragColor=vec4(fogIt(uFogC*1.12,vW),a);`, false, 2);
    // impostors for units only a few pixels tall: 8 view angles per type
    this.atlas = this.bake(ren); this.bill4 = new Float32Array(sim.N * 4); this.billA = new THREE.InstancedBufferAttribute(this.bill4, 4); this.billC = new THREE.InstancedBufferAttribute(new Float32Array(sim.N * 4), 4); const g = new THREE.PlaneGeometry(1, 1); g.setAttribute('qa', this.billA); g.setAttribute('qb', this.billC);
    this.bill = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uAtlas: { value: this.atlas.texture } }, vertexShader: `attribute vec4 qa,qb;varying vec2 vU;varying vec3 vW;void main(){float s=qb.y;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 c=qa.xyz+vec3(0.,s*.22,0.);vW=c+R*position.x*s+Up*position.y*s;vec3 d=cameraPosition-c;float a=atan(d.x,d.z)-qa.w;float k=floor(mod(a/6.28318+.0625,1.)*8.);vU=vec2((k+uv.x)/8.,(qb.x+uv.y)/${TYPES.length}.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: `${HEAD}uniform sampler2D uAtlas;varying vec2 vU;varying vec3 vW;${NOISE}${FOG}void main(){vec4 t=texture2D(uAtlas,vU);if(t.a<.4)discard;vec3 c=t.rgb*(uSkyC*.33+uSunC*.2);c+=t.rgb*vec3(1.,.5,.17)*fxAt(vW.xz).b*3.;gl_FragColor=vec4(fogIt(c,vW),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }), sim.N); this.bill.boundingSphere = EVERYWHERE; this.bill.frustumCulled = false; scene.add(this.bill); const I = new THREE.Matrix4(); for (let i = 0; i < sim.N; i++) this.bill.setMatrixAt(i, I);
  }
  dispose() { for (const b of [...this.hi, ...this.lo, this.flags, this.torches, this.boat, this.planks, this.kingE, this.kingB]) { this.scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.dispose(); } for (const q of [this.dust, this.glow, this.arrow, this.mist]) { this.scene.remove(q.mesh); q.g.dispose(); } this.scene.remove(this.bill); this.bill.dispose(); this.atlas.dispose(); }
  private bake(ren: THREE.WebGLRenderer) {
    const S0 = 64, rt = new THREE.WebGLRenderTarget(S0 * 8, S0 * TYPES.length, { type: THREE.HalfFloatType }), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.5, .5, .5, -.5, -20, 20), mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    const old = ren.getClearAlpha(), tm = ren.toneMapping; ren.toneMapping = THREE.NoToneMapping; ren.setClearAlpha(0); ren.setRenderTarget(rt); ren.clear(); ren.autoClear = false; rt.scissorTest = true;
    TYPES.forEach((t, k) => { const g = MODELS[t](0), c = g.attributes.color, cl = g.attributes.aCloth, a = CLOTH[k][0]; for (let i = 0; i < c.count; i++) if (cl.getX(i) > 1.5) c.setXYZ(i, .24, .15, .09); else if (cl.getX(i) > .5) c.setXYZ(i, a[0], a[1], a[2]); const m = new THREE.Mesh(g, mat); sc.add(m); const s = k === 2 || k === 3 ? 6.4 : 3.9; m.scale.setScalar(1 / s); m.position.y = -.24;
      for (let q = 0; q < 8; q++) { const an = q / 8 * Math.PI * 2, e = .7; cam.position.set(Math.sin(an) * Math.cos(e), Math.sin(e), Math.cos(an) * Math.cos(e)); cam.lookAt(0, 0, 0); rt.viewport.set(q * S0, k * S0, S0, S0); rt.scissor.set(q * S0, k * S0, S0, S0); ren.render(sc, cam); } sc.remove(m); g.dispose(); });
    ren.setRenderTarget(null); ren.autoClear = true; ren.setClearAlpha(old); ren.toneMapping = tm; return rt;
  }
  /** fills every batch for this frame; `ex` = seconds since the last fixed step (0 while recording) */
  update(cam: THREE.PerspectiveCamera, focal: number, ex: number, night: number, mist: number) {
    const s = this.sim, a = s.a, v = this.v, t = s.time + ex; for (let k = 0; k < this.hi.length; k++) this.hi[k].n = this.lo[k].n = 0; this.flags.n = this.torches.n = this.boat.n = this.planks.n = this.kingE.n = this.kingB.n = this.dust.n = this.glow.n = this.arrow.n = this.mist.n = 0; this.billN = 0;
    const VP = cam.projectionMatrix, e = cam.matrixWorldInverse, fx1 = VP.elements[0], fy1 = VP.elements[5], gone = s.sc[1] > 0;
    const C = this.billC.array as Float32Array;
    for (let i = 0; i < s.N; i++) {
      const st = a.st[i]; if (st === S.GONE) continue; const ty = s.type[i]; let x = a.x[i], y = a.y[i], z = a.z[i], yaw = a.yaw[i], atk = a.atk[i];
      if (ty === 4 && s.sc[7]) continue; if (st === S.ABOARD) { const b = a.boat[i], n = a.tm[i], w = s.b.byaw[b], lx = (n % 2 ? .45 : -.45) * 1.3, lz = (-2.6 + Math.floor(n / 2) * 1.5) * 1.3; x = s.b.bx[b] + Math.cos(w) * lx + Math.sin(w) * lz; z = s.b.bz[b] - Math.sin(w) * lx + Math.cos(w) * lz; y = -.25; yaw = w; atk = 0; const u = clamp((t - a.cd[i]) / .9); if (u < 1) { yaw = Math.atan2(x - a.ox[i], z - a.oz[i]); x = lerp(a.ox[i], x, u); z = lerp(a.oz[i], z, u); y = lerp(.6, -.25, u) + Math.sin(u * 3.14) * .9; } }
      else { x += a.vx[i] * ex; z += a.vz[i] * ex; }
      v.set(x, y + 1.5, z).applyMatrix4(e); const d = -v.z, mg = 9 + d * .02; if (d < -mg || Math.abs(v.x) * fx1 > d + mg * fx1 * 2 || Math.abs(v.y) * fy1 > d + mg * fy1 * 2) continue;
      const sc = SCALE[ty] * (.95 + .1 * s.h[i]), px = TALL[ty] * sc * focal / Math.max(d, 1); if (px < this.billPx && ty !== 3) { const q = this.billN++ * 4; this.bill4[q] = x; this.bill4[q + 1] = y; this.bill4[q + 2] = z; this.bill4[q + 3] = yaw; C[q] = ty; C[q + 1] = (ty === 2 ? 6.4 : 3.9) * sc; continue; }
      (px > this.lodPx ? this.hi : this.lo)[ty].put(x, y, z, yaw, sc, a.ph[i], a.gait[i], atk, a.fall[i], this.cloth[i], s.h[i] * .994);
      if (ty === 3 && !gone) this.kingE.put(x, y, z, yaw, sc, 0, 0, 0, 0, this.cloth[i], 0);
    }
    this.billA.needsUpdate = this.billC.needsUpdate = true; this.bill.count = this.billN; this.bill.visible = this.billN > 0;
    for (let k = 0; k < this.bearers.length; k++) { const i = this.bearers[k], st = a.st[i]; if (st === S.FORM || st === S.ROUT) if (st === S.FORM) this.flags.put(a.x[i] + a.vx[i] * ex, a.y[i] + .6, a.z[i] + a.vz[i] * ex, a.yaw[i], 1.35, 0, 0, 0, 0, FLAG[s.side[i]], s.h[i]); }
    // torches burn until dawn; they light the FX map
    const tor = clamp(night); if (tor > .01) for (let k = 0; k < this.carriers.length; k++) {
      const i = this.carriers[k], x = a.x[i] + a.vx[i] * ex, z = a.z[i] + a.vz[i] * ex, y = a.y[i], w = a.yaw[i], hy = this.sim.type[i] === 7 ? 0 : 1.1; this.torches.put(x, y + hy, z, w, 1.3, 0, 0, 0, 0, this.cloth[i], 0); const lx = .6, gx = x + Math.cos(w) * lx, gz = z - Math.sin(w) * lx; this.glow.put(gx, y + hy + 3.75, gz, 1.5, tor, 0, 0, s.h[i]); this.splat(gx, gz, tor * (.8 + .2 * Math.sin(t * 11 + i)));
      const wy = y + hy + 3.7; if (height(gx, gz + 0) < .4 || gz > -75) { const cy = cam.position.y, u = wy / (wy + cy), rx = gx + (cam.position.x - gx) * u, rz = gz + (cam.position.z - gz) * u; if (height(rx, rz) < 0) this.glow.put(rx, .15, rz, 1.1, tor * .55, 0, 0, s.h[i] + .3); }
    }
    for (let k = 0; k < NB; k++) { const b = s.b, w = b.byaw[k], x = b.bx[k] + Math.sin(w) * b.bv[k] * ex, z = b.bz[k] + Math.cos(w) * b.bv[k] * ex, go = b.bgo[k] ? 1 : 0; this.boat.put(x, .02 + .05 * Math.sin(t * 1.7 + k), z, w, k ? 1.3 : 1.55, 0, go, 0, 0, FLAG[0], h2(k, 5)); if (k === 0 && gone) { const kw = s.kingWalk(t), kx = lerp(a.x[s.kingI], x, kw), kz = lerp(a.z[s.kingI], z, kw); this.kingB.put(kx, lerp(Math.max(0, height(kx, kz)), .05, kw * kw) + (kw < 1 ? Math.abs(Math.sin(t * 11)) * .1 : 0), kz, kw < 1 ? Math.atan2(x - a.x[s.kingI], z - a.z[s.kingI]) + wrap(w - Math.atan2(x - a.x[s.kingI], z - a.z[s.kingI])) * clamp(kw * 4 - 3) : w, 1.5, 0, 0, 0, 0, FLAG[0], 0); const u = s.sc[2]; if (u > 0) this.planks.put(x, lerp(-1.6, .05, u * u * (3 - 2 * u)), z, w, 1.45, 0, 0, 0, 0, FLAG[0], 0); } }
    const p = s.p; for (let k = 0; k < NP; k++) if (p.plife[k] > 0) { const u = p.page[k] / p.plife[k], kd = p.pkd[k], r = p.psz[k] * (kd === 1 || kd === 3 ? .55 + u * .8 : .8 + u * 2.2), al = (kd === 0 ? .4 : kd === 1 ? .75 : kd === 2 ? .22 : .8) * Math.min(1, u * 7) * (1 - u); this.dust.put(p.px[k] + p.pvx[k] * ex, p.py[k] + p.pvy[k] * ex, p.pz[k] + p.pvz[k] * ex, r, kd, 0, al, (k * .6180339) % 1); }
    const r = s.ar; for (let k = 0; k < NAR; k++) { const T = t - r.at0[k]; if (T < 0 || T > r.atl[k] + 2.4) continue; const l = Math.min(T, r.atl[k]), stuck = T > r.atl[k]; if (stuck && r.akd[k] === 1 && T > r.atl[k] + .8) continue; if (stuck && height(r.ax0[k] + r.avx[k] * l, r.az0[k] + r.avz[k] * l) < .1) continue; const vy = r.avy[k] - 9.81 * l; this.arrow.put(r.ax0[k] + r.avx[k] * l, r.ay0[k] + r.avy[k] * l - 4.905 * l * l, r.az0[k] + r.avz[k] * l, stuck ? .45 : .85, r.avx[k], vy, r.avz[k], stuck ? .8 * (1 - (T - r.atl[k]) / 2.4) : .92); }
    if (mist > .05) for (let k = 0; k < 90; k++) { const x = -420 + ((h2(k, 301) * 840 + t * 1.6) % 840), z = k < 55 ? -80 + h2(k, 302) * 160 : -700 + h2(k, 302) * 1080; this.mist.put(x, 3 + h2(k, 303) * 4, z, 38 + h2(k, 304) * 45, mist * .30, 0, 0, h2(k, 305)); }
    for (const b of this.hi) b.end(); for (const b of this.lo) b.end(); for (const b of [this.flags, this.torches, this.boat, this.planks, this.kingE, this.kingB]) b.end(); this.dust.end(); this.glow.end(); this.arrow.end(); this.mist.end();
  }
  private splat(x: number, z: number, v: number) { const cx = (x - GX0) / GC, cz = (z - GZ0) / GC, i0 = Math.floor(cx), j0 = Math.floor(cz); for (let j = j0 - 3; j <= j0 + 3; j++) for (let i = i0 - 3; i <= i0 + 3; i++) { if (i < 0 || j < 0 || i >= GX || j >= GZ) continue; const d = ((i + .5 - cx) ** 2 + (j + .5 - cz) ** 2), q = (j * GX + i) * 4 + 2; fx[q] = Math.min(255, fx[q] + v * 105 * Math.exp(-d * .42)); } }
}
void COL;

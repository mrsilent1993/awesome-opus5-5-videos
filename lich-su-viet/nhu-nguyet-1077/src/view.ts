import * as THREE from 'three';
import { CAMERA, DIPS, GROUPS, HEIGHT, LIGHT, NIGHT, WIDTH, ZOOM } from './battle.config';
import { fbm, noise2 } from './util';
import { U } from './shared';
import { type Sim } from './sim';
import { clamp, lerp, RAD, ss, wrap } from './util';
export const FOCAL1 = HEIGHT / 2 / Math.tan(25 * RAD); // zoom 1.0x = 50 degrees vertical
const seg = <T extends { t: number }>(L: T[], t: number) => { let i = 0; while (i < L.length - 2 && L[i + 1].t <= t) i++; return i; };
const P = [0, 1, 2, 3].map(() => new Float64Array(6)), OUT = new Float64Array(6);
export class View {
  cam = new THREE.PerspectiveCamera(50, WIDTH / HEIGHT, 2, 9000); zoom = 1; hdg = 0; alt = 0; focal = FOCAL1; look = new THREE.Vector3(); night = 1; mist = 0; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; exposure = 1;
  private c1 = new THREE.Color(); private f = new THREE.Vector3(); private hrz: string[] = [];
  constructor(scene: THREE.Scene) {
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(3072, 3072); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .35; scene.add(this.sun, this.sun.target); this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(this.hemi); void this.hrz;
  }
  private way(i: number, sim: Sim, o: Float64Array) { const w = CAMERA[clamp(i, 0, CAMERA.length - 1)], n = w.on ? sim.start[GROUPS.findIndex(g => g.id === w.on)] : -1, ax = n < 0 ? 0 : sim.a.x[n], az = n < 0 ? 0 : sim.a.z[n]; o[0] = w.p[0] + ax; o[1] = w.p[1]; o[2] = w.p[2] + az; o[3] = w.look[0] + ax; o[4] = w.look[1]; o[5] = w.look[2] + az; }
  update(sim: Sim, t: number, free: boolean, ren: THREE.WebGLRenderer) {
    // non-uniform Catmull-Rom through the way points
    const i = seg(CAMERA, t); for (let k = 0; k < 4; k++) this.way(i - 1 + k, sim, P[k]); const T = (k: number) => CAMERA[clamp(k, 0, CAMERA.length - 1)].t, t1 = T(i), t2 = T(i + 1), h = t2 - t1, u = clamp((t - t1) / h), t0 = i > 0 ? T(i - 1) : t1 - h, t3 = i + 2 < CAMERA.length ? T(i + 2) : t2 + h, u2 = u * u, u3 = u2 * u;
    for (let c = 0; c < 6; c++) { const a = P[1][c], b = P[2][c]; let m1 = i === 0 ? (b - a) / h : ((b - P[0][c]) / (t2 - t0)), m2 = i + 2 >= CAMERA.length ? 0 : (P[3][c] - a) / (t3 - t1); const s = (b - a) / h; if (c === 1) { m1 = m1 * s <= 0 ? 0 : Math.sign(s) * Math.min(Math.abs(m1), 3 * Math.abs(s)); m2 = m2 * s <= 0 ? 0 : Math.sign(s) * Math.min(Math.abs(m2), 3 * Math.abs(s)); } OUT[c] = (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m1 + (3 * u2 - 2 * u3) * b + (u3 - u2) * h * m2; }
    const cam = this.cam; if (!free) {
      const dr = OUT[1] / 260, dx = (noise2(t * .55, 3) - .5) * 3.2 * dr, dy = (noise2(t * .5, 13) - .5) * 2.2 * dr; cam.position.set(OUT[0] + dx, OUT[1] + dy, OUT[2] + (noise2(t * .45, 23) - .5) * 3 * dr); this.look.set(OUT[3] + (noise2(t * .8, 33) - .5) * 1.6 * dr, OUT[4], OUT[5] + (noise2(t * .7, 43) - .5) * 1.6 * dr);
      const z = seg(ZOOM.map(q => ({ t: q[0] })), t), a = ZOOM[z], b = ZOOM[z + 1]; this.zoom = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), ss(a[0], b[0], t))); cam.up.set(0, 1, 0); cam.lookAt(this.look); cam.rotateZ((fbm(t * .4, 7, 2) - .5) * .018);
    }
    this.focal = FOCAL1 * this.zoom; const fov = 2 * Math.atan(HEIGHT / 2 / this.focal) / RAD; if (Math.abs(cam.fov - fov) > 1e-6) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); U.uFocal.value = this.focal;
    cam.getWorldDirection(this.f); this.hdg = ((Math.atan2(this.f.x, -this.f.z) / RAD) + 360) % 360; this.alt = cam.position.y; if (free) this.look.copy(cam.position).addScaledVector(this.f, cam.position.y / Math.max(.2, -this.f.y));
    // light
    const j = seg(LIGHT, t), A = LIGHT[j], B = LIGHT[j + 1], q = ss(A.t, B.t, t), mix = (o: THREE.Color, a: string, b: string) => o.set(a).lerp(this.c1.set(b), q), L = (k: 'sunI' | 'hemiI' | 'fogD' | 'mist' | 'exp' | 'glow' | 'el') => lerp(A[k], B[k], q);
    const az = (A.az + wrap((B.az - A.az) * RAD) / RAD * q) * RAD, el = L('el') * RAD, S = U.uSunD.value; S.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    let dip = 1; for (const [c, w] of DIPS) dip *= 1 - .92 * (1 - ss(0, w, Math.abs(t - c))); mix(this.sun.color, A.sun, B.sun); this.sun.intensity = L('sunI') * dip; mix(this.hemi.color, A.sky, B.sky); mix(this.hemi.groundColor, A.ground, B.ground); this.hemi.intensity = L('hemiI');
    U.uSunC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity); U.uSkyC.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity); U.uGndC.value.copy(this.hemi.groundColor); mix(U.uFogC.value, A.fog, B.fog); mix(U.uTopC.value, A.top, B.top); U.uFogD.value = L('fogD'); U.uMist.value = this.mist = L('mist'); U.uGlow.value = L('glow'); { const n = seg(NIGHT.map(q => ({ t: q[0] })), t), a = NIGHT[n], b = NIGHT[n + 1]; this.night = lerp(a[1], b[1], ss(a[0], b[0], t)); } U.uNight.value = this.night; U.uT.value = t; ren.toneMappingExposure = this.exposure = L('exp');
    // shadow box follows the view, snapped to texels
    const D = cam.position.distanceTo(this.look), half = clamp(D * HEIGHT / 2 / this.focal * 1.45, 55, 330), sc = this.sun.shadow.camera, tx = half * 2 / 3072; const x = Math.round(this.look.x / tx) * tx, z = Math.round(this.look.z / tx) * tx; this.sun.target.position.set(x, 0, z); this.sun.position.set(x, 0, z).addScaledVector(S, 900); sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 300; sc.far = 1700; sc.updateProjectionMatrix(); this.sun.target.updateMatrixWorld();
  }
}

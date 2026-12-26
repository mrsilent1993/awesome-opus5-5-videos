import * as THREE from 'three';
import { TERRAIN } from './battle.config';
import { GROUND, NOISE } from './glsl';
import { Build } from './models';
import { FOG, HEAD, patch, U } from './shared';
import { rampAt, fieldTexture, height, rel, riverAt, riverZ, roadAt, terrainGeometries } from './terrain';
import { fbm, h2, TAU } from './util';

export function buildWorld(scene: THREE.Scene) {
  U.uField.value = fieldTexture();
  const ground = patch(new THREE.MeshLambertMaterial(), {
    key: 'ground', fpars: GROUND, color: `vec4 F=fieldAt(vW.xz);float fw=length(fwidth(vW.xz))*.7;vec3 g0=ground(vW.xz,F,fw);float tr=fxAt(vW.xz).r;tr=smoothstep(.02,.75,tr*(.65+.7*vnoise(vW.xz*.35)));g0=mix(g0,vec3(.2,.145,.09)*(.7+.6*vnoise(vW.xz*.8)),tr*.72);diffuseColor.rgb=g0;`,
    fnormal: `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(gBump)*r1+dFdy(gBump)*r2);normal=normalize(abs(det)*normal-gr*.8);}`,
  });
  for (const g of terrainGeometries()) { const m = new THREE.Mesh(g, ground); m.receiveShadow = true; scene.add(m); }
  // water: one sheet at y = 0, visible where the ground lies below it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3200, 1100).rotateX(-Math.PI / 2).translate(0, 0, 250), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${HEAD}varying vec3 vW;${NOISE}${FOG}
    float wv(vec2 p){vec2 f=vec2(uT*1.1,uT*.12);return vnoise(p*.32-f*.32)*.6+vnoise(p*.95-f*.9+5.)*.28+vnoise(p*2.7-f*1.9)*.12;}
    void main(){vec4 F=fieldAt(vW.xz);if(F.r>.12)discard;float foam=fxAt(vW.xz).g;vec3 v=cameraPosition-vW;float L=length(v);v/=L;float e=.35+L*.0012,k=1./(1.+L*.0022);
     float a=wv(vW.xz),bx=wv(vW.xz+vec2(e,0.))-a,bz=wv(vW.xz+vec2(0.,e))-a;float am=(.42+foam*1.6)*k;vec3 n=normalize(vec3(-bx/e*am,1.,-bz/e*am));
     float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);vec3 sky=mix(uFogC,uTopC,clamp(r.y*1.3,0.,1.));
     float d=clamp(-F.r,0.,3.);vec3 lit=uSkyC*.32+uSunC*max(uSunD.y,.05)*.24;vec3 body=mix(vec3(.3,.25,.17),vec3(.10,.125,.105),smoothstep(.1,2.,d))*lit;
     float sp=pow(max(dot(r,uSunD),0.),mix(90.,260.,k));vec3 c=mix(body,sky,clamp(fr*1.15+.06,0.,1.))+uSunC*sp*1.5*(.4+uGlow);
     float rip=smoothstep(.5,.78,vnoise(vW.xz*vec2(1.1,1.9)+vec2(uT*.9,-uT*.5))*.55+vnoise(vW.xz*4.1-uT)*.25+foam*.26);c=mix(c,(uSkyC*.42+uSunC*.22)*vec3(.95,.93,.88),clamp(rip*(.25+foam)*smoothstep(0.,.2,foam),0.,.55));
     float t=fxAt(vW.xz+v.xz*3.).b;c+=vec3(1.,.5,.16)*t*(.35+1.6*smoothstep(.45,.8,vnoise(vW.xz*vec2(1.4,.5))));
     float al=smoothstep(.12,-.5,F.r)*.94;gl_FragColor=vec4(fogIt(c,vW),clamp(al+rip*foam*.5,0.,1.));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` })); water.renderOrder = 1; scene.add(water);
  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}`,
    fragmentShader: `${HEAD}varying vec3 vD;${NOISE}void main(){vec3 d=normalize(vD);float s=max(dot(d,uSunD),0.);vec3 c=mix(uFogC,uTopC,smoothstep(0.,.5,d.y));float cl=fbm3(d.xz/(d.y+.12)*1.6+uT*.004);c=mix(c,uFogC*1.15,smoothstep(.45,.8,cl)*.5*smoothstep(0.,.2,d.y));c+=uSunC*(pow(s,6.)*.3*uGlow+smoothstep(.9993,.9997,s)*3.+pow(s,350.)*.5);gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` })); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  scenery(scene);
}
function leaf(b: Build, c: [number, number, number], len: number, w: number, yaw: number, pitch: number, col: string) { const g = new THREE.PlaneGeometry(w, len, 1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / len + .5; p.setY(i, y * len); p.setZ(i, y * y * len * .35); if (y > .9 || y < .1) p.setX(i, p.getX(i) * .2); } g.computeVertexNormals(); b.add(g, col, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')).setPosition(...c), [0, 0, 0, 0]); }
function bamboo() { const b = new Build(0); for (let i = 0; i < 7; i++) { const a = h2(i, 1) * TAU, r = .3 + h2(i, 2) * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r, H = 8 + h2(i, 3) * 4, ox = Math.cos(a) * 1.1, oz = Math.sin(a) * 1.1; b.limb([x, 0, z], [x + ox * .5, H * .6, z + oz * .5], .09, .07, '#6f7a3a'); b.limb([x + ox * .5, H * .6, z + oz * .5], [x + ox * 1.9, H, z + oz * 1.9], .07, .03, '#7f8a44');
  for (let k = 0; k < 5; k++) { const u = .42 + k * .135, q = 1.05 + h2(i * 9 + k, 4) * .75, dr = u > .6 ? .5 + (u - .6) / .4 * 1.4 : u / .6 * .5, y = H * u; b.ell([x + ox * dr + (h2(i, k + 6) - .5), y, z + oz * dr + (h2(i, k + 16) - .5)], [q, q * .55, q], ['#3f5526', '#4c632c', '#5a6f33', '#374b22'][(i + k) % 4], undefined, 0, h2(i, k) * 1, h2(k, i) * 3); } } return b.done(); }
function tree() { const b = new Build(0); b.limb([0, 0, 0], [.2, 6.5, 0], .16, .11, '#8a7c66'); for (let i = 0; i < 9; i++) leaf(b, [.2, 6.4, 0], 2.7, .75, i / 9 * TAU, .75 + (i % 2) * .4, i % 2 ? '#5d7034' : '#4b5f2b'); return b.done(); }
function house() { const b = new Build(0), g = new THREE.BufferGeometry(), w = 2.9, l = 4.6, e = 1.7, r = 4.6, k = 2.7; // hipped thatched roof
  const P = [-w, e, -l, w, e, -l, w, e, l, -w, e, l, 0, r, -k, 0, r, k], I = [0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 3, 5, 4, 3, 4, 0], Q: number[] = []; for (const i of I) Q.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); g.computeVertexNormals(); b.add(g, '#9a7f4c', new THREE.Matrix4());
  b.box([0, 1.0, 0], [4.2, 2.1, 7.4], '#8b6f4c'); b.box([2.12, .95, .3], [.06, 1.8, 1.3], '#33261a'); b.box([0, 4.58, 0], [.4, .26, 5.6], '#6f5a36'); return b.done(); }
function stack() { const b = new Build(1); b.cone([0, 1.0, 0], 1.25, 2.0, '#b0924f', undefined, 0, 1.45, 10); b.cone([0, 2.75, 0], 1.6, 1.55, '#a38546', undefined, 0, .12, 10); b.limb([0, 3.3, 0], [0, 4.2, 0], .06, .05, '#6b5130'); return b.done(); }
function reed() { const b = new Build(0); for (let i = 0; i < 9; i++) leaf(b, [(h2(i, 1) - .5) * 1.6, 0, (h2(i, 2) - .5) * 1.6], 1.6 + h2(i, 3) * 1.3, .13, h2(i, 4) * TAU, .12 + h2(i, 5) * .22, i % 3 ? '#8b8447' : '#6d7438'); return b.done(); }
function tuft() { const b = new Build(0); for (let i = 0; i < 7; i++) leaf(b, [(h2(i, 1) - .5) * .35, 0, (h2(i, 2) - .5) * .35], .4 + h2(i, 3) * .35, .055, h2(i, 4) * TAU, .3, i % 2 ? '#b89a58' : '#a08448'); return b.done(); }
function scenery(scene: THREE.Scene) {
  const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { key: 'scn' }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Up = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const put = (g: THREE.BufferGeometry, L: number[][], shadow = true) => { const m = new THREE.InstancedMesh(g, mat, L.length); L.forEach(([x, z, r, s, sy], i) => { M.compose(new THREE.Vector3(x, height(x, z) - .08, z), Q.setFromAxisAngle(Up, r), new THREE.Vector3(s, s * (sy ?? 1), s)); m.setMatrixAt(i, M); const v = .82 + h2(i, 77) * .36; m.setColorAt(i, C.setRGB(v * (.95 + h2(i, 78) * .12), v, v * .95)); }); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); };
  const free = (x: number, z: number, m = 0) => height(x, z) > 1 && riverAt(x, z) > 74 + m && rampAt(x, z) > 9 && !(z > 0 && Math.abs(x) < 720 && rel(x, z) < 132) && roadAt(x, z) > 11 + m && Math.hypot(x - TERRAIN.shrine[0], z - TERRAIN.shrine[1]) > 17 + m;
  const arena = (x: number, z: number) => (Math.abs(x) < 175 && z > 0 && z < 345) || (Math.abs(x) < 330 && z < 0 && z > -290); // keep the fighting ground open
  const bam: number[][] = [], tr: number[][] = [], ho: number[][] = [], st: number[][] = [], re: number[][] = [], tu: number[][] = [];
  TERRAIN.hamlets.forEach((h, k) => { for (let i = 0, n = 0; i < 400 && n < h.n; i++) { const a = h2(i, 90 + k) * TAU, r = Math.sqrt(h2(i, 92 + k)) * h.r, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; if (free(x, z) && ho.every(q => Math.hypot(q[0] - x, q[1] - z) > 13)) { ho.push([x, z, h2(i, 94) < .5 ? .3 + h2(i, 95) * .3 : 1.85 + h2(i, 95) * .3, .95 + h2(i, 96) * .3]); n++; } }
    for (let i = 0; i < 70; i++) { const a = h2(i, 100 + k) * TAU, r = h.r * (.98 + h2(i, 101 + k) * .28); const x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; if (free(x, z)) bam.push([x, z, a, .8 + h2(i, 102) * .5]); } for (let i = 0; i < 34; i++) { const a = h2(i, 110 + k) * TAU, r = h.r * h2(i, 111 + k), x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; if (free(x, z) && ho.every(q => Math.hypot(q[0] - x, q[1] - z) > 5)) tr.push([x, z, a, .9 + h2(i, 112) * .5]); } });
  for (let i = 0; i < 90; i++) { const x = (h2(i, 120) - .5) * 1700, z = -1250 + h2(i, 121) * 2400; if (arena(x, z)) continue; const n = 3 + Math.floor(h2(i, 122) * 9), an = h2(i, 123) * 3; for (let j = 0; j < n; j++) { const px = x + Math.cos(an) * j * 4.6 + (h2(i * 20 + j, 124) - .5) * 6, pz = z + Math.sin(an) * j * 4.6 + (h2(i * 20 + j, 125) - .5) * 6; if (free(px, pz)) bam.push([px, pz, j, .75 + h2(i * 20 + j, 126) * .6]); } }
  for (let i = 0; i < 300; i++) { const x = (h2(i, 130) - .5) * 1500, z = -1000 + h2(i, 131) * 1900; if (free(x, z, 4) && (!arena(x, z) || (h2(i, 133) < .22 && Math.abs(x) > 60 && z < 90))) st.push([x, z, i, .85 + h2(i, 132) * .5]); }
  for (let i = 0; i < 26000 && re.length < 5200; i++) { const x = (h2(i, 140) - .5) * 1500, z = (h2(i, 141) - .5) * 230, hh = height(x, z); if (hh > -.15 && hh < 1.25 && fbm(x / 26, z / 26, 2) > .47 && roadAt(x, z) > 9 && Math.abs(x) > 20 && !(z < 0 && x > -260 && x < 300) && !(z > 0 && x > -270 && x < 0 && i % 3)) re.push([x, z, i, .8 + h2(i, 142) * .7]); }
  for (let i = 0; i < 24000; i++) { const x = (h2(i, 150) - .5) * 640, z = -160 + h2(i, 151) * 560; if (free(x, z, -2) && fbm(x / 34, z / 34, 2) > .42) tu.push([x, z, i, .75 + h2(i, 152) * .8]); }
  put(bamboo(), bam); put(tree(), tr); put(house(), ho); put(stack(), st); put(reed(), re, false); put(tuft(), tu, false); put(spike(), Array.from({ length: 420 }, (_, i) => { const x = -430 + h2(i, 160) * 860; return [x, riverZ(x) + 47 + h2(i, 161) * 12, Math.PI + (h2(i, 162) - .5) * .5, .8 + h2(i, 163) * .5]; }).filter(q => Math.abs(q[0]) > 12), false); const [sx, sz] = TERRAIN.shrine; put(shrine(), [[sx, sz, Math.PI, 1]]); put(tree(), [[sx - 11, sz + 4, 1, 1.5], [sx + 12, sz + 6, 2, 1.35]]); put(bamboo(), [-15, -9, -3, 4, 10, 16].map((o, i) => [sx + o, sz + 13 + (i % 2) * 3, i, 1.1]));
}
/** sharpened stakes at the southern water line, leaning north */
function spike() { const b = new Build(0); for (let i = 0; i < 3; i++) b.limb([(i - 1) * .7, -1.4, 0], [(i - 1) * .7 + .1, 1.5 - (i % 2) * .3, 1.5], .11, .015, '#4a3a28'); return b.done(); }
/** small riverside shrine; front faces +z of the model */
function shrine() { const b = new Build(1), roof = (w: number, d: number, y: number, r: number) => { const g = new THREE.BufferGeometry(), k = w * .55, P = [-w, y, -d, w, y, -d, w, y, d, -w, y, d, -k, y + r, 0, k, y + r, 0], c = .55; for (const i of [0, 1, 2, 3]) P[i * 3 + 1] += c; const M: number[] = [], add = (...q: number[][]) => q.forEach(v => M.push(...v)), V = (i: number) => P.slice(i * 3, i * 3 + 3), mid = (a: number, e: number) => { const A = V(a), E = V(e); return [(A[0] + E[0]) / 2, y - .1, (A[2] + E[2]) / 2]; }; for (const [a, e, t1, t2] of [[0, 1, 5, 4], [2, 3, 4, 5]]) { const m = mid(a, e); add(V(a), V(t2), m, m, V(t2), V(t1), m, V(t1), V(e)); } add(V(1), V(5), mid(1, 2), mid(1, 2), V(5), V(2), V(3), V(4), mid(3, 0), mid(3, 0), V(4), V(0)); g.setAttribute('position', new THREE.Float32BufferAttribute(M, 3)); g.computeVertexNormals(); b.add(g, '#4d3428', new THREE.Matrix4()); b.box([0, y + r + .1, 0], [k * 2.2, .28, .34], '#5a2a1c'); };
  b.box([0, .35, 0], [15, .9, 11], '#8f887a'); b.box([0, .3, 6.3], [5, .5, 1.6], '#9a9385'); b.box([0, 2.3, -.8], [10, 3.2, 6], '#a58a62'); b.box([0, 2.1, 2.25], [2.4, 2.7, .12], '#5a2418'); for (const s of [-1, 1]) { b.box([3.2 * s, 2.1, 2.25], [1.8, 2.6, .12], '#6d2f1e'); for (const x of [2, 5.6]) b.limb([x * s, .7, 4], [x * s, 4, 4], .22, .2, '#7a2f1f'); } roof(8.3, 6.1, 3.9, 2.9); b.box([0, 1.0, 5], [1.4, .7, .8], '#6e695f'); return b.done(); }


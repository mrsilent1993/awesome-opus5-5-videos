import * as THREE from 'three';
import { X0, X1, Z0, Z1 } from './terrain';
import { NOISE } from './glsl';
/** battlefield FX map: r trample, g foam / ripples, b torch light. 4 m cells over the 1600 x 2400 m map */
export const GX = 400, GZ = 600, GX0 = -800, GZ0 = -1200, GC = 4;
export const fx = new Uint8Array(GX * GZ * 4);
export const fxTex = new THREE.DataTexture(fx, GX, GZ); fxTex.minFilter = fxTex.magFilter = THREE.LinearFilter; fxTex.needsUpdate = true;
export const U = {
  uT: { value: 0 }, uFx: { value: fxTex as THREE.Texture }, uField: { value: null as THREE.Texture | null }, uFogC: { value: new THREE.Color() }, uFogD: { value: .0006 }, uMist: { value: .5 },
  uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color() }, uSkyC: { value: new THREE.Color() }, uGndC: { value: new THREE.Color() }, uTopC: { value: new THREE.Color() }, uGlow: { value: 0 }, uFocal: { value: 1000 }, uNight: { value: 1 },
};
export const HEAD = `uniform float uT,uFogD,uMist,uGlow,uFocal,uNight;uniform sampler2D uFx,uField;uniform vec3 uFogC,uSunD,uSunC,uSkyC,uGndC,uTopC;`;
export const FOG = `
vec4 fxAt(vec2 p){return texture2D(uFx,(p-vec2(${GX0}.,${GZ0}.))/vec2(1600.,2400.));}
vec4 fieldAt(vec2 p){return texture2D(uField,((p-vec2(${X0}.,${Z0}.))/4.+.5)/vec2(${(X1 - X0) / 4 + 1}.,${(Z1 - Z0) / 4 + 1}.));}
vec3 fogIt(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);d/=L;
 float s=pow(max(dot(d,uSunD),0.),5.)*uGlow;vec3 fc=mix(uFogC,uSunC*.42,s*.75);
 float f=1.-exp(-pow(L*uFogD,1.35)*1.25);
 float h0=max(cameraPosition.y,.1),h1=max(w.y,.0),k=.055;float od=abs(h0-h1)<.5?exp(-k*h1):(exp(-k*h1)-exp(-k*h0))/(k*(h0-h1));
 float m=1.-exp(-od*L*.0042*uMist*(.55+.9*vnoise(w.xz*.012+vec2(uT*.05,uT*.02))));
 return mix(mix(c,fc,m*.8),fc,f);}
`;
/** adds the shared atmosphere + torch light to a built-in material; `vert` may replace the start of the vertex stage */
export function patch<T extends THREE.Material>(m: T, o: { pars?: string; normal?: string; begin?: string; fpars?: string; color?: string; fnormal?: string; key?: string } = {}): T {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}varying vec3 vW;${NOISE}\n${o.pars ?? ''}`);
    if (o.normal) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.normal}`);
    if (o.begin) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.begin}`);
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\nvW=cameraPosition+mvPosition.xyz*mat3(viewMatrix);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}varying vec3 vW;${NOISE}${FOG}\n${o.fpars ?? ''}`);
    if (o.color) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${o.color}`);
    if (o.fnormal) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', o.fnormal);
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*vec3(1.,.5,.17)*fxAt(vW.xz).b*3.4;outgoingLight=fogIt(outgoingLight,vW);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => o.key ?? 'p'; return m;
}

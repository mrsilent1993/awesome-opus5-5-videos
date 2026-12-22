// Every frame is a pure function of t. 1 world unit = 100 m. Sea level y=0, Challenger Deep y=-109.35.
import * as T from "three";
import { drawHud } from "./hud.js";
const timing=await (await fetch("timing.json")).json(), words=await (await fetch("audio/words.json")).json();
const DUR=timing.duration, L=Object.fromEntries(timing.lines.map(l=>[l.id,l]));
const W=1080,H=1920,FOV=30,K=1/(2*Math.tan(FOV*Math.PI/360));
const FLOOR=-109.35,EH=88.49,PEAK=FLOOR+EH;            // -20.86 -> 2,086 m
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const sss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// ---------- noise
const P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[P[a&255]+(b&255)]/255;
 return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
const ridged=(x,y,o=5)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(2*vn(x,y)-1);n*=n*w;w=clamp(n*1.6);s+=a*n;a*=.5;const X=x*1.62-y*1.22+17;y=x*1.22+y*1.62+5;x=X}return s};
const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);a*=.5;const X=x*1.62-y*1.22+3;y=x*1.22+y*1.62+9;x=X}return s};
// ---------- Everest: three-ridged pyramid, true height, slopes exaggerated
const RID=[Math.PI*1.02,Math.PI*1.72,Math.PI*.42];
function mtn(x,z){let r=Math.hypot(x,z);const a=Math.atan2(z,x);let rd=0,fm=0;
 for(const q of RID){let d=Math.abs(((a-q+Math.PI*3)%(Math.PI*2))-Math.PI);rd=Math.max(rd,Math.exp(-d*d*5));fm=Math.max(fm,-Math.cos(a-q))}
 const r0=r;r=lerp(r,r*fm*1.42,.62*clamp(1.5-r/40));
 const R=44+13*rd,rho=r/R;if(rho>1.15)return -3;
 const base=Math.pow(clamp(1-rho),1.28),n=ridged(x*.062+9,z*.062+4,5)-.42,f=clamp(.10+rho*2.2,0,1)*clamp((1-rho)*5)*clamp(r0*.9);
 return EH*base+n*16*f+(fbm(x*.42,z*.42,4)-.47)*4.2*clamp(r0*.7)*clamp((1.02-rho)*8)-(rho>1?(rho-1)*20:0)}
function polar(){const NR=300,NA=700,pos=new Float32Array((NR+1)*(NA+1)*3),idx=[];let k=0;
 for(let i=0;i<=NR;i++){const r=62*Math.pow(i/NR,1.45);for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2,x=r*Math.cos(a),z=r*Math.sin(a);
  pos[k++]=x;pos[k++]=mtn(x,z);pos[k++]=z}}
 for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const n=g.attributes.normal;for(let i=0;i<=NR;i++){const a=i*(NA+1),b=a+NA;n.setXYZ(b,n.getX(a),n.getY(a),n.getZ(a))}return g}
// leftmost silhouette of the mountain at each height, smoothed: the camera rides this edge
const edge=new Float32Array(90);for(let h=0;h<90;h++){let m=0;for(let z=-14;z<=14;z+=1)for(let x=-60;x<0;x+=.25)if(mtn(x,z)>=h){m=Math.min(m,x);break}edge[h]=m}
const edgeAt=y=>{const h=clamp(y-FLOOR,0,88);let s=0,w=0;for(let k=-7;k<=7;k++){const i=clamp(Math.round(h)+k,0,89),q=Math.exp(-k*k/18),fr=h-Math.round(h);s+=q*lerp(edge[i],edge[clamp(i+1,0,89)],clamp(fr+.5));w+=q}return s/w};
// ---------- trench: V-shaped canyon, cut open at the front
const ZF=58;
const wall=(x,z)=>{const s=Math.sign(x)||1,a=Math.abs(x)+(fbm(z*.045+s*20,3.3,4)-.5)*9,k=clamp((a-64)/44);
 const h=62*Math.pow(k,.72)*(1-.12*Math.cos(k*3));return FLOOR+h+ridged(x*.06+40,z*.06+s*9,5)*13*Math.min(1,k*5)*(1-.6*k)+fbm(x*.3,z*.3,3)*1.2-.7};
function trench(){const NX=460,NZ=230,pos=[],idx=[];
 for(let j=0;j<=NZ;j++){const z=lerp(-120,ZF,j/NZ);for(let i=0;i<=NX;i++){const x=lerp(-135,135,i/NX);pos.push(x,wall(x,z),z)}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
function skirt(){const N=460,pos=[],nor=[],idx=[];for(let i=0;i<=N;i++){const x=lerp(-135,135,i/N);pos.push(x,wall(x,ZF),ZF,x,-165,ZF);nor.push(0,0,1,0,0,1)}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
// ---------- renderer and shared uniforms
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true});
ren.setPixelRatio(1);ren.setSize(W,H,false);ren.toneMapping=T.NoToneMapping;ren.outputColorSpace=T.LinearSRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,W/H,.1,1000);
const NT=512,nd=new Uint8Array(NT*NT*4);{const wrap=(fn,x,y)=>{const u=x/NT,v=y/NT,s=11,su=u*u*(3-2*u),sv=v*v*(3-2*v);return fn(u*s,v*s)*(1-su)*(1-sv)+fn((u-1)*s,v*s)*su*(1-sv)+fn(u*s,(v-1)*s)*(1-su)*sv+fn((u-1)*s,(v-1)*s)*su*sv};
 for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const a=wrap((p,q)=>ridged(p,q,5),x,y),b=wrap((p,q)=>fbm(p+50,q+20,5),x,y);nd.set([clamp(a*1.1)*255,clamp(b)*255,0,255],(y*NT+x)*4)}}
const ntex=new T.DataTexture(nd,NT,NT);ntex.wrapS=ntex.wrapT=T.RepeatWrapping;ntex.minFilter=T.LinearMipmapLinearFilter;ntex.magFilter=T.LinearFilter;ntex.generateMipmaps=true;ntex.anisotropy=4;ntex.needsUpdate=true;
const U={uDiag:{value:1},uCam:{value:new T.Vector3()},uLamp:{value:new T.Vector3()},uDir:{value:new T.Vector3(1,0,0)},uRange:{value:10},uLampI:{value:0},uDepth:{value:0},uT:{value:0},uV:{value:10},uN:{value:ntex},uNeg:{value:0},uFill:{value:1},uSplash:{value:-9},uHide:{value:0}};
const COMMON=`uniform float uDiag,uRange,uLampI,uDepth,uT,uV,uNeg,uFill,uSplash,uHide;uniform vec3 uCam,uLamp,uDir;uniform sampler2D uN;
vec3 diveCol(float d){vec3 c=mix(vec3(.10,.70,.86),vec3(.03,.50,.74),smoothstep(0.,.4,d));c=mix(c,vec3(.012,.13,.26),smoothstep(.4,2.,d));c=mix(c,vec3(.004,.035,.085),smoothstep(2.,6.,d));return mix(c,vec3(.002,.008,.02),smoothstep(6.,10.,d));}
vec3 cutCol(float y){float d=-y;vec3 c=mix(vec3(.13,.62,.80),vec3(.04,.36,.62),smoothstep(0.,14.,d));c=mix(c,vec3(.02,.17,.37),smoothstep(12.,50.,d));return mix(c,vec3(.012,.07,.19),smoothstep(45.,112.,d));}
vec3 sky(float y){return mix(vec3(1.,.70,.42),mix(vec3(.62,.50,.62),vec3(.07,.17,.36),smoothstep(35.,150.,y)),smoothstep(-6.,48.,y));}`;
// backdrop
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...U,uInv:{value:new T.Matrix4()}},depthTest:false,depthWrite:false,
 vertexShader:`uniform mat4 uInv;varying vec3 vR;varying vec2 vP;void main(){vP=position.xy;vec4 a=uInv*vec4(position.xy,1.,1.);vR=a.xyz/a.w;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:COMMON+`varying vec3 vR;varying vec2 vP;
 float ray(float a){return texture2D(uN,vec2(a*.35+uT*.004,.31)).g*texture2D(uN,vec2(a*.8-uT*.006,.77)).g;}
 void main(){vec3 r=vR-uCam;r/=abs(r.z);float y=uCam.y+r.y*(uCam.z+120.);
 vec3 cut=y>0.?sky(y):cutCol(y);
 if(y>0.){float c=texture2D(uN,vec2(r.x*.9+uT*.002,y*.006)).g;cut=mix(cut,vec3(1.,.86,.74),smoothstep(.52,.85,c)*.5*smoothstep(8.,40.,y));}
 vec3 dv=diveCol(uDepth);float up=vP.y*.5+.5;dv*=mix(.55,1.75,up*up);
 vec2 s=vec2(vP.x*.56+.25,1.55-vP.y);float an=atan(s.x,s.y)*3.;float shaft=smoothstep(.12,.5,ray(an));
 float sun=exp(-uDepth/1.1);dv+=vec3(.55,.85,.9)*shaft*sun*smoothstep(-.9,1.,vP.y)*.75;dv+=vec3(.8,.95,.9)*exp(-dot(s,s)*1.6)*sun*.8;
 gl_FragColor=vec4(pow(mix(dv,cut,uDiag),vec3(1./1.12)),1.);}`}));bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg);
// rock
const rock=kind=>new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
 vertexShader:`varying vec3 vW,vL,vNn;void main(){vL=position;vNn=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:COMMON+`varying vec3 vW,vL,vNn;
 vec2 tri(vec3 p,vec3 w){return texture2D(uN,p.zy).rg*w.x+texture2D(uN,p.xz).rg*w.y+texture2D(uN,p.xy).rg*w.z;}
 void main(){vec3 n=normalize(vNn);if(!gl_FrontFacing&&${kind==="skirt"?"false":"n.y<0."})n=-n;vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;
 vec2 a=tri(vL*.021,w),b=tri(vL*.11+.3,w),c=tri(vL*.55+.6,w);float hgt=a.r*2.0+b.r*.42+c.r*.10*smoothstep(90.,20.,uV);
 vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
 vec3 gr=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2);vec3 nb=normalize(abs(det)*n-gr*${kind==="mtn"?"1.15":"1.0"});
 ${kind==="mtn"?`float h=(vL.y)/${EH.toFixed(2)};vec3 alb=mix(vec3(.20,.17,.16),vec3(.40,.34,.30),b.g*.6+a.r*.7);
 alb=mix(alb,vec3(.62,.47,.28),smoothstep(.03,.0,abs(h-.925+(a.g-.5)*.03))*.75);
 vec3 ns=normalize(n+nb*.7);float sn=smoothstep(.34,.52,ns.y+(h-.60)*.95+(b.g-.5)*.35);sn*=smoothstep(.22,.5,h+(a.g-.5)*.3);alb=mix(alb,vec3(.90,.94,1.),sn);nb=normalize(mix(nb,n,sn*.55));`
 :kind==="skirt"?`float st=vL.y+(a.g-.5)*9.;float bd=fract(st*.085);vec3 alb=mix(vec3(.23,.15,.12),vec3(.40,.26,.18),step(.5,bd));alb=mix(alb,vec3(.55,.38,.25),smoothstep(.06,.0,abs(bd-.5)));alb*=.75+.5*b.g;float top=0.;nb=normalize(vec3(-.1,.25,1.)+ (nb-n)*.6);`
 :`vec3 alb=mix(vec3(.17,.15,.15),vec3(.36,.31,.28),a.r*.8+b.g*.4);float sed=smoothstep(.75,.95,n.y);alb=mix(alb,vec3(.50,.44,.36)*(.8+.4*b.g),sed*.85);`}
 vec3 V=normalize(uCam-vW);float dc=length(uCam-vW);
 // cutaway (daylight diagram) light
 float key=max(0.,dot(nb,normalize(vec3(-.62,.55,.56))));vec3 day=alb*(vec3(.24,.30,.42)+vec3(1.18,1.0,.80)*key);
 if(vW.y<0.){vec3 wc=cutCol(vW.y);day=mix(day*vec3(.62,.86,1.05),wc,${kind==="skirt"?".12":"clamp(.30+(uCam.z-vW.z-300.)*.0009,.22,.62)"});${kind==="mtn"?`day+=vec3(.7,.9,1.)*smoothstep(1.6,0.,-vW.y)*uDiag;`:""}}
 ${kind==="mtn"?`else day+=vec3(1.)*smoothstep(1.2,0.,vW.y)*.6*step(-20.,vL.y);`:""}
 // dive light: faint blue skylight + the submarine's lamp
 vec3 Ld=uLamp-vW;float ld=length(Ld);Ld/=ld;float cone=smoothstep(.55,.93,dot(-Ld,uDir));
 float at=1./(1.+pow(ld/uRange,2.)*2.2);float dif=max(0.,dot(nb,Ld))*.85+.12;vec3 hv=normalize(Ld+V);
 vec3 wc=diveCol(uDepth);vec3 lit=alb*(wc*1.1+vec3(.010,.020,.036)*uFill*(.5+.9*max(0.,nb.y)+.7*max(0.,dot(nb,normalize(vec3(-.8,.3,.4))))));
 lit+=alb*vec3(1.,.93,.78)*uLampI*at*dif*(cone*3.4+.16);lit+=vec3(1.,.95,.85)*pow(max(0.,dot(nb,hv)),40.)*at*cone*uLampI*.25;
 lit=mix(wc,lit,exp(-dc/(uV*6.)));
 vec3 col=mix(lit,day,uDiag);col=col/(1.+max(vec3(0.),col-.72)*.75);gl_FragColor=vec4(pow(max(col,0.),vec3(1./1.55)),${kind==="mtn"?"1.-uHide*step(vW.y,0.)":"1."});}`});
const everest=new T.Mesh(polar(),rock("mtn"));scene.add(everest);
const tr=new T.Mesh(trench(),rock("trench")),sk=new T.Mesh(skirt(),rock("skirt"));scene.add(tr,sk);
// sea surface
const sea=new T.Mesh(new T.PlaneGeometry(270,178,1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:COMMON+`varying vec3 vW;void main(){float r=length(vW.xz);float a=texture2D(uN,vW.xz*.03+uT*.01).g,b=texture2D(uN,vW.xz*.07-uT*.013).r;
 float w=uT-uSplash;float ring=w>0.?sin(r*.55-w*9.)*exp(-pow((r-20.-w*32.)/20.,2.))*exp(-w*.9)*(uT<0.?1.-smoothstep(-.45,-.04,uT):1.):0.;
 vec3 c=mix(vec3(.10,.46,.62),vec3(.98,.78,.56),smoothstep(.45,.8,a+ring*.35)*.65);c+=ring*.35;c=mix(c,vec3(1.),smoothstep(.75,1.,b)*.35);
 gl_FragColor=vec4(c,.80*uDiag);}`}));sea.position.set(0,0,-31);sea.renderOrder=3;scene.add(sea);
// front edge line of the water block
const lip=new T.Mesh(new T.PlaneGeometry(270,1.1),new T.MeshBasicMaterial({color:0xd8f6ff,transparent:true,opacity:.8}));lip.position.set(0,-.4,ZF);lip.renderOrder=4;scene.add(lip);
// front water: translucent veil so the mountain reads as submerged
// splash spray
const NS=900,sp=[...Array(NS)].map(()=>({a:rnd()*6.283,v:18+rnd()*52,o:6+rnd()*26,d:rnd()*.75,r:rnd()}));
const dot=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.35,"#ffffffa0");q.addColorStop(1,"#fff0");g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const sg=new T.BufferGeometry();sg.setAttribute("position",new T.BufferAttribute(new Float32Array(NS*3),3));
const spray=new T.Points(sg,new T.PointsMaterial({map:dot,size:4.6,transparent:true,depthWrite:false,color:0xf2fbff}));spray.frustumCulled=false;spray.renderOrder=5;scene.add(spray);
// ---------- lit props use ordinary lights
const amb=new T.HemisphereLight(0xbfe6ff,0x0a2238,1.2),key=new T.DirectionalLight(0xffffff,2.2);key.position.set(-1,2,2);scene.add(amb,key);
const M=(c,m=.1,r=.5,e=0)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e});
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);p.add(q);return q};
// submarine (nose +x, about 1 unit long)
const sub=new T.Group();scene.add(sub);{const y=M(0xffbe1a,.05,.36,0x2a1800),dk=M(0x1b2733,.4,.5),st=M(0xaebcc6,.7,.3),gl=new T.MeshStandardMaterial({color:0x9fe8ff,emissive:0x2b8fb0,emissiveIntensity:.7,roughness:.08,metalness:.2});
 add(sub,new T.CapsuleGeometry(.2,.42,14,30),y,0,0,0,0,0,Math.PI/2);add(sub,new T.SphereGeometry(.165,30,20),gl,.30,.015,0);
 add(sub,new T.TorusGeometry(.185,.03,12,36),dk,.255,0,0,0,Math.PI/2);for(const x of[-.12,.08])add(sub,new T.TorusGeometry(.203,.012,8,36),dk,x,0,0,0,Math.PI/2);
 add(sub,new T.CylinderGeometry(.09,.115,.15,24),y,-.06,.235,0);add(sub,new T.CylinderGeometry(.095,.095,.025,24),dk,-.06,.315,0);add(sub,new T.CylinderGeometry(.008,.008,.17,8),st,-.12,.39,0);
 for(const s of[-1,1]){add(sub,new T.CapsuleGeometry(.05,.5,8,16),dk,-.02,-.215,s*.13,0,0,Math.PI/2);add(sub,new T.CylinderGeometry(.045,.045,.13,16),st,-.27,.02,s*.22,0,0,Math.PI/2)}
 add(sub,new T.BoxGeometry(.13,.26,.02),y,-.42,.02,0);add(sub,new T.BoxGeometry(.13,.02,.28),y,-.42,.0,0);
 add(sub,new T.TorusGeometry(.10,.014,8,28),dk,-.53,0,0,0,Math.PI/2);sub.prop=new T.Group();sub.prop.position.set(-.53,0,0);sub.add(sub.prop);for(let i=0;i<3;i++)add(sub.prop,new T.BoxGeometry(.012,.18,.035),st,0,0,0,i*Math.PI/3);
 for(const z of[-.09,.09])add(sub,new T.CylinderGeometry(.036,.028,.06,16),st,.30,-.2,z,0,0,-Math.PI/2);}
const glowM=new T.SpriteMaterial({map:dot,color:0xfff0c8,blending:T.AdditiveBlending,depthWrite:false,transparent:true}),glow=new T.Sprite(glowM);scene.add(glow);
const beam=new T.Mesh(new T.ConeGeometry(1,1,48,1,true).translate(0,-.5,0),new T.ShaderMaterial({uniforms:{o:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`varying float v;varying vec3 n,e;void main(){v=-position.y;vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float o;varying float v;varying vec3 n,e;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(vec3(1.,.92,.72)*f*pow(1.-v,1.7)*o,1.);}`}));beam.renderOrder=6;beam.frustumCulled=false;scene.add(beam);
// diver (head toward +y), about 1 unit tall
const diver=new T.Group();scene.add(diver);{const s=M(0x16283a,.05,.6),o=M(0xff6a2b,.1,.4),t=M(0xf1f4f6,.5,.3),sk2=M(0xc98d67,0,.6),bl=M(0x1bc3dc,.1,.35),gg=M(0x0a141c,.4,.1);
 add(diver,new T.CapsuleGeometry(.085,.2,10,20),s,0,.1,0);add(diver,new T.SphereGeometry(.072,20,16),s,0,.34,0);add(diver,new T.BoxGeometry(.10,.055,.05),gg,0,.345,.055);add(diver,new T.BoxGeometry(.05,.035,.05),t,0,.295,.07);
 add(diver,new T.CapsuleGeometry(.055,.23,10,18),o,0,.12,-.125);add(diver,new T.CylinderGeometry(.018,.018,.06,10),t,0,.3,-.125);add(diver,new T.BoxGeometry(.18,.16,.03),bl,0,.12,.085);
 const arm=(x,rz)=>{const g=new T.Group();g.position.set(x,.2,0);g.rotation.z=rz;diver.add(g);add(g,new T.CapsuleGeometry(.03,.2,8,12),s,0,.13,0);add(g,new T.SphereGeometry(.03,12,10),sk2,0,.26,0)};arm(.09,-.35);arm(-.09,2.7);
 diver.legs=[-1,1].map(q=>{const g=new T.Group();g.position.set(q*.045,-.03,0);diver.add(g);add(g,new T.CapsuleGeometry(.04,.3,8,14),s,0,-.17,0);const f=new T.Group();f.position.set(0,-.36,0);g.add(f);add(f,new T.BoxGeometry(.085,.2,.012),bl,0,-.09,0);g.f=f;return g});}
// Titanic: hologram outline used as a depth marker (the wreck itself lies in the Atlantic)
const ship=new T.Group();scene.add(ship);const holo=new T.LineBasicMaterial({color:0x7fe9ff,transparent:true}),holf=new T.MeshBasicMaterial({color:0x1d7fa6,transparent:true,depthWrite:false,side:T.DoubleSide});
{const part=(g,x,y,z=0,rz=0)=>{const m=new T.Mesh(g,holf);const e=new T.LineSegments(new T.EdgesGeometry(g,20),holo);for(const q of[m,e]){q.position.set(x,y,z);q.rotation.z=rz;ship.add(q)}};
 const s=new T.Shape();s.moveTo(-1.34,.12);s.lineTo(1.36,.14);s.lineTo(1.31,-.1);s.lineTo(1.22,-.14);s.lineTo(-1.2,-.14);s.quadraticCurveTo(-1.3,-.1,-1.34,.12);
 part(new T.ExtrudeGeometry(s,{depth:.26,bevelEnabled:false}).translate(0,0,-.13),0,0);part(new T.BoxGeometry(1.62,.07,.2),.02,.165);part(new T.BoxGeometry(1.4,.05,.17),.04,.225);part(new T.BoxGeometry(.2,.05,.2),.68,.27);
 for(let i=0;i<4;i++)part(new T.CylinderGeometry(.052,.052,.27,14),-.46+i*.32,.38,0,.12);part(new T.CylinderGeometry(.006,.012,.6,6),1.0,.42,0,.06);part(new T.CylinderGeometry(.006,.012,.55,6),-.95,.4,0,.06);
 const pt=[];for(let r=0;r<2;r++)for(let i=0;i<44;i++)pt.push(-1.2+i*.055,-.03+r*.06,.135);const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pt,3));ship.add(new T.Points(g,ship.pm=new T.PointsMaterial({color:0xfff0b8,size:3,sizeAttenuation:false,transparent:true})));}
// snailfish: tadpole body, nose +x, bent every frame
const FN=60,FM=26;const fg=(()=>{const p=[],c=[],ix=[];for(let i=0;i<=FN;i++){const u=i/FN,r=(u<.2?.15*Math.pow(1-Math.pow((.2-u)/.2,2.2),.5):.15*Math.pow(1-(u-.2)/.8,1.25))+.003;for(let j=0;j<=FM;j++){const a=j/FM*6.2832;p.push(.5-u*1.15,Math.cos(a)*r*(u>.5?1+.7*(u-.5):1),Math.sin(a)*r*(u>.4?1-.8*(u-.4):1));
 const q=.86+.14*Math.cos(a);c.push(1*q,(.80+.06*u)*q,(.80+.07*u)*q)}}for(let i=0;i<FN;i++)for(let j=0;j<FM;j++){const a=i*(FM+1)+j,b=a+FM+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.o=p.slice();return g})();
const ribbon=(s)=>{const N=50,p=[],ix=[];for(let i=0;i<=N;i++){const u=i/N,x=.12-u*.78,h=.085*Math.pow(Math.sin(Math.PI*clamp(u*.94+.04)),.6),y0=s*(.115*(1-u)+.012);p.push(x,y0,0,x-.03,y0+s*h,0)}for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();g.o=p.slice();return g};
const fish=new T.Group();scene.add(fish);const fm=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:.6,emissive:0xa05a62,emissiveIntensity:.62,side:T.DoubleSide}),finm=new T.MeshStandardMaterial({color:0xffd9dc,emissive:0x80434b,emissiveIntensity:.5,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false});
const fr=[ribbon(1),ribbon(-1)];add(fish,fg,fm);fr.forEach(g=>add(fish,g,finm));for(const z of[-1,1]){add(fish,new T.SphereGeometry(.024,16,12),M(0x05070a,.2,.1),.375,.05,z*.108);add(fish,new T.SphereGeometry(.007,8,8),new T.MeshBasicMaterial({color:0xffffff}),.384,.061,z*.126)}
{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.02,-.13,-.17,-.17);s.quadraticCurveTo(-.24,-.10,-.19,-.02);s.quadraticCurveTo(-.1,.03,0,0);fish.pec=[-1,1].map(z=>add(fish,new T.ShapeGeometry(s,12),finm,.27,-.03,z*.12))}
// jellyfish
const jelly=[];for(let k=0;k<3;k++){const g=new T.Group();scene.add(g);const pr=[];for(let i=0;i<=16;i++){const a=i/16*1.75;pr.push(new T.Vector2(Math.sin(a)*.5,Math.cos(a)*.42))}
 const bm=new T.ShaderMaterial({uniforms:{c:{value:new T.Color([0x39d8ff,0xff6ad5,0x7dffb8][k])},o:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`varying vec3 n,e,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform vec3 c;uniform float o;varying vec3 n,e,p;void main(){float f=1.-abs(dot(normalize(n),e));float r=pow(abs(sin(atan(p.z,p.x)*8.)),12.);gl_FragColor=vec4(c*(pow(f,2.)*1.1+.10+r*.25+smoothstep(.06,.0,abs(p.y+.02))*.5)*o,1.);}`});
 g.b=add(g,new T.LatheGeometry(pr,40),bm);const lm=new T.LineBasicMaterial({color:bm.uniforms.c.value,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 g.t=[];for(let i=0;i<14;i++){const q=new T.BufferGeometry();q.setAttribute("position",new T.BufferAttribute(new Float32Array(75),3));const l=new T.Line(q,lm);l.frustumCulled=false;g.add(l);g.t.push(l)}g.m=bm;g.l=lm;jelly.push(g)}
// ---------- timeline
const pc=(ks,t)=>{ // monotone cubic through [time,value]
 if(t<=ks[0][0])return ks[0][1];const n=ks.length;if(t>=ks[n-1][0])return ks[n-1][1];let i=0;while(t>ks[i+1][0])i++;
 const s=j=>(ks[j+1][1]-ks[j][1])/(ks[j+1][0]-ks[j][0]),m=j=>{if(j<=0||j>=n-1)return 0;const a=s(j-1),b=s(j);return a*b<=0?0:2*a*b/(a+b)};
 const h=ks[i+1][0]-ks[i][0],u=(t-ks[i][0])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*ks[i][1]+(u3-2*u2+u)*h*m(i)+(-2*u3+3*u2)*ks[i+1][1]+(u3-u2)*h*m(i+1)};
const a=id=>L[id].start,b=id=>L[id].end;
const OUT=b("floor")-.95,WIDE=OUT+1.55;                          // pull-out
const DEP=[[a("ask")+.9,3],[a("d40")+.1,40],[b("d40")-.1,40],[a("d200")+.35,200],[b("d200")-.2,200],[a("d1000")+.35,1000],[b("d1000")-.1,1000],[a("summit")+1.55,2086],[b("summit")+.1,2086],
 [a("d3800")+.35,3800],[b("d3800"),3800],[a("d6000")+.45,6000],[b("d6000")-.3,6000],[a("d8336")+.55,8336],[b("d8336")-.1,8336],[a("floor")+.9,10935],[OUT,10935]];
const lv=v=>Math.log(v),WV=262,VH=[[0,lv(WV)],[2.55,lv(WV*.97)],[a("ask")+1.35,lv(.55)],[a("d40")+.1,lv(.19)],[b("d40"),lv(.175)],[a("d200")+.4,lv(1.1)],[b("d200"),lv(1.0)],[a("d1000")+.5,lv(4.4)],[b("d1000"),lv(4)],
 [a("summit")+1.5,lv(17)],[b("summit"),lv(13.5)],[a("d3800")+.3,lv(25)],[b("d3800"),lv(23)],[a("d6000")+.6,lv(30)],[b("d6000"),lv(27)],[a("d8336")+.6,lv(17)],[b("d8336"),lv(15.5)],[a("floor")+1,lv(34)],[OUT,lv(30)],[WIDE,lv(WV*.97)],[DUR,lv(WV)]];
const RISE=[a("loop")+1.80,DUR-.02],DROP=[.42,2.35],HOV=117.5;
export const depthAt=t=>pc(DEP,t);
const flowT=(()=>{const N=Math.ceil(DUR*60)+2,f=new Float32Array(N);for(let i=1;i<N;i++){const t=i/60,v=Math.exp(pc(VH,t));f[i]=f[i-1]+clamp((depthAt(t)-depthAt(t-1/60))/100/v,0,.06)+.0006}return f})();
const flow=t=>{const x=clamp(t,0,DUR)*60,i=Math.floor(x);return lerp(flowT[i],flowT[i+1],x-i)};
const v3=(x,y,z)=>new T.Vector3(x,y,z),Y=v3(0,1,0);
function wideCam(t){return{tg:v3(0,-9,0),yaw:0,pitch:.085}}
function setup(t){
 const D=depthAt(t),V=Math.exp(pc(VH,t)),y=-D/100;
 const wide=t<8?1-ss(2.5,a("ask")+1.05,t):ss(OUT+.1,WIDE,t);
 const diag=t<8?1-ss(2.15,a("ask")+.75,t):ss(OUT+.15,WIDE-.35,t);
 // Everest falls, waits on the floor, then rewinds to its first pose for the loop
 let my=HOV;if(t<8){const k=clamp((t-DROP[0])/(DROP[1]-DROP[0]));my=HOV*(1-k*k);if(k>=1)my=1.6*Math.exp(-(t-DROP[1])*7)*Math.abs(Math.sin((t-DROP[1])*14))}
 else{my=HOV*sss(RISE[0],RISE[1],t)}
 everest.position.set(0,FLOOR+my,0);
 // camera: rides the mountain's left silhouette
 const slope=ss(a("summit")+.3,a("summit")+1.5,t)*(1-0);
 const ex=edgeAt(y-1.2),onPeak=1-ss(b("summit"),a("d3800")+.2,t);
 let tx=lerp(ex*lerp(1,.0,onPeak),0,0),ty=y-V*lerp(.02,.05,onPeak),tz=0;
 if(t<a("summit")){tx=-1.2*ss(a("d200"),a("d1000"),t)*(1-ss(a("summit"),a("summit")+1.5,t))}
 if(t>=a("summit")&&t<b("summit"))tx=lerp(-1.2,0,ss(a("summit"),a("summit")+1.5,t));
 tx+=7*ss(a('floor'),a('floor')+1.2,t);const W0=wideCam(t);const tg=v3(lerp(tx,0,wide),lerp(ty,W0.tg.y,wide),0);
 const yaw=(1-wide)*(.10*Math.sin((t-10)*.33)+lerp(0,.34,ss(a("summit")+.4,b("summit"),t))-.34*ss(b("summit"),a("d3800")+.4,t));
 const pit=lerp(.02+.10*ss(a("floor"),a("floor")+1.2,t),W0.pitch,wide);
 const d=V*K;cam.position.set(tg.x+Math.sin(yaw)*Math.cos(pit)*d,tg.y+Math.sin(pit)*d,tg.z+Math.cos(yaw)*Math.cos(pit)*d);
 if(t<8&&wide<1){cam.position.y=Math.min(cam.position.y,1e9)}
 cam.up.set(0,1,0);cam.lookAt(tg);cam.near=d*.05;cam.far=d*4+260;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 return{t,D,V,y,wide,diag,my,d,tg,yaw}}
const pj=p=>{const q=p.clone().project(cam);return[(q.x*.5+.5)*W,(-q.y*.5+.5)*H]};
function frame(t){
 t=clamp(t,0,DUR);const s=setup(t),{D,V,y,wide,diag,tg}=s;
 const R=v3(1,0,0).applyQuaternion(cam.quaternion),Up=v3(0,1,0).applyQuaternion(cam.quaternion),F=v3(0,0,1).applyQuaternion(cam.quaternion);
 const at=(x,yy,z)=>tg.clone().addScaledVector(R,x*V).addScaledVector(Up,yy*V).addScaledVector(F,z*V); // view-relative placement
 // submarine keeps a constant screen size; enters after the splash, leaves before the wide shot
 const SX=[[a("ask")+.6,-.15],[a("d40"),-.12],[b("d40"),-.10],[a("d200")+.4,-.05],[a("d1000")+.5,-.10],[a("summit")+.9,-.10],[b("summit"),-.115],[a("slope")+.9,-.13],[a("d3800")+.3,-.11],[b("d3800"),-.105],[a("d6000")+.6,-.10],[b("d6000"),-.09],[a("d8336")+.6,-.11],[b("d8336"),-.105],[a("floor")+1,-.09],[OUT,-.06]],
 SY=[[a("ask")+.6,.34],[a("d40"),-.06],[b("d40"),-.07],[a("d200")+.4,.03],[a("d1000")+.5,.05],[a("summit")+.9,.11],[b("summit"),.10],[a("slope")+.9,.02],[a("d3800")+.5,.145],[b("d3800"),.14],[a("d6000")+.6,.07],[b("d6000"),.05],[a("d8336")+.6,.12],[b("d8336"),.12],[a("floor")+1,.03],[OUT,.02]];
 const sz=pc([[a("d40"),.15],[a("summit"),.13],[a("d3800"),.105],[a("d8336"),.12],[a("floor"),.11]],t);
 const on=t>a("ask")+.55&&t<WIDE;sub.visible=beam.visible=glow.visible=on;
 const zOff=pc([[a("d1000"),0],[a("summit")+1.4,.34],[b("summit"),.34],[a("d3800")+.3,.42],[a("d8336"),.42],[a("floor")+1,.45]],t);
 const sp0=at(pc(SX,t)+.006*Math.sin(t*1.3),pc(SY,t)+.005*Math.sin(t*1.9),zOff);sub.position.copy(sp0);
 const shr=1-.55*(1-1/(1+zOff*.5))*1.2, sc=sz*V*1.25*shr*(t>OUT?Math.pow(1-ss(OUT,OUT+.8,t),1):1);sub.scale.setScalar(Math.max(1e-5,sc));
 const pitchS=pc([[a("ask")+.6,-.9],[a("d40"),-.12],[b("d40"),-.1],[a("d200")-.1,-.55],[a("d200")+.6,-.08],[b("d200"),-.1],[a("d1000")-.1,-.55],[a("d1000")+.7,-.06],[b("d1000"),-.12],[a("summit")+.7,-.5],[a("summit")+1.7,-.22],[b("summit"),-.2],[b("slope"),-.6],[a("d3800")+.8,-.1],[b("d3800"),-.12],[a("d6000"),-.6],[a("d6000")+1,-.12],[b("d6000"),-.12],[a("d8336"),-.55],[a("d8336")+1,-.1],[b("d8336"),-.1],[a("floor"),-.55],[a("floor")+1.3,-.12]],t);
 sub.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,-.42+.10*Math.sin(t*.7),pitchS,"YZX")));sub.prop.rotation.x=t*17;sub.updateMatrixWorld(true);
 const lp=sub.localToWorld(v3(.34,-.2,0));
 const LI=ss(a("d200"),a("d200")+1.2,t)*(1-ss(OUT,OUT+.7,t));
 // lamp aim, view-relative
 const AX=pc([[a("d200"),.5],[a("d1000")+.5,.4],[b("d1000"),.15],[a("summit")+.5,.02],[a("summit")+1.65,.10],[b("summit"),.10],[a("d3800"),.18],[b("d3800"),.2],[a("d6000"),.18],[a("d8336"),.22],[a("floor"),.2],[a("floor")+1.4,.13]],t),
 AY=pc([[a("d200"),-.1],[a("d1000")+.5,-.2],[b("d1000"),-.42],[a("summit")+.5,-.42],[a("summit")+1.65,-.03],[b("summit"),-.05],[a("d3800"),-.13],[a("d6000"),-.05],[a("d8336"),.02],[a("floor"),-.1],[a("floor")+1.4,-.13]],t);
 const aim=at(AX,AY,t<a("summit")?.3:0),dir=aim.clone().sub(lp).normalize();
 const bl=V*.62;beam.position.copy(lp);beam.quaternion.setFromUnitVectors(v3(0,-1,0),dir);beam.scale.set(bl*.34,bl,bl*.34);beam.material.uniforms.o.value=.42*LI*(1-ss(OUT,OUT+.4,t));
 glow.position.copy(lp).addScaledVector(F,sc*.2);glow.scale.setScalar(V*.075*(.96+.04*Math.sin(t*9)));glowM.opacity=.9*LI;
 U.uDiag.value=diag;U.uCam.value.copy(cam.position);U.uLamp.value.copy(lp);U.uDir.value.copy(dir);U.uRange.value=V*.62;U.uLampI.value=LI*(1.5-.45*ss(b('summit'),a('slope')+.8,t)*(1-ss(a('d8336'),a('floor')+1,t)));U.uDepth.value=D/100;U.uT.value=t>OUT?t-DUR:t; // clouds and waves land exactly on frame 0
 U.uV.value=V;
 U.uFill.value=1+1.6*ss(a("summit")+1,a("summit")+2,t);U.uHide.value=t<8?ss(1.95,2.65,t):0;U.uSplash.value=t<8?.62:RISE[0]+.55-DUR;
 bg.material.uniforms.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld);
 sea.visible=lip.visible=diag>.01;lip.material.opacity=.75*diag;tr.visible=sk.visible=t<8?diag>0||false:t>b("summit");if(t<8)tr.visible=sk.visible=diag>0;sk.visible=sk.visible&&diag>.02;
 everest.material.transparent=t<8;everest.visible=t<8?U.uHide.value<1:t>a("d1000")+1;
 // spray
 const spl=(t<4.2)?t-.62:(t>RISE[0]?t-RISE[0]-.35:-1);spray.visible=spl>0&&diag>.05;if(spray.visible){const p=sg.attributes.position;for(let i=0;i<NS;i++){const q=sp[i],u=spl-q.d;if(u<0||u>1.7){p.setXYZ(i,0,-999,0);continue}
  const r=q.o+q.v*.42*u;p.setXYZ(i,Math.cos(q.a)*r*1.5,Math.max(-.5,q.v*u-34*u*u),Math.sin(q.a)*r)}p.needsUpdate=true;spray.material.opacity=.85*diag*(t>8?1-ss(DUR-.35,DUR-.03,t):1)}
 // light on props follows the depth
 const dk=ss(20,700,D);amb.intensity=lerp(2.2,1.0,dk);key.intensity=lerp(3.8,2.5,dk);key.color.setRGB(lerp(.9,.75,dk),1,1);key.position.copy(cam.position).addScaledVector(Up,V*1.4).addScaledVector(R,-V*.7).sub(tg);
 // diver
 const dv=t>a("d40")-.75&&t<a("d200")+.2;diver.visible=dv;if(dv){const up=ss(a("d40")+1.35,a("d40")+2.2,t),k=ss(a("d40")-.6,a("d40")+.7,t);
  diver.position.copy(at(.085+.02*Math.sin(t),lerp(-.30,.02,k)+Math.pow(Math.max(0,t-a("d40")-1.9),2)*.11,0));diver.scale.setScalar(V*.215);diver.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.15,-.55,lerp(1.9,.12,up)+.05*Math.sin(t*2))));
  diver.legs.forEach((g,i)=>{const q=Math.sin(t*6.5+i*Math.PI);g.rotation.x=.38*q;g.f.rotation.x=-.45*Math.cos(t*6.5+i*Math.PI)+.25})}
 // jellies + darkness
 const jo=ss(a("d1000")+.5,a("d1000")+1.3,t)*(1-ss(a("summit")+.4,a("summit")+1.1,t));jelly.forEach((g,k)=>{g.visible=jo>0;if(!jo)return;const c=[[.14,-.12,0,.10],[-.13,-.17,-.4,.07],[.17,.14,-.7,.075]][k],pu=Math.sin(t*2.6+k*2);
  g.position.copy(at(c[0]+.015*Math.sin(t*.8+k),c[1]+.045*(t-a("d1000")-1.6)*(1+k*.2)+Math.max(0,flow(t)-flow(b("d1000")))*.9,c[2]));g.quaternion.copy(cam.quaternion);g.rotateZ(.25*Math.sin(t*.6+k*2));g.scale.setScalar(V*c[3]);g.b.scale.set(1-.12*pu,1+.12*pu,1-.12*pu);g.m.uniforms.o.value=jo*1.25;g.l.opacity=.55*jo;
  g.t.forEach((l,i)=>{const p=l.geometry.attributes.position,an=i/14*6.283,ln=1.1+.7*((i*37%11)/11);for(let j=0;j<25;j++){const u=j/24;p.setXYZ(j,Math.cos(an)*.44*(1-.12*pu)*(1-.4*u)+.10*u*Math.sin(t*2.2-u*5+i),-.04-u*ln,Math.sin(an)*.44*(1-.4*u)+.08*u*Math.cos(t*1.9-u*4+i))}p.needsUpdate=true})});
 // ship
 const so=ss(a("d3800")+.95,a("d3800")+1.6,t)*(1-ss(b("d3800")-.05,b("d3800")+.35,t));ship.visible=so>0;if(so){ship.position.copy(at(-.035+.008*(t-a("d3800")),-.015,.5));ship.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.10,-.38+.05*(t-a("d3800")),-.03)));ship.scale.setScalar(V*.108);holo.opacity=.85*so;holf.opacity=.20*so;ship.pm.opacity=.9*so}
 // fish
 const ft=t-a("d8336")-1.15,fo=ft>-.6&&t<a("floor")+.7;fish.visible=fo;if(fo){const k=clamp(ft/5.2,-.2,1.3);fish.position.copy(at(lerp(.42,-.045,1-Math.pow(1-clamp(k*1.5+.25,0,1),2.4))-.05*clamp(k),-.03+.016*Math.sin(t*1.4)+Math.max(0,flow(t)-flow(b("d8336")))*.9,.35));fish.scale.setScalar(V*.235);
  fish.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.08,Math.PI+.42+.10*Math.sin(t*.9),.05*Math.sin(t*1.7))));
  const bend=x=>{const u=clamp((.42-x)/1.07);return .13*u*u*Math.sin(t*7.5-u*5.2)};for(const g of[fg,...fr]){const p=g.attributes.position,o=g.o;for(let i=0;i<p.count;i++)p.setZ(i,o[i*3+2]+bend(o[i*3]));p.needsUpdate=true;g.computeVertexNormals()}
  fish.pec.forEach((m,i)=>m.rotation.set((i?1:-1)*(.75+.3*Math.sin(t*5)),0,0))}
 ren.render(scene,cam);
 drawHud({t,DUR,D,V,L,words,s,pj,flow,LI,OUT,WIDE,RISE,PEAK,FLOOR,lampPx:pj(lp),beamDir:(()=>{const p=pj(lp),q=pj(lp.clone().addScaledVector(dir,V*.3));return[q[0]-p[0],q[1]-p[1]]})(),my:s.my,diag,diverPx:dv?pj(diver.localToWorld(v3(0,.3,.08))):null,ss,clamp,lerp,v3});
}
await document.fonts.ready;window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

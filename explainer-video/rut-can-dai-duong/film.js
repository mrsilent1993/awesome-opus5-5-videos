// Draining the oceans on real bathymetry (AWS Terrain Tiles / ETOPO1). Unit = Earth radius. Relief exaggerated x20. Every frame is a pure function of t.
import * as T from "three";import{clamp,lerp,ss,sss,rng,noiseBytes,pc,loadFilm,hud,makeTex,kit,YEL}from"../_chung/lib.js";
const film=await loadFilm(),{DUR,A,B}=film,W=1080,H=1920,FOV=26,TF=Math.tan(FOV*Math.PI/360),RK=6371,EX=20,D2=Math.PI/180;const c=document.getElementById("h").getContext("2d");
const U=hud(c,film,{hook:[["*Pull the plug*",3],["on the ocean.",3]],ask:[["What comes up *first?*",4]],bering:[["Just *50 metres* down,",4],["you could walk",3],["from *Russia*",2],["to *Alaska.*",2]],ice:[["That’s happened before,",3],["in the last *ice age.*",5]],ridge:[["*2,500 metres.*",6],["A *mountain chain* rises,",4],["and it runs right",4],["*around the planet.*",3]],
 join:[["*3,500 metres.*",5],["You can walk",3],["to *every continent.*",3]],gone:[["*6,000 metres.*",2],["The ocean",2],["is basically *gone.*",3]],last:[["The *last puddle*",3],["is in the",3],["*Mariana Trench,*",2],["almost *11 km down.*",4]],loop:[["Okay.",1],["*Put the plug back,*",4],["and fill it up.",4]]});
const wd=(l,i)=>film.words.filter(w=>w.line===l)[i].start;
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.autoClear=false;ren.toneMapping=T.NoToneMapping;ren.getContext().getExtension("OES_texture_float_linear");
const img=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src="tex/height.png"});const HW=4096,HH=2048,E=new Float32Array(HW*HH);{const k=new OffscreenCanvas(HW,HH),g=k.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0);const d=g.getImageData(0,0,HW,HH).data;for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const i=y*HW+x;E[(HH-1-y)*HW+x]=((d[i*4]*256+d[i*4+1])/65535*20000-11000)/1000}}
const ht=new T.DataTexture(E,HW,HH,T.RedFormat,T.FloatType);ht.wrapS=T.RepeatWrapping;ht.minFilter=ht.magFilter=T.LinearFilter;ht.needsUpdate=true;
const hAt=(la,lo)=>{const x=((lo+540)%360)/360*HW,y=(la+90)/180*HH;return E[Math.min(HH-1,Math.floor(y))*HW+Math.floor(x)%HW]};
const et=await new T.TextureLoader().loadAsync("../giay-42/tex/earth.jpg");et.wrapS=T.RepeatWrapping;et.anisotropy=8;const ntex=makeTex(T,noiseBytes(512),512),{glow}=kit(T);
const dir=(la,lo)=>new T.Vector3(Math.cos(la*D2)*Math.cos(lo*D2),Math.sin(la*D2),-Math.cos(la*D2)*Math.sin(lo*D2));
const PLA=12,PLO=-39,PD=dir(PLA,PLO);
const u={hm:{value:ht},em:{value:et},uN:{value:ntex},C:{value:new T.Vector3()},Ea:{value:new T.Vector3()},No:{value:new T.Vector3()},rm:{value:1},s:{value:0},V:{value:1},L:{value:new T.Vector3()},cp:{value:new T.Vector3()},t:{value:0},pd:{value:PD},sw:{value:0},drained:{value:0}};
const COM=`uniform sampler2D hm,em,uN;uniform vec3 C,Ea,No,L,cp,pd;uniform float rm,s,V,t,sw;
vec2 ll(vec3 n){return vec2(atan(-n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.14159265+.5);}float hh(vec3 n){return texture2D(hm,ll(n)).r;}
vec3 sph(vec2 p){float r=length(p);if(r<1e-5)return C;float a=rm*mix(r,r*r*r,.35);vec2 k=p/r;return normalize(C*cos(a)+(Ea*k.x+No*k.y)*sin(a));}`;
const N=480,geo=new T.BufferGeometry();{const p=new Float32Array((N+1)*(N+1)*3);let k=0;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){p[k++]=i/N*2-1;p[k++]=j/N*2-1;p[k++]=0}const ix=new Uint32Array(N*N*6);k=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;ix.set([a,b,e,a,e,d],k);k+=6}geo.setAttribute("position",new T.BufferAttribute(p,3));geo.setIndex(new T.BufferAttribute(ix,1))}
const EXR=(EX/RK).toFixed(7);
const land=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,vertexShader:COM+`varying vec3 n;void main(){n=sph(position.xy);gl_Position=projectionMatrix*viewMatrix*vec4(n*(1.+hh(n)*${EXR}),1.);}`,
fragmentShader:`precision highp float;`+COM+`varying vec3 n;
void main(){vec3 d=normalize(n);float h=hh(d);vec3 e=normalize(cross(vec3(0.,1.,0.),d)+1e-6),o=cross(d,e);float k=max(.0016,V*.0000011*9.);
 float hx=hh(normalize(d+e*k))-hh(normalize(d-e*k)),hy=hh(normalize(d+o*k))-hh(normalize(d-o*k));float zo=smoothstep(3000.,900.,V);
 vec2 uv=ll(d);vec2 z=texture2D(uN,uv*vec2(60.,30.)).rg*.5+texture2D(uN,uv*vec2(190.,95.)).rg*.5;
 vec3 nn=normalize(d-(e*hx+o*hy)/(2.*k)*${(EX*1.35/RK).toFixed(7)}+(z.x-.35)*.10*e*zo);
 vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);vec3 a=pow(textureGrad(em,uv,gx,gy).rgb,vec3(1.35))*1.55;a=mix(a,vec3(1.05,1.10,1.18),smoothstep(-.955,-.985,d.y));a=min(a,vec3(.80,.84,.90));float dp=-h;float po=smoothstep(.94,.985,abs(d.y));z=mix(z,vec2(.35,.5),po);
 vec3 b=mix(vec3(.80,.74,.52),vec3(.66,.55,.36),smoothstep(0.,.35,dp));b=mix(b,vec3(.52,.40,.27),smoothstep(.3,2.2,dp));b=mix(b,vec3(.40,.30,.23),smoothstep(2.2,4.2,dp));b=mix(b,vec3(.26,.21,.20),smoothstep(4.2,6.2,dp));b=mix(b,vec3(.13,.11,.14),smoothstep(6.2,9.,dp));b*=.78+.45*z.y;
 float ice=smoothstep(.42,.6,min(a.r,a.b))*smoothstep(-.88,-.92,d.y);vec3 g=mix(a,b,smoothstep(-.01,.03,dp)*(1.-ice));float above=dp-s; // >0 = under water
 float wet=smoothstep(-.28*(1.+s),0.,above);g*=1.-.38*wet*step(.001,s);
 float li=max(0.,dot(nn,L)),amb=.20+.10*dot(nn,d);vec3 v=normalize(cp-d);g*=li*1.55*vec3(1.,.96,.88)+amb*vec3(.65,.78,1.);
 g+=wet*step(.001,s)*pow(max(0.,dot(nn,normalize(L+v))),24.)*.30;
 float r=pow(1.-max(0.,dot(d,v)),3.5);g=mix(g,vec3(.42,.66,1.)*max(.15,dot(d,L)*1.1),r*.65);gl_FragColor=vec4(pow(clamp(g,0.,1.),vec3(.88)),1.);}`}));land.frustumCulled=false;
const sea=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,vertexShader:COM+`varying vec3 n;void main(){n=sph(position.xy);gl_Position=projectionMatrix*viewMatrix*vec4(n*(1.-s*${EXR}+.00004),1.);}`,
fragmentShader:`precision highp float;`+COM+`varying vec3 n;void main(){vec3 d=normalize(n);float h=hh(d),q=-s-h;if(q<=0.)discard;vec2 uv=ll(d);if(d.y<-.90){vec3 ea=pow(textureLod(em,uv,1.).rgb,vec3(1.35))*1.55;if(min(ea.r,ea.b)>.5||d.y<-.97)discard;}
 vec3 e=normalize(cross(vec3(0.,1.,0.),d)+1e-6),o=cross(d,e);vec2 z1=texture2D(uN,uv*vec2(44.,22.)+t*.006).rg,z2=texture2D(uN,uv*vec2(110.,55.)-t*.009).rg;vec2 w=(z1+z2-vec2(.7,1.))*mix(.10,.030,smoothstep(2500.,7000.,V))*(1.-smoothstep(.9,.98,abs(d.y)));
 vec3 v=normalize(cp-d);float ang=acos(clamp(dot(d,pd),-1.,1.));vec3 pe=normalize(cross(vec3(0.,1.,0.),pd)),po=cross(pd,pe);vec3 rl=d-pd;float th=atan(dot(rl,po),dot(rl,pe));
 float sp=.5+.5*sin(th*3.+22.*log(ang+.03)+t*7.);float swr=sw*smoothstep(.62,.05,ang)*smoothstep(.03,.07,ang);
 vec3 nn=normalize(d+e*w.x+o*w.y+swr*(sp-.5)*.5*normalize(rl+1e-5));
 vec3 g=mix(vec3(.13,.62,.66),vec3(.030,.22,.46),1.-exp(-q*3.2));g=mix(g,vec3(.012,.085,.25),1.-exp(-q*.42));g*=.86+.30*z1.y;
 g*=.24+1.15*max(0.,dot(nn,L));g+=vec3(1.,.95,.85)*pow(max(0.,dot(nn,normalize(L+v))),70.)*.55;g=mix(g,vec3(.85,.95,1.),swr*smoothstep(.62,1.,sp)*.75);
 float fo=smoothstep(.05+.05*s,.0,q)*step(.001,s);g=mix(g,vec3(.80,.93,.96)*max(.2,dot(d,L)*1.2),fo*.55);
 float r=pow(1.-max(0.,dot(d,v)),3.5);g=mix(g,vec3(.42,.66,1.)*max(.15,dot(d,L)*1.1),r*.65);
 gl_FragColor=vec4(pow(clamp(g,0.,1.),vec3(.88)),mix(.72,.985,1.-exp(-q*2.4)));}`}));sea.frustumCulled=false;sea.renderOrder=1;
const sc=new T.Scene();sc.add(land,sea);const cam=new T.PerspectiveCamera(FOV,W/H,.01,60);
// ---------- bath plug and chain
const pg=new T.Group();sc.add(pg);const pl=new T.DirectionalLight(0xfff2dd,3.4),hl=new T.HemisphereLight(0xcfe4ff,0x203040,1.1);sc.add(pl,pl.target,hl);{const rb=new T.MeshStandardMaterial({color:0xc4241a,roughness:.38}),st=new T.MeshStandardMaterial({color:0xdfe6ec,metalness:.12,roughness:.3});const ad=(g,m,y=0)=>{const q=new T.Mesh(g,m);q.position.y=y;pg.add(q);return q};
 ad(new T.LatheGeometry([[0,-.05],[.088,-.05],[.108,.006],[.128,.010],[.130,.026],[.12,.034],[0,.036]].map(a=>new T.Vector2(...a)),64),rb);ad(new T.CylinderGeometry(.05,.055,.012,40),st,.04);const r=ad(new T.TorusGeometry(.024,.0058,12,32),st,.066);for(let i=0;i<46;i++){const l=ad(new T.TorusGeometry(.019,.0052,10,24),st,.102+i*.029);l.scale.y=1.25;l.rotation.y=i%2*Math.PI/2+.4}}
const hole=new T.Mesh(new T.CircleGeometry(.092,64),new T.ShaderMaterial({transparent:true,depthTest:false,uniforms:{a:{value:0}},vertexShader:`varying vec2 p;void main(){p=position.xy/.092;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float a;varying vec2 p;void main(){float r=length(p);gl_FragColor=vec4(mix(vec3(0.,.01,.03),vec3(.25,.55,.7),smoothstep(.72,1.,r)),a*smoothstep(1.,.92,r));}`}));hole.renderOrder=2;sc.add(hole);
const qy=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),PD),qz=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),PD);
// background
const bu={cn:{value:new T.Vector2()},R:{value:1},uN:{value:ntex},o:{value:0},ld:{value:new T.Vector2()}},bg=new T.Scene(),bc=new T.OrthographicCamera(-1,1,1,-1,0,1);bg.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:bu,depthTest:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;uniform vec2 cn,ld;uniform float R,o;uniform sampler2D uN;varying vec2 p;float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 q=p*vec2(.5625,1.);vec3 k=vec3(.006,.010,.022)+vec3(.03,.05,.09)*pow(texture2D(uN,q*.3+o*.1).g,2.);for(int i=0;i<2;i++){float s=i==0?22.:50.;vec2 g=(q+vec2(o*.35,0.))*s,f=floor(g);float h=h1(f+float(i)*9.);if(h>.90){float b=h1(f+7.);k+=vec3(.85,.92,1.)*smoothstep(.09+.10*b*b,0.,length(fract(g)-.5-(h1(f+3.)-.5)*.5))*(.2+b*b);}}
vec2 r=q-cn;float d=length(r)/R-1.;float l=.35+.65*smoothstep(-1.,.8,dot(normalize(r),ld));k+=l*(vec3(.30,.58,1.)*exp(-max(d,0.)*26.)*.95+vec3(.10,.25,.6)*exp(-max(d,0.)*7.)*.35);gl_FragColor=vec4(pow(k,vec3(.88)),1.);}`})));
// ---------- timeline
const PULL=.42,PLUG=wd("loop",1)+.42;
const SK=[[0,0],[PULL,0],[A.ask,.012],[A.bering+.15,.02],[wd("bering",1)+.4,.05],[A.ice,.05],[A.ice+.9,.12],[B.ice,.125],[A.ridge+1.5,2.5],[B.ridge-1.2,2.75],[A.join+1.0,3.5],[B.join,3.6],[A.gone+.7,6],[B.gone,6.2],[A.last+1.2,7.9],[B.last,8.9],[PLUG,9.0],[DUR-.35,0],[DUR,0]];const sl=t=>pc(SK,t);
const VT=[[0,1],[.05,.9865],[.12,.9682],[.5,.8726],[1,.7513],[1.5,.633],[2,.5178],[2.5,.4064],[3,.3006],[3.5,.2045],[4,.1237],[4.5,.0629],[5,.024],[5.5,.0057],[6,.0011],[7,.0003],[8,.0001],[9,0]];
// lat, lon (continuous), view height km, tilt deg
const K=[[0,14,-39,8600,34],[PULL+.3,15,-40,8200,34],[A.ask,22,-62,10500,26],[A.bering+.25,62,-166,3700,26],[B.bering,65,-170,2900,30],[A.ice+.2,64,-168,3100,28],[B.ice,58,-150,5600,22],[A.ridge+1.2,22,-44,7600,28],[A.ridge+2.6,4,-30,7800,30],[B.ridge,-34,-14,8200,26],[A.join+1.1,-50,-22,11800,8],[B.join,-52,-12,12600,4],[A.gone+.9,-8,110,15200,8],[B.gone,0,135,14600,10],[A.last+1.3,14.5,143.4,3000,40],[B.last,12.3,143.2,1750,42],[wd("loop",1)-.1,14,150,3000,40],[PLUG+.25,18,262,9800,32],[DUR-.35,14,320,8650,34],[DUR,14,321,8600,34]];
const kv=(i,t)=>pc(K.map(k=>[k[0],i===3?Math.log(k[i]):k[i]]),t);
const v3=new T.Vector3(),pr=(la,lo,h=0)=>{v3.copy(dir(la,lo)).multiplyScalar(1+h*EX/RK);const f=v3.clone().sub(cam.position).normalize().dot(v3.clone().normalize())<0;v3.project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,f]};
function frame(t){t=clamp(t,0,DUR);const tl=t<8?t:t-DUR,s=sl(t),la=kv(1,t),lo=kv(2,t),V=Math.exp(kv(3,t)),ti=kv(4,t)*D2;
 const C=dir(la,lo),Ea=new T.Vector3(0,1,0).cross(C).normalize(),No=C.clone().cross(Ea),d=V/RK/(2*TF);const cp=C.clone().addScaledVector(C,d*Math.cos(ti)).addScaledVector(No,-d*Math.sin(ti));
 cam.position.copy(cp);cam.up.copy(No);cam.lookAt(C);cam.near=Math.max(.01,d*.25);cam.far=d+3;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const Rr=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),Up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion),Fw=C.clone();const L=Rr.clone().multiplyScalar(-.66).addScaledVector(Up,.42).addScaledVector(Fw,.62).normalize();
 // patch: centred between the view centre and the point under the camera
 const P0=cp.clone().normalize(),dist=cp.length(),hor=Math.acos(Math.min(1,1/dist)),oa=Math.acos(clamp(P0.dot(C),-1,1)),span=Math.min(hor+.16,Math.max(.10,V/RK*.62)*(1+Math.tan(ti)*1.6)+oa*1.2);const mid=C.clone().addScaledVector(No,V/RK>1?0:V/RK*.25*Math.tan(ti)).normalize();u.C.value.copy(V/RK>1?P0:mid);const pc0=u.C.value;u.Ea.value.crossVectors(new T.Vector3(0,1,0),pc0).normalize();u.No.value.crossVectors(pc0,u.Ea.value);u.rm.value=V/RK>1?hor+.16:Math.min(hor+.16,span);
 u.s.value=s;u.V.value=V;u.L.value.copy(L);u.cp.value.copy(cp);u.t.value=tl;
 const up=t<8?ss(PULL,PULL+.7,t):0,open=(ss(PULL+.12,PULL+.45,t))*(1-ss(PLUG+.15,PLUG+.35,t));u.sw.value=ss(PULL+.15,PULL+.7,t)*(1-ss(A.bering-.2,A.bering+.2,t));
 const lift=t<8?Math.pow(up,1.6)*1.5+.012*Math.sin(Math.max(0,t-PULL+.3)*30)*(t<PULL&&t>PULL-.3?1:0):1.5*(1-sss(PLUG-.75,PLUG+.22,t));const lvl=1-s*EX/RK;pg.visible=t<A.bering||t>PLUG-.8;pg.position.copy(PD).multiplyScalar(1+lift);pg.quaternion.copy(qy);pg.scale.setScalar(1.25);pl.position.copy(L).multiplyScalar(5);
 hole.position.copy(PD).multiplyScalar(1.001);hole.quaternion.copy(qz);hole.scale.setScalar(1.25);hole.material.uniforms.a.value=open;hole.visible=open>0&&(t<A.bering||t>B.last)&&cp.clone().sub(PD).normalize().dot(PD)>.05;
 // globe disc on screen for the glow
 {const o=new T.Vector3().project(cam),R=Math.tan(Math.asin(Math.min(.9999,1/dist)))/TF/2*1;v3.set(0,0,0).applyMatrix4(cam.matrixWorldInverse);const cx=v3.x/-v3.z/TF,cy=v3.y/-v3.z/TF;bu.cn.value.set(cx,cy);bu.R.value=Math.tan(Math.asin(Math.min(.99999,1/dist)))/TF;bu.o.value=lo/360*6.28*.3*(t<8?1:1)-(t>B.last?.3*6.28*0:0);bu.o.value=.4*Math.sin(lo*D2);bu.ld.value.set(-.82,.57)}
 ren.clear();ren.render(bg,bc);ren.clearDepth();ren.render(sc,cam);
 // ---------- HUD
 c.clearRect(0,0,W,H);const a=ss(PULL+.35,PULL+.75,t)*(1-ss(DUR-.4,DUR-.12,t)),m=s*1000;{const g=c.createLinearGradient(0,150,0,530);g.addColorStop(0,"rgba(3,14,26,0)");g.addColorStop(.25,"rgba(3,14,26,.55)");g.addColorStop(.8,"rgba(3,14,26,.42)");g.addColorStop(1,"rgba(3,14,26,0)");c.globalAlpha=a;c.fillStyle=g;c.fillRect(0,150,W,380);c.globalAlpha=1}
 const r=m<200?Math.round(m):m<3000?Math.round(m/10)*10:Math.round(m/50)*50,pct=pc(VT,s)*100;U.txt("SEA LEVEL",78,240,30,{a,col:"#cfe9f7",ls:5});const w=U.txt((r?"−":"")+r.toLocaleString("en-US"),72,372,150,{w:900,a,ls:-4,sh:24});U.txt("m",72+w+14,372,60,{a,col:YEL});
 U.txt("WATER LEFT",78,430,26,{a,w:700,col:"#cfe9f7",ls:2});U.txt(pct>=10?Math.round(pct)+"%":pct>=1?pct.toFixed(1)+"%":pct>=.1?pct.toFixed(1)+"%":"under 0.1%",272,432,42,{w:900,a});
 const lab=(la,lo,s,a0,a1,z=40,h=0)=>{const k=ss(a0,a0+.3,t)*(1-ss(a1-.25,a1,t));if(k<=0)return;const q=pr(la,lo,h);if(!q[2])return;c.save();c.globalAlpha=k*.8;c.font=U.F(900,z);const bw=c.measureText(s).width+40,bx=clamp(q[0],s.length>8?190:120,s.length>8?890:940);c.fillStyle='#04121f';c.beginPath();c.roundRect(bx-bw/2,q[1]-z*.95,bw,z*1.32,12);c.fill();c.restore();U.txt(s,clamp(q[0],s.length>8?190:120,s.length>8?890:940),q[1],z,{w:900,al:"center",a:k})};
 lab(66,-187,"RUSSIA",A.bering+.4,B.ice-.6,48);lab(65.5,-154,"ALASKA",A.bering+.4,B.ice-.6,48);
 lab(-10,-55,"SOUTH AMERICA",A.join+.5,B.join+.2,34);lab(-6,22,"AFRICA",A.join+.5,B.join+.2,40);lab(-83,-20,"ANTARCTICA",A.join+.6,B.join+.2,42);
 U.tag(t,wd("bering",1)+.5,B.bering+.2,"BERING LAND BRIDGE","SEA LEVEL −50 m",1180);U.tag(t,A.ice+.9,B.ice+.25,"ABOUT 20,000 YEARS AGO","SEA LEVEL WAS OVER 120 m LOWER",1180);U.tag(t,A.ridge+1.7,B.ridge+.2,"MID-OCEAN RIDGE","65,000 km LONG",1180);
 {const k=ss(A.last+1.3,A.last+1.7,t)*(1-ss(A.loop-.15,A.loop+.1,t));if(k>0){const q=pr(11.37,142.5,-10.2);c.save();c.globalAlpha=k;c.strokeStyle=YEL;c.lineWidth=7;c.beginPath();c.ellipse(q[0],q[1],74,54,0,0,7);c.stroke();c.restore();U.line(q[0]+62,q[1]-34,q[0]+150,q[1]-150,YEL,6,k);U.txt("CHALLENGER DEEP",Math.min(q[0]+60,560),q[1]-218,42,{w:900,a:k});U.txt("about 10,935 m",Math.min(q[0]+60,560),q[1]-172,36,{w:800,a:k,col:YEL})}}
 {const k=ss(A.ridge+.3,A.ridge+.7,t)*(1-ss(B.last,B.last+.3,t));U.txt("HEIGHTS EXAGGERATED ×20",78,486,24,{w:700,a:k*.8,col:"#cfe9f7",ls:1})}
 U.captions(t)}
window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

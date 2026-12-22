// Every planet between Earth and the Moon, true scale, stacked pole to pole. Unit = 1,000 km. Every frame is a pure function of t.
import * as T from "three";import{clamp,lerp,ss,sss,rng,noiseBytes,pc,loadFilm,hud,makeTex,kit,YEL}from"../_chung/lib.js";
const film=await loadFilm(),{DUR,A,B}=film,W=1080,H=1920,FOV=20,TF=Math.tan(FOV*Math.PI/360);const c=document.getElementById("h").getContext("2d");
const U=hud(c,film,{hook:[["Can *every planet*",3],["fit between",2],["*the Earth*",2],["and *the Moon?*",3]],gap:[["Here’s the *real* gap.",4],["*376,000 km.*",6]],small:[["*Mercury.*",1],["*Venus.*",1],["*Mars.*",1],["That’s barely a dent.",4]],jup:[["*Jupiter* takes",2],["more than *a third.*",4]],sat:[["*Saturn,*",1],["another *109,000 km.*",5]],
 left:[["*Uranus.*",1],["*Neptune.*",1],["And…",1]],fit:[["*They fit!*",2],["With *11,000 km*",4],["to spare.",2]],but:[["But once a month,",4],["the Moon *swings closer.*",4]],loop:[["And suddenly,",2],["*they don’t.*",2],["So…",1]]});
const wd=(l,i)=>film.words.filter(w=>w.line===l)[i].start;
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.autoClear=false;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
const ld=u=>new T.TextureLoader().loadAsync(u).then(x=>{x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;x.wrapS=T.RepeatWrapping;return x}),ntex=makeTex(T,noiseBytes(512),512),{glow}=kit(T);
const tx=await Promise.all(["../giay-42/tex/earth.jpg","../giay-42/tex/clouds.jpg","../giay-42/tex/moon.jpg","tex/mercury.jpg","tex/venus_atmosphere.jpg","tex/mars.jpg","tex/jupiter.jpg","tex/saturn.jpg","tex/uranus.jpg","tex/neptune.jpg","tex/saturn_ring_alpha.png"].map(ld));
const SUN=new T.Vector3(-.62,.30,.72).normalize(),sc=new T.Scene(),cam=new T.PerspectiveCamera(FOV,W/H,1,6000);const sun=new T.DirectionalLight(0xfff6e8,3.5);sun.position.copy(SUN);sc.add(sun,new T.AmbientLight(0x8fb0ff,.17));
const bu={o:{value:new T.Vector2()},z:{value:1},uN:{value:ntex}},bg=new T.Scene(),bc=new T.OrthographicCamera(-1,1,1,-1,0,1);bg.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:bu,depthTest:false,toneMapped:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;uniform vec2 o;uniform float z;uniform sampler2D uN;varying vec2 p;float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 q=(p*vec2(.5625,1.)*z+o);float a=q.x*.8+q.y*.35;float n=texture2D(uN,q*.22).g*.6+texture2D(uN,q*.7).g*.4;float mw=exp(-a*a*2.2)*smoothstep(.3,.85,n);vec3 k=vec3(.006,.010,.022)+vec3(.10,.085,.13)*mw+vec3(.02,.05,.10)*pow(texture2D(uN,q*.13+.4).g,2.)*.8;
for(int i=0;i<2;i++){float s=i==0?26.:58.;vec2 g=q*s,f=floor(g);float h=h1(f+float(i)*9.);if(h>.90-.06*mw){vec2 r=fract(g)-.5-(vec2(h1(f+3.),h1(f+5.))-.5)*.6;float b=h1(f+7.);k+=mix(vec3(1.,.86,.7),vec3(.75,.87,1.),h1(f+11.))*smoothstep(.10+.10*b*b,.0,length(r))*(.25+b*b);}}
k*=1.-.22*dot(p,p)*.5;gl_FragColor=vec4(pow(k,vec3(.80)),1.);}`})));
const rimM=(col,pw=3.2,g=1.1)=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(col)},s:{value:SUN}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec3 n,v,w;void main(){n=normalize(normalMatrix*normal);w=normalize(mat3(modelMatrix)*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform vec3 c,s;varying vec3 n,v,w;void main(){float r=pow(1.-max(0.,dot(normalize(n),v)),${pw.toFixed(1)});gl_FragColor=vec4(c*r*${g.toFixed(2)}*smoothstep(-.35,.6,dot(w,s)),1.);}`});
const SG=new T.SphereGeometry(1,160,96);const ball=(map,re,rp,rim,ro=.95,rg=1)=>{const g=new T.Group(),m=new T.Mesh(SG,new T.MeshStandardMaterial({map,roughness:ro}));m.scale.set(re,rp,re);g.add(m);g.m=m;if(rim){const a=new T.Mesh(SG,rimM(rim,3.2,rg));a.scale.set(re*1.006,rp*1.006,re*1.006);g.add(a)}sc.add(g);g.re=re;g.rp=rp;return g};
const earth=ball(tx[0],6.378,6.357,0x5aa8ff,.75,1.5),moon=ball(tx[2],1.738,1.736,0);{const k=new T.Mesh(SG,new T.MeshStandardMaterial({alphaMap:tx[1],color:0xffffff,transparent:true,depthWrite:false}));k.scale.setScalar(6.41);earth.add(k);earth.k=k}
// scatter = where each planet waits: x,y,z ; w = word that calls it in
const PL=[["MERCURY",tx[3],2.4397,2.4383,0,[17,46,20],wd("small",0),6],["VENUS",tx[4],6.0518,6.0518,0xffe2a8,[-26,62,10],wd("small",1),4],["MARS",tx[5],3.3962,3.3762,0xffa070,[34,24,20],wd("small",2),7],["JUPITER",tx[6],71.492,66.854,0xffd9b0,[112,140,-90],wd("jup",0),9],["SATURN",tx[7],60.268,54.364,0xffe9b8,[-152,226,-120],wd("sat",0),8],["URANUS",tx[8],25.559,24.973,0xa8f4ff,[70,318,-30],wd("left",0),5],["NEPTUNE",tx[9],24.764,24.341,0x6a9cff,[-60,345,-40],wd("left",1),5]]
 .map(([n,m,re,rp,rim,s,w,sp],i)=>({n,g:ball(m,re,rp,rim,.95,.8),re,rp,s,w,sp,i}));
let y=6.357;for(const p of PL){p.y=y+p.rp;y+=2*p.rp}const TOP=y,GAP=384.4-6.357-1.736;
{const g=new T.RingGeometry(74.6,137,256,1),q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,(Math.hypot(q.getX(i),q.getY(i))-74.6)/62.4,.5);
 const r=new T.Mesh(g,new T.ShaderMaterial({uniforms:{m:{value:tx[10]},s:{value:SUN}},side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`varying vec2 u;varying vec3 w;void main(){u=uv;w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D m;uniform vec3 s;varying vec2 u;varying vec3 w;void main(){vec4 k=texture2D(m,vec2(u.x,.5));float d=dot(w,s);float sh=d<0.?smoothstep(54.,60.,length(w-s*d)):1.;gl_FragColor=vec4(pow(k.rgb,vec3(1.5))*1.25*mix(.05,1.,sh),k.a*.95);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));r.rotation.x=-Math.PI/2;PL[4].g.add(r)}
// ---------- timeline
const HIT=B.but-.15,POP=wd("loop",1)-.05,END=DUR;
const moonY=t=>{const a=pc([[A.but+.2,384.4],[HIT,372.88],[POP,370.6],[POP+.35,363.3],[POP+.75,363.3],[END-.08,384.4]],t);return a};
const VK=[[0,425],[B.hook,412],[A.gap+.5,425],[B.gap-.1,432],[A.small+.25,60],[B.small-.5,66],[wd("jup",0)+.25,262],[B.jup,268],[wd("sat",0)+.35,350],[B.sat,356],[wd("left",0)+.2,250],[B.left,236],[A.fit+.45,62],[B.fit,54],[A.but+.8,64],[HIT,74],[POP,120],[POP+.75,425],[DUR,425]];
const YK=[[0,196],[A.gap,196],[B.gap-.1,196],[A.small+.25,15],[B.small-.5,18],[wd("jup",0)+.25,92],[B.jup,96],[wd("sat",0)+.35,168],[B.sat,172],[wd("left",0)+.2,300],[B.left,306],[A.fit+.45,381],[B.fit,379],[A.but+.8,382],[HIT,371],[POP,350],[POP+.75,196],[DUR,196]];
const lv=Math.log,VL=VK.map(([a,b])=>[a,lv(b)]),v3=new T.Vector3(),pr=(x,y,z=0)=>{v3.set(x,y,z).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]};
const landT=p=>p.w+.32;
function frame(t){t=clamp(t,0,DUR);const tl=t<8?t:t-DUR,V=Math.exp(pc(VL,t)),cy=pc(YK,t),d=V/(2*TF),el=.10+.03*Math.sin(t*.5),az=.05*Math.sin(tl*.6);
 let sh=0;for(const p of PL){const k=t-landT(p);if(k>0)sh+=Math.exp(-k*9)*Math.sin(k*60)*(p.re>20?.006:.003)}{const k=t-POP;if(k>0)sh+=Math.exp(-k*6)*Math.sin(k*55)*.012}{const k=t-HIT;if(k>0&&t<POP)sh+=.004*Math.sin(t*70)}
 cam.position.set(d*Math.sin(az)*Math.cos(el)+sh*V*.6,cy+d*Math.sin(el)+sh*V,d*Math.cos(el)*Math.cos(az));cam.lookAt(sh*V*.6,cy+sh*V,0);cam.near=Math.max(1,d-260);cam.far=d+700;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const my=moonY(t),press=Math.max(0,TOP-(my-1.736))*(t<POP?1:0),pop=t>POP?1-Math.pow(1-clamp((t-POP)/(END-POP-.05)),3.2):0;moon.position.set(t>A.but&&t<HIT?0:0,my,0);moon.m.rotation.y=-1.6+tl*.02;earth.m.rotation.y=-1.3+tl*.10;earth.k.rotation.y=-1.3+tl*.12;
 for(const p of PL){const dr=[Math.sin(tl*.7+p.i*1.9)*2.2*(p.re>20?1.6:.5),Math.cos(tl*.6+p.i*2.7)*2*(p.re>20?1.6:.4)],S=[p.s[0]+dr[0],p.s[1]+dr[1],p.s[2]];let X,Y,Z;const sd=Math.sign(p.s[0]);
  if(t<POP){const off=ss(A.gap-.05,A.gap+1.1,t),wait=[S[0]+sd*(p.re*2.2+90)*off,S[1],S[2]],k=clamp((t-p.w+.22)/.54);
   if(k<=0)[X,Y,Z]=wait;else{const e=k*k*(3-2*k),far=[sd*(p.re*2.6+(p.re<20?34:120)),p.y+p.rp*.3,0];const q=t-landT(p),bo=q>0?Math.exp(-q*8)*Math.cos(q*26)*p.re*.035:0;X=far[0]*(1-e);Y=lerp(far[1],p.y,e)+Math.max(0,bo);Z=0}
   if(press>0){const f=1-press/(TOP-6.357);Y=6.357+(Y-6.357)*f;X+=(p.i%2?-1:1)*Math.sqrt(press)*(p.re>20?4.2:1.0)+Math.sin(t*64+p.i*2)*.25*Math.sqrt(press)*(p.re>20?1:.3)}}
  else{const f=1-Math.max(0,TOP-367.6)/(TOP-6.357);X=lerp((p.i%2?-1:1)*1.9*(p.re>20?4.2:1.0),S[0],pop);Y=lerp(6.357+(p.y-6.357)*f,S[1],pop);Z=lerp(0,S[2],pop)+Math.sin(pop*Math.PI)*(p.re<20?0:30)}
  p.g.position.set(X,Y,Z);p.g.visible=Math.abs(X)<420;p.g.m.rotation.y=p.i*1.3+tl*.022*p.sp;p.P=[X,Y,Z]}
 bu.o.value.set(az*.8,cy/900);bu.z.value=.9+V/900;ren.clear();ren.toneMapping=T.NoToneMapping;ren.render(bg,bc);ren.toneMapping=T.ACESFilmicToneMapping;ren.clearDepth();ren.render(sc,cam);
 // ---------- HUD
 c.clearRect(0,0,W,H);const placed=PL.reduce((s,p)=>s+2*p.rp*ss(p.w+.10,landT(p)+.25,t),0),left=(my-6.357-1.736)-placed,gk=sss(A.gap+.35,wd("gap",4)+.9,t);
 // name tags while waiting
 {const a=ss(-.1,.0,t)*(1-ss(A.gap-.1,A.gap+.25,t))+ss(POP+.95,END-.1,t);const e=pr(0,0),m=pr(0,my);U.txt("EARTH",e[0]+54,e[1]+12,36,{w:900,a});U.txt("MOON",m[0]+32,m[1]+12,36,{w:900,a});U.line(e[0],pr(0,8.5)[1],e[0],pr(0,my-3.5)[1],"#ffffff",4,a*.75,[2,16])}
 // ruler
 {const a=ss(A.gap+.2,A.gap+.5,t)*(1-ss(A.small-.05,A.small+.15,t));if(a>0){const x=W/2,y0=pr(0,6.357)[1],y1=pr(0,my-1.736)[1],yy=lerp(y0,y1,gk);U.line(x,y0,x,yy,YEL,8,a);U.line(x-34,y0,x+34,y0,YEL,8,a);U.line(x-34,yy,x+34,yy,YEL,8,a);U.txt("EARTH",x+60,y0+44,38,{w:900,a});U.txt("MOON",x+60,y1-18,38,{w:900,a});U.txt("TRUE SCALE",x+60,(y0+y1)/2,30,{w:800,a:a*gk,col:"#cfe9f7",ls:3})}}
 {const a=ss(A.gap+.25,A.gap+.6,t)*(1-ss(POP+.72,POP+.95,t));const g=c.createLinearGradient(0,150,0,530);g.addColorStop(0,"rgba(3,10,24,0)");g.addColorStop(.25,"rgba(3,10,24,.55)");g.addColorStop(.8,"rgba(3,10,24,.42)");g.addColorStop(1,"rgba(3,10,24,0)");c.globalAlpha=a;c.fillStyle=g;c.fillRect(0,150,W,380);c.globalAlpha=1;
  const n=Math.round((t<A.small?GAP*gk:left)*1000),neg=n<0;U.txt(neg?"TOO LONG BY":"SPACE LEFT",78,240,30,{a,col:neg?"#ff9c8a":"#cfe9f7",ls:5});const w=U.txt(Math.abs(n).toLocaleString("en-US"),72,372,150,{w:900,a,ls:-4,sh:24,col:neg?"#ff5a45":"#fff"});U.txt("km",72+w+14,372,60,{a,col:YEL});
  const x0=78,x1=870,yb=418;U.line(x0,yb,x1,yb,"#ffffff",14,a*.22);U.line(x0,yb,lerp(x0,x1,clamp(1-left/(my-8.093))*(t<A.small?0:1)),yb,neg?"#ff5a45":YEL,14,a*(t>PL[0].w?1:0));}
 // small planet names
 for(const p of PL.slice(0,3)){const a=ss(p.w+.2,p.w+.45,t)*(1-ss(wd("jup",0)-.15,wd("jup",0)+.05,t));const q=pr(p.re,p.y);U.txt(p.n,q[0]+22,q[1]+2,40,{w:900,a});U.txt(Math.round(p.rp*2000).toLocaleString("en-US")+" km",q[0]+22,q[1]+36,28,{w:700,a,col:"#cfe9f7"})}
 {const a=ss(A.small+.15,A.small+.4,t)*(1-ss(wd("jup",0)-.15,wd("jup",0)+.05,t));const q=pr(0,-2);U.txt("EARTH",q[0],q[1]+40,44,{w:900,a,al:"center"})}
 const tg=(i,b,s)=>U.tag(t,PL[i].w+.35,b,PL[i].n,s,1190);tg(3,B.jup+.3,"133,708 km POLE TO POLE");tg(4,B.sat+.3,"108,728 km POLE TO POLE");tg(5,PL[6].w+.05,"49,946 km");tg(6,A.fit+.1,"48,682 km");
 {const a=ss(A.fit+.6,A.fit+.9,t)*(1-ss(A.but+.3,A.but+.6,t));if(a>0){const x=pr(0,0)[0],y0=pr(0,TOP)[1],y1=pr(0,my-1.736)[1];U.line(x,y0-6,x,y1+6,YEL,8,a);U.line(x-40,y0-6,x+40,y0-6,YEL,8,a);U.line(x-40,y1+6,x+40,y1+6,YEL,8,a);U.txt("11,510 km",x+64,(y0+y1)/2+18,58,{w:900,a,col:YEL});U.txt("MOON",x+130,y1-70,40,{w:900,a})}}
 U.tag(t,A.but+.7,POP+.8,"MOON: "+(Math.round(my*10)*100).toLocaleString("en-US")+" km","CENTRE TO CENTRE",1190);
 U.captions(t)}
window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

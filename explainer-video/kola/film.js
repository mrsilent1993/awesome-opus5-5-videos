// Kola Superdeep Borehole. Every frame is a pure function of t. Depths in metres, true vertical scale; the hole's width is exaggerated.
import * as T from "three";import{RoomEnvironment}from"three/addons/environments/RoomEnvironment.js";
import{clamp,lerp,ss,sss,rng,fbm,ridged,noiseBytes,pc,loadFilm,hud,YEL}from"../_chung/lib.js";
const film=await loadFilm(),{DUR,A,B}=film,W=1080,H=1920,BOT=12262;
const c=document.getElementById("h").getContext("2d");
const U=hud(c,film,{hook:[["This *rusty lid*",3],["covers the *deepest hole*",4],["on Earth.",2]],plate:[["It’s only as wide",4],["as a *dinner plate.*",4]],ask:[["So how *far down*",4],["does it go?",3]],
 d828:[["*800 metres.*",2],["As deep as the",4],["*Burj Khalifa* is tall.",4]],d4000:[["About *4 kilometres.*",3],["The *deepest mine*",3],["stops here.",2]],d6700:[["Past *6 kilometres.*",3],["*Microscopic fossils,*",2],["*2 billion* years old.",4]],
 d8849:[["Nearly *nine.*",2],["That’s *Mount Everest,*",3],["*upside down.*",2]],d10935:[["*Eleven.*",1],["Deeper than the",3],["*Mariana Trench.*",2]],d12262:[["*12,262 metres.*",2],["It’s *180 degrees,*",3],["and the rock acts",4],["like *plastic.*",2],["The drill can’t go",4],["any *further.*",2]],
 crust:[["And that’s only",3],["*a third* of the way",5],["through the *crust.*",3]],loop:[["All that work,",3],["and what’s left *on top?*",5]]});
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.autoClear=false;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;
const tex=(d,n)=>{const x=new T.DataTexture(d,n,n);x.wrapS=x.wrapT=T.RepeatWrapping;x.minFilter=T.LinearMipmapLinearFilter;x.magFilter=T.LinearFilter;x.generateMipmaps=true;x.anisotropy=8;x.needsUpdate=true;return x};
const N=512,nb=noiseBytes(N),ntex=tex(nb,N);
// ---------- underground cutaway: one shader plane in metres
const u={V:{value:10},C:{value:0},X:{value:0},D:{value:0},t:{value:0},uN:{value:ntex},fade:{value:1},r:{value:.045},lamp:{value:1},wide:{value:0}};
const rock=new T.Scene(),rc=new T.OrthographicCamera(-1,1,1,-1,0,1);
rock.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,toneMapped:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`uniform float V,C,X,D,t,fade,r,lamp,wide;uniform sampler2D uN;varying vec2 p;
// noise whose feature size follows the zoom, cross-faded so that zooming never pops
vec3 zn(vec2 q){float l=log2(V)*.5;float f=fract(l),k=pow(4.,-floor(l));vec2 a=texture2D(uN,q*k*.9).rg,b=texture2D(uN,q*k*.225+.37).rg,c=texture2D(uN,q*k*3.6+.71).rg;
 float h=mix(a.r*.55+c.r*.16+b.r*.9,b.r*.55+a.r*.16+b.g*.9,f);return vec3(h,mix(a.g,b.g,f),mix(c.g,a.g,f));}
void main(){vec2 q=vec2(X+p.x*V*.28125,C-p.y*V*.5);float R=r*V;float d=q.y;
 float wave=(texture2D(uN,vec2(q.x/9000.+.2,d/40000.)).g-.5)*1100.*smoothstep(0.,2500.,d);float s=d+wave;
 // surface: sky, tundra line
 float gl=(texture2D(uN,vec2(q.x/2600.,.13)).g-.5)*min(V*.05,90.);
 if(d<gl&&d<BOTT){float k=clamp(-(d-gl)/(V*.5),0.,1.);vec3 sky=mix(vec3(.98,.62,.38),vec3(.10,.20,.40),pow(k,.55));sky=mix(sky,vec3(.05,.10,.22),smoothstep(.5,1.,k));float cl=texture2D(uN,vec2(q.x/V*.9,k*2.4)).g;sky+=vec3(.25,.14,.10)*smoothstep(.5,.8,cl)*(1.-k);gl_FragColor=vec4(sky*fade,1.);return;}
 vec3 n=zn(vec2(q.x,d*1.6));
 float e=V*.0016;vec3 nx=zn(vec2(q.x+e,d*1.6)),ny=zn(vec2(q.x,(d+e)*1.6));vec3 nor=normalize(vec3((n.x-nx.x)*3.2,(n.x-ny.x)*3.2,.16));
 // Kola column: metamorphosed sediments and volcanics above about 6.8 km, granite-gneiss below
 float bandf=pow(4.,-floor(log2(V)*.5))*7.;float bn=texture2D(uN,vec2(.5+q.x*bandf*.004,s*bandf*.05)).g;
 vec3 upr=mix(vec3(.20,.22,.21),vec3(.40,.36,.29),smoothstep(.36,.62,bn));upr=mix(upr,vec3(.23,.31,.29),smoothstep(.56,.74,texture2D(uN,vec2(.1,s/5200.)).g)*.7);
 vec3 low=mix(vec3(.33,.25,.25),vec3(.60,.46,.41),smoothstep(.34,.64,bn));low=mix(low,vec3(.80,.68,.60),smoothstep(.60,.72,n.y)*.55);
 vec3 al=mix(upr,low,smoothstep(6600.,7000.,s));al=mix(vec3(.30,.22,.15),al,smoothstep(0.,min(60.,V*.3),d-gl));al*=.62+.75*n.y;
 float ma=smoothstep(34000.,36500.,s);
 // hole: a half pipe seen from the open side
 float ax=abs(q.x)/R;float inH=step(ax,1.)*step(d,BOTT);float ao=1.;
 if(inH>.5){float z=sqrt(max(0.,1.-ax*ax));nor=normalize(vec3(-q.x/R,nor.y*.5,.35+z*.8));al=mix(vec3(.13,.12,.12),al,.55)*(.55+.2*n.y);ao=mix(.25,.95,pow(1.-z,.7));}
 else ao=mix(1.,.72,exp(-(ax-1.)*1.6)*step(d,BOTT+R));
 vec2 L=vec2(0.-q.x,D-d)/V;float ld=length(L);vec3 Ld=normalize(vec3(L.x,L.y,.16));float dif=max(0.,dot(nor,Ld));
 vec3 lit=al*ao*(vec3(.34,.40,.50)*mix(.75,1.5,wide)*(.55+.6*max(0.,dot(nor,normalize(vec3(-.5,-.6,.7)))))+vec3(1.75,1.35,.88)*lamp*dif*1.9/(1.+ld*ld*34.));
 lit+=vec3(1.,.80,.5)*lamp*inH*exp(-ld*11.)*.22;
 // warm tint grows with the measured temperature (180 C at the bottom)
 lit=mix(lit,lit*vec3(1.35,.80,.62)+vec3(.045,.008,.0),smoothstep(7000.,BOTT,D)*(1.-wide));
 vec3 man=mix(vec3(.85,.30,.08),vec3(1.,.55,.16),n.y)*(.65+.5*n.x);lit=mix(lit,man,ma*wide);lit+=vec3(1.,.6,.25)*wide*exp(-abs(s-35200.)/900.)*.5;
 lit*=1.-.35*dot(p,p)*.5;lit=lit/(1.+max(vec3(0.),lit-.7)*.7);gl_FragColor=vec4(pow(max(lit,0.),vec3(1./1.5))*fade,1.);}`.replaceAll("BOTT","12262.")})));
// ---------- props drawn over the rock, in screen units (1 = view height)
const env=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;
const ps=new T.Scene();ps.environment=env;ps.environmentIntensity=.55;const pcam=new T.PerspectiveCamera(30,W/H,.1,10);pcam.position.z=1/(2*Math.tan(Math.PI/12));
const kl=new T.DirectionalLight(0xffe2b8,2.4);kl.position.set(-1,1.2,2);const bl=new T.DirectionalLight(0x9cc8ff,1.4);bl.position.set(1.5,.3,.6);ps.add(kl,bl);
const M=(col,m=.1,r=.5,x={})=>new T.MeshStandardMaterial({color:col,metalness:m,roughness:r,...x}),add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const bit=new T.Group();ps.add(bit);const steel=M(0xb9c3cb,.9,.28),dark=M(0x2a3036,.8,.45),org=M(0xffa51e,.25,.4),spin=new T.Group();bit.add(spin);
{add(spin,new T.CylinderGeometry(.012,.012,1.6,20),steel,0,.93,0);for(let i=0;i<9;i++)add(spin,new T.CylinderGeometry(.0165,.0165,.035,20),dark,0,.26+i*.15,0);
 add(spin,new T.CylinderGeometry(.027,.027,.13,28),org,0,.075,0);for(let i=0;i<3;i++){const a=i*2.094;const q=add(spin,new T.BoxGeometry(.012,.13,.012),dark,Math.cos(a)*.026,.075,Math.sin(a)*.026);q.rotation.y=-a}
 add(spin,new T.CylinderGeometry(.031,.024,.03,28),steel,0,-.002,0);
 bit.cones=[0,1,2].map(i=>{const h=new T.Group(),a=i*2.094;h.position.set(Math.cos(a)*.015,-.026,Math.sin(a)*.015);h.rotation.set(0,-a,-.75);spin.add(h);const g=new T.Group();h.add(g);add(g,new T.SphereGeometry(.0165,20,14),dark);for(let r=0;r<3;r++)for(let k=0;k<9-r*2;k++){const f=(.35+r*.5),b=k/(9-r*2)*6.283,v=new T.Vector3(Math.cos(b)*Math.cos(f-.5),Math.sin(f-.5)*-1,Math.sin(b)*Math.cos(f-.5)),q=add(g,new T.ConeGeometry(.0034,.011,8),steel);q.position.copy(v).multiplyScalar(.019);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)}return g});
 for(let i=0;i<6;i++){const a=i*1.047;add(spin,new T.SphereGeometry(.0045,10,8),new T.MeshBasicMaterial({color:0xfff2cc}),Math.cos(a)*.0285,.018,Math.sin(a)*.0285)}}
const dc=document.createElement("canvas");dc.width=dc.height=64;{const g=dc.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.3,"#ffffff80");q.addColorStop(1,"#fff0");g.fillStyle=q;g.fillRect(0,0,64,64)}
const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(dc),color:0xffdf9a,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));ps.add(glow);
// microfossils: spiny spheres, hugely enlarged
const rd=rng(41),fos=[...Array(9)].map((_,i)=>{const g=new T.Group(),m=M([0xffb04a,0xffd27a,0xf08a4a][i%3],.0,.35,{emissive:[0xb85a10,0xa8741c,0x9a3c12][i%3],emissiveIntensity:.75,transparent:true}),k=i%3;g.m=m;
 add(g,new T.IcosahedronGeometry(.5,4),m);const n=[46,0,70][k];for(let j=0;j<n;j++){const y=1-2*(j+.5)/n,a=j*2.39996,q=Math.sqrt(1-y*y),v=new T.Vector3(q*Math.cos(a),y,q*Math.sin(a)),L=k?.16:.42,s=add(g,new T.ConeGeometry(k?.05:.035,L,7),m);s.position.copy(v).multiplyScalar(.5+L/2-.02);s.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)}
 if(k===1)for(let j=0;j<5;j++)add(g,new T.TorusGeometry(.5*Math.cos((j-2)*.5),.028,8,40),m,0,.5*Math.sin((j-2)*.5),0,Math.PI/2);ps.add(g);return g}),fpos=[[-.17,.13,.075],[.13,.10,.10],[.20,-.03,.05],[-.12,-.07,.085],[.10,-.12,.06],[-.21,.02,.04],[.215,.19,.045],[-.10,.235,.05],[.20,-.115,.05]];
// ---------- the lid, a real 3D set (metres x10)
const sf=new T.Scene();sf.environment=env;sf.environmentIntensity=.32;const sc=new T.PerspectiveCamera(44,W/H,.05,200);
const sun=new T.DirectionalLight(0xffb878,3.6);sun.position.set(-7,4.2,-3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sf.add(sun);const fl=new T.DirectionalLight(0x8fb4ff,1.3);fl.position.set(5,6,7);sf.add(fl);
const mk=(n,f)=>{const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=f(nb[((y%N)*N+x%N)*4]/255,nb[((y%N)*N+x%N)*4+1]/255,nb[(((y*3+90)%N)*N+(x*3+40)%N)*4+1]/255,x,y);d.set([...o.map(v=>clamp(v)*255),255],(y*n+x)*4)}const q=tex(d,n);return q};
const mix3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
const rustC=mk(512,(r,f,g)=>{let q=mix3([.13,.085,.065],[.44,.26,.15],ss(.3,.65,f));q=mix3(q,[.58,.36,.20],ss(.5,.75,g)*.6);return mix3(q,[.36,.37,.38],ss(.42,.60,r)*.65)});rustC.colorSpace=T.SRGBColorSpace;
const bump=mk(512,(r,f,g)=>[r*.5+g*.5,r*.5+g*.5,r*.5+g*.5]);
const conC=mk(512,(r,f,g)=>{const s=ss(.50,.62,f+(g-.5)*.25);return mix3(mix3([.25,.24,.23],[.44,.42,.39],g),[.90,.93,.98],s)});conC.colorSpace=T.SRGBColorSpace;
const rust=new T.MeshStandardMaterial({map:rustC,bumpMap:bump,bumpScale:5,roughness:.86,metalness:.35}),rust2=rust.clone();rust2.color.set(0xb0a49c);
rust2.side=T.DoubleSide;const planar=g=>{const q=g.attributes.position,v=g.attributes.uv;for(let i=0;i<q.count;i++)v.setXY(i,q.getX(i)*.27+.5,q.getZ(i)*.27+.5+q.getY(i)*.12);return g};
const gm=new T.MeshStandardMaterial({map:conC.clone(),bumpMap:bump.clone(),bumpScale:7,roughness:.95});gm.map.repeat.set(21,21);gm.bumpMap.repeat.set(21,21);gm.map.needsUpdate=gm.bumpMap.needsUpdate=true;
const HR=1.0;{const g=new T.RingGeometry(HR*.98,60,64,24);add(sf,g,gm,0,0,0,-Math.PI/2)}
add(sf,new T.CylinderGeometry(HR,HR*.9,60,64,1,true),new T.MeshStandardMaterial({map:rustC,bumpMap:bump,bumpScale:4,roughness:.9,metalness:.3,side:T.BackSide}),0,-30,0);add(sf,new T.CircleGeometry(2,24),new T.MeshBasicMaterial({color:0,fog:false}),0,-50,0,-Math.PI/2);
{const p=[[HR,0],[HR,.20],[HR+.10,.22],[HR+.55,.22],[HR+.60,.17],[HR+.60,-.02]].map(a=>new T.Vector2(...a));add(sf,planar(new T.LatheGeometry(p,72)),rust2)}
const lid=new T.Group();lid.position.set(1.35,.24,0);sf.add(lid);const lp=new T.Group();lp.position.x=-1.35;lid.add(lp);
{const p=[[0,.20],[.55,.20],[.62,.16],[1.30,.14],[1.42,.10],[1.45,.05],[1.45,0],[0,0]].reverse().map(a=>new T.Vector2(...a));add(lp,planar(new T.LatheGeometry(p,72)),rust);add(lp,new T.TorusGeometry(.60,.035,10,60),rust2,0,.18,0,Math.PI/2);
 lp.bolts=[...Array(12)].map((_,i)=>{const a=i/12*6.283+.13,g=new T.Group();g.position.set(Math.cos(a)*1.22,.14,Math.sin(a)*1.22);lp.add(g);add(g,new T.CylinderGeometry(.115,.115,.035,24),rust2,0,.017,0);add(g,new T.CylinderGeometry(.078,.078,.12,6),rust,0,.09,0);add(g,new T.CylinderGeometry(.036,.036,.20,12),rust2,0,.11,0);return g});}
const plate=new T.Group();sf.add(plate);{const p=[[0,.02],[.72,.02],[.80,.05],[1.10,.15],[1.12,.17],[1.10,.185],[.80,.09],[.70,.055],[0,.05]].map(a=>new T.Vector2(...a));const w=new T.MeshPhysicalMaterial({color:0xf4f6f8,roughness:.18,clearcoat:1,side:T.DoubleSide});add(plate,new T.LatheGeometry(p,72),w);add(plate,new T.TorusGeometry(1.0,.012,8,80),M(0x2b62b8,.1,.3),0,.145,0,Math.PI/2);add(plate,new T.TorusGeometry(.86,.008,8,80),M(0x2b62b8,.1,.3),0,.098,0,Math.PI/2)}
// ruined station, snow banks
{const wc=M(0x3a3f46,.1,.95),r=rng(12);for(let i=0;i<9;i++){const h=2.5+r()*6,w=3+r()*6;const X=-26+i*6.6+r()*2,Z=-30-r()*9;add(sf,new T.BoxGeometry(w,h,3),wc,X,h/2-.3,Z);add(sf,new T.BoxGeometry(w+.3,.22,3.2),M(0xdfe7f2,0,.9),X,h-.2,Z);
 for(let a=0;a<Math.floor(w/1.1);a++)for(let b=0;b<Math.floor(h/1.7);b++)if(r()>.18){const q=add(sf,new T.BoxGeometry(.55,.75,.1),new T.MeshBasicMaterial({color:r()>.8?0x4a3a38:0x14161b}),X-w/2+.75+a*1.1,.9+b*1.6,Z+1.52);q.castShadow=false}if(r()>.4)add(sf,new T.BoxGeometry(w*.3,1.1,2),wc,X+w*.2,h+.2,Z)}const tm=M(0x24282d,.5,.8);for(const s of[-1,1])for(let i=0;i<2;i++){const q=add(sf,new T.CylinderGeometry(.10,.22,17,6),tm,-6+s*1.6,8.2,-33+i*3);q.rotation.z=s*.17}for(let i=0;i<8;i++)add(sf,new T.BoxGeometry(4.6-i*.5,.12,.12),tm,-6,1+i*2,-31.5);
 const sn=M(0xe9eff8,0,.9);for(let i=0;i<26;i++){const a=r()*6.283,R=5+r()*18,q=add(sf,new T.SphereGeometry(1,20,14),sn,Math.cos(a)*R,-.25,Math.sin(a)*R-6);q.scale.set(1+r()*2.6,.35+r()*.5,.8+r()*1.8);if(Math.hypot(q.position.x,q.position.z)<4.8||q.position.z>4)q.visible=false}}
const skyM=new T.Mesh(new T.SphereGeometry(150,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uN:{value:ntex},t:u.t},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D uN;uniform float t;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(0.,n.y);vec3 c=mix(vec3(1.,.55,.27),vec3(.32,.34,.52),smoothstep(0.,.22,y));c=mix(c,vec3(.04,.08,.20),smoothstep(.15,.7,y));float k=texture2D(uN,vec2(atan(n.x,-n.z)*.55,y*2.2)).g;c=mix(c,vec3(1.,.66,.45),smoothstep(.5,.82,k)*.6*(1.-smoothstep(.1,.5,y)));gl_FragColor=vec4(c,1.);}`}));sf.add(skyM);sf.fog=new T.Fog(0xc98a68,16,75);
const snow=[...Array(110)].map(()=>({x:rd(),y:rd(),s:rd(),p:rd()*6.283}));
// ---------- timeline
const DIVE=[A.ask+.55,A.ask+1.60],CUT=DIVE[1],PULL=A.crust-.25,UP=A.loop-.15,OUTB=UP+.62; // OUTB: we burst back out of the hole
const DEP=[[CUT,0],[A.d828+.55,828],[B.d828-.1,828],[A.d4000+.75,4000],[B.d4000-.05,4000],[A.d6700+.65,6700],[B.d6700-.05,6700],[A.d8849+.75,8849],[B.d8849-.1,8849],[A.d10935+.55,10935],[B.d10935-.1,10935],[A.d12262+1.5,BOT],[UP,BOT],[OUTB,0]];
const lv=Math.log,VK=[[CUT,lv(5)],[A.d828+.9,lv(1750)],[B.d828,lv(1650)],[A.d4000+.6,lv(620)],[B.d4000,lv(540)],[A.d6700+.4,lv(300)],[A.d6700+1.2,lv(60)],[B.d6700,lv(52)],[A.d8849+.9,lv(17560)],[B.d8849,lv(17560)],[A.d10935+.6,lv(19740)],[B.d10935,lv(19740)],[A.d12262+1.5,lv(420)],[A.d12262+4.2,lv(150)],[PULL,lv(120)],[A.crust+1.0,lv(66000)],[UP,lv(63000)],[OUTB,lv(4)]];
// where the probe sits on screen (fraction of view height above centre)
const SYK=[[CUT,.05],[A.d828+.8,-.06],[B.d828,-.06],[A.d4000+.6,.02],[B.d6700,.02],[A.d8849+.9,-.10],[B.d8849,-.10],[A.d10935+.6,-.15],[B.d10935,-.15],[A.d12262+1.5,.03],[PULL,.03],[A.crust+1.0,.12],[UP,.12],[OUTB,0]];
const FT=v=>v>=1e4?(v/1000).toFixed(1):v;
const poly=(pts,fill,stroke,a,lw=4)=>{if(a<=0)return;c.save();c.globalAlpha=a;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=lw;c.strokeStyle=stroke;c.lineJoin="round";c.shadowColor=stroke;c.shadowBlur=18;c.stroke();c.restore()};
function surface(t){ // lid scene; k: 0 = opening pose, 1 = inside the hole
 const end=t>OUTB-.01,k=end?1-sss(OUTB,DUR-.32,t):sss(DIVE[0]+.1,DIVE[1],t),op=end?1-ss(OUTB+.45,DUR-.55,t):sss(DIVE[0]-.42,DIVE[0]+.42,t);
 lid.rotation.z=-op*1.95;lp.bolts.forEach((b,i)=>{const q=end?0:ss(A.ask-.1+i*.035,A.ask+.38+i*.035,t);b.position.y=.14+q*q*3.4;b.rotation.y=q*9;b.visible=q<.99&&!(end&&op>.02)||(!end&&q<.99);if(end){const z=1-ss(DUR-.75+i*.02,DUR-.40+i*.02,t);b.visible=z<.99;b.position.y=.14+z*z*3.4;b.rotation.y=z*9}});
 const pl=end?0:ss(A.plate+.55,A.plate+.6,t),up2=end?0:ss(DIVE[0]-.62,DIVE[0]-.1,t);plate.visible=pl>0&&up2<1;{const T0=A.plate+1.02,u1=clamp((t-T0+.45)/.45),drop=(1-u1*u1)*4.2+up2*up2*6,w=t>T0?Math.exp(-(t-T0)*6)*.09*Math.sin((t-T0)*34):.25*(1-u1);plate.position.set(0,.44+drop,0);plate.rotation.set(w,0,w*.7);plate.scale.setScalar(.93)}
 const o=end?0:clamp(t/DIVE[0]),base=new T.Vector3(lerp(-1.3,-.4,o),lerp(2.5,3.5,o),lerp(8.6,7.6,o)),lk=new T.Vector3(.0,lerp(.62,.30,o),0);
 const kk=k,pos=base.clone().lerp(new T.Vector3(0,3.4,.04),clamp(kk*1.7)*clamp(kk*1.7)*(3-2*clamp(kk*1.7)));if(kk>.45){const z=(kk-.45)/.55;pos.y=lerp(pos.y,-9,z*z)}
 sc.position.copy(pos);const l2=lk.lerp(new T.Vector3(0,pos.y-6,0),ss(0,.55,kk));sc.up.set(0,1,0);if(ss(0,.55,kk)>.995)sc.up.set(0,0,-1);sc.lookAt(l2);ren.clear();ren.render(sf,sc);return k}
function frame(t){t=clamp(t,0,DUR);u.t.value=t;c.clearRect(0,0,W,H);
 const up=t<CUT||t>=OUTB;
 if(up){const k=surface(t);
  for(const s of snow){const y=((s.y+t*(.10+.12*s.s)*0+( t<8?t:t-DUR)*(.10+.12*s.s))%1+1)%1,x=s.x+.02*Math.sin((t<8?t:t-DUR)*1.1+s.p);c.globalAlpha=(.35+.5*s.s)*(1-ss(.1,.5,k));c.fillStyle="#fff";c.beginPath();c.arc(x*W,y*H,1.6+s.s*3.4,0,6.3);c.fill()}c.globalAlpha=1;
  const bk=ss(.72,.99,k);if(bk>0){c.globalAlpha=bk;c.fillStyle="#020304";c.fillRect(0,0,W,H);c.globalAlpha=1}
  const a=t<8?1-ss(DIVE[0]-.2,DIVE[0]+.1,t):ss(DUR-.45,DUR-.1,t);U.txt("KOLA PENINSULA, RUSSIA",72,262,40,{w:900,a,ls:2});U.txt("DRILLING BEGAN IN 1970",73,308,28,{w:700,a,col:"#ffd9b0",ls:2});
  const pk=t<8?ss(A.plate+1.05,A.plate+1.3,t)*(1-ss(DIVE[0]-.45,DIVE[0]-.2,t)):0;if(pk>0)U.tag(t,A.plate+1.05,DIVE[0]-.2,"23 cm WIDE","HOLE DIAMETER",1180);
  U.captions(t);return}
 const D=pc(DEP,t),V=Math.exp(pc(VK,t)),sy=pc(SYK,t),wide=ss(A.crust+.1,A.crust+.8,t)*(1-ss(UP,UP+.4,t));
 const C=D+sy*V;u.V.value=V;u.C.value=C;u.D.value=D;u.wide.value=wide;u.X.value=V*pc([[CUT,0],[A.d828+.8,.075],[B.d828,.075],[A.d4000+.6,.06],[B.d4000,.06],[A.d6700+.6,0],[B.d6700,0],[A.d8849+.9,.085],[B.d10935,.085],[A.d12262+1.4,0],[PULL,0],[A.crust+1,.05],[UP,.05],[OUTB,0]],t);
 const rr=lerp(.030,.0065,ss(lv(9000),lv(50000),lv(V)));u.r.value=V<9000?.034:Math.max(.0045,lerp(.034,.006,ss(lv(5000),lv(40000),lv(V))));u.lamp.value=1-.8*wide;u.fade.value=ss(CUT,CUT+.35,t)*(1-ss(OUTB-.18,OUTB,t));ren.toneMapping=T.NoToneMapping;ren.clear();ren.render(rock,rc);ren.toneMapping=T.ACESFilmicToneMapping;
 const X=x=>(x-u.X.value)/(V*.5625)*W+W/2,Y=d=>(d-C)/V*H+H/2; // metres -> pixels
 // probe
 const bx=-u.X.value/V,by=sy,stuck=ss(A.d12262+6.6,A.d12262+7.0,t)*(t<PULL?1:0),sh=stuck*.0022*Math.sin(t*95),bs=(1-ss(A.crust,A.crust+.6,t)*.72)*(V>9000?.72:1);const bsc=lerp(1,.62,ss(lv(3000),lv(14000),lv(V)))*(1-.6*wide);
 bit.position.set(bx+sh,by+.03*bsc,0);bit.scale.setScalar(bsc*1.02);const rotT=t<A.d12262+6.6?t*9:(A.d12262+6.6)*9+(1-Math.exp(-(t-A.d12262-6.6)*3))*2.2;spin.rotation.y=rotT;bit.cones.forEach((g,i)=>g.rotation.y=rotT*1.7+i);
 glow.position.set(bx,by+.02*bsc,.05);glow.scale.setScalar(.16*bsc*(.95+.05*Math.sin(t*11)));glow.material.opacity=.55*u.fade.value*(1-.6*wide);bit.visible=u.fade.value>.05;
 const fo=ss(A.d6700+1.0,A.d6700+1.7,t)*(1-ss(B.d6700-.05,B.d6700+.3,t));fos.forEach((g,i)=>{g.visible=fo>0;const[x,y,s]=fpos[i],z=1+.10*(t-A.d6700-1.5);g.position.set(x*z,(y+.02)*z+.006*Math.sin(t*1.1+i),-.02);g.scale.setScalar(s*(.6+.4*fo));g.rotation.set(t*.3+i,t*.42+i*2,0);g.m.opacity=fo});
 ren.clearDepth();ren.render(ps,pcam);
 // ---- comparisons, true vertical scale
 const f=(a,b)=>ss(a,a+.4,t)*(1-ss(b-.05,b+.3,t));
 {const a=f(A.d828+1.0,B.d828);if(a>0){const x0=X(430),s=[[0,46],[90,46],[90,40],[220,40],[220,33],[350,33],[350,26],[470,26],[470,19],[585,19],[585,11],[690,11],[690,4.5],[828,1.2]],k=2.1,g=s.map(([h,w])=>[X(430)-w*k/(V*.5625)*W,Y(h)]),q=s.map(([h,w])=>[X(430)+w*k/(V*.5625)*W,Y(h)]).reverse();poly([...g,...q],"rgba(70,190,255,.24)","#8be3ff",a);for(let h=20;h<690;h+=26){const w=s.find((e,i)=>s[i+1]&&h>=e[0]&&h<s[i+1][0])||s[10];U.line(x0-w[1]*k*.8/(V*.5625)*W,Y(h),x0+w[1]*k*.8/(V*.5625)*W,Y(h),"#8be3ff",1.6,a*.55)}U.line(X(0)+40,Y(828),x0+70,Y(828),YEL,3,a,[10,9]);U.txt("BURJ KHALIFA",x0,Y(0)-52,30,{w:900,al:"center",a});U.txt("828 m",x0,Y(0)-18,28,{w:800,al:"center",a,col:YEL})}}
 {const a=f(A.d4000+.9,B.d4000);if(a>0){c.save();c.globalAlpha=a;for(const[d,x0,x1]of[[3835,95,190],[3920,70,205],[4000,58,215],[4090,90,180]]){const y=Y(d),h=26;c.fillStyle="#0b0806";c.beginPath();c.roundRect(X(x0),y-h,X(x1)-X(x0),h*1.6,8);c.fill();for(let i=0;i<9;i++){const x=lerp(X(x0)+14,X(x1)-14,i/8);const g=c.createRadialGradient(x,y-h+8,0,x,y-h+8,46);g.addColorStop(0,"rgba(255,205,110,.95)");g.addColorStop(.12,"rgba(255,170,70,.5)");g.addColorStop(1,"rgba(255,150,50,0)");c.fillStyle=g;c.fillRect(x-46,y-40,92,80)}c.fillStyle="#e8b23a";const cx=lerp(X(x0)+30,X(x1)-60,.5+.45*Math.sin(t*.8+d));c.fillRect(cx,y-3,34,14)}c.fillStyle="#0b0806";c.fillRect(X(138),Y(3650)-200,16,Y(4090)-Y(3650)+200);c.restore()}}
 {const a=f(A.d8849+1.0,B.d8849);if(a>0){const pt=[],n=60;for(let i=0;i<=n;i++){const s=i/n*2-1,h=8849*Math.pow(1-Math.abs(s),.92)*(1-.16*(ridged(i*.21+3,1.7,4)-.35)*Math.min(1,Math.abs(s)*6))-0;pt.push([X(2750+s*2300),Y(clamp(h,0,8849))])}poly(pt,"rgba(200,225,245,.30)","#e6f5ff",a);c.save();c.globalAlpha=a*.55;c.beginPath();const tip=pt.slice(22,39);tip.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle="#f4fbff";c.fill();c.restore();U.txt("EVEREST",X(2750),Y(0)-54,36,{w:900,al:"center",a});U.txt("8,849 m",X(2750),Y(0)-18,30,{w:800,al:"center",a,col:YEL});U.line(X(0)+30,Y(8849),X(2750),Y(8849),YEL,3,a,[10,9])}}
 {const a=f(A.d10935+.75,B.d10935);if(a>0){const pt=[[X(900),Y(0)]];for(let i=0;i<=40;i++){const s=i/40,h=s<.5?lerp(4200,10935,Math.pow(s*2,1.5)):lerp(10935,3800,Math.pow((s-.5)*2,.6));pt.push([X(1000+s*3700),Y(i%20?h+(fbm(i*.4,2)-.5)*500:h)])}pt.push([X(4750),Y(0)]);const g=c.createLinearGradient(0,Y(0),0,Y(10935));g.addColorStop(0,"rgba(60,190,240,.62)");g.addColorStop(1,"rgba(6,30,90,.72)");poly(pt,g,"#7fd8ff",a);U.txt("MARIANA TRENCH",X(2850),Y(0)-54,34,{w:900,al:"center",a});U.txt("10,935 m",X(2850),Y(0)-18,30,{w:800,al:"center",a,col:YEL});U.line(X(0)+30,Y(10935),X(2850),Y(10935),YEL,3,a,[10,9])}}
 if(wide>0){const a=wide*ss(A.crust+.75,A.crust+1.1,t);const x=X(0)+250;U.line(x,Y(0),x,Y(35000),"#fff",5,a);for(const d of[0,35000])U.line(x-20,Y(d),x+20,Y(d),"#fff",5,a);U.txt("CRUST",x+34,Y(23000),46,{w:900,a});U.txt("ABOUT 35 km",x+36,Y(23000)+40,28,{w:800,a,col:"#cfe9f7"});
  U.line(X(0),Y(0),X(0),Y(BOT),YEL,9,wide);U.line(X(0)-22,Y(BOT),X(0)+22,Y(BOT),YEL,7,wide);U.txt("12.3 km",X(0)-36,Y(BOT)+14,50,{w:900,al:"right",a,col:YEL});U.txt("MANTLE",540,Y(41500),52,{w:900,al:"center",a,ls:6})}
 // ---- counter, thermometer, stuck label
{const q=ss(CUT+.3,CUT+.7,t)*(1-ss(UP,UP+.3,t));if(q>0){c.globalAlpha=q*.62;const g=c.createLinearGradient(0,0,700,0);g.addColorStop(0,"#04101b");g.addColorStop(.7,"#04101b");g.addColorStop(1,"rgba(4,16,27,0)");c.fillStyle=g;c.fillRect(0,198,700,192);c.globalAlpha=1}}
 const h=ss(CUT+.3,CUT+.7,t)*(1-ss(UP,UP+.3,t));c.globalAlpha=1;U.txt("DEPTH",78,240,30,{a:h,col:"#ffdcae",ls:5});const s=Math.round(D).toLocaleString("en-US"),w=U.txt(s,72,366,150,{w:900,a:h,ls:-5,sh:24});U.txt("m",72+w+10,366,66,{a:h,col:YEL});
 // measured: about 180 C at the bottom; shown only there
 const th=ss(A.d12262+2.6,A.d12262+3.0,t)*(1-ss(PULL,PULL+.3,t));if(th>0){const v=Math.round(180*ss(A.d12262+2.6,A.d12262+4.0,t));U.txt(v+" °C",76,462,64,{w:900,a:th,col:"#ff7a45"});U.txt("EXPECTED: ABOUT 100 °C",78,506,27,{w:700,a:th,col:"#ffd9c6",ls:1})}
 U.tag(t,A.d4000+1.1,B.d4000+.25,"MPONENG GOLD MINE","SOUTH AFRICA · ABOUT 4 km");U.tag(t,A.d6700+1.4,B.d6700+.25,"MICROFOSSILS","MARINE PLANKTON · ENLARGED");
 U.tag(t,A.d12262+4.6,A.d12262+6.6,"HOTTER THAN EXPECTED","ROCK DEFORMS LIKE PLASTIC");U.tag(t,A.d12262+6.75,PULL+.1,"DRILL STOPPED","DEEPEST POINT, 1989");
 U.captions(t)}
window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

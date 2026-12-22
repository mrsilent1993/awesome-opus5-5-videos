// Fold a sheet of paper 42 times. Every frame is a pure function of t. World in metres; three.js objects are drawn divided by V (view height at the stack).
// Heights are true: 0.1 mm x 2^n. The stack's width is exaggerated from fold 10 on, Earth and Moon are drawn 9x too big in the last shots (said on screen).
import * as T from "three";import{RoomEnvironment}from"three/addons/environments/RoomEnvironment.js";
import{clamp,lerp,ss,sss,rng,ridged,noiseBytes,pc,loadFilm,hud,YEL}from"../_chung/lib.js";
const film=await loadFilm(),{DUR,A,B}=film,W=1080,H=1920,FOV=40,TF=Math.tan(FOV*Math.PI/360),R0=6.371e6,MOON=3.844e8,lv=Math.log;
const c=document.getElementById("h").getContext("2d");
const U=hud(c,film,{hook:[["Fold a sheet",3],["of paper *in half,*",4],["*42 times.*",3]],ask:[["*How far*",2],["does it reach?",3]],f7:[["*7 folds.*",2],["That’s *128 layers.*",7],["Most paper",2],["*gives up here.*",3]],f10:[["*10 folds.*",2],["As tall as",3],["a *coffee mug.*",3]],
 f12:[["*12* is the *real record.*",5],["So from here, we *imagine.*",5]],f23:[["*23 folds.*",2],["Taller than the",3],["*Burj Khalifa.*",2]],f27:[["*27.*",1],["Higher than",2],["*Mount Everest.*",2]],f30:[["*30 folds.*",2],["You’re *in space.*",3]],
 f41:[["*41.*",2],["Just past *halfway*",3],["to the Moon.",3],["*One fold left.*",3]],f42:[["*42.*",2],["You shoot straight",3],["*past the Moon.*",3]],why:[["Because every fold",3],["*doubles everything*",2],["before it.",2]],loop:[["Don’t believe it?",3],["*Go on.*",2]]});
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true,logarithmicDepthBuffer:true});ren.setSize(W,H,false);ren.autoClear=false;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;
const tex=(d,n)=>{const x=new T.DataTexture(d,n,n);x.wrapS=x.wrapT=T.RepeatWrapping;x.minFilter=T.LinearMipmapLinearFilter;x.magFilter=T.LinearFilter;x.generateMipmaps=true;x.anisotropy=8;x.needsUpdate=true;return x};
const N=512,nb=noiseBytes(N),ntex=tex(nb,N),load=(u,s)=>new T.TextureLoader().loadAsync(u).then(x=>{if(s)x.colorSpace=T.SRGBColorSpace;x.wrapS=T.RepeatWrapping;x.anisotropy=8;return x});
const[eT,cT,mT]=await Promise.all([load("tex/earth.jpg"),load("tex/clouds.jpg"),load("tex/moon.jpg",1)]);
// ---------- background: ray-traced planet with atmosphere, valid from 1 m to 1e9 m
const u={cp:{value:new T.Vector3()},ri:{value:new T.Vector3()},up:{value:new T.Vector3()},fw:{value:new T.Vector3()},V:{value:1},R:{value:R0},uN:{value:ntex},uE:{value:eT},uC:{value:cT},sun:{value:new T.Vector3(-.55,.62,.56).normalize()}};
const bg=new T.Scene(),bc=new T.OrthographicCamera(-1,1,1,-1,0,1);bg.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;uniform vec3 cp,ri,up,fw,sun;uniform float V,R;uniform sampler2D uN,uE,uC;varying vec2 p;
float h1(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 zn(vec2 q){float l=log2(V)*.5,f=fract(l),k=pow(4.,-floor(l));vec2 a=texture2D(uN,q*k*.35).rg,b=texture2D(uN,q*k*.0875+.37).rg,e=texture2D(uN,q*k*1.4+.71).rg;return mix(a*.6+e*.4,b*.6+a*.4,f);}
void main(){vec3 d=normalize(fw+ri*p.x+up*p.y);float cc=dot(cp,cp)+2.*R*cp.y,b=dot(d,cp)+d.y*R,ds=b*b-cc;float Ha=R*.0021;
 float amin=b<0.?(cc-b*b)/(sqrt(max(0.,R*R+cc-b*b))+R):cc/(sqrt(R*R+cc)+R);
 float dk=exp(-max(0.,amin)/Ha),el=clamp(d.y,0.,1.),air=exp(-max(0.,cp.y)/(Ha*1.6));
 vec3 day=mix(vec3(.80,.88,.93),vec3(.13,.37,.74),pow(smoothstep(-.02,.62,el),.62));day+=vec3(.35,.22,.08)*pow(max(0.,dot(d,sun)),6.);
 float cl=texture2D(uN,vec2(atan(d.x,-d.z)*.42,el*1.5+.1)).g;day=mix(day,vec3(1.),smoothstep(.52,.80,cl)*.55*smoothstep(.02,.12,el)*(1.-smoothstep(.35,.7,el)));
 vec3 limb=mix(vec3(.10,.32,.85),vec3(.62,.82,1.),dk);vec3 sky=mix(limb*dk*1.05,day,air);
 float sk=1.-clamp(max(dk,air)*1.3,0.,1.);if(sk>0.){vec3 g=d*230.,c0=floor(g);float h=h1(c0);if(h>.985){float r=length(fract(g)-.5);sky+=sk*vec3(.9,.95,1.)*smoothstep(.20*(.4+h1(c0+7.)),.0,r)*(.35+.9*h1(c0+3.));}sky+=sk*vec3(.05,.07,.13)*pow(texture2D(uN,d.xy*.35+.2).g,2.);}
 vec3 col=sky;
 if(b<0.&&ds>0.){float t=cc/(-b+sqrt(ds));vec3 q=cp+d*t,n=normalize((q+vec3(0.,R,0.))/R);
  // local up = Dubai (25.2 N, 55.3 E); z towards the viewer is south
  float la=.4398,lo=.9652;vec3 U=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la)),E=vec3(-sin(lo),cos(lo),0.),S=cross(U,E)*-1.;vec3 g=n.y*U+n.x*E+n.z*S;
  vec2 uv=vec2(atan(g.y,g.x)/6.28318+.5,asin(clamp(g.z,-1.,1.))/3.14159+.5);
  vec2 z=zn(q.xz);float far=smoothstep(12.5,15.8,log(V)),mid=smoothstep(8.2,10.4,log(V));
  vec3 sand=mix(vec3(.60,.47,.32),vec3(.86,.72,.52),z.y)*(.80+.35*z.x);vec3 land=mix(sand,mix(vec3(.38,.36,.24),vec3(.72,.62,.45),smoothstep(.3,.7,z.y))*(.72+.5*z.x),mid);
  vec3 e=pow(texture2D(uE,uv,-1.).rgb,vec3(1.5))*2.1;e=mix(e*(.65+.7*z.y),e,smoothstep(16.,18.,log(V)));vec3 al=mix(land,e,far);
  vec2 cu=q.xz/9.0e4;float c1=smoothstep(.50,.78,texture2D(uN,cu*1.3+.21).g*.7+texture2D(uN,cu*5.+.4).g*.36)*smoothstep(9.4,11.,log(V))*(1.-far);float c2=pow(texture2D(uC,uv).r,.8)*far;al=mix(al,vec3(1.),max(c1*.85,c2*.9));
  float li=mix(1.,clamp(dot(n,sun)*1.5+.12,.02,1.15),smoothstep(13.,16.,log(V)));al*=li;
  float hz=1.-exp(-t/(R*.0045));vec3 hc=mix(vec3(.45,.65,.95),vec3(.80,.88,.93),air);float rim=pow(1.-max(0.,dot(n,-d)),3.);
  col=mix(al,hc*li,mix(hz*.92*max(air,.55),rim*.75,smoothstep(13.,16.,log(V))));}
 col*=1.-.10*dot(p,p);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./1.12)),1.);}`})));
// ---------- objects, in metres inside `wld`, which is scaled by 1/V
const sc=new T.Scene(),wld=new T.Group();sc.add(wld);sc.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.42;
const cam=new T.PerspectiveCamera(FOV,W/H,.02,5e4),sun=new T.DirectionalLight(0xfff0d8,3.1);sun.position.copy(u.sun.value).multiplyScalar(6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3,near:.1,far:14});sun.shadow.bias=-.0005;sun.shadow.normalBias=.004;sun.shadow.radius=5;sc.add(sun,sun.target,new T.HemisphereLight(0xcfe4ff,0x9a7b58,.55));
const M=(col,m=0,r=.7,x={})=>new T.MeshStandardMaterial({color:col,metalness:m,roughness:r,...x}),add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const cv=(w,h,f)=>{const k=document.createElement("canvas");k.width=w;k.height=h;f(k.getContext("2d"),w,h);const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;return x};
// wooden deck
const wood=cv(1024,1024,(g,w,h)=>{const r=rng(5);for(let i=0;i<6;i++){const y=i*h/6;g.fillStyle=`hsl(${25+r()*7},${38+r()*10}%,${31+r()*9}%)`;g.fillRect(0,y,w,h/6);for(let k=0;k<90;k++){g.strokeStyle=`rgba(${r()>.5?"40,20,8":"225,170,115"},${.04+r()*.11})`;g.lineWidth=.6+r()*2.4;g.beginPath();const a=y+r()*h/6;g.moveTo(0,a);for(let x=0;x<=w;x+=64)g.lineTo(x,clamp(a+Math.sin(x*.006*(1+k%3)+k)*5,y+2,y+h/6-2));g.stroke()}g.fillStyle="rgba(18,9,4,.85)";g.fillRect(0,y,w,4)}});wood.repeat.set(1.5,1.5);
const deck=add(wld,new T.BoxGeometry(2.4,.05,2.4),M(0xffffff,0,.62,{map:wood}),0,-.0256,0);
// paper
const pap=M(0xfffdf6,0,.86),edge=cv(8,512,(g,w,h)=>{g.fillStyle="#fffdf5";g.fillRect(0,0,w,h);const r=rng(3);for(let y=0;y<h;y+=8){g.fillStyle=`rgba(96,108,128,${.38+r()*.3})`;g.fillRect(0,y,w,2.4);g.fillStyle=`rgba(255,240,205,${r()*.5})`;g.fillRect(0,y+3,w,4)}}),em=M(0xffffff,0,.85,{map:edge,emissive:0xffffff,emissiveMap:edge,emissiveIntensity:0}),topm=M(0xfffdf6,0,.86,{emissive:0xffffff,emissiveIntensity:0});
const ubox=new T.BoxGeometry(1,1,1),fold=new T.Group(),hA=new T.Group();wld.add(fold);const mats=[em,em,topm,topm,em,em],f0=add(fold,ubox,mats);fold.add(hA);const f1=add(hA,ubox,mats);const st=add(wld,ubox,mats);
const THV=5e-4; // paper is drawn at least 0.5 mm thick, else one sheet is thinner than a pixel
const dims=[[.297,.210]];for(let i=0;i<9;i++){const[w,d]=dims[i];dims.push(w>=d?[w/2,d]:[w,d/2])}
// mug
const mug=new T.Group();wld.add(mug);{const pr=[[0,0],[.036,0],[.041,.004],[.042,.010],[.042,.098],[.0405,.100],[.038,.098],[.038,.012],[0,.012]].map(a=>new T.Vector2(...a)),e=new T.MeshPhysicalMaterial({color:0xd8412f,roughness:.25,clearcoat:1,side:T.DoubleSide});add(mug,new T.LatheGeometry(pr,64),e);add(mug,new T.TorusGeometry(.027,.006,14,40,Math.PI*1.12),e,.040,.052,0,0,0,-Math.PI*.56);add(mug,new T.CircleGeometry(.038,48),M(0x3a1d0d,0,.15),0,.086,0,-Math.PI/2)}
// Burj Khalifa (828 m) and a city, true heights
const city=new T.Group();wld.add(city);const win=cv(128,256,(g,w,h)=>{g.fillStyle="#8fa6b8";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){g.fillStyle="#41586b";g.fillRect(0,y,w,5)}for(let x=0;x<w;x+=16){g.fillStyle="rgba(235,245,250,.6)";g.fillRect(x,0,2,h)}});
{const b=new T.Group(),gl=M(0xc4d6e4,.55,.28,{map:win});b.position.set(224,0,-40);city.add(b);const tiers=[[0,130,46],[130,240,40],[240,350,33],[350,450,26],[450,540,19],[540,620,13]];
 for(const[y0,y1,r]of tiers)for(let k=0;k<3;k++){const a=k*2.094+.5,cut=(y1-y0)*.33*k,h=y1-y0+30-cut;const L=r*.62;const q=add(b,new T.CylinderGeometry(r*.40,r*.42,h,20),gl,Math.cos(a)*L,y0+h/2-15,Math.sin(a)*L);q.castShadow=true}
 add(b,new T.CylinderGeometry(9,17,600,20),gl,0,300,0);add(b,new T.CylinderGeometry(4.5,9,110,16),gl,0,655,0);add(b,new T.CylinderGeometry(.6,4.2,120,12),M(0xdfe8ee,.8,.25),0,768,0);
 const r=rng(77),g=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M(0xdcd2c2,.05,.7,{map:win}),420),m=new T.Matrix4(),q=new T.Quaternion(),C=new T.Color();let i=0,tr=0;while(i<420&&tr++<9000){const x=(r()-.5)*5200,z=-r()*r()*5200+90,near=Math.hypot(x,z);if(near<130||(Math.abs(x-224)<95&&z>-180)||z>-60&&Math.abs(x)<330)continue;const h=22+Math.pow(r(),3)*(near<1800?260:120),w=26+r()*34;m.compose(new T.Vector3(x,h/2,z),q,new T.Vector3(w,h,26+r()*34));g.setMatrixAt(i,m);g.setColorAt(i++,C.setHSL(.08+r()*.5,.12,.62+r()*.25))}g.count=i;g.castShadow=g.receiveShadow=true;g.frustumCulled=false;city.add(g)}
// Everest, summit at exactly 8,849 m above the plain
const clip=new T.Plane(new T.Vector3(0,1,0),0);ren.localClippingEnabled=true;const mt=new T.Group();wld.add(mt);{const n=300,S=30000,g=new T.PlaneGeometry(S,S,n,n);g.rotateX(-Math.PI/2);const q=g.attributes.position,hh=[];let mx=0;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),r=Math.hypot(x*.95,z),a=Math.atan2(z,x);const arm=1+.20*Math.cos(3*a+.6);let k=Math.max(0,1-r/(12500*arm));k=.62*Math.pow(k,1.25)+.38*Math.pow(k,3.6);const y=k*(.70+.62*ridged(x/5200+4,z/5200+9,6))*Math.min(1,k*9);hh.push(y);if(r<900)mx=Math.max(mx,y)}
 const col=[];let pk=0;hh.forEach((y,i)=>{const r=Math.hypot(q.getX(i),q.getZ(i));let v=Math.min(y/mx,.90-.0*r)+(r<900?.10*Math.pow(1-r/900,1.0):0);v=Math.min(v,1);if(v>hh[pk]/mx&&r<300)pk=i;hh[i]=v});const top=Math.max(...hh);for(let i=0;i<hh.length;i++)q.setY(i,hh[i]/top*8849-(hh[i]<=.0005?60:0));g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<q.count;i++){const y=q.getY(i),s=ss(4600,6600,y+(nb[(i*37%262144)*4+1]-128)*5)*ss(.40,.68,nn.getY(i)),v=.8+.3*nb[(i*13%262144)*4]/255;const w=ss(0,1500,y),a=[lerp(.50,.27,w)*v,lerp(.41,.25,w)*v,lerp(.28,.23,w)*v];col.push(lerp(a[0],.95,s),lerp(a[1],.97,s),lerp(a[2],1,s))}
 g.setAttribute("color",new T.Float32BufferAttribute(col,3));mt.m=add(mt,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,transparent:true,clippingPlanes:[clip]}),4600,0,-3500);mt.m.scale.set(.45,1,.45)}
const moon=add(wld,new T.SphereGeometry(1,64,48),new T.MeshStandardMaterial({map:mT,roughness:1,emissive:0xffffff,emissiveMap:mT,emissiveIntensity:.10}),4.6e7,MOON,0,0,-1.6,0);moon.castShadow=false;
// ---------- timeline
const FS=[[.18,.55],[.82,.50],[1.42,.45],[1.98,.42],[2.50,.42],[3.40,.50],[A.f7-.05,.60]]; // seven real folds
const LOOP=A.loop+.05,LAND=DUR-.22;
const NK=[[A.f7+.55,7],[A.f10-.15,7],[A.f10+.55,10],[A.f12-.15,10],[A.f12+.45,12],[B.f12-.95,12],[A.f23+.75,23],[B.f23-.15,23],[A.f27+.65,27],[B.f27-.1,27],[A.f30+.75,30],[B.f30-.1,30],[A.f41+.65,41],[A.f42-.05,41],[A.f42+1.05,42],[LOOP,42],[LAND-.25,0]];
const nOf=t=>{const n=pc(NK,t),f=Math.floor(n+1e-6);return n>=42?42:f+sss(.12,.88,n-f)};
const kV=(h,f=.6)=>lv(h/f);
const VK=[[0,lv(.70)],[2.6,lv(.44)],[4.4,lv(.17)],[A.f7+.5,lv(.115)],[A.f10-.2,lv(.105)],[A.f10+.6,lv(.285)],[A.f12-.2,lv(.285)],[A.f12+.6,lv(.90)],[B.f12-.95,lv(.93)],[A.f23+.75,lv(1760)],[B.f23-.2,lv(1800)],[A.f27+.75,lv(28200)],[B.f27-.15,lv(28800)],[A.f30+.85,lv(2.24e5)],[B.f30-.15,lv(2.30e5)],[A.f41+.75,lv(9.2e8)],[A.f42-.05,lv(9.2e8)],[A.f42+.75,lv(1.75e8)],[A.f42+1.55,lv(1.75e8)],[B.f42+.35,lv(9.2e8)],[LOOP,lv(9.2e8)],[LAND,lv(.70)]];
const YK=[[0,.02],[4.4,.05],[A.f7+.5,.02],[A.f10-.2,.02],[A.f10+.6,.16],[A.f12+.6,.18],[A.f41+.75,.19],[A.f42-.05,.19],[A.f42+.75,2.15],[A.f42+1.55,2.24],[B.f42+.35,.19],[LOOP+.1,.19],[LAND,.02]];
const PK=[[0,.92],[2.6,.80],[A.f7+.5,.42],[A.f10-.2,.40],[A.f10+.6,.20],[A.f12+.6,.13],[A.f23+.75,.10],[A.f27+.75,.085],[A.f30+.85,.10],[A.f41+.75,.0],[LOOP,.0],[LAND,.92]];
const XK=[[0,0],[A.f7-.1,0],[A.f10-.2,0],[A.f10+.6,.215],[A.f12-.15,.215],[A.f12+.6,-.01],[A.f23+.75,-.035],[A.f42-.05,-.035],[A.f42+.75,.125],[A.f42+1.55,.125],[B.f42+.35,-.035],[LOOP,-.035],[LAND,0]];
const QK=[[0,-.30],[4.4,.10],[A.f7+.5,.30],[A.f10+.6,.22],[A.f12+.6,.10],[A.f23+.75,0],[LOOP,0],[LAND,-.30]];
const fmt=h=>h<.01?[(h*1000).toFixed(1),"mm"]:h<1?[(h*100).toFixed(h<.1?1:0),"cm"]:h<1000?[Math.round(h).toLocaleString("en-US"),"m"]:h<1e5?[(h/1000).toFixed(1),"km"]:[Math.round(h/1000).toLocaleString("en-US"),"km"];
const v3=new T.Vector3(),pr=(x,y,z=0)=>{v3.set(x,y,z).applyMatrix4(wld.matrixWorld).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]};
function frame(t){t=clamp(t,0,DUR);const V=Math.exp(pc(VK,t)),lV=lv(V),p=pc(PK,t),yw=pc(QK,t),n=t<A.f7+.55?0:nOf(t),big=ss(lv(4e6),lv(2.5e8),lV),R=R0*(1+8*big),h=1e-4*Math.pow(2,n);
 const d=V/(2*TF),tg=[pc(XK,t)*V*Math.cos(yw),pc(YK,t)*V],cp=[tg[0]+d*Math.cos(p)*Math.sin(yw),tg[1]+d*Math.sin(p),d*Math.cos(p)*Math.cos(yw)-pc(XK,t)*V*Math.sin(yw)];
 wld.scale.setScalar(1/V);cam.position.set(cp[0]/V,cp[1]/V,cp[2]/V);const fw=new T.Vector3(-Math.cos(p)*Math.sin(yw),-Math.sin(p),-Math.cos(p)*Math.cos(yw));cam.lookAt(cam.position.clone().add(fw));cam.updateMatrixWorld();wld.updateMatrixWorld(true);
 u.V.value=V;u.R.value=R;u.cp.value.set(...cp);const ri=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);u.fw.value.copy(fw);u.ri.value.copy(ri).multiplyScalar(TF*W/H);u.up.value.copy(up).multiplyScalar(TF);
 // paper: seven real folds, then one growing stack
 const end=t>LOOP,early=t<A.f7+.55;fold.visible=early;st.visible=!early;let folds=0;
 if(early){let i=0;while(i<6&&t>=FS[i+1][0])i++;const e=sss(FS[i][0],FS[i][0]+FS[i][1],t);folds=i+(e>.5?1:0);const[w0,d0]=dims[i],sw=w0<d0,w=sw?d0:w0,dd=sw?w0:d0,real=1e-4*2**i,th=Math.max(THV*Math.min(1.7,1+i*.14),real);fold.rotation.y=sw?Math.PI/2:0;
  const nxt=Math.max(THV*Math.min(1.7,1+(i+1)*.14),real*2),t1=lerp(th,nxt/2,e);f0.scale.set(w/2,t1,dd);f0.position.set(-w/4+w/4*e,t1/2,0);hA.position.set(w/4*e,t1,0);hA.rotation.z=Math.PI*e;f1.scale.set(w/2,t1,dd);f1.position.set(w/4,-t1/2,0);
  edge.repeat.set(1,Math.max(1,2**i)/64)}
 else{const g=Math.min(Math.max(0,n-7),3),un=end?1-ss(0,6,n):0,ww=lerp(Math.max(.0186*Math.pow(2,-g/2),V*lerp(.07,.05,ss(16,19,lV))),.297,un),wd2=lerp(Math.max(.0262*Math.pow(2,-g/2),V*lerp(.07,.05,ss(16,19,lV))),.210,un),hh=Math.max(h,THV);st.scale.set(ww,hh,wd2);st.position.set(0,hh/2,0);folds=Math.floor(n+.5);edge.repeat.set(1,Math.min(2,Math.pow(2,Math.min(n,9))/64*(n>9?Math.min(4,hh/V*4):1)))}
 const sp=ss(lv(5e4),lv(3e5),lV);em.emissiveIntensity=.34*sp;topm.emissiveIntensity=.34*sp;
 deck.visible=V<400;
 mug.visible=!end&&t>A.f10-.1&&V<6;mug.position.set(.062+(1-ss(A.f10+.35,A.f10+.95,t))*.3,0,0);mug.rotation.y=-.35;
 city.visible=V>4&&V<9e4;const cg=ss(lv(4),lv(60),lV);city.scale.set(1,Math.max(.001,cg),1);const mg=ss(lv(2200),lv(12000),lV);const mo=1-ss(lv(5e4),lv(1.7e5),lV);mt.visible=mg>.001&&mo>.01;mt.m.material.opacity=mo;clip.constant=-25/V;mt.scale.set(1,Math.max(.001,mg),1);
 moon.visible=V>1e7;moon.scale.setScalar(1.7374e6*9);const sk=V<200?1:V<9e4?1:0;sun.castShadow=sk>0;
 ren.clear();ren.toneMapping=T.NoToneMapping;ren.render(bg,bc);ren.toneMapping=T.ACESFilmicToneMapping;ren.clearDepth();ren.render(sc,cam);
 // ---------- HUD
 c.clearRect(0,0,W,H);const f=(a,b)=>ss(a,a+.35,t)*(1-ss(b-.05,b+.25,t));
 {const s=t<8?t:0,k=c.createLinearGradient(0,150,0,470);k.addColorStop(0,"rgba(3,14,26,0)");k.addColorStop(.3,"rgba(3,14,26,.42)");k.addColorStop(.75,"rgba(3,14,26,.36)");k.addColorStop(1,"rgba(3,14,26,0)");c.fillStyle=k;c.fillRect(0,150,W,320);
  const e=early?(()=>{let q=0;for(const[a,b]of FS)if(t>a+b*.5)q=t-a-b*.5;return q})():0,pu=early&&folds?1+.10*Math.exp(-e*9):1;
  U.txt("FOLDS",78,240,30,{col:"#cfe9f7",ls:5});U.txt(String(folds),72,376,158*pu,{w:900,ls:-5,sh:24});c.font=U.F(900,158);const[a,b]=fmt(early?1e-4*2**folds:h),x=72+(folds>9?205:112);U.txt("=",x+8,360,70,{w:800,col:"#cfe9f7"});const w=U.txt(a,x+66,366,84,{w:900,col:YEL,ls:-2});U.txt(b,x+66+w+12,366,48,{w:800,col:YEL})}
 const ml=(y,l,s,a,x0=560,x1=1010,al="left",tx=78)=>{const q=pr(0,y)[1];U.line(tx,q,x1,q,"#9be7ff",3,a,[14,11]);U.txt(l,tx,q-16,34,{w:900,a});if(s)U.txt(s,tx,q+38,28,{w:800,a,col:"#bfe9ff"})};
 const lab=(x,y,z,s,s2,a)=>{const q=pr(x,y,z);U.txt(s,Math.min(q[0],930),q[1]-62,32,{w:900,al:"center",a});U.txt(s2,Math.min(q[0],930),q[1]-26,28,{w:800,al:"center",a,col:YEL})};
 lab(224,828,-40,"BURJ KHALIFA","828 m",f(A.f23+.85,B.f23-.05));lab(4600,8849,-3500,"EVEREST","8,849 m",f(A.f27+.85,B.f27-.05));
 ml(1e5,"SPACE BEGINS","100 km",f(A.f30+.9,B.f30));
 {const a=f(A.f41+1.0,A.f42);ml(MOON/2,"HALFWAY","192,200 km",a)}
 {const a=Math.max(f(A.f41+.9,A.f42-.1),f(B.f42+.35,LOOP)),q=pr(4.6e7,MOON);U.txt("MOON",q[0]+62,q[1]-4,34,{w:900,a});U.txt("384,400 km",q[0]+62,q[1]+32,26,{w:800,a,col:YEL});const g=pr(0,-R);if(a>0)U.txt("EARTH AND MOON DRAWN 9x BIGGER",78,1268,22,{w:700,a:a*.85,col:"#bfe3f3"})}
 {const a=f(A.f42+.95,A.f42+1.75),q=pr(4.6e7,MOON-1.9e7);U.txt("MOON",q[0],q[1]+34,40,{w:900,al:"center",a})}
 {const a=f(A.why+.15,LOOP);if(a>0){const X=pr(0,0)[0]-74,y0=pr(0,0)[1],y1=pr(0,2.199e8)[1],y2=pr(0,4.398e8)[1],br=(a0,b0,col,s1,s2,k)=>{const b1=lerp(a0,b0,k);U.line(X,a0-5,X,b1+5,col,7,a);U.line(X,a0-5,X+20,a0-5,col,7,a);if(k>.98)U.line(X,b1+5,X+20,b1+5,col,7,a);U.txt(s1,X-24,(a0+b0)/2,40,{w:900,al:"right",a:a*ss(.5,1,k),col});U.txt(s2,X-24,(a0+b0)/2+40,28,{w:800,al:"right",a:a*ss(.5,1,k)})};br(y0,y1,"#8be3ff","FOLDS 1–41","219,902 km",ss(A.why+.1,A.why+.7,t));br(y1,Math.max(y2,420),YEL,"FOLD 42","+219,902 km",ss(A.why+1.05,A.why+1.55,t))}}
 U.tag(t,A.f7+1.1,B.f7+.25,"128 LAYERS","AN ORDINARY SHEET’S LIMIT",1190);U.tag(t,A.f12+.65,B.f12-.75,"WORLD RECORD: 12 FOLDS","BRITNEY GALLIVAN, 2002",1190);
 U.captions(t)}
window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

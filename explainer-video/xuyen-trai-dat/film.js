// Falling through the Earth. Every frame is a pure function of t. Kilometres along the tunnel; the fall itself is integrated from the PREM density model.
// The tunnel and the jumper are drawn far too big; depths, layers, times and speeds are true.
import * as T from "three";import{RoomEnvironment}from"three/addons/environments/RoomEnvironment.js";
import{clamp,lerp,ss,sss,rng,noiseBytes,pc,loadFilm,hud,makeTex,kit,YEL}from"../_chung/lib.js";
const film=await loadFilm(),{DUR,A,B}=film,W=1080,H=1920,R=6371,lv=Math.log;
const c=document.getElementById("h").getContext("2d");
const U=hud(c,film,{hook:[["Jump into a *hole*",4],["that goes straight",3],["*through the Earth.*",3]],ask:[["When do you *come out*",5],["the other side?",3]],crust:[["*85 seconds,*",2],["and you’re through",3],["the *crust.*",2]],
 mantle:[["*7½ minutes.*",5],["You’re *1,000 km* down.",5]],core:[["*13 minutes.*",2],["You reach the *core.*",4],["It’s *liquid iron.*",3]],centre:[["*19 minutes.*",2],["The *centre.*",2],["About as hot as",5],["the *Sun’s surface.*",5]],
 speed:[["This is your *top speed.*",5],["Almost *10 kilometres*",3],["*every second.*",2]],slow:[["From here, *gravity*",3],["*pulls you back.*",3]],out:[["*38 minutes.*",2],["You float out",3],["the *other side,*",3],["and *stop.*",2]],loop:[["Better *grab* something.",3],["Or you’ll *fall*",3],["*right back in.*",3]]});
// ---------- physics: PREM density -> gravity -> fall, one second per step
const PR=[[1221.5,13.0885,0,-8.8381,0],[3480,12.5815,-1.2638,-3.6426,-5.5281],[5701,7.9565,-6.4761,5.5283,-3.0807],[5771,5.3197,-1.4836,0,0],[5971,11.2494,-8.0298,0,0],[6151,7.1089,-3.8045,0,0],[6346.6,2.691,.6924,0,0],[6356,2.9,0,0,0],[6368,2.6,0,0,0],[6371,1.02,0,0,0]];
const Mk=[0];for(let i=0;i<R;i++){const r=i+.5,x=r/R,q=PR.find(a=>r<=a[0]);Mk.push(Mk[i]+4*Math.PI*r*r*1e9*1e3*(q[1]+q[2]*x+q[3]*x*x+q[4]*x*x*x))}
const FALL=[[0,0,0]];{let r=R*1e3,v=0,t=0,dt=.1,k=0;const g=r=>{const a=Math.abs(r)/1e3,i=Math.min(R-1,Math.floor(a));return a<1?0:Math.sign(r)*6.6743e-11*lerp(Mk[i],Mk[i+1],a-i)/(r*r)};while(v<=0&&t<4000){v-=g(r)*dt;if(v>0)break;r+=v*dt;t+=dt;if(++k%10===0)FALL.push([R-r/1e3,t,-v*3.6])}FALL.push([2*R,t,0])}
const phys=s=>{s=clamp(s,0,2*R);let a=0,b=FALL.length-1;while(b-a>1){const m=(a+b)>>1;FALL[m][0]<=s?a=m:b=m}const k=clamp((s-FALL[a][0])/Math.max(1e-9,FALL[b][0]-FALL[a][0]));return[lerp(FALL[a][1],FALL[b][1],k),lerp(FALL[a][2],FALL[b][2],k)]};
const ren=new T.WebGLRenderer({canvas:document.getElementById("g"),antialias:true,preserveDrawingBuffer:true});ren.setSize(W,H,false);ren.autoClear=false;ren.toneMapping=T.ACESFilmicToneMapping;
const ntex=makeTex(T,noiseBytes(512),512),{M,add,cv,glow}=kit(T);
const u={V:{value:1},C:{value:0},dn:{value:0},sg:{value:1},ph:{value:0},cy:{value:0},t:{value:0},rad:{value:.05},fl:{value:0},sp:{value:0},uN:{value:ntex}};
const bg=new T.Scene(),bc=new T.OrthographicCamera(-1,1,1,-1,0,1);bg.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,toneMapped:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;uniform float V,C,dn,sg,ph,cy,t,rad,fl,sp;uniform sampler2D uN;varying vec2 p;
vec3 zn(vec2 q){float l=log2(V)*.5,f=fract(l),k=pow(4.,-floor(l));vec2 a=texture2D(uN,q*k*.9).rg,b=texture2D(uN,q*k*.225+.37).rg,e=texture2D(uN,q*k*3.6+.71).rg;return vec3(mix(a.r*.55+e.r*.16+b.r*.9,b.r*.55+a.r*.16+b.g*.9,f),mix(a.g,b.g,f),mix(e.g,a.g,f));}
float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 s=vec2(p.x*.28125,p.y*.5-cy)*V;float co=cos(ph),si=sin(ph);float lx=co*s.x-si*s.y,ls=-(co*s.y+si*s.x);
 float my=V<200.?sg:1.;lx*=my;float e=6371.-C-ls;float r=length(vec2(lx,e));float d=V<200.?dn+sg*ls-lx*lx/12742.:6371.-r;
 // noise coordinates: along the layers and down
 vec2 q=V<900.?vec2(lx,dn+sg*ls):vec2(lx,C+ls);vec3 n=zn(q);float ep=V*.0018;vec3 nx=zn(q+vec2(ep,0.)),ny=zn(q+vec2(0.,ep));vec3 nor=normalize(vec3((n.x-nx.x)*3.,(n.x-ny.x)*3.,.17));
 float gl=(texture2D(uN,vec2(lx/.09,.3)).g-.5)*min(V*.03,.0012);
 if(d<gl){float h=-(d-gl);float hs=h/(V*.55);vec3 day=mix(vec3(.78,.89,.95),vec3(.16,.44,.80),pow(clamp(hs,0.,1.),.6));float cl=texture2D(uN,vec2(lx/V*.55+t*.0,hs*.55+.1)).g;day=mix(day,vec3(1.),smoothstep(.50,.76,cl)*.8*smoothstep(.12,.4,hs));
  float sc=max(18.,V*.010);vec3 lim=vec3(.35,.65,1.)*exp(-h/sc)*1.1;vec2 g=floor(gl_FragCoord.xy/5.);float st=step(.9985,h1(g))*h1(g+3.);vec3 sky=mix(day,lim+vec3(.012,.02,.045)+st*.8*(1.-exp(-h/sc)),smoothstep(15.,180.,V));gl_FragColor=vec4(sky,1.);return;}
 // ---- layers
 float wob=(texture2D(uN,vec2(lx/5200.+.3,.2)).g-.5);
 vec3 cr=mix(vec3(.30,.27,.25),vec3(.62,.53,.43),smoothstep(.3,.68,texture2D(uN,vec2(.4+lx/V*.05,d*pow(4.,-floor(log2(V)*.5))*.35)).g))*(.6+.75*n.y);
 vec3 um=mix(vec3(.42,.12,.05),vec3(.80,.30,.10),n.y)*(.62+.72*n.x);vec3 lm=mix(vec3(.62,.17,.03),vec3(1.,.42,.10),n.y)*(.66+.70*n.x);
 vec2 sw=vec2(atan(lx,abs(e))*3.+t*.05,r/900.);float f1=texture2D(uN,sw*.35+texture2D(uN,sw*.2+t*.012).rg*.35).g;vec3 oc=mix(vec3(.95,.34,.03),vec3(1.,.80,.26),smoothstep(.28,.72,f1*.6+n.y*.4))*(.85+.35*n.z);
 vec3 ic=mix(vec3(1.,.83,.45),vec3(1.,.97,.86),n.y)*(.92+.16*n.x);
 float bw=max(V*.004,1.);float dC=d+wob*min(12.,V*.1)*step(20.,V);
 float k1=smoothstep(35.-bw*.5,35.+bw*.5,dC),k2=smoothstep(660.-bw*3.,660.+bw*3.,d),k3=smoothstep(2891.-bw,2891.+bw,d),k4=smoothstep(5150.-bw,5150.+bw,d);
 vec3 al=mix(cr,um,k1);al=mix(al,lm,k2);al=mix(al,oc,k3);al=mix(al,ic,k4);
 float em=.0;em=mix(em,.42,k1);em=mix(em,.60,k2);em=mix(em,1.0,k3);em=mix(em,1.05,k4);
 if(V<60.){float so=min(.004,V*.10);al=mix(vec3(.33,.22,.13)*(.6+.8*n.y),al,smoothstep(so*.7,so*1.2,d-gl));float gr=min(.0007,V*.03);al=mix(vec3(.30,.56,.16)*(.65+.7*n.z),al,smoothstep(gr*.6,gr,d-gl));}
 // ---- tunnel: half pipe with rings that stream past
 float Rr=rad*V,ax=abs(lx)/Rr,inH=step(ax,1.);float ao=1.;vec3 Lw=vec3(0.);
 if(inH>.5){float z=sqrt(max(0.,1.-ax*ax));nor=normalize(vec3(-lx/Rr*.9,nor.y*.4,.35+z*.8));al=mix(al,vec3(.20,.19,.20),.35*(1.-k3))*(.50+.18*n.y);ao=mix(.30,.92,pow(1.-z,.7));float rg=fract(my*ls/(V*.17)-fl);al*=1.-.45*smoothstep(.46,.5,rg)*(1.-smoothstep(.54,.58,rg));
  float lane=floor(ax*7.*sign(lx)+20.);float sk=fract(ls/(V*.6)-fl*1.7+h1(vec2(lane,2.))*7.);Lw+=vec3(1.,.93,.8)*sp*smoothstep(.0,.25,sk)*(1.-smoothstep(.25,.3,sk))*.55*step(.45,h1(vec2(lane,9.)));}
 else ao=mix(1.,.70,exp(-(ax-1.)*1.7));
 vec2 L=-vec2(lx,ls)/V;float ld=length(L);float dif=max(0.,dot(nor,normalize(vec3(L,.17))));float dayl=exp(-max(d,0.)/max(.012,V*.35))*(1.-smoothstep(5.,80.,V));
 float amb=max(em,mix(.40,.62,smoothstep(200.,4000.,V)));
 vec3 col=al*ao*(vec3(.95,.97,1.)*amb*(.60+.55*max(0.,dot(nor,normalize(vec3(-.5,-.6*sg,.7)))))+dayl*vec3(1.,.95,.85)*.75+vec3(1.5,1.25,.9)*dif*(1.-em*.8)*.9/(1.+ld*ld*30.));
 col+=Lw*step(0.,d);
 col+=vec3(1.,.62,.25)*(exp(-abs(dC-35.)/(V*.010))*.35*smoothstep(30.,90.,V)+exp(-abs(d-2891.)/(V*.012))*.7*smoothstep(500.,1500.,V)+exp(-abs(d-5150.)/(V*.012))*.7*smoothstep(500.,1500.,V));
 col*=1.-.16*dot(p,p);col=col/(1.+max(vec3(0.),col-.75)*.6);gl_FragColor=vec4(pow(max(col,0.),vec3(1./1.4)),1.);}`})));
// ---------- jumper and meadow, in screen units (1 = view height)
const ps=new T.Scene();ps.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;ps.environmentIntensity=.6;const cam=new T.PerspectiveCamera(26,W/H,.1,20);cam.position.z=1/(2*Math.tan(Math.PI*13/180));
const kl=new T.DirectionalLight(0xfff0d6,2.6);kl.position.set(-1,1.6,2);const rl=new T.DirectionalLight(0xffa050,0);rl.position.set(.6,-1.4,.7);ps.add(kl,rl);
const roll=new T.Group();ps.add(roll);const man=new T.Group();roll.add(man);const suit=M(0xff7a1a,0,.55),dk=M(0x22303c,0,.6),wh=M(0xf4f6f8,.05,.3),vis=M(0x0c1a26,.6,.08);
const cap=(r,l)=>new T.CapsuleGeometry(r,l,8,20),limb=(p,x,y,r,l1,l2,mat,endm)=>{const a=new T.Group();a.position.set(x,y,0);p.add(a);add(a,cap(r,l1),mat,0,-l1/2-r*.4,0);const b=new T.Group();b.position.set(0,-l1-r*.8,0);a.add(b);add(b,cap(r*.86,l2),mat,0,-l2/2-r*.3,0);add(b,new T.SphereGeometry(r*1.15,16,12),endm,0,-l2-r*1.1,r*.3).scale.set(1,.8,1.5);return[a,b]};
add(man,cap(.115,.20),suit,0,.12,0).scale.z=.75;add(man,cap(.10,.06),suit,0,-.06,0).scale.z=.8;add(man,new T.SphereGeometry(.115,28,20),wh,0,.42,0);add(man,new T.SphereGeometry(.098,24,18),vis,0,.42,.035);add(man,new T.BoxGeometry(.19,.25,.09),dk,0,.13,-.12);for(const y of[.03,.2])add(man,new T.BoxGeometry(.235,.022,.178),dk,0,y,0);
const aL=limb(man,-.14,.24,.042,.15,.14,suit,dk),aR=limb(man,.14,.24,.042,.15,.14,suit,dk),lL=limb(man,-.065,-.12,.055,.19,.19,suit,dk),lR=limb(man,.065,-.12,.055,.19,.19,suit,dk);
const mgl=glow(roll,0xffc070,.3,0,0,-.05,.25);
const mead=new T.Group();roll.add(mead);{const r=rng(9),tr=M(0x6b4426,0,.9),g1=[M(0x3f7f2c,0,.9),M(0x5a9a34,0,.9),M(0x2f6b2a,0,.9)];const tree=(x,z,h)=>{const g=new T.Group();g.position.set(x,0,z);mead.add(g);add(g,new T.CylinderGeometry(h*.03,h*.045,h*.45,10),tr,0,h*.2,0);for(let i=0;i<9;i++)add(g,new T.IcosahedronGeometry(h*(.13+r()*.08),1),g1[i%3],(r()-.5)*h*.42,h*(.48+r()*.36),(r()-.5)*h*.3)};
 tree(-6.2,-2,7);tree(6.6,-3,8.5);tree(-8.6,-5,9);tree(4.4,-6,5.5);tree(-3.9,-6,4.6);
 for(const s of[-1,1]){for(let i=0;i<3;i++)add(mead,new T.BoxGeometry(.14,1.15,.14),M(0xd8b27a,0,.8),s*(2.0+i*1.5),.5,.4);for(const y of[.45,.85])add(mead,new T.BoxGeometry(3.2,.11,.07),M(0xe4c18c,0,.8),s*3.5,y,.48)}
 for(let i=0;i<70;i++){const x=(r()-.5)*17;if(Math.abs(x)<1.7)continue;add(mead,new T.ConeGeometry(.05,.35+r()*.35,5),g1[i%3],x,.12,.3+r()*.5,0,0,(r()-.5)*.5)}
 for(let i=0;i<16;i++){const x=(r()-.5)*16;if(Math.abs(x)<1.8)continue;add(mead,new T.SphereGeometry(.09,10,8),M([0xffe14a,0xffffff,0xff7aa8][i%3],0,.6),x,.42,.75)}}
// ---------- timeline
const JUMP=A.hook+.75,IN=A.ask-.35,OUT=A.out+1.05,HOV=.0036;
const SK=[[JUMP,0],[IN,.02],[A.ask+.7,1],[A.crust-.15,3],[A.crust+1.15,35],[B.crust+.1,41],[A.mantle+1.35,985],[B.mantle,1040],[A.core+1.1,2880],[B.core,2990],[A.centre+1.3,6250],[A.speed+.55,6371],[A.slow,6480],[A.slow+1.3,9900],[OUT-.05,2*R-.004],[OUT+.02,2*R]];
const S=t=>{if(t<JUMP)return-HOV;if(t<IN){const k=(t-JUMP)/(IN-JUMP);return lerp(-HOV,.014,k*k*.75+k*.25)}if(t>OUT){const k=clamp((t-OUT)/.9);return 2*R+HOV*(1-(1-k)**2)}const z=pc(SK,t);return Math.min(Math.max(z,.014),2*R)};
const V0=.021,VK=[[0,lv(V0)],[IN-.05,lv(V0*1.15)],[A.ask+1.0,lv(17500)],[A.crust-.35,lv(16800)],[A.crust+.75,lv(92)],[B.crust,lv(86)],[A.mantle+1.25,lv(1900)],[B.mantle,lv(1750)],[A.core+1.0,lv(3300)],[B.core,lv(3000)],[A.centre+1.2,lv(5600)],[B.centre,lv(5000)],[A.speed+.7,lv(3400)],[A.slow-.1,lv(3300)],[A.slow+.95,lv(17500)],[A.out+.05,lv(15000)],[OUT-.02,lv(V0*1.3)],[OUT+.5,lv(V0)],[DUR,lv(V0)]];
const CYK=[[0,-.03],[IN,-.02],[A.ask+1,.0],[A.crust+.75,.03],[A.slow-.1,.03],[A.slow+.95,0],[OUT,-.02],[DUR,-.03]];
const mmss=s=>(s=Math.round(s),0)||`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
function frame(t){t=clamp(t,0,DUR);const s=S(t),V=Math.exp(pc(VK,t)),wide=ss(lv(5500),lv(13000),lv(V)),phi=Math.PI*sss(A.slow+.15,A.slow+1.25,t);
 // when wide, the camera sits on the centre of the Earth, else on the jumper (surface scenes: on a point just above the ground)
 const near=V<1?1-ss(lv(.05),lv(.9),lv(V)):0,ends=s<R?0:2*R,k=wide*wide*(3-2*wide),surf=lerp(s,ends+(s<R?-1:1)*V*.10*0,near);const follow=lerp(s,R,k),C=near>0?lerp(follow,clamp(s,s<R?-.0005:2*R-.012,s<R?.012:2*R+.0005),near):follow,cy=pc(CYK,t);
 u.V.value=V;u.C.value=C;u.dn.value=C<R?C:2*R-C;u.sg.value=C<R?1:-1;u.ph.value=phi;u.cy.value=cy;u.t.value=t;u.rad.value=lerp(.075,.011,ss(lv(3500),lv(15000),lv(V)));
 const sp=ss(IN,A.ask+.5,t)*(1-ss(OUT-.25,OUT,t));u.sp.value=sp*(1-wide)*(1+.8*ss(A.speed-.1,A.speed+.5,t)*(1-ss(A.slow,A.slow+.5,t)));u.fl.value=pc([[IN-.2,0],[A.crust,6],[B.centre,34],[B.speed,46],[OUT,57.6],[OUT+.3,58]],t);
 ren.toneMapping=T.NoToneMapping;ren.clear();ren.render(bg,bc);ren.toneMapping=T.ACESFilmicToneMapping;
 // jumper
 roll.rotation.z=-phi;roll.position.set(0,cy,0);const yy=-(s-C)/V,big=V<.2?1.75/1000/V/.98:0;let sc=lerp(.20,big,V<.2?ss(lv(.12),lv(.03),lv(V)):0);sc=lerp(sc,.075,wide);if(V<.2)sc=Math.max(sc,Math.min(.2,big));
 const over=t<JUMP+.0||t>OUT+.0,fl=t<8?sss(JUMP-.40,JUMP+.28,t):1-0; // flips head-down before the dive; the roll turns that upright for the exit
 const bob=(t<JUMP?Math.min(1,(JUMP-t)*4):t>OUT+.9?ss(OUT+.9,OUT+1.3,t):0)*.0007*Math.sin((t<JUMP?t:t-DUR)*2.6)/V;
 man.position.set(0,yy+bob,0);man.scale.setScalar(sc*1.05);man.rotation.set(0,.35+(t<8?0:0)+.12*Math.sin(t<8?t*.9:(t-DUR)*.9),Math.PI*fl);
 const fly=ss(JUMP,IN,t)*(1-ss(OUT-.2,OUT+.5,t)),w=(f,p)=>Math.sin((t<8?t:t-DUR)*f+p);
 aL[0].rotation.z=lerp(-.55,-2.35,fly)+.10*w(7,0);aR[0].rotation.z=lerp(.55,2.35,fly)-.10*w(7.7,1);aL[1].rotation.z=lerp(-.35,.55,fly);aR[1].rotation.z=lerp(.35,-.55,fly);aL[0].rotation.x=aR[0].rotation.x=lerp(-.25,-.1,fly);
 lL[0].rotation.z=lerp(-.10,-.34,fly)+.05*w(6,2);lR[0].rotation.z=lerp(.10,.34,fly)-.05*w(6.6,0);lL[1].rotation.x=lerp(.2,.7,fly)+.1*w(5,0);lR[1].rotation.x=lerp(.35,.9,fly)+.1*w(5.6,1);
 const hot=ss(500,3000,Math.min(s,2*R-s));rl.intensity=3.4*hot;rl.color.setHSL(.08+.04*hot,.9,.6);mgl.position.set(0,yy,-.05);mgl.scale.setScalar(sc*2.6);mgl.material.opacity=lerp(.0,.42,sp);
 const far=C>R;mead.visible=V<.6;if(mead.visible){const m=.001/V;mead.scale.setScalar(m);const g=far?2*R:0;mead.position.set(0,-(g-C)/V,0);mead.rotation.z=far?Math.PI:0}
 ren.clearDepth();ren.render(ps,cam);
 // ---------- HUD
 c.clearRect(0,0,W,H);const[tm,v]=t<JUMP||t>OUT+.0?[t<JUMP?0:FALL[FALL.length-1][1],0]:phys(s),a=ss(IN-.2,IN+.1,t)*(1-ss(DUR-.55,DUR-.25,t)),dp=Math.min(Math.max(0,s),Math.max(0,2*R-s));
 {const g=c.createLinearGradient(0,150,0,520);g.addColorStop(0,"rgba(20,6,2,0)");g.addColorStop(.25,"rgba(20,6,2,.52)");g.addColorStop(.8,"rgba(20,6,2,.42)");g.addColorStop(1,"rgba(20,6,2,0)");c.globalAlpha=a;c.fillStyle=g;c.fillRect(0,150,W,370);c.globalAlpha=1;
  U.txt("FALLING FOR",78,240,30,{a,col:"#ffdcae",ls:5});const w=U.txt(mmss(tm),72,372,150,{w:900,a,ls:-4,sh:24});U.txt("min",72+w+14,372,54,{a,col:YEL});
  U.txt("DEPTH",78,424,26,{a,w:700,col:"#ffdcae",ls:2});U.txt(Math.round(dp).toLocaleString("en-US")+" km",190,426,40,{w:900,a});U.txt("SPEED",520,424,26,{a,w:700,col:"#ffdcae",ls:2});const pop=1+.25*ss(A.speed,A.speed+.25,t)*(1-ss(A.slow-.2,A.slow+.1,t));U.txt(Math.round(v/100)*100>=1000?(Math.round(v/100)*100).toLocaleString("en-US")+" km/h":Math.round(v)+" km/h",634,426,40*pop,{w:900,a,col:pop>1.02?YEL:"#fff"})}
 if(wide>.02){const X=lx=>540+lx/(V*.5625)*W,Y=y=>H/2-(cy+y/V)*H,q=wide;const f=(a0,b0)=>ss(a0,a0+.3,t)*(1-ss(b0-.2,b0,t));const z=f(A.ask+.7,A.crust-.25);if(z>0){U.txt("12,742 km",X(0)+44,Y(2300),54,{w:900,a:z,col:YEL});U.txt("STRAIGHT THROUGH",X(0)+46,Y(2300)+40,27,{w:800,a:z,ls:1});const yt=Y(-R)+30;U.txt("?",X(0),Y(-R)-24,150,{w:900,al:"center",a:z*(.75+.25*Math.sin(t*7)),col:"#fff"})}}
 U.tag(t,A.ask+.9,A.crust-.2,"IMAGINE: NO AIR, NO HEAT","JUST YOU AND GRAVITY",1210);U.tag(t,A.crust+1.2,B.crust+.3,"CRUST","ABOUT 35 km THICK ON LAND",1190);U.tag(t,A.mantle+1.5,B.mantle+.3,"MANTLE","HOT, SOLID ROCK",1190);U.tag(t,A.core+1.2,B.core+.3,"OUTER CORE","STARTS 2,890 km DOWN",1190);U.tag(t,A.centre+1.5,B.centre+.25,"CENTRE OF THE EARTH","6,371 km DOWN · ABOUT 5,400 °C",1190);U.tag(t,A.speed+.8,B.speed+.3,"NO GRAVITY HERE","THE PULL CANCELS OUT",1190);U.tag(t,OUT+.5,B.out+.4,"SPEED: ZERO","38 min 11 s",1190);
 U.captions(t)}
window.DUR=DUR;window.seekTo=frame;frame(0);window.READY=true;

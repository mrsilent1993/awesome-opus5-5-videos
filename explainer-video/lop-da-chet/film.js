// The outer layer of skin is flat dead cells full of keratin; born at the base, about four weeks to the top, then shed. Pure function of t.
import"../_chung/co-the.js";const R=window.Q;
const s1=sc(["#1a2a4a","#5a7aa0","#e8d0c0"],{box:7,dir:[-4,7,8],i:2.7,env:.8});const h1=hand(s1,{}),C0=new T.Color(SK),C1=new T.Color(0x9a948c);const fk=swarm(s1,new T.BoxGeometry(1,1,.12),phy(0xe8d8c8,{side:T.DoubleSide}),160);
const s2=sc(["#0c2a5a","#4a8ac8","#f0d8c8"],{box:7,dir:[-4,8,8],i:2.7,env:.8});
const NX=9,NY=17,NZ=3,N=NX*NY*NZ,ce=swarm(s2,sph(1,26,18),phy(0xffffff,{roughness:.32,clearcoat:.6}),N),nu=swarm(s2,sph(1,14,10),phy(0x8a2a5a),N);for(let i=0;i<N;i++)ce.m.setColorAt(i,new T.Color(1,1,1));
const LO0=new T.Color(0xff7a90),MI=new T.Color(0xf0a088),TO0=new T.Color(0xd8b48c),cc=new T.Color();
// u 0 (born) .. 1 (top): height, half-height, colour
const Y=u=>u<.35?lerp(-2.6,-1.05,u/.35):u<.7?lerp(-1.05,.25,(u-.35)/.35):lerp(.25,1.0,(u-.7)/.3),TH=u=>u<.3?.30:u<.7?lerp(.30,.085,ss(.3,.7,u)):.06;
const flow=(ph,shed=1,hl=0)=>{let n=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)for(let z=0;z<NZ;z++,n++){const q=R(x*31+z*7),u=((y+ph+q()*.35)%NY)/NY,k=Math.floor((y+ph)/NY);const X=(x-(NX-1)/2)*.62+((y%2)*.31),v=u>.94&&shed?(u-.94)/.06:0,th=TH(u),f=ss(.3,.7,u);ce.put(n,X+v*(R(n)()-.4)*2.2,Y(u)+v*1.2+.02*Math.sin(X*3),-z*.55+v*.8,[lerp(.31,.40,f),th*Math.min(1,u*14+.05),.32],v*3*R(n+9)(),0,v*4*(R(n)()-.5));const d=1-ss(.4,.62,u);nu.put(n,X,Y(u),-z*.55+.30*.9,Math.max(.0001,.10*d*Math.min(1,u*14)));cc.copy(LO0).lerp(MI,ss(.15,.5,u)).lerp(TO0,ss(.55,.75,u));if(hl&&n%23==7)cc.set(0xffd23f);ce.m.setColorAt(n,cc)}ce.m.instanceColor.needsUpdate=true;ce.done();nu.done()};add(s2,box(9,1.2,3),phy(0xc84a5a),0,-3.45,-.8);
const s4=sc(["#14305a","#5a8ac0","#f0d8c8"],{box:5,dir:[-4,8,8],i:2.7,env:.9});const h4=hand(s4,{noArm:1});h4.pose([.2,.1,.1,.35,.4]);
const TP=A.top-.12,BO=A.born-.12,FL=A.flat-.12,MO=A.month-.12,OF=A.off-.12,L0=A.loop-.12,NA=wd("flat",11)-.15;
const flakes=(t,n)=>{for(let i=0;i<160;i++){if(i>=n){fk.hide(i);continue}const q=R(i),u=(q()+t*.22)%1,x=(q()-.5)*1.6,y=(q()-.5)*3.2+.6;fk.put(i,x*(1+u)+.5*u*Math.sin(t+i),y+u*.9-u*u*2.2,.25+u*1.6,.05*(.6+q())*Math.sin(u*PI),t*2+i,t*1.4+i,i)}fk.done()};
play([[0,(t,k,e,tl)=>{const g=tl<0?0:ss(wd("hook",8)-.15,wd("hook",8)+.35,tl);h1.m.color.copy(C0).lerp(C1,g);h1.pose([0,1,2,3,4].map(i=>.10+.06*Math.sin(tl*2-i*.7)));h1.rotation.set(0,PI+.28*Math.sin(tl*.9),0);h1.position.y=-.35;flakes(tl+20,g>.1?160:24);go(s1,k,[0,-.1,0,6.4,0,.03],[0,.05,0,5.2,0,.03])}],
 [TP,(t,k,e)=>{flow(t*.10,0);go(s2,k,[0,.35,0,3.4,-.15,.12],[0,.15,0,4.2,.1,.08]);const a=on(t,wd("top",8)-.1,BO);lab([-.4,.9,.4],"DEAD CELLS","",a,{dx:0,dy:-190,al:"center",size:48})}],
 [BO,(t,k,e)=>{flow(t*1.3);go(s2,k,[0,-2.1,0,3.6,-.1,.05],[0,-.9,0,5.4,.08,.05])}],
 [FL,(t,k,e)=>{if(t<NA){flow(t*1.0);go(s2,ss(FL,NA,t),[0,-1.0,0,4.2,.1,.05],[0,-.1,0,3.6,-.05,.05])}else{h4.rotation.set(0,PI+.35,0);h4.position.set(.1,-1.9,0);const g=ss(NA+.3,NA+.7,t);h4.f.forEach(q=>{q.n.material.emissive.set(0xffb0a0);q.n.material.emissiveIntensity=.5*g*(.6+.4*Math.sin(t*8))});go(s4,ss(NA,MO,t),[0,.0,0,3.6,0,.03],[0,.1,0,2.6,0,.03])}if(Math.abs(t-NA)<.4)flash(t,NA)}],
 [MO,(t,k,e)=>{flow(t*3.2,1,1);go(s2,k,[0,-.8,0,6.6,-.1,.05],[0,-.75,0,6.0,.08,.05]);cnt(t,MO+.1,OF,"FROM BOTTOM TO TOP","~"+Math.round(28*ss(MO+.1,wd("month",5)+.4,t)),"days","")}],
 [OF,(t,k,e)=>{flow(t*4.5);go(s2,k,[0,.7,0,3.8,.1,.16],[0,1.0,0,4.6,-.05,.10])}],
 [L0,0]],null,"#fff0e4");

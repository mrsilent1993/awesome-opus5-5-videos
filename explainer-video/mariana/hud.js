// 2D layer: marine snow, counters, milestone labels, word-synced captions. Safe area: x 60..925, y 230..1536.
const c=document.getElementById("h").getContext("2d"),W=1080,H=1920,YEL="#ffd23f";
let sd=99;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const SN=[...Array(230)].map(()=>({x:rnd()*W,y:rnd()*H,p:.35+rnd()*rnd()*1.7,r:.8+rnd()*1.9,s:rnd()*6.28}));
const F=(w,s)=>`${w} ${s}px Inter, sans-serif`;
const txt=(s,x,y,size,{w=800,col="#fff",al="left",a=1,ls=0,sh=14}={})=>{if(a<=0)return 0;c.save();c.globalAlpha=a;c.font=F(w,size);c.letterSpacing=ls+"px";c.textAlign=al;c.textBaseline="alphabetic";c.shadowColor="rgba(0,8,20,.85)";c.shadowBlur=sh;c.fillStyle=col;c.fillText(s,x,y);const m=c.measureText(s).width;c.restore();return m};
const line=(x0,y0,x1,y1,col,w=3,a=1)=>{c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.restore()};
// captions: [text shown, number of spoken words it covers]; * marks the keyword
const CAP=[["Drop *Mount Everest*",3],["into the *Mariana Trench.*",4],["How deep does",3],["its *peak* end up?",4],["*40 metres.*",2],["Most divers *turn back* here.",5],["*200 metres.*",2],["Almost all the *sunlight*",4],["is *gone.*",2],["*1,000 metres.*",1],["Total *darkness.*",2],["Still *no mountain.*",3],
["Just past *2,000…*",4],["there it is.",3],["*The summit.*",2],["*2 kilometres* underwater.",3],["Now follow the *slope* down.",5],["*3,800 metres.*",1],["As deep as the *Titanic* lies.",6],["*6,000 metres.*",1],["The *hadal zone.*",3],["The water is barely",4],["*above freezing.*",2],["*8,300 metres.*",1],["The *deepest fish*",3],["ever filmed.",2],["*No fish* has been",4],["found below this.",3],
["*10,900 metres.*",1],["Challenger Deep,",2],["the *foot* of Everest.",4],["The water presses down",4],["*a thousand times* harder",4],["than the air.",3],["Room enough to",3],["*hide a mountain.*",3],["So go ahead…",3]];
let cues=null;
function build(words,L,DUR){let i=0;cues=CAP.map(([s,n])=>{const a=words[i].start,e=words[i+n-1].end;i+=n;return{s,a,e}});if(i!==words.length)throw new Error("caption words "+i+" vs "+words.length);
 cues.forEach((q,k)=>{const nx=cues[k+1];q.e=nx?Math.min(nx.a,q.e+.45):q.e+.25})}
export function drawHud(o){const{t,DUR,D,L,words,s,pj,flow,LI,OUT,WIDE,RISE,PEAK,FLOOR,lampPx,beamDir,diag,diverPx,ss,clamp,lerp,v3}=o;if(!cues)build(words,L,DUR);
 c.clearRect(0,0,W,H);const A=id=>L[id].start,B=id=>L[id].end,dive=1-diag;
 // marine snow / bubbles, brighter inside the beam
 if(dive>.02){const f=flow(t),v=(f-flow(t-1/30))*H,bl=Math.hypot(...beamDir)||1,bx=beamDir[0]/bl,by=beamDir[1]/bl;
  for(const p of SN){let y=((p.y-f*H*p.p)%H+H)%H,x=(p.x+14*Math.sin(t*.7+p.s)+W)%W;const dx=x-lampPx[0],dy=y-lampPx[1],r=Math.hypot(dx,dy)||1,cs=(dx*bx+dy*by)/r;
   const inb=LI*ss(.86,.98,cs)*Math.exp(-r/420),al=(.10+.13*Math.exp(-D/900)+.75*inb)*dive;c.globalAlpha=al;c.fillStyle=inb>.2?"#fff3d6":"#cfeaff";
   const st=Math.min(46,v*p.p*.55);if(st>3){c.fillRect(x-p.r*.6,y,p.r*1.2,st)}else{c.beginPath();c.arc(x,y,p.r*(1+inb*.7),0,6.3);c.fill()}}
  c.globalAlpha=1;
  if(diverPx){for(let i=0;i<16;i++){const u=((t*.8+i/16)%1),x=diverPx[0]+18*Math.sin(u*9+i*2.1)+i%3*6-6,y=diverPx[1]-u*430;c.globalAlpha=.75*(1-u)*dive;c.strokeStyle="#e9fbff";c.lineWidth=2.4;c.beginPath();c.arc(x,y,4+u*11*(.5+(i%4)/4),0,6.3);c.stroke()}c.globalAlpha=1}}
 // soft vignette for text contrast
 {const g=c.createLinearGradient(0,1230,0,1640);g.addColorStop(0,"rgba(0,8,20,0)");g.addColorStop(.45,"rgba(0,8,20,.42)");g.addColorStop(1,"rgba(0,8,20,.12)");c.fillStyle=g;c.fillRect(0,1230,W,690)}
 // depth counter
 const h0=ss(A("ask")+1.15,A("ask")+1.6,t)*(1-ss(OUT+.1,OUT+.55,t));
 if(h0>0){const n=Math.round(D/(D<100?1:1)).toLocaleString("en-US");c.save();c.globalAlpha=h0;
  const w=txt(n,72,366,150,{w:900,a:h0,ls:-5,sh:24});txt("m",72+w+10,366,66,{w:800,a:h0,col:YEL});txt("DEPTH",78,240,30,{w:800,a:h0,col:"#a9dcf2",ls:5});
  const atm=1+D*(.0992-.00135*D/10935);txt(`${Math.round(atm).toLocaleString("en-US")}×`,76,454,42,{w:900,a:h0,col:"#ff8f5a"});const mw=(()=>{c.font=F(900,42);return c.measureText(`${Math.round(atm).toLocaleString("en-US")}×`).width})();txt("SURFACE PRESSURE",76+mw+14,452,27,{w:700,a:h0,col:"#ffd9c6",ls:2});
  // depth gauge on the right, inside the safe area
  const gx=905,g0=520,g1=1190,gy=d=>g0+(g1-g0)*d/10935;c.globalAlpha=.50*h0*ss(1200,2600,D);c.fillStyle='#04121f';c.beginPath();c.roundRect(gx-134,g0-26,160,g1-g0+52,18);c.fill();c.globalAlpha=h0;line(gx,g0,gx,g1,"#bfe8ff",5,.28*h0);line(gx,g0,gx,gy(D),YEL,7,.95*h0);
  for(const[d,l]of[[200,"200"],[1000,"1,000"],[2086,"PEAK"],[3800,"3,800"],[6000,"6,000"],[8336,"8,336"],[10935,"10,935"]]){const k=ss(d*.985,d+1,D)*h0;if(k>0){line(gx-14,gy(d),gx+14,gy(d),"#fff",3,k);if(Math.abs(D-d)>60||D===d)txt(l,gx-26,gy(d)+9,25,{w:800,al:"right",a:k*.92,col:l==="PEAK"?YEL:"#fff"})}}
  c.fillStyle=YEL;c.beginPath();c.arc(gx,gy(D),12,0,6.3);c.fill();c.restore()}
 // milestone labels
 const tag=(a0,a1,big,small,y=1182)=>{const k=ss(a0,a0+.28,t)*(1-ss(a1-.2,a1,t));if(k<=0)return;const x=72+(1-k)*-40;c.save();c.font=F(900,50);c.letterSpacing="0px";const w=c.measureText(big).width;c.font=F(700,29);c.letterSpacing="1px";const w2=small?c.measureText(small).width:0;const bw=Math.max(w,w2)+48,bh=small?122:84;
  c.globalAlpha=.80*k;c.fillStyle="#04121f";c.beginPath();c.roundRect(x,y,bw,bh,14);c.fill();c.globalAlpha=k;c.fillStyle=YEL;c.fillRect(x,y+14,7,bh-28);c.restore();txt(big,x+28,y+59,50,{w:900,a:k,sh:0});if(small)txt(small,x+29,y+100,29,{w:700,a:k,col:"#bfe3f3",ls:1,sh:0})};
 tag(A("d40")+1.0,B("d40")+.2,"DIVE LIMIT","RECREATIONAL SCUBA");
 tag(A("d200")+.95,B("d200")+.2,"SUNLIGHT ENDS","THE TWILIGHT ZONE BEGINS");
 tag(A("d1000")+.95,B("d1000")+.25,"MIDNIGHT ZONE","ONLY LIVING LIGHT");
 tag(A("summit")+2.45,B("summit")+.25,"EVEREST’S PEAK","2,086 m BELOW THE WAVES");
 tag(A("d3800")+1.1,B("d3800")+.2,"TITANIC DEPTH","WRECK LIES IN THE ATLANTIC");
 tag(A("d6000")+.95,B("d6000")+.2,"HADAL ZONE","1–4 °C");
 tag(A("d8336")+1.25,B("d8336")+.25,"SNAILFISH","FILMED AT 8,336 m, 2022");
 tag(A("floor")+1.7,OUT+.1,"CHALLENGER DEEP","ABOUT 1,071× SURFACE PRESSURE");
 // hook + final cutaway annotations, tied to the 3D points
 const hk=t<8?1-ss(2.1,2.5,t):ss(DUR-.28,DUR-.06,t);
 if(hk>0){const p=pj(v3(0,FLOOR+o.my+88.5,0));txt("EVEREST",p[0]+0,p[1]-26,46,{w:900,al:"center",a:hk,ls:4});txt("MARIANA TRENCH",540,1600,48,{w:900,al:"center",a:hk,ls:4,col:"#fff"})}
 const an=ss(WIDE-.15,WIDE+.25,t)*(1-ss(RISE[0]-.1,RISE[0]+.12,t));
 if(an>0){const s0=pj(v3(0,0,0)),pk=pj(v3(0,PEAK,0)),fl=pj(v3(0,FLOOR,0));const bx=540;line(bx,s0[1]+4,bx,pk[1]-4,YEL,6,an);line(bx-22,s0[1]+4,bx+22,s0[1]+4,YEL,6,an);line(bx-22,pk[1]-4,bx+22,pk[1]-4,YEL,6,an);
  txt("2,086 m",bx+38,(s0[1]+pk[1])/2+8,64,{w:900,a:an,col:YEL});txt("OF WATER ABOVE THE PEAK",bx+40,(s0[1]+pk[1])/2+44,25,{w:800,a:an,ls:.5});
  const ex=250;line(ex,pk[1],ex,fl[1],"#fff",4,an*.9);line(ex-16,pk[1],ex+16,pk[1],"#fff",4,an*.9);line(ex-16,fl[1],ex+16,fl[1],"#fff",4,an*.9);txt("8,849 m",ex-22,(pk[1]+fl[1])/2-60,42,{w:900,al:"center",a:an});}
 // question mark while the mountain vanishes
 const qk=ss(A("ask")+.1,A("ask")+.35,t)*(1-ss(A("ask")+.95,A("ask")+1.25,t));if(qk>0)txt("?",540,1020,430,{w:900,al:"center",a:qk*.95,col:YEL,sh:50});
 // captions
 for(const q of cues){if(t<q.a-.03||t>=q.e-.03)continue;const k=q===cues[0]?1:ss(q.a-.03,q.a+.10,t),size=66,parts=q.s.split("*").map((x,i)=>[x,i%2]).filter(x=>x[0]);c.save();c.font=F(900,size);c.letterSpacing="-1px";let tot=0;const ws=parts.map(p=>{const w=c.measureText(p[0]).width;tot+=w;return w});
  const sc=Math.min(1,840/tot)*(.94+.06*k);c.translate(500,1410);c.scale(sc,sc);c.globalAlpha=k;c.lineJoin="round";c.lineWidth=13;c.strokeStyle="rgba(2,10,22,.88)";let x=-tot/2;parts.forEach((p,i)=>{c.strokeText(p[0],x,0);x+=ws[i]});x=-tot/2;parts.forEach((p,i)=>{c.fillStyle=p[1]?YEL:"#fff";c.fillText(p[0],x,0);x+=ws[i]});c.restore()}
}

// Shared by every film: math, seeded noise, easing curves, 2D HUD kit and word-synced captions.
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},sss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
export const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const r0=rng(7),P=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r0()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
export const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[P[a&255]+(b&255)]/255;return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
export const ridged=(x,y,o=5)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(2*vn(x,y)-1);n*=n*w;w=clamp(n*1.6);s+=a*n;a*=.5;const X=x*1.62-y*1.22+17;y=x*1.22+y*1.62+5;x=X}return s};
export const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);a*=.5;const X=x*1.62-y*1.22+3;y=x*1.22+y*1.62+9;x=X}return s};
// tileable RG noise (ridged, fbm) as raw bytes
export const noiseBytes=(N=512,s=11)=>{const d=new Uint8Array(N*N*4),w=(f,x,y)=>{const u=x/N,v=y/N,a=u*u*(3-2*u),b=v*v*(3-2*v);return f(u*s,v*s)*(1-a)*(1-b)+f((u-1)*s,v*s)*a*(1-b)+f(u*s,(v-1)*s)*(1-a)*b+f((u-1)*s,(v-1)*s)*a*b};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)d.set([clamp(w((p,q)=>ridged(p,q,5),x,y)*1.1)*255,clamp(w((p,q)=>fbm(p+50,q+20,5),x,y))*255,0,255],(y*N+x)*4);return d};
// monotone cubic through [[time,value],...]
export const pc=(k,t)=>{const n=k.length;if(t<=k[0][0])return k[0][1];if(t>=k[n-1][0])return k[n-1][1];let i=0;while(t>k[i+1][0])i++;const s=j=>(k[j+1][1]-k[j][1])/(k[j+1][0]-k[j][0]),m=j=>{if(j<=0||j>=n-1)return 0;const a=s(j-1),b=s(j);return a*b<=0?0:2*a*b/(a+b)};
 const h=k[i+1][0]-k[i][0],u=(t-k[i][0])/h,q=u*u,c=q*u;return(2*c-3*q+1)*k[i][1]+(c-2*q+u)*h*m(i)+(-2*c+3*q)*k[i+1][1]+(c-q)*h*m(i+1)};
export const YEL="#ffd23f";
export async function loadFilm(){const T=await(await fetch("timing.json")).json(),q=await fetch("audio/script-words.json"),SW=q.ok,W=await(SW?q:await fetch("audio/words.json")).json();await document.fonts.ready;return{SW,DUR:T.duration,lines:T.lines,words:W,A:Object.fromEntries(T.lines.map(l=>[l.id,l.start])),B:Object.fromEntries(T.lines.map(l=>[l.id,l.end]))}}
// caps: {lineId:[["shown *keyword*",tokenCount],...]}; counts refer to the aligned tokens of that line
export function hud(c,film,caps){const W=1080,H=1920,F=(w,s)=>`${w} ${s}px Inter, sans-serif`;
 const cues=[];film.lines.forEach((l,li)=>{const nx=film.lines[li+1],ws=film.words.filter(w=>film.SW?w.line===l.id:w.start>=l.start-.2&&w.start<(nx?nx.start-.2:1e9));let i=0;for(const[s,n]of caps[l.id]){if(!ws[i])throw new Error("caption tokens "+l.id);cues.push({s,a:Math.max(ws[i].start,i?0:l.start-.05),e:ws[Math.min(i+n,ws.length)-1].end});i+=n}if(i!==ws.length)throw new Error(`caption ${l.id}: ${i} of ${ws.length} tokens (${ws.map(w=>w.text||w.word)})`)});
 cues.forEach((q,k)=>{const n=cues[k+1];q.e=n?Math.min(n.a,q.e+.45):q.e+.25});cues[0].a=-1;
 const txt=(s,x,y,size,{w=800,col="#fff",al="left",a=1,ls=0,sh=14}={})=>{if(a<=0)return 0;c.save();c.globalAlpha*=a;c.font=F(w,size);c.letterSpacing=ls+"px";c.textAlign=al;c.shadowColor="rgba(0,6,16,.85)";c.shadowBlur=sh;c.fillStyle=col;c.fillText(s,x,y);const m=c.measureText(s).width;c.restore();return m};
 const line=(x0,y0,x1,y1,col="#fff",w=4,a=1,dash)=>{if(a<=0)return;c.save();c.globalAlpha*=a;c.strokeStyle=col;c.lineWidth=w;c.lineCap="round";if(dash)c.setLineDash(dash);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.restore()};
 const tag=(t,a0,a1,big,small,y=1182)=>{const k=ss(a0,a0+.28,t)*(1-ss(a1-.2,a1,t));if(k<=0)return;const x=72-(1-k)*40;c.save();c.font=F(900,50);const w=c.measureText(big).width;c.font=F(700,29);c.letterSpacing="1px";const w2=small?c.measureText(small).width:0,bw=Math.max(w,w2)+52,bh=small?122:84;c.globalAlpha=.82*k;c.fillStyle="#04121f";c.beginPath();c.roundRect(x,y,bw,bh,14);c.fill();c.globalAlpha=k;c.fillStyle=YEL;c.fillRect(x,y+14,7,bh-28);c.restore();txt(big,x+28,y+59,50,{w:900,a:k,sh:0});if(small)txt(small,x+29,y+100,29,{w:700,a:k,col:"#bfe3f3",ls:1,sh:0})};
 const captions=(t,y=1410)=>{const g=c.createLinearGradient(0,1230,0,1640);g.addColorStop(0,"rgba(0,6,16,0)");g.addColorStop(.45,"rgba(0,6,16,.40)");g.addColorStop(1,"rgba(0,6,16,.10)");c.fillStyle=g;c.fillRect(0,1230,W,690);
  for(const q of cues){if(t<q.a-.03||t>=q.e-.03)continue;const k=q.a<0?1:ss(q.a-.03,q.a+.10,t),ps=q.s.split("*").map((x,i)=>[x,i%2]).filter(x=>x[0]);c.save();c.font=F(900,66);c.letterSpacing="-1px";let tot=0;const ws=ps.map(p=>{const w=c.measureText(p[0]).width;tot+=w;return w}),s=Math.min(1,840/tot)*(.94+.06*k);c.translate(500,y);c.scale(s,s);c.globalAlpha=k;c.lineJoin="round";c.lineWidth=13;c.strokeStyle="rgba(2,8,18,.88)";let x=-tot/2;ps.forEach((p,i)=>{c.strokeText(p[0],x,0);x+=ws[i]});x=-tot/2;ps.forEach((p,i)=>{c.fillStyle=p[1]?YEL:"#fff";c.fillText(p[0],x,0);x+=ws[i]});c.restore()}};
 return{txt,line,tag,captions,F,W,H,cues}}
// ---- helpers for new films (pass three.js in)
export const makeTex=(T,d,n)=>{const x=new T.DataTexture(d,n,n);x.wrapS=x.wrapT=T.RepeatWrapping;x.minFilter=T.LinearMipmapLinearFilter;x.magFilter=T.LinearFilter;x.generateMipmaps=true;x.anisotropy=8;x.needsUpdate=true;return x};
export const kit=T=>{const M=(col,m=0,r=.6,x={})=>new T.MeshStandardMaterial({color:col,metalness:m,roughness:r,...x}),add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;p.add(q);return q};
 const cv=(w,h,f)=>{const k=document.createElement("canvas");k.width=w;k.height=h;f(k.getContext("2d"),w,h);const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;return x};
 const dot=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,"#fff");q.addColorStop(.3,"#ffffff80");q.addColorStop(1,"#fff0");g.fillStyle=q;g.fillRect(0,0,64,64)});
 const glow=(p,col,s,x=0,y=0,z=0,o=1)=>{const q=new T.Sprite(new T.SpriteMaterial({map:dot,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o}));q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q};
 return{M,add,cv,glow}};

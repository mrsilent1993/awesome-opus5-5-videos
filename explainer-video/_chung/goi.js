// goi.js: one import for new films. Puts three.js (T), every helper, every model and the film set-up (F) on window, plus the small shot kit below.
import * as T from "three";import*as L from"./lib.js";import{khung}from"./khung.js";import*as d1 from"./do-vat.js";import*as d2 from"./do-vat2.js";import*as d3 from"./do-vat3.js";import*as d4 from"./do-vat4.js";import{jumper}from"./nguoi.js";import{eiffel}from"./thap.js";import{everest}from"./nui.js";
const F=await khung(null),{lerp,ss,sss,rng,clamp}=L;
const PI=Math.PI,TAU=2*PI,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=i=>{const r=rng((Math.imul(i+1,2654435761)>>>0)%1e6);r();r();return r};
// sc(sky stops, opts): scene + sun + optional fog and floor
const sc=(st,{box=10,dir=[-6,9,7],i=2.6,hemi=.8,env=.7,fog,floor,fy=0,fr=.9,col,sh=1}={})=>{const s=F.scene(typeof st[0]=="string"?F.sky(...st.map((c,j)=>[j/(st.length-1),c])):F.sky(...st),env);if(fog)s.fog=new T.Fog(fog[0],fog[1],fog[2]);s.k=F.sun(s,...V3(...dir).normalize().multiplyScalar(box*1.6).toArray(),{box,i,hemi,col,sh});if(floor!=null){s.f=F.add(s,new T.PlaneGeometry(box*40,box*40),F.M(floor,0,fr),0,fy,0,-PI/2)}return s};
// go(scene,k,A,B): camera from A to B, each [x,y,z,view height,azimuth,elevation]
const go=(s,k,a,b=a,far=300)=>{F.look(...a.map((v,j)=>lerp(v,b[j],k)),.02,far);F.ren.render(s,F.cam)};
// play([[start,fn(t,k,e,tl)],...],over): shot 0 also plays after the last start (the loop) with tl<0
const play=(sh,over,fl="#eef4ff")=>F.run((t,tl)=>{let i=0;while(i<sh.length-1&&t>=sh[i+1][0])i++;const lp=sh[i][1]===0,q=lp?0:i,b=sh[q+1]?sh[q+1][0]:F.DUR;if(q==0)sh[0][1](t,ss(0,sh[1][0],tl),tl,tl);else sh[q][1](t,ss(sh[q][0],b,t),t-sh[q][0],tl);sh.slice(1).forEach(x=>F.flash(t,x[0],x[2]||fl,.22,.08));over&&over(t,tl)});
const cp=(r,l,a=12,b=24)=>new T.CapsuleGeometry(r,l,a,b),cyl=(a,b,h,n=40,o=false)=>new T.CylinderGeometry(a,b,h,n,1,o),box=(x,y,z)=>new T.BoxGeometry(x,y,z),sph=(r,a=40,b=28)=>new T.SphereGeometry(r,a,b),tor=(r,q,a=20,b=90)=>new T.TorusGeometry(r,q,a,b);
const glass=(col=0xffffff,o=.25,x={})=>new T.MeshPhysicalMaterial({color:col,transparent:true,opacity:o,roughness:.06,clearcoat:1,depthWrite:false,side:T.DoubleSide,...x}),lit=(col,g=1,x={})=>new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:g,roughness:.5,...x}),shiny=(col,x={})=>new T.MeshPhysicalMaterial({color:col,roughness:.3,clearcoat:.7,...x});
// group(parent,x,y,z)
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
// extruded outline: pts [[x,y],...], depth d
const slab=(pts,d,bv=.02)=>new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:3,curveSegments:24});
// roughened blob of radius 1
const rock=(seed=1,amp=.35,n=48)=>{const g=sph(1,n,Math.round(n*.7)),p=g.attributes.position,v=V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=1+amp*(L.fbm(v.x*1.7+seed*7+v.z,v.y*1.7+v.z*1.3+seed,4)-.5)*2;p.setXYZ(i,v.x*q,v.y*q,v.z*q)}g.computeVertexNormals();return g};
// straight-on 2D arrow
const arrow=(x0,y0,x1,y1,a,col="#ffd23f",w=12)=>{if(a<=0)return;const U=F.U,g=Math.atan2(y1-y0,x1-x0);U.line(x0,y0,x1,y1,col,w,a);for(const s of[-1,1])U.line(x1,y1,x1-38*Math.cos(g+s*.6),y1-38*Math.sin(g+s*.6),col,w,a)};
Object.assign(window,{T,F,PI,TAU,V3,R,sc,go,play,cp,cyl,box,sph,tor,glass,lit,shiny,grp,slab,rock,arrow},L,d1,d2,d3,d4,{jumper,eiffel,everest},{A:F.A,B:F.B,DUR:F.DUR,wd:F.wd,U:F.U,c:F.c,W:F.W,H:F.H,M:F.M,add:F.add,cv:F.cv,glow:F.glow,look:F.look,pj:F.pj,ren:F.ren,cam:F.cam,on:F.on,cnt:F.cnt,flash:F.flash,lab:F.lab,num:F.num,ntex:F.ntex,stars:F.stars,hot:F.hot,rim:F.rim,sky:F.sky});
// aim(globe,lat,lon,lon0): turn the globe so (lat,lon) faces the camera at az=el=0
const aim=(G,la,lo,o=0)=>{G.rotation.order="XYZ";G.rotation.y=-(lo+90)*PI/180+o;G.rotation.x=la*PI/180};
// text plate to stick on models
const plate=(tx,w=512,h=128,fg="#fff",bg=null,f=92)=>F.cv(w,h,(g)=>{g.clearRect(0,0,w,h);if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";g.font="900 "+f+"px Inter, sans-serif";g.fillText(tx,w/2,h/2+f*.05)});
Object.assign(window,{aim,plate});
// Q(i): like R(i) but well mixed, for clouds of particles (R leaves visible rows)
window.Q=i=>{let a=Math.imul(i+1,0x9E3779B1)^0x5bf03635;a=Math.imul(a^(a>>>16),0x85ebca6b);a=Math.imul(a^(a>>>13),0xc2b2ae35);a^=a>>>16;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};

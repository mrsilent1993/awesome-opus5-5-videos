// phim-bl.js: films whose picture is rendered in Blender. Draws frame jpgs from <film>/out/f/ under the HUD; out/pos.json holds label pixels per frame.
import{khung}from"./khung.js";
export async function phimBl(cuts,over){const F=await khung(null,{}),{DUR,c,U,W,H,YEL,on}=F,P=await(await fetch("out/pos.json")).json(),N=Math.round(DUR*30),fr=t=>Math.min(N-1,Math.max(0,Math.round(t*30)));let bg=null;
 const at=(t,n)=>{for(let k=0;k<4;k++){const p=P[fr(t)-k]||P[fr(t)+k];if(p&&p[n])return p[n]}return null};
 // label tied to a named point of the Blender scene: line (dx,dy) px away, big + small text
 const tag=(t,n,big,small,a,{dx=0,dy=-150,size=50,col="#fff"}={})=>{const q=a>0&&at(t,n);if(!q)return;const x=q[0]+dx,y=q[1]+dy,up=dy<0;U.line(q[0]+(dx?Math.sign(dx)*14:0),q[1]+(dx?0:Math.sign(dy)*14),x,y,YEL,5,a);const al=dx?(dx<0?"right":"left"):"center",x1=x+Math.sign(dx)*14,y1=dx?y+14:up?y-(small?size*.95+18:20):y+size;U.txt(big,x1,y1,size,{w:900,a,al,col});if(small)U.txt(small,x1,y1+size*.9,size*.74,{w:700,a,al,col:YEL})};
 F.run((t,tl)=>{if(bg)c.drawImage(bg,0,0,W,H);for(const[x,col]of cuts)F.flash(t,x,col||"#eef4ff",.22,.06);over(t,tl,{...F,tag,at})});
 const f=window.seekTo,img=i=>new Promise(r=>{const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=`out/f/${String(i).padStart(4,"0")}.jpg`});
 window.seekTo=async t=>{bg=await img(fr(t));if(!bg&&!window.NOBG)console.error("missing frame",fr(t));f(t)};return F}

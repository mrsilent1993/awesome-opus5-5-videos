// Ep 101: car engine. 4 cylinders at 3,000 rpm: 100 firings a second; each piston stops twice a turn = 100 a second; 90 mm stroke, peak about 50 km/h. Picture: Blender (canh.py).
import{phimBl}from"../_chung/phim-bl.js";import{ss,loadFilm}from"../_chung/lib.js";const{A}=await loadFilm(),[HO,HT,CO,ST,L0]=["how","hot","cool","stop","loop"].map(k=>A[k]-.2);
await phimBl([[HO],[HT,"#ffd9a0"],[CO],[ST],[L0]],(t,tl,{cnt,tag,at,on,num,wd})=>{
 cnt(t,wd("hook",5)-.1,HO,"EXPLOSIONS, 4 CYLINDERS",num(100*ss(wd("hook",5),wd("hook",8)+.2,t)),"a second","AT 3,000 RPM");
 tag(t,"p","PISTON","",on(t,wd("how",6)-.1,wd("how",9)-.1),{dx:-520,dy:-20});
 cnt(t,HT+.1,CO,"BURNING GAS",">"+num(2000*ss(HT+.1,wd("hot",4)+.3,t)),"°C",t>wd("hot",9)-.2?"ALUMINIUM MELTS AT 660 °C":"");
 tag(t,"w","WATER","",on(t,wd("cool",4)-.1,ST-.1),{dx:0,dy:-120,col:"#9fdcff"});tag(t,"o","OIL","",on(t,wd("cool",6)-.1,ST-.1),{dx:-90,dy:-120,col:"#ffd37a"});
 const v=at(t,"v")||0;cnt(t,ST+.1,L0,"PISTON SPEED",num(typeof v==="number"?v:v[0]),"km/h",t<wd("fast",0)?"STOPS 100 TIMES A SECOND":"SLOWED DOWN TO SHOW IT");
});

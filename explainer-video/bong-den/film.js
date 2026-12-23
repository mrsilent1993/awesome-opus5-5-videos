// Ep 103: light bulb. 60 W tungsten coil: 580 mm uncoiled, 0.046 mm thick, about 2,500 C, about 5% visible light. Centennial Light, Livermore: 1901. Picture: Blender (canh.py).
import{phimBl}from"../_chung/phim-bl.js";import{ss,loadFilm}from"../_chung/lib.js";const{A}=await loadFilm(),[HT,LO,AI,WA,OL,L0]=["hot","long","air","waste","old","loop"].map(k=>A[k]-.2);
await phimBl([[HT],[LO],[AI],[WA],[OL,"#ffcf90"],[L0]],(t,tl,{cnt,tag,on,num,wd})=>{const HR=wd("long",8)-.12,GA=wd("air",10)-.12;
 cnt(t,HT+.1,wd("hot",6)-.1,"THE WIRE","~"+num(2500*ss(HT+.1,wd("hot",4)+.4,t)),"°C","");cnt(t,wd("hot",6)-.1,LO,"THE SUN'S FACE","~5,500","°C","");tag(t,"wire","WIRE","~2,500 °C",on(t,wd("hot",8),LO-.1)*(t<LO?1:0),{dx:0,dy:-140});
 cnt(t,LO+.1,HR,"THE WIRE, UNCOILED",num(58*ss(wd("long",0)+.15,wd("long",5)+.2,t)),"cm","");
 if(t>=HR){cnt(t,HR+.05,AI,"THICKNESS","0.046","mm","A HAIR IS ABOUT 0.07 MM");tag(t,"hair","HAIR","",on(t,HR+.1,AI-.05),{dx:0,dy:-90});tag(t,"wire","WIRE","",on(t,HR+.25,AI-.05),{dx:0,dy:-90})}
 cnt(t,wd("air",1)-.1,GA,"LET AIR IN",t<wd("air",7)+.1?"AIR":"BURNT","",t<wd("air",7)+.1?"":"IN SECONDS");tag(t,"g","ARGON","a lazy gas",on(t,wd("air",15),WA-.1),{dx:0,dy:-190,col:"#d3c4ff"});
 cnt(t,WA+.1,wd("waste",7)-.1,"WASTED POWER","MOST","of it","");cnt(t,wd("waste",7)-.1,OL,"VISIBLE LIGHT","~"+num(5*ss(wd("waste",7),wd("waste",10),t)),"%",t>wd("waste",13)-.1?"THE REST IS HEAT":"");
 cnt(t,OL+.1,L0,"GLOWING SINCE",String(Math.round(2026-125*ss(wd("old",5),wd("old",9),t))),"","LIVERMORE, CALIFORNIA");
});

// Ep 100: quartz watch. 32,768 Hz = 2^15; about +-15 s a month = half a second a day. Picture: Blender (canh.py).
import{phimBl}from"../_chung/phim-bl.js";import{ss,lerp,loadFilm}from"../_chung/lib.js";const{A}=await loadFilm(),[BU,HA,GE,ER,OL,L0]=["buzz","half","gear","err","old","loop"].map(k=>A[k]-.2);
await phimBl([[BU],[HA],[GE],[ER],[OL],[L0]],(t,tl,{cnt,tag,on,num,wd})=>{
 tag(t,"fork","TUNING FORK","",on(t,wd("hook",5),BU-.05),{dx:0,dy:190,pill:1});
 cnt(t,BU+.1,HA,"IT SHAKES",num(32768*ss(BU+.1,wd("buzz",5)+.5,t)),"per second","");tag(t,"t","QUARTZ","",on(t,wd("buzz",4),HA-.1),{dx:80,dy:90,pill:1});
 const h=wd("half",4),k=Math.min(15,Math.max(0,Math.floor((t-h)/((wd("half",13)-h)/15))));cnt(t,HA+.1,GE,k?`HALVED ${k} TIMES`:"THE CHIP COUNTS",num(32768/2**k),k==15?"tick a second":"a second","");
 tag(t,"motor","MOTOR","",on(t,wd("gear",4),wd("gear",8)),{dx:-140,dy:-200,pill:1});tag(t,"gears","GEARS","",on(t,wd("gear",9)-.1,wd("gear",13)),{dx:0,dy:-170,pill:1});tag(t,"hands","HANDS","",on(t,wd("gear",15)-.1,ER-.05),{dx:0,dy:-170,ax:-170,ay:60,pill:1});
 cnt(t,ER+.1,OL,"IT DRIFTS","~"+(.5*ss(wd("err",4),wd("err",9),t)).toFixed(1),"seconds a day","");
 tag(t,"x","QUARTZ","like beach sand",on(t,wd("old",4),wd("old",7)),{dx:0,dy:-120,pill:1});
});

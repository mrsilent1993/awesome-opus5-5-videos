// Ep 102: pin tumbler lock. 5 pins x 10 depths = 10^5 combinations at most (theory). Oldest find about 4,000 years. Picture: Blender (canh.py).
import{phimBl}from"../_chung/phim-bl.js";import{ss,loadFilm}from"../_chung/lib.js";const{A}=await loadFilm(),[PI_,NU,OL,L0]=["pins","num","old","loop"].map(k=>A[k]-.2);
await phimBl([[PI_],[NU],[OL,"#ffe2b0"],[L0]],(t,tl,{cnt,tag,on,num,wd})=>{
 cnt(t,wd("pins",3)-.1,wd("block",0)-.1,"INSIDE THE LOCK",String(Math.max(1,Math.round(5*ss(wd("pins",3),wd("pins",6)+.2,t)))),"pins",t>wd("pins",10)-.2?"EACH ONE CUT IN TWO":"");
 cnt(t,wd("block",0)-.1,wd("key",0)-.1,"NO KEY","LOCKED","","");
 cnt(t,wd("key",0)-.1,wd("wrong",0)-.1,t<wd("key",12)?"RIGHT KEY":"ALL FIVE CUTS IN LINE",t<wd("key",12)?"LIFTING":"OPEN","","");
 cnt(t,wd("wrong",0)-.1,NU,"ONE PIN TOO HIGH","<0.5","mm","STILL LOCKED");
 cnt(t,NU+.1,OL,"5 PINS, 10 HEIGHTS",num(10**(5*ss(wd("num",2)-.2,wd("num",8)+.4,t))),"keys","AT MOST, IN THEORY");
 cnt(t,OL+.1,L0,"THE IDEA IS","~"+num(4000*ss(OL+.1,wd("old",6),t)),"years old","WOODEN PIN LOCK");
});

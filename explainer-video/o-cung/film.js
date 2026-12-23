// Ep 104: hard disk. Head about 5 nm above the platter; hair about 75 um = 15,000x; 7,200 rpm = 120 a second; 95 mm platter edge = 129 km/h. Picture: Blender (canh.py).
import{phimBl}from"../_chung/phim-bl.js";import{ss,loadFilm}from"../_chung/lib.js";const{A}=await loadFilm(),[GP,FI,FA,BI,CR,L0]=["gap","fing","fast","bit","crash","loop"].map(k=>A[k]-.2);
await phimBl([[GP],[FI],[FA],[BI],[CR],[L0]],(t,tl,{cnt,tag,on,num,wd})=>{
 cnt(t,GP+.1,wd("gap",6)-.1,"FLYING HEIGHT","~"+num(5*ss(GP+.1,wd("gap",4),t)),"nanometres","");tag(t,"arm","ARM TIP","",on(t,GP+.3,wd("gap",6)-.1),{dx:0,dy:-120});
 cnt(t,wd("gap",6)-.1,FI,"A HAIR IS","~"+num(15000*ss(wd("gap",8),wd("gap",10),t))+"×","thicker","NOT TO SCALE");tag(t,"hair","HAIR","",on(t,wd("gap",8),FI-.1),{dx:0,dy:150});
 tag(t,"ridge","FINGERPRINT","not to scale",on(t,wd("fing",2),FA-.1),{dx:0,dy:-130});
 cnt(t,FA+.1,wd("fast",9)-.1,"THE DISK SPINS",num(120*ss(FA+.1,wd("fast",6),t)),"times a second","SLOWED DOWN TO SHOW IT");cnt(t,wd("fast",9)-.1,BI,"SPEED AT THE EDGE","~"+num(130*ss(wd("fast",9),wd("fast",14),t)),"km/h","");
 cnt(t,wd("bit",11)-.2,CR,"TINY MAGNETS","TRILLIONS","","EACH ONE IS A 1 OR A 0");
 cnt(t,wd("crash",4),L0,"HEAD CRASH","DATA LOST","","");
});

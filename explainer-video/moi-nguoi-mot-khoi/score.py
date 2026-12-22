# C major. One note becomes a crowd: a single piano C (you), then pizzicato, then everyone, each cube one octave wider; empty space seen from orbit, and the one note comes back.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Everyone in one cube","C",144,[("hook",15),("you",13),("hundred",16),("million",9),("billion",11),("all",18),("burj",10),("earth",11),("loop",8)])
s.v("PNO","piano",1,["!f! [C,G,]3 GEG c3 GEG c3","!mp! z4 c3 z3 c3","!mp! z4 c2 e2 g2 e2 c2 e2","!mf! C,G,C EGc eg c'","!mf! F,CF Acf acf c'2","!f! [C,,C,]4 cegc' !mp! gece !f! [G,,G,]4 z2","!mf! [A,,A,]4 cea c'e'z","!pp! z4 g'2 z5","!mp! z2 c3 z3"],"melody")
s.v("PZ","pizz",1.4,["!mf! C2 G,2 C2 G,2 C2 G,2 C2 G,","z13","!mp! C2 G,2 E2 G,2 C2 G,2 E2 G,2","!mf! C2 G,2 C2 G,2 C","F,2 C2 F,2 C2 F,2 C","!f! C2 G,2 C2 G,2 C2 G,2 G,2 D2 G,2","!mf! A,2 E2 A,2 E2 A,2",None,None])
s.v("STC","stacc",.7,["!mp! CEGE CEGE CEGE CEG","z13","!p! CEGE CEGE CEGE CEGE","!mf! CEGc GEGc G","!mf! !crescendo(! FAcf cAcf cAc !crescendo)!","!f! CEGc GEGc GEGc GBdg dB","!mf! !crescendo(! Acea ecea ec !crescendo)!",None,None])
s.v("VLN","violins",.8,["!mf! e6 g6 e3",None,"!p! !crescendo(! g8 e8 !crescendo)!","!mf! g6 e3","a6 c'5","!f! [ee']6 [cc']6 [dd']6","[cc']5 [ee']5","!pp! [gg']11","!pp! g8"],"melody")
s.v("STR","strings",.7,["!mp! [CEG]15","!pp! [CG]13","!p! [CEG]16","!mp! [CEG]9","!mf! [FAc]11","!f! [CEGc]12 [G,DGB]6","[A,CEA]10","!pp! [CGd]11","!pp! [CG]8"])
s.v("BAS","basses",.9,["!mf! C,,8 C,,7",None,"!p! C,16","!mf! C,,9","F,,11","!f! C,,12 G,,6","A,,10","!pp! C,,11","!pp! C,8"])
s.v("HRN","horn",.6,[None,None,None,"!mp! [CG]9","!mf! [CF]11","!f! [G,E]6 [CG]6 [DG]6","!mf! [EA]10",None,None])
s.v("TK","drums kit=cinematic",.13,["!mf! C,,4 z4 C,,4 z3",None,None,"!mf! C,,4 z5","C,,4 z4 !p! C,,C,,C,,","!f! C,,4 z4 C,,2 z2 C,,4 C,,2","!mf! C,,4 z6",None,None])
s.v("GLK","glock",.5,[None,"!p! z7 c''3 z3",None,None,None,"!mf! z4 g''2 e''2 z10",None,"!pp! z c'''2 z3 g''2 z3","!p! z2 c''3 z3"])
s.save("moi-nguoi-mot-khoi")

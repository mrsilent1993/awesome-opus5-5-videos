# E minor, 112: a harp that steps off the top of a phrase and drifts down for as long as it takes; the basses do not arrive until the ground does.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Twelve minutes down","Em",112,[("hook",10),("mir",11),("high",17),("grav",13),("ten",12),("min",9),("fast",21),("loop",7)])
s.v("HRP","harp",1.1,["!mf! e'2 b2 g2 e2 B2","!mp! E,B,EG B4 F3","!mf! C,G,CE GEcG A,EAc eAce f","!mp! E,2B,2 E4 z5","!mp! b3 a3 g3 f3","!mp! e'd'b agf edB","!mf! E,B,EG BGEB, C,G,CE GEC z6","!mf! e'2 b2 g3"])
s.v("GLK","glock",.55,["!mf! z2 b''2 z2 e'''4","!mp! g''2 f''2 e''2 b''5","!mf! z8 e'''2 z2 b''5",None,"!mp! z e''2 z e''2 z e''2 z e''2","!mp! z b'' z a'' z g'' z f'' z",None,"!mf! e'''2 b''2 e''3"],"melody")
s.v("STR","strings",.85,["!mp! !crescendo(! [E,G,B,]10 !crescendo)!","!mp! [C,E,G,]6 [D,F,B,]5","!mf! [C,E,G,]8 [A,,C,E,]4 [B,,D,F,]5","!mp! [E,G,B,]8 [D,F,B,]5","!p! [C,E,G,]6 [B,,D,F,]6","!mp! !crescendo(! [A,,C,E,]4 [B,,D,F,]5 !crescendo)!","!mf! !crescendo(! [E,G,B,]8 [C,E,G,]7 !crescendo)! !mp! [B,,D,F,]6","!mp! [E,G,B,]7"])
s.v("CEL","celli",1,["!mf! z4 E3 F3","!mf! G4 F2 E5","!mf! E4 G4 A4 B4 F","!mf! B,6 z2 D5",None,"!mf! E2 D2 C2 B,3","!f! E4 F2 G2 A3 B4 !mp! F3 D3","!mf! E7"],"melody")
s.v("HRN","horns",.75,[None,None,"!mp! z4 E,4 A,4 B,4 z",None,None,None,"!mf! E,8 C,7 z6",None])
s.v("BAS","basses",1.1,["!mp! E,,10",None,"!mf! C,,8 A,,,4 B,,,5",None,None,None,"!mf! z15 !f! E,,6","!mp! E,,7"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z6",None,"!mf! C,,4z4C,,4z5",None,None,None,"z15 !f! C,,4z2","!mp! C,,4z3"])
s.save("verona-rupes")

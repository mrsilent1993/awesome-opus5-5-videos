# G minor to G major, brass and drums, a march uphill. The theme climbs one step at a time; at the walk it turns into a plucked stroll; the cliff brings the drums back.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Twenty-two kilometres of volcano","Gm",124,[("hook",14),("ev",11),("ol",10),("two",12),("wide",17),("slope",19),("edge",20),("loop",13)])
s.v("HRN","horn",1.0,["!f! G3 B d4 c4 B2","!mp! B4 A4 G3","!f! d6 g4","!mf! f4 e4 d4","!mf! B6 c6 d5","z19","!f! G4 B4 d4 g8","!f! G3 B d4 c3 B2"],"melody")
s.v("STR","strings",.8,["!mf! [G,B,D]8 [E,G,C]6","!mp! [E,G,B,]4 [F,A,C]7","!mf! !crescendo(! [G,B,D]10 !crescendo)!","!mf! [B,DF]4 [CEG]4 [D^FA]4","!mf! [E,G,B,]6 [CEG]6 [F,A,D]5","!pp! [G,=B,D]10 [CEG]9","!mf! !crescendo(! [E,G,B,]8 !crescendo)! !f! [G,B,D]12","!mf! [G,B,D]8 [E,G,C]5"])
s.v("STC","stacc",.75,["!mf! GBdB GBdB cecB cB","!p! EGBG FAcA FAc","!mf! !crescendo(! GBdg dBdg bd' !crescendo)!","!mf! fdBd ecGc d^fad","!mf! GBeB GBce gece dfaf d","z19","!mf! z8 GBdg GBdg GBdg","!mf! GBdB GBdB cecB c"])
s.v("PZ","pizz",1.5,[None,None,None,None,None,"!mf! G,2D2=B,2D2 G,2D2 C2G2E2 C",None,None])
s.v("MAR","marimba",1.0,[None,None,None,None,None,"!mf! g2=b d'2=b g2 d2 =Bdg c2e g2e",None,None],"melody")
s.v("BAS","basses",1.05,["!f! G,,4 G,,4 C,4 C,2","!mp! E,,4 F,,7","!f! G,,4 G,,4 G,,2","!mf! B,,,4 C,,4 D,,4","!mf! E,,6 C,,6 D,,5",None,"!mf! E,,8 !f! G,,4 G,,4 G,,4","!f! G,,4 G,,4 C,4 C,"])
s.v("TK","drums kit=cinematic",.14,["!f! C,,3 C,, C,,4 C,,3 C,, C,,2","!mp! C,,4 z4 C,,3","!f! C,,3 C,, C,,4 C,,2","!f! C,,4 C,,4 C,,2C,,2","!ff! C,,6 !mf! C,,6 C,,5",None,"!mp! C,,2C,,2C,,2C,,2 !ff! C,,4 !f! C,,3 C,, C,,4","!f! C,,3 C,, C,,4 C,,3 C,, C,,"])
s.save("olympus-mons")

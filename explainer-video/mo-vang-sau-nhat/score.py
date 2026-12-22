# D minor. The shaft: basses walk down a step at every depth, a pick-axe figure in staccato and marimba; ice is glockenspiel; the gold is the only major chord.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("How far down for gold","Dm",138,[("hook",11),("burj",21),("canyon",14),("deep",19),("heat",12),("ice",17),("ride",11),("gold",16),("loop",7)])
s.v("BAS","basses",1,["!f! D,,6 D,,5","!mf! D,,7 C,,7 B,,,7","!mf! A,,,7 G,,,7","!f! F,,8 E,,4 D,,7","!mf! D,,12","!mp! B,,,8 F,,9","!mf! G,,6 A,,5","!p! D,,8 G,,8","!mf! A,,7"])
s.v("STC","stacc",.75,["!mf! DFAF DFAF DFA","!p! !crescendo(! DFAF DFAF CEGE CEGE B,DFD B !crescendo)!","!mf! A,CEC A,CEC G,B,DB, GB","!f! z4 z4 z4 z4 z3","!p! DFAF DFAF DFAF",None,"!mf! GBdB GB Aceca",None,"!mf! Aceg aec'"])
s.v("MAR","marimba",1.1,["!mf! D2 A,2 D2 A,2 D3","!mp! D2 A,2 D2 A, C2 G,2 C2 G, B,2 F,2 B,2 F,","A,2 E,2 A,2 E, G,2 D,2 G,2 D,",None,"!mp! D3 D3 D3 D3","z17","!mf! G2 D2 G2 A2 E2 A",None,"!mf! A2 E2 A2 A"])
s.v("STR","strings",.8,["!mf! [DFA]11","!mp! !crescendo(! [DFA]7 [CEG]7 [B,DF]7 !crescendo)!","!mf! [A,CE]7 [G,B,D]7","!f! [F,A,C]8 [E,A,^C]4 [D,A,D]7","!p! [A,DF]12","!mp! [B,DF]8 [A,CF]9","!mf! [G,B,D]6 [A,^CE]5","!mp! !crescendo(! [DFA]8 !crescendo)! !mf! [G,B,D]4 [D^FA]4","!mf! [A,^CE]7"])
s.v("VLA","violas",.9,["!mf! A4 F4 D3","!mp! A7 G7 F7","!mf! E7 D7","!f! C8 ^C4 D7","!mp! F3 E3 F3 D3","!p! F8 A9","!mf! B6 ^c5","!p! A8 B4 ^F4","!mf! E7"],"melody")
s.v("HRN","horn",.7,["z11","z14 !mp! F7","!mf! E7 D7","!f! [CF]8 [^CE]4 [A,D]7",None,None,"!mp! D6 E5",None,None])
s.v("TRM","trem",.55,[None,None,None,"z12 !mf! [DA]7","!mp! !crescendo(! [DF]6 [EG]6 !crescendo)!",None,None,"!pp! [df]8 z8",None])
s.v("GLK","glock",.6,[None,None,None,None,None,"!mp! z4 f''d''b'f' d''b'f'd' c''a'f'c' f'","z11","z11 !mf! d''^f''a''d'''z",None])
s.v("HRP","harp",1.4,[None,None,None,None,None,"!mp! B,DFB dfbd' A,CFA cfac'z",None,"!p! D2A2d2f2 !mf! GBdg ^fad'z","z7"])
s.v("TK","drums kit=cinematic",.14,["!f! D,,4 z4 D,,3","!p! C,,4 z3 C,,4 z3 C,,4 z3","!mf! C,,4 z3 C,,4 z3","!ff! C,,4 z8 !f! C,,4 z3","!p! C,,2z C,,2z C,,2z C,,2z",None,"!mf! C,,2C,,2C,,2C,,2C,,3",None,"!mf! C,,2C,,2C,,3"])
s.save("mo-vang-sau-nhat")

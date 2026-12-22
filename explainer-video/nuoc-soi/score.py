# G major, a dry little laboratory waltz-march: pizzicato and marimba do the walking, solo violin asks, the harp answers. It goes up a step at each stop (G A B C) and stops dead when the glass comes down.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Thirty-seven degrees","G",148,[("hook",19),("sea",15),("everest",12),("conc",11),("line",21),("body",18),("blood",16),("name",17),("loop",15)])
s.v("PZ","pizz",1.5,["!mf! G,2 z D BD G,2 z D BD G,2 z D BD G,","!mf! G,2 [B,D]2 D,2 [B,D]2 G,2 [B,D]2 D,2 z","A,2 [CE]2 E,2 [CE]2 A,2 [CE]2","B,2 [D^F]2 ^F,2 [D^F]2 B,2 z","!f! C2 [EG]2 G,2 [EG]2 C2 [EG]2 G,2 [EG]2 C2 [EG]2 C","!mp! E,2 B,2 E2 B,2 E,2 B,2 E2 B,2 E,2","A,2 E2 C2 E2 A,2 E2 C2 E2","!mf! D,2 [A,C]2 A,,2 [A,C]2 D,2 [A,C]2 A,,2 [A,C]2 z","!f! G,2 z6 !p! D2 z2 !mf! D^FA"])
s.v("MAR","marimba",.9,["!mp! z6 B2dB2d e2d BAG z","!p! z4 gfg z4 dcd z","!p! z4 aga z2 e2 z","z4 b^ab z4","!mf! c'gec' gec'g ec'ge c'gec' gec'ge","!p! z8 e^def z6","!p! z2 a2 z2 c'2 z2 a2 z2 e2","!mf! z4 ^fgf z4 c'bc' z3","!mp! z8 z7"])
s.v("SOL","violin",1.3,["!mp! z6 z6 z7","z15","z12","z11","!mf! e'6 d'3 c'6 g6","!mp! b6 g4 e8","!p! c'8 a8","!mp! z5 !mf! ^f3 a3 c'3 b3","z15"],"melody")
s.v("HRP","harp",1.4,["!mf! z12 GBdgbd' z","!mp! z15","z12","z11","!f! CEGceg c'2 z13","!mp! E,B,EG z14","!mp! z8 A,CEA ce a2","z17","!f! g'd'bgdBGD z7"])
s.v("STR","strings",.6,["!p! [G,B,D]12 [G,B,D]7","!pp! [G,B,D]15","!p! [A,CE]12","[B,D^F]11","!mf! !crescendo(! [CEG]12 [CEGc]9 !crescendo)!","!p! [E,G,B,]18","[A,CE]16","!mp! [D^FA]8 [CD^FA]9","!p! [G,B,D]4 z7 !crescendo(! [CD^F]4 !crescendo)!"])
s.v("BAS","basses",.8,["!mp! G,,12 G,,7",None,"!p! A,,12","B,,11","!mf! C,12 C,9","!p! E,,18","A,,16","!mp! D,,17","!mf! G,,4 z7 D,,4"])
s.v("GLK","glock",.5,[None,"!mp! z13 d''2","z10 e''2","z9 ^f''2","!mf! z4 g''4 z13",None,None,"z15 !mp! d''2","!mf! z3 d''2 z10"])
s.save("nuoc-soi")

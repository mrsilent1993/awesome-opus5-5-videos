# F major, playful: marimba and pizzicato sink by octaves with the cup, the harmony tightens, then the tune comes back on the glockenspiel at half its size.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("A very small cup","F",130,[("hook",14),("air",13),("one",20),("two",16),("five",14),("shape",18),("back",10),("loop",8)])
s.v("MAR","marimba",1.1,["!mf! c'2 a f a2 c'2 f2 g a g2","!mp! c'2a2g2f2 c3 z2","!mp! A2 F C F2 A2 G2 E C E2 G2 F2 D2","!mp! D2 A, F, A,2 D2 C2 G, E, G,2 C2",None,"!mp! F2 C2 A,2 C2 F2 C2 A,2 G,4","!mf! c'2 a f a2 c'2 f2","!mf! g a g e f4"],"melody")
s.v("PZ","pizz",1.5,["!mf! F,2 C2 F2 C2 B,2 D2 C2","F,2C2 E,2C2 D,2C z2","F,2 z C, F,2 z2 E,2 z C, E,2 z2 D,2 z2","!mp! D,2 z4 D,2 C,2 z4 C,2","!mf! B,,2 z4 B,,2 z6","!mp! F,2 z2 F,2 z2 D,2 z2 D,2 z4","!mf! F,2 C2 F2 C2 A,2","B,2 C2 F,4"])
s.v("BAS","basses",1.0,[None,None,"!mp! F,,8 E,,8 D,,4","!mf! D,,8 C,,8","!f! B,,,8 A,,,6","!mf! F,,8 D,,4 C,,6",None,None])
s.v("STR","strings",.75,[None,"!pp! [F,A,C]6 [G,B,D]7","!p! [F,A,C]8 [E,G,C]8 [D,F,A,]4","!mp! !crescendo(! [D,F,A,]8 [C,E,G,]8 !crescendo)!","!mf! [B,,D,F,]8 [A,,^C,E,]6","!mp! [F,A,C]8 [D,F,A,]4 [C,E,G,]6","!mp! [F,A,C]10","!mp! [G,B,D]2 [G,CE]2 [F,A,C]4"])
s.v("GLK","glock",.6,[None,"!p! z8 c'' e'' g'' c''' z","z20",None,None,None,"!mf! z4 c''2 a'' f'' a''2","!mf! g'' a'' g'' e'' f''4"])
s.v("CEL","celli",.85,[None,None,None,"!mp! F,4 A,4 G,4 E,4","!mf! D,4 F,4 E,6","!mp! A,4 C4 F,4 E,6",None,None])
s.v("TK","drums kit=cinematic",.12,[None,None,"!mf! C,,4 z12 C,,4","!mf! C,,4 z4 C,,4 z4","!f! C,,4 z4 C,,4 z2","!mp! C,,2z2C,,2z2C,,2z2C,,2z4",None,"!mp! z4 C,,4"])
s.save("coc-xop")

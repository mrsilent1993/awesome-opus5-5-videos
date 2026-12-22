# E minor, 139: a cold open fifth, celesta drops, and four piled-up steps for the four towers of ice. Celli stay low and patient; the water jumps on the harp.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Under four kilometres of ice","C#m",139,[("hook",17),("ant",14),("ice",20),("lake",18),("size",12),("why",22),("hole",24),("loop",13)])
s.v("GLK","glock",.55,["!mp! z4 g''4 z2 c'''4 z3","!mp! e''2 g''2 c'''2 b''2 g''6","!mp! z4 e''2 z2 z4 g''2 z2 c'''4","!mp! z8 b''2 g''2 e''6","!mp! c''2 e''2 g''2 b''6",None,"!mp! z14 c'''' g''' e''' c''' g'' e'' c''4","!mp! g''4 c'''4 b''5"])
s.v("HRP","harp",1.05,["!mp! C,4 G,4 C4 E5","!mf! C,2G,2 C2E2 G2E2 C2","!mf! C,G,CE GECG, A,,E,A,C ECA,E, F,,C,F,A,","!mp! A,CFA c4 G,B,DG B6","!mf! C2E2 G2c2 e2g2","!mp! A,2z2 E2z2 F,2z2 C2z2 G,2z2 D2","!mp! C,2z2 G,2z2 C2z2 G,2 !f! CEGc egc'e' g'2","!mp! C,4 G,4 C5"])
s.v("CEL","celli",1.05,["!mp! C,8 G,,9","!mp! C,4 E,4 G,6","!mf! C,4 B,,4 A,,4 G,,4 F,,4","!mf! F,,8 G,,4 C,6","!mp! C,4 G,4 E,4","!mf! A,,4 A,,4 F,,4 F,,4 G,,4 G,,2","!mf! C,2C,2C,2C,2 A,,2A,,2A,,2 G,,2 C,2C,2C,2C,2","!mp! C,8 G,,5"],"melody")
s.v("PZ","pizz",1.3,[None,"!mp! C,2z2 G,2z2 C,2z4","!mf! C,2z2 C,2z2 A,,2z2 A,,2z2 F,,4",None,"!mp! C,2z2G,2z2E,2z2","!mf! A,,2A,,2 A,,2A,,2 F,,2F,,2 F,,2F,,2 G,,2G,,2 G,,2","!mp! C,z C,z C,z C,z A,,z A,,z A,,z G,,z C,2z2C,2z2",None])
s.v("STR","strings",.8,["!mp! [C,G,D]8 [C,G,E]9","!mp! [C,E,G,]8 [B,,E,G,]6","!mp! !crescendo(! [C,E,G,]8 [A,,C,E,]8 [F,,A,,C,]4 !crescendo)!","!mf! [F,A,C]8 [G,B,D]4 [E,G,C]6","!mp! [C,E,G,]8 [E,G,B,]4","!mp! [A,,C,E,]8 [F,,A,,C,]8 [G,,B,,D,]6","!mp! [C,E,G,]8 [A,,C,E,]6 !mf! [C,G,E]10","!mp! [C,G,D]8 [C,G,D]5"])
s.v("BAS","basses",1.0,["!mp! C,,8 C,,9",None,"!mf! C,,8 A,,,8 F,,,4","!mf! F,,,8 G,,,4 C,,6",None,"!mf! A,,,8 F,,,8 G,,,6","!mp! C,,8 A,,,6 C,,10","!mp! C,,13"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z13",None,"!mf! C,,4z4C,,4z4C,,2C,,2","!mf! C,,4z14",None,"!mf! z4C,,4z4C,,4z4C,,2","!mp! z14 !f! C,,4 z6","!mp! C,,4z9"])
s.save("ho-vostok")

# B minor, 133: a descending line that never finds the floor; harp drips, celli walk down, then the flood is drums and low brass racing upward.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("The way down","Bm",133,[("hook",13),("ent",13),("eif",14),("burj",10),("camp",16),("bot",20),("flood",20),("loop",9)])
s.v("HRP","harp",1.05,["!mf! f'2d'2b2f2 d2B3","!mp! e'2c'2a2e2 c2A3","!mp! d'2b2g2d2 B2G2D2","!mp! c'2a2f2c2 A2","!mp! b4 f'4 d'4 a4","!mp! g'2e'2 b2g2 f'2c'2 a2f2 e'2 b2","!mp! z12 z8","!mf! b2 d'2 f'2 b'3"])
s.v("CEL","celli",1.05,["!mf! B,4 A,4 F,5","!mf! A,4 G,4 E,5","!mf! G,4 F,4 D,6","!mf! F,4 E,4 C,2","!p! B,8 A,8","!mf! E,4 D,4 C,4 B,,8","!f! B,,2B,,2D,2B,,2 F,2B,,2A,2F,2 B,2F,2","!mp! B,4 F,5"])
s.v("PZ","pizz",1.3,["!mp! B,,2z2 F,2z2 B,,2z3","!mp! A,,2z2 E,2z2 A,,2z3","!mp! G,,2z2 D,2z2 G,,2z4","!mp! F,,2z2 C,2z2 F,,2",None,"!mp! E,,2z2 B,,2z2 F,,2z2 C,2z2 B,,2z2","!mf! B,,B,,B,,B,, B,,B,,B,,B,, D,D,D,D, D,D,D,D, F,F,F,F,","!mp! B,,2z7"])
s.v("STR","strings",.8,["!mp! [D,F,B,]8 [C,F,A,]5","!mp! [C,E,A,]8 [B,,E,G,]5","!mp! [B,,D,G,]8 [A,,D,F,]6","!mp! [A,,C,F,]8 [A,,C,E,]2","!p! [B,,D,F,]8 [A,,D,F,]8","!mp! !crescendo(! [B,,E,G,]8 [A,,C,F,]8 [B,,D,F,]4 !crescendo)!","!f! [B,,D,F,]8 [B,,D,G,]8 [C,E,^A,]4","!mp! [D,F,B,]9"])
s.v("HN","horns",.8,[None,None,None,None,None,"!mp! z8 F,8 B,,4","!f! B,4 D4 !crescendo(! F4 G4 ^A4 !crescendo)!","!mp! B4 F5"],"melody")
s.v("BAS","basses",1.0,["!mp! B,,,8 F,,,5","!mp! A,,,8 E,,5","!mp! G,,,8 D,,6","!mp! F,,,10",None,"!mf! E,,8 F,,8 B,,,4","!f! B,,,8 G,,,8 F,,,4","!mp! B,,,9"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z9",None,"!mp! C,,4z10","!mp! C,,4z6",None,"!mp! C,,4z12C,,4","!f! C,,2C,,2z2C,,2 C,,2C,,2z2C,,2 C,,2C,,2","!mp! C,,4z5"])
s.save("hang-sau-nhat")

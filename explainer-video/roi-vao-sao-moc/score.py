# C minor, 131: a leap (rising fifth) that never lands. Bright harp in the clouds, then everything sinks an octave each scene; the last chord is left open.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Nowhere to land","Cm",131,[("hook",11),("cloud",13),("probe",19),("heat",24),("deep",26),("metal",13),("loop",9)])
s.v("HN","horns",.9,["!mf! C2 G6 F3",None,None,"!mp! z12 G,4 A,4 B,4","!mf! C4 D4 E4 F4 !crescendo(! G4 A4 B2 !crescendo)!","!f! c8 B5","!mf! C2 G7"],"melody")
s.v("HRP","harp",1.05,["!mf! C,2G,2 C2E2 G3","!mf! cGEC BGEB, AFC A,2","!mp! c2G2E2C2 B2G2D2B,2 A3","!mp! G,2D2 F,2C2 E,2B,2 D,2A,2 E,2G,2 B,2D2",None,None,"!mf! C,2G,2 C2E2 G"])
s.v("FL","glock",.5,["!mp! z8 g''3","!mp! z4 e'''2 z2 d'''2 z3","!mp! z2 g''z g''z g''z g''z g''z g''z g''z g''z z",None,None,"!mp! z2 b''z b''z b''z b''z b''z z","!mp! z4 g''5"])
s.v("STR","strings",.85,["!mp! [C,E,G,]8 [D,F,B,]3","!mf! [C,E,G,]4 [B,,E,G,]4 [A,,C,F,]5","!mp! [C,E,G,]8 [B,,D,G,]8 [A,,C,F,]3","!mf! [B,,D,G,]8 [A,,C,F,]8 [G,,B,,E,]8","!f! !crescendo(! [C,E,G,]8 [A,,C,F,]8 [B,,D,F,]8 [=B,,D,G,]2 !crescendo)!","!mf! [C,E,G,]8 [B,,E,G,]5","!mp! [C,G,D]9"])
s.v("CEL","celli",1.05,["!mf! C,2G,2C2G,2 B,3",None,"!mf! C,C,G,,C, C,C,G,,C, B,,B,,G,,B,, B,,B,,G,,B,, A,,A,,A,,","!mf! G,,2G,,2 F,,2F,,2 F,,2F,,2 E,,2E,,2 E,,2E,,2 D,,2D,,2","!f! C,C,C,C, C,C,C,C, A,,A,,A,,A,, A,,A,,A,,A,, B,,B,,B,,B,, B,,B,,B,,B,, =B,,B,,","!mf! C,,8 B,,,5","!mp! C,,9"])
s.v("BAS","basses",1.05,["!mp! C,,8 B,,,3","!mp! z8 F,,5","!mp! C,,8 B,,,8 A,,,3","!mf! G,,,8 F,,,8 E,,,8","!f! C,,8 A,,,8 B,,,8 =B,,,2","!f! C,,8 B,,,5","!mp! C,,9"])
s.v("TK","drums kit=cinematic",.13,["!mf! C,,4z7",None,"!mp! z16 z3","!mf! C,,4z4C,,4z4C,,4z4","!f! C,,4z2C,,2C,,4z2C,,2 C,,2C,,2C,,2C,,2 C,,2","!mf! C,,4z4C,,4z","!mp! C,,4z5"])
s.save("roi-vao-sao-moc")

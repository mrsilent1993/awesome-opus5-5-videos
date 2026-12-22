# E dorian, a walking bass going down floor by floor: pizzicato and marimba near the street, the band thins out and gets lower with depth, then the water runs back up the harp.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Under the street","Em",116,[("hook",8),("cable",10),("gas",8),("steam",11),("metro",5),("deep",19),("tunnel",13),("why",12),("loop",7)])
s.v("PZ","pizz",1.6,["!mf! E2 G A2 B^c B","!mf! E,2 G,A, B,2 D E^FG","D,2 ^F,A, D2 ^F A","^C,2 E,G, ^C2 EG ^c B A","!f! B,D^FAB",None,None,None,"!mf! E,2 G,A, B,2 E"],"melody")
s.v("MAR","marimba",1.0,["!mp! [EB]3 [EB]3 [EA]2","!mp! z2 [GB]z [GB]z z[Gd] z[Gd]","z2 [^FA]z [^FA]z z[^Fd]","z2 [EG]z [EG]z [G^c]z [G^c]2 z","!mf! [B^d][B^d]z[Ba][Ba]",None,None,None,"!mp! z2 [GB]z [GB]z [Ge]"])
s.v("BAS","basses",1.0,["!mp! E,,8","!mf! E,,3 E,, E,,4 E,,2","D,,3 D,, D,,4","^C,,3 ^C,, ^C,,4 ^C,,3","!f! B,,,5","!mf! E,,8 D,,6 C,,5","!f! ^C,,7 C,,6","!mf! E,,6 A,,,6","!mf! E,,7"])
s.v("STR","strings",.8,[None,None,None,"!p! !crescendo(! [G,^CE]11 !crescendo)!","!mf! [A,B,^D]5","!mp! [E,G,B,]8 [D,^F,A,]6 [C,E,G,]5","!mp! [^C,E,G,]7 !crescendo(! [C,E,G,]6 !crescendo)!","!mf! [E,G,B,]6 [A,CE]6","!mp! [E,G,B,E]7"])
s.v("CEL","celli",.9,[None,None,None,None,None,"!mf! B,4 G,2 E,2 A,4 ^F,2 G,5","!mf! G,4 E,3 C,6","!mf! E,3 G,3 A,3 C3",None],"melody")
s.v("HRP","harp",1.4,[None,None,None,None,None,None,None,"!mp! z6 A,CEA ce","!mf! egbe'g'b'e''"])
s.v("GLK","glock",.45,[None,"!p! z4 b'2 z4","z4 a'2 z2",None,None,None,None,None,"!p! z4 e''3"])
s.v("TK","drums kit=cinematic",.12,["z8","!p! C,,2 z2 C,,2 z2 C,,2","C,,2 z2 C,,2 z2","C,,2 z2 C,,2 z2 C,,2 z","!f! C,,C,,C,,2C,,","!mf! C,,4 z10 C,,5","!f! C,,4 z3 C,,4 z2","!mf! C,,4 z2 C,,4 z2","!mf! C,,2z2C,,2z"])
s.save("duoi-duong-pho")

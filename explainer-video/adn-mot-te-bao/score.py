# E flat, 134: two harps' worth of interlocking lines, a double helix in notes; each time the scale jumps, the same eight notes come back an octave away.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Two metres, folded","Eb",134,[("hook",12),("cell",8),("two",15),("nuc",16),("ball",18),("how",17),("sun",24),("loop",11)])
s.v("HRP","harp",1.1,["!mf! E,B,EG BGEB, A,CEA","!mp! B,DFB z4","!mf! E,G,B,E GBeg C,CEG cGE","!mp! A,CEA cAEC B,DFB dBFD","!mf! E,B,EG BGEB, C,G,CE GECG, B,D","!mp! A,EAc eAEC G,DGB dGDB, F","!mf! A,CEA cAEC B,DFB dBFD E,B,EG BGEB,","!mf! E,B,EG BGEB, EGB"])
s.v("GLK","glock",.55,["!mf! z e'' z b'' z g'' z e'' z4","!mp! f''2 d''2 b'4","!mf! e''2 g''2 b''2 e'''2 g'''3 e'''2 z2","!mp! z c''' z a'' z e'' z c'' z d''' z b'' z f'' z d''",None,"!mp! z e''' z c''' z a'' z e'' z d''' z b'' z g'' z d'' z","!f! c'''2 e'''2 a''4 d'''2 f'''2 b''4 e'''2 g'''2 b'''4","!mf! z e'' z b'' z g'' z e'' z3"],"melody")
s.v("PZ","pizz",1.4,["!mf! E,4 E,4 A,,4",None,"!mf! E,2B,2 E,2B,2 C,2G,2 C,3",None,"!mf! E,2B,2 E,2B,2 C,2G,2 C,2G,2 B,,2","!mp! A,,2E,2 A,,2E,2 G,,2D,2 G,,2D,2 F,","!mf! A,,2E,2 A,,2E,2 B,,2F,2 B,,2F,2 E,2B,2 E,2B,2","!mf! E,4 E,4 E,3"])
s.v("STR","strings",.75,["!mp! [E,G,B,]8 [A,,C,E,]4","!p! [B,,D,F,]8","!mp! [E,G,B,]8 [C,E,G,]7","!p! [A,,C,E,]8 [B,,D,F,]8","!mp! !crescendo(! [E,G,B,]8 [C,E,G,]8 !crescendo)! [B,,D,F,]2","!mp! [A,,C,E,]8 [G,,B,,D,]9","!mf! !crescendo(! [A,,C,E,]8 [B,,D,F,]8 !crescendo)! [E,G,B,]8","!mp! [E,G,B,]11"])
s.v("CEL","celli",.9,[None,None,"!mf! G4 B4 e4 c3",None,"!mf! E4 G4 c4 G4 F2",None,"!f! c4 A4 d4 B4 e4 B4","!mf! G4 E7"],"melody")
s.v("BAS","basses",1.05,["!mp! E,,8 A,,,4",None,"!mp! E,,8 C,,7",None,"!mp! E,,8 C,,8 B,,,2",None,"!f! A,,,8 B,,,8 E,,8","!mp! E,,11"])
s.v("TK","drums kit=cinematic",.12,["!mp! C,,4z8",None,"!mp! z8 C,,4z3",None,"!mp! C,,4z4C,,4z4C,,2",None,"!mf! C,,4z4C,,4z4C,,2C,,2C,,2C,,2","!mp! C,,4z7"])
s.save("adn-mot-te-bao")

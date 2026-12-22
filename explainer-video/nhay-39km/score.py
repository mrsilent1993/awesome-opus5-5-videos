# G minor turning to B flat, 128: violins hold one note over nothing; the drums enter only when the sound barrier goes, thin out as the air thickens, and the tune lands in major.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Nothing to feel","Bb",128,[("hook",13),("quiet",15),("thirty",15),("max",17),("thick",13),("who",18),("chute",18),("loop",11)])
s.v("VN","violins",.95,["!mf! d'2 g'2 d'2 b2 a2 g3","!mp! d''8 !crescendo(! d''7 !crescendo)!","!mf! !crescendo(! g'2 a'2 b'2 c''2 !crescendo)! !f! d''7","!f! g''2 f''2 d''2 b'2 c''2 d''2 g'5","!mf! f''4 e''4 d''3 c''2","!mf! b'3 c'' d''2 f''2 e''2 c''2 a'2 c''4","!mf! d''3 c'' b'2 f'2 g'2 b'2 c''2 a'2 b'2","!mf! b'2 d''2 f''2 b''5"],"melody")
s.v("ST","stacc",.8,["!mf! GGdG GGdG FFcF F",None,"!mf! !crescendo(! GGdG GGdG !crescendo)! !f! GGdGGdG","!f! GGdG GGdG EEBE EEBE G","!mf! F2F2 E2E2 D2D2 D","!mf! B,B,FB, B,B,FB, CCGC FFcF F2","!mf! GGdG GGdG EEBE FFcF F2","!mf! B,2F2 B,2F2 B,3"])
s.v("STR","strings",.75,["!mp! [G,B,D]8 [F,A,C]5","!p! [G,B,D]15","!mp! !crescendo(! [E,G,B,]8 !crescendo)! !f! [G,B,D]7","!f! [G,B,D]8 [E,G,B,]8 [G,B,D]","!mf! [F,A,C]4 [E,G,B,]4 [D,F,A,]5","!mf! [B,DF]8 [C,E,G,]4 [F,A,C]6","!mf! [G,B,D]8 [E,G,B,]4 [F,A,C]6","!mf! [B,,D,F,]11"])
s.v("HRN","horns",.75,[None,None,"z8 !f! G,4 D3","!f! G,4 B,4 E,4 B,4 D","!mf! F4 E4 D5","!mf! F8 G4 F6",None,"!mf! B,4 F7"])
s.v("BAS","basses",1.1,["!mp! G,,8 F,,5",None,"!mp! E,,8 !f! G,,7","!f! G,,8 E,,8 G,,","!mf! F,,4 E,,4 D,,5","!mf! B,,8 C,,4 F,,6","!mf! G,,8 E,,4 F,,6","!mf! B,,11"])
s.v("GLK","glock",.5,[None,"!p! d'''4 z4 b''4 z3",None,None,None,None,"!mp! z14 f'''2 d'''2","!mf! b''2 f''2 b''7"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z4C,,4z",None,"z8 !f! C,,4 C,,3","!f! C,,4C,,4C,,4C,,2C,,2z","!mf! C,,4z4C,,4z","!mf! C,,4z4C,,4z4C,,2","!mp! C,,4z4C,,4z4C,,2","!mf! C,,4z7"])
s.save("nhay-39km")

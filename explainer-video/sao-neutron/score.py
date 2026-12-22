# F minor, 125: basses and drums carry weight the tune refuses to notice; a small tea-time melody in marimba over something very heavy.
import sys;sys.path.insert(0,"_chung");from soan import Score
s=Score("Not for your tea","Fm",125,[("hook",13),("bil",7),("ev",10),("die",19),("city",17),("atom",17),("boom",18),("loop",9)])
s.v("MAR","marimba",1.2,["!mf! F2 c2 A c F c G2 c3","!mf! F c A F z3","!mf! F2 A2 c2 f2 e2","!mp! FcAc FcAc D_BFB DBFB CGE","!mf! F2c2 A2c2 D2B2 F2B2 c","!mp! FzcA FzcA DzBF DzBF C","!mf! FcAc FcAc DBFB C2E2 z2","!mf! F2 c2 A c F c F"],"melody")
s.v("PZ","pizz",1.4,["!mf! F,4 A,4 C5",None,"!mf! F,2C2 D,2A,2 C,2",None,"!mf! F,2C2 F,2C2 B,,2F,2 B,,2F,2 C,",None,None,"!mf! F,4 F,5"])
s.v("STR","strings",.8,["!mp! [F,A,C]8 [E,G,B,]5",None,"!mp! [F,A,C]4 [D,F,A,]4 [E,G,C]2","!mp! !crescendo(! [F,,A,,C,]8 [D,,F,,B,,]8 !crescendo)! !f! [E,,G,,C,]3","!mf! [F,A,C]8 [D,F,B,]8 [E,G,C]","!p! [F,A,C]16 [E,G,C]","!mp! !crescendo(! [F,,A,,C,]8 [D,F,B,]4 [E,G,C]4 !crescendo)! !f! [F,A,C]2","!mp! [F,A,C]9"])
s.v("HRN","horns",.8,[None,"!f! z F,6","!mf! C4 F4 G2","!mp! z8 F,4 D,4 C,3","!f! F4 A4 B4 c4 c",None,"z14 !f! C4",None])
s.v("GLK","glock",.5,["!mf! f''2 c'''2 z4 e'''5",None,"!mf! z4 c'''2 a''2 f''2",None,None,"!mp! z f'' z c'' z f'' z c'' z d'' z b'' z d'' z b'' z",None,"!mf! f''2 c'''2 f'''5"])
s.v("BAS","basses",1.15,["!mp! F,,8 C,,5","!f! z F,,6","!mp! F,,4 D,,4 C,,2","!mf! F,,8 B,,,8 !f! C,,3","!f! F,,8 B,,,8 C,,","!f! z8 F,,9","!mf! F,,8 B,,,4 C,,4 !f! F,,2","!mp! F,,9"])
s.v("TK","drums kit=cinematic",.13,["!mp! C,,4z9","z !f! C,,4z2","!mp! C,,4z4C,,2","!mf! C,,4z4C,,4z4!f!C,,3","!f! C,,4z4C,,4z4C,,","z8 !f! C,,4z5","!mf! C,,4z4C,,2C,,2C,,2C,,2C,,2","!mp! C,,4z5"])
s.save("sao-neutron")

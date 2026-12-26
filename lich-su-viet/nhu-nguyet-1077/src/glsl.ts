export const NOISE = `
float hash1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y);}
float fbm3(vec2 p){return vnoise(p)*.55+vnoise(p*2.1+7.3)*.29+vnoise(p*4.3+3.1)*.16;}
`;
/** rice fields: colour + micro height, evaluated in the terrain shader */
export const GROUND = `
float gBump;
vec3 ground(vec2 p,vec4 F,float fw){
 float n1=fbm3(p*.011),n2=fbm3(p*.05+4.),n3=vnoise(p*.9);
 float an=.16+.25*floor(vnoise(p*.0021+2.)*3.);vec2 w=p+vec2(vnoise(p*.014),vnoise(p*.014+31.))*22.;
 vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*w;float row=floor(q.y/27.);q.x+=hash1(vec2(row,3.))*40.;vec2 sz=vec2(38.+18.*hash1(vec2(row,9.)),27.);vec2 c=floor(q/sz),f=fract(q/sz)*sz;
 vec2 e=min(f,sz-f);float ed=min(e.x,e.y),r=hash1(c+row*.37),r2=hash1(c+19.7);
 float aa=fw*.8;float dike=1.-smoothstep(.55,1.15+aa,ed);dike*=1./(1.+fw*.35);
 vec3 straw=mix(vec3(.43,.335,.155),vec3(.55,.45,.24),n2),mud=mix(vec3(.17,.125,.082),vec3(.25,.19,.125),n2),weed=mix(vec3(.17,.2,.075),vec3(.27,.28,.12),n2);
 vec3 col=r<.52?mix(straw,mud,.18+.3*r2):r<.76?mix(mud,straw,.18*r2):mix(weed,straw,.45*r2);
 float n4=vnoise(p*5.5),n5=vnoise(p*17.);float near=1.-smoothstep(.05,.22,fw);float rows=sin((r2<.5?f.x:f.y)*8.5+n3*1.2)*(1.-smoothstep(.06,.16,fw))*(.4+n4);col*=1.+.075*rows*(r<.76?1.:.3);
 col*=.82+.36*n1;col*=1.+(n3-.5)*.3*(1.-smoothstep(.4,2.,fw))+((n4-.5)*.42+(n5-.5)*.4)*near;
 col=mix(col,mix(vec3(.2,.22,.085),vec3(.33,.31,.15),n2),dike*.85);gBump=dike*.55+rows*.022+n3*.08*(1.-smoothstep(.3,1.2,fw));
 float g=smoothstep(16.,4.,F.b)*.55+smoothstep(98.,80.,F.g);g=clamp(g+(n2-.5)*.7*step(.02,g),0.,1.);vec3 grass=mix(vec3(.2,.215,.08),vec3(.36,.32,.16),n2);col=mix(col,grass*(.8+.4*n3),g*.85);gBump*=1.-g*.6;
 float road=smoothstep(5.2,3.4,abs(F.a)+(n3-.5)*1.2)*smoothstep(62.,74.,F.g)*smoothstep(-2.,6.,F.b);float rut=1.-.22*smoothstep(.8,.25,abs(abs(F.a)-1.25));col=mix(col,vec3(.42,.32,.21)*(.8+.4*n2)*rut,road);gBump*=1.-road;
 float earth=smoothstep(3.,-2.5,F.b);col=mix(col,mix(vec3(.3,.205,.125),vec3(.43,.31,.19),n2)*(.75+.5*n3),earth*.92);
 float sand=smoothstep(1.5,.35,F.r)*smoothstep(110.,70.,min(F.g,F.b+70.));col=mix(col,vec3(.37,.3,.205)*(.75+.5*n2),sand);col*=mix(1.,.45,smoothstep(.3,-.25,F.r));
 return col;}
`;

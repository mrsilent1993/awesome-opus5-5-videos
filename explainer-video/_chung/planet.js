// ll = (lat, lon) in radians, sea = 1 for open water (tm = seconds). Ray-traced Earth with atmosphere, valid from 1 m to 1e9 m. Metres; the origin is on the surface (local up = Dubai). cp = camera position, V = view height at the subject.
import * as T from "three";
export function planet({uN,uE,uC,sun}){const u={cp:{value:new T.Vector3()},ri:{value:new T.Vector3()},up:{value:new T.Vector3()},fw:{value:new T.Vector3()},V:{value:1},R:{value:6.371e6},uN:{value:uN},uE:{value:uE},uC:{value:uC},sun:{value:sun},thin:{value:1},ll:{value:new T.Vector2(.4398,.9652)},sea:{value:0},tm:{value:0}};
const scene=new T.Scene();scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;uniform vec3 cp,ri,up,fw,sun;uniform float V,R,thin,sea,tm;uniform vec2 ll;uniform sampler2D uN,uE,uC;varying vec2 p;
float h1(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 zn(vec2 q){float l=log2(V)*.5,f=fract(l),k=pow(4.,-floor(l));vec2 a=texture2D(uN,q*k*.35).rg,b=texture2D(uN,q*k*.0875+.37).rg,e=texture2D(uN,q*k*1.4+.71).rg;return mix(a*.6+e*.4,b*.6+a*.4,f);}
void main(){vec3 d=normalize(fw+ri*p.x+up*p.y);float cc=dot(cp,cp)+2.*R*cp.y,b=dot(d,cp)+d.y*R,ds=b*b-cc;float Ha=R*.0021;
 float amin=b<0.?(cc-b*b)/(sqrt(max(0.,R*R+cc-b*b))+R):cc/(sqrt(R*R+cc)+R);
 float dk=exp(-max(0.,amin)/Ha),el=clamp(d.y,0.,1.),air=exp(-max(0.,cp.y)*thin/(Ha*1.6));
 vec3 day=mix(vec3(.80,.88,.93),vec3(.13,.37,.74),pow(smoothstep(-.02,.62,el),.62));day+=vec3(.35,.22,.08)*pow(max(0.,dot(d,sun)),6.);
 float cl=texture2D(uN,vec2(atan(d.x,-d.z)*.42,el*1.5+.1)).g;day=mix(day,vec3(1.),smoothstep(.52,.80,cl)*.55*smoothstep(.02,.12,el)*(1.-smoothstep(.35,.7,el)));
 vec3 limb=mix(vec3(.10,.32,.85),vec3(.62,.82,1.),dk);vec3 sky=mix(limb*dk*1.05,day,air);
 float sk=1.-clamp(max(dk,air)*1.3,0.,1.);if(sk>0.){vec3 g=d*230.,c0=floor(g);float h=h1(c0);if(h>.985){float r=length(fract(g)-.5);sky+=sk*vec3(.9,.95,1.)*smoothstep(.20*(.4+h1(c0+7.)),.0,r)*(.35+.9*h1(c0+3.));}sky+=sk*vec3(.05,.07,.13)*pow(texture2D(uN,d.xy*.35+.2).g,2.);}
 vec3 col=sky;
 if(b<0.&&ds>0.){float t=cc/(-b+sqrt(ds));vec3 q=cp+d*t,n=normalize((q+vec3(0.,R,0.))/R);
  // local up = Dubai (25.2 N, 55.3 E); z towards the viewer is south
  float la=ll.x,lo=ll.y;vec3 U=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la)),E=vec3(-sin(lo),cos(lo),0.),S=cross(U,E)*-1.;vec3 g=n.y*U+n.x*E+n.z*S;
  vec2 uv=vec2(atan(g.y,g.x)/6.28318+.5,asin(clamp(g.z,-1.,1.))/3.14159+.5);
  vec2 z=zn(q.xz);float far=smoothstep(12.5,15.8,log(V)),mid=smoothstep(8.2,10.4,log(V));
  vec3 sand=mix(vec3(.60,.47,.32),vec3(.86,.72,.52),z.y)*(.80+.35*z.x);vec3 land=mix(sand,mix(vec3(.38,.36,.24),vec3(.72,.62,.45),smoothstep(.3,.7,z.y))*(.72+.5*z.x),mid);
  if(sea>.5){float k=1.-smoothstep(9.,13.,log(V)),lf=1./(1.+t/(V*5.));vec2 w=(zn(q.xz+tm*vec2(.55,.35))+zn(q.zx*vec2(1.3,-1.3)+tm*vec2(-.3,.5))-vec2(.7,1.))*.75*k*lf;vec3 wn=normalize(vec3(w.x,1.,w.y)),rf=reflect(d,wn);rf.y=abs(rf.y);float fr=.03+.97*pow(1.-max(0.,dot(-d,wn)),5.);
   vec3 deep=mix(vec3(.012,.115,.215),vec3(.03,.30,.38),clamp(.5+w.x*1.3+w.y,0.,1.)*k);vec3 rs=mix(vec3(.72,.84,.93),vec3(.14,.38,.74),pow(clamp(rf.y,0.,1.),.55));land=mix(deep,rs,min(fr,.85))+vec3(1.,.93,.78)*(pow(max(0.,dot(rf,sun)),160.)*1.6+pow(max(0.,dot(rf,sun)),18.)*.16)*k;}
  vec3 e=pow(texture2D(uE,uv,-1.).rgb,vec3(1.5))*2.1;e=mix(e*(.65+.7*z.y),e,smoothstep(16.,18.,log(V)));vec3 al=mix(land,e,far);
  vec2 cu=q.xz/9.0e4;float c1=smoothstep(.50,.78,texture2D(uN,cu*1.3+.21).g*.7+texture2D(uN,cu*5.+.4).g*.36)*smoothstep(9.4,11.,log(V))*(1.-far);float c2=pow(texture2D(uC,uv).r,.8)*far;if(sea>.5){c1=0.;c2=pow(texture2D(uC,uv,-1.).r,.8)*smoothstep(9.4,12.,log(V))*mix(.55+.9*texture2D(uN,cu*.31).g,1.,far);}al=mix(al,vec3(1.),max(c1*.85,c2*.9));
  float li=mix(1.,clamp(dot(n,sun)*1.5+.12,.02,1.15),smoothstep(13.,16.,log(V)));al*=li;
  float hz=1.-exp(-t/(R*.0045));vec3 hc=mix(vec3(.45,.65,.95),vec3(.80,.88,.93),air);float rim=pow(1.-max(0.,dot(n,-d)),3.);
  col=mix(al,hc*li,mix(hz*.92*max(air,.55),rim*.75,smoothstep(13.,16.,log(V))));}
 col*=1.-.10*dot(p,p);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./1.12)),1.);}`})));
return{u,scene,cam:new T.OrthographicCamera(-1,1,1,-1,0,1)}}

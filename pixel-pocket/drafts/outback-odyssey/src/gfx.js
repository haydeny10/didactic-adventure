// ---------- the engine: plain WebGL2, nothing borrowed ----------
const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const M={mul(a,b,o=new Float32Array(16)){for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o},id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},ortho:(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),look(e,c,u=[0,1,0]){const z=V.n(V.s(e,c)),x=V.n(V.c(u,z)),y=V.c(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.d(x,e),-V.d(y,e),-V.d(z,e),1])},
 t(x,y,z){const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m},s(x,y=x,z=x){const m=M.id();m[0]=x;m[5]=y;m[10]=z;return m},rx(a){const m=M.id(),c=cos(a),s=sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},ry(a){const m=M.id(),c=cos(a),s=sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},rz(a){const m=M.id(),c=cos(a),s=sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},all:(...a)=>a.reduce((p,q)=>M.mul(p,q)),pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]};
const V={s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],k:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n(a){const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
function prog(v,f,def=''){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,HEAD+def+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}['aP','aN','aC','iA','iB'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={p};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q)}return u}
// light, fog and headlamps are the same for everything
const LIT=`uniform vec3 uSun,uSunC,uSky,uGnd,uEye,uFog,uFogS;uniform vec4 uFogD;uniform mat4 uSh;uniform sampler2DShadow uSM;uniform vec3 uLamp,uLampD;uniform float uLampI,uT,uShOn;
float hsh(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;n*=2246822519u;return float(n>>8)*5.9604645e-8;}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
float shade(vec3 w,float nl){if(uShOn<.5)return 1.;vec3 s=(uSh*vec4(w,1)).xyz*.5+.5;float e=max(abs(s.x-.5),abs(s.y-.5))*2.;if(e>1.||s.z>1.)return 1.;float b=.0009+.002*(1.-nl),k=0.;
#if Q>0
for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*.0011;k+=texture(uSM,vec3(s.xy+o,s.z-b));}k*=.25;
#else
k=texture(uSM,vec3(s.xy,s.z-b));
#endif
return mix(k,1.,smoothstep(.8,1.,e));}
vec3 lamps(vec3 w,vec3 n){if(abs(uLampI)<.01)return vec3(0);vec3 d=w-uLamp;float l=length(d);d/=l;if(uLampI<0.)return vec3(1.,.52,.2)*-uLampI/(1.+l*l*.028)*(.4+.6*max(0.,dot(n,-d)));float c=dot(d,uLampD),k=smoothstep(.86,.975,c)/(1.+l*l*.0011)*smoothstep(150.,40.,l);return vec3(1.,.9,.66)*k*uLampI*(.35+.65*max(0.,dot(n,-d)))*1.5+vec3(1.,.25,.15)*.25*uLampI*smoothstep(6.,1.,l)*smoothstep(-.55,-.95,c);}
vec3 fog(vec3 c,vec3 w){vec3 d=w-uEye;float l=length(d);d/=l;float f=1.-exp(-pow(l*uFogD.x,1.5)*exp(-max(0.,w.y)*uFogD.y));vec3 q=mix(uFog,uFogS,pow(max(0.,dot(d,uSun)),6.)*.7);return mix(c,q,clamp(f,0.,1.));}
vec3 tone(vec3 c){c*=uFogD.z;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 light(vec3 al,vec3 n,vec3 w,float wrap){float nl=dot(n,uSun),d=max(0.,(nl+wrap)/(1.+wrap));float s=shade(w+n*.08,max(0.,nl));return al*(uSunC*d*s+mix(uGnd,uSky,n.y*.5+.5)+lamps(w,n));}`;
const SV=`in vec3 aP;in vec4 aN,aC;in vec4 iA,iB;uniform mat4 uVP,uM;uniform float uT,uFade;uniform vec3 uEye;out vec3 vW,vN,vO;out vec4 vC;flat out float vMt;
void main(){vec3 p=aP;float m=floor(aN.w*127.+.5);vMt=m;float c=cos(iB.x),s=sin(iB.x),k=iA.w;
#ifdef INST
float fd=smoothstep(uFade,uFade*.8,length(iA.xyz-uEye));k*=uFade>1.?fd*smoothstep(1.,3.6,length(iA.xyz-uEye)):1.;
#endif
p*=k;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);vec3 n=aN.xyz;n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);p+=iA.xyz;
if(m==1.||m==4.){float h=aP.y*k;float w=m==4.?min(h*h,1.)*.13:h*.011;p.x+=sin(uT*1.7+p.x*.13+p.z*.09+aP.y)*w;p.z+=cos(uT*1.3+p.z*.15+aP.x)*w*.7;}
vec4 w=uM*vec4(p,1);vW=w.xyz;vN=mat3(uM)*n;vO=aP*iA.w;vC=vec4(aC.rgb*aC.rgb*iB.y,aC.a);gl_Position=uVP*w;}`;
const LEAF=`if(vMt==1.){vec3 q=vO*3.1;float a=vn(q.xy*1.3+q.z*1.7)*.55+vn(q.zx*2.3+q.y*2.1)*.45;if(a<LT)discard;}`;
const SF=`in vec3 vW,vN,vO;in vec4 vC;flat in float vMt;out vec4 o;uniform float uNight;uniform vec3 uTint;${LIT}
void main(){${LEAF.replace('LT','.36')}vec3 n=normalize(vN);if(!gl_FrontFacing&&vMt!=1.)n=-n;vec3 al=vC.rgb;if(vC.a<.5)al*=uTint;vec3 c;
if(vMt==1.||vMt==4.){c=light(al,n,vW,.55);vec3 e=normalize(vW-uEye);c+=al*uSunC*pow(max(0.,dot(e,uSun)),4.)*.35;}
else if(vMt==3.){c=light(al,n,vW,0.)+al*uNight*vec3(3.2,2.3,1.2);}
else if(vMt==5.){c=al*(1.2+uNight*2.);}
else{c=light(al,n,vW,0.);if(vMt==2.){vec3 e=normalize(uEye-vW),h=normalize(e+uSun);float fr=pow(1.-max(0.,dot(n,e)),4.);c+=uSunC*pow(max(0.,dot(n,h)),90.)*.9*shade(vW,1.)+uSky*(.12+.9*fr);}}
o=vec4(tone(fog(c,vW)),1);}`;
const DF=`in vec3 vW,vN,vO;in vec4 vC;flat in float vMt;void main(){${LEAF.replace('LT','.42').replace('vn(','vn(')}}`.replace('void main','float hsh(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;n*=2246822519u;return float(n>>8)*5.9604645e-8;}float vn(vec2 p){vec2 i=floor(p),f=fract(p);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}void main');
const TV=`in vec3 aP;in vec4 aN,aC;uniform mat4 uVP;out vec3 vW,vN;out vec4 vC;void main(){vW=aP;vN=aN.xyz;vC=vec4(aC.rgb*aC.rgb,aC.a);gl_Position=uVP*vec4(aP,1);}`;
const TF=`in vec3 vW,vN;in vec4 vC;out vec4 o;uniform sampler2D uRoad;uniform vec4 uBox;${LIT}
void main(){vec3 n=normalize(vN),al=vC.rgb;float l=length(vW-uEye),nr=smoothstep(160.,20.,l);vec2 p=vW.xz;float a=vn(p*.9),b=vn(p*4.3),g=vn(p*.05);float gr=vn(p*13.)*.6+vn(p*29.)*.4,n2=smoothstep(45.,8.,l);al*=.82+.2*g+.16*a+nr*.1*(b-.4)+n2*.24*(gr-.5);if(min(al.r,min(al.g,al.b))>.55&&vW.y<9.){vec2 c=p*.42+vec2(vn(p*.6),vn(p*.6+9.))*1.1,f=abs(fract(c)-.5);al*=.8-.16*smoothstep(.43,.49,max(f.x,f.y))*smoothstep(90.,15.,l);}
float steep=smoothstep(.88,.6,n.y);if(steep>0.){float s=vn(vec2(vW.y*1.1+a*1.5,(p.x+p.y)*.04));al*=mix(1.,.62+.62*s,steep);}
#if Q>0
if(nr>0.){float e=.3,x=vn((p+vec2(e,0))*.9)-a,z=vn((p+vec2(0,e))*.9)-a;n=normalize(n-vec3(x,0,z)*nr*.55);}
#endif
vec4 r=texture(uRoad,(p-uBox.xy)/uBox.zw);float s=r.g,d=mix(abs(s),r.r,smoothstep(3.6,5.5,r.r-abs(s))),w=3.9+.4*(a-.5),seal=vC.a,aa=max(.25,l*.0016);
if(d<9.){float ed=smoothstep(w+aa+.15,w-aa,d),sh=smoothstep(w+3.4+a*2.,w-.3,d);vec3 dirt=mix(vec3(.5,.24,.12),vec3(.46,.34,.21),.4+.3*g)*(.78+.25*a+.1*b*nr+.3*(gr-.5)*n2);al=mix(al,dirt,sh*.85);
if(seal>.5){vec3 t=vec3(.074,.07,.07)*(.85+.25*a+.1*b*nr+.45*(gr-.5)*n2);float da=step(.25,r.b);t*=1.-.22*smoothstep(.9,.2,abs(abs(s)-1.9));float ln=max(smoothstep(.16+aa*.5,.05,abs(s))*da*step(d,2.),smoothstep(.13+aa*.5,.04,abs(d-3.35)));t=mix(t,vec3(.72,.7,.62),ln*r.a*.85*(.6+.4*b));al=mix(al,t,ed);}
else{al=mix(al,(dirt*.6+vec3(.3,.2,.13))*(1.1-.34*smoothstep(.7,.2,abs(abs(s)-1.15))+.1*a)*(1.-.35*smoothstep(1.3,.2,abs(d-w+.3))),ed);}}
float wet=smoothstep(.9,-.1,vW.y+.25*sin(uT*.8+p.x*.05+p.y*.04));al*=1.-.45*wet;
o=vec4(tone(fog(light(al,n,vW,0.),vW)),1);}`;
const WV=`in vec3 aP;uniform mat4 uVP;uniform vec3 uEye;out vec3 vW;void main(){vW=vec3(aP.x+uEye.x,0.,aP.z+uEye.z);gl_Position=uVP*vec4(vW,1);}`;
const WF=`in vec3 vW;out vec4 o;uniform sampler2D uDep;uniform vec4 uBox;${LIT}
void main(){vec2 p=vW.xz;vec3 e=uEye-vW;float l=length(e);e/=l;float t=uT;vec2 q=p*.11;float e1=.2,f=smoothstep(900.,60.,l);
#define WH(a) (vn(a+vec2(t*.5,t*.3))+.5*vn(a*2.3-vec2(t*.7,0.)))
float h=WH(q);vec3 n=normalize(vec3((h-WH(q+vec2(e1,0.)))*f*.55,1.,(h-WH(q+vec2(0.,e1)))*f*.55));
vec2 uv=(p-uBox.xy)/uBox.zw;float d=uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.?texture(uDep,uv).r*24.:24.;
float fr=.03+.97*pow(1.-max(0.,dot(n,e)),5.);vec3 deep=vec3(.012,.1,.17),sha=vec3(.06,.42,.4);vec3 al=mix(sha,deep,1.-exp(-d*.16));vec3 c=al*(uSunC*.55+uSky*.9);
c=mix(c,uSky*1.25+uFog*.25,fr*.8);vec3 hv=normalize(e+uSun);c+=uSunC*pow(max(0.,dot(n,hv)),240.)*2.2;
float fo=smoothstep(.55,.0,abs(d-.5-.45*sin(t*.7+vn(p*.05)*6.))-.05)*smoothstep(2.2,.3,d)*vn(p*1.3+t*.2);c=mix(c,(uSunC*.8+uSky)*.85,clamp(fo*1.5+smoothstep(.25,.0,d)*.5,0.,.85));
o=vec4(tone(fog(c+lamps(vW,n)*.1,vW)),mix(.62,1.,smoothstep(.2,2.4,d+fr*2.)));}`;
const KV=`in vec3 aP;uniform mat4 uIVP;out vec3 vD;void main(){vec4 a=uIVP*vec4(aP.xy,1,1),b=uIVP*vec4(aP.xy,-1,1);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(aP.xy,.99999,1);}`;
const KF=`in vec3 vD;out vec4 o;uniform vec3 uZen,uMoon;uniform float uNight,uCloud;${LIT}
float cl(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.1)*.08;}
void main(){vec3 d=normalize(vD);float y=max(0.,d.y),s=max(0.,dot(d,uSun));vec3 c=mix(mix(uFog,uFogS,pow(s,6.)*.7),uZen,1.-exp(-y*4.2));c+=uSunC*(pow(s,900.)*9.+pow(s,40.)*.13);
if(uNight>.02){vec2 q=vec2(atan(d.z,d.x)*40.,asin(d.y)*46.),i=floor(q);float h=hsh(i);vec2 f=fract(q)-.5-(vec2(hsh(i+3.),hsh(i+9.))-.5)*.7;float st=step(.72,h)*smoothstep(.1,.0,length(f*vec2(max(.15,cos(asin(d.y))),1.)))*(.5+.5*sin(uT*2.+h*90.))*(h*2.2-1.2);float mw=exp(-pow(dot(d,normalize(vec3(.55,.35,-.75)))*3.4,2.));st+=mw*(.02+.2*pow(cl(q*.16),2.5)+.3*smoothstep(.9,1.,vn(q*3.7)));float m=dot(d,uMoon);vec3 mc=vec3(.95,.95,.85)*(smoothstep(.9994,.9996,m)*1.6+pow(max(0.,m),300.)*.1);c+=(vec3(.85,.9,1.)*st*smoothstep(0.,.16,d.y)+mc)*uNight;}
if(d.y>.015){vec2 p=d.xz/(d.y+.09)*1.15+uT*.004;float k=smoothstep(1.-uCloud,1.25-uCloud*.5,cl(p*1.5)+.22*vn(p*.4))*smoothstep(.015,.16,d.y);float lit=smoothstep(.0,.3,cl(p*1.5)-cl(p*1.5+uSun.xz*.16)+.15);c=mix(c,uSunC*(.3+.5*lit)+uSky*1.05,k*.8);}
o=vec4(tone(c),1);}`;
const PV=`in vec3 aP;in vec4 aC;uniform mat4 uVP;uniform float uPx;out vec4 vC;void main(){gl_Position=uVP*vec4(aP,1);vC=vec4(aC.rgb*aC.rgb,aC.a);}`;
// puffs of dust: [x y z size, r g b a]
const DV=`in vec4 iA,iB;uniform mat4 uVP;uniform float uPx;out vec4 vC;out vec3 vW;void main(){gl_Position=uVP*vec4(iA.xyz,1);gl_PointSize=min(420.,iA.w*uPx/gl_Position.w);vC=iB;vW=iA.xyz;}`;
const DFR=`in vec4 vC;in vec3 vW;out vec4 o;${LIT}void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=vC.a>1.?smoothstep(1.,.2,r)*(vC.a-1.):(1.-r)*(1.-r)*vC.a;vec3 c=vC.a>1.?vC.rgb*2.2:vC.rgb*(uSunC*.5+uSky+lamps(vW,vec3(0,1,0))*.6);o=vec4(tone(fog(c,vW)),a);}`;
let Q=1,P={},SMS=2048,smT=null,smF=null,roadT,depT;
function compile(){const d='#define Q '+Q+'\n';P.st=prog(SV,SF,d);P.in=prog(SV,SF,d+'#define INST\n');P.ds=prog(SV,DF,d);P.di=prog(SV,DF,d+'#define INST\n');P.te=prog(TV,TF,d);P.wa=prog(WV,WF,d);P.sk=prog(KV,KF,d);P.du=prog(DV,DFR,d);
 SMS=[1024,1536,2048][Q];if(smT)gl.deleteTexture(smT);smT=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,smT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SMS,SMS);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,a,b);smF=smF||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
// ---------- building shapes: every model is a list of corners, [position, normal, kind, colour] ----------
// kinds: 0 plain, 1 leaves, 2 shiny, 3 window that lights up at night, 4 grass, 5 lamp
class Mesh{constructor(){this.p=[];this.i=[];this.m=M.id()}
 cb(x,y,z,w,h,...r){return this.box(x,y-h/2,z,w,h,...r)}
 col(h,a=1){return Array.isArray(h)?[...h,a]:[...C(h),a]}
 v(p,n,c,k){const q=M.pt(this.m,p),o=V.n(M.dir(this.m,n));this.p.push(q[0],q[1],q[2],o[0],o[1],o[2],k,c[0],c[1],c[2],c[3]);return this.p.length/11-1}
 at(m,f){const s=this.m;this.m=M.mul(s,m);f(this);this.m=s;return this}
 quad(a,b,c,d,col,k=0){col=this.col(col);const n=V.c(V.s(b,a),V.s(d,a)),q=[a,b,c,d].map(p=>this.v(p,n,col,k));this.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);return this}
 // a box with soft edges; taper makes the top smaller
 box(x,y,z,w,h,d,c,k=0,b=.06,tx=1,tz=1){c=this.col(c);b=min(b,w*.45,h*.45,d*.45);const S=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],id={};const H=[w/2,h/2,d/2];for(let f=0;f<6;f++){const n=S[f],ax=f>>1;for(let s=0;s<4;s++){const o=[0,0,0],u=(ax+1)%3,v=(ax+2)%3;const su=s&1?1:-1,sv=s&2?1:-1;o[ax]=n[ax]*H[ax];o[u]=su*(H[u]-b);o[v]=sv*(H[v]-b);const t=o[1]/H[1]*.5+.5;const q=[x+o[0]*mix(1,tx,t),y+h/2+o[1],z+o[2]*mix(1,tz,t)];const sg=[0,0,0];sg[ax]=n[ax];sg[u]=su;sg[v]=sv;id[ax+':'+sg]=this.v(q,n,c,k)}}
  const g=(ax,s)=>id[ax+':'+s],tri=(a,b,c_,n)=>{const P_=i=>this.p.slice(i*11,i*11+3),nn=V.c(V.s(P_(b),P_(a)),V.s(P_(c_),P_(a))),m=M.dir(this.m,n);V.d(nn,m)>0?this.i.push(a,b,c_):this.i.push(a,c_,b)};
  for(const ax of[0,1,2])for(const s of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,q=(a,b_)=>{const e=[0,0,0];e[ax]=s;e[u]=a;e[v]=b_;return g(ax,e)},n=[0,0,0];n[ax]=s;tri(q(-1,-1),q(1,-1),q(1,1),n);tri(q(-1,-1),q(1,1),q(-1,1),n)}
  for(const ax of[0,1,2]){const u=(ax+1)%3,v=(ax+2)%3;for(const a of[-1,1])for(const b_ of[-1,1]){const e=s=>{const r=[0,0,0];r[ax]=s;r[u]=a;r[v]=b_;return r},n=[0,0,0];n[u]=a;n[v]=b_;tri(g(u,e(-1)),g(v,e(-1)),g(v,e(1)),n);tri(g(u,e(-1)),g(v,e(1)),g(u,e(1)),n)}}
  for(const a of[-1,1])for(const b_ of[-1,1])for(const d_ of[-1,1]){const e=[a,b_,d_];tri(g(0,e),g(1,e),g(2,e),e)}return this}
 // a tube from a to b
 tube(a,b,r0,r1,c,n=8,k=0,cap=true){c=this.col(c);const d=V.n(V.s(b,a)),u=V.n(V.c(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),w=V.c(d,u),s=this.p.length/11;for(let i=0;i<=n;i++){const t=i/n*TAU,q=V.a(V.k(u,cos(t)),V.k(w,sin(t)));this.v(V.a(a,V.k(q,r0)),q,c,k);this.v(V.a(b,V.k(q,r1)),q,c,k)}for(let i=0;i<n;i++){const j=s+i*2;this.i.push(j,j+2,j+1,j+1,j+2,j+3)}if(cap)for(const[o,r,m]of[[a,r0,-1],[b,r1,1]])if(r>.01){const z=this.v(o,V.k(d,m),c,k);for(let i=0;i<=n;i++){const t=i/n*TAU;this.v(V.a(o,V.k(V.a(V.k(u,cos(t)),V.k(w,sin(t))),r)),V.k(d,m),c,k)}for(let i=1;i<=n;i++)m>0?this.i.push(z,z+i,z+i+1):this.i.push(z,z+i+1,z+i)}return this}
 // a ball, squashed and made lumpy
 ball(x,y,z,rx,ry,rz,c,k=0,n=8,lump=0,seed=1,up=0){c=this.col(c);const s=this.p.length/11,m=max(3,n>>1);for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*TAU,b=j/m*PI,q=[sin(b)*cos(a),cos(b),sin(b)*sin(a)],l=1+lump*noise(q[0]*1.9+seed*3.1+q[1],q[2]*1.9+seed*7.7-q[1],seed);this.v([x+q[0]*rx*l,y+q[1]*ry*l,z+q[2]*rz*l],[q[0]/rx,q[1]/ry+up/ry,q[2]/rz],c,k)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=s+j*(n+1)+i,b=a+n+1;this.i.push(a,a+1,b,a+1,b+1,b)}return this}
 // spun round a stick: list of [radius, height]
 spin(x,y,z,L,c,n=10,k=0){for(let i=0;i<L.length-1;i++)this.tube([x,y+L[i][1],z],[x,y+L[i+1][1],z],L[i][0],L[i+1][0],c,n,k,false);return this}
 shadeDown(f=.75){let a=1e9,b=-1e9;for(let i=1;i<this.p.length;i+=11){a=min(a,this.p[i]);b=max(b,this.p[i])}for(let i=0;i<this.p.length;i+=11){const t=mix(f,1,clamp((this.p[i+1]-a)/(b-a)));for(let k=7;k<10;k++)this.p[i+k]*=sqrt(t)}return this}
 done(){return upload(this.p,this.i)}}
function upload(p,idx,inst=true){const n=p.length/11,b=new ArrayBuffer(n*20),f=new Float32Array(b),s=new Int8Array(b),u=new Uint8Array(b);let r=0;for(let i=0;i<n;i++){const j=i*11;f[i*5]=p[j];f[i*5+1]=p[j+1];f[i*5+2]=p[j+2];r=max(r,hypot(p[j],p[j+1],p[j+2]));for(let k=0;k<3;k++)s[i*20+12+k]=round(clamp(p[j+3+k],-1,1)*127);s[i*20+15]=p[j+6];for(let k=0;k<4;k++)u[i*20+16+k]=round(clamp(p[j+7+k])*255)}
 const o={n:idx.length,r,vb:gl.createBuffer(),ib:gl.createBuffer(),t:n>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};o.va=vao(o,null);gl.bindBuffer(gl.ARRAY_BUFFER,o.vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,n>65535?new Uint32Array(idx):new Uint16Array(idx),gl.STATIC_DRAW);gl.bindVertexArray(null);return o}
function vao(o,ib){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,o.vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,20,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib);if(ib){gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,24,0);gl.vertexAttribDivisor(3,1);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,24,16);gl.vertexAttribDivisor(4,1)}return a}
// many copies of one model: x y z size turn tint
class Many{constructor(o){this.o=o;this.b=gl.createBuffer();this.va=vao(o,this.b);gl.bindVertexArray(null);this.n=0}
 set(a,n){gl.bindBuffer(gl.ARRAY_BUFFER,this.b);gl.bufferData(gl.ARRAY_BUFFER,n===a.length/6?a:a.subarray(0,n*6),gl.DYNAMIC_DRAW);this.n=n}
 draw(){if(!this.n)return;gl.bindVertexArray(this.va);gl.drawElementsInstanced(gl.TRIANGLES,this.o.n,this.o.t,0,this.n);ST.tri+=this.o.n/3*this.n;ST.call++}}
const ST={tri:0,call:0};
function one(pr,o,m,tint){gl.uniformMatrix4fv(pr.uM,false,m);if(pr.uTint)gl.uniform3fv(pr.uTint,tint||W1);gl.bindVertexArray(o.va);gl.drawElements(gl.TRIANGLES,o.n,o.t,0);ST.tri+=o.n/3;ST.call++}
const W1=[1,1,1],ID=M.id();
// ---------- the ground: squares that get finer close to you, made a few at a time ----------
const TN=32,chunks=new Map();let want=[],tIdx=null,queue=[];
function makeChunk(x,z,s){const n=TN,st=s/n,N=n+3,H=new Float32Array(N*N),L=s>500;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const px=x+(i-1)*st,pz=z+(j-1)*st;H[j*N+i]=L?read(G,px,pz):height(px,pz)}
 const V_=(n+1)*(n+1)+4*(n+1),b=new ArrayBuffer(V_*20),f=new Float32Array(b),sg=new Int8Array(b),u=new Uint8Array(b),c=[0,0,0];let k=0,mi=1e9,ma=-1e9;const put=(i,j,drop)=>{const q=(j+1)*N+i+1,h=H[q],nx=H[q-1]-H[q+1],nz=H[q-N]-H[q+N],l=sqrt(nx*nx+nz*nz+4*st*st),px=x+i*st,pz=z+j*st;f[k*5]=px;f[k*5+1]=h-drop;f[k*5+2]=pz;const ny=2*st/l;sg[k*20+12]=nx/l*127;sg[k*20+13]=ny*127;sg[k*20+14]=nz/l*127;if(h>-9)ground(px,pz,h,min(1,ny*1.02),c);else{c[0]=.5;c[1]=.5;c[2]=.4}u[k*20+16]=c[0]*255;u[k*20+17]=c[1]*255;u[k*20+18]=c[2]*255;const r=road(px,pz);u[k*20+19]=r.d<40&&!r.seal?0:255;mi=min(mi,h);ma=max(ma,h);return k++};
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)put(i,j,0);const sk=s*.03+1;for(let i=0;i<=n;i++)put(i,0,sk);for(let i=0;i<=n;i++)put(i,n,sk);for(let j=0;j<=n;j++)put(0,j,sk);for(let j=0;j<=n;j++)put(n,j,sk);
 if(!tIdx){const I=[],w=n+1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*w+i;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}let b0=w*w;for(const[g,fl]of[[i=>i,0],[i=>n*w+i,1],[j=>j*w,1],[j=>j*w+n,0]]){for(let i=0;i<n;i++){const a=g(i),d=g(i+1),p=b0+i,q=p+1;fl?I.push(a,p,d,d,p,q):I.push(a,d,p,d,q,p)}b0+=w}tIdx=gl.createBuffer();tIdx.n=I.length;gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tIdx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW)}
 const o={vb:gl.createBuffer(),ib:tIdx,n:tIdx.n,x,z,s,mi,ma};o.va=vao(o,null);gl.bindBuffer(gl.ARRAY_BUFFER,o.vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindVertexArray(null);return o}
const key=(x,z,s)=>s+':'+x+':'+z;
const LODK=[1.15,1.5,1.9];
function terrain(eye,ms){want=[];queue=[];const need=new Set(),k=LODK[Q];
 const rec=(x,z,s)=>{const id=key(x,z,s);need.add(id);let c=chunks.get(id);const dx=max(0,abs(eye[0]-x-s/2)-s/2),dz=max(0,abs(eye[2]-z-s/2)-s/2),d=hypot(dx,dz);if(!c)queue.push([d/s,x,z,s,id]);else c.used=frameN;
  if(s>128&&d<s*k){let ok=true;const h=s/2,kids=[[x,z],[x+h,z],[x,z+h],[x+h,z+h]];for(const q of kids){const i=key(q[0],q[1],h);need.add(i);if(!chunks.has(i)){ok=false;queue.push([d/h*.3,q[0],q[1],h,i])}}if(ok){for(const q of kids)rec(q[0],q[1],h);return true}}if(c)want.push(c);return!!c};
 const R=2048;for(let x=floor((eye[0]-3400)/R)*R;x<eye[0]+3400;x+=R)for(let z=floor((eye[2]-3400)/R)*R;z<eye[2]+3400;z+=R)rec(x,z,R);
 queue.sort((a,b)=>a[0]-b[0]);const t=performance.now();for(const q of queue){if(chunks.has(q[4]))continue;const c=makeChunk(q[1],q[2],q[3]);c.used=frameN;chunks.set(q[4],c);if(performance.now()-t>ms)break}
 if(chunks.size>420)for(const[i,c]of chunks)if(frameN-c.used>240&&c.s<2048){gl.deleteBuffer(c.vb);gl.deleteVertexArray(c.va);chunks.delete(i)}return queue.length}
let frameN=0;
// roads and sea depth go into two pictures the ground and water read
function paintMaps(){const w=2048,h=round(w*GH/GW),sx=GW*GX/w,a=new Uint16Array(w*h*4),HF=v=>{const f=new Float32Array([v]),x=new Uint32Array(f.buffer)[0],e=(x>>23&255)-112;return e<=0?0:x>>16&32768|e<<10|x>>13&1023},H40=HF(40);for(let i=0;i<w*h;i++)a[i*4]=a[i*4+1]=H40;const D=new Float32Array(w*h).fill(99);
 for(const g of SEG){const e2=g[2]*g[2]+g[3]*g[3],L=sqrt(e2),x1=g[0]+g[2],z1=g[1]+g[3],R=28;for(let j=max(0,floor((min(g[1],z1)-R-OZ)/sx));j<=min(h-1,(max(g[1],z1)+R-OZ)/sx);j++)for(let i=max(0,floor((min(g[0],x1)-R-OX)/sx));i<=min(w-1,(max(g[0],x1)+R-OX)/sx);i++){const x=OX+(i+.5)*sx,z=OZ+(j+.5)*sx,t=clamp(((x-g[0])*g[2]+(z-g[1])*g[3])/e2),qx=x-g[0]-g[2]*t,qz=z-g[1]-g[3]*t,d=hypot(qx,qz),k=j*w+i;if(d<D[k]){D[k]=d;const s=(qx*-g[3]+qz*g[2])/L,l=mix(g[6],g[7],t)/22*TAU;a[k*4]=HF(d);a[k*4+1]=HF(s);a[k*4+2]=HF(cos(l));a[k*4+3]=HF(1)}}}
 for(const t of TOWN)for(let j=floor((t.z-40-OZ)/sx);j<(t.z+40-OZ)/sx;j++)for(let i=floor((t.x-40-OX)/sx);i<(t.x+40-OX)/sx;i++){const k=j*w+i,q=hypot(OX+(i+.5)*sx-t.x,OZ+(j+.5)*sx-t.z);if(q<34)a[k*4+3]=HF(ss(20,30,q));const v=max(0,q-10);if(q<20&&v<D[k]){a[k*4]=a[k*4+1]=HF(v)}}
 const tex=(u,W_,H_,f,i,d,t=gl.UNSIGNED_BYTE)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,f,W_,H_,0,i,t,d);for(const[p,q]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,q);return x};
 roadT=tex(2,w,h,gl.RGBA16F,gl.RGBA,a,gl.HALF_FLOAT);const e=new Uint8Array(GW*GH);for(let i=0;i<GW*GH;i++)e[i]=clamp(-G[i]/24)*255;depT=tex(3,GW,GH,gl.R8,gl.RED,e)}
let seaO,quadO;function basics(){const I=[],p=[];const R=[0,40,120,300,800,2200,6000,14000],n=24;R.forEach(r=>{for(let i=0;i<n;i++)p.push(cos(i/n*TAU)*r,0,sin(i/n*TAU)*r)});for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}const mk=(p,I)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{va:a,n:I.length}};seaO=mk(p,I);quadO=mk([-1,-1,0,1,-1,0,1,1,0,-1,1,0],[0,1,2,0,2,3])}
// dust, splashes and sparks
const PMAX=500,pA=new Float32Array(PMAX*8),puffs=[];let pV,pB;
function puff(x,y,z,vx,vy,vz,s,g,c,a,l){if(puffs.length>=PMAX)puffs.shift();puffs.push({x,y,z,vx,vy,vz,s,g,c,a,l,L:l})}
function puffStep(dt){for(const p of puffs){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=exp(-dt*(p.w?.2:1.4));p.vx*=k;p.vz*=k;p.vy=p.w?p.vy-9*dt:p.vy*k;p.s+=p.g*dt}for(let i=puffs.length-1;i>=0;i--)if(puffs[i].l<=0)puffs.splice(i,1)}
// ---------- drawing a whole picture ----------
let VP,IVP,cam={e:[0,10,0],t:[0,0,1],f:1},shM=M.id(),W_=1,H_=1,DPR=1,planes=[];
function size(){DPR=min(devicePixelRatio||1,[1,1.5,2][Q])*scaleK;const w=max(1,round(innerWidth*DPR)),h=max(1,round(innerHeight*DPR));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}W_=w;H_=h}let scaleK=1;
function frustum(m){planes=[];for(const[i,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1]]){const p=[m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]],l=hypot(p[0],p[1],p[2]);planes.push(p.map(v=>v/l))}}
const sees=(x,y,z,r)=>{for(const p of planes)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
const seesBox=(x,z,s,a,b)=>{for(const p of planes)if(p[0]*(p[0]>0?x+s:x)+p[1]*(p[1]>0?b:a)+p[2]*(p[2]>0?z+s:z)+p[3]<0)return false;return true};
function setLight(p,L){gl.useProgram(p.p);const f=(n,v)=>p[n]&&gl.uniform3fv(p[n],v),g=(n,v)=>p[n]&&gl.uniform1f(p[n],v);f('uSun',L.sun);f('uSunC',L.sunC);f('uSky',L.sky);f('uGnd',L.gnd);f('uEye',cam.e);f('uFog',L.fog);f('uFogS',L.fogS);p.uFogD&&gl.uniform4f(p.uFogD,L.dens,.0022,L.expo,0);p.uSh&&gl.uniformMatrix4fv(p.uSh,false,shM);p.uSM&&gl.uniform1i(p.uSM,1);p.uRoad&&gl.uniform1i(p.uRoad,2);p.uDep&&gl.uniform1i(p.uDep,3);p.uBox&&gl.uniform4f(p.uBox,OX,OZ,GW*GX,GH*GX);p.uVP&&gl.uniformMatrix4fv(p.uVP,false,VP);p.uIVP&&gl.uniformMatrix4fv(p.uIVP,false,IVP);f('uLamp',L.lamp);f('uLampD',L.lampD);g('uLampI',L.lampI);g('uT',L.t);g('uNight',L.night);g('uShOn',L.shOn);f('uZen',L.zen);f('uMoon',L.moon);g('uCloud',L.cloud);p.uM&&gl.uniformMatrix4fv(p.uM,false,ID);p.uTint&&gl.uniform3fv(p.uTint,W1);return p}
function inv(m){const a=[];for(let i=0;i<4;i++)a.push([m[i],m[i+4],m[i+8],m[i+12],+(i===0),+(i===1),+(i===2),+(i===3)]);for(let i=0;i<4;i++){let p=i;for(let j=i+1;j<4;j++)if(abs(a[j][i])>abs(a[p][i]))p=j;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];for(let k=0;k<8;k++)a[i][k]/=d;for(let j=0;j<4;j++)if(j!==i){const f=a[j][i];for(let k=0;k<8;k++)a[j][k]-=f*a[i][k]}}const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i][4+j];return o}
function render(L,drawSolid,drawMany){frameN++;size();ST.tri=ST.call=0;const asp=W_/H_,far=7000;const pr=M.persp(cam.f,asp,.35,far),vw=M.look(cam.e,cam.t);VP=M.mul(pr,vw);const v0=new Float32Array(vw);v0[12]=v0[13]=v0[14]=0;IVP=inv(M.mul(pr,v0));frustum(VP);
 gl.vertexAttrib4f(3,0,0,0,1);gl.vertexAttrib4f(4,0,1,0,0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 const S=[55,70,85][Q],fw=V.n([cam.t[0]-cam.e[0],0,cam.t[2]-cam.e[2]]),ce=V.a(L.focus,V.k(fw,S*.62));const e=V.a(ce,V.k(L.sun,160)),lv=M.look(e,ce,[0,1,.01]),sn=S*2/SMS;lv[12]=round(lv[12]/sn)*sn;lv[13]=round(lv[13]/sn)*sn;shM=M.mul(M.ortho(S,1,420),lv);
 if(L.shOn){gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,SMS,SMS);gl.clear(gl.DEPTH_BUFFER_BIT);const keep=VP;VP=shM;gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);drawSolid(setLight(P.ds,L),true);drawMany(setLight(P.di,L),true);gl.bindTexture(gl.TEXTURE_2D,smT);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);VP=keep;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 gl.viewport(0,0,W_,H_);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 setLight(P.te,L);for(const c of want)if(seesBox(c.x,c.z,c.s,c.mi-20,c.ma+1)){gl.bindVertexArray(c.va);gl.drawElements(gl.TRIANGLES,c.n,gl.UNSIGNED_SHORT,0);ST.tri+=c.n/3;ST.call++}
 gl.disable(gl.CULL_FACE);drawSolid(setLight(P.st,L),false);drawMany(setLight(P.in,L),false);
 gl.depthFunc(gl.LEQUAL);setLight(P.sk,L);gl.bindVertexArray(quadO.va);gl.drawElements(gl.TRIANGLES,quadO.n,gl.UNSIGNED_SHORT,0);gl.depthFunc(gl.LESS);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(L.sea){setLight(P.wa,L);gl.bindVertexArray(seaO.va);gl.drawElements(gl.TRIANGLES,seaO.n,gl.UNSIGNED_SHORT,0)}
 if(puffs.length){if(!pV){pV=gl.createVertexArray();gl.bindVertexArray(pV);pB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pB);for(const[l,o]of[[3,0],[4,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o)}}puffs.forEach((p,i)=>{const k=p.l/p.L;pA.set([p.x,p.y,p.z,p.s,p.c[0],p.c[1],p.c[2],p.w===2?1+k:p.a*k*min(1,(1-k)*6+.3)],i*8)});const q=setLight(P.du,L);gl.uniform1f(q.uPx,H_/Math.tan(cam.f/2)*.5);gl.bindVertexArray(pV);gl.bindBuffer(gl.ARRAY_BUFFER,pB);gl.bufferData(gl.ARRAY_BUFFER,pA.subarray(0,puffs.length*8),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,puffs.length)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}

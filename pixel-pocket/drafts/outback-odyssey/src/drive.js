// ---------- how the ute drives. No drawing in here, so node can test it ----------
// one line for each kind of ground: grip, top speed (m/s), pull (m/s2), drag
const SURF=[[1.05,38,8,.25,'Sealed road'],[.72,33,7.2,.4,'Dirt road'],[.68,26,6.3,.8,'Grass and scrub'],[.5,20,5.4,1.3,'Sand'],[.42,21,5,.9,'Snow'],[.8,43,7.8,.25,'Salt'],[.45,7,3,3,'Water']];
const WH=[[.8,1.42],[-.8,1.42],[.8,-1.45],[-.8,-1.45]],SAG=.13,SK=9.8/4/SAG,SD=2.5;
const car={x:0,y:0,z:0,yaw:0,vx:0,vy:0,vz:0,p:0,r:0,vp:0,vr:0,st:0,wr:0,spin:0,c:[0,0,0,0],w:[0,0,0,0],on:4,surf:0,vf:0,vs:0,hit:0,land:0,slip:0,wet:0,gas:0,air:0,safe:[0,0,0],dist:0,tune:1,sens:1,grip:1,wade:1.05,soft:1};
function putCar(x,z,yaw){const h=height(x,z);Object.assign(car,{x,z,yaw,y:h+.05,vf:0,vs:0,vx:0,vy:0,vz:0,p:0,r:0,vp:0,vr:0,st:0,wr:0,c:[.1,.1,.1,.1],w:[0,0,0,0],wet:0,hit:0,land:0,air:0,safe:[x,z,yaw]})}
// things you can't drive through: the game fills these two in
let solidNear=()=>[],houseNear=()=>HOUSE;
function carStep(dt,I){const C_=car,s=sin(C_.yaw),c=cos(C_.yaw),gh=height(C_.x,C_.z),k=C_.surf=surface(C_.x,C_.z,gh),S=SURF[k],ground=C_.on/4,mu=S[0]*(k?C_.grip:1);
 let vf=C_.vx*s+C_.vz*c,vs=C_.vx*c-C_.vz*s;const sp=abs(vf),top=S[1]*C_.tune,e=1.4,slope=(height(C_.x+s*e,C_.z+c*e)-height(C_.x-s*e,C_.z-c*e))/(2*e);
 // steering gets gentler with speed
 C_.st+=clamp(I.steer-C_.st,-dt*(abs(I.steer)>abs(C_.st)?7:10)*C_.sens,dt*(abs(I.steer)>abs(C_.st)?7:10)*C_.sens);const ang=C_.st*mix(.6,.125,ss(0,34,sp)**.7)*mix(1,C_.sens,.7),hb=I.hand&&sp>3;
 let want=-vf*Math.tan(ang)/2.87*(hb?1.7:1),lim=mu*9.8*(hb?1.75:1.4)*mix(1,C_.sens,.4)/max(3,sp);want=clamp(want,-lim,lim);if(ground>.2)C_.wr+=(want-C_.wr)*min(1,dt*14);else C_.wr*=exp(-dt*.4);C_.yaw+=C_.wr*dt;
 let a=0;if(ground>.2){if(I.gas>0){const q=vf/top;a+=S[2]*C_.tune*I.gas*(vf<0?1.6:max(0,1-q*q*q))*ss(1.05,.55,slope)}
  if(I.brake>0){if(vf>.6)a-=(6+5*mu)*I.brake;else a-=3.6*I.brake*max(0,1+vf/7)}
  if(hb)a-=4.5*mu*Math.sign(vf);a-=Math.sign(vf)*min(sp*2,S[3]+.0009*vf*vf*3)*(I.gas?0.25:1);if(sp>top)a-=Math.sign(vf)*(sp-top)*1.6;
  const g=9.8*slope/sqrt(1+slope*slope);if(!I.gas&&!I.brake&&sp<.5&&abs(slope)<.5){vf*=exp(-dt*8);a=0}else a-=g*.72}
 const v0=vs,gr=mu*9.8*(hb?.42:1.6)*dt*max(.15,ground);vs-=clamp(vs,-gr,gr);if(ground>.2)vs*=exp(-dt*(hb?.3:2.2)*mu);const lat=(vs-v0)/dt;vf+=a*dt;C_.slip=ground>.2?abs(vs)+(hb?sp*.25:0):0;
 {const s=sin(C_.yaw),c=cos(C_.yaw);C_.vx=vf*s+vs*c;C_.vz=vf*c-vs*s}
 C_.vf=vf;C_.vs=vs;C_.gas=I.gas;C_.x+=C_.vx*dt;C_.z+=C_.vz*dt;C_.dist+=abs(vf)*dt;
 // four springs hold the body up
 C_.vy-=9.8*dt;const sy=sin(C_.yaw),cy=cos(C_.yaw);let on=0;for(let i=0;i<4;i++){const[lx,lz]=WH[i],wx=C_.x+lx*cy+lz*sy,wz=C_.z-lx*sy+lz*cy,g=max(-1.5,height(wx,wz)),hp=C_.y+lz*sin(C_.p)+lx*sin(C_.r);let q=g-hp+SAG;const d=clamp((q-C_.c[i])/dt,-5,5);C_.c[i]=q;if(q>0){on++;const F=max(0,SK*(min(q,.36)+max(0,q-.3)*5)+SD*d)*dt;C_.vy+=F;C_.vp+=F*lz/1.5;C_.vr+=F*lx/.62;if(q>.45){C_.y+=(q-.45)*.5;C_.vy=max(C_.vy,0)}}C_.w[i]=clamp(q-SAG,-.2,.2)}
 if(on)C_.vp+=clamp(a,-9,9)*.16*dt,C_.vr+=clamp(lat,-10,10)*.34*dt;C_.vp*=exp(-dt*1.2);C_.vr*=exp(-dt*1.6);C_.p=clamp(C_.p+C_.vp*dt,-.75,.75);C_.r=clamp(C_.r+C_.vr*dt,-.6,.6);if(abs(C_.p)===.75)C_.vp=0;if(abs(C_.r)===.6)C_.vr=0;
 const fall=-C_.vy;C_.y+=C_.vy*dt;if(!on)C_.air+=dt;else{if(C_.air>.28)C_.land=max(C_.land,C_.air);C_.air=0}C_.on=on;C_.spin+=vf/.4*dt+(I.gas&&C_.slip>1?dt*9:0);
 // bumping into things
 for(const oz of[1.55,0,-1.55]){const px=C_.x+sin(C_.yaw)*oz,pz=C_.z+cos(C_.yaw)*oz,R=.95;
  const push=(nx,nz,d)=>{C_.x+=nx*d;C_.z+=nz*d;const v=C_.vx*nx+C_.vz*nz;if(v<0){C_.vx-=nx*v*1.2;C_.vz-=nz*v*1.2;C_.hit=max(C_.hit,-v);C_.wr+=(oz?Math.sign(oz):0)*clamp(nx*cos(C_.yaw)-nz*sin(C_.yaw),-1,1)*min(2,-v*.12)}};
  for(const t of solidNear(px,pz)){const dx=px-t[0],dz=pz-t[1],d=hypot(dx,dz)||.01,q=R+t[2]-d;if(q>0)push(dx/d,dz/d,q)}
  for(const h of houseNear(px,pz)){const dx=px-h.x,dz=pz-h.z;if(abs(dx)>10||abs(dz)>10)continue;const S_=typeof SOLID!=='undefined'&&SOLID[h.k]||[4,4.5],c=cos(h.a),s=sin(h.a),lx=dx*c-dz*s,lz=dx*s+dz*c,qx=clamp(lx,-S_[0],S_[0]),qz=clamp(lz,-S_[1],S_[1]);let ex=lx-qx,ez=lz-qz,d=hypot(ex,ez);if(d>=R)continue;let q=R-d;if(d<.001){if(S_[0]-abs(lx)<S_[1]-abs(lz)){ex=Math.sign(lx);ez=0;q=R+S_[0]-abs(lx)}else{ex=0;ez=Math.sign(lz);q=R+S_[1]-abs(lz)}d=1}ex/=d;ez/=d;push(ex*c+ez*s,-ex*s+ez*c,q)}}
 if(gh>.3&&on>2&&slope<.5&&abs(slope)<.5){C_.safeT=(C_.safeT||0)+dt;if(C_.safeT>1.2){C_.safeT=0;C_.safe2=C_.safe;C_.safe=[C_.x,C_.z,C_.yaw]}}C_.wet=gh<-C_.wade?C_.wet+dt:0}
// the quickest way between two towns by road
function route(a,b){const D=TOWN.map(()=>1e9),P=TOWN.map(()=>-1),done=[];D[a]=0;for(;;){let u=-1;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0||u===b)break;done[u]=1;for(const ri of TOWN[u].roads){const r=roadPts[ri],v=r.a===u?r.b:r.a,d=D[u]+r.L*(r.seal?1:1.25);if(d<D[v]){D[v]=d;P[v]=ri}}}const o=[];for(let v=b;v!==a&&P[v]>=0;){const ri=P[v],r=roadPts[ri];o.unshift([ri,r.b===v]);v=r.b===v?r.a:r.b}return o}
if(typeof module!=='undefined')Object.assign(module.exports,{car,putCar,carStep,SURF,route});

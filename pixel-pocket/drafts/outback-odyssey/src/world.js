// ---------- the whole country: no drawing, so node can read it too. Metres, x east, z south. Never change SEED, DEG, the coast or the order of TOWN: saves use them ----------
const {sin,cos,abs,min,max,floor,hypot,PI,sqrt,atan2,exp,round}=Math,TAU=PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const SEED=1788,DEG=300,LON=133.6,LAT=-26.6,X=l=>(l-LON)*DEG,Z=l=>(LAT-l)*DEG,GX=24,GW=560,GH=480,OX=-GW*GX/2,OZ=-GH*GX/2;
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul((s|0)+SEED,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const rng=s=>{s=(s*7919+SEED)|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function noise(x,y,s=0){const a=floor(x),b=floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return mix(mix(hash(a,b,s),hash(a+1,b,s),p),mix(hash(a,b+1,s),hash(a+1,b+1,s),p),q)*2-1}
const fbm=(x,y,o,s=0)=>{let a=.5,t=0;for(let i=0;i<o;i++){t+=noise(x,y,s+i*17)*a;x=x*2.03+11.3;y=y*2.03-7.1;a*=.5}return t};
const ridge=(x,y,o,s=0)=>{let a=.55,t=0,w=1;for(let i=0;i<o;i++){let n=1-abs(noise(x,y,s+i*31));n*=n;t+=n*a*w;w=clamp(n*1.6);x=x*2.07+3.7;y=y*2.07+9.2;a*=.5}return t};
// the coast, clockwise from the north west (longitude, latitude), and the island in the south
const COAST=[[113.6,-22.4],[113.4,-24.4],[114.1,-26.6],[115.3,-30],[115.8,-32.2],[115,-34.2],[117.9,-35.1],[120.6,-33.9],[123.8,-33.9],[126,-32.3],[129,-31.7],[131.4,-31.6],[134,-32.9],[135.5,-34.8],[136.7,-33.6],[137.8,-32.5],[137.3,-35.1],[138.4,-34.4],[138.5,-35.6],[139.7,-37],[141,-38.1],[143.5,-38.8],[144.8,-38],[146.3,-39.1],[148,-37.9],[150,-37.4],[151.1,-34],[152.7,-32],[153.5,-28.5],[153,-25.4],[151,-23.5],[149.1,-21],[146.6,-19],[146,-16.9],[145.3,-14.8],[143.7,-14.2],[142.6,-10.8],[141.7,-13],[141.5,-16],[140.6,-17.6],[138.8,-17],[136,-15.6],[135.7,-14.6],[136.8,-12.3],[134.8,-12],[132.7,-11.4],[130.8,-12.4],[129.7,-14.7],[128.2,-14.9],[126.4,-13.9],[124.6,-15.8],[123.5,-17.3],[122.2,-18],[121,-19.6],[119,-20],[116.8,-20.6]].map(p=>[X(p[0]),Z(p[1])]);
const TAS=[[144.7,-40.6],[146.4,-41.1],[148.3,-40.8],[148.2,-42.2],[147.6,-43.2],[146.3,-43.6],[145.3,-42.4]].map(p=>[X(p[0]),Z(p[1])]);
function polyDist(P,x,z){let d=1e9,ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,az]=P[j],[bx,bz]=P[i],ex=bx-ax,ez=bz-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez));d=min(d,hypot(x-ax-ex*t,z-az-ez*t));if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)ins=!ins}return ins?d:-d}
const blob=(x,z,lo,la,rx,rz)=>{const a=(x-X(lo)+noise(x/700,z/700,55)*230)/(rx*DEG),b=(z-Z(la)+noise(x/650,z/650,56)*230)/(rz*DEG);return 1-ss(.55,1,sqrt(a*a+b*b)+fbm(x/420,z/420,2,5)*.3)};
// how much of each kind of country a spot is. red desert, dunes, salt, farm, rainforest, alps, tropical north, plain, scrub
const B={red:0,dune:1,salt:2,farm:3,rain:4,alps:5,north:6,plain:7,scrub:8,beach:9};const BN=['The Red Heart','The Long Dunes','Lake Shimmer','Golden Country','The Green Cape','The High Country','The Top End','The Empty Plain','Mulga Country','The Coast'];
function biome(x,z,o=new Float32Array(10)){const lo=x/DEG+LON,la=LAT-z/DEG;o.fill(0);
 o[2]=ss(.35,.6,blob(x,z,137.2,-28.8,1.9,1.5));o[5]=max(blob(x,z,147.6,-36,2.6,2.3),blob(x,z,146.5,-42.2,2,1.7)*.9);o[4]=max(blob(x,z,145.2,-16.4,3.1,5.2),blob(x,z,148.2,-21.3,2,2.2)*.9)*(1-o[5]);
 o[1]=blob(x,z,124.6,-23.6,5,3.6)*(1-o[2]);o[0]=blob(x,z,132.8,-24.4,5.6,4)*(1-o[1]);o[7]=blob(x,z,127.6,-30.6,5,2)*(1-o[0]);
 o[6]=ss(-20.4,-17.2,la)*(1-o[4]);o[3]=max(ss(141.5,145,lo)*ss(-24,-27,la),blob(x,z,117,-32,3,3.2),ss(-31.3,-33.5,la)*ss(133,136,lo))*(1-o[5])*(1-o[4])*(1-o[2]);
 let s=0;for(let i=0;i<8;i++)s+=o[i];o[8]=max(0,1-s);s=max(1,s);for(let i=0;i<8;i++)o[i]/=s;return o}
// things with their own shape: [x, z, radius, height, kind]
const BUTTE=[[131,-25.3,210,118,1],[130.35,-25.15,95,62,2],[130.1,-25.3,80,78,2],[130.3,-25.45,70,52,2],[134.6,-23.3,150,70,3],[126.8,-17.1,120,64,3],[128.3,-17.3,95,48,3],[127.5,-16.5,140,80,3],[117.6,-24.6,190,95,1],[138.9,-31.2,170,74,3]].map(b=>[X(b[0]),Z(b[1]),...b.slice(2)]);
const LAGOON=[[133.9,-20.9,70],[141.6,-25.8,85],[131.3,-14,120],[143.6,-32.4,90],[129.3,-26.4,48],[146.1,-27.6,60],[117.4,-28.9,55],[124.9,-28.2,46]].map(b=>[X(b[0]),Z(b[1]),b[2]]);
const bt=new Float32Array(10);
function macro(x,z){const wob=fbm(x/260,z/260,3,2)*85,d=max(polyDist(COAST,x,z),polyDist(TAS,x,z))+wob,lo=x/DEG+LON,o=biome(x,z,bt);
 if(d<-160)return[-22,d];const cliff=ss(.2,.7,o[7])*1;let h=d<0?d*.16:mix(7*ss(0,150,d)+d*.012,34*ss(4,60,d),cliff);h=max(h,-22);const inl=ss(60,420,d);
 const roll=fbm(x/520,z/520,4,9);h+=inl*((roll+.35)*26*(1-o[2])*(1-o[7]*.85)+4);
 h+=o[5]*inl*(ridge(x/900,z/900,5,40)*330+30);h+=o[4]*inl*(ridge(x/620,z/620,4,50)*120);h+=o[0]*inl*pow3(ridge(x/1500+3,z/420,4,60))*150;
 h+=o[6]*inl*(()=>{const n=fbm(x/380,z/380,3,70)*1.6+.15,st=floor(n*3)/3+ss(.55,.95,n*3-floor(n*3))/3;return max(0,st)*62})();
 const div=exp(-((d-720)**2)/(2*300*300))*ss(143,147,lo)*(1-o[5])*(1-o[4]);h+=div*ridge(x/700,z/700,4,80)*120;
 if(o[1]>.01){const q=z/78+fbm(x/600,z/300,2,90)*1.5,w=.5+.5*sin(q*TAU/1);h+=o[1]*inl*pow3(w)*(11+5*noise(x/300,z/160,91))}
 h=mix(h,6.5,o[2]);
 for(const[bx,bz,r,bh,k]of BUTTE){const dx=x-bx,dz=z-bz;if(abs(dx)>r*1.9||abs(dz)>r*1.9)continue;const a=atan2(dz,dx),q=hypot(dx,dz*(k===1?1.45:1))/r*(1+.13*noise(cos(a)*2+bx,sin(a)*2+bz,7)),t=k===3?1-ss(.62,.8,q)*.72-ss(.8,1.25,q)*.28:k===2?sqrt(max(0,1-q*q*1.05)):(1-ss(.72,1,q))*(1-.16*q*q);h=max(h,mix(h,12,ss(2,1.1,q))+bh*max(0,t))}
 for(const[lx,lz,r]of LAGOON){const q=hypot(x-lx,z-lz)/r*(1+.2*noise(x/60,z/60,8));if(q<4)h=mix(mix(4.5,h,ss(1.15,4,q)),-3.5,1-ss(.7,1.12,q))}
 return[h,d]}
const pow3=v=>v*v*v;
const G=new Float32Array(GW*GH),CD=new Float32Array(GW*GH);
// the grid is read through a smooth 3 by 3 blend, so the land never shows corners
function read(A,x,z){const fx=(x-OX)/GX,fz=(z-OZ)/GX,ix=clamp(round(fx),1,GW-2),iz=clamp(round(fz),1,GH-2),u=clamp(fx-ix,-.5,.5),v=clamp(fz-iz,-.5,.5),a0=.5*(.5-u)**2,a1=.75-u*u,a2=.5*(.5+u)**2,b0=.5*(.5-v)**2,b1=.75-v*v,b2=.5*(.5+v)**2,k=iz*GW+ix;return b0*(a0*A[k-GW-1]+a1*A[k-GW]+a2*A[k-GW+1])+b1*(a0*A[k-1]+a1*A[k]+a2*A[k+1])+b2*(a0*A[k+GW-1]+a1*A[k+GW]+a2*A[k+GW+1])}
// ---------- towns (our own names) and the roads between them ----------
// name, longitude, latitude, size, look
const TOWN=[['Wattle Creek',146.6,-31.6,3,'farm'],['Gumnut Bay',150.2,-34.6,3,'coast'],['Billy Gap',147.1,-34.3,2,'alps'],['Snowy Hut',147.9,-36.3,1,'alps'],['Port Galah',141.5,-37.2,2,'coast'],['Dusty Corner',142.4,-29.6,2,'dust'],['Lake Shimmer',138.5,-30,1,'dust'],['Opal Hollow',134.9,-28.6,2,'dust'],['Red Heart',133.5,-24.1,3,'dust'],['Domes Camp',131.6,-25.9,1,'dust'],['Mango Landing',145,-18.7,2,'rain'],['Cape Lantern',143,-12.5,1,'rain'],['Coral Point',149.6,-23.2,3,'coast'],['Longshadow',142.9,-23.2,2,'dust'],['Crocodile Crossing',132.4,-13.9,2,'north'],['Boab Flat',127.2,-17.9,2,'north'],['Pearl Beach',122.9,-18.7,2,'coast'],['Ironbark Ridge',119,-22.7,2,'dust'],['Dune End',121.9,-25.8,1,'dust'],['Goldpan',121.3,-30.4,2,'dust'],['Sandalwood',116.6,-31.6,3,'coast'],['Whale Head',118.6,-34.4,1,'coast'],['Nowhere Much',128.5,-30.9,1,'dust'],['Cuttle Cove',135.2,-33.3,1,'coast']].map((t,i)=>({i,n:t[0],x:X(t[1]),z:Z(t[2]),k:t[3],look:t[4],y:0,roads:[]}));
// from, to, 1 sealed or 0 dirt, how wiggly
const ROAD=[[0,1,1],[0,2,1],[2,3,1,1.6],[2,4,1],[2,1,0,1.5],[0,5,1],[4,23,1],[5,6,0],[6,23,0],[6,7,0],[7,8,1],[7,9,0],[9,8,1],[5,13,0],[13,8,1],[13,12,1],[0,12,1],[12,10,1],[10,13,0],[10,11,0,1.5],[8,14,1],[10,14,0],[14,15,1],[15,16,1],[16,17,1],[17,20,1],[17,18,0],[18,19,0],[18,9,0,1.3],[19,20,1],[20,21,1],[21,19,0],[19,22,1],[22,23,1],[22,7,0],[15,8,0]];
const SEG=[],CELL=new Map(),CS=48,RW=4.2,roadPts=[];const ck=(a,b)=>a*4096+b;
const makeWorld=()=>{for(const _ of worldSteps());};
function*worldSteps(){for(let j=0;j<GH;j++){if(j%12===0)yield j/GH*.9;for(let i=0;i<GW;i++){const[h,d]=macro(OX+i*GX,OZ+j*GX);G[j*GW+i]=h;CD[j*GW+i]=d}}yield .92;
 for(const t of TOWN){let s=0;for(let a=0;a<8;a++)s+=max(3.5,read(G,t.x+cos(a*PI/4)*70,t.z+sin(a*PI/4)*70));t.y=clamp(s/8,3.6,230)}
 ROAD.forEach((r,ri)=>{const A=TOWN[r[0]],C=TOWN[r[1]],wig=r[3]||1,L=hypot(C.x-A.x,C.z-A.z),n=max(3,round(L/330)),P=[[A.x,A.z]];const px=-(C.z-A.z)/L,pz=(C.x-A.x)/L;
  for(let k=1;k<n;k++){const t=k/n,bx=mix(A.x,C.x,t),bz=mix(A.z,C.z,t),env=sin(t*PI)**.6;let best=1e9,bo=0;for(let o=-5;o<=5;o++){const off=(o*64+noise(k*1.7,ri*9.1,33)*120*wig)*env,x=bx+px*off,z=bz+pz*off,h=read(G,x,z),d=read(CD,x,z),sl=abs(read(G,x+40,z)-h)+abs(read(G,x,z+40)-h);const c=sl*2.2+(h<4?400:0)+(d<90?300:0)+abs(o)*3+h*.16+hash(k,o,ri)*16+(P.length>1?abs(off-P.off)*.13:0);if(c<best){best=c;bo=off}}P.off=bo;P.push([bx+px*bo,bz+pz*bo])}
  P.push([C.x,C.z]);const Q=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)],m=round(hypot(c[0]-b[0],c[1]-b[1])/12);for(let k=0;k<m;k++){const t=k/m,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);Q.push([f(0),f(1),0])}}Q.push([C.x,C.z,0]);
  for(const q of Q)q[2]=max(3.6,read(G,q[0],q[1]));const N=Q.length;Q[0][2]=A.y;Q[N-1][2]=C.y;const lo=5,hi=N-6;for(let i=0;i<=lo;i++){Q[i][2]=A.y;Q[N-1-i][2]=C.y}for(let it=0;it<90;it++)for(let i=lo+1;i<hi;i++)Q[i][2]=max(3.4,(Q[i-1][2]+Q[i][2]*2+Q[i+1][2])/4);const g=1.75;for(let it=0;it<3;it++){for(let i=lo+1;i<hi;i++)Q[i][2]=clamp(Q[i][2],Q[i-1][2]-g,Q[i-1][2]+g);for(let i=hi-1;i>lo;i--)Q[i][2]=clamp(Q[i][2],Q[i+1][2]-g,Q[i+1][2]+g)}for(let it=0;it<8;it++)for(let i=lo+1;i<hi;i++)Q[i][2]=(Q[i-1][2]+Q[i][2]*2+Q[i+1][2])/4;
  let s=0;const len=[0];for(let i=1;i<N;i++){s+=hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);len.push(s)}roadPts.push({p:Q,len,seal:r[2],a:r[0],b:r[1],L:s});A.roads.push(ri);C.roads.push(ri);
  for(let i=0;i<N-1;i++){const a=Q[i],b=Q[i+1],id=SEG.length;SEG.push([a[0],a[1],b[0]-a[0],b[1]-a[1],a[2],b[2],len[i],len[i+1],r[2],ri]);const R=46;for(let u=floor((min(a[0],b[0])-R-OX)/CS);u<=floor((max(a[0],b[0])+R-OX)/CS);u++)for(let v=floor((min(a[1],b[1])-R-OZ)/CS);v<=floor((max(a[1],b[1])+R-OZ)/CS);v++){const k=ck(u,v);let l=CELL.get(k);if(!l)CELL.set(k,l=[]);l.push(id)}}});
 makeTowns()}
// nearest road: d distance, s side distance, l length along, seal; y is the road's height blended over every road close by
const RD={d:99,s:0,l:0,seal:0,y:0,ri:-1,dx:1,dz:0};
function road(x,z){RD.d=99;RD.ri=-1;const l=CELL.get(ck(floor((x-OX)/CS),floor((z-OZ)/CS)));if(!l)return RD;let w=0,y=0;for(const id of l){const g=SEG[id],e2=g[2]*g[2]+g[3]*g[3],t=clamp(((x-g[0])*g[2]+(z-g[1])*g[3])/e2),qx=x-g[0]-g[2]*t,qz=z-g[1]-g[3]*t,d=sqrt(qx*qx+qz*qz);if(d>46)continue;const k=1/((d+.6)**4);w+=k;y+=k*mix(g[4],g[5],t);if(d<RD.d){const L=sqrt(e2);RD.d=d;RD.s=(qx*-g[3]+qz*g[2])/L;RD.l=mix(g[6],g[7],t);RD.seal=g[8];RD.ri=g[9];RD.dx=g[2]/L;RD.dz=g[3]/L}}if(w)RD.y=y/w;return RD}
const townNear=new Map();
function height(x,z){let h=read(G,x,z);if(h>1)h+=(noise(x/23,z/23,3)*.55+noise(x/9,z/9,4)*.16)*ss(1,5,h);const r=road(x,z);if(r.d<44)h=mix(r.y-.02,h,ss(RW+1.6,r.d>5&&abs(h-r.y)>9?44:26,r.d));
 const q=floor((x-OX)/400)*64+floor((z-OZ)/400),l=townNear.get(q);if(l)for(const t of l){const d=hypot(x-t.x,z-t.z);if(d<t.r*1.9)h=mix(t.y,h,ss(t.r*.95,t.r*1.9,d))}return h}
const coast=(x,z)=>read(CD,x,z);
function normal(x,z,e=1.6){const a=height(x-e,z)-height(x+e,z),b=height(x,z-e)-height(x,z+e),l=sqrt(a*a+b*b+4*e*e);return[a/l,2*e/l,b/l]}
// ---------- buildings stand along the roads that come into each town ----------
const HOUSE=[];
const LOOKS={farm:['pub','store','cottage','cottage','hall','cottage','silo','shed','cottage','tank','cottage'],coast:['store','surf','beach','beach','pub','beach','cottage','beach','surf','beach'],alps:['lodge','store','lodge','cottage','lodge','shed'],dust:['servo','pub','cottage','shed','tank','cottage','windmill','store','shed'],rain:['stilt','store','stilt','stilt','pub','stilt','shed'],north:['stilt','servo','pub','stilt','tank','shed','stilt']};
function makeTowns(){for(const t of TOWN){t.r=64+t.k*22;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const q=(floor((t.x-OX)/400)+u)*64+floor((t.z-OZ)/400)+v;(townNear.get(q)||townNear.set(q,[]).get(q)).push(t)}
  const r=rng(t.i+50),list=LOOKS[t.look],want=4+t.k*4;let n=0;const spots=[];for(const ri of t.roads){const R=roadPts[ri],f=R.a===t.i;for(let s=20;s<t.r+6;s+=19+r()*4)for(const side of[-1,1]){const d=f?s:R.L-s;let i=0;while(i<R.len.length-2&&R.len[i+1]<d)i++;const a=R.p[i],b=R.p[i+1],k=(d-R.len[i])/(R.len[i+1]-R.len[i]),L=hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L,off=side*(15.5+r()*2);spots.push([mix(a[0],b[0],k)-tz*off,mix(a[1],b[1],k)+tx*off,atan2(tx*side,tz*side),s])}}
  spots.sort((a,b)=>a[3]-b[3]);for(const p of spots){if(n>=want)break;if(road(p[0],p[1]).d<12.5)continue;if(HOUSE.some(h=>hypot(h.x-p[0],h.z-p[1])<16.5))continue;const k=n<list.length?list[n]:['cottage','shed'][n%2];HOUSE.push({x:p[0],z:p[1],y:0,a:p[2],k,t:t.i,c:hash(t.i,n,3)});n++}}
 for(const h of HOUSE)h.y=height(h.x,h.z)}
// ---------- colours of the ground ----------
const C=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
const GC=[[C('c4562b'),C('a8431f')],[C('d9743a'),C('c25a28')],[C('f1ebe2'),C('dfd5cc')],[C('c9b159'),C('93a04a')],[C('4f8a3c'),C('3b7434')],[C('7f9a55'),C('68824a')],[C('b08c4a'),C('7f9146')],[C('c0a468'),C('a98d58')],[C('bb7a48'),C('a08350')],[C('f0dcae'),C('e6cd97')]];
const gb=new Float32Array(10);
function ground(x,z,h,ny,o=[0,0,0]){const b=biome(x,z,gb),n=clamp(.5+fbm(x/95,z/95,3,20)*1.25),m=noise(x/17,z/17,21)*.5+.5;let r=0,g=0,l=0;for(let i=0;i<9;i++)if(b[i]>.003){const t=clamp(n*.8+m*.2),p=GC[i][0],q=GC[i][1];r+=b[i]*mix(p[0],q[0],t);g+=b[i]*mix(p[1],q[1],t);l+=b[i]*mix(p[2],q[2],t)}
 const d=coast(x,z),bc=max((1-ss(3.2,6.4,h+noise(x/30,z/30,22)*.8))*(d<260?1:.55),0)*(1-b[2]);r=mix(r,GC[9][0][0],bc);g=mix(g,GC[9][0][1],bc);l=mix(l,GC[9][0][2],bc);
 const rk=ss(.86,.7,ny),red=clamp(b[0]+b[1]+b[6]*.8+b[8]*.7+b[7]*.3),rc=mix3([.47,.45,.42],[.66,.27,.13],red);r=mix(r,rc[0],rk);g=mix(g,rc[1],rk);l=mix(l,rc[2],rk);
 const sn=b[5]*ss(95,150,h+noise(x/40,z/40,23)*26)*ss(.58,.8,ny);r=mix(r,.95,sn);g=mix(g,.97,sn);l=mix(l,1,sn);o[0]=r;o[1]=g;o[2]=l;return o}
// what the wheels feel: 0 sealed, 1 dirt road, 2 grass and scrub, 3 sand, 4 snow, 5 salt, 6 water
function surface(x,z,h){const r=road(x,z);if(r.d<RW+.6)return r.seal?0:1;if(h<-.15)return 6;const b=biome(x,z,gb);if(b[2]>.6)return 5;if(b[5]>.4&&h>120)return 4;if(h<4.5&&coast(x,z)<260||b[1]>.5)return 3;return 2}
// ---------- plants and rocks, the same every time for the same square ----------
const VC=96,PL=['gum','ghost','mulga','spinifex','saltbush','jungle','palm','fern','snowgum','pine','boab','banksia','grasstree','rock','mound','tuft','wheat','flower','redrock','log'],PI_=Object.fromEntries(PL.map((n,i)=>[n,i]));
const HARD={gum:.55,ghost:.5,jungle:.7,palm:.35,snowgum:.4,pine:.45,boab:1.5,rock:1.1,redrock:1.25,mound:.75,log:.9,mulga:0,banksia:.3};
// [kind, tries a square, which country, smallest gap to the road, size from, size to]
const GROW=[['gum',13,[0,0,0,.42,.1,.55,.45,0,.22],8,.8,1.5],['ghost',7,[.3,.05,0,0,0,0,.35,0,.2],8,.8,1.35],['mulga',26,[.5,.15,0,.06,0,0,.3,.06,.8],6.5,.7,1.5],['jungle',64,[0,0,0,0,.95,0,0,0,0],8,.75,1.6],['palm',12,[0,0,0,0,.6,0,.25,0,0],7.5,.8,1.4],['snowgum',18,[0,0,0,0,0,.7,0,0,0],7.5,.7,1.3],['pine',26,[0,0,0,.03,0,.62,0,0,0],8,.7,1.5],['boab',2,[0,0,0,0,0,0,.6,0,0],10,.8,1.5],['banksia',9,[0,0,0,.14,.1,0,0,.1,.12],7,.8,1.4],['grasstree',6,[.05,0,0,.18,0,0,.1,.05,.3],6.5,.8,1.4],['mound',9,[.03,0,0,0,0,0,.6,0,0],8,.6,1.6],['rock',5,[0,0,0,.18,.3,.75,.1,.1,.1],9,.5,1.7],['redrock',7,[.45,.05,0,0,0,0,.35,.08,.3],9,.5,1.8],['log',3,[.1,0,0,.25,.2,.3,.2,0,.25],8,.7,1.3]];
const LOW=[['spinifex',300,[.62,.3,0,0,0,0,.3,.06,.4],5.6,.6,1.35],['saltbush',170,[.12,.03,.05,.08,0,0,0,.6,.35],5.6,.6,1.3],['fern',260,[0,0,0,0,.8,.1,0,0,0],5.4,.7,1.5],['tuft',520,[.02,0,0,.8,.3,.62,.62,.16,.16],5,.6,1.3],['flower',90,[.05,.02,0,.25,.1,.5,.1,.1,.12],5,.8,1.3]];
const vb=new Float32Array(10);
function plants(cx,cz,low){const r=rng(cx*7717+cz*131+(low?9:1)),out={},x0=OX+cx*VC,z0=OZ+cz*VC,clump=.35+1.3*ss(-.25,.35,noise(cx*.43,cz*.43,77));const pdx=floor((x0-OX)/400),near=[];for(const t of TOWN)if(abs(t.x-x0-48)<t.r+70&&abs(t.z-z0-48)<t.r+70)near.push(t);
 if(coast(x0+48,z0+48)<-90)return out;biome(x0+48,z0+48,vb);for(const[k,n,w,gap,s0,s1]of low?LOW:GROW){let p=0;for(let i=0;i<9;i++)p+=w[i]*vb[i];if(p<.01)continue;const m=n*(low?1:clump);let l=null;for(let i=0;i<m;i++){const a=r(),b=r(),c=r(),e=r(),f=r();if(c>p)continue;const x=x0+a*VC,z=z0+b*VC,rd=road(x,z).d;if(rd<gap)continue;const h=height(x,z);if(h<(k==='palm'?2.2:k==='tuft'||k==='fern'?1.4:4.6))continue;if(near.length&&!low&&(near.some(t=>hypot(t.x-x,t.z-z)<t.r*.9)&&c>p*.12||HOUSE.some(q=>abs(q.x-x)<13&&abs(q.z-z)<13)))continue;if(low&&near.length&&HOUSE.some(q=>abs(q.x-x)<9&&abs(q.z-z)<9))continue;
   if(!low||k==='tuft'){const sl=abs(height(x+3,z)-h)+abs(height(x,z+3)-h);if(sl>(k==='rock'||k==='redrock'?6:2.6))continue}if(k!=='rock'&&k!=='pine'&&k!=='snowgum'&&vb[5]>.3&&h>185)continue;(l||(l=out[k]=[])).push(x,h-.06,z,mix(s0,s1,e*e*.6+e*.4),f*TAU,.82+b*.36)}}return out}
const placeName=(x,z)=>{for(const t of TOWN)if(hypot(t.x-x,t.z-z)<t.r+20)return t.n;const d=coast(x,z);if(d<130)return BN[9];const b=biome(x,z,gb);let m=0;for(let i=1;i<9;i++)if(b[i]>b[m])m=i;return BN[m]};
if(typeof module!=='undefined')module.exports={makeWorld,height,ground,road,coast,TOWN,HOUSE,plants,roadPts,SEG,surface,normal,biome,OX,OZ,GW,GH,GX,VC,X,Z,G,CD};

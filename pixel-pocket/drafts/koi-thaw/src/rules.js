// ---------- rules: no drawing in here, so balance.js can play it in node ----------
const HX=26,SQ=Math.sqrt(3),DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],TIERS=12;
const SIZE=p=>Math.min(11,8+Math.ceil(p/2)),VAL=p=>Math.pow(2,p);
const baseHp=p=>p<BASE.length?BASE[p]:BASE[7]*Math.pow(3.5,p-7);
const UP={str:{n:'Strong noses',d:'Every bump hits 25% harder',c:20,g:2.5},spd:{n:'Quick tails',d:'Koi swim 6% faster',c:60,g:1.9,max:25},tap:{n:'Big splash',d:'Your taps hit 40% harder',c:40,g:4,max:12},
 val:{n:'Golden scales',d:'15% more coins',c:80,g:2.8},luk:{n:'Lucky bump',d:'4% more chance of a bump that hits 5 times as hard',c:250,g:4,max:10},fry:{n:'Finer eggs',d:'New koi hatch one colour better, and younger ones catch up',c:600,g:55,max:TIERS-1}};
const GEM={cap:{n:'Bigger school',d:'Room for 2 more koi',c:l=>3+l*3,max:4},rich:{n:'Pearl shine',d:'Half as many coins again',c:l=>2+l*2},warm:{n:'Warm current',d:'Koi hit half as hard again',c:l=>2+l*2},
 sun:{n:'Long summer',d:'Sunshine lasts 5 seconds longer',c:l=>2+l*2,max:4},away:{n:'Night swimmers',d:'More coins while you are away, for 4 more hours',c:l=>4+l*3,max:2},auto:{n:'Matchmaker',d:'Koi merge by themselves',c:l=>6,max:1}};
const seeded=x=>()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const px=(q,r)=>HX*SQ*(q+r/2),py=r=>HX*1.5*r,ring=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r)),K=(q,r)=>q*100+r;
function hexAt(x,y){const r=y/(HX*1.5),q=x/(HX*SQ)-r/2,s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);const A=Math.abs(a-q),B=Math.abs(b-r),C=Math.abs(c-s);if(A>B&&A>C)a=-b-c;else if(B>C)b=-a-c;return[a,b]}
const fresh=()=>({v:1,pond:0,hp:null,fish:[0],bought:0,coins:0,total:0,up:{},gem:{},pearls:0,found:[],sun:0,broke:0,taps:0,merged:0,rate:0,at:0,muted:false,seen:0});
const lv=(S,k)=>S.up[k]||0,gm=(S,k)=>S.gem[k]||0;
const cap=S=>12+2*gm(S,'cap'),fishCost=S=>5*Math.pow(1.24,S.bought),upCost=(S,k)=>UP[k].c*Math.pow(UP[k].g,lv(S,k)),gemCost=(S,k)=>GEM[k].c(gm(S,k));
const power=(S,t)=>Math.pow(3.3,t)*Math.pow(1.25,lv(S,'str'))*Math.pow(1.5,gm(S,'warm'));
const coinRate=S=>VAL(S.pond)*Math.pow(1.15,lv(S,'val'))*Math.pow(1.5,gm(S,'rich'));
const tapPower=S=>Math.max(1,S.fish.reduce((a,t)=>a+power(S,t),0)*.1)*Math.pow(1.4,lv(S,'tap'));
function world(S,rand=Math.random){const W={S,rand,cells:[],idx:new Map(),front:[],fish:[],ev:[],left:0,far:1,sunT:0,nid:1};openPond(W);S.fish.forEach(t=>addFish(W,t));return W}
function openPond(W){const S=W.S,p=S.pond,n=SIZE(S.pond),r=seeded(S.pond*977+31);W.cells=[];W.idx.clear();for(let q=-n;q<=n;q++)for(let b=-n;b<=n;b++)if(ring(q,b)<=n){const g=ring(q,b),c={q,r:b,x:px(q,b),y:py(b),g,max:baseHp(S.pond)*Math.pow(p?1.3+.2/p:2.7,g-2)*(p?1:g===2?.05:g===3?.3:1),hp:0,k:'',sh:r(),i:W.cells.length,hot:0};W.idx.set(K(q,b),c);W.cells.push(c)}
 const pick=(a,b,k)=>{for(let i=0;i<500;i++){const c=W.cells[r()*W.cells.length|0];if(c.g>=a&&c.g<=b&&!c.k&&!DIRS.some(d=>{const m=W.idx.get(K(c.q+d[0],c.r+d[1]));return m&&m.k})){c.k=k;return}}};
 pick(3,3,'pearl');pick(5,5,'pearl');pick(6,7,'pearl');pick(n-1,n,'pearl');pick(4,5,'c'+S.pond%8*2);pick(n-1,n,'c'+(S.pond%8*2+1));
 W.cells.forEach((c,i)=>c.hp=S.hp?c.max*Math.max(0,Math.min(1,S.hp[i]||0)):c.g<2?0:c.max);recount(W);for(const f of W.fish){f.x=f.y=0;f.to=null}}
function recount(W){W.left=0;W.far=1;W.front=[];for(const c of W.cells){if(c.hp>0){W.left++;if(isFront(W,c))W.front.push(c)}else W.far=Math.max(W.far,c.g)}}
const isFront=(W,c)=>DIRS.some(d=>{const m=W.idx.get(K(c.q+d[0],c.r+d[1]));return m&&m.hp<=0});
function addFish(W,t){const a=W.rand()*6.28;W.fish.push({id:W.nid++,t,x:Math.cos(a)*14,y:Math.sin(a)*14,a,to:null,dash:0,w:W.rand()*6.28})}
const sync=W=>{W.S.fish=W.fish.map(f=>f.t)};
function hurt(W,c,d,by){if(c.hp<=0)return 0;const S=W.S,got=Math.min(c.hp,d),gain=got*coinRate(S);c.hp-=d;c.hot=1;S.coins+=gain;S.total+=gain;W.gain=(W.gain||0)+gain;
 if(c.hp<=c.max*1e-9){c.hp=0;S.broke++;S.sun=Math.min(40,S.sun+1);W.left--;W.far=Math.max(W.far,c.g);W.front=W.front.filter(m=>m!==c);for(const e of DIRS){const m=W.idx.get(K(c.q+e[0],c.r+e[1]));if(m&&m.hp>0&&!W.front.includes(m))W.front.push(m)}
  if(c.k==='pearl'){S.pearls++;W.ev.push(['pearl',c])}else if(c.k){const i=+c.k.slice(1),b=c.max*coinRate(S)*12;S.coins+=b;S.total+=b;const isNew=!S.found.includes(i);if(isNew)S.found.push(i);W.ev.push(['found',c,i,b,isNew])}W.ev.push(['break',c]);
  if(!W.left){S.pearls+=2;W.ev.push(['done'])}}else W.ev.push(['hit',c,by]);return gain}
const pickTo=(W,f)=>{let b=null,bd=1e9;for(let i=0;i<4&&W.front.length;i++){const c=W.front[W.rand()*W.front.length|0],d=Math.hypot(c.x-f.x,c.y-f.y)*(.6+W.rand())*(c.hp<c.max?.35:1);if(d<bd){bd=d;b=c}}return b};
const speed=(W,f)=>120*(1+.06*lv(W.S,'spd'))*(W.sunT>0?1.7:1)*(f.dash>0?1.8:1);
function step(W,dt){const S=W.S;if(W.sunT>0)W.sunT-=dt;W.clock=(W.clock||0)+dt;if(W.clock>=2){const r=(W.gain||0)/W.clock;S.rate=S.rate?S.rate*.9+r*.1:r;W.gain=0;W.clock=0}
 if(gm(S,'auto')&&(W.am=(W.am||0)+dt)>1){W.am=0;mergeAny(W)}
 for(const f of W.fish){f.dash-=dt;f.w+=dt*3;if(!f.to||f.to.hp<=0)f.to=pickTo(W,f);
  // swim in a curve towards the ice; once the pond is clear, just potter about
  let want=f.a+Math.sin(f.w)*.8;if(f.to)want=Math.atan2(f.to.y-f.y,f.to.x-f.x);else if(Math.hypot(f.x,f.y)>HX*(W.far||1))want=Math.atan2(-f.y,-f.x);
  let d=((want-f.a)%6.2832+9.4248)%6.2832-3.1416;const v=speed(W,f)*(W.left?1:.45),tr=(f.free>0?1.2:5)*v/120*dt;f.free-=dt*v/120;f.a+=Math.max(-tr,Math.min(tr,d));
  const nx=f.x+Math.cos(f.a)*v*dt,ny=f.y+Math.sin(f.a)*v*dt,h=hexAt(nx+Math.cos(f.a)*9,ny+Math.sin(f.a)*9),c=W.idx.get(K(h[0],h[1]));
  if(c&&c.hp<=0){f.x=nx;f.y=ny}else{const cx=px(h[0],h[1]),cy=py(h[1]),o=hexAt(f.x,f.y);let mx=f.x-cx,my=f.y-cy;const dq=o[0]-h[0],dr=o[1]-h[1];if(ring(dq,dr)===1){mx=px(dq,dr);my=py(dr)}const l=Math.hypot(mx,my)||1;mx/=l;my/=l;
   const vx=Math.cos(f.a),vy=Math.sin(f.a),dot=vx*mx+vy*my;let rx=vx-2*Math.min(dot,-.25)*mx,ry=vy-2*Math.min(dot,-.25)*my;f.a=Math.atan2(ry,rx)+(W.rand()-.5)*.7;f.free=.35;f.to=null;
   if(c){let p=power(S,f.t)*(W.sunT>0?2:1);const lucky=W.rand()<.04*lv(S,'luk');if(lucky)p*=5;f.bump=1;const g=hurt(W,c,p,f);W.ev.push(['bump',f,c,g,lucky])}}
  // never let one get stuck inside the ice
  const w=hexAt(f.x,f.y),m=W.idx.get(K(w[0],w[1]));if(!m||m.hp>0){f.x*=.6;f.y*=.6}}}
function splash(W,x,y){const S=W.S,h=hexAt(x,y),c=W.idx.get(K(h[0],h[1])),p=tapPower(S);S.taps++;let g=0;const near=W.front.filter(m=>Math.hypot(m.x-x,m.y-y)<HX*2.1);for(const m of near)g+=hurt(W,m,m===c?p:p*.4);const go=c&&c.hp>0&&W.front.includes(c)?c:near.find(m=>m.hp>0);if(go)for(const f of[...W.fish].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,3)){f.to=go;f.dash=.8;f.free=0}return g}
function buyFish(W){const S=W.S,c=fishCost(S);if(S.coins<c||W.fish.length>=cap(S))return false;S.coins-=c;S.bought++;addFish(W,Math.min(TIERS-1,lv(S,'fry')));sync(W);return true}
function merge(W,t){const a=W.fish.filter(f=>f.t===t);if(a.length<3||t>=TIERS-1)return false;const[k,...o]=a.slice(0,3);W.fish=W.fish.filter(f=>!o.includes(f));k.t++;W.S.merged++;sync(W);W.ev.push(['merge',k,o]);return true}
const mergeAny=W=>{for(let t=0;t<TIERS-1;t++)if(merge(W,t))return true;return false};
function buyUp(W,k){const S=W.S,c=upCost(S,k);if(S.coins<c||(UP[k].max&&lv(S,k)>=UP[k].max))return false;S.coins-=c;S.up[k]=lv(S,k)+1;if(k==='fry'){for(const f of W.fish)f.t=Math.max(f.t,S.up.fry);sync(W)}return true}
function buyGem(W,k){const S=W.S,c=gemCost(S,k);if(S.pearls<c||(GEM[k].max&&gm(S,k)>=GEM[k].max))return false;S.pearls-=c;S.gem[k]=gm(S,k)+1;return true}
function sunshine(W){if(W.S.sun<40)return false;W.S.sun=0;W.sunT=15+5*gm(W.S,'sun');return true}
function nextPond(W){W.S.pond++;W.S.hp=null;openPond(W)}
const awayPay=(S,secs)=>secs<60?0:S.rate*Math.min(secs,3600*(4+4*gm(S,'away')))*[.4,.6,.8][gm(S,'away')];
const pack=W=>{W.S.hp=W.cells.map(c=>c.hp<=0?0:+(c.hp/c.max).toFixed(3)||.001);return JSON.stringify(W.S)};

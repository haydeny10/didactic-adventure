// Proves levels can be beaten: node solve.js 19,22 [beam] [start seconds,...]
// ROUTES=folder keeps each winning route (one point every .048 s) for the reels.
// Searches with the cats awake, then plays the route in the real game. "WIN" is a real win.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:960,height:640}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('file://'+__dirname+'/Impossible_Crossing.html');
const beam=+process.argv[3]||5000,starts=(process.argv[4]||'0,3.1,7.7').split(',').map(Number);
for(const n of process.argv[2].split(',').map(Number)){let r;
for(const t0 of starts){r=await p.evaluate(([i,BEAM,t0])=>{
 const C=8,H=.024,DT=.048,NX=101,NY=60,N=NX*NY;loadLevel(i);show(null);
 const gx=80+(player.x%C),gy=88+(player.y%C),X=c=>gx+(c%NX)*C,Y=c=>gy+(c/NX|0)*C,a=lv.arena,pr=13;
 const near=(x,y,w)=>{const u=Math.max(w[0],Math.min(w[0]+w[2],x)),v=Math.max(w[1],Math.min(w[1]+w[3],y));return Math.hypot(x-u,y-v)<13.2};
 const ok=new Uint8Array(N),home=new Uint8Array(N),star=new Uint8Array(N),D=[0,1,-1,NX,-NX,NX+1,NX-1,1-NX,-NX-1];
 for(let c=0;c<N;c++){const x=X(c),y=Y(c);ok[c]=inBoard(lv,x,y,9.5)&&x>=a[0]+pr&&x<=a[0]+a[2]-pr&&y>=a[1]+pr&&y<=a[1]+a[3]-pr&&!lv.walls.some(w=>near(x,y,w));
  home[c]=[lv.start,lv.end,...lv.checks].some(r=>inRect(x,y,r,-3));coins.forEach((s,j)=>{if(Math.hypot(x-s.x,y-s.y)<28)star[c]|=1<<j})}
 const field=seed=>{const d=new Int16Array(N).fill(9999),q=[];for(let c=0;c<N;c++)if(ok[c]&&seed(c)){d[c]=0;q.push(c)}for(let k=0;k<q.length;k++)for(const e of D){const m=q[k]+e;if(m>=0&&m<N&&ok[m]&&Math.abs(m%NX-q[k]%NX)<2&&d[m]>d[q[k]]+1){d[m]=d[q[k]]+1;q.push(m)}}return d};
 const nc=coins.length,full=(1<<nc)-1,fd=coins.map((_,j)=>field(c=>star[c]>>j&1)),fe=field(c=>inRect(X(c),Y(c),lv.end,1));
 const cc=coins.map(s=>{let q=0,w=1e9;for(let c=0;c<N;c++)if(ok[c]){const d=Math.hypot(X(c)-s.x,Y(c)-s.y);if(d<w){w=d;q=c}}return q});
 const memo=new Map(),tour=(j,m)=>{if(m===full)return fe[cc[j]];const k=j*64+m;if(memo.has(k))return memo.get(k);let w=1e9;for(let q=0;q<nc;q++)if(!(m>>q&1))w=Math.min(w,fd[q][cc[j]]+tour(q,m|1<<q));memo.set(k,w);return w};
 const est=(c,m)=>{if(m===full)return fe[c];let w=1e9;for(let q=0;q<nc;q++)if(!(m>>q&1))w=Math.min(w,fd[q][c]+tour(q,m|1<<q));return w};
 const cats=hazards.filter(h=>h.t==='c'),others=hazards.filter(h=>h.t!=='c');
 // the same rules as updateChasers: state 0 asleep, 1 chasing, 2 going home
 const catStep=(k,q,x,y,t,safe)=>{const h=cats[k],n=q.slice();if(n[5]>0)n[5]-=H;const dh=Math.hypot(x-h.hx,y-h.hy);
  if(n[2]===0){n[0]=h.hx+Math.cos(t*1.7+h.hx)*9;n[1]=h.hy+Math.sin(t*1.7+h.hx)*7;if(!safe&&dh<h.zr&&n[5]<=0)n[3]+=H;else n[3]=Math.max(0,n[3]-H*1.6);if(n[3]>=h.lingerNeed){n[2]=1;n[4]=3.6}}
  else if(n[2]===1){n[4]-=H;const dx=x-n[0],dy=y-n[1],d=Math.hypot(dx,dy)||1;n[0]+=dx/d*h.chaseSp*H;n[1]+=dy/d*h.chaseSp*H;if(safe||dh>h.zr+105||n[4]<=0)n[2]=2}
  else{const dx=h.hx-n[0],dy=h.hy-n[1],d=Math.hypot(dx,dy);if(d<7){n[0]=h.hx;n[1]=h.hy;n[2]=0;n[3]=0;n[5]=1.4}else{n[0]+=dx/d*215*H;n[1]+=dy/d*215*H}}return n};
 const s0=Math.round((player.y-gy)/C)*NX+Math.round((player.x-gx)/C);
 let live=[{c:s0,m:0,q:cats.map(h=>[h.hx,h.hy,0,0,0,0]),p:null}],won=null;
 for(let st=1;st<=900&&!won&&live.length;st++){
  const scene=[0,1].map(k=>{const t=t0+((st-1)*2+k+1)*H;return{t,hz:others.map(h=>{if(h.t==='a'){const[u,v,g]=armTip(h,t);return[u,v,30.5,h.cx-Math.cos(g)*36,h.cy-Math.sin(g)*36]}const[u,v]=hazPos(h,t);return[u,v,pr+h.rad+.5]}),pk:lv.pockets.map(r=>pocketRect(r,t)),gc:lv.gates.filter(g=>gateClosed(g,t)).map(g=>g.r)}});
  const next=new Map(),mc=new Map();
  const spot=(x,y,c,k)=>{const s=scene[k];if(s.gc.some(r=>near(x,y,r)))return 0;if((home[c]&&(k||[lv.start,lv.end,...lv.checks].some(r=>inRect(x,y,r,-3))))||s.pk.some(r=>inRect(x,y,r,-3)))return 2;
   for(const h of s.hz)if(Math.hypot(x-h[0],y-h[1])<h[2]||(h.length>3&&segDist(x,y,h[3],h[4],h[0],h[1])<24.5))return 0;return 1};
  for(const n of live)for(let di=0;di<9;di++){const e=n.c+D[di];if(e<0||e>=N||!ok[e]||Math.abs(e%NX-n.c%NX)>1)continue;
   const key=n.c*9+di;let v=mc.get(key);const x1=(X(n.c)+X(e))/2,y1=(Y(n.c)+Y(e))/2,x2=X(e),y2=Y(e);
   if(v===undefined){const A=spot(x1,y1,e,0);v=A?A*4+spot(x2,y2,e,1):0;if(!(v&3))v=0;mc.set(key,v)}if(!v)continue;
   const sa=(v>>2)===2,sb=(v&3)===2;let q=n.q,dead=false,th=0;
   q=q.map((o,k)=>{let w=catStep(k,o,x1,y1,scene[0].t,sa);if(!sa&&Math.hypot(x1-w[0],y1-w[1])<29.6)dead=true;w=catStep(k,w,x2,y2,scene[1].t,sb);if(!sb&&Math.hypot(x2-w[0],y2-w[1])<29.6)dead=true;th+=w[2]===1?6:w[2]===0?w[3]*2:1;return w});
   if(dead)continue;const m=n.m|star[e],sig=q.map(w=>w[2]).join(''),id=e+','+m+','+sig,f=est(e,m)+th*.6,old=next.get(id);
   if(!old||old.f>f){const z={c:e,m,q,p:n,f};next.set(id,z);if(m===full&&inRect(x2,y2,lv.end,1)){won=z;break}}}
  live=[...next.values()];
  if(live.length>BEAM){// keep a share for every set of cheese, best first
   const g={};for(const n of live)(g[n.m]=g[n.m]||[]).push(n);const ks=Object.keys(g),cap=Math.ceil(BEAM/ks.length);live=[];for(const k of ks){const l=g[k].sort((u,v)=>u.f-v.f);const half=cap>>1;live.push(...l.slice(0,half));const rest=l.slice(half),sp=Math.max(1,rest.length/half);for(let z=0;z<rest.length;z+=sp)live.push(rest[Math.floor(z)])}}}
 if(!won)return{t0,none:live.length?'ran out of time':'all caught'};
 const path=[];for(let n=won;n;n=n.p)path.push(n.c);path.reverse();loadLevel(i);show(null);const real=dragVec;let v=[0,0];dragVec=()=>view.rot?[v[1],-v[0]]:v;
 let t=0;for(let s=1;s<path.length&&mode==='play'&&!deathsRun;s++)for(let k=0;k<2;k++){t++;const dx=X(path[s])-player.x,dy=Y(path[s])-player.y,f=1/(2-k)/(238*H);v=[dx*f,dy*f];step(H,t0+t*H)}
 dragVec=real;return{path:path.map(c=>[X(c),Y(c)]),t0,sec:+(t*H).toFixed(1),play:deathsRun?'bonked at '+(t*H).toFixed(1):mode==='win'?'WIN':'?'}},[n-1,beam,t0]);if(r.play==='WIN')break}
if(process.env.ROUTES&&r.play==='WIN')require('fs').writeFileSync(process.env.ROUTES+'/'+n+'.json',JSON.stringify({t0:r.t0,path:r.path}));delete r.path;console.log(n,JSON.stringify(r))}await b.close()})();

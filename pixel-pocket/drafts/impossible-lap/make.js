// node make.js  finds 30 levels: each is proved winnable, and a test player with shaky timing sets how hard it is.
const fs=require('fs');eval(fs.readFileSync(__dirname+'/src/rules.js','utf8').replace(/^const /gm,'var '));
const DT=1/60,Q=6; // a choice every tenth of a second
const rng=x=>()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function build(i,seed){const r=rng(seed*7919+i*104729),w=Math.floor(i/6),k=i%6,ri=(a,b)=>a+Math.floor(r()*(b-a+1));
 const L={v:[82,90,94,96,100][w]+k*2,eggs:[],st:[],mv:[],jet:[],tail:0,pad:[],croc:0};
 const used=[[],[]],slot=(ln,gap)=>{for(let q=0;q<80;q++){const d=ri(-4,16)*15-0;if(near(d,START,38))continue;if(used[ln].some(u=>near(u,d,gap)))continue;if(used[1-ln].some(u=>near(u,d,30)&&L.st.concat(L.jet).some(h=>h[1]!==ln&&near(h[0],d,30))))continue;used[ln].push(d);return d}return null};
 const put=(list,ln,gap,...x)=>{const d=slot(ln,gap);if(d!==null)list.push([d,ln,...x])};
 const nst=[2+Math.floor(k/2),2+Math.floor(k/3),2+(k>2),2+(k>3),2+(k>2)][w],o=ri(0,1);
 if(w===4||(w===3&&k===5))put(L.pad,ri(0,1),30);if(w===4&&k>3)put(L.pad,ri(0,1),30);
 if(w===2||(w===4&&k!==0)||(w===3&&k>3))for(let q=0;q<(w===2?1+Math.floor(k/2):1);q++){const p=ri(20,30)/10;put(L.jet,(q+o)%2,35,p,+(p*.45).toFixed(2),ri(0,20)/10)}
 for(let q=0;q<nst;q++)put(L.st,(q+o+1)%2,40);
 if(w===1||(w===2&&k>3)||(w===3&&k===3)||(w===4&&k>1))for(let q=0;q<(w===1&&k>2?2:1);q++){const ln=(q+o)%2;L.mv.push([90+ri(-4,4)*15,ln,(r()<.6?-1:1)*ri(14,24+k*2)])}
 if(w===3||(w===4&&k%2))L.tail=[90+ri(-2,2)*15,(r()<.7?-1:1)*ri(20,28+k*3)];
 if(i>=2)L.croc=+Math.max(1.6,3.4-i*.06).toFixed(2);
 const ne=[4,5,5,6,6][w]+Math.floor(k/2);for(let q=0;q<ne;q++)put(L.eggs,q%2,20);
 return L}
const key=s=>[s.lane,s.hop<0?-1:Math.round(s.hop*8),s.buf,s.got,s.dir,Math.round(s.a/2),s.mode,Math.round(s.cd*4),Math.round(s.mt*8)].join();
const adv=(L,s,t)=>{const n=copy(s);if(t)tap(n);for(let q=0;q<Q&&!n.dead&&!n.won;q++)step(L,n,DT);return n};
// quickest way to win, or 0
function solve(L,max=30){let f=[newRun(L)];for(let t=0;t<max*10;t++){const m=new Map();for(const s of f)for(const p of(s.hop<0?[0,1]:[0])){const n=adv(L,s,p);if(n.won)return n;if(!n.dead)m.set(key(n),n)}f=[...m.values()];if(!f.length)return 0;if(f.length>500)f=f.sort((a,b)=>b.n-a.n).slice(0,500)}return 0}
// a careful person: looks 1.6 s ahead, picks safety then eggs, but taps early or late
function think(L,s){let f=[[s,-1]];for(let t=0;t<16;t++){const m=new Map();for(const[q,first]of f)for(const p of(q.hop<0?[0,1]:[0])){const n=adv(L,q,p),fi=first<0?p:first;if(n.won)return fi;if(!n.dead){const k=key(n);if(!m.has(k))m.set(k,[n,fi])}}f=[...m.values()];if(!f.length)return 0;if(f.length>60)f=f.sort((a,b)=>b[0].n-a[0].n).slice(0,60)}
 return f.sort((a,b)=>b[0].n-a[0].n||a[1]-b[1])[0][1]}
function person(L,r,sd){const s=newRun(L);let wait=-1;while(!s.dead&&!s.won&&s.t<45){if(s.hop<0&&wait<0&&think(L,s)){wait=Math.max(0,Math.round((r()+r()+r()-1.5)*sd*2/DT+2))}
 for(let q=0;q<Q;q++){if(wait===0)tap(s);if(wait>=0)wait--;step(L,s,DT);s.ev.length=0}}return s}
function rate(L,n,sd){const r=rng(5);let w=0;for(let q=0;q<n;q++)if(person(L,r,sd).won)w++;return w/n}
if(require.main===module){const out=[];const want=i=>.86-.68*i/29;
 for(let i=0;i<30;i++){let best=null;for(let seed=1,ok=0;seed<400&&ok<14;seed++){const L=build(i,seed);if(L.eggs.length<4)continue;const s=solve(L);if(!s||s.t<5)continue;const lp=laps(L,s);if(lp>4||lp<2)continue;ok++;const p=rate(L,24,.05),d=Math.abs(p-want(i))+(p===0?1:0);if(!best||d<best.d)best={d,p,L,lp,seed,t:s.t}}
  best.L.best=best.lp;out.push(best.L);console.log(i+1,'seed',best.seed,'wins',best.p.toFixed(2),'want',want(i).toFixed(2),'laps',best.lp,best.t.toFixed(1)+'s')}
 fs.writeFileSync(__dirname+'/src/levels.js','// made and proved by make.js: do not hand-edit\nconst LEVELS=[\n'+out.map(l=>JSON.stringify(l)).join(',\n')+'\n];\n')}
module.exports={solve,think,person,rate};

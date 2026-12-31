// ---------- rules: no drawing in here, so make.js can play it in node ----------
// Angles are degrees, clockwise, 0 = right, -90 = top (the start and the nest). Lane 0 = outside the rim, 1 = inside.
const HOP=.4,TELL=.7,SNAP=.3,START=-90,HITS={st:8.5,mv:9,jet:8,tail:6.5,egg:9,snap:17};
const norm=d=>((d%360)+540)%360-180, near=(a,b,r)=>Math.abs(norm(a-b))<r;
const jetOn=(j,t)=>((t+j[4])%j[2])<j[3];
const mvAt=(m,t)=>m[0]+m[2]*t, tailAt=(L,t)=>L.tail[0]+L.tail[1]*t;
function newRun(L){return{t:0,a:START,dir:1,run:0,lane:0,hop:-1,buf:0,got:0,n:0,inside:0,padT:0,cd:L.croc?1.2:0,mode:0,mt:0,aim:90,dead:'',won:false,ev:[]};}
const copy=s=>({...s,ev:[]});
function tap(s){if(s.dead||s.won)return;if(s.hop<0){s.hop=0;s.ev.push('hop')}else if(s.hop>.5)s.buf=1;}
// which lane can be touched right now: -1 while she is up in the air over the rim
const touch=s=>s.hop<0?s.lane:s.hop<.25?s.lane:s.hop>.75?1-s.lane:-1;
function step(L,s,dt){if(s.dead||s.won)return;
 s.t+=dt;s.run+=L.v*dt;const was=norm(s.a-START);s.a+=s.dir*L.v*dt;
 if(s.hop>=0){s.hop+=dt/HOP;if(s.hop>=1){s.hop=-1;s.lane=1-s.lane;s.ev.push('land');if(s.buf){s.buf=0;s.hop=0;s.ev.push('hop')}}}
 const c=touch(s),e=s.hop<0?s.lane:s.hop<.4?s.lane:s.hop>.6?1-s.lane:-1;
 L.eggs.forEach((g,i)=>{if(!(s.got>>i&1)&&g[1]===e&&near(s.a,g[0],HITS.egg)){s.got|=1<<i;s.n++;s.ev.push('egg'+i)}});
 if(s.padT>0)s.padT-=dt;else for(const p of L.pad)if(p[1]===c&&near(s.a,p[0],4)){s.dir*=-1;s.padT=.6;s.ev.push('pad')}
 // Big Kev: hang about inside and he aims at where you will be
 if(L.croc){s.inside=c===1?s.inside+dt:0;
  if(s.mode===0){s.cd-=dt;if(s.cd<=0&&s.inside>.2){s.mode=1;s.mt=TELL;s.aim=s.a+s.dir*L.v*(TELL+.08);s.ev.push('tell')}}
  else if((s.mt-=dt)<=0){if(s.mode===1){s.mode=2;s.mt=SNAP;s.ev.push('snap')}else{s.mode=0;s.cd=L.croc}}
  if(s.mode===2&&c===1&&near(s.a,s.aim,HITS.snap))s.dead='croc';}
 for(const h of L.st)if(h[1]===c&&near(s.a,h[0],HITS.st))s.dead='st';
 for(const h of L.mv)if(h[1]===c&&near(s.a,mvAt(h,s.t),HITS.mv))s.dead='mv';
 for(const h of L.jet)if(h[1]===c&&jetOn(h,s.t)&&near(s.a,h[0],HITS.jet))s.dead='jet';
 if(L.tail&&!(s.hop>.2&&s.hop<.8)&&near(s.a,tailAt(L,s.t),HITS.tail))s.dead='tail';
 if(s.dead){s.ev.push('die');return}
 const now=norm(s.a-START);if(s.n===L.eggs.length&&Math.abs(now)<30&&Math.abs(was)<30&&(was<=0)!==(now<=0)){s.won=true;s.ev.push('win')}}
const laps=(L,s)=>Math.max(1,Math.ceil(s.run/360-.02));

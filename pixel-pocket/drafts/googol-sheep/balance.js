// node balance.js        a test player counts to a googol: without stopping, and like a person (5 visits a day)
// node balance.js find   works out DREAM again (src/base.js) so the climb keeps the pace in WANT
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8'),find=process.argv[2]==='find';
if(!fs.existsSync(__dirname+'/src/base.js'))fs.writeFileSync(__dirname+'/src/base.js','const DREAM=[1,2];\n');
eval((rd('base.js')+rd('rules.js')).replace(/^(const|let) /gm,'var '));
const HOURS=100,WANT=z=>HOURS*Math.pow(z/100,2.4)*3600; // seconds of non-stop play to reach z zeros
const clone=S=>JSON.parse(JSON.stringify(S));
function live(P,taps){const S=P.S,since=P.t-P.nap,dt=since<600?1:since<3600?3:since<14400?10:30,r=rate(S);let x=r*dt*(P.boost>0?7:1)+tapVal(S,r)*taps*dt;P.boost-=dt;P.gold-=dt;if(P.gold<0){P.gold=goldWait(S)+20;S.golds++;S.golds%3?x+=goldPile(S,r):P.boost=goldTime(S)}earn(S,x);P.t+=dt;P.act+=dt;autoBuy(S,true);
 for(const k of['hand','deep','shiny','poke','long','night','pillow'])if(S.stars>=starCost(S,k)&&!full(STAR[k],sl(S,k))&&(k!=='deep'||sl(S,'hand')===2))buyStar(S,k)}
const start=()=>({S:fresh(),t:0,act:0,nap:0,boost:0,gold:60});const copy=P=>Object.assign({},P,{S:clone(P.S)});
if(find){let P=start();while(P.S.z<D0)live(P,4);console.log('first nap at',(P.t/60).toFixed(0),'min');DREAM=[];
 for(let z=D0;z<100;z+=DS){const i=(z-D0)/DS,prev=i?DREAM[i-1]:0;const run=d=>{const Q=copy(P);DREAM.length=i;DREAM.push(d,d+1);Q.S.D=z;Q.S.naps++;Q.S.wool=0;Q.S.h=HELP.map(()=>0);Q.S.u={};Q.nap=Q.t;const lim=Q.t+(WANT(z+DS)-WANT(z))*1.5;while(Q.S.z<z+DS&&Q.t<lim)live(Q,4);return Q};
  let lo=prev+.55,hi=prev+6;const aim=P.t+Math.max(240,WANT(z+DS)-WANT(z));for(let k=0;k<14;k++){const m=(lo+hi)/2,Q=run(m);if(Q.S.z>=z+DS&&Q.t<=aim)hi=m;else lo=m}P=run(hi);DREAM.length=i;DREAM.push(+hi.toFixed(3));console.log(z,'->',P.S.z,'power',hi.toFixed(2),'at',(P.t/3600).toFixed(1)+'h')}
 DREAM.push(+(2*DREAM[DREAM.length-1]-DREAM[DREAM.length-2]).toFixed(3));fs.writeFileSync(__dirname+'/src/base.js','const DREAM='+JSON.stringify(DREAM)+';\n')}
function play(taps,naps,visit){const P=start(),S=P.S,log=[];let zt=0;while(S.n<END&&P.t<200*86400){live(P,taps);while(zt<S.z&&zt<100){zt++;if(zt%10===0||zt===3||zt===6)log.push(zt+':'+(P.t<5400?(P.t/60).toFixed(0)+'m':P.t<172800?(P.t/3600).toFixed(1)+'h':(P.t/86400).toFixed(1)+'d'))}
  if(sleepTimes(S)>naps&&P.t-P.nap>300){sleep(S);P.nap=P.t}
  if(visit&&P.act%visit<1){const g=(S.at++%5===4?9:3)*3600;earn(S,awayPay(S,g));P.t+=g}}
 return`taps ${taps}/s, naps at x${naps}${visit?', visits of '+visit/60+' min':', never stops'}: ${log.join(' ')}  naps ${S.naps}, playing ${(P.act/3600).toFixed(0)}h, best helper ${Math.max(...S.h)}`}
for(const a of[[4,100,0],[4,10,0],[4,1000,0],[0,100,0],[4,30,720],[2,100,300]])console.log(play(...a));

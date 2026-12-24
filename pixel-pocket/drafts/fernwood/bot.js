// plays the whole game by itself; "set" writes goals.json, otherwise it only reports
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const set=process.argv[2]==='set',eff=+(process.argv[3]||1);(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/Fernwood_Carbon_Canopy.html');await p.waitForTimeout(700);
const r=await p.evaluate(([set,eff])=>{const G=__FC.GOALS,T=[1,1.5,2,2.5,3,3,3.5,3.5,4,4,4,4.5,4.5,5,5,5,5.5,5.5,6,6];ready=false;if(set)G.fill(1e18);S.muted=true;const log=[];let t=0,t0=0,lv=1,buys=0,stuck=0,lx=0,ly=0;const out=[];let tgt=null,skill=0;noSave=true;
 while(t<60*300&&!S.done){const full=P.logs+P.planks>=cap()*(S.up.trailer>6?.9:1);let q;
  if(full||tgt==='u'&&P.logs+P.planks>0){tgt='u';let z=null;const o=S.order;
   if(o&&!o.wait&&zoneUnlocked('orders')&&(o.kind==='logs'?P.logs>0:P.planks>0))z=Z('orders');else if(zoneUnlocked('factory')&&P.logs>0)z=Z('factory');else z=Z('sell');
   q=[z.x+z.w/2,z.y+z.h/2+20]}
  else{tgt=null;const st=S.up.saw>=2;let best=null,bd=1e12;const lg=groundLogs.length&&room()>4?groundLogs[0]:null;for(const tr of trees)if(tr.state==='tree'&&tr.g>.45&&(!tr.big||st)){const d=Math.hypot(tr.x-P.x,tr.y-P.y)-(tr.big?250:0)-(tr.gold?200:0)+Math.abs(Math.sin((Math.atan2(tr.y-P.y,tr.x-P.x)-P.a)/2))*90;if(d<bd){bd=d;best=tr}}q=best?[best.x,best.y]:[1400,1700]}
  const d=Math.hypot(q[0]-P.x,q[1]-P.y),k=tgt==='u'?(d<30?0:1):(d<66?.25:1);let vx=(q[0]-P.x)/(d||1)*k*eff,vy=(q[1]-P.y)/(d||1)*k*eff;
  if(P.x===lx&&P.y===ly&&k)stuck+=1;else stuck=Math.max(0,stuck-1);if(stuck>4)vx=(Math.floor(t/2)%2?1:-1),vy=.3;lx=P.x;ly=P.y;
  bot={x:vx,y:vy};update(.05);t+=.05;particles.length=0;floaters.length=0;
  if(Math.round(t*20)%40===0){const us=UPGRADES.filter(canBuy).sort((a,b)=>upCost(a)-upCost(b));if(us[0]){S.coins-=upCost(us[0]);S.up[us[0].id]++;syncHelpers();buys++;repriceOrder();}}
  if(set&&(t-t0)/60>=T[lv-1]&&G[lv-1]>1e17)G[lv-1]=Math.min(G[lv-1],Math.max(1,S.levelCoins));
  if(S.level!==lv||S.done){out.push('L'+lv+' '+((t-t0)/60).toFixed(1)+'min goal '+Math.round(G[lv-1])+' buys '+buys+' gems '+S.gems+' up '+Object.values(S.up).join('/')+' carbon '+carbonGain()+' coins '+Math.round(S.coins));lv=S.level;t0=t;buys=0}}
 return{out,G:[...G],t:t/60,ord:S.ordersDone,gi:S.giants,cut:S.cut,met:Object.keys(S.met).length}},[set,eff]);
console.log(r.out.join('\n'));console.log('minutes',r.t.toFixed(0),'orders',r.ord,'giants',r.gi,'trees',r.cut,'animals',r.met);
if(set){const nice=v=>{const m=10**Math.floor(Math.log10(v)-1);return Math.round(v/m)*m};require('fs').writeFileSync(__dirname+'/goals.json',JSON.stringify(r.G.map(nice)))}await b.close()})()

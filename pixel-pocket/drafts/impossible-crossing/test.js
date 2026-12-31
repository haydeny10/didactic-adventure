// Buttons, screens and phone sizes: node test.js [picture folder]
const {chromium,devices}=require('playwright');const out=process.argv[2];
(async()=>{const srv=require('http').createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url==='/'?require('fs').readFileSync(__dirname+'/Impossible_Crossing.html'):'')}).listen(0);
const b=await chromium.launch(),f='http://localhost:'+srv.address().port+'/';let bad=0;
const T=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,x)};
await Promise.all([['phone',devices['iPhone 13']],['side',devices['iPhone 13 landscape']],['small',{viewport:{width:320,height:568},hasTouch:true}],['desk',{viewport:{width:960,height:600}}]].map(async([name,o])=>{
 const c=await b.newContext({...o,deviceScaleFactor:1}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.on('request',r=>{if(!r.url().startsWith(f)&&!r.url().startsWith('data:'))err.push(r.url())});
 const pic=n=>out&&p.screenshot({path:out+'/n_'+name+'_'+n+'.png'}),ev=x=>p.evaluate(x);
 await p.goto(f);await p.waitForTimeout(300);await pic('menu');const vp=p.viewportSize();
 const inside=async s=>{const r=await p.locator(s).boundingBox();return r&&r.x>=0&&r.y>=0&&r.x+r.width<=vp.width&&r.y+r.height<=vp.height};
 T(name+' Play on screen',await inside('#btnPlay'));T(name+' hud buttons on screen',await inside('#btnLevels')&&await inside('#btnMute'));
 await p.click('#btnHow');await p.waitForTimeout(100);await pic('how');await p.click('#btnHowBack');
 await p.click('#btnMenuLevels');T(name+' only level 1 open',await ev(()=>document.querySelectorAll('#levels button:not(:disabled)').length)===1);await pic('levels');await p.click('#btnCloseLevels');
 await p.click('#btnPlay');await p.waitForTimeout(500);await pic('play');
 // a real drag to the right must move the mouse right on the screen, whichever way the kitchen is turned
 const scr=()=>ev(()=>{const q=new DOMPoint(player.x,player.y).matrixTransform((world(ctx),ctx.getTransform()));return[q.x/DPR,q.y/DPR,deathsRun]});
 const st=await p.locator('#stage').boundingBox(),mx=st.x+st.width/2,my=st.y+st.height/2;const dir=view=>view;
 const a=await scr();await p.mouse.move(mx,my);await p.mouse.down();await p.mouse.move(mx+12,my,{steps:3});await p.waitForTimeout(250);const z=await scr();await p.mouse.up();
 T(name+' drag right goes right',z[0]>a[0]+3&&Math.abs(z[1]-a[1])<2,JSON.stringify([a,z]));
 await p.waitForTimeout(100);const s1=await scr();await p.waitForTimeout(200);const s2=await scr();T(name+' lets go = stops',s1[0]===s2[0]);
 await p.click('#btnLevels');const t1=await ev(()=>timeRun);await p.waitForTimeout(400);T(name+' stands still behind Levels',t1===await ev(()=>timeRun));
 await p.click('#btnCloseLevels');await p.waitForTimeout(150);T(name+' carries on after',await ev(()=>timeRun)>t1);
 await ev(()=>{coins.forEach(q=>q.got=true);player.x=lv.end[0]+40;player.y=lv.end[1]+60});await p.waitForTimeout(900);await pic('win');
 await p.click('#btnWinLevels');T(name+' level 2 opened',await ev(()=>document.querySelectorAll('#levels button:not(:disabled)').length)===2);
 await p.click('#btnCloseLevels');T(name+' back to win card',await p.locator('#winPanel').isVisible());
 await p.click('#btnNext');await p.waitForTimeout(100);T(name+' next level',await ev(()=>levelIdx)===1);
 await p.reload();const sv=await ev(()=>[save.unlocked,localStorage.getItem(SAVE_KEY)]);T(name+' saved',sv[0]===2,sv[0]===2?'':JSON.stringify(sv));
 // every level: the board, the mouse and the talk box fit and do not cover each other
 const r=await ev(()=>{const o=[];for(let i=0;i<30;i++){loadLevel(i);show(null);draw(1);const k=view.s,bx=view.ox,by=view.oy,bw=(view.rot?BOX[3]:BOX[2])*k,bh=(view.rot?BOX[2]:BOX[3])*k,q=$('taunt').getBoundingClientRect(),g=cv.getBoundingClientRect();
  if(bx<-1||by<-1||bx+bw>view.w+1||by+bh>view.h+1)o.push('board '+i);if(q.left-g.left<bx+bw-1&&q.right-g.left>bx+1&&q.top-g.top<by+bh-1&&q.bottom-g.top>by+1)o.push('talk '+i);}
  const el=$('tauntText'),bx=$('taunt');for(const s of[...Object.values(TAUNTS).flat(),...Object.values(DEATH_MILESTONES),"Level 30. IMPOSSIBLE. It's literally in the name, champ. Good luck.","First level! Drag to move, grab the cheese, reach the mat. How hard can it be? (Very.)"]){el.textContent=s;if(bx.scrollHeight>bx.clientHeight+1)o.push('long: '+s)}return[o,+view.s.toFixed(3)]});
 T(name+' fits',!r[0].length,JSON.stringify(r));
 for(const l of[30,8,24]){await ev(l=>{},0);await p.evaluate(l=>{loadLevel(l-1);show(null);hazards.filter(h=>h.t==='c').slice(0,1).forEach(h=>{h.state='chase';h.timer=9})},l);await p.waitForTimeout(450);await pic('l'+l)}
 const ms=await ev(()=>{loadLevel(29);show(null);const t=performance.now();for(let i=0;i<60;i++)draw(i/9);ctx.getImageData(0,0,1,1);return((performance.now()-t)/60).toFixed(1)});
 T(name+' no errors',!err.length,err.join()+' draw '+ms+'ms');await c.close()}));
await b.close();srv.close();console.log(bad?bad+' FAILED':'ALL GOOD')})();

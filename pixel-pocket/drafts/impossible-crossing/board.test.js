// The leaderboard screens, with real taps and typing: node board.test.js [picture folder]. Needs the server from board.server.test.mjs running
const {chromium,devices}=require('playwright');const out=process.argv[2],B='http://localhost:8788';
(async()=>{const b=await chromium.launch({args:['--no-proxy-server']});let bad=0;const T=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,ok?'':x)};let ip=Date.now()%200+1;
await Promise.all([['phone',devices['iPhone 13']],['small',{viewport:{width:320,height:568},hasTouch:true}],['side',devices['iPhone 13 landscape']],['desk',{viewport:{width:960,height:600}}]].map(async([name,o])=>{
 const c=await b.newContext({...o,deviceScaleFactor:1,extraHTTPHeaders:{'cf-connecting-ip':'10.9.8.'+ip++}}),p=await c.newPage(),err=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>err.push(e.message));
 const ev=x=>p.evaluate(x),w=ms=>p.waitForTimeout(ms),pic=n=>out&&p.screenshot({path:out+'/b_'+name+'_'+n+'.png'}),vp=()=>p.viewportSize(),press=s=>o.hasTouch?p.tap(s):p.click(s),txt=s=>p.textContent(s);
 const inside=async s=>{const r=await p.locator(s).boundingBox();return r&&r.x>=0&&r.y>=0&&r.x+r.width<=vp().width+1&&r.y+r.height<=vp().height+1};
 const win=async(tries,sec)=>{await p.evaluate(([d,s])=>{deathsRun=d;timeRun=s;coins.forEach(q=>q.got=true);player.dead=0;player.x=lv.end[0]+lv.end[2]/2;player.y=lv.end[1]+lv.end[3]/2},[tries-1,sec]);await p.waitForSelector('#winPanel:not(.hidden)')};
 const user='Zed '+Array.from({length:6},()=>'ghjkmnpqrstvw'[Math.random()*13|0]).join('');
 await p.goto(B+'/games/impossible-crossing/');await w(200);T(name+' menu Play on screen',await inside('#btnPlay'));await pic('0menu');
 await press('#btnMenuBoard');await w(400);await pic('1empty');await press('#bBack');T(name+' back to menu',await p.isVisible('#menu'));
 await press('#btnPlay');await w(500);
 // tries and time carry on after leaving, a reload and coming back
 await ev(()=>{die();});await w(900);await ev(()=>{die();});await w(700);const t0=await ev(()=>timeRun);await press('#btnLevels');await press('#btnHome');await p.reload();await w(200);await press('#btnPlay');await w(300);
 const kept=await ev(()=>[deathsRun,timeRun]);T(name+' tries and time kept after a reload',kept[0]===2&&kept[1]>=t0-.05&&kept[1]<t0+2,[t0,kept]);T(name+' counter shows this level',await txt('#hDeathsNum')==='2');
 await win(4,25.5);await pic('2win');T(name+' win card says tries',/Tries: 4/.test(await txt('#winStats')),await txt('#winStats'));T(name+' next on screen',await inside('#btnNext')&&await inside('#btnWinBoard'));T(name+' invites you',/Join/.test(await txt('#btnWinBoard')));
 await press('#btnWinBoard');await w(150);await pic('3name');T(name+' save on screen',await inside('#nSave'));
 await press('#nName');await p.keyboard.type('fuuuck');await p.keyboard.press('Enter');await w(400);T(name+' rude refused',/not allowed/.test(await txt('#nErr')),await txt('#nErr'));
 await press('#nDice');const dice=await p.inputValue('#nName');T(name+' dice name fits',dice.length>=3&&dice.length<=12,dice);
 await p.fill('#nName','');await press('#nName');await p.keyboard.type(user);T(name+' keys type, not steer',await p.inputValue('#nName')===user,await p.inputValue('#nName'));await press('#nSave');await p.waitForSelector('#bList tr.me',{timeout:5000}).catch(()=>{});await w(100);await pic('4board');
 T(name+' on the board',(await txt('#bList tr.me').catch(()=>'')).includes(user)&&/4 tries, 0:25/.test(await txt('#bMine')),await txt('#boardPanel'));T(name+' level 1 shown',/Level 1/.test(await txt('#bWhich')));T(name+' board fits sideways',await ev(()=>$('bList').scrollWidth<=$('bList').clientWidth+1));T(name+' Back on screen',await inside('#bBack'));
 await press('#bTime');await w(300);T(name+' fastest tab',/0:25/.test(await txt('#bMine')));await press('#bPrev');await w(300);T(name+' whole game',/Whole game/.test(await txt('#bWhich'))&&await p.locator('#bList tr.me').count()===1);await pic('5all');
 await press('#bBack');T(name+' back to win card',await p.isVisible('#winPanel'));
 // offline win is kept and sent later
 await press('#btnNext');await w(300);await c.setOffline(true);await win(1,60);await w(200);await press('#btnWinBoard');await w(400);T(name+' offline is polite',/Can't reach/.test(await txt('#bList')),await txt('#bList'));await c.setOffline(false);await press('#bTries');await w(500);T(name+' sent later',/1 try, 1:00/.test(await txt('#bMine')),await txt('#bMine'));
 await press('#bBack');await press('#btnNext');await w(200);await ev(()=>{die()});await w(200);
 {await ev(()=>openBoard(1));await w(400);const f=p.locator('#bList .flag').first();if(await f.count()){await f.click();T(name+' report asks first',/Rude/.test(await f.textContent()));await w(100);await pic('6report')}}
 await press('#bName');await w(100);await pic('7mine');if(name!=='phone'){await press('#nForget');await press('#nForget');await w(600);T(name+' taken off',await ev(()=>!me.name)&&await p.locator('#bList tr.me').count()===0)}
 T(name+' no errors',!err.length,err.join());await c.close()}));
await b.close();console.log(bad?bad+' FAILED':'ALL GOOD')})();

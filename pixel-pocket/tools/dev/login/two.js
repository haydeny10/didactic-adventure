const {chromium}=require('playwright');const {srv}=require('./api.js');const S='/tmp/wr/shots/';require('fs').mkdirSync(S,{recursive:true});
const B='http://localhost:8788';let bad=0;const t=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,ok?'':JSON.stringify(x))};const w=ms=>new Promise(r=>setTimeout(r,ms));
const GIS=`window.google={accounts:{id:{initialize(o){this.o=o},renderButton(g){const b=document.createElement('button');b.textContent='Sign in with Google';b.id='gis';b.onclick=async()=>{const r=await fetch('/__tok?nonce='+this.o.nonce);this.o.callback({credential:await r.text()})};g.append(b)}}}}`;
(async()=>{const br=await chromium.launch({args:['--no-proxy-server']});
const dev=async(vp)=>{const c=await br.newContext({viewport:vp,hasTouch:vp.width<500});c.errs=[];await c.route('https://accounts.google.com/**',r=>r.fulfill({contentType:'text/javascript',body:GIS}));await c.route('**/__tok*',async r=>{const u=new URL(r.request().url());r.fulfill({body:await(await fetch('http://127.0.0.1:8799/tok'+u.search+'&sub=77'+c.sub)).text()})});await c.route('https://fonts.g*/**',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>c.errs.push(e.message));p.c=c;return p};
const sub='1'+Date.now();const login=async p=>{p.c.sub=sub;await p.click('.ppa-btn');await p.check('#ppa-adult');await p.click('#gis');await p.waitForSelector('.ppa-who')};
const ls=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k),set=(p,k,v)=>p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]),sync=p=>p.evaluate(()=>PPA.sync());
const a=await dev({width:390,height:760}),b=await dev({width:1280,height:800});
await a.goto(B+'/');await set(a,'pp-hoop-shot','{"best":12}');await set(a,'pixelpocket-saved','{"hoop-shot":{"fav":true,"ft":5,"t":5}}');await a.screenshot({path:S+'1.png'});
await a.click('.ppa-btn');await a.screenshot({path:S+'2.png'});await a.keyboard.press('Escape');await login(a);await a.click('#ppa-add');await a.fill('#ppa-nick','Zippy');await a.screenshot({path:S+'3.png'});await a.click('#ppa-ok');await a.waitForSelector('#ppa-y');await a.screenshot({path:S+'4.png'});await a.click('#ppa-y');await a.waitForSelector('#ppa-play');await w(300);await a.screenshot({path:S+'5.png'});await a.click('#ppa-play');
t('progress kept',await ls(a,'pp-hoop-shot')==='{"best":12}');
// device b, on a game page
await b.goto(B+'/hoop-shot/');await login(b);await b.screenshot({path:S+'6.png'});await b.click('.ppa-p');await b.waitForSelector('#ppa-play');t('second device has it',await ls(b,'pp-hoop-shot')==='{"best":12}',await ls(b,'pp-hoop-shot'));t('favourites came too',/hoop-shot/.test(await ls(b,'pixelpocket-saved')));await b.click('#ppa-play');
// real game running on b while a makes progress; reopen
await set(a,'pp-hoop-shot','{"best":40}');t('saved',await sync(a));
await b.reload();await b.click('#go');await w(3500);t('running game page got new score',JSON.parse(await ls(b,'pp-hoop-shot')).best===40,await ls(b,'pp-hoop-shot'));t('game is open again',/games\/hoop-shot/.test(await b.evaluate(()=>document.querySelector('.stage iframe').src)));await b.screenshot({path:S+'7.png'});
// offline clash
await b.goto(B+'/privacy/');await b.waitForTimeout(800);await a.c.setOffline(true);await set(a,'pp-x','{"stars":[3,3,3],"coins":900}');t('offline does not break',await sync(a)===false);await set(b,'pp-x','{"stars":[1],"coins":5}');await sync(b);await a.c.setOffline(false);await sync(a);await b.reload();await w(1200);t('clash keeps the one with more',/900/.test(await ls(b,'pp-x')),await ls(b,'pp-x'));
// clearing a game
await a.evaluate(()=>localStorage.removeItem('pp-x'));await sync(a);await b.reload();await w(1200);t('cleared game clears',await ls(b,'pp-x')===null);
// second player on a: separate
await a.click('.ppa-btn');await a.waitForSelector('#ppa-add');await w(200);await a.click('#ppa-add');await a.fill('#ppa-nick','Bub');await a.click('.ppa-faces label:nth-of-type(5)');await a.click('#ppa-ok');await a.waitForSelector('#ppa-play');t('new player starts fresh',await ls(a,'pp-hoop-shot')===null,await ls(a,'pp-hoop-shot'));await a.click('#ppa-play');
t('favourites emptied on the page',await a.evaluate(()=>document.getElementById('mine-n').textContent)==='');
await set(a,'pp-hoop-shot','{"best":3}');await a.click('.ppa-btn');await a.waitForSelector('.ppa-who');await w(300);await a.screenshot({path:S+'8.png'});await a.click('.ppa-p >> nth=0');await a.waitForSelector('#ppa-play');t('switch back',JSON.parse(await ls(a,'pp-hoop-shot')).best===40);await a.click('#ppa-play');t('favourites back on the page',await a.evaluate(()=>document.getElementById('mine-n').textContent)==='1');
// wiped browser but still signed in
await b.evaluate(()=>localStorage.clear());await b.reload();await w(500);t('wiped browser does not wipe the account',await ls(a,'pp-hoop-shot')!==null);await sync(a);t('still there',JSON.parse(await ls(a,'pp-hoop-shot')).best===40);await b.click('.ppa-btn');await b.waitForSelector('.ppa-p');await b.click('.ppa-p >> nth=1');await b.waitForSelector('#ppa-play');t('Bub has own score',JSON.parse(await ls(b,'pp-hoop-shot')).best===3);await b.click('#ppa-play');
// delete Bub from a while b plays as Bub
await a.click('.ppa-btn');await a.waitForSelector('#ppa-edit');await w(300);await a.click('#ppa-edit');await a.click('.ppa-p >> nth=1');await a.click('#ppa-del');await a.click('#ppa-yes');await w(200);t('needs DELETE typed',await a.isVisible('#ppa-sure'));await a.fill('#ppa-sure','delete');await a.click('#ppa-yes');await a.waitForSelector('.ppa-p');t('one player left',await a.locator('.ppa-p').count()===1);await set(b,'pp-q','1');await sync(b);t('other device lets go',await b.evaluate(()=>PPA.load())===null&&await ls(b,'pp-hoop-shot')===null);
// sign out
await a.screenshot({path:S+'9.png'});await a.click('#ppa-out');await Promise.all([a.waitForNavigation(),a.click('#ppa-yes')]);t('signed out and cleared',await ls(a,'pp-hoop-shot')===null&&(await a.textContent('.ppa-btn')).includes('Save'));
await login(a);await a.click('.ppa-p');await a.waitForSelector('#ppa-play');t('all back after signing in',JSON.parse(await ls(a,'pp-hoop-shot')).best===40);
t('no sideways scroll',await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await a.goto(B+'/privacy/');await w(500);await a.screenshot({path:S+'10.png'});
t('no page errors',!a.c.errs.length&&!b.c.errs.length,[a.c.errs,b.c.errs]);console.log(bad?bad+' FAILED':'ALL PASSED');await br.close();srv.close();process.exit()})().catch(e=>{console.log('CRASH',e.message.slice(0,600));process.exit(1)});

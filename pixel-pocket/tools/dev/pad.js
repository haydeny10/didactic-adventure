// Checks the phone direction pad: gets each game playing with random taps, then presses the pad and the buttons for real.
// node pad.js [ids...]  (default: every original that calls PP.pad). OUT=dir saves a screenshot of each.
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const ids=process.argv.length>2?process.argv.slice(2):fs.readdirSync(R+'/originals').filter(d=>{const f=R+'/originals/'+d+'/game.js';return fs.existsSync(f)&&fs.readFileSync(f,'utf8').includes('PP.pad(')});
/* menus random taps don't get through: where to tap first, in game coordinates */
const START={'paint-wars':[[100,95]],'sumo-slam':[[160,110]],'cannon-cove':[[165,80],[45,70],[45,80],[45,90],[60,75]]};
(async()=>{const b=await chromium.launch(),q=ids.slice();const work=async()=>{while(q.length){const id=q.shift(),c=await b.newContext({...devices['iPhone 13'],viewport:{width:350,height:467},deviceScaleFactor:1}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,90)));
await p.goto('file://'+R+'/site/games/'+id+'/index.html');await p.waitForTimeout(250);
const E=await p.evaluate(async st=>{const c=PP.c,w=m=>new Promise(r=>setTimeout(r,m));let opt=null;const o=PP.pad;PP.pad=x=>{opt=x;o(x)};let n=100;const t0=performance.now();while(!opt&&performance.now()-t0<12000){const k=c.getBoundingClientRect(),s=st[n-100],x=k.left+(s?s[0]/PP.W:Math.random())*k.width,y=k.top+(s?s[1]/PP.H:Math.random())*k.height;n++;for(const t of ['pointerdown','pointerup']){c.dispatchEvent(new PointerEvent(t,{pointerId:n,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));await w(20)}}await w(60);window.__opt=()=>opt;const r=c.getBoundingClientRect();return opt&&{low:r.bottom,b:(opt.b||[]).map(b=>b[1]),labels:(opt.b||[]).map(b=>b[0]),H:innerHeight,W:innerWidth}},START[id]||[]);
if(!E){console.log('??',id,'never reached play');await c.close();continue}
if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/touch-pad-'+id+'.png'});
const cd=await c.newCDPSession(p),T=(type,pts=[])=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,i])=>({x,y,id:i}))}),n=E.b.length,px=E.W*(n>1?.22:n?.26:.5),y=(E.low+E.H)/2,bx=[n>1?.83:.75,.56].map(f=>f*E.W),bad=[];
const key=k=>p.evaluate(k=>[!!PP.down(k),!!__opt()],k);
for(const[k,dx,dy]of[['ArrowUp',0,-1],['ArrowRight',1,0],['ArrowDown',0,1],['ArrowLeft',-1,0]]){await T('touchStart',[[px+dx*40,y+dy*40,1]]);await p.waitForTimeout(70);const r=await key(k);if(!r[0]&&r[1])bad.push(k);await T('touchEnd');await p.waitForTimeout(40);if((await key(k))[0])bad.push('stuck '+k)}
for(let i=0;i<n;i++){await T('touchStart',[[px+40,y,1]]);await T('touchStart',[[px+40,y,1],[bx[i],y,2]]);await p.waitForTimeout(70);const r=await key(E.b[i]),m=await key('ArrowRight');if(r[1]&&!r[0])bad.push('button '+E.b[i]);if(m[1]&&!m[0])bad.push('both '+i);await T('touchEnd');await p.waitForTimeout(40)}
console.log(bad.length||errs.length?'BAD':'ok ',id,E.labels.join('/').replace(/\n/g,' '),bad.join(','),errs.join('|'));await c.close()}};await Promise.all(Array.from({length:7},work));await b.close()})();

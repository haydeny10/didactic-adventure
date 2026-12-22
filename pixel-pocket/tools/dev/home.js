const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root='/home/user/didactic-adventure/pixel-pocket/site';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0].split('#')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}const ext=path.extname(f);r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'}[ext]||'application/octet-stream'});r.end(d)})}).listen(8771,async()=>{
const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1366,height:2200}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8771/');await pg.waitForTimeout(1500);await pg.evaluate(()=>document.querySelector('[data-cat=originals]').click());await pg.waitForTimeout(800);console.log(await pg.evaluate(()=>document.querySelector('main h1, .view:not([hidden]) h1')?.textContent+' / tiles '+document.querySelectorAll('.view:not([hidden]) .tile').length));await pg.evaluate(()=>document.querySelector('[data-cat=home]').click());await pg.waitForTimeout(2500);
console.log(await pg.evaluate(()=>[...document.querySelectorAll('#hero .name')].map(x=>x.textContent).join(' | ')));
console.log(await pg.evaluate(()=>[...document.querySelectorAll('#rows h2')].slice(0,3).map(h=>h.childNodes[0].textContent+': '+[...h.parentNode.querySelectorAll('.tile .name')].slice(0,6).map(x=>x.textContent).join(', ')).join('\n')));
console.log('errors',errs);
await pg.screenshot({path:'home.png'});
await pg.setViewportSize({width:390,height:1400});await pg.waitForTimeout(500);await pg.screenshot({path:'home_m.png'});
await b.close();srv.close();});

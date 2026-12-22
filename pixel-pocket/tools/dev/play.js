// node play.js root dir name "actions json"
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [root,dir,name,acts]=process.argv.slice(2);const port=+process.env.PORT||8160;
const shim=fs.readFileSync(__dirname+'/shim.html','utf8');
const srv=http.createServer((q,r)=>{if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<style>body{margin:0}</style><iframe sandbox="allow-scripts" src="/'+dir+'/index.html" style="border:0;width:100vw;height:100vh"></iframe>')}
const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'};if(f.endsWith('.html')&&process.env.SHIM){let t=d.toString();t=/<head[^>]*>/i.test(t)?t.replace(/<head[^>]*>/i,m=>m+shim):shim+t;d=t}r.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');r.end(d)})}).listen(port);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.env.W||1100),height:+(process.env.H||760)}});const errs=[],ext=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140))});
p.on('request',q=>{const u=q.url();if(!u.startsWith('http://localhost:'+port)&&!u.startsWith('data:')&&!u.startsWith('blob:'))ext.push(u)});
await p.goto('http://localhost:'+port+'/');await p.waitForTimeout(1500);let n=0;
for(const a of JSON.parse(acts||'[]')){
 if(a[0]==='c')await p.mouse.click(a[1],a[2]);
 else if(a[0]==='k'){await p.keyboard.down(a[1]);await p.waitForTimeout(a[2]||100);await p.keyboard.up(a[1]);}
 else if(a[0]==='w')await p.waitForTimeout(a[1]);
 else if(a[0]==='s')await p.screenshot({path:(process.env.OUT||'/tmp/pp-shots')+'/'+name+'-'+(n++)+'.png'});
 else if(a[0]==='e')console.log('eval',await p.frames()[1].evaluate(a[1]));
 else if(a[0]==='m'){await p.mouse.move(a[1],a[2]);}
 else if(a[0]==='d'){await p.mouse.down();} else if(a[0]==='u'){await p.mouse.up();}
}
console.log(name,'errs',errs.slice(0,6),'ext',ext);await b.close();srv.close();})();

// pretend Google + server checks
const http=require('http'),crypto=require('crypto');const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});const evil=crypto.generateKeyPairSync('rsa',{modulusLength:2048}).privateKey;
const jwk={...publicKey.export({format:'jwk'}),kid:'k1',alg:'RS256',use:'sig'};
const u=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url');
const tok=(over={},head={},key=privateKey)=>{const n=Date.now()/1000|0,b=u({alg:'RS256',kid:'k1',...head})+'.'+u({iss:'https://accounts.google.com',aud:'test-id',sub:'1001',iat:n,exp:n+3600,email:'x@y.z',name:'Real Name',...over});return b+'.'+crypto.sign('RSA-SHA256',Buffer.from(b),key).toString('base64url')};
const srv=http.createServer((q,r)=>{const U=new URL(q.url,'http://x');if(U.pathname==='/tok'){r.end(tok({nonce:U.searchParams.get('nonce'),sub:U.searchParams.get('sub')||'1001'}));return}r.setHeader('content-type','application/json');r.end(JSON.stringify({keys:[jwk]}))}).listen(8799);
const B='http://localhost:8788';
class Dev{constructor(){this.c={}}async go(p,b,h={}){const r=await fetch(B+'/api'+p,{method:b===undefined?'GET':'POST',headers:{'x-pixel-pocket':'1',origin:B,'content-type':'application/json',cookie:Object.entries(this.c).map(x=>x.join('=')).join('; '),...h},body:b===undefined?undefined:typeof b==='string'?b:JSON.stringify(b)});for(const s of r.headers.getSetCookie()){const[k,v]=s.split(';')[0].split(/=(.*)/);v?this.c[k]=v:delete this.c[k]}return{s:r.status,...await r.json().catch(()=>({}))}}
async login(o={},hd,key){const{nonce}=await this.go('/nonce',{});return this.go('/login',{adult:true,credential:tok({nonce,...o},hd,key)})}}
module.exports={Dev,tok,srv,evil};
if(require.main===module)(async()=>{let bad=0;const t=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,ok?'':JSON.stringify(x))};
const a=new Dev(),b=new Dev(),z=new Dev();let r;
r=await a.go('/me');t('not signed in',r.s===401,r);
for(const[n,o,h,k]of[['wrong site',{aud:'other'}],['wrong issuer',{iss:'https://evil.com'}],['expired',{exp:1000}],['wrong nonce',{nonce:'zz'}],['forged signature',{},{},evil],['alg none',{},{alg:'none'}],['unknown key',{},{kid:'nope'}]]){const d=new Dev();r=await d.login(o,h,k);t('refuses '+n,r.s===401&&!d.c['__Host-pps'],r)}
{const d=new Dev();const{nonce}=await d.go('/nonce',{});r=await d.go('/login',{credential:tok({nonce})});t('needs grown-up tick',r.s===400,r)}
r=await a.login();t('login',r.s===200&&r.players.length===0,r);
t('other site blocked',(await a.go('/me',undefined,{origin:'https://evil.com'})).s===403);t('no header blocked',(await a.go('/player',{nick:'x',face:0},{'x-pixel-pocket':''})).s===403);
r=await a.go('/player',{nick:'<b>Zip</b>',face:0});t('nickname cleaned',r.players?.[0].nick==='bZipb',r);const P=r.id;
t('empty nick refused',(await a.go('/player',{nick:'   ',face:0})).s===400);t('long nick refused',(await a.go('/player',{nick:'abcdefghijklmn',face:0})).s===400);t('bad face',(await a.go('/player',{nick:'a',face:99})).s===400);
r=await a.go('/sync',{player:P,since:0,put:[['pp-x','{"c":1}'],["it's \"odd\" \u{1F600}",'v\u0000\n']]});t('save',r.s===200&&r.rev===1&&r.rows.length===0,r);
await b.login();r=await b.go('/sync',{player:P,since:0});t('second device gets it',r.rows?.length===2&&r.rows.some(x=>x[0]==='pp-x'&&x[1]==='{"c":1}'),r);
await a.go('/sync',{player:P,since:1,put:[['pp-x','{"c":5}']]});r=await b.go('/sync',{player:P,since:1,put:[['pp-x','{"c":2}'],['pp-y','1']]});t('clash is sent back, not overwritten',r.rows?.length===1&&r.rows[0][1]==='{"c":5}',r);
r=await b.go('/sync',{player:P,since:0});t('clash kept first, new key added',r.rows.find(x=>x[0]==='pp-x')[1]==='{"c":5}'&&r.rows.some(x=>x[0]==='pp-y'),r);
r=await a.go('/sync',{player:P,since:3,put:[['pp-y',null]]});r=await b.go('/sync',{player:P,since:3});t('removal travels',r.rows?.length===1&&r.rows[0][1]===null,r);
await z.login({sub:'2002'});t('other account cannot read',(await z.go('/sync',{player:P,since:0})).s===404);t('other account cannot edit',(await z.go('/player/edit',{player:P,nick:'h',face:1})).s===404);t('other account cannot delete',(await z.go('/player/delete',{player:P})).s===404);
for(let i=0;i<7;i++)r=await z.go('/player',{nick:'p'+i,face:i});t('six players at most',r.s===409&&(await z.go('/me')).players.length===6,r);
t('junk body',(await a.go('/sync','{bad')).s===400);t('null body',(await a.go('/sync','null')).s===400);t('bad rows',(await a.go('/sync',{player:P,since:0,put:[[1,2]]})).s===400);t('huge body',(await a.go('/sync',{player:P,since:0,put:[['k','x'.repeat(2e6)]]})).s===413);
r=await a.go('/sync',{player:P,since:0,put:[['big','x'.repeat(850000)]]});t('big save ok',r.s===200,r);for(let i=0;i<5;i++)r=await a.go('/sync',{player:P,since:99,put:[['big'+i,'x'.repeat(850000)]]});t('player space limit',r.s===413,r);
r=await z.go('/me');const Z=r.players[0].id;for(let i=0;i<3;i++)r=await z.go('/sync',{player:Z,since:0,put:Array.from({length:1500},(_,j)=>['k'+j,''+i])});t('daily limit',r.s===429,r);
await a.go('/logout/all',{});t('sign out everywhere',(await b.go('/me')).s===401);
await a.login();r=await a.go('/player/delete',{player:P});t('delete player',r.players?.length===0,r);
await z.go('/account/delete',{});t('account gone',(await z.go('/me')).s===401);r=await z.login({sub:'2002'});t('comes back empty',r.players?.length===0,r);
r=await fetch(B+'/privacy/');t('pages still served',r.status===200);r=await fetch(B+'/nope/');t('404 page',r.status===404&&(await r.text()).length>200);
console.log(bad?bad+' FAILED':'ALL PASSED');srv.close();process.exit()})();

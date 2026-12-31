// The leaderboard's server rules. First, from the top folder: npx wrangler dev --config wrangler.jsonc --port 8788
const B=process.argv[2]||'http://localhost:8788',G='/api/board/impossible-crossing',tag=Date.now().toString(36).slice(-4).replace(/\d/g,d=>'ghjkmnpqrs'[d]);let bad=0,ip=0;
const T=(n,ok,x)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,ok?'':JSON.stringify(x))},K=()=>crypto.randomUUID().replace(/-/g,'');
const go=async(p,b,key,h={})=>{const r=await fetch(B+G+p,{method:b===undefined?'GET':'POST',headers:{'x-pixel-pocket':'1',origin:B,'cf-connecting-ip':'10.0.'+(ip>>5)+'.'+(1+(ip++&31)),...(key?{'x-board-key':key}:{}),...h},body:b===undefined?undefined:typeof b==='string'?b:JSON.stringify(b)});return{s:r.status,...await r.json().catch(()=>({}))}};
const a=K(),b=K(),c=K();let r;
r=await go('?level=1&by=tries');T('anyone can look',r.s===200&&Array.isArray(r.rows),r);
T('other sites refused',(await go('/name',{name:'Zip'},a,{origin:'https://evil.com'})).s===403);T('no header refused',(await go('?level=1',undefined,a,{'x-pixel-pocket':''})).s===403);
T('unknown game',(await fetch(B+'/api/board/toString',{headers:{'x-pixel-pocket':'1'}})).status===404);T('bad level',(await go('?level=31')).s===400);
T('no score without a name',(await go('/score',{runs:[[1,1,60000,1,60000]]},a)).s===404);
for(const[n,w]of[['ab','short'],['abcdefghijklm','long'],['12345','letters'],['fuuuck','rude'],['Pixel Pocket','ours'],['Bob 0412345','private']]){r=await go('/name',{name:n},a);T('refuses '+w,r.error===w,r)}
r=await go('/name',{name:' <b>Ann '+tag+'</b> '},a);T('name cleaned',r.name==='bAnn '+tag+'b',r);r=await go('/name',{name:'Ann '+tag},a);T('rename',r.name==='Ann '+tag,r);
T('same name refused',(await go('/name',{name:'ANN'+tag},b)).error==='taken');await go('/name',{name:'Ben '+tag},b);
T('impossible time',(await go('/score',{runs:[[30,1,900,1,900]]},a)).s===400);T('too many tries for the time',(await go('/score',{runs:[[30,100,9000,100,9000]]},a)).s===400);T('junk',(await go('/score','{bad',a)).s===400&&(await go('/score',{runs:[[30,'1',60000,1,60000]]},a)).s===400&&(await go('/score','null',a)).s===400);
await go('/score',{runs:[[30,5,50000,9,30000]]},a);await go('/score',{runs:[[30,2,90000,2,90000],[29,3,60000,3,60000]]},b);
const pos=(r,n)=>r.rows.findIndex(x=>x.name===n+' '+tag);
r=await go('?level=30&by=tries',undefined,a);T('fewest tries first',pos(r,'Ben')>=0&&pos(r,'Ben')<pos(r,'Ann')&&r.mine.tries===5&&r.mine.rank===pos(r,'Ann')+1&&r.rows[pos(r,'Ann')].me,r);
r=await go('?level=30&by=time',undefined,a);T('fastest first',pos(r,'Ann')>=0&&pos(r,'Ann')<pos(r,'Ben')&&r.mine.ms===30000&&r.mine.rank===pos(r,'Ann')+1,r);
r=await go('?level=0',undefined,b);T('whole game: most levels first',pos(r,'Ben')<pos(r,'Ann')&&r.mine.done===2&&r.mine.tries===5&&r.mine.ms===150000&&r.mine.rank===pos(r,'Ben')+1,r);
await go('/score',{runs:[[30,50,80000,50,80000]]},a);r=await go('?level=30&by=tries',undefined,a);T('worse run changes nothing',r.mine.tries===5&&r.mine.ms===50000,r);
await go('/score',{runs:[[30,1,60000,1,60000]]},a);r=await go('?level=30&by=tries',undefined,a);const t=await go('?level=30&by=time',undefined,a);T('better run counts, fastest kept',r.mine.tries===1&&r.mine.ms===60000&&t.mine.ms===30000,[r.mine,t.mine]);
T('keys and hashes never shown',!/hash|key/.test(JSON.stringify(r)));
const id=r.rows[pos(r,'Ben')].id;for(let i=0;i<2;i++)await go('/report',{id},a);await go('/report',{id},c);T('two reporters do not hide',pos(await go('?level=30&by=tries'),'Ben')>=0);await go('/report',{id},K());
r=await go('?level=30&by=tries');T('three reporters hide the name',pos(r,'Ben')<0&&r.rows.some(x=>x.id===id&&x.name==='Mystery Mouse'),r);
await go('/name',{name:'Bet '+tag},b);T('a new name shows again',pos(await go('?level=30&by=tries'),'Bet')>=0);
let n;for(n=0;n<16;n++){r=await go('/score',{runs:Array.from({length:30},(_,i)=>[i+1,1,99999,1,99999])},b);if(r.s===429)break}T('daily limit',r.s===429,[n,r]);
await go('/forget',{},a);await go('/forget',{},b);r=await go('?level=30&by=tries',undefined,a);T('taken off the board',pos(r,'Ann')<0&&pos(r,'Bet')<0&&r.name===null,r);
let q=0;for(let i=0;i<60;i++)if((await go('?level=1',undefined,'',{'cf-connecting-ip':'9.9.9.9'})).s===429)q++;console.log('     minute limit answered "slow down"',q,'of 60 times');
r=await fetch(B+'/api/me',{headers:{'x-pixel-pocket':'1'}});T('login still answers',r.status===401);
console.log(bad?bad+' FAILED':'ALL PASSED');process.exit(bad?1:0);

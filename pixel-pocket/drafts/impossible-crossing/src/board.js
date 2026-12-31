// ---------- leaderboard: /api/board on pixelpocketgames.com (worker/board.js) ----------
const BOARD='/api/board/impossible-crossing',ME_KEY='impossible-crossing-player-v1'; // the key that proves the username is yours; it travels with a signed-in player's saves
let me={key:'',name:'',todo:[]},bLevel=0,bBy='tries',bFrom=null,bTurn=0;
try{const s=JSON.parse(localStorage.getItem(ME_KEY));if(s&&typeof s.key==='string')me=Object.assign(me,s);}catch(e){}
function keepMe(){try{localStorage.setItem(ME_KEY,JSON.stringify(me));}catch(e){}}
function myKey(){if(!me.key){me.key=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');keepMe();}return me.key;}
const HERE=/pixelpocket|localhost/.test(location.hostname),AWAY='The leaderboard only works on pixelpocketgames.com.'; // a copy opened anywhere else has no server
async function askBoard(path,data){if(!HERE)throw Error('away');let r,v;try{r=await fetch(BOARD+path,{method:data?'POST':'GET',signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined,
  headers:Object.assign({'x-pixel-pocket':'1'},data?{'content-type':'application/json'}:{},me.key||data?{'x-board-key':myKey()}:{}),body:data?JSON.stringify(data):undefined});v=await r.json();}
 catch(e){throw Error('offline');}if(!r.ok)throw Error(v&&v.error||'oops');return v;}
const less=(a,b)=>a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]);
// called on every win: keeps the run with the fewest tries and the fastest run
function boardRun(n,tries,ms){const r=save.recs[n]||[tries,ms,tries,ms];if(less([tries,ms],[r[0],r[1]])){r[0]=tries;r[1]=ms;}if(less([ms,tries],[r[3],r[2]])){r[2]=tries;r[3]=ms;}
 save.recs[n]=r;if(!me.todo.includes(n))me.todo.push(n);keepMe();$('btnWinBoard').textContent=me.name?'Leaderboard':'Join the leaderboard';if(me.name)sendRuns();}
let sending=null;
function sendRuns(){return sending||(sending=(async()=>{while(me.name&&me.todo.length){const now=me.todo.filter(n=>save.recs[n]);
  if(now.length)try{await askBoard('/score',{runs:now.map(n=>[n,...save.recs[n]])});}
  catch(e){if(e.message==='no-name'){me.name='';keepMe();}if(e.message!=='bad-score')return false;} // offline or busy: they stay on the list and go next time
  me.todo=me.todo.filter(n=>!now.includes(n));keepMe();if(!now.length)break;}return true;})().finally(()=>{sending=null;}));}
const clockOf=(ms,short)=>{const c=Math.floor(ms/10),s=Math.floor(c/100),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')+(h||short?'':'.'+String(c%100).padStart(2,'0'));};
function openBoard(level){if(panel!=='boardPanel'&&panel!=='namePanel')bFrom=panel;bLevel=level;show('boardPanel');drawBoard();}
function closeBoard(){bFrom==='levelPanel'?show('levelPanel'):back();}
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
async function drawBoard(){const turn=++bTurn,box=$('bList');
 $('bWhich').textContent=bLevel?'Level '+bLevel+': '+LEVELS[bLevel-1].name:'Whole game';$('bTabs').classList.toggle('hidden',!bLevel);
 $('bTries').className=bBy==='tries'?'on':'';$('bTime').className=bBy==='time'?'on':'';$('bTries').setAttribute('aria-pressed',bBy==='tries');$('bTime').setAttribute('aria-pressed',bBy==='time');
 $('bName').textContent=me.name?'My username':'Join the leaderboard';$('bMine').textContent='';box.replaceChildren(el('p','','Counting the cheese...'));
 if(me.name)await sendRuns();if(turn!==bTurn)return;
 let v;try{v=await askBoard('?level='+bLevel+'&by='+bBy);}catch(e){if(turn===bTurn)box.replaceChildren(el('p','',e.message==='away'?AWAY:e.message==='slow-down'?'Too fast! Give it a minute.':"Can't reach the leaderboard right now. Your scores are kept and will be sent later."));return;}
 if(turn!==bTurn)return;
 if(!v.rows.length)box.replaceChildren(el('p','',bLevel?'Nobody has cleared this level yet. Be the first!':'Nobody is on the board yet. Be the first!'));
 else{const t=el('table'),h=el('tr');for(const[c,x]of[['r',''],['n','Name'],...(bLevel?[]:[['','Levels']]),['','Tries'],['','Time'],['','']])h.append(el('th',c,x));t.append(h);
  v.rows.forEach((r,i)=>{const tr=el('tr',r.me?'me':'');tr.append(el('td','r',i+1),el('td','n',r.name));if(!bLevel)tr.append(el('td','',r.done));tr.append(el('td','',r.tries),el('td','',clockOf(r.ms,!bLevel)));
   const td=el('td');if(!r.me){const b=el('button','flag');b.title='Report this username';b.setAttribute('aria-label','Report the username '+r.name);b.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 22V3h13l-3 5 3 5H7v9z" fill="#3a2536"/></svg>';
    b.onclick=()=>{if(!b.classList.contains('ask')){b.className='flag ask';b.textContent='Rude name?';setTimeout(()=>{if(b.isConnected&&!b.disabled)drawBoard();},5000);return;}
     b.disabled=true;askBoard('/report',{id:r.id}).then(()=>{b.replaceWith(el('span','','Thanks'));},()=>{b.replaceWith(el('span','','Try later'));});};td.append(b);}
   tr.append(td);t.append(tr);});box.replaceChildren(t);}
 $('bMine').textContent=v.mine?'You are number '+(v.mine.rank>1000?'1000+':v.mine.rank)+': '+v.mine.tries+(v.mine.tries===1?' try, ':' tries, ')+clockOf(v.mine.ms,!bLevel):me.name?(bLevel?'Clear this level to get on this list.':'Clear a level to get on the board.'):'';}
const WHY={away:AWAY,short:'Use at least 3 letters.',long:'12 letters at most.',letters:'Use some letters too.',private:'Fewer numbers please, so nobody shares a phone number or birthday.',rude:"That one's not allowed. Try another.",ours:'That one is taken. Try another.',taken:'Somebody has that one. Try another.','slow-down':'Too fast! Wait a minute, then try again.'};
const pickOf=a=>a[Math.floor(Math.random()*a.length)];
function silly(){const a=pickOf(['Sneaky','Brave','Cheesy','Turbo','Tiny','Dizzy','Fluffy','Speedy','Grumpy','Lucky','Wobbly','Zippy']);return a+pickOf(['Mouse','Crumb','Brie','Pickle','Noodle','Toast','Biscuit','Waffle','Teapot'].filter(w=>(a+w).length<11))+Math.floor(10+Math.random()*90);}
function openName(){if(panel!=='boardPanel')bFrom=panel;show('namePanel');$('nName').value=me.name;$('nErr').textContent='';$('nSave').textContent=me.name?'Save':'Put me on the board';$('nBack').textContent=me.name?'Back':'Not now';$('nForget').parentNode.classList.toggle('hidden',!me.name);sure=false;$('nForget').textContent='Take me off the leaderboard';}
let sure=false,wasAt=0;
$('nForm').onsubmit=async e=>{e.preventDefault();const b=$('nSave');if(b.disabled)return;b.disabled=true;$('nErr').textContent='';
 try{const isNew=!me.name,v=await askBoard('/name',{name:$('nName').value});me.name=v.name;if(isNew)me.todo=Object.keys(save.recs).map(Number);keepMe();$('nName').blur();if(panel==='namePanel')openBoard(wasAt);}
 catch(x){$('nErr').textContent=WHY[x.message]||"Can't reach the leaderboard right now. Try again later.";}b.disabled=false;};
$('nForget').onclick=async()=>{if(!sure){sure=true;$('nForget').textContent='Sure? Tap again to delete your username and scores from the board';return;}
 try{await askBoard('/forget',{});}catch(x){if(x.message!=='no-name'){$('nErr').textContent="Can't reach the leaderboard right now. Try again later.";return;}}me={key:'',name:'',todo:[]};keepMe();openBoard(wasAt);};
function boardButtons(){go('btnMenuBoard',()=>{wasAt=0;openBoard(0);});go('btnWinBoard',()=>{wasAt=levelIdx+1;me.name?openBoard(wasAt):openName();});go('bBack',closeBoard);
 go('bPrev',()=>openBoard((bLevel+30)%31));go('bNext',()=>openBoard((bLevel+1)%31));go('bTries',()=>{bBy='tries';drawBoard();});go('bTime',()=>{bBy='time';drawBoard();});
 go('bName',()=>{wasAt=bLevel;openName();});go('nDice',()=>{$('nName').value=silly();$('nErr').textContent='';});go('nBack',()=>bFrom==='winPanel'&&!me.name?back():openBoard(wasAt));}

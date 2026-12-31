// ---------- saving, sound, screens, loop ----------
const KEY='impossible-lap-v1';let save={unlocked:1,level:1,stars:{},best:{},bonks:0,tries:0,muted:false};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
save.unlocked=Math.max(1,Math.min(30,save.unlocked|0));save.level=Math.max(1,Math.min(save.unlocked,save.level|0));
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
let mode='menu',panel='menu',levelIdx=save.level-1,L=LEVELS[levelIdx],S=newRun(L),wait=0,deadT=0,landT=0,winT=0,tries=1,acc=0,clock=0;
let AC=null,master;
function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=save.muted?0:.5;master.connect(AC.destination)}catch(e){}if(AC&&AC.state!=='running')AC.resume()}
function tone(f0,f1,d,ty,v,w=0){if(!AC||save.muted)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function noise(d,v,f){if(!AC||save.muted)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;q.type='lowpass';q.frequency.value=f;g.gain.value=v;s.connect(q);q.connect(g);g.connect(master);s.start()}
const sfx={hop(){tone(380,760,.13,'triangle',.16)},land(){noise(.06,.16,500)},egg(n){tone(620+n*70,930+n*105,.14,'triangle',.18)},nest(){[784,988,1175].forEach((f,i)=>tone(f,f,.16,'triangle',.15,i*.07))},tell(){tone(130,75,.5,'sawtooth',.12)},snap(){noise(.12,.5,2600);tone(200,70,.12,'square',.1)},pad(){tone(260,880,.2,'sine',.2)},die(){tone(900,420,.12,'sawtooth',.1);tone(760,240,.3,'sawtooth',.1,.12);noise(.25,.25,900)},win(){[523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.26,'triangle',.16,i*.09))}};
// a bouncy little tune, written for this game
let beat=0,nextB=0;const BASS=[0,0,5,7,0,-3,5,7],MEL=['0.4.7.4.','9.7.4.2.','5.9.5.0.','7.4.2...','0.4.7.9.','c.9.7.4.','5.7.9.5.','7...b...'];
function music(){if(!AC||save.muted||panel||mode!=='play'||AC.state!=='running'){nextB=0;return}const base=[196,220,233,175,247][Math.floor(levelIdx/6)],h=n=>base*Math.pow(2,n/12);if(!nextB)nextB=AC.currentTime+.05;while(nextB<AC.currentTime+.15){const w=nextB-AC.currentTime,b=beat>>3&7,i=beat&7,m=MEL[b][i];if(!(i&1))tone(h((i&2?0:-12)+BASS[b]),h((i&2?0:-12)+BASS[b]),.16,'triangle',.09,w);if(m!=='.')tone(h(12+parseInt(m,16)),h(12+parseInt(m,16)),.13,'square',.022,w);beat++;nextB+=.15}}
const SAY={start:["Off you trot, chook. I've already had them for breakfast. In my head.","Your eggs? Finders keepers, feathers.","One button. Even a chicken can do that. Probably.","I'll be right here in the middle. With my mouth open."],
 croc:["CHOMP. Bit dry.","You ran straight into my mouth. Rude not to.","Stay inside a bit longer next time. Please.","See the red bit? That's the dinner plate."],st:["That gnome has not moved in nine years.","It was standing still, mate.","Bonk. The garden wins again."],mv:["Give way to traffic!","Beaten by something with one brain cell. Two of you now.","It comes round every time, chook. Every time."],jet:["Fresh as a daisy.","See the bubbles? That's called a clue.","Free shower!"],tail:["That was my good tail.","You have to be in the AIR, chook.","Skipping rope champion, you are not."],
 last:["One egg to go! I nearly got nervous.","SO close. I felt that one."],win:["Beginner's luck.","Fine. Those ones were stale anyway.","I let you have that.","Hmph. The next one's harder."],many:{10:"Ten bonks. I'm starting to like you.",25:"Twenty-five bonks! Shall I get you a chair?",50:"Fifty. That's not a score, that's a cry for help.",100:"ONE HUNDRED BONKS. I've told my mum about you.",250:"250 bonks. You live here now."}};
const TIP={1:"Tap to hop to the other side of the rim. Grab every egg, then run through the nest.",3:"New rule: hang about on MY side and I bite. Red means get out!",7:"Mowers and ducks. They never stop. Neither do you.",13:"Bubbles mean a squirt is coming. Be on the other side.",19:"Meet my tail. It covers both sides, so be in mid-air when it gets to you.",25:"Green arrows turn you round. You're welcome.",30:"Level 30. Nobody gets past level 30."};
const pick=a=>a[Math.random()*a.length|0];function say(x){$('tauntText').textContent=x;$('taunt').classList.add('show')}
function load(i){levelIdx=i;L=LEVELS[i];tries=1;save.level=i+1;persist();mode='play';again();show(null);say(TIP[i+1]||pick(SAY.start))}
function again(){S=newRun(L);wait=1;deadT=0;winT=0;acc=0;parts=[];hud()}
function hud(){$('hLevel').textContent=levelIdx+1;$('hEggs').textContent=S.n+'/'+L.eggs.length;$('hTries').textContent=tries;$('hLap').textContent=laps(L,S)}
function on(e){if(e==='hop')sfx.hop();else if(e==='land'){sfx.land();landT=.24;const[x,y]=posOf(S,4);puff(x,y,4,['#fff'],40)}
 else if(e.startsWith('egg')){const i=+e.slice(3),g=L.eggs[i],[x,y]=posOf({a:g[0],lane:g[1]},14);puff(x,y,10,['#ffe08a','#fff','#ffc2dc'],130);S.n===L.eggs.length?(sfx.nest(),say('Oi! Not the nest! Come back here!')):sfx.egg(S.n);hud()}
 else if(e==='tell')sfx.tell();else if(e==='snap'){sfx.snap();shake=.7}else if(e==='pad')sfx.pad();
 else if(e==='die'){sfx.die();shake=1.3;deadT=.0001;const[x,y]=posOf(S);puff(x,y,18,['#fffaf0','#ffe3c4','#fff'],210,'f');save.bonks++;save.tries++;persist();say(SAY.many[save.bonks]||(L.eggs.length-S.n<=1?pick(SAY.last):pick(SAY[S.dead])))}
 else if(e==='win'){sfx.win();mode='win';winT=.0001;const n=laps(L,S),st=n<=L.best?3:n<=L.best+1?2:1,k=levelIdx+1;save.stars[k]=Math.max(st,save.stars[k]||0);save.best[k]=Math.min(n,save.best[k]||99);save.unlocked=Math.min(30,Math.max(save.unlocked,k+1));persist();for(let q=0;q<5;q++)puff((Math.random()-.5)*380,-120-Math.random()*100,16,['#ff5a4d','#ffd23f','#5ee0ff','#7ee08a','#ff8fc0'],240,'c');
  $('winTitle').textContent=k===30?'You beat Big Kev!':'Level '+k+' done!';$('winStars').innerHTML=star(1).repeat(st)+star(0).repeat(3-st);$('winStats').textContent=n+(n===1?' lap':' laps')+', '+tries+(tries===1?' try':' tries')+(st<3?'. Finish in '+L.best+' laps for 3 stars.':'. Perfect lap count!');$('winTaunt').textContent='Big Kev: "'+(k===30?'All right. You win. Want a job?':pick(SAY.win))+'"';$('btnNext').textContent=k===30?'Back to level 1':'Next level'}}
function press(){audio();if(panel||mode!=='play')return;if(wait){wait=0;return}if(S.dead){if(deadT>.3){tries++;again();wait=0}return}tap(S);flush()}
function flush(){const q=S.ev.splice(0);q.forEach(on)}
for(const ev of['gesturestart','contextmenu','selectstart','dragstart'])document.addEventListener(ev,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.card'))e.preventDefault()},{passive:false});
$('stage').addEventListener('pointerdown',e=>{if(e.target.closest('.panel'))return;e.preventDefault();press()});
addEventListener('keydown',e=>{if(e.code==='Escape'){panel==='levelPanel'||panel==='howPanel'?goBack():mode==='play'&&show('levelPanel');return}if(['Space','ArrowUp','ArrowDown','Enter'].includes(e.code)&&!panel){e.preventDefault();if(!e.repeat)press()}});
const star=f=>'<svg style="color:'+(f?'#ffb52e':'#e4d6c2')+'"><use href="#star"/></svg>';
function show(id){panel=id;for(const p of['menu','howPanel','levelPanel','winPanel'])$(p).classList.toggle('hidden',p!==id);if(id)$('taunt').classList.remove('show');else if(mode==='play')$('taunt').classList.add('show');
 if(id==='menu'){const v=Object.values(save.stars);$('menuStats').textContent=v.length?v.length+'/30 levels, '+v.reduce((a,b)=>a+b,0)+'/90 stars, '+save.bonks+' bonks':'30 levels. One button. Can you beat level 1?';$('btnPlay').textContent=save.level>1?'Play level '+save.level:'Play'}
 if(id==='levelPanel'){$('levels').innerHTML='';LEVELS.forEach((l,i)=>{const b=document.createElement('button'),n=i+1;b.className=save.stars[n]?'done':'';b.disabled=n>save.unlocked;b.innerHTML=n+'<span class="st">'+star(1).repeat(save.stars[n]||0)+'</span>';b.setAttribute('aria-label','Level '+n+(b.disabled?', locked':''));b.onclick=()=>{audio();load(i)};$('levels').appendChild(b)})}
 if(id===null&&mode==='play'&&!S.dead&&S.t>0)wait=1}
function goBack(){show(mode==='play'?null:mode==='win'?'winPanel':'menu')}
const go=(id,f)=>$(id).onclick=()=>{audio();f();$(id).blur()};
go('btnPlay',()=>load(save.level-1));go('btnHow',()=>{show('howPanel');icons()});go('btnHowBack',goBack);go('btnMenuLevels',()=>show('levelPanel'));go('btnLevels',()=>panel==='levelPanel'?goBack():show('levelPanel'));go('btnCloseLevels',goBack);go('btnHome',()=>{mode='menu';show('menu')});go('btnWinLevels',()=>show('levelPanel'));go('btnReplay',()=>load(levelIdx));go('btnNext',()=>load(levelIdx>=29?0:levelIdx+1));
function muteIcon(){$('btnMute').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9z" fill="#33253f"/><path d="'+(save.muted?'M17 9l5 6M22 9l-5 6':'M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12')+'" fill="none" stroke="'+(save.muted?'#d9382c':'#33253f')+'" stroke-width="2.2" stroke-linecap="round"/></svg>'}
go('btnMute',()=>{save.muted=!save.muted;persist();if(master)master.gain.value=save.muted?0:.5;muteIcon()});
function icons(){const k=ctx;document.querySelectorAll('[data-ic]').forEach(c=>{c.width=c.height=138;ctx=c.getContext('2d');ctx.setTransform(2.2,0,0,2.2,66,126);({hop:()=>chook(.6,{air:1}),egg:()=>egg(0,0),gnome:()=>gnome(0),kev:()=>{const q=kev;kev={a:0,fl:1,o:.9,reach:80};ctx.setTransform(1.05,0,0,1.05,44,74);croc(0,{mode:1,t:0},{});kev=q}})[c.dataset.ic]()});ctx=k}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!S.dead)wait=1;if(AC)AC.suspend()}else if(AC)AC.resume()});
addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(cv.parentElement);
function frame(now){requestAnimationFrame(frame);tick(Math.min(.05,Math.max(0,(now-last)/1000)));last=now}
function tick(dt){const still=panel&&mode==='play';if(!still)clock+=dt;landT=Math.max(0,landT-dt*1.6);
 if(mode==='play'&&!panel&&!wait&&!S.dead){acc+=dt;while(acc>=1/60&&!S.dead&&!S.won){acc-=1/60;step(L,S,1/60);flush()}hud()}
 else if(mode==='menu')S.t=clock;if(S.dead){deadT+=dt;if(deadT>.95&&mode==='play'&&!panel){tries++;again();wait=0}}
 if(winT){winT+=dt;if(winT>1.1){winT=0;show('winPanel')}}
 if(mode==='menu')S.a=clock*60;moveKev(dt,S,L);music();render(clock,still?0:dt,S,L)}
let last=performance.now();resize();muteIcon();hud();show('menu');requestAnimationFrame(frame);

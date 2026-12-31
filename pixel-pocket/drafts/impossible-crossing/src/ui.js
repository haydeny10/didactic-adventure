// ---------- input ----------
const FULL=44; // drag this many screen pixels for full speed
function dragVec(){if(!drag)return null;const dx=drag.x-drag.sx,dy=drag.y-drag.sy,d=Math.hypot(dx,dy);if(d<4)return[0,0];const m=Math.min(1,d/FULL)/d;return[dx*m,dy*m];}
function local(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
for(const ev of['gesturestart','contextmenu','selectstart','dragstart'])document.addEventListener(ev,e=>{if(e.target.id!=='nName')e.preventDefault();});
document.addEventListener('touchmove',e=>{if(!e.target.closest('.card'))e.preventDefault();},{passive:false});
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(AC&&AC.state==='suspended')AC.resume();
 if(mode!=='play'||drag)return;const p=local(e);drag={sx:p.x,sy:p.y,x:p.x,y:p.y,id:e.pointerId};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=local(e);drag.x=p.x;drag.y=p.y;
 const dx=p.x-drag.sx,dy=p.y-drag.sy,d=Math.hypot(dx,dy),max=FULL*1.4;if(d>max){drag.sx=p.x-dx/d*max;drag.sy=p.y-dy/d*max;}}); // the ring follows, so turning back is quick
const endDrag=e=>{if(drag&&e.pointerId===drag.id)drag=null;};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
function letGo(){keepRun();drag=null;for(const k in keys)keys[k]=false;}
addEventListener('pagehide',letGo);addEventListener('blur',letGo);document.addEventListener('visibilitychange',letGo);
addEventListener('keydown',e=>{if(e.target.id==='nName'){if(e.code==='Escape')$('nBack').click();return;}keys[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault();audio();
 if(e.code==='Escape')panel&&panel!=='menu'&&panel!=='winPanel'?back():mode==='play'&&show('levelPanel');});
addEventListener('keyup',e=>keys[e.code]=false);
// ---------- screens: one at a time, and the kitchen stands still behind them ----------
let panel='menu';
function show(id){panel=id;letGo();for(const p of['menu','howPanel','levelPanel','winPanel','boardPanel','namePanel'])$(p).classList.toggle('hidden',p!==id);
 if(id==='levelPanel')buildLevels();if(id==='menu')refreshMenu();if(id)$('taunt').classList.remove('show');}
function back(){show(mode==='play'?null:mode==='win'?'winPanel':'menu');}
const STAR='<svg style="color:#ffb52e"><use href="#star"/></svg>',NOSTAR='<svg style="color:#e4d6c2"><use href="#star"/></svg>';
function refreshMenu(){const v=Object.values(save.stars);
 $('menuStats').textContent=v.length?v.length+'/30 levels · '+v.reduce((a,b)=>a+b,0)+' stars · '+save.deaths+' bonks':'30 levels. No luck, only timing.';
 $('btnPlay').textContent=save.level>1?'Play level '+save.level:'Play';}
function buildLevels(){const box=$('levels');box.innerHTML='';
 LEVELS.forEach((l,i)=>{const b=document.createElement('button'),n=i+1;b.className=save.stars[n]?'done':'';b.disabled=n>save.unlocked;
  b.innerHTML=n+'<span class="st">'+(STAR.repeat(save.stars[n]||0))+'</span>';b.title=l.name;
  b.setAttribute('aria-label','Level '+n+(b.disabled?', locked':', '+l.name));b.onclick=()=>{audio();loadLevel(i);};box.appendChild(b);});}
const go=(id,f)=>$(id).onclick=()=>{audio();f();};
go('btnPlay',()=>loadLevel(save.level-1));go('btnHow',()=>{show('howPanel');howIcons();});go('btnHowBack',back);
go('btnMenuLevels',()=>show('levelPanel'));go('btnLevels',()=>panel==='levelPanel'?back():show('levelPanel'));
go('btnCloseLevels',back);go('btnHome',()=>{keepRun();mode='menu';show('menu');});go('btnWinLevels',()=>show('levelPanel'));
go('btnReplay',()=>loadLevel(levelIdx));go('btnNext',()=>loadLevel(levelIdx>=29?0:levelIdx+1));
boardButtons();
function muteIcon(){$('btnMute').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9z" fill="#3a2536"/><path d="'+(save.muted?'M17 9l5 6M22 9l-5 6':'M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12')+'" fill="none" stroke="'+(save.muted?'#d9382c':'#3a2536')+'" stroke-width="2.2" stroke-linecap="round"/></svg>';}
go('btnMute',()=>{save.muted=!save.muted;persist();if(master)master.gain.value=save.muted?0:.5;muteIcon();});
function howIcons(){const keep=[ctx,view];view={...view,rot:false};
 document.querySelectorAll('[data-ic]').forEach(c=>{c.width=c.height=132;ctx=c.getContext('2d');ctx.setTransform(2.8,0,0,2.8,66,66);
  ({mouse:()=>drawMouse(4,0,0,false,0),cheese:()=>drawCheese(0,0),gadget:()=>drawGadget(0,0,0,14,0,1),cat:()=>drawCat(-3,5,{state:'sleep',warn:0,hx:0},0),
   towel:()=>drawTowel([-18,-18,36,36]),gate:()=>{ctx.fillStyle='#fff';ctx.fillRect(-20,-7,40,14);ctx.fillStyle='#d9382c';for(let i=0;i<3;i++)ctx.fillRect(-20+i*15,-7,8,14);ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.strokeRect(-20,-7,40,14);}})[c.dataset.ic]();});
 [ctx,view]=keep;}
// ---------- loop ----------
addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(cv.parentElement);
lv=LEVELS[levelIdx];hazards=expandHazards(lv);resetChasers();coins=lv.coins.map(c=>({x:c[0],y:c[1],got:false}));
spawn={x:lv.start[0]+lv.start[2]/2,y:lv.start[1]+lv.start[3]/2};player.x=spawn.x;player.y=spawn.y;
resize();muteIcon();updateHud();show('menu');
let last=performance.now(),clock=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,Math.max(0,(now-last)/1000));last=now;
 if(!(panel&&mode==='play')){clock+=dt;step(dt,clock);}draw(clock);}
requestAnimationFrame(frame);
</script></body></html>

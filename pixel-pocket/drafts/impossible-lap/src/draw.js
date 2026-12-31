// ---------- pictures: smooth 2D cartoons, all drawn live ----------
const $=id=>document.getElementById(id),cv=$('cv'),TAU=Math.PI*2,RAD=Math.PI/180,INK='#33253f',R0=222,R1=188,BOX=572;
let ctx=cv.getContext('2d'),DPR=1,view={w:0,h:0,x:0,y:0,s:1},back=null,parts=[],shake=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const THEME=[
 {n:'Backyard',g:['#8fce5a','#82c24f'],w:['#7fdcf0','#3fb2dc'],r:['#ff5a4d','#fff4e2'],d:'flower',sky:0},
 {n:'Beach',g:['#ffdf9c','#f8d288'],w:['#8ff0e0','#2bb8b8'],r:['#ff9b2f','#fff4e2'],d:'shell',sky:0},
 {n:'Pool party',g:['#f59a7c','#ea8a70'],w:['#c9a6ff','#7c63d8'],r:['#ffd23f','#fff4e2'],d:'confetti',sky:0},
 {n:'Midnight',g:['#35507e','#2e4772'],w:['#5fd0ff','#2269c4'],r:['#ff6fb0','#fff4e2'],d:'firefly',sky:1},
 {n:'Snowed in',g:['#eef6ff','#dfebfa'],w:['#a8f0d0','#39b08c'],r:['#4a7dff','#ffffff'],d:'pine',sky:0}];
const themeOf=i=>THEME[Math.floor(i/6)];
function resize(){const st=cv.parentElement,w=st.clientWidth,h=st.clientHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);
 const strip=64,side=150,s1=Math.min(w,h-strip)/BOX,s2=Math.min(w-side,h)/BOX,beside=s2>s1,s=beside?s2:s1;
 view={w,h,s,x:beside?side+(w-side)/2:w/2,y:beside?h/2:(h-strip)/2};const q=$('taunt');q.classList.toggle('side',beside);
 Object.assign(q.style,beside?{left:Math.max(6,view.x-BOX*s/2-side+4)+'px',top:'50%',width:(side-14)+'px',transform:'translateY(-50%)'}
  :{left:'50%',top:Math.min(h-60,view.y+BOX/2*s+4)+'px',width:Math.min(w-14,460)+'px',transform:'translateX(-50%)'});back=null}
const E=(c,x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);if(f){c.fillStyle=f;c.fill()}};
const P=(c,d,f,s,w=3)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)}};
const ol=(c,w=3)=>{c.strokeStyle=INK;c.lineWidth=w;c.lineJoin='round';c.stroke()};
// ground, water and rim: painted once for each place
function paintBack(T){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d'),k=DPR*view.s;let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 g.fillStyle=T.g[0];g.fillRect(0,0,c.width,c.height);g.setTransform(k,0,0,k,DPR*view.x,DPR*view.y);
 const W=view.w/view.s,H=view.h/view.s;g.fillStyle=T.g[1];for(let y=-14;y<14;y++)for(let x=-14;x<14;x++)if((x+y)&1)g.fillRect(x*90,y*90,90,90);
 for(let i=0;i<150;i++){const x=(r()-.5)*Math.max(W,700)*1.05,y=(r()-.5)*Math.max(H,700)*1.05,z=.8+r()*.6,q=r();if(Math.hypot(x,y)<282)continue;g.save();g.translate(x,y);g.scale(z,z);
  if(T.d==='flower'){if(q<.45){for(let j=0;j<5;j++)E(g,Math.cos(j*TAU/5)*5,Math.sin(j*TAU/5)*5,4,4,q<.2?'#fff':'#ffd9ec');E(g,0,0,3.4,3.4,'#ffc43a')}else P(g,'M-6 5Q-5-3-8-7M0 5V-9M6 5Q5-3 9-6',0,'#5fa339',2.6)}
  else if(T.d==='shell'){if(q<.3)P(g,'M0 8L-9-2Q-6-9 0-9T9-2Z M0 8V-9M0 8L-5-8M0 8L5-8',q<.15?'#ff9fa8':'#fff1e0','#c98a5a',1.6);else E(g,0,0,1.6+q*2,1.4+q,'#e2b665')}
  else if(T.d==='confetti'){g.rotate(q*9);g.fillStyle=['#ffd23f','#7ee0c8','#fff','#c9a6ff','#ff5f8f'][i%5];g.globalAlpha=.85;g.fillRect(-6,-2,11,5)}
  else if(T.d==='firefly'){P(g,'M-6 5Q-5-3-8-7M0 5V-9M6 5Q5-3 9-6',0,'#4d709f',2.6);if(q<.25){g.globalAlpha=.25;E(g,0,-14,11,11,'#ffee90');g.globalAlpha=1;E(g,0,-14,3,3,'#fff3a8')}}
  else if(q<.16&&Math.hypot(x,y)>315){E(g,0,18,20,5,'#c6d6ec');P(g,'M0-30L18 2H9L22 18H-22L-9 2H-18Z','#3f9270',INK,2.6);P(g,'M0-30L8-15Q0-19-8-15ZM-18 2L-13-6Q0 1 13-6L18 2Z','#fff')}else E(g,0,0,3+q*4,2+q*2,'#fff');g.restore()}
 E(g,0,16,R0+12,R0+10,'rgba(30,20,60,.2)');
 E(g,0,0,R1+3,R1+3,T.w[1]);const w=g.createRadialGradient(-50,-60,20,0,0,R1);w.addColorStop(0,T.w[0]);w.addColorStop(1,T.w[1]);E(g,0,0,R1,R1,w);
 const mid=(R0+R1)/2,wd=R0-R1;for(let i=0;i<24;i++){g.beginPath();g.arc(0,0,mid,i*TAU/24,(i+1)*TAU/24+.004);g.strokeStyle=T.r[i&1];g.lineWidth=wd;g.stroke()}
 g.lineWidth=7;g.strokeStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(0,0,mid+6,Math.PI*1.05,Math.PI*1.9);g.stroke();g.lineWidth=6;g.strokeStyle='rgba(40,20,70,.14)';g.beginPath();g.arc(0,0,R1+5,0,TAU);g.stroke();
 E(g,0,0,R0);ol(g,4);E(g,0,0,R1);ol(g,4);return c}
// put something on the rim: feet on the ring, clockwise is to its right
function stand(d,lane,f,z=1){ctx.save();ctx.rotate(d*RAD+Math.PI/2);ctx.translate(0,lane?-R1:-R0);if(lane)ctx.scale(1,-1);ctx.scale(z,z);f();ctx.restore()}
function chook(run,o={}){const c=ctx,w=run*2.1,air=o.air||0,bob=air?0:Math.abs(Math.sin(w))*3;
 for(const s of[1,-1]){const p=w+(s>0?0:Math.PI),fx=air?-7+s*4:Math.sin(p)*11,fy=air?-1+s*2:-Math.max(0,Math.cos(p))*8;P(c,`M${s*3} -14Q${fx*.2+4} ${-8+fy*.4} ${fx} ${fy-1}M${fx-3} ${fy}H${fx+7}`,0,s>0?'#f08a1d':'#c96a10',3.4)}
 c.translate(0,-bob-(air?3:0));c.rotate(o.dead?0:.06*Math.sin(w*2));
 P(c,'M-13-24Q-29-30-27-43Q-21-41-19-38Q-20-46-14-48Q-9-41-8-34Z',o.tail||'#ffe3c4',INK);
 P(c,'M-17-22C-17-36-4-33 2-38C3-50 19-51 20-39C21-29 19-9 1-9C-11-9-17-13-17-22Z','#fffaf0',INK);
 P(c,'M5-46Q3-54 9-52Q10-58 14-53Q20-55 18-46Z','#f2433f',INK,2.4);
 P(c,'M19-42L29-37L19-34Z','#ffb52e',INK,2.4);P(c,'M17-34Q24-32 20-26Q15-27 17-34Z','#f2433f',INK,2);
 if(o.dead)P(c,'M9-44L15-38M15-44L9-38',0,INK,2.6);else{E(c,12.5,-41,4.2,5,'#fff');ol(c,1.6);E(c,14,-41,2.1,2.8,INK);P(c,o.scared?'M8-49L15-47':'M8-47L16-48',0,INK,2.2)}
 E(c,8,-33,3,2,'#ffc2b0');
 c.save();c.translate(-3,-24);c.rotate(air?Math.sin(run*22)*1.1-.5:Math.sin(w*2)*.16);P(c,'M5-4Q-3-9-14-2Q-13 2-10 2Q-11 6-7 6Q-6 10-1 8Q7 6 5-4Z','#ffe3c4',INK,2.6);c.restore()}
function egg(t,i){const c=ctx;c.translate(0,-4-Math.abs(Math.sin(t*3+i))*4);c.rotate(Math.sin(t*3+i)*.12);P(c,'M0-26C8-26 12-14 12-9A12 10 0 0 1-12-9C-12-14-8-26 0-26Z',['#ffe08a','#ffc2dc','#bfe8ff','#d8f5b0'][i%4],INK,2.8);P(c,'M-11-11Q-7-15-4-11T3-11T11-12',0,'rgba(255,255,255,.95)',3);E(c,-4,-20,2,3.2,'#fff',.4)}
function gnome(t){const c=ctx;P(c,'M-13 0Q-15-22 0-22T13 0Z','#3f7fd6',INK);P(c,'M-11-7H11',0,INK,3);P(c,'M-12-24Q-12-6 0-4Q12-6 12-24Z','#fff',INK,2.6);E(c,0,-25,9,6,'#ffcfa3');P(c,'M-13-27Q-7-38-1-54Q8-36 13-27Q0-22-13-27Z','#f2433f',INK);E(c,0,-22,3.6,3,'#ff9d80');P(c,'M-7-29L-2-27M7-29L2-27',0,INK,2.4);E(c,-4,-25,1.5,1.7,INK);E(c,4,-25,1.5,1.7,INK)}
function urchin(t){const c=ctx;c.translate(0,-15);let d='';for(let i=0;i<22;i++){const a=i*TAU/22+Math.sin(t*2+i)*.03,r=i&1?12:24;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}P(c,d+'Z','#8a4fc0',INK);E(c,0,0,11,11,'#a86adf');E(c,-4,-1,3.4,4,'#fff');E(c,4,-1,3.4,4,'#fff');E(c,-3.4,0,1.6,2,INK);E(c,3.4,0,1.6,2,INK);P(c,'M-8-7L-2-4M8-7L2-4M-3 6Q0 4 3 6',0,INK,2)}
function duck(t,f){const c=ctx;c.scale(f,1);c.translate(0,Math.sin(t*6)*2);c.rotate(Math.sin(t*6)*.07);P(c,'M-25-17Q-20-10-10-13Q-4-16 0-20Q-6-40 9-42Q23-41 20-26Q26-1 4 0Q-22 1-25-17Z','#ffd42e',INK);P(c,'M19-34L31-31L19-26Z','#ff7d2a',INK,2.4);P(c,'M-13-9Q-3-16 6-10Q-1-2-13-9Z','#f5b616',INK,2.2);E(c,12,-33,3.6,4.2,'#fff');E(c,13,-32,1.8,2.4,INK);P(c,'M7-39L16-35',0,INK,2.8)}
function mower(t,f){const c=ctx;c.scale(f,1);const y=Math.sin(t*40)*.7;for(let i=0;i<3;i++){const p=(t*2.4+i/3)%1;c.globalAlpha=1-p;E(c,-24-p*20,-6-p*13,2+p*4,2+p*4,'#dff5b8')}c.globalAlpha=1;c.translate(0,y);P(c,'M-24-7Q-23-25-4-27H8Q24-24 25-7Z','#ff7a35',INK);P(c,'M-3-26Q3-35 10-26Z','#5ee0ff',INK,2.4);P(c,'M22-9L31-5H22Z','#dfe6ee',INK,2);E(c,-14,-6,6.5,6.5,'#4a3a58');ol(c,2.4);E(c,13,-6,6.5,6.5,'#4a3a58');ol(c,2.4);E(c,15,-17,3.4,3.8,'#fff');E(c,16,-16,1.7,2.2,INK);P(c,'M9-23L19-20',0,INK,2.8)}
function jet(j,t){const c=ctx,on=jetOn(j,t),q=(t+j[4])%j[2],soon=!on&&j[2]-q<.5;P(c,'M-12 0L-8-9H8L12 0Z','#9aa7bd',INK,2.6);E(c,0,-9,8,3,on?'#fff':'#566279');
 if(on){const h=Math.min(1,q/.1)*Math.min(1,(j[3]-q)/.1+.25)*56;P(c,`M-6-9Q-8 ${-h*.6} -15 ${-h}Q-7 ${-h-9-Math.sin(t*30)*4} 0 ${-h-2}Q7 ${-h-9+Math.sin(t*30)*4} 15 ${-h}Q8 ${-h*.6} 6-9Z`,'#d8f7ff','#2f8fc4',2.8);for(let i=0;i<5;i++){const p=(t*2.2+i/5)%1;E(c,(i-2)*9*(.5+p),-h-8+p*p*38,3,4,'#d8f7ff');ol(c,1.2)}}
 else if(soon)for(let i=0;i<3;i++){const p=(t*4+i/3)%1;E(c,(i-1)*6,-11-p*13,2.6,2.6,'#d8f7ff')}}
function pad(t,dir){const c=ctx;P(c,'M-20 0L-17-8H17L20 0Z','#37d08b',INK,2.6);const y=-12-Math.abs(Math.sin(t*5))*4;c.save();c.translate(0,y);c.scale(-dir,1);P(c,'M10-3Q13-17 0-17H-6V-24L-20-12L-6-1V-8H0Q3-8 1-3Z','#fff',INK,2.6);c.restore()}
// Big Kev. o: 0 shut, 1 wide open; reach: how far out his nose is
let kev={a:90,fl:1,o:0,reach:112,tail:0};
function croc(t,s,L){const c=ctx,G='#58b04b',D='#3c8a3f',B='#e6f2a8';
 c.save();c.rotate(Math.sin(t*1.1)*.03);
 for(let i=0;i<3;i++){const p=(t*.28+i/3)%1;c.globalAlpha=(1-p)*.45;E(c,0,8,66+p*86,60+p*84);c.strokeStyle='#fff';c.lineWidth=4;c.stroke()}c.globalAlpha=1;
 E(c,0,12,66,60,'rgba(20,20,70,.18)');E(c,0,2,62,58,'#ff8fc0');ol(c,4);for(let i=0;i<9;i++){const a=i*TAU/9+.2;E(c,Math.cos(a)*50,2+Math.sin(a)*46,5,5,'#fff')}E(c,0,2,39,36,D);ol(c,4);
 const wv=Math.sin(t*3)*.25;for(const q of[-1,1]){c.save();c.translate(q*38,18);c.rotate(q*(.5+wv));P(c,'M-8-6Q0-12 9-6L15 2L10 3L11 10L4 7L0 12L-4 6Z',G,INK,3);c.restore()}c.restore();
 if(L.tail){c.save();c.rotate(tailAt(L,s.t)*RAD);const m=Math.sin(t*5)*5*Math.sign(-L.tail[1]);P(c,`M20-15Q120 ${-17+m} 258 ${-5}Q268 0 258 5Q120 ${17+m} 20 15Z`,G,INK,3.6);P(c,`M22 9Q120 ${11+m} 252 3`,0,B,4);for(let i=0;i<9;i++){const x=58+i*22,h=9-i*.6,yy=m*.6*Math.sin(i/8*3.1)-4;P(c,`M${x-7} ${yy+3}L${x} ${yy-h}L${x+7} ${yy+3}Z`,'#ffd23f',INK,2.2)}c.restore()}
 c.save();c.rotate(kev.a*RAD);c.scale(1,Math.sign(kev.fl)*Math.max(.3,Math.abs(kev.fl)));const j=kev.o*.5,n=kev.reach-22;
 c.save();c.translate(10,8);c.rotate(j*.95);P(c,`M-14-6H${n-6}Q${n+4} 0 ${n-6} 9Q${n*.5} 17-6 15Z`,D,INK,3.4);if(kev.o>.08){P(c,`M4-5H${n-10}Q${n*.5} 5 4 5Z`,'#ff7f8e');let d='';for(let x=22;x<n-8;x+=13)d+=`M${x}-5l5-10l5 10Z`;P(c,d,'#fff',INK,1.8)}c.restore();
 c.save();c.translate(10,-2);c.rotate(-j);if(kev.o>.08){let d='';for(let x=26;x<n-4;x+=13)d+=`M${x} 5l5 11l5-11Z`;P(c,d,'#fff',INK,1.8)}
 P(c,`M-24 8Q-34-22-8-27Q8-31 20-20Q${n*.55}-13 ${n-14}-15Q${n+8}-16 ${n+4} 0Q${n} 8 ${n-10} 7Z`,G,INK,3.8);P(c,`M22 3H${n-10}`,0,B,3);E(c,n-6,-10,3,2.4,INK);
 for(const q of[-4,-22])P(c,`M${q-7}-24L${q-3}-35L${q+4}-25Z`,'#ffd23f',INK,2.2);
 E(c,6,-25,12,12,G);ol(c,3.4);const bl=(t%3.7)<.12&&!s.mode;if(bl)P(c,'M-1-25H14',0,INK,3);else{E(c,8,-25,8,8.5,s.mode?'#ffe95e':'#fff');E(c,11,-24,s.mode?2.6:3.8,s.mode?6:4.6,INK)}P(c,s.mode?'M-3-36L18-28':'M-2-36L16-35',0,INK,4);c.restore();c.restore()}
function moveKev(dt,s,L){const want=s.dead==='croc'||s.mode===2?s.aim:s.mode===1?s.aim:s.a,d=norm(want-kev.a);kev.a+=d*Math.min(1,dt*(s.mode?14:4));const f=Math.cos(kev.a*RAD)>=0?1:-1;if(Math.abs(Math.cos(kev.a*RAD))>.12)kev.goal=f;kev.fl+=((kev.goal||1)-kev.fl)*Math.min(1,dt*16);
 const T=s.mode===2?[s.mt>.22?1:.15,178]:s.mode===1?[.95,96-6*Math.sin(s.mt*40)]:[mode==='win'?.05:.12+.1*Math.sin(s.t*2),110],k=Math.min(1,dt*(s.mode===2?34:12));kev.o+=(T[0]-kev.o)*k;kev.reach+=(T[1]-kev.reach)*k}
function puff(x,y,n,cols,sp,kind){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6,vr:(Math.random()-.5)*9,l:1,d:.8+Math.random()*.8,c:cols[i%cols.length],k:kind,z:.7+Math.random()*.7})}if(parts.length>160)parts.splice(0,parts.length-160)}
const posOf=(s,h=20)=>{const r=s.lane?R1-h:R0+h;return[Math.cos(s.a*RAD)*r,Math.sin(s.a*RAD)*r]};
function render(t,dt,s,L){const T=themeOf(levelIdx);if(!back||back.T!==T||back.width!==cv.width||back.height!==cv.height){back=paintBack(T);back.T=T}
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(back,0,0);shake=Math.max(0,shake-dt*3);const k=DPR*view.s,sh=calm?0:shake*7;
 ctx.setTransform(k,0,0,k,DPR*view.x+(Math.random()-.5)*sh*k,DPR*view.y+(Math.random()-.5)*sh*k);
 // the bite mark on the water, so you always see it coming
 if(s.mode){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R1-3,(s.aim-HITS.snap)*RAD,(s.aim+HITS.snap)*RAD);ctx.closePath();ctx.fillStyle=s.mode===2?'#ff3b30':`rgba(255,62,72,${.66+.16*Math.sin(t*18)})`;ctx.fill()}
 // nest
 const open=s.n===L.eggs.length;ctx.save();ctx.translate(0,-(R0+R1)/2);if(open){for(let i=0;i<2;i++){const p=(t*1.2+i/2)%1;ctx.globalAlpha=1-p;E(ctx,0,0,26+p*34,18+p*34);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke()}ctx.globalAlpha=1}
 P(ctx,'M-34-12Q0-24 34-12Q38 16 0 19Q-38 16-34-12Z',open?'#ffc65a':'#b98a5c',INK,3.4);P(ctx,'M-30-6L-12 12M-18-14L4 14M0-16L20 11M16-15L32 2M28-8L6 14M12-15L-14 13M-6-16L-31 4',0,open?'#d98a1e':'#8b6240',2.4);if(open)P(ctx,'M-9-2L-2 6L11-8',0,'#fff',6);ctx.restore();
 for(const h of L.pad)stand(h[0],h[1],()=>pad(t,s.dir));for(const h of L.jet)stand(h[0],h[1],()=>jet(h,s.t));for(const h of L.st)stand(h[0],h[1],()=>h[1]?urchin(t):gnome(t));
 L.eggs.forEach((g,i)=>{if(!(s.got>>i&1))stand(g[0],g[1],()=>egg(t,i))});croc(t,s,L);
 for(const h of L.mv)stand(mvAt(h,s.t),h[1],()=>(h[1]?duck:mower)(t,Math.sign(h[2])));
 if(mode==='menu'||panel==='howPanel')return;
 if(!s.dead){const p=s.hop,q=p<0?0:p;ctx.save();ctx.rotate(s.a*RAD+Math.PI/2);if(p<0){ctx.translate(0,s.lane?-R1:-R0);if(s.lane)ctx.scale(1,-1);ctx.scale(s.dir,1);if(landT>0)ctx.scale(1+landT,1-landT);chook(s.run*RAD*4.2,{scared:s.mode&&s.lane})}
  else{const e=q*q*(3-2*q),r=s.lane?R1+(R0-R1)*e-44*(1-e)+0:R0+(R1-R0)*e;const mid=(s.lane?R1-20:R0+20)*(1-e)+(s.lane?R0+20:R1-20)*e;ctx.translate(0,-mid);let cx=Math.cos(e*Math.PI);if(Math.abs(cx)<.4)cx=cx<0?-.4:.4;ctx.rotate(e*Math.PI*s.dir+(s.lane?Math.PI:0));ctx.scale(s.dir*cx*(s.lane?-1:1),1);const z=1+Math.sin(q*Math.PI)*.3;ctx.scale(z,z);ctx.translate(0,20);chook(s.run*RAD*4.2,{air:1})}ctx.restore()}
 else if(deadT<1.2&&s.dead!=='croc'){const[x,y]=posOf(s),u=deadT;ctx.save();ctx.translate(x+Math.cos(s.a*RAD)*(s.lane?-1:1)*u*70,y-260*u+430*u*u);ctx.rotate(u*11);ctx.translate(0,22);chook(0,{air:1,dead:1});ctx.restore()}
 parts=parts.filter(p=>(p.l-=dt/p.d)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-1.8*dt;p.vy=p.vy*(1-1.8*dt)+90*dt;p.r+=p.vr*dt;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.scale(p.z,p.z);ctx.globalAlpha=Math.min(1,p.l*2);if(p.k==='f')P(ctx,'M-9 0Q0-7 10 0Q0 6-9 0ZM-12 0H5',p.c,INK,1.6);else if(p.k==='c'){ctx.fillStyle=p.c;ctx.fillRect(-5,-3,10,6)}else E(ctx,0,0,4,4,p.c);ctx.restore()}
 if(T.d==='pine'&&!calm)for(let i=0;i<34;i++){const W=view.w/view.s,H=view.h/view.s;ctx.globalAlpha=.75;E(ctx,((i*97+t*22+Math.sin(t+i)*20)%W)-view.x/view.s,((i*61+t*(38+i%5*9))%H)-view.y/view.s,2+i%3,2+i%3,'#fff')}ctx.globalAlpha=1;
 if(wait>0){ctx.textAlign='center';ctx.font='900 34px "Trebuchet MS",Verdana,sans-serif';ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle=INK;ctx.fillStyle='#fff';ctx.strokeText('Tap to run',0,126);ctx.fillText('Tap to run',0,126)}}

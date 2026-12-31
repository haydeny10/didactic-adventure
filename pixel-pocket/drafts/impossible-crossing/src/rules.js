const W=960,H=640,TILE=40;
// ---------- save ----------
const SAVE_KEY='impossible-crossing-v1';
let save={unlocked:1,deaths:0,stars:{},best:{},run:{},recs:{},muted:false,level:1};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s&&typeof s==='object')save=Object.assign(save,s);}catch(e){}
save.unlocked=Math.max(1,Math.min(30,save.unlocked|0));save.level=Math.max(1,Math.min(save.unlocked,save.level|0));
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
// ---------- audio (synthesised, no samples) ----------
let AC=null,master=null;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=save.muted?0:.5;master.connect(AC.destination);}catch(e){}}
function tone(f0,f1,dur,type,vol,when=0){if(!AC||save.muted)return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();
o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);}
function noise(dur,vol,freq){if(!AC||save.muted)return;const t=AC.currentTime,len=AC.sampleRate*dur,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const src=AC.createBufferSource();src.buffer=buf;
const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=AC.createGain();g.gain.value=vol;
src.connect(f);f.connect(g);g.connect(master);src.start();}
const sfx={star(){tone(880,1320,.16,'triangle',.16);tone(1320,1760,.2,'sine',.1,.05);},
die(){noise(.28,.32,700);tone(220,45,.35,'sawtooth',.16);},
check(){tone(523,523,.12,'triangle',.14);tone(784,784,.18,'triangle',.14,.09);},
win(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.28,'triangle',.16,i*.11));},
locked(){tone(180,140,.15,'square',.07);},
alarm(){tone(660,990,.16,'square',.1);tone(990,660,.16,'square',.1,.16);}};
// ---------- level definitions ----------
// Hazard helpers: P=linear patrol, O=orbit, S=sine, R=rotating arm, G=expanding grid dot
const P=(x1,y1,x2,y2,sp,ph=0)=>({t:'p',x1,y1,x2,y2,sp,ph});
const O=(cx,cy,r,sp,ph=0)=>({t:'o',cx,cy,r,sp,ph});
const S=(x1,y1,x2,y2,amp,sp,ph=0)=>({t:'s',x1,y1,x2,y2,amp,sp,ph});
const R=(cx,cy,r,sp,n,ph=0)=>({t:'r',cx,cy,r,sp,n,ph});
const G=(cx,cy,dx,dy,sp,ph=0)=>({t:'g',cx,cy,dx,dy,sp,ph});
const Q=(cx,cy,r,sides,sp,ph=0,rot=0)=>({t:'q',cx,cy,r,sides,sp,ph,rot}); // patrols a square/triangle/hexagon loop
function col(x,y1,y2,n,sp,ph=0){const a=[];for(let i=0;i<n;i++)a.push(P(x,y1,x,y2,sp,ph+i/n));return a;}
function row(y,x1,x2,n,sp,ph=0){const a=[];for(let i=0;i<n;i++)a.push(P(x1,y,x2,y,sp,ph+i/n));return a;}
function ring(cx,cy,r,n,sp,ph=0){const a=[];for(let i=0;i<n;i++)a.push(O(cx,cy,r,sp,ph+i/n));return a;}
// ---------- board shapes ----------
// The board itself changes shape every few levels. Shapes are unions of rects,
// a polygon, an ellipse, or a ring (rect with a hole), all inside the arena box.
const BOARD_RECTS={
 L:[[80,90,340,470],[80,380,800,180]],
 L2:[[540,90,340,470],[80,380,800,180]],
 T:[[80,90,800,190],[350,90,260,470]],
 cross:[[80,215,800,220],[350,90,260,470]],
 U:[[80,90,220,470],[660,90,220,470],[80,380,800,180]],
 zigzag:[[80,90,800,120],[700,90,180,310],[80,280,800,120],[80,280,180,280],[80,470,800,90]],
 islands:[[80,200,220,250],[660,200,220,250],[370,90,220,200],[370,360,220,200],
          [300,290,145,70],[515,290,145,70],[445,290,70,70]],
 bridge:[[80,270,230,110],[650,270,230,110],[310,292,340,66]],
};
const BOARD_POLY={
 hourglass:[[80,90],[880,90],[560,325],[880,560],[80,560],[400,325]],
 diamond:[[480,90],[880,325],[480,560],[80,325]],
};
const SHAPE_LABEL={rect:'rectangle',L:'L-shape',L2:'L-shape',T:'T-shape',cross:'cross',U:'U-shape',
 zigzag:'zigzag',islands:'islands + bridges',bridge:'bridge',ring:'ring',hourglass:'hourglass',
 diamond:'diamond',circle:'circle',chambers:'split chambers',corridor:'corridor'};
function inPoly(pts,x,y){let inside=false;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;}
 return inside;}
function inBoard(lv,x,y,pad=0){const a=lv.arena,sh=lv.shape||'rect';
 if(x<a[0]+pad||x>a[0]+a[2]-pad||y<a[1]+pad||y>a[1]+a[3]-pad)return false;
 if(BOARD_RECTS[sh]){const inU=(px,py)=>BOARD_RECTS[sh].some(r=>px>=r[0]&&px<=r[0]+r[2]&&py>=r[1]&&py<=r[1]+r[3]);
  const m=pad*.6;return inU(x,y)&&inU(x-m,y)&&inU(x+m,y)&&inU(x,y-m)&&inU(x,y+m);}
 if(BOARD_POLY[sh]){const pts=BOARD_POLY[sh];
  if(!inPoly(pts,x,y))return false;
  if(pad>0){const cx=480,cy=325; // shrink toward centre as an edge margin
   return inPoly(pts,cx+(x-cx)*(1+pad/160),cy+(y-cy)*(1+pad/160));}
  return true;}
 if(sh==='circle'){const dx=(x-480)/(400-pad),dy=(y-325)/(235-pad);return dx*dx+dy*dy<=1;}
 if(sh==='ring'){const hole=[330,205,300,240];
  return !(x>hole[0]-pad&&x<hole[0]+hole[2]+pad&&y>hole[1]-pad&&y<hole[1]+hole[3]+pad);}
 return true;}
function boardPath(lv,ctx){const a=lv.arena,sh=lv.shape||'rect';ctx.beginPath();
 if(BOARD_RECTS[sh]){for(const r of BOARD_RECTS[sh])ctx.roundRect(r[0],r[1],r[2],r[3],10);return 'nonzero';}
 if(BOARD_POLY[sh]){BOARD_POLY[sh].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();return 'nonzero';}
 if(sh==='circle'){ctx.ellipse(480,325,400,235,0,0,7);return 'nonzero';}
 if(sh==='ring'){ctx.roundRect(a[0],a[1],a[2],a[3],12);ctx.roundRect(330,205,300,240,16);return 'evenodd';}
 ctx.roundRect(a[0],a[1],a[2],a[3],12);return 'nonzero';}
// Wait pockets: safe zones mid-board where you sit out a pattern. Some move.
function pocketRect(p,t){const r=p.r;if(!p.move)return r;
 const u=Math.sin(t*(p.move.sp||.5)+(p.move.ph||0));
 return[r[0]+(p.move.dx||0)*u,r[1]+(p.move.dy||0)*u,r[2],r[3]];}
// Timed gates: solid barriers that open and close on a clock.
function gateClosed(g,t){const u=((t/(g.per||4)+(g.ph||0))%1+1)%1;return u<(g.duty??.45);}
// arena: x,y,w,h ; start/end/checkpoints are rects; walls rects; coins [x,y]
function L(name,arena,start,end,coins,haz,opt={}){return{name,arena,start,end,coins,haz,
 walls:opt.walls||[],checks:opt.checks||[],shape:opt.shape||'rect',
 pockets:opt.pockets||[],gates:opt.gates||[]};}
const A=[80,90,800,470];
const LEVELS=[
L('First Steps',A,[80,250,90,150],[790,250,90,150],[[480,320]],
 [...col(360,140,500,2,.62),...col(600,140,500,2,.62,.5),Q(480,320,125,4,.42,0,Math.PI/4),Q(480,320,125,4,.42,.5,Math.PI/4)]),
L('Twin Lanes',A,[80,250,90,150],[790,250,90,150],[[480,180],[480,460]],
 [...col(330,130,510,3,.68),...col(630,130,510,3,.68,.33),Q(480,320,105,3,.5,0,-Math.PI/2),Q(480,320,105,3,.5,.5,-Math.PI/2)],
 {pockets:[{r:[435,275,90,100]}]}),
L('Round the Corner',A,[80,90,150,120],[730,440,150,120],[[190,275],[190,470],[560,470]],
 [...col(190,150,500,3,.7),...row(470,300,800,3,.7,.4),Q(190,470,70,4,.6,0,Math.PI/4),Q(620,470,60,3,-.65,.3,-Math.PI/2)],
 {shape:'L',pockets:[{r:[300,400,90,90]}]}),
L('The Corridor',[80,230,800,190],[80,230,90,190],[790,230,90,190],[[330,325],[480,325],[630,325]],
 [...col(300,265,385,2,.92),...col(480,265,385,2,.92,.5),...col(660,265,385,2,.92),Q(390,325,58,4,.8,0,Math.PI/4),Q(570,325,58,4,-.8,.5,Math.PI/4)],
 {shape:'corridor',pockets:[{r:[455,235,50,55]}]}),
L('Roundabout',A,[80,250,90,150],[790,250,90,150],[[480,320],[480,150],[480,490]],
 [...ring(480,320,150,6,.58),...ring(480,320,82,4,-.72,.2),Q(480,320,205,6,.4,.1)],
 {shape:'circle'}),
L('The Zigzag',A,[80,90,150,120],[730,440,150,120],[[760,150],[190,340],[480,515]],
 [...row(150,300,800,3,.75),...col(790,150,340,2,.75,.3),...row(340,180,700,3,.75,.5),
  ...col(170,340,515,2,.75,.15),...row(515,300,800,3,.8,.6),Q(480,340,55,4,.7,0,Math.PI/4)],
 {shape:'zigzag',pockets:[{r:[435,300,90,80]}]}),
L('Checkpoint Charlie',A,[80,90,150,140],[730,90,150,140],[[480,160],[480,360],[640,160]],
 [...row(160,260,700,3,.78),...col(480,200,500,3,.78,.4),Q(480,160,60,6,.65),Q(480,470,55,3,-.7,.2,-Math.PI/2)],
 {shape:'T',checks:[[435,440,90,100]],pockets:[{r:[435,240,90,70]}]}),
L('The Maze',A,[80,470,120,90],[760,90,120,90],[[480,320],[200,180],[760,470]],
 [...row(320,180,780,3,.8),Q(480,190,72,4,.6,0,Math.PI/4),Q(480,455,72,6,-.6,.4),...col(200,130,280,2,.75),...col(760,360,510,2,.75,.5)],
 {shape:'chambers',walls:[[300,90,26,300],[634,250,26,255],[326,390,308,26]],
  gates:[{r:[634,178,26,72],per:4,duty:.45}],pockets:[{r:[755,295,95,85]}]}),
L('Windmill',A,[80,250,90,150],[790,250,90,150],[[480,320],[480,150],[480,500]],
 [R(480,320,150,.55,4),R(480,320,92,-.72,3,.2),Q(480,320,195,6,.42,.15)],
 {shape:'diamond'}),
L('Breathing Room',A,[80,250,90,150],[790,250,90,150],[[480,320],[300,320],[660,320]],
 [G(480,320,190,0,.5),G(480,320,-190,0,.5),G(480,320,0,150,.5),G(480,320,0,-150,.5),
  G(480,320,135,110,.55,.5),G(480,320,-135,-110,.55,.5),G(480,320,135,-110,.55,.5),G(480,320,-135,110,.55,.5),Q(480,320,215,6,.45,.2),Q(480,320,215,6,.45,.7)],
 {shape:'cross',pockets:[{r:[435,115,90,80]}]}),
L('Speedway',A,[80,250,90,150],[790,250,90,150],[[480,160],[480,480]],
 [...col(300,130,510,2,1.05),...col(480,130,510,2,1.05,.5),...col(660,130,510,2,1.05)],
 {pockets:[{r:[435,275,90,100],move:{dy:60,sp:.55}}]}),
L('Hourglass',A,[95,90,150,110],[700,450,150,110],[[300,150],[640,500],[480,325]],
 [...row(150,280,760,3,.7),...row(500,200,680,3,.7,.5),...col(480,180,470,2,.75,.25),Q(480,325,58,4,.75,0,Math.PI/4),Q(480,325,58,4,-.75,.5,Math.PI/4)],
 {shape:'hourglass'}),
L('Double Ring',A,[80,250,90,150],[790,250,90,150],[[480,320],[480,120],[480,520]],
 [...ring(480,320,200,8,.42),...ring(480,320,105,5,-.6,.15)],
 {shape:'circle'}),
L('The Gauntlet',[80,200,800,250],[80,200,90,250],[790,200,90,250],[[300,325],[480,325],[660,325]],
 [...col(270,240,410,2,1),...col(400,240,410,2,1,.5),...col(530,240,410,2,1),...col(660,240,410,2,1,.5)],
 {shape:'corridor',pockets:[{r:[455,215,50,60]}]}),
L('Four Corners',A,[430,450,100,110],[430,90,100,110],[[160,325],[800,325],[480,235],[480,415],[480,325]],
 [R(250,325,72,.58,3),R(710,325,72,-.58,3,.3),R(480,195,62,-.62,3,.6),R(480,455,62,.62,3,.15),Q(480,325,78,6,.66),Q(480,325,78,6,.66,.5)],
 {shape:'cross'}),
L('Tide Pools',A,[80,250,90,150],[790,250,90,150],[[350,150],[610,500],[230,325],[730,325]],
 [...ring(480,325,205,7,.5),...ring(480,325,255,5,-.42,.2)],
 {shape:'ring',checks:[[435,465,90,85]],pockets:[{r:[435,105,90,70]}]}),
L('The Vault',A,[80,110,140,120],[740,110,140,120],[[150,470],[810,470],[480,470]],
 [...col(150,180,480,3,.85),...col(810,180,480,3,.85,.5),...row(470,260,700,3,.85,.25),Q(480,470,58,4,.75,0,Math.PI/4)],
 {shape:'U',pockets:[{r:[300,392,80,72]}]}),
L('Zigzag',A,[80,440,150,120],[730,90,150,120],[[330,515],[770,340],[480,150]],
 [...row(515,300,800,3,.82),...col(170,340,515,2,.82,.3),...row(340,180,700,3,.82,.5),
  ...col(790,150,340,2,.82,.15),...row(150,300,800,3,.86,.6),Q(480,340,55,4,.75,0,Math.PI/4)],
 {shape:'zigzag',gates:[{r:[700,218,180,26],per:5,duty:.4}],pockets:[{r:[435,300,90,80]}]}),
L('Clockwork',A,[80,250,90,150],[790,250,90,150],[[480,320],[360,200],[600,440],[600,200],[360,440]],
 [R(480,320,170,.44,6),R(480,320,105,-.6,4,.25),O(480,320,55,.95)],
 {shape:'diamond'}),
L('Halfway Horror',A,[730,90,150,120],[80,440,150,120],[[770,325],[480,470],[330,470]],
 [...col(770,180,500,3,.9),...row(470,180,680,3,.9,.4),Q(770,470,65,3,.75,0,-Math.PI/2),Q(480,470,58,6,-.8,.3)],
 {shape:'L2',checks:[[645,390,90,90]]}),
L('The Press',[140,90,680,470],[140,90,680,70],[140,490,680,70],[[480,320],[280,320],[680,320]],
 [...row(230,200,760,3,1),...row(320,200,760,3,1,.5),...row(410,200,760,3,1),Q(480,320,120,4,.6,.15,Math.PI/4),Q(480,320,120,4,.6,.65,Math.PI/4)],
 {shape:'corridor',pockets:[{r:[435,180,90,80],move:{dx:190,sp:.45}}]}),
L('Islands',A,[80,250,110,150],[770,250,110,150],[[245,325],[715,325],[480,150],[480,500]],
 [...ring(190,325,78,5,.78),...ring(770,325,78,5,-.78,.2),Q(480,325,62,3,.7,.2,-Math.PI/2),...col(480,140,510,2,.8,.4)],
 {shape:'islands',pockets:[{r:[440,285,80,80]}]}),
L('Narrow Bridge',[80,270,800,110],[80,270,90,110],[790,270,90,110],[[320,325],[480,325],[640,325]],
 [P(320,288,320,362,1.05),P(480,362,480,288,1.05,.33),P(640,288,640,362,1.05,.66),S(240,325,720,325,19,.45),S(720,325,240,325,19,.45,.5)],
 {shape:'bridge'}),
L('Storm Glass',A,[95,90,150,110],[700,450,150,110],[[480,325],[280,160],[680,490],[680,160],[280,490]],
 [...row(160,240,760,3,.95),...row(490,200,720,3,.95,.5),...col(480,170,480,3,.95,.25),Q(480,325,56,6,.85),Q(480,325,56,6,-.85,.5)],
 {shape:'hourglass'}),
L('The Long Way',A,[80,90,120,90],[760,470,120,90],[[580,470],[200,470],[760,180],[480,120],[480,520]],
 [...col(320,130,510,3,.98),...col(640,130,510,3,.98,.5),...row(320,200,760,2,.88),Q(200,400,70,3,.7,0,-Math.PI/2),Q(760,250,70,6,-.7,.4)],
 {shape:'chambers',walls:[[80,300,200,24],[680,300,200,24]],checks:[[435,270,90,110]],
  gates:[{r:[455,298,50,28],per:4.5,duty:.45}],pockets:[{r:[115,140,85,85]}]}),
L('Twin Windmills',A,[430,450,100,110],[430,90,100,110],[[180,160],[780,160],[480,325]],
 [R(250,185,82,.55,4),R(710,185,82,-.55,4,.125),...col(480,240,500,2,.85,.3)],
 {shape:'T',pockets:[{r:[435,375,90,80]}]}),
L('Avalanche',A,[80,90,150,120],[730,440,150,120],[[190,325],[480,470],[640,470]],
 [...col(190,160,500,3,1.05),...col(320,160,500,2,1.05,.33),...row(470,300,760,3,1.05,.5),Q(190,470,62,4,.85,0,Math.PI/4)],
 {shape:'L',checks:[[295,395,90,90]]}),
L('The Spider',A,[80,250,90,150],[790,250,90,150],[[480,325],[330,190],[630,190],[330,460],[630,460]],
 [R(480,325,200,.5,8),R(480,325,130,-.64,5,.1),...ring(480,325,65,3,.92)],
 {shape:'circle'}),
L('Final Approach',A,[80,250,90,150],[790,250,90,150],[[350,150],[610,500],[230,325],[730,325]],
 [...ring(480,325,205,7,.62),...col(180,160,490,3,.95),...col(780,160,490,3,.95,.5)],
 {shape:'ring',checks:[[435,465,90,85]],pockets:[{r:[435,105,90,70]}]}),
L('IMPOSSIBLE',A,[80,250,90,150],[790,250,90,150],[[480,325],[480,150],[480,500],[300,325],[760,325]],
 [R(480,325,150,.55,6),R(480,325,88,-.7,4,.08),...col(200,250,400,2,1.05),...col(760,250,400,2,1.05,.5),Q(480,325,120,4,.65,.2,Math.PI/4)],
 {shape:'cross',checks:[],
  gates:[{r:[455,212,50,26],per:4,duty:.4}],
  pockets:[{r:[105,280,80,90],move:{dy:65,sp:.5}}]}),
];
// ---------- game state ----------
let mode='menu',levelIdx=Math.min(save.level||1,30)-1,lv=null;
let player={x:0,y:0,vx:0,vy:0,dead:0},coins=[],hazards=[],particles=[];
let deathsRun=0,timeRun=0,shake=0,spawn={x:0,y:0},coinSnapshot=[],checkHit=new Set(),winTimer=0;
const keys={};let drag=null;
function tri(u){u=((u%1)+1)%1;return u<.5?u*2:2-u*2;}
function segDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;
 let u=((px-x1)*dx+(py-y1)*dy)/L2;u=Math.max(0,Math.min(1,u));
 return Math.hypot(px-(x1+dx*u),py-(y1+dy*u));}
function armAngle(h,t){return h.amp==null?h.base+t*h.sp*Math.PI*2
 :h.base+Math.sin((t*h.sp+h.ph)*Math.PI*2)*h.amp;}
function armTip(h,t){const a=armAngle(h,t);
 return[h.cx+Math.cos(a)*h.len,h.cy+Math.sin(a)*h.len,a];}
function hazPos(h,t){
 if(h.t==='a'){const[tx,ty]=armTip(h,t);return[tx,ty];}
 if(h.t==='c')return[h.x,h.y];
 if(h.t==='p'){const u=tri(t*h.sp*.22+h.ph);return[x=>x,h.x1+(h.x2-h.x1)*u,h.y1+(h.y2-h.y1)*u].slice(1);}
 if(h.t==='o'){const a=(t*h.sp*.55+h.ph)*Math.PI*2;return[h.cx+Math.cos(a)*h.r,h.cy+Math.sin(a)*h.r*.82];}
 if(h.t==='s'){const u=tri(t*h.sp*.2+h.ph),x=h.x1+(h.x2-h.x1)*u,y=h.y1+(h.y2-h.y1)*u;
  const dx=h.x2-h.x1,dy=h.y2-h.y1,len=Math.hypot(dx,dy)||1,off=Math.sin((t*h.sp*1.4+h.ph)*Math.PI*2)*h.amp;
  return[x-dy/len*off,y+dx/len*off];}
 if(h.t==='g'){const u=Math.sin((t*h.sp*.32+h.ph)*Math.PI*2);return[h.cx+h.dx*u,h.cy+h.dy*u];}
 if(h.t==='q'){const total=((t*h.sp*.16+h.ph)%1+1)%1,seg=total*h.sides,i=Math.floor(seg),f=seg-i;
  const a1=(h.rot||0)+i/h.sides*Math.PI*2,a2=(h.rot||0)+(i+1)/h.sides*Math.PI*2;
  return[h.cx+(Math.cos(a1)+(Math.cos(a2)-Math.cos(a1))*f)*h.r,
         h.cy+(Math.sin(a1)+(Math.sin(a2)-Math.sin(a1))*f)*h.r*.86];}
 return[h.cx,h.cy];}
const SHAPES=['circle','square','triangle','hex','diamond','pentagon'];
const SHAPE_RAD={circle:13,square:15.5,triangle:15.5,hex:14.5,diamond:14.5,pentagon:14.5};
const _hazCache={};
function resetChasers(){for(const h of hazards)if(h.t==='c'){
 h.x=h.hx;h.y=h.hy;h.state='sleep';h.linger=0;h.timer=0;h.cool=0;h.warn=0;}}
function expandHazards(def,idx=levelIdx){
 if(_hazCache[idx])return _hazCache[idx];
 const out=[],a=def.arena;
 const speedMul=1.10+Math.min(.24,idx*.009); // every level faster than the original build
 for(const h of def.haz){if(h.t==='r'){for(let i=0;i<h.n;i++)out.push({t:'o',cx:h.cx,cy:h.cy,r:h.r,sp:h.sp,ph:h.ph+i/h.n,arm:true});}
  else out.push({...h});}
 // Star guards: if no sentry ever comes near a star, add one that does.
 def.coins.forEach((c,ci)=>{
  let min=1e9;
  for(let t=0;t<48;t+=.12)for(const h of out){const[x,y]=hazPos(h,t*speedMul);
   const d=Math.hypot(x-c[0],y-c[1]);if(d<min)min=d;}
  if(min>34){
   const kind=ci%4,ph=(ci*.37+idx*.13)%1;
   if(kind===0)out.push({t:'o',cx:c[0],cy:c[1],r:31,sp:.78,ph,guard:true});
   else if(kind===1)out.push({t:'q',cx:c[0],cy:c[1],r:40,sides:3,sp:.72,ph,rot:-Math.PI/2,guard:true});
   else if(kind===2)out.push({t:'p',x1:c[0]-62,y1:c[1],x2:c[0]+62,y2:c[1],sp:.85,ph,guard:true});
   else out.push({t:'q',cx:c[0],cy:c[1],r:38,sides:6,sp:-.8,ph,rot:0,guard:true});
  }});
 // ---- anchor placement for arms / chasers ----
 const safeRects=[def.start,def.end,...def.checks];
 const startC=[def.start[0]+def.start[2]/2,def.start[1]+def.start[3]/2];
 function anchorOK(x,y,pad){
  if(!inBoard(def,x,y,pad))return false;
  for(const r of safeRects)if(x>r[0]-52&&x<r[0]+r[2]+52&&y>r[1]-52&&y<r[1]+r[3]+52)return false;
  for(const p of def.pockets){const r=p.r;
   if(x>r[0]-24&&x<r[0]+r[2]+24&&y>r[1]-24&&y<r[1]+r[3]+24)return false;}
  for(const c of def.coins)if(Math.hypot(x-c[0],y-c[1])<52)return false;
  return true;}
 function snap(fx,fy,pad,avoid=[]){
  const tx=a[0]+a[2]*fx,ty=a[1]+a[3]*fy;let best=null,bs=1e18;
  for(let y=a[1]+24;y<a[1]+a[3]-12;y+=16)for(let x=a[0]+24;x<a[0]+a[2]-12;x+=16){
   if(!anchorOK(x,y,pad))continue;
   let score=Math.hypot(x-tx,y-ty);
   for(const[ax,ay,ar]of avoid){const d=Math.hypot(x-ax,y-ay);if(d<ar)score+=(ar-d)*3;}
   if(score<bs){bs=score;best=[x,y];}}
  return best;}
 // ---- swinging arms: pendulum / rotor bars sweeping the open floor ----
 const armSpots=[[.5,.5],[.27,.3],[.73,.7],[.73,.3],[.27,.72]];
 const armCount=def.shape==='bridge'?1:idx<8?1:idx<29?2:3;
 const pivots=[];
 for(let i=0;i<armCount;i++){
  const[fx,fy]=armSpots[(idx+i)%armSpots.length];
  const p=def.shape==='bridge'?[706,325]
   :snap(fx,fy,26,pivots.map(q=>[q[0],q[1],230]));
  if(!p)continue;pivots.push(p);
  let len=def.shape==='bridge'?74:Math.min(176,Math.max(52,a[3]*.44));
  const rotor=(i===2)||(idx%4===3&&i===0);
  const arm={t:'a',cx:p[0],cy:p[1],len,base:idx*1.13+i*2.24,
   amp:rotor?null:1.9+((idx+i)%3)*.2,
   sp:rotor?.15+((idx+i)%3)*.018:.16+((idx+i)%3)*.025,
   ph:(idx*.37+i*.29)%1,swing:true};
  // shorten until most of the sweep stays on the board
  while(arm.len>52){let inb=0,n=0;
   for(let t=0;t<12;t+=.15){const[tx,ty]=armTip(arm,t);n++;if(inBoard(def,tx,ty,4))inb++;}
   if(inb/n>=.68)break;arm.len-=14;}
  out.push(arm);}
 // ---- chasers: sleep in a ring, wake if you linger, chase, give up, go home ----
 const chaseSpots=[[.5,.3],[.3,.7],[.72,.34],[.68,.72],[.32,.3]];
 let chaserCount=idx<18?1:idx<29?2:3;
 if(a[2]*a[3]<110000)chaserCount=1;
 if(def.shape==='bridge')chaserCount=0; // arm + sines guard the bridge; a chaser home would plug it
 const homes=[];
 for(let i=0;i<chaserCount;i++){
  const[fx,fy]=chaseSpots[(idx+2+i)%chaseSpots.length];
  const p=snap(fx,fy,34,[...pivots.map(q=>[q[0],q[1],120]),
   ...homes.map(q=>[q[0],q[1],260]),[startC[0],startC[1],170]]);
  if(!p)continue;homes.push(p);
  out.push({t:'c',hx:p[0],hy:p[1],x:p[0],y:p[1],
   zr:Math.max(132,Math.min(205,Math.min(a[2],a[3])*.43)),
   lingerNeed:idx<3?1.9:idx<15?1.7:1.5,
   chaseSp:120+Math.min(18,idx),state:'sleep',linger:0,timer:0,cool:0,warn:0});}
 // ---- filler patrols: greedily close the safe lanes ----
 // Coverage = share of board points a hazard physically threatens over a
 // 24s cycle (chaser counted only at its home disc, not its whole ring).
 const grid=[],gmap=new Map();
 for(let y=a[1]+13;y<a[1]+a[3];y+=26)for(let x=a[0]+13;x<a[0]+a[2];x+=26){
  if(!inBoard(def,x,y,10))continue;
  if(safeRects.some(r=>x>r[0]+2&&x<r[0]+r[2]-2&&y>r[1]+2&&y<r[1]+r[3]-2))continue;
  const pt={x,y,hit:false};grid.push(pt);
  gmap.set(Math.floor(x/26)+','+Math.floor(y/26),pt);}
 function markDisc(x,y,r,collect){
  const x0=Math.floor((x-r)/26),x1=Math.floor((x+r)/26),
        y0=Math.floor((y-r)/26),y1=Math.floor((y+r)/26);
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
   const pt=gmap.get(gx+','+gy);
   if(pt&&Math.hypot(pt.x-x,pt.y-y)<r){if(collect)collect.add(pt);else pt.hit=true;}}}
 function markHazard(h,collect){
  for(let t=0;t<24;t+=.2){
   if(h.t==='a'){const[tx,ty,ang]=armTip(h,t);
    const sx=h.cx-Math.cos(ang)*36,sy=h.cy-Math.sin(ang)*36;
    const steps=Math.max(2,Math.ceil(Math.hypot(tx-sx,ty-sy)/18));
    for(let k=0;k<=steps;k++)markDisc(sx+(tx-sx)*k/steps,sy+(ty-sy)*k/steps,24,collect);}
   else if(h.t==='c'){markDisc(h.hx,h.hy,34,collect);break;}
   else{const[x,y]=hazPos(h,t*(h.t==='p'||h.t==='o'||h.t==='q'||h.t==='s'||h.t==='g'?speedMul:1));
    markDisc(x,y,13+(h.rad||14),collect);}}}
 out.forEach(h=>{h.rad=h.t==='a'?17:h.t==='c'?16:14;markHazard(h);});
 const target=.66+Math.min(.09,idx*.003);
 const coverage=()=>grid.filter(p=>p.hit).length/Math.max(1,grid.length);
 // candidate patrol lines
 const cands=[];
 function candOK(x1,y1,x2,y2){
  let inb=0,safe=0,n=0;
  for(let s=0;s<=1;s+=.03){const x=x1+(x2-x1)*s,y=y1+(y2-y1)*s;n++;
   if(inBoard(def,x,y,6))inb++;
   if(safeRects.some(r=>x>r[0]-8&&x<r[0]+r[2]+8&&y>r[1]-8&&y<r[1]+r[3]+8))safe++;}
  return inb/n>=.85&&safe/n<=.14;}
 for(let x=a[0]+58+((idx*23)%56);x<a[0]+a[2]-36;x+=68){
  let run=null,bestRun=null;
  for(let y=a[1]+14;y<=a[1]+a[3]-8;y+=10){
   if(inBoard(def,x,y,12)){if(!run)run=[y,y];else run[1]=y;}
   else{if(run&&(!bestRun||run[1]-run[0]>bestRun[1]-bestRun[0]))bestRun=run;run=null;}}
  if(run&&(!bestRun||run[1]-run[0]>bestRun[1]-bestRun[0]))bestRun=run;
  if(bestRun&&bestRun[1]-bestRun[0]>150&&candOK(x,bestRun[0]+16,x,bestRun[1]-16))
   cands.push({t:'p',x1:x,y1:bestRun[0]+16,x2:x,y2:bestRun[1]-16});}
 for(let y=a[1]+52+((idx*19)%48);y<a[1]+a[3]-30;y+=62){
  let run=null,bestRun=null;
  for(let x=a[0]+14;x<=a[0]+a[2]-8;x+=10){
   if(inBoard(def,x,y,12)){if(!run)run=[x,x];else run[1]=x;}
   else{if(run&&(!bestRun||run[1]-run[0]>bestRun[1]-bestRun[0]))bestRun=run;run=null;}}
  if(run&&(!bestRun||run[1]-run[0]>bestRun[1]-bestRun[0]))bestRun=run;
  if(bestRun&&bestRun[1]-bestRun[0]>170&&candOK(bestRun[0]+16,y,bestRun[1]-16,y))
   cands.push({t:'p',x1:bestRun[0]+16,y1:y,x2:bestRun[1]-16,y2:y});}
 const diag=a[3]<260?[]:[[.16,.16,.84,.84],[.84,.16,.16,.84],[.16,.5,.84,.16],[.16,.5,.84,.84]];
 for(const[fx1,fy1,fx2,fy2]of diag){
  const x1=a[0]+a[2]*fx1,y1=a[1]+a[3]*fy1,x2=a[0]+a[2]*fx2,y2=a[1]+a[3]*fy2;
  if(candOK(x1,y1,x2,y2))cands.push({t:'p',x1,y1,x2,y2});}
 let fillers=0;
 while(def.shape!=='bridge'&&coverage()<target&&fillers<5&&cands.length){
  let best=null,bestGain=5,bestSet=null;
  cands.forEach((c,ci)=>{
   const probe={...c,sp:.82,ph:(idx*.31+ci*.17)%1,rad:14};
   const set=new Set();markHazard(probe,set);
   let gain=0;set.forEach(pt=>{if(!pt.hit)gain++;});
   if(gain>bestGain){bestGain=gain;best=ci;bestSet=set;}});
  if(best===null)break;
  const c=cands.splice(best,1)[0];
  const filler={...c,sp:.78+((idx+fillers)%4)*.07,ph:(idx*.31+fillers*.23)%1,filler:true};
  out.push(filler);bestSet.forEach(pt=>pt.hit=true);fillers++;}
 def._cov={coverage:+coverage().toFixed(3),target:+target.toFixed(3),
  arms:out.filter(h=>h.t==='a').length,chasers:out.filter(h=>h.t==='c').length,
  fillers,hazards:out.length};
 out.forEach((h,i)=>{
  if(h.t!=='a'&&h.t!=='c')h.sp*=speedMul;
  h.shape=h.t==='a'?'hex':h.t==='c'?'spiky'
   :h.guard?SHAPES[(i+2)%SHAPES.length]:SHAPES[i%SHAPES.length];
  h.rad=h.t==='a'?17:h.t==='c'?16:SHAPE_RAD[h.shape];
  h.spin=(i%2?1:-1)*(.7+(i%5)*.22);});
 _hazCache[idx]=out;
 return out;}
// tries and time on a level carry on until it is cleared, even if you leave and come back
function keepRun(){if(mode==='play'&&(deathsRun||timeRun>1)){save.run[levelIdx+1]=[deathsRun,+timeRun.toFixed(2)];persist();}}
function loadLevel(i){keepRun();levelIdx=i;lv=LEVELS[i];hazards=expandHazards(lv);resetChasers();
 coins=lv.coins.map(c=>({x:c[0],y:c[1],got:false}));
 spawn={x:lv.start[0]+lv.start[2]/2,y:lv.start[1]+lv.start[3]/2};
 coinSnapshot=coins.map(()=>false);checkHit=new Set();const kept=save.run[i+1]||[0,0];deathsRun=kept[0];timeRun=kept[1];particles=[];
 respawn(true);mode='play';save.level=i+1;persist();updateHud();
 show(null);floor=null;heading=0;
 const startMsg=i===29?"Level 30. IMPOSSIBLE. It's literally in the name, champ. Good luck."
  :i===0?"First level! Drag to move, grab the cheese, reach the mat. How hard can it be? (Very.)"
  :null;
 setTimeout(()=>{if(mode==='play'&&levelIdx===i)startMsg?taunt(startMsg,true)
  :tauntFrom(i>=19&&Math.random()<.6?TAUNTS.startHard:TAUNTS.start,true);},250);}
function respawn(first){player.x=spawn.x;player.y=spawn.y;player.vx=player.vy=0;player.dead=first?0:.45;resetChasers();}
// ---------- Sir Smarty-Pants: cheeky instructions & taunts ----------
const TAUNTS={
 start:["Off you go, champ. The gadgets are not your mates.","Cheese first, glory second, bonk third. Ideally skip step three.",
  "Watch the pattern. Then ignore my advice and charge in, apparently.","This room was personally arranged to ruin your afternoon. Enjoy!",
  "Pro tip: not touching the vacuums works wonders. You're welcome.","Righto. Mat to mat, grab the cheese, keep your whiskers on."],
 startHard:["Ah, one of the spicy ones. I'll get the popcorn.","You picked this room voluntarily. I have it in writing.","No pressure, but the brooms have been warming up all morning."],
 death:["Straight into it. Brave. Not clever, but brave.","That gadget sends its regards. And a receipt.","Have you tried... not doing that? Asking for a friend.",
  "Bonk. The pattern was right there, mate. Right there.","Nearly! By which I mean not nearly at all.","The mat missed you. It says hi.",
  "That's one way to learn the timing. The bumpy way.","I'd say 'unlucky', but we both saw that coming.","Ten points for enthusiasm. Zero for steering.","The vacuums are doing a victory lap. Can you blame them?"],
 nearFinish:["SO close! The mat could smell your panic.","Right at the doorstep! 'Not today, champ.'","You were basically there. Which counts for nothing, sadly."],
 star:["Ooh, cheddar! Now for the rest of it.","Got one! The kitchen is absolutely fuming.","Cheese collected. See? Timing. I keep telling you."],
 lastStar:["That's all the cheese! Now leg it to the finish mat.","Every last crumb! Try not to celebrate into a broom."],
 locked:["Locked, mate. Cheese first, then the victory lap.","Nice try. The mat wants all the cheese, not your confidence."],
 checkpoint:["Checkpoint! Progress saved, dignity partly intact."],
 chaser:["You hung about. The cat has opinions about that.","Cat's awake! It did warn you. Now run.","Cat's up! It's slower than you, which is the only reason you're still here."],
 armDeath:["Swept away! Time the swing, champ.","Clipped by the broom! Tidy work, really."],
 chaserDeath:["Caught by the cat! Dawdling has consequences.","The cat got you. Keep moving next time, genius."],
 win:["Well well well. Look who actually did it.","Cleared! I never doubted you. (I doubted you constantly.)","Champion effort. The vacuums want a rematch.","You beauty! Frame that one, the next room is worse."],
 winFlawless:["ZERO bonks?! Who are you and what have you done with my mouse?","Flawless. I'm not crying, you're crying."],
 winManyDeaths:["Cleared it eventually! The bonk counter needs a lie-down.","A win's a win, even if we took the scenic route."]};
const DEATH_MILESTONES={
 1:"First bonk! Aww, they grow up so fast. Plenty more where that came from.",5:"Five bonks. We're calling this 'warming up', are we?",
 10:"Ten bonks! Double figures. The vacuums have started a fan club.",25:"Twenty-five bonks. The mat should charge you rent.",
 50:"FIFTY bonks. I'm genuinely impressed. And concerned.",100:"ONE HUNDRED bonks! Somewhere, a broom is getting a trophy."};
let tauntT=null,lastTaunt='',tauntUntil=0;
function taunt(msg,force=false){const now=performance.now();
 if(!force&&now<tauntUntil)return;
 $('tauntText').textContent=msg;$('taunt').classList.add('show');
 tauntUntil=now+900;clearTimeout(tauntT);
 tauntT=setTimeout(()=>$('taunt').classList.remove('show'),2600);}
function tauntFrom(list,force=false){let m=list[Math.floor(Math.random()*list.length)];
 if(list.length>1)while(m===lastTaunt)m=list[Math.floor(Math.random()*list.length)];
 lastTaunt=m;taunt(m,force);return m;}
function fmt(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');}
function updateHud(){$('hLevel').textContent='Level '+(levelIdx+1);$('hName').textContent=lv.name;
 $('hCoinsNum').textContent=coins.filter(c=>c.got).length+'/'+coins.length;
 $('hDeathsNum').textContent=deathsRun;$('hTime').textContent=fmt(timeRun);}
function burst(x,y,col,n=16,sp=190){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=sp*(.3+Math.random());
 particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.55+Math.random()*.4,t:0,col,r:2.5+Math.random()*3.5});}}
function die(nearFinish=false,cause=''){if(player.dead>0)return;deathsRun++;save.deaths=(save.deaths||0)+1;keepRun();
 burst(player.x,player.y,'#fffaf3',26,260);burst(player.x,player.y,'#f2a5a8',12,170);
 shake=11;sfx.die();coins.forEach((c,i)=>c.got=coinSnapshot[i]);respawn();updateHud();
 const milestone=DEATH_MILESTONES[save.deaths];
 if(milestone)taunt(milestone,true);
 else if(cause==='arm')tauntFrom(TAUNTS.armDeath,true);
 else if(cause==='chaser')tauntFrom(TAUNTS.chaserDeath,true);
 else if(nearFinish)tauntFrom(TAUNTS.nearFinish,true);
 else tauntFrom(TAUNTS.death);}
function inRect(x,y,r,pad=0){return x>r[0]+pad&&x<r[0]+r[2]-pad&&y>r[1]+pad&&y<r[1]+r[3]-pad;}
function winLevel(){mode='win';sfx.win();burst(player.x,player.y,'#ffc845',42,320);burst(player.x,player.y,'#6cc28a',30,240);
 const stars=deathsRun===0?3:deathsRun<=5?2:1,n=levelIdx+1;
 save.stars[n]=Math.max(save.stars[n]||0,stars);
 if(!save.best[n]||timeRun<save.best[n])save.best[n]=Math.floor(timeRun);
 save.unlocked=Math.max(save.unlocked||1,Math.min(30,n+1));delete save.run[n];boardRun(n,deathsRun+1,Math.round(timeRun*1000));persist();
 $('winTitle').textContent=n===30?'You beat the IMPOSSIBLE!':'Level '+n+' cleared!';
 $('winStars').innerHTML=STAR.repeat(stars)+NOSTAR.repeat(3-stars);
 $('winStats').textContent='Tries: '+(deathsRun+1)+' · Time: '+fmt(timeRun)+' · Best: '+fmt(save.best[n]);
 const list=deathsRun===0?TAUNTS.winFlawless:deathsRun>=10?TAUNTS.winManyDeaths:TAUNTS.win;
 $('winTaunt').textContent=n===30?"You beat the IMPOSSIBLE. I'm retiring the name. Probably.":list[Math.floor(Math.random()*list.length)];
 $('btnNext').textContent=n===30?'Back to level 1':'Next level';
 setTimeout(()=>{if(mode==='win'&&!panel)show('winPanel');},650);updateHud();}
function updateChasers(dt,t,safe){
 for(const h of hazards){if(h.t!=='c')continue;
  if(h.cool>0)h.cool-=dt;
  const dHome=Math.hypot(player.x-h.hx,player.y-h.hy);
  if(h.state==='sleep'){
   h.x=h.hx+Math.cos(t*1.7+h.hx)*9;h.y=h.hy+Math.sin(t*1.7+h.hx)*7;
   if(!safe&&dHome<h.zr&&h.cool<=0)h.linger+=dt;
   else h.linger=Math.max(0,h.linger-dt*1.6);
   h.warn=Math.min(1,h.linger/h.lingerNeed);
   if(h.linger>=h.lingerNeed){h.state='chase';h.timer=3.6;h.warn=1;sfx.alarm();
    burst(h.x,h.y,'#ef8a3c',18,200);tauntFrom(TAUNTS.chaser,true);}}
  else if(h.state==='chase'){
   h.timer-=dt;h.warn=1;
   const dx=player.x-h.x,dy=player.y-h.y,d=Math.hypot(dx,dy)||1;
   h.x+=dx/d*h.chaseSp*dt;h.y+=dy/d*h.chaseSp*dt;
   if(safe||dHome>h.zr+105||h.timer<=0)h.state='return';}
  else{ // return home
   const dx=h.hx-h.x,dy=h.hy-h.y,d=Math.hypot(dx,dy);
   if(d<7){h.x=h.hx;h.y=h.hy;h.state='sleep';h.linger=0;h.warn=0;h.cool=1.4;}
   else{h.x+=dx/d*215*dt;h.y+=dy/d*215*dt;}}}}
function step(dt,t){
 if(mode!=='play'){updateParticles(dt);return;}
 timeRun+=dt;
 if(player.dead>0){player.dead-=dt;updateParticles(dt);if(Math.floor(timeRun*4)!==Math.floor((timeRun-dt)*4))updateHud();return;}
 let mx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 let my=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
 const dv=dragVec();if(dv)[mx,my]=dv;
 if(view.rot)[mx,my]=[-my,mx]; // the kitchen is turned on tall screens
 const len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len;}
 const SPEED=238;player.vx=mx*SPEED;player.vy=my*SPEED;
 const a=lv.arena,pr=13;
 // axis-separated movement so the player slides along shaped board edges
 const nx=player.x+player.vx*dt,ny=player.y+player.vy*dt;
 if(inBoard(lv,nx,player.y,9))player.x=nx;
 if(inBoard(lv,player.x,ny,9))player.y=ny;
 player.x=Math.max(a[0]+pr,Math.min(a[0]+a[2]-pr,player.x));
 player.y=Math.max(a[1]+pr,Math.min(a[1]+a[3]-pr,player.y));
 const solids=[...lv.walls,...lv.gates.filter(g=>gateClosed(g,t)).map(g=>g.r)];
 for(const w of solids){ // circle vs rect push-out (walls + closed gates)
  const cx=Math.max(w[0],Math.min(w[0]+w[2],player.x)),cy=Math.max(w[1],Math.min(w[1]+w[3],player.y));
  const dx=player.x-cx,dy=player.y-cy,d2=dx*dx+dy*dy;
  if(d2<pr*pr){if(d2<.01){player.y=w[1]-pr;}else{const d=Math.sqrt(d2);player.x=cx+dx/d*pr;player.y=cy+dy/d*pr;}}}
 const safe=inRect(player.x,player.y,lv.start,-4)||inRect(player.x,player.y,lv.end,-4)
  ||lv.checks.some(c=>inRect(player.x,player.y,c,-4))
  ||lv.pockets.some(p=>inRect(player.x,player.y,pocketRect(p,t),-4));
 updateChasers(dt,t,safe);
 lv.checks.forEach((c,i)=>{if(!checkHit.has(i)&&inRect(player.x,player.y,c)){checkHit.add(i);
  spawn={x:c[0]+c[2]/2,y:c[1]+c[3]/2};coinSnapshot=coins.map(k=>k.got);sfx.check();tauntFrom(TAUNTS.checkpoint,true);
  burst(player.x,player.y,'#6cc28a',18,180);}});
 for(const c of coins)if(!c.got&&Math.hypot(player.x-c.x,player.y-c.y)<30){c.got=true;sfx.star();
  burst(c.x,c.y,'#ffc845',16,170);updateHud();
  if(coins.every(k=>k.got))tauntFrom(TAUNTS.lastStar,true);
  else tauntFrom(TAUNTS.star);}
 if(!safe)for(const h of hazards){
  let hit=false;
  if(h.t==='a'){const[tx,ty,ang]=armTip(h,t);
   hit=segDist(player.x,player.y,h.cx-Math.cos(ang)*36,h.cy-Math.sin(ang)*36,tx,ty)<pr+11
    ||Math.hypot(player.x-tx,player.y-ty)<pr+17;}
  else{const[x,y]=hazPos(h,t);
   hit=Math.hypot(player.x-x,player.y-y)<pr+(h.rad||13);}
  if(hit){
   const ex=Math.max(lv.end[0],Math.min(lv.end[0]+lv.end[2],player.x)),
         ey=Math.max(lv.end[1],Math.min(lv.end[1]+lv.end[3],player.y));
   die(coins.every(c=>c.got)&&Math.hypot(player.x-ex,player.y-ey)<190,
    h.t==='a'?'arm':h.t==='c'?'chaser':'');break;}}
 if(mode==='play'&&player.dead<=0&&inRect(player.x,player.y,lv.end)){
  if(coins.every(c=>c.got))winLevel();
  else if(!step._lock||t-step._lock>1.2){step._lock=t;sfx.locked();tauntFrom(TAUNTS.locked,true);}}
 updateParticles(dt);
 if(Math.floor(timeRun)!==Math.floor(timeRun-dt))updateHud();}
function updateParticles(dt){particles=particles.filter(p=>(p.t+=dt)<p.life);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy=p.vy*.92+260*dt;}
 shake*=Math.pow(.001,dt);if(shake<.1)shake=0;}

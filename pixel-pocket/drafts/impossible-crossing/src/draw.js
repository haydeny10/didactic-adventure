// ---------- drawing ----------
const INK='#3a2536';
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function upright(x,y){ctx.translate(x,y);if(view.rot)ctx.rotate(Math.PI/2);}
function blob(x,y,rx,ry,fill,line){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);if(fill){ctx.fillStyle=fill;ctx.fill();}
 if(line){ctx.strokeStyle=INK;ctx.lineWidth=line;ctx.stroke();}}
function label(txt,x,y,col){ctx.save();upright(x,y);ctx.font='900 14px "Trebuchet MS",Verdana,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='rgba(255,247,230,.85)';ctx.strokeText(txt,0,0);ctx.fillStyle=col;ctx.fillText(txt,0,0);ctx.restore();}
function drawMat(r,txt,open,t){ // woven mat with a fringe: a safe place
 const long=r[2]<r[3];ctx.save();rr(r[0],r[1],r[2],r[3],8);ctx.fillStyle=open?'#4f9d69':'#8d7f8f';ctx.fill();ctx.clip();
 ctx.fillStyle='rgba(255,247,230,.2)';
 for(let i=6;i<(long?r[3]:r[2]);i+=22)long?ctx.fillRect(r[0],r[1]+i,r[2],9):ctx.fillRect(r[0]+i,r[1],9,r[3]);
 ctx.restore();ctx.strokeStyle=open?'#23573a':'#574a5a';ctx.lineWidth=3.5;rr(r[0]+2,r[1]+2,r[2]-4,r[3]-4,7);ctx.stroke();
 if(txt==='FINISH'){ctx.strokeStyle='rgba(255,217,104,'+(.55+.45*Math.sin(t*5))+')';ctx.lineWidth=5;rr(r[0]+5,r[1]+5,r[2]-10,r[3]-10,5);ctx.stroke();}
 label(txt,r[0]+r[2]/2,r[1]+r[3]/2,open?'#1d4a30':'#4b3e4e');}
function drawTowel(r,txt){ctx.save();rr(r[0],r[1],r[2],r[3],6);ctx.fillStyle='#f4fbff';ctx.fill();ctx.clip();ctx.fillStyle='rgba(38,120,170,.38)';
 for(let x=0;x<r[2];x+=20)ctx.fillRect(r[0]+x,r[1],10,r[3]);for(let y=0;y<r[3];y+=20)ctx.fillRect(r[0],r[1]+y,r[2],10);
 ctx.restore();ctx.strokeStyle='#22658c';ctx.lineWidth=3;rr(r[0],r[1],r[2],r[3],6);ctx.stroke();if(txt)label(txt,r[0]+r[2]/2,r[1]+r[3]/2,'#174a68');}
function drawCheese(x,y){ctx.save();upright(x,y);ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-16,1);ctx.lineTo(8,-13);ctx.quadraticCurveTo(16,-9,16,1);ctx.closePath();ctx.fillStyle='#ffe07a';ctx.fill();
 ctx.fillStyle='#ffb52e';ctx.fillRect(-16,1,32,11);blob(-7,7,3,3,'#cf8112');blob(6,6,3.6,3.2,'#cf8112');blob(6,-5,2.8,2,'#e9a92c');
 ctx.beginPath();ctx.moveTo(-16,1);ctx.lineTo(8,-13);ctx.quadraticCurveTo(16,-9,16,1);ctx.lineTo(16,12);ctx.lineTo(-16,12);ctx.closePath();
 ctx.moveTo(-16,1);ctx.lineTo(16,1);ctx.strokeStyle='#7a4707';ctx.lineWidth=2.5;ctx.stroke();ctx.restore();}
function eyes(dx,dy,gap=5,y=0){for(const s of[-1,1]){blob(s*gap,y,4,4.4,'#fff');blob(s*gap+dx*1.8,y+dy*1.8,2.1,2.3,INK);}
 ctx.strokeStyle=INK;ctx.lineWidth=2.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-gap-5,y-7.5);ctx.lineTo(-gap+3,y-4);ctx.moveTo(gap+5,y-7.5);ctx.lineTo(gap-3,y-4);ctx.stroke();}
// three gadgets, each as big as the area that bonks you
function drawGadget(x,y,kind,r,ang,t){const R=r+1.5;ctx.save();blobShadow(x,y,R);ctx.translate(x,y);
 if(kind===0){ // robot vacuum
  blob(0,0,R,R,'#46505f',3);blob(0,0,R*.72,R*.72,'#65738a');ctx.save();ctx.rotate(ang);blob(R*.8,0,2.8,2.8,Math.sin(t*7)>0?'#ff5b3d':'#8f2c1c');ctx.restore();}
 else if(kind===1){ // wind-up beetle
  ctx.save();ctx.rotate(ang);ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();
  for(const s of[-1,1])for(let i=-1;i<2;i++){const w=Math.sin(t*16+i*2+s)*2;ctx.moveTo(i*6,s*8);ctx.lineTo(i*7+w,s*(R+1));}ctx.stroke();
  blob(0,0,R,R*.84,'#d9382c',3);ctx.beginPath();ctx.moveTo(-R,0);ctx.lineTo(R*.3,0);ctx.lineWidth=2;ctx.stroke();
  ctx.scale(1,Math.cos(t*6));blob(-R+2,-4,3.6,3.6,'#ffd968',2);blob(-R+2,4,3.6,3.6,'#ffd968',2);ctx.restore();}
 else{ // runaway saucepan lid
  blob(0,0,R,R,'#aebdc6',3);blob(0,0,R*.74,R*.74,'#d8e2e7');ctx.save();ctx.rotate(t*5);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R*.82,0,1.1);ctx.moveTo(-R*.82,0);ctx.arc(0,0,R*.82,Math.PI,Math.PI+1.1);ctx.stroke();ctx.restore();}
 if(view.rot)ctx.rotate(Math.PI/2);const a=view.rot?ang-Math.PI/2:ang;eyes(Math.cos(a),Math.sin(a));ctx.restore();}
function blobShadow(x,y,r){ctx.save();upright(x,y);blob(0,r*.5,r,r*.75,'rgba(40,20,30,.28)');ctx.restore();}
function drawBroom(h,t){const[tx,ty,ang]=armTip(h,t),ex=tx-h.cx,len=Math.hypot(ex,ty-h.cy);
 ctx.save();ctx.translate(h.cx,h.cy);ctx.lineCap='round';
 ctx.save();if(view.rot)ctx.translate(-6,0);else ctx.translate(0,6);ctx.rotate(ang);ctx.strokeStyle='rgba(40,20,30,.25)';ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(-36,0);ctx.lineTo(len,0);ctx.stroke();ctx.restore();
 ctx.rotate(ang);
 ctx.strokeStyle=INK;ctx.lineWidth=21;ctx.beginPath();ctx.moveTo(-36,0);ctx.lineTo(len-8,0);ctx.stroke();
 ctx.strokeStyle='#b9713a';ctx.lineWidth=15;ctx.stroke();ctx.strokeStyle='#dc9a5c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-36,-3);ctx.lineTo(len-8,-3);ctx.stroke();
 ctx.beginPath();ctx.moveTo(len-12,-13);ctx.lineTo(len+11,-17);ctx.lineTo(len+16,0);ctx.lineTo(len+11,17);ctx.lineTo(len-12,13);ctx.closePath();
 ctx.fillStyle='#f0c755';ctx.fill();ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.stroke();
 ctx.lineWidth=1.8;ctx.strokeStyle='#a8781d';ctx.beginPath();for(let i=-2;i<3;i++){ctx.moveTo(len-3,i*5);ctx.lineTo(len+11,i*6.4);}ctx.stroke();
 ctx.fillStyle='#d9382c';ctx.fillRect(len-12,-13,7,26);
 blob(0,0,14,14,'#66758a',3);blob(0,0,5,5,'#fff3dc');ctx.restore();}
function drawCat(x,y,h,t){const awake=h.state!=='sleep'||h.warn>.3;ctx.save();blobShadow(x,y,19);upright(x,y);
 ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.lineJoin='round';
 if(!awake){const b=1+Math.sin(t*2.2+h.hx)*.03;ctx.scale(b,b); // curled up
  blob(0,1,20,17,'#ef8a3c',3);ctx.strokeStyle='#c25d17';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();for(let i=-1;i<2;i++){ctx.moveTo(i*7+3,-14);ctx.lineTo(i*7+1,-8);}ctx.stroke();
  ctx.beginPath();ctx.arc(1,2,14,.1,1.9);ctx.strokeStyle=INK;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#ffc58d';ctx.lineWidth=4.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-17,-3);ctx.lineTo(-15,-13);ctx.lineTo(-8,-8);ctx.lineTo(-1,-12);ctx.lineTo(1,-2);ctx.closePath();ctx.fillStyle='#ef8a3c';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.stroke();
  blob(-8,0,10,8,'#ffa45c',2.5);ctx.lineWidth=2;ctx.beginPath();ctx.arc(-12,-1,2.6,.2,2.9);ctx.moveTo(-1.6,-.4);ctx.arc(-4,-1,2.6,.2,2.9);ctx.stroke();blob(-8,3,1.5,1.1,'#a8433c');}
 else{ // awake and cross
  const pl=Math.atan2(player.y-y,player.x-x)-(view.rot?Math.PI/2:0),lx=Math.cos(pl),ly=Math.sin(pl),j=Math.sin(t*22)*1.2;ctx.translate(j,0);
  ctx.beginPath();ctx.moveTo(-17,-2);ctx.lineTo(-17,-20);ctx.lineTo(-5,-13);ctx.lineTo(5,-13);ctx.lineTo(17,-20);ctx.lineTo(17,-2);ctx.closePath();ctx.fillStyle='#ef8a3c';ctx.fill();ctx.stroke();
  blob(0,1,19,16,'#ef8a3c',3);blob(0,8,9,6,'#ffe3c4');ctx.strokeStyle='#c25d17';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(0,-8);ctx.moveTo(-6,-13);ctx.lineTo(-5,-9);ctx.moveTo(6,-13);ctx.lineTo(5,-9);ctx.stroke();
  for(const s of[-1,1]){blob(s*7.5,-1,5,5,'#e8ff8f',1.8);blob(s*7.5+lx*2,-1+ly*2,1.7,3.4,INK);}
  ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-3,8);ctx.lineTo(0,10);ctx.lineTo(3,8);ctx.moveTo(-10,7);ctx.lineTo(-23,5);ctx.moveTo(-10,10);ctx.lineTo(-22,12);ctx.moveTo(10,7);ctx.lineTo(23,5);ctx.moveTo(10,10);ctx.lineTo(22,12);ctx.stroke();}
 ctx.restore();ctx.save();upright(x,y);ctx.textAlign='center';
 if(awake){ctx.font='900 28px "Trebuchet MS",Verdana,sans-serif';ctx.lineWidth=5;ctx.strokeStyle='#fff7e6';const b=-26+Math.sin(t*10)*3;ctx.strokeText('!',0,b);ctx.fillStyle='#d9382c';ctx.fillText('!',0,b);}
 else{ctx.fillStyle='#75452a';ctx.font='900 15px "Trebuchet MS",Verdana,sans-serif';ctx.fillText('z',18,-14+Math.sin(t*2.4+h.hx)*2);ctx.font='900 20px "Trebuchet MS",Verdana,sans-serif';ctx.fillText('z',27,-24+Math.sin(t*2.4+h.hx+1)*2);}
 ctx.restore();}
let heading=0;
function drawMouse(x,y,a,moving,t){ctx.save();blobShadow(x,y,14);ctx.translate(x,y);ctx.rotate(a);const w=moving?Math.sin(t*22):Math.sin(t*2.5)*.4;
 ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(-12,0);ctx.bezierCurveTo(-20,w*5,-24,-w*7,-31,w*5);ctx.stroke();ctx.strokeStyle='#f2a5a8';ctx.lineWidth=2.6;ctx.stroke();
 for(const s of[-1,1]){blob(6+w*s*3,s*11,3.6,2.6,'#f2a5a8',1.8);blob(-7-w*s*3,s*11,4,2.8,'#f2a5a8',1.8);}
 ctx.beginPath();ctx.moveTo(17,0);ctx.bezierCurveTo(13,-10,2,-13,-6,-12);ctx.bezierCurveTo(-17,-10,-17,10,-6,12);ctx.bezierCurveTo(2,13,13,10,17,0);ctx.fillStyle='#fdf6f0';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
 for(const s of[-1,1]){blob(1,s*9.5,6.2,6.2,'#fdf6f0',2.5);blob(1.4,s*9.7,3.4,3.4,'#f2a5a8');blob(9.5,s*4,1.9,1.9,INK);}
 blob(16.5,0,2.6,2.6,'#e5676d');
 // little red scarf, so you can always find yourself
 ctx.strokeStyle='#d9382c';ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(-5,-9.5);ctx.quadraticCurveTo(-2,0,-5,9.5);ctx.stroke();ctx.restore();}
function buildFloor(){floor=document.createElement('canvas');floor.width=cv.width;floor.height=cv.height;const c=floor.getContext('2d');
 c.fillStyle='#1d1426';c.fillRect(0,0,cv.width,cv.height);
 const g=c.createRadialGradient(cv.width/2,cv.height/2,0,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.62);g.addColorStop(0,'#4a3352');g.addColorStop(1,'#1d1426');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);
 world(c);const a=lv.arena;let rule=boardPath(lv,c);c.lineJoin='round';c.strokeStyle='#140c1b';c.lineWidth=24;c.stroke();c.strokeStyle='#8a5633';c.lineWidth=18;c.stroke();c.strokeStyle='#b97a48';c.lineWidth=8;c.stroke();
 c.save();rule=boardPath(lv,c);c.clip(rule);
 for(let y=a[1],j=0;y<a[1]+a[3];y+=TILE,j++)for(let x=a[0],i=0;x<a[0]+a[2];x+=TILE,i++){
  c.fillStyle=(i+j)%2?'#ecd2b0':'#fbeed6';c.fillRect(x,y,TILE,TILE);c.strokeStyle='rgba(122,80,50,.22)';c.lineWidth=2;c.strokeRect(x,y,TILE,TILE);}
 c.restore();
 for(const w of lv.walls){c.fillStyle='#5e3820';c.beginPath();c.roundRect(w[0],w[1],w[2],w[3],5);c.fill();c.fillStyle='#a9683a';c.beginPath();c.roundRect(w[0]+3,w[1]+3,w[2]-6,w[3]-6,4);c.fill();}}
function draw(t){if(!floor)buildFloor();ctx.setTransform(1,0,0,1,0,0);
 const sh=shake?shake*DPR:0;ctx.drawImage(floor,0,0);world(ctx);
 if(sh)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 drawMat(lv.start,'START',true,t);const open=coins.every(c=>c.got);drawMat(lv.end,open?'FINISH':'LOCKED',open,t);
 lv.checks.forEach((c,i)=>drawMat(c,checkHit.has(i)?'SAVED':'CHECK',true,t));
 ctx.save();ctx.clip(boardPath(lv,ctx));
 for(const h of hazards)if(h.t==='c'){ // cat's ring
  ctx.beginPath();ctx.arc(h.hx,h.hy,h.zr,0,7);ctx.strokeStyle='rgba(190,84,20,'+(.4+h.warn*.5)+')';ctx.lineWidth=2.5+h.warn*2;ctx.setLineDash([9,8]);ctx.stroke();ctx.setLineDash([]);
  if(h.warn>0){ctx.fillStyle='rgba(239,120,50,'+h.warn*.14+')';ctx.fill();}
  if(h.warn>0&&h.state==='sleep'){ctx.beginPath();ctx.arc(h.hx,h.hy,30,-Math.PI/2,-Math.PI/2+h.warn*Math.PI*2);ctx.strokeStyle='#d9382c';ctx.lineWidth=5;ctx.stroke();}}
 for(const h of hazards)if(h.t==='a'){ctx.beginPath();ctx.moveTo(h.cx,h.cy);h.amp==null?ctx.arc(h.cx,h.cy,h.len+16,0,7):ctx.arc(h.cx,h.cy,h.len+16,h.base-h.amp,h.base+h.amp);ctx.closePath();ctx.fillStyle='rgba(150,80,40,.07)';ctx.fill();}
 ctx.restore();
 for(const p of lv.pockets)drawTowel(pocketRect(p,t),'HIDE');
 for(const gt of lv.gates){const r=gt.r,u=((t/(gt.per||4)+(gt.ph||0))%1+1)%1,closed=gateClosed(gt,t),long=r[2]>r[3];ctx.save();rr(r[0],r[1],r[2],r[3],4);
  if(closed){ctx.fillStyle='#fff7e6';ctx.fill();ctx.save();ctx.clip();ctx.fillStyle='#d9382c';for(let i=0;i<(long?r[2]:r[3]);i+=18)long?ctx.fillRect(r[0]+i,r[1],9,r[3]):ctx.fillRect(r[0],r[1]+i,r[2],9);ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.stroke();}
  else{const soon=u>.88;ctx.strokeStyle='#d9382c';ctx.globalAlpha=soon?.65+.35*Math.sin(t*14):.45;ctx.lineWidth=soon?5:3;ctx.setLineDash([7,6]);ctx.stroke();}ctx.restore();}
 for(const c of coins)if(!c.got){blobShadow(c.x,c.y,13);ctx.strokeStyle='rgba(255,200,60,'+(.5+.35*Math.sin(t*4+c.x))+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(c.x,c.y,22,0,7);ctx.stroke();drawCheese(c.x,c.y);}
 if(player.dead<=0){const mv=Math.hypot(player.vx,player.vy)>10&&mode==='play';if(mv)heading=Math.atan2(player.vy,player.vx);drawMouse(player.x,player.y,heading,mv,t);}
 for(const h of hazards)if(h.t!=='a'&&h.t!=='c'){const[x,y]=hazPos(h,t),[nx,ny]=hazPos(h,t+.03);drawGadget(x,y,SHAPES.indexOf(h.shape)%3,h.rad,Math.atan2(ny-y,nx-x),t);}
 for(const h of hazards)if(h.t==='a')drawBroom(h,t);
 for(const h of hazards)if(h.t==='c')drawCat(h.x,h.y,h,t);
 for(const p of particles){ctx.globalAlpha=1-p.t/p.life;blob(p.x,p.y,p.r,p.r,p.col);}ctx.globalAlpha=1;
 if(drag&&mode==='play'){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=.6;ctx.strokeStyle='#fff7e6';ctx.lineWidth=3;ctx.beginPath();ctx.arc(drag.sx,drag.sy,30,0,7);ctx.stroke();
  const dx=drag.x-drag.sx,dy=drag.y-drag.sy,d=Math.hypot(dx,dy)||1,m=Math.min(28,d);blob(drag.sx+dx/d*m,drag.sy+dy/d*m,13,13,'#ffb52e');ctx.globalAlpha=1;}}

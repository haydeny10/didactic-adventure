// The store cover, 960x720: node cover.js, writes cover.png (after build.py). Painted with the game's own koi, lilies and ice, much bigger. Wide screens only show y 85 to 635, so keep the name and faces inside that.
const {chromium}=require('playwright'),fs=require('fs');
const font=fs.readFileSync(__dirname+'/../../colouring-book/fredoka.ttf').toString('base64');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:960,height:720}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/Koi_Thaw.html');
const u=await p.evaluate(async font=>{const ff=new FontFace('Fred',`url(data:font/ttf;base64,${font})`,{weight:'300 700'});await ff.load();document.fonts.add(ff);
 const c=document.createElement('canvas');c.width=1920;c.height=1440;const g=c.getContext('2d');g.scale(2,2);const T={...POND[0],lf:'#46a86c'},r=seeded(12);
 // water
 let w=g.createRadialGradient(470,450,20,470,450,620);w.addColorStop(0,'#5fd0d4');w.addColorStop(.5,'#2a8fa8');w.addColorStop(1,'#13506f');g.fillStyle=w;g.fillRect(0,0,960,720);
 for(let i=0;i<70;i++){g.globalAlpha=.1+r()*.12;el(g,r()*960,240+r()*480,10+r()*26,7+r()*16,r()<.5?'#fff':'#0d4560',r()*3)}g.globalAlpha=1;
 g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=5;g.lineCap='round';for(let i=0;i<22;i++){const x=150+r()*640,y=290+r()*340;g.beginPath();g.moveTo(x-30,y);g.quadraticCurveTo(x-12,y-14,x,y);g.quadraticCurveTo(x+14,y+14,x+32,y-2);g.stroke()}
 const L=(x,y,z,a,f)=>{g.save();g.translate(x,y);g.scale(z/20,z/20);lily(g,0,0,20,a,T,f);g.restore()};
 L(168,560,66,.5,1);L(276,636,48,2.2,0);L(330,560,40,4,1);
 // koi, bent along a curve
 const fish=(x,y,a,k,t,bend)=>{const P=[];let px=0,py=0,h=Math.PI;for(let i=0;i<6;i++){P.push([px+14*k,py]);h+=bend;px+=Math.cos(h)*6.2*k;py+=Math.sin(h)*6.2*k}for(const pass of[0,1]){g.save();g.translate(x,y+(pass?0:k*3.4));g.rotate(a);if(!pass){g.globalAlpha=.28;g.lineCap=g.lineJoin='round';g.strokeStyle='#06203a';g.lineWidth=12*k;g.beginPath();P.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));g.stroke()}else{koi(g,P,t,0,.8,k);
   // bigger, happier eyes than in the game
   for(const s of[1,-1]){const ex=P[0][0]+2.6*k,ey=s*4.1*k;el(g,ex,ey,2.5*k,2.5*k,'#fff');g.strokeStyle=INK;g.lineWidth=.9*k;g.stroke();el(g,ex+.5*k,ey,1.5*k,1.6*k,INK);el(g,ex+1*k,ey-.6*k,.55*k,.55*k,'#fff')}}g.restore()}};
 fish(232,396,.3,3.9,5,-.14);fish(536,610,-.2,4.1,3,.12);fish(560,462,-.42,7.8,2,.13);
 // the ice all round, thick pieces with cracks near the hole
 const R=62,hole=(x,y)=>Math.hypot((x-452)/1.42,y-492);const pieces=[];for(let j=-1;j<9;j++)for(let i=-1;i<11;i++){const x=i*R*SQ+(j&1?R*SQ/2:0),y=j*R*1.5;if(hole(x,y)>212)pieces.push([x,y])}
 const ice=(x,y,z,b,a=0)=>{const col=T.ice[(Math.abs(x*7+y*3)|0)%4];g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);hexPath(g,0,7,R-1);g.fillStyle='#4f93b8';g.fill();hexPath(g,0,0,R-2);const q=g.createLinearGradient(-40,-55,40,55);q.addColorStop(0,'#ffffff');q.addColorStop(.45,mix(col,'#ffffff',.25));q.addColorStop(1,mix(col,'#5fb4d4',.35));g.fillStyle=q;g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;hexPath(g,0,0,R-5);g.stroke();P(g,'M-34-18L-10-42M-22-6L8-36',0,'rgba(255,255,255,.95)',6);
  if(b){const n=5;for(let i=0;i<n;i++){const t=i*TAU/n+x;let d='M0 0';for(let j=1;j<4;j++){const m=t+(r()-.5)*.8;d+=`L${Math.cos(m)*R*.27*j} ${Math.sin(m)*R*.27*j}`}P(g,d,0,'#3c86ad',3.4)}}g.restore()};
 g.save();g.shadowColor='rgba(6,32,58,.55)';g.shadowBlur=36;g.shadowOffsetY=20;for(const[x,y]of pieces){hexPath(g,x,y,R);g.fillStyle='#4f93b8';g.fill()}g.restore();for(const[x,y]of pieces)ice(x,y,1,hole(x,y)<262);
 // the bump: a flash and flying bits of ice
 g.save();g.translate(742,376);const fl=g.createRadialGradient(0,0,5,0,0,150);fl.addColorStop(0,'rgba(255,255,255,1)');fl.addColorStop(.35,'rgba(225,250,255,.75)');fl.addColorStop(1,'rgba(200,245,255,0)');g.fillStyle=fl;g.fillRect(-150,-150,300,300);
 for(let i=0;i<17;i++){const a=i/17*TAU+r()*.3,d=66+r()*84,z=12+r()*20;g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d);g.rotate(r()*6);P(g,`M${-z} ${z*.5}L${-z*.1} ${-z}L${z} ${z*.1}L${z*.2} ${z*.8}Z`,['#ffffff','#cdeefb','#9fd6ee'][i%3],'#2f6f96',3.4);g.restore()}g.restore();
 fish(560,462,-.42,7.8,2,.13);
 // things frozen in the ice, and a pearl
 for(const[x,y,i,k]of[[842,566,0,2.1],[92,330,14,1.9]]){g.save();g.translate(x,y);g.globalAlpha=.92;thing(g,i,k);g.restore()}
 g.save();g.translate(860,360);pearl(g,24);g.restore();
 for(let i=0;i<16;i++){g.save();g.translate(r()*960,250+r()*440);g.rotate(r()*6);P(g,'M-12 0Q0-12 12 0Q0 10-12 0Z',T.pl[i%2],'rgba(120,30,80,.55)',1.6);g.restore()}
 // a soft dark band so the name stands out, then the name
 const s=g.createLinearGradient(0,0,0,290);s.addColorStop(0,'rgba(38,120,180,.5)');s.addColorStop(.7,'rgba(60,150,205,.22)');s.addColorStop(1,'rgba(60,150,205,0)');g.fillStyle=s;g.fillRect(0,0,960,290);
 g.font='700 176px Fred';g.textAlign='center';g.lineJoin='round';const y=236;g.strokeStyle='#12304f';g.lineWidth=46;g.strokeText('KOI THAW',480,y);g.strokeText('KOI THAW',480,y+12);const q=g.createLinearGradient(0,y-130,0,y);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#fff3c9');q.addColorStop(1,'#ffb25c');g.fillStyle=q;g.fillText('KOI THAW',480,y);
 const o=document.createElement('canvas');o.width=960;o.height=720;const h=o.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(c,0,0,960,720);return o.toDataURL('image/png')},font);
fs.writeFileSync(__dirname+'/cover.png',Buffer.from(u.split(',')[1],'base64'));await b.close()})();

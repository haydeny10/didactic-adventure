// ---------- pictures: everything is drawn live, nothing is a photo ----------
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d'),TAU=Math.PI*2,INK='#1d2147';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(c,x,y,a,b,f,r=0,s,w=2)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const P=(c,d,f,s,w=2)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)}};
const box=(c,x,y,w,h,r,f,s,l=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
const seeded=s=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return((s^s>>>13)>>>0)/4294967296};
const star4=(c,x,y,r,f)=>{c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.36:r;c.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q)}c.closePath();c.fillStyle=f;c.fill()};
// ten places, one for every ten zeros, and the morning after
const WORLD=[
 {n:'The Paddock',s:['#1b2359','#3a4a92','#8a78b8'],g:['#3f7d63','#2f6656','#25544c']},
 {n:'Moonlit Hills',s:['#141d4a','#2c4686','#5f86b8'],g:['#4a6fa0','#385789','#2a4472']},
 {n:'Sleepy Town',s:['#241a4d','#5a3777','#c0698a'],g:['#5d4a86','#493972','#382b5e']},
 {n:'Night Beach',s:['#0f2350','#1f5480','#5fa6b0'],g:['#e0c090','#cfa878','#b98f63']},
 {n:'Above the Clouds',s:['#22306e','#5468b0','#d79fc4'],g:['#dfe6fa','#c5d0ef','#a9b7e0']},
 {n:'Northern Lights',s:['#0b1a3c','#143f5a','#2c7f80'],g:['#dcebf5','#b7d2e6','#93b6d3']},
 {n:'The Moon',s:['#090b22','#15183a','#2a2c58'],g:['#b9bccb','#9c9fb3','#82859c']},
 {n:'Ring Road',s:['#1e0f3a','#512463','#a8476f'],g:['#e08a6c','#c46d5e','#a35254']},
 {n:'The Milky Way',s:['#120a35','#33186b','#6b3aa5'],g:['#7a5cc9','#6247ad','#4c3690']},
 {n:'The Edge of Everything',s:['#05060f','#0c1226','#13263f'],g:['#1f3f5c','#17304a','#102338']},
 {n:'Good Morning!',s:['#7cc0f2','#ffd9a8','#ffe9c9'],g:['#8fd07a','#74bd68','#5da85a'],day:1}];
let DPR=1,V={w:1,h:1,u:1},bg=null,bgI=-1,wI=0,parts=[],words=[],jump=[],sq=0,sqv=0,look=0,ambT=0,sinceTap=9,goldS=null,sky=[];
const horizon=()=>V.h*.63;
function resize(){const r=$('stage').getBoundingClientRect();if(r.width<2)return;DPR=Math.min(2.5,devicePixelRatio||1);V={w:r.width,h:r.height,u:Math.min(r.width/390,r.height/385)};cv.width=Math.round(V.w*DPR);cv.height=Math.round(V.h*DPR);bgI=-1;sky=makeSky()}
// the sheep in the stars: exactly 100 of them, one lights up for every zero
const LINES=(()=>{const L=[];let a=[];for(let i=0;i<54;i++){const t=i/54*TAU+.25,q=1+.085*Math.abs(Math.sin(t*4.5));a.push([Math.cos(t)*66*q,Math.sin(t)*37*q])}L.push(a);a=[];for(let i=0;i<18;i++){const t=i/18*TAU;a.push([86+Math.cos(t)*19-Math.sin(t)*3,-20+Math.sin(t)*24])}L.push(a);for(const x of[-40,-18,18,40])L.push([0,1,2,3,4].map(i=>[x+(i===4?5:0),41+Math.min(i,3)*9]));L.push([[-74,-10],[-83,-15],[-90,-9],[-84,-2]]);L.push([[72,-38],[60,-46],[63,-34]]);L.push([[92,-24]]);return L})();
const ORDER=[];LINES.forEach((l,i)=>l.forEach((p,j)=>ORDER.push([i,j])));{const r=seeded(7);const at=LINES.map(()=>0);ORDER.length=0;let left=100;while(left){let i=r()*LINES.length|0;if(at[i]<LINES[i].length){const k=Math.min(LINES[i].length-at[i],1+(r()*3|0));for(let q=0;q<k&&left;q++){ORDER.push([i,at[i]++]);left--}}}}
function makeSky(){const k=Math.min(V.w*.0043,V.h*.0036),cx=V.w/2-4*k,cy=V.h*.37;return LINES.map(l=>l.map(p=>[cx+p[0]*k,cy+p[1]*k]))}
function hillPath(c,y,a,f,ph){c.beginPath();c.moveTo(0,V.h);for(let x=0;x<=V.w+8;x+=8)c.lineTo(x,y+Math.sin(x/V.w*f+ph)*a+Math.sin(x/V.w*f*2.3+ph*2)*a*.35);c.lineTo(V.w+8,V.h);c.closePath()}
function paintBg(i){const W=WORLD[i],c=(bg=bg||document.createElement('canvas')).getContext('2d'),w=V.w,h=V.h,u=V.u,H=horizon(),r=seeded(i*31+5);bg.width=cv.width;bg.height=cv.height;c.setTransform(DPR,0,0,DPR,0,0);bgI=i;
 let g=c.createLinearGradient(0,0,0,H*1.05);W.s.forEach((s,j)=>g.addColorStop([0,.6,1][j],s));c.fillStyle=g;c.fillRect(0,0,w,h);
 if(!W.day)for(let k=0;k<110;k++){c.globalAlpha=.15+r()*.45;el(c,r()*w,r()*H*.95,.5+r()*.8,.5+r()*.8,'#fff')}c.globalAlpha=1;
 const glow=(x,y,R,col,a)=>{const q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,col);q.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=q;c.fillRect(x-R,y-R,R*2,R*2);c.globalAlpha=1};
 const moon=(x,y,R)=>{glow(x,y,R*3.4,'#fff3c9',.4);el(c,x,y,R,R,'#fff3cf');c.save();c.beginPath();c.arc(x,y,R,0,TAU);c.clip();el(c,x+R*.45,y-R*.25,R*.95,R*.95,'#f1dba0');el(c,x+R*.5,y-R*.3,R*.86,R*.86,'#fff3cf');c.restore();el(c,x-R*.3,y+R*.2,R*.16,R*.13,'#eed9a2');el(c,x+R*.1,y-R*.4,R*.1,R*.09,'#eed9a2')};
 const cloud=(x,y,k,col)=>{for(const[a,b,q]of[[-26,3,12],[-11,-5,16],[8,-8,18],[25,2,13],[0,5,20]])el(c,x+a*k,y+b*k,q*k,q*.8*k,col)};
 const tree=(x,y,k,a,b)=>{box(c,x-2*k,y-12*k,4*k,13*k,1,b);el(c,x,y-22*k,11*k,13*k,a);el(c,x-3*k,y-26*k,6*k,7*k,'#ffffff18')};
 const pine=(x,y,k,a)=>{for(let q=0;q<3;q++)P(c,`M${x-(13-q*3)*k} ${y-q*9*k}L${x} ${y-(17+q*9)*k}L${x+(13-q*3)*k} ${y-q*9*k}Z`,a)};
 if(i<3)moon(w*.86,h*.3,17*u);
 if(i===1){for(let k=0;k<4;k++)cloud(w*(.1+k*.3),h*(.28+r()*.2),u*(.7+r()*.4),'#ffffff14')}
 if(i===2){for(const[y,col,win]of[[H*.86,'#3c2a63',.35],[H*.96,'#2c2050',.6]]){let x=-6;while(x<w){const bw=(24+r()*24)*u,bh=(28+r()*50)*u;c.fillStyle=col;c.fillRect(x,y-bh+20*u,bw+1,bh+60*u);P(c,`M${x-3} ${y-bh+20*u}L${x+bw/2} ${y-bh+6*u}L${x+bw+3} ${y-bh+20*u}Z`,col);for(let a=0;a<3;a++)for(let b=0;b<4;b++)if(r()<win*.6)box(c,x+(5+a*9)*u,y-bh+(26+b*12)*u,4.5*u,6*u,1,'#ffd98a');x+=bw}}}
 if(i===3){glow(w*.2,h*.3,80*u,'#fff3c9',.4);moon(w*.14,h*.32,17*u);g=c.createLinearGradient(0,H*.72,0,H*1.1);g.addColorStop(0,'#3d8aa0');g.addColorStop(1,'#1c5a7c');c.fillStyle=g;c.fillRect(0,H*.74,w,h);for(let k=0;k<34;k++){c.globalAlpha=.12+r()*.2;box(c,r()*w,H*(.76+r()*.26),(10+r()*26)*u,1.6,1,'#e4fbff')}c.globalAlpha=1;for(let k=0;k<9;k++){c.globalAlpha=.5;box(c,w*.14-(6+r()*8)*u,H*.76+k*7*u,(12+r()*8)*u,2,1,'#fff3cf')}c.globalAlpha=1}
 if(i===4){glow(w*.8,H*.9,140*u,'#ffd9e9',.5);for(let k=0;k<9;k++)cloud(r()*w,H*(.62+r()*.35),u*(.8+r()*.9),['#ffffff2e','#ffffff48','#f7d8ea55'][k%3])}
 if(i===5){for(let b=0;b<3;b++)for(let x=0;x<w;x+=3){const y=H*(.32+b*.13)+Math.sin(x/w*6+b*2)*18*u+Math.sin(x/w*15+b)*6*u,l=(46+Math.sin(x/w*22+b)*20)*u,q=c.createLinearGradient(0,y-l,0,y);q.addColorStop(0,'#7dffc800');q.addColorStop(1,['#6fffc0','#7ff0ff','#c79bff'][b]);c.globalAlpha=.24;c.fillStyle=q;c.fillRect(x,y-l,3,l)}c.globalAlpha=1;for(let k=0;k<6;k++){const x=w*(k*.2),t=H*(.55+r()*.16);P(c,`M${x-70*u} ${H*1.05}L${x} ${t}L${x+70*u} ${H*1.05}Z`,'#4b7798');P(c,`M${x-17*u} ${t+22*u}L${x} ${t}L${x+17*u} ${t+22*u}L${x+6*u} ${t+17*u}L${x} ${t+25*u}L${x-7*u} ${t+17*u}Z`,'#eaf5fb')}}
 if(i===6){const x=w*.14,y=h*.33,R=24*u;glow(x,y,R*2.4,'#7cc4ff',.45);el(c,x,y,R,R,'#4b9be0');c.save();c.beginPath();c.arc(x,y,R,0,TAU);c.clip();el(c,x-R*.4,y-R*.2,R*.5,R*.38,'#6fbf73',.4);el(c,x+R*.4,y+R*.4,R*.42,R*.3,'#6fbf73',-.4);el(c,x+R*.1,y-R*.75,R*.5,R*.16,'#ffffffc0');el(c,x-R*.1,y+R*.15,R*.6,R*.09,'#ffffff90',.2);el(c,x+R*.75,y+R*.2,R*.9,R*1.3,'#0a143c55');c.restore()}
 if(i===7){const pl=(x,y,R,a,b,ring)=>{glow(x,y,R*2,a,.3);el(c,x,y,R,R,a);c.save();c.beginPath();c.arc(x,y,R,0,TAU);c.clip();for(let k=-2;k<3;k++)el(c,x,y+k*R*.42,R*1.2,R*.11,b);c.restore();if(ring){c.save();c.beginPath();c.rect(x-R*3,y,R*6,R*3);c.clip();el(c,x,y,R*1.9,R*.5,null,-.12,'#ffe3b0',4*u);c.restore();c.globalAlpha=.7;c.save();c.beginPath();c.rect(x-R*3,y-R*3,R*6,R*3);c.clip();c.beginPath();c.ellipse(x,y,R*1.9,R*.5,-.12,0,TAU);c.strokeStyle='#ffe3b0';c.lineWidth=4*u;c.stroke();c.restore();c.globalAlpha=1}};pl(w*.13,h*.33,17*u,'#ffb46b','#e8894e',1);pl(w*.9,h*.36,14*u,'#76d6d0','#4fb3b4',0);pl(w*.76,h*.5,6*u,'#f59ac0','#d9749f',0)}
 if(i===8){c.save();c.translate(w*.5,H*.5);c.rotate(-.35);for(let k=0;k<300;k++){const a=(r()+r()+r()-1.5)*w*.9,b=(r()+r()+r()-1.5)*H*.28;c.globalAlpha=.05+r()*.1;el(c,a,b,(6+r()*24)*u,(4+r()*12)*u,['#ff9be0','#9b8bff','#7fd6ff','#fff'][k%4])}for(let k=0;k<240;k++){c.globalAlpha=.3+r()*.6;el(c,(r()+r()-1)*w*.8,(r()+r()+r()-1.5)*H*.3,.5+r(),.5+r(),'#fff')}c.restore();c.globalAlpha=1}
 if(i===9){c.strokeStyle='#4fd0e0';c.lineWidth=1;for(let k=0;k<11;k++){c.globalAlpha=.32-k*.026;c.beginPath();for(let q=0;q<=6;q++){const a=q/6*TAU+k*.13,R=(14+k*k*2.6+k*8)*u;c.lineTo(w/2+Math.cos(a)*R*1.35,H*.52+Math.sin(a)*R)}c.stroke()}c.globalAlpha=1;glow(w/2,H*.52,60*u,'#9ff5ff',.28)}
 if(W.day){glow(w*.5,H*.98,190*u,'#fff2b8',.95);el(c,w*.5,H*.95,44*u,44*u,'#ffe07a');for(let k=0;k<7;k++)cloud(w*(k/6),h*(.25+r()*.25),u*(.6+r()*.5),'#ffffffa0')}
 // ground
 const[a,b,d]=W.g;if(i!==3){c.fillStyle=d;hillPath(c,H*.95,12*u,7,i+1);c.fill()}c.fillStyle=b;hillPath(c,H*1.02,9*u,5,i*2+.5);c.fill();
 if(i===0||W.day)for(let k=0;k<7;k++)tree(w*(k/6.2)+r()*18,H*(1+r()*.03),u*(.6+r()*.3),W.day?'#4a9a55':'#24564f','#1d3b3f');if(i===1||i===5)for(let k=0;k<9;k++)pine(r()*w,H*(1.03+r()*.03),u*(.6+r()*.5),i===5?'#3b6a80':'#22406b');
 g=c.createLinearGradient(0,H,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;hillPath(c,H*1.12,6*u,4,i+2);c.fill();
 for(let k=0;k<46;k++){const x=r()*w,y=H*1.16+r()*(h-H*1.16);if(i===6){el(c,x,y,(3+r()*9)*u,(1.5+r()*3)*u,'#8a8da388');continue}if(i===4||i===5){c.globalAlpha=.35;el(c,x,y,(8+r()*16)*u,(2+r()*4)*u,'#fff');c.globalAlpha=1;continue}if(i===3){el(c,x,y,1.3,1,'#a97f5588');continue}if(i>=7&&!W.day){c.globalAlpha=.5;star4(c,x,y,(2+r()*3)*u,['#ffd9a0','#d9c4ff','#7fe7f2'][i-7]);c.globalAlpha=1;continue}P(c,`M${x-3*u} ${y}q${u} ${-4*u} 0 ${-6*u}M${x} ${y}v${-7*u}M${x+3*u} ${y}q${-u} ${-4*u} 0 ${-6*u}`,null,W.day?'#4c9a4e':i===2?'#8a76b8':i===1?'#6d92c0':'#5da37c',1.3*u)}
 // the fence everybody jumps
 const fx=w/2,fy=h*.965,fk=u,fc=i>=6&&!W.day?'#dfe4ff':'#f3e3c8';for(const s of[-1,1]){c.save();c.translate(fx+s*13*fk,fy);box(c,-3.4*fk,-27*fk,6.8*fk,29*fk,2.4*fk,fc,INK,1.8*fk);c.restore()}for(const y of[-22,-12])box(c,fx-21*fk,fy+y*fk,42*fk,5.6*fk,2*fk,fc,INK,1.8*fk)}
// ---------- one small sheep, facing right, feet at 0,0, about 34 wide ----------
function sheepS(c,k,leg,wool='#fff8ec',face='#3a3560',air=0){c.save();c.scale(k,k);c.lineCap='round';c.strokeStyle=face;c.lineWidth=3;for(const[x,s]of[[-8,1],[-3,-1],[5,1],[9,-1]]){const q=air?s*3+3:Math.sin(leg)*s*3;c.beginPath();c.moveTo(x,-8);c.lineTo(x+q,air?-2:0);c.stroke()}c.beginPath();for(let i=0;i<=9;i++){const a=i/9*TAU;c.moveTo(Math.cos(a)*10+6.4,-14+Math.sin(a)*6);c.arc(Math.cos(a)*10,-14+Math.sin(a)*6,6.2,0,TAU)}c.fillStyle=INK;c.lineWidth=2.6;c.strokeStyle=INK;c.stroke();c.fillStyle=wool;c.fill();el(c,0,-14,12,8,wool);el(c,15,-17,6,7,face,.25);el(c,10.5,-20,4,2,face,-.5);el(c,16.6,-18.5,1.3,1.6,'#fff');el(c,17,-18.4,.7,.9,'#111');el(c,11.4,-22.6,4.2,3.4,wool);c.restore()}
// ---------- the twelve helpers, each about 46 across round 0,0 ----------
const HART=[c=>{c.translate(-2,17);sheepS(c,1.25,.6)},
 c=>{P(c,'M-17 6q-8-6-6-14',null,INK,6);P(c,'M-17 6q-8-6-6-14',null,'#2f3350',3);box(c,-17,0,25,13,6,'#2f3350',INK);P(c,'M-14 11v9M-7 11v9M1 11v9M6 11v9',null,INK,6);P(c,'M-14 11v8M-7 11v8M1 11v8M6 11v8',null,'#fff',3);P(c,'M2-14l3-8 6 6zM20-14l-3-8-6 6z','#2f3350',INK);el(c,11,-8,10,10,'#2f3350',0,INK);el(c,11,-4,4,6,'#fff');el(c,14,-3,5,4,'#fff');el(c,7,-10,1.7,2,'#fff');el(c,15,-10,1.7,2,'#fff');el(c,7.4,-9.8,.9,1.2,'#111');el(c,15.4,-9.8,.9,1.2,'#111');el(c,13,-4.6,2.2,1.7,'#111');P(c,'M13-1v3',null,'#ff8fa0',2.4)},
 c=>{P(c,'M-6 12v9M5 12v9',null,INK,7);P(c,'M-6 12v8M5 12v8',null,'#4b5fa0',4);box(c,-12,-4,23,19,7,'#d95f59',INK);P(c,'M-5-3v17M4-3v17',null,'#4b5fa0',4);P(c,'M10 0l8 5',null,INK,7);P(c,'M10 0l8 5',null,'#d95f59',4);el(c,-.5,-12,9,9,'#c98d63',0,INK);P(c,'M-16-16q15-8 31 0q-15 5-31 0z','#e9c46a',INK);P(c,'M-9-17q1-9 9-9t8 9z','#e9c46a',INK);el(c,3,-12,1.2,1.5,INK);el(c,-3,-12,1.2,1.5,INK);P(c,'M-3-7q3 2.4 6 0',null,INK,1.5);P(c,'M18 5v4',null,INK,2);el(c,18,14,8,8,'#ffe58a55');box(c,14.5,9,7,9,2,'#ffe58a',INK,1.6)},
 c=>{P(c,'M-20 20V-3L0-20 20-3V20z','#c9594f',INK);P(c,'M-24-1L0-22 24-1',null,INK,7);P(c,'M-24-1L0-22 24-1',null,'#f1e4cf',3.4);box(c,-9,2,18,18,2,'#4a2f45',INK);for(const[x,y]of[[-4,16],[4,16],[0,11]])el(c,x,y,4.6,4,'#fff8ec');el(c,0,-8,3.6,3.6,'#ffe58a',0,INK,1.6);P(c,'M-15 4v14M15 4v14',null,'#a8443e',2)},
 c=>{el(c,24,6,9,5,'#ffe58a66');box(c,-23,-13,45,26,7,'#5b8def',INK);box(c,-23,3,45,5,0,'#ffd05a');for(const x of[-18,-6,6]){box(c,x,-9,9.5,9,2,'#ffeab0',INK,1.5);el(c,x+4.7,-3,3.4,3,'#fff8ec');el(c,x+4.7,-3.6,1.7,1.9,'#3a3560')}box(c,17,-9,5,11,1,'#ffeab0');for(const x of[-13,12]){el(c,x,14,6,6,INK);el(c,x,14,2.4,2.4,'#d8dcf0')}},
 c=>{P(c,'M4-14L26-22V-4z','#ffe58a77');P(c,'M-4-14L-26-20V-7z','#ffe58a44');P(c,'M-9 21L-6-8H6L9 21z','#fff8ec',INK);P(c,'M-7.6 8H7.6L8.4 15H-8.4zM-6.6-3H6.6L7 2H-7z','#e2645c');box(c,-6,-18,12,10,2,'#ffe58a',INK);P(c,'M-8-18L0-25 8-18z','#e2645c',INK);P(c,'M-14 21q14-6 28 0z','#77809f',INK)},
 c=>{for(const[f,g]of[[INK,2],['#eef2ff',0]])for(const[x,y,r]of[[-15,6,8],[-5,1,11],[8,2,11],[17,7,7],[0,9,10]])el(c,x,y,r+g,r*.86+g,f);el(c,18,-2,5.4,6.4,'#3a3560',.2,INK,1.6);el(c,13,-5,4,2,'#3a3560',-.5);P(c,'M17-2q2 1.6 4 0',null,'#fff',1.5);P(c,'M-10 5q3 2 6 0M0 8q3 2 6 0',null,'#b9c5ec',2)},
 c=>{P(c,'M-7 9L-4 15M7 9L4 15',null,INK,1.6);el(c,0,-6,16,17,'#ff9f6e',0,INK);P(c,'M0-23q-15 17-4 33h8q11-16-4-33z','#ffe0a8');P(c,'M0-23q-5 17-1 33h2q4-16-1-33z','#ff9f6e');el(c,0,-6,16,17,null,0,INK);box(c,-6,14,12,8,2,'#a8703f',INK);el(c,0,13,4.4,3.6,'#fff8ec');el(c,1.4,12.4,2,2.3,'#3a3560')},
 c=>{c.rotate(.5);P(c,'M-5 14q5 16 10 0z','#ffb52e');P(c,'M-2.6 14q2.6 9 5.2 0z','#fff2b0');P(c,'M-7 4l-8 12 9-2zM7 4l8 12-9-2z','#e2645c',INK);P(c,'M0-24q11 10 8 27l-2 11H-6l-2-11q-3-17 8-27z','#f4f6ff',INK);P(c,'M0-24q6 5 7.6 13H-7.6q1.6-8 7.6-13z','#e2645c',INK);el(c,0,-3,5.4,5.4,'#8fd6ff',0,INK);el(c,0,-2,3,2.6,'#fff8ec');el(c,.6,-2.6,1.6,1.8,'#3a3560')},
 c=>{P(c,'M-24 18q24-12 48 0v3h-48z','#a4a8bf',INK);P(c,'M-17 13a13 13 0 0 1 26 0z','#cdeaff',INK);P(c,'M-12 9q2-6 7-7',null,'#fff',2.4);el(c,-4,10,4.4,3.4,'#fff8ec');el(c,-.6,8,2,2.3,'#3a3560');box(c,10,3,9,12,2,'#eef0fa',INK);P(c,'M14 3v-9',null,INK,2);P(c,'M8-14q0 9 10 9z','#ffd05a',INK);el(c,-14,17,3,1.2,'#7f839c')},
 c=>{const R=(a,b)=>{c.beginPath();c.ellipse(0,0,24,7,-.3,a,b);c.strokeStyle=INK;c.lineWidth=7;c.stroke();c.strokeStyle='#ffe0a0';c.lineWidth=3.6;c.stroke()};R(Math.PI,TAU);el(c,0,0,14,14,'#b98af0',0,INK);c.save();c.beginPath();c.arc(0,0,13,0,TAU);c.clip();el(c,-2,-6,16,2.6,'#d3b0ff',-.3);el(c,2,6,16,3,'#9a68d8',-.3);c.restore();R(0,Math.PI);c.save();c.translate(-15,2);sheepS(c,.42,1);c.restore()},
 c=>{for(let a=0;a<2;a++)for(let i=0;i<20;i++){const t=i*.17+a*Math.PI,q=3+i;el(c,Math.cos(t)*q*1.05,Math.sin(t)*q*.72,3.8-i*.12,3.2-i*.1,['#b48cff','#8fb4ff','#ff9be0'][i%3])}el(c,0,0,7,6,'#fff4c9');P(c,'M-3.4-.5q1.4 1.6 2.6 0M1.2-.5q1.4 1.6 2.6 0',null,INK,1.4);el(c,0,2.3,1.2,.9,'#ff8fa0');for(const[x,y]of[[-17,-12],[16,12],[18,-9],[-15,13]])star4(c,x,y,3,'#fff')}];
const helper=(c,i)=>{c.save();HART[i](c);c.restore()};
// ---------- the big one ----------
function bigSheep(c,t,w){const day=w===10,W='#fffaf0',W2='#e6dcef',F='#443e70',br=Math.sin(t*1.7)*.012;c.save();c.scale(1-sq*.5+br*.5,1+sq-br);
 // feet
 for(const s of[-1,1]){box(c,s*27-8,-20,16,20,6,F,INK,3);box(c,s*27-10,-7,20,8,4,'#2c2850')}
 // wool: a ring of curls with a full middle
 const n=15,pts=[];for(let i=0;i<n;i++){const a=i/n*TAU+.1,q=1+Math.sin(t*1.3+i*2)*.012;pts.push([Math.cos(a)*57*q,-65+Math.sin(a)*45*q])}for(const p of pts)el(c,p[0],p[1],20,20,INK);for(const p of pts)el(c,p[0],p[1],17,17,W);el(c,0,-65,62,50,W);
 c.save();c.beginPath();c.ellipse(0,-65,72,60,0,0,TAU);c.clip();for(const[x,y,r]of[[-44,-34,20],[-14,-24,22],[20,-24,22],[48,-36,20]])el(c,x,y+12,r,14,W2);c.restore();
 c.strokeStyle='#d9cde6';c.lineWidth=3;c.lineCap='round';for(const[x,y]of[[-49,-78],[48,-82],[-54,-52],[54,-54],[-34,-98],[35,-99]]){c.beginPath();c.arc(x,y,7,.4,3.4);c.stroke()}
 // face
 const lx=look*3;for(const s of[-1,1]){c.save();c.translate(s*31,-76);c.rotate(s*(.35+Math.sin(t*1.1+s)*.05-sq*.8));el(c,s*11,0,15,8,F,0,INK,3);el(c,s*12,1,9,4,'#ff9fb4');c.restore()}
 P(c,'M-29-78q0-24 29-24t29 24q2 27-10 37-9 7-19 7t-19-7q-12-10-10-37z',F,INK,3.4);el(c,lx*.6,-44,14,9.5,'#6a629c');for(const s of[-1,1])el(c,lx+s*4.5,-46,1.8,2.3,INK);
 for(const s of[-1,1])el(c,s*20+lx*.4,-55,6,4,'#ff9fb466');
 const bl=t%4.3<.13,snooze=sinceTap>9&&!day,boost_=typeof boostT!=='undefined'&&(boostT>0||fastT>0);
 for(const s of[-1,1]){const x=s*13+lx,y=-67;if(sq<-.07||boost_&&!snooze){P(c,`M${x-6} ${y+2}q6-9 12 0`,null,'#fff',3.4)}else if(bl||snooze)P(c,`M${x-6} ${y-1}q6 7 12 0`,null,'#fff',3.4);else{el(c,x,y,7.6,8.6,'#fff');el(c,x+look*2,y+1.4,4.4,5.2,'#17162e');el(c,x+look*2+1.6,y-1,1.7,1.7,'#fff');if(!day){c.save();c.beginPath();c.ellipse(x,y,8.4,9.4,0,0,TAU);c.clip();c.fillStyle='#5a5389';c.fillRect(x-10,y-11,20,sinceTap>5?11:7.5);c.restore()}}}
 if(sq<-.05||day)el(c,lx*.8,-38.6,4.6,4,'#ff8fa0',0,INK,1.6);else P(c,`M${lx*.8-5}-40.5q5 4.5 10 0`,null,INK,2.6);
 // fringe
 for(const[x,y,r]of[[-19,-99,11],[-6,-105,13],[9,-105,13],[21,-98,10]])el(c,x,y,r+2.4,r+2.4,INK);for(const[x,y,r]of[[-19,-99,11],[-6,-105,13],[9,-105,13],[21,-98,10],[0,-97,15]])el(c,x,y,r,r,W);
 // what it wears in each place
 c.save();c.translate(1,-110);
 if(w===0){P(c,'M-23 2Q-14-34 16-31 36-27 40-4 24-18 22 3z','#6f8df2',INK,3);P(c,'M-19-7Q0 0 22-7M-11-21Q4-13 27-22',null,'#ffd05a',4);box(c,-26,-2,51,10,5,'#fff',INK,3);el(c,40,-2,7,7,'#fff',0,INK,3)}
 if(w===1){P(c,'M-24 4a24 23 0 0 1 48 0z','#e2645c',INK,3);P(c,'M-12-14v16M0-19v20M12-14v16',null,'#f7a08f',3);box(c,-27,0,54,9,4,'#ffe0b8',INK,3);el(c,0,-21,8,8,'#ffe0b8',0,INK,3)}
 if(w===2){box(c,-17,-31,34,32,3,'#3a3560',INK,3);box(c,-17,-9,34,7,0,'#ff8fa0');box(c,-28,-2,56,7,3,'#3a3560',INK,3)}
 if(w===3){for(const s of[-1,1])el(c,s*13+lx,43,12,9,'#22244a',0,'#ffd05a',3);P(c,`M${lx-2} 41h4`,null,'#ffd05a',3);P(c,'M-24 4Q-2-10 24 4 12-24 0-24-14-24-24 4z','#ffe29a',INK,3);P(c,'M-19-4Q0-13 19-4',null,'#ff7f6e',5)}
 if(w===4){P(c,'M-7-2v-9M7-2v-9',null,INK,2);el(c,0,-19,21,6,null,0,INK,8);el(c,0,-19,21,6,null,0,'#ffe58a',4)}
 if(w===5){P(c,'M-32 34Q-34-18 0-18T32 34',null,INK,9);P(c,'M-32 34Q-34-18 0-18T32 34',null,'#ff8fa0',4.5);for(const s of[-1,1])el(c,s*32,37,9,12,'#ffd0dc',0,INK,3)}
 if(w===6){c.globalAlpha=.24;el(c,-1,38,47,49,'#bfe4ff');c.globalAlpha=1;el(c,-1,38,47,49,null,0,'#eef4ff',4);P(c,'M-32 12Q-24-3-8-6',null,'#ffffffcc',5)}
 if(w===7){for(const s of[-1,1]){P(c,`M${s*8} 0q${s*2}-14 ${s*12}-22`,null,INK,3);el(c,s*20,-24,6.4,6.4,'#8ff0c0',0,INK,3)}}
 if(w===8){for(let i=0;i<5;i++)star4(c,-26+i*13,-4-Math.sin(i/4*Math.PI)*13,i===2?12:8.6,'#ffe58a')}
 if(w===9||w===10){P(c,'M-24 4L-28-24-13-12 0-30 13-12 28-24 24 4z','#ffd05a',INK,3);for(const[x,y,f]of[[-14,-4,'#ff8fa0'],[0,-6,'#8fd6ff'],[14,-4,'#8ff0c0']])el(c,x,y,3.6,3.6,f,0,INK,1.6)}
 c.restore();c.restore()}
// where each helper stands on the picture (x and y as parts of the stage, size)
const SPOT=[[.1,.93,1],[.89,.92,1],[.79,.81,1.05],[.1,.71,1.25],[.88,.7,1.05],[.24,.645,1.05],[.1,.5,1],[.91,.47,1],[.75,.55,.85],[.2,.8,1],[.27,.545,.8],[.64,.6,.7]];
const bigAt=()=>[V.w/2,V.h*.905,V.u*(V.h/V.w>1.15?1.3:1.17)];
function float(x,y,t,col='#fff',k=1){words.push({x,y,t,col,k,l:1});if(words.length>26)words.shift()}
function puff(x,y,n,col='#fffaf0',v=1){if(calm)n=Math.min(n,3);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=(30+Math.random()*90)*v;parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-50*v,r:2+Math.random()*4.5,l:1,d:.7+Math.random()*.5,c:Array.isArray(col)?col[i%col.length]:col})}if(parts.length>240)parts.splice(0,parts.length-240)}
const JW=['#fff8ec','#fff8ec','#fff8ec','#ffe1ea','#dff0ff','#fff0c4','#e6dcff'];
function addJump(gold){if(jump.length<(calm?4:12))jump.push({p:0,v:.62+Math.random()*.16,c:gold?'#ffd05a':JW[Math.random()*JW.length|0]})}
function render(t,dt,S,r){const c=ctx,w=V.w,h=V.h,u=V.u,W=WORLD[wI];if(bgI!==wI)paintBg(wI);c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.setTransform(DPR,0,0,DPR,0,0);
 // the sheep in the stars
 const lit=Math.min(ZEROS,S.z);c.lineCap='round';const on_=LINES.map(l=>l.map(()=>0));for(let i=0;i<lit;i++){const[a,b]=ORDER[i];on_[a][b]=i===lit-1?2:1}
 c.strokeStyle=W.day?'#ffffff':'#cfe2ff';c.lineWidth=1.3*u;c.globalAlpha=W.day?.8:.45;c.beginPath();sky.forEach((l,i)=>l.forEach((p,j)=>{const q=l[(j+1)%l.length],o=on_[i][(j+1)%l.length];if(on_[i][j]&&o&&l.length>1&&(j+1<l.length||i<2)){c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}}));c.stroke();
 sky.forEach((l,i)=>l.forEach((p,j)=>{const o=on_[i][j];if(!o){c.globalAlpha=W.day?.5:.3;el(c,p[0],p[1],1.1*u,1.1*u,'#fff');return}const tw=.75+.25*Math.sin(t*2.2+i*3+j*1.7);c.globalAlpha=.2;el(c,p[0],p[1],4.6*u,4.6*u,'#ffe9a8');c.globalAlpha=1;star4(c,p[0],p[1],(o===2?6+Math.sin(t*4)*1.6:3.6*tw+.6)*u,o===2?'#ffe07a':'#fffbe6')}));c.globalAlpha=1;
 // helpers
 for(let i=HELP.length-1;i>=0;i--)if(S.h[i]){const[x,y,k]=SPOT[i],fly=i>5&&i!==9;c.save();c.translate(x*w+(fly?Math.sin(t*.5+i)*4*u:0),(y*h-20*u)+(fly?Math.sin(t*1.1+i*2)*4*u:i<3?-Math.abs(Math.sin(t*3+i))*2.4*u:0));c.scale(u*k,u*k);if(!fly&&i!==3)el(c,0,22,20,4,'#00000030');if(x>.6&&i!==4)c.scale(-1,1);helper(c,i);c.restore()}
 // big sheep
 const[bx,by,bk]=bigAt();sqv+=(-sq*190-sqv*11)*dt;sq=Math.max(-.15,Math.min(.1,sq+sqv*dt));look*=Math.exp(-dt*1.2);if(boostT>0||fastT>0){c.save();c.translate(bx,by-65*bk);for(let i=0;i<12;i++){c.rotate(TAU/12);c.globalAlpha=.13;P(c,`M0 0L-24 -190L24 -190Z`,'#ffe58a')}c.restore();c.globalAlpha=1}
 el(c,bx,by,64*bk,9*bk,'#00000033');c.save();c.translate(bx,by);c.scale(bk,bk);bigSheep(c,t,wI);c.restore();
 if(sinceTap>9&&!W.day){c.font=`900 ${20*u}px Nunito,Trebuchet MS,Verdana,sans-serif`;c.textAlign='left';for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;c.globalAlpha=Math.sin(q*Math.PI)*.9;c.fillStyle='#fff';c.fillText('z',bx+(48+q*30)*bk,by-(112+q*42)*bk)}c.globalAlpha=1}
 // over the fence they go
 for(const j of jump){j.p+=j.v*dt;const x=-30*u+(w+60*u)*j.p,d=(x-w/2)/(62*u),a=Math.abs(d)<1?1-d*d:0;c.save();c.translate(x,h*.972-a*44*u);if(a)c.rotate(d*.45);sheepS(c,.98*u,j.p*70,j.c,'#3a3560',a>0);c.restore()}jump=jump.filter(j=>j.p<1);
 // golden sheep
 if(goldS){const g=goldS,[x,y]=goldAt(g,t);c.save();c.translate(x,y);const q=c.createRadialGradient(0,0,0,0,0,46*u);q.addColorStop(0,'#ffe58ac0');q.addColorStop(1,'#ffe58a00');c.fillStyle=q;c.fillRect(-46*u,-46*u,92*u,92*u);c.scale(u*1.25,u*1.25);const f=Math.sin(t*12)*.5;for(const s of[-1,1]){c.save();c.translate(s*2-2,-4);c.rotate(s*(.5+f*s*.6)-.3);P(c,'M0 0q-4-20-20-22 4 6 2 9-8 0-8 3 4 4 10 5-4 2-4 5 8 4 20 0z','#fff',INK,1.8);c.restore()}c.translate(0,14);sheepS(c,1,t*10,'#ffd05a','#7a4a1c',1);c.restore();if(Math.random()<dt*14)parts.push({x:x-14*u,y,vx:-20,vy:20,r:2.4,l:1,d:.8,c:'#ffe58a'})}
 for(const p of parts){p.l-=dt/p.d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=110*dt;p.vx*=.985;c.globalAlpha=Math.max(0,p.l);el(c,p.x,p.y,p.r*u,p.r*u,p.c)}parts=parts.filter(p=>p.l>0);
 c.textAlign='center';c.lineJoin='round';for(const f of words){f.l-=dt/1.1;f.y-=44*dt;c.globalAlpha=Math.max(0,Math.min(1,f.l*2));c.font=`900 ${19*f.k*u}px Nunito,Trebuchet MS,Verdana,sans-serif`;c.strokeStyle=INK;c.lineWidth=5*u;c.strokeText(f.t,f.x,f.y);c.fillStyle=f.col;c.fillText(f.t,f.x,f.y)}words=words.filter(f=>f.l>0);c.globalAlpha=1;
 if(flashA>0){c.globalAlpha=flashA*.5;c.fillStyle='#fff3c9';c.fillRect(0,0,w,h);c.globalAlpha=1;flashA-=dt*1.3}}
let flashA=0,boostT=0,fastT=0;
const goldAt=(g,t)=>[g.d>0?V.w*(g.p*1.2-.1):V.w*(1.1-g.p*1.2),V.h*(.42+.09*Math.sin(g.p*9+g.o))];

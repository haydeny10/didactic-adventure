// The store cover, 960x720: node cover.js, writes cover.png. Wide screens only show y 85 to 635, so keep the name and faces inside that. Drawn just for the store: Sir Smarty-Pants looks over the end of the counter at one small mouse with the cheese.
const {chromium}=require('playwright'),fs=require('fs'),I='#3a2536';
const font=fs.readFileSync(__dirname+'/../../colouring-book/fredoka.ttf').toString('base64');
const el=(x,y,rx,ry,f,w=0,s=I)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${w?`stroke="${s}" stroke-width="${w}"`:''}/>`;
const pa=(d,f='none',w=0,s=I,x='')=>`<path d="${d}" fill="${f}" ${w?`stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''} ${x}/>`;
// tiled floor running away from us
let floor='';const H=446,V=[480,230],B=720,rowY=[446,466,492,526,570,628,720];
const at=(u,y)=>V[0]+(u-V[0])*(y-V[1])/(B-V[1]);
for(let r=0;r<6;r++)for(let c=-9;c<9;c++){const u=480+c*150,a=rowY[r],b=rowY[r+1];floor+=`<path d="M${at(u,a)} ${a}L${at(u+150,a)} ${a}L${at(u+150,b)} ${b}L${at(u,b)} ${b}z" fill="${(r+c)&1?'#f6dfbd':'#e3b98c'}"/>`;}
const cat=`<g transform="translate(480 446) scale(.74) translate(-480 -446)">
${pa('M250 470C236 330 300 262 480 262C660 262 724 330 710 470z','#8f9aa8',9)}
${pa('M300 300L292 186Q296 170 312 180L396 244M660 300L668 186Q664 170 648 180L564 244','#8f9aa8',9)}
${pa('M316 262L312 208L360 246zM644 262L648 208L600 246z','#e8a3a6')}
${el(480,352,204,140,'#8f9aa8',9)}
${pa('M306 262C330 236 400 222 480 222C560 222 630 236 654 262C620 236 560 226 480 226C400 226 340 236 306 262z','#8f9aa8')}
${pa('M296 372l46 8M292 404l46 0M664 372l-46 8M668 404l-46 0','none',9,'#6d7886')}
${el(480,412,92,60,'#f3f4f6')}
<g transform="rotate(-7 480 230)">${pa('M398 226L390 164Q480 146 570 164L562 226z',I)}${pa('M396 206L394 176Q480 190 566 176L564 206Q480 220 396 206z','#d9501e')}${el(480,226,134,23,I)}${pa('M362 220Q420 238 470 238','none',5,'#6a4c63')}</g>
${el(396,340,36,33,'#fff',7)}${el(560,336,36,33,'#fff',7)}
${pa('M352 318Q396 298 436 324L436 300L350 296zM522 318Q560 294 604 312L606 288L520 296z','#8f9aa8')}
${pa('M350 320Q396 300 438 332M520 324Q560 296 606 312','none',11)}
${el(404,352,15,18,I)}${el(552,348,15,18,I)}${el(409,346,5,6,'#fff')}${el(557,342,5,6,'#fff')}
<circle cx="560" cy="338" r="54" fill="#fff" fill-opacity=".16" stroke="#7a4707" stroke-width="19"/><circle cx="560" cy="338" r="54" fill="none" stroke="#ffb52e" stroke-width="11"/>${pa('M528 312q12-16 32-18','none',7,'#fff')}${pa('M612 352C660 380 640 440 668 470','none',5,'#ffb52e')}
${pa('M460 386h40L480 404z','#d9767a',6)}${pa('M480 406Q462 442 424 428M480 406Q504 446 556 416','none',8)}
${pa('M384 400L252 384M384 418L250 428M576 400L708 384M576 418L710 428','none',5)}
</g>`;
const paw=x=>`<g>${pa(`M${x-52} 470C${x-60} 424 ${x+60} 424 ${x+52} 470C${x+50} 492 ${x-50} 492 ${x-52} 470z`,'#eef0f3',8)}${pa(`M${x-18} 482v-20M${x+18} 482v-20`,'none',6)}</g>`;
const shadow=(x,y,r)=>el(x,y,r,r*.28,'rgba(40,20,30,.32)');
const vac=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${shadow(0,30,92)}${pa('M-80 -4V20C-80 60 80 60 80 20V-4z','#343c49',7)}${el(0,-6,80,38,'#566376',7)}${el(0,-10,52,22,'#738299')}${el(0,-14,13,6,'#ff5b3d',3)}${el(-26,24,14,15,'#fff',4)}${el(22,24,14,15,'#fff',4)}${el(-22,26,6,8,I)}${el(26,26,6,8,I)}${pa('M-46 4L-14 16M42 4L10 16','none',8)}</g>`;
const beetle=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${shadow(0,36,78)}${pa('M-50 20l-22 22M-20 30l-8 22M24 30l10 22M52 18l24 20','none',9)}${pa('M-70 26C-74 -46 74 -46 70 26C60 44 -60 44 -70 26z','#d9382c',7)}${pa('M0 -28C6 -10 6 10 0 30','none',5)}${pa('M-44 -12q10-12 26-14','none',7,'#ff8a72')}${pa('M0 -30v-18','none',8)}${el(-17,-60,15,12,'#ffd968',6)}${el(17,-60,15,12,'#ffd968',6)}${el(-32,12,14,15,'#fff',4)}${el(4,12,14,15,'#fff',4)}${el(-36,15,6,8,I)}${el(0,15,6,8,I)}${pa('M-54 -8L-22 4M24 -8L-6 4','none',8)}</g>`;
const mouse=`<g transform="translate(452 622)">${shadow(6,62,112)}
${pa('M-78 30C-140 60 -150 -10 -196 26','none',17)}${pa('M-78 30C-140 60 -150 -10 -196 26','none',9,'#f2a5a8')}
${pa('M-52 46L-86 68M36 52L74 66','none',24)}${pa('M-52 46L-86 68M36 52L74 66','none',13,'#f2a5a8')}
${pa('M-92 22C-94 -36 -30 -58 24 -40C62 -26 66 34 30 52C-10 68 -88 66 -92 22z','#fdf6f0',8)}
${el(4,-78,31,33,'#fdf6f0',8)}${el(6,-76,17,19,'#f2a5a8')}
${pa('M4 -14C-4 -62 40 -84 78 -66C108 -52 134 -26 134 -10C132 14 60 34 28 22C14 16 6 4 4 -14z','#fdf6f0',8)}
${el(52,-82,30,32,'#fdf6f0',8)}${el(54,-80,16,18,'#f2a5a8')}
${pa('M2 -20C6 10 28 30 62 26L58 46C20 50 -14 24 -20 -14z','#d9382c',6)}${pa('M-14 4C-34 -6 -52 14 -78 -8L-74 22C-52 38 -34 20 -8 26z','#d9382c',6)}
${el(82,-36,14,17,'#fff',4)}${el(87,-34,7,10,I)}${el(89,-38,3,4,'#fff')}${pa('M66 -60L92 -58','none',6)}${el(134,-12,11,10,'#e5676d',5)}${pa('M104 8Q92 18 82 10','none',5)}
${el(60,-8,10,6,'#f8c9c6')}
</g>`;
const cheese=`<g transform="translate(520 640) rotate(-9)">${pa('M-6 0L92 -52Q132 -34 132 0V48H-6z','#ffb52e',8,'#7a4707')}${pa('M-6 0L92 -52Q132 -34 132 0z','#ffe07a',8,'#7a4707')}${el(26,26,12,10,'#cf8112')}${el(92,22,15,12,'#cf8112')}${el(84,-20,11,6,'#e9a92c')}</g>${pa('M500 648Q520 632 536 650','none',22)}${pa('M500 648Q520 632 536 650','none',12,'#f2a5a8')}`;
const word=(t,y,s,f,len)=>[['#1d1020',s*.27,8],['#fff7e6',0,0]].map(([c,w,d])=>`<text x="480" y="${y+d}" text-anchor="middle" font-size="${s}" textLength="${len}" fill="${w?c:f}" ${w?`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`:''}>${t}</text>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720"><defs>
<radialGradient id="n" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#6a4a8c"/><stop offset=".55" stop-color="#3c2857"/><stop offset="1" stop-color="#21142f"/></radialGradient>
<radialGradient id="l" gradientUnits="userSpaceOnUse" cx="490" cy="630" r="560"><stop offset="0" stop-color="#fff2c0" stop-opacity=".45"/><stop offset=".4" stop-color="#fff2c0" stop-opacity="0"/><stop offset="1" stop-color="#21142f" stop-opacity=".72"/></radialGradient>
<linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffb52e"/></linearGradient></defs>
<rect width="960" height="720" fill="url(#n)"/>
<g opacity=".9">${pa('M48 236h150v176h-150z','#8fb6e8',10,'#21142f')}${el(150,290,26,26,'#fff6cf')}${pa('M123 236v176M48 322h150','none',8,'#21142f')}</g>
<g>${pa('M746 262h196','none',10,'#21142f')}${pa('M786 266v32M856 266v30M920 266v26','none',6,'#21142f')}${el(786,340,34,42,'#d9803f',7)}${el(786,340,20,27,'#eda263')}${pa('M830 296h52v40q-26 22-52 0z','#7fa0b8',7)}${pa('M912 292h16v44h12v44h-40v-44h12z','#c9d5dc',6)}</g>
${[0,1,2,3,4].map(i=>`<rect x="${i*196-10}" y="-14" width="188" height="72" rx="10" fill="#5b3d7a" stroke="#21142f" stroke-width="8"/><rect x="${i*196+12}" y="-14" width="144" height="50" rx="7" fill="#6b4a8e"/><circle cx="${i*196+84}" cy="47" r="7" fill="#ffb52e" stroke="#21142f" stroke-width="4"/>`).join('')}
${cat}${floor}<rect y="440" width="960" height="12" fill="${I}" opacity=".55"/>${paw(362)}${paw(600)}
${vac(150,560,1.12)}${beetle(806,566,1.2)}
<rect y="446" width="960" height="274" fill="url(#l)"/>
<g transform="translate(480 600) scale(.86) translate(-480 -640)">${mouse}${cheese}</g>
<g font-family="Fred" font-weight="700">${word('IMPOSSIBLE',166,102,'#fff7e6',740)}</g>
<g font-family="Fred" font-weight="700">${word('CROSSING',228,62,'url(#y)',390)}</g></svg>`;
// node cover.js cat file.svg : only the cat and its paws, for the reels
if(process.argv[2]==='cat')fs.writeFileSync(process.argv[3],`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="660" viewBox="270 216 420 330">${cat}${paw(362)}${paw(600)}</svg>`);else (async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:960,height:720}});await p.setContent(`<style>@font-face{font-family:Fred;src:url(data:font/ttf;base64,${font});font-weight:300 700}body{margin:0}svg{display:block}</style>${svg}`);await p.evaluate(()=>document.fonts.load('700 40px Fred'));await p.waitForTimeout(150);await p.screenshot({path:__dirname+'/cover.png'});await b.close()})();

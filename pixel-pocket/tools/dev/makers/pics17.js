// draws the batch 17 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('soggy-socks','sock(4,0,-4,0,2.4,-.12)','sockheart',90,110);
await shot('soggy-socks','sock(2,1,-4,0,2.4,.1)','sockspot',90,110);
await shot('soggy-socks','sock(3,2,-4,0,2.4,.1)','sockzig',90,110);
await shot('soggy-socks','sock(6,4,-4,0,2.4,.1)','sockstar',90,110);
await shot('dragon-draughts','piece(3,0,14,3.6,0)','bluedragon',120,120);
await shot('dragon-draughts','piece(4,0,14,3.6,1)','reddragon',120,120);
await shot('dragon-draughts','piece(1,0,0,3)','blueegg',70,80);
await shot('dragon-draughts','piece(2,0,0,3)','redegg',70,80);
for(const [c,i] of [['W',0],['O',1],['R',2],['D',3]])await shot('word-meadow',`F.box(-26,-26,52,52,INK[${i}],K,"#ffffff90");PP.text("${c}",2,-15,{a:"c",s:4.2,c:"#2a2a44"})`,'word'+c.toLowerCase(),60,60);
await shot('critter-cue','x.lineWidth=3;[[0,2,1,0],[-1,1,2,0],[1,1,1,0],[-2,0,2,0],[0,0,3,9],[2,0,1,0]].forEach(([a,b,k,n])=>orb({k,n,a:0},a*17,-20+b*29,2.6))','poolrack',120,120);
await shot('critter-cue','orb({k:0,a:0},0,0,3)','whiteball',50,50);
await b.close()})()

// draws the batch 11 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('buttercup-dairy','side=0;cowA(-8,8,0,["#fffaf0","#3a3448"],0,0)','bcow',190,150);
await shot('star-strider','x.scale(4.6,4.6);hero(0,5,-1.571+.25,0,0,1,0,true)','strider',110,130);
await shot('star-strider','wd=0;L=0;x.scale(1.5,1.5);world({r:46,c:0},0,0,1)','planeta',170,170);
await shot('star-strider','wd=1;L=0;world({r:34,c:0},0,0,2)','planetb',90,90);
await shot('star-strider','x.scale(1.8,1.8);ship(0,10,-1.571+.3,0,0)','rockety',70,90);
await shot('hocus-hats','wd=0;x.scale(2.5,2.5);hat({x:0,y:18,z:0,up:1,r:0,w:0},0)','hathop',150,170);
await shot('hocus-hats','wd=0;x.scale(1.7,1.7);hat({x:0,y:16,z:0,up:0,r:-1,w:0},0)','hatshut',90,80);
await shot('quack-quest','x.scale(3.2,3.2);duck(-2,10,1,0,0,0,1)','mumduck',110,120);
await shot('quack-quest','x.scale(3.6,3.6);duck(0,5,1,0,0,0,0,0)','ducklet',70,60);
await b.close()})()

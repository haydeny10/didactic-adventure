// draws the batch 14 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('splashy-seals','ball(0,0,0,40,.4)','beachball',90,90);
await shot('splashy-seals','ball(4,0,0,30,.2)','starball',70,70);
await shot('merry-mall','mall(8,0,66,1.75,1)','bigmall',150,190);
await shot('merry-mall','mall(0,0,34,2.3,0)','cornershop',60,80);
await shot('noon-and-moon','sky=1;face=1;wob=0;owl(0,6,1,4.2)','owlday',100,120);
await shot('noon-and-moon',"const f=1,A=f?'#ffc83a':'#4a7af0',B=f?'#fff0a0':'#a8c8ff';F.box(-26,-26,52,52,A,K,B);x.fillStyle=f?'#fff4b0':'#e8f0ff';x.beginPath();x.arc(0,0,f?11:14,0,7);x.fill();if(f)for(let i=0;i<8;i++){const w=i*.785;F.ln(Math.cos(w)*14,Math.sin(w)*14,Math.cos(w)*20,Math.sin(w)*20,'#fff4b0',3)}else{x.fillStyle=A;x.beginPath();x.arc(7,-4,12,0,7);x.fill()}",'sunblock',60,60);
await shot('noon-and-moon',"const f=0,A=f?'#ffc83a':'#4a7af0',B=f?'#fff0a0':'#a8c8ff';F.box(-26,-26,52,52,A,K,B);x.fillStyle=f?'#fff4b0':'#e8f0ff';x.beginPath();x.arc(0,0,f?11:14,0,7);x.fill();if(f)for(let i=0;i<8;i++){const w=i*.785;F.ln(Math.cos(w)*14,Math.sin(w)*14,Math.cos(w)*20,Math.sin(w)*20,'#fff4b0',3)}else{x.fillStyle=A;x.beginPath();x.arc(7,-4,12,0,7);x.fill()}",'moonblock',60,60);
await shot('flag-dash','pole(-16,44,1,.4,2.6)','redflag',70,120);
await shot('flag-dash','pole(-16,44,0,.4,2.6)','blueflag',70,120);
await b.close()})()

// draws the batch 16 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('dough-re-mi','biscuit(0,0,0,26,.6,0)','bisc0',80,80);
await shot('dough-re-mi','biscuit(1,0,0,26,.6,0)','bisc1',80,80);
await shot('dough-re-mi','biscuit(2,0,0,26,.6,0)','bisc2',80,80);
await shot('dough-re-mi','biscuit(3,0,0,26,.6,0)','bisc3',80,80);
await shot('dough-re-mi','biscuit(4,0,0,26,.6,0)','bisc4',80,80);
await shot('dough-re-mi','biscuit(5,0,0,26,.6,0)','bisc5',80,80);
await shot('paint-pot-town','x.scale(1.5,1.5);pot(0,0,2,0)','potred',70,58);
await shot('paint-pot-town','x.scale(1.5,1.5);pot(2,0,2,0)','potblue',70,58);
await shot('paint-pot-town','house(0,0,40,1.6,"#f07ac0")','housepink',130,130);
await shot('paint-pot-town','house(1,0,40,1.3,"#ffd23f")','houseyellow',130,130);
await shot('wobble-zoo','x.scale(1.2,1.2);F.tri([[-20,46],[0,2],[20,46]],"#c8504a");x.save();x.rotate(.16);F.box(-76,-4,152,7,"#c88a4a",K);animal(9,56,-6,1.5,"idle",0,0,false);animal(1,-60,-6,1.5,"idle",0,0,false);animal(3,-30,-6,1.4,"idle",0,0,false);x.restore();F.oe(0,1,5,5,"#ffd23f")','seesaw',230,170);
await shot('sevens-street','house(6,0,30,2.4)','cardh1',70,110);
await shot('sevens-street','house(6+13,0,30,2.4)','cardh2',70,110);
await shot('sevens-street','house(6+26,0,30,2.4)','cardh3',70,110);
await shot('sevens-street','house(12+39,0,30,2.4)','cardh4',70,110);
await b.close()})()

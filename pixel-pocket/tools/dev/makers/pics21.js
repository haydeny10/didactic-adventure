// draws the batch 21 and 22 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot("ring-rescue","ring(0,0,4)","lifebelt",110,86);
await shot("speedy-paws","[[5,-.34,-46,8],[19,-.02,0,-2],[33,.3,46,8]].forEach(([c,r,X,Y])=>{x.save();x.translate(X,Y);x.rotate(r);card(c,0,0,1.7);x.restore()})","cardfan",190,130);
await shot("marching-mice","rat(-34,0,0,0,.1,2.6);rat(36,0,0,1,.3,2.6)","twomice",150,50);
await shot("marching-mice","arrow(0,0,0,2.6)","arrowsign",64,64);
await shot("memory-marsh","stone(0,0,34,'#8ad8b0','#e8fff4');ART.glow&&0","glowstone",90,64);
await shot("stamp-street","F.box(-44,-6,88,64,'#f4e2b4',K,'#fff8e0');PP.rect(-43,22,86,2,'#c8a868');SPR.put(x,'giftred',-20,28,1);F.ring(20,28,20,'#d8283a',3.6);F.ring(20,28,14,'#d8283a',2);SPR.put(x,'starfull',20,28,.42);F.oe(20,-52,15,12,'#c84a3a');F.el(15,-56,5,4,'#ff9a8a');F.box(14,-42,12,12,'#8a5a34',K);F.box(0,-32,40,12,'#c84a3a',K,'#ff8a7a')","stampedmail",96,130);
await b.close()})()

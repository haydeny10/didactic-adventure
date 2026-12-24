// draws the batch 13 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('piggy-shake','pig(1,-4,8,2.1,{r:-.12})','bigpig',250,190);
await shot('piggy-shake','for(const [a,b,r] of [[-26,14,.3],[4,-20,-.4],[30,18,.1]]){x.save();x.translate(a,b);x.rotate(r);x.fillStyle=K;x.beginPath();x.ellipse(0,0,19,21,0,0,7);x.fill();x.fillStyle="#ffc22b";x.beginPath();x.ellipse(0,0,16.4,18.4,0,0,7);x.fill();x.fillStyle="#fff0a0";x.beginPath();x.ellipse(-2,-3,10,11,0,0,7);x.fill();x.fillStyle="#ffc22b";x.beginPath();x.ellipse(0,0,8.6,10,0,0,7);x.fill();x.restore()}','coinsfly',110,90);
await shot('fizz-fountain','glass(-10,76,1.45,[["#ff5a5a",.32],["#ffe04a",.64],["#4ab0ff",.92]],1,{done:1})','fizzglass',130,220);
await shot('fizz-fountain','glass(0,44,.8,[["#8ae04a",.32],["#e0ffa0",.6],["#3ab86a",.92]],1,{done:1})','fizzgreen',80,130);
await shot('pillow-fort','pil(0,0,92,58,"#ffffff",-.35);x.fillStyle="#8ad4ff";for(const [a,b] of [[-20,4],[6,-12],[22,10],[-2,14]]){x.beginPath();x.arc(a,b,4,0,7);x.fill()}','pillowart',130,110);
await shot('pillow-fort','pil(0,24,96,40,"#ff8a9a",.04);pil(-4,-8,88,38,"#ffd23f",-.05);pil(4,-38,78,34,"#8ad4ff",.06)','pillowpile',120,140);
await shot('letter-ladder','F.box(-26,-28,52,56,"#ffe9a0",K,"#ffffff");x.fillStyle="#4a2a6a";PP.text("C",1.6,-16,{a:"c",s:4.4,c:"#4a2a6a"})','tilec',62,66);
await shot('letter-ladder','F.box(-26,-28,52,56,"#a8f0b0",K,"#ffffff");x.fillStyle="#4a2a6a";PP.text("A",1.6,-16,{a:"c",s:4.4,c:"#4a2a6a"})','tilea',62,66);
await shot('letter-ladder','F.box(-26,-28,52,56,"#ffc0d8",K,"#ffffff");x.fillStyle="#4a2a6a";PP.text("T",1.6,-16,{a:"c",s:4.4,c:"#4a2a6a"})','tilet',62,66);
await b.close()})()

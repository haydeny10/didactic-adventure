// draws the batch 15 cover pictures into tools/dev/pics (run from pixel-pocket)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
const shot=async(id,js,out,w,h)=>{await p.goto('file://'+process.cwd()+'/site/games/'+id+'/index.html');await p.waitForTimeout(500);const d=await p.evaluate(([js,w,h])=>{PP.loop=()=>{};ART.glow=()=>{};const x=PP.x,fl=x.fill.bind(x);x.fill=()=>{if(!/rgba\(0, 0, 0, 0.(2|18)/.test(x.fillStyle))fl()};const cv=x.canvas,W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(3,0,0,3,0,0);x.translate(w/2,h/2);eval(js);const o=document.createElement('canvas');o.width=w*3;o.height=h*3;o.getContext('2d').drawImage(cv,0,0,w*3,h*3,0,0,w*3,h*3);return o.toDataURL()},[js,w,h]);fs.writeFileSync('tools/dev/pics/'+out+'.png',Buffer.from(d.split(',')[1],'base64'))};
await shot('glow-jellies','jelly(0,0,-14,30,0)','moonjelly',90,130);
await shot('glow-jellies','jelly(3,0,-14,30,1)','pinkjelly',90,130);
await shot('glow-jellies','jelly(4,0,-14,30,2)','lemonjelly',90,130);
await shot('cosmic-radio','alien(1,0,4,34,1)','pinkalien',110,130);
await shot('cosmic-radio','rad(1,0,6,3.2)','cherryradio',90,90);
await shot('cosmic-radio','alien(0,0,8,30,1)','greenalien',90,120);
await shot('tilty-turtles','wob=0;turtle(0,0,40,0,0,0,0)','greenturtle',120,110);
await shot('tilty-turtles','turtle(0,0,32,1,1,0,0)','orangeturtle',100,90);
await shot('tilty-turtles','turtle(0,0,32,2,3,0,0)','purpleturtle',100,90);
await shot('disc-grove','wd=0;shk=0;st="aim";x.scale(2.6,2.6);basket(0,14,0)','chainbasket',100,150);
await shot('disc-grove','disc(0,0,26,.3,0)','redisc',70,60);
await shot('mancala-safari','x.scale(1.5,1.5);F.box(-60,-24,120,48,"#7a4224",K);F.box(-58,-24,116,43,"#a8643a",K,"#c88454");for(let i=0;i<4;i++)for(const q of [0,1]){const X=-42+i*28,Y=-14+q*22;F.oe(X,Y,12,9,"#7a4224");F.el(X,Y,10.6,7.8,"#5c2e18");seeds(i+q*5,2+(i*3+q*2)%4,X,Y,7,5)}','seedboard',200,90);
await b.close()})()

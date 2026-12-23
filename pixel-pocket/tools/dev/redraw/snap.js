// node snap.js plan.json out.png cols  | plan: [[id,w,h,[[js,ms]...]]...]
const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process');(async()=>{const P=JSON.parse(fs.readFileSync(process.argv[2])),b=await chromium.launch(),F=[];for(const [id,w,h,st] of P){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(id,'ERR',e.message,(e.stack||'').slice(0,250)));await p.goto('file:///home/claude/didactic-adventure/pixel-pocket/site/games/'+id+'/index.html');await p.waitForTimeout(900);let n=0;for(const [js,ms] of [['0',10],...st]){try{await p.evaluate(x=>{(0,eval)(x)},js)}catch(e){console.log(id,n,e.message.slice(0,200))}await p.waitForTimeout(ms);const f=`/tmp/q/${id}-${n++}.png`;await p.screenshot({path:f});F.push(f)}await p.close()}await b.close();cp.execFileSync('python3',['-c',`
import sys
from PIL import Image
o,c,*F=sys.argv[1:];c=int(c);I=[Image.open(f).convert('RGB') for f in F];h=max(int(480*i.height/i.width) for i in I);h=min(h,480)
s=Image.new('RGB',(c*484,-(-len(I)//c)*(h+4)))
for k,i in enumerate(I):
  i.thumbnail((480,h));s.paste(i,(k%c*484,k//c*(h+4)))
s.save(o)`,process.argv[3],process.argv[4]||'4',...F])})()

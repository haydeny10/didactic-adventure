const {chromium}=require('/opt/npm-tools/node_modules/playwright'),fs=require('fs'),O='/home/claude/didactic-adventure/pixel-pocket/originals/';
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent('<body></body>');for(const f of ['sprites.js','sprites2.js','sprites3.js'])await p.addScriptTag({content:fs.readFileSync(O+f,'utf8')});
const r=await p.evaluate(fs.readFileSync(__dirname+'/bake.js','utf8'));if(r.miss.length)console.log('MISSING',r.miss.join(' '));
const goals=fs.existsSync(__dirname+'/goals.json')?fs.readFileSync(__dirname+'/goals.json','utf8'):JSON.stringify(Array.from({length:20},(_,i)=>Math.round(300*2.15**i)));
const f64=()=>fs.readFileSync(__dirname+'/font2/package/files/jersey-10-latin-400-normal.woff2').toString('base64');
let h=fs.readFileSync(__dirname+'/game.src.html','utf8');for(const [k,v] of [['RIGS',fs.readFileSync(__dirname+'/rigs.js','utf8').trim()],['F400',f64(400)],['SHEET',r.png.split(',')[1]],['ATLAS',JSON.stringify(r.at)],['GOALS',goals.trim()]])h=h.split('@@'+k+'@@').join(v);
fs.writeFileSync(__dirname+'/Fernwood_Carbon_Canopy.html',h);fs.writeFileSync(__dirname+'/sheet.png',Buffer.from(r.png.split(',')[1],'base64'));console.log('built',h.length,'pictures',Object.keys(r.at).length,r.w+'x'+r.h);await b.close()})()

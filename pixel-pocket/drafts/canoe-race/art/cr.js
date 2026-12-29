const fs=require('fs'),t=require('./toy'),M=require('./m_isle'),{Worker,isMainThread,workerData}=require('worker_threads');
const src=fs.readFileSync('./m_isle.js','utf8');
if(!/M\.race4/.test(src)){fs.writeFileSync('./m_isle.js',src.replace("M.race3 = racer(","M.race4 = racer('#f0a030', '#fff0d0'); M.race3 = racer("))}
const J={race1:[4,.42],race2:[4,.42],race3:[4,.42],race4:[4,.42],koko:[4],palm1:[3],palm2:[3],hut1:[3],hut2:[3],rock1:[3],rock2:[3],buoy:[4],turtle0:[3.4],turtle1:[3.4],totem1:[3],seastack:[3],torch:[3],crate:[3],great1:[2.4],fern:[3],bigleaf:[3],drum:[3]};
if(isMainThread){const q=Object.keys(J);let i=0;const go=()=>{if(i>=q.length)return;const n=q[i++];new Worker(__filename,{workerData:n}).on('exit',go).on('error',e=>console.log('BAD',n,e.message))};go();go();go()}
else{const n=workerData,M2=require('./m_isle'),m=M2[n]();const o=t.render({...m,...(J[n][1]!==undefined?{yaw:J[n][1]}:{}),k:J[n][0]});fs.writeFileSync('out/'+n+'.rgba',o.d);fs.writeFileSync('out/'+n+'.json',JSON.stringify([o.w,o.h,o.ax,o.ay,J[n][0]]))}

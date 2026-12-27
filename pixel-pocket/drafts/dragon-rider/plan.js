/* node plan.js: how big each city is, and how it falls to a plain attacker */
const fs=require('fs');const vm=require('vm');const M={};for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];
const src='const {abs,cos,sin,min,max,floor,atan2,hypot,sqrt,PI}=Math,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,H3=s=>[0,0,0],c3=()=>[0,0,0];'+['land.js','phys.js','isles.js','city.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8').replace(/if \(typeof module[^\n]*/,'')).join('\n')+`
for(const i of ORDER){const t0=Date.now(),C=new City(i),ms=Date.now()-t0,n={};for(const q of C.L)n[q.t]=(n[q.t]||0)+1;let loose=0;for(let k=0;k<120;k++)C.step(1/60,null);loose=C.w.b.filter(b=>b.st!==0).length;console.log(INAME[i],'tier',C.T,'blocks',C.w.b.length,ms+'ms',JSON.stringify(n),'fell alone',loose,'pct',C.pct().toFixed(2));}`;
vm.runInNewContext(src,{Math,console,Date,Float32Array,Uint8Array,Int8Array,Float64Array,Set,Map,Object,Array});

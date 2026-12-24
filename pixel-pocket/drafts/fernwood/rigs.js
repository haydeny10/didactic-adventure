/* ---- the machines, seen from the air. 1 unit here = 1 fine dot (half a world dot); everything points right ---- */
const FR={};
function pixels(key,w,h,fn,edge='#14151d'){if(FR[key])return FR[key];const s=3,c=mk(w*s,h*s),g=c.getContext('2d',{willReadFrequently:true});g.scale(s,s);g.translate(w/2,h/2);fn(g);const d=g.getImageData(0,0,w*s,h*s).data,o=mk(w,h),q=o.getContext('2d'),im=q.createImageData(w,h),A=new Uint8Array(w*h),E=[1,3,5].map(i=>parseInt(edge.slice(i,i+2),16));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y*s+1)*w*s+x*s+1)*4;if(d[i+3]>120){const j=(y*w+x)*4;im.data[j]=d[i];im.data[j+1]=d[i+1];im.data[j+2]=d[i+2];im.data[j+3]=255;A[y*w+x]=1}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!A[y*w+x]&&((x&&A[y*w+x-1])||(x<w-1&&A[y*w+x+1])||(y&&A[(y-1)*w+x])||(y<h-1&&A[(y+1)*w+x]))){const j=(y*w+x)*4;im.data[j]=E[0];im.data[j+1]=E[1];im.data[j+2]=E[2];im.data[j+3]=255}
 q.putImageData(im,0,0);return FR[key]=o}
const shade=(key,c)=>{key='~'+key;if(FR[key])return FR[key];const o=mk(c.width,c.height),q=o.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#14122a';q.fillRect(0,0,o.width,o.height);return FR[key]=o};
const DIRS=48,snap=a=>((Math.round(a/TAU*DIRS)%DIRS)+DIRS)%DIRS;
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},C=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const RR=(g,c,x,y,w,h,r)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill()};
const PG=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const LN=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const both=f=>{f(1);f(-1)};
/* a farm tyre from above: dark rubber, V-shaped lugs that roll */
function tyre(g,x,y,l,w,s,f){RR(g,'#15161c',x-l/2-1,y-w/2-1,l+2,w+2,5);RR(g,'#2b2d35',x-l/2,y-w/2,l,w,4);for(let i=-l/2+(f?1:4);i<l/2-1;i+=6)PG(g,'#474a55',x+i,y-w/2+1,x+i+3,y-w/2+1,x+i+5,y,x+i+3,y+w/2-1,x+i,y+w/2-1,x+i+2,y);R(g,'#1d1f26',x-l/2+1,y-0.6,l-2,1.2);R(g,'#565a66',x-l/2+3,y-s*(w/2-0.5)-0.5,l-6,1)}
const light=(g,x,y,w=4,h=5)=>{R(g,'#3a3d48',x-1,y-h/2-1,w+2,h+2);R(g,'#fff6cc',x,y-h/2,w,h)};
const RIGS=[
 ['modern','Modern Tractor','Glass cab, long nose',0],
 ['classic','Old Classic','Open seat, vintage lines',15],
 ['skidder','Log Skidder','Caged cab, four big tyres',25],
 ['harvester','Forest Harvester','Six wheels and a crane boom',35],
 ['dozer','Crawler','Steel tracks, built tough',35]];
const RIG={
modern(g,[b,h,d],f){R(g,'#23252d',-26,-24,10,48);R(g,'#23252d',28,-20,8,40);both(s=>{tyre(g,-22,s*31,44,17,s,f);tyre(g,33,s*24,29,11,s,f)});
 R(g,'#33363f',-44,-9,16,18);R(g,'#1b1d24',-47,-3,8,6);
 PG(g,d,0,-15,44,-12,54,-8,56,0,54,8,44,12,0,15);PG(g,b,2,-13,43,-10,52,-7,54,0,52,7,43,10,2,13);PG(g,h,4,-6,46,-4,46,4,4,6);PG(g,b,4,-4,48,-2.6,48,2.6,4,4);
 both(s=>{for(let i=0;i<5;i++)PG(g,'#1b1d24',14+i*5,s*8,17+i*5,s*8,16+i*5,s*11.4,13+i*5,s*11.4)});R(g,'#1b1d24',46,-1,4,2);both(s=>light(g,49,s*5.6,4,3));
 both(s=>{PG(g,d,-42,s*17,-6,s*17,-2,s*24,-8,s*27,-38,s*27,-42,s*24);PG(g,b,-40,s*17,-8,s*17,-5,s*23,-9,s*25,-37,s*25,-40,s*23);LN(g,h,1,-38,s*19,-10,s*19)});
 RR(g,'#15202a',-36,-19,42,38,5);PG(g,'#5f8ea6',-1,-16,5,-14,5,14,-1,16);PG(g,'#a9cfdf',0,-14,4,-12,4,-4,0,-2);R(g,'#39586a',-34,-18,34,3);R(g,'#39586a',-34,15,34,3);
 RR(g,d,-33,-15,32,30,5);RR(g,b,-32,-14,30,28,4);RR(g,h,-29,-11,24,3,1);RR(g,d,-25,-6,16,12,2);RR(g,'#2a3a46',-24,-5,14,10,1.5);R(g,'#4f6f82',-23,-4,5,8);
 both(s=>{light(g,-4,s*11,3,4);light(g,-34,s*11,3,4);LN(g,'#23252d',1.6,3,s*17,9,s*27);RR(g,'#23252d',6,s*28-3,5,6,1)});
 C(g,'#23252d',9,15.5,3.6);C(g,'#8f97a6',9,15.5,2.2);C(g,'#15161c',9,15.5,1.2);C(g,'#7a3c10',-29,0,2.8);C(g,f?'#ffd070':'#ff9a30',-29,0,1.9);LN(g,'#15161c',1,-18,-9,-8,-9)},
classic(g,[b,h,d],f){R(g,'#23252d',-26,-27,8,54);R(g,'#23252d',36,-17,5,34);both(s=>{tyre(g,-22,s*32,46,15,s,f);tyre(g,39,s*20,24,8,s,f)});
 PG(g,'#2c2f38',-40,-9,10,-9,10,9,-40,9);R(g,'#1b1d24',-46,-3,8,6);
 both(s=>{PG(g,d,-42,s*12,-2,s*12,1,s*18,-4,s*25,-39,s*25,-43,s*20);PG(g,b,-40,s*13,-3,s*13,-1,s*18,-6,s*23,-37,s*23,-41,s*19);PG(g,h,-38,s*15,-5,s*15,-4,s*17,-38,s*17)});
 PG(g,d,-2,-10,46,-8,52,-7,52,7,46,8,-2,10);PG(g,b,0,-8,46,-6.4,50,-6,50,6,46,6.4,0,8);R(g,h,2,-3,46,2);R(g,d,2,2.6,46,1);
 both(s=>{for(let i=0;i<7;i++)R(g,d,12+i*4,s*6-0.8,2,1.6)});R(g,'#cfd4dc',50,-6,3,12);for(let i=0;i<4;i++)R(g,'#5a5f6b',50,-5+i*3,3,1);C(g,'#cfd4dc',45,0,2);C(g,'#8f97a6',45,0,1);both(s=>{C(g,'#cfd4dc',50,s*10,3);C(g,'#fff6cc',50,s*10,2)});
 C(g,'#23252d',24,-3,3.4);C(g,'#8f97a6',24,-3,2.2);C(g,'#15161c',24,-3,1.2);
 R(g,'#23252d',-6,-9,6,18);LN(g,'#15161c',1.8,-9,-7,-7,-4,-6.4,0,-7,4,-9,7);C(g,'#8f97a6',-3,-5,1.4);C(g,'#8f97a6',-3,5,1.4);
 RR(g,'#1b1d24',-38,-10,17,20,4);RR(g,'#4a3428',-36,-8,13,16,3);
 PG(g,'#2f4f78',-30,-13,-21,-12,-17,-7,-17,7,-21,12,-30,13,-34,8,-34,-8);PG(g,'#456a98',-29,-11,-22,-10,-20,-6,-28,-6);both(s=>{LN(g,'#2f4f78',4.6,-23,s*11,-11,s*7);C(g,'#d8a078',-9.6,s*6,2.2)});
 g.save();g.translate(-25,0);g.scale(1,1.12);C(g,'#7a5a34',0,0,10);C(g,'#a88450',0,0,9);C(g,'#6a4c2a',0.4,0,6);C(g,'#b8945c',0.6,0,5);g.restore();R(g,'#8a6a3c',-28,-0.8,7,1.6)},
skidder(g,[b,h,d],f){R(g,'#23252d',-31,-25,9,50);R(g,'#23252d',25,-25,9,50);both(s=>{tyre(g,-26,s*30,38,18,s,f);tyre(g,29,s*30,38,18,s,f)});
 RR(g,'#33363f',-9,-9,20,18,3);C(g,'#1b1d24',2,0,7);C(g,'#6a6f7c',2,0,4);both(s=>LN(g,'#9aa2b0',2,-10,s*8,12,s*12));
 RR(g,d,-47,-17,40,34,3);RR(g,b,-45,-15,36,30,2);RR(g,'#23252d',-45,-9,15,18,2);for(let i=0;i<5;i++)R(g,i%2?'#8a7a5a':'#5f5440',-43+i*2.4,-7,2,14);R(g,'#9aa2b0',-46,-11,2,22);both(s=>{R(g,h,-28,s*12-1,17,2);C(g,'#1b1d24',-14,s*7,1.6);C(g,'#1b1d24',-24,s*7,1.6)});
 PG(g,d,10,-19,48,-16,54,-12,54,12,48,16,10,19);PG(g,b,12,-17,47,-14,52,-11,52,11,47,14,12,17);both(s=>{PG(g,h,34,s*13,46,s*12,46,s*10.6,34,s*11.6);for(let i=0;i<4;i++)R(g,'#1b1d24',35+i*3.6,s*6.4-2.4,2,4.8)});R(g,d,34,-1,16,2);both(s=>light(g,50,s*8,3,4));
 RR(g,'#15202a',6,-17,28,34,3);R(g,'#5f8ea6',29,-14,4,28);R(g,'#a9cfdf',29,-12,3,9);RR(g,'#3a3e49',7,-15,22,30,2);RR(g,b,9,-13,18,26,2);for(let i=0;i<5;i++)R(g,'#23252d',10+i*4,-15,1.4,30);R(g,'#23252d',7,-6,22,1.4);R(g,'#23252d',7,5,22,1.4);
 C(g,'#23252d',39,-11,3.2);C(g,'#8f97a6',39,-11,2);C(g,'#15161c',39,-11,1);C(g,f?'#ffd070':'#ff9a30',11,0,1.9);both(s=>{for(let i=0;i<3;i++)PG(g,i%2?'#1b1d24':'#f0b429',-9,s*(10+i*2.4),-7,s*(10+i*2.4),-7,s*(12.4+i*2.4),-9,s*(12.4+i*2.4))})},
harvester(g,[b,h,d],f){R(g,'#23252d',-34,-24,7,48);R(g,'#23252d',12,-24,7,48);R(g,'#23252d',38,-24,7,48);both(s=>{tyre(g,-30,s*30,38,17,s,f);tyre(g,14,s*29,25,15,s,f);tyre(g,41,s*29,25,15,s,f);RR(g,'#33363f',12,s*23-3,32,6,2)});
 RR(g,d,-50,-20,48,40,5);RR(g,b,-48,-18,44,36,4);RR(g,h,-44,-16,34,2,1);RR(g,h,-44,14,34,2,1);RR(g,'#23252d',-45,-11,18,22,3);C(g,'#3d414d',-36,0,8.6);for(let i=0;i<6;i++){g.save();g.translate(-36,0);g.rotate(i*TAU/6+(f?0.3:0));R(g,'#7c8290',1.4,-1,6.4,2);g.restore()}C(g,'#15161c',-36,0,2);both(s=>{for(let i=0;i<5;i++)R(g,'#1b1d24',-22+i*3.4,s*10-3,1.8,6)});R(g,'#1b1d24',-24,-1.6,18,3.2);
 RR(g,'#33363f',-4,-12,18,24,3);both(s=>LN(g,'#9aa2b0',2,-6,s*7,14,s*9));
 RR(g,d,8,-20,44,40,4);RR(g,b,10,-18,40,36,3);PG(g,'#15202a',14,2,46,2,50,5,50,17,14,17);PG(g,'#5f8ea6',41,4,46,4,48,6,48,15,41,15);PG(g,'#a9cfdf',42,5,45,5,45,9,42,10);RR(g,'#3a3e49',15,3,25,13,2);RR(g,b,17,5,21,9,1);for(let i=0;i<4;i++)R(g,'#23252d',19+i*5.4,3,1.2,13);
 C(g,'#23252d',24,-8,9);C(g,'#7c8290',24,-8,6.6);C(g,'#3d414d',24,-8,4);PG(g,'#15161c',22,-13,66,-6,66,1,22,-3);PG(g,h,23,-11.6,65,-5,65,-2,23,-7);PG(g,b,23,-7,65,-2,65,0,23,-4);LN(g,'#cfd4dc',2.4,30,-14,54,-9);LN(g,'#5a5f6b',3.6,30,-14,41,-11.6);both(s=>light(g,48,s*17,3,3));C(g,f?'#ffd070':'#ff9a30',18,9.5,1.9)},
dozer(g,[b,h,d],f){both(s=>{const y=s*29;RR(g,'#15161c',-47,y-9,94,18,7);RR(g,'#33363f',-46,y-8,92,16,6);for(let i=-44+(f?0:3);i<44;i+=6){R(g,'#5a5f6b',i,y-7.4,3.4,14.8);R(g,'#7c8290',i,y-7.4,1,14.8)}R(g,'#23252d',-40,y-1.6,80,3.2)});
 both(s=>{R(g,d,-30,s*20-2,56,4);R(g,b,-28,s*20-1,52,2)});
 RR(g,d,-44,-18,30,36,3);RR(g,b,-42,-16,26,32,2);for(let i=0;i<6;i++)R(g,'#1b1d24',-40+i*3.4,-9,1.8,18);both(s=>R(g,h,-40,s*13-1,22,2));R(g,'#23252d',-50,-5,8,10);
 PG(g,d,8,-15,44,-13,50,-10,50,10,44,13,8,15);PG(g,b,10,-13,43,-11,48,-9,48,9,43,11,10,13);R(g,h,12,-3,32,2);both(s=>{for(let i=0;i<5;i++)R(g,'#1b1d24',18+i*4.6,s*7.4-2,2.4,4)});R(g,'#23252d',48,-9,4,18);for(let i=0;i<5;i++)R(g,'#7c8290',49,-8+i*3.6,2,1.4);
 RR(g,'#15202a',-20,-17,32,34,3);R(g,'#5f8ea6',7,-14,4,28);R(g,'#a9cfdf',7,-12,3,9);R(g,'#39586a',-18,-16,24,2.4);R(g,'#39586a',-18,13.6,24,2.4);RR(g,d,-18,-13,24,26,3);RR(g,b,-17,-12,22,24,2);RR(g,d,-11,-6,11,12,1.5);RR(g,h,-15,-10,18,2,1);both(s=>{light(g,3,s*9,2.6,4);light(g,-19,s*9,2.6,4)});
 C(g,'#23252d',17,11,3.4);C(g,'#8f97a6',17,11,2.2);C(g,'#15161c',17,11,1.2);C(g,f?'#ffd070':'#ff9a30',-14,0,1.9);both(s=>LN(g,'#cfd4dc',2.4,28,s*17,54,s*11))}};
/* the frame that holds the saws out in front: one, two or three of them */
function armsArt(g,bl,[b,h,dk]){const rod=(...p)=>{LN(g,'#15161c',8,...p);LN(g,dk,5.6,...p);LN(g,b,2.4,...p)},hub=(x,y,r)=>{C(g,'#15161c',x,y,Math.max(8,r*0.27));C(g,dk,x,y,Math.max(6,r*0.21));C(g,b,x,y,Math.max(4,r*0.14));C(g,'#cfd4dc',x,y,2)},n=bl.length;
 if(n===1){const [x,,r]=bl[0];both(s=>{rod(38,s*13,x-14,s*8,x,0);LN(g,'#cfd4dc',2,46,s*7,x-18,s*3)});hub(x,0,r);return}
 const w=Math.max(...bl.map(q=>Math.abs(q[1]))),bx=Math.min(...bl.map(q=>q[0]))-bl[0][2]*0.55;
 both(s=>{rod(36,s*13,bx,s*20);LN(g,'#cfd4dc',2.4,44,s*6,bx,s*9)});R(g,'#15161c',bx-6,-w-7,12,w*2+14);R(g,dk,bx-5,-w-6,10,w*2+12);R(g,b,bx-5,-w-6,6,w*2+12);R(g,h,bx-4,-w-5,1.6,w*2+10);for(let y=-w;y<=w;y+=14)PG(g,'#1b1d24',bx+1.4,y,bx+5,y,bx+5,y+6,bx+1.4,y+6);both(s=>light(g,bx+1,s*(w+3),4,4));
 for(const [x,y,r] of bl){rod(bx,y,x,y);hub(x,y,r)}}
function bladeArt(g,r,cols){const n=22;g.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU,s=TAU/n;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a+s*0.35)*r*0.98,Math.sin(a+s*0.35)*r*0.98);g.lineTo(Math.cos(a+s*0.55)*r*0.87,Math.sin(a+s*0.55)*r*0.87);g.lineTo(Math.cos(a+s*0.9)*r*0.87,Math.sin(a+s*0.9)*r*0.87)}g.closePath();g.fillStyle=cols[1];g.fill();
 C(g,cols[0],0,0,r*0.84);C(g,cols[1],0,0,r*0.62);C(g,cols[0],0,0,r*0.58);for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);LN(g,'#3d414d',Math.max(1.4,r*0.05),r*0.5,0,r*0.66,r*0.14,r*0.78,r*0.16);g.restore()}
 g.fillStyle='rgba(255,255,255,.55)';for(const q of [0.5,0.5+Math.PI]){g.beginPath();g.moveTo(0,0);g.arc(0,0,r*0.82,q,q+0.38);g.fill()}
 C(g,'#3d414d',0,0,r*0.3);C(g,'#8f97a6',0,0,r*0.24);for(let i=0;i<6;i++){const a=i/6*TAU;C(g,'#23252d',Math.cos(a)*r*0.16,Math.sin(a)*r*0.16,Math.max(0.9,r*0.035))}C(g,'#23252d',0,0,r*0.08)}
/* log trailer: steel rails, bunks and stakes, with each log drawn */
function trailerArt(g,st,logs,goodsN,ms){const L=[42,52,64][st],w=23,ax=st===2?[-30,-8,14]:[-14,10];
 for(const x of ax)both(s=>tyre(g,x-6,s*(w+4),19,9,s,0));
 PG(g,'#15161c',L-2,-9,L+22,-2.6,L+22,2.6,L-2,9);PG(g,'#5a5f6b',L-2,-7,L+20,-1.4,L+20,1.4,L-2,7);PG(g,'#23252d',L,-4,L+10,0,L,4);C(g,'#9aa2b0',L+21,0,3);
 RR(g,'#23252d',-L,-w,L*2,w*2,2);both(s=>{R(g,'#4a4e5a',-L+1,s*12-3,L*2-2,6);R(g,'#6a6f7c',-L+1,s*12-3,L*2-2,1.4)});for(let x=-L+4;x<L;x+=16){R(g,'#3a3e49',x,-w+1,4,w*2-2);R(g,'#7c8290',x,-w+1,1.2,w*2-2)}
 const seedy=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v)},log=(i,y,r,up)=>{const o=(seedy(i)-0.5)*9,a=-L+5+o+up,b=L-7+o-up,c=[['#5a3c24','#7d5735','#96704a'],['#4e3826','#6e5038','#8a6a4c'],['#654228','#875c38','#a47c50']][i%3];RR(g,'#1d1510',a-1,y-r-1,b-a+2,r*2+2,3);RR(g,c[0],a,y-r,b-a,r*2,2.5);R(g,c[1],a+1,y-r+1.4,b-a-2,r*1.05);R(g,c[2],a+2,y-r*0.5,b-a-4,1.2);for(let k=0;k<5;k++)R(g,c[0],a+6+seedy(i*7+k)*(b-a-16),y-r*0.6+seedy(i+k*3)*r,4,1);both(s=>{const X=s>0?b-1.6:a+1.6;RR(g,'#caa06a',X-1.6,y-r+0.8,3.2,r*2-1.6,1.4);R(g,'#8f6a3e',X-0.5,y-1.4,1,2.8)})};
 const crate=(y,r,up,i)=>{if(ms<2){const A=-L+5+up,B=L-6-up;R(g,'#2a2018',A-1,y-r-1,B-A+2,r*2+2);for(let k=0;k<3;k++){R(g,['#e2bf86','#d3ab6e','#ecd09c'][(k+i)%3],A,y-r+k*r*0.67,B-A,r*0.6)}for(const X of [A+9,B-12])R(g,'#c8452e',X,y-r-1,2.4,r*2+2)}else for(let X=-L+6+up;X<L-14-up;X+=15){R(g,'#2a2018',X-1,y-r-1,14,r*2+2);R(g,'#b98048',X,y-r,12,r*2);R(g,'#d9a466',X+1,y-r+1,10,2);LN(g,'#7a4e28',1.2,X+1,y-r+1,X+11,y+r-1);LN(g,'#7a4e28',1.2,X+11,y-r+1,X+1,y+r-1)}};
 const tot=logs+goodsN,lay=(n,base,rows,r,gap,up,k0)=>{for(let i=0;i<Math.min(n,rows);i++){const y=(i-(rows-1)/2)*gap,k=base+i;k<goodsN?crate(y,r,up,i):log(k0+i,y,r,up)}};
 lay(Math.ceil(tot*5/8),0,5,4,8.4,0,0);if(tot>8)lay(Math.ceil((tot-8)*4/5),5,4,4,8.4,3,5);if(tot>13)lay(tot-13,9,3,4,8.4,6,9);
 both(s=>{for(let x=-L+4;x<L;x+=16){R(g,'#15161c',x-0.6,s*w-3,5.2,6);R(g,'#d8a020',x+0.4,s*w-2,3.2,4)}});R(g,'#15161c',L-4,-w-1,5,w*2+2);R(g,'#7c8290',L-3,-w,1.6,w*2);for(let y=-w+3;y<w;y+=6)R(g,'#9aa2b0',L-3,y,3,1.6);both(s=>{R(g,'#c8322a',-L-2,s*17-3,3,6);R(g,'#ff7a6a',-L-2,s*17-1,3,2)})}
const HP=['#3f7f78','#79b4aa','#28544f'];
const fine=(s,x,y)=>ctx.drawImage(s,x-s.width/4,y-s.height/4,s.width/2,s.height/2);
const cast=(k,s,x,y)=>{ctx.globalAlpha=0.3;fine(shade(k,s),x+3,y+4);ctx.globalAlpha=1};
const cabPic=(rig,pk,pc,f,a)=>pixels(['c',rig,pk,f,a].join(),136,136,g=>{g.rotate(a/DIRS*TAU);RIG[rig](g,pc,f)});
function drawRig(o,main,X,Y,time){const pc=main?PAINTS.find(p=>p[0]===S.paint).slice(3):HP,pk=main?S.paint:'h',rig=main?S.rig:'skidder',st=main?(S.up.trailer>=9?2:S.up.trailer>=4?1:0):0,c=main?cap():20,b=n=>Math.ceil(n/c*16),v=main?Math.hypot(P.vx,P.vy):100,
 lb=b(o.logs),gb=main?b(P.planks):0,ms=millStage(),t=snap(o.ta),a=snap(o.a),f=v>20&&Math.floor(time*14)%2?1:0,j=v>20&&Math.floor(time*16)%2?0.5:0;
 const tx=X(o.tx),ty=Y(o.ty),x=X(o.x),y=Y(o.y),A=a/DIRS*TAU,bls=main?saws():HSAW,r=bls[0][2],k=main?BLADES.find(q=>q[0]===S.blade):BLADES[0],q=Math.floor(P.sawSpin*3)%4,at=bls.map(b=>[x+(Math.cos(A)*b[0]-Math.sin(A)*b[1])/2,y+(Math.sin(A)*b[0]+Math.cos(A)*b[1])/2]);
 const tk=['t',st,lb,gb,gb?ms:0,t].join(),tr=pixels(tk,176,176,g=>{g.rotate(t/DIRS*TAU);trailerArt(g,st,lb,gb,ms)}),ck=['c',rig,pk,f,a].join(),cp=cabPic(rig,pk,pc,f,a),bk=['b',r,k[0],q].join(),bl=pixels(bk,r*2+6,r*2+6,g=>{g.rotate(q/4*TAU/22);bladeArt(g,r,[k[4],k[5]])}),big=2*Math.ceil(Math.max(...bls.map(b=>Math.hypot(b[0]+10,Math.abs(b[1])+16))))+8,ak=['a',main?S.up.saw:'h',pk,a].join(),ar=pixels(ak,big,big,g=>{g.rotate(A);armsArt(g,bls,pc)});
 cast(tk,tr,tx,ty);cast(ck,cp,x,y);at.forEach(p=>cast(bk,bl,p[0],p[1]));cast(ak,ar,x,y);
 const cab=()=>{at.forEach(p=>fine(bl,p[0],p[1]));fine(ar,x,y);fine(cp,x,y-j)};
 const trail=()=>{fine(tr,tx,ty);if(main&&S.up.crane){const z=snap(craneA),kk='k'+z,p=pixels(kk,116,116,g=>{g.rotate(z/DIRS*TAU);C(g,'#15161c',0,0,10);C(g,'#5a5f6b',0,0,8);PG(g,'#15161c',-6,-6,42,-4,42,4,-6,6);PG(g,'#e0a520',-5,-4.4,41,-2.6,41,2.6,-5,4.4);PG(g,'#ffd566',-4,-3.4,40,-1.8,40,-0.4,-4,-1);LN(g,'#cfd4dc',2,4,5.6,28,4.6);both(s=>{LN(g,'#15161c',4.6,42,0,48,s*8,55,s*5);LN(g,'#9aa2b0',2.6,42,0,48,s*8,55,s*5)});C(g,'#3d414d',42,0,3.4)}),B=o.ta,q2=[X(o.tx+Math.cos(B)*(trailerLen()-2)),Y(o.ty+Math.sin(B)*(trailerLen()-2))-2];cast(kk,p,q2[0],q2[1]);fine(p,q2[0],q2[1])}};
 if(Math.sin(o.a)<-0.25){cab();trail()}else{trail();cab()}}

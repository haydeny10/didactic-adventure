// ---------- rules: numbers only, no drawing, so a test player can run them in node ----------
// n = sheep counted, never goes down, the end is a googol. wool = money, one for every sheep. Asleep: wool, helpers and upgrades start again, dreams make everything stronger.
const END=1e100,TOPN=1e300,ZEROS=100;
const HELP=[['Lamb',15,.2],['Sheepdog',150,1.4],['Farmer',1800,11],['Woolshed',2.4e4,85],['Night Bus',3.4e5,700],['Lighthouse',5e6,6000],['Cloud Flock',8e7,5.2e4],['Balloon',1.4e9,4.8e5],['Rocket',2.6e10,4.6e6],['Moon Base',5e11,4.6e7],['Ring Planet',1e13,4.8e8],['Sleepy Galaxy',2.2e14,5.5e9]];
const GROW=1.17,MILE=25;
const UPS={loud:{n:'Count louder',d:'Everything counts double',c:500,g:60},tap:{n:'Quick fingers',d:'Every tap counts double',c:60,g:9},gold:{n:'Golden bell',d:'Golden sheep give 20% more',c:5e4,g:2e3,max:20}};
const STAR={deep:{n:'Deeper sleep',d:'Everything counts 30% more',c:l=>1+l},hand:{n:'Helping paws',d:['Buys helpers for you','Buys upgrades for you too'],c:l=>2+3*l,max:2},poke:{n:'Gentle poke',d:'Each tap adds 1% more of a second',c:l=>1+l,max:5},shiny:{n:'Shiny flock',d:'Golden sheep come 20% sooner',c:l=>1+l,max:4},long:{n:'Sweet dreams',d:'Golden luck lasts 5 seconds longer',c:l=>1+l,max:4},night:{n:'Long night',d:'4 more hours of counting while away',c:l=>1+l,max:4},pillow:{n:'Good pillow',d:'Counts 10% more while away',c:l=>1+l,max:4}};
const fresh=()=>({v:1,n:0,wool:0,run:0,h:HELP.map(()=>0),u:{},star:{},stars:0,z:0,D:0,naps:0,taps:0,golds:0,t0:0,played:0,at:0,won:0,wonAt:0,wonPlay:0,wonTaps:0,top:0,seen:0,muted:false});
const ul=(S,k)=>S.u[k]||0,sl=(S,k)=>S.star[k]||0;
const zerosOf=n=>n<10?0:Math.min(300,Math.floor(Math.log10(n)*(1+1e-15)+1e-12));
// how strong a nap makes you, as a power of ten, from how many zeros you have reached: DREAM (base.js) was worked out by balance.js
const lg=n=>n<1?0:Math.log10(n),D0=8,DS=4;
function dreamPow(L){if(L<=6)return 0;if(L<=D0)return DREAM[0]*(L-6)/(D0-6);const x=(L-D0)/DS,i=Math.min(DREAM.length-2,Math.floor(x));return DREAM[i]+(DREAM[i+1]-DREAM[i])*(x-i)}
const dreamMul=S=>Math.pow(10,dreamPow(S.D));
const allMul=S=>Math.pow(2,ul(S,'loud'))*dreamMul(S)*Math.pow(1.05,S.z)*Math.pow(1.3,sl(S,'deep'));
const helpMul=l=>Math.pow(2,Math.floor(l/MILE));
const helpRate=(S,i)=>S.h[i]?HELP[i][2]*S.h[i]*helpMul(S.h[i])*allMul(S):0;
const rate=S=>{const m=allMul(S);let r=0;for(let i=0;i<HELP.length;i++)if(S.h[i])r+=HELP[i][2]*S.h[i]*helpMul(S.h[i]);return Math.min(TOPN,r*m)};
const tapVal=(S,r=rate(S))=>Math.min(TOPN,Math.pow(2,ul(S,'tap'))*allMul(S)+r*(.02+.01*sl(S,'poke')));
const helpCost=(S,i,k=1)=>HELP[i][1]*Math.pow(GROW,S.h[i])*(Math.pow(GROW,k)-1)/(GROW-1);
const maxBuy=(S,i)=>{const k=Math.floor(Math.log(1+S.wool*(GROW-1)/(HELP[i][1]*Math.pow(GROW,S.h[i])))/Math.log(GROW)+1e-9);return Math.max(0,k&&helpCost(S,i,k)>S.wool?k-1:k)};
const upsCost=(S,k)=>UPS[k].c*Math.pow(UPS[k].g,ul(S,k)),starCost=(S,k)=>STAR[k].c(sl(S,k));
const full=(L,l)=>L.max&&l>=L.max;
function earn(S,x){if(!(x>0))return 0;const z0=S.z;S.n=Math.min(TOPN,S.n+x);S.wool=Math.min(TOPN,S.wool+x);S.run=Math.min(TOPN,S.run+x);const z=zerosOf(S.n);if(z>z0){S.stars+=Math.min(z,ZEROS)-Math.min(z0,ZEROS);S.z=z}return z-z0}
function buyHelp(S,i,k){k=Math.min(k,maxBuy(S,i));if(k<1)return 0;S.wool=Math.max(0,S.wool-helpCost(S,i,k));S.h[i]+=k;if(i+1>S.top)S.top=i+1;return k}
function buyUps(S,k){const c=upsCost(S,k);if(S.wool<c||full(UPS[k],ul(S,k)))return false;S.wool-=c;S.u[k]=ul(S,k)+1;return true}
function buyStar(S,k){const c=starCost(S,k);if(S.stars<c||full(STAR[k],sl(S,k)))return false;S.stars-=c;S.star[k]=sl(S,k)+1;return true}
const sleepTimes=S=>Math.pow(10,Math.max(0,dreamPow(lg(S.n))-dreamPow(S.D)));
function sleep(S){if(sleepTimes(S)<2)return 0;S.D=lg(S.n);S.naps++;S.wool=0;S.run=0;S.h=HELP.map(()=>0);S.u={};return dreamMul(S)}
// golden sheep: a pile of wool, everything x7, or taps x30
const goldPile=(S,r)=>(r*600+tapVal(S,r)*30)*Math.pow(1.2,ul(S,'gold')),goldWait=S=>110*Math.pow(.8,sl(S,'shiny')),goldTime=S=>15+5*sl(S,'long');
const awayHours=S=>8+4*sl(S,'night'),awayRate=S=>.5+.1*sl(S,'pillow');
const awayPay=(S,secs)=>rate(S)*awayRate(S)*Math.max(0,Math.min(secs,awayHours(S)*3600));
// the helping paws: does what a tidy player would, a few times a second
function autoBuy(S,ups){let did=0;if(ups)for(const k in UPS)if(buyUps(S,k))did++;for(let i=HELP.length-1;i>=0;i--){const m=maxBuy(S,i);if(!m)continue;const to=MILE-S.h[i]%MILE;if(m>=to)did+=buyHelp(S,i,to+Math.floor((m-to)/MILE)*MILE);else if(helpCost(S,i)<S.wool*.12||S.h[i]===0)did+=buyHelp(S,i,1)}return did}

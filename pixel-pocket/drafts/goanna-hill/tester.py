# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Goanna_Hill.html').read_text(encoding='utf-8')
h=h.replace('goanna-hill-save-v1','goanna-hill-test-v1').replace('<title>Goanna Hill</title>','<title>Goanna Hill test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=x;cs.z=z};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
const way_=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<=d;i++)clearRound(mix(a[0],b[0],i/d),mix(a[1],b[1],i/d),2,q=>canDig(q)&&(gone(q),hang(q)))};T_('Blast the next rock',()=>{S.cut=max(3,S.cut);if(S.zone<NZ){const k=S.zone+1;let a=[0,Z0];for(let i=1;i<=k;i++){const b=POCK[i-1];way_(a,b);way_(b,[gateX(i),gateZ(i)]);a=[gateX(i),gateZ(i)-2];S.zone=max(S.zone,i);openBand(i)}way_([gateX(k),gateZ(k)+2],[gateX(k),gateZ(k)-6]);field();atP(gateX(k),gateZ(k)-5)}});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(8,-4)});
T_('Build the next town place',()=>{if(S.town<TOWN.length){S.town++;folk();atP(0,plot(S.town-1)[1]-2)}});T_('Back to the washer',()=>atP(0,-3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Hire a crew first')});T_('Glowing opal',()=>{goldT=0});T_('Next order',()=>{if(!S.town)S.town=1;S.ord=null;newOrder()});T_('Find the next old bone',()=>{const i=S.found.indexOf(0);if(i>=0){while(S.zone<floor(i/3)){S.zone++;openBand(S.zone)}clearRound(SPOTS[i][0],SPOTS[i][1]+1.5,2.6,q=>canDig(q)&&gone(q));field();atP(SPOTS[i][0],SPOTS[i][1]+2.5)}});T_('The ending',()=>{while(S.zone<NZ){S.zone++;openBand(S.zone)}S.house=1;armed=0;field();atP(-5,GREAT[1]+5);setTimeout(finale,3000)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Goanna_Hill_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

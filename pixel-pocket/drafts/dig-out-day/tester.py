# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Dig_Out_Day.html').read_text(encoding='utf-8')
h=h.replace('dig-out-day-save-v1','dig-out-day-test-v1').replace('<title>Dig Out Day</title>','<title>Dig Out Day test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=x;cs.z=z};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next street',()=>{S.cut=max(9,S.cut);if(S.zone<NZ){const k=++S.zone;openBand(k);for(let z=Z0;z>gateZ(k)-5;z-=1.5)clearRound(0,z,2.2,q=>canDig(q)&&gone(q));atP(0,gateZ(k)-3)}});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(8,-4)});
T_('Dig out this street',()=>{const k=min(S.zone,NZ-1);for(let q=0;q<NP;q++)if(LAY[q]===k&&abs(px(q))<DRIFT&&canDig(q))gone(q);atP(0,gateZ(k)-11)});T_('Open the big places',()=>{for(const m of MARK)if(S.marks[m.i])S.open[m.i]=1;const m=MARK[min(S.zone,NZ-1)];if(S.open[m.i])atP(m.x*.3,m.z)});T_('Back to the ice works',()=>atP(0,-3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Hire a crew first')});T_('Golden glow',()=>{goldT=0});T_('Next order',()=>{if(!sum(S.open))S.open[0]=S.marks[0]=1;S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('The ending',()=>{S.zone=NZ;S.house=1;openBand(NZ);armed=0;atP(0,GREAT[1]+9);setTimeout(finale,2500)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Dig_Out_Day_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

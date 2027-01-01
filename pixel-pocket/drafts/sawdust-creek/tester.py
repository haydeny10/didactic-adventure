# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Sawdust_Creek.html').read_text(encoding='utf-8')
h=h.replace('sawdust-creek-save-v1','sawdust-creek-test-v1').replace('<title>Sawdust Creek</title>','<title>Sawdust Creek test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=x;cs.z=z};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next forest',()=>{const p=pads().find(p=>/^gate/.test(p.id))||(S.cut=3,pads().find(p=>/^gate/.test(p.id)));if(p){p.done();atP(roadx(gateZ(S.zone)-9),gateZ(S.zone)-9)}});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(8,-4)});
T_('Build the next town place',()=>{if(S.town<TOWN.length){S.town++;folk();atP(0,plot(S.town-1)[1]+4)}});T_('Back to the mill',()=>atP(0,-3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Hire a crew first')});T_('Golden tree',()=>{goldT=0});T_('Next order',()=>{if(!S.town)S.town=1;S.ord=null;newOrder()});T_('Find the next lost thing',()=>{const i=S.found.indexOf(0);if(i>=0){S.zone=max(S.zone,floor(i/3));atP(SPOTS[i][0],SPOTS[i][1]+3)}});T_('The ending',()=>{S.zone=NZ-1;S.house=1;atP(0,GREAT[1]+9);setTimeout(finale,2500)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Sawdust_Creek_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

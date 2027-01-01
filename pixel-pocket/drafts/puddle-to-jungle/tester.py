# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Puddle_to_Jungle.html').read_text(encoding='utf-8')
h=h.replace('puddle-to-jungle-save-v1','puddle-to-jungle-test-v1').replace('<title>Puddle to Jungle</title>','<title>Puddle to Jungle test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=P.x;cs.z=P.z},gr=k=>{for(let q=0;q<NP;q++)if(DIST[q]<RI(k+1)-.6&&!FIX[q])WET[q]=1;DIRTY.on=1;for(const t of TREES)if(t.k<=k&&t.g<1){t.g=.01;t.f=.9}};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next land',()=>{S.cut=max(21,S.cut);if(S.zone<NZ-1)S.zone++;atP(...pol(RI(S.zone)+3,PI/5))});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(3,7)});
T_('Make this land green',()=>{gr(S.zone);atP(...pol(RI(S.zone)+5,PI/5))});T_('Build the eight places',()=>{for(const p of PLACE)if(p.k<=S.zone){gr(S.zone);S.open[p.i]=1}const p=PLACE[min(S.zone,7)];atP(p.x,p.z+5)});T_('Back to the spring',()=>atP(0,6));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Get an elephant first')});T_('Golden butterfly',()=>{GOLD=null;goldT=0});T_('Next order',()=>{if(!sum(S.open)){S.open[0]=1;gr(0)}S.ord=null;newOrder();if(!S.ord)say('Nothing ripe yet','Try again in a moment')});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('The Big Rain',()=>{S.zone=7;S.hut=S.house=1;rainT=9;armed=0;atP(0,-4.5);setTimeout(finale,11000)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Puddle_to_Jungle_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

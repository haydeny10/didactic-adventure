# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Pelican_Jetty.html').read_text(encoding='utf-8')
h=h.replace('pelican-jetty-save-v1','pelican-jetty-test-v1').replace('<title>Pelican Jetty</title>','<title>Pelican Jetty test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(TUG)TUG=null;if(!S.veh[0])S.veh[0]=1;const i=P.in<0?S.veh.lastIndexOf(1):P.in;if(P.in<0)P.load=none();P.in=i;Object.assign(V[i],{x,z,v:0,a:Math.PI});TRAIL=[];solidB(V[i],VEH[i].r);P.x=V[i].x;P.z=V[i].z;cs.x=P.x;cs.z=P.z;BIL.fly=1};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next water',()=>{S.sold=max(9,S.sold);S.got=max(9,S.got);if(S.zone<NZ){const k=++S.zone;atP(0,gateZ(k)+1)}});T_('All four boats',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(0,-18)});
T_('Build the islands',()=>{for(const m of ISL)if(m.k<=S.zone)S.open[m.k]=1;const m=ISL[min(S.zone,NZ-1)];atP(m.x-m.s*10,m.z)});T_('Go to a giant',()=>{S.veh[1]=1;if(P.in===0)P.in=1;const k=min(S.zone,NZ-1);S.big[k]=0;const g=GIANT[k];atP(g.x,g.z+6)});T_('Back to the jetty',()=>atP(0,-16));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Hire a skipper first')});T_('Golden school',()=>{S.veh[0]=1;for(const s of SCH)s.gold=0;goldT=0});T_('Next order',()=>{if(!sum(S.open))S.open[0]=1;S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('The ending',()=>{S.zone=NZ;S.house=1;armed=0;builtI='house';builtT=T;atP(0,GREAT[1]+11);setTimeout(finale,3500)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Pelican_Jetty_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Clatterbang_Yard.html').read_text(encoding='utf-8')
h=h.replace('clatterbang-yard-save-v1','clatterbang-yard-test-v1').replace('<title>Clatterbang Yard</title>','<title>Clatterbang Yard test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();TOW=-1;if(HANG>=0){WR[HANG].st=0;HANG=-1}P.x=x;P.z=z;solid(P,.4);cs.x=P.x;cs.z=P.z};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next row',()=>{S.sold=max(9,S.sold);S.got=max(9,S.got);if(S.zone<NZ)S.zone++;atP(0,gateZ(S.zone)-3)});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(11.4,-6)});
T_('Dig out a robot part',()=>{const m=MARK[min(S.zone,NZ-1)];clearRound(m.x,m.z,2.2,q=>{H[q]=0});atP(m.x-Math.sign(m.x)*3.4,m.z+3.4)});T_('Bolt on every part so far',()=>{for(let i=0;i<=min(S.zone,NZ-1);i++)S.marks[i]=S.home[i]=S.open[i]=1;atP(15,11)});T_('Back to the crusher',()=>atP(0,-3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Get a helper drone first')});T_('Golden glint',()=>{goldT=0});T_('Next order',()=>{if(!sum(S.open))S.open[0]=S.home[0]=S.marks[0]=1;S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('The ending',()=>{S.zone=NZ;S.house=1;for(let i=0;i<8;i++)S.marks[i]=S.home[i]=S.open[i]=1;armed=0;atP(0,GREAT[1]+10);setTimeout(finale,3000)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Clatterbang_Yard_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

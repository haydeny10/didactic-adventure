# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Follow_Me_Bees.html').read_text(encoding='utf-8')
h=h.replace('follow-me-bees-save-v1','follow-me-bees-test-v1').replace('<title>Follow Me, Bees</title>','<title>Follow Me, Bees test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=P.x;cs.z=P.z;GL.cut();ME.ft=null};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
T_('Open the next field',()=>{S.sold=max(9,S.sold);const c=S.cells.findIndex((v,i)=>!v&&nextTo(i));if(c<0)return;S.cells[c]=1;season();atP(CELL[c][0],CELL[c][1]+5)});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(2.5,5)});
T_('Fill every hive',()=>{S.hive=S.hive.map((_,k)=>S.cells[k]?hiveOf():0)});T_('Build the eight places',()=>{for(const p of PLACE)S.open[p.i]=S.cells[p.c]=1;season();atP(PLACE[0].x,PLACE[0].z+5)});T_('Back to the shop',()=>atP(0,3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Get a bear cub and a house for your bees first')});T_('Lost swarm',()=>{WILD=null;wildT=0});T_('Next order',()=>{if(!sum(S.open)){S.open[0]=S.cells[1]=1;season()}S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('Wake the queen',()=>{S.cells.fill(1);S.hut=S.house=1;rainT=9;armed=0;season();atP(BUD[0]+3,BUD[1]+4);setTimeout(finale,9000)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px 12px 12px}</style>',1)
(D/'Follow_Me_Bees_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

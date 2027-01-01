# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Knit_a_Mountain.html').read_text(encoding='utf-8')
h=h.replace('knit-a-mountain-save-v1','knit-a-mountain-test-v1').replace('<title>Knit a Mountain</title>','<title>Knit a Mountain test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=P.x;cs.z=P.z;cs.y=gy(P.x,P.z);GL.cut();ME.ft=null};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
const openAll=n=>{for(let k=0;k<=n;k++)S.cells[k]=S.book[k]=1},inP=k=>atP(SITE[k][0]*.55,SITE[k][1]+1);
T_('Open the next pasture',()=>{const k=min(NC-1,topK()+1);openAll(k);inP(k)});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(2.5,5)});
T_('Knit one row',()=>{const k=S.row.findIndex(v=>v<NR);if(k<0)return;openAll(k);S.yarn[k]=0;S.row[k]++;atP(KNIT[0],KNIT[1]+1.5);evt('row',{k,r:S.row[k],n:0})});T_('Finish the next garment',()=>{const k=S.row.findIndex(v=>v<NR);if(k<0)return;openAll(k);S.yarn[k]=0;S.row[k]=NR;atP(KNIT[0],KNIT[1]+1.5);evt('row',{k,r:NR,n:0,whole:1})});
T_('All twelve colours',()=>S.book.fill(1));T_('Build the eight places',()=>{openAll(NC-1);S.open.fill(1);atP(PLACE[0].x,PLACE[0].z+5)});T_('Back to the village',()=>atP(0,4));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Knit a row first')});T_('Golden ram',()=>{WILD=null;wildT=0});T_('Make the mountain sneeze',()=>evt('sneeze'));T_('Next order',()=>{S.open[0]=1;S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('Wake the mountain up',()=>{openAll(NC-1);S.row.fill(NR);S.yarn.fill(0);S.hut=S.house=1;rainT=12;ringT=T;armed=0;AU.play('bell');atP(BUD[0]-6,BUD[1]+5);setTimeout(finale,15500)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px 12px 12px}</style>',1)
(D/'Knit_a_Mountain_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

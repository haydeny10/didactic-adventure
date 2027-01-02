# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Million_Mile_Railway.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('million-mile-railway-save-v1','million-mile-railway-test-v1');r('<title>Million Mile Railway</title>','<title>Million Mile Railway test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn');$('testb').append(q)};
T_('1000 times the money',()=>{S.c=max(1e4,S.c*1000)});
T_('Join up half of this map',()=>{autoLay(S.lv,max(6,nTown(S.lv)));goMap(S.lv)});
T_('All but the last town',()=>{autoLay(S.lv,NT-1);S.c=max(S.c,trackCost(S.lv)*90);act='build';home0()});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++)for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);pays()});
T_('Take everybody home',()=>{for(let i=0;i<(S.lv+1)*NW;i++)S.who[i]=2;pays();AU.play('there')});
T_('See every sight',()=>{for(let i=0;i<(S.lv+1)*NS;i++)S.sight[i]=1;pays();AU.play('sight')});
T_('Waiting crowds',()=>{const k=S.lv;autoLay(k,max(2,nTown(k)));for(const q of TW[k])if(TK[k].got[q.i]&&CROWD.length<5&&!CROWD.some(c=>c.k===k&&c.i===q.i))CROWD.push({k,i:q.i,t:0,s:0});goMap(k)});T_('Royal Train',()=>{autoLay(S.lv,max(2,nTown(S.lv)));EV.gold={t:0};evt('gold')});
T_('Sheep on the line',()=>{const k=S.lv;autoLay(k,max(3,nTown(k)));const t=TK[k],i=floor(t.n/2);EV.bug={k,i,x:t.X[i],z:t.Z[i],t:0};evt('bug',EV.bug);if(EV.ride)setAct('look');flyTo({b:k,D:40,x:t.X[i],z:t.Z[i]},1)});T_('Night express',()=>{EV.night=26;evt('night')});
T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+'+fmt(n),n?'':'Get a train running first')});
T_('Jump to the whole world',()=>{if(EV.ride)setAct('look');while(S.lv<4){autoLay(S.lv,NT);if(!openMap())break}for(let k=0;k<5;k++)for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));autoLay(4,4);S.c=max(S.c,trackCost(4)*200);pays();act='build';home0()});
T_('See the ending',()=>{if(EV.ride)setAct('look');while(S.lv<4){autoLay(S.lv,NT);if(!openMap())break}autoLay(4,NT);if(!FIN)finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Million_Mile_Railway_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

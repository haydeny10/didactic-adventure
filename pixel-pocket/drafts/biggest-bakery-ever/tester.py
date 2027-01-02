# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Biggest_Bakery_Ever.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('biggest-bakery-ever-save-v1','biggest-bakery-ever-test-v1');r('<title>Biggest Bakery Ever</title>','<title>Biggest Bakery Ever test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn');$('testb').append(q)};
const fill_=(k,n)=>{while(S.ov[k]<n){KO[k][S.ov[k]]=T;S.ov[k]++}S.d[k]=max(S.d[k],cap(k)*.8);dirty=1;pays()},crowd_=()=>{for(const u of UK)S.up[S.lv][u]=min(UP[u][3],S.up[S.lv][u]+3);pays()};
T_('1000 times the money',()=>{S.c=max(1e4,S.c*1000)});
T_('6 ovens on this map',()=>{fill_(S.lv,max(6,S.ov[S.lv]));setAct('knead')});
T_('All but the last oven',()=>{fill_(S.lv,NO-1);S.c=max(S.c,ovCost(S.lv)*2);setAct('knead')});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++)for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);pays()});
T_('Fill every order here',()=>{for(let i=0;i<(S.lv+1)*NW;i++)S.who[i]=1;pays();AU.play('who')});
T_('Write the whole book',()=>{for(let k=0;k<=S.lv;k++)for(let i=0;i<S.ov[k];i++)S.bk[k*NO+i]=(1<<S.lv+1)-1;pays();AU.play('book')});
T_('Empty the dough',()=>{S.d[S.lv]=1;setAct('knead')});T_('Golden Whisk',()=>{fill_(S.lv,max(2,S.ov[S.lv]));EV.gold={t:0};evt('gold')});
T_('Gulls on the belt',()=>{const k=S.lv;fill_(k,max(3,S.ov[k]));EV.bug={k,t:0,s:ARC*.85};evt('bug');setAct('top')});T_('Night bake',()=>{EV.night=26;evt('night')});
T_('Dough bubbles',()=>{const k=S.lv;BUB.length=0;for(const[x,z]of[[-.3,.2],[.35,.1],[0,-.4]])BUB.push({k,t:0,x,z});setAct('knead')});T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+'+fmt(n),n?'':'Build an oven first')});
T_('Jump to the whole world',()=>{while(S.lv<4){fill_(S.lv,NO);if(!openMap())break}for(let k=0;k<5;k++)for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));fill_(4,4);S.c=max(S.c,ovCost(4)*5);pots();act='knead';home0()});
T_('See the ending',()=>{while(S.lv<4){fill_(S.lv,NO);if(!openMap())break}fill_(4,NO);pots();if(!FIN)finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Biggest_Bakery_Ever_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

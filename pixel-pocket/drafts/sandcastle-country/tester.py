# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Sandcastle_Country.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('sandcastle-country-save-v1','sandcastle-country-test-v1');r('<title>Sandcastle Country</title>','<title>Sandcastle Country test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn');$('testb').append(q)};
const fill_=(k,n)=>{while(S.n[k]<n){KO[k][S.n[k]]=T;S.n[k]++;S.p[k]=0}dirty=1;prK='';wishes(k);pays()};
T_('1000 times the shells',()=>{S.c=max(1e4,S.c*1000)});
T_('Finish this castle',()=>{if(!isFull(S.lv))pile(S.lv,need(S.lv)+1);goCur()});
T_('6 castles on this map',()=>{fill_(S.lv,max(6,S.n[S.lv]));goCur()});
T_('All but the last castle',()=>{const k=S.lv;fill_(k,NO-1);if(!isFull(k))S.p[k]=CO[k][NO-1]*.97;goCur()});
T_('Fill the pail',()=>{BK_=cap(S.lv);goCur()});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++)for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);pays()});
T_('Grant every wish here',()=>{for(let i=0;i<(S.lv+1)*NW;i++)S.who[i]=1;pays();AU.play('who')});
T_('Find every treasure',()=>{for(let i=0;i<(S.lv+1)*NF;i++)S.fd[i]=1;pays();AU.play('find')});
T_('A moat round all',()=>{for(let k=0;k<=S.lv;k++)for(let i=0;i<S.n[k];i++)S.mo[k*NO+i]=1;dirty=1;wishes(S.lv);pays();AU.play('moat')});
T_('Golden Pail',()=>{fill_(S.lv,max(2,S.n[S.lv]));EV.gold={t:0};evt('gold')});
T_('Puppy',()=>{fill_(S.lv,max(2,S.n[S.lv]));EV.pup={k:S.lv,t:0,a:OA(S.n[S.lv]%NO)+.5};evt('pup',{k:S.lv});goCur()});
T_('Night time',()=>{EV.night=26;evt('night')});T_('High tide',()=>{EV.tide=20;evt('tide')});
T_('Pretend I was away 4 hours',()=>{const n=away(14400);awayP(14400);earn(n);say('+'+fmt(n),n?'':'Build a castle first')});
T_('Jump to Sandcastle Country',()=>{while(S.lv<4){fill_(S.lv,NO);if(!openMap())break}for(let k=0;k<5;k++)for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));fill_(4,4);S.c=max(S.c,1e3*VM[4]);home0()});
T_('See the ending',()=>{while(S.lv<4){fill_(S.lv,NO);if(!openMap())break}fill_(4,NO);if(!FIN)finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Sandcastle_Country_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

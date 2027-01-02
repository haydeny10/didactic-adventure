# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Trillion_Ant_Empire.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('trillion-ant-empire-save-v1','trillion-ant-empire-test-v1');r('<title>Trillion Ant Empire</title>','<title>Trillion Ant Empire test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn alt');$('testb').append(q)};
const carry=(k,f)=>{const n=floor(NI*f);for(const o of[...PL[k]].filter(o=>o.i<NI).sort((a,z)=>a.t-z.t)){if(nGone(k)>=n)break;if(!gone(k,o.i)){S.hp[k][o.i]=0;S.book[k*NK+o.t]=1;KT[k][o.i]=T}}TR.splice(0,TR.length,...TR.filter(t=>!gone(t.k,t.i)));EV.bug=null;dirty=31;share(k);pays()};
T_('1000 times the crumbs',()=>{S.c=max(1e4,S.c*1000)});
T_('Carry off half of this map',()=>{carry(S.lv,.5);goMap(S.lv)});
T_('All but the last one',()=>{const k=S.lv;carry(k,(NI-1)/NI);const o=PL[k].find(o=>o.i<NI&&!gone(k,o.i));if(o){auto(k,o.i,0);S.hp[k][o.i]=o.hp*.002}goMap(k)});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++){for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);share(k)}pays()});
T_('Be friends with everyone',()=>{for(let k=0;k<=S.lv;k++)for(let j=0;j<NF;j++)S.hp[k][NI+j]=0;TR.splice(0,TR.length,...TR.filter(t=>!gone(t.k,t.i)));pays();AU.play('pal')});
T_('Draw trails for me',()=>{const k=S.lv;for(const o of PL[k]){if(trOf(k).length>=maxTr(k))break;if(!gone(k,o.i)&&o.i<NI+NF)auto(k,o.i,0)}goMap(k)});
T_('Falling crumbs',()=>{flyTo({b:S.lv,D:S.lv>3?110:70,x:0,z:0},1);EV.bubT=0});T_('Golden beetle',()=>{EV.gold={t:0};evt('gold')});
T_('Grumpy stag beetle',()=>{const k=S.lv;if(!trOf(k).length){const o=PL[k].find(o=>!gone(k,o.i));auto(k,o.i,0)}const t=trOf(k)[0],p=t.p[floor(t.p.length*.5)];EV.bug={k,tr:t,x:p[0],z:p[1],t:0};share(k);evt('bug',EV.bug);flyTo({b:k,D:50,x:p[0],z:p[1]},1)});T_('Marching band',()=>{EV.band=20;evt('band')});
T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+'+fmt(n)+' crumbs',n?'':'Draw a trail first')});
T_('Jump to the whole world',()=>{while(S.lv<4){carry(S.lv,1);if(!openMap())break}for(let k=0;k<5;k++)for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));carry(4,.3);S.c=max(S.c,1e15);share(4);pays();goMap(4)});
T_('See the ending',()=>{while(S.lv<4){carry(S.lv,1);if(!openMap())break}carry(4,1);if(!FIN)finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Trillion_Ant_Empire_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

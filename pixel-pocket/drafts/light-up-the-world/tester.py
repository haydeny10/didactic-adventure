# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Light_Up_the_World.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('light-up-the-world-save-v1','light-up-the-world-test-v1');r('<title>Light Up the World</title>','<title>Light Up the World test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn alt');$('testb').append(q)};
const lightAll=(k,left)=>{let g=1;while(g){g=0;for(let i=1;i<NP;i++){if(NP-nLit(k)<=left)break;const e=canJoin(k,i);if(e>=0&&k<=S.lv){const a=EDGE[k][e][0]===i?EDGE[k][e][1]:EDGE[k][e][0];S.lit[k][i]=1;S.str[k][e]=1;S.col[k][i]=S.col[k][a];CH[k][i]=.5;BORN[k][i]=SBORN[k][e]=T+random();g=1}}}};
T_('1000 times the glow',()=>{S.c=max(1e4,S.c*1000)});
T_('All but one place here',()=>{const k=S.lv;lightAll(k,1);S.c=max(S.c,base(k)*pow(GR,NP)*3);goMap(k)});
T_('Light this whole map',()=>{const k=S.lv;lightAll(k,0);if(k>3){if(!S.done)finale()}else goMap(k)});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++){for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);crew(k)}});
T_('Own every colour',()=>{S.know.fill(1);for(let k=0;k<=S.lv;k++)for(let i=0;i<NP;i++)if(S.lit[k][i])S.col[k][i]=(i*5+k)%NC;if(paintM)chips()});
T_('Every extra string',()=>{for(let k=0;k<=S.lv;k++)EDGE[k].forEach(([a,c],e)=>{if(S.lit[k][a]&&S.lit[k][c]&&!S.str[k][e]){S.str[k][e]=1;SBORN[k][e]=T+random()}});AU.play('string')});
T_('Fireflies',()=>{flyTo({b:S.lv,D:S.lv>3?100:80,x:0,z:0},1);for(let i=0;i<3;i++)swarm()});T_('Shooting star',()=>{EV.shot={t:0};evt('shot')});
T_('Possum',()=>{const k=S.lv,i=S.lit[k].lastIndexOf(1);EV.pos={k,i,t:0};const[x,z]=POS[k][i];flyTo({b:k,D:60,x,z},1)});T_('Festival',()=>{const k=S.lv,i=S.lit[k].lastIndexOf(1);EV.fest={k,i,t:0};evt('fest',EV.fest);const[x,z]=POS[k][i];flyTo({b:k,D:70,x,z},1)});
T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+'+fmt(n)+' glow',n?'':'Hire somebody first')});
T_('Jump to the whole world',()=>{while(S.lv<4){lightAll(S.lv,0);if(!openMap())break}for(let k=0;k<5;k++){for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));crew(k)}S.know.fill(1,0,10);S.c=max(S.c,1e13);goMap(4)});
T_('See the ending',()=>{while(S.lv<4){lightAll(S.lv,0);if(!openMap())break}lightAll(4,0);crew(4);finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Light_Up_the_World_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

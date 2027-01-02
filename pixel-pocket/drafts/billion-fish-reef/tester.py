# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Billion_Fish_Reef.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('billion-fish-reef-save-v1','billion-fish-reef-test-v1');r('<title>Billion Fish Reef</title>','<title>Billion Fish Reef test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn alt');$('testb').append(q)};
const grow=(k,f)=>{const L=Array.from(CX[k],(x,c)=>[Math.hypot(x,CZ[k][c]),c]).sort((a,z)=>a[0]-z[0]),kn=S.know.map((v,i)=>v?i:-1).filter(v=>v>=0).slice(-6);let n=floor(NCELL[k]*f);for(const[,c]of L){if(NP[k]>=n)break;if(!S.cell[k][c]){setCell(k,c,kn[floor(vnoise(CX[k][c]*.17+k*7,CZ[k][c]*.17)*kn.length*.999)]);CH[k][c]=.5;evt('cell',{k,c,t:S.cell[k][c]-1})}}};
T_('1000 times the pearls',()=>{S.c=max(1e4,S.c*1000)});
T_('Grow half of this map',()=>{const k=S.lv;grow(k,max(.5,NP[k]/NCELL[k]+.2));after(k,0);goMap(k)});
T_('Grow all but a little',()=>{const k=S.lv;grow(k,.97);after(k,0);S.c=max(S.c,cellCost(k)*100);goMap(k)});
T_('Cover this whole map',()=>{const k=S.lv;grow(k,1);after(k,0);if(k<4)goMap(k)});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++){for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);help(k)}pays()});
T_('Own every coral',()=>{S.know.fill(1);if(plantM)chips()});
T_('Every fish and old thing',()=>{for(let k=0;k<=S.lv;k++){for(let i=0;i<NB;i++)if(!S.book[k*NB+i]){S.book[k*NB+i]=1;BT[k*NB+i]=T}for(let i=0;i<3;i++)if(!S.mark[k*3+i]){S.mark[k*3+i]=1;MT[k*3+i]=T}}pays();AU.play('book')});
T_('Treasure bubbles',()=>{flyTo({b:S.lv,D:S.lv>3?110:70,x:0,z:0},1);fizz();fizz()});T_('Golden seahorse',()=>{EV.gold={t:0};evt('gold')});
T_('Prickly starfish',()=>{const k=S.lv,c=anyCell(k);EV.star={k,x:CX[k][c],z:CZ[k][c],t:0};evt('star',EV.star);flyTo({b:k,D:50,x:CX[k][c],z:CZ[k][c]},1)});T_('Coral moon',()=>{EV.moon=22;evt('moon')});
T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+'+fmt(n)+' pearls',n?'':'Call a helper first')});
T_('Jump to the whole ocean',()=>{while(S.lv<4){grow(S.lv,1);if(!openMap())break;S.know=S.know.map((v,i)=>COL[i][2]<=S.lv?1:v)}for(let k=0;k<5;k++){for(const u of UK)S.up[k][u]=max(S.up[k][u],min(UP[u][3],4));help(k)}grow(4,.3);after(4,0);S.c=max(S.c,1e14);goMap(4)});
T_('See the ending',()=>{while(S.lv<4){grow(S.lv,1);if(!openMap())break}grow(4,1);if(!FIN)finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:10px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Billion_Fish_Reef_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

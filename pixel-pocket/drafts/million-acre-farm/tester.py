# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Million_Acre_Farm.html').read_text(encoding='utf-8')
def r(a,b):
    global h
    assert a in h,a;h=h.replace(a,b,1)
r('million-acre-farm-save-v1','million-acre-farm-test-v1');r('<title>Million Acre Farm</title>','<title>Million Acre Farm test copy</title>')
r('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">')
J='''
const T_=(n,f)=>{const q=btn(n,()=>{sheet('');f();hud(1);save()},'btn alt');$('testb').append(q)};
T_('1000 times the money',()=>{S.c=max(1e4,S.c*1000)});
T_('All but one paddock here',()=>{const k=S.lv,L=[];for(let f=0;f<NF;f++)if(f!==MID&&!S.own[k][f])L.push(f);L.slice(1).forEach(f=>{S.own[k][f]=1;BORN[k][f]=T;sow(k,f,.5)});S.c=max(S.c,landCost(k)*2);fleet(k);goMap(k)});
T_('Finish this map',()=>{const k=S.lv;for(let f=0;f<NF;f++)if(f!==MID&&!S.own[k][f]){S.own[k][f]=1;BORN[k][f]=T;sow(k,f,.5)}fleet(k);if(k>3){if(!S.done)finale()}else goMap(k)});
T_('Every upgrade +3',()=>{for(let k=0;k<=S.lv;k++){for(const u of UK)S.up[k][u]=min(UP[u][3],S.up[k][u]+3);fleet(k)}});
T_('Know every crop',()=>{S.know.fill(1);for(let k=0;k<=S.lv;k++)patch(k);if(tool==='plant')chips()});
T_('Build the places here',()=>{MARK.forEach((m,i)=>{if(m[0]<=S.lv&&!S.mark[i]){S.mark[i]=1;MGROW[i]=T}});AU.play('mark');flyTo({b,D:60,x:0,z:50},1.4)});
T_('Rain cloud',()=>{goMap(S.lv);EV.cloud=null;EV.rainT=0;EV.cloudT=0});T_('Crows',()=>{EV.crow={k:b,f:S.own[b].lastIndexOf(1),t:0};const[x,z]=cxz(EV.crow.f);flyTo({b,D:50,x,z},1)});
T_('Golden paddock',()=>{EV.gold={k:b,f:S.own[b].indexOf(1),t:0,n:0};evt('gold',{f:EV.gold.f});const[x,z]=cxz(EV.gold.f);flyTo({b,D:50,x,z},1)});T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Hire somebody first')});
T_('Jump to the whole island',()=>{while(S.lv<4){S.own[S.lv]=S.own[S.lv].map((_,f)=>f===MID?0:1);if(!openMap())break}for(let k=0;k<5;k++){for(const u of UK)S.up[k][u]=max(S.up[k][u],5);fleet(k)}S.know.fill(1,0,13);for(let k=0;k<5;k++)patch(k);S.c=max(S.c,1e22);goMap(4)});
T_('See the ending',()=>{while(S.lv<4){S.own[S.lv]=S.own[S.lv].map((_,f)=>f===MID?0:1);if(!openMap())break}S.own[4]=S.own[4].map((_,f)=>f===MID?0:1);for(let k=0;k<5;k++)fleet(k);if(!S.know[13]){S.know.fill(1);for(let k=0;k<5;k++)patch(k)}finale()});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
r('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:12px 9px;padding:8px 0 14px}#testb .btn{font-size:15px;padding:8px 10px}</style>')
(D/'Million_Acre_Farm_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

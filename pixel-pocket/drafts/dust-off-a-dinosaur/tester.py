# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Dust_Off_a_Dinosaur.html').read_text(encoding='utf-8')
h=h.replace('dust-off-a-dinosaur-save-v1','dust-off-a-dinosaur-test-v1').replace('<title>Dust Off a Dinosaur</title>','<title>Dust Off a Dinosaur test copy</title>')
h=h.replace('<p id="stats">','<h3>Test buttons</h3><div id="testb"></div><p id="stats">',1)
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{f();sheet('');hud(1);save()},'btn alt'));const atP=(x,z)=>{if(P.in>=0)hop();P.x=x;P.z=z;solid(P,.4);cs.x=P.x;cs.z=P.z;GL.cut();ME.ft=null};
T_('10 times the money',()=>{S.c=max(1000,S.c*10)});T_('Every upgrade +3',()=>{S.hut=1;for(const k in UP)if(upOpen(k))S.up[k]=min(UP[k][4],S.up[k]+3)});
const openAll=n=>{for(let k=0;k<=n;k++)S.cells[k]=1;season()},stand=(k,v=3)=>{for(let p=0;p<8;p++)S.bone[k][p]=v};
T_('Open the next dig',()=>{S.sold=max(9,S.sold);const k=min(NC-1,topK()+1);openAll(k);atP(SITE[k][0],SITE[k][1]+HALF[k]+2)});T_('All four machines',()=>{S.veh=[1,1,1,1];[0,1,2,3].forEach(home);atP(2.5,4)});
T_('Blow the sand off this dig',()=>{const k=P.c>=0?P.c:topK();SD[k].fill(0);wet_[k]=1;atP(SITE[k][0],SITE[k][1]+HALF[k]+1)});T_('Finish the next dinosaur',()=>{const k=S.bone.findIndex(b=>b.some(v=>v<3));if(k<0)return;if(!S.cells[k])openAll(k);V.forEach(v=>v.bones=v.bones.filter(b=>b[0]!==k));P.bones=P.bones.filter(b=>b[0]!==k);stand(k);atP(STAND[k].px*.5,STAND[k].z+2);setTimeout(()=>wholeCard(k),600)});
T_('Build the eight places',()=>{openAll(NC-1);S.open.fill(1);atP(PLACE[0].x,PLACE[0].z+5)});T_('Back to the shop',()=>atP(0,3));T_('Pretend I was away 4 hours',()=>{const n=away(14400);earn(n);say('+$'+fmt(n),n?'':'Put a bone in the museum first')});T_('Dust devil',()=>{WILD=null;wildT=0});T_('Next order',()=>{S.open[0]=1;S.ord=null;newOrder()});T_('Night time',()=>{S.t=Math.ceil(S.t/420)*420+340});T_('Wake Old Tall Tom',()=>{openAll(NC-1);P.bones=[];V.forEach(v=>v.bones=[]);for(let k=0;k<NC;k++)stand(k);S.hut=S.house=1;rainT=9;ringT=T;armed=0;AU.play('gong');atP(BUD[0]+3,BUD[1]-8);setTimeout(finale,9000)});
'''
i=h.rindex('setTimeout(boot, 30);');h=h[:i]+J.strip()+h[i:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding-bottom:14px}#testb .btn{font-size:15px;padding:8px 12px 12px}</style>',1)
(D/'Dust_Off_a_Dinosaur_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

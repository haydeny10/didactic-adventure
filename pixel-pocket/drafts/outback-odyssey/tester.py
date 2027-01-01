# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Outback_Odyssey.html').read_text(encoding='utf-8')
h=h.replace('outback-odyssey-save-v1','outback-odyssey-test-v1').replace('outback-odyssey-album-v1','outback-odyssey-testalbum-v1').replace('<title>Outback Odyssey</title>','<title>Outback Odyssey test copy</title>')
B='<h3 id="testh">Test buttons</h3><div class="two" id="testb"></div>'
h=h.replace('</div></div></div>\n<script>',B+'</div></div></div>\n<script>',1);assert B in h
J='''
const T_=(n,f)=>$('testb').append(btn(n,()=>{shut();f();save()},'btn alt'));const atW=w=>{const q=WHO[w];fadeTo=()=>{putCar(q.sx,q.sz,q.d);camP[3]=0}};
T_('$1000 more',()=>{S.cash+=1000});T_('Every ute part',()=>{for(const g of SHOP)S.up[g[0]]=g[3].length;applyUp();toast('All fitted')});
T_('Go to the job',()=>{const a=S.job&&jobAim();if(!a)return toast('No job with a place to go');const s=stepDef();s.k==='go'?atW(s.t):fadeTo=()=>{putCar(a[0]+14,a[1]+14,atan2(-14,-14));camP[3]=0}});
T_('Finish this step',()=>{if(S.job)nextStep();else toast('No job on')});
T_('Next friend',()=>{const i=PAL.findIndex((f,i)=>!S.pals.includes(i)&&palOf(f.t)===i);if(i<0)return toast('Everybody is done');dropJob();atW(PAL[i].t)});
T_('Ready for the last job',()=>{S.met=1;S.pals=PAL.map((_,i)=>i).filter(i=>i<17);dropJob();atW(8)});
T_('See the dance',()=>{S.met=1;dropJob();startDance()});T_('Next lost thing',()=>{const i=LOSTP.findIndex((_,i)=>!S.lost.includes(i));if(i<0)return;const l=LOSTP[i];fadeTo=()=>{putCar(l.x+40,l.z,-PI/2);camP[3]=0}});
T_('Next Big Thing',()=>{let i=BIGP.findIndex((_,i)=>!S.snaps.includes('B'+i));i=max(0,i);const b=BIGP[i],r=roadPts[BIG[i][0]].p;let k=r.findIndex(p=>p[0]===b.rx&&p[1]===b.rz);const p=r[max(0,k-3)];fadeTo=()=>{putCar(p[0],p[1],atan2(b.x-p[0],b.z-p[1]));camP[3]=0}});T_('Evening, to camp',()=>{S.tod=19.5;toast('Drive off the road and stop')});
boot();
'''
i=h.rindex('boot();');h=h[:i]+J.strip()+h[i+7:]
h=h.replace('</style>','#testh,#testb{grid-column:1/-1;margin-top:0}#testh{font:400 18px/1 Alfa;margin-top:20px}#menu .card{max-height:100%}</style>',1)
(D/'Outback_Odyssey_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

# python3 tester.py   after build.py: a copy with jump-ahead buttons in the menu and its own save
from pathlib import Path
D=Path(__file__).parent;h=(D/'Briarstead.html').read_text(encoding='utf-8')
assert 'briarstead-save-v1' in h
h=h.replace('briarstead-save-v1','briarstead-test-v1').replace('<title>Briarstead</title>','<title>Briarstead test copy</title>')
J='''<script>'''+(D/'fulltown.js').read_text()+'''
addEventListener('load',()=>{const m=()=>{const b=document.getElementById('stats');if(!b||document.getElementById('testb'))return;const d=document.createElement('div');d.id='testb';d.innerHTML='<h3>Test buttons</h3>';b.before(d);const T_=(n,f)=>{const x=document.createElement('button');x.className='btn alt';x.textContent=n;x.onclick=()=>{B_.close();f();B_.hud(1);B_.save()};d.append(x)};const {S,R,T,L}=B_;const go=(x,z)=>B_.travel(x,z);
T_('Fill every store',()=>{for(const k in S.res)S.res[k]=k==='coin'?S.res.coin+500:R.cap(S)});T_('All the best tools',()=>{for(const k in R.TOOLS)S.tool[k]=R.TOOLS[k].n.length-1});T_('A finished village',()=>{fullTown(1);go(0,18)});T_('A finished town',()=>{fullTown(2);go(0,18)});T_('The whole town and castle',()=>{fullTown(3);go(0,42)});T_('Morning',()=>{S.hour=8});T_('Sunset',()=>{S.hour=18.2});T_('Night',()=>{S.hour=22});for(const t of L.TOWNS)T_('Go to '+t.n,()=>go(t.x+5,t.z+5));T_('Finish my favour',()=>{for(const k in S.ally){const a=S.ally[k];if(a.done)continue;const s=R.ALLY[k].steps[a.st];if(s){if(s.give)for(const q in s.give)S.res[q]=Math.max(S.res[q],s.give[q]);a.got=9;if(s.hunt){S.hunted=S.hunted||{};for(const q in s.hunt)S.hunted[q]=(S.hunted[q]||0)+9}}}});T_('Next old chest',()=>{const c=T.CH.find(c=>!S.chest[c.c.id]);c&&go(c.c.x+1,c.c.z+1)});T_('A horse',()=>{if(!R.has(S,'stable')){const b={id:S.nb++,k:'stable',x:B_.P.x+14,z:B_.P.z+4,r:0,lv:1};S.b.push(b);T.put(b,1)}B_.callHorse()})};new MutationObserver(m).observe(document.getElementById('sheet'),{childList:true})});
</script></body>'''
i=h.rindex('</body>');h=h[:i]+J+h[i+7:]
h=h.replace('</style>','#testb{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:14px 0}#testb h3{grid-column:1/-1}#testb .btn{font-size:15px;padding:8px}</style>',1)
(D/'Briarstead_test.html').write_text(h,encoding='utf-8');print('test copy',len(h)//1024,'KB')

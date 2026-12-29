"""makes Vailani_all_unlocked.html from the built game: both islands finished, its own save and a Test button. Run build.py first."""
from pathlib import Path
D=Path(__file__).parent;s=(D/'Vailani_Falls.html').read_text(encoding='utf-8')
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
R("SAVE = 'vailani-falls-v1'","SAVE = 'vailani-test-v1'")
s=s.replace("'vailani-options'","'vailani-test-options'")
R("function fresh() {","function fresh() { fresh0(); unlocked(); } function fresh0() {")
R("moreAct(a, v) { if (a === 'tp')","moreAct(a, v) { if (a === 'test') { testAct(v); return 1; } if (a === 'tp')")
R("<title>Vailani Falls</title>","<title>Vailani Falls, all unlocked</title>")
R('content="Vailani Falls is a cosy','content="A test copy of Vailani Falls with everything unlocked and a panel of test buttons. Vailani Falls is a cosy')
R("<p>Seven castaways. One sleeping island.</p>","<p>Test copy, everything unlocked</p>")
R('<div id="side" hidden>','<div id="side" hidden><button data-a="p:test" id="testb" aria-label="Test buttons">Test</button>')
R("</style></head>","#side #testb{background:#ffd23a;color:#4a2c1c;font-weight:900;font-size:13px;padding:0}.tsg{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:6px 0 14px}.tsg button{background:#2aa89c;color:#fff;border-radius:16px;padding:13px 6px;font-weight:900;box-shadow:0 3px 0 #1c7a72}#pb h3{margin:0}</style></head>")
i=s.rindex("</script></body>");s=s[:i]+"\n"+(D/'tester.js').read_text(encoding='utf-8')+s[i:]
(D/'Vailani_all_unlocked.html').write_text(s,encoding='utf-8');print('Vailani_all_unlocked.html',len(s)//1024,'KB')

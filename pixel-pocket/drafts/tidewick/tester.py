"""makes Tidewick_all_unlocked.html from the built game: everything open, a big town to start, its own save and a Test button. Run build.py first."""
from pathlib import Path
D=Path(__file__).parent;s=(D/'Tidewick.html').read_text(encoding='utf-8')
def R(a,b):
    global s
    assert s.count(a)>=1,a[:70];s=s.replace(a,b,1)
R("KEY = 'tidewick-save-v1', OKEY = 'tidewick-options-v1'","KEY = 'tidewick-test-v1', OKEY = 'tidewick-test-options-v1'")
R("open = t => { const a = B[t].at;","open = t => { return 1; const a = B[t].at;")
R("<title>Tidewick</title>","<title>Tidewick, all unlocked</title>")
R('content="Tidewick is a 3D','content="A test copy of Tidewick with everything unlocked and a panel of test buttons. Tidewick is a 3D')
R("<p>Settle an island. Look after its folk.</p>","<p>Test copy, everything unlocked</p>")
R('<button data-a="turn" aria-label="Turn the view">','<button data-a="test" style="background:var(--mus);color:var(--ink)">Test</button><button data-a="turn" aria-label="Turn the view">')
R("/* ---- starting up ---- */","const TESTTOWN = "+repr((D/'test_town.json').read_text())+";\n"+(D/'tester.js').read_text(encoding='utf-8')+"/* ---- starting up ---- */")
(D/'Tidewick_all_unlocked.html').write_text(s,encoding='utf-8');print(len(s)//1024,'KB')

"""makes Tidewick_all_unlocked.html from the built game: everything open, a big town to start, its own save and a Test button. Run build.py first."""
from pathlib import Path
D=Path(__file__).parent;s=(D/'Tidewick.html').read_text(encoding='utf-8')
def R(a,b):
    global s
    assert s.count(a)>=1,a[:70];s=s.replace(a,b,1)
BASE=s
def make(out,key,title,sub,town,full):
    global s
    s=BASE
    R("KEY = 'tidewick-save-v1', OKEY = 'tidewick-options-v1'",f"KEY = 'tidewick-{key}-v1', OKEY = 'tidewick-{key}-options-v1'")
    R("open = t => { const a = B[t].at;","open = t => { return 1; const a = B[t].at;")
    if full: R("const fill = b => {","const fill = b => { return 1;")
    R("<title>Tidewick</title>",f"<title>{title}</title>")
    R('content="Tidewick is a 3D',f'content="{sub} Tidewick is a 3D')
    R("<p>Settle an island. Look after its folk.</p>","<p>The finished kingdom</p>" if full else "<p>Test copy, everything unlocked</p>")
    R('<button data-a="turn" aria-label="Turn the view">','<button data-a="test" style="background:var(--mus);color:var(--ink)">Test</button><button data-a="turn" aria-label="Turn the view">')
    R("/* ---- starting up ---- */","const TESTTOWN = "+repr((D/town).read_text())+";\n"+(D/'tester.js').read_text(encoding='utf-8')+"/* ---- starting up ---- */")
    if full:
        R("'Load the big town'","'Put the kingdom back'")
        R("isl = 0; const h = harb(0)","isl = 0; const h = S.b.find(b => b.t === 'castle' && b.is === 0) || harb(0)")
    (D/out).write_text(s,encoding='utf-8');print(out,len(s)//1024,'KB')
make('Tidewick_all_unlocked.html','test','Tidewick, all unlocked','A test copy of Tidewick with everything unlocked and a panel of test buttons.','test_town.json',0)
if (D/'full_town.json').exists(): make('Tidewick_finished_kingdom.html','full','Tidewick, the finished kingdom','Tidewick with everything already built and fully upgraded: a great castle, walled cities on six islands, a full fleet and allied lords.','full_town.json',1)

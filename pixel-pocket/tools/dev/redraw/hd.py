D='/home/claude/didactic-adventure/pixel-pocket/tools/dev/redraw/'
exec(open(D+'edit.py').read()); exec(open(D+'auto.py').read())
STILL="/* a still picture painted at full detail (3 painted pixels to a unit) */\nconst still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);\n"
HEAD="const g = ART.start(W, H, '%s'), K = '#1a1a2a';\nconst { R: Q, el, oe, tri, line, art } = EDU;\n"
def fix(i,L):
    p=i+'/game.js';s=open(p).read()
    for a,b in L:
        assert a in s,(i,a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)

def _done(s):
    s.s=auto(s.s); open(s.p,'w').write(s.s); use(s.i)
F.done=_done

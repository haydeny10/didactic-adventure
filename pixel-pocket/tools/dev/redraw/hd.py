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
import re
def setup(i,bg,still=True,const=''):
    """start a redraw: swap PP.screen + 'const g = PP.x, K = ..' for the art kit header; other consts on that line are kept"""
    f=F(i); s=f.s; m=re.search(r"PP\.screen\(W, H, '#[0-9a-f]+'\);",s); assert m,i
    wide=''; s=s[:m.start()]+'@@'+s[m.end():]
    m=re.search(r"const g = PP\.x(, K = '#[0-9a-f]+')?(, )?([^\n]*?);",s); assert m,i
    rest=m[3]; s=s[:m.start()]+(('const '+rest+';') if rest else '')+s[m.end():]
    s=re.sub(r"\nconst K = '#[0-9a-f]+';",'',s)
    s=re.sub(r"\nconst K = '#[0-9a-f]+', ",'\nconst ',s)
    f.s=s.replace('@@',HEAD%bg+(STILL if still else '')+const); return f

import json
def use(i):
    m=json.load(open(i+'/meta.json')); m['uses']=['learn.js','art.js']+[u for u in m.get('uses',[]) if u not in('learn.js','art.js')]; json.dump(m,open(i+'/meta.json','w'))
class F:
    def __init__(s,i): s.p=i+'/game.js'; s.i=i; s.s=open('/tmp/old/'+i+'.js').read()
    def rep(s,a,b):
        assert s.s.count(a)>=1,(s.i,a[:90]); s.s=s.s.replace(a,b)
    def cut(s,a,b,n):
        i=s.s.index(a); j=s.s.index(b,i) if b else len(s.s); s.s=s.s[:i]+n+s.s[j:]
    def done(s): open(s.p,'w').write(s.s); use(s.i)

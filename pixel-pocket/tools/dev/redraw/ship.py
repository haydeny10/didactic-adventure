# ship.py "commit message" ids... : note the games as done, rebuild pages, commit, push live
import sys,subprocess as sp,json
D='/home/claude/didactic-adventure/';P=D+'pixel-pocket/';msg,ids=sys.argv[1],sys.argv[2:]
T=[json.load(open(P+'originals/'+i+'/meta.json'))['title'] for i in ids]
p=P+'tools/dev/redraw/todo.txt';L=open(p).read().split();open(p,'w').write('\n'.join(i for i in L if i not in ids)+'\n')
p=D+'CLAUDE.md';s=open(p).read();a='Hand-redrawn on top of that: ';i=s.index(a);j=s.index('.\n',i);old=s[i+len(a):j].split(', ');s=s[:j]+''.join(', '+t for t in T if t not in old)+s[j:];open(p,'w').write(s)
r=lambda c,d=P:print(sp.run(c,shell=True,cwd=d,capture_output=True,text=True).stdout[-300:])
r('cd tools && python3 build_thumbs.py | tail -1 && python3 build_pages.py | tail -1');r('node tools/dev/home.js | tail -3')
r("git add -A -- . ':!pixel-pocket/tools/__pycache__' && git commit -qm '"+msg+"' && git push -q origin HEAD:claude/art-upgrade-all 2>&1 && git push origin HEAD:claude/hello-qryvxm 2>&1 | tail -1; git log --oneline -1",D)
print('left',len(open(P+'tools/dev/redraw/todo.txt').read().split()))

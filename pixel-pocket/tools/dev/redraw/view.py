# view.py id [from-text]: drawing lines in full, other long lines shortened
import sys,re
i=sys.argv[1];s=open(i+'/game.js').read()
if len(sys.argv)>2: s=s[s.index(sys.argv[2]):]
D=re.compile(r'PP\.(rect|text|button|box|rrect|sprite|glow)|g\.(fill|stroke|draw|arc)|c\.fill|const [A-Z]+ = |^let |vbuttons')
print('=====',i)
for l in s.split('\n'):
    if len(l)>5000: print(l[:600],'...LONG...'); continue
    print(l if D.search(l) or len(l)<170 else l[:150]+' ...')

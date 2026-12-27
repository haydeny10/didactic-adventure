cd /home/claude/reel; rm -f st*.jpg; python3 - <<'P'
s=open('/home/claude/siege/Castle_Siege.html').read()
import re
for n in ('pop','toast','card','hud','dawn','lostIt'): 
    k=re.findall(r'const '+n+r' = ',s); s=s.replace('const '+n+' = ','let '+n+' = ')
    print(n,len(k),end=' ')
open('film.html','w').write(s)
P
timeout 112 node film.js still $1; python3 - <<'P'
from PIL import Image
import glob
L=sorted(glob.glob('/home/claude/reel/st*.jpg'),key=lambda s:int(s.split('/st')[-1][:-4]))
o=Image.new('RGB',(300*min(7,len(L)),534*((len(L)+6)//7)))
for i,f in enumerate(L): o.paste(Image.open(f).resize((300,534)),(i%7*300,i//7*534))
o.save('/tmp/p.png')
P

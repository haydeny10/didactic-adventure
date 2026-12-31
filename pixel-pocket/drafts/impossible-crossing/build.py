# python3 build.py  joins src/ into Impossible_Crossing.html (levels unlock one by one)
# and Impossible_Crossing_all_unlocked.html (every level open, for the owner to test)
import os
d=os.path.dirname(os.path.abspath(__file__))
s=''.join(open(d+'/src/'+f).read() for f in('head.html','view.js','rules.js','draw.js','board.js','ui.js'))
open(d+'/Impossible_Crossing.html','w').write(s)
a='save.unlocked=Math.max(1,Math.min(30,save.unlocked|0));'
assert s.count(a)==1
open(d+'/Impossible_Crossing_all_unlocked.html','w').write(s.replace(a,'save.unlocked=30;'))

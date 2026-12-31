# python3 build.py  joins src/ into Impossible_Lap.html (levels unlock one by one)
# and Impossible_Lap_all_unlocked.html (every level open, for the owner to test)
import os
d=os.path.dirname(os.path.abspath(__file__))
s=''.join(open(d+'/src/'+f).read() for f in('head.html','rules.js','levels.js','draw.js','ui.js'))+'</script></body></html>\n'
open(d+'/Impossible_Lap.html','w').write(s)
a='save.unlocked=Math.max(1,Math.min(30,save.unlocked|0));'
assert s.count(a)==1
open(d+'/Impossible_Lap_all_unlocked.html','w').write(s.replace(a,'save.unlocked=30;'))

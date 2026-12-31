# python3 build.py  joins src/ into Googol_Sheep.html, and Googol_Sheep_test.html (own save, buttons to jump ahead, for the owner)
import os
d=os.path.dirname(os.path.abspath(__file__))
s=''.join(open(d+'/src/'+f).read() for f in('head.html','base.js','rules.js','facts.js','draw.js','ui.js'))
end='</script></body></html>\n'
open(d+'/Googol_Sheep.html','w').write(s+end)
assert s.count("KEY='googol-sheep-v1'")==1
open(d+'/Googol_Sheep_test.html','w').write(s.replace("KEY='googol-sheep-v1'","KEY='googol-sheep-test-v1'")+open(d+'/src/tester.js').read()+end)

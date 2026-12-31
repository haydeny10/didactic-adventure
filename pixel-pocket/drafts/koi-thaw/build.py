# python3 build.py  joins src/ into Koi_Thaw.html, and Koi_Thaw_test.html (own save, buttons to jump ahead, for the owner)
import os
d=os.path.dirname(os.path.abspath(__file__))
s=''.join(open(d+'/src/'+f).read() for f in('head.html','base.js','rules.js','draw.js','ui.js'))
end='</script></body></html>\n'
open(d+'/Koi_Thaw.html','w').write(s+end)
assert s.count("KEY='koi-thaw-v1'")==1
t=s.replace("KEY='koi-thaw-v1'","KEY='koi-thaw-test-v1'")+open(d+'/src/tester.js').read()+end
open(d+'/Koi_Thaw_test.html','w').write(t)

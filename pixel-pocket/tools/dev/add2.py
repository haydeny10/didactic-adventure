import json,re,sys
import os
P=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
H=P+'site/index.html'; s=open(H).read()
G=json.load(open(sys.argv[1]))
ent=''
for g in G:
    ent+="    {id:'%s', name:%s, tags:%s, isNew:true, by:'Pixel Pocket', own:true,\n     note:'an original game made for this store',\n     alt:%s,\n     text:%s,\n     how:%s},\n"%(g['id'],json.dumps(g['name']).replace('"',"'"),json.dumps(g['tags']).replace('"',"'").replace(',',', '),json.dumps(g['alt']),json.dumps(g['text']),json.dumps(g['how']))
anchor="    {id:'lucky-charm',"
for g in G: assert "id:'%s'"%g['id'] not in s, g['id']
s=s.replace(anchor,ent+anchor)
m=re.search(r'const TAGS = (\{.*?\});\n',s); TG=json.loads(m.group(1))
for g in G: TG[g['id']]=g['tl']
s=s[:m.start(1)]+json.dumps(TG,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
m=re.search(r"const LATEST = \[(.*?)\];",s); old=[x.strip().strip("'") for x in m.group(1).split(',')]
new=([g['id'] for g in G]+old)[:20]
s=s[:m.start(1)]+','.join("'%s'"%x for x in new)+s[m.end(1):]
picks=[g['id'] for g in G if g.get('pick')]
if picks:
    m=re.search(r"const PICKS = \[(.*?)\];",s,re.S); s=s[:m.start(1)]+''.join("'%s',"%p for p in picks)+s[m.start(1):]
names=[g['name'] for g in G]
s=s.replace(', originals made for this store',', '+', '.join(names)+', originals made for this store',1)
for g in G:
    if g.get('kb'):
        s=re.sub(r"const NEEDS_KB = \[","const NEEDS_KB = ['%s',"%g['id'],s,1)
open(H,'w').write(s)
B=P+'tools/build_pages.py'; b=open(B).read()
a="'nugget-gully': 'Gold Rush Clicker',"; assert a in b
b=b.replace(a,a+' '+' '.join("'%s': '%s',"%(g['id'],g['kw']) for g in G))
open(B,'w').write(b); print('ok',len(G))

# The unlisted page /impossible-crossing/ (noindex; not in the store, menus or sitemap): python3 drafts/impossible-crossing/site_page.py, from pixel-pocket, after build.py
from pathlib import Path
O=Path('site/impossible-crossing');O.mkdir(exist_ok=True);h=Path('drafts/impossible-crossing/Impossible_Crossing.html').read_text(encoding='utf-8')
assert h.count('<title>')==1;(O/'index.html').write_text(h.replace('<title>','<meta name="robots" content="noindex"><title>'),encoding='utf-8')
H=Path('site/_headers');s=H.read_text(encoding='utf-8')
if '/impossible-crossing/*' not in s:H.write_text(s.replace('/canoe-race/*\n','/impossible-crossing/*\n  Cache-Control: public, max-age=300, no-transform\n  X-Robots-Tag: noindex\n\n/canoe-race/*\n',1),encoding='utf-8')
print('page made')

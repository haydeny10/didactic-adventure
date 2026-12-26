"""Build Pixel Pocket original games.

Each game lives in pixel-pocket/originals/<id>/ with:
  game.js     the game code (uses the shared PP kit in originals/kit.js)
  meta.json   {"title": ..., "bg": "#hex", "desc": "one line for search", "uses": ["idle.js"] (optional extra kit files)}
The script writes pixel-pocket/site/games/<id>/index.html: one self-contained page.
Usage: python3 tools/build_originals.py [id ...]
"""
import json, os, sys, html
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'originals')
OUT = os.path.join(ROOT, 'site', 'games')
SHIM = ("<script>/* store copy: the store's frame blocks browser storage, so keep saves in memory while the page is open */\n"
 "(function(){try{window.localStorage.getItem('x')}catch(e){var m={},s={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},"
 "setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null}};"
 "Object.defineProperty(s,'length',{get:function(){return Object.keys(m).length}});try{Object.defineProperty(window,'localStorage',{value:s,configurable:true})}catch(e2){}}})();</script>")
AROUND = {i: l.split(':')[0] for l in open(os.path.join(SRC, 'around.txt'), encoding='utf-8') if l[:1] not in '#\n' for i in l.split(':')[1].split()}
def build(gid):
    d = os.path.join(SRC, gid)
    meta = json.load(open(os.path.join(d, 'meta.json'), encoding='utf-8'))
    parts = [open(os.path.join(SRC, 'kit.js'), encoding='utf-8').read()]
    parts.append(open(os.path.join(SRC, 'live.js'), encoding='utf-8').read() + "\nLIVE.theme = '" + AROUND.get(gid, 'dream') + "';")
    for u in meta.get('uses', []):
        parts.append(open(os.path.join(SRC, u), encoding='utf-8').read())
    parts.append(open(os.path.join(d, 'game.js'), encoding='utf-8').read())
    js = '\n'.join(parts)
    assert '</script' not in js.lower()
    page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
{SHIM}
<!--
{meta['title']} by Pixel Pocket. An original Pixel Pocket game.
-->
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="{meta.get('bg', '#111')}">
<title>{html.escape(meta['title'])}</title>
<meta name="claude:search" content="{html.escape(meta['desc'])}">
</head>
<body>
<script>
{js}
</script>
</body>
</html>
'''
    os.makedirs(os.path.join(OUT, gid), exist_ok=True)
    open(os.path.join(OUT, gid, 'index.html'), 'w', encoding='utf-8').write(page)
    return len(page)
ids = sys.argv[1:] or sorted(x for x in os.listdir(SRC) if os.path.isdir(os.path.join(SRC, x)))
for g in ids:
    print(g, build(g))

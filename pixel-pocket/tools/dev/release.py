# Puts a tested batch of our own games into the store in one go (run from pixel-pocket).
#   NODE_PATH=/opt/npm-tools/node_modules python3 -B tools/dev/release.py batch.json
# batch.json is the same list add2.py takes, plus for each game:
#   cover  "place | letters | colour | things" (the covers.txt line without the id)
#   pics   {"picturename": "words for it"} for new img= pictures (draw them first, see tools/dev/makers)
#   row    start of the front page row title, e.g. "Idle", "Puzzle", "Card"
#   themes ["water-games", ...] theme pages to add it to
import json, re, sys, subprocess as sp
def show(r):
    print(r.stdout[-400:], r.stderr[-900:])
    if r.returncode: sys.exit(1)
B = json.load(open(sys.argv[1])); ids = [g['id'] for g in B]
run = lambda c, **k: show(sp.run(c, shell=True, capture_output=True, text=True, **k))
s = open('tools/dev/covers.txt').read().rstrip('\n') + '\n'
for g in B:
    s = re.sub(r'(?m)^%s \|.*\n' % g['id'], '', s) + g['id'] + ' | ' + g['cover'] + '\n'
open('tools/dev/covers.txt', 'w').write(s)
w = open('tools/dev/cover_words.py').read(); a = "PICS = dict(x.split('=') for x in '"
assert a in w
n = ''.join(k + '=' + v + ';' for g in B for k, v in g.get('pics', {}).items() if k + '=' not in w)
open('tools/dev/cover_words.py', 'w').write(w.replace(a, a + n))
if '--again' not in sys.argv:
    run('python3 -B tools/dev/add2.py ' + sys.argv[1])
    h = open('site/index.html').read()
    for g in B:
        if not g.get('row'): continue
        i = h.index('const ROWS = ['); j = h.index('\n  ];', i); part = h[i:j]
        new, k = re.subn(r"(\n    \['[^' ]+ %s[^']*', '[^']*', ')" % re.escape(g['row']), lambda m: m.group(1) + g['id'] + ' ', part, count=1)
        assert k == 1, ('row', g['row']); h = h[:i] + new + h[j:]
    open('site/index.html', 'w').write(h)
    b = open('tools/build_pages.py').read()
    for g in B:
        for t in g.get('themes', []):
            b, k = re.subn(r"(\n    \('%s', '[^']*', [PI]\((?:\s*)')" % t, lambda m: m.group(1) + g['id'] + ' ', b, count=1)
            if k != 1: print('(theme picks itself by tag, or is not a list:', t, g['id'] + ')')
    open('tools/build_pages.py', 'w').write(b)
run('node tools/dev/covers.js ' + ' '.join(ids))
run('python3 -B tools/dev/cover_words.py')
run('python3 build_thumbs.py && python3 build_pages.py', cwd='tools')
h = open('site/index.html').read()
print('our own games:', len(re.findall(r"own:true", h)))

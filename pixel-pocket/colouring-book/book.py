"""python3 book.py draft [n ...]  small pictures to check; python3 book.py col n ...  the same in colour"""
import sys, os, numpy as np, cv2, paper, lines, scenes
from concurrent.futures import ProcessPoolExecutor
from paper import Page
def draw(a):
    i, col, out, f = a; cv2.setNumThreads(1); t, sub, fn, seed, kw = scenes.S[i]; p = Page(col, seed, **kw); fn(p); p.frame(t, sub); im = p.a[..., ::-1]
    if f != 1: im = cv2.resize(im, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
    cv2.imwrite(out, im); return out
def gather(ids):
    Page.jobs = []
    for i in ids: t, s, fn, seed, kw = scenes.S[i]; fn(Page(False, seed, **kw))
    j = Page.jobs; Page.jobs = None; lines.make(j)
def run(ids, col, folder, f=1):
    os.makedirs(folder, exist_ok=True); gather(ids)
    with ProcessPoolExecutor(4) as ex: return list(ex.map(draw, [(i, col, f'{folder}/{"c" if col else "p"}{i + 1:02}.png', f) for i in ids]))
if __name__ == '__main__':
    ids = [int(v) - 1 for v in sys.argv[2:]] or range(len(scenes.S)); o = run(ids, sys.argv[1] == 'col', os.environ.get('CB_TMP', '/tmp/cb') + '/draft', .35)
    ims = [cv2.imread(q) for q in o]
    for n in range(0, len(ims), 6): g = ims[n:n + 6]; g += [np.full_like(ims[0], 255)] * (-len(g) % 3); cv2.imwrite(f'{os.environ.get("CB_TMP")}/sheet{n // 6}.png', cv2.resize(np.vstack([np.hstack(g[k:k + 3]) for k in range(0, len(g), 3)]), None, fx=.75, fy=.75, interpolation=cv2.INTER_AREA))

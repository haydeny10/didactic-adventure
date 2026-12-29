import sys, os, cv2, numpy as np, extras, lines; from paper import Page; from concurrent.futures import ProcessPoolExecutor
def one(n): p = Page(n == 'cover', 4); extras.EXTRA[n](p); return cv2.resize(p.a[..., ::-1], None, fx=.3, fy=.3, interpolation=cv2.INTER_AREA)
if __name__ == '__main__':
    N = sys.argv[1:] or list(extras.EXTRA); Page.jobs = []
    for n in N: extras.EXTRA[n](Page(n == 'cover', 4))
    j = Page.jobs; Page.jobs = None; lines.make(j)
    with ProcessPoolExecutor(4) as ex: g = list(ex.map(one, N))
    g += [np.full_like(g[0], 255)] * (-len(g) % 3); cv2.imwrite(os.environ['CB_TMP'] + '/extra.png', np.vstack([np.hstack(g[k:k + 3]) for k in range(0, len(g), 3)]))

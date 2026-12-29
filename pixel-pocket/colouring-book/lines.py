"""Turns shapes.js output into clean black lines on white, with a cut-out mask."""
import json, os, subprocess, hashlib, numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ.get('CB_TMP', '/tmp/cb'); os.makedirs(TMP, exist_ok=True)
def key(j): return os.path.join(TMP, hashlib.md5(json.dumps([j[k] for k in ('n', 'yaw', 'pitch', 'k')]).encode()).hexdigest()[:16])
def make(jobs):
    todo = {}
    for j in jobs:
        if not os.path.exists(key(j) + '.json'): todo[key(j)] = {**{a: b for a, b in j.items() if b is not None}, 'out': key(j)}
    if todo:
        open(TMP + '/jobs.json', 'w').write(json.dumps(list(todo.values()))); subprocess.run(['node', HERE + '/shapes.js', TMP + '/jobs.json'], check=True)
def small(m, n):
    c, l, s, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); keep = s[:, 4] >= n; keep[0] = False; return keep[l]
def lines(j, up=2, col=False, w=3.2, crease=.55, tint=46, speck=26):
    """-> grey picture (0 line, 255 paper), mask 0..1, foot point; up times bigger than it was measured"""
    m = json.load(open(key(j) + '.json')); a = np.fromfile(key(j), np.float32).reshape(m['h'], m['w'], 8); z, c, n, i = a[..., 0], a[..., 1:4], a[..., 4:7], a[..., 7]; on = i > 0; k = m['k']; e = np.zeros(on.shape, bool)
    for ax in (0, 1):
        s = lambda v, d: np.roll(v, -d, ax); both = on & s(on, 1); e |= on ^ s(on, 1)
        step = np.abs(s(z, 1) - z); prev = np.abs(z - s(z, -1)); nxt = np.abs(s(z, 2) - s(z, 1)); flat = np.minimum(prev, nxt)
        e |= both & (step - 2.2 * flat > 1.5)
        e |= both & (np.abs(s(c, 1) - c).sum(-1) > tint)
        both2 = on & s(on, 2); f = both2 & ((s(n, 2) * n).sum(-1) < crease); e |= np.roll(f, 1, ax) & on
    e = small(e, speck); sk = cv2.ximgproc.thinning(e.astype(np.uint8) * 255) if hasattr(cv2, 'ximgproc') else thin(e)
    H, W = e.shape; big = cv2.resize(sk.astype(np.float32) / 255, (W * up, H * up), interpolation=cv2.INTER_LINEAR); r = w * up / 2
    big = cv2.GaussianBlur(big, (0, 0), 1.5 * up); core = (big > .11).astype(np.uint8)
    d = cv2.distanceTransform(1 - core, cv2.DIST_L2, 5); ink = np.clip(r - .8 * up - d + .5, 0, 1); ink = cv2.GaussianBlur(ink, (0, 0), .7)
    mk = cv2.GaussianBlur(cv2.resize(on.astype(np.float32), (W * up, H * up)), (0, 0), up); mk = np.clip((mk - .5) * 4 + .5, 0, 1); mk = np.maximum(mk, ink)
    eye = (np.abs(c - np.array([42, 26, 36])).sum(-1) < 6) & on; eye = cv2.GaussianBlur(cv2.resize(eye.astype(np.float32), (W * up, H * up)), (0, 0), .7 * up); ink = np.maximum(ink, np.clip((eye - .5) * 4 + .5, 0, 1))
    ids = (np.abs(c - np.array([250, 255, 250])).sum(-1) < 1) & on
    if ids.any(): h = cv2.GaussianBlur(cv2.resize(ids.astype(np.float32), (W * up, H * up)), (0, 0), .7 * up); ink = np.maximum(np.minimum(ink, 1 - np.clip((h - .45) * 4 + .5, 0, 1)), np.clip(r - .8 * up - cv2.distanceTransform(1 - cv2.resize((on ^ cv2.erode(on.astype(np.uint8), np.ones((3, 3))).astype(bool)).astype(np.uint8), (W * up, H * up), interpolation=cv2.INTER_NEAREST), cv2.DIST_L2, 5) + .5, 0, 1))
    if col:
        L = np.clip((n * np.array([-.35, .8, .48])).sum(-1), 0, 1)[..., None]; q = np.clip(c * (.72 + .36 * L), 0, 255) + 14 * L ** 3; grow = q.copy(); g = cv2.dilate(q.astype(np.float32), np.ones((3, 3))); grow[~on] = g[~on]
        return 255 * (1 - ink), mk, (m['ax'] * up, m['ay'] * up), cv2.resize(grow.astype(np.float32), (W * up, H * up), interpolation=cv2.INTER_LINEAR)
    return 255 * (1 - ink), mk, (m['ax'] * up, m['ay'] * up)
def thin(e):
    """Zhang-Suen thinning, so every line starts one dot wide"""
    I = np.pad(e, 1).astype(np.uint8)
    while True:
        done = True
        for s in (0, 1):
            P = [np.roll(I, d, (0, 1)) for d in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]; B = sum(p.astype(int) for p in P); A = sum(((P[q] == 0) & (P[(q + 1) % 8] == 1)).astype(int) for q in range(8)); a, b, c, d = P[0], P[2], P[4], P[6]
            g = (a * b * c == 0) & (b * c * d == 0) if s == 0 else (a * b * d == 0) & (a * c * d == 0); x = (I == 1) & (B >= 2) & (B <= 6) & (A == 1) & g
            if x.any(): I[x] = 0; done = False
        if done: return I[1:-1, 1:-1] * 255

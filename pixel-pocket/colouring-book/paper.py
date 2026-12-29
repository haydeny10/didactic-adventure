"""One page of the book: flat backgrounds drawn here, models from lines.py on top. col=True paints the same page in colour."""
import math, random, numpy as np, cv2, lines, os
from PIL import Image, ImageDraw, ImageFont
W, H = 2550, 3300; X0, Y0, X1, Y1 = 130, 130, 2420, 2870; INK = (24, 20, 26); HERE = os.path.dirname(os.path.abspath(__file__)); WHITE = (255, 255, 255)
def font(n): return ImageFont.truetype(HERE + '/fredoka.ttf', n)
def smooth(p, closed=True, n=14):
    p = np.array(p, float); N = len(p); out = []
    for i in range(N if closed else N - 1):
        g = (lambda k: p[k % N]) if closed else (lambda k: p[min(max(k, 0), N - 1)]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for u in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    if not closed: out.append(p[-1])
    return np.array(out)
class Page:
    us = False                                    # American spelling
    jobs = None                                   # a list while only collecting what has to be drawn
    def __init__(s, col=False, seed=1, sky='#bfe6fa'): s.col = col; s.r = random.Random(seed); s.a = np.full((H, W, 3), 255, np.uint8); s.lw = 8; col and s.rect(0, 0, W, H, sky, 0)
    def c(s, h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) if s.col and h else WHITE
    def poly(s, p, fill='#ffffff', lw=None, closed=True, ink=INK):
        lw = s.lw if lw is None else lw; q = np.round(np.array(p) * 16).astype(np.int32)
        if fill is not None: cv2.fillPoly(s.a, [q], s.c(fill), cv2.LINE_AA, 4)
        if lw: cv2.polylines(s.a, [q], closed, ink, lw, cv2.LINE_AA, 4)
    def blob(s, p, fill='#ffffff', lw=None): s.poly(smooth(p), fill, lw)
    def line(s, p, lw=None, curve=True): s.poly(smooth(p, False) if curve else p, None, lw, False)
    def rect(s, x, y, x2, y2, fill='#ffffff', lw=None): s.poly([(x, y), (x2, y), (x2, y2), (x, y2)], fill, lw)
    def oval(s, x, y, a, b=None, fill='#ffffff', lw=None, rot=0):
        b = b or a; t = np.linspace(0, 2 * math.pi, 60, endpoint=False); u, v = a * np.cos(t), b * np.sin(t); s.poly(np.stack([x + u * math.cos(rot) - v * math.sin(rot), y + u * math.sin(rot) + v * math.cos(rot)], 1), fill, lw)
    # --- scenery
    def hill(s, pts, fill='#9ad86a'):
        q = [tuple(p) for p in smooth([(X0 - 200, pts[0])] + [(X0 + (X1 - X0) * i / (len(pts) - 1), y) for i, y in enumerate(pts)] + [(X1 + 200, pts[-1])], False)]; s.poly(q + [(W + 50, H + 50), (-50, H + 50)], fill)
    def cloud(s, x, y, k=1, fill='#ffffff'):
        t = [(-190, 30), (-170, -40), (-100, -50), (-60, -120), (30, -130), (80, -70), (150, -70), (190, -10), (170, 40)]; s.poly(np.concatenate([arc(x + a * k, y + b * k, x + c * k, y + d * k, .42) for (a, b), (c, d) in zip(t, t[1:] + t[:1])]), fill)
    def sun(s, x, y, r=130):
        for i in range(14):
            a = i * math.pi / 7; p = lambda q, d: (x + math.cos(a + d) * q, y + math.sin(a + d) * q); s.poly([p(r * 1.2, -.12), p(r * (1.75 if i % 2 else 1.5), 0), p(r * 1.2, .12)], '#ffd040')
        s.oval(x, y, r, fill='#ffe060'); s.oval(x - r * .34, y - r * .1, r * .07, r * .12, '#30202a', 7); s.oval(x + r * .34, y - r * .1, r * .07, r * .12, '#30202a', 7); s.line([(x - r * .36, y + r * .28), (x, y + r * .5), (x + r * .36, y + r * .28)], 8)
    def flower(s, x, y, r=60, stem=150, kind=0, fill='#ff8ab0'):
        if stem: s.poly(smooth([(x - 5, y), (x + 9, y + stem * .5), (x - 3, y + stem), (x + 12, y + stem), (x + 24, y + stem * .5), (x + 9, y)], True), '#58b048', 6); [s.leaf(x + 12, y + stem * .72, d * r * 1.15, -r * .7) for d in (-1, 1)]
        n = (6, 8, 5)[kind % 3]
        if kind == 3: s.blob([(x - r * .7, y - r * .9), (x - r * .35, y - r * .35), (x, y - r * 1.1), (x + r * .35, y - r * .35), (x + r * .7, y - r * .9), (x + r * .75, y + r * .2), (x, y + r * .7), (x - r * .75, y + r * .2)], fill); return
        for i in range(n): a = i * 2 * math.pi / n - .5; s.oval(x + math.cos(a) * r * .68, y + math.sin(a) * r * .68, r * .46, r * (.36, .24, .42)[kind % 3], fill, 7, a)
        s.oval(x, y, r * .36, fill='#ffd84a', lw=7)
    def leaf(s, x, y, dx, dy, fill='#6ac050'): nx, ny = -dy * .28, dx * .28; s.blob([(x, y), (x + dx * .5 + nx, y + dy * .5 + ny), (x + dx, y + dy), (x + dx * .5 - nx, y + dy * .5 - ny)], fill, 6); s.line([(x, y), (x + dx * .7, y + dy * .7)], 4)
    def sunflower(s, x, y, r=110, stem=600):
        s.poly([(x - 14, y), (x - 14, y + stem), (x + 14, y + stem), (x + 14, y)], '#58b048'); s.leaf(x + 12, y + stem * .6, r * 1.5, -r * .6); s.leaf(x - 12, y + stem * .75, -r * 1.5, -r * .6)
        for k in (0, 1):
            for i in range(14): a = (i + k * .5) * math.pi / 7; s.oval(x + math.cos(a) * r * .95, y + math.sin(a) * r * .95, r * .42, r * .19, '#ffcc30' if k else '#f4b020', 7, a)
        s.oval(x, y, r * .62, fill='#a86a34')
        for q, n in ((.42, 9), (.2, 5)):
            for i in range(n): a = i * 2 * math.pi / n; s.oval(x + math.cos(a) * r * q, y + math.sin(a) * r * q, r * .06, fill='#7a4420', lw=5)
    def tuft(s, x, y, k=1): s.poly(np.concatenate([smooth(q, False) for q in ([(x - 60 * k, y), (x - 50 * k, y - 50 * k), (x - 70 * k, y - 90 * k)], [(x - 70 * k, y - 90 * k), (x - 30 * k, y - 60 * k), (x - 14 * k, y - 22 * k)], [(x - 14 * k, y - 22 * k), (x - 10 * k, y - 80 * k), (x + 4 * k, y - 130 * k)], [(x + 4 * k, y - 130 * k), (x + 16 * k, y - 80 * k), (x + 16 * k, y - 22 * k)], [(x + 16 * k, y - 22 * k), (x + 34 * k, y - 62 * k), (x + 74 * k, y - 84 * k)], [(x + 74 * k, y - 84 * k), (x + 54 * k, y - 50 * k), (x + 60 * k, y)])]), '#6cc050', 7)
    def butterfly(s, x, y, k=1, rot=.2, fill='#ffb04a'):
        T = lambda p: [(x + (a * math.cos(rot) - b * math.sin(rot)) * k, y + (a * math.sin(rot) + b * math.cos(rot)) * k) for a, b in p]
        for d in (-1, 1): s.blob(T([(0, -10), (d * 40, -90), (d * 110, -90), (d * 105, -20), (d * 40, 6)]), fill); s.blob(T([(0, 4), (d * 60, 8), (d * 84, 50), (d * 50, 90), (d * 14, 46)]), '#ffe07a'); (cx, cy), = T([(d * 74, -52)]); s.oval(cx, cy, 20 * k, fill='#ffffff', lw=6); s.line(T([(0, -40), (d * 16, -86), (d * 34, -100)]), 5)
        s.poly(smooth(T([(0, -52), (11, -20), (8, 60), (0, 74), (-8, 60), (-11, -20)])), '#6a4a4a', 6)
    def fence(s, y, x=X0 - 60, x2=X1 + 60, h=230, step=190, dy=0, fill='#fff6e4'):
        n = int((x2 - x) / step) + 1; f = lambda q: y + dy * (q - x) / (x2 - x)
        for u in (.3, .68): s.poly([(x, f(x) - h * u - 22), (x2, f(x2) - h * u - 22), (x2, f(x2) - h * u + 22), (x, f(x) - h * u + 22)], fill)
        for i in range(n + 1): q = x + i * step; b = f(q); s.poly([(q - 36, b), (q - 36, b - h * .9), (q, b - h * 1.12), (q + 36, b - h * .9), (q + 36, b)], fill)
    def path(s, pts, fill='#f0dcb0'): L = [(x - w / 2, y) for x, y, w in pts]; R = [(x + w / 2, y) for x, y, w in pts]; s.poly(np.concatenate([smooth(L, False), smooth(R, False)[::-1]]), fill)
    def waves(s, x, y, x2, y2, n=14):
        for _ in range(n): a, b, k = s.r.uniform(x, x2), s.r.uniform(y, y2), s.r.uniform(50, 90); s.line([(a - k, b), (a - k * .5, b - 16), (a, b), (a + k * .5, b - 16), (a + k, b)], 6)
    def rainbow(s, x, y, r):
        for i, c in enumerate(('#ff8080', '#ffb060', '#ffe070', '#90dc80', '#80c0f8', '#c098f0')): s.oval(x, y, r - i * r * .075, fill=c)
        s.oval(x, y, r * .55, fill='#bfe6fa')
    def birds(s, *p):
        for x, y, k in p: s.line([(x - 60 * k, y - 20 * k), (x - 26 * k, y - 34 * k), (x, y), (x + 26 * k, y - 34 * k), (x + 60 * k, y - 20 * k)], 7)
    def star(s, x, y, r, rot=0, fill='#ffd84a'): s.poly([(x + math.sin(rot + i * math.pi / 5) * r * (1, .45)[i % 2], y - math.cos(rot + i * math.pi / 5) * r * (1, .45)[i % 2]) for i in range(10)], fill)
    def heart(s, x, y, r, fill='#ff7a9a'): t = np.linspace(0, 2 * math.pi, 60, endpoint=False); s.poly(np.stack([x + 16 * np.sin(t) ** 3 * r / 16, y - (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) * r / 16], 1), fill)
    def balloon(s, x, y, r, fill, tx, ty): s.line([(x, y + r * 1.2), (x + 20, (y + ty) / 2), (tx, ty)], 6); s.poly([(x - 18, y + r * 1.32), (x, y + r * 1.12), (x + 18, y + r * 1.32)], fill, 7); s.oval(x, y, r, r * 1.18, fill); s.line([(x - r * .55, y - r * .3), (x - r * .4, y - r * .66), (x - r * .1, y - r * .84)], 6)
    def bunting(s, y, sag=120, n=11):
        f = lambda u: (X0 + (X1 - X0) * u, y + sag * 4 * u * (1 - u))
        for i in range(n): a, b = f((i + .12) / n), f((i + .88) / n); m = f((i + .5) / n); s.poly([a, b, (m[0], m[1] + 170)], ('#ff8a8a', '#ffd84a', '#8ad0ff', '#a8e07a')[i % 4])
        s.line([f(i / 20) for i in range(21)], 9, False)
    # --- models
    def put(s, n, x, y, k, yaw=None, flip=False, pitch=.3, w=4.4, **kw):
        if k < 7.5 and w < 4: w = 2.5
        j = {'n': n, 'yaw': yaw, 'pitch': pitch, 'k': k / 2}
        if Page.jobs is not None: Page.jobs.append(j); return
        r = lines.lines(j, w=w, col=s.col, **kw); g, m, (ax, ay) = r[:3]; q = r[3] if s.col else None
        if flip: g, m = g[:, ::-1], m[:, ::-1]; ax = g.shape[1] - ax; q = q[:, ::-1] if s.col else None
        h, wd = g.shape; x, y = int(round(x - ax)), int(round(y - ay)); a, b, c, d = max(0, x), max(0, y), min(W, x + wd), min(H, y + h)
        if c <= a or d <= b: return
        S = np.s_[b - y:d - y, a - x:c - x]; m = m[S][..., None]; i = 1 - g[S][..., None] / 255; base = q[S] if s.col else 255; top = base * (1 - i) + np.array(INK) * i; s.a[b:d, a:c] = np.clip(s.a[b:d, a:c] * (1 - m) + top * m + .5, 0, 255)
    # --- frame and words
    def words(s, t, x, y, n, fill='#ffffff', stroke=9, solid=False):
        t = us(t) if Page.us else t
        im = Image.fromarray(s.a); d = ImageDraw.Draw(im); d.text((x, y), t, INK if solid else s.c(fill), font(n), 'mm', stroke_width=0 if solid else stroke, stroke_fill=INK); s.a = np.array(im)
    def frame(s, title=None, sub=None, paper='#fffaf0'):
        m = Image.new('L', (W, H), 255); ImageDraw.Draw(m).rounded_rectangle((X0, Y0, X1, Y1), 90, fill=0); m = np.array(m) > 0; s.a[m] = s.c(paper); im = Image.fromarray(s.a); d = ImageDraw.Draw(im); d.rounded_rectangle((X0 - 6, Y0 - 6, X1 + 6, Y1 + 6), 96, outline=INK, width=13); s.a = np.array(im)
        if title:
            n = 150
            while font(n).getlength(title) > 2150: n -= 4
            s.words(title, W / 2, 2990, n, '#ff9a4a', 8)
        if sub: assert font(62).getlength(sub) < 2300, sub; s.words(sub, W / 2, 3125, 62, solid=True)
        return s
def us(t): return t.replace('Colour', 'Color').replace('colour', 'color')
def arc(x, y, x2, y2, b):
    """a bulge from one point to the next, on the outside of a shape drawn clockwise"""
    t = np.linspace(0, math.pi, 16, endpoint=False); mx, my, dx, dy = (x + x2) / 2, (y + y2) / 2, (x2 - x) / 2, (y2 - y) / 2; return np.stack([mx - dx * np.cos(t) + dy * np.sin(t) * b * 1.6, my - dy * np.cos(t) - dx * np.sin(t) * b * 1.6], 1)

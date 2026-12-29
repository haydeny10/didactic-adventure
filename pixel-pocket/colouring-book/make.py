"""python3 make.py uk|us   the finished book, as one PDF. uk: A4 and 'colour'. us: Letter and 'color'."""
import sys, os, io, cv2, numpy as np, scenes, extras, lines, paper
from paper import Page; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
from reportlab.pdfgen import canvas; from reportlab.lib.utils import ImageReader; from reportlab.lib.pagesizes import A4, letter
OUT = os.path.join(paper.HERE, 'out'); ORDER = ['cover', 'belongs'] + list(range(len(scenes.S))) + ['maze', 'spy', 'spot', 'dots', 'design', 'award', 'answers']
def paint(q, col):
    if isinstance(q, int): t, s, fn, seed, kw = scenes.S[q]; p = Page(col, seed, **kw); fn(p); p.frame(t, s)
    else: p = Page(col or q == 'cover', 4); extras.EXTRA[q](p)
    return p.a
def one(a):
    q, i, us = a; Page.us = us; cv2.setNumThreads(1); im = Image.fromarray(paint(q, False)); f = f'{OUT}/pages-{"us" if us else "uk"}/{i:02}.' + ('jpg' if q == 'cover' else 'png'); im.save(f, quality=92, dpi=(300, 300)) if q == 'cover' else im.convert('L').quantize(16).save(f, dpi=(300, 300), optimize=True); return f
def gather(L, col=False):
    Page.jobs = [];  [paint(q, col) for q in L]; j = Page.jobs; Page.jobs = None; lines.make(j)
if __name__ == '__main__':
    us = sys.argv[1] == 'us'; os.makedirs(f'{OUT}/pages-{sys.argv[1]}', exist_ok=True); gather(ORDER)
    with ProcessPoolExecutor(4) as ex: F = list(ex.map(one, [(q, i, us) for i, q in enumerate(ORDER)]))
    name = f'{OUT}/Wattlebrook_Farm_' + ('Coloring_Book_US_Letter' if us else 'Colouring_Book_A4') + '.pdf'; W, H = letter if us else A4; c = canvas.Canvas(name, pagesize=(W, H)); c.setTitle('Wattlebrook Farm ' + ('Coloring' if us else 'Colouring') + ' Book'); c.setAuthor('Pixel Pocket')
    k = min(W / 2550, H / 3300)
    for i, f in enumerate(F):
        w, h = 2550 * k, 3300 * k
        if i == 0 and not us: c.setFillColorRGB(191 / 255, 230 / 255, 250 / 255); c.rect(0, H / 2, W, H / 2, 0, 1); c.setFillColorRGB(1, 122 / 255, 90 / 255); c.rect(0, 0, W, H / 2, 0, 1)
        c.drawImage(f, (W - w) / 2, (H - h) / 2, w, h); c.showPage()
    c.save(); print(name, len(F), 'pages', round(os.path.getsize(name) / 1e6, 1), 'MB')

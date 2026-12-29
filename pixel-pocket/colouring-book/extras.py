"""The pages that are not plain colouring: name page, puzzles, certificate, answers and the cover."""
import math, random, numpy as np, cv2
from PIL import Image, ImageDraw
from paper import *; from scenes import fish, carrot, berry, pumpkin, bone, yarn, meadow, icecream
YEAR = 2026
def box(p, x, y, x2, y2, r=60, fill='#ffffff', lw=9):
    im = Image.fromarray(p.a); ImageDraw.Draw(im).rounded_rectangle((x, y, x2, y2), r, fill=p.c(fill), outline=INK, width=lw); p.a = np.array(im)
def head(p, t, s): p.words(t, W / 2, 240, 170, '#ff9a4a', 9); p.words(s, W / 2, 400, 66, solid=True)
def line_up(p, y, k=1):
    for n, x, s, f in (('horse', 420, 9.4, 0), ('cow', 960, 11, 0), ('fluffy_alpaca', 1500, 9, 0), ('sheep', 2080, 11, 1)): p.put(n, x, y - 250, s * k, .8, bool(f), w=4)
    for n, x, s, f in (('hen_i0', 330, 13, 0), ('pig', 800, 12, 0), ('pup', 1300, 15, 0), ('cat', 1730, 14, 0), ('bunny', 2200, 14, 1)): p.put(n, x, y, s * k, .85, bool(f), w=4.2)
def belongs(p):
    p.bunting(210); p.words('Wattlebrook Farm', W / 2, 700, 230, '#ff9a4a', 12); p.words('Colouring Book', W / 2, 930, 170, '#7ad0f4', 10); box(p, 420, 1100, 2130, 1560); p.words('This book belongs to', W / 2, 1200, 84, solid=True); p.line([(560, 1450), (1990, 1450)], 7, False); p.hill((2000, 1930, 2010, 1950), '#b8e48a'); line_up(p, 2700); p.frame(); p.words('For home and classroom use. Please do not resell or share the files.', W / 2, 3000, 50, solid=True); p.words(f'© {YEAR} Pixel Pocket', W / 2, 3090, 50, solid=True)
def maze_cells(w=11, h=12, seed=5):
    r = random.Random(seed); seen = {(0, 0)}; st = [(0, 0)]; op = set(); par = {}
    while st:
        c = st[-1]; N = [(c[0] + a, c[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= c[0] + a < w and 0 <= c[1] + b < h and (c[0] + a, c[1] + b) not in seen]
        if not N: st.pop(); continue
        n = r.choice(N); seen.add(n); par[n] = c; op |= {(c, n), (n, c)}; st.append(n)
    way = [(w - 1, h - 1)]
    while way[-1] != (0, 0): way.append(par[way[-1]])
    return op, way[::-1]
def maze(p, ans=False):
    w, h, s, x0, y0 = 11, 12, 158, 406, 700; op, way = maze_cells(w, h); head(p, 'Lost Duckling', 'Can you help the duckling find the way to the pond?')
    for i in range(w):
        for j in range(h):
            x, y = x0 + i * s, y0 + j * s
            if (i, j) != (0, 0) and ((i, j), (i, j - 1)) not in op: p.line([(x, y), (x + s, y)], 13, False)
            if ((i, j), (i - 1, j)) not in op: p.line([(x, y), (x, y + s)], 13, False)
    p.line([(x0 + w * s, y0), (x0 + w * s, y0 + h * s)], 13, False); p.line([(x0, y0 + h * s), (x0 + (w - 1) * s, y0 + h * s)], 13, False)
    if ans: p.line([(x0 + s / 2, y0 - 60)] + [(x0 + (i + .5) * s, y0 + (j + .5) * s) for i, j in way] + [(x0 + (w - .5) * s, y0 + h * s + 60)], 40, False); return
    p.put('chick', x0 + s / 2 - 10, 680, 7.5, .85, w=4); X, Y = 1960, 2930; p.oval(X, Y, 330, 150, '#8ad4f0'); p.waves(X - 230, Y - 60, X + 200, Y + 100, 5); p.put('reeds', 2290, 2900, 8, w=3.4); p.put('duck_i0', 1960, 2960, 8, .85, True, w=4); p.tuft(1500, 2960); p.flower(1300, 2830, 60, 150, 0, '#ff8ab0'); p.flower(560, 2830, 60, 150, 1, '#ffd84a'); p.tuft(850, 2980); p.butterfly(1500, 560, .9)
SPY = (('chick', 6), ('carrot', 5), ('butterfly', 4), ('flower', 7), ('star', 5), ('apple', 3))
def thing(p, k, x, y, s=1, r=0):
    if k == 'chick': p.put('chick', x, y + 90 * s, 7.6 * s, .85, r > .5, w=4)
    elif k == 'carrot': carrot(p, x, y - 10, .9 * s)
    elif k == 'butterfly': p.butterfly(x, y, 1.1 * s, r - .5, '#ffb04a')
    elif k == 'flower': p.flower(x, y - 40, 66 * s, 150 * s, 0, '#ff8ab0')
    elif k == 'star': p.star(x, y, 105 * s, r - .5)
    else: p.oval(x - 36 * s, y + 14, 66 * s, 78 * s, '#f0505a', 0); p.blob([(x, y - 52 * s), (x + 60 * s, y - 72 * s), (x + 96 * s, y - 6 * s), (x + 52 * s, y + 92 * s), (x, y + 78 * s), (x - 52 * s, y + 92 * s), (x - 96 * s, y - 6 * s), (x - 60 * s, y - 72 * s)], '#f0505a'); p.line([(x, y - 48 * s), (x + 10 * s, y - 116 * s)], 9); p.leaf(x + 6 * s, y - 80 * s, 86 * s, -40 * s)
def spy(p):
    head(p, 'I Spy on the Farm', 'Count each one and write the number in the box.'); L = [k for k, n in SPY for _ in range(n)]; r = random.Random(8); r.shuffle(L); assert len(L) == 30; box(p, 150, 500, 2400, 2560, 80)
    for i, k in enumerate(L): x, y = 380 + (i % 5) * 448, 690 + (i // 5) * 336; thing(p, k, x + r.uniform(-55, 55), y + r.uniform(-24, 24), .98, r.random())
    for i, (k, n) in enumerate(SPY): x = 150 + i * 380; thing(p, k, x + 100, 2800, .72, .5); box(p, x + 195, 2700, x + 345, 2880, 24)
DIFF = [(1960, 330, 190), (430, 380, 170), (1210, 560, 150), (1830, 1210, 150), (930, 440, 140), (1050, 1220, 130), (2250, 1080, 150)]
def farm(p, b):
    """the same little scene twice; b has seven changes"""
    p.sun(1960, 330, 100) if not b else p.cloud(1960, 330, .9); p.cloud(430, 380, .8 if not b else 0) if not b else p.balloon(430, 330, 80, '#ff8a8a', 440, 560); p.hill((760, 700, 770, 720), '#b8e48a'); p.put('t_apple', 2150, 940, 5.6, w=3.4); p.put('barn', 560, 1000, 5.6, .5, pitch=.2, w=3.4); p.hill((960, 940, 970, 950)); p.fence(1000, 1000, 2500, 170, 150)
    p.put('cow', 1300, 1240, 12, .85, w=4.4); (p.butterfly(1210, 560, 1.1) if not b else None); p.put('chick' if not b else 'hen_i0', 1830, 1290, 9 if not b else 8, .85, w=4)
    if not b: p.birds((860, 420, 1), (1000, 490, .9))
    if b: pumpkin(p, 1050, 1240, .6)
    p.flower(2250, 1080, 60, 170, 0, '#ff8ab0') if not b else p.flower(2250, 1080, 60, 170, 3, '#ff8ab0'); p.flower(300, 1150, 60, 170, 1, '#ffd84a'); p.tuft(560, 1330); p.tuft(1600, 1380)
def panel(p, b, y):
    """a scene 1270 high, dropped in at height y"""
    q = Page(p.col, 3); farm(q, b); cut = q.a[150:1400, 150:2400]
    if Page.jobs is None: p.a[y:y + 1250, 150:2400] = cut; box_line(p, 150, y, 2400, y + 1250)
def box_line(p, x, y, x2, y2): im = Image.fromarray(p.a); ImageDraw.Draw(im).rectangle((x, y, x2, y2), outline=INK, width=12); p.a = np.array(im)
def spot(p): head(p, 'Spot the Difference', 'Seven things have changed in the second picture. Can you find them all?'); panel(p, 0, 500); panel(p, 1, 1810)
def dots_shape():
    R = [(110, -330), (230, -450), (370, -545), (520, -600), (680, -600), (810, -520), (860, -390), (850, -250), (780, -120), (660, -20), (510, 50), (620, 160), (680, 300), (660, 450), (560, 560), (420, 590), (290, 520), (180, 400), (90, 270)]; return [(1275 + x, 1640 + y) for x, y in R + [(-x, y) for x, y in R[::-1]]]
def dots(p):
    head(p, 'Join the Dots', 'Start at number 1. Who has landed on the flower?'); P = dots_shape(); f = font(46); im = None
    p.flower(1275, 2560, 190, 600, 0, '#ff8ab0')
    p.poly(smooth([(1275, 1390), (1330, 1500), (1320, 1900), (1275, 2060), (1230, 1900), (1220, 1500)]), '#8a6a5a', 9); p.oval(1275, 1350, 74, fill='#8a6a5a'); p.oval(1250, 1340, 12, 16, '#30202a', 7); p.oval(1300, 1340, 12, 16, '#30202a', 7); p.line([(1245, 1375), (1275, 1392), (1305, 1375)], 7); [p.line([(1275 + d * 30, 1285), (1275 + d * 60, 1180), (1275 + d * 130, 1120)], 9) for d in (-1, 1)]
    keep = P
    im = Image.fromarray(p.a); d = ImageDraw.Draw(im)
    for i, (x, y) in enumerate(keep):
        a, b = keep[i - 1], keep[(i + 1) % len(keep)]; nx, ny = b[1] - a[1], a[0] - b[0]; l = math.hypot(nx, ny) or 1; d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=INK); d.text((x + nx / l * 50, y + ny / l * 50), str(i + 1), INK, f, 'mm')
    p.a = np.array(im); return len(keep)
def design(p):
    head(p, 'Design a Balloon', 'What will your balloon look like? Draw your own pattern!'); p.cloud(440, 900, 1.1); p.cloud(2130, 1180, 1.1); p.cloud(420, 1960, .9); p.birds((2080, 720, 1.2), (2230, 800, 1)); p.hill((2700, 2620, 2710, 2640), '#b8e48a'); p.hill((2950, 2880, 2960, 2890)); p.put('t_apple', 380, 2820, 5.4, w=3.4); p.put('gum1', 2180, 2840, 5.4, w=3.4)
    x, y = 1275, 1300; T = np.linspace(0, 2 * math.pi, 80, endpoint=False); p.poly([(x + 740 * math.cos(t) * (1 if math.sin(t) < 0 else 1 - .42 * math.sin(t) ** 2), y + 760 * math.sin(t) * (1 if math.sin(t) < 0 else 1.12)) for t in T], '#ffffff', 13); p.poly([(x - 190, 2110), (x + 190, 2110), (x + 160, 2190), (x - 160, 2190)], '#ffb060')
    for d in (-140, 140): p.line([(x + d, 2190), (x + d * 1.1, 2430)], 9, False)
    p.poly([(x - 210, 2430), (x + 210, 2430), (x + 170, 2700), (x - 170, 2700)], '#d09a5a'); [p.line([(x - 200 + i * 9, 2430 + 68 * i), (x + 200 - i * 9, 2430 + 68 * i)], 7, False) for i in (1, 2, 3)]; p.poly([(x - 240, 2400), (x + 240, 2400), (x + 240, 2460), (x - 240, 2460)], '#b87840')
def award(p):
    p.bunting(200); p.words('Super Farm Artist', W / 2, 660, 220, '#ff9a4a', 12); p.words('This award goes to', W / 2, 880, 84, solid=True); p.line([(500, 1160), (2050, 1160)], 8, False); p.words('for colouring all of Wattlebrook Farm!', W / 2, 1290, 84, solid=True); p.star(1275, 1590, 220); p.star(900, 1640, 120, -.2, '#ffb0c8'); p.star(1650, 1640, 120, .2, '#9ad8ff'); p.hill((2050, 1980, 2060, 1990), '#b8e48a'); line_up(p, 2700); p.frame(); p.words('Date', 700, 3080, 70, solid=True); p.line([(830, 3110), (1850, 3110)], 7, False)
def answers(p):
    head(p, 'Answers', 'No peeking until you have had a go!'); m = Page(False); maze(m, True)
    d = Page(False); farm(d, 1); [d.oval(x, y, r, fill=None, lw=16) for x, y, r in DIFF]
    if Page.jobs is None:
        g = cv2.resize(m.a[600:2680, 360:2200], None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA); p.a[620:620 + g.shape[0], 140:140 + g.shape[1]] = g; g = cv2.resize(d.a[150:1400, 150:2400], (1700, 944), interpolation=cv2.INTER_AREA); p.a[2080:3024, 425:2125] = g; box_line(p, 425, 2080, 2125, 3024)
    p.words('Lost Duckling', 690, 560, 74, solid=True); p.words('I Spy on the Farm', 1830, 560, 74, solid=True); p.words('Spot the Difference', W / 2, 2020, 74, solid=True)
    for i, (k, n) in enumerate(SPY): y = 760 + i * 195; thing(p, k, 1720, y, .6, .5); p.words(str(n), 1960, y, 130, '#ffd84a', 8)
def cover(p):
    f = us if Page.us else (lambda t: t)
    p.sun(290, 260, 100); p.cloud(2210, 300, 1); p.rainbow(1275, 1750, 1130); p.hill((1660, 1590, 1670, 1600), '#b8e48a'); p.put('gum1', 230, 1840, 6.4, w=3.6); p.put('barn', 790, 1880, 7.4, .5, pitch=.2, w=3.6); p.put('mill', 1700, 1850, 6, .3, w=3.6); p.put('t_apple', 2290, 1850, 6.4, w=3.6); p.hill((1960, 1900, 1970, 1910)); p.fence(2020, h=200, fill='#fffaf0')
    p.put('horse', 460, 2450, 13, .8, w=4.6); p.put('cow', 1170, 2520, 17, .85, w=4.8); p.put('sheep', 2100, 2470, 15, .85, True, w=4.8); p.put('pig', 640, 2920, 15.5, .85, w=4.8); p.put('pup', 1330, 2960, 18, .9, w=4.8); p.put('hen_i0', 1840, 2930, 15, .85, True, w=4.8); p.put('chick', 2180, 2960, 11, .8, True, w=4.4); [p.flower(x, y, 58, 140, i % 4, c) for i, (x, y, c) in enumerate(((190, 2800, '#ff8ab0'), (1000, 2990, '#ffd84a'), (2380, 2790, '#c090f0'), (300, 3010, '#fff0a0')))]
    # words on top
    def big(t, y, n, c):
        im = Image.fromarray(p.a); d = ImageDraw.Draw(im); d.text((W / 2 + 6, y + 12), t, INK, font(n), 'mm', stroke_width=46, stroke_fill=INK); d.text((W / 2, y), t, INK, font(n), 'mm', stroke_width=40, stroke_fill=(255, 255, 255)); d.text((W / 2, y), t, p.c(c), font(n), 'mm', stroke_width=11, stroke_fill=INK); p.a = np.array(im)
    big('Wattlebrook', 640, 360, '#ff9a3a'); big('Farm', 1000, 400, '#ffd23a'); big(f('Colouring Book'), 1340, 210, '#4ab8f0')
    p.poly([(0, 3110), (W, 3110), (W, H), (0, H)], '#ff7a5a', 0); p.a[3104:3116] = INK; im = Image.fromarray(p.a); ImageDraw.Draw(im).text((W / 2, 3208), f('30 pages to colour  +  5 puzzles and games'), (255, 255, 255), font(92), 'mm'); p.a = np.array(im)
EXTRA = {'belongs': belongs, 'maze': maze, 'spy': spy, 'spot': spot, 'dots': dots, 'design': design, 'award': award, 'answers': answers, 'cover': cover}

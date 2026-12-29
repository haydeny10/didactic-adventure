"""Every colouring page. Each scene is (title, words underneath, painter)."""
from paper import X0, X1, Y0, Y1
S = []
def scene(title, sub, seed=1, **kw):
    def d(f): S.append((title, sub, f, seed, kw)); return f
    return d
PINK, BLUE, YEL, PUR = '#ff8ab0', '#7ab8f8', '#ffd84a', '#c090f0'
def meadow(p, a=(1500, 1380, 1460, 1330), b=(1800, 1880, 1790, 1850), sun=(2080, 460), clouds=((560, 420, 1.1), (1330, 560, .8))):
    if sun: p.sun(*sun)
    for c in clouds: p.cloud(*c)
    p.hill(a, '#b8e48a'); p.hill(b, '#92d468')
def front(p, pts, kinds=(0, 3, 1, 2)):
    for i, (x, y) in enumerate(pts): p.flower(x, y, 66, 170, kinds[i % len(kinds)], (PINK, YEL, PUR, BLUE)[i % 4])
@scene('Daisy the Cow', 'Daisy has found the best patch of flowers on the farm.')
def cow(p):
    meadow(p); p.put('barn', 520, 1640, 4.6, .5, pitch=.2, w=3.4); p.put('t_apple', 2080, 1700, 5.4, w=3.4); p.fence(1960); [p.tuft(x, y) for x, y in ((300, 2240), (2300, 2200))]; p.birds((1000, 900, 1.2), (1250, 1010, 1))
    p.put('cow', 1190, 2600, 30, .85, w=5); front(p, [(270, 2540), (480, 2650), (2060, 2620), (2290, 2500), (780, 2690)]); p.butterfly(1650, 1060, 1.4)
@scene('Pudding the Pig', 'Splish, splash! Nothing beats a good mud puddle.', 2)
def pig(p):
    meadow(p, clouds=((520, 500, 1.2), (1300, 380, .8))); p.put('t_apple', 430, 1750, 6.4, w=3.6); p.fence(1930)
    p.blob([(260, 2480), (600, 2320), (1200, 2290), (1900, 2310), (2290, 2450), (2200, 2660), (1500, 2760), (800, 2740), (330, 2650)], '#a87850'); p.blob([(520, 2520), (760, 2470), (900, 2520), (740, 2580)], '#c09468', 6); p.blob([(1880, 2560), (2060, 2520), (2130, 2580), (1980, 2630)], '#c09468', 6)
    p.put('pig', 1230, 2590, 35, .85, w=5); [p.blob([(x, y - 60 * k), (x + 26 * k, y), (x, y + 26 * k), (x - 26 * k, y)], '#a87850') for x, y, k in ((420, 2200, 1), (560, 2060, 1.3), (2190, 2110, 1.3), (2290, 2270, 1), (2270, 1990, .8))]
    p.butterfly(1500, 1000, 1.4, .2, BLUE); p.butterfly(1080, 860, 1, -.3, PINK); [p.tuft(x, y) for x, y in ((240, 2800), (2280, 2810))]
@scene('Snowball the Sheep', 'How many fluffy curls can you colour?', 3)
def sheep(p):
    meadow(p, (1300, 1180, 1330, 1200), (1700, 1600, 1720, 1650), clouds=((600, 400, 1.2), (1360, 600, .9))); p.put('mill', 480, 1560, 5.4, .3, w=3.4); p.put('t_apple', 2180, 1700, 6.4, w=3.4); p.butterfly(1500, 1000, 1.4, .2, PUR)
    p.put('sheep', 1180, 2560, 34, .85, w=5); front(p, [(280, 2560), (2240, 2500), (2060, 2640), (520, 2680)], (3, 0, 3, 1)); p.tuft(1700, 2770)
@scene('Henrietta and Her Chicks', 'Cluck, cluck! Three little chicks go for a walk.', 4)
def hen(p):
    p.rainbow(1500, 1500, 1000); meadow(p, sun=(420, 420), clouds=((2130, 420, .9),)); p.put('h_hen', 560, 1960, 11, .5, w=4); p.fence(1960, 1150); [p.oval(x, y, 66, 84, '#fff0dc') for x, y in ((1490, 2070), (1710, 2070), (1600, 2100))]; p.blob([(1360, 2110), (1600, 2150), (1840, 2110), (1810, 2210), (1600, 2250), (1390, 2210)], '#e0b460'); [p.line([(x, 2160), (x + 40, 2220)], 6, False) for x in range(1450, 1760, 70)]
    p.put('hen_i0', 900, 2560, 33, .9, w=5); [p.put('chick', x, y, 17, .9, w=4.6) for x, y in ((1560, 2720), (1920, 2610), (2200, 2750))]; [p.tuft(x, y) for x, y in ((280, 2760), (1180, 2800))]; [p.oval(x, y, 13, 18, '#f0c850', 6, .6) for x, y in ((1350, 2650), (1400, 2700), (1480, 2570), (1740, 2790), (1300, 2610))]
@scene('Ducks on the Pond', 'Quack! Follow the leader across the water.', 5)
def duck(p):
    meadow(p, (1180, 1080, 1150, 1050), (1400, 1470, 1380, 1440)); p.put('t_apple', 480, 1500, 6, w=3.4); p.put('reeds', 2170, 1590, 11, w=3.4); p.blob([(60, 1700), (700, 1560), (1500, 1590), (2300, 1540), (2700, 1750), (2700, 2500), (2000, 2690), (1100, 2640), (300, 2720), (-100, 2500)], '#8ad4f0'); p.waves(260, 1700, 2300, 2560, 16)
    lily(p, 420, 2470, 1.2, True); lily(p, 2120, 2440, 1, True); lily(p, 1960, 1760, .8)
    for x, y, k, n in ((1330, 2330, 32, 'duck_i0'), (560, 2130, 15, 'chick'), (820, 1950, 13, 'chick'), (400, 1890, 11, 'chick')): p.oval(x, y - k * 5, k * 13, k * 3.4, '#c4ecfa', 7); swim(p, n, x, y, k)
    p.tuft(330, 2820); p.tuft(1500, 2790); p.flower(2200, 2640, 62, 150, 0, PINK); p.flower(900, 2700, 56, 130, 1, YEL)
def swim(p, n, x, y, k):
    """only the part above the water shows"""
    a = p.a.copy(); p.put(n, x, y, k, .85, w=5 if k > 20 else 4.4); cut = int(y - k * 5); p.a[cut:] = a[cut:]; p.line([(x - k * 13, cut), (x - k * 6, cut + k * 2.3), (x + k * 1, cut + k * 3), (x + k * 7, cut + k * 2.3), (x + k * 13, cut)], 8)
def lily(p, x, y, k=1, fl=False):
    p.poly([(x, y)] + [(x + 190 * k * c, y + 74 * k * s) for c, s in ((__import__('math').cos(t / 20 * 5.6 - .2), __import__('math').sin(t / 20 * 5.6 - .2)) for t in range(21))], '#62bc58')
    if fl: [p.blob([(x, y), (x + dx * k - 34 * k, y - 60 * k), (x + dx * k * 1.5, y - 130 * k + abs(dx) * .5 * k), (x + dx * k + 34 * k, y - 60 * k)], '#ffb0d0', 7) for dx in (-80, 80, -40, 40, 0)]
@scene('Alfie the Alpaca', 'Alfie had his hair done specially for today.', 6)
def alpaca(p):
    p.sun(480, 480); p.cloud(1250, 420, .9); p.cloud(2080, 700, 1)
    for x, y, w in ((700, 760, 620), (1900, 880, 700), (1330, 660, 640)): p.poly([(x - w, 1750), (x, y), (x + w, 1750)], '#a8b4d8'); u = .26; p.poly([(x - w * u, y + (1750 - y) * u), (x, y), (x + w * u, y + (1750 - y) * u), (x + w * .12, y + (1750 - y) * .2), (x, y + (1750 - y) * .3), (x - w * .12, y + (1750 - y) * .2)], '#ffffff')
    p.hill((1560, 1660, 1570, 1640), '#b8e48a'); p.hill((1900, 1840, 1920, 1860)); p.put('pine1', 330, 1890, 7, w=3.6); p.put('pine2', 2250, 1900, 7, w=3.6); p.put('alpaca', 1200, 2600, 28, .85, w=5); front(p, [(300, 2520), (560, 2640), (2160, 2560), (1960, 2670)], (1, 0, 2, 1))
@scene('Pepper the Pony', 'Pepper is ready for a gallop. Are you?', 7)
def horse(p):
    p.rainbow(1050, 1560, 1050); meadow(p, clouds=((420, 380, .8),)); p.put('j_stables', 700, 1880, 6.4, .5, pitch=.22, w=3.4); p.fence(1980, 1420); p.put('horse', 1270, 2610, 28, .8, w=5); p.put('ic_apple', 2140, 2640, 9, w=4); p.put('ic_carrot', 420, 2660, 8, w=4); [p.tuft(x, y) for x, y in ((250, 2400), (2280, 2320))]; p.butterfly(2180, 1230, 1.1, -.2, BLUE)
@scene('Gus the Goat', 'Gus climbs the highest rocks, just to see the view.', 8)
def goat(p):
    p.sun(2060, 470); p.cloud(600, 480, 1.2); p.cloud(1400, 720, .9); p.birds((1060, 330, 1), (1240, 390, .8)); p.hill((1700, 1560, 1690, 1600), '#b8e48a'); p.put('gum1', 380, 1880, 6.4, w=3.6); p.put('gum2', 2240, 1860, 6, w=3.4); p.hill((2050, 1980, 2040, 1970))
    p.poly([(430, 2700), (560, 2440), (820, 2400), (960, 2250), (1500, 2210), (1700, 2360), (1960, 2400), (2130, 2700)], '#c4bcc8'); p.line([(820, 2400), (900, 2520), (860, 2690)], 7, False); p.line([(1500, 2210), (1440, 2400), (1560, 2520), (1500, 2700)], 7, False); p.line([(1700, 2360), (1660, 2500)], 7, False); p.line([(1100, 2380), (1190, 2470), (1160, 2600)], 7, False)
    p.put('goat', 1210, 2270, 28, .8, w=5); front(p, [(270, 2580), (2300, 2560)], (0, 1)); [p.tuft(x, 2780) for x in (600, 1240, 1960)]
@scene('Biscuit the Puppy', 'Biscuit buried a bone. Now, where did it go?', 9)
def pup(p):
    meadow(p); p.put('j_kennel', 600, 2030, 13, .5, w=4); p.fence(1950, 1200); p.put('pup', 1290, 2590, 42, .95, w=5); bone(p, 420, 2620, 1.3, -.3); bone(p, 2160, 2700, 1, .3); p.oval(2130, 2270, 120, fill='#ff8a6a'); p.line([(2020, 2230), (2120, 2290), (2245, 2240)], 7); p.butterfly(1960, 1260, 1.2, .3); p.birds((800, 860, 1.2), (1060, 960, 1)); p.put('kite', 1250, 1120, 9, w=4); [p.tuft(x, y) for x, y in ((270, 2380),)]
def bone(p, x, y, k=1, r=0):
    import math; P = [(-120, -26), (-150, -70), (-200, -50), (-190, 0), (-200, 50), (-150, 70), (-120, 26), (120, 26), (150, 70), (200, 50), (190, 0), (200, -50), (150, -70), (120, -26)]; p.blob([(x + (a * math.cos(r) - b * math.sin(r)) * k, y + (a * math.sin(r) + b * math.cos(r)) * k) for a, b in P], '#fff6e0')
@scene('Marmalade the Cat', 'Three balls of wool and one very happy cat.', 10)
def cat(p):
    if p.col: p.rect(0, 0, 2550, 3300, '#ffe8d0', 0)
    for x in range(X0 + 110, X1, 220): p.line([(x, 130), (x, 2060)], 5, False)
    p.rect(820, 330, 1980, 1390, '#fff8ec'); p.rect(900, 410, 1900, 1310, '#bfe6fa'); a = p.a.copy(); p.sun(1650, 640, 90); p.cloud(1180, 640, .7); p.hill((1100, 1020, 1120, 1060), '#92d468'); p.put('t_apple', 1180, 1220, 3, w=3); k = a.copy(); k[414:1306, 904:1896] = p.a[414:1306, 904:1896]; p.a[:] = k; p.rect(1385, 410, 1415, 1310, '#fff8ec'); p.rect(900, 840, 1900, 870, '#fff8ec'); p.rect(760, 1390, 2040, 1460, '#fff8ec')
    for d, x in ((1, 720), (-1, 2080)): p.blob([(x, 270), (x + d * 300, 270), (x + d * 240, 800), (x + d * 60, 1130), (x - d * 90, 1500), (x - d * 130, 900)], '#ff9ab0'); p.line([(x + d * 60, 290), (x + d * 40, 700), (x - d * 50, 1300)], 6); p.line([(x + d * 170, 290), (x + d * 140, 700), (x + d * 20, 1050)], 6)
    p.rect(620, 230, 2180, 280, '#d09a60'); p.rect(0, 2060, 2550, 3300, '#e8c090'); p.oval(1280, 2540, 1060, 270, '#a8d8e8'); p.oval(1280, 2540, 960, 225, '#d8f0f4', 7); p.put('cat', 1240, 2600, 36, .85, w=5); yarn(p, 480, 2560, 150, '#ff8ab0'); yarn(p, 2070, 2610, 170, '#8ac8f8'); yarn(p, 2160, 2330, 110, '#ffd84a'); p.line([(620, 2640), (800, 2720), (980, 2690), (1140, 2760), (1330, 2720)], 8)
def yarn(p, x, y, r, c):
    import math; p.oval(x, y, r, fill=c)
    for i in (-.55, -.2, .15, .5): h = math.sqrt(1 - i * i) * r * .95; p.line([(x + i * r - h * .55, y - h * .8 + abs(i) * r * .1), (x + i * r + r * .1, y), (x + i * r + h * .3 - i * r * .5, y + h * .8)], 6)
@scene('Clover the Bunny', 'One carrot for now, and one for later.', 11)
def bunny(p):
    p.rainbow(1300, 1560, 1060); meadow(p, clouds=((420, 380, .8),)); p.put('j_greenhouse', 560, 1880, 6.4, w=3.2); p.fence(1960, 1240)
    for y, x0 in ((2160, 300), (2160, 1900)):
        for i in range(2): carrot(p, x0 + i * 290, y, .8)
    p.put('bunny', 1220, 2610, 38, .85, w=5); [carrot(p, x, y, 1.15) for x, y in ((330, 2560), (2120, 2590))]; [p.tuft(x, y) for x, y in ((640, 2790), (1830, 2800))]; p.butterfly(2040, 1240, 1.1, .2, PINK)
def carrot(p, x, y, k=1):
    for d in (-70, 70, 0): p.leaf(x, y, d * k, -170 * k + abs(d) * .5 * k)
    p.blob([(x - 70 * k, y), (x, y - 26 * k), (x + 70 * k, y), (x + 40 * k, y + 110 * k), (x, y + 200 * k), (x - 40 * k, y + 110 * k)], '#ff9a3a'); p.line([(x - 50 * k, y + 50 * k), (x - 10 * k, y + 60 * k)], 6); p.line([(x + 40 * k, y + 95 * k), (x + 8 * k, y + 104 * k)], 6)
@scene('Sheldon the Tortoise', 'Slow and steady wins the strawberries.', 12)
def tort(p):
    meadow(p, sun=(470, 470), clouds=((1200, 420, 1), (2050, 620, 1))); p.put('gum2', 2080, 1860, 6.4, w=3.6); p.put('d_well', 480, 1860, 9, w=3.6); p.path([(1300, 1870, 120), (1200, 2150, 380), (1300, 2500, 900), (1280, 2950, 1700)]); p.put('pt_tort_i0', 1230, 2540, 44, .75, w=5)
    for x, y, k in ((420, 2520, 1.2), (2150, 2480, 1.1), (560, 2720, 1), (2060, 2730, 1.2)): berry(p, x, y, k)
    p.tuft(270, 2300); p.tuft(2310, 2240); p.flower(300, 2660, 56, 130, 0, PUR)
def berry(p, x, y, k=1):
    p.blob([(x - 80 * k, y - 40 * k), (x, y - 70 * k), (x + 80 * k, y - 40 * k), (x + 56 * k, y + 50 * k), (x, y + 110 * k), (x - 56 * k, y + 50 * k)], '#f8506a'); [p.oval(x + a * k, y + b * k, 6 * k, 10 * k, '#ffe08a', 5) for a, b in ((-36, -4), (4, 0), (42, -4), (-18, 40), (24, 42), (2, 76))]; [p.leaf(x, y - 56 * k, a * k, b * k) for a, b in ((-80, -10), (80, -10), (-44, -60), (44, -60))]
@scene('Cheeky the Cockatoo', 'Hello, cocky! Who is the loudest bird in the bush?', 13)
def cocky(p):
    p.sun(470, 470); p.cloud(1980, 460, 1.2); p.cloud(1230, 640, .8); p.hill((2150, 2020, 2180, 2060), '#b8e48a'); p.birds((1900, 1000, 1.2), (2100, 1120, 1), (1800, 1200, .8)); p.hill((2560, 2500, 2590, 2520))
    p.poly([tuple(q) for q in __import__('paper').smooth([(60, 2150), (700, 2110), (1400, 2150), (2100, 2080), (2600, 2110)], False)] + [tuple(q) for q in __import__('paper').smooth([(2600, 2230), (2100, 2190), (1400, 2280), (700, 2230), (60, 2290)], False)], '#c09468'); p.line([(400, 2180), (800, 2170), (1050, 2200)], 6); p.line([(1700, 2180), (2100, 2130), (2300, 2150)], 6)
    p.put('pt_cocky_i0', 1240, 2200, 40, .8, w=5); [p.leaf(x, y, a, b) for x, y, a, b in ((330, 2160, -90, -230), (380, 2150, 60, -240), (480, 2250, -40, 220), (560, 2240, 130, 190), (2050, 2110, 70, -230), (2130, 2100, 190, -170), (2180, 2210, 40, 230), (2060, 2220, -110, 200))]
    for x, y in ((250, 2290), (1920, 2260), (1760, 2300)): p.oval(x, y + 60, 70, 60, '#ff8a8a'); [p.line([(x + d * .6, y + 105), (x + d, y + 190)], 6, False) for d in (-60, -30, 0, 30, 60)]; p.oval(x, y + 10, 34, 40, '#78b060')
    [p.tuft(x, 2790) for x in (420, 1150, 1960)]
@scene('Busy, Buzzy Bees', 'Every flower helps the bees make sweet honey.', 14)
def bees(p):
    meadow(p, clouds=((520, 420, 1), (1250, 330, .7))); p.put('beehive', 1240, 2390, 22, .3, w=5)
    for x, y, k, f in ((520, 1160, 15, False), (1980, 1060, 17, True), (470, 1850, 12, False), (2060, 1700, 13, True), (1250, 800, 12, False)): p.put('bigbee', x, y, k, .7, f, w=4.6)
    for x, y, r, s, k, c in ((260, 2220, 100, 420, 0, PINK), (560, 2430, 90, 300, 1, YEL), (860, 2560, 80, 230, 2, PUR), (1300, 2600, 80, 210, 0, BLUE), (1680, 2540, 90, 260, 1, PINK), (1990, 2360, 100, 370, 2, YEL), (2280, 2180, 100, 420, 0, PUR)): p.flower(x, y, r, s, k, c)
@scene('The Big Red Barn', 'Hay for the horses and a warm bed for everyone.', 15)
def barn(p):
    meadow(p, (1500, 1420, 1500, 1400), (1900, 1980, 1880, 1930)); p.put('silo', 2020, 1960, 9, w=3.6); p.put('barn', 1080, 2160, 13.6, .5, pitch=.2, w=4.2); p.path([(790, 2262, 300), (700, 2500, 560), (760, 2950, 1000)]); p.put('hen_i0', 1640, 2560, 11, .8, w=4); p.put('chick', 1900, 2640, 8, .8, w=3.8); p.put('chick', 2070, 2590, 8, .8, w=3.8); p.put('cat', 720, 2670, 13, .8, w=4); front(p, [(2300, 2320), (1400, 2660), (240, 2540)], (0, 3, 1)); p.birds((500, 800, 1), (700, 720, .8))
@scene('The Windy Mill', 'Round and round go the sails to make the flour.', 16)
def mill(p):
    p.sun(470, 470); p.cloud(2070, 500, 1.1); p.cloud(650, 1000, .8); p.hill((1620, 1560, 1640, 1590), '#b8e48a'); p.hill((2060, 1960, 1980, 2050)); p.put('mill', 1250, 2130, 15, .15, pitch=.16, w=4.4)
    import math; hx, hy = 1262, 1130
    for i in range(4):
        a = i * math.pi / 2 + .45; c, s = math.cos(a), math.sin(a); T = lambda u, v: (hx + u * c - v * s, hy + u * s + v * c); p.poly([T(40, -14), T(760, -14), T(760, 14), T(40, 14)], '#a87444'); p.poly([T(170, 14), T(750, 14), T(750, 170), T(170, 170)], '#fff6e4'); [p.poly([T(u, 14), T(u, 170)], None, 7, False) for u in range(260, 750, 98)]; p.poly([T(170, 92), T(750, 92)], None, 7, False)
    p.oval(hx, hy, 62, fill='#ffd84a'); p.oval(hx, hy, 26, fill='#f08a4a'); [p.sunflower(x, y, 104, 700) for x, y in ((320, 2230), (640, 2400), (2230, 2210), (1920, 2390))]; p.sunflower(1280, 2520, 96, 500)
@scene('Home Sweet Home', 'Nan has just put the kettle on. Come in!', 17)
def house(p):
    meadow(p, (1420, 1330, 1420, 1340), (1850, 1920, 1840, 1890)); p.put('t_lemon', 340, 1960, 7, w=3.6); p.put('house', 1290, 2120, 13, w=4.2); p.path([(1000, 2290, 260), (960, 2500, 440), (1100, 2950, 900)]); p.put('nan', 1560, 2650, 12.5, w=4.4); p.put('pup', 640, 2610, 13, .8, w=4.2); front(p, [(2260, 2480), (2060, 2640), (270, 2560)], (0, 3, 1, 2)); p.cloud(1400, 980, .6)
@scene('Old Red Tractor', 'Chug, chug, chug! There are pumpkins to pick.', 18)
def tractor(p):
    meadow(p); p.put('gum1', 380, 1720, 6, w=3.4); p.put('t_orange', 2160, 1680, 6, w=3.4); p.birds((1500, 1000, 1)); p.put('j_tractor', 1230, 2380, 21, .6, w=5); [pumpkin(p, x, y, k) for x, y, k in ((360, 2560, 1.2), (760, 2690, 1), (1980, 2640, 1.3), (2290, 2470, .8), (1480, 2720, .85))]; p.tuft(1160, 2790); p.birds((1200, 800, 1), (1380, 740, .8))
def pumpkin(p, x, y, k=1):
    p.poly([(x - 20 * k, y - 100 * k), (x - 10 * k, y - 170 * k), (x + 30 * k, y - 180 * k), (x + 22 * k, y - 100 * k)], '#6a9a40')
    for d, w in ((-110, 70), (110, 70), (-60, 72), (60, 72), (0, 66)): p.oval(x + d * k, y, w * k, (122 - abs(d) * .16) * k, '#ff9a3a')
    p.leaf(x + 10 * k, y - 120 * k, 150 * k, -50 * k)
@scene('Off to Market', 'The truck is loaded. Next stop, the town square!', 19)
def truck(p):
    meadow(p, (1300, 1230, 1310, 1220), (1560, 1620, 1550, 1600)); p.put('stall', 560, 1880, 8.6, w=3.6); p.put('p_tess_i0', 1080, 1950, 9.4, w=4); p.put('t_orange', 2070, 1760, 6, w=3.6); p.poly([(0, 2110), (2550, 2110), (2550, 2620), (0, 2620)], '#c8c4cc'); [p.rect(x, 2520, x + 230, 2550, '#ffffff', 7) for x in range(80, 2500, 420)]; p.put('truck1', 1330, 2420, 17, .6, w=5); [p.flower(x, 2700, 52, 110, i % 3, (PINK, YEL, PUR, BLUE)[i % 4]) for i, x in enumerate(range(230, 2400, 260))]
@scene('River Paddle Boat', 'Toot, toot! All aboard for a trip down the river.', 20)
def boat(p):
    p.sun(2060, 460); p.cloud(560, 460, 1.1); p.cloud(1350, 360, .7); p.hill((1330, 1240, 1320, 1230), '#b8e48a'); [p.put(n, x, y, k, w=3.4) for n, x, y, k in (('gum1', 330, 1500, 5), ('gum2', 2210, 1480, 5), ('t_apple', 760, 1440, 4))]; p.hill((1560, 1540, 1570, 1545), '#8ad4f0'); p.waves(200, 1640, 2350, 1800, 6); p.put('boat', 1270, 2330, 11.6, .55, w=4.2)
    p.line([(180, 2440), (420, 2400), (700, 2450), (980, 2410), (1260, 2460), (1540, 2410), (1820, 2450), (2100, 2400), (2380, 2440)], 8); p.waves(220, 2520, 2330, 2800, 14); [fish(p, x, y, k, f) for x, y, k, f in ((520, 2640, 1, 1), (1940, 2660, 1.1, -1))]
def fish(p, x, y, k=1, f=1, c='#ffa24a'):
    T = lambda q: [(x + a * k * f, y + b * k) for a, b in q]; p.blob(T([(-110, 0), (-200, -80), (-180, 0), (-200, 80)]), c); p.blob(T([(-20, -70), (30, -130), (70, -60)]), c); p.blob(T([(140, 0), (60, -80), (-60, -64), (-130, 0), (-60, 64), (60, 80)]), c); (a, b), = T([(84, -20)]); p.oval(a, b, 18 * k, fill='#ffffff', lw=6); p.oval(a + 4 * f, b, 7 * k, fill='#201418', lw=6); p.line(T([(40, -66), (10, 0), (40, 68)]), 6); p.line(T([(116, 30), (96, 40), (80, 34)]), 6); [p.line(T([(u, -30), (u - 22, 0), (u, 30)]), 5) for u in (-30, -80)]
@scene('The Morning Train', 'Choo choo! Who is riding the train today?', 21)
def train(p):
    meadow(p, (1300, 1210, 1310, 1220), (1600, 1660, 1590, 1640), sun=(480, 460), clouds=((2000, 420, 1),)); p.put('gum2', 2180, 1760, 6, w=3.4); p.put('t_cherry', 330, 1720, 5.4, w=3.4)
    p.poly([(0, 2470), (2550, 2470), (2550, 2620), (0, 2620)], '#d8c8a8'); [p.rect(x, 2490, x + 90, 2600, '#a87444', 7) for x in range(60, 2550, 200)]; p.rect(-20, 2500, 2570, 2530, '#c0c0c8', 7)
    p.put('train', 1370, 2500, 17.5, .32, pitch=.16, w=5); [p.cloud(x, y, k) for x, y, k in ((1690, 1130, .65), (1370, 960, .85), (930, 840, 1.05))]; [p.flower(x, 2710, 50, 100, i % 3, (PINK, BLUE, YEL)[i % 3]) for i, x in enumerate(range(260, 2400, 340))]
@scene('Lighthouse Point', 'Flash! The light guides every little boat home.', 22)
def light(p):
    p.sun(480, 470); p.cloud(1980, 420, 1.1); p.cloud(640, 960, .8); p.birds((1900, 840, 1.1), (2090, 920, .9), (1760, 960, .8)); p.hill((1750, 1752, 1750, 1752), '#8ad4f0'); p.waves(200, 1840, 2350, 2500, 16)
    x, y = 480, 1960; p.poly([(x - 8, y - 480), (x + 8, y - 480), (x + 8, y), (x - 8, y)], '#a87444'); p.blob([(x + 20, y - 460), (x + 200, y - 180), (x + 250, y - 60), (x + 20, y - 60)], '#fff6e4'); p.blob([(x - 20, y - 400), (x - 130, y - 160), (x - 170, y - 60), (x - 20, y - 60)], '#ff9a9a'); p.poly([(x - 230, y - 20), (x + 270, y - 20), (x + 180, y + 90), (x - 150, y + 90)], '#f08a4a')
    p.blob([(720, 2640), (900, 2300), (1200, 2160), (1700, 2140), (2150, 2280), (2500, 2500), (2700, 3000), (600, 3000)], '#92d468'); p.put('j_lighthouse', 1480, 2350, 14.5, w=4.6); p.put('sailor', 2060, 2560, 11, w=4.2); shell(p, 440, 2700, 1.2); p.star(250, 2560, 90, .3, '#ffb060'); p.star(680, 2780, 70, -.2, '#ffb060'); front(p, [(1120, 2540), (1690, 2650)], (0, 1))
def shell(p, x, y, k=1):
    import math; p.poly([(x - 30 * k, y + 60 * k)] + [(x + math.cos(t) * 130 * k * (1 + .06 * math.cos(t * 14)), y + 20 * k - math.sin(t) * 130 * k * (1 + .06 * math.cos(t * 14))) for t in [math.pi - i * math.pi / 60 for i in range(61)]] + [(x + 30 * k, y + 60 * k)], '#ffc0b0'); [p.line([(x + d * .2 * k, y + 56 * k), (x + d * k, y - 70 * k + abs(d) * .6 * k)], 6, False) for d in (-90, -45, 0, 45, 90)]
@scene('Up, Up and Away', 'What can you see from way up in the sky?', 23)
def balloon(p):
    p.sun(2100, 440, 110); p.cloud(420, 520, 1); p.cloud(2080, 1330, 1.1); p.cloud(400, 1640, 1); p.birds((560, 900, 1.1), (380, 980, .8)); p.hill((2280, 2200, 2300, 2210), '#b8e48a'); p.put('house', 480, 2420, 3.6, w=3); p.put('mill', 2080, 2420, 3.4, .3, w=3); p.put('t_apple', 880, 2380, 3, w=3); p.put('t_orange', 1720, 2390, 3, w=3); p.hill((2520, 2580, 2510, 2560)); p.path([(1240, 2560, 80), (1330, 2680, 200), (1200, 2950, 460)])
    p.put('j_balloon', 1260, 2130, 15.5, w=4.8); p.put('j_balloon', 330, 1370, 3.6, w=3.2); p.put('cow', 560, 2790, 5, .8, w=3.4); p.put('sheep', 1900, 2780, 5, .8, True, w=3.4)
@scene('The Merry-Go-Round', 'Pick a pony and hold on tight!', 24)
def carousel(p):
    p.cloud(520, 700, 1); p.cloud(2060, 660, 1); p.hill((1700, 1640, 1710, 1650), '#b8e48a'); p.put('t_cherry', 300, 1930, 5.6, w=3.4); p.put('t_cherry', 2260, 1930, 5.6, w=3.4); p.hill((2080, 2030, 2070, 2040)); p.bunting(170); p.put('carousel0', 1270, 2270, 15.6, pitch=.24, w=4.4); p.put('p_lulu_v0', 330, 2790, 11, w=4.4); p.put('p_mia_i0', 2210, 2780, 11, w=4.4); p.star(1270, 2700, 80); [p.flower(x, 2690, 50, 110, 0, PINK) for x in (860, 1680)]
@scene('The Big Wheel', 'From the very top you can see the whole farm.', 25)
def ferris(p):
    p.sun(330, 340, 80); p.cloud(2210, 330, .7); p.hill((1900, 1840, 1910, 1850), '#b8e48a'); p.put('d_tent', 420, 2230, 7, w=3.6); p.hill((2160, 2200, 2150, 2190)); p.put('ferris0', 1290, 2390, 14.4, .5, pitch=.2, w=4.2); p.put('p_dev_v1', 560, 2700, 11.5, w=4.2); icecream(p, 2150, 2430, 1.1); p.star(1240, 2720, 70); p.star(1420, 2760, 50, .3); p.star(1060, 2770, 50, -.3)
def icecream(p, x, y, k=1):
    p.poly([(x - 110 * k, y), (x + 110 * k, y), (x, y + 330 * k)], '#f0b868'); p.line([(x - 60 * k, y + 150 * k), (x + 80 * k, y + 80 * k)], 6, False); p.line([(x + 60 * k, y + 150 * k), (x - 80 * k, y + 80 * k)], 6, False); p.line([(x - 28 * k, y + 240 * k), (x + 50 * k, y + 185 * k)], 6, False); p.oval(x, y - 60 * k, 130 * k, 110 * k, '#ffb0c8'); p.oval(x, y - 190 * k, 100 * k, 95 * k, '#fff0c0'); p.oval(x, y - 300 * k, 34 * k, fill='#f04a5a'); p.line([(x, y - 330 * k), (x + 30 * k, y - 390 * k)], 6)
@scene('The Little Bakery', 'Mmm! Can you smell the fresh bread?', 26)
def bakery(p):
    p.sun(2100, 440, 110); p.cloud(480, 480, 1.1); p.cloud(1300, 400, .8); p.hill((1500, 1440, 1510, 1450), '#b8e48a'); p.put('t_apple', 280, 1850, 6, w=3.4); p.hill((1980, 1950, 1970, 1950), '#f0dcb0'); p.put('bakery', 1290, 2170, 14, w=4.2); p.put('p_baker_v0', 520, 2680, 13.5, w=4.6); p.put('ic_croissant', 1080, 2640, 11, w=4.2); p.put('ic_cake', 2090, 2690, 11, w=4.2); p.put('ic_cookie', 1540, 2680, 9, w=4.2)
@scene('The Tree House', 'Only friends who know the secret knock may enter.', 27)
def tree(p):
    meadow(p, (1700, 1620, 1700, 1610), (2060, 2120, 2050, 2090), sun=(430, 430), clouds=((2130, 420, .9),)); p.put('j_treehouse', 1290, 2320, 13.4, w=4.4); p.put('d_swing', 440, 2350, 8, .6, w=4); p.put('p_artie_v0', 1960, 2620, 11.5, w=4.2); p.put('pup', 1440, 2720, 13, .8, w=4.2); p.put('bunny', 2270, 2760, 10, .8, True, w=4); front(p, [(280, 2620), (860, 2660)], (0, 1)); p.butterfly(400, 1560, 1.1)
@scene('Straw Hat Sam', 'Sam scares the crows, but he waves at everyone else.', 28)
def scare(p):
    p.sun(460, 460); p.cloud(1950, 420, 1.1); p.cloud(1180, 380, .7); p.hill((1500, 1440, 1510, 1450), '#b8e48a'); p.put('barn', 2150, 1560, 4, .5, pitch=.2, w=3.2); p.hill((1860, 1800, 1870, 1820), '#e0b878')
    p.put('d_scarecrow', 1270, 2560, 31, .12, w=5); p.line([(1090, 1470), (1230, 1540), (1370, 1470)], 11); [p.line([(x, y - 22), (x, y + 22)], 8, False) for x, y in ((1150, 1507), (1230, 1540), (1310, 1507))]; [p.sunflower(x, y, 110, 900) for x, y in ((340, 1930), (2200, 1950))]; [p.sunflower(x, y, 100, 700) for x, y in ((640, 2230), (1900, 2260))]; [pumpkin(p, x, y, .9) for x, y in ((980, 2720), (1560, 2720), (300, 2700), (2240, 2710))]
import cv2, math; from paper import smooth as sm
def eye(p, T, x, y, r, f): (a, b), (c, d), (e, g) = T([(x, y), (x + r * .22, y), (x + r * .42, y - r * .3)]); p.oval(a, b, r * p.k, fill='#ffffff', lw=7); p.oval(c, d, r * .6 * p.k, fill='#201418', lw=0) if p.col else cv2.circle(p.a, (int(c), int(d)), int(r * .6 * p.k), (24, 20, 26), -1, cv2.LINE_AA); cv2.circle(p.a, (int(e), int(g)), max(5, int(r * .2 * p.k)), (255, 255, 255), -1, cv2.LINE_AA)
def koi(p, x, y, k=1, f=1):
    """the big one: long body, flowing tail, patches and scales"""
    T = lambda q: [(x + a * k * f, y + b * k) for a, b in q]; p.k = k; A, B, F = '#ff8a3a', '#fff4e4', '#ffc46a'
    p.blob(T([(-120, 0), (-180, -60), (-262, -92), (-236, -36), (-206, 0), (-236, 40), (-258, 96), (-180, 62)]), F); [p.line(T(q), 5) for q in ([(-146, -8), (-190, -36), (-228, -62)], [(-146, 8), (-190, 38), (-226, 66)])]
    p.blob(T([(-70, -58), (-52, -112), (-6, -128), (50, -104), (76, -58), (0, -50)]), F); [p.line(T([(u, -74), (u - 12, -104)]), 5) for u in (-34, 0, 34)]
    p.blob(T([(-60, 54), (-88, 98), (-40, 96), (-14, 62)]), F); body = T([(172, 6), (140, -44), (70, -76), (-20, -70), (-96, -36), (-140, -12), (-140, 14), (-96, 40), (-20, 72), (70, 76), (140, 48)]); p.blob(body, B)
    p.blob(T([(56, -70), (20, -74), (-24, -66), (-30, -34), (4, -18), (44, -34)]), A, 7); p.blob(T([(-62, -50), (-100, -32), (-104, -4), (-76, 8), (-54, -16)]), A, 7); p.poly(sm(body), None)
    [p.line(T([(u + 9, v - 12), (u - 8, v), (u + 9, v + 12)]), 5) for u, v in ((20, 8), (-14, 8), (-48, 24), (20, 42), (-14, 42), (4, 25), (-31, 25), (-66, 28))]
    p.line(T([(86, -66), (66, -20), (68, 24), (88, 68)]), 7); p.blob(T([(62, 34), (20, 34), (-4, 66), (24, 72), (58, 58)]), F, 7); eye(p, T, 116, -14, 19, f); p.line(T([(160, 24), (144, 34), (126, 32)]), 7)
def puffer(p, x, y, k=1, f=1):
    """round as a ball, short spikes all the way round"""
    T = lambda q: [(x + a * k * f, y + b * k) for a, b in q]; p.k = k; c = math.cos; s = math.sin; F = '#ffb04a'
    p.blob(T([(-120, 0), (-196, -58), (-186, 0), (-196, 58)]), F); p.blob(T([(-40, -118), (-50, -176), (10, -170), (24, -122)]), F)
    for i in range(18):
        a = i * math.pi / 9 + .17; q = lambda r, d: (c(a + d) * r * 1.05, s(a + d) * r); p.poly(T([q(118, -.09), q(158, 0), q(118, .09)]), '#ffe9a0', 7)
    p.oval(x, y, 132 * k, 124 * k, '#ffd84a'); p.line(T([(-122, 34), (-60, 58), (20, 60), (108, 50)]), 7)
    [p.oval(*T([(u, v)])[0], r * k, fill='#f0a030', lw=6) for u, v, r in ((-70, -46, 16), (-26, -78, 13), (-20, -22, 11), (30, -92, 9), (-92, -4, 9))]
    p.blob(T([(-14, 10), (-62, -8), (-76, 24), (-58, 52), (-16, 36)]), F, 7); eye(p, T, 62, -26, 25, f); p.line(T([(112, 18), (92, 34), (66, 30)]), 7)
def angel(p, x, y, k=1, f=1):
    """tall and thin with long fins and stripes"""
    T = lambda q: [(x + a * k * f, y + b * k) for a, b in q]; p.k = k; F = '#b8a0ff'
    p.blob(T([(-96, 0), (-168, -60), (-152, 0), (-168, 60)]), F); [p.blob(T([(50, d * 84), (-10, d * 140), (-96, d * 206), (-80, d * 130), (-84, d * 50)]), F) for d in (-1, 1)]; [p.line(T([(-10 - u, d * (100 - u * .3)), (-46 - u * .7, d * (150 - u * .3))]), 5) for d in (-1, 1) for u in (0, 30)]
    body = T([(140, 6), (104, -44), (44, -92), (-30, -88), (-84, -36), (-106, 0), (-84, 36), (-30, 88), (44, 92), (104, 50)]); p.blob(body, '#8ae0f0')
    p.blob(T([(26, -88), (12, 0), (26, 88), (-10, 88), (-22, 0), (-10, -88)]), '#fff4a0', 7); p.blob(T([(-46, -72), (-56, 0), (-46, 72), (-70, 48), (-82, 0), (-70, -48)]), '#fff4a0', 7); p.poly(sm(body), None)
    p.blob(T([(36, 14), (-4, 4), (-16, 32), (2, 50), (36, 34)]), F, 7); eye(p, T, 80, -14, 20, f); p.line(T([(126, 20), (108, 32), (88, 28)]), 7)
@scene('Under the River', 'Blub, blub! Give every fish its own bright colours.', 29, sky='#9adcf4')
def river(p):
    r = p.r; p.line([(100, 330), (400, 290), (700, 340), (1000, 290), (1300, 340), (1600, 290), (1900, 340), (2200, 290), (2500, 330)], 8)
    p.hill((2560, 2480, 2590, 2500), '#f0dca8')
    for x, h in ((260, 1000), (420, 700), (2280, 1100), (2110, 760)):
        for d in (-1, 1): p.blob([(x, 2700), (x + d * 60 - 30, 2700 - h * .3), (x + d * 10, 2700 - h * .62), (x + d * 70, 2700 - h), (x + d * 84, 2700 - h * .6), (x + d * 100 + 10, 2700 - h * .3), (x + 50, 2700)], '#58b870')
    [p.oval(r.uniform(250, 2300), r.uniform(420, 2300), r.choice((18, 26, 38)), fill='#e8faff', lw=6) for _ in range(20)]
    koi(p, 1230, 1180, 2.1); puffer(p, 640, 1660, 1.25); angel(p, 1880, 1640, 1.15, -1); p.put('ic_f_turtle', 1330, 2070, 17, w=4.8)
    [fish(p, *q) for q in ((520, 720, 1.2, 1, '#ffd84a'), (2030, 760, 1.4, -1, '#ff8ab0'), (780, 2230, .9, 1, '#c090f0'), (1840, 2140, .8, -1, '#8ae0a0'))]; shell(p, 700, 2740, 1.1); p.star(1700, 2700, 100, .2, '#ffb060'); shell(p, 2060, 2770, .8); p.star(1080, 2780, 70, -.3, '#ff9a9a')
@scene('A Farmyard Birthday', 'Make a wish! Everybody came to the party.', 30)
def party(p):
    p.hill((1500, 1440, 1510, 1450), '#92d468'); p.bunting(180); [p.balloon(x, y, 120, c, tx, 1650) for x, y, c, tx in ((330, 820, '#ff8a8a', 440), (600, 660, '#8ad0ff', 460), (2230, 820, '#ffd84a', 2110), (1960, 660, '#c090f0', 2090))]
    p.put('cow', 500, 2140, 17, .85, w=4.6); p.put('pig', 2060, 2130, 19, .85, True, w=4.6); p.poly([(260, 1990), (2290, 1990), (2430, 2560), (120, 2560)], '#fff0f4'); p.poly(__import__('numpy').concatenate([__import__('paper').arc(2430 - i * 231, 2560, 2430 - (i + 1) * 231, 2560, .5) for i in range(10)] + [[(120, 2470), (2430, 2470)]]), '#ff9ab0')
    p.put('ic_cake', 1290, 2430, 20, w=5); p.put('ic_icecream', 560, 2440, 10, w=4.2); p.put('ic_pavlova', 2010, 2440, 11, w=4.2); p.put('chick', 840, 2440, 9, .8, w=4); [p.star(x, y, 60, i * .3) for i, (x, y) in enumerate(((1280, 860), (1000, 1010), (1570, 1010)))]

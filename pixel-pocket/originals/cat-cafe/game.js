/* Cat Café - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#2b1d14', w: '#fff', o: '#f29b38', O: '#c46a1c', g: '#8a8a8a', G: '#5b5b5b', b: '#3b3030', B: '#1e1818', c: '#f4e4c1', p: '#ff9eb5', y: '#ffd23f', r: '#d9534f', t: '#8b5a2b', T: '#5e3a17', l: '#a7d97a', e: '#4caf50', s: '#9fd3ff', m: '#e8e0d0', n: '#c9b48a', v: '#7e57c2', q: '#cfd8dc' };
const S8 = (rows) => PP.sprite(rows, pal, 2);
const CAT_ROWS = (body, dark, eye) => [
  '..a.....a...',
  '..aa...aa...',
  '..aaaaaaa...',
  '..aeaaaea..a',
  '..aaanaaa..a',
  '...aaaaa..a.',
  '..aaaaaaaaa.',
  '..aaaaaaaaa.',
  '..ad.ad.ad..',
  '..dd.dd.dd..'].map(r => r.replace(/[adne]/g, ch => ({ a: body, d: dark, e: eye, n: 'p' })[ch]));
const CATS = [
  { n: 'MOCHI', b: 'w', d: 'q', e: 'k', cost: 500 }, { n: 'PEPPER', b: 'b', d: 'B', e: 'y', cost: 5e3 }, { n: 'BISCUIT', b: 'o', d: 'O', e: 'k', cost: 5e4 },
  { n: 'LUNA', b: 'g', d: 'G', e: 'e', cost: 5e5 }, { n: 'TOFU', b: 'c', d: 'n', e: 'k', cost: 5e6 }, { n: 'GINGER', b: 'O', d: 't', e: 'e', cost: 5e7 },
  { n: 'SMOKEY', b: 'G', d: 'B', e: 'y', cost: 5e8 }, { n: 'NOODLE', b: 'v', d: 'k', e: 'y', cost: 5e9 }];
CATS.forEach(c => { const rows = CAT_ROWS(c.b, c.d, c.e); c.spr = PP.sprite(rows, pal, 1); c.sprF = PP.flip(c.spr); c.icon = PP.sprite(rows, pal, 2); });
const sleepRows = c => ['............', '............', '............', '....aa.aa...', '...aaaaaaa..', '..aaakaakaa.', '.aaaaaaaaaaa', '.aaaaaaaaaaa'].map(r => r.replace(/a/g, c.b));
CATS.forEach(c => c.sleep = PP.sprite(sleepRows(c), pal, 1));
const ICON = {
  barista: S8(['..kkkk..', '.kTTTTk.', '.kccck..', '.kckck..', '..ccc...', '.rrrrr..', '.rwwwr..', '.rrrrr..']),
  espresso: S8(['.kkkkkk.', '.kggggk.', '.kgrrgk.', '.kggggk.', '..kkk...', '...k....', '.wwww...', '.wwww...']),
  pastry: S8(['........', '..oooo..', '.oyyyyo.', 'oyyoyyyo', 'oooooooo', '.OOOOOO.', '........', '........']),
  sofa: S8(['........', '.pppppp.', '.pppppp.', 'pppppppp', 'pkkkkkkp', 'pppppppp', 't......t', '........']),
  window: S8(['kkkkkkkk', 'kssskssk', 'ksssksk.', 'kkkkkkkk', 'kssksssk', 'ksssksk.', 'kkkkkkkk', 'tttttttt']),
  tree: S8(['.tttttt.', '.tmmmmt.', '...tt...', '.tttttt.', '.tmmmmt.', '...tt...', '...tt...', '.tttttt.']),
  books: S8(['........', '.r.e.v..', '.r.e.vy.', '.reyvyy.', '.reyvyy.', '.reyvyy.', 'tttttttt', '........']),
  patio: S8(['...e....', '..eee...', '.eeeee..', '...t....', '..ttt.l.', '.lllll l', 'llllllll', '........']),
  floor2: S8(['...kk...', '..kttk..', '.kttttk.', 'kttttttk', '.twwwwt.', '.twkkwt.', '.twkkwt.', '.tttttt.']),
  franchise: S8(['.yyyyyy.', 'yrrrrrry', 'y.wwww.y', 'y.wkkw.y', 'yyyyyyyy', '.t.tt.t.', '.t.tt.t.', '........']),
  star: S8(['...y....', '...y....', 'yyyyyyy.', '.yyyyy..', '..yyy...', '.yy.yy..', '.y...y..', '........']),
  coin: PP.sprite(['..kkkk..', '.kyyyyk.', 'kyywyyyk', 'kyyyyyyk', 'kyyyyOyk', 'kyyyyyyk', '.kOOOOk.', '..kkkk..', '........', '........', '........', '........', '........', '........', '........', '........'].slice(0, 8), pal, 2),
  cup: S8(['........', '.wwwww..', '.wTTTwww', '.wwwww.w', '.wwwwwww', '..www...', 'wwwwwww.', '........']),
  yarn: PP.sprite(['..pppp..', '.pwpppp.', 'ppwwpppp', 'pppwwppp', 'ppppwwpp', '.ppppwp.', '..pppp.p', '.......p'], pal, 1),
};
const gens = [
  { id: 'barista', name: 'Barista', cost: 15, rate: .3, icon: ICON.barista },
  { id: 'espresso', name: 'Espresso Machine', cost: 110, rate: 1.6, icon: ICON.espresso },
  { id: 'pastry', name: 'Pastry Case', cost: 1200, rate: 9, icon: ICON.pastry },
  { id: 'sofa', name: 'Cosy Sofa', cost: 13000, rate: 50, icon: ICON.sofa },
  { id: 'window', name: 'Window Seat', cost: 140000, rate: 270, icon: ICON.window },
  { id: 'tree', name: 'Cat Tree', cost: 1.5e6, rate: 1450, icon: ICON.tree },
  { id: 'books', name: 'Book Nook', cost: 2e7, rate: 7900, icon: ICON.books },
  { id: 'patio', name: 'Garden Patio', cost: 3.3e8, rate: 44000, icon: ICON.patio },
  { id: 'floor2', name: 'Second Floor', cost: 5.1e9, rate: 260000, icon: ICON.floor2 },
  { id: 'franchise', name: 'Café Chain', cost: 7.5e10, rate: 1.6e6, icon: ICON.franchise },
];
const ups = [];
const upNames = { barista: ['Latte Art', 'Oat Milk', 'Barista School'], espresso: ['Double Shot', 'Fresh Beans', 'Steam Wand'], pastry: ['Butter Croissants', 'Cat Cookies', 'Cinnamon Swirls'], sofa: ['Fluffy Cushions', 'Warm Blankets', 'Fairy Lights'], window: ['Rain Days', 'Sunny Spots', 'Bird Feeder'], tree: ['Scratch Posts', 'Sky Walks', 'Hammocks'], books: ['Cat Comics', 'Poetry Night', 'Reading Lamps'], patio: ['Catnip Garden', 'Fountain', 'Sun Umbrellas'], floor2: ['Spiral Stairs', 'Nap Room', 'Rooftop View'], franchise: ['Paw Logo', 'Loyalty Cards', 'Cat Mascot'] };
gens.forEach(g => upNames[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Paper Cups', 50, 2], ['Big Mugs', 600, 2], ['Pour-Over', 8000, 2], ['Secret Recipe', 120000, 3], ['Magic Mug', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Serving by tap x' + x, tap: x, cost: c, icon: ICON.cup, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Cat Whisperer', 2e5, .01], ['Purrfect Service', 5e7, .02]].forEach(([n, c, p], i) => ups.push({ id: 'tp' + i, name: n, desc: 'Taps earn +' + p * 100 + '% of /sec', tapPct: p, cost: c, icon: ICON.cup, req: S => S.tot > c / 4 }));
[['Jazz Playlist', 5e4, 1.1], ['Cosy Lighting', 5e6, 1.15], ['Famous Cats', 5e8, 1.2], ['Café Awards', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All income +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.star, req: S => S.tot > c / 5 }));
const catsOwned = S => CATS.filter((c, i) => S.x.cats[i]).length;
const goals = [
  { t: 'Serve 10 coffees by tap', test: S => S.taps >= 10, r: 25 },
  { t: 'Hire 5 baristas', test: S => IDLE.owned('barista') >= 5, r: 100 },
  { t: 'Buy an espresso machine', test: S => IDLE.owned('espresso') >= 1, r: 150 },
  { t: 'Adopt your first cat', test: S => catsOwned(S) >= 1, r: 600 },
  { t: 'Pet a cat', test: S => S.x.pets >= 1, r: 800 },
  { t: 'Earn 10 coins per second', test: S => IDLE.rate() >= 10, r: 2000 },
  { t: 'Own a cosy sofa', test: S => IDLE.owned('sofa') >= 1, r: 8000 },
  { t: 'Catch the lucky yarn', test: S => S.x.yarns >= 1, r: 10000 },
  { t: 'Adopt 3 cats', test: S => catsOwned(S) >= 3, r: 60000 },
  { t: 'Earn 1K coins per second', test: S => IDLE.rate() >= 1000, r: 3e5 },
  { t: 'Build a cat tree', test: S => IDLE.owned('tree') >= 1, r: 1e6 },
  { t: 'Pet cats 50 times', test: S => S.x.pets >= 50, r: 5e6 },
  { t: 'Adopt 5 cats', test: S => catsOwned(S) >= 5, r: 2e7 },
  { t: 'Open a second floor', test: S => IDLE.owned('floor2') >= 1, r: 1e9 },
  { t: 'Open a new café', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Adopt all 8 cats', test: S => catsOwned(S) >= 8, r: 1e11 },
  { t: 'Earn 1M coins per second', test: S => IDLE.rate() >= 1e6, r: 1e10 },
];
/* ---------- scene state ---------- */
let custs = [], catsActive = [], purr = 0, yarn = null, yarnT = 70, dayT = 0;
const SEATS = [[70, 118], [96, 118], [150, 118], [176, 118], [62, 146], [110, 146], [160, 146], [204, 146]];
const seatCount = S => 2 + Math.min(6, (IDLE.owned('sofa') > 0) + (IDLE.owned('window') > 0) * 2 + (IDLE.owned('books') > 0) + (IDLE.owned('patio') > 0) + (IDLE.owned('floor2') > 0));
const COLORS = ['#d9534f', '#4caf50', '#3f7ad9', '#ffb300', '#7e57c2', '#26a69a', '#ec407a'];
function syncCats(S) { CATS.forEach((c, i) => { if (S.x.cats[i] && !catsActive.find(a => a.i === i)) catsActive.push({ i, x: PP.rnd(20, 220), y: PP.rnd(126, 156), tx: 0, ty: 0, st: 'sit', t: PP.rnd(1, 4), cd: 0, face: 1 }); }); catsActive = catsActive.filter(a => S.x.cats[a.i]); }
const catTab = {
  n: 'CATS', badge: S => CATS.some((c, i) => !S.x.cats[i] && S.c >= c.cost && (i === 0 || S.x.cats[i - 1])),
  f: () => {
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text('CATS: ' + catsOwned(S) + '/8  (+25% EACH)', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = CATS.map((c, i) => {
      if (S.x.cats[i]) return { icon: c.icon, title: c.n, sub: 'Lives here. +25% income', sub2: 'Tap them in the café to pet', hi: false };
      if (i > 0 && !S.x.cats[i - 1]) return { title: '???', sub: 'Adopt ' + CATS[i - 1].n + ' first' };
      return { icon: PP.tint(c.icon, '#5e4a33'), title: 'A shy cat', sub: 'Waiting at the door...', btn: 'ADOPT\n' + PP.fmt(c.cost), dis: S.c < c.cost, act: () => { if (IDLE.spend(c.cost)) { S.x.cats[i] = 1; syncCats(S); PP.sfx('win'); IDLE.toast(c.n + ' moved in!', '#ff9eb5'); PP.burst(120, 140, 20, ['#ff9eb5', '#fff'], 60); } } };
    });
    IDLE.list('cats', rows, 15);
  }
};
const cl9 = (x, y, k) => ART.stand('cloud', x, y, k);
const ctA = (q, d, e, p) => art('ct' + q + p, 78, 72, c => { const l = ART.mix(q, '#ffffff', .4), F = d; if (p === 'z') { el(c, 40, 52, 34, 18, K); el(c, 40, 52, 31, 15, q); el(c, 44, 44, 20, 5, l); for (const s of [-1, 1]) { tri(c, [[20 + s * 6, 40], [20 + s * 15, 24], [20 + s * 17, 44]], K); tri(c, [[20 + s * 9, 39], [20 + s * 13, 30], [20 + s * 14, 41]], '#ff9ab0'); } el(c, 20, 50, 19, 15, K); el(c, 20, 50, 16, 12, q); ln(c, 9, 51, 16, 52, K, 2); ln(c, 24, 52, 31, 51, K, 2); el(c, 20, 56, 2, 2, '#ff8aa0'); el(c, 62, 62, 14, 6, K); el(c, 62, 62, 11, 3, F); return; }
  const w = p === 1 ? 4 : 0; c.lineCap = 'round'; for (const [cl, wd] of [[K, 11], [F, 5]]) { c.strokeStyle = cl; c.lineWidth = wd; c.beginPath(); c.moveTo(12, 46); c.quadraticCurveTo(-1 + w, 34, 9 + w, 18); c.stroke(); } for (const [x, u] of [[17, w], [27, -w], [47, w], [57, -w]]) { Q(c, x - 5, 50, 10, 20 - Math.abs(u) / 2, K); Q(c, x - 2, 50, 5, 17 - Math.abs(u) / 2, F); } el(c, 36, 47, 28, 16, K); el(c, 36, 47, 25, 13, q); el(c, 32, 40, 18, 4, l); for (const x of [24, 34, 44]) Q(c, x, 35, 4, 9, F); for (const s of [-1, 1]) { tri(c, [[54 + s * 6, 14], [54 + s * 18, -1], [54 + s * 19, 22]], K); tri(c, [[54 + s * 9, 13], [54 + s * 16, 5], [54 + s * 16, 19]], '#ff9ab0'); } el(c, 54, 26, 22, 18, K); el(c, 54, 26, 19, 15, q); el(c, 48, 16, 8, 3, l); for (const s of [-1, 1]) { el(c, 55 + s * 9, 25, 5, 6, K); el(c, 55 + s * 9, 25, 4, 5, e); el(c, 55 + s * 9, 25, 2, 4, K); el(c, 54 + s * 9, 23, 1, 1, '#fff'); } el(c, 55, 32, 3, 2, '#ff7a9a'); ln(c, 51, 36, 55, 34, K, 2); ln(c, 55, 34, 59, 36, K, 2); });
const BAR = { c: '#e8485a', s: '#f8d0a8', h: '#7a4a2c', p: '#5a3a2a', t: 'cap', hc: '#7a3a2a' };
const hx9 = z => z.length === 4 ? '#' + z[1] + z[1] + z[2] + z[2] + z[3] + z[3] : z;
CATS.forEach(c => { c.icon = ctA(hx9(pal[c.b]), hx9(pal[c.d]), hx9(pal[c.e]) === hx9(pal.k) ? '#8ae06a' : hx9(pal[c.e]), 0); c.icon.u = .3; });
function drawCafe(g, W, H, S) {
  dayT += 1 / 60;
  const day = (Math.sin(dayT / 40) + 1) / 2;
  still('ccw', c => { ART.sky(c, 0, 0, 720, 312, '#ffdcb8', '#ffc098', 8); for (let x = 0; x < 720; x += 48) Q(c, x, 0, 24, 290, 'rgba(255,130,110,.22)'); Q(c, 0, 236, 720, 76, '#d8824e'); Q(c, 0, 234, 720, 8, K); Q(c, 0, 237, 720, 5, '#ffc88e'); for (let x = 10; x < 720; x += 60) { Q(c, x, 252, 46, 44, '#a8562e'); Q(c, x + 3, 255, 40, 38, '#c06c3c'); } Q(c, 0, 304, 720, 10, K); Q(c, 0, 306, 720, 6, '#8a4426');
    Q(c, 0, 314, 720, 178, '#e8a868'); for (let y = 314, r = 0; y < 492; y += 30, r++) { Q(c, 0, y, 720, 3, '#b8743c'); Q(c, 0, y + 3, 720, 3, '#ffc88a'); for (let x = (r % 2) * 90; x < 720; x += 180) Q(c, x, y, 3, 30, '#b8743c'); } el(c, 380, 420, 250, 56, '#c84a5a'); el(c, 380, 420, 238, 48, '#ff8a80'); el(c, 380, 420, 214, 40, '#ffd8b8'); el(c, 380, 420, 200, 34, '#ff9a90');
    Q(c, 206, 118, 308, 14, K); Q(c, 209, 120, 302, 8, '#c87a40'); Q(c, 209, 120, 302, 3, '#ffc88a'); });
  [[18, 16], [186, 16]].forEach(([x, y], i) => {
    if (i === 1 && !IDLE.owned('window')) return;
    PP.rect(x - 4, y - 4, 44, 48, K); PP.rect(x - 3, y - 3, 42, 46, '#c87a40'); PP.rect(x, y, 36, 40, ART.mix('#3a3a9a', '#8ad8ff', day)); if (day > .5) { PP.rect(x, y + 28, 36, 12, '#8ae06a'); cl9(x + 12, y + 18, .55); cl9(x + 27, y + 12, .35); } else { ART.puff(x + 27, y + 9, 4, '#fff3b0'); ART.puff(x + 25, y + 8, 3.4, '#3a3a9a'); for (let k = 0; k < 7; k++) ART.twinkle(x + 3 + (k * 13) % 31, y + 4 + (k * 11) % 30, .3, PP.time + k); PP.rect(x, y + 30, 36, 10, '#2a3a7a'); }
    PP.rect(x + 17, y, 2, 40, '#c87a40'); PP.rect(x, y + 19, 36, 2, '#c87a40'); PP.rect(x + 2, y, 3, 40, 'rgba(255,255,255,.25)'); for (const X of [x - 3, x + 29]) { PP.rect(X, y - 3, 10, 24, K); PP.rect(X + 1, y - 3, 8, 23, '#ff6a7a'); PP.rect(X + 3, y - 3, 2, 23, '#ffa0a8'); } PP.rect(x - 5, y + 42, 46, 4, K); PP.rect(x - 4, y + 42.6, 44, 2, '#ffc88a');
  });
  ART.panel(80, 7, 80, 20, '#a84a2e', '#ffd23f'); PP.text('CAT CAFE', 120, 13.4, { a: 'c', c: '#ffe95a', sh: K }); for (const x of [90, 150]) PP.rect(x, 0, 1.4, 7, K);
  if (IDLE.owned('books')) for (let i = 0; i < 11; i++) { const h = 9 + (i * 5) % 4; PP.rect(74 + i * 7, 39 - h, 6.6, h, K); PP.rect(74.6 + i * 7, 39.6 - h, 5.2, h, COLORS[i % 7]); PP.rect(74.6 + i * 7, 41 - h, 5.2, 1, '#ffe8a0'); }
  else { g.drawImage(ICON.cup, 86, 24); g.drawImage(ICON.cup, 134, 24); }
  ART.stand('bush', 159, 33, .42); PP.rect(154, 31, 10, 8.4, K); PP.rect(155, 32, 8, 7, '#ff8a5a'); PP.rect(155, 32, 8, 2, '#ffc0a0');
  if (IDLE.owned('tree')) { PP.rect(213, 46, 8, 60, K); PP.rect(214, 46, 6, 60, '#ffe8c8'); for (let y = 50; y < 104; y += 4) PP.rect(214, y, 6, 1, '#d8a878'); for (const [x, y, w] of [[202, 44, 30], [204, 70, 27], [200, 100, 34]]) { PP.rect(x, y, w, 7, K); PP.rect(x + 1, y + 1, w - 2, 5, '#8a6ad8'); PP.rect(x + 1, y + 1, w - 2, 1.6, '#c8b0ff'); } PP.rect(205, 51, 1, 8, K); ART.puff(205.5, 60, 2.6, K); ART.puff(205.5, 60, 1.8, '#ff6a9a'); }
  if (IDLE.owned('patio')) { PP.rect(128, 48, 28, 50, K); PP.rect(129, 49, 26, 49, '#c87a40'); PP.rect(132, 52, 20, 46, '#a0e8ff'); PP.rect(132, 78, 20, 20, '#8ae06a'); ART.stand('tree', 144, 84, .5); PP.rect(141.4, 52, 1.4, 46, '#c87a40'); }
  if (IDLE.owned('barista')) ART.kid(BAR, Math.sin(PP.time * 1.4) > .8 ? 2 : 0, 40, 77 - (Math.sin(PP.time * 3) > .7 ? .7 : 0), 1.05);
  g.drawImage(art('ccc', 192, 114, c => { Q(c, 0, 0, 192, 18, K); Q(c, 0, 3, 188, 11, '#fff4dc'); Q(c, 0, 9, 188, 5, '#e0c8a8'); Q(c, 0, 18, 182, 92, K); Q(c, 0, 18, 179, 90, '#a8562e'); for (let x = 6; x < 170; x += 42) { Q(c, x, 28, 34, 70, '#8a4426'); Q(c, x + 3, 31, 28, 64, '#d8824e'); Q(c, x + 3, 31, 28, 4, '#ffc08a'); } }), 0, 67, 64, 38);
  if (IDLE.owned('espresso')) { PP.rect(5, 48, 21, 20, K); PP.rect(6, 49, 19, 18, '#c8d0ea'); PP.rect(6, 49, 19, 2.4, '#ffffff'); PP.rect(8, 53, 15, 5, '#ff5a5a'); PP.rect(9, 54, 5, 1.4, '#ffb0a0'); PP.rect(12, 59, 7, 2, K); PP.rect(12.6, 62.6, 6, 4.4, K); PP.rect(13.2, 63, 4.8, 3.4, '#ffffff'); for (let k = 0; k < 3; k++) { const u = (PP.time * .5 + k / 3) % 1; ART.puff(15 + Math.sin(u * 7 + k) * 2, 47 - u * 14, 1.4 + u * 2.6, 'rgba(255,255,255,' + (.6 - u * .6) + ')'); } }
  if (IDLE.owned('pastry')) { PP.rect(28, 60, 31, 8.4, K); PP.rect(29, 61, 29, 7, '#c8f0ff'); for (const [x, q] of [[33, '#ffb04a'], [40, '#ff8ab0'], [47, '#c8743c'], [54, '#ffe27a']]) { ART.puff(x, 66, 2.6, K); ART.puff(x, 66, 1.8, q); } PP.rect(29, 61, 29, 1, '#ffffff'); }
  const n = seatCount(S), tab9 = i => { const [x, y] = SEATS[i]; if (i === 2 && IDLE.owned('sofa')) { PP.rect(x + 7, y - 12, 26, 20, K); PP.rect(x + 8, y - 11, 24, 10, '#ff7aa0'); PP.rect(x + 8, y - 11, 24, 2.4, '#ffb8cc'); PP.rect(x + 10, y - 2, 20, 7, '#ff9ab8'); for (const X of [x + 7, x + 28]) { PP.rect(X, y - 6, 5, 13, K); PP.rect(X + .8, y - 5.2, 3.4, 11, '#e85a88'); } } ART.shade(x, y + 7, 8, 1.6, .3); PP.rect(x - 1.6, y - 1, 3.4, 8, K); PP.rect(x - .7, y - 1, 1.6, 7.4, '#a8562e'); g.fillStyle = K; g.beginPath(); g.ellipse(x, y - 1.4, 9.4, 3.8, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y - 2, 8.4, 2.8, 0, 0, 7); g.fill(); g.fillStyle = '#ffd0d8'; g.beginPath(); g.ellipse(x, y - 2, 5.4, 1.6, 0, 0, 7); g.fill(); };
  const all9 = []; for (let i = 0; i < n; i++) all9.push([SEATS[i][1] + 5, () => tab9(i)]);
  for (const c of custs) all9.push([c.y + (c.st === 'walk' || c.st === 'leave' ? 0 : -.5), () => {
    const mv = c.st === 'walk' || c.st === 'leave', bob = mv ? Math.floor(PP.time * 8) % 2 : 0, L = c.L || (c.L = { c: c.col, s: c.skin, h: c.hair, t: ['short', 'curly', 'short'][Math.floor(c.col.charCodeAt(2)) % 3] }), dy = mv ? 1 : -3; if (mv) ART.shade(c.x, c.y + 1, 5, 1.4, .3); ART.kid(L, mv ? bob : c.st === 'want' ? 2 : 0, c.x, c.y + dy, .86);
    if (c.st === 'want') { const b = Math.sin(PP.time * 6) * 1.5; ART.puff(c.x + 1, c.y - 31 + b, 7, K); ART.puff(c.x + 1, c.y - 31 + b, 6, '#ffffff'); tri(g, [[c.x - 2, c.y - 26 + b], [c.x + 3, c.y - 26 + b], [c.x, c.y - 21.6 + b]], '#ffffff'); PP.text('!', c.x - 1, c.y - 34.4 + b, { c: '#ff4a5a' }); }
    if (c.st === 'sit' && c.served) { PP.rect(c.x + 4, c.y - 7, 5.4, 5, K); PP.rect(c.x + 4.7, c.y - 6.4, 4, 3.8, '#ffffff'); PP.rect(c.x + 4.7, c.y - 6.4, 4, 1.2, '#a8562e'); ART.puff(c.x + 6.6 + Math.sin(PP.time * 3), c.y - 11, 1.4, 'rgba(255,255,255,.5)'); }
  }]);
  for (const a of catsActive) all9.push([a.y + 1, () => {
    const c = CATS[a.i], q = pal[c.b], h = z => z.length === 4 ? '#' + z[1] + z[1] + z[2] + z[2] + z[3] + z[3] : z, bq = h(q), bd = h(pal[c.d]), ey = h(pal[c.e]) === h(pal.k) ? '#8ae06a' : h(pal[c.e]); ART.shade(a.x, a.y + 1, 8, 1.6, .28);
    if (a.st === 'sleep') { ART.put(ctA(bq, bd, ey, 'z'), a.x, a.y - 9 + Math.sin(PP.time * 2) * .2, .3, { flip: a.face < 0 }); const u = (PP.time * .5) % 1; g.globalAlpha = 1 - u; PP.text('Z', a.x + 5 + u * 4, a.y - 14 - u * 8, { c: '#fff', sh: K }); g.globalAlpha = 1; }
    else ART.put(ctA(bq, bd, ey, a.st === 'walk' ? Math.floor(PP.time * 8) % 2 : 0), a.x, a.y - 9.4 - (a.st === 'walk' ? Math.abs(Math.sin(PP.time * 12)) : 0), .3, { flip: a.face < 0 });
    if (a.heart > 0) { g.globalAlpha = Math.min(1, a.heart * 2); ART.heart(a.x, a.y - 24 - (1 - a.heart) * 10, 1, .8); g.globalAlpha = 1; }
  }]);
  all9.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
  if (yarn) { const yy = yarn.y - 5 - Math.abs(Math.sin(PP.time * 8)) * 3; ART.shade(yarn.x, yarn.y + 1, 6, 1.4, .3); g.strokeStyle = '#ff6a9a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(yarn.x, yarn.y); g.quadraticCurveTo(yarn.x - 10, yarn.y + 3, yarn.x - 20, yarn.y - 1 + Math.sin(PP.time * 6) * 2); g.stroke(); ART.put(art('yn', 48, 48, c => { el(c, 24, 24, 21, 21, K); el(c, 24, 24, 18, 18, '#ff6a9a'); c.strokeStyle = '#ffc0d8'; c.lineWidth = 3; for (const o of [-9, -2, 5]) { c.beginPath(); c.arc(24 + o, 34, 15, 3.5, 5.6); c.stroke(); } }), yarn.x, yy, .3, { rot: PP.time * 5 }); ART.star(yarn.x + 8, yy - 9, 1, .4 + Math.sin(PP.time * 8) * .1); }
  if (purr > 0) { ART.panel(4, 4, 66, 13, '#ff8ab0'); PP.text('PURR X2 ' + Math.ceil(purr), 37, 7.4, { a: 'c', c: K }); }
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(70, 128 + b, 100, 14, '#fff', '#2b1d14'); PP.text('TAP TO SERVE!', 120, 132 + b, { a: 'c', c: '#2b1d14' }); }
}
const MUS_G = PP.genSong('cat-cafe', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (purr > 0) purr -= dt;
  /* customers */
  const want = Math.min(seatCount(S), 1 + Math.floor(Math.log10(1 + IDLE.rate()) * 1.5));
  if (custs.length < want && Math.random() < dt * .6) {
    const taken = custs.map(c => c.seat), free = [...Array(seatCount(S)).keys()].filter(i => !taken.includes(i));
    if (free.length) { const seat = PP.pick(free); custs.push({ x: 250, y: 150, seat, st: 'walk', t: 0, col: PP.pick(COLORS), skin: PP.pick(['#f4c7a1', '#d9a074', '#8d5a3b', '#ffe0bd']), hair: PP.pick(['#2b1d14', '#5e3a17', '#ffd23f', '#d9534f', '#3b3030']) }); }
  }
  for (const c of custs) {
    if (c.st === 'walk' || c.st === 'leave') { const [sx, sy] = c.st === 'walk' ? SEATS[c.seat] : [260, 150]; const dx = sx - c.x, dy = sy - c.y, d = Math.hypot(dx, dy); if (d < 2) { if (c.st === 'walk') { c.st = Math.random() < .5 ? 'want' : 'sit'; c.t = c.st === 'want' ? 9 : PP.rnd(6, 12); } else c.gone = 1; } else { c.x += dx / d * 40 * dt; c.y += dy / d * 40 * dt; } }
    else { c.t -= dt; if (c.t <= 0) { c.st = c.st === 'want' ? 'leave' : 'leave'; } }
  }
  custs = custs.filter(c => !c.gone);
  /* cats */
  for (const a of catsActive) {
    a.t -= dt; if (a.heart > 0) a.heart -= dt; if (a.cd > 0) a.cd -= dt;
    if (a.st === 'walk') { const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy); if (d < 1) { a.st = 'sit'; a.t = PP.rnd(2, 6); } else { a.x += dx / d * 22 * dt; a.y += dy / d * 22 * dt; a.face = dx > 0 ? 1 : -1; } }
    else if (a.t <= 0) { if (Math.random() < .3) { a.st = 'sleep'; a.t = PP.rnd(6, 14); } else { a.st = 'walk'; a.tx = PP.rnd(14, 226); a.ty = PP.rnd(122, 158); } }
  }
  catsActive.sort((a, b) => a.y - b.y);
  /* lucky yarn */
  yarnT -= dt; if (!yarn && yarnT <= 0) { yarn = { x: -10, y: PP.rnd(124, 156), v: PP.rnd(30, 45) }; }
  if (yarn) { yarn.x += yarn.v * dt; if (yarn.x > 260) { yarn = null; yarnT = PP.rnd(60, 120); } }
}
function tap(x, y, S) {
  if (yarn && Math.hypot(x - yarn.x, y - yarn.y + 4) < 14) {
    const v = Math.max(IDLE.rate() * 90, IDLE.tapValue() * 30); IDLE.earn(v, yarn.x, yarn.y + 26 - 30); S.x.yarns++; PP.sfx('win'); PP.burst(yarn.x, yarn.y + 26, 24, ['#ff9eb5', '#ffd23f', '#fff'], 80); IDLE.toast('Lucky yarn! +' + PP.fmt(v), '#ffd23f'); yarn = null; yarnT = PP.rnd(60, 120); return;
  }
  for (const a of catsActive) if (Math.hypot(x - a.x, y - a.y + 4) < 10) {
    if (a.cd > 0) { a.heart = .6; PP.sfx('tick'); return; }
    a.heart = 1; a.cd = 20; a.st = 'sit'; a.t = 3; purr = 15; S.x.pets++; PP.sfx('pop'); PP.tone({ f: 120, e: 90, d: .4, v: .15, w: 'sine' }); PP.burst(a.x, a.y + 16, 8, ['#ff4d7a', '#ff9eb5'], 40); IDLE.toast(CATS[a.i].n + ' purrs! Taps x2', '#ff9eb5'); return;
  }
  let v = IDLE.tapValue() * (purr > 0 ? 2 : 1);
  const c = custs.find(c => c.st === 'want' && Math.hypot(x - c.x, y - c.y + 12) < 12);
  if (c) { v *= 4; c.st = 'sit'; c.served = 1; c.t = PP.rnd(5, 9); PP.sfx('coin'); } else PP.sfx('pop');
  IDLE.earn(v, x, y + 26 - 6);
  PP.burst(x, y + 26, 5, ['#fff', '#f4e4c1', '#c46a1c'], 40);
}
IDLE.start({
  key: 'cat-cafe', title: 'CAT CAFE', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#2b1d14', goalIcon: ICON.star, upIcon: ICON.cup,
  intro: ['Welcome to your very own', 'cat café! Tap to serve', 'coffee, build up the café', 'and adopt cats. Pet the', 'cats for a purr boost!'],
  gens, ups, goals, tabs: [catTab], state: { cats: [], pets: 0, yarns: 0 },
  tap: S => 1, mult: S => 1 + catsOwned(S) * .25,
  pres: { name: 'Open a new café', btn: 'OPEN', cur: 'stars', icon: ICON.star, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ cats: S.x.cats, pets: S.x.pets, yarns: S.x.yarns }),
  init: S => syncCats(S), onReset: S => { custs = []; purr = 0; yarn = null; yarnT = 70; syncCats(S); },
  scene: drawCafe, tapScene: tap, update,
});

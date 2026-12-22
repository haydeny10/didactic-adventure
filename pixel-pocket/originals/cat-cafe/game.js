/* Cat Café - an original Pixel Pocket idle game */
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
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#3a2a1a'); PP.text('CATS: ' + catsOwned(S) + '/8  (+25% EACH)', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = CATS.map((c, i) => {
      if (S.x.cats[i]) return { icon: c.icon, title: c.n, sub: 'Lives here. +25% income', sub2: 'Tap them in the café to pet', hi: false };
      if (i > 0 && !S.x.cats[i - 1]) return { title: '???', sub: 'Adopt ' + CATS[i - 1].n + ' first' };
      return { icon: PP.tint(c.icon, '#5e4a33'), title: 'A shy cat', sub: 'Waiting at the door...', btn: 'ADOPT\n' + PP.fmt(c.cost), dis: S.c < c.cost, act: () => { if (IDLE.spend(c.cost)) { S.x.cats[i] = 1; syncCats(S); PP.sfx('win'); IDLE.toast(c.n + ' moved in!', '#ff9eb5'); PP.burst(120, 140, 20, ['#ff9eb5', '#fff'], 60); } } };
    });
    IDLE.list('cats', rows, 15);
  }
};
function drawCafe(g, W, H, S) {
  dayT += 1 / 60;
  const day = (Math.sin(dayT / 40) + 1) / 2;
  /* wall */
  PP.rect(0, 0, W, 104, '#f6c9a8'); for (let x = 0; x < W; x += 12) PP.rect(x, 0, 6, 104, '#f2bd99');
  PP.rect(0, 96, W, 8, '#b5734a'); PP.rect(0, 96, W, 2, '#d08c5e');
  /* windows */
  [[18, 16], [186, 16]].forEach(([x, y], i) => {
    if (i === 1 && !IDLE.owned('window')) return;
    PP.rect(x - 2, y - 2, 40, 44, '#6b4226'); const sky = day > .5 ? '#9fd3ff' : '#3a4a8a'; PP.rect(x, y, 36, 40, sky);
    if (day > .5) { PP.rect(x + 6, y + 8, 10, 4, '#fff'); PP.rect(x + 4, y + 10, 14, 3, '#fff'); } else { PP.rect(x + 24, y + 6, 4, 4, '#fff3b0'); PP.rect(x + 6, y + 20, 1, 1, '#fff'); PP.rect(x + 14, y + 12, 1, 1, '#fff'); }
    PP.rect(x + 17, y, 2, 40, '#6b4226'); PP.rect(x, y + 19, 36, 2, '#6b4226');
  });
  /* sign */
  PP.box(80, 8, 80, 20, '#5e3a17', '#2b1d14', '#8b5a2b'); PP.text('CAT CAFE', 120, 15, { a: 'c', c: '#ffd23f' });
  /* shelves */
  PP.rect(70, 40, 100, 3, '#8b5a2b');
  if (IDLE.owned('books')) for (let i = 0; i < 12; i++) PP.rect(74 + i * 8, 30, 6, 10, COLORS[i % 7]);
  else { g.drawImage(ICON.cup, 86, 26); g.drawImage(ICON.cup, 136, 26); }
  PP.rect(150, 34, 8, 6, '#c46a1c'); PP.rect(151, 26, 6, 8, '#4caf50'); PP.rect(149, 24, 3, 4, '#4caf50'); PP.rect(156, 23, 3, 5, '#4caf50');
  /* cat tree */
  if (IDLE.owned('tree')) { PP.rect(214, 44, 6, 60, '#e8e0d0'); PP.rect(204, 44, 26, 5, '#8b5a2b'); PP.rect(206, 70, 22, 5, '#8b5a2b'); }
  /* patio door */
  if (IDLE.owned('patio')) { PP.rect(130, 50, 24, 46, '#6b4226'); PP.rect(132, 52, 20, 44, '#a7d97a'); PP.rect(140, 70, 4, 10, '#4caf50'); }
  /* counter */
  PP.rect(0, 70, 60, 34, '#8b5a2b'); PP.rect(0, 68, 62, 4, '#5e3a17'); PP.rect(4, 78, 52, 2, '#6b4226');
  if (IDLE.owned('espresso')) { PP.rect(8, 52, 16, 16, '#9e9e9e'); PP.rect(10, 54, 12, 5, '#d9534f'); PP.rect(14, 62, 3, 4, '#2b1d14'); if (Math.floor(PP.time * 2) % 3 === 0) PP.rect(15, 44 + (PP.time * 10 % 6), 1, 3, '#fff'); }
  if (IDLE.owned('pastry')) { PP.rect(30, 56, 26, 12, '#cfe9f5'); PP.rect(33, 62, 6, 4, '#f29b38'); PP.rect(41, 62, 6, 4, '#ff9eb5'); PP.rect(49, 62, 5, 4, '#c46a1c'); }
  /* barista behind counter */
  if (IDLE.owned('barista')) { const bob = Math.sin(PP.time * 3) > .7 ? 1 : 0; PP.rect(36, 50 + bob, 8, 8, '#f4c7a1'); PP.rect(35, 48 + bob, 10, 3, '#5e3a17'); PP.rect(34, 58 + bob, 12, 10, '#d9534f'); PP.rect(38, 53 + bob, 1, 1, '#2b1d14'); PP.rect(41, 53 + bob, 1, 1, '#2b1d14'); }
  /* floor */
  PP.rect(0, 104, W, H - 104, '#c98d5a'); for (let y = 104; y < H; y += 10) PP.rect(0, y, W, 1, '#b07745'); for (let y = 104, r = 0; y < H; y += 10, r++) for (let x = (r % 2) * 30; x < W; x += 60) PP.rect(x, y, 1, 10, '#b07745');
  /* seats & tables */
  const n = seatCount(S);
  for (let i = 0; i < n; i++) { const [x, y] = SEATS[i]; PP.rect(x - 7, y - 4, 14, 3, '#6b4226'); PP.rect(x - 1, y - 1, 2, 8, '#5e3a17'); if (i === 2 && IDLE.owned('sofa')) { PP.rect(x + 8, y - 6, 22, 12, '#ff9eb5'); PP.rect(x + 8, y - 10, 22, 5, '#e57f9b'); } }
  /* customers */
  for (const c of custs) {
    const bob = c.st === 'walk' ? (Math.floor(PP.time * 8) % 2) : 0;
    PP.rect(c.x - 3, c.y - 16 - bob, 6, 6, c.skin); PP.rect(c.x - 3, c.y - 17 - bob, 6, 2, c.hair); PP.rect(c.x - 4, c.y - 10 - bob, 8, 8, c.col);
    if (c.st !== 'sit') { PP.rect(c.x - 3, c.y - 2, 2, 2, '#2b1d14'); PP.rect(c.x + 1, c.y - 2, 2, 2, '#2b1d14'); }
    if (c.st === 'want') { const b = Math.sin(PP.time * 6) * 1.5; PP.box(c.x - 5, c.y - 30 + b, 10, 10, '#fff', '#2b1d14'); PP.text('!', c.x - 2, c.y - 28 + b, { c: '#d9534f' }); }
    if (c.st === 'sit' && c.served) PP.rect(c.x + 5, c.y - 9, 3, 3, '#fff');
  }
  /* cats */
  for (const a of catsActive) {
    const c = CATS[a.i];
    if (a.st === 'sleep') { g.drawImage(c.sleep, Math.round(a.x - 6), Math.round(a.y - 8)); if (Math.floor(PP.time) % 2) PP.text('Z', a.x + 4, a.y - 16, { c: '#fff' }); }
    else g.drawImage(a.face > 0 ? c.spr : c.sprF, Math.round(a.x - 6), Math.round(a.y - 10 + (a.st === 'walk' ? Math.floor(PP.time * 10) % 2 : 0)));
    if (a.heart > 0) { PP.text('♥', a.x, a.y - 18 - (1 - a.heart) * 10, { a: 'c', c: '#ff4d7a' }); }
  }
  if (yarn) { g.drawImage(ICON.yarn, Math.round(yarn.x - 4), Math.round(yarn.y - 8 - Math.abs(Math.sin(PP.time * 8)) * 3)); if (Math.floor(PP.time * 4) % 2) PP.rect(yarn.x - 1, yarn.y - 14, 2, 2, '#ffd23f'); }
  if (purr > 0) { PP.box(4, 4, 64, 12, '#ff9eb5', '#2b1d14'); PP.text('PURR X2 ' + Math.ceil(purr), 36, 7, { a: 'c', c: '#2b1d14' }); }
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
  init: S => syncCats(S), onReset: S => { custs = []; syncCats(S); },
  scene: drawCafe, tapScene: tap, update,
});

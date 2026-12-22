/* Honey Hollow - an original Pixel Pocket idle game */
const pal = { k: '#2b1d14', w: '#fff', y: '#ffd23f', Y: '#e0a526', o: '#f29b38', b: '#8a5a2b', B: '#5e3a17', g: '#7cc36b', G: '#3f7a35', p: '#ff9eb5', v: '#9c7ad9', r: '#d9534f', s: '#9fd3ff', c: '#fff4dc', n: '#c9b48a', l: '#c9a0ff', a: '#555' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  jar: S8(['.kkkkk..', '.bbbbb..', 'kccccck.', 'kyyyyyk.', 'kyYyyyk.', 'kyyyYyk.', 'kyyyyyk.', '.kkkkk..']),
  bee: S8(['..ww.ww.', '..wwwww.', '.ykykyk.', 'kykykyk.', '.ykykyk.', '..k..k..', '........', '........']),
  bed: S8(['.p...v..', 'ppp.vvv.', '.p.y.v..', '.g.y.g..', 'ggyyygg.', '.g.y.g..', 'bbbbbbbb', 'BBBBBBBB']),
  clover: S8(['.gg.gg..', 'gGggGgg.', '.gGgGg..', '..ggg...', '.gGgGg..', 'gGggGgg.', '.gg.g...', '...g....']),
  box: S8(['.bbbbbb.', 'byyyyyyb', 'bbbbbbbb', 'byyyyyyb', 'bbbbbbbb', 'byykyyyb', 'bbbbbbbb', '.B....B.']),
  lav: S8(['.l.l.l..', '.v.v.v..', '.l.l.l..', '.v.v.v..', '.g.g.g..', '.g.g.g..', 'gggggggg', 'bbbbbbbb']),
  tree: S8(['..gggg..', '.gGrggg.', 'ggggrGgg', 'gGgggggg', '.ggrgGg.', '...bb...', '...bb...', '..bbbb..']),
  keeper: S8(['.wwwww..', 'wwkwkww.', '.wakaw..', '..www...', '.wwwww..', 'w.www.w.', '..w.w...', '..w.w...']),
  valley: S8(['........', '...p..y.', '.y.g.vg.', '.g.gpgg.', 'ggggggg.', 'GgGgGgGg', 'GGGGGGGG', '........']),
  mill: S8(['...w....', '..www...', '.w.b.w..', '..bbb...', '.bbybb..', '.bbbbb..', '.bbkbb..', 'gggggggg']),
  queen: S8(['.y.y.y..', '.yyyyy..', '..ww.ww.', '.ykykyk.', 'kykykyk.', '.ykykyk.', '..k..k..', '........']),
  jelly: S8(['..wwww..', '.wccccw.', 'wcccccw.', 'wccwccw.', 'wcccccw.', '.wccccw.', '..wwww..', '........']),
  sun: S8(['y..y..y.', '.yyyyy..', '.yyyyy..', 'yyyyyyy.', '.yyyyy..', '.yyyyy..', 'y..y..y.', '........']),
};
const gens = [
  { id: 'bee', name: 'Worker Bee', cost: 15, rate: .3, icon: ICON.bee },
  { id: 'bed', name: 'Flower Bed', cost: 110, rate: 1.6, icon: ICON.bed },
  { id: 'clover', name: 'Clover Field', cost: 1200, rate: 9, icon: ICON.clover },
  { id: 'box', name: 'Hive Box', cost: 13000, rate: 50, icon: ICON.box },
  { id: 'lav', name: 'Lavender Farm', cost: 140000, rate: 270, icon: ICON.lav },
  { id: 'tree', name: 'Apple Orchard', cost: 1.5e6, rate: 1450, icon: ICON.tree },
  { id: 'keeper', name: 'Bee Keeper', cost: 2e7, rate: 7900, icon: ICON.keeper },
  { id: 'valley', name: 'Wildflower Valley', cost: 3.3e8, rate: 44000, icon: ICON.valley },
  { id: 'mill', name: 'Honey Mill', cost: 5.1e9, rate: 260000, icon: ICON.mill },
  { id: 'queen', name: 'Queen Palace', cost: 7.5e10, rate: 1.6e6, icon: ICON.queen },
];
const ups = [];
const UN = { bee: ['Fuzzy Wings', 'Waggle Dance', 'Super Stingers'], bed: ['Daisies', 'Sunflowers', 'Rose Arches'], clover: ['Four Leaves', 'Lucky Patches', 'Clover Sea'], box: ['Wax Frames', 'Cosy Combs', 'Tall Stacks'], lav: ['Purple Rows', 'Calm Breeze', 'Lavender Oil'], tree: ['Blossom Time', 'Pear Trees', 'Cherry Bloom'], keeper: ['Smoke Pots', 'Veil Hats', 'Bee Whisperers'], valley: ['Poppies', 'Bluebells', 'Meadow Song'], mill: ['Stone Wheels', 'Golden Pipes', 'Sweet Steam'], queen: ['Crown Jewels', 'Royal Guard', 'Grand Throne'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Nectar Cup', 50, 2], ['Pollen Basket', 600, 2], ['Long Tongue', 8000, 2], ['Flower Sense', 120000, 3], ['Bee Magic', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Gathering x' + x, tap: x, cost: c, icon: ICON.bee, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Buzz Fame', 5e4, 1.1], ['Honey Fair', 5e6, 1.15], ['Bee Kingdom', 5e8, 1.2], ['Sweet Empire', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All honey +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.jar, req: S => S.tot > c / 5 }));
/* seasons */
const SEASONS = [{ n: 'SPRING', sky: '#bfe6ff', grass: '#8fd17a', m: 1.5 }, { n: 'SUMMER', sky: '#9fd3ff', grass: '#7cc36b', m: 2 }, { n: 'AUTUMN', sky: '#f6c48a', grass: '#c9a24a', m: 1 }, { n: 'WINTER', sky: '#cfd8e6', grass: '#eef3f8', m: .3 }];
const SEASON_LEN = 75;
const season = S => SEASONS[Math.floor(S.x.st / SEASON_LEN) % 4];
const HIVE = [
  { id: 'wax', n: 'Warm Wax Walls', d: 'Winter honey +', base: 200, each: .15, k: 'win' },
  { id: 'field', n: 'Spring Meadows', d: 'Spring & summer honey +', base: 500, each: .1, k: 'sum' },
  { id: 'jelly', n: 'Royal Jelly', d: 'All honey +', base: 2000, each: .05, k: 'all' },
  { id: 'gold', n: 'Golden Seeds', d: 'Golden flowers more often', base: 5000, each: 1, k: 'gold' },
];
const lvl = (S, id) => S.x.hive[id] || 0;
const hcost = (h, S) => h.base * Math.pow(6, lvl(S, h.id));
const mult = S => { const s = season(S); let m = s.m; if (s.n === 'WINTER') m += lvl(S, 'wax') * .15; if (s.n === 'SPRING' || s.n === 'SUMMER') m *= 1 + lvl(S, 'field') * .1; return m * (1 + lvl(S, 'jelly') * .05); };
const hiveTab = {
  n: 'HIVE', badge: S => HIVE.some(h => S.c >= hcost(h, S) && lvl(S, h.id) < 20),
  f: () => {
    const S = IDLE.S(), s = season(S); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#3a2a1a'); PP.text(s.n + ': HONEY X' + mult(S).toFixed(2), 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = HIVE.map(h => { const l = lvl(S, h.id), c = hcost(h, S); return { icon: h.id === 'wax' ? ICON.box : h.id === 'field' ? ICON.bed : h.id === 'jelly' ? ICON.jelly : ICON.sun, title: h.n + '  LV ' + l, sub: h.k === 'gold' ? h.d : h.d + Math.round(h.each * 100 * l) + '%', btn: l >= 20 ? 'MAX' : PP.fmt(c), dis: S.c < c || l >= 20, act: () => { if (l < 20 && IDLE.spend(c)) { S.x.hive[h.id] = l + 1; PP.sfx('power'); } } }; });
    rows.push({ icon: ICON.sun, title: 'Seasons turn every ' + SEASON_LEN + 's', sub: 'Spring x1.5  Summer x2', sub2: 'Autumn x1  Winter x0.3', sub2c: '#6b5536' });
    IDLE.list('hive', rows, 15);
  }
};
const goals = [
  { t: 'Gather nectar 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Have 5 worker bees', test: S => IDLE.owned('bee') >= 5, r: 100 },
  { t: 'Plant a flower bed', test: S => IDLE.owned('bed') >= 1, r: 200 },
  { t: 'Upgrade the hive once', test: S => Object.values(S.x.hive).some(v => v > 0), r: 600 },
  { t: 'Find a golden flower', test: S => S.x.golds >= 1, r: 1500 },
  { t: 'Live through a winter', test: S => S.x.st >= SEASON_LEN * 4, r: 4000 },
  { t: 'Make 50 honey per second', test: S => IDLE.rate() >= 50, r: 10000 },
  { t: 'Own a hive box', test: S => IDLE.owned('box') >= 1, r: 30000 },
  { t: 'Royal jelly level 3', test: S => lvl(S, 'jelly') >= 3, r: 2e5 },
  { t: 'Plant an orchard', test: S => IDLE.owned('tree') >= 1, r: 2e6 },
  { t: 'Find 10 golden flowers', test: S => S.x.golds >= 10, r: 1e7 },
  { t: 'Make 50K honey per second', test: S => IDLE.rate() >= 5e4, r: 1e8 },
  { t: 'Start a new hive', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Build the queen palace', test: S => IDLE.owned('queen') >= 1, r: 1e11 },
];
/* scene */
const FLOWERS = [[24, 132, '#ff9eb5'], [52, 146, '#ffd23f'], [84, 134, '#9c7ad9'], [118, 150, '#fff'], [150, 136, '#ff9eb5'], [178, 148, '#d9534f'], [206, 132, '#ffd23f'], [226, 150, '#9c7ad9']].map(([x, y, c]) => ({ x, y, c, wilt: 0, gold: 0 }));
let bees = [], goldT = 30, snow = [];
const HX = 52, HY = 44;
const MUS_G = PP.genSong('honey-hollow', true);
function update(dt, S) { PP.playSong(MUS_G);
  S.x.st += dt;
  const want = Math.min(30, 2 + Math.floor(Math.log2(1 + IDLE.owned('bee')) * 3 + Math.log10(1 + IDLE.rate()) * 2));
  if (bees.length < want && Math.random() < dt * 3) bees.push({ x: HX + 18, y: HY + 30, f: PP.pick(FLOWERS), st: 0, t: 0 });
  for (const b of bees) { const tx = b.st === 0 ? b.f.x : HX + 18, ty = b.st === 0 ? b.f.y - 8 : HY + 30, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy); if (d < 3) { if (b.st === 0) { b.t += dt; if (b.t > .8) b.st = 1; } else { b.st = 0; b.t = 0; b.f = PP.pick(FLOWERS); } } else { b.x += dx / d * 50 * dt + Math.sin(PP.time * 9 + b.y) * .5; b.y += dy / d * 50 * dt + Math.cos(PP.time * 7 + b.x) * .5; } }
  FLOWERS.forEach(f => { if (f.wilt > 0) f.wilt -= dt; if (f.gold > 0) f.gold -= dt; });
  goldT -= dt * (1 + lvl(S, 'gold') * .25); if (goldT <= 0) { goldT = PP.rnd(40, 80); PP.pick(FLOWERS).gold = 10; }
  if (season(S).n === 'WINTER' && snow.length < 40 && Math.random() < .6) snow.push({ x: PP.rnd(240), y: -2, v: PP.rnd(12, 24) });
  snow.forEach(s => { s.y += s.v * dt; s.x += Math.sin(PP.time + s.v) * .2; }); snow = snow.filter(s => s.y < 164);
}
function tap(x, y, S) {
  let best = null, bd = 18; FLOWERS.forEach(f => { const d = Math.hypot(x - f.x, y - f.y + 6); if (d < bd) { bd = d; best = f; } });
  if (best && best.gold > 0) { const v = Math.max(IDLE.rate() * 60, IDLE.tapValue() * 25); best.gold = 0; S.x.golds++; IDLE.earn(v, best.x, best.y + 6); PP.sfx('win'); PP.burst(best.x, best.y + 20, 24, ['#ffd23f', '#fff'], 80); IDLE.toast('Golden flower! +' + PP.fmt(v), '#ffd23f'); return; }
  let v = IDLE.tapValue(); if (best && best.wilt <= 0) { v *= 2; best.wilt = 3; PP.burst(best.x, best.y + 20, 6, [best.c, '#ffd23f'], 30); }
  if (season(S).n === 'WINTER') v *= .5;
  IDLE.earn(v, x, y + 20); PP.sfx('pop'); if (bees.length < 40) bees.push({ x, y, f: best || PP.pick(FLOWERS), st: 0, t: 0 });
}
function scene(g, W, H, S) {
  const s = season(S), p = (S.x.st % SEASON_LEN) / SEASON_LEN;
  PP.rect(0, 0, W, H, s.sky); g.drawImage(ICON.sun, 200, 8);
  PP.rect(0, 70, W, 30, s.n === 'WINTER' ? '#d5dde8' : '#6fa860'); for (let x = 0; x < W; x += 30) PP.rect(x, 64 + Math.sin(x) * 4, 34, 12, s.n === 'WINTER' ? '#d5dde8' : '#6fa860');
  PP.rect(0, 100, W, H - 100, s.grass); for (let i = 0; i < 40; i++) PP.rect((i * 53) % W, 104 + (i * 31) % 58, 1, 3, s.n === 'WINTER' ? '#cfd8e6' : '#3f7a35');
  /* tree with hive */
  PP.rect(HX + 10, 20, 18, 100, '#7a4a22'); PP.rect(HX + 12, 20, 4, 100, '#8f5a2b'); const leaf = s.n === 'AUTUMN' ? '#e07b39' : s.n === 'WINTER' ? '#f4f7fb' : '#4f9a43';
  [[HX - 20, -10, 80, 34], [HX - 30, 8, 40, 22], [HX + 20, 6, 44, 24]].forEach(([x, y, w, h]) => { PP.rect(x, y, w, h, leaf); PP.rect(x + 4, y + h, w - 8, 3, leaf); });
  PP.rect(HX + 6, HY + 18, 26, 26, '#e0a526'); PP.rect(HX + 4, HY + 22, 30, 18, '#e0a526'); for (let i = 0; i < 4; i++) PP.rect(HX + 4, HY + 22 + i * 5, 30, 1, '#b9822a'); PP.rect(HX + 15, HY + 34, 7, 5, '#2b1d14');
  /* flowers */
  FLOWERS.forEach(f => { const c = f.gold > 0 ? '#ffd23f' : s.n === 'WINTER' ? '#dfe6f0' : f.c, sz = f.wilt > 0 ? 1 : 0; PP.rect(f.x, f.y - 6, 1, 8, '#3f7a35'); PP.rect(f.x - 3 + sz, f.y - 10 + sz, 7 - sz * 2, 7 - sz * 2, c); PP.rect(f.x - 1, f.y - 8, 3, 3, f.gold > 0 ? '#fff' : '#ffd23f'); if (f.gold > 0 && Math.floor(PP.time * 6) % 2) { PP.rect(f.x - 6, f.y - 14, 1, 1, '#fff'); PP.rect(f.x + 5, f.y - 4, 1, 1, '#fff'); } });
  /* extra buildings */
  if (IDLE.owned('box')) for (let i = 0; i < Math.min(3, IDLE.owned('box')); i++) { PP.rect(120 + i * 20, 86, 16, 18, '#fff4dc'); PP.rect(118 + i * 20, 84, 20, 3, '#8a5a2b'); PP.rect(126 + i * 20, 98, 4, 2, '#2b1d14'); }
  if (IDLE.owned('lav')) for (let i = 0; i < 8; i++) PP.rect(186 + i * 6, 88, 3, 12, '#9c7ad9');
  bees.forEach(b => { const wing = Math.floor(PP.time * 20) % 2; PP.rect(b.x - 1, b.y - 1, 3, 2, '#ffd23f'); PP.rect(b.x, b.y - 1, 1, 2, '#2b1d14'); PP.rect(b.x - 1, b.y - 2 - wing, 2, 1, '#fff'); });
  snow.forEach(f => PP.rect(f.x, f.y, 1, 1, '#fff'));
  /* season clock */
  PP.box(150, 4, 86, 22, '#2b1d14', '#000'); PP.text(s.n + ' X' + mult(S).toFixed(1), 193, 7, { a: 'c', c: '#ffd23f' }); PP.rect(154, 18, 78, 4, '#5e3a17'); PP.rect(154, 18, 78 * p, 4, '#ffd23f');
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(80, 112 + b, 110, 14, '#fff', '#2b1d14'); PP.text('TAP THE FLOWERS!', 135, 116 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'honey-hollow', title: 'HONEY HOLLOW', cur: 'honey', curIcon: ICON.jar, color: '#ffd23f', bg: '#2e3b1a', barColor: '#7a4a22', panelColor: '#8f6a3a', goalIcon: ICON.sun, upIcon: ICON.bee,
  intro: ['Tap flowers to gather nectar.', 'Seasons turn as you play:', 'summer is sweet, winter is', 'slow. Warm the hive in the', 'HIVE tab to get through it!'],
  gens, ups, goals, tabs: [hiveTab], state: { st: 0, hive: {}, golds: 0 }, mult,
  pres: { name: 'Start a new hive', btn: 'SWARM', cur: 'royal jelly', icon: ICON.jelly, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ golds: S.x.golds, st: S.x.st }),
  scene, tapScene: tap, update,
});

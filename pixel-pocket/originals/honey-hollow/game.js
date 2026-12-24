/* Honey Hollow - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
const hcost = (h, S) => h.base * Math.pow(4, lvl(S, h.id));
const mult = S => { const s = season(S); let m = s.m; if (s.n === 'WINTER') m += lvl(S, 'wax') * .15; if (s.n === 'SPRING' || s.n === 'SUMMER') m *= 1 + lvl(S, 'field') * .1; return m * (1 + lvl(S, 'jelly') * .05); };
const hiveTab = {
  n: 'HIVE', badge: S => HIVE.some(h => S.c >= hcost(h, S) && lvl(S, h.id) < 20),
  f: () => {
    const S = IDLE.S(), s = season(S); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text(s.n + ': HONEY X' + mult(S).toFixed(2), 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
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
  let best = null, bd = 18; FLOWERS.forEach(f => { const d = Math.hypot(x - f.x, y - f.y + 6) - (f.gold > 0 ? 9 : 0); if (d < bd) { bd = d; best = f; } });
  if (best && best.gold > 0) { const v = Math.max(IDLE.rate() * 60, IDLE.tapValue() * 25); best.gold = 0; S.x.golds++; IDLE.earn(v, best.x, best.y + 6); PP.sfx('win'); PP.burst(best.x, best.y + 20, 24, ['#ffd23f', '#fff'], 80); IDLE.toast('Golden flower! +' + PP.fmt(v), '#ffd23f'); return; }
  let v = IDLE.tapValue(); if (best && best.wilt <= 0) { v *= 2; best.wilt = 3; PP.burst(best.x, best.y + 20, 6, [best.c, '#ffd23f'], 30); }
  IDLE.earn(v, x, y + 20); PP.sfx('pop'); if (bees.length < 40) bees.push({ x, y, f: best || PP.pick(FLOWERS), st: 0, t: 0 });
}
const cl9 = (x, y, k) => ART.stand('cloud', x, y, k);
function scene(g, W, H, S) {
  const s = season(S), p = (S.x.st % SEASON_LEN) / SEASON_LEN;
  const si = SEASONS.indexOf(s), fl9 = ['#ff9ec8', '#ffd23f', '#ff8a3a', '#ffffff'][si];
  still('hh' + si, c => { const A = [['#7ad0ff', '#e8faff'], ['#4ab4ff', '#c0f0ff'], ['#ff9a6a', '#ffe8b0'], ['#8aa8d8', '#eaf2ff']][si], G = [['#a8ec80', '#6ac85a'], ['#7ae05a', '#48a848'], ['#f0c050', '#c88a34'], ['#ffffff', '#c8dcf4']][si], H9 = [['#8ad890', '#c8f8b0'], ['#5ac070', '#a0ec90'], ['#e8904a', '#ffc87a'], ['#c8d8f0', '#ffffff']][si], T = [['#ff9ec8', '#ffd0e8', '#d86a9a'], ['#4ab850', '#9aec70', '#2a7a40'], ['#ff8a3a', '#ffc86a', '#c84a2a'], ['#ffffff', '#ffffff', '#b8d0f0']][si];
    ART.sky(c, 0, 0, 720, 310, A[0], A[1], 14); for (let x = 0; x < 720; x += 3) { const h = 190 + Math.sin(x * .011) * 20 + Math.sin(x * .027) * 7; Q(c, x, h, 3, 130, H9[0]); Q(c, x, h, 3, 5, H9[1]); } for (let x = 6; x < 720; x += 44) { const y = 292 - (x * 7) % 16; el(c, x, y, 26, 26, T[2]); el(c, x - 3, y - 4, 20, 20, T[0]); el(c, x - 8, y - 11, 9, 6, T[1]); }
    ART.sky(c, 0, 298, 720, 194, G[0], G[1], 10); Q(c, 0, 297, 720, 4, H9[1]); for (let i = 0; i < 60; i++) { const x = (i * 157) % 716, y = 312 + (i * 89) % 176, q = si === 3 ? '#a8c4e8' : ART.mix(G[1], '#104020', .3); ln(c, x, y, x - 3, y - 8, q, 2); ln(c, x + 3, y, x + 6, y - 7, q, 2); if (si === 2 && i % 3 === 0) el(c, x + 12, y, 5, 3, ['#ff6a3a', '#ffd23f'][i % 2]); }
    const X = HX * 3 + 57; el(c, X, 366, 60, 12, 'rgba(20,20,60,.25)'); c.fillStyle = K; c.beginPath(); c.moveTo(X - 26, 60); c.lineTo(X + 26, 60); c.quadraticCurveTo(X + 24, 300, X + 58, 368); c.lineTo(X - 58, 368); c.quadraticCurveTo(X - 24, 300, X - 26, 60); c.fill(); c.fillStyle = '#a8683c'; c.beginPath(); c.moveTo(X - 22, 60); c.lineTo(X + 22, 60); c.quadraticCurveTo(X + 20, 300, X + 48, 364); c.lineTo(X - 48, 364); c.quadraticCurveTo(X - 20, 300, X - 22, 60); c.fill(); for (let y = 110; y < 350; y += 26) ln(c, X - 14 + (y * 7) % 12, y, X - 12 + (y * 7) % 12, y + 17, '#7a4428', 3); Q(c, X - 19, 110, 5, 210, '#d89a60'); ln(c, X + 16, 130, X + 104, 100, K, 15); ln(c, X + 16, 130, X + 102, 100, '#a8683c', 9);
    const P = [[-110, 46, 48], [-60, 8, 56], [0, -6, 62], [66, 4, 56], [118, 44, 46], [-40, 62, 46], [40, 60, 44], [92, 78, 34], [-92, 80, 32]]; for (const [a, b, r] of P) el(c, X + a, b + 14, r + 4, r * .8 + 4, K); for (const [a, b, r] of P) el(c, X + a, b + 14, r, r * .8, T[2]); for (const [a, b, r] of P) el(c, X + a - 4, b + 7, r - 7, r * .8 - 8, T[0]); for (const [a, b, r] of P) el(c, X + a - r * .3, b - r * .2 + 4, r * .4, r * .24, T[1]); if (si === 0) for (let k = 0; k < 24; k++) el(c, X - 130 + (k * 71) % 260, (k * 37) % 90, 4, 4, '#ffffff'); if (si === 2) for (let k = 0; k < 18; k++) el(c, X - 130 + (k * 71) % 260, (k * 37) % 90, 6, 4, '#ffe06a'); });
  if (si !== 3) { ART.puff(222, 40, 9, '#fff4a0'); ART.puff(222, 40, 7, '#ffe14a'); } [[150, 46], [250, 58]].forEach(([x, y], k) => cl9((x + PP.time * 4) % 300 - 30, y, .9 + k * .2));
  if (si === 0 || si === 2) for (let k = 0; k < 9; k++) { const u = (PP.time * .16 + k * .117) % 1; g.save(); g.translate(20 + (k * 47) % 110 + Math.sin(u * 9 + k) * 9, 30 + u * 100); g.rotate(u * 8 + k); g.fillStyle = fl9; g.beginPath(); g.ellipse(0, 0, 2.2, 1.2, 0, 0, 7); g.fill(); g.restore(); }
  { const hx = HX + 19, hy = HY + 31, sw = Math.sin(PP.time * 1.5) * .03; ART.put(art('hhv', 126, 132, c => { Q(c, 58, 0, 10, 24, K); Q(c, 61, 0, 4, 22, '#c87a40'); const L = [[30, 24], [44, 40], [52, 58], [54, 78], [46, 98], [30, 114]]; for (const [w, y] of L) el(c, 63, y, w + 4, 14, K); for (const [w, y] of L) { el(c, 63, y, w, 11, '#e89a1a'); el(c, 63, y - 1, w - 2, 8, '#ffc83a'); el(c, 63 - w * .35, y - 4, w * .4, 3, '#fff0a0'); } el(c, 63, 82, 17, 14, K); el(c, 63, 84, 13, 11, '#5a2a1a'); }), hx, hy - 1, .3334, { rot: sw }); for (let k = 0; k < 2; k++) { const u = (PP.time * .3 + k * .5) % 1; ART.puff(hx - 9 + k * 20, hy + 18 + u * 26, 1.8 * (1 - u * .5), '#ffb81a'); } }
  if (IDLE.owned('lav')) for (let i = 0; i < 8; i++) { const X = 184 + i * 7, sw = Math.sin(PP.time * 2 + i) * 1.2; ln(g, X, 106, X + sw, 90, '#3a9a40', 1.4); for (let k = 0; k < 5; k++) ART.puff(X + sw * (1 - k * .1) + (k % 2 ? 1 : -1) * .9, 90 + k * 2.4, 2, k % 2 ? '#a87af0' : '#c8a0ff'); }
  if (IDLE.owned('box')) for (let i = 0; i < Math.min(3, IDLE.owned('box')); i++) { const x = 118 + i * 22; ART.shade(x + 10, 107, 11, 2, .3); PP.rect(x + 1, 86, 18, 20, K); PP.rect(x + 2, 87, 16, 18, ['#fff8ec', '#a8e0ff', '#ffc8d8'][i]); PP.rect(x + 2, 95, 16, 1, K); PP.rect(x - 1, 83, 22, 5, K); PP.rect(x, 84, 20, 3, '#d8904a'); PP.rect(x, 84, 20, 1, '#ffd098'); PP.rect(x + 6, 100, 8, 3, K); }
  FLOWERS.forEach((f, i) => { const go9 = f.gold > 0, q = go9 ? '#ffd92a' : s.n === 'WINTER' ? '#c8dcf4' : f.c === '#fff' ? '#ffffff' : f.c, z = f.wilt > 0 ? .72 : 1, sw = Math.sin(PP.time * 2 + i) * .8; ART.shade(f.x, f.y + 3, 6, 1.4, .25); if (go9) ART.glow(f.x, f.y - 8, 18, '#ffe27a', .9); ln(g, f.x, f.y + 3, f.x + sw, f.y - 7, K, 3); ln(g, f.x, f.y + 3, f.x + sw, f.y - 7, '#3fa84a', 1.6); for (const d of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(f.x + d * 3.4, f.y - 1, 3.6, 1.9, d * -.5, 0, 7); g.fill(); g.fillStyle = '#5ad04a'; g.beginPath(); g.ellipse(f.x + d * 3.4, f.y - 1, 2.7, 1.1, d * -.5, 0, 7); g.fill(); }
    ART.put(art('fl' + q, 60, 60, c => { for (let k = 0; k < 6; k++) el(c, 30 + Math.cos(k * 1.047) * 15, 30 + Math.sin(k * 1.047) * 15, 11, 11, K); for (let k = 0; k < 6; k++) { el(c, 30 + Math.cos(k * 1.047) * 15, 30 + Math.sin(k * 1.047) * 15, 8, 8, q); el(c, 28 + Math.cos(k * 1.047) * 15, 27 + Math.sin(k * 1.047) * 15, 3, 2, ART.mix(q, '#ffffff', .6)); } el(c, 30, 30, 9, 9, ART.mix(q, '#401050', .4)); el(c, 30, 30, 7, 7, q === '#ffd23f' ? '#ff9a3a' : '#ffe14a'); el(c, 28, 28, 2, 2, '#ffffff'); }), f.x + sw, f.y - 9, .3 * z, { rot: go9 ? PP.time : sw * .1 }); if (go9) for (let k = 0; k < 3; k++) { const u = (PP.time + k / 3) % 1; ART.star(f.x + Math.cos(k * 2.1 + PP.time) * 10, f.y - 9 + Math.sin(k * 2.1 + PP.time) * 8, 1, .4 * Math.sin(u * 3.14)); } });
  bees.forEach((b, i) => { const tx = b.st === 0 ? b.f.x : HX + 18, fl = tx < b.x ? -1 : 1, by = b.y + Math.sin(PP.time * 9 + i) * .8; g.save(); g.translate(b.x, by); g.scale(fl, 1); g.fillStyle = 'rgba(240,250,255,.9)'; const wv = Math.sin(PP.time * 50 + i) * .5; for (const o of [-1.6, .8]) { g.beginPath(); g.ellipse(o, -3, 1.5, 2.8, -.5 + wv, 0, 7); g.fill(); } g.fillStyle = K; g.beginPath(); g.ellipse(0, 0, 4.2, 3.1, 0, 0, 7); g.fill(); g.fillStyle = '#ffd92a'; g.beginPath(); g.ellipse(0, 0, 3.4, 2.3, 0, 0, 7); g.fill(); PP.rect(-1.6, -2.1, 1.1, 4.2, K); PP.rect(.4, -2.2, 1.1, 4.3, K); PP.rect(2.4, -1, .9, .9, K); g.restore(); });
  snow.forEach(f => ART.puff(f.x, f.y, 1.1, '#ffffff'));
  ART.panel(150, 4, 86, 22, '#24285c'); PP.text(s.n + ' X' + mult(S).toFixed(1), 193, 7, { a: 'c', c: '#ffd23f' }); ART.bar(154, 17, 78, 6, p, '#ffc83a');
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(80, 112 + b, 110, 14, '#fff', '#2b1d14'); PP.text('TAP THE FLOWERS!', 135, 116 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'honey-hollow', title: 'HONEY HOLLOW', cur: 'honey', curIcon: ICON.jar, color: '#ffd23f', bg: '#2e3b1a', barColor: '#7a4a22', panelColor: '#8f6a3a', goalIcon: ICON.sun, upIcon: ICON.bee,
  intro: ['Tap flowers to gather nectar.', 'Seasons turn as you play:', 'summer is sweet, winter is', 'slow. Warm the hive in the', 'HIVE tab to get through it!'],
  gens, ups, goals, tabs: [hiveTab], state: { st: 0, hive: {}, golds: 0 }, mult,
  pres: { name: 'Start a new hive', btn: 'SWARM', cur: 'royal jelly', icon: ICON.jelly, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ golds: S.x.golds, st: S.x.st }),
  offline: (S, secs) => { const st = S.x.st, now = mult(S); let sum = 0; for (let k = 0; k < 4; k++) { S.x.st = k * SEASON_LEN; sum += mult(S); } S.x.st = st; return IDLE.rate() / now * sum / 4 * secs; }, /* the seasons keep turning while you are away */
  away: (S, secs) => { S.x.st += secs % (SEASON_LEN * 4); },
  scene, tapScene: tap, update,
});

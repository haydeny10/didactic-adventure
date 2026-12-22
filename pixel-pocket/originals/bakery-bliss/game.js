/* Bakery Bliss - an original Pixel Pocket idle game */
const pal = { k: '#2b1d14', w: '#fff', y: '#ffd23f', Y: '#e0a526', o: '#e8a54b', O: '#b9722a', b: '#8a4b1f', r: '#d9534f', p: '#ff9eb5', P: '#e06c8f', c: '#fff4dc', g: '#9e9e9e', G: '#616161', e: '#4caf50', s: '#9fd3ff', t: '#8b5a2b', T: '#5e3a17', m: '#f7d9a8', v: '#7e57c2', B: '#3f7ad9', n: '#c9b48a' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  coin: S8(['..kkkk..', '.koooook', 'kooccook', 'kocooook', 'koooooOk', 'kooooOOk', '.kOOOOk.', '..kkkk..']),
  appr: S8(['..www...', '.wwwww..', '..mmm...', '..mkmk..', '..mmm...', '.wwwww..', '.wwwww..', '.k...k..']),
  mixer: S8(['.rrrr...', 'rrrrrr..', '.r..r...', '.r.gg...', '.r.gg...', '.rgggg..', '.rrrrrr.', '........']),
  oven: S8(['.bbbbbb.', 'bbbbbbbb', 'bkkkkkkb', 'bkooookb', 'bkooookb', 'bkkkkkkb', 'bbbbbbbb', 'TT....TT']),
  crois: S8(['........', '...oo...', '..oooo..', '.oOooOo.', 'oOooooOo', 'o..oo..o', '........', '........']),
  cake: S8(['...y....', '...r....', '.pppppp.', '.cccccc.', '.pPpPpP.', '.cccccc.', 'nnnnnnnn', '........']),
  bike: S8(['....rrr.', '....rwr.', '..t.rrr.', '.ttttt..', 'kk.t.kk.', 'k.k.k.k.', '.kk..kk.', '........']),
  pie: S8(['........', '..oooo..', '.oOoOoo.', 'oooooooo', 'rrrrrrrr', '.gggggg.', '........', '........']),
  truck: S8(['........', 'pppppp..', 'pwppwpgg', 'pppppppg', 'pppppppp', '.kk..kk.', '.kk..kk.', '........']),
  royal: S8(['y.y.y.y.', 'yyyyyyy.', '.ccccc..', '.ckckc..', '.ccccc..', '.ccbcc..', 'nnnnnnn.', '........']),
  sky: S8(['..www...', '.wwwww..', 'wwwwwww.', '..cbc...', '..cbc...', '.ccccc..', 'ww...ww.', 'www.www.']),
  whisk: S8(['..yyy...', '.y.y.y..', '.y.y.y..', '.y.y.y..', '..yyy...', '...y....', '...Y....', '...Y....']),
  bread: S8(['........', '..oooo..', '.oocooo.', 'ooocoooo', 'oooocooo', 'OOOOOOOO', '........', '........']),
};
const gens = [
  { id: 'appr', name: 'Apprentice', cost: 15, rate: .3, icon: ICON.appr },
  { id: 'mixer', name: 'Stand Mixer', cost: 110, rate: 1.6, icon: ICON.mixer },
  { id: 'oven', name: 'Brick Oven', cost: 1200, rate: 9, icon: ICON.oven },
  { id: 'crois', name: 'Croissant Lab', cost: 13000, rate: 50, icon: ICON.crois },
  { id: 'cake', name: 'Cake Studio', cost: 140000, rate: 270, icon: ICON.cake },
  { id: 'bike', name: 'Delivery Bike', cost: 1.5e6, rate: 1450, icon: ICON.bike },
  { id: 'pie', name: 'Pie Factory', cost: 2e7, rate: 7900, icon: ICON.pie },
  { id: 'truck', name: 'Cupcake Truck', cost: 3.3e8, rate: 44000, icon: ICON.truck },
  { id: 'royal', name: 'Royal Bakery', cost: 5.1e9, rate: 260000, icon: ICON.royal },
  { id: 'sky', name: 'Cloud Bakery', cost: 7.5e10, rate: 1.6e6, icon: ICON.sky },
];
const ups = [];
const UN = { appr: ['Clean Aprons', 'Early Starts', 'Master Class'], mixer: ['Dough Hook', 'Turbo Speed', 'Twin Bowls'], oven: ['Hot Stones', 'Wood Fire', 'Steam Jets'], crois: ['Extra Butter', 'Perfect Folds', 'Almond Filling'], cake: ['Sprinkles', 'Tall Tiers', 'Sugar Roses'], bike: ['Bells', 'Big Baskets', 'Electric Motor'], pie: ['Lattice Tops', 'Berry Farm', 'Pie Robots'], truck: ['Neon Sign', 'Music Horn', 'City Routes'], royal: ['Royal Seal', 'Golden Trays', 'Castle Kitchen'], sky: ['Rainbow Flour', 'Cloud Cream', 'Star Sugar'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Rolling Pin', 50, 2], ['Marble Board', 600, 2], ['Strong Arms', 8000, 2], ['Sourdough Starter', 120000, 3], ['Baker Magic', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Kneading x' + x, tap: x, cost: c, icon: ICON.bread, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Oven Window', 300, 'Golden zone is wider'], ['Thermometer', 30000, 'Golden zone is even wider'], ['Bread Bell', 3e6, 'Perfect bakes pay x2']].forEach(([n, c, d], i) => ups.push({ id: 'ov' + i, name: n, desc: d, cost: c, icon: ICON.oven, req: S => S.x.perfect >= [3, 15, 40][i] }));
[['Fresh Flowers', 5e4, 1.1], ['Town Fame', 5e6, 1.15], ['Food Critics', 5e8, 1.2], ['World Cup Win', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All income +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.whisk, req: S => S.tot > c / 5 }));
const goals = [
  { t: 'Knead 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Make a perfect bake', test: S => S.x.perfect >= 1, r: 80 },
  { t: 'Hire 5 apprentices', test: S => IDLE.owned('appr') >= 5, r: 120 },
  { t: 'Get a streak of 3', test: S => S.x.best >= 3, r: 400 },
  { t: 'Build a brick oven', test: S => IDLE.owned('oven') >= 1, r: 1500 },
  { t: 'Earn 50 per second', test: S => IDLE.rate() >= 50, r: 5000 },
  { t: 'Bake 25 perfect loaves', test: S => S.x.perfect >= 25, r: 20000 },
  { t: 'Open a cake studio', test: S => IDLE.owned('cake') >= 1, r: 1e5 },
  { t: 'Get a streak of 10', test: S => S.x.best >= 10, r: 3e5 },
  { t: 'Earn 2K per second', test: S => IDLE.rate() >= 2000, r: 1e6 },
  { t: 'Use 3 daily specials', test: S => S.x.specials >= 3, r: 3e6 },
  { t: 'Build a pie factory', test: S => IDLE.owned('pie') >= 1, r: 3e7 },
  { t: 'Get a streak of 25', test: S => S.x.best >= 25, r: 1e8 },
  { t: 'Open a new bakery', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Build a cloud bakery', test: S => IDLE.owned('sky') >= 1, r: 1e11 },
];
/* ---------- oven minigame ---------- */
let oven = { p: 0, burnt: 0 }, streak = 0, special = null, specT = 0, sparkle = 0;
const OX = 92, OY = 34, OW = 56, OH = 52;
const zone = () => { const w = .1 + (IDLE.has('ov0') ? .04 : 0) + (IDLE.has('ov1') ? .05 : 0); return [.82 - w / 2, .82 + w / 2]; };
const breadCol = p => p < .3 ? '#f7e7c4' : p < .6 ? '#f2d08a' : p < zone()[0] ? '#e8a54b' : p <= zone()[1] ? '#c9781f' : p < 1 ? '#8a4b1f' : '#3a2416';
const MUS_G = PP.genSong('bakery-bliss', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (oven.burnt > 0) { oven.burnt -= dt; if (oven.burnt <= 0) oven.p = 0; }
  else { oven.p += dt / 4.5; if (oven.p > 1.08) { oven.burnt = 1.5; if (streak > 0) IDLE.toast('Burnt! Streak lost', '#ff8a7a'); streak = 0; PP.sfx('lose'); } }
  specT -= dt; if (specT <= 0) { special = PP.pick(gens.filter(g => IDLE.owned(g.id) > 0)) || null; specT = 90; if (special) { S.x.specials++; IDLE.toast("Today's special: " + special.name + ' x3', '#ffd23f'); } }
  if (sparkle > 0) sparkle -= dt;
}
function tap(x, y, S) {
  if (PP.inRect({ x, y }, OX - 4, OY - 4, OW + 8, OH + 12) && oven.burnt <= 0) {
    const [a, b] = zone();
    if (oven.p >= a && oven.p <= b) {
      streak++; S.x.perfect++; S.x.best = Math.max(S.x.best, streak);
      const v = IDLE.tapValue() * 12 * (1 + streak * .25) * (IDLE.has('ov2') ? 2 : 1) + IDLE.rate() * 3;
      IDLE.earn(v, OX + OW / 2, OY + 26 - 10); PP.sfx('win'); PP.burst(OX + OW / 2, OY + 26 + 30, 24, ['#ffd23f', '#fff', '#e8a54b'], 80); sparkle = .6;
      IDLE.toast(streak > 1 ? 'PERFECT! STREAK ' + streak : 'PERFECT BAKE!', '#ffd23f');
    } else if (oven.p < a) { IDLE.toast('Too early! Wait for golden', '#fff'); PP.sfx('tick'); IDLE.earn(IDLE.tapValue(), x, y + 20); }
    else { IDLE.toast('A bit dark... streak lost', '#ff8a7a'); streak = 0; IDLE.earn(IDLE.tapValue() * 2, x, y + 20); PP.sfx('hit'); }
    oven.p = 0; return;
  }
  IDLE.earn(IDLE.tapValue(), x, y + 20); oven.p = Math.min(oven.p + .02, 1.05); PP.sfx('pop'); PP.burst(x, y + 26, 5, ['#fff4dc', '#f7d9a8'], 40);
}
function scene(g, W, H, S) {
  /* wall tiles */
  PP.rect(0, 0, W, 110, '#fff4dc'); for (let y = 0; y < 110; y += 10) for (let x = (y / 10 % 2) * 5; x < W; x += 10) PP.rect(x, y, 1, 10, '#efe0c0'); for (let y = 0; y < 110; y += 10) PP.rect(0, y, W, 1, '#efe0c0');
  PP.rect(0, 104, W, 6, '#d9534f'); for (let x = 0; x < W; x += 8) PP.rect(x, 104, 4, 6, '#fff');
  /* shelves with bread */
  [[6, 30], [6, 62], [172, 30], [172, 62]].forEach(([x, y], i) => { PP.rect(x, y + 10, 62, 3, '#8b5a2b'); const n = Math.min(4, Math.floor(Math.log10(1 + S.tot) - i)); for (let j = 0; j < n; j++) g.drawImage([ICON.bread, ICON.crois, ICON.pie, ICON.cake][(i + j) % 4], x + 2 + j * 15, y - 5); });
  /* oven */
  const shake = oven.p > zone()[1] && oven.p < 1.08 ? (Math.random() - .5) * 2 : 0;
  PP.rect(OX - 10 + shake, OY - 14, OW + 20, OH + 34, '#a0522d'); for (let y = OY - 14; y < OY + OH + 20; y += 6) for (let x = OX - 10 + (y % 12 ? 0 : 6); x < OX + OW + 10; x += 12) PP.rect(x + shake, y, 11, 5, '#b8643a');
  PP.rect(OX + 4, OY - 22, 18, 10, '#8b5a2b'); if (Math.floor(PP.time * 3) % 2) { g.globalAlpha = .5; PP.rect(OX + 8, OY - 30 - (PP.time * 8 % 8), 8, 6, '#ddd'); g.globalAlpha = 1; }
  PP.rect(OX, OY, OW, OH, '#2b1d14'); const glow = .6 + Math.sin(PP.time * 4) * .1; g.globalAlpha = glow; PP.rect(OX + 2, OY + 2, OW - 4, OH - 4, '#ff7a1a'); g.globalAlpha = 1; PP.rect(OX + 2, OY + OH - 10, OW - 4, 8, '#ffb347');
  /* bread inside */
  const bc = oven.burnt > 0 ? '#2a1a10' : breadCol(oven.p), bx = OX + 10, by = OY + 24;
  PP.rect(bx, by + 4, 36, 12, bc); PP.rect(bx + 3, by, 30, 6, bc); for (let i = 0; i < 3; i++) PP.rect(bx + 8 + i * 9, by + 2, 5, 2, '#fff4dc');
  if (oven.burnt > 0) { g.globalAlpha = .6; for (let i = 0; i < 4; i++) PP.rect(bx + i * 9 + Math.sin(PP.time * 5 + i) * 3, by - 8 - i * 4, 8, 6, '#555'); g.globalAlpha = 1; }
  if (sparkle > 0) for (let i = 0; i < 6; i++) PP.rect(OX + PP.rnd(OW), OY + PP.rnd(OH), 2, 2, '#fff');
  /* bake meter */
  const mx = OX - 6, my = OY + OH + 6, mw = OW + 12; PP.rect(mx - 1, my - 1, mw + 2, 8, '#2b1d14'); PP.rect(mx, my, mw, 6, '#f7e7c4');
  const [za, zb] = zone(); PP.rect(mx + mw * za, my, mw * (zb - za), 6, '#ffd23f'); PP.rect(mx + mw * zb, my, mw * (1 - zb), 6, '#8a4b1f');
  PP.rect(mx + mw * Math.min(1, oven.p) - 1, my - 2, 2, 10, '#d9534f');
  if (streak > 1) { PP.box(OX + OW + 14, OY, 40, 22, '#ffd23f', '#2b1d14'); PP.text('STREAK', OX + OW + 34, OY + 3, { a: 'c', c: '#2b1d14' }); PP.text('X' + streak, OX + OW + 34, OY + 12, { a: 'c', c: '#d9534f' }); }
  /* counter */
  PP.rect(0, 118, W, H - 118, '#c98d5a'); PP.rect(0, 116, W, 4, '#8b5a2b'); for (let x = 0; x < W; x += 24) PP.rect(x, 120, 1, H, '#b07745');
  PP.rect(10, 124, 80, 30, '#cfe9f5'); PP.rect(10, 124, 80, 2, '#fff'); for (let i = 0; i < 4; i++) g.drawImage([ICON.cake, ICON.pie, ICON.crois, ICON.bread][i], 12 + i * 19, 134);
  /* baker */
  if (IDLE.owned('appr')) { const b = Math.sin(PP.time * 4) > .6 ? 1 : 0, x = 170; PP.rect(x, 92 + b, 14, 8, '#fff'); PP.rect(x + 2, 86 + b, 10, 7, '#fff'); PP.rect(x + 2, 100 + b, 10, 9, '#f2c7a1'); PP.rect(x + 4, 103 + b, 1, 1, '#2b1d14'); PP.rect(x + 9, 103 + b, 1, 1, '#2b1d14'); PP.rect(x, 109 + b, 14, 12, '#fff'); }
  if (special) { PP.box(4, 4, 84, 20, '#2b1d14', '#000'); PP.text('SPECIAL X3', 46, 7, { a: 'c', c: '#ffd23f' }); PP.text(special.name.slice(0, 13), 46, 15, { a: 'c', c: '#fff4dc' }); }
  if (S.x.perfect < 1) { const b = Math.sin(PP.time * 5) * 2; PP.box(110, 130 + b, 124, 24, '#fff', '#2b1d14'); PP.text('TAP THE OVEN WHEN', 172, 134 + b, { a: 'c', c: '#2b1d14' }); PP.text('THE BREAD IS GOLDEN!', 172, 143 + b, { a: 'c', c: '#c9781f' }); }
}
IDLE.start({
  key: 'bakery-bliss', title: 'BAKERY BLISS', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#3b2416', barColor: '#8a4b1f', panelColor: '#b07745', goalIcon: ICON.whisk, upIcon: ICON.bread,
  intro: ['Tap anywhere to knead dough.', 'Watch the oven: tap it when', 'the bread turns golden for', 'a perfect bake and a streak!'],
  gens, ups, goals, state: { perfect: 0, best: 0, specials: 0 },
  genMult: (g, S) => special && special.id === g.id ? 3 : 1,
  pres: { name: 'Open a new bakery', btn: 'OPEN', cur: 'whisks', icon: ICON.whisk, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ perfect: S.x.perfect, best: S.x.best, specials: S.x.specials }),
  scene, tapScene: tap, update,
});

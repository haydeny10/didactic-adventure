/* Bakery Bliss - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
let oven = { p: 0, burnt: 0 }, streak = 0, special = null, specT = 90, sparkle = 0;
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
const BKR = { c: '#ffffff', s: '#f8d0a8', h: '#7a4a2c', p: '#5a6aa8', t: 'short' };
function scene(g, W, H, S) {
  still('bbw', c => { ART.sky(c, 0, 0, 720, 330, '#ffe8c0', '#ffd49a', 10); for (let y = 0; y < 320; y += 36) for (let x = (y / 36 % 2) * 24; x < 740; x += 48) { el(c, x, y + 18, 3, 3, 'rgba(230,120,90,.4)'); tri(c, [[x - 10, y + 18], [x, y + 8], [x + 10, y + 18], [x, y + 28]], 'rgba(255,255,255,.28)'); } for (let x = 0; x < 720; x += 24) { Q(c, x, 306, 24, 26, K); Q(c, x + 1, 308, 22, 22, (x / 24) % 2 ? '#ff6a5a' : '#fff8ec'); Q(c, x + 1, 308, 22, 5, 'rgba(255,255,255,.5)'); } for (const [x, y] of [[18, 120], [18, 216], [516, 120], [516, 216]]) { Q(c, x, y, 186, 13, K); Q(c, x + 2, y + 2, 182, 8, '#d8904a'); Q(c, x + 2, y + 2, 182, 3, '#ffc88a'); for (const o of [16, 158]) { Q(c, x + o, y + 11, 10, 14, K); Q(c, x + o + 2, y + 11, 6, 11, '#a8602c'); } }
    Q(c, 252, 60, 216, 262, K); for (let y = 0; y < 14; y++) for (let x = -1; x < 6; x++) { const X = 256 + x * 40 + (y % 2) * 20, w = Math.min(464, X + 37) - Math.max(256, X); if (w > 0) { Q(c, Math.max(256, X), 64 + y * 18, w, 15, (x * 3 + y * 5) % 4 ? '#d8683e' : '#e88452'); Q(c, Math.max(256, X), 64 + y * 18, w, 3, '#ffb07a'); } } Q(c, 240, 48, 240, 18, K); Q(c, 243, 51, 234, 11, '#ffe0b0'); el(c, 360, 116, 100, 30, K); el(c, 360, 118, 92, 24, '#8a3a2a'); Q(c, 268, 98, 184, 166, K); Q(c, 290, 0, 60, 52, K); Q(c, 294, 0, 52, 48, '#c85a36'); Q(c, 284, 36, 72, 14, K); Q(c, 287, 39, 66, 8, '#ffe0b0'); });
  [[6, 30], [6, 62], [172, 30], [172, 62]].forEach(([x, y], i) => { const n = Math.min(4, Math.floor(Math.log10(1 + S.tot) - i)); for (let j = 0; j < n; j++) g.drawImage([ICON.bread, ICON.crois, ICON.pie, ICON.cake][(i + j) % 4], x + 1 + j * 15, y - 5); });
  for (let k = 0; k < 4; k++) { const u = (PP.time * .35 + k / 4) % 1; ART.puff(107 + Math.sin(PP.time + k * 2) * 3 + u * 5, 2 - u * 16 + 10, 3 + u * 5, 'rgba(255,255,255,' + (.55 - u * .5) + ')'); }
  const shake = oven.p > zone()[1] && oven.p < 1.08 ? Math.sin(PP.time * 60) : 0, hot = .6 + Math.sin(PP.time * 4) * .1;
  g.save(); g.translate(shake, 0); PP.rect(OX, OY, OW, OH, '#6a1a2a'); PP.rect(OX, OY + 8, OW, OH - 8, '#a82a2a'); ART.glow(OX + OW / 2, OY + OH - 6, 46, '#ff9a3a', hot + .3); for (let k = 0; k < 6; k++) ART.flame(OX + 6 + k * 9, OY + OH - 3, .5 + (k % 2) * .16, PP.time * .7 + k * 1.3); PP.rect(OX, OY + OH - 6, OW, 2, K); for (let k = 0; k < 8; k++) PP.rect(OX + 2 + k * 7, OY + OH - 6, 1.6, 6, K);
  const bc = oven.burnt > 0 ? '#4a3040' : breadCol(oven.p), cx9 = OX + OW / 2, by9 = OY + 34, up9 = Math.min(1, oven.p) * 3; if (oven.p >= zone()[0] && oven.p <= zone()[1] && oven.burnt <= 0) ART.glow(cx9, by9 - 2, 32, '#ffe27a', .7); for (const [o, q] of [[1.4, K], [0, ART.mix(bc, '#5a1a10', .3)]]) { g.fillStyle = q; g.beginPath(); g.ellipse(cx9, by9 + 3, 19 + o, 9 + o, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx9, by9 - 1 - up9, 17 + o, 9 + o, 0, 0, 7); g.fill(); } g.fillStyle = bc; g.beginPath(); g.ellipse(cx9, by9 - 1 - up9, 17, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx9, by9 + 2, 18, 7, 0, 0, 7); g.fill(); g.fillStyle = ART.mix(bc, '#ffffff', .4); g.beginPath(); g.ellipse(cx9 - 4, by9 - 6 - up9, 9, 2.6, -.1, 0, 7); g.fill(); for (let i = -1; i < 2; i++) line(g, cx9 + i * 9 - 3, by9 + 1 - up9, cx9 + i * 9 + 2, by9 - 7 - up9, ART.mix(bc, '#fff4dc', .7), 2);
  if (oven.burnt > 0) for (let i = 0; i < 6; i++) { const u = (PP.time * .8 + i / 6) % 1; ART.puff(cx9 - 16 + i * 6 + Math.sin(PP.time * 4 + i) * 3, by9 - 8 - u * 24, 3 + u * 5, 'rgba(90,80,110,' + (.8 - u * .7) + ')'); }
  for (const [o, q] of [[1, K], [0, '#8a94c4']]) { g.strokeStyle = q; g.lineWidth = 2 + o * 2; g.strokeRect(OX - 1, OY - 1, OW + 2, OH + 2); } g.restore();
  if (sparkle > 0) for (let i = 0; i < 7; i++) ART.star(OX + (i * 23 + PP.time * 30) % OW, OY + (i * 31) % OH, 1, .3 + (i % 3) * .1);
  const mx = OX - 6, my = OY + OH + 7, mw = OW + 12, [za, zb] = zone(); PP.rect(mx - 1.4, my - 1.4, mw + 2.8, 9.8, K); PP.rect(mx, my, mw, 7, '#fff4dc'); PP.rect(mx + mw * .5, my, mw * .5, 7, '#ffd8a0'); PP.rect(mx + mw * za, my, mw * (zb - za), 7, '#5ae06a'); PP.rect(mx + mw * zb, my, mw * (1 - zb), 7, '#a84a3a'); PP.rect(mx, my, mw, 2, 'rgba(255,255,255,.5)'); { const X = mx + mw * Math.min(1, oven.p); tri(g, [[X - 4.4, my - 5], [X + 4.4, my - 5], [X, my + 3]], K); tri(g, [[X - 2.8, my - 4], [X + 2.8, my - 4], [X, my + 1]], '#ff4a5a'); PP.rect(X - 1, my, 2, 7, K); }
  if (IDLE.owned('appr')) { const b = Math.abs(Math.sin(PP.time * 4)) * 1.4; ART.kid(BKR, Math.sin(PP.time * 1.2) > .75 ? 2 : 0, 178, 126 - b, 1.25); el(g, 178, 90 - b, 9, 6, K); for (const [X, r] of [[171, 4], [178, 6], [185, 4]]) ART.puff(X, 87 - b, r + 1, K); for (const [X, r] of [[171, 4], [178, 6], [185, 4]]) ART.puff(X, 87 - b, r, '#ffffff'); PP.rect(170, 89 - b, 16, 5, K); PP.rect(171, 89 - b, 14, 4, '#e8ecfa'); }
  g.drawImage(art('bbc', 720, 150, c => { Q(c, 0, 0, 720, 150, K); Q(c, 0, 4, 720, 146, '#c8783c'); Q(c, 0, 4, 720, 16, '#ffd098'); Q(c, 0, 20, 720, 5, '#8a4e2c'); for (let x = 12; x < 720; x += 90) { Q(c, x, 36, 78, 100, '#a8602c'); Q(c, x + 4, 40, 70, 92, '#d8904a'); Q(c, x + 4, 40, 70, 5, '#ffc88a'); } Q(c, 24, 24, 252, 102, K); Q(c, 28, 28, 244, 94, '#c8ecff'); Q(c, 28, 28, 244, 10, '#ffffff'); tri(c, [[60, 122], [130, 28], [170, 28], [100, 122]], 'rgba(255,255,255,.45)'); Q(c, 28, 108, 244, 14, '#fff8ec'); }), 0, 114, 240, 50);
  for (let i = 0; i < 4; i++) g.drawImage([ICON.cake, ICON.pie, ICON.crois, ICON.bread][i], 13 + i * 19, 134);
  if (streak > 1) { ART.panel(OX + OW + 14, OY, 40, 22, '#ffd23f'); PP.text('STREAK', OX + OW + 34, OY + 3, { a: 'c', c: '#2b1d14' }); PP.text('X' + streak, OX + OW + 34, OY + 12, { a: 'c', c: '#d9534f' }); }
  if (special) { ART.panel(4, 4, 84, 20, '#24285c'); PP.text('SPECIAL X3', 46, 7, { a: 'c', c: '#ffd23f' }); PP.text(special.name.slice(0, 13), 46, 15, { a: 'c', c: '#fff4dc' }); }
  if (S.x.perfect < 1) { const b = Math.sin(PP.time * 5) * 2; ART.panel(108, 130 + b, 128, 24, '#ffffff'); PP.text('TAP THE OVEN WHEN', 172, 134 + b, { a: 'c', c: '#2b1d14' }); PP.text('THE BREAD IS GOLDEN!', 172, 143 + b, { a: 'c', c: '#c9781f' }); }
}
IDLE.start({
  key: 'bakery-bliss', title: 'BAKERY BLISS', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#3b2416', barColor: '#d8683e', panelColor: '#d8904a', goalIcon: ICON.whisk, upIcon: ICON.bread,
  intro: ['Tap anywhere to knead dough.', 'Watch the oven: tap it when', 'the bread turns golden for', 'a perfect bake and a streak!'],
  gens, ups, goals, state: { perfect: 0, best: 0, specials: 0 },
  genMult: (g, S) => special && special.id === g.id ? 3 : 1,
  pres: { name: 'Open a new bakery', btn: 'OPEN', cur: 'whisks', icon: ICON.whisk, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ perfect: S.x.perfect, best: S.x.best, specials: S.x.specials }),
  onReset: () => { special = null; specT = 90; streak = 0; oven = { p: 0, burnt: 0 }; },
  scene, tapScene: tap, update,
});

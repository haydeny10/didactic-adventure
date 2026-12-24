/* Lemon Stand - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#2a2010', w: '#fff', y: '#ffe14a', Y: '#e0b81a', o: '#ff9a3c', r: '#e0503a', p: '#ff9eb5', e: '#5fd35f', E: '#2e8a3a', b: '#8a5a2b', B: '#5e3a17', g: '#9e9e9e', c: '#7fe3ff', C: '#2f8fbf', s: '#c9b48a', n: '#fff4dc' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  coin: S8(['..kkkk..', '.kyyyyk.', 'kyywyyyk', 'kyyyyyyk', 'kyyyyYyk', 'kyyyYYyk', '.kYYYYk.', '..kkkk..']),
  lemon: S8(['....e...', '...eE...', '..yyyy..', '.yywyyy.', 'yyyyyyyY', '.yyyyyY.', '..yYYY..', '........']),
  tree: S8(['.eeeee..', 'eyeeeye.', 'eeeyeee.', 'eyeeeeye', '.eeeyee.', '...bb...', '...bb...', '..bbbb..']),
  juicer: S8(['..yyy...', '.y...y..', '.ggggg..', '..ggg...', '...g....', '.wwwww..', '.wyyyw..', '.wwwww..']),
  ice: S8(['.cccccc.', 'cwwwwwwc', 'cwcwcwwc', 'cwwwcwwc', 'cwcwwwcc', 'cwwwwwwc', '.cccccc.', '........']),
  umb: S8(['.rwrwrw.', 'rwrwrwrw', '....b...', '....b...', '....b...', '....b...', '...bbb..', '........']),
  stand: S8(['ywywywyw', 'yyyyyyyy', '.b....b.', '.b....b.', 'bbbbbbbb', 'bnnnnnnb', 'bnnnnnnb', '........']),
  bike: S8(['....yyy.', '....yyy.', '..b.ggg.', '.bbbbb..', 'kk.b.kk.', 'k.k.k.k.', '.kk..kk.', '........']),
  bar: S8(['yyyyyyyy', 'y.y..y.y', 'bbbbbbbb', 'b.cy.c.b', 'b.cy.c.b', 'bbbbbbbb', 'b......b', '........']),
  factory: S8(['.g...g..', '.g...g..', 'gggggggg', 'gyygyygg', 'gggggggg', 'gyygyygg', 'gggggggg', '........']),
  ship: S8(['....w...', '...ww...', '..www...', '....b...', 'yyyyyyyy', '.yyyyyy.', 'cccccccc', '........']),
  crown: S8(['........', 'y..y..y.', 'yy.y.yy.', 'yyyyyyy.', 'yryyyry.', 'yyyyyyy.', '........', '........']),
  sun: S8(['y..y..y.', '.yyyyy..', 'yyyyyyy.', '.yyyyy..', 'y..y..y.', '........', '........', '........']),
};
const gens = [
  ['tree', 'Lemon Tree', 15, .3, ICON.tree], ['juicer', 'Juicer', 110, 1.6, ICON.juicer], ['ice', 'Ice Box', 1200, 9, ICON.ice], ['umb', 'Sun Umbrella', 13000, 50, ICON.umb], ['stand', 'Second Stand', 140000, 270, ICON.stand],
  ['bike', 'Lemon Bike', 1.5e6, 1450, ICON.bike], ['bar', 'Juice Bar', 2e7, 7900, ICON.bar], ['factory', 'Lemon Factory', 3.3e8, 44000, ICON.factory], ['ship', 'Lemon Ship', 5.1e9, 260000, ICON.ship], ['crown', 'Citrus Empire', 7.5e10, 1.6e6, ICON.crown]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ups = [];
const UN = { tree: ['Rich Soil', 'Bee Friends', 'Lemon Grove'], juicer: ['Sharp Blades', 'Twin Press', 'Turbo Spin'], ice: ['Ice Cubes', 'Crushed Ice', 'Ice Sculptures'], umb: ['Wide Shade', 'Deck Chairs', 'Sea Breeze'], stand: ['Stripy Paint', 'Big Sign', 'Corner Spot'], bike: ['Bell', 'Cool Box', 'E-Bike'], bar: ['Smoothies', 'Neon Lights', 'Music Night'], factory: ['Fast Belts', 'Big Vats', 'Robot Arms'], ship: ['Cargo Hold', 'Trade Routes', 'Fleet'], crown: ['Golden Logo', 'TV Ads', 'World Fame'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Strong Hands', 50, 2], ['Lemon Press', 600, 2], ['Sugar Syrup', 8000, 2], ['Secret Mint', 120000, 3], ['Magic Zest', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Squeezing x' + x, tap: x, cost: c, icon: ICON.lemon, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Weather Radio', 2000, 'See the weather 2 days ahead'], ['Happy Hour', 2e5, 'Best price pays 20% more']].forEach(([n, c, d], i) => ups.push({ id: 'wx' + i, name: n, desc: d, cost: c, icon: ICON.sun, req: S => S.x.days >= [2, 10][i] }));
[['Town Fame', 5e4, 1.1], ['Lemon Fest', 5e6, 1.15], ['Food Awards', 5e8, 1.2], ['Juice Legend', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All coins +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.crown, req: S => S.tot > c / 5 }));
const WX = [{ n: 'RAINY', i: 3, sky: '#7a8a9a' }, { n: 'CLOUDY', i: 5, sky: '#a9c4d8' }, { n: 'SUNNY', i: 7, sky: '#9fd3ff' }, { n: 'HOT', i: 9, sky: '#ffc98a' }];
const DAY = 45;
const fit = S => { const w = WX[S.x.wx[0]], r = S.x.price / w.i; return r * r * Math.exp(2 * (1 - r)); };
const avgFit = S => WX.reduce((a, w) => { const r = S.x.price / w.i; return a + r * r * Math.exp(2 * (1 - r)); }, 0) / WX.length;
const mult = S => 2 * fit(S) * (IDLE.has('wx1') && fit(S) > .995 ? 1.2 : 1);
const goals = [
  { t: 'Squeeze 15 lemons', test: S => S.taps >= 15, r: 30 },
  { t: 'Plant 5 lemon trees', test: S => IDLE.owned('tree') >= 5, r: 100 },
  { t: 'Change your price', test: S => S.x.changed, r: 150 },
  { t: 'Hit the perfect price', test: S => S.x.perfect >= 1, r: 500 },
  { t: 'Sell for 5 days', test: S => S.x.days >= 5, r: 2000 },
  { t: 'Buy an ice box', test: S => IDLE.owned('ice') >= 1, r: 5000 },
  { t: 'Perfect price 10 days', test: S => S.x.perfect >= 10, r: 50000 },
  { t: 'Open a second stand', test: S => IDLE.owned('stand') >= 1, r: 3e5 },
  { t: 'Make 5K coins per second', test: S => IDLE.rate() >= 5000, r: 3e6 },
  { t: 'Build a lemon factory', test: S => IDLE.owned('factory') >= 1, r: 1e9 },
  { t: 'Move to a new town', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Build a citrus empire', test: S => IDLE.owned('crown') >= 1, r: 1e11 },
];
let peeps = [], drops = [];
const MUS_G = PP.genSong('lemon-stand', true);
function update(dt, S) { PP.playSong(MUS_G);
  S.x.dt += dt; if (fit(S) > .995) S.x.pf = (S.x.pf || 0) + dt; if (S.x.dt >= DAY) { S.x.dt = 0; S.x.days++; if (S.x.pf > DAY * .4) S.x.perfect++; S.x.pf = 0; S.x.wx.shift(); S.x.wx.push(PP.ri(0, 3)); IDLE.toast('New day: ' + WX[S.x.wx[0]].n + '! Best price $' + (S.x.days < 3 ? WX[S.x.wx[0]].i : '?'), '#ffe14a'); PP.sfx('power'); }
  if (Math.random() < dt * (.6 + S.x.wx[0] * .4)) peeps.push({ x: Math.random() < .5 ? -10 : 250, y: PP.rnd(126, 150), col: PP.pick(['#e0503a', '#3f7ad9', '#5fd35f', '#ff9eb5', '#9c7ad9']), buy: Math.random() < fit(S), st: 0 });
  peeps.forEach(p => { const dir = p.x < 120 ? 1 : -1; if (p.buy && p.st === 0 && Math.abs(p.x - 120) < 4) { p.st = 1; p.t = 1; } if (p.st === 1) { p.t -= dt; if (p.t <= 0) { p.st = 2; p.cup = 1; PP.burst(120, 26 + 120, 3, ['#ffe14a'], 20); } } else p.x += (p.dx || (p.dx = p.x < 0 ? 1 : -1)) * 28 * dt; });
  peeps = peeps.filter(p => p.x > -20 && p.x < 260);
  if (S.x.wx[0] === 0) { for (let i = 0; i < 3; i++) drops.push({ x: PP.rnd(240), y: 0 }); } drops.forEach(d => d.y += 200 * dt); drops = drops.filter(d => d.y < 164);
}
const BX = 140, BY = 4;
function tap(x, y, S) { if (PP.inRect({ x, y }, BX, BY, 96, 34)) return; IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('pop'); PP.burst(x, y + 26, 5, ['#ffe14a', '#fff'], 40); }
function topExtra(g, S) {
  const y = IDLE.TOP + BY, w = WX[S.x.wx[0]]; ART.panel(BX, y, 96, 34, '#fff4dc');
  PP.text('PRICE', BX + 48, y + 3, { a: 'c', c: '#8a5a2b' });
  if (PP.button('-', BX + 4, y + 12, 18, 18, { s: 1 }) && S.x.price > 1) { S.x.price--; S.x.changed = 1; }
  PP.text('$' + S.x.price, BX + 48, y + 15, { a: 'c', c: '#2a2010', s: 2 });
  if (PP.button('+', BX + 74, y + 12, 18, 18) && S.x.price < 15) { S.x.price++; S.x.changed = 1; }
  const f = fit(S); ART.panel(4, y, 112, 34, '#fff4dc'); PP.text('TODAY: ' + w.n, 60, y + 3, { a: 'c', c: '#2a2010' });
  PP.text(IDLE.has('wx0') ? 'NEXT: ' + WX[S.x.wx[1]].n + ', ' + WX[S.x.wx[2]].n : 'TOMORROW: ' + WX[S.x.wx[1]].n, 60, y + 12, { a: 'c', c: '#6b5536' });
  PP.text(f > .995 ? 'PERFECT PRICE!' : f > .75 ? 'GOOD SALES' : S.x.price > w.i ? 'TOO PRICEY!' : 'TOO CHEAP!', 60, y + 22, { a: 'c', c: f > .995 ? '#2e8a3a' : f > .75 ? '#8a5a2b' : '#e0503a' });
}
const cl9 = (x, y, k) => ART.stand('cloud', x, y, k);
const SEL = { c: '#5ac84a', s: '#f8d0a8', h: '#7a4a2c', p: '#3f5aa8', t: 'cap', hc: '#ff5a5a' };
function scene(g, W, H, S) {
  const w = WX[S.x.wx[0]], wi = S.x.wx[0], wet = wi === 0;
  still('ls' + wi, c => { const Y = [['#6a7a9a', '#a8b8cc'], ['#8ab8d8', '#d8ecf4'], ['#5ac0ff', '#c8f2ff'], ['#ff9a5a', '#ffe8a8']][wi]; ART.sky(c, 0, 0, 720, 330, Y[0], Y[1], 12); const v = wet ? q => ART.mix(q, '#5a6a9a', .3) : q => q;
    for (let x = 0; x < 720; x += 3) { const h = 236 + Math.sin(x * .013) * 14 + Math.sin(x * .031) * 6; Q(c, x, h, 3, 100, v('#8ad880')); Q(c, x, h, 3, 5, v('#c0f0a0')); }
    ['#ff9a7a', '#7ac8f0', '#ffd86a', '#b8a0f0', '#8ae0a0', '#ff9ac0', '#7ac8f0', '#ffb87a'].forEach((q, i) => { const x = i * 92 - 6, h = 70 + (i * 37) % 34, y = 330 - h; Q(c, x, y, 80, h, K); Q(c, x + 3, y, 74, h, v(q)); Q(c, x + 3, y, 12, h, 'rgba(255,255,255,.3)'); tri(c, [[x - 10, y + 4], [x + 40, y - 38], [x + 90, y + 4]], K); tri(c, [[x - 1, y], [x + 40, y - 33], [x + 81, y]], v(['#d8503e', '#5a62b8', '#c8743c'][i % 3])); for (const o of [14, 48]) { Q(c, x + o, y + 16, 20, 22, K); Q(c, x + o + 3, y + 19, 14, 16, wet ? '#ffe88a' : '#e8fbff'); Q(c, x + o + 9, y + 19, 2, 16, K); } Q(c, x + 31, 330 - 28, 20, 28, K); Q(c, x + 34, 330 - 25, 14, 25, v('#a8562e')); });
    Q(c, 0, 327, 720, 6, K); ART.sky(c, 0, 333, 720, 112, v('#ffe0a8'), v('#f0c080'), 6); for (let x = 0; x < 760; x += 60) { ln(c, x, 333, x - 24, 445, v('#d8a868'), 3); } Q(c, 0, 386, 720, 3, v('#d8a868')); Q(c, 0, 440, 720, 14, K); Q(c, 0, 442, 720, 9, v('#ffffff')); Q(c, 0, 454, 720, 40, v('#6a6a90')); for (let x = 10; x < 720; x += 84) Q(c, x, 474, 46, 6, '#ffe95a'); if (wet) for (const [x, y, r] of [[120, 400, 50], [430, 420, 64], [620, 372, 40], [260, 372, 30]]) { el(c, x, y, r, 8, '#8ab0e0'); el(c, x - 6, y - 2, r * .6, 3, '#d0e8ff'); } });
  if (wi > 1) { const s = wi === 3 ? 13 : 10; for (let k = 0; k < 10; k++) { const a = k * .628 + PP.time * .3; ln(g, 70 + Math.cos(a) * (s + 3), 54 + Math.sin(a) * (s + 3), 70 + Math.cos(a) * (s + 7 + k % 2 * 2), 54 + Math.sin(a) * (s + 7 + k % 2 * 2), '#fff4a0', 2); } ART.puff(70, 54, s, '#ffe95a'); ART.puff(68, 52, s * .6, '#fff8c8'); }
  if (wi !== 3) [[30, 54], [120, 50], [210, 58]].forEach(([x, y], k) => { const cx = (x + PP.time * 5) % 300 - 40; if (wet) { ART.put(ART.tinted ? art('lsc', 132, 66, c => { for (const [X, Y, r] of [[36, 40, 24], [66, 28, 27], [98, 42, 22]]) el(c, X, Y, r, r - 3, K); for (const [X, Y, r] of [[36, 40, 21], [66, 28, 24], [98, 42, 19]]) el(c, X, Y, r, r - 3, '#8090b8'); el(c, 60, 20, 14, 7, '#b0bcd8'); }) : 0, cx + 14, y, .3334); } else cl9(cx + 14, y + 8, 1 + (k % 2) * .2); });
  if (IDLE.owned('tree')) for (let i = 0; i < Math.min(3, IDLE.owned('tree')); i++) { const tx = 18 + i * 27; ART.stand('tree', tx, 119, 1); for (const [a, b] of [[-7, -20], [5, -23], [0, -31], [8, -16], [-2, -16]]) { ART.puff(tx + a, 119 + b, 2.6, K); ART.puff(tx + a, 119 + b, 1.9, '#ffe95a'); } }
  const sx = 96; ART.shade(sx + 24, 129, 32, 3, .3);
  if (IDLE.owned('umb')) { PP.rect(199, 92, 3, 34, K); PP.rect(200, 92, 1.4, 34, '#ffffff'); g.drawImage(art('lsu', 156, 60, c => { c.save(); c.beginPath(); c.ellipse(78, 54, 75, 50, 0, Math.PI, 0); c.closePath(); c.fillStyle = K; c.fill(); c.beginPath(); c.ellipse(78, 51, 71, 46, 0, Math.PI, 0); c.closePath(); c.clip(); for (let k = 0; k < 7; k++) { Q(c, 6 + k * 21, 0, 21, 54, k % 2 ? '#ffffff' : '#ff5a5a'); } Q(c, 0, 0, 156, 14, 'rgba(255,255,255,.3)'); c.restore(); el(c, 78, 4, 4, 4, K); }), 174.6, 76, 52, 20); PP.rect(208, 118, 18, 8, K); PP.rect(209, 119, 16, 3, '#7ac8f0'); PP.rect(223, 110, 3, 14, K); }
  ART.kid(SEL, Math.sin(PP.time * 1.6) > .7 ? 2 : 0, sx + 24, 122 - Math.abs(Math.sin(PP.time * 3)) * .7, 1);
  g.drawImage(art('lss', 186, 144, c => { for (const x of [12, 164]) { Q(c, x, 20, 11, 122, K); Q(c, x + 3, 20, 5, 122, '#d8904a'); } Q(c, 0, 80, 186, 62, K); Q(c, 3, 83, 180, 56, '#d8904a'); Q(c, 3, 83, 180, 6, '#ffd098'); Q(c, 12, 96, 162, 36, K); Q(c, 15, 99, 156, 30, '#fff8e0'); for (let k = 0; k < 7; k++) { const x = k * 26 + 2; Q(c, x, 0, 26, 24, K); Q(c, x + 1, 3, 24, 21, k % 2 ? '#ffffff' : '#ffd92a'); el(c, x + 13, 24, 13, 9, K); el(c, x + 13, 23, 11, 7, k % 2 ? '#ffffff' : '#ffd92a'); } Q(c, 2, 3, 182, 6, 'rgba(255,255,255,.55)'); Q(c, 0, 0, 186, 3, K);
    Q(c, 26, 50, 30, 32, K); Q(c, 29, 53, 24, 29, '#fff8c0'); Q(c, 29, 62, 24, 20, '#ffe14a'); el(c, 40, 68, 5, 5, '#fff48a'); Q(c, 32, 55, 4, 24, '#ffffff'); Q(c, 126, 62, 40, 20, K); Q(c, 128, 70, 36, 11, '#c87a40'); for (const x of [134, 146, 158]) { el(c, x, 66, 7, 6, K); el(c, x, 66, 5, 4, '#ffe14a'); } }), sx - 7, 81, 62, 48); PP.text('LEMONADE', sx + 24, 116.4, { a: 'c', c: '#c87a00' });
  peeps.slice().sort((a, b) => a.y - b.y).forEach(p => { const L = p.L || (p.L = { c: p.col, s: ['#f8d0a8', '#d9a074', '#8d5a3b'][Math.floor(p.y * 7) % 3], h: ['#5a3420', '#2a2a3a', '#d8903a'][Math.floor(p.y * 3) % 3], t: ['short', 'curly', 'cap'][Math.floor(p.y * 5) % 3], hc: '#ffffff' }), st = p.st === 1; ART.shade(p.x, p.y + 1, 5, 1.4, .3); ART.kid(L, st ? 2 : Math.floor(PP.time * 8 + p.y) % 2, p.x, p.y + 1, .9); if (wet) { PP.rect(p.x + 5, p.y - 27, 1.2, 18, K); g.fillStyle = K; g.beginPath(); g.ellipse(p.x + 3, p.y - 25, 12, 8, 0, Math.PI, 0); g.fill(); g.fillStyle = p.col; g.beginPath(); g.ellipse(p.x + 3, p.y - 26, 10.8, 6.4, 0, Math.PI, 0); g.fill(); } if (p.cup) { PP.rect(p.x + 4, p.y - 11, 5, 6.4, K); PP.rect(p.x + 4.7, p.y - 10.4, 3.6, 5, '#ffe14a'); PP.rect(p.x + 6.6, p.y - 14, 1, 4, '#ff5a5a'); } if (st) { const b = Math.sin(PP.time * 9); ART.coin ? ART.coin(p.x, p.y - 32 + b, 1, PP.time) : 0; } });
  drops.forEach(d => { g.strokeStyle = 'rgba(215,235,255,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - .8, d.y + 6); g.stroke(); }); if (wet) for (let k = 0; k < 8; k++) { const u = (PP.time * 1.6 + k * .37) % 1; g.strokeStyle = 'rgba(230,245,255,' + (.8 - u * .8) + ')'; g.beginPath(); g.ellipse((k * 67 + Math.floor(PP.time * 1.6 + k * .37) * 41) % 240, 116 + (k * 13) % 44, 1 + u * 5, .5 + u * 1.6, 0, 0, 7); g.stroke(); }
  if (wi === 3) ART.glow(70, 54, 60, '#ffe27a', .5);
  ART.bar(4, 149, 80, 7, S.x.dt / DAY, '#ffd92a'); PP.text('DAY ' + (S.x.days + 1), 88, 149, { c: '#fff', sh: K });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(150, 128 + b, 84, 14, '#fff', '#2b1d14'); PP.text('TAP TO SQUEEZE', 192, 132 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'lemon-stand', title: 'LEMON STAND', cur: 'coins', curIcon: ICON.coin, color: '#ffe14a', bg: '#3a2a10', barColor: '#8a5a2b', panelColor: '#b07745', goalIcon: ICON.sun, upIcon: ICON.lemon,
  intro: ['Tap to squeeze lemons.', 'Check the weather and set', 'your price: people pay more', 'on hot days and less in the', 'rain. The perfect price', 'doubles your sales!'],
  gens, ups, goals, state: { price: 5, dt: 0, days: 0, wx: [2, 1, 3], perfect: 0, changed: 0 }, mult, topExtra,
  pres: { name: 'Move to a new town', btn: 'MOVE', cur: 'gold lemons', icon: ICON.lemon, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ days: S.x.days, perfect: S.x.perfect, changed: S.x.changed }),
  offline: (S, secs) => IDLE.rate() / mult(S) * 2 * avgFit(S) * secs, /* the weather keeps changing while you are away */
  scene, tapScene: tap, update,
});

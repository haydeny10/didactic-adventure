/* Lemon Stand - an original Pixel Pocket idle game */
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
  S.x.dt += dt; if (S.x.dt >= DAY) { S.x.dt = 0; S.x.days++; if (fit(S) > .995) S.x.perfect++; S.x.wx.shift(); S.x.wx.push(PP.ri(0, 3)); IDLE.toast('New day: ' + WX[S.x.wx[0]].n + '! Best price $' + (S.x.days < 3 ? WX[S.x.wx[0]].i : '?'), '#ffe14a'); PP.sfx('power'); }
  if (Math.random() < dt * (.6 + S.x.wx[0] * .4)) peeps.push({ x: Math.random() < .5 ? -10 : 250, y: PP.rnd(126, 150), col: PP.pick(['#e0503a', '#3f7ad9', '#5fd35f', '#ff9eb5', '#9c7ad9']), buy: Math.random() < fit(S), st: 0 });
  peeps.forEach(p => { const dir = p.x < 120 ? 1 : -1; if (p.buy && p.st === 0 && Math.abs(p.x - 120) < 4) { p.st = 1; p.t = 1; } if (p.st === 1) { p.t -= dt; if (p.t <= 0) { p.st = 2; p.cup = 1; PP.burst(120, 26 + 120, 3, ['#ffe14a'], 20); } } else p.x += (p.dx || (p.dx = p.x < 0 ? 1 : -1)) * 28 * dt; });
  peeps = peeps.filter(p => p.x > -20 && p.x < 260);
  if (S.x.wx[0] === 0) { for (let i = 0; i < 3; i++) drops.push({ x: PP.rnd(240), y: 0 }); } drops.forEach(d => d.y += 200 * dt); drops = drops.filter(d => d.y < 164);
}
const BX = 140, BY = 4;
function tap(x, y, S) { if (PP.inRect({ x, y }, BX, BY, 96, 34)) return; IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('pop'); PP.burst(x, y + 26, 5, ['#ffe14a', '#fff'], 40); }
function topExtra(g, S) {
  const y = IDLE.TOP + BY, w = WX[S.x.wx[0]]; PP.box(BX, y, 96, 34, '#fff4dc', '#2a2010');
  PP.text('PRICE', BX + 48, y + 3, { a: 'c', c: '#8a5a2b' });
  if (PP.button('-', BX + 4, y + 12, 18, 18, { s: 1 }) && S.x.price > 1) { S.x.price--; S.x.changed = 1; }
  PP.text('$' + S.x.price, BX + 48, y + 15, { a: 'c', c: '#2a2010', s: 2 });
  if (PP.button('+', BX + 74, y + 12, 18, 18) && S.x.price < 15) { S.x.price++; S.x.changed = 1; }
  const f = fit(S); PP.box(4, y, 112, 34, '#fff4dc', '#2a2010'); PP.text('TODAY: ' + w.n, 60, y + 3, { a: 'c', c: '#2a2010' });
  PP.text(IDLE.has('wx0') ? 'NEXT: ' + WX[S.x.wx[1]].n + ', ' + WX[S.x.wx[2]].n : 'TOMORROW: ' + WX[S.x.wx[1]].n, 60, y + 12, { a: 'c', c: '#6b5536' });
  PP.text(f > .995 ? 'PERFECT PRICE!' : f > .75 ? 'GOOD SALES' : S.x.price > w.i ? 'TOO PRICEY!' : 'TOO CHEAP!', 60, y + 22, { a: 'c', c: f > .995 ? '#2e8a3a' : f > .75 ? '#8a5a2b' : '#e0503a' });
}
function scene(g, W, H, S) {
  const w = WX[S.x.wx[0]]; PP.rect(0, 0, W, H, w.sky);
  if (w.n !== 'RAINY' && w.n !== 'CLOUDY') { const s = w.n === 'HOT' ? 22 : 16; PP.rect(70 - s / 2, 50 - s / 2, s, s, '#ffe14a'); }
  if (w.n !== 'HOT') [[30, 50], [120, 44]].forEach(([x, y]) => { const cx = (x + PP.time * 5) % 300 - 40; PP.rect(cx, y, 34, 8, w.n === 'RAINY' ? '#8a96a4' : '#fff'); PP.rect(cx + 8, y - 6, 18, 8, w.n === 'RAINY' ? '#8a96a4' : '#fff'); });
  PP.rect(0, 80, W, 30, '#ffd9a0'); for (let x = 0; x < W; x += 30) { PP.rect(x + 4, 66, 22, 20, ['#f2a07a', '#a9c4d8', '#c9e0a0'][x / 30 % 3]); PP.rect(x + 10, 76, 6, 10, '#5e3a17'); PP.rect(x + 2, 62, 26, 5, '#8a5a2b'); }
  PP.rect(0, 110, W, H - 110, '#c9b48a'); PP.rect(0, 150, W, H - 150, '#9e9e9e'); for (let x = 0; x < W; x += 24) PP.rect(x, 156, 12, 2, '#fff');
  /* stand */
  const sx = 96; PP.rect(sx, 86, 48, 6, '#ffe14a'); for (let i = 0; i < 6; i++) PP.rect(sx + i * 8, 86, 4, 6, '#fff'); PP.rect(sx + 2, 92, 2, 20, '#8a5a2b'); PP.rect(sx + 44, 92, 2, 20, '#8a5a2b');
  PP.rect(sx - 2, 110, 52, 18, '#8a5a2b'); PP.rect(sx, 112, 48, 14, '#fff4dc'); PP.text('LEMONADE', sx + 24, 116, { a: 'c', c: '#e0b81a' });
  PP.rect(sx + 6, 100, 8, 10, '#ffe14a'); PP.rect(sx + 7, 98, 6, 2, '#fff'); PP.rect(sx + 30, 102, 12, 8, '#fff'); for (let i = 0; i < 3; i++) PP.rect(sx + 31 + i * 4, 103, 3, 3, '#ffe14a');
  /* seller */
  PP.rect(sx + 18, 96, 10, 8, '#f2c7a1'); PP.rect(sx + 17, 94, 12, 3, '#e0503a'); PP.rect(sx + 16, 104, 14, 6, '#5fd35f');
  if (IDLE.owned('tree')) for (let i = 0; i < Math.min(3, IDLE.owned('tree')); i++) { const tx = 8 + i * 26; PP.rect(tx + 8, 100, 4, 14, '#8a5a2b'); PP.rect(tx, 86, 20, 16, '#5fd35f'); PP.rect(tx + 4, 92, 3, 3, '#ffe14a'); PP.rect(tx + 12, 88, 3, 3, '#ffe14a'); }
  if (IDLE.owned('umb')) { PP.rect(180, 92, 40, 6, '#e0503a'); for (let i = 0; i < 5; i++) PP.rect(180 + i * 8, 92, 4, 6, '#fff'); PP.rect(199, 98, 2, 20, '#8a5a2b'); }
  peeps.forEach(p => { const b = p.st === 1 ? 0 : Math.floor(PP.time * 8 + p.y) % 2; PP.rect(p.x - 3, p.y - 16 - b, 6, 6, '#f2c7a1'); PP.rect(p.x - 4, p.y - 10 - b, 8, 9, p.col); PP.rect(p.x - 3, p.y - 1, 2, 2, '#333'); PP.rect(p.x + 1, p.y - 1, 2, 2, '#333'); if (p.cup) PP.rect(p.x + 4, p.y - 9, 3, 4, '#ffe14a'); if (p.st === 1) PP.text('$', p.x, p.y - 26, { a: 'c', c: '#2e8a3a' }); });
  drops.forEach(d => PP.rect(d.x, d.y, 1, 3, '#cfe4ff'));
  PP.rect(4, 150, 80, 5, '#333'); PP.rect(4, 150, 80 * S.x.dt / DAY, 5, '#ffe14a'); PP.text('DAY ' + (S.x.days + 1), 88, 149, { c: '#fff', sh: '#000' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(150, 128 + b, 84, 14, '#fff', '#2b1d14'); PP.text('TAP TO SQUEEZE', 192, 132 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'lemon-stand', title: 'LEMON STAND', cur: 'coins', curIcon: ICON.coin, color: '#ffe14a', bg: '#3a2a10', barColor: '#8a5a2b', panelColor: '#b07745', goalIcon: ICON.sun, upIcon: ICON.lemon,
  intro: ['Tap to squeeze lemons.', 'Check the weather and set', 'your price: people pay more', 'on hot days and less in the', 'rain. The perfect price', 'doubles your sales!'],
  gens, ups, goals, state: { price: 5, dt: 0, days: 0, wx: [2, 1, 3], perfect: 0, changed: 0 }, mult, topExtra,
  pres: { name: 'Move to a new town', btn: 'MOVE', cur: 'gold lemons', icon: ICON.lemon, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ days: S.x.days, perfect: S.x.perfect, changed: S.x.changed }),
  scene, tapScene: tap, update,
});

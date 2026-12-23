/* Garden Grove - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#1a2410', w: '#fff', y: '#ffd23f', o: '#ff9a3c', O: '#c46a1c', r: '#e0503a', R: '#a02a2a', e: '#5fd35f', E: '#2e8a3a', b: '#8a5a2b', B: '#5e3a17', g: '#9e9e9e', c: '#7fe3ff', p: '#ff9eb5', v: '#9c7ad9', s: '#c9b48a', n: '#e8e0d0' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  coin: S8(['..kkkk..', '.kyyyyk.', 'kyyeyyyk', 'kyeeeyyk', 'kyyeyyyk', 'kyyeyOyk', '.kOOOOk.', '..kkkk..']),
  can: S8(['........', '......c.', '..ggg.c.', '.gggggg.', 'gggggg..', '.ggggg..', '.ggggg..', '........']),
  gnome: S8(['...r....', '..rrr...', '.rrrrr..', '..nnn...', '.wnknw..', '.wwwww..', '.bbbbb..', '.B...B..']),
  compost: S8(['........', '..E.e...', '.bEbebb.', 'bbbBbbbb', 'bBbbbBbb', 'bbbbbbbb', '.B....B.', '........']),
  bath: S8(['........', 'gggggggg', 'gccccccg', '.gggggg.', '...gg...', '...gg...', '..gggg..', '........']),
  stall: S8(['rwrwrwrw', 'rrrrrrrr', '.b....b.', '.bpyvpb.', '.bEeEeb.', 'bbbbbbbb', '.b....b.', '........']),
  orchard: S8(['..eeee..', '.eereee.', 'eeeeeree', '.ereeee.', '..eeee..', '...bb...', '...bb...', '..bbbb..']),
  cart: S8(['........', '.rorroe.', 'bbbbbbbb', 'b......b', 'bbbbbbbb', '.kk..kk.', '.kk..kk.', '........']),
  dome: S8(['..cccc..', '.ceEcec.', 'ceEeeEec', 'cEeEeeEc', 'cccccccc', 'gggggggg', '........', '........']),
  show: S8(['.y.y.y..', 'yyyyyyy.', '.ypypy..', '.yvyey..', '..yyy...', '...y....', '..yyy...', '........']),
  eden: S8(['.eypee..', 'eeeeyeee', 'epeeeepe', '.eeyeee.', '..eeee..', '...bb...', '..bbbb..', '.bbbbbb.']),
  seed: S8(['........', '...ss...', '..sbbs..', '.sbBbbs.', '.sbbBbs.', '..sbbs..', '...ss...', '........']),
};
const SEEDS = [
  { n: 'Carrot', t: 5, v: 4, cost: 0, top: '#5fd35f', fruit: '#ff9a3c' }, { n: 'Tomato', t: 12, v: 15, cost: 400, top: '#2e8a3a', fruit: '#e0503a' },
  { n: 'Sunflower', t: 25, v: 40, cost: 5000, top: '#5fd35f', fruit: '#ffd23f' }, { n: 'Strawberry', t: 45, v: 110, cost: 60000, top: '#2e8a3a', fruit: '#ff4d6a' },
  { n: 'Pumpkin', t: 90, v: 320, cost: 8e5, top: '#2e8a3a', fruit: '#ff7a1a' }, { n: 'Magic Bean', t: 180, v: 1100, cost: 1e7, top: '#9c7ad9', fruit: '#7fe3ff' }];
SEEDS.forEach(s => s.icon = S8(['...ee...', '..eEe...', '...e....', '..ff....', '.ffff...', 'ffwfff..', '.ffff...', '..ff....'].map(r => r.replace(/f/g, 'F').replace(/e/g, 'T').replace(/E/g, 'T')).map(r => r), ''));
SEEDS.forEach(s => s.icon = PP.sprite(['...TT...', '..TTT...', '...T....', '..FF....', '.FFFF...', 'FFwFFF..', '.FFFF...', '..FF....'], { T: s.top, F: s.fruit, w: '#fff' }, 2));
const gens = [
  ['can', 'Watering Can', 15, .3, ICON.can], ['gnome', 'Garden Gnome', 110, 1.6, ICON.gnome], ['compost', 'Compost Heap', 1200, 9, ICON.compost], ['bath', 'Bird Bath', 13000, 50, ICON.bath], ['stall', 'Flower Stall', 140000, 270, ICON.stall],
  ['orchard', 'Apple Orchard', 1.5e6, 1450, ICON.orchard], ['cart', 'Market Cart', 2e7, 7900, ICON.cart], ['dome', 'Botanic Dome', 3.3e8, 44000, ICON.dome], ['show', 'Garden Show', 5.1e9, 260000, ICON.show], ['eden', 'Eden Tree', 7.5e10, 1.6e6, ICON.eden]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ups = [];
const UN = { can: ['Copper Spout', 'Rain Barrels', 'Sprinklers'], gnome: ['Tiny Hats', 'Gnome Choir', 'Gnome Kingdom'], compost: ['Worms', 'Leaf Piles', 'Super Soil'], bath: ['Blue Tits', 'Robins', 'Song Birds'], stall: ['Bouquets', 'Pretty Ribbons', 'Flower Fair'], orchard: ['Pear Trees', 'Plum Trees', 'Cider Press'], cart: ['Big Wheels', 'Town Square', 'Farmers Market'], dome: ['Palm House', 'Cactus Hall', 'Orchid Room'], show: ['Rosettes', 'Gold Cups', 'Royal Visit'], eden: ['Fruit of Plenty', 'Endless Bloom', 'World Roots'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Garden Gloves', 50, 2], ['Rich Mulch', 600, 2], ['Plant Food', 8000, 2], ['Green Thumb', 120000, 3], ['Golden Trowel', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Harvest value x' + x, tap: x, cost: c, icon: ICON.seed, req: S => S.x.harv >= [0, 10, 40, 120, 300][i] }));
[['Grow Lamps', 2000, 'Crops grow 25% faster'], ['Sun Charms', 2e5, 'Crops grow 25% faster'], ['Time Seeds', 2e7, 'Crops grow 25% faster']].forEach(([n, c, d], i) => ups.push({ id: 'fast' + i, name: n, desc: d, cost: c, icon: ICON.can, req: S => S.x.harv >= [5, 50, 200][i] }));
ups.push({ id: 'auto', name: 'Hire a Gardener', desc: 'Harvests and replants for you', cost: 25000, icon: ICON.gnome, req: S => S.x.harv >= 20 });
[['Village Prize', 5e4, 1.1], ['County Fair', 5e6, 1.15], ['Garden Magazine', 5e8, 1.2], ['World Expo', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All coins +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.show, req: S => S.tot > c / 5 }));
const speed = () => Math.pow(1.25, ['fast0', 'fast1', 'fast2'].filter(IDLE.has).length);
const plotCost = S => 300 * Math.pow(12, S.x.plots - 4);
const seedTab = {
  n: 'SEEDS', badge: S => SEEDS.some((s, i) => !S.x.seeds[i] && S.c >= s.cost),
  f: () => {
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text('PLANTING: ' + SEEDS[S.x.cur].n.toUpperCase(), 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = [];
    if (S.x.plots < 8) rows.push({ icon: ICON.seed, title: 'New Garden Plot', sub: 'Have ' + S.x.plots + ' of 8 plots', btn: PP.fmt(plotCost(S)), dis: S.c < plotCost(S), act: () => { const c = plotCost(S); if (IDLE.spend(c)) { S.x.plots++; S.x.p.push(null); PP.sfx('power'); } } });
    SEEDS.forEach((s, i) => { const has = i === 0 || S.x.seeds[i]; rows.push({ icon: s.icon, title: s.n + (S.x.cur === i ? '  (PLANTING)' : ''), sub: 'Grows in ' + Math.round(s.t / speed()) + 's  value x' + s.v, hi: S.x.cur === i, btn: has ? (S.x.cur === i ? 'IN USE' : 'USE') : 'BUY\n' + PP.fmt(s.cost), dis: has ? S.x.cur === i : S.c < s.cost, act: () => { if (has) { S.x.cur = i; PP.sfx('click'); } else if (IDLE.spend(s.cost)) { S.x.seeds[i] = 1; S.x.cur = i; PP.sfx('win'); IDLE.toast(s.n + ' seeds unlocked!', '#5fd35f'); } } }); });
    IDLE.list('seeds', rows, 15);
  }
};
const goals = [
  { t: 'Harvest 3 crops', test: S => S.x.harv >= 3, r: 20 },
  { t: 'Buy 5 watering cans', test: S => IDLE.owned('can') >= 5, r: 100 },
  { t: 'Unlock tomato seeds', test: S => S.x.seeds[1], r: 300 },
  { t: 'Harvest 25 crops', test: S => S.x.harv >= 25, r: 1500 },
  { t: 'Get a new garden plot', test: S => S.x.plots >= 5, r: 3000 },
  { t: 'Hire a gardener', test: S => IDLE.has('auto'), r: 20000 },
  { t: 'Unlock strawberries', test: S => S.x.seeds[3], r: 80000 },
  { t: 'Harvest 300 crops', test: S => S.x.harv >= 300, r: 5e5 },
  { t: 'Grow a pumpkin', test: S => S.x.pumpkin >= 1, r: 3e6 },
  { t: 'Build a botanic dome', test: S => IDLE.owned('dome') >= 1, r: 1e9 },
  { t: 'Plant a new garden', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Grow a magic bean', test: S => S.x.bean >= 1, r: 1e10 },
];
const PX = [20, 74, 128, 182], PY = [86, 124];
const plotXY = i => [PX[i % 4], PY[Math.floor(i / 4)]];
function harvest(S, i, auto) {
  const p = S.x.p[i], s = SEEDS[p.s], v = IDLE.tapValue() * s.v; const [x, y] = plotXY(i);
  IDLE.earn(v, x + 20, y + (auto ? 10 : 16)); S.x.harv++; if (p.s === 4) S.x.pumpkin++; if (p.s === 5) S.x.bean++;
  if (!auto) { PP.sfx('coin'); PP.burst(x + 20, y + 26 + 10, 10, [s.fruit, s.top, '#fff'], 50); }
  S.x.p[i] = null;
}
const plant = (S, i) => { S.x.p[i] = { s: S.x.cur, t: 0 }; };
const MUS_G = PP.genSong('garden-grove', true);
function update(dt, S) { PP.playSong(MUS_G);
  while (S.x.p.length < S.x.plots) S.x.p.push(null);
  S.x.p.forEach((p, i) => { if (p) p.t += dt * speed(); if (IDLE.has('auto')) { if (p && p.t >= SEEDS[p.s].t) harvest(S, i, true); if (!S.x.p[i]) plant(S, i); } });
}
function tap(x, y, S) {
  for (let i = 0; i < S.x.plots; i++) { const [px, py] = plotXY(i); if (PP.inRect({ x, y }, px - 2, py - 16, 44, 36)) { const p = S.x.p[i]; if (!p) { plant(S, i); PP.sfx('pop'); } else if (p.t >= SEEDS[p.s].t) { harvest(S, i); plant(S, i); } else { PP.sfx('tick'); p.t += .5; } return; } }
  IDLE.earn(IDLE.tapValue() * .5, x, y + 20); PP.sfx('click');
}
const cl9 = (x, y, k) => ART.stand('cloud', x, y, k);
const GAR = { c: '#3f8ae0', s: '#f8d0a8', h: '#7a4a2c', p: '#2f5a9a', t: 'cap', hc: '#ffd23f' };
/* crops at four stages: sprout, leaves, small fruit, ripe */
const cropA = (n, st) => art('cr' + n + st, 48, 60, c => { const S9 = SEEDS[n], l = n === 5 ? '#b88aff' : '#5ad04a', d = n === 5 ? '#7a4ac8' : '#2f9a3a', f = S9.fruit, X = 24, B = 56, leaf = (x, y, a, r) => { c.save(); c.translate(x, y); c.rotate(a); el(c, r * .7, 0, r, r * .5, K); el(c, r * .7, 0, r - 2, r * .5 - 2, l); el(c, r * .6, -1, r * .5, 1, '#c8ff9a'); c.restore(); }; if (st === 0) { Q(c, X - 1, B - 9, 3, 9, d); leaf(X, B - 9, -.5, 7); leaf(X, B - 9, 3.64, 7); return; }
  const h = [0, 20, 30, 34][st]; Q(c, X - 3, B - h, 6, h, K); Q(c, X - 1, B - h, 3, h, d); const ball = (x, y, r, q = f) => { el(c, x, y, r, r, K); el(c, x, y, r - 2, r - 2, q); el(c, x - r * .3, y - r * .35, r * .3, r * .25, '#ffffff'); }, z = st > 1 ? (st === 3 ? 1 : .66) : 0;
  if (n === 0) { for (const a of [-2.3, -1.9, -1.57, -1.2, -.8]) leaf(X, B - 14 - st * 3, a, 8 + st * 2); if (z) { tri(c, [[X - 11 * z, B - 14], [X + 11 * z, B - 14], [X, B + 3]], K); tri(c, [[X - 8 * z, B - 13], [X + 8 * z, B - 13], [X, B]], f); Q(c, X - 5, B - 10, 6, 2, '#ffd0a0'); } }
  else if (n === 1) { leaf(X, B - 12, -.4, 10); leaf(X, B - 18, 3.5, 10); leaf(X, B - h, -1.2, 9); leaf(X, B - h, -2, 9); if (z) { ball(X - 9, B - 16, 9 * z); ball(X + 9, B - 22, 9 * z); ball(X, B - 33, 8 * z); } }
  else if (n === 2) { leaf(X, B - 10, -.4, 11); leaf(X, B - 15, 3.5, 11); if (z) { for (let k = 0; k < 10; k++) { const a = k * .628; el(c, X + Math.cos(a) * 11 * z, B - h + Math.sin(a) * 11 * z, 6 * z, 6 * z, K); } for (let k = 0; k < 10; k++) { const a = k * .628; el(c, X + Math.cos(a) * 11 * z, B - h + Math.sin(a) * 11 * z, 4 * z + 1, 4 * z + 1, k % 2 ? '#ffb81a' : f); } el(c, X, B - h, 8 * z, 8 * z, '#7a3a1a'); el(c, X - 2, B - h - 2, 3, 3, '#b8683a'); } else leaf(X, B - h, -1.57, 8); }
  else if (n === 3) { for (const a of [-.2, -.9, -1.57, -2.2, -2.9]) leaf(X, B - 14, a, 11); if (z) for (const [x, y] of [[-11, -10], [11, -10], [0, -20]]) { const r = 8 * z; tri(c, [[X + x - r - 2, B + y - 3], [X + x + r + 2, B + y - 3], [X + x, B + y + r + 5]], K); el(c, X + x, B + y - 2, r + 1, r * .7 + 1, K); tri(c, [[X + x - r + 1, B + y - 2], [X + x + r - 1, B + y - 2], [X + x, B + y + r + 1]], f); el(c, X + x, B + y - 2, r - 1, r * .7 - 1, f); el(c, X + x - 2, B + y, 1, 1, '#ffe8a0'); el(c, X + x + 2, B + y + 3, 1, 1, '#ffe8a0'); el(c, X + x, B + y - r * .7 - 2, 4, 2, l); } }
  else if (n === 4) { leaf(X - 4, B - 16, 3.4, 11); leaf(X + 4, B - 16, -.3, 11); leaf(X, B - h, -1.3, 9); if (z) { const r = 17 * z; el(c, X, B - 10, r + 2, r * .75 + 2, K); el(c, X, B - 10, r, r * .75, f); el(c, X, B - 10, r * .55, r * .75, '#ffa04a'); el(c, X, B - 10, r * .18, r * .75, '#e8640a'); el(c, X - r * .45, B - 15, 3, 2, '#fff0c0'); Q(c, X - 2, B - 14 - r * .75, 5, 6, K); Q(c, X - 1, B - 13 - r * .75, 3, 5, d); } }
  else { leaf(X, B - 10, -.5, 10); leaf(X, B - 18, 3.7, 10); leaf(X, B - h, -1, 9); leaf(X, B - h, -2.2, 9); if (z) { ball(X - 9, B - 24, 8 * z); ball(X + 9, B - 28, 8 * z, '#ffe95a'); ball(X, B - 40, 8 * z, '#ff9ae0'); } } });
SEEDS.forEach((s, i) => { s.icon = cropA(i, 3); s.icon.u = .36; });
function scene(g, W, H, S) {
  still('gg', c => { ART.sky(c, 0, 0, 720, 190, '#6ac8ff', '#d8f6ff', 12); el(c, 594, 54, 30, 30, '#fff4a0'); el(c, 594, 54, 24, 24, '#ffe14a'); for (let x = 0; x < 720; x += 3) { const h = 118 + Math.sin(x * .012 + 1) * 16; Q(c, x, h, 3, 90, '#8ad8a0'); Q(c, x, h, 3, 4, '#c0f4c0'); } for (let x = -10; x < 740; x += 46) { el(c, x, 160 + (x * 7) % 9, 34, 26, '#2f8a48'); el(c, x - 4, 154 + (x * 7) % 9, 26, 18, '#4ab85a'); el(c, x - 10, 148 + (x * 7) % 9, 10, 5, '#8ae07a'); }
    ART.sky(c, 0, 180, 720, 312, '#8ae06a', '#5ab84a', 8); for (let y = 186; y < 492; y += 34) for (let x = ((y / 34 | 0) % 2) * 60; x < 720; x += 120) Q(c, x, y, 60, 34, 'rgba(255,255,255,.07)'); for (let i = 0; i < 60; i++) { const x = (i * 157) % 716, y = 196 + (i * 89) % 286; ln(c, x, y, x - 3, y - 7, '#3a9a40', 2); ln(c, x + 3, y, x + 6, y - 6, '#3a9a40', 2); if (i % 5 === 0) { el(c, x + 20, y, 4, 4, ['#ffffff', '#ffd0e8', '#fff0a0'][i % 3]); el(c, x + 20, y, 1, 1, '#ffb02a'); } }
    Q(c, 0, 163, 720, 11, K); Q(c, 0, 165, 720, 6, '#fff8ec'); Q(c, 0, 183, 720, 11, K); Q(c, 0, 185, 720, 6, '#fff8ec'); for (let x = 6; x < 720; x += 36) { tri(c, [[x - 2, 156], [x + 7, 143], [x + 16, 156]], K); Q(c, x - 2, 155, 18, 46, K); tri(c, [[x + 1, 156], [x + 7, 148], [x + 13, 156]], '#ffffff'); Q(c, x + 1, 155, 12, 43, '#ffffff'); Q(c, x + 9, 156, 4, 42, '#d8d0e8'); } });
  [[20, 22], [110, 30], [200, 16]].forEach(([x, y], k) => cl9((x + PP.time * 4) % 290 - 24, y + 4, .9 + k * .15));
  for (let k = 0; k < 2; k++) { const u = PP.time * .5 + k * 3, bx = 120 + Math.cos(u) * 90, by = 90 + Math.sin(u * 2.3) * 26, wv = Math.abs(Math.sin(PP.time * 12 + k)); for (const s of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(bx + s * 2.4 * wv, by, .8 + 2.4 * wv, 3, 0, 0, 7); g.fill(); g.fillStyle = k ? '#ff9ae0' : '#ffd23f'; g.beginPath(); g.ellipse(bx + s * 2.4 * wv, by, .2 + 1.9 * wv, 2.2, 0, 0, 7); g.fill(); } PP.rect(bx - .5, by - 2.4, 1, 5, K); }
  if (IDLE.owned('bath')) { ART.shade(226, 83, 9, 2, .3); g.drawImage(ICON.bath, 218, 66); ART.puff(226, 66 + Math.sin(PP.time * 5), 1.3, '#d8f6ff'); }
  if (IDLE.owned('stall')) { ART.shade(10, 81, 9, 2, .3); g.drawImage(ICON.stall, 2, 64); }
  for (let i = 0; i < S.x.plots; i++) {
    const [x, y] = plotXY(i), p = S.x.p[i];
    g.drawImage(art('ggp', 138, 72, c => { Q(c, 4, 4, 130, 64, 'rgba(20,60,30,.35)'); Q(c, 0, 0, 132, 62, K); Q(c, 3, 3, 126, 56, '#d8904a'); Q(c, 3, 3, 126, 5, '#ffd098'); Q(c, 9, 10, 114, 44, K); Q(c, 11, 12, 110, 41, '#8a5434'); for (let r = 0; r < 3; r++) { Q(c, 11, 14 + r * 14, 110, 5, '#b07848'); Q(c, 11, 21 + r * 14, 110, 4, '#6a3c28'); } }), x - 2, y - 2, 46, 24);
    if (!p) { ART.puff(x + 20, y + 8.4, 7 + Math.sin(PP.time * 4 + i) * .7, 'rgba(255,255,255,.28)'); PP.text('+', x + 20.4, y + 5, { a: 'c', c: '#ffffff' }); continue; }
    const s = SEEDS[p.s], k = Math.min(1, p.t / s.t), ripe = k >= 1;
    if (ripe) ART.glow(x + 20, y - 1, 22, '#fff0a0', .55);
    for (let j = 0; j < 3; j++) { const cx = x + 8 + j * 12, sw = Math.sin(PP.time * 2 + j + i) * .06; ART.put(cropA(p.s, ripe ? 3 : k > .7 ? 2 : k > .3 ? 1 : 0), cx, y + 1 - (ripe ? Math.abs(Math.sin(PP.time * 4 + j)) * 1.2 : 0) , .3334, { rot: sw }); }
    if (ripe) { const u = (PP.time * .9 + i * .3) % 1; ART.star(x + 34 + Math.sin(u * 6), y - 8 - u * 6, 1, .5 * (1 - u) + .1); } else ART.bar(x + 1, y + 20, 38, 5, k, '#ffd92a');
  }
  if (IDLE.owned('gnome')) for (let i = 0; i < Math.min(4, IDLE.owned('gnome')); i++) { ART.shade(12 + i * 58, 164, 6, 1.4, .3); g.drawImage(ICON.gnome, 4 + i * 58, 148 - Math.abs(Math.sin(PP.time * 3 + i)) * .7); }
  if (IDLE.has('auto')) { const u = PP.time * 20 % 360, gx = 30 + (u < 180 ? u : 360 - u); ART.shade(gx, 122, 6, 1.6, .3); ART.kid(GAR, Math.floor(PP.time * 6) % 2, gx, 122, .9); }
  if (S.x.harv < 2) { const b = Math.sin(PP.time * 5) * 2; PP.box(52, 64 + b, 136, 14, '#fff', '#2b1d14'); PP.text('TAP A PLOT TO PLANT!', 120, 68 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'garden-grove', title: 'GARDEN GROVE', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#1f3a1a', barColor: '#4aa83a', panelColor: '#5a8a3a', rowColor: '#f2f7e6', iconBg: '#cfe0b0', goalIcon: ICON.show, upIcon: ICON.seed,
  intro: ['Tap an empty plot to plant.', 'When a crop is ripe, tap it', 'to harvest. Buy new seeds', 'in the SEEDS tab, and build', 'up your lovely garden!'],
  gens, ups, goals, tabs: [seedTab], state: { plots: 4, p: [], seeds: [1], cur: 0, harv: 0, pumpkin: 0, bean: 0 },
  pres: { name: 'Plant a new garden', btn: 'REPLANT', cur: 'golden seeds', icon: ICON.seed, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ harv: S.x.harv, pumpkin: S.x.pumpkin, bean: S.x.bean }),
  onReset: S => { S.x.p = []; },
  scene, tapScene: tap, update,
});

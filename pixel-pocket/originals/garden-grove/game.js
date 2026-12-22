/* Garden Grove - an original Pixel Pocket idle game */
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
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#1a2410'); PP.text('PLANTING: ' + SEEDS[S.x.cur].n.toUpperCase(), 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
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
function scene(g, W, H, S) {
  PP.rect(0, 0, W, 60, '#9fd3ff'); PP.rect(190, 10, 16, 16, '#ffd23f'); [[20, 14], [110, 22]].forEach(([x, y]) => { const cx = (x + PP.time * 4) % 280 - 30; PP.rect(cx, y, 24, 6, '#fff'); PP.rect(cx + 6, y - 4, 12, 6, '#fff'); });
  PP.rect(0, 46, W, 18, '#6fae4f'); for (let x = 0; x < W; x += 24) PP.rect(x, 40 + Math.sin(x) * 3, 26, 10, '#6fae4f');
  PP.rect(0, 60, W, H - 60, '#7cc36b'); for (let i = 0; i < 40; i++) PP.rect((i * 53) % W, 64 + (i * 29) % 96, 1, 2, '#5aa04a');
  /* fence */
  for (let x = 2; x < W; x += 12) PP.rect(x, 52, 3, 12, '#fff4dc'); PP.rect(0, 55, W, 2, '#fff4dc'); PP.rect(0, 60, W, 2, '#fff4dc');
  /* decorations from buildings */
  if (IDLE.owned('gnome')) for (let i = 0; i < Math.min(4, IDLE.owned('gnome')); i++) g.drawImage(ICON.gnome, 4 + i * 58, 148);
  if (IDLE.owned('bath')) g.drawImage(ICON.bath, 218, 66);
  if (IDLE.owned('stall')) g.drawImage(ICON.stall, 2, 64);
  /* plots */
  for (let i = 0; i < S.x.plots; i++) {
    const [x, y] = plotXY(i), p = S.x.p[i];
    PP.rect(x, y, 40, 18, '#8a5a2b'); for (let r = 0; r < 3; r++) PP.rect(x + 2, y + 3 + r * 5, 36, 2, '#6a4220');
    if (!p) { if (Math.floor(PP.time * 2 + i) % 2) PP.text('+', x + 20, y + 5, { a: 'c', c: '#fff4dc' }); continue; }
    const s = SEEDS[p.s], k = Math.min(1, p.t / s.t), ripe = k >= 1;
    for (let j = 0; j < 3; j++) { const cx = x + 8 + j * 12, h = 2 + Math.floor(k * 10); PP.rect(cx, y + 6 - h, 2, h, s.top); if (k > .3) { PP.rect(cx - 2, y + 6 - h, 6, 2, s.top); } if (k > .7) PP.rect(cx - 2, y + 2 - h + (ripe ? Math.sin(PP.time * 4 + j) : 0), 6, 5, s.fruit); }
    if (ripe) { if (Math.floor(PP.time * 3) % 2) PP.rect(x + 36, y - 14, 2, 2, '#fff'); } else { PP.rect(x + 2, y + 20, 36, 3, '#5e3a17'); PP.rect(x + 2, y + 20, 36 * k, 3, '#ffd23f'); }
  }
  if (IDLE.has('auto')) { const gx = 30 + (PP.time * 20 % 180); PP.rect(gx, 114, 6, 6, '#f2c7a1'); PP.rect(gx - 1, 112, 8, 3, '#ffd23f'); PP.rect(gx - 1, 120, 8, 7, '#3f7ad9'); }
  if (S.x.harv < 2) { const b = Math.sin(PP.time * 5) * 2; PP.box(52, 64 + b, 136, 14, '#fff', '#2b1d14'); PP.text('TAP A PLOT TO PLANT!', 120, 68 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'garden-grove', title: 'GARDEN GROVE', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#1f3a1a', barColor: '#3f6a2a', panelColor: '#5a8a3a', rowColor: '#f2f7e6', iconBg: '#cfe0b0', goalIcon: ICON.show, upIcon: ICON.seed,
  intro: ['Tap an empty plot to plant.', 'When a crop is ripe, tap it', 'to harvest. Buy new seeds', 'in the SEEDS tab, and build', 'up your lovely garden!'],
  gens, ups, goals, tabs: [seedTab], state: { plots: 4, p: [], seeds: [1], cur: 0, harv: 0, pumpkin: 0, bean: 0 },
  pres: { name: 'Plant a new garden', btn: 'REPLANT', cur: 'golden seeds', icon: ICON.seed, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ harv: S.x.harv, pumpkin: S.x.pumpkin, bean: S.x.bean }),
  onReset: S => { S.x.p = []; },
  scene, tapScene: tap, update,
});

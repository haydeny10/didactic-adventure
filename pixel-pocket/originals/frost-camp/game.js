/* Frost Camp - an original Pixel Pocket idle survival game */
const pal = { k: '#0e1a2a', w: '#fff', y: '#ffd23f', o: '#ff9a3c', r: '#d9534f', b: '#8a5a2b', B: '#5e3a17', g: '#9e9e9e', G: '#616161', c: '#7fe3ff', C: '#2f8fbf', e: '#5fd35f', E: '#2e8a3a', s: '#dfe9f3', S: '#b8c8da', p: '#c98cff', n: '#f2c7a1' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  heat: S8(['...o....', '..ooo...', '.oyoyo..', '.oyyyo..', 'ooyyyoo.', '.oyyyo..', '..ooo...', '........']),
  axe: S8(['..ggg...', '.gggb...', '.gg.b...', '....b...', '....b...', '....b...', '....b...', '........']),
  tent: S8(['...r....', '..rrr...', '.rrrrr..', '.rrkrr..', 'rrrkrrr.', 'rrrkrrr.', 'ssssssss', '........']),
  stove: S8(['..g.....', '..g.....', 'gggggg..', 'gooooog.', 'goyyyog.', 'gggggg..', 'g....g..', '........']),
  igloo: S8(['........', '..ssss..', '.sSssSs.', 'sssSssss', 'sSsssSss', 'sss..sss', 'sss..sss', 'ssssssss']),
  sled: S8(['........', '..bbbb..', '.bbbbbb.', 'gggggggg', 'g......g', '.ww.ww..', 'wwwwwwww', '........']),
  hall: S8(['...bb...', '..bbbb..', '.bbbbbb.', 'bbbbbbbb', '.byybyb.', '.bbbbbb.', '.bbBBbb.', 'ssssssss']),
  forge: S8(['.gggggg.', 'g.oooo.g', 'g.oyyo.g', 'gggggggg', '.g.gg.g.', '.gggggg.', '.g....g.', '........']),
  geo: S8(['..w..w..', '.w.ww.w.', '..cccc..', '.cccccc.', 'cCcCcCcc', '.cccccc.', 'ssssssss', '........']),
  tower: S8(['...y....', '..yyy...', '...g....', '..ggg...', '..gyg...', '..ggg...', '.ggggg..', 'ssssssss']),
  aurora: S8(['e.c.p...', '.ec.p.e.', 'e.cp.ec.', '.e.pce..', '..e.c...', '........', '........', '........']),
  fish: S8(['........', '..cccc.c', '.cccccc.', 'cwkcccc.', '.cccccc.', '..cccc.c', '........', '........']),
  lodge: S8(['...B....', '..BBB...', '.BBBBB..', 'BBbbbBB.', '.bbbbb..', '.bbkbb..', '.bbkbb..', 'ssssssss']),
  green: S8(['.cccccc.', 'cEcEcEcc', 'cecececc', 'cEcEcEcc', 'cccccccc', '.gggggg.', '........', '........']),
  hare: S8(['.w.w....', '.w.w....', '.wwww...', 'wkwwwww.', '.wwwwww.', '..wwwww.', '..w..w..', '........']),
  person: S8(['..rrr...', '.rnnnr..', '..nkn...', '.rrrrr..', 'rrrrrrr.', '.rrrrr..', '.b...b..', '........']),
};
const gens = [
  ['axe', 'Wood Chopper', 15, .3, ICON.axe], ['tent', 'Fur Tent', 110, 1.6, ICON.tent], ['stove', 'Iron Stove', 1200, 9, ICON.stove], ['igloo', 'Snow Igloo', 13000, 50, ICON.igloo], ['sled', 'Dog Sled', 140000, 270, ICON.sled],
  ['hall', 'Great Hall', 1.5e6, 1450, ICON.hall], ['forge', 'Ice Forge', 2e7, 7900, ICON.forge], ['geo', 'Hot Spring', 3.3e8, 44000, ICON.geo], ['tower', 'Heat Tower', 5.1e9, 260000, ICON.tower], ['aur', 'Aurora Dome', 7.5e10, 1.6e6, ICON.aurora]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ups = [];
const UN = { axe: ['Sharp Blades', 'Two Hands', 'Saw Mill'], tent: ['Thick Furs', 'Double Walls', 'Tent Village'], stove: ['Coal Bins', 'Chimneys', 'Stove Rows'], igloo: ['Ice Bricks', 'Snow Domes', 'Igloo Town'], sled: ['Husky Pups', 'Long Sleds', 'Racing Teams'], hall: ['Long Tables', 'Story Fire', 'Feast Nights'], forge: ['Frost Steel', 'Big Bellows', 'Glacier Anvil'], geo: ['Warm Pools', 'Steam Pipes', 'Spring Spa'], tower: ['Copper Coils', 'Heat Beams', 'Sun Lamps'], aur: ['Sky Glass', 'Star Lights', 'Northern Glow'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Warm Mittens', 50, 2], ['Wool Hat', 600, 2], ['Bear Coat', 8000, 2], ['Fire Heart', 120000, 3], ['Sun Spirit', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Chopping x' + x, tap: x, cost: c, icon: ICON.axe, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Clan Spirit', 5e4, 1.1], ['North Legends', 5e6, 1.15], ['Ice Kingdom', 5e8, 1.2], ['Polar Empire', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All warmth +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.heat, req: S => S.tot > c / 5 }));
/* food & survivors */
const FOOD = [{ id: 'hole', n: 'Fishing Hole', c: 60, f: .4, i: ICON.fish }, { id: 'lodge', n: 'Hunting Lodge', c: 4000, f: 4, i: ICON.lodge }, { id: 'green', n: 'Greenhouse', c: 3e5, f: 40, i: ICON.green }, { id: 'farm', n: 'Seal Farm', c: 3e7, f: 400, i: ICON.fish }];
const fOwned = (S, id) => S.x.fb[id] || 0, fCost = (S, f) => f.c * Math.pow(1.2, fOwned(S, f.id));
const foodRate = S => FOOD.reduce((a, f) => a + f.f * fOwned(S, f.id), 0);
const eatRate = S => S.x.pop * .15;
const shelterCost = S => 500 * Math.pow(8, S.x.shelter);
const STORM_EVERY = 150, STORM_LEN = 30;
const inStorm = S => S.x.wt % STORM_EVERY > STORM_EVERY - STORM_LEN;
const stormMult = S => inStorm(S) ? Math.min(1, .25 + S.x.shelter * .15) : 1;
const campTab = {
  n: 'CAMP', badge: S => S.x.food < 5 && S.x.pop > 1,
  f: () => {
    const S = IDLE.S(), Y = IDLE.PANEL_Y, net = foodRate(S) - eatRate(S); PP.rect(0, Y, 240, 14, '#0e1a2a');
    PP.text('PEOPLE ' + Math.floor(S.x.pop) + '  FOOD ' + PP.fmt(S.x.food) + ' (' + (net >= 0 ? '+' : '') + net.toFixed(1) + '/S)', 6, Y + 4, { c: net < 0 ? '#ff8a7a' : '#7fe3ff' });
    const rows = FOOD.map(f => { const c = fCost(S, f); return { icon: f.i, title: f.n + '  ' + fOwned(S, f.id), sub: '+' + f.f + ' food / sec each', btn: PP.fmt(c), dis: S.c < c, act: () => { if (IDLE.spend(c)) { S.x.fb[f.id] = fOwned(S, f.id) + 1; PP.sfx('power'); } } }; });
    rows.unshift({ icon: ICON.igloo, title: 'Storm Shelter  LV ' + S.x.shelter, sub: 'Storm speed: ' + Math.round(Math.min(1, .25 + S.x.shelter * .15) * 100) + '%', btn: S.x.shelter >= 5 ? 'MAX' : PP.fmt(shelterCost(S)), dis: S.c < shelterCost(S) || S.x.shelter >= 5, act: () => { const c = shelterCost(S); if (S.x.shelter < 5 && IDLE.spend(c)) { S.x.shelter++; PP.sfx('power'); } } });
    rows.unshift({ icon: ICON.person, title: 'Survivors: ' + Math.floor(S.x.pop), sub: 'Each one: +5% warmth.', sub2: S.x.food > 0 ? 'Well fed: more will come!' : 'Hungry! People will leave.', sub2c: S.x.food > 0 ? '#3f7a35' : '#c0392b' });
    IDLE.list('camp', rows, 15);
  }
};
const goals = [
  { t: 'Chop wood 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Dig a fishing hole', test: S => fOwned(S, 'hole') >= 1, r: 80 },
  { t: 'Have 5 survivors', test: S => S.x.pop >= 5, r: 300 },
  { t: 'Catch a snow hare', test: S => S.x.hares >= 1, r: 600 },
  { t: 'Live through a blizzard', test: S => S.x.storms >= 1, r: 1500 },
  { t: 'Build a storm shelter', test: S => S.x.shelter >= 1, r: 3000 },
  { t: 'Have 20 survivors', test: S => S.x.pop >= 20, r: 20000 },
  { t: 'Build a hunting lodge', test: S => fOwned(S, 'lodge') >= 1, r: 40000 },
  { t: 'Live through 5 blizzards', test: S => S.x.storms >= 5, r: 3e5 },
  { t: 'Have 60 survivors', test: S => S.x.pop >= 60, r: 5e6 },
  { t: 'Find new lands', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Have 150 survivors', test: S => S.x.pop >= 150, r: 1e10 },
];
let hare = null, hareT = 25, flakes = [...Array(60)].map(() => ({ x: PP.rnd(240), y: PP.rnd(164), v: PP.rnd(10, 20) }));
const MUS_G = PP.genSong('frost-camp', true);
function update(dt, S) { PP.playSong(MUS_G);
  const was = inStorm(S); S.x.wt += dt; if (!was && inStorm(S)) { IDLE.toast('BLIZZARD! Hold on!', '#7fe3ff'); PP.sfx('boom'); } if (was && !inStorm(S)) { S.x.storms++; IDLE.toast('The storm has passed', '#ffd23f'); }
  S.x.food = Math.max(0, S.x.food + (foodRate(S) - eatRate(S)) * dt);
  const cap = 3 + IDLE.owned('tent') * 2 + IDLE.owned('igloo') * 4 + IDLE.owned('hall') * 10 + IDLE.owned('geo') * 20 + IDLE.owned('aur') * 40;
  if (S.x.food > 0 && S.x.pop < cap && !inStorm(S)) S.x.pop = Math.min(cap, S.x.pop + dt * .08 * (1 + S.x.pop * .05));
  if (S.x.food <= 0 && S.x.pop > 2) S.x.pop = Math.max(2, S.x.pop - dt * .05);
  hareT -= dt; if (!hare && hareT <= 0) hare = { x: -10, y: PP.rnd(120, 150), v: PP.rnd(35, 50) }; if (hare) { hare.x += hare.v * dt; if (hare.x > 250) { hare = null; hareT = PP.rnd(30, 60); } }
  const storm = inStorm(S); flakes.forEach(f => { f.y += f.v * dt * (storm ? 3 : 1); f.x -= (storm ? 60 : 6) * dt; if (f.y > 164) f.y = 0; if (f.x < 0) f.x = 240; });
}
function tap(x, y, S) {
  if (hare && Math.hypot(x - hare.x, y - hare.y) < 14) { S.x.hares++; S.x.food += 20 + foodRate(S) * 30; const v = Math.max(IDLE.rate() * 30, IDLE.tapValue() * 15); IDLE.earn(v, hare.x, hare.y + 20); PP.sfx('win'); IDLE.toast('Snow hare! Food and warmth', '#ffd23f'); hare = null; hareT = PP.rnd(30, 60); return; }
  IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('hit'); PP.burst(60, 26 + 130, 6, ['#8a5a2b', '#dfe9f3'], 40);
}
function scene(g, W, H, S) {
  const storm = inStorm(S);
  PP.rect(0, 0, W, H, storm ? '#5a6a7a' : '#1a2a4a'); if (!storm) { for (let i = 0; i < 4; i++) { g.globalAlpha = .25; PP.rect(0, 14 + i * 6 + Math.sin(PP.time + i) * 3, W, 4, ['#5fd35f', '#7fe3ff', '#c98cff', '#5fd35f'][i]); } g.globalAlpha = 1; }
  PP.rect(0, 60, W, 30, '#8aa0b8'); for (let x = 0; x < W; x += 40) { PP.rect(x, 46, 40, 20, '#9cb2c8'); PP.rect(x + 10, 36, 20, 12, '#b8c8da'); PP.rect(x + 16, 32, 8, 6, '#fff'); }
  PP.rect(0, 90, W, H - 90, '#dfe9f3'); for (let i = 0; i < 20; i++) PP.rect((i * 59) % W, 96 + (i * 23) % 60, 6, 1, '#b8c8da');
  /* camp */
  const tents = Math.min(4, IDLE.owned('tent')); for (let i = 0; i < tents; i++) { const tx = 130 + i * 26; PP.rect(tx, 100, 20, 14, '#d9534f'); PP.rect(tx + 4, 94, 12, 6, '#d9534f'); PP.rect(tx + 8, 106, 4, 8, '#5e3a17'); }
  if (IDLE.owned('igloo')) { PP.rect(170, 124, 30, 14, '#fff'); PP.rect(174, 118, 22, 6, '#fff'); PP.rect(182, 130, 6, 8, '#2f3f5a'); }
  if (IDLE.owned('hall')) { PP.rect(10, 92, 40, 20, '#8a5a2b'); PP.rect(6, 86, 48, 7, '#5e3a17'); PP.rect(26, 102, 8, 10, '#ffd23f'); }
  if (fOwned(S, 'hole')) { PP.rect(204, 146, 20, 6, '#2f8fbf'); PP.rect(206, 140, 1, 8, '#8a5a2b'); }
  if (fOwned(S, 'green')) { PP.rect(60, 92, 26, 16, 'rgba(127,227,255,.5)'); for (let i = 0; i < 4; i++) PP.rect(63 + i * 6, 100, 3, 6, '#5fd35f'); }
  /* fire & woodpile */
  PP.rect(46, 140, 30, 8, '#8a5a2b'); PP.rect(48, 134, 26, 6, '#5e3a17'); PP.rect(50, 128, 22, 6, '#8a5a2b');
  const fl = Math.sin(PP.time * 10); PP.rect(104, 136, 16, 4, '#5e3a17'); PP.rect(106, 128 + fl, 12, 8, '#ff9a3c'); PP.rect(109, 122 + fl, 6, 8, '#ffd23f');
  /* people */
  const shown = Math.min(10, Math.floor(S.x.pop)); for (let i = 0; i < shown; i++) { const a = i / shown * 6.28 + PP.time * .05, px = 112 + Math.cos(a) * 26, py = 136 + Math.sin(a) * 10; PP.rect(px - 2, py - 10, 5, 5, '#f2c7a1'); PP.rect(px - 3, py - 11, 7, 2, ['#d9534f', '#3f7ad9', '#5fd35f', '#ff9a3c'][i % 4]); PP.rect(px - 3, py - 5, 7, 7, ['#8a5a2b', '#5e3a17', '#616161'][i % 3]); }
  if (hare) { const h = Math.abs(Math.sin(PP.time * 10)) * 4; g.drawImage(ICON.hare, hare.x - 8, hare.y - 14 - h); }
  flakes.forEach(f => PP.rect(f.x, f.y, storm ? 2 : 1, 1, '#fff'));
  if (storm) { g.globalAlpha = .25; PP.rect(0, 0, W, H, '#fff'); g.globalAlpha = 1; }
  /* hud */
  const cyc = S.x.wt % STORM_EVERY; PP.box(4, 4, 104, 22, '#0e1a2a', '#000');
  PP.text(storm ? 'BLIZZARD ' + Math.ceil(STORM_EVERY - cyc) + 'S' : 'STORM IN ' + Math.ceil(STORM_EVERY - STORM_LEN - cyc) + 'S', 56, 7, { a: 'c', c: storm ? '#7fe3ff' : '#dfe9f3' });
  PP.text('PEOPLE ' + Math.floor(S.x.pop) + ' FOOD ' + PP.fmt(S.x.food), 56, 16, { a: 'c', c: S.x.food > 0 ? '#ffd23f' : '#ff8a7a' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(130, 60 + b, 100, 14, '#fff', '#2b1d14'); PP.text('TAP TO CHOP!', 180, 64 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'frost-camp', title: 'FROST CAMP', cur: 'warmth', curIcon: ICON.heat, color: '#ffd23f', bg: '#0e1a2a', barColor: '#1a3050', panelColor: '#2a4a6a', rowColor: '#eef4fa', iconBg: '#c0d0e0', goalIcon: ICON.aurora, upIcon: ICON.axe,
  intro: ['Tap to chop wood and keep', 'the camp warm. In the CAMP', 'tab, build food so more', 'survivors join you, and a', 'shelter for the blizzards!'],
  gens, ups, goals, tabs: [campTab], state: { food: 20, pop: 2, fb: {}, shelter: 0, wt: 0, storms: 0, hares: 0 },
  mult: S => (1 + Math.floor(S.x.pop) * .05) * stormMult(S),
  pres: { name: 'Find new lands', btn: 'TREK', cur: 'aurora shards', icon: ICON.aurora, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ storms: S.x.storms, hares: S.x.hares }),
  scene, tapScene: tap, update,
});

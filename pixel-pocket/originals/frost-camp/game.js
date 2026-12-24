/* Frost Camp - an original Pixel Pocket idle survival game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
    const S = IDLE.S(), Y = IDLE.PANEL_Y, net = foodRate(S) - eatRate(S); PP.rect(0, Y, 240, 14, '#24285c');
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
const FOLK = [['#ff5a5a', '#5a9aff'], ['#5a9aff', '#ffd23f'], ['#5ac86a', '#ff8a5a'], ['#ffb02a', '#7a5ae0'], ['#b07af0', '#5ad0c0']].map(([c, hc], i) => ({ c, s: ['#f8d0a8', '#d9a074', '#8d5a3b'][i % 3], h: '#5a3420', p: '#4a4a7a', t: 'cap', hc }));
function scene(g, W, H, S) {
  const storm = inStorm(S);
  still('fc' + (storm ? 1 : 0), c => { const v = storm ? (q, a = .45) => ART.mix(q, '#8a9ab8', a) : q => q; if (storm) ART.sky(c, 0, 0, 720, 290, '#5a6a94', '#a8b8d4', 10); else ART.sky(c, 0, 0, 720, 290, '#1a1a5a', '#5a6ac8', 14); if (!storm) for (let k = 0; k < 50; k++) Q(c, (k * 137) % 720, (k * 61) % 170, k % 4 ? 2 : 3, k % 4 ? 2 : 3, '#ffffff');
    const pk = (x, y, w, f, l, s) => { tri(c, [[x - w - 5, 286], [x, y - 6], [x + w + 5, 286]], K); tri(c, [[x - w, 286], [x, y], [x + w, 286]], v(f)); tri(c, [[x - w, 286], [x, y], [x - w * .15, 286]], v(l)); const t = .36; tri(c, [[x, y], [x + w * t, y + (286 - y) * t], [x + w * .16, y + (286 - y) * .26], [x, y + (286 - y) * .4], [x - w * .18, y + (286 - y) * .27], [x - w * t, y + (286 - y) * t]], v(s)); }; pk(90, 120, 130, '#5a6ab0', '#7a8ad0', '#ffffff'); pk(330, 92, 150, '#5464a8', '#7484cc', '#ffffff'); pk(600, 110, 150, '#5a6ab0', '#7a8ad0', '#ffffff'); pk(210, 170, 90, '#6a7ac4', '#8a9ae0', '#ffffff'); pk(470, 160, 100, '#6a7ac4', '#8a9ae0', '#ffffff');
    for (let x = 0; x < 720; x += 34) { const h = 40 + (x * 7) % 24, y = 290; tri(c, [[x - 6, y], [x + 14, y - h - 6], [x + 34, y]], K); tri(c, [[x - 2, y], [x + 14, y - h], [x + 30, y]], v('#2a6a7a')); tri(c, [[x + 6, y - h * .45], [x + 14, y - h], [x + 22, y - h * .45]], '#ffffff'); }
    ART.sky(c, 0, 276, 720, 216, v('#ffffff', .2), v('#b8d0f4', .2), 9); for (let k = 0; k < 26; k++) { const x = (k * 171) % 700, y = 296 + (k * 67) % 186; el(c, x, y, 30, 5, v('#ffffff', .15)); el(c, x + 4, y + 4, 26, 3, v('#a0bcec', .2)); } });
  if (!storm) for (let i = 0; i < 4; i++) { const q = ['#5ff0a0', '#7ff0ff', '#d09aff', '#5ff0a0'][i]; for (let x = 0; x < W; x += 4) { const y = 12 + i * 7 + Math.sin(PP.time * .8 + i + x * .04) * 5, h = 12 + Math.sin(x * .09 + PP.time + i * 2) * 5; g.globalAlpha = .16; PP.rect(x, y, 4, h, q); g.globalAlpha = .28; PP.rect(x, y + h - 3, 4, 3, q); } } g.globalAlpha = 1;
  if (IDLE.owned('hall')) g.drawImage(art('fch', 174, 123, c => { Q(c, 18, 52, 138, 71, K); for (let y = 0; y < 5; y++) { Q(c, 21, 55 + y * 14, 132, 12, '#d8904a'); Q(c, 21, 55 + y * 14, 132, 3, '#ffc88a'); Q(c, 21, 65 + y * 14, 132, 2, '#a8602c'); } tri(c, [[0, 62], [87, 8], [174, 62]], K); tri(c, [[10, 57], [87, 13], [164, 57]], '#ffffff'); tri(c, [[42, 57], [87, 32], [132, 57]], '#a8602c'); Q(c, 70, 78, 34, 45, K); Q(c, 73, 81, 28, 42, '#ffd05a'); for (const x of [32, 118]) { Q(c, x, 76, 24, 22, K); Q(c, x + 3, 79, 18, 16, '#ffe88a'); } }), 1, 73, 58, 41);
  if (fOwned(S, 'green')) g.drawImage(art('fcg', 99, 72, c => { c.beginPath(); c.fillStyle = K; c.arc(49, 50, 47, Math.PI, 0); c.fill(); Q(c, 2, 48, 94, 24, K); c.beginPath(); c.fillStyle = '#b8f4ff'; c.arc(49, 50, 42, Math.PI, 0); c.fill(); Q(c, 7, 48, 84, 21, '#b8f4ff'); for (const x of [18, 36, 56, 74]) { el(c, x, 54, 9, 11, '#3a9a4a'); el(c, x - 2, 50, 6, 6, '#7ae05a'); el(c, x + 3, 56, 3, 3, '#ff6a5a'); } Q(c, 7, 64, 84, 5, '#8a5434'); for (const x of [32, 64]) Q(c, x, 12, 3, 56, '#ffffff'); Q(c, 7, 38, 84, 3, '#ffffff'); }), 60, 86, 33, 24);
  const tents = Math.min(4, IDLE.owned('tent')); for (let i = 0; i < tents; i++) { const tx = 140 + i * 26; ART.shade(tx, 116, 13, 2, .22); g.drawImage(art('fct' + i, 84, 72, c => { const f = ['#ff5a5a', '#5a9aff', '#ffb02a', '#5ac86a'][i]; tri(c, [[0, 70], [42, 4], [84, 70]], K); tri(c, [[6, 67], [42, 11], [78, 67]], f); tri(c, [[6, 67], [42, 11], [32, 67]], ART.mix(f, '#ffffff', .4)); tri(c, [[28, 67], [42, 30], [56, 67]], K); tri(c, [[32, 67], [42, 38], [52, 67]], '#ffd88a'); tri(c, [[30, 28], [42, 9], [54, 28], [42, 23]], '#ffffff'); }), tx - 14, 92, 28, 24); }
  if (IDLE.owned('igloo')) { ART.shade(200, 137, 20, 2.4, .22); g.drawImage(art('fci', 120, 75, c => { c.beginPath(); c.fillStyle = K; c.arc(56, 70, 52, Math.PI, 0); c.fill(); c.beginPath(); c.fillStyle = '#eaf6ff'; c.arc(56, 70, 48, Math.PI, 0); c.fill(); c.strokeStyle = '#a8c8ec'; c.lineWidth = 3; for (const r of [18, 34]) { c.beginPath(); c.arc(56, 70, r + 4, Math.PI, 0); c.stroke(); } for (let k = 1; k < 7; k++) { const a = Math.PI + k * .45; ln(c, 56 + Math.cos(a) * 38, 70 + Math.sin(a) * 38, 56 + Math.cos(a) * 48, 70 + Math.sin(a) * 48, '#a8c8ec', 3); } el(c, 34, 36, 12, 6, '#ffffff'); c.beginPath(); c.fillStyle = K; c.arc(88, 70, 25, Math.PI, 0); c.fill(); c.beginPath(); c.fillStyle = '#d0e8ff'; c.arc(88, 70, 21, Math.PI, 0); c.fill(); c.beginPath(); c.fillStyle = K; c.arc(90, 70, 14, Math.PI, 0); c.fill(); c.beginPath(); c.fillStyle = '#ffc05a'; c.arc(90, 70, 10, Math.PI, 0); c.fill(); }), 182, 113, 40, 25); }
  if (fOwned(S, 'hole')) { for (const [o, q] of [[2, '#ffffff'], [0, '#2a6ac8'], [-2, '#5ab0f0']]) { g.fillStyle = q; g.beginPath(); g.ellipse(214, 152 - (o < 0 ? 1 : 0), 13 + o, 5 + o * .6, 0, 0, 7); g.fill(); } ln(g, 224, 150, 213, 138, K, 3); ln(g, 224, 150, 213, 138, '#d8904a', 1.6); ln(g, 213, 138, 213, 151, '#ffffff', .8); ART.puff(213, 151 + Math.sin(PP.time * 3), 1.4, '#ff5a5a'); }
  { for (const [x, y] of [[48, 146], [57, 146], [66, 146], [75, 146], [52.5, 139], [61.5, 139], [70.5, 139], [57, 132], [66, 132]]) { ART.puff(x, y, 5.2, K); ART.puff(x, y, 4.2, '#a8602c'); ART.puff(x, y, 3.2, '#ffd098'); ART.puff(x, y, 1.6, '#d8904a'); } g.save(); g.translate(36, 146); PP.rect(-7, -3, 14, 8, K); PP.rect(-6, -2, 12, 6, '#a8602c'); PP.rect(-6, -2, 12, 2, '#ffd098'); g.rotate(-.5 + Math.sin(PP.time * 2) * .04); PP.rect(-1.6, -19, 3.4, 18, K); PP.rect(-.8, -19, 1.8, 17, '#d8904a'); tri(g, [[-7, -12], [-7, -22], [3, -20], [3, -14]], K); tri(g, [[-5.8, -13.6], [-5.8, -20.4], [2, -19], [2, -15]], '#d8e0f8'); g.restore(); }
  ART.glow(112, 134, 58, '#ffa03a', (storm ? .5 : .8) + Math.sin(PP.time * 9) * .05);
  const FL = () => { for (const [a, b] of [[-9, .25], [9, -.25]]) { g.save(); g.translate(112, 140); g.rotate(b); PP.rect(-11, -2, 22, 5, K); PP.rect(-10, -1.2, 20, 3.4, '#a8602c'); PP.rect(-10, -1.2, 20, 1, '#ffc08a'); g.restore(); } ART.flame(106, 140, 1.1, PP.time * .7); ART.flame(118, 140, 1.1, PP.time * .7 + 2); ART.flame(112, 141, 1.7, PP.time * .7 + 1); };
  const shown = Math.min(10, Math.floor(S.x.pop)), ps = [[139, FL]]; for (let i = 0; i < shown; i++) { const a = i / shown * 6.28 + PP.time * .05, px = 112 + Math.cos(a) * 28, py = 139 + Math.sin(a) * 12; ps.push([py, () => { ART.shade(px, py + 1, 5, 1.3, .2); ART.kid(FOLK[i % 5], Math.sin(PP.time * 2 + i * 1.7) > .85 ? 2 : Math.floor(PP.time * 3 + i) % 2, px, py + 1, .78); }]); } ps.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());
  if (hare) { const h = Math.abs(Math.sin(PP.time * 10)) * 5; ART.shade(hare.x, hare.y + 1, 6, 1.4, .25); g.drawImage(ICON.hare, hare.x - 8, hare.y - 14 - h); }
  flakes.forEach(f => { if (storm) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + 6, f.y - 2.4); g.stroke(); } else ART.puff(f.x, f.y, .7 + (f.v % 3) * .25, '#ffffff'); });
  if (storm) { g.globalAlpha = .2; PP.rect(0, 0, W, H, '#ffffff'); g.globalAlpha = 1; }
  /* hud */
  const cyc = S.x.wt % STORM_EVERY; PP.box(4, 4, 118, 22, '#24285c', K, '#7a8ad8');
  PP.text(storm ? 'BLIZZARD ' + Math.ceil(STORM_EVERY - cyc) : 'STORM IN ' + Math.ceil(STORM_EVERY - STORM_LEN - cyc), 63, 7, { a: 'c', c: storm ? '#7fe3ff' : '#dfe9f3' });
  PP.text('PEOPLE ' + Math.floor(S.x.pop) + ' FOOD ' + PP.fmt(S.x.food), 63, 16, { a: 'c', c: S.x.food > 0 ? '#ffd23f' : '#ff8a7a' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(130, 60 + b, 100, 14, '#fff', '#2b1d14'); PP.text('TAP TO CHOP!', 180, 64 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'frost-camp', title: 'FROST CAMP', cur: 'warmth', curIcon: ICON.heat, color: '#ffd23f', bg: '#0e1a2a', barColor: '#3a6ac8', panelColor: '#4a7ac8', rowColor: '#eef4fa', iconBg: '#c0d0e0', goalIcon: ICON.aurora, upIcon: ICON.axe,
  intro: ['Tap to chop wood and keep', 'the camp warm. In the CAMP', 'tab, build food so more', 'survivors join you, and a', 'shelter for the blizzards!'],
  gens, ups, goals, tabs: [campTab], state: { food: 20, pop: 2, fb: {}, shelter: 0, wt: 0, storms: 0, hares: 0 },
  mult: S => (1 + Math.floor(S.x.pop) * .05) * stormMult(S),
  pres: { name: 'Find new lands', btn: 'TREK', cur: 'aurora shards', icon: ICON.aurora, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ storms: S.x.storms, hares: S.x.hares }),
  offline: (S, secs) => IDLE.rate() / stormMult(S) * (1 - STORM_LEN / STORM_EVERY * (1 - Math.min(1, .25 + S.x.shelter * .15))) * secs, /* storms come and go while you are away */
  scene, tapScene: tap, update,
});

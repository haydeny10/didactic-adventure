/* Orbit Colony - an original Pixel Pocket idle game */
const pal = { k: '#0b0d1e', w: '#fff', y: '#ffd23f', g: '#9e9e9e', G: '#616161', r: '#e0603a', R: '#a03a1e', c: '#7fe3ff', C: '#2f8fbf', e: '#5fd35f', o: '#ff9a3c', b: '#3f7ad9', p: '#c98cff', s: '#cfd8dc', d: '#2a2a3a' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  coin: S8(['..cccc..', '.cwcccc.', 'cwccccCc', 'cccccCCc', 'cccCcCCc', 'ccCCCCCc', '.cCCCCc.', '..cccc..']),
  rover: S8(['......g.', '.....g..', '.gggggg.', 'gyyggggg', 'gggggggg', '.kk..kk.', 'kgk.kgk.', '.k...k..']),
  oxy: S8(['..cccc..', '.c.ee.c.', 'c.eeee.c', 'c..ee..c', 'c.eeee.c', '.c....c.', 'gggggggg', '........']),
  drill: S8(['...g....', '..ggg...', '..gyg...', '..ggg...', '.ggggg..', '..ggg...', '...g....', 'rrrrrrrr']),
  dome: S8(['..cccc..', '.c....c.', 'c..ww..c', 'c.wyyw.c', 'c.wyyw.c', 'cccccccc', 'gggggggg', '........']),
  pad: S8(['...w....', '..www...', '..wrw...', '..www...', '.wwwww..', '..o.o...', 'gggggggg', 'gggggggg']),
  lab: S8(['.gggggg.', 'gccccccg', 'gcwcwccg', 'gccccccg', 'gggggggg', 'g.gggg.g', 'g.g..g.g', '........']),
  elev: S8(['...g....', '...g....', '..ggg...', '...g....', '...g....', '..ggg...', '...g....', '.ggggg..']),
  catcher: S8(['g......g', '.g....g.', '..gggg..', '..g..g..', '..gGGg..', '..gggg..', '.g....g.', 'g......g']),
  ring: S8(['..cccc..', '.c....c.', 'c.wwww.c', 'c.wyyw.c', 'c.wwww.c', '.c....c.', '..cccc..', '........']),
  gate: S8(['.pppppp.', 'p......p', 'p.cccc.p', 'p.cwwc.p', 'p.cccc.p', 'p......p', '.pppppp.', '........']),
  solar: S8(['bbbbbbb.', 'bcbcbcb.', 'bbbbbbb.', 'bcbcbcb.', 'bbbbbbb.', '...g....', '..ggg...', '........']),
  fusion: S8(['.gggggg.', 'g.pppp.g', 'g.pwwp.g', 'g.pwwp.g', 'g.pppp.g', '.gggggg.', '..g..g..', '........']),
  dyson: S8(['y.y.y.y.', '.yyyyy..', 'y.ooo.y.', '.yoyoy..', 'y.ooo.y.', '.yyyyy..', 'y.y.y.y.', '........']),
  star: S8(['...w....', '...y....', 'wyyyyyw.', '..yyy...', '..yyy...', '.y...y..', '........', '........']),
  ship: S8(['...w....', '..wcw...', '..www...', '.wwwww..', 'wwwwwww.', 'r.o.o.r.', '..o.o...', '........']),
  bolt: S8(['....yy..', '...yy...', '..yy....', '.yyyyy..', '...yy...', '..yy....', '.yy.....', '........']),
};
const gens = [
  { id: 'rover', name: 'Rover', cost: 15, rate: .3, icon: ICON.rover, pw: 0 },
  { id: 'oxy', name: 'Oxygen Farm', cost: 110, rate: 1.6, icon: ICON.oxy, pw: 1 },
  { id: 'drill', name: 'Ore Drill', cost: 1200, rate: 9, icon: ICON.drill, pw: 2 },
  { id: 'dome', name: 'Habitat Dome', cost: 13000, rate: 50, icon: ICON.dome, pw: 5 },
  { id: 'pad', name: 'Shuttle Pad', cost: 140000, rate: 270, icon: ICON.pad, pw: 12 },
  { id: 'lab', name: 'Research Lab', cost: 1.5e6, rate: 1450, icon: ICON.lab, pw: 30 },
  { id: 'elev', name: 'Space Elevator', cost: 2e7, rate: 7900, icon: ICON.elev, pw: 75 },
  { id: 'catcher', name: 'Asteroid Catcher', cost: 3.3e8, rate: 44000, icon: ICON.catcher, pw: 180 },
  { id: 'ring', name: 'Ring City', cost: 5.1e9, rate: 260000, icon: ICON.ring, pw: 450 },
  { id: 'gate', name: 'Warp Gate', cost: 7.5e10, rate: 1.6e6, icon: ICON.gate, pw: 1100 },
];
gens.forEach(g => g.desc = g.pw ? 'Uses ' + g.pw + ' power' : 'Needs no power');
const POWER = [{ id: 'solar', n: 'Solar Panel', c: 80, p: 5, i: ICON.solar }, { id: 'fusion', n: 'Fusion Cell', c: 8000, p: 60, i: ICON.fusion }, { id: 'dyson', n: 'Dyson Strip', c: 8e5, p: 900, i: ICON.dyson }, { id: 'startap', n: 'Star Tap', c: 8e7, p: 15000, i: ICON.star }];
const pOwned = (S, id) => S.x.pw[id] || 0;
const pCost = (S, p) => p.c * Math.pow(1.18, pOwned(S, p.id));
const supply = S => POWER.reduce((a, p) => a + p.p * pOwned(S, p.id), 0) * (1 + (S.x.grid || 0) * .25);
const demand = () => gens.reduce((a, g) => a + g.pw * IDLE.owned(g.id), 0);
const eff = S => { const d = demand(); return d <= 0 ? 1 : Math.min(1, supply(S) / d); };
const ups = [];
const UN = { rover: ['Big Tyres', 'Dust Filters', 'Auto Pilot'], oxy: ['Moss Walls', 'Algae Tanks', 'Tree Domes'], drill: ['Diamond Tips', 'Deep Bores', 'Laser Cutters'], dome: ['Comfy Pods', 'Garden Rings', 'Sky Parks'], pad: ['Fast Fuel', 'Twin Pads', 'Reusable Rockets'], lab: ['Super Chips', 'Quantum Desks', 'Robot Helpers'], elev: ['Carbon Cables', 'Fast Lifts', 'Sky Hooks'], catcher: ['Big Nets', 'Gravity Lassos', 'Comet Farms'], ring: ['Spin Gravity', 'Neon Streets', 'Star Views'], gate: ['Warp Coils', 'Wormhole Maps', 'Galaxy Links'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Rocket Boost', 50, 2], ['Cargo Bay', 600, 2], ['Mega Thrusters', 8000, 2], ['Ion Drive', 120000, 3], ['Hyper Launch', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Supply rockets x' + x, tap: x, cost: c, icon: ICON.ship, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Smart Grid', 3000, 'Power supply +25%'], ['Super Grid', 3e5, 'Power supply +25%'], ['Hyper Grid', 3e7, 'Power supply +25%']].forEach(([n, c, d], i) => ups.push({ id: 'grid' + i, name: n, desc: d, cost: c, icon: ICON.bolt, req: S => pOwned(S, 'solar') >= [5, 20, 40][i], on: S => S.x.grid = (S.x.grid || 0) + 1 }));
[['Moon Fame', 5e4, 1.1], ['Star Trade', 5e6, 1.15], ['Galaxy News', 5e8, 1.2], ['Space Legends', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All credits +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.star, req: S => S.tot > c / 5 }));
const powerTab = {
  n: 'POWER', badge: S => eff(S) < 1,
  f: () => {
    const S = IDLE.S(), Y = IDLE.PANEL_Y, e = eff(S); PP.rect(0, Y, 240, 14, '#151a33');
    PP.text('POWER ' + PP.fmt(supply(S)) + '/' + PP.fmt(demand()), 6, Y + 4, { c: e < 1 ? '#ff7a5a' : '#5fd35f' }); PP.text(Math.round(e * 100) + '%', 234, Y + 4, { a: 'r', c: e < 1 ? '#ff7a5a' : '#5fd35f' });
    const rows = POWER.map(p => { const c = pCost(S, p); return { icon: p.i, title: p.n + '  ' + pOwned(S, p.id), sub: '+' + PP.fmt(p.p) + ' power each', btn: PP.fmt(c), dis: S.c < c, act: () => { if (IDLE.spend(c)) { S.x.pw[p.id] = pOwned(S, p.id) + 1; PP.sfx('power'); } } }; });
    rows.push({ icon: ICON.bolt, title: e < 1 ? 'LOW POWER!' : 'Grid is happy', sub: e < 1 ? 'Colony works at ' + Math.round(e * 100) + '% speed.' : 'Every building runs at', sub2: e < 1 ? 'Build more power!' : 'full speed.', sub2c: e < 1 ? '#c0392b' : '#3f7a35' });
    IDLE.list('power', rows, 15);
  }
};
const goals = [
  { t: 'Launch 15 supply rockets', test: S => S.taps >= 15, r: 30 },
  { t: 'Have 5 rovers', test: S => IDLE.owned('rover') >= 5, r: 100 },
  { t: 'Build a solar panel', test: S => pOwned(S, 'solar') >= 1, r: 150 },
  { t: 'Build an oxygen farm', test: S => IDLE.owned('oxy') >= 1, r: 300 },
  { t: 'Catch a meteor', test: S => S.x.met >= 1, r: 1000 },
  { t: 'Build a habitat dome', test: S => IDLE.owned('dome') >= 1, r: 10000 },
  { t: 'Build a fusion cell', test: S => pOwned(S, 'fusion') >= 1, r: 20000 },
  { t: 'Make 1K credits per second', test: S => IDLE.rate() >= 1000, r: 2e5 },
  { t: 'Catch 10 meteors', test: S => S.x.met >= 10, r: 1e6 },
  { t: 'Build a space elevator', test: S => IDLE.owned('elev') >= 1, r: 1e8 },
  { t: 'Send a colony ship', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Open the warp gate', test: S => IDLE.owned('gate') >= 1, r: 1e11 },
];
let rockets = [], meteor = null, metT = 40, stars = [...Array(50)].map(() => [PP.rnd(240), PP.rnd(90), Math.random()]);
const MUS_G = PP.genSong('orbit-colony', true);
function update(dt, S) { PP.playSong(MUS_G);
  rockets.forEach(r => { r.v += 90 * dt; r.y -= r.v * dt; }); rockets = rockets.filter(r => r.y > -20);
  metT -= dt; if (!meteor && metT <= 0) meteor = { x: 250, y: PP.rnd(10, 60), vx: -PP.rnd(30, 45), vy: PP.rnd(4, 10) };
  if (meteor) { meteor.x += meteor.vx * dt; meteor.y += meteor.vy * dt; if (meteor.x < -20) { meteor = null; metT = PP.rnd(45, 90); } }
}
function tap(x, y, S) {
  if (meteor && Math.hypot(x - meteor.x, y - meteor.y) < 14) { const v = Math.max(IDLE.rate() * 60, IDLE.tapValue() * 25); IDLE.earn(v, meteor.x, meteor.y + 20); S.x.met++; PP.sfx('boom'); PP.burst(meteor.x, meteor.y + 26, 26, ['#ff9a3c', '#ffd23f', '#fff'], 90); IDLE.toast('Meteor caught! +' + PP.fmt(v), '#ffd23f'); meteor = null; metT = PP.rnd(45, 90); return; }
  IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('shoot'); if (rockets.length < 8) rockets.push({ x: 40 + PP.rnd(-3, 3), y: 120, v: 10 });
}
function scene(g, W, H, S) {
  PP.rect(0, 0, W, H, '#0b0d1e'); stars.forEach(([x, y, t]) => PP.rect(x, y, 1, 1, Math.sin(PP.time * 2 + t * 9) > 0 ? '#fff' : '#6a6a9a'));
  PP.rect(170, 14, 40, 40, '#3f7ad9'); PP.rect(166, 20, 48, 28, '#3f7ad9'); PP.rect(176, 20, 14, 10, '#5fd35f'); PP.rect(190, 36, 12, 8, '#5fd35f'); PP.rect(172, 14, 30, 4, '#fff');
  if (IDLE.owned('ring')) { PP.rect(150, 32, 90, 2, '#cfd8dc'); }
  /* ground */
  PP.rect(0, 120, W, H - 120, '#a03a1e'); for (let x = 0; x < W; x += 26) PP.rect(x, 116 + Math.sin(x * .3) * 3, 30, 8, '#b84a26'); for (let i = 0; i < 20; i++) PP.rect((i * 47) % W, 130 + (i * 23) % 30, 4, 2, '#7a2a14');
  /* buildings lined up */
  const items = [['solar', 0], ['oxy', 1], ['dome', 1], ['drill', 1], ['lab', 1], ['pad', 1]]; let x = 60;
  if (pOwned(S, 'solar')) for (let i = 0; i < Math.min(4, pOwned(S, 'solar')); i++) { PP.rect(4 + i * 12, 130, 10, 6, '#3f7ad9'); PP.rect(8 + i * 12, 136, 2, 4, '#9e9e9e'); }
  if (IDLE.owned('dome')) { PP.rect(70, 96, 40, 24, 'rgba(127,227,255,.35)'); PP.rect(76, 90, 28, 6, 'rgba(127,227,255,.35)'); PP.rect(80, 104, 8, 16, '#cfd8dc'); PP.rect(92, 100, 10, 20, '#cfd8dc'); PP.rect(82, 108, 2, 2, '#ffd23f'); PP.rect(95, 104, 2, 2, '#ffd23f'); }
  if (IDLE.owned('oxy')) { PP.rect(116, 104, 22, 16, '#cfd8dc'); PP.rect(118, 106, 18, 8, '#5fd35f'); }
  if (IDLE.owned('drill')) { PP.rect(146, 90, 4, 30, '#9e9e9e'); PP.rect(142, 90, 12, 4, '#9e9e9e'); PP.rect(146, 116 + Math.floor(PP.time * 8) % 2, 4, 4, '#ffd23f'); }
  if (IDLE.owned('lab')) { PP.rect(160, 102, 30, 18, '#cfd8dc'); PP.rect(164, 106, 22, 4, '#7fe3ff'); PP.rect(172, 94, 2, 8, '#9e9e9e'); PP.rect(170, 92, 6, 2, '#ff9a3c'); }
  if (IDLE.owned('elev')) { PP.rect(214, 0, 2, 120, '#9e9e9e'); const ey = 120 - (PP.time * 20 % 120); PP.rect(211, ey, 8, 6, '#ffd23f'); }
  /* rover */
  if (IDLE.owned('rover')) { const rx = 60 + Math.sin(PP.time * .4) * 50; PP.rect(rx, 138, 14, 6, '#cfd8dc'); PP.rect(rx + 2, 134, 6, 4, '#7fe3ff'); PP.rect(rx + 1, 144, 3, 3, '#333'); PP.rect(rx + 10, 144, 3, 3, '#333'); }
  /* launch pad */
  PP.rect(28, 118, 26, 4, '#9e9e9e'); PP.rect(30, 98, 2, 20, '#616161');
  rockets.forEach(r => { PP.rect(r.x - 2, r.y - 12, 5, 12, '#fff'); PP.rect(r.x - 1, r.y - 15, 3, 3, '#e0603a'); PP.rect(r.x - 3, r.y - 3, 7, 3, '#e0603a'); PP.rect(r.x - 1, r.y, 3, 3 + Math.random() * 4, '#ffd23f'); });
  if (meteor) { for (let i = 1; i < 6; i++) PP.rect(meteor.x - meteor.vx * i * .05, meteor.y - meteor.vy * i * .05, 6 - i, 6 - i, i < 3 ? '#ff9a3c' : '#a03a1e'); PP.rect(meteor.x - 4, meteor.y - 4, 8, 8, '#8a6a5a'); PP.rect(meteor.x - 2, meteor.y - 2, 3, 3, '#b0907a'); }
  const e = eff(S); PP.box(4, 4, 92, 20, '#151a33', '#000'); PP.text('POWER ' + Math.round(e * 100) + '%', 50, 7, { a: 'c', c: e < 1 ? '#ff7a5a' : '#5fd35f' }); PP.rect(8, 16, 84, 4, '#333'); PP.rect(8, 16, 84 * e, 4, e < 1 ? '#ff7a5a' : '#5fd35f');
  if (e < 1 && Math.floor(PP.time * 2) % 2) PP.text('BUILD POWER!', 50, 28, { a: 'c', c: '#ff7a5a', sh: '#000' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(60, 66 + b, 120, 14, '#fff', '#2b1d14'); PP.text('TAP TO LAUNCH!', 120, 70 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'orbit-colony', title: 'ORBIT COLONY', cur: 'credits', curIcon: ICON.coin, color: '#7fe3ff', bg: '#0b0d1e', barColor: '#151a33', panelColor: '#2a3050', rowColor: '#e6ecf5', iconBg: '#b8c4d8', goalIcon: ICON.star, upIcon: ICON.ship,
  intro: ['Tap to launch supply rockets.', 'Build up the colony, but', 'watch the POWER tab: if your', 'buildings use more power', 'than you make, all slows down!'],
  gens, ups, goals, tabs: [powerTab], state: { pw: {}, grid: 0, met: 0 },
  genMult: (g, S) => g.pw ? eff(S) : 1,
  pres: { name: 'Send a colony ship', btn: 'LAUNCH', cur: 'new worlds', icon: ICON.ship, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ met: S.x.met }),
  scene, tapScene: tap, update,
});

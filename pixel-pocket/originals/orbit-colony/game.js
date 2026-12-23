/* Orbit Colony - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
    const S = IDLE.S(), Y = IDLE.PANEL_Y, e = eff(S); PP.rect(0, Y, 240, 14, '#24285c');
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
  still('oc', c => { ART.sky(c, 0, 0, 720, 366, '#12124a', '#8a4a8a', 16); el(c, 180, 130, 190, 60, 'rgba(160,90,220,.18)'); el(c, 430, 220, 240, 60, 'rgba(255,120,140,.14)'); for (let k = 0; k < 40; k++) Q(c, (k * 137) % 720, (k * 61) % 280, 2, 2, 'rgba(255,255,255,.6)');
    for (let x = 0; x < 720; x += 3) { const h = 306 + Math.sin(x * .017) * 20 + Math.abs(Math.sin(x * .041)) * -18; Q(c, x, h, 3, 90, '#a8486a'); Q(c, x, h, 3, 4, '#e0788a'); } ART.sky(c, 0, 344, 720, 148, '#ff8a5a', '#c84a3a', 8); for (let x = 0; x < 720; x += 3) { const h = 346 + Math.sin(x * .03) * 5; Q(c, x, h - 3, 3, 5, K); Q(c, x, h, 3, 5, '#ffc08a'); } for (const [x, y, r] of [[90, 470, 34], [330, 452, 40], [560, 474, 44], [676, 410, 24], [210, 404, 20], [470, 402, 22]]) { el(c, x, y, r, r * .32, '#a83a34'); el(c, x, y + 3, r - 5, r * .22, '#d8604a'); el(c, x, y - r * .28, r * .8, 2, '#ffc08a'); } for (let k = 0; k < 24; k++) { const x = (k * 171) % 710, y = 366 + (k * 53) % 118; el(c, x, y, 5, 4, '#8a2e30'); el(c, x - 1, y - 1, 4, 2, '#ffa07a'); } });
  stars.forEach(([x, y, t]) => ART.twinkle(x, y, .3 + t * .3, PP.time + t * 9)); ART.glow(190, 34, 40, '#7ac8ff', .5);
  ART.put(art('oce', 150, 150, c => { el(c, 75, 75, 66, 66, K); c.save(); c.beginPath(); c.arc(75, 75, 62, 0, 7); c.clip(); Q(c, 0, 0, 150, 150, '#3f9af0'); el(c, 54, 50, 30, 20, '#5ad05a'); el(c, 40, 66, 16, 18, '#5ad05a'); el(c, 98, 92, 24, 22, '#5ad05a'); el(c, 104, 82, 12, 6, '#a0f07a'); el(c, 50, 42, 16, 6, '#a0f07a'); el(c, 75, 12, 36, 10, '#ffffff'); el(c, 75, 138, 32, 10, '#ffffff'); el(c, 90, 58, 26, 5, 'rgba(255,255,255,.8)'); el(c, 40, 104, 24, 5, 'rgba(255,255,255,.8)'); c.fillStyle = 'rgba(20,16,80,.4)'; c.beginPath(); c.arc(75, 75, 64, 0, 7); c.arc(56, 56, 72, 0, 7, true); c.fill(); c.restore(); el(c, 48, 36, 9, 5, 'rgba(255,255,255,.7)'); }), 190, 34, .3334);
  if (IDLE.owned('ring')) for (const [q, w] of [[K, 5], ['#c8d4f8', 3], ['#ffffff', 1]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.ellipse(190, 35, 36, 8, -.2, -.35, Math.PI + .35); g.stroke(); }
  if (IDLE.owned('elev')) { PP.rect(213, 0, 5, 118, K); PP.rect(214, 0, 3, 118, '#a8b4dc'); PP.rect(214, 0, 1, 118, '#ffffff'); const ey = 112 - (PP.time * 20 % 124); PP.rect(208, ey - 1, 15, 11, K); PP.rect(209, ey, 13, 9, '#ffc92a'); PP.rect(209, ey, 13, 2, '#fff4b0'); PP.rect(211, ey + 3, 9, 3.4, '#7ff0ff'); PP.rect(206, 113, 19, 8, K); PP.rect(207, 114, 17, 6, '#7a84b8'); }
  if (IDLE.owned('dome')) { ART.shade(92, 121, 26, 3, .3); g.drawImage(art('ocd', 150, 96, c => { Q(c, 18, 38, 30, 56, K); Q(c, 21, 41, 24, 53, '#ffffff'); Q(c, 54, 22, 34, 72, K); Q(c, 57, 25, 28, 69, '#e8ecfa'); Q(c, 94, 46, 32, 48, K); Q(c, 97, 49, 26, 45, '#ffffff'); for (const [x, y] of [[27, 50], [27, 66], [64, 34], [64, 52], [64, 70], [104, 60], [104, 76]]) { Q(c, x, y, 13, 10, K); Q(c, x + 2, y + 2, 9, 6, '#ffe27a'); } c.fillStyle = 'rgba(140,235,255,.38)'; c.beginPath(); c.arc(75, 92, 70, Math.PI, 0); c.fill(); c.strokeStyle = K; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#d0f8ff'; c.lineWidth = 2; c.beginPath(); c.arc(75, 92, 66, Math.PI, 0); c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(75, 92, 56, 3.5, 4.2); c.stroke(); Q(c, 0, 88, 150, 8, K); Q(c, 3, 90, 144, 4, '#a8b4dc'); }), 67, 90, 50, 32); }
  if (IDLE.owned('oxy')) { ART.shade(130, 121, 13, 2, .3); for (const x of [121, 131]) { PP.rect(x - 1, 101, 11, 20, K); PP.rect(x, 102, 9, 18, '#ffffff'); PP.rect(x, 102, 3, 18, '#c8d4f8'); PP.rect(x + 2, 105, 5, 9, K); PP.rect(x + 2.7, 105.7, 3.6, 7.6, '#6af07a'); PP.rect(x + 2.7, 105.7, 3.6, 2 + Math.sin(PP.time * 3 + x) * 1.4, '#d0ffd8'); } }
  if (IDLE.owned('drill')) { const j = Math.abs(Math.sin(PP.time * 9)) * 2; for (const s of [-1, 1]) { ln(g, 150, 92, 150 + s * 7, 121, K, 4); ln(g, 150, 92, 150 + s * 7, 121, '#ffb02a', 2); } PP.rect(143, 88, 14, 7, K); PP.rect(144, 89, 12, 5, '#ffd23f'); PP.rect(148.4, 95, 3.4, 20 + j, K); PP.rect(149.2, 95, 1.8, 19 + j, '#c8d0ea'); tri(g, [[146.6, 114 + j], [153.4, 114 + j], [150, 122 + j]], K); }
  if (IDLE.owned('lab')) { ART.shade(178, 121, 18, 2, .3); PP.rect(161, 102, 34, 19, K); PP.rect(162, 103, 32, 17, '#ffffff'); PP.rect(162, 103, 32, 3, '#d0d8f4'); PP.rect(162, 116, 32, 4, '#ff7a5a'); for (const x of [165, 175, 185]) { PP.rect(x, 108, 7, 6, K); PP.rect(x + .8, 108.8, 5.4, 4.4, '#7ff0ff'); } PP.rect(176, 92, 2, 10, K); g.save(); g.translate(177, 92); g.rotate(Math.sin(PP.time * .6) * .5 - .5); g.fillStyle = K; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI); g.fill(); g.fillStyle = '#ffb02a'; g.beginPath(); g.arc(0, .6, 5.6, 0, Math.PI); g.fill(); g.restore(); }
  if (pOwned(S, 'solar')) for (let i = 0; i < Math.min(4, pOwned(S, 'solar')); i++) { const x = 5 + i * 15; PP.rect(x + 5, 137, 3, 8, K); tri(g, [[x + 2, 128], [x + 14, 128], [x + 12, 139], [x - 1, 139]], K); tri(g, [[x + 2.8, 129], [x + 12.8, 129], [x + 11.2, 138], [x + .4, 138]], '#3f7af0'); ln(g, x + 7, 129, x + 5.6, 138, '#a0d0ff', .8); ln(g, x + 2, 133.4, x + 12, 133.4, '#a0d0ff', .8); const u = (PP.time * .5 + i * .2) % 1; if (u < .3) ART.puff(x + 3 + u * 26, 131, 1, '#ffffff'); }
  if (IDLE.owned('rover')) { const rx = 84 + Math.sin(PP.time * .4) * 50, fl9 = Math.cos(PP.time * .4) < 0; ART.shade(rx, 151, 13, 2, .35); ART.put(art('ocr', 90, 66, c => { Q(c, 60, 6, 4, 24, K); el(c, 62, 6, 5, 5, K); el(c, 62, 6, 3, 3, '#ff5a5a'); Q(c, 8, 26, 70, 22, K); Q(c, 11, 29, 64, 16, '#ffffff'); Q(c, 11, 39, 64, 6, '#ff8a4a'); el(c, 34, 24, 19, 15, K); el(c, 34, 24, 16, 12, '#7ff0ff'); el(c, 28, 19, 5, 3, '#ffffff'); for (const x of [16, 43, 70]) { el(c, x, 52, 12, 12, K); el(c, x, 52, 6, 6, '#a8b4dc'); el(c, x, 52, 2, 2, K); } }), rx, 141 - Math.abs(Math.sin(PP.time * 9)) * .5, .3334, { flip: fl9 }); }
  PP.rect(24, 116, 34, 8, K); PP.rect(25, 117, 32, 6, '#8a94c4'); PP.rect(25, 117, 32, 1.6, '#d8e0ff'); for (let k = 0; k < 4; k++) tri(g, [[27 + k * 8, 123], [31 + k * 8, 123], [33 + k * 8, 119.6], [29 + k * 8, 119.6]], '#ffd23f'); PP.rect(27, 92, 5, 25, K); PP.rect(28, 92, 3, 25, '#ff7a5a'); for (let y = 94; y < 116; y += 6) PP.rect(28, y, 3, 1.6, '#ffffff'); PP.rect(31, 98, 6, 2.4, K);
  rockets.forEach(r => { for (let k = 0; k < 4; k++) ART.puff(r.x + .5 + Math.sin(PP.time * 30 + k) * 1.4, r.y + 7 + k * 4, 2.4 + k * .8, 'rgba(255,255,255,' + (.6 - k * .14) + ')'); ART.flame && g.save(); g.translate(r.x + .5, r.y + 1); g.scale(1, -1); ART.flame(0, 0, .55, PP.time); g.restore(); ART.put(art('ock', 42, 66, c => { tri(c, [[2, 62], [12, 36], [30, 36], [40, 62]], K); tri(c, [[7, 58], [13, 42], [29, 42], [35, 58]], '#ff5a5a'); el(c, 21, 34, 14, 32, K); el(c, 21, 34, 10, 28, '#ffffff'); Q(c, 7, 57, 28, 9, '#00000000'); c.save(); c.beginPath(); c.rect(0, 0, 42, 20); c.clip(); el(c, 21, 34, 10, 28, '#ff5a5a'); c.restore(); el(c, 21, 30, 7, 7, K); el(c, 21, 30, 5, 5, '#7ff0ff'); }), r.x + .5, r.y - 8, .3334); });
  if (meteor) { const a = Math.atan2(meteor.vy, meteor.vx); ART.glow(meteor.x, meteor.y, 22, '#ffa03a', .8); for (let i = 8; i > 0; i--) ART.puff(meteor.x - Math.cos(a) * i * 3.6 + Math.sin(PP.time * 20 + i) * .8, meteor.y - Math.sin(a) * i * 3.6, 5.4 - i * .55, i < 3 ? '#ffe95a' : i < 6 ? '#ff9a3c' : '#ff5a4a'); ART.put(art('ocm', 48, 48, c => { el(c, 24, 24, 21, 20, K); el(c, 24, 24, 17, 16, '#c88a7a'); el(c, 18, 17, 7, 5, '#f0c0a8'); el(c, 30, 28, 5, 4, '#8a5060'); el(c, 17, 30, 4, 3, '#8a5060'); }), meteor.x, meteor.y, .3334, { rot: PP.time * 4 }); }
  const e = eff(S); PP.box(4, 4, 92, 20, '#24285c', K, '#7a8ad8'); PP.text('POWER ' + Math.round(e * 100) + '%', 50, 7, { a: 'c', c: e < 1 ? '#ff7a5a' : '#5fd35f' }); ART.bar(8, 15.4, 84, 6, e, e < 1 ? '#ff7a5a' : '#5fd35f');
  if (e < 1 && Math.floor(PP.time * 2) % 2) PP.text('BUILD POWER!', 50, 28, { a: 'c', c: '#ff7a5a', sh: K });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(60, 66 + b, 120, 14, '#fff', '#2b1d14'); PP.text('TAP TO LAUNCH!', 120, 70 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'orbit-colony', title: 'ORBIT COLONY', cur: 'credits', curIcon: ICON.coin, color: '#7fe3ff', bg: '#0b0d1e', barColor: '#3a4ab8', panelColor: '#4a5ac0', rowColor: '#e6ecf5', iconBg: '#b8c4d8', goalIcon: ICON.star, upIcon: ICON.ship,
  intro: ['Tap to launch supply rockets.', 'Build up the colony, but', 'watch the POWER tab: if your', 'buildings use more power', 'than you make, all slows down!'],
  gens, ups, goals, tabs: [powerTab], state: { pw: {}, grid: 0, met: 0 },
  genMult: (g, S) => g.pw ? eff(S) : 1,
  pres: { name: 'Send a colony ship', btn: 'LAUNCH', cur: 'new worlds', icon: ICON.ship, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ met: S.x.met }),
  scene, tapScene: tap, update,
});

/* Last Light - an original Pixel Pocket idle survival game */
const pal = { k: '#07080f', w: '#fff', y: '#ffd23f', o: '#ff9a3c', r: '#e0503a', b: '#8a5a2b', B: '#5e3a17', g: '#9e9e9e', G: '#4a4a5a', e: '#5fd35f', E: '#2e6a3a', c: '#7fe3ff', p: '#c98cff', s: '#2a2a3a', n: '#e8e0d0' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  light: S8(['...y....', '..yyy...', '.yywyy..', 'yywwwyy.', '.yywyy..', '..yyy...', '...y....', '........']),
  axe: S8(['..ggg...', '.gggb...', '.gg.b...', '....b...', '....b...', '....b...', '....b...', '........']),
  lantern: S8(['...g....', '..ggg...', '.g.y.g..', '.gyoyg..', '.g.y.g..', '..ggg...', '........', '........']),
  torch: S8(['...o....', '..oyo...', '..yry...', '...b....', '...b....', '...b....', '...b....', '..bbb...']),
  tower: S8(['.bbbbbb.', '.b.yy.b.', '.bbbbbb.', '..b..b..', '..bbbb..', '..b..b..', '..bbbb..', '.b....b.']),
  ring: S8(['.g.oo.g.', 'g.oyyo.g', '.oywwyo.', 'g.oyyo.g', '.g.oo.g.', 'gggggggg', '........', '........']),
  glow: S8(['.c...p..', 'ccc.ppp.', '.c.e.p..', '..eEe...', '.eEeEe..', '..eEe...', '...E....', '........']),
  firefly: S8(['........', '..w.w...', '...y....', '..yyy...', '...y....', '........', '........', '........']),
  beacon: S8(['..yyy...', '.yywyy..', '..yyy...', '...g....', '..ggg...', '..g.g...', '.ggggg..', '........']),
  sunstone: S8(['..oooo..', '.oyyyyo.', 'oyywwyyo', 'oywwwwyo', 'oyywwyyo', '.oyyyyo.', '..oooo..', '........']),
  moon: S8(['..nnn...', '.nn.....', 'nn......', 'nn......', 'nn......', '.nn.....', '..nnn...', '........']),
  log: S8(['........', '........', '.bbbbbb.', 'bnBbbbbb', 'bBnbbbbb', '.bbbbbb.', '........', '........']),
};
const gens = [
  ['axe', 'Woodcutter', 15, .3, ICON.axe], ['lantern', 'Lantern', 110, 1.6, ICON.lantern], ['torch', 'Torch Post', 1200, 9, ICON.torch], ['tower', 'Watchtower', 13000, 50, ICON.tower], ['ring', 'Bonfire Ring', 140000, 270, ICON.ring],
  ['glow', 'Glow Garden', 1.5e6, 1450, ICON.glow], ['firefly', 'Firefly Nest', 2e7, 7900, ICON.firefly], ['beacon', 'Hill Beacon', 3.3e8, 44000, ICON.beacon], ['sun', 'Sun Shrine', 5.1e9, 260000, ICON.sunstone], ['dawn', 'Dawn Engine', 7.5e10, 1.6e6, ICON.light]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
gens[0].desc = 'Also adds wood to the fire';
const ups = [];
const UN = { axe: ['Sharp Axes', 'Log Sleds', 'Lumber Camp'], lantern: ['Oil Lamps', 'Glass Shades', 'Lantern Rows'], torch: ['Pitch Tar', 'Iron Holders', 'Torch Lines'], tower: ['Sentries', 'Signal Fires', 'Tall Towers'], ring: ['Stone Circles', 'Big Logs', 'Fire Songs'], glow: ['Glow Moss', 'Shine Shrooms', 'Light Flowers'], firefly: ['Sweet Nectar', 'Firefly Swarms', 'Queen Fly'], beacon: ['Mirror Plates', 'Hill Paths', 'Beacon Chain'], sun: ['Sun Glyphs', 'Gold Mirrors', 'Noon Prayer'], dawn: ['Gears of Morning', 'Sunrise Coils', 'Endless Day'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Dry Kindling', 50, 2], ['Oak Logs', 600, 2], ['Pine Resin', 8000, 2], ['Dragon Wood', 120000, 3], ['Star Coal', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Stoking the fire x' + x, tap: x, cost: c, icon: ICON.log, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Big Fire Pit', 900, 'Fire burns 30% slower'], ['Stone Hearth', 90000, 'Fire burns 30% slower'], ['Eternal Coals', 9e6, 'Fire burns 30% slower']].forEach(([n, c, d], i) => ups.push({ id: 'pit' + i, name: n, desc: d, cost: c, icon: ICON.ring, req: S => S.x.nights >= i }));
[['Brave Hearts', 5e4, 1.1], ['Campfire Tales', 5e6, 1.15], ['Light Keepers', 5e8, 1.2], ['Sun Children', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All light +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.light, req: S => S.tot > c / 5 }));
const NIGHT = 120;
const burn = () => .9 * Math.pow(.7, ['pit0', 'pit1', 'pit2'].filter(IDLE.has).length);
const fireMult = S => S.x.fuel <= 0 ? .1 : .5 + S.x.fuel / 200;
const goals = [
  { t: 'Stoke the fire 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Hire 3 woodcutters', test: S => IDLE.owned('axe') >= 3, r: 80 },
  { t: 'Banish a shadow', test: S => S.x.banished >= 1, r: 150 },
  { t: 'Survive the first night', test: S => S.x.nights >= 1, r: 500 },
  { t: 'Build a torch post', test: S => IDLE.owned('torch') >= 1, r: 2000 },
  { t: 'Banish 25 shadows', test: S => S.x.banished >= 25, r: 8000 },
  { t: 'Survive 5 nights', test: S => S.x.nights >= 5, r: 40000 },
  { t: 'Build a bonfire ring', test: S => IDLE.owned('ring') >= 1, r: 2e5 },
  { t: 'Make 5K light per second', test: S => IDLE.rate() >= 5000, r: 2e6 },
  { t: 'Survive 15 nights', test: S => S.x.nights >= 15, r: 2e7 },
  { t: 'Light a new fire', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Build the dawn engine', test: S => IDLE.owned('dawn') >= 1, r: 1e11 },
];
let shadows = [], spawnT = 6, sparks = [];
const FX = 120, FY = 112;
const MUS_G = PP.genSong('last-light', true);
function update(dt, S) { PP.playSong(MUS_G);
  const auto = IDLE.owned('axe') * .25 * (IDLE.has('axe0') ? 2 : 1);
  S.x.fuel = PP.clamp(S.x.fuel - burn() * dt + auto * dt, 0, 100);
  S.x.nt += dt; if (S.x.nt >= NIGHT) { S.x.nt = 0; S.x.nights++; IDLE.toast('Dawn! You survived night ' + S.x.nights, '#ffd23f'); PP.sfx('win'); shadows = []; }
  const night = S.x.nt / NIGHT, rad = 30 + S.x.fuel * .6 + Math.min(40, IDLE.owned('lantern') + IDLE.owned('torch') * 2);
  spawnT -= dt * (.6 + night * 1.6); if (spawnT <= 0 && shadows.length < 12) { spawnT = PP.rnd(2, 5); const a = PP.rnd(Math.PI * 2); shadows.push({ x: FX + Math.cos(a) * 160, y: FY + Math.sin(a) * 90, sp: PP.rnd(8, 16) + S.x.nights * .3, w: PP.rnd(6.28) }); }
  shadows.forEach(s => { const dx = FX - s.x, dy = FY - s.y, d = Math.hypot(dx, dy), slow = d < rad ? .35 : 1; s.x += dx / d * s.sp * slow * dt + Math.sin(PP.time * 3 + s.w) * .3; s.y += dy / d * s.sp * slow * dt; if (d < 14) { s.dead = 1; S.x.fuel = Math.max(0, S.x.fuel - 15); IDLE.toast('A shadow ate your fire!', '#c98cff'); PP.sfx('hit'); PP.shake(3); } });
  shadows = shadows.filter(s => !s.dead);
  if (Math.random() < .5) sparks.push({ x: FX + PP.rnd(-6, 6), y: FY - 10, v: PP.rnd(15, 35), t: 1 }); sparks.forEach(s => { s.y -= s.v * dt; s.t -= dt; s.x += Math.sin(PP.time * 5 + s.v) * .3; }); sparks = sparks.filter(s => s.t > 0);
}
function tap(x, y, S) {
  for (const s of shadows) if (Math.hypot(x - s.x, y - s.y) < 12) { s.dead = 1; shadows = shadows.filter(o => !o.dead); S.x.banished++; const v = Math.max(IDLE.tapValue() * 6, IDLE.rate() * 8); IDLE.earn(v, s.x, s.y + 20); PP.sfx('shoot'); PP.burst(s.x, s.y + 26, 12, ['#c98cff', '#fff', '#2a2a3a'], 60); return; }
  S.x.fuel = Math.min(100, S.x.fuel + 7); IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('pop'); PP.burst(FX, FY + 16, 8, ['#ffd23f', '#ff9a3c', '#e0503a'], 50);
}
function scene(g, W, H, S) {
  const night = S.x.nt / NIGHT, depth = Math.sin(night * Math.PI);
  const sky = depth < .15 ? '#3a3a6a' : '#10122a'; PP.rect(0, 0, W, H, '#0c0e1c'); PP.rect(0, 0, W, 60, sky);
  for (let i = 0; i < 30; i++) PP.rect((i * 71) % W, (i * 37) % 55, 1, 1, depth > .3 ? '#fff' : '#6a6a9a'); g.drawImage(ICON.moon, 20 + night * 180, 8);
  /* forest silhouettes */
  for (let x = -10; x < W; x += 18) { const h = 30 + (x * 13 % 20); PP.rect(x + 6, 60 - h + 30, 4, h, '#0a0c14'); PP.rect(x, 60 - h + 30, 16, h * .6, '#0e1220'); PP.rect(x + 3, 60 - h + 24, 10, 10, '#0e1220'); }
  PP.rect(0, 80, W, H - 80, '#141a22');
  /* light circle */
  const rad = 30 + S.x.fuel * .6 + Math.min(40, IDLE.owned('lantern') + IDLE.owned('torch') * 2), fl = Math.sin(PP.time * 10) * 2;
  const grd = g.createRadialGradient(FX, FY, 4, FX, FY, rad + fl); grd.addColorStop(0, 'rgba(255,190,90,.55)'); grd.addColorStop(.6, 'rgba(255,140,60,.18)'); grd.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  /* village bits */
  if (IDLE.owned('torch')) [[60, 100], [180, 100], [70, 140], [170, 140]].forEach(([x, y]) => { PP.rect(x, y - 12, 2, 14, '#8a5a2b'); PP.rect(x - 1, y - 16 + Math.sin(PP.time * 9 + x) , 4, 4, '#ff9a3c'); });
  if (IDLE.owned('tower')) { PP.rect(206, 70, 16, 40, '#3a2a1a'); PP.rect(202, 66, 24, 6, '#5e3a17'); PP.rect(211, 74, 6, 4, '#ffd23f'); }
  if (IDLE.owned('lantern')) for (let i = 0; i < Math.min(6, IDLE.owned('lantern')); i++) { const lx = 30 + i * 36, ly = 94 + (i % 2) * 40; PP.rect(lx, ly, 4, 5, '#ffd23f'); }
  if (IDLE.owned('glow')) for (let i = 0; i < 8; i++) PP.rect(14 + i * 28, 154, 3, 3, i % 2 ? '#7fe3ff' : '#c98cff');
  if (IDLE.owned('firefly')) for (let i = 0; i < 10; i++) PP.rect(120 + Math.cos(PP.time * .7 + i) * (40 + i * 6), 90 + Math.sin(PP.time * 1.1 + i * 2) * 30, 1, 1, '#ffff8a');
  /* tents & people */
  PP.rect(70, 104, 20, 12, '#8a6a4a'); PP.rect(74, 98, 12, 6, '#8a6a4a'); PP.rect(78, 108, 4, 8, '#1a1410');
  [[96, 122], [144, 122], [104, 98]].forEach(([x, y], i) => { const lit = S.x.fuel > 5; PP.rect(x, y - 8, 6, 6, lit ? '#f2c7a1' : '#6a5a4a'); PP.rect(x - 1, y - 2, 8, 8, ['#d9534f', '#3f7ad9', '#5fd35f'][i]); });
  /* fire */
  PP.rect(FX - 12, FY + 4, 24, 4, '#5e3a17'); PP.rect(FX - 10, FY + 2, 20, 3, '#8a5a2b');
  if (S.x.fuel > 0) { const s = .5 + S.x.fuel / 100; PP.rect(FX - 8 * s, FY - 4 * s, 16 * s, 8 * s, '#e0503a'); PP.rect(FX - 6 * s, FY - 12 * s + fl, 12 * s, 10 * s, '#ff9a3c'); PP.rect(FX - 3 * s, FY - 18 * s + fl, 6 * s, 10 * s, '#ffd23f'); PP.rect(FX - 1, FY - 6, 2, 4, '#fff'); }
  else { PP.rect(FX - 6, FY, 12, 3, '#3a3a3a'); if (Math.floor(PP.time * 2) % 2) PP.text('RELIGHT ME!', FX, FY - 20, { a: 'c', c: '#ff9a3c', sh: '#000' }); }
  sparks.forEach(s => PP.rect(s.x, s.y, 1, 1, s.t > .5 ? '#ffd23f' : '#ff9a3c'));
  /* shadows */
  shadows.forEach(s => { const f = Math.floor(PP.time * 6 + s.w) % 2; PP.rect(s.x - 6, s.y - 8, 12, 12, '#1c1030'); PP.rect(s.x - 4, s.y - 11, 8, 4, '#1c1030'); PP.rect(s.x - 6 + f, s.y + 4, 3, 3, '#1c1030'); PP.rect(s.x + 3 - f, s.y + 4, 3, 3, '#1c1030'); PP.rect(s.x - 3, s.y - 5, 2, 2, '#c98cff'); PP.rect(s.x + 2, s.y - 5, 2, 2, '#c98cff'); });
  /* hud */
  PP.box(4, 4, 96, 22, '#07080f', '#000'); PP.text('FIRE', 10, 7, { c: '#ff9a3c' }); PP.rect(36, 8, 60, 5, '#333'); PP.rect(36, 8, .6 * S.x.fuel, 5, S.x.fuel < 25 ? '#e0503a' : '#ffd23f');
  PP.text('NIGHT ' + (S.x.nights + 1), 10, 16, { c: '#c9b4ff' }); PP.rect(62, 18, 34, 3, '#333'); PP.rect(62, 18, 34 * night, 3, '#c9b4ff');
  PP.box(160, 4, 76, 14, '#07080f', '#000'); PP.text('LIGHT X' + fireMult(S).toFixed(2), 198, 7, { a: 'c', c: '#ffd23f' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(70, 132 + b, 100, 24, '#fff', '#2b1d14'); PP.text('TAP TO FEED FIRE', 120, 136 + b, { a: 'c', c: '#2b1d14' }); PP.text('TAP THE SHADOWS!', 120, 145 + b, { a: 'c', c: '#7e57c2' }); }
}
IDLE.start({
  key: 'last-light', title: 'LAST LIGHT', cur: 'light', curIcon: ICON.light, color: '#ffd23f', bg: '#07080f', barColor: '#1a1a2a', panelColor: '#2a2a3a', rowColor: '#efeae0', iconBg: '#c9c0b0', goalIcon: ICON.moon, upIcon: ICON.log,
  intro: ['The night is long and dark.', 'Tap to feed the campfire,', 'and tap the shadows before', 'they reach it. A big fire', 'makes more light for all!'],
  gens, ups, goals, state: { fuel: 60, nt: 0, nights: 0, banished: 0 },
  mult: S => fireMult(S) * (1 + Math.min(50, S.x.nights) * .02),
  offline: (S, secs) => IDLE.rate() / fireMult(S) * .5 * secs,
  pres: { name: 'Light a new fire', btn: 'NEW FIRE', cur: 'sunstones', icon: ICON.sunstone, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ nights: S.x.nights, banished: S.x.banished }),
  scene, tapScene: tap, update,
});

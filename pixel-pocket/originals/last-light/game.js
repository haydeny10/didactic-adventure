/* Last Light - an original Pixel Pocket idle survival game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
const CAMP = [{ c: '#ff5a5a', s: '#f8d0a8', h: '#7a4a2c', p: '#4a4a7a', t: 'short' }, { c: '#5a9aff', s: '#8d5a3b', h: '#2a2a3a', p: '#4a4a7a', t: 'curly' }, { c: '#5ac86a', s: '#f8d0a8', h: '#e8a03a', p: '#4a4a7a', t: 'cap', hc: '#ffb02a' }];
function scene(g, W, H, S) {
  const night = S.x.nt / NIGHT, depth = Math.sin(night * Math.PI), dk9 = depth < .15 ? 0 : 1;
  still('ll' + dk9, c => { ART.sky(c, 0, 0, 720, 250, dk9 ? '#14144a' : '#4a3a8a', dk9 ? '#3a3a8a' : '#ff9a8a', 14); if (dk9) for (let k = 0; k < 70; k++) Q(c, (k * 137) % 720, (k * 61) % 190, k % 5 ? 2 : 4, k % 5 ? 2 : 4, k % 7 ? '#ffffff' : '#ffe8a0'); const row = (y, st, h0, f, l) => { for (let x = -20; x < 740; x += st) { const h = h0 + (x * 13 + 400) % 40; for (let k = 0; k < 3; k++) { const Y = y - h * (.2 + k * .27), w = st * (.75 - k * .17); tri(c, [[x - w - 3, Y + h * .3 + 2], [x, Y - h * .2 - 4], [x + w + 3, Y + h * .3 + 2]], K); tri(c, [[x - w, Y + h * .3], [x, Y - h * .2], [x + w, Y + h * .3]], f); tri(c, [[x - w, Y + h * .3], [x, Y - h * .2], [x - w * .3, Y + h * .3]], l); } } }; row(236, 34, 74, '#2a3a80', '#3a4a98'); row(262, 52, 96, '#1e2a62', '#2e3c80'); ART.sky(c, 0, 240, 720, 252, '#2a3a6a', '#18204a', 8); for (let k = 0; k < 50; k++) { const x = (k * 157) % 716, y = 256 + (k * 89) % 226; ln(c, x, y, x - 3, y - 8, '#4a6a9a', 2); ln(c, x + 3, y, x + 6, y - 7, '#4a6a9a', 2); } });
  { const mx = 20 + night * 180 + 8, my = 40 - depth * 14; ART.glow(mx, my, 26, '#fff0c0', .5); ART.puff(mx, my, 9, '#fff6d0'); ART.puff(mx - 3, my - 2, 2, '#e8d8a8'); ART.puff(mx + 3, my + 3, 1.5, '#e8d8a8'); ART.puff(mx + 2, my - 4, 1, '#e8d8a8'); }
  const rad = 30 + S.x.fuel * .6 + Math.min(40, IDLE.owned('lantern') + IDLE.owned('torch') * 2), fl = Math.sin(PP.time * 10) * 2, r9 = Math.max(20, rad * 1.25 + fl);
  { g.save(); g.beginPath(); g.rect(0, 80, W, H - 80); g.clip(); g.globalAlpha = .35 + S.x.fuel * .006; g.fillStyle = '#7a8a5a'; g.beginPath(); g.ellipse(FX, FY + 8, r9, r9 * .55, 0, 0, 7); g.fill(); g.fillStyle = '#c8a05a'; g.beginPath(); g.ellipse(FX, FY + 8, r9 * .72, r9 * .4, 0, 0, 7); g.fill(); g.fillStyle = '#ffc86a'; g.beginPath(); g.ellipse(FX, FY + 8, r9 * .42, r9 * .23, 0, 0, 7); g.fill(); g.restore(); g.globalAlpha = 1; ART.glow(FX, FY, r9 * 1.2, '#ffa03a', .55); }
  if (IDLE.owned('tower')) g.drawImage(art('llt', 96, 168, c => { ln(c, 22, 60, 10, 164, K, 11); ln(c, 74, 60, 86, 164, K, 11); ln(c, 22, 60, 10, 164, '#a8602c', 6); ln(c, 74, 60, 86, 164, '#a8602c', 6); ln(c, 20, 90, 78, 130, K, 8); ln(c, 20, 90, 78, 130, '#8a4e2c', 4); ln(c, 76, 90, 18, 130, K, 8); ln(c, 76, 90, 18, 130, '#8a4e2c', 4); Q(c, 8, 36, 80, 34, K); Q(c, 11, 39, 74, 28, '#d8904a'); Q(c, 11, 39, 74, 5, '#ffc88a'); Q(c, 36, 44, 24, 18, K); Q(c, 39, 47, 18, 12, '#ffe95a'); tri(c, [[0, 38], [48, 2], [96, 38]], K); tri(c, [[9, 34], [48, 7], [87, 34]], '#7a5ae0'); }), 198, 56, 32, 56);
  if (IDLE.owned('torch')) [[60, 104], [180, 104], [70, 146], [170, 146]].forEach(([x, y]) => { PP.rect(x - 1.8, y - 13, 3.8, 15, K); PP.rect(x - .9, y - 13, 2, 14, '#d8904a'); ART.glow(x, y - 16, 20, '#ffa03a', .6); ART.flame(x, y - 12, .62, PP.time * .7 + x); });
  if (IDLE.owned('lantern')) for (let i = 0; i < Math.min(6, IDLE.owned('lantern')); i++) { const lx = 32 + i * 36, ly = 96 + (i % 2) * 40, sw = Math.sin(PP.time * 2 + i) * .6; ART.glow(lx, ly, 14, '#ffe27a', .8); PP.rect(lx - 3.6, ly - 4, 7.2, 9, K); PP.rect(lx - 2.6, ly - 3, 5.2, 7, '#ffd23f'); PP.rect(lx - 1.2 + sw * .3, ly - 2, 2.4, 5, '#fffbe0'); PP.rect(lx - 2.4, ly - 6, 4.8, 2.4, K); }
  if (IDLE.owned('glow')) for (let i = 0; i < 8; i++) { const x = 16 + i * 29, q = i % 2 ? '#7fe3ff' : '#d09aff', y = 158; ART.glow(x, y - 5, 12, q, .7); PP.rect(x - 1.6, y - 5, 3.4, 6, K); PP.rect(x - .8, y - 5, 1.8, 5.4, '#ffffff'); g.fillStyle = K; g.beginPath(); g.arc(x, y - 4.4, 5, Math.PI, 0); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, y - 5, 3.9, Math.PI, 0); g.fill(); PP.rect(x - 2, y - 7.6, 1.2, 1.2, '#fff'); }
  g.drawImage(art('lln', 108, 87, c => { tri(c, [[0, 84], [54, 4], [108, 84]], K); tri(c, [[7, 80], [54, 11], [101, 80]], '#e8784a'); tri(c, [[7, 80], [54, 11], [40, 80]], '#ffb080'); tri(c, [[36, 80], [54, 34], [72, 80]], K); tri(c, [[41, 80], [54, 44], [67, 80]], '#ffd88a'); for (const y of [34, 58]) ln(c, 54 - (y - 11) * .68, y, 54 + (y - 11) * .68, y, '#fff0d0', 4); }), 58, 90, 36, 29);
  const PPL = [[96, 128], [146, 128], [106, 106]].map(([x, y], i) => [y, () => { const lit = S.x.fuel > 5, sh = lit ? 0 : Math.sin(PP.time * 40 + i) * .5; ART.shade(x + 2, y + 1, 6, 1.4, .35); ART.kid(CAMP[i], lit && Math.sin(PP.time * 1.7 + i * 2) > .8 ? 2 : 0, x + 2 + sh, y + 1, .85); if (!lit) { g.globalAlpha = .45; ART.puff(x + 2, y - 10, 9, '#2a3a7a'); g.globalAlpha = 1; } }]);
  PPL.push([FY + 8, () => { for (let k = 0; k < 9; k++) { const a = k * .7, X = FX + Math.cos(a) * 15, Y = FY + 7 + Math.sin(a) * 4.6; ART.puff(X, Y, 3.4, K); ART.puff(X, Y, 2.5, '#8a94c4'); ART.puff(X - .7, Y - .8, 1, '#d8e0ff'); } for (const b of [.25, -.25]) { g.save(); g.translate(FX, FY + 5); g.rotate(b); PP.rect(-11, -2.4, 22, 5, K); PP.rect(-10, -1.6, 20, 3.4, '#a8602c'); PP.rect(-10, -1.6, 20, 1, '#ffc08a'); g.restore(); }
    if (S.x.fuel > 0) { const s = .55 + S.x.fuel / 100; ART.flame(FX - 6 * s, FY + 6, 1 * s, PP.time * .7); ART.flame(FX + 6 * s, FY + 6, 1 * s, PP.time * .7 + 2); ART.flame(FX, FY + 7, 1.6 * s, PP.time * .7 + 1); } else for (let k = 0; k < 4; k++) { const u = (PP.time * .4 + k / 4) % 1; ART.puff(FX + Math.sin(u * 6 + k) * 4, FY - 2 - u * 26, 2 + u * 5, 'rgba(150,150,190,' + (.5 - u * .5) + ')'); } }]);
  PPL.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());
  if (S.x.fuel <= 0) { ART.panel(FX - 38, FY - 32 + Math.sin(PP.time * 5) * 1.5, 76, 14, '#ffd23f'); PP.text('RELIGHT ME!', FX, FY - 28 + Math.sin(PP.time * 5) * 1.5, { a: 'c', c: K }); }
  sparks.forEach(s => ART.puff(s.x, s.y, .5 + s.t * .8, s.t > .5 ? '#ffe95a' : '#ff9a3c'));
  if (IDLE.owned('firefly')) for (let i = 0; i < 10; i++) { const x = 120 + Math.cos(PP.time * .7 + i) * (40 + i * 6), y = 90 + Math.sin(PP.time * 1.1 + i * 2) * 30; ART.glow(x, y, 6, '#ffff8a', .6 + Math.sin(PP.time * 5 + i) * .3); ART.puff(x, y, .8, '#ffffd0'); }
  shadows.forEach(s => { const b = Math.sin(PP.time * 5 + s.w); ART.glow(s.x, s.y - 2, 17, '#b06aff', .55); ART.put(art('lls', 66, 66, c => { c.beginPath(); c.fillStyle = '#c98cff'; c.moveTo(4, 60); c.lineTo(8, 28); c.quadraticCurveTo(14, 2, 33, 2); c.quadraticCurveTo(52, 2, 58, 28); c.lineTo(62, 60); c.lineTo(50, 52); c.lineTo(42, 64); c.lineTo(33, 53); c.lineTo(24, 64); c.lineTo(16, 52); c.fill(); c.beginPath(); c.fillStyle = '#2a1450'; c.moveTo(8, 54); c.lineTo(12, 28); c.quadraticCurveTo(17, 6, 33, 6); c.quadraticCurveTo(49, 6, 54, 28); c.lineTo(58, 54); c.lineTo(49, 47); c.lineTo(42, 57); c.lineTo(33, 47); c.lineTo(24, 57); c.lineTo(17, 47); c.fill(); el(c, 24, 14, 6, 4, '#5a34a0'); tri(c, [[16, 22], [30, 28], [18, 34]], '#ff8aff'); tri(c, [[50, 22], [36, 28], [48, 34]], '#ff8aff'); Q(c, 21, 26, 3, 4, '#ffffff'); Q(c, 42, 26, 3, 4, '#ffffff'); el(c, 33, 40, 6, 3, '#ff8aff'); }), s.x, s.y - 3 + b, .3334, { rot: b * .08, sx: 1 + b * .05 }); });
  /* hud */
  PP.box(4, 4, 96, 22, '#24285c', K, '#7a8ad8'); PP.text('FIRE', 10, 7, { c: '#ff9a3c' }); ART.bar(36, 7, 60, 7, S.x.fuel / 100, S.x.fuel < 25 ? '#ff5a4a' : '#ffc03a');
  PP.text('NIGHT ' + (S.x.nights + 1), 10, 16, { c: '#c9b4ff' }); ART.bar(62, 16.6, 34, 5, night, '#c9b4ff');
  PP.box(160, 4, 76, 14, '#24285c', K, '#7a8ad8'); PP.text('LIGHT X' + fireMult(S).toFixed(2), 198, 7, { a: 'c', c: '#ffd23f' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(70, 132 + b, 100, 24, '#fff', '#2b1d14'); PP.text('TAP TO FEED FIRE', 120, 136 + b, { a: 'c', c: '#2b1d14' }); PP.text('TAP THE SHADOWS!', 120, 145 + b, { a: 'c', c: '#7e57c2' }); }
}
IDLE.start({
  key: 'last-light', title: 'LAST LIGHT', cur: 'light', curIcon: ICON.light, color: '#ffd23f', bg: '#07080f', barColor: '#4a3a9a', panelColor: '#4a4a98', rowColor: '#efeae0', iconBg: '#c9c0b0', goalIcon: ICON.moon, upIcon: ICON.log,
  intro: ['The night is long and dark.', 'Tap to feed the campfire,', 'and tap the shadows before', 'they reach it. A big fire', 'makes more light for all!'],
  gens, ups, goals, state: { fuel: 60, nt: 0, nights: 0, banished: 0 },
  mult: S => fireMult(S) * (1 + Math.min(50, S.x.nights) * .02),
  offline: (S, secs) => IDLE.rate() / fireMult(S) * .5 * secs,
  pres: { name: 'Light a new fire', btn: 'NEW FIRE', cur: 'sunstones', icon: ICON.sunstone, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ nights: S.x.nights, banished: S.x.banished }),
  onReset: () => { shadows = []; spawnT = 6; },
  scene, tapScene: tap, update,
});

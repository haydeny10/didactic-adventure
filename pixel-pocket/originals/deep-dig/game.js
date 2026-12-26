/* Deep Dig - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#1a1410', w: '#fff', y: '#ffd23f', Y: '#e0a526', g: '#9e9e9e', G: '#616161', b: '#8a5a2b', B: '#5e3a17', r: '#d9534f', o: '#f29b38', c: '#7fe3ff', C: '#3fb6d9', v: '#9c7ad9', e: '#4caf50', s: '#c9b48a', m: '#ff6a2b', a: '#444' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  ore: S8(['..kkkk..', '.kggggk.', 'kgyggygk', 'kggyggGk', 'kgggyGGk', '.kGGGGk.', '..kkkk..', '........']),
  shovel: S8(['......gg', '.....ggg', '....bg..', '...b....', '..b.....', '.b......', 'b.......', '........']),
  pick: S8(['.gggggg.', 'g..b...g', '...b....', '...b....', '...b....', '...b....', '...b....', '........']),
  cart: S8(['........', '.yy.yy..', 'gggggggg', 'g.yyyy.g', 'gggggggg', '.kk..kk.', '.kk..kk.', '........']),
  steam: S8(['.w......', 'w.w.....', '.rrrr...', 'rrrrrr..', 'rgggrrgg', 'rrrrrrgg', '.kk.kk..', '........']),
  tnt: S8(['....y...', '...y....', '.rrrr...', '.rwwr...', '.rrrr...', '.rwwr...', '.rrrr...', '........']),
  borer: S8(['gg......', 'gggg....', 'ggggggo.', 'gggggggo', 'ggggggo.', 'gggg....', 'gg......', '........']),
  lab: S8(['...c....', '..ccc...', '..cCc...', '.ccCcc..', '.cCCCc..', 'cCCCCCc.', 'ccccccc.', '........']),
  lava: S8(['...g....', '..ggg...', '...g....', '.ggggg..', '.gmmmg..', '.gmmmg..', 'mmmmmmmm', '........']),
  lift: S8(['gggggggg', 'g......g', 'g.yyyy.g', 'g.y..y.g', 'g.yyyy.g', 'g......g', 'gggggggg', '...g....']),
  core: S8(['..mmmm..', '.moyyom.', 'moyyyyom', 'myywwyym', 'moyyyyom', '.moyyom.', '..mmmm..', '........']),
  bit: S8(['ggg.....', 'gggg....', '.gggg...', '..gggg..', '...gggg.', '....ggg.', '.....gg.', '......g.']),
  fossil: S8(['........', '.ww..ww.', 'wwwwwwww', '.w.ww.w.', '.w.ww.w.', '..wwww..', '...ww...', '........']),
};
const gens = [
  { id: 'shovel', name: 'Shovel Miner', cost: 15, rate: .3, icon: ICON.shovel, dig: .05 },
  { id: 'pick', name: 'Pickaxe Pro', cost: 110, rate: 1.6, icon: ICON.pick, dig: .12 },
  { id: 'cart', name: 'Mine Cart', cost: 1200, rate: 9, icon: ICON.cart, dig: .2 },
  { id: 'steam', name: 'Steam Drill', cost: 13000, rate: 50, icon: ICON.steam, dig: .4 },
  { id: 'tnt', name: 'Blast Crew', cost: 140000, rate: 270, icon: ICON.tnt, dig: .7 },
  { id: 'borer', name: 'Tunnel Borer', cost: 1.5e6, rate: 1450, icon: ICON.borer, dig: 1.2 },
  { id: 'lab', name: 'Crystal Lab', cost: 2e7, rate: 7900, icon: ICON.lab, dig: 2 },
  { id: 'lava', name: 'Lava Pump', cost: 3.3e8, rate: 44000, icon: ICON.lava, dig: 3.5 },
  { id: 'lift', name: 'Deep Elevator', cost: 5.1e9, rate: 260000, icon: ICON.lift, dig: 6 },
  { id: 'core', name: 'Core Tapper', cost: 7.5e10, rate: 1.6e6, icon: ICON.core, dig: 10 },
];
const LAYERS = [
  { n: 'TOPSOIL', c: '#7a4a22', d: '#6a3e1c', o: '#c9b48a' }, { n: 'CLAY', c: '#a0603a', d: '#8a5030', o: '#e8a54b' }, { n: 'STONE', c: '#6e6e6e', d: '#5a5a5a', o: '#ffd23f' },
  { n: 'COAL SEAM', c: '#3b3b3b', d: '#2a2a2a', o: '#111' }, { n: 'GRANITE', c: '#8a7f86', d: '#766b72', o: '#ff9eb5' }, { n: 'IRON VEIN', c: '#6a4a3a', d: '#5a3a2a', o: '#d9534f' },
  { n: 'CRYSTAL CAVES', c: '#3a3460', d: '#2e2850', o: '#7fe3ff' }, { n: 'AMETHYST', c: '#4a3070', d: '#3a2460', o: '#c9a0ff' }, { n: 'OBSIDIAN', c: '#1e1a2a', d: '#15121e', o: '#9c7ad9' },
  { n: 'MAGMA', c: '#7a2a10', d: '#5e1e0a', o: '#ff6a2b' }, { n: 'MANTLE', c: '#a03a10', d: '#802e0a', o: '#ffd23f' }, { n: 'PLANET CORE', c: '#ffb347', d: '#ff8a1a', o: '#fff' }];
const LAYER_M = 60;
const layerOf = d => Math.max(0, Math.min(LAYERS.length - 1, Math.floor(d / LAYER_M)));
const ups = [];
const UN = { shovel: ['Steel Blade', 'Comfy Gloves', 'Gold Shovels'], pick: ['Sharp Tips', 'Head Lamps', 'Diamond Picks'], cart: ['Oiled Wheels', 'Double Track', 'Rail Network'], steam: ['Bigger Boiler', 'Brass Gears', 'Twin Pistons'], tnt: ['Long Fuses', 'Safe Blasts', 'Mega Boom'], borer: ['Spin Blades', 'Laser Guide', 'Giga Borer'], lab: ['Crystal Lenses', 'Glow Vats', 'Prism Engine'], lava: ['Heat Shields', 'Magma Pipes', 'Lava Turbines'], lift: ['Fast Cables', 'Big Cages', 'Express Shaft'], core: ['Core Probes', 'Gravity Pumps', 'Star Metal'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Hard Hat', 50, 2], ['Steel Toes', 600, 2], ['Rock Sense', 8000, 2], ['Earth Shaker', 120000, 3], ['Titan Grip', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Tap digging x' + x, tap: x, cost: c, icon: ICON.pick, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Mining Guild', 5e4, 1.1], ['Gem Market', 5e6, 1.15], ['Ore Empire', 5e8, 1.2], ['Deep Legend', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All ore +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.ore, req: S => S.tot > c / 5 }));
const bitCost = S => 300 * Math.pow(5, S.x.bit);
const digRate = S => gens.reduce((a, g) => a + g.dig * IDLE.owned(g.id), 0) * (1 + S.x.bit * .3);
const drillTab = {
  n: 'DRILL', badge: S => S.c >= bitCost(S) && S.x.bit < 15,
  f: () => {
    const S = IDLE.S(), L = layerOf(S.x.depth); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text('DEPTH ' + Math.floor(S.x.depth) + 'M  ' + LAYERS[L].n, 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = [{ icon: ICON.bit, title: 'Drill Bit  LV ' + S.x.bit, sub: 'Dig speed +' + S.x.bit * 30 + '%  Boulders', sub2: 'break ' + (1 + S.x.bit) + 'x faster', btn: S.x.bit >= 15 ? 'MAX' : PP.fmt(bitCost(S)), dis: S.c < bitCost(S) || S.x.bit >= 15, act: () => { const c = bitCost(S); if (S.x.bit < 15 && IDLE.spend(c)) { S.x.bit++; PP.sfx('power'); } } },
      { icon: ICON.ore, title: 'Dig speed', sub: digRate(S).toFixed(2) + ' m/sec + taps' }];
    LAYERS.forEach((l, i) => rows.push({ title: (i <= L ? '' : '? ') + l.n, sub: i * LAYER_M + 'M deep', sub2: 'Ore value x' + Math.pow(1.4, i).toFixed(1), sub2c: i <= L ? '#3f7a35' : '#8a7a5a', hi: i === L }));
    IDLE.list('drill', rows, 15);
  }
};
const goals = [
  { t: 'Dig 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Hire 5 shovel miners', test: S => IDLE.owned('shovel') >= 5, r: 100 },
  { t: 'Reach the clay', test: S => S.x.depth >= LAYER_M, r: 400 },
  { t: 'Smash a boulder', test: S => S.x.boulders >= 1, r: 800 },
  { t: 'Upgrade the drill bit', test: S => S.x.bit >= 1, r: 1500 },
  { t: 'Reach the coal seam', test: S => S.x.depth >= LAYER_M * 3, r: 10000 },
  { t: 'Buy a steam drill', test: S => IDLE.owned('steam') >= 1, r: 30000 },
  { t: 'Smash 10 boulders', test: S => S.x.boulders >= 10, r: 1e5 },
  { t: 'Reach the crystal caves', test: S => S.x.depth >= LAYER_M * 6, r: 1e6 },
  { t: 'Earn 10K ore per second', test: S => IDLE.rate() >= 1e4, r: 5e6 },
  { t: 'Reach the magma', test: S => S.x.depth >= LAYER_M * 9, r: 1e8 },
  { t: 'Start a new mine', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Reach the planet core', test: S => S.x.depth >= LAYER_M * 11, r: 1e10 },
];
let boulder = null, boulderT = 25, debris = [];
const MUS_G = PP.genSong('deep-dig', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (!boulder) { const before = layerOf(S.x.depth); S.x.depth += digRate(S) * dt; const after = layerOf(S.x.depth); if (after > before) { IDLE.toast('Reached ' + LAYERS[after].n + '! Ore x1.4', '#ffd23f'); PP.sfx('win'); } }
  boulderT -= dt; if (!boulder && boulderT <= 0 && S.x.depth > 5) { const hp = 8 + layerOf(S.x.depth) * 3; boulder = { hp, max: hp }; IDLE.toast('A boulder blocks the shaft!', '#fff'); }
  debris.forEach(d => { d.y += d.v * dt; d.v += 200 * dt; }); debris = debris.filter(d => d.y < 170);
}
function tap(x, y, S) {
  if (boulder) {
    boulder.hp -= 1 + S.x.bit; PP.sfx('hit'); PP.shake(2); PP.burst(120, 26 + 112, 6, ['#9e9e9e', '#616161'], 50);
    if (boulder.hp <= 0) { const v = Math.max(IDLE.rate() * 45, IDLE.tapValue() * 20); IDLE.earn(v, 120, 120); S.x.boulders++; boulder = null; boulderT = PP.rnd(35, 70); PP.sfx('boom'); PP.shake(5); PP.burst(120, 140, 30, ['#9e9e9e', '#ffd23f', '#616161'], 90); IDLE.toast('Boulder smashed! +' + PP.fmt(v), '#ffd23f'); }
    return;
  }
  IDLE.earn(IDLE.tapValue(), x, y + 20); const was = layerOf(S.x.depth); S.x.depth += .3 * (1 + S.x.bit * .3); if (layerOf(S.x.depth) > was) { IDLE.toast('Reached ' + LAYERS[layerOf(S.x.depth)].n + '! Ore x1.4', '#ffd23f'); PP.sfx('win'); } PP.sfx('tick'); PP.tone({ n: 1, f: 900, e: 200, d: .06, v: .15 });
  const L = LAYERS[layerOf(S.x.depth)]; for (let i = 0; i < 4; i++) debris.push({ x: 120 + PP.rnd(-8, 8), y: 116, v: -PP.rnd(30, 80), c: Math.random() < .3 ? L.o : L.c });
}
const cl9 = (x, y, k) => ART.stand('cloud', x, y, k);
const hx9 = z => z.length === 4 ? '#' + z[1] + z[1] + z[2] + z[2] + z[3] + z[3] : z;
function scene(g, W, H, S) {
  const d = S.x.depth, ppm = 2.2, surfY = 116 - d * ppm, LH = LAYER_M * ppm; /* drill sits at y=116 */
  if (surfY > -60) { still('dds', c => { ART.sky(c, 0, 0, 720, 420, '#5ab8ff', '#e0f8ff', 14); }); [[20, 30], [120, 18], [210, 40]].forEach(([x, y], k) => cl9((x + PP.time * 3) % 290 - 24, y + Math.min(0, surfY - 100) * .5, 1 + (k % 2) * .3));
    g.drawImage(art('ddh', 720, 120, c => { for (let x = 0; x < 720; x += 3) { const h = 60 + Math.sin(x * .014) * 22 + Math.sin(x * .031) * 9; Q(c, x, h, 3, 90, '#8ad890'); Q(c, x, h, 3, 4, '#c8f8b0'); } }), 0, surfY - 40, 240, 40);
    for (const [n, x, k] of [['tree', 8, .8], ['bush', 74, .8], ['pine', 92, .8], ['tree', 214, .95], ['bush', 232, .7]]) ART.stand(n, x, surfY, k);
    g.drawImage(art('ddb', 132, 108, c => { Q(c, 12, 40, 108, 68, K); Q(c, 15, 43, 102, 65, '#e0985a'); for (let y = 54; y < 106; y += 13) Q(c, 15, y, 102, 2, '#a8602c'); tri(c, [[0, 46], [66, 4], [132, 46]], K); tri(c, [[9, 42], [66, 9], [123, 42]], '#ff5a5a'); tri(c, [[9, 42], [66, 9], [66, 20], [28, 42]], '#ff9a90'); Q(c, 54, 66, 28, 42, K); Q(c, 57, 69, 22, 39, '#8a4e2c'); for (const x of [24, 92]) { Q(c, x, 60, 20, 20, K); Q(c, x + 3, 63, 14, 14, '#ffe27a'); } }), 14, surfY - 36, 44, 36);
    g.drawImage(art('ddc', 156, 132, c => { const L = (a, b, x, y, w) => { ln(c, a, b, x, y, K, w + 5); ln(c, a, b, x, y, '#ffb02a', w); }; L(38, 128, 66, 14, 5); L(94, 128, 66, 14, 5); L(46, 96, 86, 96, 3); L(54, 62, 80, 62, 3); L(66, 14, 140, 30, 5); L(66, 14, 6, 34, 4); Q(c, 0, 30, 20, 20, K); Q(c, 3, 33, 14, 14, '#8a94c4'); el(c, 66, 14, 9, 9, K); el(c, 66, 14, 6, 6, '#ff5a5a'); Q(c, 138, 30, 3, 40, K); }), 134, surfY - 44, 52, 44); }
  for (let i = Math.max(0, Math.floor(-surfY / LH)); surfY + i * LH < H; i++) { const li = Math.min(i, LAYERS.length - 1), L = LAYERS[li];
    g.drawImage(art('dl' + li, 720, 402, c => { const b = ART.mix(hx9(L.c), li === 11 ? '#ffffff' : ['#ff9a5a', '#ff9a6a', '#a8b8e8', '#6a7ab8', '#e0b0e0', '#ff8a5a', '#6a7aff', '#b06aff', '#7a5ae0', '#ff5a2a', '#ff7a2a', '#ffe08a'][li], .28), dk = ART.mix(b, '#1a1040', .3), lt = ART.mix(b, '#ffffff', .22), o = li === 3 ? '#2a2a4a' : hx9(L.o), Z = ART.rnd(li + 3); ART.sky(c, 0, 0, 720, 402, b, ART.mix(b, '#1a1040', .16), 6);
      for (let k = 0; k < 46; k++) { const x = Z() * 720, y = 16 + Z() * 370, w = 14 + Z() * 34; Q(c, x, y, w, 9, dk); Q(c, x, y, w, 3, lt); } for (let k = 0; k < 22; k++) { const x = Z() * 720, y = 24 + Z() * 350, r = 5 + Z() * 8; el(c, x, y, r + 2, r * .7 + 2, dk); el(c, x, y, r, r * .7, ART.mix(b, '#ffffff', .1)); el(c, x - r * .3, y - r * .3, r * .4, r * .2, lt); }
      for (let k = 0; k < 18; k++) { const x = 14 + Z() * 690, y = 24 + Z() * 350, n = 2 + Z() * 3 | 0; for (let q = 0; q < n; q++) { const X = x + q * 11 - 8, Y = y + (q % 2) * 9, r = 6 + Z() * 3; tri(c, [[X - r - 2, Y], [X, Y - r - 2], [X + r + 2, Y], [X, Y + r + 2]], K); tri(c, [[X - r, Y], [X, Y - r], [X + r, Y], [X, Y + r]], o); tri(c, [[X - r, Y], [X, Y - r], [X, Y]], ART.mix(o, '#ffffff', .6)); } } for (let x = 0; x < 720; x += 3) { const h = 5 + Math.sin(x * .05) * 3 + Math.sin(x * .13) * 2; Q(c, x, 0, 3, h + 3, li ? K : '#2f8a3a'); Q(c, x, 0, 3, h, li ? lt : '#6ae04a'); } if (li > 8) for (let k = 0; k < 7; k++) { const x = Z() * 700, y = 40 + Z() * 300; ln(c, x, y, x + 34, y + 12, '#ffe27a', 5); ln(c, x + 34, y + 12, x + 60, y + 2, '#ffb02a', 4); } }), 0, surfY + i * LH, 240, 134); }
  const tun = (x, y, w, h) => { PP.rect(x - 1, y - 2, w + 2, h + 4, K); PP.rect(x, y - 1, w, h + 2, '#4a2a3a'); PP.rect(x, y - 1, w, 4, '#2e1a2e'); for (let k = x + 6; k < x + w; k += 24) { PP.rect(k, y - 1, 4, h + 1, K); PP.rect(k + .8, y - 1, 2.4, h + 1, '#c87a40'); } };
  if (IDLE.owned('cart')) { tun(-2, 124, 104, 18); PP.rect(0, 140, 102, 1.4, '#c8d0ea'); for (let k = 2; k < 100; k += 6) PP.rect(k, 141.4, 3, 1.4, '#a8602c'); const cx = (PP.time * 20) % 130 - 20; PP.rect(cx - 1, 128, 18, 9, K); PP.rect(cx, 129, 16, 7, '#7a8ac0'); PP.rect(cx, 129, 16, 2, '#c0ccf0'); for (const k of [2, 6, 10, 14]) { ART.puff(cx + k, 127.6, 2.6, K); ART.puff(cx + k, 127.6, 1.9, ['#ffd23f', '#ff9a3a'][k % 4 / 2]); } for (const k of [3.5, 12.5]) { ART.puff(cx + k, 138, 2.4, K); ART.puff(cx + k, 138, 1, '#ffffff'); } }
  if (IDLE.owned('lab')) { tun(150, 130, 92, 18); for (let i = 0; i < 5; i++) { ART.glow(160 + i * 17, 141, 9, '#6ae8ff', .6); for (const [a, h] of [[-3, 7], [0, 11], [3, 6]]) { tri(g, [[160 + i * 17 + a - 2.4, 149], [160 + i * 17 + a, 149 - h - 1.4], [160 + i * 17 + a + 2.4, 149]], K); tri(g, [[160 + i * 17 + a - 1.6, 148.4], [160 + i * 17 + a, 149 - h], [160 + i * 17 + a + 1.6, 148.4]], '#7ff0ff'); } } }
  const s0 = Math.max(0, surfY); PP.rect(107, s0, 26, 118 - s0, K); PP.rect(108.4, s0, 23.2, 118 - s0, '#3a2034'); for (const x of [108.4, 128.6]) { PP.rect(x, s0, 3, 118 - s0, '#c87a40'); PP.rect(x, s0, 1, 118 - s0, '#ffc08a'); } for (let y = 110; y > s0; y -= 12) { PP.rect(108.4, y, 23.2, 2.6, K); PP.rect(108.4, y + .5, 23.2, 1.4, '#d8904a'); } PP.rect(118.4, s0, 3.2, 104 - s0, K); PP.rect(119.2, s0, 1.6, 104 - s0, '#c8d0ea');
  { const j = Math.sin(PP.time * 50) * .3; ART.glow(120, 118, 22, '#ffb04a', .5); g.drawImage(art('ddr', 90, 48, c => { Q(c, 0, 6, 90, 38, K); Q(c, 3, 9, 84, 32, '#ffc92a'); Q(c, 3, 9, 84, 7, '#fff0a0'); Q(c, 3, 34, 84, 7, '#d8901a'); for (let x = 8; x < 80; x += 20) tri(c, [[x, 34], [x + 10, 34], [x + 4, 41], [x - 6, 41]], K); Q(c, 30, 0, 30, 10, K); Q(c, 33, 3, 24, 6, '#8a94c4'); el(c, 45, 24, 9, 8, K); el(c, 45, 24, 7, 6, '#7fe3ff'); el(c, 42, 21, 3, 2, '#fff'); }), 105 + j, 95, 30, 16);
    for (let k = 0; k < 5; k++) { const w = 11 - k * 2.3; tri(g, [[120 - w - 1, 110 + k * 3], [120 + w + 1, 110 + k * 3], [120 + w - 1.6, 114.4 + k * 3], [120 - w + 1.6, 114.4 + k * 3]], K); } for (let k = 0; k < 5; k++) { const w = 11 - k * 2.3, u = (PP.time * 4 + k * .3) % 1; tri(g, [[120 - w, 110.8 + k * 3], [120 + w, 110.8 + k * 3], [120 + w - 2, 113.4 + k * 3], [120 - w + 2, 113.4 + k * 3]], '#a8b4dc'); PP.rect(120 - w + 1 + u * (w * 2 - 4), 110.8 + k * 3, Math.max(1, w * .5), 2, '#ffffff'); } }
  debris.forEach(p => { PP.rect(p.x - .6, p.y - .6, 4.2, 4.2, K); PP.rect(p.x, p.y, 3, 3, ART.mix(hx9(p.c), '#ffffff', .25)); });
  if (boulder) { ART.put(art('bou', 126, 102, c => { const P = [[10, 60], [22, 22], [56, 4], [98, 14], [120, 50], [108, 88], [66, 98], [24, 92]]; tri(c, P, K); tri(c, P.map(([x, y]) => [63 + (x - 63) * .92, 51 + (y - 51) * .9]), '#8a90b8'); tri(c, [[24, 56], [32, 28], [58, 13], [84, 20], [58, 34], [44, 58]], '#c0c8e8'); tri(c, [[104, 52], [100, 82], [66, 91], [80, 66]], '#5a6090'); ln(c, 62, 40, 72, 60, K, 3); ln(c, 72, 60, 62, 78, K, 3); }), 120, 130 + Math.sin(PP.time * 30) * .2, .3334, { rot: 0 }); ART.bar(98, 148, 44, 6, boulder.hp / boulder.max, '#ff5a5a'); }
  { g.save(); g.beginPath(); g.rect(0, Math.max(0, surfY), W, H); g.clip(); LIVE.glow(120, 108, 60 + Math.sin(PP.time * 3) * 2, '#ffd08a', .3); LIVE.air(layerOf(d) >= 9 ? 'embers' : 'dust'); g.restore(); if (surfY > 60) LIVE.air('leaves'); }
  /* depth gauge */
  const L = layerOf(d); PP.box(4, 4, 96, 20, '#24285c', K, '#7a8ad8'); PP.text(Math.floor(d) + ' M', 52, 7, { a: 'c', c: '#ffd23f' }); PP.text(LAYERS[L].n, 52, 15, { a: 'c', c: LAYERS[L].o === '#111' ? '#c0c8e8' : LAYERS[L].o });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(140, 60 + b, 90, 14, '#fff', '#2b1d14'); PP.text('TAP TO DIG!', 185, 64 + b, { a: 'c', c: '#2b1d14' }); }
}
LIVE.bg = '#8a5230';
IDLE.start({
  key: 'deep-dig', title: 'DEEP DIG', cur: 'ore', curIcon: ICON.ore, color: '#ffd23f', bg: '#1a1410', barColor: '#a8562e', panelColor: '#6a4a2a', goalIcon: ICON.ore, upIcon: ICON.pick,
  intro: ['Tap to dig down. Every new', 'layer of rock makes your ore', 'worth more. Smash boulders', 'and upgrade your drill bit', 'to reach the planet core!'],
  gens, ups, goals, tabs: [drillTab], state: { depth: 0, bit: 0, boulders: 0 },
  mult: S => Math.pow(1.4, layerOf(S.x.depth)),
  pres: { name: 'Start a new mine', btn: 'NEW MINE', cur: 'fossils', icon: ICON.fossil, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ boulders: S.x.boulders, bit: S.x.bit }),
  onReset: () => { boulder = null; boulderT = 25; },
  scene, tapScene: tap, update,
});

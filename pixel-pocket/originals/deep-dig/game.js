/* Deep Dig - an original Pixel Pocket idle game */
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
    const S = IDLE.S(), L = layerOf(S.x.depth); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#3a2a1a'); PP.text('DEPTH ' + Math.floor(S.x.depth) + 'M  ' + LAYERS[L].n, 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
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
  IDLE.earn(IDLE.tapValue(), x, y + 20); S.x.depth += .3 * (1 + S.x.bit * .3); PP.sfx('tick'); PP.tone({ n: 1, f: 900, e: 200, d: .06, v: .15 });
  const L = LAYERS[layerOf(S.x.depth)]; for (let i = 0; i < 4; i++) debris.push({ x: 120 + PP.rnd(-8, 8), y: 116, v: -PP.rnd(30, 80), c: Math.random() < .3 ? L.o : L.c });
}
function scene(g, W, H, S) {
  const d = S.x.depth, ppm = 2.2, top = 40 - Math.min(d, 1e9) * ppm; /* drill sits at y=116 */
  /* sky & surface */
  PP.rect(0, 0, W, H, '#9fd3ff');
  const surfY = 116 - d * ppm;
  if (surfY > -10) { PP.rect(0, 0, W, surfY, '#9fd3ff'); PP.rect(0, surfY - 4, W, 4, '#5fae4f'); PP.rect(20, surfY - 26, 30, 22, '#8a5a2b'); PP.rect(16, surfY - 30, 38, 5, '#d9534f'); PP.rect(30, surfY - 14, 8, 10, '#5e3a17'); PP.rect(150, surfY - 40, 6, 36, '#5e3a17'); PP.rect(130, surfY - 40, 46, 4, '#5e3a17'); }
  /* layers */
  for (let y = Math.max(0, Math.floor(surfY)); y < H; y += 2) {
    const depthAt = (y - surfY) / ppm, L = LAYERS[layerOf(depthAt)];
    PP.rect(0, y, W, 2, ((Math.floor(depthAt * 2) % 7) === 0) ? L.d : L.c);
  }
  /* ore specks */
  for (let i = 0; i < 60; i++) { const wy = (i * 37.3) % 400, sy = surfY + ((wy + Math.floor(d * ppm / 400) * 400) - 0), yy = ((i * 97 + 13) % H + H - (d * ppm) % H) % H; const depthAt = (yy - surfY) / ppm; if (depthAt < 0) continue; const L = LAYERS[layerOf(depthAt)]; PP.rect((i * 53) % W, yy, 3, 2, L.o); }
  /* side tunnels for buildings */
  if (IDLE.owned('cart')) { PP.rect(0, 126, 100, 14, '#2a1a10'); PP.rect(0, 138, 100, 2, '#9e9e9e'); const cx = (PP.time * 20) % 120 - 20; PP.rect(cx, 128, 14, 8, '#9e9e9e'); PP.rect(cx + 2, 126, 10, 3, '#ffd23f'); }
  if (IDLE.owned('lab')) { PP.rect(150, 132, 90, 16, '#2a1a10'); for (let i = 0; i < 5; i++) PP.rect(156 + i * 16, 138, 6, 10, '#7fe3ff'); }
  /* shaft */
  PP.rect(112, Math.max(0, surfY), 16, 116 - Math.max(0, surfY), '#2a1a10'); for (let y = Math.max(0, surfY); y < 116; y += 8) PP.rect(112, y, 16, 1, '#3a2a1a');
  PP.rect(119, Math.max(0, surfY), 2, 104 - Math.max(0, surfY), '#9e9e9e');
  /* drill */
  const sp = Math.floor(PP.time * 20) % 2; PP.rect(110, 100, 20, 10, '#ffd23f'); PP.rect(112, 102, 16, 2, '#e0a526'); PP.rect(113 + sp, 110, 14, 4, '#9e9e9e'); PP.rect(115 - sp, 114, 10, 3, '#bdbdbd'); PP.rect(117 + sp, 117, 6, 3, '#9e9e9e'); PP.rect(119, 120, 2, 2, '#fff');
  debris.forEach(p => PP.rect(p.x, p.y, 2, 2, p.c));
  if (boulder) { const bx = 104, by = 118; PP.rect(bx, by, 32, 22, '#7a7a7a'); PP.rect(bx + 2, by - 2, 28, 26, '#7a7a7a'); PP.rect(bx + 4, by + 2, 10, 6, '#9a9a9a'); PP.rect(bx + 18, by + 12, 8, 4, '#5a5a5a'); PP.rect(bx - 4, by + 28, 40, 4, '#2b1d14'); PP.rect(bx - 4, by + 28, 40 * boulder.hp / boulder.max, 4, '#d9534f'); }
  /* depth gauge */
  const L = layerOf(d); PP.box(4, 4, 96, 20, '#1a1410', '#000'); PP.text(Math.floor(d) + ' M', 52, 7, { a: 'c', c: '#ffd23f' }); PP.text(LAYERS[L].n, 52, 15, { a: 'c', c: LAYERS[L].o === '#111' ? '#aaa' : LAYERS[L].o });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(140, 60 + b, 90, 14, '#fff', '#2b1d14'); PP.text('TAP TO DIG!', 185, 64 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'deep-dig', title: 'DEEP DIG', cur: 'ore', curIcon: ICON.ore, color: '#ffd23f', bg: '#1a1410', barColor: '#5e3a17', panelColor: '#6a4a2a', goalIcon: ICON.ore, upIcon: ICON.pick,
  intro: ['Tap to dig down. Every new', 'layer of rock makes your ore', 'worth more. Smash boulders', 'and upgrade your drill bit', 'to reach the planet core!'],
  gens, ups, goals, tabs: [drillTab], state: { depth: 0, bit: 0, boulders: 0 },
  mult: S => Math.pow(1.4, layerOf(S.x.depth)),
  pres: { name: 'Start a new mine', btn: 'NEW MINE', cur: 'fossils', icon: ICON.fossil, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ boulders: S.x.boulders, bit: S.x.bit }),
  scene, tapScene: tap, update,
});

/* Merge Garden - an original Pixel Pocket merge game */
const W = 320, H = 200;
PP.screen(W, H, '#4a8a4a');
const g = PP.x;
const PAL = { k: '#1e1e2e', g: '#5ad06a', G: '#2a8a3a', b: '#a06a3a', B: '#6a4020', s: '#8a5a3a', p: '#ff8fb1', P: '#d84a7a', y: '#ffd23f', Y: '#c89a10', r: '#e0503a', w: '#fffdf6', v: '#b06ae0', V: '#6a3a9a', c: '#7fe3ff', o: '#ffa040' };
const ROWS = [
  ['............', '............', '............', '............', '............', '.....kk.....', '....kbbk....', '...kbbbbk...', '...kbBbbk...', '....kbbk....', '.....kk.....', '............'],
  ['............', '............', '............', '....kk.kk...', '...kggkggk..', '...kgGkGgk..', '....kkgkk...', '......gk....', '.....kgk....', '...kssssk...', '..kssssssk..', '...kkkkkk...'],
  ['............', '............', '.....kk.....', '....kppk....', '....kPpk....', '.....kk.....', '..kk.kg.kk..', '.kggkkgkggk.', '..kkk.gkkk..', '...kssssk...', '..kssssssk..', '...kkkkkk...'],
  ['....kk.kk...', '...kppkppk..', '..kkpkykpkk.', '.kpppyyypppk', '..kkpkykpkk.', '...kppkppk..', '....kkgkk...', '.kk...gk.kk.', 'kggkk.gkkggk', '.kkkssssskk.', '..kssssssk..', '...kkkkkk...'],
  ['............', '....kkkk....', '..kkggggkk..', '.kgggrggggk.', '.kggggggrgk.', 'kgrgggGggggk', 'kggggrggGgrk', 'kgGgggggggGk', '.kggGggrggk.', '..kkkbbkkk..', '....kbbk....', '...kkkkkk...'],
  ['............', '.....kk.....', '....kggk....', '...kgggGk...', '..kggGgggk..', '...kgggGk...', '....kbbk....', '.....kbk....', '.....kbk....', '.....kbk....', '....kbbbk...', '...kkkkkk...'],
  ['...kkkkkk...', '..kggggggk..', '.kgrgggggrk.', 'kggggrgggggk', 'kgGgggggrgGk', 'kgggrgGggggk', '.kgggggrggk.', '..kkkbbkkk..', '....kbbk....', '....kbbk....', '...kbbbbk...', '..kkkkkkkk..'],
  ['..kkkkkkkk..', '.kggggGgggk.', 'kgggGgggggGk', 'kgGgggggGggk', 'kggggGggggGk', 'kgGggggGgggk', '.kgggGgggGk.', '..kkkbbkkk..', '....kbbk....', '...kbbbbk...', '..kbbkkbbk..', '.kkkk..kkkk.'],
  ['..kkkkkkkk..', '.kyyyyYyyyk.', 'kyywyYyyyyYk', 'kyYyyyywYyyk', 'kyyyyYyyyyYk', 'kyYyyyyYyywk', '.kyyyYyyyYk.', '..kkkbbkkk..', '....kbbk....', '...kbbbbk...', '..kbbkkbbk..', '.kkkk..kkkk.'],
  ['.c.kkkkkk.c.', '.kvvvvVvvvk.', 'kvvcvVvvvcVk', 'kvVvvvvvVvvk', 'kvvvcVvvvvVk', 'kvVvvvvVcvvk', '.kvvvVvvvVk.', 'c.kkkbbkkk.c', '....kbbk....', '...kbbbbk...', '..kbbkkbbk..', '.kkkk..kkkk.'],
];
const IMG = ROWS.map(r => PP.sprite(r, PAL, 2));
const NAMES = ['SEED', 'SPROUT', 'BUD', 'FLOWER', 'BERRY BUSH', 'SAPLING', 'APPLE TREE', 'BIG OAK', 'GOLDEN TREE', 'MAGIC TREE'];
const COLS = 6, ROWSN = 4, TS = 30, GX = 66, GY = 30;
const VISS = [PP.sprite(['.k...k..', 'kwk.kwk.', 'kpk.kpk.', 'kwkkkwk.', 'kwwwwwwk', 'kwkwwkwk', 'kwwppwwk', '.kwwwwk.', '..kkkk..'], PAL, 2), PP.sprite(['k.....k.', 'kok.kok.', 'kooooook', 'kokoookok'.slice(0, 8), 'kooooook', 'kowppwok', '.kooook.', '..kkkk..'], PAL, 2), PP.sprite(['.kk..kk.', 'kbbkkbbk', 'kbbbbbbk', 'kbkbbkbk', 'kbbbbbbk', 'kbwBBwbk', '.kbbbbk.', '..kkkk..'], PAL, 2)];
const VISC = ['#3f7ad9', '#e0503a', '#ffc22b', '#b06ae0', '#3fbf5a'];
const def = { grid: new Array(COLS * ROWSN).fill(-1), coins: 0, stars: 0, energy: 20, bag: 0, emax: 0, regen: 0, found: 0, last: Date.now(), won: false };
let S = Object.assign({}, def, PP.load('merge-garden', {})); if (!S.grid || S.grid.length !== COLS * ROWSN) S.grid = def.grid.slice();
let orders = [], drag = null, regenT = 0, saveT = 0, prodT = 0, msg = '', msgT = 0, pop = [], celebrate = 0;
const emax = () => 20 + S.emax * 5, regenTime = () => 4 * Math.pow(.82, S.regen);
/* offline energy */
{ const away = (Date.now() - (S.last || Date.now())) / 1000; S.energy = Math.min(emax(), S.energy + Math.floor(away / regenTime())); }
const cellXY = i => [GX + (i % COLS) * (TS + 1), GY + Math.floor(i / COLS) * (TS + 1)];
function cellAt(p) { for (let i = 0; i < S.grid.length; i++) { const [x, y] = cellXY(i); if (PP.inRect(p, x, y, TS, TS)) return i; } return -1; }
function newOrder(k) { const top = Math.max(2, Math.min(9, S.found + 1)); const tier = PP.ri(1, top); orders[k] = { tier, reward: Math.round(12 * Math.pow(2.1, tier)), col: PP.pick(VISC), v: PP.ri(0, 2), wait: 0 }; }
for (let k = 0; k < 3; k++) newOrder(k);
function spawnSeed() {
  const free = S.grid.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0);
  if (!free.length) { msg = 'GARDEN FULL - MERGE OR SELL!'; msgT = 1.4; PP.sfx('tick'); return; }
  if (S.energy < 1) { msg = 'NO ENERGY - WAIT A MOMENT'; msgT = 1.4; PP.sfx('tick'); return; }
  S.energy--; const i = PP.pick(free); let t = 0; if (Math.random() < S.bag * .12) t = 1; if (Math.random() < S.bag * .04) t = 2; S.grid[i] = t; pop.push({ i, t: .25 }); PP.sfx('pop'); note(t);
}
function note(t) { if (t > S.found) { S.found = t; msg = 'NEW PLANT: ' + NAMES[t] + '!'; msgT = 2; PP.sfx('power'); if (t === 9 && !S.won) { S.won = true; celebrate = 4; PP.sfx('win'); msg = 'YOU GREW THE MAGIC TREE!'; msgT = 4; } } }
const UPG = [
  { n: 'BETTER BAG', d: 'SEEDS GROW BIGGER', key: 'bag', max: 6, cost: l => Math.round(60 * Math.pow(2.6, l)) },
  { n: 'MORE ENERGY', d: '+5 ENERGY MAX', key: 'emax', max: 6, cost: l => Math.round(40 * Math.pow(2.3, l)) },
  { n: 'FAST REFILL', d: 'ENERGY COMES BACK FASTER', key: 'regen', max: 6, cost: l => Math.round(50 * Math.pow(2.4, l)) },
];
const rate = t => t >= 3 ? Math.pow(t - 2, 1.7) * .25 : 0;
const MUS_G = PP.genSong('merge-garden', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; if (celebrate > 0) celebrate -= dt; pop.forEach(p => p.t -= dt); pop = pop.filter(p => p.t > 0);
  regenT += dt; if (S.energy < emax() && regenT >= regenTime()) { regenT = 0; S.energy++; } if (S.energy >= emax()) regenT = 0;
  prodT += dt; if (prodT >= 1) { prodT -= 1; let c = 0; S.grid.forEach((t, i) => { if (t >= 3) { const r = rate(t); c += r; if (Math.random() < .12) { const [x, y] = cellXY(i); PP.floatText('+' + Math.ceil(r * 8), x + 15, y + 4, '#ffd23f'); } } }); S.coins += c; }
  orders.forEach((o, k) => { if (o.done) { o.wait -= dt; if (o.wait <= 0) newOrder(k); } });
  saveT += dt; if (saveT > 3) { saveT = 0; S.last = Date.now(); PP.save('merge-garden', S); }
  const p = PP.ptr;
  if (p.hit) {
    const i = cellAt(p); if (i >= 0 && S.grid[i] >= 0) { drag = { from: i, t: S.grid[i], x: p.x, y: p.y, moved: false }; S.grid[i] = -1; return; }
    if (PP.inRect(p, 4, 160, 56, 34)) return spawnSeed();
    UPG.forEach((u, k) => { if (PP.inRect(p, 260, 30 + k * 40, 56, 36)) { const l = S[u.key]; if (l >= u.max) return; const c = u.cost(l); if (S.coins >= c) { S.coins -= c; S[u.key]++; PP.sfx('coin'); msg = u.n + ' UPGRADED!'; msgT = 1.2; } else { PP.sfx('tick'); msg = 'NEED ' + PP.fmt(c) + ' COINS'; msgT = 1; } } });
  }
  if (PP.hit('Space', 'KeyS')) spawnSeed();
  if (drag) { if (Math.hypot(p.x - drag.x, p.y - drag.y) > 3) drag.moved = true; drag.x = p.x; drag.y = p.y;
    if (!p.down) { drop(); drag = null; } }
}
function drop() {
  const p = PP.ptr, i = cellAt(p);
  /* order cards */
  for (let k = 0; k < 3; k++) if (PP.inRect(p, 4, 30 + k * 42, 58, 40)) { const o = orders[k]; if (!o.done && o.tier === drag.t) { S.coins += o.reward; S.stars++; o.done = true; o.wait = 1.5; PP.sfx('win'); PP.burst(33, 50 + k * 42, 16, ['#ffd23f', '#fff', o.col], 70); PP.floatText('+' + PP.fmt(o.reward), 33, 40 + k * 42, '#ffd23f'); return; } }
  /* sell bin */
  if (PP.inRect(p, 260, 160, 56, 34)) { const v = Math.round(3 * Math.pow(2, drag.t)); S.coins += v; PP.sfx('coin'); PP.floatText('+' + v, 288, 160, '#ffd23f'); return; }
  if (i < 0) { S.grid[drag.from] = drag.t; return; }
  if (i === drag.from) { S.grid[i] = drag.t; return; }
  if (S.grid[i] === drag.t && drag.t < 9) { const nt = drag.t + 1; S.grid[i] = nt; pop.push({ i, t: .3 }); const [x, y] = cellXY(i); PP.burst(x + 15, y + 15, 14, ['#ffd23f', '#9fffb0', '#fff'], 60); PP.sfx(nt >= 6 ? 'power' : 'coin'); S.coins += nt; note(nt); return; }
  if (S.grid[i] < 0) { S.grid[i] = drag.t; PP.sfx('tick'); return; }
  const other = S.grid[i]; S.grid[i] = drag.t; S.grid[drag.from] = other; PP.sfx('tick');
}
function tile(t, x, y, sc = 1) { if (sc === 1) g.drawImage(IMG[t], x + 3, y + 3); else { const s = 24 * sc; g.drawImage(IMG[t], x + 15 - s / 2, y + 15 - s / 2, s, s); } }
function draw() {
  /* background meadow */
  g.fillStyle = '#4a8a4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#5a9a50'; for (let i = 0; i < 90; i++) g.fillRect((i * 97) % W, (i * 53) % H, 2, 1);
  /* fence */
  PP.rect(0, 22, W, 2, '#c89a60'); for (let x = 2; x < W; x += 12) PP.rect(x, 16, 3, 10, '#e0b880');
  PP.text('MERGE GARDEN', W / 2, 4, { a: 'c', c: '#fff', sh: '#2a5a2a' });
  /* coins / energy */
  PP.text('$ ' + PP.fmt(Math.floor(S.coins)), 6, 4, { c: '#ffd23f', sh: '#000' }); PP.text('* ' + S.stars, W - 6, 4, { a: 'r', c: '#fff', sh: '#000' });
  /* soil grid */
  PP.rect(GX - 3, GY - 3, COLS * (TS + 1) + 5, ROWSN * (TS + 1) + 5, '#5a3a20');
  for (let i = 0; i < S.grid.length; i++) { const [x, y] = cellXY(i); PP.rect(x, y, TS, TS, (i + Math.floor(i / COLS)) % 2 ? '#8a5a34' : '#7a4e2c'); g.fillStyle = '#6a4224'; g.fillRect(x + 4, y + 22, 3, 1); g.fillRect(x + 20, y + 8, 2, 1);
    const t = S.grid[i]; if (t >= 0) { const pp = pop.find(q => q.i === i); const sc = pp ? 1 + pp.t * 1.5 : 1 + Math.sin(PP.time * 2 + i) * .02; tile(t, x, y, sc);
      if (drag && drag.t === t && t < 9) { g.strokeStyle = Math.sin(PP.time * 8) > 0 ? '#ffd23f' : '#fff'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, TS - 1, TS - 1); } } }
  /* orders */
  for (let k = 0; k < 3; k++) { const o = orders[k], y = 30 + k * 42; PP.box(4, y, 58, 40, o.done ? '#3a6a3a' : '#fffdf6', '#1e1e2e');
    if (o.done) { PP.text('THANKS!', 33, y + 16, { a: 'c', c: '#9fffb0' }); continue; }
    g.fillStyle = o.col; g.fillRect(8, y + 28, 18, 9); g.drawImage(VISS[o.v || 0], 9, y + 4 + Math.round(Math.sin(PP.time * 3 + k))); g.drawImage(IMG[o.tier], 30, y + 4, 24, 24);
    const ok = drag && drag.t === o.tier; PP.text('$' + PP.fmt(o.reward), 44, y + 30, { a: 'c', c: ok ? '#3fbf5a' : '#c07020' }); if (ok) { g.strokeStyle = '#3fbf5a'; g.lineWidth = 2; g.strokeRect(4, y, 58, 40); } }
  /* seed bag */
  const can = S.energy > 0; if (PP.button('', 4, 160, 56, 34, { fill: can ? '#c89a60' : '#8a7a60', hover: '#e0b880' })) {}
  g.drawImage(IMG[0], 4, 158, 24, 24); PP.text('SEEDS', 42, 166, { a: 'c', c: '#1e1e2e' }); PP.text('+1', 42, 176, { a: 'c', c: '#1e1e2e' });
  /* energy bar */
  PP.text('ENERGY ' + S.energy + '/' + emax(), GX, 160, { c: '#fff', sh: '#000' }); PP.rect(GX, 170, 186, 6, '#1e1e2e'); PP.rect(GX + 1, 171, 184 * S.energy / emax(), 4, '#7fe3ff');
  if (S.energy < emax()) PP.rect(GX + 1, 176, 184 * regenT / regenTime(), 1, '#ffffff88');
  /* collection */
  for (let t = 0; t < 10; t++) { const x = GX + t * 18.6, y = 180; if (t <= S.found) g.drawImage(IMG[t], x, y, 16, 16); else { PP.rect(x + 2, y + 2, 12, 12, '#00000033'); PP.text('?', x + 8, y + 5, { a: 'c', c: '#ffffff66' }); } }
  /* upgrades */
  UPG.forEach((u, k) => { const y = 30 + k * 40, l = S[u.key], c = u.cost(l), max = l >= u.max; PP.box(260, y, 56, 36, max ? '#3a6a3a' : S.coins >= c ? '#ffc22b' : '#8a7a60', '#1e1e2e', '#ffffff55');
    PP.text(u.n.split(' ')[0], 288, y + 4, { a: 'c', c: '#1e1e2e' }); PP.text(u.n.split(' ')[1], 288, y + 12, { a: 'c', c: '#1e1e2e' }); PP.text(max ? 'MAX' : '$' + PP.fmt(c), 288, y + 24, { a: 'c', c: max ? '#9fffb0' : '#5a3a10' });
    for (let j = 0; j < u.max; j++) PP.rect(264 + j * 8, y + 32, 6, 2, j < l ? '#1e1e2e' : '#00000033'); });
  /* sell bin */
  PP.box(260, 160, 56, 34, drag ? '#e0503a' : '#6a4a3a', '#1e1e2e'); PP.text('SELL', 288, 166, { a: 'c', c: '#fff' }); PP.text(drag ? '$' + Math.round(3 * Math.pow(2, drag.t)) : 'DRAG HERE', 288, 178, { a: 'c', c: '#ffffffcc' });
  if (drag) { g.globalAlpha = .9; g.drawImage(IMG[drag.t], drag.x - 15, drag.y - 18, 30, 30); g.globalAlpha = 1; PP.text(NAMES[drag.t], drag.x, drag.y + 14, { a: 'c', c: '#fff', sh: '#000' }); }
  PP.drawParts();
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(W / 2 - w / 2, 150, w, 12, '#1e1e2e', '#000'); PP.text(msg, W / 2, 153, { a: 'c', c: '#ffd23f' }); }
  if (celebrate > 0) { for (let i = 0; i < 6; i++) { g.fillStyle = PP.pick(['#ffd23f', '#7fe3ff', '#b06ae0', '#fff']); g.fillRect(PP.rnd(0, W), PP.rnd(0, H), 2, 2); } }
  if (!S.found && !S.stars && S.coins < 1) { const m = 'TAP SEEDS, THEN DRAG MATCHING PLANTS TOGETHER', w = PP.tw(m) + 12; PP.box(W / 2 - w / 2, 150, w, 12, '#1e1e2e', '#000'); PP.text(m, W / 2, 153, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

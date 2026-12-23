/* Merge Garden - an original Pixel Pocket merge game */
const W = 320, H = 200;
const g = ART.start(W, H, '#4a8a4a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


/* the ten plants, painted 78x78 with their roots at the bottom */
const plantA = t => art('pl' + t, 78, 78, c => { const X = 39, G1 = '#4ac84a', G2 = '#2a8a3a', G3 = '#a0ec70', leaf = (x, y, a, r, f = G1) => { c.save(); c.translate(x, y); c.rotate(a); el(c, r * .8, 0, r, r * .52, K); el(c, r * .8, 0, r - 3, r * .52 - 3, f); el(c, r * .7, -r * .14, r * .5, 1, G3); c.restore(); }, blob = (P, f, d, l) => { for (const [x, y, r] of P) el(c, x, y, r + 3, r + 3, K); for (const [x, y, r] of P) el(c, x, y, r, r, d); for (const [x, y, r] of P) el(c, x - 2, y - 3, r - 4, r - 4, f); for (const [x, y, r] of P) el(c, x - r * .35, y - r * .45, r * .36, r * .22, l); }, stem = (h, w = 5) => { Q(c, X - w / 2 - 3, 74 - h, w + 6, h, K); Q(c, X - w / 2, 74 - h, w, h, G2); }, trunk = (w, h, f = '#a8683c') => { tri(c, [[X - w - 6, 77], [X - w * .6, 77 - h], [X + w * .6, 77 - h], [X + w + 6, 77]], K); tri(c, [[X - w - 1, 74], [X - w * .6 + 3, 77 - h], [X + w * .6 - 3, 77 - h], [X + w + 1, 74]], f); Q(c, X - w * .4, 80 - h, 3, h - 8, ART.mix(f, '#ffffff', .4)); }, fr = (x, y, q, r = 5) => { el(c, x, y, r + 2, r + 2, K); el(c, x, y, r, r, q); el(c, x - 2, y - 2, 1.6, 1.6, '#ffffff'); };
  if (t === 0) { el(c, X, 54, 18, 20, K); el(c, X, 54, 15, 17, '#c8803a'); el(c, X - 5, 47, 6, 8, '#ffc88a'); line(c, X + 4, 40, X + 8, 66, '#8a4e2c', 3); tri(c, [[X - 6, 37], [X + 6, 37], [X, 25]], K); tri(c, [[X - 3, 36], [X + 3, 36], [X, 29]], '#ffe0a0'); }
  else if (t === 1) { stem(32); leaf(X, 44, -.55, 15); leaf(X, 44, 3.7, 15); }
  else if (t === 2) { stem(40); leaf(X, 62, -.4, 13); leaf(X, 58, 3.6, 13); el(c, X, 28, 13, 17, K); el(c, X, 28, 10, 14, '#ff8ac0'); el(c, X - 3, 23, 4, 7, '#ffd0e4'); tri(c, [[X - 12, 34], [X + 12, 34], [X, 48]], K); tri(c, [[X - 9, 36], [X + 9, 36], [X, 45]], G1); }
  else if (t === 3) { stem(38); leaf(X, 64, -.35, 15); leaf(X, 60, 3.5, 15); for (let k = 0; k < 6; k++) el(c, X + Math.cos(k * 1.047) * 15, 28 + Math.sin(k * 1.047) * 15, 13, 13, K); for (let k = 0; k < 6; k++) { el(c, X + Math.cos(k * 1.047) * 15, 28 + Math.sin(k * 1.047) * 15, 10, 10, '#ff7ab8'); el(c, X - 2 + Math.cos(k * 1.047) * 16, 25 + Math.sin(k * 1.047) * 16, 4, 3, '#ffc8e0'); } el(c, X, 28, 11, 11, K); el(c, X, 28, 8, 8, '#ffd92a'); el(c, X - 2, 26, 3, 2, '#fff8c0'); }
  else if (t === 4) { blob([[20, 54, 15], [58, 54, 15], [39, 44, 19], [30, 62, 12], [48, 62, 12]], G1, G2, G3); for (const [x, y] of [[20, 48], [34, 38], [52, 44], [40, 56], [60, 58], [24, 62]]) fr(x, y, '#ff4a5a', 5); }
  else if (t === 5) { trunk(5, 30); blob([[39, 40, 15], [39, 24, 12], [28, 34, 9], [50, 34, 9]], G1, G2, G3); }
  else if (t === 6) { trunk(7, 26); blob([[22, 38, 15], [56, 38, 15], [39, 26, 18], [39, 44, 14]], G1, G2, G3); for (const [x, y] of [[20, 36], [36, 20], [56, 30], [44, 42], [28, 48]]) fr(x, y, '#ff5a4a', 5.5); }
  else if (t === 7) { trunk(10, 24); blob([[17, 40, 14], [61, 40, 14], [28, 24, 16], [50, 24, 16], [39, 40, 17], [39, 16, 13]], '#3ab05a', '#1e7a44', '#8aec80'); fr(26, 44, '#c8803a', 4); fr(54, 34, '#c8803a', 4); }
  else if (t === 8) { trunk(9, 24, '#c87a3a'); blob([[17, 40, 14], [61, 40, 14], [28, 24, 16], [50, 24, 16], [39, 40, 17], [39, 16, 13]], '#ffd22a', '#e8921a', '#fff8b0'); for (const [x, y] of [[22, 30], [44, 18], [58, 42], [36, 44]]) { Q(c, x - 5, y - 1, 11, 2, '#ffffff'); Q(c, x - 1, y - 5, 2, 11, '#ffffff'); } }
  else { trunk(9, 24, '#7a5ae0'); blob([[17, 40, 14], [61, 40, 14], [28, 24, 16], [50, 24, 16], [39, 40, 17], [39, 16, 13]], '#c87aff', '#7a3ad8', '#ffd0ff'); for (const [x, y, q] of [[18, 36, '#7ff0ff'], [40, 14, '#ffe95a'], [58, 34, '#ff8ac0'], [34, 42, '#7ff0ff'], [50, 50, '#ffe95a']]) fr(x, y, q, 4.5); } });
const NAMES = ['SEED', 'SPROUT', 'BUD', 'FLOWER', 'BERRY BUSH', 'SAPLING', 'APPLE TREE', 'BIG OAK', 'GOLDEN TREE', 'MAGIC TREE'];
const COLS = 6, ROWSN = 4, TS = 30, GX = 66, GY = 30;
const VISS = ['cat', 'fox', 'bear'];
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
const plant = (t, x, y, k = 1, o) => { if (t === 9) ART.glow(x, y, 18 * k, '#e0a0ff', .6); if (t === 8) ART.glow(x, y, 16 * k, '#ffe95a', .5); ART.put(plantA(t), x, y, k / 3, o); };
function tile(t, x, y, sc = 1, i = 0) { ART.shade(x + 15, y + 26.4, 8, 2, .3); plant(t, x + 15, y + 27 - 12.5 * sc, sc, { rot: Math.sin(PP.time * 1.8 + i) * .035 }); if (t >= 8) { const u = (PP.time * .7 + i * .37) % 1; ART.star(x + 6 + (i * 7) % 18, y + 18 - u * 14, 1, .4 * Math.sin(u * 3.14)); } }
function draw() {
  ART.pace();
  still('mg', c => { ART.sky(c, 0, 0, 960, 70, '#6ac8ff', '#c8f0ff', 5); for (let x = -10; x < 980; x += 46) { el(c, x, 62 + (x * 7) % 9, 34, 26, '#2f8a48'); el(c, x - 4, 56 + (x * 7) % 9, 26, 18, '#4ab85a'); } ART.sky(c, 0, 70, 960, 530, '#8ae06a', '#5ab84a', 9); for (let i = 0; i < 90; i++) { const x = (i * 157) % 956, y = 88 + (i * 89) % 500; line(c, x, y, x - 3, y - 7, '#3a9a40', 2); line(c, x + 3, y, x + 6, y - 6, '#3a9a40', 2); if (i % 4 === 0) { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) el(c, x + 22 + a, y + b, 3, 3, ['#ffffff', '#ffc8e4', '#fff0a0'][i % 3]); el(c, x + 22, y, 2, 2, '#ffb02a'); } }
    Q(c, 0, 52, 960, 9, K); Q(c, 0, 54, 960, 5, '#fff8ec'); Q(c, 0, 68, 960, 9, K); Q(c, 0, 70, 960, 5, '#fff8ec'); for (let x = 6; x < 960; x += 36) { tri(c, [[x - 2, 50], [x + 7, 38], [x + 16, 50]], K); Q(c, x - 2, 49, 18, 34, K); tri(c, [[x + 1, 50], [x + 7, 42], [x + 13, 50]], '#ffffff'); Q(c, x + 1, 49, 12, 31, '#ffffff'); Q(c, x + 9, 50, 4, 30, '#d8d0e8'); }
    const X = (GX - 5) * 3, Y = (GY - 5) * 3, w = (COLS * (TS + 1) + 9) * 3, h = (ROWSN * (TS + 1) + 9) * 3; Q(c, X + 6, Y + 9, w, h, 'rgba(20,60,30,.35)'); Q(c, X, Y, w, h, K); Q(c, X + 3, Y + 3, w - 6, h - 6, '#d8904a'); Q(c, X + 3, Y + 3, w - 6, 5, '#ffd098'); Q(c, X + 12, Y + 12, w - 24, h - 24, K);
    for (let i = 0; i < COLS * ROWSN; i++) { const [a, b] = cellXY(i), x = a * 3, y = b * 3; Q(c, x, y, 90, 90, (i + Math.floor(i / COLS)) % 2 ? '#a8683c' : '#985a32'); Q(c, x, y, 90, 4, '#c88a58'); Q(c, x, y + 84, 90, 6, '#7a4426'); for (let k = 0; k < 3; k++) { Q(c, x + 8 + (k * 31 + i * 13) % 66, y + 18 + k * 24, 12, 4, '#7a4426'); el(c, x + 14 + (k * 47 + i * 29) % 62, y + 26 + k * 21, 3, 2, '#d89a68'); } } });
  PP.text('MERGE GARDEN', W / 2, 3, { a: 'c', c: '#fff', sh: K });
  ART.panel(2, 1, 58, 13, '#24285c'); ART.coin(9, 7.4, .8, PP.time); PP.text(PP.fmt(Math.floor(S.coins)), 17, 4, { c: '#ffd23f' }); ART.panel(W - 42, 1, 40, 13, '#24285c'); ART.star(W - 34, 7.4, 1, .5); PP.text('' + S.stars, W - 26, 4, { c: '#fff' });
  for (let i = 0; i < S.grid.length; i++) { const [x, y] = cellXY(i), t = S.grid[i]; if (t >= 0) { const pp = pop.find(q => q.i === i); const sc = pp ? 1 + pp.t * 1.5 : 1;
      if (drag && drag.t === t && t < 9) { const b = .5 + Math.sin(PP.time * 6) * .3; ART.glow(x + 15, y + 15, 24, '#fff4a0', .5 + b * .4); g.strokeStyle = '#ffe95a'; g.lineWidth = 1.4; g.strokeRect(x + 1, y + 1, TS - 2, TS - 2); } tile(t, x, y, sc, i); } }
  /* orders */
  for (let k = 0; k < 3; k++) { const o = orders[k], y = 30 + k * 42, ok = drag && !o.done && drag.t === o.tier; ART.panel(4, y, 58, 39, o.done ? '#a0f08a' : ok ? '#d8ffc0' : '#fff8e4', ok ? '#2a9a3a' : K);
    if (o.done) { ART.face(VISS[o.v || 0], 33, y + 13 - Math.abs(Math.sin(PP.time * 8)) * 2, .9, {}, undefined, 1); PP.text('THANKS!', 33, y + 28, { a: 'c', c: '#1a6a2a' }); continue; }
    ART.face(VISS[o.v || 0], 17, y + 15 + Math.sin(PP.time * 3 + k) * .7, 1); plant(o.tier, 45, y + 15, .95); PP.rect(8, y + 28, 50, 9, '#24285c'); PP.text('$' + PP.fmt(o.reward), 33, y + 29.4, { a: 'c', c: ok ? '#8aff8a' : '#ffd23f' }); }
  /* seed bag */
  const can = S.energy > 0; if (PP.button('', 4, 160, 56, 34, { fill: can ? '#ffd88a' : '#b8b0a8' })) {}
  ART.put(art('bag', 66, 78, c => { tri(c, [[14, 22], [52, 22], [64, 74], [2, 74]], K); el(c, 33, 60, 31, 17, K); tri(c, [[17, 26], [49, 26], [59, 70], [7, 70]], '#d8904a'); el(c, 33, 60, 27, 13, '#d8904a'); el(c, 22, 44, 6, 14, '#ffc88a'); el(c, 33, 16, 20, 10, K); el(c, 33, 15, 16, 7, '#d8904a'); el(c, 33, 13, 12, 4, '#7a4426'); Q(c, 13, 22, 40, 7, K); Q(c, 15, 23, 36, 4, '#ff5a5a'); el(c, 33, 52, 11, 11, '#fff4dc'); el(c, 33, 54, 4, 5, '#4ac84a'); }), 18, 177, .3334); PP.text('SEEDS', 43, 167, { a: 'c', c: K }); PP.text('+1', 43, 178, { a: 'c', c: '#1a7a2a' });
  /* energy bar */
  PP.text('ENERGY ' + S.energy + '/' + emax(), GX, 160.4, { c: '#fff', sh: K }); ART.bar(GX, 168.6, 186, 7, S.energy / emax(), '#5ad8ff');
  if (S.energy < emax()) PP.rect(GX + 1, 173.8, 184 * regenT / regenTime(), 1, '#ffffff');
  /* collection */
  for (let t = 0; t < 10; t++) { const x = GX + t * 18.6, y = 179; PP.box(x, y, 17, 18, t <= S.found ? '#c8f0a0' : '#3f8a42', K); if (t <= S.found) plant(t, x + 8.5, y + 9, .62); else PP.text('?', x + 8.6, y + 6, { a: 'c', c: '#a0e08a' }); }
  /* upgrades */
  UPG.forEach((u, k) => { const y = 30 + k * 40, l = S[u.key], c = u.cost(l), max = l >= u.max; PP.button('', 260, y, 56, 35, { fill: max ? '#8ae06a' : S.coins >= c ? '#ffd23f' : '#c0c4d8' });
    PP.text(u.n.split(' ')[0], 288, y + 3, { a: 'c', c: K }); PP.text(u.n.split(' ')[1], 288, y + 11, { a: 'c', c: K }); PP.text(max ? 'MAX' : '$' + PP.fmt(c), 288, y + 20.4, { a: 'c', c: max ? '#1a5a2a' : '#8a3a10' });
    for (let j = 0; j < u.max; j++) { PP.rect(264 + j * 8.2, y + 29.4, 7, 3.4, K); PP.rect(264.8 + j * 8.2, y + 30, 5.4, 2.2, j < l ? '#5aff7a' : '#ffffff66'); } });
  /* sell bin */
  ART.panel(260, 160, 56, 34, drag ? '#ff7a6a' : '#7a84b8'); PP.text('SELL', 288, 166, { a: 'c', c: '#fff', sh: K }); PP.text(drag ? '$' + Math.round(3 * Math.pow(2, drag.t)) : 'DRAG HERE', 288, 180, { a: 'c', c: drag ? '#fff4a0' : '#ffffff' });
  if (drag) { ART.shade(drag.x, drag.y + 12, 9, 2.4, .3); plant(drag.t, drag.x, drag.y - 4, 1.25, { rot: Math.sin(PP.time * 8) * .06 }); PP.text(NAMES[drag.t], drag.x, drag.y + 15, { a: 'c', c: '#fff', sh: K }); }
  PP.drawParts();
  if (msgT > 0) { const w = PP.tw(msg) + 12; ART.panel(W / 2 - w / 2, 149, w, 13, '#24285c', '#ffd23f'); PP.text(msg, W / 2, 152.4, { a: 'c', c: '#ffd23f' }); }
  if (celebrate > 0) for (let i = 0; i < 26; i++) { const u = (PP.time * .5 + i * .137) % 1; g.save(); g.translate((i * 47 + Math.sin(u * 8 + i) * 12) % W, u * H); g.rotate(u * 12 + i); PP.rect(-2, -1, 4, 2.4, ['#ffd23f', '#7fe3ff', '#c87aff', '#ff8ac0'][i % 4]); g.restore(); }
  if (!S.found && !S.stars && S.coins < 1) { const m = 'TAP SEEDS, THEN DRAG MATCHING PLANTS TOGETHER', w = PP.tw(m) + 12; ART.panel(W / 2 - w / 2, 149, w, 13, '#24285c', '#ffd23f'); PP.text(m, W / 2, 152.4, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

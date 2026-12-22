/* Fishing Frenzy - an original Pixel Pocket fishing game */
const W = 320, H = 200;
PP.screen(W, H, '#2a6aa0'); PP.wide = 'in';
const g = PP.x;
const WY = 62; /* water line */
const SPOTS = [
  { name: 'POND', cost: 0, sky: ['#8ad0ff', '#d8f0ff'], water: ['#3a9ac0', '#1a4a7a'], land: '#5ab04a' },
  { name: 'RIVER', cost: 300, sky: ['#ffb080', '#ffe0b0'], water: ['#3aa0a0', '#1a4a5a'], land: '#7a9a3a' },
  { name: 'DEEP SEA', cost: 1200, sky: ['#5a7ad0', '#b0c8ff'], water: ['#2a5ab0', '#0a1a4a'], land: '#c8b080' },
];
/* name, spot, minDepth, maxDepth, value, rarity(0-3), body, belly, fin, pattern, len, fight */
const FISH = [
  ['MINNOW', 0, 0, 50, 4, 0, '#a0b0c0', '#e0e8f0', '#8090a0', 0, 8, .5], ['SUNNY', 0, 10, 70, 8, 0, '#ffb03a', '#ffe080', '#3a8ad0', 2, 10, .7], ['FROG FISH', 0, 30, 100, 14, 1, '#5ab04a', '#c0f0a0', '#3a7a2a', 1, 12, .9],
  ['PERCH', 0, 40, 110, 18, 1, '#c8c040', '#f0f0a0', '#ff6a3a', 2, 13, 1], ['CATFISH', 0, 80, 150, 40, 2, '#6a5a4a', '#a89a88', '#4a3a2a', 0, 18, 1.4], ['GOLD KOI', 0, 60, 150, 120, 3, '#ffd23f', '#fff6c0', '#ff8a3a', 1, 16, 1.6],
  ['TROUT', 1, 0, 70, 16, 0, '#7a9ab0', '#f0d0d0', '#5a7a90', 1, 13, .9], ['BLUE DART', 1, 20, 90, 22, 1, '#3a8ad0', '#b0e0ff', '#1a5a9a', 2, 11, 1.2], ['SALMON', 1, 40, 120, 35, 1, '#ff8a6a', '#ffd0c0', '#c05a4a', 0, 16, 1.3],
  ['PIKE', 1, 70, 150, 60, 2, '#5a8a4a', '#d0e0a0', '#3a5a2a', 2, 20, 1.6], ['STURGEON', 1, 100, 150, 110, 2, '#7a7a8a', '#c0c0c8', '#5a5a6a', 1, 24, 1.8], ['RAINBOW EEL', 1, 90, 150, 260, 3, '#b06ae0', '#ffb0e0', '#3ac8e0', 2, 22, 2],
  ['SARDINE', 2, 0, 60, 20, 0, '#a0c0d8', '#f0f8ff', '#6080a0', 0, 8, .8], ['CLOWN FISH', 2, 20, 90, 45, 1, '#ff8a2a', '#fff', '#1e1e2e', 2, 10, 1.1], ['PUFFER', 2, 40, 120, 70, 1, '#e0d080', '#fff8d0', '#a09040', 1, 12, 1.3],
  ['TUNA', 2, 60, 150, 140, 2, '#2a4a8a', '#c0d0e0', '#ffd23f', 0, 22, 2], ['SWORDFISH', 2, 90, 150, 300, 2, '#3a6aa0', '#d0e0f0', '#2a4a7a', 0, 26, 2.3], ['STAR WHALE', 2, 110, 150, 900, 3, '#1a2a6a', '#8ab0ff', '#ffd23f', 1, 30, 2.6],
];
const RAR = ['COMMON', 'UNCOMMON', 'RARE', 'LEGENDARY'], RCOL = ['#c8d0d8', '#5ad06a', '#4a9ae0', '#ffd23f'];
const RODS = [{ name: 'TWIG ROD', cost: 0, depth: 60, str: 1 }, { name: 'BAMBOO ROD', cost: 150, depth: 95, str: 1.3 }, { name: 'CARBON ROD', cost: 600, depth: 125, str: 1.7 }, { name: 'MASTER ROD', cost: 2000, depth: 150, str: 2.2 }];
const LURES = [{ name: 'WORM', cost: 0, bite: 1, luck: 0 }, { name: 'SPINNER', cost: 120, bite: 1.5, luck: .05 }, { name: 'GLOW LURE', cost: 500, bite: 2, luck: .12 }, { name: 'GOLD FLY', cost: 1500, bite: 2.6, luck: .22 }];
let save = PP.load('fishing-frenzy', { coins: 0, rod: 0, lure: 0, spots: [true, false, false], book: {}, bucket: [], spot: 0 });
let state = 'idle', charge = 0, lure = null, swimmers = [], hooked = null, reel = null, caught = null, menu = null, msg = '', msgT = 0, waves = 0;
function fishAt(spot) { return FISH.map((f, i) => i).filter(i => FISH[i][1] === spot); }
function spawnSwimmer() { const spot = save.spot, list = fishAt(spot); const luck = LURES[save.lure].luck; const wts = list.map(i => [1, .45, .16, .04][FISH[i][5]] * (FISH[i][5] > 0 ? 1 + luck * 6 : 1)); let r = PP.rnd() * wts.reduce((a, b) => a + b, 0), idx = list[0]; for (let k = 0; k < list.length; k++) { r -= wts[k]; if (r <= 0) { idx = list[k]; break; } }
  const f = FISH[idx], d = PP.rnd(f[2], f[3]), dir = PP.rnd() < .5 ? 1 : -1; swimmers.push({ i: idx, x: dir > 0 ? -30 : W + 30, y: WY + 8 + d * .85, dir, sp: PP.rnd(10, 22), wob: PP.rnd(0, 6), interest: 0 }); }
function drawFish(i, x, y, dir, sc = 1) { const f = FISH[i], L = f[10] * sc, h = Math.max(4, L * .45); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1);
  g.fillStyle = '#1e1e2e'; g.beginPath(); g.ellipse(0, 0, L / 2 + 1, h / 2 + 1, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-L / 2 + 1, 0); g.lineTo(-L / 2 - L * .3 - 1, -h / 2 - 1); g.lineTo(-L / 2 - L * .3 - 1, h / 2 + 1); g.fill();
  g.fillStyle = f[8]; g.beginPath(); g.moveTo(-L / 2 + 1, 0); g.lineTo(-L / 2 - L * .3, -h / 2); g.lineTo(-L / 2 - L * .3, h / 2); g.fill(); g.fillRect(-2, -h / 2 - 2, L * .3, 2);
  g.fillStyle = f[6]; g.beginPath(); g.ellipse(0, 0, L / 2, h / 2, 0, 0, 7); g.fill(); g.fillStyle = f[7]; g.beginPath(); g.ellipse(0, h * .2, L / 2 - 1, h * .25, 0, 0, 7); g.fill();
  if (f[9] === 1) { g.fillStyle = f[8]; for (let k = 0; k < 3; k++) g.fillRect(-L * .3 + k * L * .2, -h * .25 + (k % 2), 2, 2); } if (f[9] === 2) { g.fillStyle = f[8]; for (let k = 0; k < 2; k++) g.fillRect(-L * .15 + k * L * .25, -h / 2 + 1, 2, h * .7); }
  if (i === 1 || i === 13) { /* sunny/clown extra */ } if (i === 16) { g.fillStyle = '#1e1e2e'; g.fillRect(L / 2, -1, L * .4, 2); g.fillStyle = '#d0e0f0'; g.fillRect(L / 2, -1, L * .4 - 1, 1); }
  g.fillStyle = '#fff'; g.fillRect(L / 2 - 4, -h * .2 - 1, 3, 3); g.fillStyle = '#1e1e2e'; g.fillRect(L / 2 - 3, -h * .2, 2, 2); g.restore(); }
function cast() { const d = Math.max(8, charge * RODS[save.rod].depth); lure = { x: 120, y: 40, tx: 140 + charge * 150, ty: WY + 8 + d * .85, vx: 0, vy: 0, fly: 1, t: 0, bob: 0 }; lure.vx = (lure.tx - 120) / .6; lure.vy = -60; state = 'cast'; PP.sfx('shoot'); }
const MUS_G = PP.genSong('fishing-frenzy', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; waves += dt;
  if (Math.random() < dt * 1.2 && swimmers.length < 7) spawnSwimmer();
  swimmers.forEach(s => { s.wob += dt * 3; if (!s.chasing) s.x += s.dir * s.sp * dt; }); swimmers = swimmers.filter(s => s.x > -60 && s.x < W + 60);
  if (menu) { menuUpdate(); return; }
  if (state === 'caught') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) { state = 'idle'; caught = null; } return; }
  if (PP.tapped(4, 4, 40, 14)) { menu = 'shop'; PP.sfx('click'); return; } if (PP.tapped(48, 4, 40, 14)) { menu = 'book'; PP.sfx('click'); return; } if (PP.tapped(92, 4, 40, 14)) { menu = 'map'; PP.sfx('click'); return; }
  const press = (PP.ptr.down && PP.ptr.y > 20) || PP.down('Space'), hit = (PP.ptr.hit && PP.ptr.y > 20) || PP.hit('Space'), rel = PP.ptr.up || (!PP.down('Space') && charging && !PP.ptr.down);
  if (state === 'idle') { if (hit) { charging = true; charge = 0; state = 'charge'; } return; }
  if (state === 'charge') { charge = Math.min(1, charge + dt * .8); if (!press) { charging = false; cast(); } return; }
  if (state === 'cast') { lure.t += dt; lure.x += lure.vx * dt; lure.vy += 200 * dt; lure.y += lure.vy * dt; if (lure.y >= WY && lure.fly) { lure.fly = 0; lure.vx = 0; PP.sfx('pop'); PP.burst(lure.x, WY, 6, ['#fff', '#b0e0ff'], 40, .4, 80); } if (!lure.fly) { lure.y = Math.min(lure.ty, lure.y + 40 * dt); lure.vy = 0; if (lure.y >= lure.ty - .5) { state = 'wait'; biteT = 0; } } if (hit && !lure.fly) state = 'reelin'; return; }
  if (state === 'wait') { lure.bob += dt; const bite = LURES[save.lure].bite;
    let best = null, bd = 1e9; for (const s of swimmers) { const d = Math.hypot(s.x - lure.x, s.y - lure.y); if (d < 50 && d < bd) { bd = d; best = s; } }
    if (best) { best.interest += dt * bite * .8; if (best.interest > 1) { best.chasing = true; const dx = lure.x - best.x - best.dir * FISH[best.i][10] / 2, dy = lure.y - best.y; best.dir = dx > 0 ? 1 : -1; best.x += Math.sign(dx) * Math.min(Math.abs(dx), 30 * dt); best.y += Math.sign(dy) * Math.min(Math.abs(dy), 20 * dt); if (Math.abs(dx) < 3 && Math.abs(dy) < 3) { state = 'bite'; biteT = .9; hooked = best; PP.sfx('tick'); } } }
    if (hit) state = 'reelin'; return; }
  if (state === 'bite') { biteT -= dt; lure.bob += dt * 8; if (hit) { startReel(); return; } if (biteT <= 0) { hooked.chasing = false; hooked.interest = -2; hooked = null; state = 'wait'; msg = 'TOO SLOW! IT GOT AWAY'; msgT = 1.2; } return; }
  if (state === 'reelin') { lure.y -= 80 * dt; lure.x += (120 - lure.x) * dt * 2; if (lure.y < WY) { state = 'idle'; lure = null; } return; }
  if (state === 'reel') { const f = FISH[hooked.i], rod = RODS[save.rod]; reel.t += dt;
    reel.tug -= dt; if (reel.tug <= 0) { reel.tug = PP.rnd(.6, 1.8) / f[11]; reel.pull = PP.rnd(.5, 1) * f[11]; PP.sfx('hit'); }
    reel.pull = Math.max(0, reel.pull - dt * 1.5);
    if (press) { reel.dist -= dt * 22 * rod.str / (1 + reel.pull * .8); reel.ten += dt * (.25 + reel.pull * .6) / rod.str * 1.4; } else { reel.dist += dt * (4 + reel.pull * 14); reel.ten -= dt * .7; }
    reel.ten += reel.pull * dt * .25 / rod.str; reel.ten = PP.clamp(reel.ten, 0, 1.2);
    hooked.x = lure.x = 120 + reel.dist * 1.6 + Math.sin(reel.t * 7) * 3 * f[11]; hooked.y = lure.y = WY + 10 + reel.dist * .9; hooked.dir = 1;
    if (reel.ten >= 1) { state = 'idle'; msg = 'SNAP! THE LINE BROKE'; msgT = 1.6; PP.sfx('lose'); PP.shake(4); hooked.chasing = false; hooked.dir = 1; hooked.sp = 60; hooked = null; lure = null; return; }
    if (reel.dist > 110) { state = 'idle'; msg = 'IT SWAM AWAY...'; msgT = 1.6; PP.sfx('lose'); hooked.chasing = false; hooked.dir = 1; hooked = null; lure = null; return; }
    if (reel.dist <= 0) { landFish(); } return; }
}
let charging = false, biteT = 0;
function startReel() { const f = FISH[hooked.i]; state = 'reel'; reel = { dist: 30 + (lure.y - WY) * .4, ten: .2, tug: .3, pull: 0, t: 0 }; PP.sfx('power'); }
function landFish() { const i = hooked.i, f = FISH[i]; swimmers.splice(swimmers.indexOf(hooked), 1); const size = Math.round(f[10] * PP.rnd(1.4, 2.6) * 10) / 10; const val = Math.round(f[4] * (size / (f[10] * 2)));
  const isNew = !save.book[i]; save.book[i] = Math.max(save.book[i] || 0, size); save.coins += val; caught = { i, size, val, isNew }; state = 'caught'; hooked = null; lure = null; PP.sfx(f[5] >= 2 ? 'win' : 'coin'); PP.burst(160, 90, 20, [RCOL[f[5]], '#fff'], 90, .7, 30); PP.save('fishing-frenzy', save); }
function menuUpdate() { if (PP.tapped(W - 40, 6, 34, 14) || PP.hit('Escape')) { menu = null; PP.sfx('click'); return; }
  if (menu === 'shop') { RODS.forEach((r, i) => { if (PP.tapped(20, 44 + i * 30, 130, 26)) { if (save.rod >= i) return; if (i === save.rod + 1 && save.coins >= r.cost) { save.coins -= r.cost; save.rod = i; PP.sfx('power'); PP.save('fishing-frenzy', save); } else PP.sfx('tick'); } });
    LURES.forEach((r, i) => { if (PP.tapped(170, 44 + i * 30, 130, 26)) { if (save.lure >= i) return; if (i === save.lure + 1 && save.coins >= r.cost) { save.coins -= r.cost; save.lure = i; PP.sfx('power'); PP.save('fishing-frenzy', save); } else PP.sfx('tick'); } }); }
  if (menu === 'map') SPOTS.forEach((s, i) => { if (PP.tapped(20 + i * 98, 60, 88, 90)) { if (!save.spots[i]) { if (save.coins >= s.cost) { save.coins -= s.cost; save.spots[i] = true; PP.sfx('power'); } else { PP.sfx('tick'); return; } } save.spot = i; swimmers = []; for (let k = 0; k < 5; k++) { spawnSwimmer(); swimmers[k].x = PP.rnd(20, 300); } menu = null; PP.save('fishing-frenzy', save); } }); }
function drawScene() { const sp = SPOTS[save.spot]; let grd = g.createLinearGradient(0, 0, 0, WY); grd.addColorStop(0, sp.sky[0]); grd.addColorStop(1, sp.sky[1]); g.fillStyle = grd; g.fillRect(0, 0, W, WY);
  g.fillStyle = '#ffffffcc'; for (let i = 0; i < 4; i++) { const x = (i * 97 + waves * 6) % (W + 60) - 30; g.fillRect(x, 14 + i * 7, 24, 5); g.fillRect(x + 5, 11 + i * 7, 12, 4); }
  if (save.spot === 0) { g.fillStyle = '#3a8a3a'; for (let i = 0; i < 8; i++) g.fillRect(180 + i * 18, WY - 14 - (i % 3) * 4, 14, 14 + (i % 3) * 4); } if (save.spot === 1) { g.fillStyle = '#6a7a8a'; g.beginPath(); g.moveTo(160, WY); g.lineTo(220, 22); g.lineTo(270, WY); g.fill(); g.beginPath(); g.moveTo(230, WY); g.lineTo(290, 30); g.lineTo(340, WY); g.fill(); g.fillStyle = '#fff'; g.fillRect(214, 26, 12, 4); }
  if (save.spot === 2) { g.fillStyle = '#ffe080'; g.beginPath(); g.arc(270, 40, 14, 0, 7); g.fill(); }
  grd = g.createLinearGradient(0, WY, 0, H); grd.addColorStop(0, sp.water[0]); grd.addColorStop(1, sp.water[1]); g.fillStyle = grd; g.fillRect(0, WY, W, H - WY);
  g.fillStyle = '#ffffff55'; for (let x = 0; x < W; x += 12) g.fillRect(x + Math.sin(waves * 2 + x) * 2, WY + 1, 6, 1);
  g.fillStyle = '#ffffff22'; for (let i = 0; i < 10; i++) g.fillRect((i * 53 + waves * 4) % W, WY + 20 + (i * 37) % 120, 1, 3);
  /* depth markers */ const rd = RODS[save.rod].depth; g.fillStyle = '#ffffff33'; g.fillRect(310, WY + 8, 2, rd * .85); PP.text(rd + 'M', 308, WY + 10 + rd * .85, { a: 'r', c: '#ffffff66' });
  /* seabed */ g.fillStyle = save.spot === 2 ? '#c8b080' : '#5a4a3a'; for (let x = 0; x < W; x += 8) g.fillRect(x, H - 6 - (Math.sin(x * .1) * 2 + 2), 8, 10); g.fillStyle = '#3a8a4a'; for (let x = 10; x < W; x += 37) { for (let k = 0; k < 4; k++) g.fillRect(x + Math.sin(waves * 2 + k + x) * 2, H - 10 - k * 6, 2, 6); }
  /* dock + fisher */ g.fillStyle = '#1e1e2e'; g.fillRect(0, WY - 12, 112, 6); g.fillStyle = '#a0703a'; g.fillRect(0, WY - 11, 111, 4); g.fillStyle = '#7a502a'; for (let x = 8; x < 110; x += 26) g.fillRect(x, WY - 7, 4, 30);
  const fx = 100, fy = WY - 12; const P = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(fx + a, fy + b, c, d); };
  P(-6, -20, 10, 12, '#1e1e2e'); P(-5, -19, 8, 10, '#ff5a6a'); P(-5, -30, 9, 10, '#1e1e2e'); P(-4, -29, 7, 8, '#f4c8a0'); P(-6, -32, 12, 4, '#ffd23f'); P(-4, -34, 8, 3, '#ffd23f'); P(0, -26, 2, 2, '#1e1e2e'); P(-5, -8, 4, 8, '#3a5aa0'); P(0, -8, 4, 8, '#3a5aa0');
  /* rod */ const tipX = state === 'charge' ? 100 - charge * 18 : 124, tipY = state === 'charge' ? 20 - charge * 6 : 24; g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx + 2, fy - 14); g.lineTo(tipX, tipY); g.stroke(); g.lineWidth = 1;
  if (lure) { g.strokeStyle = '#ffffffaa'; g.beginPath(); g.moveTo(tipX, tipY); const by = lure.y + (state === 'bite' ? Math.sin(lure.bob * 3) * 2 : Math.sin(lure.bob * 2)); g.quadraticCurveTo((tipX + lure.x) / 2, Math.max(tipY, WY) + (state === 'reel' ? 0 : 10), lure.x, by); g.stroke(); g.fillStyle = '#ff5a6a'; g.fillRect(lure.x - 1, by - 1, 3, 3); g.fillStyle = '#fff'; g.fillRect(lure.x - 1, by - 1, 1, 1);
    if (!lure.fly && state !== 'reel') { g.fillStyle = '#fff'; g.fillRect(lure.x - 2, WY - 2 + (state === 'bite' ? Math.sin(lure.bob * 5) * 2 + 2 : 0), 4, 3); g.fillStyle = '#ff5a6a'; g.fillRect(lure.x - 2, WY - 2 + (state === 'bite' ? Math.sin(lure.bob * 5) * 2 + 2 : 0), 4, 1); } }
  swimmers.forEach(s => drawFish(s.i, s.x, s.y + Math.sin(s.wob) * 1.5, s.dir, 1.5)); }
function draw() {
  drawScene();
  if (state === 'bite') { PP.text('!', lure.x, WY - 18, { a: 'c', s: 2, c: '#ff5a6a', sh: '#1e1e2e' }); PP.text('TAP NOW!', W / 2, 140, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); }
  if (state === 'charge') { PP.rect(60, 46, 50, 6, '#1e1e2e'); PP.rect(61, 47, 48 * charge, 4, charge > .8 ? '#ff5a6a' : '#ffd23f'); PP.text('DEPTH ' + Math.round(Math.max(8, charge * RODS[save.rod].depth)) + 'M', 85, 38, { a: 'c', c: '#1e1e2e' }); }
  if (state === 'reel') { const tx = 250; PP.box(tx, 70, 60, 100, '#1e1e2ecc', '#000'); PP.text('PULL', tx + 16, 76, { a: 'c', c: '#fff' }); PP.rect(tx + 10, 86, 12, 70, '#3a3a4a'); const tc = reel.ten > .8 ? '#ff5a5a' : reel.ten > .55 ? '#ffc22b' : '#5ad06a'; PP.rect(tx + 10, 156 - 70 * Math.min(1, reel.ten), 12, 70 * Math.min(1, reel.ten), tc); PP.rect(tx + 8, 86 + 70 * .2, 16, 1, '#ff5a5a');
    PP.text('LINE', tx + 44, 76, { a: 'c', c: '#fff' }); PP.rect(tx + 38, 86, 12, 70, '#3a3a4a'); PP.rect(tx + 38, 156 - 70 * Math.min(1, reel.dist / 110), 12, 70 * Math.min(1, reel.dist / 110), '#3ac8e0'); PP.text('HOLD', tx + 30, 160, { a: 'c', c: '#ffd23f' }); }
  if (state === 'idle' && !menu) PP.text(PP.isTouch ? 'HOLD TO CHARGE, LET GO TO CAST' : 'HOLD SPACE OR CLICK TO CAST', W / 2, 186, { a: 'c', c: '#fff', sh: '#1e1e2e' });
  if (state === 'wait') PP.text('WAITING FOR A BITE... (TAP TO REEL IN)', W / 2, 186, { a: 'c', c: '#ffffffaa', sh: '#1e1e2e' });
  PP.drawParts();
  /* hud */ PP.button('SHOP', 4, 4, 40, 14); PP.button('BOOK', 48, 4, 40, 14); PP.button('MAP', 92, 4, 40, 14); PP.box(W - 74, 4, 70, 14, '#1e1e2e', '#000'); PP.text('$' + PP.fmt(save.coins), W - 39, 8, { a: 'c', c: '#ffd23f' }); PP.text(SPOTS[save.spot].name, W - 39, 22, { a: 'c', c: '#1e1e2e' });
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(W / 2 - w / 2, 100, w, 14, '#1e1e2e', '#000'); PP.text(msg, W / 2, 104, { a: 'c', c: '#ff8f8f' }); }
  if (state === 'caught' && caught) { const f = FISH[caught.i]; g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(70, 40, 180, 120, '#fff6e0', RCOL[f[5]]); PP.box(72, 42, 176, 116, '#fff6e0', RCOL[f[5]]);
    if (caught.isNew) PP.text('NEW FISH!', W / 2, 48, { a: 'c', c: '#ff5a6a' }); PP.text(f[0], W / 2, 58, { a: 'c', s: 2, c: '#1e1e2e' }); drawFish(caught.i, W / 2, 98, 1, 2.6 * Math.min(1, 26 / f[10]) + .4);
    PP.text(RAR[f[5]], W / 2, 124, { a: 'c', c: f[5] === 3 ? '#c09000' : RCOL[f[5]] === '#c8d0d8' ? '#7a8088' : RCOL[f[5]], sh: f[5] ? '#1e1e2e' : 0 }); PP.text(caught.size + ' CM   +$' + caught.val, W / 2, 136, { a: 'c', c: '#1e1e2e' }); PP.text('TAP TO CONTINUE', W / 2, 148, { a: 'c', c: '#888' }); }
  if (menu) drawMenu();
}
function drawMenu() { g.fillStyle = '#1e2a4af0'; g.fillRect(0, 0, W, H); PP.button('BACK', W - 40, 6, 34, 14); PP.text('$' + PP.fmt(save.coins), 8, 8, { c: '#ffd23f' });
  if (menu === 'shop') { PP.text('TACKLE SHOP', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('RODS', 85, 32, { a: 'c', c: '#fff' }); PP.text('LURES', 235, 32, { a: 'c', c: '#fff' });
    [[RODS, 'rod', 20], [LURES, 'lure', 170]].forEach(([arr, key, x]) => arr.forEach((r, i) => { const own = save[key] >= i, next = i === save[key] + 1, y = 44 + i * 30; PP.box(x, y, 130, 26, own ? '#3a6a4a' : next ? '#3a4a7a' : '#2a2a3a', '#000'); PP.text(r.name, x + 6, y + 4, { c: '#fff' }); PP.text(key === 'rod' ? r.depth + 'M DEEP' : 'BITE x' + r.bite, x + 6, y + 14, { c: '#ffffffaa' }); PP.text(own ? (save[key] === i ? 'IN USE' : 'OWNED') : '$' + r.cost, x + 124, y + 9, { a: 'r', c: own ? '#9fffb0' : save.coins >= r.cost && next ? '#ffd23f' : '#ff8f8f' }); })); }
  if (menu === 'book') { const got = Object.keys(save.book).length; PP.text('FISH BOOK  ' + got + '/' + FISH.length, W / 2, 8, { a: 'c', s: 2, c: '#ffd23f' });
    FISH.forEach((f, i) => { const col = i % 6, row = Math.floor(i / 6), x = 8 + col * 52, y = 30 + row * 56; PP.box(x, y, 48, 52, '#2a3a5a', RCOL[f[5]]); if (save.book[i]) { drawFish(i, x + 24, y + 20, 1, Math.min(1.6, 30 / f[10])); PP.text(f[0].length > 8 ? f[0].split(' ')[0] : f[0], x + 24, y + 34, { a: 'c', c: '#fff' }); PP.text(save.book[i] + 'CM', x + 24, y + 43, { a: 'c', c: '#ffffffaa' }); } else { PP.text('?', x + 24, y + 14, { a: 'c', s: 2, c: '#ffffff44' }); PP.text(['POND', 'RIVER', 'SEA'][f[1]], x + 24, y + 38, { a: 'c', c: '#ffffff55' }); } }); }
  if (menu === 'map') { PP.text('FISHING SPOTS', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f' }); SPOTS.forEach((s, i) => { const x = 20 + i * 98; PP.box(x, 60, 88, 90, s.water[0], save.spot === i ? '#ffd23f' : '#000'); g.fillStyle = s.sky[0]; g.fillRect(x + 2, 62, 84, 30); PP.text(s.name, x + 44, 100, { a: 'c', c: '#fff', sh: '#1e1e2e' }); const n = fishAt(i).filter(k => save.book[k]).length; PP.text(n + '/6 FISH', x + 44, 114, { a: 'c', c: '#fff' }); PP.text(save.spots[i] ? (save.spot === i ? 'HERE' : 'GO') : '$' + s.cost, x + 44, 132, { a: 'c', c: save.spots[i] ? '#9fffb0' : '#ffd23f', sh: '#1e1e2e' }); drawFish(fishAt(i)[5], x + 44, 80, 1, .9); }); }
}
for (let k = 0; k < 5; k++) { spawnSwimmer(); swimmers[k].x = PP.rnd(20, 300); }
PP.loop(update, draw);

/* Kite Flyer - an original Pixel Pocket game */
const W = 320, H = 180, GY = 160, WALK = 34;
PP.screen(W, H, '#8ad0f8'); PP.wide = 'in';
const g = PP.x, K = '#000';
let S = PP.load('kite-flyer', { stars: 0, best: 0, kite: 0, own: [1, 0, 0, 0, 0, 0] });
const save = () => PP.save('kite-flyer', S);
const KITES = [
  { n: 'DIAMOND', cost: 0, climb: 1, sink: 1, size: 1, tail: 5, cols: ['#ff5a5a', '#ffd23f'], v: 1 },
  { n: 'DELTA', cost: 60, climb: 1.3, sink: 1.15, size: .9, tail: 3, cols: ['#3aa0ff', '#fff'], v: 1 },
  { n: 'BOX KITE', cost: 120, climb: .85, sink: .7, size: 1.1, tail: 0, cols: ['#ff8a2a', '#5a3a2a'], v: 1 },
  { n: 'FISH', cost: 200, climb: 1.05, sink: .6, size: 1, tail: 4, cols: ['#ff6aa0', '#ffe0f0'], v: 1 },
  { n: 'BUTTERFLY', cost: 300, climb: 1.2, sink: .85, size: .95, tail: 2, cols: ['#b07aff', '#ffd23f'], v: 1 },
  { n: 'DRAGON', cost: 450, climb: 1.1, sink: .9, size: 1.2, tail: 10, cols: ['#3ac85a', '#ff5a3a'], v: 2 },
];
const ZONES = [
  { n: 'THE PARK', at: 0, sky: ['#7ac4f4', '#cfeeff'], gnd: '#5ab84a', g2: '#4aa03a', ob: ['tree', 'bird', 'balloon'] },
  { n: 'THE BEACH', at: 900, sky: ['#5ab8f0', '#e0f6ff'], gnd: '#ecd49a', g2: '#d8bc80', ob: ['gull', 'palm', 'balloon'] },
  { n: 'ROLLING HILLS', at: 2000, sky: ['#88b8e8', '#f0e8d0'], gnd: '#7ac85a', g2: '#5aa84a', ob: ['tree', 'cloud', 'bird'] },
  { n: 'THE CITY', at: 3300, sky: ['#f0a878', '#ffe0b8'], gnd: '#8a8a94', g2: '#6a6a74', ob: ['tower', 'balloon', 'bird', 'cloud'] },
  { n: 'MOUNTAINS', at: 4800, sky: ['#6a88c8', '#e8d8f0'], gnd: '#e8eef8', g2: '#c8d4e8', ob: ['peak', 'cloud', 'bird', 'gull'] },
];
let tumble = 0, state = 'menu', px = 0, kite, Ls, phi, dphi, hearts, inv, dist, starsRun, ribbons, items = [], obs = [], spawnX, ended = 0, endT = 0, wind, gustT, gust, zoneI, msgT, tail = [], BOT = null, stall = 0;
function start() {
  px = 0; Ls = 90; phi = .8; dphi = 0; hearts = 3; inv = 2; dist = 0; starsRun = 0; ribbons = 0; items = []; obs = []; spawnX = 240; ended = 0; endT = 0; wind = 1; gustT = 3; gust = 0; zoneI = 0; msgT = 2.5; tail = []; stall = 0; tumble = 0;
  PP.parts.length = 0; state = 'play'; PP.sfx('click');
}
const KT = () => KITES[S.kite];
function kpos() { const ax = 56, ay = GY - 14; return { x: ax + Math.cos(phi) * Ls, y: ay - Math.sin(phi) * Ls }; }
function zone() { let z = 0; ZONES.forEach((o, i) => { if (dist >= o.at) z = i; }); return z; }
function spawn() {
  const z = ZONES[zoneI], diff = Math.min(1, dist / 5000);
  while (spawnX < px + W + 60) {
    const gap = 70 + Math.random() * 70 - diff * 30; spawnX += gap;
    const t = PP.pick(z.ob);
    if (t === 'tree' || t === 'palm') obs.push({ t, x: spawnX, y: GY, h: 40 + Math.random() * 40 + diff * 20, w: 20 });
    else if (t === 'tower') obs.push({ t, x: spawnX, y: GY, h: 50 + Math.random() * 60 + diff * 20, w: 26 });
    else if (t === 'peak') obs.push({ t, x: spawnX, y: GY, h: 60 + Math.random() * 50 + diff * 20, w: 50 });
    else if (t === 'bird' || t === 'gull') obs.push({ t, x: spawnX + 80, y: 30 + Math.random() * 90, vx: -(18 + Math.random() * 18), ph: Math.random() * 6 });
    else if (t === 'balloon') obs.push({ t, x: spawnX, y: 40 + Math.random() * 70, vy: (Math.random() - .5) * 8, c: PP.pick(['#ff5a5a', '#3aa0ff', '#ffd23f', '#b07aff']) });
    else if (t === 'cloud') obs.push({ t, x: spawnX, y: 24 + Math.random() * 50, w: 34 + Math.random() * 20 });
    // items
    const n = 1 + Math.floor(Math.random() * 3), iy = 30 + Math.random() * 100;
    for (let i = 0; i < n; i++) items.push({ t: Math.random() < .12 ? 'ribbon' : Math.random() < .08 ? 'feather' : 'star', x: spawnX + 30 + i * 14, y: iy + Math.sin(i) * 8 });
  }
}
PP.loop(update, render);
const MUS_G = PP.genSong('kite-flyer', true);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  const k = KT();
  px += WALK * dt; dist = px / 3; inv -= dt;
  const zi = zone(); if (zi !== zoneI) { zoneI = zi; msgT = 2.5; PP.sfx('power'); }
  // wind
  gustT -= dt; if (gustT <= 0) { gust = Math.random() < .5 ? .5 + Math.random() * .4 : -(.2 + Math.random() * .3); gustT = 3 + Math.random() * 4; }
  wind += ((1 + gust) - wind) * Math.min(1, dt * 1.5);
  const pull = BOT ? BOT() : (PP.ptr.down || PP.down(' ', 'ArrowUp', 'w'));
  // kite dynamics
  if (tumble > 0) { tumble -= dt; dphi -= 3 * dt; if (Math.random() < dt * 10) { const p = kpos(); PP.parts.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 30, vy: -10, t: .4, c: '#fff', g: 0 }); } }
  else if (pull) { Ls = Math.max(45, Ls - 40 * dt); dphi += (2.6 * k.climb * wind) * dt; }
  else { Ls = Math.min(150, Ls + 34 * dt); }
  dphi -= (1.2 * k.sink * (1.4 - Math.min(1, wind))) * dt * (pull ? .4 : 1.6);
  if (phi > 1.22) { stall += dt; dphi -= (phi - 1.22) * 6 * dt; if (stall > 1.3 && tumble <= 0) { tumble = 1.1; stall = 0; dphi = -1.2; PP.sfx('lose'); PP.floatText('NO WIND UP HERE!', kpos().x, kpos().y - 14, '#fff'); } } else stall = Math.max(0, stall - dt);
  dphi *= 1 - dt * 1.8; phi += dphi * dt; phi = Math.max(-.1, Math.min(1.55, phi));
  const kp = kpos();
  tail.unshift({ x: kp.x + px, y: kp.y }); if (tail.length > 6 + k.tail * 3 + ribbons * 2) tail.pop();
  // ground hit
  if (kp.y > GY - 6) { crash('GROUNDED!'); phi = .7; dphi = 0; Ls = 90; }
  // spawn & move
  spawn();
  for (const o of obs) { if (o.vx) { o.x += o.vx * dt; o.ph += dt * 8; o.y += Math.sin(o.ph * .4) * 6 * dt; } if (o.vy) { o.y += o.vy * dt; if (o.y < 30 || o.y > 120) o.vy *= -1; } }
  obs = obs.filter(o => o.x > px - 60); items = items.filter(i => i.x > px - 40 && !i.got);
  // collisions
  const wx = kp.x + px, wy = kp.y, sz = 6 * k.size;
  for (const o of obs) {
    let hit = false;
    if (o.t === 'tree' || o.t === 'palm' || o.t === 'tower') hit = Math.abs(wx - o.x) < o.w / 2 + sz * .6 && wy > o.y - o.h - sz * .5;
    else if (o.t === 'peak') { const hw = o.w * (wy - (o.y - o.h)) / o.h; hit = wy > o.y - o.h && Math.abs(wx - o.x) < hw / 2 + sz * .4; }
    else if (o.t === 'bird' || o.t === 'gull') hit = Math.hypot(wx - o.x, wy - o.y) < sz + 4;
    else if (o.t === 'balloon') hit = Math.hypot(wx - o.x, wy - o.y + 4) < sz + 8;
    else if (o.t === 'cloud' && Math.abs(wx - o.x) < o.w / 2 && Math.abs(wy - o.y) < 10) { dphi -= 3 * dt; if (Math.random() < dt * 3) PP.parts.push({ x: kp.x, y: kp.y, vx: 0, vy: 40, t: .5, c: '#8ab8ff', g: 0 }); }
    if (hit) { crash(o.t === 'bird' || o.t === 'gull' ? 'FLAPPED!' : o.t === 'balloon' ? 'BUMPED A BALLOON!' : 'TANGLED!'); break; }
  }
  for (const i of items) if (Math.hypot(wx - i.x, wy - i.y) < sz + 6) { i.got = 1;
    if (i.t === 'star') { const v = k.v * (1 + Math.floor(ribbons / 3)); starsRun += v; PP.sfx('coin'); PP.floatText('+' + v, kp.x, kp.y - 8, '#ffd23f'); }
    else if (i.t === 'ribbon') { ribbons++; PP.sfx('power'); PP.floatText('RIBBON!', kp.x, kp.y - 8, '#ff6aa0'); }
    else { dphi += 1.6; wind = 1.6; PP.sfx('jump'); PP.floatText('WHOOSH!', kp.x, kp.y - 8, '#fff'); } }
}
function crash(t) {
  if (inv > 0) return; hearts--; inv = 2; ribbons = 0; PP.sfx('hit'); PP.shake(3); const kp = kpos(); PP.burst(kp.x, kp.y, 12, [KT().cols[0], KT().cols[1], '#fff'], 50, .6, 60); PP.floatText(t, kp.x, kp.y - 12, '#fff');
  if (hearts <= 0) { ended = 1; PP.sfx('lose'); S.stars += starsRun; S.best = Math.max(S.best, Math.round(dist)); save(); }
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  const z = ZONES[zoneI], cam = px;
  for (let y = 0; y < GY; y += 4) PP.rect(0, y, W, 4, y < GY * .55 ? z.sky[0] : z.sky[1]);
  PP.rect(270, 18, 14, 14, '#fff6c0');
  for (let i = 0; i < 7; i++) { const x = ((i * 83 - cam * .15) % (W + 60) + W + 60) % (W + 60) - 30; PP.rect(x, 20 + (i * 29) % 50, 26, 6, 'rgba(255,255,255,.75)'); PP.rect(x + 6, 16 + (i * 29) % 50, 14, 4, 'rgba(255,255,255,.75)'); }
  // far hills
  for (let x = 0; x < W; x += 4) { const h = 18 + Math.sin((x + cam * .3) * .02) * 10 + Math.sin((x + cam * .3) * .05) * 5; PP.rect(x, GY - h, 4, h, zoneI === 3 ? '#b88a7a' : zoneI === 4 ? '#a8b0d8' : '#8ac88a'); }
  if (zoneI === 1) PP.rect(0, GY - 8, W, 8, '#3aa0d8');
  if (zoneI === 3) for (let i = 0; i < 12; i++) { const x = ((i * 47 - cam * .4) % (W + 40) + W + 40) % (W + 40) - 20, h = 30 + (i * 37) % 40; PP.rect(x, GY - h, 20, h, '#9a7a7a'); for (let j = 0; j < h - 8; j += 8) PP.rect(x + 4, GY - h + 4 + j, 3, 3, '#ffe0a0'); }
  PP.rect(0, GY, W, H - GY, z.gnd); for (let x = 0; x < W; x += 6) PP.rect(x - (cam % 6), GY, 3, 2, z.g2);
  // obstacles
  for (const o of obs) drawOb(o, o.x - cam);
  for (const i of items) { const x = i.x - cam, y = i.y + Math.sin(PP.time * 3 + i.x) * 2; if (i.t === 'star') PP.text('★', x, y - 3, { a: 'c', c: '#ffd23f', sh: '#a07a1a' }); else if (i.t === 'ribbon') { PP.rect(x - 3, y - 3, 6, 6, '#ff6aa0'); PP.rect(x - 1, y + 3, 2, 5, '#ff6aa0'); PP.rect(x - 1, y - 1, 2, 2, '#fff'); } else { PP.rect(x - 1, y - 5, 2, 10, '#fff'); PP.rect(x - 3, y - 3, 6, 2, '#e0f0ff'); PP.rect(x - 2, y, 4, 2, '#e0f0ff'); } }
  // kid
  const kx = 56, ky = GY, l = (PP.time * 8 | 0) % 2;
  PP.rect(kx - 2, ky - 4, 2, 4 - l, '#3a4a8a'); PP.rect(kx + 1, ky - 4, 2, 3 + l, '#3a4a8a');
  PP.rect(kx - 3, ky - 11, 7, 7, '#ffd23f'); PP.rect(kx - 2, ky - 16, 5, 5, '#f0c090'); PP.rect(kx - 2, ky - 17, 5, 2, '#6a3a1a'); PP.rect(kx + 3, ky - 10, 3, 2, '#f0c090');
  // string
  const kp = kpos(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(kx + 5, ky - 10); g.quadraticCurveTo((kx + kp.x) / 2 + 6, (ky + kp.y) / 2 + 14 - Math.min(10, Ls / 12), kp.x, kp.y); g.stroke();
  // tail
  for (let i = 1; i < tail.length; i++) { const p = tail[i], x = p.x - cam + i * .5, y = p.y + i * 1.2 + Math.sin(PP.time * 6 + i * .6) * 2; PP.rect(x - 1, y - 1, 2, 2, i % 3 === 0 ? KT().cols[1] : KT().cols[0]); }
  if (!(inv > 0 && Math.sin(PP.time * 30) > 0)) drawKite(S.kite, kp.x, kp.y, 1);
  if (stall > .5 && Math.sin(PP.time * 10) > 0) PP.text('TOO HIGH!', kp.x, kp.y - 18, { a: 'c', c: '#fff', sh: K });
  PP.drawParts();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.35)');
  PP.text(Math.round(dist) + 'M', 4, 3, { c: '#fff' }); PP.text('★ ' + starsRun, 60, 3, { c: '#ffd23f' });
  if (ribbons) PP.text('RIBBONS ' + ribbons + (ribbons >= 3 ? ' x' + (1 + Math.floor(ribbons / 3)) : ''), 110, 3, { c: '#ff9ac0' });
  for (let i = 0; i < 3; i++) drawHeart(200 + i * 11, 2, i < hearts);
  PP.text('BEST ' + S.best, W - 20, 3, { a: 'r', c: '#e0f0ff' });
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#445' })) state = 'menu';
  if (msgT > 0) PP.text(z.n, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && dist < 50) PP.text('HOLD TO PULL UP   LET GO TO DRIFT DOWN', W / 2, 70, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > .6) endPanel();
}
function drawHeart(x, y, on) { const c = on ? '#ff5a7a' : '#4a3a4a'; PP.rect(x, y + 1, 3, 3, c); PP.rect(x + 4, y + 1, 3, 3, c); PP.rect(x + 1, y + 3, 5, 3, c); PP.rect(x + 2, y + 6, 3, 1, c); }
function drawKite(i, x, y, s) {
  const k = KITES[i], [a, b] = k.cols, c = (dx, dy, w, h, col) => PP.rect(x + dx * s, y + dy * s, w * s, h * s, col);
  if (k.n === 'DIAMOND') { for (let r = -6; r <= 6; r++) { const w = 6 - Math.abs(r); c(-w, r, w, 1, a); c(0, r, w, 1, b); } c(-.5, -6, 1, 12, '#5a3a2a'); c(-6, 0, 12, 1, '#5a3a2a'); }
  else if (k.n === 'DELTA') { for (let r = 0; r < 7; r++) { c(-r, r - 3, r * 2 + 1, 1, r % 2 ? a : b); } }
  else if (k.n === 'BOX KITE') { c(-4, -6, 8, 4, a); c(-4, 2, 8, 4, a); c(-4, -2, 1, 4, b); c(3, -2, 1, 4, b); c(-3, -5, 6, 1, '#ffb060'); }
  else if (k.n === 'FISH') { c(-6, -3, 10, 6, a); c(4, -2, 3, 4, a); c(-8, -4, 3, 3, b); c(-8, 1, 3, 3, b); c(2, -2, 1, 1, '#000'); c(-4, -1, 6, 1, b); }
  else if (k.n === 'BUTTERFLY') { c(-7, -5, 6, 5, a); c(1, -5, 6, 5, a); c(-6, 0, 5, 4, b); c(1, 0, 5, 4, b); c(-1, -5, 2, 10, '#3a2a1a'); c(-2, -7, 1, 2, '#3a2a1a'); c(1, -7, 1, 2, '#3a2a1a'); }
  else { c(-6, -4, 12, 7, a); c(-4, -6, 2, 2, b); c(2, -6, 2, 2, b); c(-3, -2, 2, 2, '#fff'); c(1, -2, 2, 2, '#fff'); c(-2, 1, 4, 1, b); c(-7, -1, 1, 3, b); c(6, -1, 1, 3, b); }
}
function drawOb(o, x) {
  if (x < -60 || x > W + 60) return;
  if (o.t === 'tree') { PP.rect(x - 2, o.y - o.h * .4, 5, o.h * .4, '#7a4a2a'); g.fillStyle = '#3a8a3a'; g.beginPath(); g.arc(x, o.y - o.h * .62, o.h * .3, 0, 7); g.fill(); g.fillStyle = '#4aa84a'; g.beginPath(); g.arc(x - 3, o.y - o.h * .7, o.h * .17, 0, 7); g.fill(); }
  else if (o.t === 'palm') { for (let i = 0; i < o.h; i += 3) PP.rect(x - 2 + Math.sin(i * .05) * 3, o.y - i, 4, 3, i % 6 ? '#a8783a' : '#8a5a2a'); const tx = x + Math.sin(o.h * .05) * 3, ty = o.y - o.h; for (let a = 0; a < 5; a++) { const an = -Math.PI + a * .8; for (let j = 0; j < 14; j++) PP.rect(tx + Math.cos(an) * j, ty + Math.sin(an) * j * .5 + j * j * .04, 3, 2, '#3a9a3a'); } }
  else if (o.t === 'tower') { PP.rect(x - o.w / 2, o.y - o.h, o.w, o.h, '#6a6a7a'); for (let j = 6; j < o.h - 4; j += 9) for (let i = 4; i < o.w - 4; i += 7) PP.rect(x - o.w / 2 + i, o.y - o.h + j, 4, 5, (i + j) % 3 ? '#ffe0a0' : '#4a4a5a'); PP.rect(x - 1, o.y - o.h - 10, 2, 10, '#4a4a5a'); PP.rect(x - 2, o.y - o.h - 12, 4, 2, Math.sin(PP.time * 4) > 0 ? '#ff4a4a' : '#6a2a2a'); }
  else if (o.t === 'peak') { g.fillStyle = '#7a8aa8'; g.beginPath(); g.moveTo(x - o.w / 2, o.y); g.lineTo(x, o.y - o.h); g.lineTo(x + o.w / 2, o.y); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - o.w * .14, o.y - o.h * .72); g.lineTo(x, o.y - o.h); g.lineTo(x + o.w * .14, o.y - o.h * .72); g.fill(); }
  else if (o.t === 'bird' || o.t === 'gull') { const f = Math.sin(o.ph) > 0 ? -2 : 1, c = o.t === 'gull' ? '#fff' : '#3a3a4a'; PP.rect(x - 2, o.y - 1, 5, 3, c); PP.rect(x - 6, o.y + f, 4, 1, c); PP.rect(x + 3, o.y + f, 4, 1, c); PP.rect(x - 4, o.y, 2, 1, c); PP.rect(x + 3, o.y, 2, 1, c); PP.rect(x - 3, o.y, 1, 1, o.t === 'gull' ? '#ffb02a' : '#ffd23f'); }
  else if (o.t === 'balloon') { g.fillStyle = o.c; g.beginPath(); g.ellipse(x, o.y - 6, 9, 11, 0, 0, 7); g.fill(); PP.rect(x - 4, o.y - 13, 3, 6, 'rgba(255,255,255,.5)'); PP.rect(x - 1, o.y + 5, 1, 4, '#5a4a3a'); PP.rect(x - 4, o.y + 9, 8, 5, '#a8783a'); PP.rect(x - 4, o.y + 9, 8, 1, '#8a5a2a'); }
  else if (o.t === 'cloud') { g.fillStyle = '#7a8098'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x - o.w / 2 + 6 + i * (o.w - 12) / 3, o.y - (i % 2) * 4, 8, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) { const yy = (PP.time * 60 + i * 17) % 30; PP.rect(x - o.w / 2 + 4 + i * o.w / 4, o.y + 6 + yy, 1, 3, '#8ab8ff'); } }
}
function endPanel() {
  PP.box(70, 34, 180, 112, '#1a3a5a', '#ffd23f');
  PP.text('KITE DOWN!', 160, 42, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  PP.text(Math.round(dist) + ' METRES', 160, 62, { a: 'c', c: '#fff' });
  PP.text('★ ' + starsRun + ' STARS COLLECTED', 160, 74, { a: 'c', c: '#ffd23f' });
  PP.text(Math.round(dist) >= S.best ? 'NEW BEST!' : 'BEST ' + S.best + 'M', 160, 86, { a: 'c', c: Math.round(dist) >= S.best ? '#7aff8a' : '#c8d8f0' });
  if (PP.button('FLY AGAIN', 92, 102, 136, 16, { fill: '#3a8a4a' })) start();
  if (PP.button('KITES', 110, 122, 100, 16, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  for (let y = 0; y < H; y += 4) PP.rect(0, y, W, 4, y < 100 ? '#7ac4f4' : '#cfeeff');
  PP.rect(0, 160, W, 20, '#5ab84a');
  for (let i = 0; i < 5; i++) { const x = (i * 83 + PP.time * 6) % (W + 40) - 20; PP.rect(x, 50 + (i * 23) % 40, 26, 6, '#fff'); }
  PP.text('KITE FLYER', 160, 6, { a: 'c', s: 3, c: '#fff', sh: '#3a6a9a' });
  PP.text('STARS ★ ' + S.stars + '     BEST ' + S.best + 'M', 160, 30, { a: 'c', c: '#2a4a6a' });
  KITES.forEach((k, i) => { const x = 16 + (i % 3) * 100, y = 44 + Math.floor(i / 3) * 52, own = S.own[i], sel = S.kite === i;
    if (PP.button('', x, y, 92, 48, { fill: sel ? '#3a8a4a' : own ? '#3a6a9a' : '#5a6a7a' })) { if (own) { S.kite = i; save(); PP.sfx('click'); } else if (S.stars >= k.cost) { S.stars -= k.cost; S.own[i] = 1; S.kite = i; save(); PP.sfx('power'); } else PP.sfx('tick'); }
    drawKite(i, x + 46, y + 23 + Math.sin(PP.time * 2 + i) * 2, 1.3);
    PP.text(k.n, x + 46, y + 4, { a: 'c', c: '#fff' });
    const trait = k.v > 1 ? 'DOUBLE STARS' : k.n === 'BOX KITE' ? 'STEADY' : k.climb > 1.15 ? 'QUICK CLIMB' : k.sink < .75 ? 'FLOATY' : 'ALL ROUNDER';
    PP.text(sel ? 'FLYING' : own ? trait : '★ ' + k.cost, x + 46, y + 37, { a: 'c', c: sel ? '#c8ffc8' : own ? '#e0e8f0' : S.stars >= k.cost ? '#ffd23f' : '#c8c8d0' }); });
  if (PP.button('FLY!', 120, 152, 80, 20, { fill: '#e85a3a' })) start();
}

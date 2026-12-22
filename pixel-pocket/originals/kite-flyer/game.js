/* Kite Flyer - an original Pixel Pocket game */
const W = 320, H = 180, GY = 160, WALK = 34;
const g = ART.start(W, H, '#8ad0f8'), K = '#1a1a2a'; PP.wide = 'in';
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
const { R, el, oe, tri, line, art } = EDU, TAU = Math.PI * 2;
/* repeating strips of land, painted at double size: 640 across is one screen */
const wave = (x, a, b, c, d) => Math.sin(x * TAU / 640 * a) * b + Math.sin(x * TAU / 640 * c + 1) * d;
const FAR = [['#a4d8b0', '#c4ecc4'], ['#78c0e8', '#a4dcf4'], ['#a8cc90', '#c8e4a8'], ['#d89a80', '#ecb898'], ['#a4b0dc', '#ffffff']], MID = [['#6cc070', '#94dc84'], ['#48a8dc', '#8ad8f4'], ['#80b860', '#a8d87c'], ['#a87474', '#c08c84'], ['#8494c8', '#ffffff']];
const strip = (z, m) => art('kfs' + z + m, 640, 200, c => { const [f, l] = (m ? MID : FAR)[z], r = ART.rnd(9 + z * 7 + m);
  if (z === 1) { if (!m) { [[90, 50, 70], [330, 34, 46], [520, 44, 60]].forEach(([x, h, w]) => { el(c, x, 150, w, h, '#7cc8a4'); el(c, x - w * .3, 150 - h * .5, w * .4, h * .3, '#a8e4b8'); }); } R(c, 0, m ? 168 : 150, 640, 60, f); for (let k = 0; k < 90; k++) R(c, r() * 640, (m ? 170 : 152) + r() * 26, 8 + r() * 20, 1, k % 2 ? l : '#ffffff'); if (m) [120, 440].forEach(x => { tri(c, [[x - 14, 164], [x + 16, 164], [x + 10, 172], [x - 9, 172]], K); tri(c, [[x - 11, 165], [x + 13, 165], [x + 8, 170], [x - 8, 170]], '#e8503a'); tri(c, [[x, 134], [x, 162], [x - 14, 162]], '#ffffff'); tri(c, [[x + 3, 138], [x + 3, 162], [x + 14, 162]], '#ffe0a0'); }); return; }
  if (z === 3) { for (let k = 0; k < (m ? 13 : 18); k++) { const x = k * (640 / (m ? 13 : 18)), w = m ? 46 : 34, h = (m ? 50 : 90) + r() * 70; R(c, x, 200 - h, w, h, f); R(c, x, 200 - h, 3, h, l); R(c, x, 200 - h, w, 2, l); if (k % 3 === 0) R(c, x + w / 2, 200 - h - 14, 2, 14, f); if (k % 4 === 1) R(c, x + 8, 200 - h - 8, 14, 8, f); for (let y = 206 - h; y < 196; y += 10) for (let q = 7; q < w - 6; q += 9) R(c, x + q, y, 4, 5, r() < .55 ? '#ffe4a4' : ART.mix(f, '#402838', .25)); } return; }
  for (let x = 0; x < 640; x++) { const p = z === 4 ? Math.abs(((x * (m ? 5 : 3)) % 640) / 640 - .5) * (m ? 60 : 110) : 0, y = Math.round((m ? 156 : z === 4 ? 100 : 128) + wave(x, m ? 3 : 2, 12, m ? 7 : 5, 6) + p); R(c, x, y, 1, 200, f); R(c, x, y, 1, z === 4 ? 14 + (x * 5) % 7 - (p | 0) * .2 : 3, l); }
  if (z !== 4) for (let k = 0; k < (m ? 16 : 22); k++) { const x = 20 + r() * 600, y = (m ? 162 : 134) + wave(x, m ? 3 : 2, 12, m ? 7 : 5, 6), q = m ? 9 : 6, t = ART.mix(f, '#1e5a48', .35); R(c, x - 1, y - 2, 3, 6, '#6a5a4a'); el(c, x, y - q, q, q, t); el(c, x - 2, y - q - 2, q * .5, q * .4, l); } if (z === 2 && m) [200, 500].forEach(x => { const y = 158 + wave(x, 3, 12, 7, 6); R(c, x - 9, y - 16, 18, 16, '#fff4e0'); tri(c, [[x - 13, y - 15], [x, y - 28], [x + 13, y - 15]], '#d85a4a'); R(c, x - 3, y - 9, 6, 9, '#7a4a34'); }); });
const land = z => art('kfg' + z, 640, 40, c => { const G = ZONES[z], r = ART.rnd(70 + z); R(c, 0, 0, 640, 40, G.gnd); R(c, 0, 0, 640, 3, ART.mix(G.gnd, '#ffffff', .45)); R(c, 0, 10, 640, 2, G.g2); R(c, 0, 24, 640, 40, G.g2); for (let k = 0; k < 90; k++) { const x = r() * 640, y = 4 + r() * 34; if (z === 3) continue; if (z === 1) R(c, x, y, 2, 1, k % 3 ? '#fff0c0' : '#c4a060'); else { line(c, x, y + 3, x - 1, y, k % 2 ? ART.mix(G.gnd, '#ffffff', .3) : ART.mix(G.g2, '#104030', .2)); line(c, x + 1, y + 3, x + 3, y, G.g2); } } if (z === 3) { R(c, 0, 0, 640, 12, '#b4b4c0'); R(c, 0, 0, 640, 2, '#dcdce8'); for (let x = 0; x < 640; x += 32) { R(c, x, 0, 1, 12, '#8a8a98'); R(c, x + 6, 26, 18, 3, '#ffe08a'); } R(c, 0, 12, 640, 2, K); } if (z === 0 || z === 2) for (let k = 0; k < 14; k++) { const x = 20 + k * 44 + r() * 20; R(c, x, 3, 1, 5, '#2f7a34'); el(c, x, 2, 2, 2, ['#ff7a9a', '#ffd23f', '#ffffff'][k % 3]); } });
const roll = (a, m, y, h) => { const o = ((m % 320) + 320) % 320; g.drawImage(a, -o, y, 320, h); g.drawImage(a, 320 - o, y, 320, h); };
function scene(z, cam) { const Z = ZONES[z]; ART.bg('kfsky' + z, c => { ART.sky(c, 0, 0, W, GY, Z.sky[0], Z.sky[1]); const s = [288, 34]; el(c, s[0], s[1], 17, 17, ART.mix(Z.sky[0], '#fff6c0', .5)); el(c, s[0], s[1], 12, 12, '#fff6c0'); el(c, s[0] - 2, s[1] - 2, 8, 8, '#ffffff'); });
  for (let i = 0; i < 7; i++) { const x = ((i * 83 - cam * (.1 + (i % 3) * .05)) % (W + 80) + W + 80) % (W + 80) - 40; ART.put(ART.deco('cloud'), x, 26 + (i * 29) % 50, .5 + (i % 3) * .2, { a: .85, flip: i % 2 }); }
  roll(strip(z, 0), cam * .25, GY - 100, 100); roll(strip(z, 1), cam * .5, GY - 100, 100); roll(land(z), cam, GY, 20); }
const kid = f => art('kfkid' + f, 40, 52, c => { const L = [[[17, 34, 11, 46], [21, 34, 27, 44]], [[18, 34, 17, 47], [20, 34, 22, 46]], [[17, 34, 26, 44], [21, 34, 12, 45]], [[18, 34, 21, 46], [20, 34, 17, 47]]][f], u = f % 2; L.forEach(l => line(c, ...l, K, 7)); L.forEach((l, i) => { line(c, ...l, i ? '#4a62b8' : '#3a4a8a', 5); R(c, l[2] - 3, l[3], 8, 5, K); R(c, l[2] - 2, l[3] + 1, 6, 3, '#e8503a'); }); oe(c, 19, 28 - u, 7, 8, '#ffd23f'); el(c, 16, 25 - u, 3, 4, '#fff0a0'); R(c, 12, 29 - u, 15, 2, '#ff8a2a'); line(c, 22, 25 - u, 32, 20 - u, K, 6); line(c, 22, 25 - u, 31, 20 - u, '#ffd23f', 4); oe(c, 33, 19 - u, 2, 2, '#f8c89a'); oe(c, 20, 12 - u, 9, 8, '#f8c89a'); el(c, 17, 7 - u, 9, 4, '#8a4a24'); el(c, 12, 11 - u, 3, 5, '#8a4a24'); tri(c, [[10, 5 - u], [6, 2 - u], [14, 3 - u]], '#8a4a24'); R(c, 22, 12 - u, 2, 3, K); R(c, 27, 12 - u, 1, 3, K); R(c, 23, 17 - u, 4, 1, '#a04a3a'); el(c, 20, 16 - u, 1, 1, '#ff9a8a'); });
function render() { ART.pace();
  if (state === 'menu') return menu();
  const z = ZONES[zoneI], cam = px, tm = PP.time; scene(zoneI, cam);
  for (const o of obs) drawOb(o, o.x - cam);
  for (const i of items) { const x = i.x - cam, y = i.y + Math.sin(tm * 3 + i.x) * 2; if (x < -20 || x > W + 20) continue; if (i.t === 'star') { ART.glow(x, y, 10, '#ffe88a', .35); ART.star(x, y, 1, .5, Math.sin(tm * 3 + i.x) * .25); }
    else if (i.t === 'ribbon') { ART.glow(x, y, 14, '#ff8ac0', .5); ART.put(art('kfrib', 28, 30, c => { tri(c, [[10, 12], [18, 12], [23, 28], [14, 22], [5, 28]], K); tri(c, [[11, 13], [14, 13], [13, 21], [7, 26]], '#d83a7a'); tri(c, [[15, 13], [17, 13], [21, 26], [15, 21]], '#ff6aa0'); oe(c, 7, 9, 5, 5, '#ff6aa0'); oe(c, 21, 9, 5, 5, '#ff6aa0'); el(c, 6, 7, 2, 1, '#ffd0e4'); el(c, 20, 7, 2, 1, '#ffd0e4'); oe(c, 14, 10, 3, 3, '#ffd23f'); }), x, y, .5, { rot: Math.sin(tm * 2 + i.x) * .15 }); }
    else ART.put(art('kffea', 20, 34, c => { tri(c, [[10, 0], [17, 10], [14, 25], [10, 28], [5, 25], [3, 11]], K); tri(c, [[10, 2], [15, 11], [13, 24], [10, 26], [7, 24], [5, 11]], '#ffffff'); tri(c, [[11, 4], [15, 11], [13, 24], [11, 25]], '#b8dcff'); line(c, 10, 5, 9, 33, '#6a90c0'); line(c, 6, 14, 9, 17, '#6a90c0'); line(c, 14, 18, 10, 21, '#6a90c0'); }), x, y, .5, { rot: .4 + Math.sin(tm * 3 + i.x) * .3 }); }
  /* kid, string, tail and kite */
  const kx = 56, ky = GY; ART.shade(kx, ky + .5, 8, 1.6, .25); if (!ended && Math.random() < .12) PP.parts.push({ x: kx - 5, y: ky - 1, vx: -20, vy: -10, t: .3, c: '#ffffffa0', g: 0, sz: 1 }); ART.put(kid(ended ? 1 : Math.floor(px / 5) % 4), kx, ky - 12.5, .5);
  const kp = kpos(); g.lineCap = 'round'; [[1.6, 'rgba(26,26,42,.35)'], [.8, '#fff']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(kx + 7, ky - 15.5); g.quadraticCurveTo((kx + kp.x) / 2 + 6, (ky + kp.y) / 2 + 14 - Math.min(10, Ls / 12), kp.x, kp.y); g.stroke(); });
  const T = []; for (let i = 1; i < tail.length; i++) { const p = tail[i]; T.push([p.x - cam + i * .5, p.y + i * 1.2 + Math.sin(tm * 6 + i * .6) * 2]); } if (T.length > 1) { [[1.8, K], [.8, '#fff']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); T.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }); T.forEach((p, i) => { if (i % 4 === 3) { const c = KT().cols[(i / 4 | 0) % 2]; tri(g, [[p[0] - 3.6, p[1] - 2.6], [p[0], p[1]], [p[0] - 3.6, p[1] + 2.6]], K); tri(g, [[p[0] + 3.6, p[1] - 2.6], [p[0], p[1]], [p[0] + 3.6, p[1] + 2.6]], K); PP.rect(p[0] - 3, p[1] - 1.2, 2.3, 2.4, c); PP.rect(p[0] + .7, p[1] - 1.2, 2.3, 2.4, c); } }); }
  if (!(inv > 0 && Math.sin(tm * 30) > 0)) drawKite(S.kite, kp.x, kp.y, 1, PP.clamp(-dphi * .25, -.5, .5) + Math.sin(tm * 5) * .06);
  if (stall > .5 && Math.sin(PP.time * 10) > 0) PP.text('TOO HIGH!', kp.x, kp.y - 18, { a: 'c', c: '#fff', sh: K });
  PP.drawParts();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(26,32,72,.7)'); PP.rect(0, 12, W, .7, 'rgba(255,255,255,.35)');
  PP.text(Math.round(dist) + 'M', 4, 3, { c: '#fff' }); PP.text('★ ' + starsRun, 60, 3, { c: '#ffd23f' });
  if (ribbons) PP.text('RIBBONS ' + ribbons + (ribbons >= 3 ? ' x' + (1 + Math.floor(ribbons / 3)) : ''), 110, 3, { c: '#ff9ac0' });
  for (let i = 0; i < 3; i++) drawHeart(200 + i * 11, 2, i < hearts);
  PP.text('BEST ' + S.best, W - 20, 3, { a: 'r', c: '#e0f0ff' });
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#445' })) state = 'menu';
  if (msgT > 0) PP.text(z.n, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && dist < 50) PP.text('HOLD TO PULL UP   LET GO TO DRIFT DOWN', W / 2, 70, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > .6) endPanel();
}
function drawHeart(x, y, on) { ART.put(art('kfh' + on, 20, 18, c => { const f = on ? '#ff4a6a' : '#5a5468'; [K, f].forEach((q, i) => { el(c, 6, 6, 5 - i, 5 - i, q); el(c, 14, 6, 5 - i, 5 - i, q); tri(c, [[1 + i * 1.5, 7], [19 - i * 1.5, 7], [10, 17 - i * 2]], q); }); if (on) el(c, 5, 4, 1, 1, '#ffd0d8'); }), x + 4, y + 4, .5); }
/* the kites, painted at triple size */
const KP = [c => { const a = '#ff5a5a', b = '#ffd23f'; tri(c, [[32, 8], [52, 30], [32, 56], [12, 30]], K); tri(c, [[32, 11], [32, 30], [15, 30]], a); tri(c, [[32, 11], [49, 30], [32, 30]], b); tri(c, [[15, 30], [32, 30], [32, 53]], '#ffb02a'); tri(c, [[32, 30], [49, 30], [32, 53]], '#d83a4a'); line(c, 32, 11, 32, 52, '#7a4a2a', 2); line(c, 15, 30, 49, 30, '#7a4a2a', 2); tri(c, [[28, 16], [30, 14], [30, 26], [21, 27]], '#ffa0a0'); },
  c => { tri(c, [[32, 12], [58, 46], [40, 41], [32, 50], [24, 41], [6, 46]], K); tri(c, [[31, 16], [24, 38], [11, 43]], '#3aa0ff'); tri(c, [[33, 16], [40, 38], [53, 43]], '#2a80e0'); tri(c, [[32, 16], [39, 39], [32, 47], [25, 39]], '#ffffff'); tri(c, [[32, 24], [36, 36], [32, 41], [28, 36]], '#ffd23f'); line(c, 28, 20, 15, 39, '#a4d8ff', 2); line(c, 32, 16, 32, 46, '#5a6a8a'); },
  c => { [14, 38].forEach(y => { R(c, 15, y, 34, 15, K); R(c, 17, y + 2, 20, 11, '#ff8a2a'); R(c, 37, y + 2, 10, 11, '#d8661a'); R(c, 17, y + 2, 20, 3, '#ffc080'); R(c, 24, y + 2, 5, 11, '#fff0d0'); }); [16, 36, 46].forEach(x => { R(c, x - 1, 8, 4, 50, K); R(c, x, 9, 2, 48, '#a8703a'); }); },
  c => { tri(c, [[14, 32], [2, 16], [6, 32], [2, 48]], K); tri(c, [[13, 32], [5, 21], [8, 32], [5, 43]], '#ff9ac0'); oe(c, 34, 32, 23, 14, '#ff6aa0', K); el(c, 32, 37, 17, 7, '#ffc4dc'); [[22, 28], [30, 25], [30, 33], [22, 36], [38, 30]].forEach(p => { el(c, p[0], p[1], 3, 3, '#ff94bc'); el(c, p[0] + 1, p[1], 2, 2, '#ff6aa0'); }); tri(c, [[24, 19], [36, 8], [42, 20]], K); tri(c, [[27, 19], [35, 11], [39, 20]], '#ffd23f'); oe(c, 47, 28, 5, 5, '#ffffff'); el(c, 49, 28, 2, 2, K); line(c, 52, 38, 56, 35, K, 2); },
  c => { [-1, 1].forEach(d => { const X = v => 32 + v * d; oe(c, X(15), 21, 13, 12, '#b07aff'); oe(c, X(12), 43, 9, 10, '#ffd23f'); el(c, X(16), 20, 8, 7, '#d4b4ff'); el(c, X(17), 20, 4, 4, '#ffffff'); el(c, X(12), 44, 5, 5, '#ff8a4a'); line(c, X(1), 14, X(7), 4, K, 2); el(c, X(7), 4, 2, 2, K); }); oe(c, 32, 32, 3, 18, '#5a3a4a'); [22, 30, 38].forEach(y => R(c, 30, y, 5, 2, '#ffd23f')); el(c, 32, 13, 4, 4, '#5a3a4a'); },
  c => { [-1, 1].forEach(d => { const X = v => 32 + v * d; tri(c, [[X(12), 14], [X(22), 1], [X(19), 18]], K); tri(c, [[X(13), 14], [X(20), 5], [X(17), 17]], '#ffd23f'); tri(c, [[X(20), 26], [X(31), 20], [X(27), 30], [X(31), 40], [X(20), 38]], K); tri(c, [[X(20), 28], [X(28), 23], [X(24), 31], [X(28), 37], [X(20), 36]], '#ff5a3a'); }); oe(c, 32, 32, 22, 18, '#3ac85a'); el(c, 27, 23, 12, 5, '#8af08a'); el(c, 32, 43, 14, 7, '#ffe8b0'); [22, 42].forEach(x => { oe(c, x, 28, 6, 6, '#ffffff'); el(c, x + 1, 29, 3, 3, '#d83a2a'); R(c, x + 1, 27, 2, 5, K); }); [28, 36].forEach(x => R(c, x, 37, 2, 2, K)); R(c, 22, 43, 21, 2, K); [24, 30, 36, 41].forEach(x => tri(c, [[x - 2, 45], [x + 2, 45], [x, 49]], '#ffffff')); line(c, 16, 20, 27, 23, '#ff5a3a', 3); line(c, 48, 20, 37, 23, '#ff5a3a', 3); }];
function drawKite(i, x, y, s, rot = 0) { ART.put(art('kite' + i, 64, 64, KP[i]), x, y, s * .36, { rot }); }
const block = (h, v) => art('kfb' + h + v, 60, h * 2 + 34, c => { const F = [['#7484b0', '#9cacd4', '#54628c'], ['#b87464', '#dc9c84', '#8c5048'], ['#6a9c98', '#94c8bc', '#4a7474']][v], y = 32, H2 = h * 2 + 2; R(c, 3, y, 54, H2, K); R(c, 5, y + 2, 50, H2, F[0]); R(c, 5, y + 2, 5, H2, F[1]); R(c, 48, y + 2, 7, H2, F[2]); R(c, 1, y - 2, 58, 6, K); R(c, 3, y - 1, 54, 3, F[1]); for (let q = y + 11; q < y + H2 - 12; q += 16) for (let k = 0; k < 4; k++) { const on = (q * 7 + k * 5 + h) % 3; R(c, 11 + k * 10, q, 7, 10, K); R(c, 12 + k * 10, q + 1, 5, 8, on ? '#ffe49a' : '#4a5a84'); if (on) R(c, 12 + k * 10, q + 1, 5, 2, '#fff8d8'); } R(c, 28, 6, 4, 26, K); R(c, 29, 8, 2, 24, '#c8d0e4'); R(c, 10, y - 11, 13, 10, K); R(c, 11, y - 10, 11, 8, F[2]); });
const alp = (w, h) => art('kfm' + w + '_' + h, w * 2 + 6, h * 2 + 6, c => { const X = w + 3, B = h * 2 + 4, r = ART.rnd(w * 31 + h); tri(c, [[X, 0], [w * 2 + 5, B], [1, B]], K); tri(c, [[X, 4], [w * 2 + 1, B], [5, B]], '#8494b8'); tri(c, [[X, 4], [X + w * .16, B * .5], [X - w * .1, B], [w * 2 + 1, B]], '#64749c'); for (let k = 0; k < 12; k++) { const y = B * (.45 + r() * .5), q = (r() - .5) * w * 1.5 * y / B; line(c, X + q, y, X + q - 8, y + 11, q < 0 ? '#a4b4d4' : '#50608a', 2); } const e = B * .36, q = w * .36; tri(c, [[X, 4], [X + q, e], [X + q * .5, e - 8], [X + q * .2, e + 6], [X - q * .2, e - 7], [X - q * .55, e + 5], [X - q, e]], '#ffffff'); tri(c, [[X, 4], [X + q, e], [X + q * .5, e - 8], [X + q * .24, e + 2]], '#c8d8f0'); });
const fowl = (u, w) => art('kff' + u + w, 48, 40, c => { const [f, l, d] = w ? ['#ffffff', '#ffffff', '#b8c8dc'] : ['#4a5478', '#7484b0', '#2c3454'], b = w ? '#ffb02a' : '#ffd23f'; const y = [-15, -6, 9][u]; tri(c, [[36, 17], [46, 14], [45, 24]], K); tri(c, [[36, 18], [43, 16], [43, 22]], d); oe(c, 25, 20, 13, 6, f); el(c, 25, 23, 10, 3, w ? '#d8e4f0' : '#8a94b8'); oe(c, 12, 17, 6, 6, f); tri(c, [[7, 14], [0, 19], [7, 21]], K); tri(c, [[7, 16], [2, 19], [7, 20]], b); R(c, 10, 15, 2, 3, w ? K : '#ffffff'); tri(c, [[17, 18], [33, 18], [31, 20 + y * 1.25]], K); tri(c, [[19, 18], [31, 18], [30, 20 + y]], l); if (w) tri(c, [[26, 19 + y * .7], [30, 19 + y * .6], [30, 20 + y]], '#4a5478'); });
const hot = f => art('kfhb' + f, 52, 88, c => { const d = ART.mix(f, '#201030', .3), l = ART.mix(f, '#ffffff', .45); tri(c, [[7, 36], [45, 36], [33, 58], [19, 58]], K); el(c, 26, 25, 23, 24, K); el(c, 26, 25, 21, 22, f); tri(c, [[8, 36], [44, 36], [32, 56], [20, 56]], f); for (let y = 3; y < 57; y++) { const w = y < 37 ? 21 * Math.sqrt(Math.max(0, 1 - ((y - 25) / 23) ** 2)) : 18 - (y - 37) * .62; R(c, 26 - w * .36, y, w * .72, 1, '#fff4d8'); R(c, 26 + w * .62, y, w * .38, 1, d); R(c, 26 - w * .86, y, w * .22, 1, l); } R(c, 6, 27, 41, 3, d); [18, 33].forEach(x => line(c, x, 57, x + (x < 26 ? 2 : -2), 70, K)); R(c, 17, 69, 18, 15, K); R(c, 18, 72, 16, 11, '#b8783a'); R(c, 18, 70, 16, 3, '#e0a860'); R(c, 18, 76, 16, 1, '#8a5428'); R(c, 23, 73, 1, 10, '#8a5428'); R(c, 29, 73, 1, 10, '#8a5428'); });
function drawOb(o, x) { if (x < -60 || x > W + 60) return; const tm = PP.time, h = Math.round(o.h);
  if (o.t === 'tree') { ART.shade(x, o.y, o.h * .24, 2, .25); ART.stand('tree', x, o.y + 1, o.h / 42, { sx: .82, rot: Math.sin(tm * 1.6 + o.x) * .012 }); } else if (o.t === 'palm') { ART.shade(x, o.y, 9, 2, .25); ART.stand('palm', x, o.y + 1, o.h / 46, { sx: .8, rot: Math.sin(tm * 1.4 + o.x) * .02 }); }
  else if (o.t === 'tower') { const a = block(h, Math.floor(o.x) % 3); ART.put(a, x, o.y - a.height / 4 + 1, .5); if (Math.sin(tm * 4) > 0) ART.glow(x, o.y - h - 13, 9, '#ff4a4a', .8); el(g, x, o.y - h - 13, 1.4, 1.4, Math.sin(tm * 4) > 0 ? '#ff6a6a' : '#7a2a2a'); }
  else if (o.t === 'peak') { const a = alp(o.w, h); ART.put(a, x, o.y - a.height / 4 + 1, .5); }
  else if (o.t === 'bird' || o.t === 'gull') ART.put(fowl([0, 1, 2, 1][Math.floor(o.ph / 1.571) % 4], o.t === 'gull' ? 1 : 0), x, o.y, .42); else if (o.t === 'balloon') { ART.put(hot(o.c), x, o.y + 1, .42, { rot: Math.sin(tm * 1.5 + o.x) * .06 }); if (Math.sin(tm * 2 + o.x) > .4) el(g, x, o.y + 8, 1, 1.6, '#ffb02a'); }
  else if (o.t === 'cloud') { for (let i = 0; i < 6; i++) { const yy = (tm * 60 + i * 17) % 30; g.globalAlpha = 1 - yy / 32; PP.rect(x - o.w / 2 + 4 + i * (o.w - 8) / 5, o.y + 6 + yy, .8, 3.4, '#4a8ae8'); g.globalAlpha = 1; } ART.put(art('kfstorm', 60, 32, c => { [[30, 21, 26, 7], [17, 15, 10, 9], [33, 12, 13, 11], [46, 17, 8, 7]].forEach(p => el(c, p[0], p[1], p[2] + 1, p[3] + 1, '#3c4460')); [[30, 20, 25, 6], [17, 14, 9, 8], [33, 11, 12, 10], [46, 16, 7, 6]].forEach(p => el(c, ...p, '#7a86a8')); el(c, 30, 7, 7, 3, '#a4b0cc'); el(c, 15, 10, 4, 2, '#a4b0cc'); el(c, 32, 24, 20, 2, '#5a6484'); }), x, o.y - 2, o.w / 54); } }
function endPanel() {
  PP.rect(0, 0, W, H, 'rgba(16,28,70,.45)'); ART.panel(70, 34, 180, 112); PP.rect(72, 36, 176, 22, '#8ad4ff');
  PP.text('KITE DOWN!', 160, 40, { a: 'c', s: 2, c: K });
  PP.text(Math.round(dist) + ' METRES', 160, 63, { a: 'c', c: K });
  PP.text('★ ' + starsRun + ' STARS COLLECTED', 160, 75, { a: 'c', c: '#a86a00' });
  PP.text(Math.round(dist) >= S.best ? 'NEW BEST!' : 'BEST ' + S.best + 'M', 160, 86, { a: 'c', c: Math.round(dist) >= S.best ? '#1f8a42' : '#5a6a8a' });
  if (PP.button('FLY AGAIN', 92, 102, 136, 16, { fill: '#8ae06a' })) start();
  if (PP.button('KITES', 110, 122, 100, 16, { fill: '#e0b8ff' })) state = 'menu';
}
function menu() {
  scene(0, PP.time * 12); ART.title(['KITE FLYER'], 5, ['#ff7a6a'], PP.time, 2.8); PP.rect(70, 31, 180, 11, 'rgba(26,32,72,.75)');
  PP.text('STARS ★ ' + S.stars + '     BEST ' + S.best + 'M', 160, 33, { a: 'c', c: '#ffe27a' });
  KITES.forEach((k, i) => { const x = 16 + (i % 3) * 100, y = 44 + Math.floor(i / 3) * 52, own = S.own[i], sel = S.kite === i;
    if (PP.button('', x, y, 92, 48, { fill: sel ? '#3a8a4a' : own ? '#3a6a9a' : '#5a6a7a' })) { if (own) { S.kite = i; save(); PP.sfx('click'); } else if (S.stars >= k.cost) { S.stars -= k.cost; S.own[i] = 1; S.kite = i; save(); PP.sfx('power'); } else PP.sfx('tick'); }
    drawKite(i, x + 46, y + 24 + Math.sin(PP.time * 2 + i) * 1.5, 1.2, Math.sin(PP.time * 1.7 + i) * .1);
    PP.text(k.n, x + 46, y + 4, { a: 'c', c: '#fff' });
    const trait = k.v > 1 ? 'DOUBLE STARS' : k.n === 'BOX KITE' ? 'STEADY' : k.climb > 1.15 ? 'QUICK CLIMB' : k.sink < .75 ? 'FLOATY' : 'ALL ROUNDER';
    PP.text(sel ? 'FLYING' : own ? trait : '★ ' + k.cost, x + 46, y + 37, { a: 'c', c: sel ? '#c8ffc8' : own ? '#e0e8f0' : S.stars >= k.cost ? '#ffd23f' : '#c8c8d0' }); });
  if (PP.button('FLY!', 120, 152, 80, 20, { fill: '#ff8a5a', s: 1.5 })) start();
}

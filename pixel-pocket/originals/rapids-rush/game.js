/* Rapids Rush - an original Pixel Pocket river racer */
const W = 180, H = 240;
const g = ART.start(W, H, '#3a8a4a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
let best = PP.load('rapids-rush', { best: 0 });
let state = 'title', k, objs, dist, speed, hearts, coins, stam, inv, river, nextObj, over = 0, ripples = [], fallT = 0, msg = '', msgT = 0;
/* river: center & width as function of world y (y grows upstream) */
const riverAt = y => { const c = W / 2 + Math.sin(y * .006) * 34 + Math.sin(y * .017) * 14; const w = 96 + Math.sin(y * .004 + 1) * 22 - Math.min(26, y / 2500); return [c - w / 2, c + w / 2]; };
function reset() { k = { x: W / 2, vx: 0, tilt: 0 }; objs = []; dist = 0; speed = 60; hearts = 3; coins = 0; stam = 1; inv = 0; nextObj = 60; fallT = 0; state = 'play'; PP.sfx('power'); }
function spawn(y) {
  const [l, r] = riverAt(y), x = PP.rnd(l + 8, r - 8), d = dist / 1000, roll = Math.random();
  if (roll < .38) objs.push({ k: 'rock', x, y, r: 8 });
  else if (roll < .5 + Math.min(.1, d * .02)) objs.push({ k: 'log', x, y, r: 0, vx: PP.pick([-14, 14]) });
  else if (roll < .62) objs.push({ k: 'pool', x, y, r: 12 });
  else if (roll < .9) { for (let i = 0; i < 4; i++) { const yy = y + i * 12, [l2, r2] = riverAt(yy); objs.push({ k: 'coin', x: PP.clamp(x + Math.sin(i) * 6, l2 + 6, r2 - 6), y: yy, r: 5 }); } }
  else if (roll < .94) objs.push({ k: 'heart', x, y, r: 5 });
  else objs.push({ k: 'fall', y, x: 0 });
}
const KY = 190;
const MUS_G = PP.genSong('rapids-rush', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' ? [{ k: 'ArrowLeft', x: 2, y: H - 46, w: 44, h: 44, label: '←' }, { k: 'ArrowRight', x: W - 46, y: H - 46, w: 44, h: 44, label: '→' }, { k: 'Space', x: W / 2 - 22, y: H - 46, w: 44, h: 44, label: 'PADDLE' }] : []);
  for (const r of ripples) r.t -= dt; ripples = ripples.filter(r => r.t > 0);
  if (state !== 'play') { over -= dt; if ((PP.hit(...PP.K.A) || PP.ptr.hit) && over <= 0) reset(); return; }
  const paddling = PP.down(...PP.K.A, 'ArrowUp', 'KeyW') && stam > .02;
  stam = PP.clamp(stam + (paddling ? -.45 : .18) * dt, 0, 1);
  const base = 60 + Math.min(110, dist / 60), sp = base * (paddling ? 1.6 : 1); speed += (sp - speed) * dt * 2;
  if (paddling && Math.random() < dt * 6) PP.sfx('tick');
  const steer = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0);
  k.vx += steer * 260 * dt; k.vx *= Math.pow(.08, dt); k.tilt = steer;
  /* current pushes toward river center */
  const wy = dist + (H - KY), [l, r] = riverAt(wy), cc = (l + r) / 2; k.vx += (cc - k.x) * .6 * dt;
  k.x += k.vx * dt;
  if (k.x < l + 7 || k.x > r - 7) { if (inv <= 0) hurt('BANK!'); k.x = PP.clamp(k.x, l + 8, r - 8); k.vx = -k.vx * .5; }
  dist += speed * dt; if (inv > 0) inv -= dt; if (msgT > 0) msgT -= dt; if (fallT > 0) fallT -= dt;
  while (nextObj < dist + H + 40) { spawn(nextObj); nextObj += PP.rnd(26, 46) * Math.max(.55, 1 - dist / 20000); }
  for (const o of objs) {
    const sy = H - (o.y - dist); o.sy = sy;
    if (o.k === 'log') { o.x += o.vx * dt; const [l3, r3] = riverAt(o.y); if (o.x < l3 + 10 || o.x > r3 - 10) o.vx *= -1; }
    if (o.k === 'pool' && Math.abs(sy - KY) < 22) { const dx = o.x - k.x; if (Math.abs(dx) < 24) k.vx += Math.sign(dx) * 90 * dt; }
    if (o.dead) continue;
    if (o.k === 'fall') { if (sy > KY - 4 && sy < KY + 4) { o.dead = 1; fallT = .8; coins += 5; PP.sfx('jump'); msg = 'WATERFALL! +5'; msgT = 1.2; inv = Math.max(inv, .8); } continue; }
    const hitX = o.k === 'log' ? Math.abs(o.x - k.x) < 19 : Math.abs(o.x - k.x) < o.r + 2, hitY = Math.abs(sy - KY) < (o.k === 'log' ? 10 : o.r + 6);
    if (!hitX || !hitY || fallT > 0) continue;
    if (o.k === 'coin') { o.dead = 1; coins++; PP.sfx('coin'); }
    else if (o.k === 'heart') { o.dead = 1; if (hearts < 5) hearts++; PP.sfx('power'); msg = '+1 LIFE'; msgT = 1; }
    else if ((o.k === 'rock' || o.k === 'log') && inv <= 0) { o.dead = 1; hurt(o.k === 'rock' ? 'ROCK!' : 'LOG!'); }
  }
  objs = objs.filter(o => o.y > dist - 40);
  if (Math.random() < dt * 20) { const yy = dist + PP.rnd(0, H), [l4, r4] = riverAt(yy); ripples.push({ x: PP.rnd(l4, r4), y: yy, t: .8 }); }
}
function hurt(m) { hearts--; inv = 1.4; PP.sfx('hit'); PP.shake(5); msg = m; msgT = 1; PP.burst(k.x, KY, 12, ['#fff', '#7fe3ff'], 50, .5, 40); speed *= .5; if (hearts <= 0) { state = 'over'; over = 1; const sc = Math.floor(dist / 10) + coins * 10; finalScore = sc; if (sc > best.best) { best.best = sc; newBest = true; PP.save('rapids-rush', best); } else newBest = false; PP.sfx('lose'); } }
let finalScore = 0, newBest = false;
const coinA = art('rrcn', 26, 26, c => { oe(c, 13, 13, 11, 11, '#d89a1a', K); el(c, 12, 12, 10, 10, '#ffd23f'); el(c, 13, 13, 6, 6, '#d89a1a'); el(c, 12, 12, 5, 5, '#fff0a0'); Q(c, 7, 5, 4, 2, '#ffffff'); });
function yak(x, y, tilt, lift, flash) { const tm = PP.time; g.save(); g.translate(x, y); ART.shade(1.6 + lift * .3, 3 + lift, 7, 13, .22); g.translate(0, -lift); g.rotate(tilt * .3); if (!lift) [-1, 1].forEach(s => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * 2, -14); g.quadraticCurveTo(s * 8, -4, s * (10 + Math.sin(tm * 9)), 15); g.stroke(); }); ART.put(ART.kayak('#ffb02a', '#e8503a'), 0, 0, .33 * (1 + lift * .015), { flash }); ART.put(ART.paddle, 0, -1.6, .33, { rot: tilt ? tilt * .6 : Math.sin(tm * 9) * .5 }); g.restore(); }
function draw() { ART.pace(); const tm = PP.time, d = state === 'title' ? tm * 60 : dist;
  const G = art('rrg', 360, 480, c => { Q(c, 0, 0, 360, 480, '#5cb850'); const r = ART.rnd(12); for (let k = 0; k < 40; k++) { const x = r() * 360, y = r() * 480, w = 16 + r() * 34; for (const o of [-480, 0, 480]) el(c, x, y + o, w, w * .5, k % 2 ? '#68c45a' : '#50a848'); } for (let k = 0; k < 420; k++) { const x = r() * 356, y = 6 + r() * 470, f = k % 2 ? '#8ae06a' : '#3f9640'; line(c, x, y, x - 2, y - 4, f); line(c, x + 1, y, x + 2, y - 5, f); } for (let k = 0; k < 40; k++) { const x = r() * 350, y = 6 + r() * 468, f = ['#ffd23f', '#ff7a9a', '#ffffff', '#c890ff'][k % 4]; [[0, -2], [2, 0], [0, 2], [-2, 0]].forEach(q => el(c, x + q[0], y + q[1], 1, 1, f)); Q(c, x, y, 1, 1, '#ffb02a'); } });
  const go = ((d % 240) + 240) % 240; g.drawImage(G, 0, go, 180, 240); g.drawImage(G, 0, go - 240, 180, 240);
  for (let y = 0; y < H; y++) { const wy = d + (H - y), [l, r] = riverAt(wy), j = Math.sin(wy * .21) * 1.2 + Math.sin(wy * .47) * .8, w = r - l; PP.rect(l - 7 + j, y, w + 14, 1, '#cfae70'); PP.rect(l - 6 + j, y, w + 12, 1, '#f4dc9c'); PP.rect(l - 1.4, y, w + 2.8, 1, '#cfae70'); PP.rect(l, y, w, 1, '#ffffff'); PP.rect(l + 1.2 + Math.sin(wy * .16 + tm * 3) * .6, y, w - 2.4, 1, '#7ad4f4'); PP.rect(l + 6 + Math.sin(wy * .09) * 2, y, w - 12, 1, '#4ab0ec'); PP.rect(l + w * .28 + Math.sin(wy * .05) * 5, y, w * .44, 1, '#3a98dc'); }
  for (const r of ripples) { const y = H - (r.y - d), q = 5 * r.t + 2; g.strokeStyle = '#d4f4ff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(r.x - q, y); g.quadraticCurveTo(r.x - q / 2, y - 2.4, r.x, y); g.quadraticCurveTo(r.x + q / 2, y + 2.4, r.x + q, y); g.stroke(); }
  for (let i = 15; i >= 0; i--) { const n = Math.floor(d / 40) + i - 1, wy = n * 40, y = H - (wy - d), [l, r] = riverAt(wy), s = n % 2 ? l - 16 - (n * 7) % 12 : r + 14 + (n * 5) % 12, z = .8 + (n * 3) % 5 * .06; if (s < -18 || s > W + 18) continue; ART.shade(s + 2, y + 1, 12 * z, 3.4, .24); ART.stand(['tree', 'fir', 'tree', 'bush', 'rock'][(n * 7) % 5 | 0] || 'tree', s, y + 1, z, { rot: Math.sin(tm * 1.5 + n) * .012 }); }
  if (state === 'title') return drawTitle();
  for (const o of objs) { if (o.dead && o.k !== 'fall') continue; const y = o.sy, x = o.x; if (y === undefined || y < -40 || y > H + 40) continue;
    if (o.k === 'rock') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y + 1, 11 + Math.sin(tm * 4 + x) * .7, 9.6, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - 10, y + 3); g.quadraticCurveTo(x - 12, y + 13, x - 3, y + 17); g.moveTo(x + 10, y + 3); g.quadraticCurveTo(x + 12, y + 13, x + 3, y + 17); g.stroke(); const v = Math.floor(o.y) % 3; ART.put(art('rrrk' + v, 48, 48, c => { const f = ['#8088a8', '#b8c0dc', '#50587c'], n = 9, P = o => [...Array(n)].map((_, i) => { const a = i / n * 6.283 + v, r = 20 * (1 + ((i * 7 + v * 5) % 5 - 2) * .05) + o; return [24 + Math.cos(a) * r, 24 + Math.sin(a) * r]; }); tri(c, P(2), K); tri(c, P(0), f[2]); tri(c, P(-2).map(q => [q[0] - 1, q[1] - 3]), f[0]); tri(c, [[10, 18], [20, 7], [31, 10], [26, 20], [14, 26]], f[1]); line(c, 28, 24, 36, 31, f[2], 2); line(c, 28, 24, 24, 34, f[2], 2); el(c, 31, 14, 4, 2, '#6ac060'); el(c, 14, 32, 3, 2, '#6ac060'); }), x, y - 1, .43); }
    else if (o.k === 'log') { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y + 2, 21, 7.4 + Math.sin(tm * 4) * .6, 0, 0, 7); g.stroke(); ART.put(art('rrlg', 76, 24, c => { Q(c, 5, 1, 66, 22, K); Q(c, 2, 5, 72, 14, K); Q(c, 6, 3, 64, 18, '#a8683a'); Q(c, 6, 3, 64, 5, '#dca064'); Q(c, 6, 17, 64, 4, '#6a3c22'); for (let k = 16; k < 62; k += 15) { line(c, k, 10, k + 8, 10, '#6a3c22'); line(c, k + 5, 14, k + 12, 14, '#6a3c22'); } [6, 69].forEach(x => { oe(c, x, 12, 4, 8, '#f4cc94'); el(c, x, 12, 2, 5, '#c89058'); el(c, x, 12, 1, 2, '#f4cc94'); }); el(c, 30, 4, 7, 2, '#6ac060'); el(c, 53, 5, 4, 2, '#6ac060'); }), x, y + Math.sin(tm * 3 + o.y) * .5, .5); }
    else if (o.k === 'coin') { ART.shade(x, y + 4, 3.4, 1.2, .22); ART.put(coinA, x, y - 1 + Math.sin(tm * 5 + o.y) * .8, .33, { sx: Math.max(.25, Math.abs(Math.cos(tm * 3 + o.y * .05))) }); }
    else if (o.k === 'heart') { ART.glow(x, y, 13, '#ff8aa8', .6); ART.heart(x, y + Math.sin(tm * 4), 1, .55); }
    else if (o.k === 'pool') { for (let k = 0; k < 4; k++) el(g, x, y, 14 - k * 3.4, 14 - k * 3.4, ART.mix('#3a98dc', '#0c1a58', .14 + k * .2)); g.lineCap = 'round'; for (let r = 4; r <= 15; r += 3.6) { g.strokeStyle = 'rgba(255,255,255,' + (.95 - r / 30) + ')'; g.lineWidth = 1.5; const a = tm * (5 - r * .15) + r; for (const q of [0, 3.14]) { g.beginPath(); g.arc(x, y, r, a + q, a + q + 1.8); g.stroke(); } } }
    else if (o.k === 'fall') { for (let k = 0; k < 24; k++) { const [l, r] = riverAt(o.y - k); PP.rect(l, y + k - 3, r - l, 1.3, k < 3 ? '#ffffff' : k < 16 ? ART.mix('#c8f0ff', '#4ab0ec', k / 17) : '#eafaff'); } const [l, r] = riverAt(o.y); for (let x2 = l + 3; x2 < r - 2; x2 += 6) { const h = (x2 * 7 + tm * 40) % 14; PP.rect(x2, y + h - 1, 1.6, 6, '#ffffff'); } for (let k = 0; k < 12; k++) { const X = l + (k + .5) * (r - l) / 12, z = 3.4 + Math.sin(tm * 8 + k * 2) * 1.4; g.globalAlpha = .9; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, y + 21, z, 0, 7); g.fill(); g.globalAlpha = 1; } }
  }
  /* kayak */
  if (!(inv > 0 && fallT <= 0 && Math.sin(tm * 30) > 0)) yak(k.x, KY, k.tilt || 0, fallT > 0 ? Math.sin((1 - fallT / .8) * Math.PI) * 14 : 0, 0);
  PP.drawParts();
  /* hud */
  ART.hud(24); for (let i = 0; i < Math.max(3, hearts); i++) ART.heart(8 + i * 10, 7, i < hearts, .45);
  PP.text(Math.floor(dist / 10) + 'M', W - 4, 4, { a: 'r', c: '#fff', sh: '#000' }); ART.put(coinA, W - 14 - PP.tw('' + coins, 1), 17.4, .33); PP.text('' + coins, W - 4, 14, { a: 'r', c: '#ffd23f', sh: '#000' });
  ART.bar(4, 14, 46, 6, stam, stam > .3 ? '#5fd35f' : '#e0503a');
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', c: '#fff', sh: '#000' });
  if (dist < 400 && state === 'play') PP.text(PP.isTouch ? 'HOLD PADDLE FOR SPEED' : '←→ STEER  SPACE PADDLE', W / 2, 40, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(16,30,70,.5)'); ART.panel(12, 42, 156, 134); PP.rect(14, 44, 152, 24, '#ffb0a0'); PP.text('CAPSIZED!', W / 2, 49, { a: 'c', c: K, s: 2 }); PP.text(Math.floor(dist / 10) + ' M  +  ' + coins + ' COINS', W / 2, 82, { a: 'c', c: K }); PP.text('SCORE ' + finalScore, W / 2, 98, { a: 'c', c: '#c8501a', s: 2 }); PP.text((newBest ? 'NEW BEST!' : 'BEST ' + best.best), W / 2, 124, { a: 'c', c: newBest ? '#1f8a42' : '#2f6ae0' }); if (over <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO PADDLE AGAIN' : 'PRESS SPACE TO GO AGAIN', W / 2, 154, { a: 'c', c: '#5a5a8a' }); }
  PP.drawV();
}
function drawTitle() {
  const [l, r] = riverAt(PP.time * 60 + 70); yak((l + r) / 2 + Math.sin(PP.time) * 10, 170 + Math.sin(PP.time * 3) * 2, Math.cos(PP.time) * .4, 0);
  ART.title(['RAPIDS', 'RUSH'], 30, ['#ffd23f', '#ffffff'], PP.time, 4);
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 114, { a: 'c', c: '#fff', sh: '#000' });
  if (best.best) PP.text('BEST ' + best.best, W / 2, 128, { a: 'c', c: '#ffd23f', sh: '#000' });
}
PP.loop(update, draw);

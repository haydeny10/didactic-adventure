/* Rapids Rush - an original Pixel Pocket river racer */
const W = 180, H = 240;
PP.screen(W, H, '#2a6b3a');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#1a1a2a', w: '#fff', y: '#ffd23f', Y: '#c99a1e', o: '#ff9a3c', r: '#e0503a', n: '#f2c7a1', b: '#3f7ad9', g: '#8a8f99', G: '#5a5f69', t: '#8a5a2e', T: '#5a3a1e', e: '#4f9a3f', E: '#2e6b2a', c: '#7fe3ff' };
const KAYAK = PP.sprite(['...y...', '..yyy..', '..yyy..', '.yyyyy.', '.yrrry.', 'k.rnr.k', '.kyyyk.', '..yyy..', '..yyy..', '..yyy..', '..yyy..', '...y...'], pal, 2);
const KAYAK_L = PP.sprite(['...y...', '..yyy..', '..yyy..', '.yyyyy.', 'kyrrry.', '.krnr..', '..yyyk.', '..yyy.k', '..yyy..', '..yyy..', '..yyy..', '...y...'], pal, 2);
const ROCK = PP.sprite(['..gggg..', '.gwgggg.', 'gggggggG', 'ggggGGGG', '.GGGGGG.'], pal, 2);
const LOG = PP.sprite(['.TTTTTTTTTTTTTT.', 'TttttttttttttttT', 'TtTtttttTttttttT', 'TttttttttttttTtT', '.TTTTTTTTTTTTTT.'], pal, 2);
const COIN = PP.sprite(['.yyy.', 'yyYyy', 'yyYyy', 'yyYyy', '.yyy.'], pal, 1);
const HEART = PP.sprite(['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], pal, 1);
const FISH = PP.sprite(['..ooo.o', '.oooooo', 'okoooo.', '.oooooo', '..ooo.o'], pal, 1);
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
function draw() {
  /* banks & river by rows */
  const d = state === 'title' ? PP.time * 60 : dist;
  for (let sy = 0; sy < H; sy += 2) { const wy = d + (H - sy), [l, r] = riverAt(wy), stripe = Math.floor(wy / 6) % 2;
    PP.rect(0, sy, W, 2, stripe ? '#4f9a3f' : '#4a923b'); PP.rect(l - 4, sy, r - l + 8, 2, '#c9b48a'); PP.rect(l, sy, r - l, 2, stripe ? '#2f86c9' : '#2b7fc0');
    if (Math.floor(wy) % 37 < 2) PP.rect(l + 3, sy, 2, 2, '#7fd0ff'); if (Math.floor(wy * 1.3) % 53 < 2) PP.rect(r - 6, sy, 3, 1, '#7fd0ff'); }
  /* trees on banks */
  for (let i = 0; i < 14; i++) { const wy = Math.floor((d) / 40) * 40 + i * 40 - 40, sy = H - (wy - d), [l, r] = riverAt(wy); const side = i % 2 ? l - 14 - (i * 7) % 12 : r + 10 + (i * 5) % 12; if (side > -8 && side < W + 8) { g.fillStyle = '#2e6b2a'; g.beginPath(); g.arc(side, sy, 8, 0, 7); g.fill(); g.fillStyle = '#3f8a3a'; g.beginPath(); g.arc(side - 2, sy - 2, 5, 0, 7); g.fill(); } }
  for (const r of ripples) { const sy = H - (r.y - d); PP.rect(r.x, sy, 4 * r.t + 1, 1, '#b8e6ff'); }
  if (state === 'title') return drawTitle();
  for (const o of objs) { if (o.dead && o.k !== 'fall') continue; const sy = Math.round(o.sy), x = Math.round(o.x);
    if (o.k === 'rock') { g.drawImage(ROCK, x - 8, sy - 6); PP.rect(x - 9, sy + 4, 18, 1, '#fff'); }
    else if (o.k === 'log') g.drawImage(LOG, x - 16, sy - 5);
    else if (o.k === 'coin') g.drawImage(COIN, x - 2, sy - 2 + Math.round(Math.sin(PP.time * 6 + o.y) * 1));
    else if (o.k === 'heart') g.drawImage(HEART, x - 3, sy - 3);
    else if (o.k === 'pool') { g.strokeStyle = '#b8e6ff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, sy, 4 + i * 4, PP.time * 4 + i, PP.time * 4 + i + 4); g.stroke(); } }
    else if (o.k === 'fall') { const [l, r] = riverAt(o.y); PP.rect(l, sy - 2, r - l, 4, '#fff'); for (let xx = l; xx < r; xx += 4) PP.rect(xx, sy + 2 + ((xx + PP.time * 30) % 4), 2, 2, '#dff4ff'); }
  }
  /* kayak */
  const kx = Math.round(k.x) - 7, ky = KY - 12 - (fallT > 0 ? Math.round(Math.sin((1 - fallT / .8) * Math.PI) * 10) : 0);
  if (!(inv > 0 && fallT <= 0 && Math.sin(PP.time * 30) > 0)) { if (k.tilt > 0) { g.save(); g.translate(kx + 14, ky); g.scale(-1, 1); g.drawImage(KAYAK_L, 0, 0); g.restore(); } else g.drawImage(k.tilt < 0 ? KAYAK_L : KAYAK, kx, ky); }
  PP.rect(k.x - 6, KY + 13, 12, 1, '#dff4ff');
  PP.drawParts();
  /* hud */
  for (let i = 0; i < hearts; i++) g.drawImage(HEART, 4 + i * 9, 4);
  PP.text(Math.floor(dist / 10) + 'M', W - 4, 4, { a: 'r', c: '#fff', sh: '#000' }); g.drawImage(COIN, W - 30, 14); PP.text('' + coins, W - 4, 14, { a: 'r', c: '#ffd23f', sh: '#000' });
  PP.rect(4, 14, 40, 4, '#000'); PP.rect(5, 15, 38 * stam, 2, stam > .3 ? '#5fd35f' : '#e0503a');
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', c: '#fff', sh: '#000' });
  if (dist < 400 && state === 'play') PP.text(PP.isTouch ? 'HOLD PADDLE FOR SPEED' : '←→ STEER  SPACE PADDLE', W / 2, 40, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('CAPSIZED!', W / 2, 50, { a: 'c', c: '#ff9a3c', s: 2, sh: '#000' }); PP.text(Math.floor(dist / 10) + ' M  +  ' + coins + ' COINS', W / 2, 84, { a: 'c', c: '#fff' }); PP.text('SCORE ' + finalScore, W / 2, 100, { a: 'c', c: '#ffd23f', s: 2 }); PP.text((newBest ? 'NEW BEST!' : 'BEST ' + best.best), W / 2, 124, { a: 'c', c: newBest ? '#5fd35f' : '#7fe3ff' }); if (over <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO PADDLE AGAIN' : 'PRESS SPACE TO GO AGAIN', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
function drawTitle() {
  g.drawImage(KAYAK, W / 2 - 7, 150 + Math.round(Math.sin(PP.time * 3) * 2));
  PP.text('RAPIDS', W / 2, 40, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' }); PP.text('RUSH', W / 2, 66, { a: 'c', c: '#fff', s: 3, sh: '#000' });
  if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 110, { a: 'c', c: '#fff', sh: '#000' });
  if (best.best) PP.text('BEST ' + best.best, W / 2, 122, { a: 'c', c: '#ffd23f', sh: '#000' });
}
PP.loop(update, draw);

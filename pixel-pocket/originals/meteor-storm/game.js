/* Meteor Storm - an original Pixel Pocket space shooter */
const W = 320, H = 200;
PP.screen(W, H, '#0a0a1e');
const g = PP.x, K = '#05050f';
let S = PP.load('meteor-storm', { best: 0, wave: 0 });
let state = 'menu', ship, rocks, shots, eshots, ufos, items, wave, score, lives, mult, multT, clock = 0, msg = '', msgT = 0, waveT = 0, ctl = null, stars = [];
for (let i = 0; i < 90; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() < .15 ? 2 : 1, z: .2 + Math.random() * .8 });
const ROCKC = [['#8a7a6a', '#6a5a4a', '#aa9a8a'], ['#9a6a4a', '#7a4a32', '#ba8a6a'], ['#6a7a9a', '#4a5a7a', '#8a9aba']];
function newRun() { ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, cd: 0, inv: 2, shield: 0, triple: 0, rapid: 0, thrust: false }; rocks = []; shots = []; eshots = []; ufos = []; items = []; wave = 0; score = 0; lives = 3; mult = 1; multT = 0; state = 'play'; nextWave(); }
function rockShape(r) { const pts = [], n = 9 + Math.floor(r / 4); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a), .75 + Math.random() * .3]); } return pts; }
function addRock(x, y, size, v) { const r = [0, 5, 9, 15][size], a = Math.random() * 7, sp = (v || 18 + Math.random() * 18) * (1 + wave * .05) * (4 - size) * .55; rocks.push({ x, y, size, r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 7, vr: (Math.random() - .5) * 1.5, pts: rockShape(r), c: PP.pick(ROCKC), hp: size === 3 ? 2 : 1, hit: 0 }); }
function nextWave() { wave++; const n = 3 + wave; for (let i = 0; i < n; i++) { let x, y; do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - ship.x, y - ship.y) < 70); addRock(x, y, 3); } msg = 'WAVE ' + wave; msgT = 1.8; waveT = 0; ship.inv = Math.max(ship.inv, 1.5); PP.sfx('power'); }
const wrap = o => { o.x = (o.x + W) % W; o.y = (o.y + H) % H; };
const dist = (a, b) => { let dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); dx = Math.min(dx, W - dx); dy = Math.min(dy, H - dy); return Math.hypot(dx, dy); };
function boom(x, y, n, cols, sp) { PP.burst(x, y, n, cols, sp || 60, .6, 0); }
function breakRock(r, by) { r.dead = true; score += [0, 100, 50, 20][r.size] * Math.floor(mult); mult = Math.min(8, mult + (by ? .25 : 0)); multT = 2.5; boom(r.x, r.y, 6 + r.size * 4, r.c, 40 + r.size * 10); PP.sfx(r.size === 3 ? 'boom' : 'hit'); if (r.size === 3) PP.shake(2);
  if (r.size > 1) for (let i = 0; i < 2; i++) addRock(r.x, r.y, r.size - 1); if (Math.random() < (r.size === 3 ? .1 : .05)) items.push({ x: r.x, y: r.y, k: PP.pick(['shield', 'triple', 'rapid', 'life']), t: 9 }); }
function loseLife() { if (ship.inv > 0 || ship.shield > 0) return; lives--; boom(ship.x, ship.y, 30, ['#ffd23f', '#ff6a3a', '#fff'], 90); PP.sfx('boom'); PP.shake(6); mult = 1;
  if (lives <= 0) { state = 'over'; if (score > S.best) S.best = score; if (wave > S.wave) S.wave = wave; PP.save('meteor-storm', S); PP.sfx('lose'); return; }
  Object.assign(ship, { x: W / 2, y: H / 2, vx: 0, vy: 0, inv: 2.5, triple: 0, rapid: 0 }); }
function fire() { const n = ship.triple > 0 ? 3 : 1; for (let i = 0; i < n; i++) { const a = ship.a + (i - (n - 1) / 2) * .18; shots.push({ x: ship.x + Math.cos(a) * 7, y: ship.y + Math.sin(a) * 7, vx: Math.cos(a) * 220 + ship.vx, vy: Math.sin(a) * 220 + ship.vy, t: .9 }); } ship.cd = ship.rapid > 0 ? .11 : .22; PP.sfx('shoot'); }
const MUS_G = PP.genSong('meteor-storm', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (state !== 'play') return; waveT += dt;
  let I; if (ctl) I = ctl(); else I = { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), t: PP.down('ArrowUp', 'KeyW', 'thr'), f: PP.down('Space', 'KeyX', 'KeyJ', 'fir') };
  const s = ship; s.a += ((I.r ? 1 : 0) - (I.l ? 1 : 0)) * 4.2 * dt; s.thrust = I.t;
  if (I.t) { s.vx += Math.cos(s.a) * 160 * dt; s.vy += Math.sin(s.a) * 160 * dt; if (Math.random() < .8) PP.parts.push({ x: s.x - Math.cos(s.a) * 6, y: s.y - Math.sin(s.a) * 6, vx: -Math.cos(s.a) * 60 + (Math.random() - .5) * 20, vy: -Math.sin(s.a) * 60 + (Math.random() - .5) * 20, life: .3, max: .3, c: PP.pick(['#ffd23f', '#ff8a3a']), s: 2, g: 0 }); }
  const sp = Math.hypot(s.vx, s.vy); if (sp > 150) { s.vx *= 150 / sp; s.vy *= 150 / sp; } s.vx *= 1 - .35 * dt; s.vy *= 1 - .35 * dt; s.x += s.vx * dt; s.y += s.vy * dt; wrap(s);
  s.cd -= dt; if (I.f && s.cd <= 0) fire(); ['inv', 'shield', 'triple', 'rapid'].forEach(k => { if (s[k] > 0) s[k] -= dt; });
  if (multT > 0) { multT -= dt; if (multT <= 0) mult = 1; }
  rocks.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; wrap(r); if (r.hit > 0) r.hit -= dt; if (dist(r, s) < r.r + 4) { if (s.shield > 0) { r.hp = 0; breakRock(r, 1); } else loseLife(); } });
  shots.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b); for (const r of rocks) if (!r.dead && dist(r, b) < r.r + 1) { b.t = 0; r.hp--; r.hit = .08; if (r.hp <= 0) breakRock(r, 1); else { PP.sfx('tick'); boom(b.x, b.y, 3, ['#fff'], 30); } break; } for (const u of ufos) if (!u.dead && dist(u, b) < 7) { b.t = 0; u.dead = true; score += 300 * Math.floor(mult); boom(u.x, u.y, 24, ['#5af07a', '#fff', '#ffd23f'], 80); PP.sfx('boom'); items.push({ x: u.x, y: u.y, k: PP.pick(['shield', 'triple', 'rapid']), t: 9 }); } });
  shots = shots.filter(b => b.t > 0); rocks = rocks.filter(r => !r.dead);
  // saucers
  if (wave >= 2 && Math.random() < dt * (.04 + wave * .01) && ufos.length < 1 + (wave > 6 ? 1 : 0)) { const left = Math.random() < .5; ufos.push({ x: left ? -10 : W + 10, y: 20 + Math.random() * (H - 40), vx: (left ? 1 : -1) * (35 + wave * 2), t: 0, cd: 1.5 }); }
  ufos.forEach(u => { u.t += dt; u.x += u.vx * dt; u.y += Math.sin(u.t * 2) * 25 * dt; u.cd -= dt; if (u.cd <= 0) { u.cd = Math.max(.9, 2 - wave * .08); const a = Math.atan2(s.y - u.y, s.x - u.x) + (Math.random() - .5) * .5; eshots.push({ x: u.x, y: u.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 2.5 }); PP.sfx('pop'); } if (u.x < -20 || u.x > W + 20) u.dead = true; if (dist(u, s) < 9) { if (s.shield > 0) { u.dead = true; boom(u.x, u.y, 20, ['#5af07a', '#fff'], 70); } else loseLife(); } });
  ufos = ufos.filter(u => !u.dead);
  eshots.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wrap(b); if (dist(b, s) < 5) { b.t = 0; if (s.shield <= 0) loseLife(); } }); eshots = eshots.filter(b => b.t > 0);
  items.forEach(it => { it.t -= dt; if (dist(it, s) < 10) { it.t = 0; PP.sfx('coin'); if (it.k === 'life') lives = Math.min(5, lives + 1); else s[it.k] = it.k === 'shield' ? 6 : 10; PP.floatText(it.k === 'life' ? '+1 SHIP' : it.k.toUpperCase() + '!', it.x, it.y - 8, '#ffd23f'); } }); items = items.filter(it => it.t > 0);
  if (!rocks.length && state === 'play') { score += 250 * wave; nextWave(); }
}
// ---------- drawing ----------
function drawRock(r) { const n = r.pts.length; const path = k => { g.beginPath(); r.pts.forEach(([cx, cy, m], i) => { const a = Math.atan2(cy, cx) + r.rot, rr = r.r * m * k; const x = r.x + Math.cos(a) * rr, y = r.y + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  path(1.08); g.fillStyle = K; g.fill(); path(1); g.fillStyle = r.hit > 0 ? '#fff' : r.c[1]; g.fill(); g.save(); g.clip(); g.fillStyle = r.c[0]; g.beginPath(); g.arc(r.x - r.r * .25, r.y - r.r * .25, r.r * .8, 0, 7); g.fill(); g.fillStyle = r.c[2]; g.beginPath(); g.arc(r.x - r.r * .4, r.y - r.r * .4, r.r * .3, 0, 7); g.fill();
  g.fillStyle = r.c[1]; for (let i = 0; i < r.size; i++) { const a = r.rot + i * 2.1, d = r.r * .45; g.beginPath(); g.arc(r.x + Math.cos(a) * d, r.y + Math.sin(a) * d, r.r * .18, 0, 7); g.fill(); } g.restore(); }
function drawShip() { const s = ship; if (s.inv > 0 && Math.floor(clock * 12) % 2) return; g.save(); g.translate(s.x, s.y); g.rotate(s.a);
  g.fillStyle = K; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -7); g.lineTo(-3, 0); g.lineTo(-6, 7); g.closePath(); g.fill();
  g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -5.5); g.lineTo(-2.5, 0); g.lineTo(-5, 5.5); g.closePath(); g.fill(); g.fillStyle = '#e83a3a'; g.fillRect(-5, -5, 2, 2); g.fillRect(-5, 3, 2, 2); g.fillStyle = '#5ad8ff'; g.fillRect(1, -1, 3, 2);
  g.restore(); if (s.shield > 0) { g.strokeStyle = s.shield < 1.5 && Math.floor(clock * 8) % 2 ? 'rgba(90,216,255,.3)' : 'rgba(90,216,255,.8)'; g.beginPath(); g.arc(s.x, s.y, 12, 0, 7); g.stroke(); } }
function drawUfo(u) { const x = Math.round(u.x), y = Math.round(u.y); PP.rect(x - 9, y - 1, 18, 5, K); PP.rect(x - 8, y, 16, 3, '#8a9ab8'); PP.rect(x - 4, y - 5, 8, 5, K); PP.rect(x - 3, y - 4, 6, 4, '#5af07a'); PP.rect(x - 2, y - 4, 2, 1, '#cfffcf'); for (let i = 0; i < 3; i++) PP.rect(x - 6 + i * 5, y + 1, 2, 1, Math.floor(clock * 6 + i) % 3 === 0 ? '#ffd23f' : '#5a6a88'); }
const ICON = { shield: ['#5ad8ff', 'S'], triple: ['#ffd23f', '3'], rapid: ['#ff8a3a', 'R'], life: ['#ff6a8a', '♥'] };
function render() {
  g.fillStyle = '#0a0a1e'; g.fillRect(0, 0, W, H);
  [[240, 60, 80, '90,50,160'], [70, 150, 70, '40,100,170'], [170, 110, 50, '160,60,120']].forEach(([x, y, r, c]) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + c + ',.22)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); });
  const ox = ship ? ship.x * .05 : 0; stars.forEach(st => PP.rect((st.x - ox * st.z + W) % W, st.y, st.s, st.s, st.z > .7 ? '#fff' : '#6a6a9a'));
  if (state === 'menu') return menu();
  items.forEach(it => { if (it.t < 2 && Math.floor(clock * 8) % 2) return; const [c, l] = ICON[it.k]; const b = Math.sin(clock * 4) * 1.5; PP.rect(it.x - 6, it.y - 6 + b, 12, 12, K); PP.rect(it.x - 5, it.y - 5 + b, 10, 10, c); PP.text(l, it.x - 2, it.y - 3 + b, { c: K }); });
  rocks.forEach(drawRock); ufos.forEach(drawUfo);
  shots.forEach(b => { PP.rect(b.x - 1, b.y - 1, 3, 3, '#ffd23f'); PP.rect(b.x, b.y, 1, 1, '#fff'); }); eshots.forEach(b => { PP.rect(b.x - 1.5, b.y - 1.5, 4, 4, '#5af07a'); PP.rect(b.x - .5, b.y - .5, 2, 2, '#cfffcf'); });
  if (state === 'play' || lives > 0) drawShip(); PP.drawParts();
  PP.text(String(score), 4, 4, { c: '#fff' }); if (mult > 1) PP.text('X' + Math.floor(mult), 4, 14, { c: '#ffd23f' }); PP.text('WAVE ' + wave, W / 2, 4, { a: 'c', c: '#8a9ad8' });
  for (let i = 0; i < lives; i++) { g.save(); g.translate(W - 8 - i * 11, 9); g.rotate(-Math.PI / 2); g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(5, 0); g.lineTo(-4, -4); g.lineTo(-2, 0); g.lineTo(-4, 4); g.fill(); g.restore(); }
  let iy = 26; [['shield', ship.shield], ['triple', ship.triple], ['rapid', ship.rapid]].forEach(([k, v]) => { if (v > 0) { PP.rect(W - 50, iy, Math.min(46, v * 4.6), 3, ICON[k][0]); PP.text(k.toUpperCase(), W - 50, iy - 8, { c: ICON[k][0] }); iy += 14; } });
  if (msgT > 0) PP.text(msg, W / 2, 70, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'play') PP.drawV();
  if (state === 'over') { g.fillStyle = 'rgba(5,5,15,.75)'; g.fillRect(0, 0, W, H); PP.text('GAME OVER', W / 2, 50, { a: 'c', s: 3, c: '#ff6a5a', sh: K }); PP.text('SCORE ' + score + '   WAVE ' + wave, W / 2, 86, { a: 'c', c: '#fff' }); PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 100, { a: 'c', c: '#ffd23f' }); if (PP.button('AGAIN', 120, 118, 80, 22, { fill: '#5af07a' }) || PP.hit('Enter')) newRun(); }
}
function menu() {
  const demo = [{ x: 60, y: 140, r: 15, size: 3 }, { x: 250, y: 130, r: 9, size: 2 }, { x: 210, y: 160, r: 5, size: 1 }]; demo.forEach((d, i) => { if (!d.pts) { d.pts = rockShape(d.r); d.c = ROCKC[i]; } d.rot = clock * .4 * (i % 2 ? 1 : -1); d.hit = 0; drawRock(d); });
  PP.text('METEOR STORM', W / 2, 30, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  PP.text(PP.isTouch ? 'BUTTONS TO TURN - THRUST - FIRE' : 'ARROWS TO TURN AND THRUST - SPACE TO FIRE', W / 2, 60, { a: 'c', c: '#a8b8e8' });
  if (PP.button('PLAY', 120, 80, 80, 24, { fill: '#ffd23f' }) || PP.hit('Enter', 'Space')) newRun();
  PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 114, { a: 'c', c: '#8a9ad8' });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 156, w: 38, h: 38, label: '←' }, { k: 'rt', x: 46, y: 156, w: 38, h: 38, label: '→' }, { k: 'thr', x: 236, y: 156, w: 38, h: 38, label: '↑' }, { k: 'fir', x: 278, y: 156, w: 38, h: 38, label: '*' }]);
PP.loop(update, render);

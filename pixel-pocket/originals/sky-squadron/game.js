/* Sky Squadron - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#7ac8f0');
const g = PP.x, K = '#000';
let S = PP.load('sky-squadron', { best: 0, stage: 1 });
const save = () => PP.save('sky-squadron', S);
const ST = [
  { n: 'MORNING PATROL', sky: ['#6ac0f0', '#8ad0f4', '#aadcf6'], hill: '#5ab05a', boss: 40 },
  { n: 'SUNSET RIDGE', sky: ['#f08a5a', '#f8b07a', '#ffd09a'], hill: '#8a5a6a', boss: 60 },
  { n: 'CANYON RUN', sky: ['#e8b070', '#f0c890', '#f8e0b0'], hill: '#b86a3a', boss: 80 },
  { n: 'STORM FRONT', sky: ['#5a6a7a', '#6a7a8a', '#8a9aaa'], hill: '#3a5a4a', boss: 100, rain: 1 },
  { n: 'MIDNIGHT RAID', sky: ['#1a2a4a', '#2a3a5a', '#3a4a6a'], hill: '#1a3a3a', boss: 130, stars: 1 },
];
let state = 'menu', si, P, shots, foes, eshots, pups, score, lives, t, phase, boss, ended, endT, clock = 0, BOT = null, clouds = [], hills = [], msgT = 0, drag = null, wave = 0;
for (let i = 0; i < 8; i++) clouds.push({ x: Math.random() * W, y: 15 + Math.random() * 110, w: 20 + Math.random() * 30, s: .4 + Math.random() * .6 });
for (let i = 0; i < 12; i++) hills.push({ x: i * 34, h: 10 + Math.random() * 20 });
function newGame(stage) { si = stage; score = 0; lives = 3; startStage(); }
function startStage() {
  P = { x: 50, y: 90, inv: 2, gun: 1, cd: 0, shield: 0, roll: 0 }; shots = []; foes = []; eshots = []; pups = []; t = 0; phase = 'fly'; boss = null; ended = 0; endT = 0; msgT = 2.5; wave = 0; state = 'play'; PP.parts.length = 0; PP.sfx('power');
}
const sp = () => 1 + si * .14;
function spawnWave() {
  wave++; const k = wave % 5, y0 = 30 + Math.random() * 110;
  if (k === 1) for (let i = 0; i < 5; i++) foes.push({ k: 'gyro', x: W + 10 + i * 18, y: y0, hp: 1, t: i * .3, base: y0 });
  else if (k === 2) for (let i = 0; i < 3; i++) foes.push({ k: 'balloon', x: W + 10 + i * 40, y: 160 + i * 10, hp: 3, t: 0 });
  else if (k === 3) for (let i = 0; i < 4; i++) foes.push({ k: 'bird', x: W + 10 + i * 22, y: 20 + i * 30, hp: 1, t: 0 });
  else if (k === 4) foes.push({ k: 'gunship', x: W + 20, y: y0, hp: 8 + si * 2, t: 0, cd: 1 });
  else for (let i = 0; i < 6; i++) foes.push({ k: 'gyro', x: W + 10 + i * 14, y: 20 + i * 24, hp: 1, t: i * .2, base: 20 + i * 24 });
}
function hitP() {
  if (P.inv > 0 || ended) return;
  if (P.shield > 0) { P.shield = 0; P.inv = 1; PP.sfx('pop'); PP.burst(P.x, P.y, 12, ['#8ad8ff', '#fff'], 50, .5); return; }
  lives--; P.inv = 2.2; P.gun = Math.max(1, P.gun - 1); PP.sfx('boom'); PP.shake(6); PP.burst(P.x, P.y, 20, ['#ffb84a', '#fff', '#5a5a5a'], 70, .7);
  if (lives <= 0) { ended = 'lose'; endT = 0; S.best = Math.max(S.best, score); save(); PP.sfx('lose'); }
}
function kill(f) {
  f.dead = 1; const pts = { gyro: 10, balloon: 25, bird: 15, gunship: 80 }[f.k] || 0; score += pts; PP.sfx(f.k === 'gunship' ? 'boom' : 'pop');
  PP.burst(f.x, f.y, f.k === 'gunship' ? 24 : 10, ['#ffb84a', '#ffe066', '#fff', '#8a6a4a'], 60, .6);
  if (f.k === 'gunship' || f.k === 'balloon' || Math.random() < .07) pups.push({ x: f.x, y: f.y, k: PP.pick(P.gun < 3 ? ['gun', 'gun', 'shield'] : ['shield', 'star']), t: 0 });
}
const MUS_G = PP.genSong('sky-squadron', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; for (const c of clouds) { c.x -= (20 + c.s * 40) * dt; if (c.x < -60) { c.x = W + 10; c.y = 15 + Math.random() * 110; } }
  for (const h of hills) { h.x -= 30 * dt; if (h.x < -34) h.x += 12 * 34; }
  if (state !== 'play') return;
  dt = Math.min(dt, 1 / 30);
  if (ended) { endT += dt; return; }
  t += dt; msgT -= dt; P.inv -= dt; P.cd -= dt; P.shield = Math.max(0, P.shield - dt);
  // move
  let mx = 0, my = 0;
  if (BOT) ({ mx, my } = BOT());
  else {
    if (PP.down('ArrowLeft', 'KeyA')) mx = -1; if (PP.down('ArrowRight', 'KeyD')) mx = 1; if (PP.down('ArrowUp', 'KeyW')) my = -1; if (PP.down('ArrowDown', 'KeyS')) my = 1;
    const p = PP.ptr; if (p.hit && p.y > 12) drag = { px: p.x, py: p.y, sx: P.x, sy: P.y }; if (!p.down) drag = null;
    if (drag) { P.x = drag.sx + (p.x - drag.px) * 1.2; P.y = drag.sy + (p.y - drag.py) * 1.2; }
  }
  P.x += mx * 120 * dt; P.y += my * 110 * dt; P.roll += (my - P.roll) * Math.min(1, dt * 8);
  P.x = Math.max(12, Math.min(W - 20, P.x)); P.y = Math.max(20, Math.min(H - 14, P.y));
  if (drag) { drag.sx = P.x - (PP.ptr.x - drag.px) * 1.2; drag.sy = P.y - (PP.ptr.y - drag.py) * 1.2; }
  // auto fire
  if (P.cd <= 0) { P.cd = .16; const n = P.gun; for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : (i - (n - 1) / 2) * (n === 2 ? .0 : .14), dy = n === 2 ? (i ? 3 : -3) : 0; shots.push({ x: P.x + 10, y: P.y + 1 + dy, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 }); } if (Math.random() < .3) PP.sfx('tick'); }
  // waves then boss
  if (phase === 'fly') { if (t > wave * 4.2 + 1 && t < 46) spawnWave(); if (t >= 50 && !foes.length) { phase = 'boss'; boss = { x: W + 60, y: 80, hp: ST[si].boss, max: ST[si].boss, t: 0, cd: 1.5 }; PP.sfx('power'); msgT = 2; } }
  if (boss) {
    boss.t += dt; boss.x += (240 - boss.x) * Math.min(1, dt * .8); boss.y = 80 + Math.sin(boss.t * .7) * 40; boss.cd -= dt;
    if (boss.cd <= 0) { boss.cd = Math.max(.55, 1.3 - si * .15); const n = 3 + si, a0 = Math.atan2(P.y - boss.y, P.x - boss.x); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .22; eshots.push({ x: boss.x - 20, y: boss.y + 6, vx: Math.cos(a) * 70 * sp(), vy: Math.sin(a) * 70 * sp() }); } PP.sfx('shoot'); }
    if (boss.t > 4 && Math.floor(boss.t) % 6 === 0 && foes.length < 3 && Math.random() < .02) foes.push({ k: 'bird', x: boss.x, y: boss.y, hp: 1, t: 0 });
  }
  for (const f of foes) {
    f.t += dt; const s = sp();
    if (f.k === 'gyro') { f.x -= 70 * s * dt; f.y = f.base + Math.sin(f.t * 3) * 20; }
    else if (f.k === 'balloon') { f.x -= 28 * s * dt; f.y -= 22 * dt; if (f.y < 30) f.y = 30; if (Math.random() < .006 * s) eshots.push({ x: f.x, y: f.y + 10, vx: -40, vy: 50, bomb: 1 }); }
    else if (f.k === 'bird') { const a = Math.atan2(P.y - f.y, P.x - f.x); f.x += (Math.cos(a) * 60 * s - 30) * dt; f.y += Math.sin(a) * 50 * s * dt; if (f.x < P.x - 20) f.x -= 60 * dt; }
    else if (f.k === 'gunship') { f.x += ((W - 60) - f.x) * Math.min(1, dt) - (f.t > 8 ? 60 * dt : 0); f.y += (P.y - f.y) * Math.min(1, dt * .6); f.cd -= dt; if (f.cd <= 0) { f.cd = 1.4 - si * .12; eshots.push({ x: f.x - 14, y: f.y, vx: -110 * s, vy: 0 }); PP.sfx('shoot'); } }
    if (Math.abs(f.x - P.x) < 12 && Math.abs(f.y - P.y) < 9) { hitP(); if (f.k !== 'gunship') kill(f); }
  }
  for (const b of shots) { b.x += b.vx * dt; b.y += b.vy * dt;
    for (const f of foes) if (!f.dead && !b.done && Math.abs(f.x - b.x) < (f.k === 'gunship' ? 16 : 8) && Math.abs(f.y - b.y) < (f.k === 'gunship' ? 9 : 8)) { b.done = 1; f.hp--; f.flash = .08; if (f.hp <= 0) kill(f); else PP.sfx('hit'); }
    if (boss && !b.done && b.x > boss.x - 34 && b.x < boss.x + 34 && Math.abs(b.y - boss.y) < 16) { b.done = 1; boss.hp--; boss.flash = .06; if (boss.hp % 5 === 0) PP.sfx('hit'); PP.burst(b.x, b.y, 2, ['#ffe066'], 30, .2);
      if (boss.hp <= 0) { score += 500 + si * 100; PP.sfx('boom'); PP.shake(10); for (let i = 0; i < 6; i++) PP.burst(boss.x + (Math.random() - .5) * 60, boss.y + (Math.random() - .5) * 20, 14, ['#ffb84a', '#ffe066', '#fff'], 80, .9); boss = null; ended = 'win'; endT = 0; eshots = []; S.best = Math.max(S.best, score); if (si + 2 > S.stage) S.stage = Math.min(ST.length, si + 2); save(); PP.sfx('win'); } } }
  for (const e of eshots) { e.x += e.vx * dt; e.y += e.vy * dt; if (e.bomb) e.vy += 40 * dt; if (Math.abs(e.x - P.x) < 6 && Math.abs(e.y - P.y) < 5) { e.done = 1; hitP(); } }
  for (const u of pups) { u.t += dt; u.x -= 30 * dt; u.y += Math.sin(u.t * 3) * .3; if (Math.abs(u.x - P.x) < 12 && Math.abs(u.y - P.y) < 12) { u.done = 1; PP.sfx('coin');
    if (u.k === 'gun') { P.gun = Math.min(3, P.gun + 1); PP.floatText(P.gun === 2 ? 'TWIN GUNS!' : 'SPREAD SHOT!', P.x, P.y - 14, '#ffe066'); } else if (u.k === 'shield') { P.shield = 12; PP.floatText('SHIELD!', P.x, P.y - 14, '#8ad8ff'); } else { score += 100; PP.floatText('+100', P.x, P.y - 14, '#ffe066'); } } }
  shots = shots.filter(b => !b.done && b.x < W + 10 && b.y > 0 && b.y < H);
  foes = foes.filter(f => !f.dead && f.x > -40); eshots = eshots.filter(e => !e.done && e.x > -10 && e.x < W + 10 && e.y < H + 10 && e.y > -10); pups = pups.filter(u => !u.done && u.x > -10);
  for (const f of foes) if (f.flash) f.flash -= dt; if (boss && boss.flash) boss.flash -= dt;
}
// ---------- drawing ----------
function skyDraw() {
  const s = ST[si || 0]; for (let i = 0; i < 3; i++) PP.rect(0, i * 60, W, 60, s.sky[i]);
  if (s.stars) for (let i = 0; i < 40; i++) PP.rect((i * 71 - clock * 3) % W + (i * 71 - clock * 3 < 0 ? W : 0), (i * 37) % 100, 1, 1, '#fff');
  if (!s.stars && !s.rain) { PP.rect(260, 26, 16, 16, '#fff2a0'); PP.rect(258, 28, 20, 12, '#fff2a0'); }
  for (const c of clouds) if (c.s < .7) cloud(c, s);
  for (const h of hills) { PP.rect(h.x, H - h.h, 36, h.h, s.hill); PP.rect(h.x + 6, H - h.h - 6, 22, 6, s.hill); }
}
function cloud(c, s) { const col = s.rain ? '#8a96a4' : s.stars ? '#3a4a6a' : '#fff'; PP.rect(c.x, c.y, c.w, 7, col); PP.rect(c.x + 5, c.y - 4, c.w * .5, 5, col); PP.rect(c.x + c.w * .4, c.y - 2, c.w * .4, 3, col); }
function plane(x, y, roll, inv) {
  if (inv > 0 && Math.floor(inv * 12) % 2) return; x = Math.round(x); y = Math.round(y); const r = Math.round(roll * 2);
  PP.rect(x - 10, y - 2, 18, 6, '#e83a3a'); PP.rect(x + 8, y - 1, 3, 4, '#5a5a62'); PP.rect(x + 11, y - 5 + (Math.floor(clock * 30) % 2) * 6, 1, 4, '#ddd');
  PP.rect(x - 6, y - 6 + r, 10, 2, '#c82a2a'); PP.rect(x - 6, y + 4 - r, 10, 2, '#c82a2a'); PP.rect(x - 4, y - 4, 1, 8, '#7a4a2a'); PP.rect(x + 2, y - 4, 1, 8, '#7a4a2a');
  PP.rect(x - 12, y - 5, 3, 5, '#e83a3a'); PP.rect(x - 2, y - 4, 4, 2, '#5a3a22'); PP.rect(x - 1, y - 5, 2, 1, '#f0c8a0'); PP.rect(x - 9, y, 12, 1, '#fff');
}
function foeDraw(f) {
  const x = Math.round(f.x), y = Math.round(f.y), fl = f.flash > 0;
  if (f.k === 'gyro') { PP.rect(x - 5, y - 3, 10, 7, fl ? '#fff' : '#8a6a4a'); PP.rect(x - 7, y - 1, 3, 3, '#5a5a62'); PP.rect(x - 8 + (Math.floor(clock * 20) % 2) * 2, y - 6, 14, 1, '#ccc'); PP.rect(x, y - 5, 1, 2, '#5a5a62'); PP.rect(x - 3, y - 1, 2, 2, '#ffe066'); }
  else if (f.k === 'balloon') { PP.rect(x - 7, y - 12, 14, 14, fl ? '#fff' : '#a85ac8'); PP.rect(x - 5, y - 14, 10, 2, '#a85ac8'); PP.rect(x - 4, y - 10, 3, 6, '#c88ae8'); PP.rect(x - 4, y + 2, 1, 5, '#5a3a22'); PP.rect(x + 3, y + 2, 1, 5, '#5a3a22'); PP.rect(x - 4, y + 7, 8, 4, '#8a6a4a'); }
  else if (f.k === 'bird') { const w = Math.floor(clock * 10) % 2; PP.rect(x - 4, y - 2, 9, 5, fl ? '#fff' : '#b8a070'); PP.rect(x - 7, y - 1, 3, 2, '#e0a030'); PP.rect(x - 3, y - 1, 1, 1, '#e83a3a'); PP.rect(x - 1, y - 5 + w * 3, 6, 3, '#8a7a5a'); PP.rect(x + 4, y - 1, 3, 2, '#8a7a5a'); }
  else if (f.k === 'gunship') { PP.rect(x - 16, y - 7, 32, 12, fl ? '#fff' : '#5a6a7a'); PP.rect(x - 12, y - 10, 22, 4, '#7a8a9a'); PP.rect(x - 20, y - 2, 5, 3, '#2a2a32'); PP.rect(x + 14, y - 12, 2, 6, '#3a3a42'); PP.rect(x + 10 + (Math.floor(clock * 20) % 2) * 2, y - 13, 12, 1, '#ccc'); PP.rect(x - 8, y - 4, 4, 3, '#ffe066'); PP.rect(x, y - 4, 4, 3, '#ffe066');
    PP.rect(x - 10, y + 7, 20, 2, '#3a3a42'); PP.rect(x - 10, y + 7, 20 * f.hp / (8 + si * 2), 2, '#ff6a4a'); }
}
function bossDraw(b) {
  const x = Math.round(b.x), y = Math.round(b.y), fl = b.flash > 0;
  PP.rect(x - 34, y - 14, 68, 24, fl ? '#fff' : '#7a5a8a'); PP.rect(x - 38, y - 8, 4, 12, '#7a5a8a'); PP.rect(x + 34, y - 10, 6, 16, '#6a4a7a'); PP.rect(x + 38, y - 16, 6, 28, '#5a3a6a');
  PP.rect(x - 30, y - 12, 60, 3, '#9a7aaa'); for (let i = 0; i < 6; i++) PP.rect(x - 28 + i * 10, y - 14, 1, 24, '#6a4a7a');
  PP.rect(x - 16, y + 10, 32, 8, '#5a3a22'); PP.rect(x - 14, y + 12, 4, 3, '#ffe066'); PP.rect(x - 6, y + 12, 4, 3, '#ffe066'); PP.rect(x + 2, y + 12, 4, 3, '#ffe066');
  PP.rect(x - 22, y + 4, 6, 4, '#2a2a32'); PP.rect(x + 42, y - 4 + (Math.floor(clock * 20) % 2) * 3, 2, 8, '#ccc');
}
function render() { PP.pad(state === 'play' && !ended && { move: 'FLY' });
  if (state !== 'play') return menu();
  skyDraw();
  for (const u of pups) { const c = u.k === 'gun' ? '#ffd23f' : u.k === 'shield' ? '#8ad8ff' : '#ff8ac8'; PP.rect(u.x - 5, u.y - 5, 10, 10, '#1a1a2a'); PP.rect(u.x - 4, u.y - 4, 8, 8, c); PP.text(u.k === 'gun' ? 'P' : u.k === 'shield' ? 'S' : '★', u.x, u.y - 3, { a: 'c', c: '#1a1a2a' }); }
  for (const f of foes) foeDraw(f);
  if (boss) bossDraw(boss);
  for (const b of shots) { PP.rect(b.x - 2, b.y, 5, 1, '#ffe066'); PP.rect(b.x, b.y - 1, 1, 3, '#fff8c0'); }
  for (const e of eshots) { PP.rect(e.x - 2, e.y - 2, 4, 4, e.bomb ? '#3a3a42' : '#ff5a8a'); PP.rect(e.x - 1, e.y - 1, 2, 2, '#fff'); }
  plane(P.x, P.y, P.roll, ended === 'lose' ? 0 : P.inv);
  if (P.shield > 0) { g.strokeStyle = 'rgba(138,216,255,' + (.5 + Math.sin(clock * 10) * .2) + ')'; g.beginPath(); g.arc(P.x, P.y, 14, 0, 6.29); g.stroke(); }
  for (const c of clouds) if (c.s >= .7) cloud(c, ST[si]);
  if (ST[si].rain) { g.fillStyle = 'rgba(200,220,255,.45)'; for (let i = 0; i < 50; i++) g.fillRect((i * 53 - clock * 200) % W + W * (((i * 53 - clock * 200) % W) < 0), (i * 31 + clock * 260) % H, 1, 5); }
  PP.drawParts();
  PP.rect(0, 0, W, 12, 'rgba(10,20,40,.8)');
  PP.text('STAGE ' + (si + 1), 3, 3, { c: '#ffe066' }); PP.text('SCORE ' + score, 70, 3, { c: '#fff' });
  let hs = ''; for (let i = 0; i < 3; i++) hs += i < lives ? '♥' : '-'; PP.text(hs, 170, 3, { c: '#ff6a8a' });
  if (boss) { PP.rect(200, 3, 92, 6, '#3a2a3a'); PP.rect(201, 4, 90 * boss.hp / boss.max, 4, '#e83a6a'); } else { PP.rect(200, 4, 92, 4, '#2a3a4a'); PP.rect(200, 4, 92 * Math.min(1, t / 50), 4, '#5ad07a'); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a6a' })) { state = 'menu'; return; }
  if (msgT > 0) PP.text(boss ? 'BOSS AIRSHIP!' : ST[si].n, 160, 60, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && !boss && si === 0) PP.text('DRAG OR USE ARROWS TO FLY. YOU FIRE BY ITSELF', 160, 82, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > 1) {
    PP.box(70, 40, 180, 96, 'rgba(10,20,40,.95)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'STAGE CLEAR!' : 'SHOT DOWN', 160, 50, { a: 'c', s: 2, c: '#fff', sh: K });
    PP.text('SCORE ' + score, 160, 72, { a: 'c', c: '#ffe066' }); PP.text('BEST ' + S.best, 160, 84, { a: 'c', c: '#c8e8ff' });
    if (ended === 'win') { if (si < ST.length - 1) { if (PP.button('NEXT STAGE', 90, 104, 140, 20, { fill: '#3a9a4a' })) { si++; lives = Math.min(3, lives + 1); startStage(); } } else { PP.text('YOU SAVED THE SKIES!', 160, 96, { a: 'c', c: '#7ad05a' }); if (PP.button('MENU', 120, 108, 80, 18, { fill: '#4a5a7a' })) state = 'menu'; } }
    else { if (PP.button('TRY STAGE AGAIN', 80, 104, 160, 20, { fill: '#3a9a4a' })) { lives = 3; score = 0; startStage(); } }
  }
}
function menu() {
  si = si || 0; skyDraw(); for (const c of clouds) cloud(c, ST[si]);
  plane(90 + Math.sin(clock) * 20, 100 + Math.sin(clock * 1.3) * 14, Math.cos(clock * 1.3), 0);
  foeDraw({ k: 'gyro', x: 240, y: 70 + Math.sin(clock * 3) * 10, t: 0 }); foeDraw({ k: 'balloon', x: 270, y: 120, t: 0 });
  PP.box(70, 14, 180, 36, 'rgba(10,20,40,.85)', '#ffe066');
  PP.text('SKY SQUADRON', 160, 20, { a: 'c', s: 2, c: '#fff', sh: '#e83a3a' });
  PP.text('BEST ' + S.best, 160, 38, { a: 'c', c: '#ffe066' });
  for (let i = 0; i < ST.length; i++) { const open = i < S.stage, x = 22 + i * 58;
    if (PP.button(open ? 'STAGE ' + (i + 1) : '-', x, 140, 52, 20, { fill: open ? '#2a6aa8' : '#3a4a5a', disabled: !open }) && open) newGame(i); }
  PP.text('PICK A STAGE', 160, 128, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, render);

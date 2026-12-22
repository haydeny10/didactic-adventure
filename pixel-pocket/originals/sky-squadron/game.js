/* Sky Squadron - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#7ac8f0'), K = '#1a1a2a';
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
const { R, el, oe, tri, line, art } = EDU;
const SK = [['#3a94e8', '#c8f0ff'], ['#d8587a', '#ffd89a'], ['#e89a5a', '#fff0c4'], ['#38465e', '#8a9cb4'], ['#0e1438', '#3c4a88']], HL = [['#88ccc0', '#5cb46a'], ['#b8688a', '#7a4468'], ['#d88a54', '#a85834'], ['#54687c', '#34485a'], ['#28346c', '#1a2450']];
function skyDraw() { const n = si || 0, s = ST[n]; ART.bg('sqsky' + n, c => { ART.sky(c, 0, 0, W, H, SK[n][0], SK[n][1], 14); if (n === 3) return; const [x, y, r, a] = [[270, 40, 13, '#fff2a8'], [238, 118, 24, '#ffe88a'], [262, 40, 14, '#fffbe0'], 0, [266, 40, 14, '#f4f0ff']][n]; el(c, x, y, r + 7, r + 7, ART.mix(SK[n][n === 1 ? 1 : 0], a, .35)); el(c, x, y, r, r, a); if (n === 4) { el(c, x - 4, y - 3, 3, 3, '#c8c4e8'); el(c, x + 5, y + 4, 4, 3, '#c8c4e8'); } else el(c, x - 2, y - 2, r - 4, r - 4, '#ffffff'); });
  if (s.stars) for (let i = 0; i < 50; i++) { const x = ((i * 71 - clock * 3) % W + W) % W, z = i % 6 ? .8 : 1.5; g.globalAlpha = .5 + .5 * Math.sin(clock * 2 + i); PP.rect(x, 14 + (i * 37) % 110, z, z, '#fff'); g.globalAlpha = 1; } if (s.rain && clock % 7 < .16) PP.rect(0, 0, W, H, 'rgba(230,240,255,.45)');
  for (const c of clouds) if (c.s < .7) cloud(c, s); const o = n === 2 ? { y: 90, peaks: 5, amp: 6 } : n === 1 ? { y: 90, peaks: 3 } : { y: 100, trees: n === 3 || n === 4 ? 'fir' : 'round', size: 6 }; ART.roll(ART.hills('sqa' + n, HL[n][0], o), clock * 12, H - 92); ART.roll(ART.hills('sqb' + n, HL[n][1], n === 4 ? { town: 16, y: 200, min: 14, max: 34, lights: .5 } : { y: 158, amp: 9, trees: n === 2 ? 0 : n === 0 ? 'round' : 'fir', size: 8, n: 22 }), clock * 30, H - 96); }
function cloud(c, s) { const k = c.w / 50 * 1.1, a = s.rain ? ART.tinted('cloud', '#4a586e', .6) : s.stars ? ART.tinted('cloud', '#2a3670', .75) : s === ST[1] ? ART.tinted('cloud', '#ff9a8a', .4) : ART.deco('cloud'); ART.put(a, c.x + c.w / 2, c.y, k, { a: c.s >= .7 ? .7 : .9 }); }
/* aircraft at double size; propellers are drawn live */
const prop = (x, y, h) => { g.globalAlpha = .4; el(g, x, y, 1.1, h, '#ffffff'); g.globalAlpha = 1; const q = Math.abs(Math.sin(clock * 47)) * h; PP.rect(x - .6, y - q, 1.3, q * 2, '#5a4a5a'); };
const rotor = (x, y, w) => { const q = Math.abs(Math.cos(clock * 40)) * w; g.globalAlpha = .35; el(g, x, y, w, 1.1, '#ffffff'); g.globalAlpha = 1; PP.rect(x - q, y - .6, q * 2, 1.2, '#4a5068'); };
const heroA = r => art('sqh' + r, 60, 52, c => { const W2 = (y, d) => { R(c, 14, y - 1, 28, 8, K); R(c, 16, y + 1, 24, 4, d ? '#c82a34' : '#f0483e'); R(c, 16, y + 1, 24, 1, d ? '#f0483e' : '#ffa090'); }; W2(34 - r * 2, 1); [20, 34].forEach(x => line(c, x, 12 + r, x + 1, 36 - r, K, 2)); tri(c, [[2, 6], [12, 6], [16, 24], [4, 24]], K); tri(c, [[4, 8], [10, 8], [14, 22], [6, 22]], '#f0483e'); R(c, 5, 12, 6, 4, '#ffffff'); tri(c, [[3, 20], [48, 14], [54, 20], [54, 30], [46, 34], [10, 27]], K); tri(c, [[5, 21], [47, 16], [51, 20], [51, 29], [45, 32], [11, 25]], '#e83a38'); tri(c, [[5, 21], [47, 16], [50, 19], [8, 23]], '#ff8a78'); tri(c, [[9, 24], [50, 23], [50, 27], [12, 26]], '#ffffff'); R(c, 46, 17, 8, 16, K); R(c, 48, 18, 5, 14, '#a4b0d0'); R(c, 48, 18, 5, 4, '#e8f0ff'); oe(c, 27, 14, 5, 5, '#f8d0a8'); R(c, 21, 8, 12, 4, '#7a4a2c'); R(c, 28, 12, 6, 4, K); R(c, 29, 13, 4, 2, '#8ae0ff'); line(c, 22, 18, 12, 16 + r, '#ffd23f', 3); W2(6 + r * 2, 0); oe(c, 28, 40 + r * .4, 3, 3, '#4a5068'); });
function plane(x, y, roll, inv) { if (inv > 0 && Math.floor(inv * 12) % 2) return; const r = Math.round(roll * 2); ART.put(heroA(r), x - 1, y, .5, { rot: roll * .16 }); prop(x + 13, y + roll, 8); if (Math.random() < .3) PP.parts.push({ x: x - 13, y: y + 1, vx: -50, vy: PP.rnd(-6, 6), t: .4, c: '#ffffffa0', g: 0, sz: 1.5 }); }
function foeDraw(f) { const x = f.x, y = f.y, fl = f.flash > 0;
  if (f.k === 'gyro') { ART.put(art('sqgy', 48, 36, c => { line(c, 30, 20, 45, 13, K, 6); line(c, 30, 20, 44, 13, '#8a6a3a', 3); tri(c, [[40, 4], [47, 4], [47, 22], [41, 20]], K); tri(c, [[42, 7], [45, 7], [45, 19], [43, 18]], '#ffc22b'); R(c, 20, 2, 3, 10, K); oe(c, 20, 19, 13, 9, '#c8924a'); el(c, 18, 15, 8, 3, '#ffd090'); el(c, 21, 25, 9, 2, '#8a5a2a'); oe(c, 13, 16, 5, 5, '#8ae0ff'); el(c, 12, 14, 2, 2, '#ffffff'); R(c, 14, 15, 2, 3, K); R(c, 6, 21, 7, 4, K); [14, 27].forEach(q => { R(c, q, 27, 2, 4, K); oe(c, q, 32, 2, 2, '#5a6078'); }); }), x + 2, y, .5, { flash: fl, rot: Math.sin((f.t || 0) * 3) * .12 }); rotor(x + .5, y - 8.5, 12); }
  else if (f.k === 'balloon') { ART.put(art('sqbl', 44, 72, c => { oe(c, 22, 21, 19, 19, '#a85ae0'); [[22, 6], [10, 14], [34, 14]].forEach(() => 0); el(c, 22, 21, 8, 19, '#c88af8'); el(c, 14, 12, 5, 6, '#f0d0ff'); [8, 30].forEach(q => el(c, q + 3, 20, 3, 4, '#fff')); el(c, 12, 21, 1, 2, K); el(c, 34, 21, 1, 2, K); line(c, 6, 13, 15, 17, K, 3); line(c, 38, 13, 29, 17, K, 3); tri(c, [[14, 30], [30, 30], [26, 34], [18, 34]], K); tri(c, [[16, 38], [28, 38], [25, 43], [19, 43]], K); [14, 30].forEach(q => line(c, q, 38, q + (q < 20 ? 1 : -1), 54, K)); R(c, 12, 53, 20, 14, K); R(c, 14, 56, 16, 9, '#c8844a'); R(c, 14, 54, 16, 3, '#f0b070'); oe(c, 22, 69, 3, 2, '#3a3a5a'); }), x, y + 1, .5, { flash: fl, rot: Math.sin(clock * 2 + x * .02) * .06 }); }
  else if (f.k === 'bird') ART.put(ART.fowl(3, ART.flap(clock * 9 + (f.t || 0))), x, y, .52, { flash: fl });
  else if (f.k === 'gunship') { ART.put(art('sqgs', 92, 56, c => { R(c, 62, 2, 5, 14, K); line(c, 60, 26, 86, 18, K, 9); line(c, 60, 26, 86, 18, '#6a7ca0', 5); tri(c, [[78, 4], [90, 4], [90, 26], [80, 24]], K); tri(c, [[80, 6], [88, 6], [88, 23], [82, 22]], '#e8503a'); tri(c, [[6, 26], [20, 12], [62, 10], [74, 24], [66, 42], [18, 42]], K); tri(c, [[9, 26], [21, 14], [61, 12], [71, 24], [64, 39], [19, 39]], '#6a7ca0'); tri(c, [[21, 14], [61, 12], [66, 18], [15, 20]], '#a8bcdc'); tri(c, [[14, 33], [68, 32], [64, 39], [19, 39]], '#465478'); tri(c, [[10, 25], [21, 15], [32, 15], [30, 27]], K); tri(c, [[12, 25], [22, 17], [30, 17], [28, 25]], '#ffd86a'); tri(c, [[12, 25], [22, 17], [24, 17], [16, 25]], '#fff8d0'); [40, 52].forEach(q => { oe(c, q, 22, 4, 4, '#ffd86a'); el(c, q - 1, 21, 1, 1, '#ffffff'); }); R(c, 0, 29, 18, 7, K); R(c, 1, 30, 16, 3, '#8a94b4'); [30, 54].forEach(q => { R(c, q, 41, 3, 7, K); }); R(c, 18, 47, 48, 5, K); R(c, 20, 48, 44, 2, '#8a94b4'); }), x + 3, y - 1, .5, { flash: fl, rot: Math.sin((f.t || 0) * 2) * .04 }); rotor(x + 12, y - 14.5, 20); rotor(x + 24, y - 12, 5); ART.bar(x - 12, y + 14, 24, 4, f.hp / (8 + si * 2), '#ff6a4a'); } }
const shipA = art('sqboss', 188, 108, c => { /* fins */ [[150, 4, 184, 4, 178, 34, 146, 32], [150, 78, 184, 80, 178, 50, 146, 52]].forEach(p => { tri(c, [[p[0], p[1]], [p[2], p[3]], [p[4], p[5]], [p[6], p[7]]], K); }); tri(c, [[153, 7], [180, 7], [175, 32], [149, 30]], '#e8503a'); tri(c, [[153, 7], [180, 7], [179, 12], [152, 12]], '#ffa088'); tri(c, [[153, 75], [180, 77], [175, 52], [149, 54]], '#a82a3a');
  /* hull */ el(c, 86, 40, 82, 34, K); for (let y = -31; y <= 31; y++) { const w = 79 * Math.sqrt(1 - (y / 32.5) ** 2), f = y < -20 ? '#d0a8f0' : y < -8 ? '#a878d8' : y < 12 ? '#8456b8' : '#5c3a90'; R(c, 86 - w, 40 + y, w * 2, 1, f); } for (let k = -3; k <= 3; k++) for (let y = -31; y <= 31; y++) { const q = Math.sqrt(1 - (y / 32.5) ** 2); R(c, 86 + k * 24 * q, 40 + y, 2, 1, '#4a2c78'); } R(c, 10, 38, 152, 3, '#ffc22b'); R(c, 10, 41, 152, 1, '#a8741a'); el(c, 52, 20, 20, 3, '#f0dcff');
  /* angry face */ [30, 58].forEach((x, i) => { oe(c, x, 34, 8, 7, '#fff4c0'); el(c, x - 3, 35, 3, 4, '#e8303a'); R(c, x - 4, 34, 2, 3, K); line(c, x - 9, i ? 28 : 22, x + 9, i ? 22 : 28, K, 5); }); R(c, 24, 50, 42, 10, K); for (let k = 0; k < 6; k++) tri(c, [[26 + k * 7, 51], [32 + k * 7, 51], [29 + k * 7, 58]], '#ffffff');
  /* gondola */ [62, 112].forEach(x => R(c, x, 70, 3, 14, K)); R(c, 48, 80, 82, 24, K); R(c, 50, 82, 78, 20, '#a8683a'); R(c, 50, 82, 78, 4, '#e0a060'); R(c, 50, 97, 78, 5, '#74421f'); for (let k = 0; k < 5; k++) { oe(c, 62 + k * 14, 91, 4, 4, '#ffe48a'); } R(c, 34, 88, 18, 9, K); R(c, 35, 90, 16, 4, '#8a94b4'); });
function bossDraw(b) { ART.put(shipA, b.x + 3, b.y + 5, .5, { flash: b.flash > 0, rot: Math.sin(clock * 1.2) * .02 }); prop(b.x + 48, b.y - 2, 9); if (b.hp < b.max * .4 && Math.random() < .5) PP.parts.push({ x: b.x + PP.rnd(-20, 30), y: b.y - 10, vx: 20, vy: -20, t: .8, c: PP.pick(['#5a5468', '#8a849a', '#ff8a3a']), g: -10, sz: 2 }); }
function render() { PP.pad(state === 'play' && !ended && { move: 'FLY' });
  ART.pace(); if (state !== 'play') return menu();
  skyDraw();
  for (const u of pups) { const c = u.k === 'gun' ? '#ffb02a' : u.k === 'shield' ? '#4ab0ff' : '#ff6ab0', y = u.y - 2; ART.glow(u.x, y, 15, c, .5); ART.put(art('sqcr' + u.k, 28, 28, q => { R(q, 0, 2, 28, 24, K); R(q, 2, 0, 24, 28, K); R(q, 2, 2, 24, 24, c); R(q, 2, 2, 24, 4, ART.mix(c, '#ffffff', .6)); R(q, 2, 21, 24, 5, ART.mix(c, '#1a1a4a', .35)); if (u.k === 'gun') [7, 13, 19].forEach(x => { tri(q, [[x, 9], [x + 2, 5], [x + 4, 9], [x + 4, 20], [x, 20]], '#ffffff'); R(q, x, 17, 5, 3, '#c8642a'); }); else if (u.k === 'shield') { tri(q, [[14, 5], [22, 8], [21, 16], [14, 23], [7, 16], [6, 8]], '#ffffff'); tri(q, [[14, 8], [19, 10], [18, 15], [14, 20]], '#8ad0ff'); } else tri(q, [...Array(10)].map((_, i) => { const a = -1.571 + i * .6283, d = i % 2 ? 4 : 9; return [14 + Math.cos(a) * d, 14 + Math.sin(a) * d]; }), '#ffffff'); }), u.x, y, .5, { rot: Math.sin(clock * 3) * .12 }); }
  for (const f of foes) foeDraw(f);
  if (boss) bossDraw(boss);
  for (const b of shots) { PP.rect(b.x - 7, b.y - .7, 8, 1.6, 'rgba(255,150,40,.7)'); PP.rect(b.x - 3, b.y - 1, 7, 2.2, '#ffd23f'); PP.rect(b.x, b.y - .5, 4, 1.1, '#ffffff'); }
  for (const e of eshots) { if (e.bomb) { el(g, e.x, e.y, 3.4, 3.4, '#ffd0a0'); el(g, e.x, e.y, 2.7, 2.7, K); el(g, e.x - .8, e.y - .9, .8, .8, '#a8a8d0'); if (Math.floor(clock * 12) % 2) el(g, e.x, e.y - 3.6, 1.1, 1.1, '#ff8a2a'); } else { ART.glow(e.x, e.y, 8, '#ff4a8a', .7); const z = 2.5 + Math.sin(clock * 16) * .4; el(g, e.x, e.y, z, z, '#ff4a7a'); el(g, e.x, e.y, 1.2, 1.2, '#fff'); } }
  plane(P.x, P.y, P.roll, ended === 'lose' ? 0 : P.inv);
  if (P.shield > 0) { const q = .75 + Math.sin(clock * 10) * .2; g.globalAlpha = P.shield < 2 && Math.floor(clock * 8) % 2 ? .3 : q; g.fillStyle = 'rgba(90,190,255,.2)'; g.beginPath(); g.arc(P.x, P.y, 18, 0, 6.29); g.fill(); g.lineWidth = 2; g.strokeStyle = '#6ad0ff'; g.stroke(); g.lineWidth = .8; g.strokeStyle = '#fff'; g.beginPath(); g.arc(P.x, P.y, 16, 3.4, 4.6); g.stroke(); g.globalAlpha = 1; g.lineWidth = 1; }
  for (const c of clouds) if (c.s >= .7) cloud(c, ST[si]);
  if (ST[si].rain) { g.fillStyle = 'rgba(200,220,255,.45)'; for (let i = 0; i < 50; i++) g.fillRect((i * 53 - clock * 200) % W + W * (((i * 53 - clock * 200) % W) < 0), (i * 31 + clock * 260) % H, 1, 5); }
  PP.drawParts();
  ART.hud(12);
  PP.text('STAGE ' + (si + 1), 3, 3, { c: '#ffe066' }); PP.text('SCORE ' + score, 70, 3, { c: '#fff' });
  for (let i = 0; i < 3; i++) ART.heart(168 + i * 10, 6.2, i < lives, .42);
  if (boss) { ART.bar(200, 3, 92, 6, boss.hp / boss.max, '#f0407a'); } else { ART.bar(200, 3, 92, 6, t / 50, '#5ad07a'); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a6a' })) { state = 'menu'; return; }
  if (msgT > 0) PP.text(boss ? 'BOSS AIRSHIP!' : ST[si].n, 160, 60, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && !boss && si === 0) PP.text('DRAG OR USE ARROWS TO FLY. YOU FIRE BY ITSELF', 160, 82, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > 1) {
    PP.rect(0, 0, W, H, 'rgba(16,20,60,.45)'); ART.panel(70, 38, 180, 98); PP.rect(72, 40, 176, 24, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'STAGE CLEAR!' : 'SHOT DOWN', 160, 45, { a: 'c', s: 2, c: K });
    PP.text('SCORE ' + score, 160, 72, { a: 'c', c: K }); PP.text('BEST ' + S.best, 160, 84, { a: 'c', c: '#a86a00' });
    if (ended === 'win') { if (si < ST.length - 1) { if (PP.button('NEXT STAGE', 90, 104, 140, 20, { fill: '#8ae06a' })) { si++; lives = Math.min(3, lives + 1); startStage(); } } else { PP.text('YOU SAVED THE SKIES!', 160, 96, { a: 'c', c: '#1f8a42' }); if (PP.button('MENU', 120, 108, 80, 18, { fill: '#8ad4ff' })) state = 'menu'; } }
    else { if (PP.button('TRY STAGE AGAIN', 80, 104, 160, 20, { fill: '#8ae06a' })) { lives = 3; score = 0; startStage(); } }
  }
}
function menu() {
  si = si || 0; skyDraw(); for (const c of clouds) cloud(c, ST[si]);
  plane(90 + Math.sin(clock) * 20, 100 + Math.sin(clock * 1.3) * 14, Math.cos(clock * 1.3), 0);
  foeDraw({ k: 'gyro', x: 240, y: 70 + Math.sin(clock * 3) * 10, t: 0 }); foeDraw({ k: 'balloon', x: 270, y: 120, t: 0 });
  ART.title(['SKY SQUADRON'], 12, ['#ffd23f'], clock, 3.4); PP.text('BEST ' + S.best, 160, 44, { a: 'c', c: '#fff', sh: K });
  for (let i = 0; i < ST.length; i++) { const open = i < S.stage, x = 22 + i * 58;
    if (PP.button(open ? 'STAGE ' + (i + 1) : '-', x, 140, 52, 20, { fill: ['#8ad4ff', '#ffb08a', '#ffd88a', '#a8b8d0', '#a4a8f0'][i], disabled: !open }) && open) newGame(i); }
  PP.text('PICK A STAGE', 160, 128, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, render);

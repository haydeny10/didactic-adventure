/* Sky Pirates - an original Pixel Pocket airship shooter */
const W = 320, H = 200;
PP.screen(W, H, '#5a9ae0'); PP.wide = 'in';
const g = PP.x;
const K = '#1e1e2e';
const SP = (r, p) => PP.sprite(r, p, 2);
const SHIP = SP(['.........kk.............', '........kwwk............', '.......kwwwwk...........', '......kwwwwwwk..........', '.....krrrrrrrrk.........', '.....kwwwwwwwwk.........', '.....krrrrrrrrk.........', '......kwwwwwwk..........', '.......kkkkkk....k......', '.........kk.....kyk.....', 'kk......kbbk.....k......', 'kbkkkkkkbbbbkkkkkkkk....', 'kbbbbbbbbbbbbbbbbbbbkk..', '.kbbybbbybbbybbbbbbbbbk.', '..kbbbbbbbbbbbbbbbbbbk..', '...kkkkkkkkkkkkkkkkkk...'], { k: K, w: '#f0e8d8', r: '#d03a3a', b: '#8a5a3a', y: '#ffd23f' });
const GYRO = SP(['kkkkkkkkkkkk', '.....kk.....', '...kkggkk...', '..kgggwgk...', 'kkggggggk...', 'kgkggggkk...', '..kkkkkk....'], { k: K, g: '#6a8a5a', w: '#b0e0ff' });
const BALLOON = SP(['...kkkkk...', '..kpppppk..', '.kpplpppk..', '.kpppppppk.', '.kpppppppk.', '.kppppppk..', '..kpppppk..', '...kkkkk...', '....k.k....', '...kbbbk...', '...kbbbk...', '....kkk....'], { k: K, p: '#a04ab0', l: '#e0a0f0', b: '#8a5a3a' });
const FRIG = SP(['.........kk.................', '........kssk.......kk.......', '.......kssssk.....kssk......', '......kssssssk...kssssk.....', '.......kkkkkk.....kkkk......', 'kkkkkkkkkkkkkkkkkkkkkkkkkkkk', 'kddddddddddddddddddddddddddk', 'kdrddrddrddrddrddrddrddrdddk', '.kddddddddddddddddddddddddk.', '..kkkkkkkkkkkkkkkkkkkkkkkk..'], { k: K, s: '#5a5a6a', d: '#4a3a4a', r: '#ff5a3a' });
const GULL = SP(['k......k', 'kk.kk.kk', '.kkwwkk.', '...kwky.', '....kk..'], { k: K, w: '#fff', y: '#ffd23f' });
const BOSSES = [
  { name: 'IRON ZEPPELIN', hp: 260, col: '#8a8a9a', col2: '#5a5a6a', w: 104, h: 44 },
  { name: 'STORM SQUID', hp: 360, col: '#7a5ab0', col2: '#4a3a7a', w: 84, h: 60 },
  { name: 'GOLD GALLEON', hp: 460, col: '#c89a3a', col2: '#8a5a2a', w: 116, h: 52 },
  { name: 'THUNDER WHALE', hp: 580, col: '#4a6a9a', col2: '#2a3a6a', w: 124, h: 56 },
  { name: 'CAPTAIN CLOCKWORK', hp: 720, col: '#b05a3a', col2: '#6a3a2a', w: 108, h: 66 },
];
const SKIES = [['#5a9ae0', '#b8e0ff'], ['#e08a5a', '#ffd8a0'], ['#3a4a8a', '#8a9ad0'], ['#6a5a9a', '#d0b0e0'], ['#1a2a5a', '#5a6aa0']];
let save = PP.load('sky-pirates', { gold: 0, stage: 0, up: { guns: 0, rate: 0, hull: 0, magnet: 0, bombs: 0 }, best: 0 });
const UPS = [{ k: 'guns', name: 'MORE CANNONS', max: 3, cost: l => 60 + l * 120 }, { k: 'rate', name: 'FASTER FIRE', max: 3, cost: l => 50 + l * 90 }, { k: 'hull', name: 'IRON HULL', max: 4, cost: l => 40 + l * 70 }, { k: 'magnet', name: 'GOLD MAGNET', max: 2, cost: l => 50 + l * 80 }, { k: 'bombs', name: 'POWDER KEGS', max: 3, cost: l => 60 + l * 70 }];
let state = 'title', pl, shots, ebul, ens, coins, boss, stage, t, spawnT, scroll, clouds, gold, bombs, flash = 0, kills;
let bossBan = 0, flashT = 0;
function startStage(n) { bossBan = 0; flashT = 0; stage = n; pl = { x: 50, y: 100, hp: 4 + save.up.hull, max: 4 + save.up.hull, cd: 0, inv: 0 }; shots = []; ebul = []; ens = []; coins = []; boss = null; t = 0; spawnT = 1; scroll = 0; gold = 0; kills = 0; bombs = 1 + save.up.bombs; state = 'play'; clouds = []; for (let i = 0; i < 14; i++) clouds.push({ x: PP.rnd(0, W), y: PP.rnd(10, 190), s: PP.rnd(.3, 1), w: PP.rnd(20, 50) }); PP.sfx('power'); }
function spawnEnemy(k, y) { const d = { gyro: { hp: 3, img: GYRO, sp: 70, gold: 2 }, balloon: { hp: 6, img: BALLOON, sp: 30, gold: 4 }, frig: { hp: 22 + stage * 6, img: FRIG, sp: 40, gold: 12 }, gull: { hp: 1, img: GULL, sp: 140, gold: 1 } }[k];
  ens.push({ k, x: W + 20, y: y ?? PP.rnd(20, 180), hp: d.hp * (1 + stage * .25), max: d.hp, img: d.img, sp: d.sp, gold: d.gold, t: 0, cd: PP.rnd(.8, 2), y0: 0, hit: 0 }); ens[ens.length - 1].y0 = ens[ens.length - 1].y; }
function fireE(x, y, ang, sp = 80, big) { ebul.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: big ? 4 : 2.5 }); }
function aim(x, y) { return Math.atan2(pl.y - y, pl.x - x); }
function dropGold(x, y, n) { for (let i = 0; i < n; i++) coins.push({ x, y, vx: PP.rnd(-40, 20), vy: PP.rnd(-40, 40), t: 0 }); }
function hurtPlayer() { if (pl.inv > 0) return; pl.hp--; pl.inv = 1.8; PP.sfx('hit'); PP.shake(5); PP.burst(pl.x, pl.y, 12, ['#ff9a3a', '#ffd23f', '#5a5a6a'], 80, .5, 0); if (pl.hp <= 0) { state = 'lost'; save.gold += gold; PP.save('sky-pirates', save); PP.sfx('lose'); } }
function useBomb() { if (bombs <= 0) return; bombs--; flash = .3; PP.sfx('boom'); PP.shake(8); ebul = []; for (const e of ens) { e.hp -= 30; } if (boss) boss.hp -= 40; }
const MUS_P = { sc: [62,64,66,67,69,71,73,74,76,78], m: ['4..4.5.4..2.0...','1..1.2.3..4.....','4..4.5.7..6.4...','3..2.1.0........'], b: [38,43,45,38], st: .13 }, MUS_C = { sc: [62,64,66,67,69,71,73,74,76,78], m: ['4..4.5.4..2.0...','1..1.2.3..4.....','4..4.5.7..6.4...','3..2.1.0........'], b: [38,43,45,38], st: .13 , st: .19, w: 'triangle', drums: 0, v: .8 };
const MUS_B = Object.assign({}, MUS_P, { tr: -2, st: .115 });
function update(dt) { PP.playSong((state === 'play') ? ((typeof boss !== 'undefined' && boss) ? MUS_B : MUS_P) : MUS_C);
  if (flash > 0) flash -= dt;
  if (state === 'title') { if (PP.tapped(100, 150, 120, 20) || PP.hit('Space', 'Enter')) state = 'port'; return; }
  if (state === 'port') { UPS.forEach((u, i) => { const y = 44 + i * 24, l = save.up[u.k]; if (PP.tapped(214, y + 1, 70, 20) && l < u.max && save.gold >= u.cost(l)) { save.gold -= u.cost(l); save.up[u.k]++; PP.sfx('power'); PP.save('sky-pirates', save); } }); if (PP.tapped(110, 172, 100, 20) || PP.hit('Enter')) startStage(save.stage); return; }
  if (state === 'lost' || state === 'won') { if (PP.tapped(110, 150, 100, 18) || PP.hit('Enter', 'Space')) state = 'port'; return; }
  t += dt; scroll += dt * 60; clouds.forEach(c => { c.x -= c.s * 50 * dt; if (c.x < -60) { c.x = W + 20; c.y = PP.rnd(10, 190); } });
  /* player move */ let mx = 0, my = 0; if (PP.left()) mx--; if (PP.right()) mx++; if (PP.up()) my--; if (PP.dn()) my++;
  if (PP.ptr.down && PP.ptr.touch !== undefined) { if (PP.ptr.hit) dragO = { x: pl.x - PP.ptr.x, y: pl.y - PP.ptr.y }; if (dragO) { const tx = PP.ptr.x + dragO.x, ty = PP.ptr.y + dragO.y; pl.x += (tx - pl.x) * Math.min(1, dt * 14); pl.y += (ty - pl.y) * Math.min(1, dt * 14); } } else dragO = null;
  pl.x = PP.clamp(pl.x + mx * 120 * dt, 24, W - 40); pl.y = PP.clamp(pl.y + my * 120 * dt, 22, H - 14); pl.inv -= dt;
  if (PP.hit('KeyX', 'KeyB') || PP.tapped(W - 40, H - 22, 36, 18)) useBomb();
  pl.cd -= dt; if (pl.cd <= 0) { pl.cd = .28 / (1 + save.up.rate * .35); const n = 1 + save.up.guns; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .12; shots.push({ x: pl.x + 22, y: pl.y + 8 + (i - (n - 1) / 2) * 4, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 }); } PP.sfx('shoot'); }
  shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; }); shots = shots.filter(s => s.x < W + 10 && s.y > -10 && s.y < H + 10);
  /* spawns */ if (!boss) { spawnT -= dt; if (spawnT <= 0) { const r = PP.rnd(); const lvl = stage + t / 20; if (r < .35) { const y = PP.rnd(30, 170); for (let i = 0; i < 4; i++) setTimeout(() => state === 'play' && spawnEnemy('gyro', y), i * 250); } else if (r < .55) spawnEnemy('balloon'); else if (r < .72 && lvl > .6) spawnEnemy('frig', PP.rnd(30, 170)); else { for (let i = 0; i < 3; i++) spawnEnemy('gull', PP.rnd(20, 180)); } spawnT = Math.max(.8, 2.4 - stage * .25) * PP.rnd(.7, 1.2); }
    if (t > 55) { bossBan = 2.4; boss = { ...BOSSES[stage], x: W + 60, y: 100, hp: BOSSES[stage].hp, max: BOSSES[stage].hp, t: 0, cd: 1, hit: 0, phase: 0 }; PP.sfx('power'); } }
  /* enemies */ for (const e of ens) { e.t += dt; e.hit -= dt; e.cd -= dt;
    if (e.k === 'gyro') { e.x -= e.sp * dt; e.y = e.y0 + Math.sin(e.t * 3) * 20; }
    if (e.k === 'gull') { e.x -= e.sp * dt; }
    if (e.k === 'balloon') { e.x -= e.sp * dt; e.y = e.y0 + Math.sin(e.t) * 8; if (e.cd <= 0) { e.cd = 2.2 - stage * .2; fireE(e.x, e.y + 14, aim(e.x, e.y), 65); } }
    if (e.k === 'frig') { if (e.x > 240) e.x -= e.sp * dt; else { e.y += Math.sin(e.t) * 20 * dt; } if (e.cd <= 0) { e.cd = 1.8 - stage * .15; const a = aim(e.x, e.y); for (let k = -1; k <= 1; k++) fireE(e.x - 10, e.y, a + k * .25, 80); PP.sfx('tick'); } if (e.t > 14) e.x -= 60 * dt; }
    for (const s of shots) if (!s.dead && Math.abs(s.x - e.x) < e.img.width / 2 + 2 && Math.abs(s.y - e.y) < e.img.height / 2 + 2) { s.dead = 1; e.hp -= 1; e.hit = .06; }
    if (Math.abs(pl.x - e.x) < e.img.width / 2 + 10 && Math.abs(pl.y + 6 - e.y) < e.img.height / 2 + 4) { e.hp -= 5; hurtPlayer(); }
    if (e.hp <= 0 && !e.dead) { e.dead = 1; kills++; dropGold(e.x, e.y, e.gold); PP.burst(e.x, e.y, 10 + e.img.width / 2, ['#ff9a3a', '#ffd23f', '#fff', '#5a5a6a'], 70, .5, 30); PP.sfx(e.k === 'frig' ? 'boom' : 'pop'); } }
  ens = ens.filter(e => !e.dead && e.x > -40); shots = shots.filter(s => !s.dead);
  /* boss */ if (boss) { const b = boss; b.t += dt; b.hit -= dt; b.cd -= dt; if (b.x > 250) b.x -= 40 * dt; else { b.y = 100 + Math.sin(b.t * .7) * 50; }
    const rage = b.hp < b.max / 2 ? 1 : 0; if (b.cd <= 0 && b.x <= 252) { b.phase = (b.phase + 1) % 3; const ang = aim(b.x - 20, b.y);
      if (b.phase === 0) { for (let k = 0; k < 9 + rage * 4; k++) fireE(b.x - 20, b.y, Math.PI + (k - (8 + rage * 4) / 2) * .16, 70); b.cd = 1.4; }
      if (b.phase === 1) { for (let k = 0; k < 4 + rage * 2; k++) setTimeout(() => boss && fireE(boss.x - 20, boss.y, aim(boss.x - 20, boss.y), 110, true), k * 150); b.cd = 1.6; }
      if (b.phase === 2) { if (stage % 2) for (let k = 0; k < 16; k++) fireE(b.x, b.y, k * Math.PI / 8 + b.t, 60); else for (let k = 0; k < 3; k++) spawnEnemy(stage > 2 ? 'gyro' : 'gull', b.y + (k - 1) * 30); b.cd = 1.8; } PP.sfx('tick'); }
    for (const s of shots) if (!s.dead && Math.abs(s.x - b.x) < b.w / 2 && Math.abs(s.y - b.y) < b.h / 2) { s.dead = 1; b.hp -= 1; b.hit = .05; if (Math.random() < .2) PP.burst(s.x, s.y, 2, ['#ffd23f'], 30, .2, 0); }
    if (Math.abs(pl.x - b.x) < b.w / 2 + 6 && Math.abs(pl.y - b.y) < b.h / 2) hurtPlayer();
    if (b.hp <= 0) { dropGold(b.x, b.y, 40 + stage * 15); PP.burst(b.x, b.y, 60, ['#ff9a3a', '#ffd23f', '#fff'], 140, 1, 20); PP.shake(14); PP.sfx('win'); for (let i = 0; i < 5; i++) PP.burst(b.x + PP.rnd(-b.w / 2, b.w / 2), b.y + PP.rnd(-b.h / 2, b.h / 2), 20, ['#ff9a3a', '#ffd23f', '#fff', '#5a4a4a'], 110, 1.2, 30); flashT = .25; boss = null; winT = 2.5; } }
  if (winT > 0) { winT -= dt; if (winT <= 0) { state = 'won'; save.gold += gold; if (save.stage === stage) save.stage = Math.min(4, stage + 1); save.best = Math.max(save.best, stage + 1); PP.save('sky-pirates', save); } }
  ebul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - pl.x, b.y - pl.y - 8) < b.r + 4) { b.dead = 1; hurtPlayer(); } }); ebul = ebul.filter(b => !b.dead && b.x > -10 && b.x < W + 10 && b.y > -10 && b.y < H + 10);
  const mag = 30 + save.up.magnet * 40; coins.forEach(c => { c.t += dt; const d = Math.hypot(pl.x - c.x, pl.y - c.y); if (d < mag) { c.vx += (pl.x - c.x) / d * 600 * dt; c.vy += (pl.y - c.y) / d * 600 * dt; } else { c.vx -= 30 * dt; } c.vx *= .97; c.vy *= .97; c.x += c.vx * dt; c.y += c.vy * dt; if (d < 10) { c.dead = 1; gold++; if (Math.random() < .5) PP.sfx('coin'); } }); coins = coins.filter(c => !c.dead && c.x > -10);
}
let dragO = null, winT = 0;
function drawBoss(b) { const x = Math.round(b.x), y = Math.round(b.y), w = b.w, h = b.h, c = b.hit > 0 ? '#fff' : b.col, c2 = b.hit > 0 ? '#fff' : b.col2;
  g.fillStyle = K; g.beginPath(); g.ellipse(x, y - h * .15, w / 2 + 1, h * .35 + 1, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y - h * .15, w / 2, h * .35, 0, 0, 7); g.fill(); g.fillStyle = c2; for (let i = -2; i <= 2; i++) g.fillRect(x + i * w / 6 - 1, y - h * .45, 2, h * .6);
  g.fillStyle = K; g.fillRect(x - w * .3, y + h * .15, w * .6, h * .3); g.fillStyle = c2; g.fillRect(x - w * .3 + 1, y + h * .15 + 1, w * .6 - 2, h * .3 - 2); g.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) g.fillRect(x - w * .25 + i * w * .14, y + h * .25, 4, 4);
  g.fillStyle = '#ff5a3a'; g.fillRect(x - w / 2 - 6, y - 3, 8, 6); g.fillStyle = K; g.fillRect(x - w / 2 - 8, y - 2, 3, 4);
  if (b.name.includes('SQUID')) { g.fillStyle = c2; for (let i = 0; i < 5; i++) g.fillRect(x - 20 + i * 10, y + h * .4, 4, 10 + Math.sin(PP.time * 4 + i) * 4); } if (b.name.includes('WHALE')) { g.fillStyle = '#fff'; g.fillRect(x - w * .35, y - h * .2, 4, 4); g.fillStyle = K; g.fillRect(x - w * .35 + 1, y - h * .2 + 1, 2, 2); } }
const ISL = {}, STARS = Array.from({ length: 50 }, () => [Math.random() * W, Math.random() * 120, Math.random() * 6]);
const ISC = [['#7aa0c8', '#9ac0e0', '#5a80a8'], ['#c08a6a', '#e0b090', '#9a6a5a'], ['#3a4a6a', '#4a5a7a', '#2a3a5a'], ['#8a6a9a', '#a88ab8', '#6a5a7a'], ['#1a2448', '#2a3460', '#121a38']];
function islands(st, layer) { const k = st + '_' + layer; if (ISL[k]) return ISL[k]; const c = document.createElement('canvas'); c.width = W * 2; c.height = H; const x = c.getContext('2d'), col = ISC[st], R = PP.rnd, f = layer ? 1 : .62, n = layer ? 4 : 6;
  for (let i = 0; i < n; i++) { const cx = (i + .5) * W * 2 / n + R(-20, 20), cy = layer ? R(120, 175) : R(60, 130), w = (layer ? R(40, 70) : R(22, 40)), h = w * .7;
    x.fillStyle = layer ? col[0] : col[2]; x.beginPath(); x.moveTo(cx - w / 2, cy); for (let j = 0; j <= 8; j++) { const t = j / 8; x.lineTo(cx - w / 2 + w * t, cy + Math.sin(t * Math.PI) * h * (0.6 + 0.4 * Math.sin(j * 2.3 + i))); } x.closePath(); x.fill();
    x.fillStyle = layer ? col[1] : col[0]; x.fillRect(Math.round(cx - w / 2), Math.round(cy - 3 * f), Math.round(w), Math.round(4 * f)); for (let j = 0; j < 4; j++) { const tx = cx - w / 3 + j * w / 5; x.fillRect(Math.round(tx), Math.round(cy - 8 * f), 3, Math.round(6 * f)); x.fillRect(Math.round(tx - 3), Math.round(cy - 11 * f), 9, Math.round(5 * f)); }
    if (layer) { x.fillStyle = col[2]; for (let j = 0; j < 5; j++) x.fillRect(Math.round(cx - w / 3 + j * w / 6), Math.round(cy + h * .4), 1, Math.round(R(6, 14))); } }
  return ISL[k] = c; }
function puff(x, y, w, a) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x + w * .5, y, w * .5, w * .16, 0, 0, 7); g.ellipse(x + w * .35, y - w * .1, w * .2, w * .16, 0, 0, 7); g.ellipse(x + w * .62, y - w * .12, w * .24, w * .2, 0, 0, 7); g.fill(); }
let rainA = [], bolt = 0;
function drawSky() { const st = stage || 0, s = SKIES[st]; const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, s[0]); grd.addColorStop(1, s[1]); g.fillStyle = grd; g.fillRect(0, 0, W, H); const T = PP.time, sc = scroll || T * 30;
  if (st === 4) { for (const [x, y, p] of STARS) { g.globalAlpha = .5 + Math.sin(T * 3 + p) * .4; PP.rect(x, y, 1, 1, '#fff'); } g.globalAlpha = 1; g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(250, 36, 14, 0, 7); g.fill(); g.fillStyle = s[0]; g.beginPath(); g.arc(256, 32, 12, 0, 7); g.fill(); }
  else if (st !== 2) { const sx = [262, 240, 0, 70][st], sy = [30, 120, 0, 110][st], sr = [14, 26, 0, 20][st], sco = ['#fff6c0', '#ffb060', '', '#ffc0d0'][st]; g.fillStyle = sco + '55'; g.beginPath(); g.arc(sx, sy, sr + 8, 0, 7); g.fill(); g.fillStyle = sco; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }
  const far = islands(st, 0), near = islands(st, 1); for (const [img, k] of [[far, .15], [near, .4]]) { const o = -((sc * k) % (W * 2)); g.drawImage(img, Math.round(o), 0); g.drawImage(img, Math.round(o + W * 2), 0); }
  for (const c of clouds || []) puff(c.x, c.y, c.w * 1.4, c.s > .7 ? (st === 2 ? .45 : .8) : (st === 2 ? .2 : .35));
  if (st === 2) { if (rainA.length < 70) for (let i = 0; i < 70; i++) rainA.push([Math.random() * W, Math.random() * H]); g.strokeStyle = 'rgba(200,220,255,.35)'; g.beginPath(); for (const r of rainA) { r[0] -= 3; r[1] += 7; if (r[1] > H) { r[1] = -5; r[0] = Math.random() * (W + 60); } g.moveTo(r[0], r[1]); g.lineTo(r[0] + 3, r[1] - 7); } g.stroke(); if (bolt <= 0 && Math.random() < .004) bolt = .25; if (bolt > 0) { bolt -= 1 / 60; g.fillStyle = `rgba(220,230,255,${bolt * 1.6})`; g.fillRect(0, 0, W, H); } } }
function draw() { PP.pad(state === 'play' && { move: 'FLY', b: [['KEG\n' + bombs, 'KeyX']] });
  drawSky();
  if (state === 'title') { PP.text('SKY PIRATES', W / 2, 30, { a: 'c', s: 3, c: '#ffd23f', sh: K }); g.drawImage(SHIP, 136, 72 + Math.sin(PP.time * 2) * 4); PP.text('GOLD $' + save.gold + '   STAGES BEATEN ' + save.best + '/5', W / 2, 124, { a: 'c', c: '#fff', sh: K }); PP.button('SET SAIL', 100, 150, 120, 20); return; }
  if (state === 'port') { g.fillStyle = '#00000066'; g.fillRect(0, 0, W, H); PP.text('SKY PORT', W / 2, 10, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('GOLD $' + save.gold + '   NEXT: STAGE ' + (save.stage + 1) + ' - ' + BOSSES[save.stage].name, W / 2, 30, { a: 'c', c: '#fff' });
    UPS.forEach((u, i) => { const y = 44 + i * 24, l = save.up[u.k]; PP.box(36, y, 250, 22, '#3a2a2a', K); PP.text(u.name, 44, y + 7, { c: '#fff' }); for (let j = 0; j < u.max; j++) PP.rect(140 + j * 9, y + 7, 7, 7, j < l ? '#ffd23f' : '#5a4a4a'); PP.button(l >= u.max ? 'MAX' : '$' + u.cost(l), 214, y + 1, 70, 20, { disabled: l >= u.max || save.gold < u.cost(l) }); });
    PP.button('LAUNCH!', 110, 172, 100, 20); return; }
  for (const c of coins) { const s = Math.abs(Math.sin(c.t * 6)); g.fillStyle = K; g.fillRect(c.x - 2 * s - 1, c.y - 3, 4 * s + 2, 6); g.fillStyle = '#ffd23f'; g.fillRect(c.x - 2 * s, c.y - 2, 4 * s, 4); }
  for (const e of ens) { g.save(); if (e.hit > 0) g.filter = 'brightness(3)'; g.drawImage(e.img, Math.round(e.x - e.img.width / 2), Math.round(e.y - e.img.height / 2)); g.restore(); if (e.k === 'gyro') { g.fillStyle = K; const w = Math.abs(Math.sin(PP.time * 30)) * 24; g.fillRect(e.x - w / 2, e.y - 7, w, 2); } }
  if (boss) { drawBoss(boss); PP.rect(60, 190, 200, 6, K); PP.rect(61, 191, 198 * boss.hp / boss.max, 4, '#ff5a5a'); PP.text(boss.name, W / 2, 180, { a: 'c', c: '#fff', sh: K }); }
  for (const s of shots) { g.fillStyle = K; g.fillRect(s.x - 2, s.y - 2, 5, 4); g.fillStyle = '#5a5a6a'; g.fillRect(s.x - 1, s.y - 1, 3, 2); }
  for (const b of ebul) { g.fillStyle = K; g.beginPath(); g.arc(b.x, b.y, b.r + 1, 0, 7); g.fill(); g.fillStyle = '#ff6a8a'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(b.x - 1, b.y - 1, 1, 1); }
  if (state === 'play' && (pl.inv <= 0 || Math.floor(pl.inv * 12) % 2)) { g.drawImage(SHIP, Math.round(pl.x - 24), Math.round(pl.y - 16)); if (Math.random() < .5) PP.burst(pl.x - 24, pl.y + 10, 1, ['#ffffffaa'], 20, .4, 0); }
  PP.drawParts();
  if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 2})`; g.fillRect(0, 0, W, H); }
  /* hud */ for (let i = 0; i < pl.max; i++) { g.fillStyle = K; g.fillRect(4 + i * 10, 4, 9, 8); g.fillStyle = i < pl.hp ? '#ff5a6a' : '#5a3a4a'; g.fillRect(5 + i * 10, 5, 7, 6); } PP.text('$' + gold, 4, 16, { c: '#ffd23f', sh: K }); PP.text('STAGE ' + (stage + 1), W / 2, 4, { a: 'c', c: '#fff', sh: K });
  if (!boss && state === 'play') { PP.rect(W / 2 - 40, 14, 80, 3, '#00000044'); PP.rect(W / 2 - 40, 14, 80 * Math.min(1, t / 55), 3, '#ffd23f'); }
  PP.box(W - 40, H - 22, 36, 18, bombs ? '#ff8a3a' : '#5a5a6a', K); PP.text('KEG ' + bombs, W - 22, H - 16, { a: 'c', c: '#fff', sh: K });
  if (state === 'play') { bossBan = Math.max(0, bossBan - 1 / 60); flashT = Math.max(0, flashT - 1 / 60); if (flashT > 0) { g.fillStyle = `rgba(255,240,200,${flashT * 2.4})`; g.fillRect(0, 0, W, H); }
    if (bossBan > 0) { g.globalAlpha = Math.min(1, bossBan * 2); PP.rect(0, 74, W, 36, '#000000aa'); PP.text('BOSS', W / 2, 79, { a: 'c', c: '#ff8a8a', sh: K }); PP.text(BOSSES[stage].name, W / 2, 91, { a: 'c', s: 2, c: '#ffd23f', sh: K }); g.globalAlpha = 1; } }
  if (state === 'lost' || state === 'won') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(70, 50, 180, 120, '#3a2a2a', '#ffd23f'); PP.text(state === 'won' ? (stage === 4 ? 'SKIES CONQUERED!' : 'BOSS DEFEATED!') : 'SHIP SUNK!', W / 2, 62, { a: 'c', s: state === 'won' && stage === 4 ? 1 : 2, c: state === 'won' ? '#ffd23f' : '#ff8f8f' });
    PP.text('GOLD COLLECTED $' + gold, W / 2, 96, { a: 'c', c: '#fff' }); PP.text('ENEMIES DOWN ' + kills, W / 2, 110, { a: 'c', c: '#fff' }); PP.text('SPEND GOLD AT PORT FOR UPGRADES', W / 2, 128, { a: 'c', c: '#ffffffaa' }); PP.button('TO PORT', 110, 150, 100, 18); }
}
PP.loop(update, draw);

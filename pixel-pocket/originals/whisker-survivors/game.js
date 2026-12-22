/* Whisker Survivors - an original Pixel Pocket horde survival game */
const W = 240, H = 150;
PP.screen(W, H, '#3a6a3a');
const g = PP.x;
const S = (rows, pal, sc = 1) => PP.sprite(rows, pal, sc);
const CATP = { k: '#1e1e2e', o: '#f0a040', d: '#c07020', w: '#fffdf6', p: '#ff8fb1', g: '#3fbf5a' };
const CAT = [S(['.k......k...', 'kok....kok..', 'koookkooook.', 'kogkookgok..', 'koowpwoook..', '.kooooook...', '..kddddok.k.', '.kooooooookok', '.koddddook.k', '.kok..kok...', '..k....k....'], CATP),
  S(['.k......k...', 'kok....kok..', 'koookkooook.', 'kogkookgok..', 'koowpwoook..', '.kooooook...', '..kddddok.k.', '.kooooooookok', '.koddddook.k', '..kok.kok...', '...k...k....'], CATP)];
const CATF = CAT.map(PP.flip);
const EN = {
  mouse: { hp: 6, sp: 34, dmg: 4, xp: 1, r: 4, img: [S(['..kk....', '.kggk.kk', 'kgggggkp', 'kggggggk', '.kkkkkk.', 'k......k'], { k: '#1e1e2e', g: '#9aa0b4', p: '#ff8fb1' })] },
  rat: { hp: 16, sp: 28, dmg: 7, xp: 2, r: 5, img: [S(['...kk.....', '..kbbk.kk.', '.kbbbbbkbk', 'kbbbbbbbbk', 'kbbbbbbbk.', '.kkkkkkk..', 'kk.....kk.'], { k: '#1e1e2e', b: '#7a5a4a' })] },
  crow: { hp: 10, sp: 52, dmg: 6, xp: 2, r: 5, fly: 1, img: [S(['k........k', 'kk..kk..kk', '.kkkkkkkk.', '..kkykkk..', '...kkkk...', '....kk....'], { k: '#2a2a3a', y: '#ffd23f' }), S(['..........', '....kk....', 'kkkkkykkkk', '.kkkkkkkk.', '...kkkk...', '....kk....'], { k: '#2a2a3a', y: '#ffd23f' })] },
  dog: { hp: 60, sp: 22, dmg: 12, xp: 6, r: 7, img: [S(['kk.......kk...', 'kbk.....kbk...', 'kbbkkkkkbbk...', '.kbwbbbwbk....', '.kbbbnbbbk....', '..kbbbbbk..k..', '.kbbbbbbbbbbk.', 'kbbbbbbbbbbbk.', 'kbbkbbbbkbbk..', '.kk.kk..kk.k..'], { k: '#1e1e2e', b: '#c08a5a', w: '#fffdf6', n: '#1e1e2e' })] },
  boss: { hp: 900, sp: 20, dmg: 22, xp: 60, r: 14, boss: 1, img: [S(['kk.......kk...', 'kbk.....kbk...', 'kbbkkkkkbbk...', '.kbwbbbwbk....', '.kbbbnbbbk....', '..kbbbbbk..k..', '.kbbbbbbbbbbk.', 'kbbbbbbbbbbbk.', 'kbbkbbbbkbbk..', '.kk.kk..kk.k..'], { k: '#1e1e2e', b: '#7a6a8a', w: '#ff5050', n: '#1e1e2e' }, 2)] },
};
for (const k in EN) EN[k].imgF = EN[k].img.map(PP.flip);
const FISH = S(['..kk....', '.kbbk.kk', 'kbwbbkbk', 'kbbbbbbk', '.kbbk.kk', '..kk....'], { k: '#1e1e2e', b: '#7fd0ff', w: '#fff' });
const TREAT = [S(['.kk.', 'kyyk', 'kyyk', '.kk.'], { k: '#1e1e2e', y: '#7fe3ff' }), S(['.kk.', 'kyyk', 'kyyk', '.kk.'], { k: '#1e1e2e', y: '#ffd23f' }), S(['.kk.', 'kyyk', 'kyyk', '.kk.'], { k: '#1e1e2e', y: '#ff5ae0' })];
const MILK = S(['.kkkk.', 'kwwwwk', 'kwbbwk', 'kwwwwk', '.kkkk.'], { k: '#1e1e2e', w: '#fffdf6', b: '#7fb0ff' });
const YARN = S(['.kkk.', 'krrrk', 'krwrk', 'krrrk', '.kkk.'], { k: '#1e1e2e', r: '#ff5a8a', w: '#ffb0c8' });
/* weapons and passives */
const WEAP = {
  claw: { n: 'CLAW SWIPE', d: 'SLASH THE NEAREST FOE', max: 6 },
  yarn: { n: 'YARN BALL', d: 'BOUNCES BETWEEN FOES', max: 6 },
  fish: { n: 'FISH ORBIT', d: 'FISH CIRCLE AROUND YOU', max: 6 },
  catnip: { n: 'CATNIP CLOUD', d: 'HURTS FOES NEAR YOU', max: 6 },
  laser: { n: 'LASER DOT', d: 'A BEAM THAT PIERCES', max: 6 },
};
const PASS = {
  speed: { n: 'QUICK PAWS', d: '+12% MOVE SPEED', max: 5 }, hp: { n: 'NINE LIVES', d: '+25 MAX HEALTH, HEAL', max: 5 },
  magnet: { n: 'SNIFFER', d: 'PICK UP TREATS FROM FAR', max: 5 }, might: { n: 'SHARP CLAWS', d: '+15% DAMAGE', max: 5 }, haste: { n: 'ZOOMIES', d: '-10% COOLDOWNS', max: 5 },
};
let P, foes, shots, gems, drops, t, kills, state = 'title', level, xp, xpNext, choices, cam = { x: 0, y: 0 }, spawnT, joy, bossT, msg = '', msgT = 0, hurtT = 0, endWin = false;
let best = PP.load('whisker-survivors', { time: 0, kills: 0, wins: 0 });
const GOAL = 600;
function reset() {
  P = { x: 0, y: 0, hp: 100, max: 100, sp: 62, face: 1, inv: 0, w: { claw: 1 }, p: {}, cd: {}, walk: 0 };
  foes = []; shots = []; gems = []; drops = []; t = 0; kills = 0; level = 1; xp = 0; xpNext = 5; cam = { x: 0, y: 0 }; spawnT = 0; bossT = 120; state = 'play'; endWin = false; hurtT = 0; PP.parts.length = 0;
}
const might = () => 1 + (P.p.might || 0) * .15, haste = () => 1 - (P.p.haste || 0) * .1;
function spawn(type) { const a = Math.random() * 6.283, d = 150 + Math.random() * 30, e = EN[type]; const sc = 1 + t / 240; foes.push({ type, x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d * .75, hp: e.hp * sc, max: e.hp * sc, vx: 0, vy: 0, flash: 0, e, hit: {} }); if (e.boss) { msg = 'A BIG BULLDOG IS COMING!'; msgT = 2.5; PP.sfx('boom'); PP.shake(6); } }
function wave(dt) {
  spawnT -= dt; const rate = .9 / (1 + t / 70);
  while (spawnT <= 0) { spawnT += rate; if (foes.length > 260) break; const r = Math.random(); let tp = 'mouse'; if (t > 40 && r < .35) tp = 'rat'; if (t > 90 && r < .2) tp = 'crow'; if (t > 150 && r < .1) tp = 'dog'; if (t > 300 && r < .18) tp = 'dog'; spawn(tp); if (t > 200 && Math.random() < .3) spawn('mouse'); }
  bossT -= dt; if (bossT <= 0) { bossT = 120; spawn('boss'); }
}
function nearest(x, y, skip) { let b = null, bd = 1e9; for (const f of foes) { if (skip && skip.has(f)) continue; const d = (f.x - x) ** 2 + (f.y - y) ** 2; if (d < bd) { bd = d; b = f; } } return b; }
function damage(f, n, kx, ky) { n *= might(); f.hp -= n; f.flash = .1; if (!f.e.boss) { f.vx += kx; f.vy += ky; } if (Math.random() < .35) PP.floatText(Math.round(n) + '', f.x - cam.x, f.y - cam.y - 8, '#fff'); if (f.hp <= 0) kill(f); }
function kill(f) { f.dead = true; kills++; PP.burst(f.x - cam.x, f.y - cam.y, f.e.boss ? 40 : 6, ['#fff', '#ffd23f', '#9aa0b4'], f.e.boss ? 120 : 50, .4, 0);
  const v = f.e.xp; gems.push({ x: f.x, y: f.y, v, k: v >= 10 ? 2 : v >= 3 ? 1 : 0 }); if (Math.random() < .012 || f.e.boss) drops.push({ x: f.x + 6, y: f.y, k: 'milk' }); PP.sfx(f.e.boss ? 'win' : 'pop'); }
function fire(dt) {
  const L = P.w;
  for (const k in L) { P.cd[k] = (P.cd[k] || 0) - dt; }
  if (L.claw && P.cd.claw <= 0) { P.cd.claw = 1.1 * haste(); const f = nearest(P.x, P.y); const a = f ? Math.atan2(f.y - P.y, f.x - P.x) : (P.face > 0 ? 0 : Math.PI); shots.push({ k: 'claw', x: P.x, y: P.y, a, t: .22, r: 26 + L.claw * 3, dmg: 9 + L.claw * 4, hit: new Set() }); if (L.claw >= 4) shots.push({ k: 'claw', x: P.x, y: P.y, a: a + Math.PI, t: .22, r: 26 + L.claw * 3, dmg: 9 + L.claw * 4, hit: new Set() }); PP.sfx('shoot'); }
  if (L.yarn && P.cd.yarn <= 0) { P.cd.yarn = 1.6 * haste(); for (let i = 0; i < 1 + Math.floor(L.yarn / 3); i++) { const f = nearest(P.x, P.y); const a = f ? Math.atan2(f.y - P.y, f.x - P.x) + i * .5 : Math.random() * 6.28; shots.push({ k: 'yarn', x: P.x, y: P.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, t: 2.5, bounce: 2 + L.yarn, dmg: 8 + L.yarn * 3, hit: new Set() }); } }
  if (L.laser && P.cd.laser <= 0) { P.cd.laser = 2.2 * haste(); const f = nearest(P.x, P.y); if (f) { const a = Math.atan2(f.y - P.y, f.x - P.x); shots.push({ k: 'laser', x: P.x, y: P.y, a, t: .25, len: 220, dmg: 14 + L.laser * 6, hit: new Set() }); PP.sfx('shoot'); } }
}
function step(dt) {
  t += dt; if (msgT > 0) msgT -= dt; if (hurtT > 0) hurtT -= dt;
  /* move */
  let mx = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0), my = (PP.dn() ? 1 : 0) - (PP.up() ? 1 : 0);
  if (PP.ptr.down) { if (!joy) joy = { x: PP.ptr.x, y: PP.ptr.y }; const dx = PP.ptr.x - joy.x, dy = PP.ptr.y - joy.y, d = Math.hypot(dx, dy); if (d > 3) { mx = dx / Math.max(d, 18); my = dy / Math.max(d, 18); } if (d > 24) { joy.x = PP.ptr.x - dx / d * 24; joy.y = PP.ptr.y - dy / d * 24; } } else joy = null;
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  const sp = P.sp * (1 + (P.p.speed || 0) * .12); P.x += mx * sp * dt; P.y += my * sp * dt; if (mx) P.face = mx > 0 ? 1 : -1; if (ml > .1) P.walk += dt * 10;
  cam.x += (P.x - W / 2 - cam.x) * Math.min(1, dt * 8); cam.y += (P.y - H / 2 - cam.y) * Math.min(1, dt * 8);
  wave(dt); fire(dt);
  /* foes */
  for (const f of foes) { const dx = P.x - f.x, dy = P.y - f.y, d = Math.hypot(dx, dy) || 1; let sp = f.e.sp; if (f.e.fly) sp *= 1 + Math.sin(t * 3 + f.x) * .3;
    f.x += (dx / d * sp + f.vx) * dt; f.y += (dy / d * sp + f.vy) * dt; f.vx *= .85; f.vy *= .85; if (f.flash > 0) f.flash -= dt; f.face = dx > 0 ? 1 : -1;
    if (d < f.e.r + 5 && P.inv <= 0) { P.hp -= f.e.dmg; P.inv = .5; hurtT = .2; PP.sfx('hit'); PP.shake(3); if (P.hp <= 0) return over(false); } }
  P.inv -= dt;
  /* separate foes a bit */
  for (let i = 0; i < foes.length; i += 1) { const a = foes[i], b = foes[(i * 7 + 3) % foes.length]; if (a === b) continue; const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy); const m = a.e.r + b.e.r; if (d < m && d > 0) { const push = (m - d) / 2; a.x += dx / d * push; a.y += dy / d * push; b.x -= dx / d * push; b.y -= dy / d * push; } }
  /* orbit fish */
  if (P.w.fish) { const n = 1 + Math.floor((P.w.fish + 1) / 2), R = 30 + P.w.fish * 3; for (let i = 0; i < n; i++) { const a = t * 3 + i * 6.283 / n, fx = P.x + Math.cos(a) * R, fy = P.y + Math.sin(a) * R * .8; for (const f of foes) if (!f.dead && Math.abs(f.x - fx) < f.e.r + 5 && Math.abs(f.y - fy) < f.e.r + 4 && (f.hit.fish || 0) < t) { f.hit.fish = t + .4; damage(f, 6 + P.w.fish * 3, Math.cos(a) * 60, Math.sin(a) * 60); } } }
  /* catnip */
  if (P.w.catnip) { const R = 28 + P.w.catnip * 6; P.cd.nipTick = (P.cd.nipTick || 0) - dt; if (P.cd.nipTick <= 0) { P.cd.nipTick = .5 * haste(); for (const f of foes) if (!f.dead && (f.x - P.x) ** 2 + ((f.y - P.y) / .8) ** 2 < R * R) damage(f, 3 + P.w.catnip * 2, 0, 0); } }
  /* shots */
  for (const s of shots) { s.t -= dt;
    if (s.k === 'claw') { s.x = P.x; s.y = P.y; for (const f of foes) { if (f.dead || s.hit.has(f)) continue; const dx = f.x - s.x, dy = f.y - s.y, d = Math.hypot(dx, dy); let da = Math.abs(((Math.atan2(dy, dx) - s.a) + 9.42) % 6.283 - 3.14); if (d < s.r + f.e.r && da < 1.1) { s.hit.add(f); damage(f, s.dmg, dx / d * 120, dy / d * 120); } } }
    if (s.k === 'yarn') { s.x += s.vx * dt; s.y += s.vy * dt; for (const f of foes) { if (f.dead || s.hit.has(f)) continue; if (Math.abs(f.x - s.x) < f.e.r + 3 && Math.abs(f.y - s.y) < f.e.r + 3) { s.hit.add(f); damage(f, s.dmg, s.vx * .4, s.vy * .4); if (s.bounce-- <= 0) { s.t = 0; break; } const n = nearest(s.x, s.y, s.hit); if (n) { const a = Math.atan2(n.y - s.y, n.x - s.x); s.vx = Math.cos(a) * 150; s.vy = Math.sin(a) * 150; } break; } } }
    if (s.k === 'laser') { s.x = P.x; s.y = P.y; const cx = Math.cos(s.a), cy = Math.sin(s.a); for (const f of foes) { if (f.dead || s.hit.has(f)) continue; const dx = f.x - s.x, dy = f.y - s.y, along = dx * cx + dy * cy, perp = Math.abs(dx * cy - dy * cx); if (along > 0 && along < s.len && perp < f.e.r + 3) { s.hit.add(f); damage(f, s.dmg, cx * 40, cy * 40); } } }
  }
  shots = shots.filter(s => s.t > 0); foes = foes.filter(f => !f.dead && (Math.abs(f.x - P.x) < 420 && Math.abs(f.y - P.y) < 320 || f.e.boss));
  /* pickups */
  const mag = 22 + (P.p.magnet || 0) * 18;
  for (const gm of gems) { const dx = P.x - gm.x, dy = P.y - gm.y, d = Math.hypot(dx, dy); if (d < mag || gm.pull) { gm.pull = true; gm.x += dx / d * 180 * dt; gm.y += dy / d * 180 * dt; } if (d < 6) { gm.got = true; xp += gm.v; PP.sfx('tick'); } }
  gems = gems.filter(gm => !gm.got); if (gems.length > 400) gems.splice(0, gems.length - 400);
  for (const dr of drops) if (Math.hypot(P.x - dr.x, P.y - dr.y) < 10) { dr.got = true; P.hp = Math.min(P.max, P.hp + 30); PP.sfx('power'); PP.floatText('+30', W / 2, H / 2 - 16, '#9fe0b0'); }
  drops = drops.filter(d => !d.got);
  if (xp >= xpNext) { xp -= xpNext; level++; xpNext = Math.floor(5 + level * 4 + level * level * .4); levelUp(); }
  if (t >= GOAL) over(true);
}
function levelUp() {
  const pool = [];
  for (const k in WEAP) { const lv = P.w[k] || 0; if (lv < WEAP[k].max && (lv || Object.keys(P.w).length < 4)) pool.push({ k, kind: 'w', lv }); }
  for (const k in PASS) { const lv = P.p[k] || 0; if (lv < PASS[k].max) pool.push({ k, kind: 'p', lv }); }
  choices = PP.shuffle(pool).slice(0, 3); if (!choices.length) { P.hp = Math.min(P.max, P.hp + 20); return; }
  state = 'level'; PP.sfx('power');
}
function choose(c) { if (c.kind === 'w') P.w[c.k] = (P.w[c.k] || 0) + 1; else { P.p[c.k] = (P.p[c.k] || 0) + 1; if (c.k === 'hp') { P.max += 25; P.hp = Math.min(P.max, P.hp + 40); } } state = 'play'; PP.sfx('coin'); }
function over(win) { state = 'over'; endWin = win; if (t > best.time) best.time = t; if (kills > best.kills) best.kills = kills; if (win) best.wins++; PP.save('whisker-survivors', best); PP.sfx(win ? 'win' : 'lose'); }
const MUS_P = { sc: [60,62,64,65,67,69,71,72,74,76], m: ['0.4.7.4.5.4.2.0.','1.3.5.3.4...2...','0.4.7.9.8.7.5.4.','3.2.1.2.0.......'], b: [48,45,41,43], st: .12 }, MUS_C = { sc: [60,62,64,65,67,69,71,72,74,76], m: ['0.4.7.4.5.4.2.0.','1.3.5.3.4...2...','0.4.7.9.8.7.5.4.','3.2.1.2.0.......'], b: [48,45,41,43], st: .12 , st: .19, w: 'triangle', drums: 0, v: .8 };
function update(dt) { PP.playSong((state === 'play' || state === 'level') ? MUS_P : MUS_C);
  if (state === 'title') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); return; }
  if (state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); return; }
  if (state === 'level') { for (let i = 0; i < choices.length; i++) if (PP.tapped(W / 2 - 117 + i * 79, 40, 75, 88) || PP.hit('Digit' + (i + 1))) choose(choices[i]); return; }
  if (state === 'pause') { if (PP.hit('KeyP', 'Escape') || PP.tapped(0, 0, W, H)) state = 'play'; return; }
  if (PP.hit('KeyP', 'Escape') || PP.tapped(W - 22, 2, 20, 14)) { state = 'pause'; return; }
  step(dt);
}
function drawGround() {
  const ox = Math.floor(cam.x / 16) * 16, oy = Math.floor(cam.y / 16) * 16;
  g.fillStyle = '#3a6a3a'; g.fillRect(0, 0, W, H);
  for (let x = ox; x < cam.x + W + 16; x += 16) for (let y = oy; y < cam.y + H + 16; y += 16) { const h = (x * 73856093 ^ y * 19349663) >>> 0; const sx = Math.round(x - cam.x), sy = Math.round(y - cam.y);
    if (h % 7 === 0) { g.fillStyle = '#4a7a42'; g.fillRect(sx + 3, sy + 5, 1, 3); g.fillRect(sx + 5, sy + 4, 1, 4); g.fillRect(sx + 7, sy + 6, 1, 2); }
    else if (h % 23 === 1) { g.fillStyle = '#ffd23f'; g.fillRect(sx + 6, sy + 6, 2, 2); g.fillStyle = '#fff'; g.fillRect(sx + 5, sy + 6, 1, 1); g.fillRect(sx + 8, sy + 7, 1, 1); }
    else if (h % 31 === 2) { g.fillStyle = '#ff8fb1'; g.fillRect(sx + 9, sy + 3, 2, 2); }
    else if (h % 13 === 3) { g.fillStyle = '#346034'; g.fillRect(sx, sy + 10, 6, 3); } }
}
function draw() {
  if (state === 'title') cam.x += .3;
  drawGround();
  if (state === 'title') {
    g.fillStyle = '#00000066'; g.fillRect(0, 0, W, H);
    PP.text('WHISKER', W / 2, 14, { a: 'c', s: 3, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('SURVIVORS', W / 2, 40, { a: 'c', s: 3, c: '#ffd23f', sh: '#1e1e2e' });
    g.drawImage(CAT[Math.floor(PP.time * 4) % 2], W / 2 - 6, 78);
    for (let i = 0; i < 6; i++) { const a = PP.time * .7 + i * 1.05; g.drawImage(EN.mouse.img[0], W / 2 + Math.cos(a) * 46 - 4, 82 + Math.sin(a) * 16 - 3); }
    PP.text('SURVIVE 10 MINUTES', W / 2, 104, { a: 'c', c: '#fff' }); PP.text('MOVE: ARROWS, WASD OR DRAG', W / 2, 114, { a: 'c', c: '#ffffffaa' });
    PP.text(PP.isTouch ? 'TAP TO START' : 'CLICK OR PRESS SPACE', W / 2, 128, { a: 'c', c: Math.sin(PP.time * 5) > 0 ? '#fff' : '#ffd23f' });
    if (best.time) PP.text('BEST ' + PP.fmtTime(best.time) + '  KOS ' + best.kills, W / 2, 140, { a: 'c', c: '#9fe0b0' });
    return;
  }
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  /* catnip aura */
  if (P.w.catnip) { const R = 28 + P.w.catnip * 6; g.fillStyle = '#7fe08a22'; g.beginPath(); g.ellipse(P.x - cx, P.y - cy, R, R * .8, 0, 0, 7); g.fill(); g.fillStyle = '#9fffb0'; for (let i = 0; i < 8; i++) { const a = t * .8 + i * .785; g.fillRect(Math.round(P.x - cx + Math.cos(a) * R * .8), Math.round(P.y - cy + Math.sin(a) * R * .6), 2, 2); } }
  for (const gm of gems) g.drawImage(TREAT[gm.k], Math.round(gm.x - cx) - 2, Math.round(gm.y - cy) - 2);
  for (const d of drops) g.drawImage(MILK, Math.round(d.x - cx) - 3, Math.round(d.y - cy) - 3 + Math.sin(PP.time * 4) * 1);
  /* sort sprites by y */
  const list = foes.slice(); list.push({ me: 1, y: P.y }); list.sort((a, b) => a.y - b.y);
  for (const f of list) {
    if (f.me) { if (P.inv > 0 && Math.floor(P.inv * 20) % 2) continue; const fr = Math.floor(P.walk) % 2; g.drawImage(P.face > 0 ? CAT[fr] : CATF[fr], Math.round(P.x - cx) - 6, Math.round(P.y - cy) - 8); continue; }
    const im = (f.face > 0 ? f.e.img : f.e.imgF), fr = im[Math.floor(t * 8 + f.x) % im.length]; const x = Math.round(f.x - cx) - fr.width / 2, y = Math.round(f.y - cy) - fr.height / 2;
    if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    g.fillStyle = '#00000033'; g.fillRect(x + 1, y + fr.height - 1, fr.width - 2, 2);
    g.drawImage(fr, x, y); if (f.flash > 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(fr, x, y); g.drawImage(fr, x, y); g.globalCompositeOperation = 'source-over'; }
    if (f.e.boss) { PP.rect(x, y - 5, fr.width, 3, '#1e1e2e'); PP.rect(x, y - 5, fr.width * Math.max(0, f.hp / f.max), 3, '#ff5050'); }
  }
  if (P.w.fish) { const n = 1 + Math.floor((P.w.fish + 1) / 2), R = 30 + P.w.fish * 3; for (let i = 0; i < n; i++) { const a = t * 3 + i * 6.283 / n; g.drawImage(FISH, Math.round(P.x - cx + Math.cos(a) * R) - 4, Math.round(P.y - cy + Math.sin(a) * R * .8) - 3); } }
  for (const s of shots) {
    if (s.k === 'claw') { const pr = 1 - s.t / .22; g.strokeStyle = '#fff'; g.lineWidth = 2; for (let j = -1; j <= 1; j++) { g.beginPath(); g.arc(P.x - cx, P.y - cy, s.r - 4 + j * 4, s.a - 1 + pr * .4, s.a - .2 + pr * 1.2); g.stroke(); } }
    if (s.k === 'yarn') g.drawImage(YARN, Math.round(s.x - cx) - 2, Math.round(s.y - cy) - 2);
    if (s.k === 'laser') { g.strokeStyle = '#ff3050'; g.lineWidth = 3 * s.t / .25 + 1; g.beginPath(); g.moveTo(P.x - cx, P.y - cy); g.lineTo(P.x - cx + Math.cos(s.a) * s.len, P.y - cy + Math.sin(s.a) * s.len); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
  }
  PP.drawParts();
  if (hurtT > 0) { g.fillStyle = '#ff000033'; g.fillRect(0, 0, W, H); }
  if (joy && PP.isTouch) { g.strokeStyle = '#ffffff55'; g.lineWidth = 1; g.beginPath(); g.arc(joy.x, joy.y, 24, 0, 7); g.stroke(); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(PP.ptr.x, PP.ptr.y, 6, 0, 7); g.fill(); }
  /* HUD */
  PP.rect(0, 0, W, 4, '#1e1e2e'); PP.rect(0, 0, W * xp / xpNext, 4, '#7fe3ff');
  PP.text('LV ' + level, 4, 7, { c: '#fff', sh: '#000' });
  PP.rect(34, 8, 50, 6, '#1e1e2e'); PP.rect(35, 9, 48 * Math.max(0, P.hp) / P.max, 4, '#ff5a6a');
  PP.text(PP.fmtTime(Math.max(0, GOAL - t)), W / 2, 7, { a: 'c', s: 2, c: '#fff', sh: '#000' });
  PP.text('KOS ' + kills, W - 26, 8, { a: 'r', c: '#fff', sh: '#000' }); PP.box(W - 22, 4, 18, 12, '#00000066', '#000'); PP.text('II', W - 13, 7, { a: 'c', c: '#fff' });
  let ix = 4; for (const k in P.w) { PP.text(WEAP[k].n.split(' ')[0].slice(0, 4) + P.w[k], ix, H - 9, { c: '#ffd23f', sh: '#000' }); ix += 34; }
  if (msgT > 0) PP.text(msg, W / 2, 30, { a: 'c', c: '#ff8f8f', sh: '#000' });
  if (state === 'level') {
    g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('LEVEL UP! PICK A POWER', W / 2, 24, { a: 'c', s: 1, c: '#ffd23f', sh: '#000' });
    choices.forEach((c, i) => { const D = c.kind === 'w' ? WEAP[c.k] : PASS[c.k], x = W / 2 - 117 + i * 79; PP.box(x, 40, 75, 88, c.kind === 'w' ? '#2a3a6a' : '#3a2a5a', '#ffd23f', '#ffffff55');
      PP.text(c.lv ? 'LEVEL ' + (c.lv + 1) : 'NEW!', x + 37, 46, { a: 'c', c: c.lv ? '#9fe0b0' : '#ffd23f' });
      PP.wrap(D.n, 70).forEach((l, j) => PP.text(l, x + 37, 60 + j * 10, { a: 'c', c: '#fff' }));
      PP.wrap(D.d, 70).forEach((l, j) => PP.text(l, x + 37, 88 + j * 9, { a: 'c', c: '#ffffffaa' }));
      PP.text('' + (i + 1), x + 37, 118, { a: 'c', c: '#ffffff55' }); });
  }
  if (state === 'pause') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('PAUSED', W / 2, 56, { a: 'c', s: 2, c: '#fff' }); PP.text('TAP TO KEEP PLAYING', W / 2, 84, { a: 'c', c: '#ffffffaa' }); }
  if (state === 'over') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.text(endWin ? 'YOU SURVIVED!' : 'THE CAT NAPS...', W / 2, 34, { a: 'c', s: 2, c: endWin ? '#ffd23f' : '#ff8f8f', sh: '#000' });
    PP.text('TIME ' + PP.fmtTime(t) + '  LV ' + level + '  KOS ' + kills, W / 2, 66, { a: 'c', c: '#fff' }); PP.text('BEST TIME ' + PP.fmtTime(best.time), W / 2, 80, { a: 'c', c: '#9fe0b0' }); PP.text('TAP TO PLAY AGAIN', W / 2, 108, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

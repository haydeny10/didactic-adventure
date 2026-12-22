/* Blob Blaster - an original Pixel Pocket arena shooter */
const W = 320, H = 200, AX = 12, AY = 22, AW = 296, AH = 172;
PP.screen(W, H, '#2a2a3a'); PP.wide = 'in';
const g = PP.x, K = '#14141e';
const PILLARS = [[70, 60, 16, 16], [234, 60, 16, 16], [70, 140, 16, 16], [234, 140, 16, 16], [150, 98, 20, 12]];
const TYPES = {
  green: { hp: 3, sp: 30, r: 6, c: ['#6ad85a', '#3a9a3a'], pts: 10 },
  blue: { hp: 2, sp: 56, r: 5, c: ['#5ab0ff', '#2a6ad0'], pts: 15 },
  purple: { hp: 5, sp: 26, r: 7, c: ['#c07ae8', '#7a3aa8'], pts: 20 },
  mini: { hp: 1, sp: 52, r: 4, c: ['#d8a0f0', '#9a5ac8'], pts: 5 },
  red: { hp: 4, sp: 24, r: 6, c: ['#ff6a5a', '#b02a2a'], pts: 25 },
  boss: { hp: 60, sp: 18, r: 16, c: ['#ffd23f', '#c89a20'], pts: 500 }
};
const UPS = [
  { k: 'rapid', n: 'RAPID FIRE', d: 'SHOOT 25% FASTER', c: '#ffd23f' }, { k: 'power', n: 'POWER SHOT', d: '+1 DAMAGE', c: '#ff6a5a' },
  { k: 'spread', n: 'SPREAD', d: '+1 BULLET IN A FAN', c: '#5ab0ff', max: 4 }, { k: 'swift', n: 'SWIFT BOOTS', d: 'MOVE 15% FASTER', c: '#5af0c0', max: 4 },
  { k: 'heart', n: 'BIG HEART', d: '+1 MAX HEART + HEAL', c: '#ff8aa8' }, { k: 'pierce', n: 'PIERCE', d: 'BULLETS GO THROUGH +1', c: '#e0e0f0', max: 3 },
  { k: 'bounce', n: 'RICOCHET', d: 'BULLETS BOUNCE OFF WALLS', c: '#c8a0ff', max: 3 }, { k: 'orb', n: 'ORBIT ORB', d: 'A SPINNING ORB GUARDS YOU', c: '#8af07a', max: 4 }
];
let S = PP.load('blob-blaster', { best: 0, wave: 0 });
const save = () => PP.save('blob-blaster', S);
let state = 'menu', me, foes, bul, goo, splats, wave, toSpawn, spawnT, score, clock = 0, choice = [], pick = null, msg = '', msgT = 0, joy = null, waveT = 0, ai = null, kills = 0;
function newRun() { me = { x: 160, y: 108, hp: 5, max: 5, inv: 0, fire: 0, rate: .24, dmg: 1, spread: 0, sp: 82, pierce: 0, bounce: 0, orbs: 0, aim: 0, face: 1, ups: {} }; foes = []; bul = []; goo = []; splats = []; wave = 0; score = 0; kills = 0; nextWave(); state = 'play'; }
function nextWave() { wave++; const boss = wave % 5 === 0; toSpawn = []; const n = 7 + wave * 3;
  const pool = ['green', 'green', 'blue']; if (wave >= 3) pool.push('purple'); if (wave >= 4) pool.push('red'); if (wave >= 7) pool.push('blue', 'purple', 'red');
  for (let i = 0; i < (boss ? Math.floor(n / 2) : n); i++) toSpawn.push(PP.pick(pool)); if (boss) toSpawn.splice(2, 0, 'boss');
  spawnT = 1.2; waveT = 0; msg = boss ? 'WAVE ' + wave + ' - BOSS BLOB!' : 'WAVE ' + wave; msgT = 2; }
function spawn(type) { const side = Math.floor(Math.random() * 4), T = TYPES[type]; let x, y; if (side === 0) { x = AX + 10 + Math.random() * (AW - 20); y = AY + 4; } else if (side === 1) { x = AX + 10 + Math.random() * (AW - 20); y = AY + AH - 4; } else if (side === 2) { x = AX + 4; y = AY + 10 + Math.random() * (AH - 20); } else { x = AX + AW - 4; y = AY + 10 + Math.random() * (AH - 20); }
  const hpMul = 1 + (wave - 1) * .14, bossN = Math.floor(wave / 5); foes.push({ type, x, y, vx: 0, vy: 0, hp: Math.ceil((type === 'boss' ? 40 + 50 * bossN : T.hp) * (type === 'boss' ? 1 : hpMul)), r: T.r, sp: T.sp * (1 + wave * .035), t: Math.random() * 6, shot: 1 + Math.random() * 2, kb: 0, hit: 0, maxhp: 0 });
  foes[foes.length - 1].maxhp = foes[foes.length - 1].hp; }
function solid(x, y, r) { if (x < AX + r || x > AX + AW - r || y < AY + r || y > AY + AH - r) return true; for (const [px, py, pw, ph] of PILLARS) if (x > px - r && x < px + pw + r && y > py - r && y < py + ph + r) return true; return false; }
function pushOut(o, r) { o.x = Math.max(AX + r, Math.min(AX + AW - r, o.x)); o.y = Math.max(AY + r, Math.min(AY + AH - r, o.y));
  for (const [px, py, pw, ph] of PILLARS) { const cx = Math.max(px, Math.min(px + pw, o.x)), cy = Math.max(py, Math.min(py + ph, o.y)), dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy); if (d < r) { if (d === 0) { o.y = py - r; continue; } o.x = cx + dx / d * r; o.y = cy + dy / d * r; } } }
function hurt(d) { if (me.inv > 0) return; me.hp -= d; me.inv = 1.1; PP.sfx('hit'); PP.shake(4); PP.burst(me.x, me.y, 10, ['#ff6a5a', '#fff'], 60, .4, 0); if (me.hp <= 0) { state = 'over'; if (score > S.best) S.best = score; if (wave > S.wave) S.wave = wave; save(); PP.sfx('lose'); } }
function kill(f) { f.dead = true; kills++; score += TYPES[f.type].pts; splats.push({ x: f.x, y: f.y, r: f.r + 2, c: TYPES[f.type].c[1], t: 8 }); PP.burst(f.x, f.y, f.type === 'boss' ? 40 : 10, TYPES[f.type].c, 70, .5, 0); PP.sfx(f.type === 'boss' ? 'boom' : 'pop');
  if (f.type === 'purple') for (let i = 0; i < 2; i++) { foes.push({ type: 'mini', x: f.x + (i ? 4 : -4), y: f.y, vx: (i ? 60 : -60), vy: 0, hp: 1, r: 4, sp: TYPES.mini.sp, t: 0, shot: 9, kb: .2, hit: 0, maxhp: 1 }); }
  if (Math.random() < .05 && me.hp < me.max) splats.push({ x: f.x, y: f.y, heart: 1, t: 8 }); }
function offer() { const av = UPS.filter(u => !u.max || (me.ups[u.k] || 0) < u.max); choice = PP.shuffle(av.slice()).slice(0, 3); state = 'up'; }
function applyUp(u) { me.ups[u.k] = (me.ups[u.k] || 0) + 1; if (u.k === 'rapid') me.rate *= .78; if (u.k === 'power') me.dmg++; if (u.k === 'spread') me.spread++; if (u.k === 'swift') me.sp *= 1.15; if (u.k === 'heart') { me.max++; me.hp = me.max; } if (u.k === 'pierce') me.pierce++; if (u.k === 'bounce') me.bounce++; if (u.k === 'orb') me.orbs++; PP.sfx('power'); state = 'play'; nextWave(); }
function nearest() { let b = null, bd = 1e9; for (const f of foes) { const d = Math.hypot(f.x - me.x, f.y - me.y); if (d < bd) { bd = d; b = f; } } return b; }
const MUS_G = PP.genSong('blob-blaster', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  waveT += dt;
  // input
  let mx = 0, my = 0, ax = null;
  if (ai) { const c = ai(dt); mx = c.mx; my = c.my; ax = c.aim; }
  else {
    mx = (PP.down('KeyD', 'ArrowRight') ? 1 : 0) - (PP.down('KeyA', 'ArrowLeft') ? 1 : 0); my = (PP.down('KeyS', 'ArrowDown') ? 1 : 0) - (PP.down('KeyW', 'ArrowUp') ? 1 : 0);
    const p = PP.ptr;
    if (PP.isTouch) { if (p.down) { if (!joy) joy = { x: p.x, y: p.y }; const dx = p.x - joy.x, dy = p.y - joy.y, d = Math.hypot(dx, dy); if (d > 3) { mx = dx / Math.max(d, 18); my = dy / Math.max(d, 18); } } else joy = null; const n = nearest(); if (n) ax = Math.atan2(n.y - me.y, n.x - me.x); }
    else if (p.x || p.y) ax = Math.atan2(p.y - me.y, p.x - me.x);
  }
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  me.x += mx * me.sp * dt; me.y += my * me.sp * dt; pushOut(me, 5); if (mx) me.face = mx > 0 ? 1 : -1;
  if (me.inv > 0) me.inv -= dt;
  if (ax != null) me.aim = ax;
  me.fire -= dt; if (me.fire <= 0 && ax != null && foes.length) { me.fire = me.rate; const n = 1 + me.spread; for (let i = 0; i < n; i++) { const a = me.aim + (i - (n - 1) / 2) * .16; bul.push({ x: me.x + Math.cos(a) * 7, y: me.y + Math.sin(a) * 7, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, pierce: me.pierce, bounce: me.bounce, hitSet: new Set(), life: 1.2 }); } PP.sfx('shoot'); }
  // spawning
  spawnT -= dt; if (toSpawn.length && spawnT <= 0) { spawn(toSpawn.shift()); spawnT = Math.max(.25, .9 - wave * .04); }
  // bullets
  bul.forEach(b => { b.life -= dt; let nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    if (solid(nx, ny, 1)) { if (b.bounce > 0) { b.bounce--; if (solid(nx, b.y, 1)) b.vx = -b.vx; if (solid(b.x, ny, 1)) b.vy = -b.vy; nx = b.x + b.vx * dt; ny = b.y + b.vy * dt; } else { b.dead = true; PP.burst(b.x, b.y, 3, ['#ffd23f'], 30, .2, 0); return; } }
    b.x = nx; b.y = ny; if (b.life <= 0) b.dead = true;
    for (const f of foes) { if (f.dead || b.hitSet.has(f)) continue; if (Math.hypot(f.x - b.x, f.y - b.y) < f.r + 2) { f.hp -= me.dmg; f.hit = .08; const k = f.type === 'boss' ? 20 : 90; f.vx += b.vx / 230 * k; f.vy += b.vy / 230 * k; b.hitSet.add(f); if (f.hp <= 0) kill(f); else PP.sfx('tick'); if (b.pierce-- <= 0) { b.dead = true; break; } } } });
  bul = bul.filter(b => !b.dead);
  // orbit orbs
  for (let i = 0; i < me.orbs; i++) { const a = clock * 3 + i * Math.PI * 2 / me.orbs, ox = me.x + Math.cos(a) * 18, oy = me.y + Math.sin(a) * 18; for (const f of foes) if (!f.dead && Math.hypot(f.x - ox, f.y - oy) < f.r + 3) { f.orbT = (f.orbT || 0) - dt; if (f.orbT <= 0) { f.orbT = .3; f.hp -= 1; f.hit = .08; if (f.hp <= 0) kill(f); } } }
  // blobs
  foes.forEach(f => { if (f.dead) return; f.t += dt; if (f.hit > 0) f.hit -= dt;
    const dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1; let tx = dx / d, ty = dy / d;
    if (f.type === 'red' && d < 80) { tx = -tx * .6; ty = -ty * .6; }
    const hop = .6 + .4 * Math.abs(Math.sin(f.t * 5)); f.vx += (tx * f.sp * hop - f.vx) * Math.min(1, dt * 4); f.vy += (ty * f.sp * hop - f.vy) * Math.min(1, dt * 4);
    f.x += f.vx * dt; f.y += f.vy * dt; pushOut(f, f.r);
    if (f.type === 'red' || f.type === 'boss') { f.shot -= dt; if (f.shot <= 0) { if (f.type === 'red') { f.shot = Math.max(1.3, 2.4 - wave * .07); const a = Math.atan2(dy, dx); goo.push({ x: f.x, y: f.y, vx: Math.cos(a) * 75, vy: Math.sin(a) * 75 }); } else { f.shot = 2.6; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + f.t; goo.push({ x: f.x, y: f.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 }); } if (Math.random() < .5) for (let i = 0; i < 2; i++) foes.push({ type: 'mini', x: f.x, y: f.y, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120, hp: 1, r: 4, sp: 52, t: 0, shot: 9, kb: 0, hit: 0, maxhp: 1 }); } PP.sfx('pop'); } }
    if (d < f.r + 5) hurt(f.type === 'boss' ? 2 : 1); });
  // blobs push apart a little
  for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) { const a = foes[i], b = foes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d > 0 && d < m) { const p = (m - d) / 2; a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; } }
  foes = foes.filter(f => !f.dead);
  goo.forEach(o => { o.x += o.vx * dt; o.y += o.vy * dt; if (solid(o.x, o.y, 1)) o.dead = true; if (Math.hypot(o.x - me.x, o.y - me.y) < 6) { o.dead = true; hurt(1); } }); goo = goo.filter(o => !o.dead);
  splats.forEach(s => { s.t -= dt; if (s.heart && Math.hypot(s.x - me.x, s.y - me.y) < 8) { s.t = 0; me.hp = Math.min(me.max, me.hp + 1); PP.sfx('coin'); PP.floatText('+♥', s.x, s.y - 6, '#ff8aa8'); } }); splats = splats.filter(s => s.t > 0);
  if (state === 'play' && !toSpawn.length && !foes.length && waveT > 1) { if (wave >= 15) { state = 'won'; if (score > S.best) S.best = score; S.wave = 15; save(); PP.sfx('win'); } else { score += 50 * wave; offer(); } }
}
// ---------- drawing ----------
function floor(np) { g.fillStyle = K; g.fillRect(0, 0, W, H); for (let y = 0; y < AH; y += 12) for (let x = 0; x < AW; x += 12) PP.rect(AX + x, AY + y, 12, 12, (x + y) / 12 % 2 ? '#3a3a52' : '#34344a');
  PP.rect(AX - 4, AY - 4, AW + 8, 4, '#5a5a7a'); PP.rect(AX - 4, AY + AH, AW + 8, 4, '#5a5a7a'); PP.rect(AX - 4, AY, 4, AH, '#5a5a7a'); PP.rect(AX + AW, AY, 4, AH, '#5a5a7a');
  if (!np) PILLARS.forEach(([x, y, w, h]) => { PP.rect(x, y + 3, w, h, '#1e1e2a'); PP.rect(x, y, w, h, '#6a6a8a'); PP.rect(x, y, w, 2, '#8a8aaa'); PP.rect(x + 2, y + 4, 3, 3, '#5a5a78'); }); }
function blob(f) { const T = TYPES[f.type], sq = 1 + Math.sin(f.t * 10) * .12, rx = f.r * sq, ry = f.r / sq * .85, y = f.y + f.r * .15;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(f.x, f.y + f.r * .8, f.r, f.r * .35, 0, 0, 7); g.fill();
  g.fillStyle = K; g.beginPath(); g.ellipse(f.x, y, rx + 1, ry + 1, 0, 0, 7); g.fill(); g.fillStyle = f.hit > 0 ? '#fff' : T.c[1]; g.beginPath(); g.ellipse(f.x, y, rx, ry, 0, 0, 7); g.fill();
  if (f.hit <= 0) { g.fillStyle = T.c[0]; g.beginPath(); g.ellipse(f.x - rx * .15, y - ry * .2, rx * .75, ry * .65, 0, 0, 7); g.fill(); PP.rect(f.x - rx * .5, y - ry * .55, Math.max(1, f.r / 4), Math.max(1, f.r / 4), '#fff'); }
  const ex = Math.sign((me ? me.x : 160) - f.x) * Math.min(1, f.r / 6), es = Math.max(1, Math.round(f.r / 4)); PP.rect(f.x - f.r * .4 + ex, y - es, es, es + 1, K); PP.rect(f.x + f.r * .25 + ex, y - es, es, es + 1, K);
  if (f.type === 'red') PP.rect(f.x - 2, y + f.r * .35, 4, 1, K);
  if (f.type === 'boss') { PP.rect(f.x - 8, f.y - f.r - 8, 16, 2, '#3a3a3a'); PP.rect(f.x - 8, f.y - f.r - 8, 16 * f.hp / f.maxhp, 2, '#ff5a5a'); PP.rect(f.x - 5, f.y - f.r - 4, 10, 3, '#ffd23f'); PP.rect(f.x - 5, f.y - f.r - 6, 2, 2, '#ffd23f'); PP.rect(f.x - 1, f.y - f.r - 7, 2, 3, '#ffd23f'); PP.rect(f.x + 3, f.y - f.r - 6, 2, 2, '#ffd23f'); } }
function hero() { if (me.inv > 0 && Math.floor(clock * 14) % 2) return; const x = Math.round(me.x), y = Math.round(me.y);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 5, 5, 2, 0, 0, 7); g.fill();
  PP.rect(x - 4, y - 5, 8, 9, K); PP.rect(x - 3, y - 4, 6, 7, '#e8e8f0'); PP.rect(x - 3, y - 4, 6, 3, '#5af0ff'); PP.rect(x - 2, y - 3, 1, 1, '#fff'); PP.rect(x - 3, y + 3, 2, 2, '#5a5a7a'); PP.rect(x + 1, y + 3, 2, 2, '#5a5a7a');
  g.save(); g.translate(x, y); g.rotate(me.aim); PP.rect(2, -1, 7, 3, K); PP.rect(3, 0, 6, 1, '#ffd23f'); g.restore();
  for (let i = 0; i < me.orbs; i++) { const a = clock * 3 + i * Math.PI * 2 / me.orbs; PP.rect(me.x + Math.cos(a) * 18 - 2, me.y + Math.sin(a) * 18 - 2, 4, 4, '#8af07a'); PP.rect(me.x + Math.cos(a) * 18 - 1, me.y + Math.sin(a) * 18 - 1, 2, 2, '#fff'); } }
function render() { PP.pad(state === 'play' && {});
  floor(state === 'menu');
  if (state === 'menu') return menu();
  splats.forEach(s => { if (s.heart) { PP.text('♥', s.x - 2, s.y - 3 + Math.sin(clock * 5) * 1, { c: '#ff8aa8' }); return; } g.globalAlpha = Math.min(.5, s.t / 4); g.fillStyle = s.c; g.beginPath(); g.ellipse(s.x, s.y + 3, s.r, s.r * .5, 0, 0, 7); g.fill(); g.globalAlpha = 1; });
  [...foes].sort((a, b) => a.y - b.y).forEach(blob); hero();
  bul.forEach(b => { PP.rect(b.x - 1.5, b.y - 1.5, 3, 3, '#ffd23f'); PP.rect(b.x - .5, b.y - .5, 1, 1, '#fff'); });
  goo.forEach(o => { PP.rect(o.x - 2, o.y - 2, 4, 4, '#2a6a1a'); PP.rect(o.x - 1.5, o.y - 1.5, 3, 3, '#8af05a'); });
  PP.drawParts();
  for (let i = 0; i < me.max; i++) PP.text('♥', 4 + i * 8, 6, { c: i < me.hp ? '#ff5a6a' : '#4a4a5a' });
  PP.text('WAVE ' + wave + '/15', W / 2, 6, { a: 'c', c: '#ffd23f' }); PP.text(String(score), W - 4, 6, { a: 'r', c: '#fff' });
  if (joy && PP.ptr.down) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(joy.x, joy.y, 16, 0, 7); g.stroke(); PP.rect(PP.ptr.x - 3, PP.ptr.y - 3, 6, 6, 'rgba(255,255,255,.4)'); }
  if (msgT > 0 && state === 'play') PP.text(msg, W / 2, 44, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'up') { g.fillStyle = 'rgba(10,10,20,.8)'; g.fillRect(0, 0, W, H); PP.text('WAVE ' + wave + ' CLEARED!', W / 2, 24, { a: 'c', s: 2, c: '#5af07a', sh: K }); PP.text('PICK A POWER-UP', W / 2, 46, { a: 'c', c: '#c8c8e8' });
    choice.forEach((u, i) => { const x = 14 + i * 100; PP.box(x, 62, 92, 90, '#24243a', u.c); PP.text(u.n, x + 46, 72, { a: 'c', c: u.c }); PP.wrap(u.d, 84).forEach((l, k) => PP.text(l, x + 46, 92 + k * 10, { a: 'c', c: '#e8e8f0' })); PP.text('LV ' + ((me.ups[u.k] || 0) + 1), x + 46, 124, { a: 'c', c: '#8a8aaa' });
      if (PP.button('TAKE', x + 16, 132, 60, 16, { fill: u.c })) applyUp(u); }); }
  if (state === 'over' || state === 'won') { g.fillStyle = 'rgba(10,10,20,.8)'; g.fillRect(0, 0, W, H); PP.text(state === 'won' ? 'ARENA CLEARED!' : 'BLOBBED!', W / 2, 50, { a: 'c', s: 2, c: state === 'won' ? '#5af07a' : '#ff6a5a', sh: K });
    PP.text('WAVE ' + wave + '   SCORE ' + score, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 94, { a: 'c', c: '#ffd23f' });
    if (PP.button('AGAIN', 80, 116, 76, 20, { fill: '#5af07a' })) newRun(); if (PP.button('MENU', 164, 116, 76, 20)) state = 'menu'; }
}
function menu() {
  [['green', 60, 150], ['blue', 100, 160], ['purple', 220, 150], ['red', 260, 160], ['mini', 130, 172], ['mini', 192, 174]].forEach(([t, x, y], i) => blob({ type: t, x, y: y + Math.sin(clock * 3 + i) * 2, r: TYPES[t].r + 2, t: clock + i, hit: 0 }));
  blob({ type: 'boss', x: 160, y: 156, r: 16, t: clock, hit: 0, hp: 1, maxhp: 1 });
  PP.text('BLOB BLASTER', W / 2, 30, { a: 'c', s: 3, c: '#8af05a', sh: K });
  PP.text(PP.isTouch ? 'DRAG TO MOVE - AUTO AIM AND FIRE' : 'WASD TO MOVE - AIM WITH THE MOUSE', W / 2, 60, { a: 'c', c: '#c8c8e8' });
  if (PP.button('PLAY', 120, 76, 80, 24, { fill: '#8af05a' }) || PP.hit('Enter', 'Space')) newRun();
  PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 110, { a: 'c', c: '#ffd23f' });
}
PP.loop(update, render);

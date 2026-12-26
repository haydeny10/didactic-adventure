/* Blob Blaster - an original Pixel Pocket arena shooter */
const W = 320, H = 200, AX = 12, AY = 22, AW = 296, AH = 172;
const g = ART.start(W, H, '#24285c'), K = '#1a1a2a'; PP.wide = 'in';
const { R: Q, el, oe, tri, line, art } = EDU;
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
const zone = () => Math.min(2, Math.floor(((wave || 1) - 1) / 5));
function floor(np) { const n = np ? 0 : zone(), C = [['#4a5088', '#414678', '#5e66a4', '#343a68'], ['#6a4a80', '#5c3e70', '#84609c', '#4a305c'], ['#7a4650', '#6a3a46', '#965e64', '#542c38']][n]; ART.bg('bbf' + n + !!np, c => { Q(c, 0, 0, W, H, '#1c2050'); const r = ART.rnd(n * 9 + 5); for (let k = 0; k < 90; k++) Q(c, r() * W, r() * H, 1, 1, '#343c80'); Q(c, AX - 8, AY - 8, AW + 16, AH + 16, K); Q(c, AX - 7, AY - 7, AW + 14, AH + 14, '#8a96d0'); Q(c, AX - 7, AY - 7, AW + 14, 1, '#dce4ff'); Q(c, AX - 7, AY + AH + 5, AW + 14, 2, '#5a66a0'); for (let x = AX - 6; x < AX + AW + 6; x += 12) { tri(c, [[x, AY - 2], [x + 4, AY - 6], [x + 8, AY - 6], [x + 4, AY - 2]], '#ffc22b'); tri(c, [[x, AY + AH + 5], [x + 4, AY + AH + 1], [x + 8, AY + AH + 1], [x + 4, AY + AH + 5]], '#ffc22b'); } Q(c, AX - 1, AY - 1, AW + 2, AH + 2, K);
    for (let y = 0; y < AH; y += 12) for (let x = 0; x < AW; x += 12) { const w = Math.min(12, AW - x), h = Math.min(12, AH - y), e = (x + y) / 12 % 2; Q(c, AX + x, AY + y, w, h, C[e]); Q(c, AX + x, AY + y, w, 1, C[2]); Q(c, AX + x, AY + y, 1, h, C[2]); Q(c, AX + x, AY + y + h - 1, w, 1, C[3]); Q(c, AX + x + w - 1, AY + y, 1, h, C[3]); if (r() < .12) { Q(c, AX + x + 3, AY + y + 4, 4, 1, C[3]); Q(c, AX + x + 6, AY + y + 5, 1, 3, C[3]); } else if (r() < .06) { [[3, 3], [8, 3], [3, 8], [8, 8]].forEach(p => Q(c, AX + x + p[0], AY + y + p[1], 1, 1, C[2])); } } Q(c, AX, AY, AW, 4, 'rgba(16,14,50,.35)'); Q(c, AX, AY, 3, AH, 'rgba(16,14,50,.25)');
    if (!np) PILLARS.forEach(([x, y, w, h]) => { Q(c, x + 2, y + 5, w + 2, h + 1, 'rgba(14,12,44,.45)'); Q(c, x - 1, y - 5, w + 2, h + 7, K); Q(c, x, y - 4, w, h - 1, '#b0bcf0'); Q(c, x, y - 4, w, 1, '#f0f4ff'); Q(c, x + 2, y - 2, w - 4, h - 5, '#8a98d8'); Q(c, x, y + h - 5, w, 6, '#5a66a8'); for (let k = x; k < x + w; k += 5) Q(c, k, y + h - 5, 1, 6, '#444e8c'); [[2, -3], [w - 3, -3]].forEach(p => Q(c, x + p[0], y + p[1], 1, 1, '#ffffff')); const m = x + w / 2, q = y + h / 2 - 3; el(c, m, q, 2, 2, K); el(c, m, q, 1, 1, '#ffc22b'); }); }); }
/* jelly blobs, radius 24 in the picture; e is the way they look */
const blobA = (t, e) => art('bb' + t + e, 72, 64, c => { const [f, d] = TYPES[t].c, l = ART.mix(f, '#ffffff', .55), X = 36, Y = 34, b = t === 'boss'; el(c, X, Y, 27, 24, K); Q(c, 9, Y, 55, 14, K); for (let k = 0; k < 6; k++) el(c, 14 + k * 9, Y + 15, 5, 6, K); Q(c, 12, Y, 49, 13, d); for (let k = 0; k < 6; k++) el(c, 14 + k * 9, Y + 14, 4, 5, d); el(c, X, Y, 24, 21, d); el(c, X - 1, Y - 3, 22, 18, f); el(c, X, Y + 4, 18, 9, ART.mix(f, '#ffffff', .14)); el(c, X - 11, Y - 12, 7, 4, l); el(c, X - 16, Y - 5, 2, 3, l); [[14, 10], [-14, 12], [6, 14]].forEach(p => { el(c, X + p[0], Y + p[1], 2, 2, l); });
  [-9, 9].forEach((q, i) => { el(c, X + q, Y - 1, 8, 9, K); el(c, X + q, Y - 1, 6, 7, '#ffffff'); el(c, X + q + e * 3, Y + 1, 3, 4, K); Q(c, X + q + e * 3 - 1, Y - 1, 2, 2, '#ffffff'); if (t === 'red' || b) tri(c, i ? [[X + q - 9, Y - 5], [X + q + 9, Y - 13], [X + q + 9, Y - 8], [X + q - 7, Y - 2]] : [[X + q + 9, Y - 5], [X + q - 9, Y - 13], [X + q - 9, Y - 8], [X + q + 7, Y - 2]], K); }); if (t === 'green' || t === 'mini') { el(c, X, Y + 12, 4, 3, K); el(c, X, Y + 13, 2, 1, '#ff8a9a'); } else if (t === 'blue') { Q(c, X - 5, Y + 11, 11, 2, K); tri(c, [[X + 1, Y + 12], [X + 5, Y + 12], [X + 3, Y + 16]], '#ffffff'); } else { Q(c, X - 9, Y + 10, 19, 5, K); for (let k = 0; k < 4; k++) tri(c, [[X - 8 + k * 5, Y + 11], [X - 4 + k * 5, Y + 11], [X - 6 + k * 5, Y + 15]], '#ffffff'); }
  if (t === 'purple') [-16, 16].forEach(q => { line(c, X + q * .7, Y - 17, X + q, Y - 27, K, 5); line(c, X + q * .7, Y - 17, X + q, Y - 27, f, 2); oe(c, X + q, Y - 28, 3, 3, l); }); });
const crownA = art('bbcrown', 48, 34, c => { tri(c, [[2, 6], [12, 15], [24, 0], [36, 15], [46, 6], [42, 33], [6, 33]], K); tri(c, [[6, 13], [13, 20], [24, 5], [35, 20], [42, 13], [39, 30], [9, 30]], '#ffd23f'); Q(c, 9, 25, 31, 5, '#d8901a'); Q(c, 10, 22, 29, 2, '#fff4b0'); [14, 24, 34].forEach((x, i) => el(c, x, 27, 2, 2, ['#f0483e', '#4ab0ff', '#f0483e'][i])); });
function blob(f) { const s = Math.sin(f.t * 10), sq = 1 + s * .12, k = f.r * 1.12 / 24, hop = f.type === 'boss' ? 0 : Math.max(0, -s) * 2.4, tx = (me ? me.x : 160) - f.x, e = tx > 12 ? 1 : tx < -12 ? -1 : 0; ART.shade(f.x, f.y + f.r * .85, f.r * 1.05 * (1 - hop * .06), f.r * .36, .32); ART.put(blobA(f.type, e), f.x, f.y - f.r * .06 - hop, k, { sx: sq, sy: 1 / sq, flash: f.hit > 0 });
  if (f.type === 'boss') { ART.put(crownA, f.x, f.y - f.r * 1.15 - s * 1.2, .42, { rot: s * .05 }); ART.bar(f.x - 16, f.y - f.r - 19, 32, 5, f.hp / f.maxhp, '#ff5a5a'); } else if (f.hp < f.maxhp && f.maxhp > 2) ART.bar(f.x - 7, f.y - f.r - 6, 14, 3.4, f.hp / f.maxhp, '#ff5a5a'); }
/* the hero: a little space ranger */
const heroA = v => art('bbh' + v, 44, 56, c => { const [a, b] = [[0, 0], [2, -3], [-3, 2]][v]; [[14, a], [25, b]].forEach(([x, q]) => { Q(c, x - 1, 40, 8, 11 + q, K); Q(c, x, 40, 6, 9 + q, '#8a96c4'); Q(c, x - 2, 48 + q, 10, 6, K); Q(c, x - 1, 49 + q, 8, 4, '#f0483e'); }); Q(c, 6, 26, 7, 14, K); Q(c, 7, 27, 5, 12, '#5a66a0'); oe(c, 22, 34, 10, 10, '#f0f4ff'); el(c, 24, 38, 7, 5, '#b8c4e8'); Q(c, 15, 34, 15, 4, '#f0483e'); oe(c, 22, 36, 2, 2, '#ffd23f'); el(c, 22, 16, 16, 15, K); el(c, 22, 16, 14, 13, '#f0f4ff'); el(c, 17, 8, 5, 3, '#ffffff'); el(c, 24, 18, 11, 8, K); el(c, 24, 18, 9, 6, '#2f8ad8'); el(c, 21, 15, 5, 2, '#b8f0ff'); Q(c, 21, 19, 2, 4, K); Q(c, 28, 19, 2, 4, K); Q(c, 21, 0, 3, 5, K); el(c, 22, 1, 2, 2, '#ffd23f'); });
const gunA = art('bbgun', 40, 18, c => { Q(c, 2, 4, 24, 10, K); Q(c, 3, 5, 22, 7, '#ffc22b'); Q(c, 3, 5, 22, 2, '#fff0a8'); Q(c, 24, 2, 8, 14, K); Q(c, 25, 4, 6, 10, '#5ae8ff'); Q(c, 32, 5, 7, 8, K); Q(c, 32, 7, 6, 4, '#8a96c4'); oe(c, 8, 13, 3, 3, '#f8d0a8'); });
function hero() { const X = me.x, Y = me.y, mv = me.lx !== undefined && Math.hypot(X - me.lx, Y - me.ly) > .15; me.lx = X; me.ly = Y; if (me.inv > 0 && Math.floor(clock * 14) % 2) return; const v = mv ? 1 + Math.floor(clock * 10) % 2 : 0, bk = me.fire > me.rate - .06 ? 1.6 : 0, ca = Math.cos(me.aim), sa = Math.sin(me.aim), gn = () => ART.put(gunA, X + ca * (7 - bk), Y + 1 + sa * (6 - bk), .42, { rot: me.aim, sy: ca < 0 ? -1 : 1 }); ART.shade(X, Y + 6, 7, 2.3, .35); if (sa < -.3) gn(); ART.put(heroA(v), X, Y - 4.4, .42, { flip: ca < 0 }); if (sa >= -.3) gn(); if (bk && state === 'play') ART.glow(X + ca * 15, Y + 1 + sa * 14, 8, '#ffe08a', .9);
  for (let i = 0; i < me.orbs; i++) { const a = clock * 3 + i * Math.PI * 2 / me.orbs, x = X + Math.cos(a) * 18, y = Y + Math.sin(a) * 18; ART.glow(x, y, 9, '#8aff7a', .7); el(g, x, y, 3.4, 3.4, K); el(g, x, y, 2.6, 2.6, '#6ae05a'); el(g, x - .8, y - .8, 1, 1, '#fff'); } }
const upA = u => art('bbu' + u.k, 48, 44, c => { const P = (x, y, a, q = 1) => { const X = Math.cos(a), Y = Math.sin(a); line(c, x, y, x + X * 11 * q, y + Y * 11 * q, K, 7); line(c, x, y, x + X * 11 * q, y + Y * 11 * q, '#5ae8ff', 4); line(c, x + X * 4, y + Y * 4, x + X * 10 * q, y + Y * 10 * q, '#ffffff', 2); }; switch (u.k) {
  case 'rapid': [10, 21, 32].forEach((y, i) => P(12 + i * 5, y, 0, 1.3)); break; case 'power': tri(c, [[27, 1], [8, 25], [20, 25], [16, 43], [40, 17], [27, 17]], K); tri(c, [[26, 5], [13, 23], [23, 23], [20, 36], [35, 20], [24, 20]], '#ff5a4a'); tri(c, [[26, 5], [13, 23], [18, 23]], '#ffb0a0'); break; case 'spread': [-.6, 0, .6].forEach(a => P(12, 22, a, 2)); break;
  case 'swift': tri(c, [[14, 6], [28, 6], [28, 22], [43, 28], [43, 40], [14, 40]], K); tri(c, [[16, 8], [26, 8], [26, 24], [41, 30], [41, 34], [16, 34]], '#3ad8b0'); Q(c, 16, 35, 25, 3, '#ffffff'); Q(c, 16, 10, 10, 3, '#c8fff0'); [14, 22, 30].forEach(y => line(c, 3, y, 10, y, K, 2)); break; case 'heart': [K, '#ff4a7a'].forEach((f, i) => { el(c, 16, 16, 11 - i * 2, 11 - i * 2, f); el(c, 32, 16, 11 - i * 2, 11 - i * 2, f); tri(c, [[5 + i * 3, 19], [43 - i * 3, 19], [24, 42 - i * 4]], f); }); el(c, 13, 13, 3, 2, '#ffd0dc'); Q(c, 22, 14, 4, 14, '#fff'); Q(c, 17, 19, 14, 4, '#fff'); break;
  case 'pierce': oe(c, 24, 22, 11, 11, '#6ad85a'); [20, 28].forEach(x => el(c, x, 18, 2, 3, K)); P(2, 24, 0, 3.6); break; case 'bounce': Q(c, 4, 36, 40, 6, K); Q(c, 5, 37, 38, 3, '#8a96c4'); line(c, 6, 8, 23, 33, '#c8a0ff', 3); P(24, 32, -.95, 2); break; case 'orb': for (let k = 0; k < 40; k++) { const a = k * .157; Q(c, 24 + Math.cos(a) * 18, 22 + Math.sin(a) * 16, 2, 2, '#8a86b8'); } oe(c, 24, 22, 7, 7, '#f0f4ff'); [[24, 6], [38, 30], [10, 30]].forEach(p => { oe(c, p[0], p[1], 5, 5, '#6ae05a'); el(c, p[0] - 1, p[1] - 2, 1, 1, '#ffffff'); }); } });
function render() { PP.pad(state === 'play' && {});
  ART.pace(); floor(state === 'menu');
  if (state === 'menu') return menu();
  splats.forEach(s => { if (s.heart) { ART.glow(s.x, s.y, 11, '#ff8aa8', .5); ART.heart(s.x, s.y + Math.sin(clock * 5), 1, .5); return; } g.globalAlpha = Math.min(.6, s.t / 4); el(g, s.x, s.y + 3, s.r, s.r * .55, s.c); for (let k = 0; k < 6; k++) { const a = k * 1.05 + s.x; el(g, s.x + Math.cos(a) * s.r * 1.35, s.y + 3 + Math.sin(a) * s.r * .8, 1 + k % 3 * .6, .8 + k % 3 * .4, s.c); } el(g, s.x - s.r * .3, s.y + 2, s.r * .35, s.r * .14, '#ffffff60'); g.globalAlpha = 1; });
  [...foes].sort((a, b) => a.y - b.y).forEach(blob); hero();
  bul.forEach(b => { g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, b.vx)); PP.rect(-7, -.9, 8, 1.8, 'rgba(90,220,255,.6)'); PP.rect(-2.6, -1.4, 5.4, 2.8, '#5ae8ff'); PP.rect(-1, -.7, 3.4, 1.4, '#fff'); g.restore(); });
  goo.forEach(o => { const z = 2.4 + Math.sin(clock * 14 + o.x) * .4; ART.glow(o.x, o.y, 8, '#8aff5a', .5); el(g, o.x, o.y, z + .9, z + .9, K); el(g, o.x, o.y, z, z, '#7ae04a'); el(g, o.x - .8, o.y - .8, .8, .7, '#f0ffe0'); });
  LIVE.glow(me.x, me.y, 46, '#9ad8ff', .22); PILLARS.forEach(([x, y, w, h], i) => LIVE.glow(x + w / 2, y + h / 2 - 3, 16, '#ffc22b', .28 + .14 * Math.sin(clock * 2 + i))); bul.forEach(b => LIVE.glow(b.x, b.y, 8, '#5ae8ff', .5)); LIVE.air('dust');
  PP.drawParts();
  ART.hud(13); for (let i = 0; i < me.max; i++) ART.heart(8 + i * Math.min(10, 100 / me.max), 6.6, i < me.hp, .42);
  PP.text('WAVE ' + wave + '/15', W / 2, 3, { a: 'c', c: '#ffd23f' }); PP.text(String(score), W - 4, 3, { a: 'r', c: '#fff' });
  if (joy && PP.ptr.down) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(joy.x, joy.y, 16, 0, 7); g.stroke(); PP.rect(PP.ptr.x - 3, PP.ptr.y - 3, 6, 6, 'rgba(255,255,255,.4)'); }
  if (msgT > 0 && state === 'play') PP.text(msg, W / 2, 44, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'up') { PP.rect(0, 0, W, H, 'rgba(18,16,60,.68)'); PP.text('WAVE ' + wave + ' CLEARED!', W / 2, 22, { a: 'c', s: 2, c: '#5af07a', sh: K }); PP.text('PICK A POWER-UP', W / 2, 46, { a: 'c', c: '#fff', sh: K });
    choice.forEach((u, i) => { const x = 14 + i * 100; const by = Math.sin(clock * 3 + i) * 1.2; ART.panel(x, 60 + by, 92, 94); PP.rect(x + 2, 62 + by, 88, 32, ART.mix(u.c, '#ffffff', .35)); ART.put(upA(u), x + 46, 78 + by, .62); PP.text(u.n, x + 46, 98 + by, { a: 'c', c: K }); PP.wrap(u.d, 84).forEach((l, k) => PP.text(l, x + 46, 109 + by + k * 9, { a: 'c', c: '#5a5a7a' })); PP.text('LV ' + ((me.ups[u.k] || 0) + 1), x + 76, 64 + by, { a: 'c', c: K });
      if (PP.button('TAKE', x + 16, 134 + by, 60, 16, { fill: '#8ae06a' })) applyUp(u); }); }
  if (state === 'over' || state === 'won') { PP.rect(0, 0, W, H, 'rgba(18,16,60,.55)'); ART.panel(62, 40, 196, 106); PP.rect(64, 42, 192, 24, state === 'won' ? '#8ae06a' : '#ffb0a0'); PP.text(state === 'won' ? 'ARENA CLEARED!' : 'BLOBBED!', W / 2, 47, { a: 'c', s: 2, c: K });
    PP.text('WAVE ' + wave + '   SCORE ' + score, W / 2, 78, { a: 'c', c: K }); PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 92, { a: 'c', c: '#a86a00' });
    if (PP.button('AGAIN', 80, 116, 76, 20, { fill: '#8ae06a' })) newRun(); if (PP.button('MENU', 164, 116, 76, 20, { fill: '#8ad4ff' })) state = 'menu'; }
}
function menu() {
  [['green', 60, 150], ['blue', 100, 160], ['purple', 220, 150], ['red', 260, 160], ['mini', 130, 172], ['mini', 192, 174]].forEach(([t, x, y], i) => blob({ type: t, x, y: y + Math.sin(clock * 3 + i) * 2, r: TYPES[t].r + 2, t: clock + i, hit: 0 }));
  blob({ type: 'boss', x: 160, y: 156, r: 16, t: clock, hit: 0, hp: 1, maxhp: 1 });
  ART.title(['BLOB BLASTER'], 18, ['#8aea5a'], clock, 3.8);
  PP.text(PP.isTouch ? 'DRAG TO MOVE - AUTO AIM AND FIRE' : 'WASD TO MOVE - AIM WITH THE MOUSE', W / 2, 58, { a: 'c', c: '#fff', sh: K });
  if (PP.button('PLAY', 120, 74, 80, 26, { fill: '#8ae06a', s: 1.5 }) || PP.hit('Enter', 'Space')) newRun();
  PP.text('BEST ' + S.best + '   BEST WAVE ' + S.wave, W / 2, 110, { a: 'c', c: '#ffd23f', sh: K });
}
PP.loop(update, render);

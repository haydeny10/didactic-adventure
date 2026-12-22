/* Fruit Slice - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2a1a'); PP.wide = 'free';
const g = PP.x, K = '#1a0f08', GR = 210;
const FR = [ // name, radius, skin, flesh, seed
  ['APPLE', 11, '#e83a3a', '#fff4d0', '#5a3a1a'], ['ORANGE', 11, '#ff9a2a', '#ffc85a', '#fff'], ['MELON', 16, '#3aa84a', '#ff5a6a', '#1a1a1a'],
  ['LEMON', 10, '#ffe03a', '#fff4a0', '#fff'], ['PLUM', 10, '#8a3ab8', '#ffd85a', '#8a5a2a'], ['KIWI', 10, '#8a6a3a', '#7ad84a', '#1a1a1a'], ['COCONUT', 12, '#6a4a2a', '#fff', '#e8e0d0']];
const ORCH = [
  { n: 'SUNNY ORCHARD', rate: 1.1, bomb: .06, multi: 2, target: 260 }, { n: 'CITRUS GROVE', rate: 1.0, bomb: .09, multi: 3, target: 430 },
  { n: 'MELON PATCH', rate: .9, bomb: .11, multi: 3, target: 490 }, { n: 'BERRY HILL', rate: .82, bomb: .13, multi: 4, target: 640 },
  { n: 'JUNGLE FARM', rate: .75, bomb: .15, multi: 4, target: 680 }, { n: 'MIDNIGHT GARDEN', rate: .68, bomb: .18, multi: 5, target: 780 }];
let S = PP.load('fruit-slice', { open: 1, stars: [], best: [] });
let state = 'menu', oi = 0, O, items = [], halves = [], splats = [], trail = [], score, combo, comboT, comboN, timeLeft, slowT, spawnT, clock = 0, last = null, result, pops = [], bombT = 0, ctl = null;
function start(i) { oi = i; O = ORCH[i]; items = []; halves = []; splats = []; trail = []; score = 0; comboN = 0; comboT = 0; timeLeft = 60; slowT = 0; spawnT = .8; last = null; pops = []; bombT = 0; state = 'play'; PP.sfx('click'); }
function toss() { const n = 1 + Math.floor(Math.random() * O.multi); for (let k = 0; k < n; k++) { const r = Math.random(); let it;
    if (r < O.bomb) it = { k: 'bomb', r: 10 }; else if (r < O.bomb + .04) it = { k: 'gold', f: 1, r: 11 }; else if (r < O.bomb + .07) it = { k: 'ice', f: 3, r: 11 }; else { const f = Math.floor(Math.random() * FR.length); it = { k: 'fruit', f, r: FR[f][1] }; }
    const x = 40 + Math.random() * 240; it.x = x; it.y = H + 12; it.vx = (160 - x) * (.25 + Math.random() * .35) + (Math.random() - .5) * 30; it.vy = -(190 + Math.random() * 45); it.a = 0; it.va = (Math.random() - .5) * 6; items.push(it); } }
function segHit(ax, ay, bx, by, cx, cy, r) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1; let t = ((cx - ax) * dx + (cy - ay) * dy) / l; t = Math.max(0, Math.min(1, t)); const px = ax + dx * t - cx, py = ay + dy * t - cy; return px * px + py * py < r * r; }
function slice(a, b) { const ang = Math.atan2(b.y - a.y, b.x - a.x); let cut = 0;
  for (const it of items) { if (it.dead || !segHit(a.x, a.y, b.x, b.y, it.x, it.y, it.r + 2)) continue; it.dead = true;
    if (it.k === 'bomb') { score = Math.max(0, score - 30); timeLeft = Math.max(0, timeLeft - 3); PP.sfx('boom'); PP.shake(6); PP.burst(it.x, it.y, 30, ['#ff9a2a', '#ffd23f', '#555'], 110, .7, 20); pops.push({ s: '-30 POINTS', x: it.x, y: it.y, t: 1, c: '#ff5a5a' }); comboN = 0; bombT = .4; continue; }
    cut++; const f = it.f, pts = it.k === 'gold' ? 25 : 5; score += pts; if (it.k === 'ice') { slowT = 4; PP.sfx('power'); } else PP.sfx(it.k === 'gold' ? 'win' : 'pop');
    for (const s of [-1, 1]) halves.push({ f, k: it.k, x: it.x, y: it.y, vx: it.vx * .6 + Math.cos(ang + Math.PI / 2) * s * 40, vy: it.vy * .3 - 30, a: ang, va: s * 4, s, r: it.r });
    splats.push({ x: it.x, y: it.y, c: FR[f][3], t: 3, r: it.r }); PP.burst(it.x, it.y, 10, [FR[f][3], FR[f][2]], 70, .5, 12); if (it.k === 'gold') pops.push({ s: '+25', x: it.x, y: it.y - 10, t: 1, c: '#ffd23f' }); }
  if (cut) { comboN += cut; comboT = .35; } }
const MUS_G = PP.genSong('fruit-slice', false);
function update(dt) { PP.playSong(MUS_G); clock += dt; pops.forEach(p => p.t -= dt); pops = pops.filter(p => p.t > 0); splats.forEach(s => s.t -= dt); splats = splats.filter(s => s.t > 0); if (bombT > 0) bombT -= dt;
  if (state !== 'play') return; const sd = slowT > 0 ? dt * .45 : dt; if (slowT > 0) slowT -= dt;
  timeLeft -= dt; if (timeLeft <= 0) return end();
  spawnT -= sd; if (spawnT <= 0) { toss(); spawnT = O.rate * (.7 + Math.random() * .6); }
  for (const it of items) { it.vy += GR * sd; it.x += it.vx * sd; it.y += it.vy * sd; it.a += it.va * sd; if (it.y > H + 20 && it.vy > 0) it.dead = true; }
  for (const h of halves) { h.vy += GR * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.a += h.va * dt; } halves = halves.filter(h => h.y < H + 30);
  // pointer
  let p = null; if (ctl) p = ctl(); else if (PP.ptr.down) p = { x: PP.ptr.x, y: PP.ptr.y };
  if (p) { if (last) { if (Math.hypot(p.x - last.x, p.y - last.y) > 1.5) slice(last, p); } trail.push({ x: p.x, y: p.y, t: .15 }); last = p; } else last = null;
  trail.forEach(t => t.t -= dt); trail = trail.filter(t => t.t > 0);
  items = items.filter(i => !i.dead);
  if (comboT > 0) { comboT -= dt; if (comboT <= 0) { if (comboN >= 3) { const b = comboN * 5; score += b; pops.push({ s: comboN + ' FRUIT COMBO +' + b, x: 160, y: 60, t: 1.2, c: '#5ad8ff' }); PP.sfx('coin'); } comboN = 0; } } }
function end() { const st = [0, .4, .8].filter(k => score >= O.target * (1 + k)).length; S.stars[oi] = Math.max(S.stars[oi] || 0, st); if (!S.best[oi] || score > S.best[oi]) S.best[oi] = score; if (st) S.open = Math.max(S.open, oi + 2); PP.save('fruit-slice', S); result = { st }; state = 'done'; PP.sfx(st ? 'win' : 'lose'); }
// drawing
function fruit(f, x, y, a, r, kind) { g.save(); g.translate(x, y); g.rotate(a); const c = FR[f];
  if (kind === 'gold') { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#fff4a0'; g.beginPath(); g.arc(-r * .35, -r * .35, r * .3, 0, 7); g.fill(); if (Math.floor(clock * 8) % 2) PP.rect(r - 2, -r, 2, 2, '#fff'); }
  else if (kind === 'ice') { g.fillStyle = '#9ae8ff'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(Math.cos(k * 1.05) * -r * .7, Math.sin(k * 1.05) * -r * .7); g.lineTo(Math.cos(k * 1.05) * r * .7, Math.sin(k * 1.05) * r * .7); g.stroke(); } }
  else { g.fillStyle = c[2]; g.beginPath(); if (f === 3) g.ellipse(0, 0, r * 1.25, r, 0, 0, 7); else g.arc(0, 0, r, 0, 7); g.fill();
    if (f === 2) { g.save(); g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.clip(); g.fillStyle = '#2a7a3a'; for (let k = -2; k <= 2; k++) g.fillRect(k * 6 - 1, -r, 3, r * 2); g.restore(); }
    g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(-r * .35, -r * .35, r * .28, 0, 7); g.fill();
    if (f === 0 || f === 4) { PP.rect(-1, -r - 3, 2, 4, '#5a3a1a'); PP.rect(1, -r - 3, 4, 2, '#3aa84a'); } if (f === 1) PP.rect(-1, -r, 2, 2, '#3a8a2a'); if (f === 6) { PP.rect(-3, -3, 2, 2, K); PP.rect(1, -3, 2, 2, K); PP.rect(-1, 1, 2, 2, K); } }
  g.restore(); }
function half(h) { const c = FR[h.f]; g.save(); g.translate(h.x, h.y); g.rotate(h.a); g.beginPath(); g.rect(-h.r - 2, h.s > 0 ? 0 : -h.r - 2, h.r * 2 + 4, h.r + 2); g.clip();
  const skin = h.k === 'gold' ? '#ffd23f' : h.k === 'ice' ? '#9ae8ff' : c[2], flesh = h.k === 'gold' ? '#fff4a0' : h.k === 'ice' ? '#e8f8ff' : c[3];
  g.fillStyle = skin; g.beginPath(); g.arc(0, 0, h.r, 0, 7); g.fill(); g.fillStyle = flesh; g.beginPath(); g.arc(0, 0, h.r - 2, 0, 7); g.fill(); g.fillStyle = c[4]; for (let k = -1; k <= 1; k++) g.fillRect(k * 3 - 1, h.s * 2 - 1, 2, 2); g.restore(); }
function bomb(it) { g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(it.x, it.y, it.r, 0, 7); g.fill(); g.fillStyle = '#5a5a7a'; g.beginPath(); g.arc(it.x - 3, it.y - 3, 2.5, 0, 7); g.fill(); PP.rect(it.x - 2, it.y - it.r - 3, 4, 3, '#6a6a7a'); PP.rect(it.x + 1, it.y - it.r - 6, 1, 3, '#c8a07a'); PP.rect(it.x + 1, it.y - it.r - 8, 2, 2, Math.floor(clock * 12) % 2 ? '#ffd23f' : '#ff5a2a'); PP.rect(it.x - 5, it.y - 1, 10, 2, '#e83a3a'); }
function board() { g.fillStyle = oi === 5 ? '#1a1a3a' : '#5a3a1a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 20) { PP.rect(0, y, W, 1, '#00000033'); for (let x = (y / 20 % 2) * 60; x < W; x += 120) PP.rect(x, y, 1, 20, '#00000033'); }
  for (let y = 0; y < H; y += 20) for (let x = 0; x < W; x += 40) PP.rect(x + ((y * 7) % 23), y + 8, 6, 1, '#ffffff10');
  splats.forEach(s => { g.globalAlpha = Math.min(.5, s.t / 4); g.fillStyle = s.c; g.beginPath(); g.ellipse(s.x, s.y, s.r * 1.4, s.r, 0, 0, 7); g.fill(); g.globalAlpha = 1; }); }
function render() { if (!O) O = ORCH[0]; board(); if (state === 'menu') return menu();
  if (slowT > 0) { g.fillStyle = '#9ae8ff22'; g.fillRect(0, 0, W, H); }
  halves.forEach(half); items.forEach(it => it.k === 'bomb' ? bomb(it) : fruit(it.f, it.x, it.y, it.a, it.r, it.k));
  if (trail.length > 1) { for (let k = 1; k < trail.length; k++) { const a = trail[k - 1], b = trail[k]; g.strokeStyle = '#ffffff'; g.lineWidth = 1 + k / trail.length * 3; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
  PP.drawParts(); pops.forEach(p => PP.text(p.s, p.x, p.y - (1.2 - p.t) * 10, { a: 'c', c: p.c, sh: K }));
  if (bombT > 0) { g.fillStyle = `rgba(255,255,255,${bombT})`; g.fillRect(0, 0, W, H); }
  PP.text(String(score), 8, 8, { s: 2, c: '#ffd23f', sh: K }); PP.text('TARGET ' + O.target, 8, 26, { c: '#f4e0c0', sh: K });
  PP.text('TIME ' + Math.ceil(timeLeft), 312, 8, { a: 'r', s: 2, c: timeLeft < 10 ? '#ff5a5a' : '#fff', sh: K }); if (slowT > 0) PP.text('SLOW TIME', 312, 26, { a: 'r', c: '#9ae8ff', sh: K });
  if (state === 'play' && clock % 100 < 100 && timeLeft > 56) PP.text(PP.isTouch ? 'SWIPE TO SLICE - AVOID BOMBS' : 'HOLD THE MOUSE AND SWIPE - AVOID BOMBS', W / 2, 90, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(26,15,8,.8)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.st ? 'GREAT SLICING!' : 'TIME UP', W / 2, 30, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('SCORE ' + score, W / 2, 52, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#5a4a3a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 74 + Math.sin(an) * rr); } g.fill(); }
    PP.text('STARS AT ' + O.target + '  ' + Math.round(O.target * 1.4) + '  ' + Math.round(O.target * 1.8), W / 2, 90, { a: 'c', c: '#f4e0c0' }); const nx = r.st && oi < ORCH.length - 1;
    if (nx && PP.button('NEXT', 40, 108, 76, 22, { fill: '#ffd23f' })) start(oi + 1); if (PP.button('AGAIN', nx ? 122 : 82, 108, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(oi); if (PP.button('MENU', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; } }
function menu() { PP.text('FRUIT SLICE', W / 2, 14, { a: 'c', s: 3, c: '#ffd23f', sh: '#e83a3a' }); [0, 2, 1, 4, 5].forEach((f, k) => fruit(f, 80 + k * 40, 56 + Math.sin(clock * 3 + k) * 4, clock + k, FR[f][1], 'fruit'));
  ORCH.forEach((o, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 56, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 50, { disabled: !open, fill: '#fff4e0' })) start(i);
    if (open) { PP.text(o.n.split(' ')[0], x + 46, y + 6, { a: 'c', c: '#c84a2a' }); PP.text(o.n.split(' ')[1], x + 46, y + 15, { a: 'c', c: '#c84a2a' }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 26, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000022'); PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'TARGET ' + o.target, x + 46, y + 38, { a: 'c', c: '#5a3a1a' }); } }); }
PP.loop(update, render);

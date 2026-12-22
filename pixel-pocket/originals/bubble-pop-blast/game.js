/* Bubble Pop Blast - an original Pixel Pocket bubble shooter */
const W = 320, H = 200;
PP.screen(W, H, '#2a4a8a');
const g = PP.x;
const R = 7, D = 14, COLS = 11, FX = 83, FW = COLS * D + R, ROWH = 12.2, SHX = FX + FW / 2, SHY = 182;
const COL = [['#ff5a6a', '#ffb0b8'], ['#ffc22b', '#fff0a0'], ['#5ad06a', '#b0ffb8'], ['#4a9ae0', '#b0d8ff'], ['#b06ae0', '#e0b8ff'], ['#ff9a3a', '#ffd0a0']];
const BIRD = PP.sprite(['..kkk..', '.kyyyk.', 'kywykyk', 'kyyyyok', '.kyyyk.', '..kkk..'], { k: '#1e1e2e', y: '#ffe680', w: '#fff', o: '#ff9a3a' }, 1);
let save = PP.load('bubble-pop-blast', { unlocked: 1, stars: [], best: 0 });
const LEVELS = 24;
let grid, rowOff, cur, next, shot, shots, dropEvery, level, score, state = 'map', aimA = -Math.PI / 2, parts = [], fallers = [], colorsN, power = null, powers, birds, msg = '', msgT = 0, ceil = 0, combo = 0;
/* grid[r][c] = {c:color} or {bird:1,c:color} ; odd rows shifted by R when (r+rowOff)%2 */
function cellX(r, c) { return FX + R + c * D + (((r + rowOff) % 2) ? R : 0); }
function cellY(r) { return 14 + ceil * ROWH + R + r * ROWH; }
function rowLen(r) { return ((r + rowOff) % 2) ? COLS - 1 : COLS; }
function startLevel(n) {
  level = n; colorsN = Math.min(6, 3 + Math.floor(n / 4)); rowOff = 0; ceil = 0; score = 0; shots = 0; combo = 0;
  dropEvery = Math.max(5, 9 - Math.floor(n / 5)); powers = { bomb: 1 + (n > 8 ? 1 : 0), rainbow: 1, fire: n > 3 ? 1 : 0 };
  const rows = Math.min(10, 5 + Math.floor(n / 3)); grid = []; const pat = n % 4; birds = 0;
  for (let r = 0; r < 18; r++) { grid.push([]); for (let c = 0; c < COLS; c++) { let b = null;
    if (r < rows && c < rowLen(r)) { let col;
      if (pat === 0) col = Math.floor((c + r) / 2) % colorsN; else if (pat === 1) col = (Math.floor(c / 2) + (r > rows / 2 ? 1 : 0)) % colorsN; else if (pat === 2) col = PP.ri(0, colorsN - 1); else col = (r + Math.floor(c / 3)) % colorsN;
      if (PP.rnd() < .3) col = PP.ri(0, colorsN - 1);
      if (pat === 3 && (c === 0 || c === rowLen(r) - 1) && r > 1) col = -1;
      if (col >= 0) b = { c: col }; }
    grid[r].push(b); } }
  const nb = 2 + Math.floor(n / 6); let tries = 0; while (birds < nb && tries++ < 200) { const r = PP.ri(Math.max(0, rows - 4), rows - 1), c = PP.ri(0, rowLen(r) - 1); if (grid[r][c] && !grid[r][c].bird) { grid[r][c].bird = 1; birds++; } }
  cur = newBall(); next = newBall(); shot = null; power = null; state = 'play'; msg = 'FREE THE BABY BIRDS!'; msgT = 2; PP.sfx('click');
}
function colorsLeft() { const s = new Set(); for (const row of grid) for (const b of row) if (b) s.add(b.c); return [...s]; }
function newBall() { const cl = colorsLeft(); return { c: cl.length ? PP.pick(cl) : PP.ri(0, colorsN - 1) }; }
function neighbors(r, c) { const odd = (r + rowOff) % 2; const d = odd ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
  return d.map(([a, b]) => [r + a, c + b]).filter(([a, b]) => a >= 0 && a < 18 && b >= 0 && b < rowLen(a)); }
function snap(x, y) { let best = null, bd = 1e9; for (let r = 0; r < 18; r++) for (let c = 0; c < rowLen(r); c++) { if (grid[r][c]) continue; const d = (cellX(r, c) - x) ** 2 + (cellY(r) - y) ** 2; if (d < bd && (r === 0 || neighbors(r, c).some(([a, b]) => grid[a][b]))) { bd = d; best = [r, c]; } } return best; }
function pop(r, c, why) { const b = grid[r][c]; if (!b) return; const x = cellX(r, c), y = cellY(r); PP.burst(x, y, 6, b.c >= 0 ? COL[b.c] : ['#fff'], 60, .4, 80); if (b.bird) freeBird(x, y); grid[r][c] = null; score += 10 * (combo + 1); }
function freeBird(x, y) { birds--; fallers.push({ x, y, vx: PP.rnd(-20, 20), vy: -60, bird: 1, t: 2 }); PP.floatText('+100', x, y, '#ffe680'); score += 100; PP.sfx('power'); }
function dropFloating() { const seen = new Set(); const q = []; for (let c = 0; c < rowLen(0); c++) if (grid[0][c]) { q.push([0, c]); seen.add('0,' + c); }
  while (q.length) { const [r, c] = q.pop(); for (const [a, b] of neighbors(r, c)) if (grid[a][b] && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); } }
  let n = 0; for (let r = 0; r < 18; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] && !seen.has(r + ',' + c)) { const b = grid[r][c]; fallers.push({ x: cellX(r, c), y: cellY(r), vx: PP.rnd(-15, 15), vy: PP.rnd(-20, 0), c: b.c, t: 2 }); if (b.bird) { birds--; fallers[fallers.length - 1].bird = 1; score += 100; } grid[r][c] = null; n++; }
  if (n) { score += n * 20 * (combo + 1); PP.floatText('DROP +' + n * 20 * (combo + 1), SHX, 120, '#9fffb0'); PP.sfx('coin'); } return n; }
function land(r, c, ball) {
  if (ball.pw === 'bomb') { grid[r][c] = null; const hit = [[r, c], ...neighbors(r, c)]; for (const [a, b] of hit) { pop(a, b); for (const [a2, b2] of neighbors(a, b)) if (Math.random() < .5) pop(a2, b2); } PP.sfx('boom'); PP.shake(5); combo++; dropFloating(); return after(true); }
  grid[r][c] = { c: ball.c };
  if (ball.pw === 'rainbow') { const ns = neighbors(r, c).filter(([a, b]) => grid[a][b]); const counts = {}; ns.forEach(([a, b]) => counts[grid[a][b].c] = (counts[grid[a][b].c] || 0) + 1); let bc = -1, bn = 0; for (const k in counts) if (counts[k] > bn) { bn = counts[k]; bc = +k; } grid[r][c].c = bc >= 0 ? bc : 0; }
  const col = grid[r][c].c, grp = [[r, c]], seen = new Set([r + ',' + c]);
  for (let i = 0; i < grp.length; i++) for (const [a, b] of neighbors(...grp[i])) if (grid[a][b] && grid[a][b].c === col && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); grp.push([a, b]); }
  if (grp.length >= 3) { combo++; grp.forEach(([a, b]) => pop(a, b)); PP.sfx('pop'); dropFloating(); if (combo > 1) PP.floatText('COMBO X' + combo, SHX, 100, '#ffd23f'); return after(true); }
  combo = 0; PP.sfx('tick'); after(false);
}
function after(popped) {
  shots++; if (!popped && shots % dropEvery === 0) { ceil++; PP.sfx('hit'); PP.shake(3); msg = 'THE CEILING DROPS!'; msgT = 1; }
  cur = next; next = newBall();
  if (birds <= 0 || colorsLeft().length === 0) { const st = shots <= 18 ? 3 : shots <= 30 ? 2 : 1; save.stars[level] = Math.max(save.stars[level] || 0, st); save.unlocked = Math.max(save.unlocked, Math.min(LEVELS, level + 2)); save.best = Math.max(save.best, score); PP.save('bubble-pop-blast', save); state = 'win'; winSt = st; PP.sfx('win'); return; }
  for (let r = 0; r < 18; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] && cellY(r) + R > SHY - 14) { state = 'lose'; PP.sfx('lose'); return; }
}
let winSt = 0;
function fire() { if (shot) return; const sp = 300; const b = power ? { c: cur.c, pw: power } : cur; if (power) powers[power]--; shot = { x: SHX, y: SHY, vx: Math.cos(aimA) * sp, vy: Math.sin(aimA) * sp, b, fireHits: 0 }; if (!power) { cur = null; } power = null; PP.sfx('shoot'); }
const MUS_G = PP.genSong('bubble-pop-blast', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  fallers.forEach(f => { f.vy += (f.bird ? -80 : 400) * dt; if (f.bird) f.vy = Math.max(f.vy, -70); f.x += f.vx * dt; f.y += f.vy * dt; f.t -= dt; }); fallers = fallers.filter(f => f.t > 0 && f.y < H + 20 && f.y > -20);
  if (state === 'map') { for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i); if (i < save.unlocked && PP.tapped(x - 11, y - 11, 22, 22)) startLevel(i); } return; }
  if (state !== 'play') { if (PP.tapped(110, 128, 46, 16)) state = 'map'; if (PP.tapped(164, 128, 46, 16) || PP.hit('Enter')) startLevel(state === 'win' ? Math.min(LEVELS - 1, level + 1) : level); return; }
  if (PP.tapped(4, 182, 40, 14)) { state = 'map'; return; }
  /* power buttons */
  ['bomb', 'rainbow', 'fire'].forEach((k, i) => { if (PP.tapped(250, 92 + i * 26, 66, 22) && powers[k] > 0 && !shot) { power = power === k ? null : k; PP.sfx('click'); } });
  if (PP.hit('Tab', 'KeyX') && !shot && cur) { const t = cur; cur = next; next = t; PP.sfx('click'); }
  if (PP.tapped(SHX + 22, SHY - 8, 18, 18) && !shot && cur) { const t = cur; cur = next; next = t; PP.sfx('click'); return; }
  const p = PP.ptr; const inField = p.x > FX && p.x < FX + FW && p.y < SHY - 4;
  if (inField) aimA = PP.clamp(Math.atan2(p.y - SHY, p.x - SHX), -Math.PI + .12, -.12);
  if (PP.left()) aimA = Math.max(-Math.PI + .12, aimA - dt * 1.8); if (PP.right()) aimA = Math.min(-.12, aimA + dt * 1.8);
  if (((p.up && inField) || PP.hit('Space', 'ArrowUp', 'KeyW')) && !shot) { if (!cur) cur = next, next = newBall(); fire(); }
  if (shot) { const steps = 6; for (let s = 0; s < steps && shot; s++) { shot.x += shot.vx * dt / steps; shot.y += shot.vy * dt / steps;
      if (shot.x < FX + R) { shot.x = FX + R; shot.vx *= -1; PP.sfx('tick'); } if (shot.x > FX + FW - R) { shot.x = FX + FW - R; shot.vx *= -1; PP.sfx('tick'); }
      let hit = shot.y < cellY(0); for (let r = 0; r < 18 && !hit; r++) for (let c = 0; c < rowLen(r); c++) if (grid[r][c] && (cellX(r, c) - shot.x) ** 2 + (cellY(r) - shot.y) ** 2 < (D - 2) ** 2) {
        if (shot.b.pw === 'fire') { pop(r, c); shot.fireHits++; PP.sfx('hit'); if (shot.fireHits >= 8) { shot = null; combo = 1; dropFloating(); after(true); break; } continue; } hit = true; break; }
      if (!shot) break;
      if (shot.b.pw === 'fire' && shot.y < cellY(0)) { shot = null; combo = 1; dropFloating(); after(true); break; }
      if (hit) { const sn = snap(shot.x, shot.y); const b = shot.b; shot = null; if (sn) land(sn[0], sn[1], b); else after(false); if (!cur && state === 'play') { cur = next; next = newBall(); } } } }
  if (!shot && !cur && state === 'play') { cur = next; next = newBall(); }
}
function mapPos(i) { const row = Math.floor(i / 6), col = row % 2 ? 5 - i % 6 : i % 6; return [50 + col * 44, 50 + row * 32]; }
function ball(x, y, c, pw) { x = Math.round(x); y = Math.round(y);
  if (pw === 'bomb') { g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#5a5a6a'; g.fillRect(x - 3, y - 4, 2, 2); g.fillStyle = Math.sin(PP.time * 20) > 0 ? '#ffd23f' : '#ff5a3a'; g.fillRect(x + 1, y - R - 2, 2, 3); return; }
  if (pw === 'fire') { g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y + 1, R - 3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 1, y, 2, 2); return; }
  if (pw === 'rainbow') { for (let i = 0; i < 6; i++) { g.fillStyle = COL[i][0]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, i * 1.047 + PP.time * 3, (i + 1) * 1.047 + PP.time * 3); g.fill(); } g.fillStyle = '#fff'; g.fillRect(x - 3, y - 4, 2, 2); return; }
  g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = COL[c][0]; g.beginPath(); g.arc(x, y, R - 1, 0, 7); g.fill(); g.fillStyle = COL[c][1]; g.fillRect(x - 4, y - 4, 3, 2); g.fillRect(x - 4, y - 2, 1, 2); }
function draw() {
  g.fillStyle = '#2a4a8a'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a5a9a'; for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = (H - (i * 53 + PP.time * 10) % (H + 20)); g.beginPath(); g.arc(x, y, 2 + i % 3, 0, 7); g.fill(); }
  if (state === 'map') { PP.text('BUBBLE POP BLAST', W / 2, 6, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('PICK A LEVEL - BEST ' + PP.fmt(save.best), W / 2, 26, { a: 'c', c: '#fff' });
    g.strokeStyle = '#ffffff44'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i), open = i < save.unlocked, st = save.stars[i] || 0; ball(x, y, i % 6); g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = open ? COL[i % 6][0] : '#5a6a8a'; g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill(); g.fillStyle = '#ffffff88'; g.fillRect(x - 6, y - 6, 3, 2);
      PP.text(open ? '' + (i + 1) : '-', x, y - 3, { a: 'c', c: '#fff', sh: '#1e1e2e' }); for (let s = 0; s < 3; s++) PP.rect(x - 6 + s * 5, y + 10, 3, 3, s < st ? '#ffd23f' : '#00000055'); }
    return; }
  /* field */
  PP.box(FX - 3, 10, FW + 6, H - 12, '#1a2a5a', '#1e1e2e'); g.fillStyle = '#5a4a3a'; g.fillRect(FX, 12, FW, 2 + ceil * ROWH); g.fillStyle = '#7a6a4a'; for (let x = FX; x < FX + FW; x += 8) g.fillRect(x, 12 + ceil * ROWH, 6, 2);
  g.fillStyle = '#ff5a6a33'; g.fillRect(FX, SHY - 14, FW, 1);
  for (let r = 0; r < 18; r++) for (let c = 0; c < COLS; c++) { const b = grid[r][c]; if (!b) continue; const x = cellX(r, c), y = cellY(r); ball(x, y, b.c); if (b.bird) { g.drawImage(BIRD, x - 3, y - 3); } }
  for (const f of fallers) { if (f.bird) { g.drawImage(BIRD, f.x - 3 + Math.sin(f.t * 20), f.y - 3); g.fillStyle = '#fff'; g.fillRect(f.x - 6, f.y - 2 + (Math.sin(f.t * 30) > 0 ? -2 : 0), 3, 2); g.fillRect(f.x + 4, f.y - 2 + (Math.sin(f.t * 30) > 0 ? -2 : 0), 3, 2); } else ball(f.x, f.y, f.c); }
  /* aim line with bounce */
  if (state === 'play' && !shot) { let x = SHX, y = SHY, vx = Math.cos(aimA), vy = Math.sin(aimA); g.fillStyle = '#ffffffaa'; for (let i = 0; i < 70; i++) { x += vx * 4; y += vy * 4; if (x < FX + R || x > FX + FW - R) vx *= -1; if (y < cellY(0)) break; let hitB = false; for (let r = 0; r < 18 && !hitB; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] && (cellX(r, c) - x) ** 2 + (cellY(r) - y) ** 2 < 144) { hitB = true; break; } if (hitB) break; if (i % 2 === 0) g.fillRect(Math.round(x), Math.round(y), 2, 2); } }
  /* shooter */
  g.fillStyle = '#1e1e2e'; g.save(); g.translate(SHX, SHY); g.rotate(aimA + Math.PI / 2); g.fillRect(-3, -16, 6, 12); g.fillStyle = '#ffd23f'; g.fillRect(-2, -15, 4, 10); g.restore();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(SHX, SHY + 4, 11, Math.PI, 0); g.fill();
  if (shot) ball(shot.x, shot.y, shot.b.c, shot.b.pw); else if (cur) ball(SHX, SHY, cur.c, power);
  if (next) { ball(SHX + 31, SHY + 1, next.c); PP.text('SWAP', SHX + 31, SHY + 10, { a: 'c', c: '#ffffffaa' }); }
  PP.drawParts();
  /* panels */
  PP.box(4, 12, 74, 56, '#1a2a5a', '#1e1e2e'); PP.text('LEVEL ' + (level + 1), 41, 16, { a: 'c', c: '#ffd23f' }); PP.text('SCORE', 41, 30, { a: 'c', c: '#ffffffaa' }); PP.text(PP.fmt(score), 41, 40, { a: 'c', c: '#fff' }); PP.text('SHOTS ' + shots, 41, 54, { a: 'c', c: '#fff' });
  PP.box(4, 72, 74, 48, '#1a2a5a', '#1e1e2e'); PP.text('BIRDS LEFT', 41, 76, { a: 'c', c: '#ffffffaa' }); g.drawImage(BIRD, 18, 92); PP.text('x ' + birds, 30, 92, { c: '#ffe680', s: 2 });
  PP.box(4, 124, 74, 40, '#1a2a5a', '#1e1e2e'); PP.text('CEILING IN', 41, 128, { a: 'c', c: '#ffffffaa' }); const left = dropEvery - shots % dropEvery; for (let i = 0; i < dropEvery; i++) PP.rect(10 + i * 7, 142, 5, 10, i < left ? '#9fffb0' : '#ff5a6a');
  PP.button('MAP', 4, 182, 40, 14);
  PP.box(250, 12, 66, 74, '#1a2a5a', '#1e1e2e'); PP.text('HOW TO', 283, 16, { a: 'c', c: '#ffd23f' }); ['AIM AND', 'TAP TO', 'SHOOT.', 'MATCH 3', 'TO POP.', 'FREE THE', 'BIRDS!'].forEach((t, i) => PP.text(t, 283, 28 + i * 8, { a: 'c', c: '#fff' }));
  [['bomb', 'BOMB'], ['rainbow', 'RAINBOW'], ['fire', 'FIRE']].forEach(([k, nm], i) => { const y = 92 + i * 26, on = power === k, has = powers[k] > 0; PP.box(250, y, 66, 22, on ? '#ffd23f' : has ? '#3a5a9a' : '#2a3a5a', '#1e1e2e'); ball(262, y + 11, 0, k); PP.text(nm, 274, y + 4, { c: on ? '#1e1e2e' : has ? '#fff' : '#ffffff55' }); PP.text('x' + powers[k], 274, y + 13, { c: on ? '#1e1e2e' : '#ffd23f' }); });
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(SHX - w / 2, 120, w, 14, '#1e1e2e', '#000'); PP.text(msg, SHX, 124, { a: 'c', c: '#ffd23f' }); }
  if (state === 'win' || state === 'lose') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.box(90, 50, 140, 100, '#2a4a8a', '#ffd23f');
    PP.text(state === 'win' ? 'ALL BIRDS FREE!' : 'TOO LOW!', W / 2, 58, { a: 'c', s: state === 'win' ? 1 : 2, c: state === 'win' ? '#ffd23f' : '#ff8f8f' });
    if (state === 'win') for (let s = 0; s < 3; s++) PP.text('*', 136 + s * 24, 78, { a: 'c', s: 3, c: s < winSt ? '#ffd23f' : '#4a5a7a' });
    PP.text('SCORE ' + PP.fmt(score), W / 2, 110, { a: 'c', c: '#fff' }); PP.button('MAP', 110, 128, 46, 16); PP.button(state === 'win' ? 'NEXT' : 'RETRY', 164, 128, 46, 16); }
}
PP.loop(update, draw);

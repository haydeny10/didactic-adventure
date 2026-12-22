/* Marble Tilt - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2418'); PP.wide = 'in';
const g = PP.x, K = '#1a0e08', NL = 30, MR = 4;
let S = PP.load('marble-tilt', { open: 1, stars: {}, best: {} });
const save = () => PP.save('marble-tilt', S);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function makeLevel(L) {
  const r = rng(L * 4241 + 7), ri = n => Math.floor(r() * n);
  const cols = Math.min(10, 4 + Math.floor(L / 3)), rows = Math.min(6, 3 + Math.floor(L / 5)), cs = Math.floor(Math.min(300 / cols, 168 / rows)), ox = Math.floor((W - cols * cs) / 2), oy = 22 + Math.floor((172 - rows * cs) / 2);
  /* maze via DFS, with a few loops */ const wallE = Array.from({ length: rows }, () => new Array(cols).fill(true)), wallS = Array.from({ length: rows }, () => new Array(cols).fill(true)), vis = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const st = [[0, ri(rows)]]; vis[st[0][1]][0] = true; while (st.length) { const [x, y] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cols && ny < rows && !vis[ny][nx]); if (!nb.length) { st.pop(); continue; } const [nx, ny, dx, dy] = nb[ri(nb.length)]; if (dx === 1) wallE[y][x] = false; if (dx === -1) wallE[ny][nx] = false; if (dy === 1) wallS[y][x] = false; if (dy === -1) wallS[ny][nx] = false; vis[ny][nx] = true; st.push([nx, ny]); }
  const loops = Math.floor(cols * rows * .08); for (let i = 0; i < loops; i++) { const x = ri(cols - 1), y = ri(rows); wallE[y][x] = false; }
  /* walls as rects */ const T = 3, walls = []; walls.push([ox - T, oy - T, cols * cs + 2 * T, T], [ox - T, oy + rows * cs, cols * cs + 2 * T, T], [ox - T, oy, T, rows * cs], [ox + cols * cs, oy, T, rows * cs]);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (wallE[y][x] && x < cols - 1) walls.push([ox + (x + 1) * cs - T / 2, oy + y * cs - T / 2, T, cs + T]); if (wallS[y][x] && y < rows - 1) walls.push([ox + x * cs - T / 2, oy + (y + 1) * cs - T / 2, cs + T, T]); }
  /* BFS for start/goal far apart and the solution path */ const open = (x, y, dx, dy) => dx === 1 ? !wallE[y][x] : dx === -1 ? (x > 0 && !wallE[y][x - 1]) : dy === 1 ? !wallS[y][x] : (y > 0 && !wallS[y - 1][x]);
  const bfs = (sx, sy) => { const d = Array.from({ length: rows }, () => new Array(cols).fill(-1)), pv = {}; d[sy][sx] = 0; const q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || d[ny][nx] >= 0 || !open(x, y, dx, dy)) continue; d[ny][nx] = d[y][x] + 1; pv[nx + ',' + ny] = [x, y]; q.push([nx, ny]); } } return { d, pv }; };
  let a = bfs(0, 0), far = [0, 0]; a.d.forEach((row, y) => row.forEach((v, x) => { if (v > a.d[far[1]][far[0]]) far = [x, y]; })); const b = bfs(far[0], far[1]); let goal = far; b.d.forEach((row, y) => row.forEach((v, x) => { if (v > b.d[goal[1]][goal[0]]) goal = [x, y]; }));
  const start = far, path = new Set(), route = []; let cur = goal; while (cur) { path.add(cur[0] + ',' + cur[1]); route.unshift(cur); cur = b.pv[cur[0] + ',' + cur[1]]; }
  const ctr = (x, y) => [ox + x * cs + cs / 2, oy + y * cs + cs / 2];
  /* holes: dead ends off path + corners on path (offset to a side) */ const holes = [], HR = Math.max(4.5, cs * .2), nh = Math.min(40, 2 + Math.floor(L * 1.1));
  const cells = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push([x, y]); PP.shuffle.call ? 0 : 0; for (let i = cells.length - 1; i > 0; i--) { const j = ri(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  for (const [x, y] of cells) { if (holes.length >= nh) break; if ((x === start[0] && y === start[1]) || (x === goal[0] && y === goal[1])) continue; const [cx, cy] = ctr(x, y), onPath = path.has(x + ',' + y);
    if (!onPath) { const exits = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < cols && ny < rows && open(x, y, dx, dy); }).length; if (exits === 1) holes.push([cx + (r() - .5) * cs * .2, cy + (r() - .5) * cs * .2, HR]); continue; }
    if (L < 4) continue; /* on path: put hole near a closed wall side, leaving a lane */ const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !open(x, y, dx, dy)); if (!sides.length) continue; const [dx, dy] = sides[ri(sides.length)], off = cs / 2 - HR - 2; if (cs - 2 * HR - 4 < MR * 2 + 4) continue; holes.push([cx + dx * off, cy + dy * off, HR]); }
  const gems = []; const ng = 3; for (const [x, y] of cells) { if (gems.length >= ng) break; if (path.has(x + ',' + y) || holes.some(h => Math.hypot(h[0] - ctr(x, y)[0], h[1] - ctr(x, y)[1]) < HR + 6)) continue; gems.push(ctr(x, y)); }
  const par = Math.round(2 + b.d[goal[1]][goal[0]] * cs / 55 + gems.length * 2.5);
  return { cols, rows, cs, ox, oy, walls, holes, gems, start: ctr(...start), goal: ctr(...goal), par, route: route.map(c => ctr(...c)) };
}
let state = 'menu', L = 1, lv = null, m = null, tilt = { x: 0, y: 0 }, drag = null, time = 0, falls = 0, got = 0, won = null, page = 0, fallA = null, started = false;
function load(n) { PP.parts.length = 0; L = n; lv = makeLevel(n); reset(); state = 'play'; }
function reset() { m = { x: lv.start[0], y: lv.start[1], vx: 0, vy: 0, rot: 0 }; time = 0; falls = 0; got = 0; lv.gems.forEach(gm => gm.got = false); won = null; fallA = null; started = false; }
function physics(dt) {
  const ax = tilt.x * 260, ay = tilt.y * 260; m.vx += ax * dt; m.vy += ay * dt; const f = Math.exp(-.9 * dt); m.vx *= f; m.vy *= f; const sp = Math.hypot(m.vx, m.vy); if (sp > 220) { m.vx *= 220 / sp; m.vy *= 220 / sp; }
  const n = Math.ceil(sp * dt / 1.5) + 1; for (let i = 0; i < n; i++) { m.x += m.vx * dt / n; m.y += m.vy * dt / n;
    for (const [x, y, w, h] of lv.walls) { const cx = PP.clamp(m.x, x, x + w), cy = PP.clamp(m.y, y, y + h), dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy); if (d < MR && d > 0) { const nx = dx / d, ny = dy / d; m.x = cx + nx * MR; m.y = cy + ny * MR; const vn = m.vx * nx + m.vy * ny; if (vn < 0) { m.vx -= 1.45 * vn * nx; m.vy -= 1.45 * vn * ny; if (-vn > 40) PP.tone({ f: 500 + Math.random() * 200, d: .03, w: 'square', v: Math.min(.2, -vn / 600) }); } } }
    for (const h of lv.holes) { const d = Math.hypot(m.x - h[0], m.y - h[1]); if (d < h[2] - 1) { fallA = { x: h[0], y: h[1], t: 0 }; falls++; PP.tone({ f: 500, e: 80, d: .5, w: 'triangle', v: .3 }); return; } else if (d < h[2] + 2) { m.vx += (h[0] - m.x) / d * 120 * dt / n; m.vy += (h[1] - m.y) / d * 120 * dt / n; } }
    const dg = Math.hypot(m.x - lv.goal[0], m.y - lv.goal[1]); if (dg < 6) { win(); return; } else if (dg < 9) { m.vx += (lv.goal[0] - m.x) / dg * 150 * dt / n; m.vy += (lv.goal[1] - m.y) / dg * 150 * dt / n; } }
  lv.gems.forEach(gm => { if (!gm.got && Math.hypot(m.x - gm[0], m.y - gm[1]) < 7) { gm.got = true; got++; PP.sfx('coin'); PP.burst(gm[0], gm[1], 12, ['#ff5ad0', '#5af0ff', '#fff'], 50, .5, 0); } });
  m.rot += sp * dt / MR;
}
function win() { const tt = time + falls * 3, all = got === lv.gems.length, st = 1 + (all ? 1 : 0) + (all && tt <= lv.par ? 1 : 0); won = { st, t: 0, tt }; const k = 'l' + L; S.stars[k] = Math.max(S.stars[k] || 0, st); if (!S.best[k] || tt < S.best[k]) S.best[k] = Math.round(tt * 10) / 10; S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); PP.burst(lv.goal[0], lv.goal[1], 30, ['#8affa8', '#ffd23f', '#fff'], 80, .9, 40); }
const MUS_G = PP.genSong('marble-tilt', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 15); } return; }
  if (state === 'levels') { for (let i = 0; i < 15; i++) { const n = page * 15 + i + 1, x = 30 + (i % 5) * 54, y = 36 + Math.floor(i / 5) * 40; if (PP.tapped(x, y, 46, 32) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(10, 176, 40, 16) && page > 0) page--; if (PP.tapped(270, 176, 40, 16) && page < 1) page++; if (PP.tapped(130, 176, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (won) { won.t += dt; if (won.t > .6) { if (PP.tapped(70, 146, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 146, 80, 20)) { PP.sfx('click'); reset(); } } return; }
  if (PP.hit('Escape')) { state = 'levels'; return; } if (PP.tapped(272, 2, 44, 14)) { state = 'levels'; return; } if (PP.tapped(4, 2, 44, 14) || PP.hit('r')) { PP.sfx('click'); reset(); return; }
  /* tilt input */ let kx = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0), ky = (PP.dn() ? 1 : 0) - (PP.up() ? 1 : 0); let tx = kx, ty = ky; if (PP.axis.on) { tx = PP.axis.x; ty = PP.axis.y; }
  if (PP.ptr.hit && PP.ptr.y > 18) drag = { x: PP.ptr.x, y: PP.ptr.y }; if (!PP.ptr.down) drag = null; if (drag) { tx = PP.clamp((PP.ptr.x - drag.x) / 30, -1, 1); ty = PP.clamp((PP.ptr.y - drag.y) / 30, -1, 1); }
  tilt.x += (tx - tilt.x) * Math.min(1, dt * 10); tilt.y += (ty - tilt.y) * Math.min(1, dt * 10); if (tx || ty) started = true;
  if (fallA) { fallA.t += dt; if (fallA.t > .7) { fallA = null; m = { x: lv.start[0], y: lv.start[1], vx: 0, vy: 0, rot: 0 }; } return; }
  if (started) time += dt; physics(dt);
}
function drawBoard() { const sx = Math.round(tilt.x * 2), sy = Math.round(tilt.y * 2), { ox, oy, cols, rows, cs } = lv; PP.rect(ox - 8, oy - 8, cols * cs + 16, rows * cs + 16, '#5a3418'); PP.rect(ox - 6, oy - 6, cols * cs + 12, rows * cs + 12, '#7a4a24');
  for (let y = oy; y < oy + rows * cs; y += 6) PP.rect(ox, y, cols * cs, 6, (y / 6 | 0) % 2 ? '#d8a868' : '#d0a060'); for (let i = 0; i < 30; i++) PP.rect(ox + (i * 97) % (cols * cs), oy + (i * 53) % (rows * cs), 6, 1, '#c09050');
  PP.rect(ox + 2, oy + 2, 40, 1, '#e8c088');
  lv.holes.forEach(([x, y, r]) => { g.fillStyle = '#6a4020'; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#2a1608'; g.beginPath(); g.arc(x - 1, y - 1, r * .6, 0, 7); g.fill(); });
  const [gx, gy] = lv.goal; g.fillStyle = '#2a8a3a'; g.beginPath(); g.arc(gx, gy, 8, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(gx, gy, 6, 0, 7); g.fill(); PP.rect(gx - 1, gy - 6 - 10, 1, 10, '#fff'); PP.rect(gx, gy - 16, 6, 4, '#5ad06a');
  const [s0, s1] = lv.start; g.strokeStyle = '#ffffff55'; g.beginPath(); g.arc(s0, s1, 6, 0, 7); g.stroke();
  lv.gems.forEach(gm => { if (gm.got) return; const b = Math.sin(PP.time * 3 + gm[0]) * 1; g.fillStyle = '#ff5ad0'; g.beginPath(); g.moveTo(gm[0], gm[1] - 4 + b); g.lineTo(gm[0] + 3, gm[1] + b); g.lineTo(gm[0], gm[1] + 4 + b); g.lineTo(gm[0] - 3, gm[1] + b); g.fill(); PP.rect(gm[0] - 1, gm[1] - 2 + b, 1, 1, '#fff'); });
  lv.walls.forEach(([x, y, w, h]) => { PP.rect(x + 1 - sx, y + 2 - sy, w, h, 'rgba(60,30,10,.45)'); });
  lv.walls.forEach(([x, y, w, h]) => { PP.rect(x, y, w, h, '#8a5428'); PP.rect(x, y, w, 1, '#b8784a'); }); }
function drawMarble(x, y, sc = 1) { const r = MR * sc; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 1, y + 2, r, 0, 7); g.fill(); g.fillStyle = '#5a6070'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#a8b0c0'; g.beginPath(); g.arc(x - .6 * sc, y - .6 * sc, r * .75, 0, 7); g.fill(); g.fillStyle = '#e8f0ff'; g.fillRect(Math.round(x - 2 * sc), Math.round(y - 2 * sc), Math.max(1, 2 * sc), Math.max(1, 1 * sc)); const a = m ? m.rot : 0; PP.rect(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, 1, 1, '#4a5060'); }
function render() { PP.pad(state === 'play' && !won && { move: 'TILT' });
  g.fillStyle = '#3a2418'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 12) PP.rect(0, y, W, 1, '#442a1c');
  if (state === 'menu') { PP.text('MARBLE', W / 2, 24, { a: 'c', s: 3, c: '#e8f0ff', sh: K }); PP.text('TILT', W / 2, 50, { a: 'c', s: 3, c: '#d8a868', sh: K }); const t = PP.time; PP.rect(90, 92, 140, 50, '#7a4a24'); PP.rect(94, 96, 132, 42, '#d8a868'); g.fillStyle = K; g.beginPath(); g.arc(200, 117, 6, 0, 7); g.fill(); g.beginPath(); g.arc(140, 108, 5, 0, 7); g.fill(); drawMarble(160 + Math.sin(t * 1.5) * 50, 124 + Math.cos(t * 2) * 6, 1.6); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 158, { a: 'c', c: '#fff' }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 174, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A MAZE', W / 2, 12, { a: 'c', s: 1.5, c: '#e8f0ff', sh: K }); for (let i = 0; i < 15; i++) { const n = page * 15 + i + 1, x = 30 + (i % 5) * 54, y = 36 + Math.floor(i / 5) * 40, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 46, 32, op ? '#7a4a24' : '#3a2418', op ? '#d8a868' : '#5a3418'); PP.text(op ? String(n) : '-', x + 23, y + 4, { a: 'c', c: op ? '#fff' : '#5a3a2a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 9 + k * 10, y + 14, { c: k < st ? '#ffd23f' : '#4a2a18' }); if (S.best['l' + n]) PP.text(S.best['l' + n] + 'S', x + 23, y + 23, { a: 'c', c: '#e8c088' }); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  drawBoard(); if (fallA) { const e = Math.min(1, fallA.t / .4); drawMarble(PP.lerp(m.x, fallA.x, e), PP.lerp(m.y, fallA.y, e), 1 - e * .8); } else if (!won) drawMarble(m.x, m.y); PP.drawParts();
  PP.button('RESET', 4, 2, 44, 14, { fill: '#d8a868', hover: '#e8c088' }); PP.button('LEVELS', 272, 2, 44, 14, { fill: '#b8784a', hover: '#d8985a' }); PP.text('MAZE ' + L, 56, 5, { c: '#fff' }); PP.text('GEMS ' + got + '/' + lv.gems.length, 112, 5, { c: '#ff8ae0' }); const tt = time + falls * 3; PP.text(tt.toFixed(1) + 'S / ' + lv.par + 'S', 266, 5, { a: 'r', c: tt <= lv.par ? '#ffd23f' : '#ff8a8a' });
  if (!started && !fallA) PP.text(PP.isTouch ? 'DRAG ANYWHERE TO TILT THE BOARD' : 'ARROW KEYS OR DRAG TO TILT', W / 2, 192, { a: 'c', c: '#fff', sh: K }); if (falls && fallA) PP.text('+3 SECONDS', W / 2, 100, { a: 'c', s: 1.5, c: '#ff8a8a', sh: K });
  /* tilt indicator */ if (drag) { g.strokeStyle = '#ffffff88'; g.beginPath(); g.arc(drag.x, drag.y, 30, 0, 7); g.stroke(); PP.rect(drag.x + tilt.x * 30 - 3, drag.y + tilt.y * 30 - 3, 6, 6, '#ffffffaa'); }
  if (won) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('IN THE HOLE!', W / 2, 50, { a: 'c', s: 2, c: '#8affa8', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 82, { a: 'c', s: 3, c: k < won.st && won.t > .15 + k * .15 ? '#ffd23f' : '#4a2a18' }); PP.text('TIME ' + won.tt.toFixed(1) + 'S' + (got < lv.gems.length ? '   GET ALL GEMS FOR ★★' : won.st < 3 ? '   ★★★ UNDER ' + lv.par + 'S' : ''), W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 146, 80, 20); PP.button('RETRY', 170, 146, 80, 20, { fill: '#d8a868', hover: '#e8c088' }); }
}
PP.loop(update, render);

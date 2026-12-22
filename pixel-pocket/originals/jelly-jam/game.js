/* Jelly Jam - an original Pixel Pocket match-3 game */
const W = 320, H = 200;
PP.screen(W, H, '#5a3a7a');
const g = PP.x;
const N = 8, TS = 21, BX = 76, BY = 16;
const JC = [['#ff5a6a', '#ffb0b8', '#a02a3a'], ['#ffc22b', '#fff0a0', '#a07a10'], ['#5ad06a', '#b0ffb8', '#2a7a3a'], ['#4a9ae0', '#b0d8ff', '#2a5a9a'], ['#b06ae0', '#e0b8ff', '#6a3a9a'], ['#ff9a3a', '#ffd0a0', '#a05a1a']];
const SHAPES = [
  ['....kkkkkk....', '..kkaaaaaakk..', '.kaallaaaaaak.', '.kallaaaaaaak.', 'kaalaaaaaaaaak', 'kaaawkaaawkaak', 'kaaakkaaakkaak', 'kaaaaaaaaaaaak', 'kaaaakkkkaaaak', 'kaaaaaaaaaaaak', '.kddaaaaaaddk.', '..kkddddddkk..', '....kkkkkk....'],
  ['......kk......', '.....kaak.....', '....kallak....', '...kallaaak...', '..kaaaaaaaak..', '.kaawkaawkaak.', '.kaakkaakkaak.', 'kaaaaaaaaaaaak', 'kaaaakkkkaaaak', 'kaaaaaaaaaaaak', '.kddaaaaaaddk.', '..kkddddddkk..', '....kkkkkk....'],
  ['..kk......kk..', '.kaak....kaak.', '.kaaakkkkaaak.', '.kallaaaaaaak.', 'kaalaaaaaaaaak', 'kaaawkaaawkaak', 'kaaakkaaakkaak', 'kaaaaaaaaaaaak', 'kaaaakkkkaaaak', 'kaaaaaaaaaaaak', '.kddaaaaaaddk.', '..kkddddddkk..', '....kkkkkk....'],
  ['....kkkkkk....', '..kkaaaaaakk..', '.kaallaaaaaak.', 'kaallaaaaaaaak', 'kaalaaaaaaaaak', 'kaawkaaaawkaak', 'kaakkaaaakkaak', 'kaaaaaaaaaaaak', 'kaaaaakkaaaaak', 'kaaaaaaaaaaaak', 'kaddaaaaaaddak', 'kkadkkddkkdakk', '.kk..kk..kk...'],
  ['.k..kkkkkk..k.', '.kkkaaaaaakkk.', '.kaallaaaaaak.', '.kallaaaaaaak.', 'kaalaaaaaaaaak', 'kaaawkaaawkaak', 'kaaakkaaakkaak', 'kaaaaaaaaaaaak', 'kaaaaakkaaaaak', 'kaaaaaaaaaaaak', '.kddaaaaaaddk.', '..kkddddddkk..', '....kkkkkk....'],
  ['....kkkkkk....', '...kaaaaaak...', '..kallaaaaak..', '.kallaaaaaaak.', 'kaalaaaaaaaaak', 'kaaawkaaawkaak', 'kaaakkaaakkaak', 'kaaaaaaaaaaaak', 'kaaakaaaakaaak', 'kaaaakkkkaaaak', '.kddaaaaaaddk.', '..kkddddddkk..', '....kkkkkk....'],
];
const IMG = JC.map((c, i) => PP.sprite(SHAPES[i], { k: '#1e1e2e', a: c[0], l: c[1], d: c[2], w: '#fff' }, 1));
const RAINBOW = PP.sprite(SHAPES[0], { k: '#1e1e2e', a: '#fffdf6', l: '#fff', d: '#c8c8e0', w: '#1e1e2e' }, 1);
let grid, goo, level = 0, moves, score, goal, state = 'map', sel = null, anim = [], busy = 0, chain = 0, swapA = null, colorsN, msg = '', msgT = 0, collected, dragS = null, hintT = 0, hint = null;
let save = PP.load('jelly-jam', { unlocked: 1, stars: [] });
const LEVELS = 30;
function levelDef(n) { const colors = n < 6 ? 5 : 6; const moves = 18 + (n % 4) * 3 + Math.floor(n / 10) * 2; const target = 2000 + n * 600;
  let type = 'score'; if (n >= 2 && n % 3 === 2) type = 'goo'; if (n >= 4 && n % 3 === 1) type = 'collect';
  return { colors, moves, target, type, gooRows: 2 + Math.min(4, Math.floor(n / 4)), want: type === 'collect' ? [{ c: n % colors, n: 18 + n }, { c: (n + 2) % colors, n: 14 + n }] : [] }; }
function rndCell() { return { c: PP.ri(0, colorsN - 1), sp: 0, y: 0, s: 1, id: Math.random() }; }
function startLevel(n) {
  level = n; const L = levelDef(n); colorsN = L.colors; moves = L.moves; score = 0; goal = L; collected = L.want.map(w => 0);
  grid = []; goo = [];
  for (let r = 0; r < N; r++) { grid.push([]); goo.push([]); for (let c = 0; c < N; c++) { let cell; do { cell = rndCell(); } while ((c >= 2 && grid[r][c - 1].c === cell.c && grid[r][c - 2].c === cell.c) || (r >= 2 && grid[r - 1][c].c === cell.c && grid[r - 2][c].c === cell.c)); cell.y = r - N - 2 - c * .3; grid[r].push(cell); goo[r].push(L.type === 'goo' && (r >= N - L.gooRows || (r + c) % 5 === 0 && r > 2) ? (r >= N - 1 ? 2 : 1) : 0); } }
  if (!hasMove()) return startLevel(n);
  state = 'play'; sel = null; busy = 0; chain = 0; msg = goalText(); msgT = 2.2; PP.sfx('click');
}
function goalText() { return goal.type === 'goo' ? 'CLEAR ALL THE GOO!' : goal.type === 'collect' ? 'COLLECT THE JELLIES!' : 'SCORE ' + goal.target + ' POINTS!'; }
const at = (r, c) => r >= 0 && c >= 0 && r < N && c < N ? grid[r][c] : null;
function findMatches() {
  const mark = []; for (let r = 0; r < N; r++) mark.push(new Array(N).fill(0));
  const runs = [];
  for (let r = 0; r < N; r++) { let c = 0; while (c < N) { const col = grid[r][c] && grid[r][c].sp !== 4 ? grid[r][c].c : -1; let e = c + 1; while (e < N && col >= 0 && grid[r][e] && grid[r][e].sp !== 4 && grid[r][e].c === col) e++; if (col >= 0 && e - c >= 3) { runs.push({ h: 1, r, c, len: e - c }); for (let k = c; k < e; k++) mark[r][k] |= 1; } c = e; } }
  for (let c = 0; c < N; c++) { let r = 0; while (r < N) { const col = grid[r][c] && grid[r][c].sp !== 4 ? grid[r][c].c : -1; let e = r + 1; while (e < N && col >= 0 && grid[e][c] && grid[e][c].sp !== 4 && grid[e][c].c === col) e++; if (col >= 0 && e - r >= 3) { runs.push({ h: 0, r, c, len: e - r }); for (let k = r; k < e; k++) mark[k][c] |= 2; } r = e; } }
  return { mark, runs };
}
function hasMove() {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue; if (grid[r][c].sp === 4 || grid[r2][c2].sp === 4) return [r, c, r2, c2];
    swap(r, c, r2, c2); const m = findMatches().runs.length; swap(r, c, r2, c2); if (m) return [r, c, r2, c2]; }
  return null;
}
function swap(r, c, r2, c2) { const t = grid[r][c]; grid[r][c] = grid[r2][c2]; grid[r2][c2] = t; }
function trySwap(r, c, r2, c2) {
  if (Math.abs(r - r2) + Math.abs(c - c2) !== 1) return; const a = grid[r][c], b = grid[r2][c2]; hint = null; hintT = 0;
  swap(r, c, r2, c2); swapA = { r, c, r2, c2, t: 0 };
  if (a.sp === 4 || b.sp === 4) { moves--; const other = a.sp === 4 ? b : a, rb = a.sp === 4 ? [r2, c2] : [r, c]; const clear = new Set();
    if (other.sp === 4) { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) clear.add(i * N + j); }
    else for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (grid[i][j].c === other.c) { clear.add(i * N + j); if (other.sp && other.sp < 4 && !grid[i][j].sp) grid[i][j].sp = other.sp; }
    clear.add(rb[0] * N + rb[1]); const rr = a.sp === 4 ? r2 : r; /* rainbow cell itself */ clear.add((a.sp === 4 ? r2 : r) * N + (a.sp === 4 ? c2 : c));
    PP.sfx('power'); PP.shake(4); chain = 0; doClear(clear, new Map()); return; }
  const m = findMatches();
  if (!m.runs.length) { swap(r, c, r2, c2); swapA.back = true; PP.sfx('tick'); return; }
  moves--; chain = 0; resolve(m, [r2, c2], [r, c]);
}
function resolve(m, pa, pb) {
  const clear = new Set(), makes = new Map();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (m.mark[r][c]) clear.add(r * N + c);
  for (const run of m.runs) { const cells = []; for (let k = 0; k < run.len; k++) cells.push(run.h ? [run.r, run.c + k] : [run.r + k, run.c]);
    let spot = cells.find(([a, b]) => pa && a === pa[0] && b === pa[1]) || cells.find(([a, b]) => pb && a === pb[0] && b === pb[1]) || cells[Math.floor(cells.length / 2)];
    const cross = cells.find(([a, b]) => m.mark[a][b] === 3);
    if (run.len >= 5) makes.set(spot[0] * N + spot[1], { sp: 4, c: grid[spot[0]][spot[1]].c });
    else if (cross && !makes.has(cross[0] * N + cross[1])) makes.set(cross[0] * N + cross[1], { sp: 3, c: grid[cross[0]][cross[1]].c });
    else if (run.len === 4 && !makes.has(spot[0] * N + spot[1])) makes.set(spot[0] * N + spot[1], { sp: run.h ? 2 : 1, c: grid[spot[0]][spot[1]].c }); }
  doClear(clear, makes);
}
function doClear(clear, makes) {
  /* expand specials */
  const queue = [...clear]; const seen = new Set(queue);
  while (queue.length) { const k = queue.pop(), r = Math.floor(k / N), c = k % N, cell = grid[r][c]; if (!cell || makes.has(k)) continue; const add = (i, j) => { if (i < 0 || j < 0 || i >= N || j >= N) return; const kk = i * N + j; if (!seen.has(kk)) { seen.add(kk); queue.push(kk); } };
    if (cell.sp === 1) { for (let j = 0; j < N; j++) add(r, j); fx.push({ t: .3, row: r }); } if (cell.sp === 2) { for (let i = 0; i < N; i++) add(i, c); fx.push({ t: .3, col: c }); }
    if (cell.sp === 3) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) add(r + i, c + j); fx.push({ t: .3, bomb: [r, c] }); PP.shake(3); } }
  chain++; let pts = 0;
  for (const k of seen) { const r = Math.floor(k / N), c = k % N, cell = grid[r][c]; if (!cell) continue; if (makes.has(k)) { const mk = makes.get(k); cell.sp = mk.sp; cell.c = mk.c; cell.s = 1.6; continue; }
    pts += 60; goal.want.forEach((w, i) => { if (cell.c === w.c && cell.sp !== 4) collected[i]++; }); if (goo[r][c]) { goo[r][c]--; pts += 40; }
    pops.push({ x: BX + c * TS, y: BY + r * TS, c: cell.c, t: .25 }); grid[r][c] = null; }
  pts *= chain; score += pts; const x = BX + N * TS / 2; if (chain > 1) PP.floatText('COMBO X' + chain, x, BY + 70, '#ffd23f');
  PP.sfx(chain > 2 ? 'power' : 'coin'); busy = .22; state = 'fall';
}
let pops = [], fx = [];
function gravity() {
  for (let c = 0; c < N; c++) { let w = N - 1; for (let r = N - 1; r >= 0; r--) if (grid[r][c]) { if (w !== r) { grid[w][c] = grid[r][c]; grid[r][c] = null; } w--; }
    let k = 0; for (let r = w; r >= 0; r--) { const cell = rndCell(); cell.y = -1 - k; k++; grid[r][c] = cell; } }
}
function settle() { const m = findMatches(); if (m.runs.length) { resolve(m); return; } chain = 0; state = 'play'; checkEnd(); if (state === 'play' && !hasMove()) { shuffle(); msg = 'NO MOVES - SHUFFLE!'; msgT = 1.2; } }
function shuffle() { const all = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) all.push(grid[r][c]); let tries = 0; do { PP.shuffle(all); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) grid[r][c] = all[r * N + c]; tries++; } while ((findMatches().runs.length || !hasMove()) && tries < 50); }
function goalDone() { if (goal.type === 'goo') return goo.every(row => row.every(v => !v)); if (goal.type === 'collect') return goal.want.every((w, i) => collected[i] >= w.n); return score >= goal.target; }
function starsFor() { const base = goal.type === 'score' ? goal.target : goal.target * .6; return score >= base * 2 ? 3 : score >= base * 1.4 ? 2 : 1; }
function checkEnd() {
  if (goalDone()) { score += moves * 120; const st = starsFor(); save.stars[level] = Math.max(save.stars[level] || 0, st); save.unlocked = Math.max(save.unlocked, Math.min(LEVELS, level + 2)); PP.save('jelly-jam', save); state = 'win'; winStars = st; PP.sfx('win'); return; }
  if (moves <= 0) { state = 'lose'; PP.sfx('lose'); }
}
let winStars = 0;
function cellAt(p) { const c = Math.floor((p.x - BX) / TS), r = Math.floor((p.y - BY) / TS); return r >= 0 && c >= 0 && r < N && c < N ? [r, c] : null; }
const MUS_G = PP.genSong('jelly-jam', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; pops.forEach(p => p.t -= dt); pops = pops.filter(p => p.t > 0); fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
  if (state === 'map') { for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i); if (i < save.unlocked && PP.tapped(x - 11, y - 11, 22, 22)) startLevel(i); } return; }
  if (state === 'win' || state === 'lose') { if (PP.tapped(110, 128, 46, 16)) state = 'map'; if (PP.tapped(164, 128, 46, 16) || PP.hit('Enter', 'Space')) startLevel(state === 'win' ? Math.min(LEVELS - 1, level + 1) : level); return; }
  if (PP.tapped(4, 180, 40, 14)) { state = 'map'; return; }
  /* animate cells falling */
  let moving = false; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const cell = grid[r][c]; if (!cell) continue; if (cell.y < r) { cell.vy = (cell.vy || 0) + dt * 40; cell.y = Math.min(r, cell.y + cell.vy * dt); moving = true; } else { cell.y = r; cell.vy = 0; } if (cell.s > 1) cell.s = Math.max(1, cell.s - dt * 3); }
  if (swapA) { swapA.t += dt * 7; if (swapA.t >= 1) { if (swapA.back) { swap(swapA.r, swapA.c, swapA.r2, swapA.c2); } swapA = null; } return; }
  if (state === 'fall') { busy -= dt; if (busy <= 0 && !pops.length) { gravity(); state = 'drop'; } return; }
  if (state === 'drop') { if (!moving) settle(); return; }
  if (moving) return;
  hintT += dt; if (hintT > 6 && !hint) hint = hasMove();
  const p = PP.ptr;
  if (p.hit) { const a = cellAt(p); if (a) { if (sel && Math.abs(sel[0] - a[0]) + Math.abs(sel[1] - a[1]) === 1) { trySwap(sel[0], sel[1], a[0], a[1]); sel = null; return; } sel = a; dragS = { r: a[0], c: a[1], x: p.x, y: p.y }; PP.sfx('click'); } else sel = null; }
  if (dragS && p.down) { const dx = p.x - dragS.x, dy = p.y - dragS.y; if (Math.abs(dx) > 9 || Math.abs(dy) > 9) { const [dr, dc] = Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0]; const r2 = dragS.r + dr, c2 = dragS.c + dc; if (r2 >= 0 && c2 >= 0 && r2 < N && c2 < N) trySwap(dragS.r, dragS.c, r2, c2); dragS = null; sel = null; } }
  if (!p.down) dragS = null;
}
function mapPos(i) { const row = Math.floor(i / 6), col = row % 2 ? 5 - i % 6 : i % 6; return [50 + col * 44, 50 + row * 27]; }
function drawCell(cell, x, y) {
  const im = cell.sp === 4 ? RAINBOW : IMG[cell.c]; const s = cell.s || 1;
  if (s !== 1) g.drawImage(im, x + 3.5 - (s - 1) * 7, y + 3.5 - (s - 1) * 7, 14 * s, 13 * s); else g.drawImage(im, Math.round(x + 3.5), Math.round(y + 4));
  if (cell.sp === 4) { const t = PP.time * 6; for (let i = 0; i < 6; i++) { g.fillStyle = JC[i][0]; g.fillRect(x + 4 + i * 2, y + 14, 2, 2); } g.fillStyle = JC[Math.floor(t) % 6][0]; g.fillRect(x + 9, y + 1, 3, 2); }
  if (cell.sp === 1) { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillRect(x + 4, y + 7 + i * 3, 13, 1); }
  if (cell.sp === 2) { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillRect(x + 6 + i * 3, y + 4, 1, 13); }
  if (cell.sp === 3) { g.strokeStyle = Math.sin(PP.time * 10) > 0 ? '#fff' : '#ffd23f'; g.lineWidth = 1; g.strokeRect(x + 2.5, y + 2.5, TS - 5, TS - 5); g.fillStyle = '#1e1e2e'; g.fillRect(x + 9, y + 1, 3, 3); g.fillStyle = '#ffd23f'; g.fillRect(x + 10, y, 1, 1); }
}
function draw() {
  g.fillStyle = '#5a3a7a'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a4a8a'; for (let i = 0; i < 40; i++) { const x = (i * 83) % W, y = (i * 47 + PP.time * 6) % H; g.fillRect(x, y, 2, 2); }
  if (state === 'map') {
    PP.text('JELLY JAM', W / 2, 6, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('PICK A LEVEL', W / 2, 27, { a: 'c', c: '#fff' });
    g.strokeStyle = '#ffffff44'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i), open = i < save.unlocked, st = save.stars[i] || 0; const t = levelDef(i).type;
      g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = !open ? '#6a5a7a' : t === 'goo' ? '#5ad06a' : t === 'collect' ? '#ff9a3a' : '#4a9ae0'; g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill();
      PP.text(open ? '' + (i + 1) : '-', x, y - 3, { a: 'c', c: '#fff', sh: '#1e1e2e' }); for (let s = 0; s < 3; s++) PP.rect(x - 6 + s * 5, y + 9, 3, 3, s < st ? '#ffd23f' : '#00000055');
      if (i === save.unlocked - 1) g.drawImage(IMG[0], x - 7 + Math.sin(PP.time * 4) * 2, y - 23); }
    PP.text('BLUE: SCORE   GREEN: GOO   ORANGE: COLLECT', W / 2, 190, { a: 'c', c: '#ffffffaa' }); return;
  }
  /* board */
  PP.box(BX - 4, BY - 4, N * TS + 8, N * TS + 8, '#2a1a3a', '#1e1e2e');
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const x = BX + c * TS, y = BY + r * TS; g.fillStyle = (r + c) % 2 ? '#3a2a4a' : '#44325a'; g.fillRect(x, y, TS, TS);
    if (goo[r][c]) { g.fillStyle = goo[r][c] > 1 ? '#c86ae0' : '#e09af0'; g.fillRect(x + 1, y + 1, TS - 2, TS - 2); g.fillStyle = '#ffffff55'; g.fillRect(x + 3, y + 3, 4, 2); } }
  g.save(); g.beginPath(); g.rect(BX, BY, N * TS, N * TS); g.clip();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const cell = grid[r][c]; if (!cell) continue; let x = BX + c * TS, y = BY + cell.y * TS;
    if (swapA) { const k = Math.min(1, swapA.t), e = swapA.back ? Math.sin(k * Math.PI) : 1 - k; if (r === swapA.r && c === swapA.c) { x += (swapA.c2 - swapA.c) * TS * e; y += (swapA.r2 - swapA.r) * TS * e; } else if (r === swapA.r2 && c === swapA.c2) { x += (swapA.c - swapA.c2) * TS * e; y += (swapA.r - swapA.r2) * TS * e; } }
    if (hint && Math.sin(PP.time * 8) > .3 && ((r === hint[0] && c === hint[1]) || (r === hint[2] && c === hint[3]))) y -= 2;
    drawCell(cell, x, y); }
  for (const p of pops) { const k = p.t / .25; g.globalAlpha = k; g.drawImage(IMG[p.c], p.x + 3.5 + (1 - k) * 7, p.y + 4 + (1 - k) * 6, 14 * k + .1, 13 * k + .1); g.globalAlpha = 1; if (k > .9) PP.burst(p.x + 10, p.y + 10, 3, [JC[p.c][0], JC[p.c][1]], 40, .35, 60); }
  for (const f of fx) { g.fillStyle = '#ffffffaa'; if (f.row !== undefined) g.fillRect(BX, BY + f.row * TS + 8, N * TS, 5); if (f.col !== undefined) g.fillRect(BX + f.col * TS + 8, BY, 5, N * TS); if (f.bomb) { g.beginPath(); g.arc(BX + f.bomb[1] * TS + 10, BY + f.bomb[0] * TS + 10, (1 - f.t / .3) * 34, 0, 7); g.fill(); } }
  g.restore();
  if (sel && state === 'play') { g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(BX + sel[1] * TS + .5, BY + sel[0] * TS + .5, TS - 1, TS - 1); }
  PP.drawParts();
  /* left panel */
  PP.box(4, 16, 66, 50, '#2a1a3a', '#1e1e2e'); PP.text('LEVEL', 37, 20, { a: 'c', c: '#ffffffaa' }); PP.text('' + (level + 1), 37, 30, { a: 'c', s: 2, c: '#fff' }); PP.text(moves + ' MOVES', 37, 50, { a: 'c', c: moves <= 3 ? '#ff8f8f' : '#ffd23f' });
  PP.box(4, 70, 66, 70, '#2a1a3a', '#1e1e2e'); PP.text('GOAL', 37, 74, { a: 'c', c: '#ffffffaa' });
  if (goal.type === 'score') { PP.text(PP.fmt(goal.target), 37, 90, { a: 'c', c: '#fff' }); PP.text('POINTS', 37, 100, { a: 'c', c: '#fff' }); }
  if (goal.type === 'goo') { const left = goo.reduce((a, row) => a + row.filter(v => v).length, 0); PP.rect(14, 86, 14, 14, '#e09af0'); PP.text('x ' + left, 34, 90, { c: '#fff' }); PP.text('GOO LEFT', 37, 108, { a: 'c', c: '#fff' }); }
  if (goal.type === 'collect') goal.want.forEach((w, i) => { g.drawImage(IMG[w.c], 12, 86 + i * 22); const left = Math.max(0, w.n - collected[i]); PP.text(left ? 'x ' + left : 'DONE', 32, 90 + i * 22, { c: left ? '#fff' : '#9fffb0' }); });
  PP.button('MAP', 4, 180, 40, 14);
  /* right panel */
  PP.box(250, 16, 66, 50, '#2a1a3a', '#1e1e2e'); PP.text('SCORE', 283, 20, { a: 'c', c: '#ffffffaa' }); PP.text(PP.fmt(score), 283, 32, { a: 'c', c: '#fff' });
  const base = goal.type === 'score' ? goal.target : goal.target * .6; const pr = Math.min(1, score / (base * 2)); PP.rect(256, 48, 54, 6, '#1e1e2e'); PP.rect(257, 49, 52 * pr, 4, '#ffd23f'); [.5, .7, 1].forEach(k => PP.rect(256 + 54 * k - 1, 46, 2, 10, '#fff'));
  PP.box(250, 70, 66, 70, '#2a1a3a', '#1e1e2e'); PP.text('TIPS', 283, 74, { a: 'c', c: '#ffffffaa' }); ['MATCH 4:', 'STRIPED', 'L OR T:', 'BOMB', 'MATCH 5:', 'RAINBOW'].forEach((t, i) => PP.text(t, 283, 86 + i * 8, { a: 'c', c: i % 2 ? '#ffd23f' : '#fff' }));
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(W / 2 - w / 2, 88, w, 14, '#1e1e2e', '#000'); PP.text(msg, W / 2, 92, { a: 'c', c: '#ffd23f' }); }
  if (state === 'win' || state === 'lose') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.box(90, 50, 140, 100, '#3a2a4a', '#ffd23f');
    PP.text(state === 'win' ? 'LEVEL CLEAR!' : 'OUT OF MOVES', W / 2, 58, { a: 'c', s: 2, c: state === 'win' ? '#ffd23f' : '#ff8f8f' });
    if (state === 'win') for (let s = 0; s < 3; s++) { const on = s < winStars; PP.text('*', 136 + s * 24, 82, { a: 'c', s: 3, c: on ? '#ffd23f' : '#5a4a6a' }); }
    PP.text('SCORE ' + PP.fmt(score), W / 2, 110, { a: 'c', c: '#fff' }); PP.button('MAP', 110, 128, 46, 16); PP.button(state === 'win' ? 'NEXT' : 'RETRY', 164, 128, 46, 16); }
}
PP.loop(update, draw);

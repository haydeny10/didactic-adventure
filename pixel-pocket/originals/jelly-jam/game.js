/* Jelly Jam - an original Pixel Pocket match-3 game */
const W = 320, H = 200;
const g = ART.start(W, H, '#5a3a7a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const N = 8, TS = 21, BX = 76, BY = 16;
const JC = [['#ff4a62', '#ffb0bc', '#b81a4a'], ['#ffc92b', '#fff4a8', '#d8841a'], ['#4ad864', '#c0ffb0', '#1a9a5a'], ['#3fa4ff', '#b8e8ff', '#2a5ae0'], ['#c06aff', '#ecc8ff', '#7a2ad0'], ['#ff8a2a', '#ffd8a0', '#d84a1a']];
const jlS = [(c, o, q) => { el(c, 28, 26, 23 - o, 21 - o, q); Q(c, 5 + o, 26, 46 - o * 2, 21 - o, q); el(c, 12, 46, 7 - o * .5, 6 - o, q); el(c, 28, 47, 8 - o * .5, 6 - o, q); el(c, 44, 46, 7 - o * .5, 6 - o, q); }, (c, o, q) => { tri(c, [[28, 1 + o * 1.5], [53 - o * 1.6, 40], [48 - o, 50 - o], [8 + o, 50 - o], [3 + o * 1.6, 40]], q); el(c, 11, 42, 9 - o, 9 - o, q); el(c, 45, 42, 9 - o, 9 - o, q); }, (c, o, q) => { tri(c, [[5 + o, 27], [7 + o, 2 + o * 1.6], [25 - o, 13]], q); tri(c, [[51 - o, 27], [49 - o, 2 + o * 1.6], [31 + o, 13]], q); el(c, 28, 31, 25 - o, 21 - o, q); }, (c, o, q) => { Q(c, 8 + o, 3 + o, 40 - o * 2, 48 - o * 2, q); Q(c, 3 + o, 8 + o, 50 - o * 2, 38 - o * 2, q); el(c, 10, 10, 7 - o, 7 - o, q); el(c, 46, 10, 7 - o, 7 - o, q); el(c, 10, 44, 7 - o, 7 - o, q); el(c, 46, 44, 7 - o, 7 - o, q); }, (c, o, q) => { for (let k = 0; k < 6; k++) el(c, 28 + Math.cos(k * 1.047 + .52) * 15, 27 + Math.sin(k * 1.047 + .52) * 15, 11 - o, 11 - o, q); el(c, 28, 27, 18, 18, q); }, (c, o, q) => { el(c, 28, 16, 15 - o, 14 - o, q); el(c, 28, 34, 25 - o, 18 - o, q); }];
const jlA = (i, r) => art('jj' + i + (r ? 'r' : ''), 57, 54, c => { const [a, l, d] = JC[i]; jlS[i](c, 0, K); jlS[i](c, 3, r ? '#fff' : d); c.save(); c.globalCompositeOperation = 'source-atop'; if (r) { const rb = ['#ff5a6a', '#ffb02a', '#ffe95a', '#5ae06a', '#4ab0ff', '#c87aff']; c.beginPath(); c.rect(3, 3, 51, 48); c.clip(); for (let x = -40; x < 57; x += 9) tri(c, [[x, 54], [x + 9, 54], [x + 39, 0], [x + 30, 0]], rb[((x + 45) / 9 | 0) % 6]); } c.restore(); if (!r) jlS[i](c, 5, a); if (r) { c.globalCompositeOperation = 'destination-over'; jlS[0](c, 0, K); c.globalCompositeOperation = 'source-over'; } const y = i === 1 ? 34 : i === 5 ? 32 : 28; el(c, i === 1 ? 26 : 18, i === 1 ? 18 : i === 5 ? 9 : 12, i === 1 ? 4 : 8, 4, r ? 'rgba(255,255,255,.8)' : l); el(c, 12, i === 1 ? 38 : 22, 2, 3, r ? '#fff' : l); for (const s of [-1, 1]) { el(c, 28 + s * 10, y, 6, 7, K); el(c, 28 + s * 10, y, 4, 5, '#ffffff'); el(c, 28 + s * 10 + 1, y + 1, 2, 3, K); el(c, 28 + s * 16, y + 9, 4, 2, 'rgba(255,255,255,.4)'); } el(c, 28, y + 10, 5, 4, K); el(c, 28, y + 11, 3, 2, '#ff8aa8'); Q(c, 23, y + 6, 10, 3, r ? '#ffffff00' : a); });
const IMG = JC.map((c, i) => jlA(i)), RAINBOW = jlA(0, 1);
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
function drawCell(cell, x, y) { const s = cell.s || 1, w9 = Math.sin(PP.time * 2.4 + (cell.id || 0) * 40) * .025, X = x + TS / 2, Y = y + TS / 2; if (cell.sp === 4) ART.glow(X, Y, 15, '#ffffff', .7); if (cell.sp === 3) ART.glow(X, Y, 15 + Math.sin(PP.time * 6) * 2, '#ffe27a', .9); ART.put(cell.sp === 4 ? RAINBOW : IMG[cell.c], X, Y + .4 - w9 * 8, .325 * s, { sx: 1 - w9, sy: 1 + w9, rot: cell.sp === 4 ? Math.sin(PP.time * 3) * .08 : 0 });
  if (cell.sp === 1 || cell.sp === 2) { const h = cell.sp === 1; for (const o of [-1, 1]) { const a = h ? X + o * 8 : X, b = h ? Y : Y + o * 8, P = z => h ? [[a - o * 2 * z, b - 4 * z], [a + o * 3 * z, b], [a - o * 2 * z, b + 4 * z]] : [[a - 4 * z, b - o * 2 * z], [a, b + o * 3 * z], [a + 4 * z, b - o * 2 * z]]; tri(g, P(1.35), K); tri(g, P(.8), '#ffffff'); } for (const o of [-6.4, 6.4]) h ? PP.rect(X - 7, Y + o - .6, 14, 1.4, 'rgba(255,255,255,.85)') : PP.rect(X + o - .6, Y - 7, 1.4, 14, 'rgba(255,255,255,.85)'); }
  if (cell.sp === 3) { ART.puff(X + 5.6, Y - 6, 4, K); ART.puff(X + 5.6, Y - 6, 3, '#4a5078'); ART.puff(X + 4.8, Y - 6.8, .9, '#fff'); ART.flame(X + 8.4, Y - 9, .28, PP.time); } }
const gooA = n => art('jjg' + n, 63, 63, c => { const [f, l, d] = n > 1 ? ['#b84ae8', '#e8a8ff', '#7a1ab0'] : ['#e08af4', '#ffd0ff', '#b04ad0']; Q(c, 2, 2, 59, 59, d); Q(c, 4, 4, 55, 53, f); el(c, 15, 12, 9, 5, l); el(c, 46, 48, 8, 4, l); el(c, 49, 14, 4, 4, l); el(c, 12, 46, 4, 3, l); });
function draw() {
  ART.pace(); still('jjbg', c => { ART.sky(c, 0, 0, 960, 600, '#7a3ac8', '#ff7ab8', 16); const L9 = (y, f, a, k) => { for (let x = 0; x < 960; x += 3) Q(c, x, y + Math.sin(x * k) * a + Math.sin(x * k * 2.3 + 1) * a * .4, 3, 600, f); }; L9(420, '#e85ab0', 26, .012); L9(470, '#ffa8d0', 18, .017); L9(530, '#ffd0e4', 14, .02); for (let k = 0; k < 26; k++) { const x = (k * 137) % 950, y = 440 + (k * 53) % 150; el(c, x, y, 5, 5, ['#ff5a7a', '#ffd23f', '#5ad8ff', '#8ae06a'][k % 4]); el(c, x - 1, y - 2, 2, 1, '#fff'); } for (const x of [40, 890, 830]) { line(c, x, 460, x, 380, '#ffffff', 9); el(c, x, 360, 30, 30, K); el(c, x, 360, 27, 27, '#ff5a8a'); for (let a = 0; a < 60; a++) el(c, x + Math.cos(a * .25) * a * .4, 360 + Math.sin(a * .25) * a * .4, 2, 2, '#ffffff'); } }); for (let i = 0; i < 22; i++) { const y = H + 8 - ((i * 47 + PP.time * (6 + i % 4)) % (H + 16)); ART.puff((i * 83) % W + Math.sin(PP.time + i) * 3, y, 1.4 + i % 3, 'rgba(255,255,255,.28)'); }
  if (state === 'map') {
    ART.title(['JELLY JAM'], 5, ['#ffd23f'], PP.time, 2.8);
    g.lineJoin = 'round'; for (const [q, w] of [[K, 8], ['#ffe0a8', 5.4]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.lineJoin = 'miter';
    for (let i = 0; i < LEVELS; i++) { const [x, y] = mapPos(i), open = i < save.unlocked, st = save.stars[i] || 0; const t = levelDef(i).type;
      { const q = !open ? '#7a7aa0' : t === 'goo' ? '#5ad86a' : t === 'collect' ? '#ffa03a' : '#4ab0ff'; ART.puff(x, y + 1.4, 11.4, K); ART.puff(x, y, 11.4, K); ART.puff(x, y, 10, q); ART.puff(x, y - 3, 6.4, ART.mix(q, '#ffffff', .4)); ART.puff(x, y + .6, 7.4, q); }
      if (open) PP.text('' + (i + 1), x, y - 4, { a: 'c', c: '#fff', sh: K }); else { PP.rect(x - 4, y - 2, 8, 6, K); PP.rect(x - 3, y - 1, 6, 4, '#ffd23f'); g.strokeStyle = K; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y - 2, 2.6, Math.PI, 0); g.stroke(); } for (let s = 0; s < 3; s++) if (open) ART.star(x - 7 + s * 7, y + 9, s < st, .3);
      if (i === save.unlocked - 1) ART.put(IMG[0], x, y - 17 - Math.abs(Math.sin(PP.time * 4)) * 4, .32); }
    PP.text('BLUE: SCORE   GREEN: GOO   ORANGE: COLLECT', W / 2, 189, { a: 'c', c: '#ffffff', sh: K }); return;
  }
  /* board */
  ART.panel(BX - 5, BY - 5, N * TS + 10, N * TS + 10, '#ffb84a'); PP.rect(BX - 2, BY - 2, N * TS + 4, N * TS + 4, K);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const x = BX + c * TS, y = BY + r * TS; PP.rect(x, y, TS, TS, (r + c) % 2 ? '#4a3a8c' : '#5646a0');
    if (goo[r][c]) { g.drawImage(gooA(goo[r][c]), x, y, TS, TS); } }
  g.save(); g.beginPath(); g.rect(BX, BY, N * TS, N * TS); g.clip();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const cell = grid[r][c]; if (!cell) continue; let x = BX + c * TS, y = BY + cell.y * TS;
    if (swapA) { const k = Math.min(1, swapA.t), e = swapA.back ? Math.sin(k * Math.PI) : 1 - k; if (r === swapA.r && c === swapA.c) { x += (swapA.c2 - swapA.c) * TS * e; y += (swapA.r2 - swapA.r) * TS * e; } else if (r === swapA.r2 && c === swapA.c2) { x += (swapA.c - swapA.c2) * TS * e; y += (swapA.r - swapA.r2) * TS * e; } }
    if (hint && Math.sin(PP.time * 8) > .3 && ((r === hint[0] && c === hint[1]) || (r === hint[2] && c === hint[3]))) y -= 2;
    drawCell(cell, x, y); }
  for (const p of pops) { const k = p.t / .25; g.globalAlpha = k; ART.put(IMG[p.c], p.x + TS / 2, p.y + TS / 2, .33 * (1.5 - k * .5), { a: k }); g.globalAlpha = k; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * k; g.beginPath(); g.arc(p.x + TS / 2, p.y + TS / 2, 5 + (1 - k) * 10, 0, 7); g.stroke(); g.globalAlpha = 1; if (k > .9) PP.burst(p.x + 10, p.y + 10, 3, [JC[p.c][0], JC[p.c][1]], 40, .35, 60); }
  for (const f of fx) { const w9 = 16 * f.t / .3; if (f.row !== undefined) { PP.rect(BX, BY + f.row * TS + 10.5 - w9 / 2, N * TS, w9, 'rgba(255,240,150,.7)'); PP.rect(BX, BY + f.row * TS + 10.5 - w9 / 5, N * TS, w9 / 2.5, '#fff'); } if (f.col !== undefined) { PP.rect(BX + f.col * TS + 10.5 - w9 / 2, BY, w9, N * TS, 'rgba(255,240,150,.7)'); PP.rect(BX + f.col * TS + 10.5 - w9 / 5, BY, w9 / 2.5, N * TS, '#fff'); } g.fillStyle = 'rgba(255,230,140,.7)'; if (f.bomb) { g.beginPath(); g.arc(BX + f.bomb[1] * TS + 10, BY + f.bomb[0] * TS + 10, (1 - f.t / .3) * 34, 0, 7); g.fill(); } }
  g.restore();
  if (sel && state === 'play') { g.strokeStyle = '#ffe95a'; g.lineWidth = 2; g.strokeRect(BX + sel[1] * TS + .5, BY + sel[0] * TS + .5, TS - 1, TS - 1); }
  PP.drawParts();
  /* left panel */
  ART.panel(4, 16, 66, 50, '#24285c'); PP.text('LEVEL', 37, 20, { a: 'c', c: '#ffffffaa' }); PP.text('' + (level + 1), 37, 30, { a: 'c', s: 2, c: '#fff' }); PP.text(moves + ' MOVES', 37, 50, { a: 'c', c: moves <= 3 ? '#ff8f8f' : '#ffd23f' });
  ART.panel(4, 70, 66, 70, '#24285c'); PP.text('GOAL', 37, 74, { a: 'c', c: '#ffffffaa' });
  if (goal.type === 'score') { PP.text(PP.fmt(goal.target), 37, 90, { a: 'c', c: '#fff' }); PP.text('POINTS', 37, 100, { a: 'c', c: '#fff' }); }
  if (goal.type === 'goo') { const left = goo.reduce((a, row) => a + row.filter(v => v).length, 0); g.drawImage(gooA(1), 12, 85, 17, 17); PP.text('x ' + left, 34, 90, { c: '#fff' }); PP.text('GOO LEFT', 37, 108, { a: 'c', c: '#fff' }); }
  if (goal.type === 'collect') goal.want.forEach((w, i) => { ART.put(IMG[w.c], 19, 93 + i * 22, .3); const left = Math.max(0, w.n - collected[i]); PP.text(left ? 'x ' + left : 'DONE', 32, 90 + i * 22, { c: left ? '#fff' : '#9fffb0' }); });
  PP.button('MAP', 4, 180, 40, 14);
  /* right panel */
  ART.panel(250, 16, 66, 50, '#24285c'); PP.text('SCORE', 283, 20, { a: 'c', c: '#ffffffaa' }); PP.text(PP.fmt(score), 283, 32, { a: 'c', c: '#fff' });
  const base = goal.type === 'score' ? goal.target : goal.target * .6; const pr = Math.min(1, score / (base * 2)); ART.bar(255, 47, 56, 8, pr, '#ffd23f'); [.5, .7, 1].forEach(k => ART.star(255 + 53 * k, 51, pr >= k, .34));
  ART.panel(250, 70, 66, 70, '#24285c'); PP.text('TIPS', 283, 74, { a: 'c', c: '#ffffffaa' }); ['MATCH 4:', 'STRIPED', 'L OR T:', 'BOMB', 'MATCH 5:', 'RAINBOW'].forEach((t, i) => PP.text(t, 283, 86 + i * 8, { a: 'c', c: i % 2 ? '#ffd23f' : '#fff' }));
  if (msgT > 0) { const w = PP.tw(msg) + 12; ART.panel(W / 2 - w / 2, 86, w, 18, '#24285c', '#ffd23f'); PP.text(msg, W / 2, 92, { a: 'c', c: '#ffd23f' }); }
  if (state === 'win' || state === 'lose') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(82, 48, 156, 104, '#24285c'); PP.rect(83, 49, 154, 22, state === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(state === 'win' ? 'LEVEL CLEAR!' : 'OUT OF MOVES', W / 2, 53, { a: 'c', s: 2, c: K });
    if (state === 'win') for (let s = 0; s < 3; s++) { const on = s < winStars; ART.star(136 + s * 24, 90, on, .9); }
    PP.text('SCORE ' + PP.fmt(score), W / 2, 110, { a: 'c', c: '#fff' }); PP.button('MAP', 110, 128, 46, 16); PP.button(state === 'win' ? 'NEXT' : 'RETRY', 164, 128, 46, 16); }
}
PP.loop(update, draw);

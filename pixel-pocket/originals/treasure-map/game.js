/* Treasure Map - an original Pixel Pocket game */
const W = 320, H = 200, TS = 14, GW = 14, GH = 11, BX = 8, BY = 22;
PP.screen(W, H, '#1a5a8a');
const g = PP.x, K = '#000';
let S = PP.load('treasure-map', { open: 1, stars: {}, gold: 0 });
const save = () => PP.save('treasure-map', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ISL = ['TURTLE ISLE', 'COCONUT KEY', 'PARROT POINT', 'MANGO BAY', 'CRAB COVE', 'SKULL ROCK', 'MISTY ATOLL', 'LAGOON LOOP', 'VOLCANO ISLE', 'SHIPWRECK REEF', 'SERPENT SANDS', 'GOLDEN ISLE'];
const TNAME = { s: 'THE BEACH', j: 'THE JUNGLE', m: 'THE MEADOW', h: 'THE HILLS' };
let state = 'menu', L = 0, grid, targets, round, dug, marks, cand, shovels, used, par, clue, ended, endT, sel = null, markMode = false, msg = '', msgT = 0, found = [], coins = 0, wave = 0, BOT = null;

function genIsland(i) {
  const r = rng(i * 9173 + 41);
  for (let tries = 0; tries < 50; tries++) {
    const ph = [r() * 6, r() * 6, r() * 6], cx = 6.5 + (r() - .5) * .6, cy = 5 + (r() - .5) * .6;
    grid = [];
    for (let y = 0; y < GH; y++) { const row = []; for (let x = 0; x < GW; x++) { const a = Math.atan2(y - cy, (x - cx) * .72), d = Math.hypot((x - cx) / 7, (y - cy) / 5.4); const n = Math.sin(a * 3 + ph[0]) * .12 + Math.sin(a * 5 + ph[1]) * .07; row.push(d + n < .95 ? 'L' : 'w'); } grid.push(row); }
    const isW = (x, y) => y < 0 || y >= GH || x < 0 || x >= GW || grid[y][x] === 'w';
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (grid[y][x] === 'L') {
      const coast = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isW(x + dx, y + dy));
      const n = Math.sin(x * .9 + ph[2]) + Math.cos(y * 1.1 + ph[0]) + Math.sin((x - y) * .5 + ph[1]);
      grid[y][x] = coast ? 's' : n > .8 ? 'h' : n < -.4 ? 'j' : 'm';
    }
    // features
    const land = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (grid[y][x] !== 'w') land.push([x, y]);
    if (i >= 3) { const [lx, ly] = land[Math.floor(r() * land.length)]; if (grid[ly][lx] !== 's') { grid[ly][lx] = 'l'; if (lx + 1 < GW && grid[ly][lx + 1] !== 'w' && grid[ly][lx + 1] !== 's') grid[ly][lx + 1] = 'l'; } }
    for (const [x, y] of land) { const t = grid[y][x], q = r(); if (t === 's' && q < .1) grid[y][x] = 'P'; else if (t === 'h' && q < .2) grid[y][x] = 'R'; else if (t === 'j' && q < .15) grid[y][x] = 'T'; }
    const dg = diggables(); if (dg.length >= 60 && dg.length <= 110) return;
  }
}
function canDig(t) { return 'sjmh'.includes(t); }
function diggables() { const o = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (canDig(grid[y][x])) o.push([x, y]); return o; }
const isDug = (x, y) => { const d = dug[y][x]; return !!d && (d.n < 0 || d.r === round); };
const md = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
function makeClue(t, r) {
  const opts = [], tt = grid[t[1]][t[0]];
  opts.push({ s: 'X MARKS A SPOT IN ' + TNAME[tt], f: c => grid[c[1]][c[0]] === tt });
  const half = (f, s) => opts.push({ s, f });
  if (t[1] < GH / 2) half(c => c[1] < GH / 2, 'IT LIES IN THE NORTH HALF'); else half(c => c[1] >= GH / 2, 'IT LIES IN THE SOUTH HALF');
  if (t[0] < GW / 2) half(c => c[0] < GW / 2, 'IT LIES IN THE WEST HALF'); else half(c => c[0] >= GW / 2, 'IT LIES IN THE EAST HALF');
  if (tt !== 's') opts.push({ s: 'IT IS NOT ON THE BEACH', f: c => grid[c[1]][c[0]] !== 's' });
  const nearPalm = c => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => (grid[c[1] + dy] || [])[c[0] + dx] === 'P' || (grid[c[1] + dy] || [])[c[0] + dx] === 'T');
  if (nearPalm(t)) opts.push({ s: 'IT IS BURIED BESIDE A TREE', f: nearPalm });
  const nearRock = c => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => (grid[c[1] + dy] || [])[c[0] + dx] === 'R');
  if (nearRock(t)) opts.push({ s: 'IT IS BURIED NEXT TO A ROCK', f: nearRock });
  // pick a clue that leaves a reasonable number of spots
  const all = diggables(); const scored = opts.map(o => ({ o, n: all.filter(o.f).length })).filter(z => z.n >= 6);
  return scored.length ? scored[Math.floor(r() * scored.length)].o : opts[0];
}
function candidates() {
  return diggables().filter(c => !isDug(c[0], c[1]) && clue.f(c) && readings().every(([p, d]) => md(p, c) === d));
}
function readings() { const o = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const d = dug[y][x]; if (d && d.r === round && d.n >= 0) o.push([[x, y], d.n]); } return o; }
function bestDig(C, pool) {
  if (C.length <= 1) return C[0];
  let best = null, bs = 1e9;
  for (const p of pool) { const grp = {}; for (const c of C) { const k = md(p, c); grp[k] = (grp[k] || 0) + 1; } let s = 0; const inC = C.some(c => c[0] === p[0] && c[1] === p[1]); for (const k in grp) s += grp[k] * grp[k]; if (inC) s -= 1 + (grp[0] || 0); s = s / C.length; if (s < bs - 1e-9) { bs = s; best = p; } }
  return best;
}
function simulate(i) {
  // greedy expected-elimination digger: sets the par
  let total = 0; const r = rng(i * 557 + 3);
  for (let q = 0; q < targets.length; q++) {
    round = q; clue = clues[q];
    let n = 0; const t = targets[q];
    while (n < 60) {
      const C = diggables().filter(c => !isDug(c[0], c[1]) && clue.f(c) && readings().every(([p, d]) => md(p, c) === d));
      const pool = diggables().filter(c => !isDug(c[0], c[1]));
      const p = bestDig(C, pool); n++;
      if (p[0] === t[0] && p[1] === t[1]) { dug[p[1]][p[0]] = { r: q, n: -1 }; break; }
      dug[p[1]][p[0]] = { r: q, n: md(p, t) };
    }
    total += n;
  }
  return total;
}
let clues = [];
function start(i) {
  L = i; genIsland(i);
  const r = rng(i * 31 + 17), all = diggables(), nT = i < 3 ? 1 : i < 7 ? 2 : 3;
  targets = []; while (targets.length < nT) { const c = all[Math.floor(r() * all.length)]; if (!targets.some(t => md(t, c) < 4)) targets.push(c); }
  clues = targets.map(t => makeClue(t, r));
  dug = grid.map(row => row.map(() => null));
  par = simulate(i);
  dug = grid.map(row => row.map(() => null)); marks = grid.map(row => row.map(() => 0));
  round = 0; clue = clues[0]; shovels = par + 4 * nT + 4; used = 0; ended = null; endT = 0; found = []; sel = null; coins = 0; markMode = false; PP.parts.length = 0;
  state = 'play'; msg = 'CHEST 1 OF ' + nT; msgT = 1.5;
}
function dig(x, y) {
  if (ended || !canDig(grid[y][x]) || isDug(x, y)) return;
  if (markMode) { marks[y][x] ^= 1; PP.sfx('tick'); return; }
  used++; shovels--; marks[y][x] = 0;
  const t = targets[round], cx = BX + x * TS + 7, cy = BY + y * TS + 7;
  PP.burst(cx, cy, 8, ['#c8a060', '#8a6a3a', '#e8d0a0'], 40, .5, 120);
  if (x === t[0] && y === t[1]) {
    dug[y][x] = { r: round, n: -1 }; found.push([x, y]); PP.sfx('win'); PP.burst(cx, cy, 30, ['#ffd23f', '#ffffff', '#ffb02a'], 90, 1, 80); PP.floatText('TREASURE!', cx, cy - 8, '#ffd23f'); PP.shake(3);
    round++;
    if (round >= targets.length) { win(); return; }
    clue = clues[round]; sel = null; msg = 'CHEST ' + (round + 1) + ' OF ' + targets.length; msgT = 1.5;
    for (let yy = 0; yy < GH; yy++) for (let xx = 0; xx < GW; xx++) marks[yy][xx] = 0;
  } else {
    const n = md([x, y], t); dug[y][x] = { r: round, n }; sel = [x, y];
    if ((x * 7 + y * 3 + L) % 9 === 0) { coins += 5; PP.floatText('+5 COINS', cx, cy - 6, '#ffd23f'); PP.sfx('coin'); } else PP.sfx(n <= 2 ? 'power' : 'pop');
  }
  if (shovels <= 0 && !ended) { ended = 'lose'; endT = 0; PP.sfx('lose'); }
}
function starsNow() { const n = targets.length; return used <= par + n ? 3 : used <= par + 2 * n + 2 ? 2 : 1; }
function win() { ended = 'win'; endT = 0; const st = starsNow(), k = 'l' + L; S.stars[k] = Math.max(S.stars[k] || 0, st); const gain = targets.length * 50 + shovels * 10 + coins; S.gold += gain; ended = 'win'; endGold = gain; S.open = Math.max(S.open, Math.min(ISL.length, L + 2)); save(); }
let endGold = 0;

PP.loop(update, render);
const MUS_G = PP.genSong('treasure-map', true);
function update(dt) { PP.playSong(MUS_G);
  wave += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  if (BOT) { const p = BOT(); if (p) dig(p[0], p[1]); return; }
  if (PP.ptr.hit) { const x = Math.floor((PP.ptr.x - BX) / TS), y = Math.floor((PP.ptr.y - BY) / TS); if (x >= 0 && y >= 0 && x < GW && y < GH) { const d = dug[y][x]; if (d && d.n >= 0 && d.r === round) sel = sel && sel[0] === x && sel[1] === y ? null : [x, y]; else dig(x, y); } }
  if (PP.hit('KeyM')) markMode = !markMode;
}
const CHEST = PP.sprite(['.bbbbbbbb.', 'bkyyyyyykb', 'bbbbbbbbbb', 'byyykkyyyb', 'bbbbyybbbb', 'bbbbbbbbbb', '.kkkkkkkk.'], { b: '#8a5a2a', y: '#ffd23f', k: '#4a2a10' }, 1);
const COL = { s: ['#f2dca0', '#e8d090'], j: ['#3a8a3a', '#348034'], m: ['#7ac85a', '#70be50'], h: ['#b89a6a', '#aa8c5e'], l: ['#3aa0e0', '#3a98d8'] };
function cell(x, y) {
  const X = BX + x * TS, Y = BY + y * TS, t = grid[y][x], h = (x * 7 + y * 11) % 4;
  if (t === 'w') return;
  const base = t === 'P' ? 's' : t === 'R' ? 'h' : t === 'T' ? 'j' : t;
  PP.rect(X, Y, TS, TS, COL[base][(x + y) % 2]);
  if (base === 's') PP.rect(X + 3 + h, Y + 4, 1, 1, '#d8c080');
  if (base === 'j') { PP.rect(X + 2 + h, Y + 3, 3, 2, '#2a6a2a'); PP.rect(X + 8 - h, Y + 8, 3, 2, '#4aa04a'); }
  if (base === 'm') { PP.rect(X + 3, Y + 6 + h, 1, 2, '#5aa848'); if (h === 2) PP.rect(X + 9, Y + 4, 2, 2, '#ffe05a'); }
  if (base === 'h') { PP.rect(X + 2, Y + 9, 6, 1, '#9a7a4a'); PP.rect(X + 6, Y + 4, 5, 1, '#c8aa7a'); }
  if (base === 'l' && (x + Math.floor(wave * 2)) % 3 === 0) PP.rect(X + 3, Y + 6, 5, 1, '#9ad8ff');
  if (t === 'P') { PP.rect(X + 6, Y + 4, 2, 9, '#8a6a3a'); PP.rect(X + 1, Y + 2, 12, 2, '#2a8a3a'); PP.rect(X + 3, Y + 1, 8, 1, '#3aa04a'); PP.rect(X + 1, Y + 4, 2, 2, '#2a8a3a'); PP.rect(X + 11, Y + 4, 2, 2, '#2a8a3a'); PP.rect(X + 6, Y + 4, 2, 2, '#6a4a2a'); }
  if (t === 'T') { g.fillStyle = '#1e5a24'; g.beginPath(); g.arc(X + 7, Y + 6, 6, 0, 7); g.fill(); PP.rect(X + 4, Y + 3, 3, 2, '#2e7a30'); PP.rect(X + 6, Y + 11, 2, 3, '#5a3a1a'); }
  if (t === 'R') { g.fillStyle = '#7a7a82'; g.beginPath(); g.ellipse(X + 7, Y + 8, 6, 5, 0, 0, 7); g.fill(); PP.rect(X + 4, Y + 5, 3, 2, '#a0a0a8'); }
  const d = dug[y][x];
  if (d) {
    PP.rect(X + 2, Y + 2, TS - 4, TS - 4, '#6a4a2a'); PP.rect(X + 3, Y + 3, TS - 6, TS - 6, '#4a3018');
    if (d.n < 0) g.drawImage(CHEST, X + 2, Y + 3);
    else { const cur = d.r === round && !ended; const c = !cur ? '#8a7a6a' : d.n <= 1 ? '#ff5a3a' : d.n <= 3 ? '#ffb02a' : d.n <= 6 ? '#ffe9a0' : '#9ad0ff'; PP.text(String(d.n), X + 7, Y + 4, { a: 'c', c }); }
  } else if (marks[y][x]) { PP.rect(X + 3, Y + 3, 2, 2, '#c03020'); PP.rect(X + 5, Y + 5, 4, 4, '#c03020'); PP.rect(X + 9, Y + 3, 2, 2, '#c03020'); PP.rect(X + 3, Y + 9, 2, 2, '#c03020'); PP.rect(X + 9, Y + 9, 2, 2, '#c03020'); }
}
function render() {
  if (state === 'menu') return renderMenu();
  // ocean
  PP.rect(0, 0, W, H, '#1a6aa0');
  for (let y = 16; y < H; y += 8) for (let x = (y / 8 % 2) * 12; x < 210; x += 24) PP.rect(x + Math.sin(wave + y) * 3, y, 6, 1, '#3a8ac0');
  // foam ring
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (grid[y][x] !== 'w') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || grid[ny][nx] === 'w') { const X = BX + x * TS, Y = BY + y * TS, o = Math.sin(wave * 2 + x + y) > 0 ? 2 : 1; PP.rect(dx > 0 ? X + TS : dx < 0 ? X - o : X, dy > 0 ? Y + TS : dy < 0 ? Y - o : Y, dx ? o : TS, dy ? o : TS, '#d8f0ff'); } }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) cell(x, y);
  // selected reading ring
  if (sel && !ended) { const d = dug[sel[1]][sel[0]]; if (d && d.n >= 0) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (md([x, y], sel) === d.n && grid[y][x] !== 'w') { g.strokeStyle = d.r === round ? '#ffffff' : '#a0a0a0'; g.lineWidth = 1; g.strokeRect(BX + x * TS + .5, BY + y * TS + .5, TS - 1, TS - 1); } }
  // hover
  const hx = Math.floor((PP.ptr.x - BX) / TS), hy = Math.floor((PP.ptr.y - BY) / TS);
  if (!ended && hx >= 0 && hy >= 0 && hx < GW && hy < GH && canDig(grid[hy][hx]) && !isDug(hx, hy)) { g.strokeStyle = markMode ? '#ff6a5a' : '#fff'; g.strokeRect(BX + hx * TS + .5, BY + hy * TS + .5, TS - 1, TS - 1); }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 16, '#3a2414'); PP.rect(0, 15, W, 1, '#1e120a');
  PP.text((L + 1) + '. ' + ISL[L], 4, 4, { c: '#ffe9b8' });
  PP.text('CHEST ' + Math.min(round + 1, targets.length) + '/' + targets.length, 150, 4, { c: '#ffd23f' });
  // panel (parchment)
  PP.box(212, 20, 104, 176, '#f0dca8', '#5a3a1a', '#fff4d0');
  PP.text('THE MAP SAYS', 264, 26, { a: 'c', c: '#7a4a2a' });
  PP.wrap(clue ? clue.s : '', 96).forEach((s, i) => PP.text(s, 264, 38 + i * 9, { a: 'c', c: '#3a2010' }));
  PP.rect(218, 70, 92, 1, '#c8a870');
  PP.text('SHOVELS', 264, 76, { a: 'c', c: '#7a4a2a' });
  for (let i = 0; i < Math.min(shovels, 24); i++) shovel(220 + (i % 12) * 7.5, 86 + Math.floor(i / 12) * 11);
  if (shovels > 24) PP.text('+' + (shovels - 24), 300, 108, { c: '#3a2010' });
  PP.text('DUG ' + used + ' / GOAL ' + (par + targets.length), 264, 112, { a: 'c', c: used <= par + targets.length ? '#3a6a2a' : '#8a3a2a' });
  PP.rect(218, 122, 92, 1, '#c8a870');
  ['NUMBERS = PACES', 'TO THE CHEST.', 'TAP TO SEE RING'].forEach((s, i) => PP.text(s, 264, 127 + i * 9, { a: 'c', c: '#6a4a2a' }));
  if (!ended) {
    if (PP.button(markMode ? 'MARKING: ON' : 'MARK SPOTS', 218, 160, 92, 14, { fill: markMode ? '#c04a3a' : '#8a6a3a' })) markMode = !markMode;
    if (PP.button('MAP', 218, 178, 44, 14, { fill: '#5a3a5a' })) state = 'menu';
    if (PP.button('RETRY', 266, 178, 44, 14, { fill: '#5a5a3a' })) start(L);
  }
  if (msgT > 0) PP.text(msg, 104, 92, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel();
}
function shovel(x, y) { PP.rect(x + 2, y, 1, 6, '#8a5a2a'); PP.rect(x + 1, y + 6, 3, 3, '#9aa0a8'); PP.rect(x + 1, y, 3, 1, '#8a5a2a'); }
function endPanel() {
  if (endT < .7) return;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  PP.box(70, 40, 180, 120, '#f0dca8', '#5a3a1a', '#fff4d0');
  const w = ended === 'win';
  PP.text(w ? 'ALL TREASURE FOUND!' : 'OUT OF SHOVELS', 160, 50, { a: 'c', s: 1.5, c: w ? '#8a5a1a' : '#8a2a1a' });
  if (w) { const st = starsNow(); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#e8a020' : '#c8b088' }); PP.text('+' + endGold + ' GOLD', 160, 88, { a: 'c', c: '#8a5a1a' }); }
  else { targets.slice(round).forEach(t => { dug[t[1]][t[0]] = { r: -1, n: -1 }; }); PP.text('THE CHEST WAS REVEALED', 160, 78, { a: 'c', c: '#3a2010' }); }
  PP.text('DUG ' + used + '  (3 STARS AT ' + (par + targets.length) + ')', 160, 100, { a: 'c', c: '#3a2010' });
  const nx = w && L < ISL.length - 1;
  if (nx && PP.button('NEXT ISLAND', 82, 114, 76, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 82, 114, nx ? 76 : 156, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('MAP', 110, 136, 100, 16, { fill: '#5a3a5a' })) state = 'menu';
}
function renderMenu() {
  PP.rect(0, 0, W, H, '#1a6aa0'); for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 12; x < W; x += 24) PP.rect(x + Math.sin(wave + y) * 3, y, 6, 1, '#3a8ac0');
  PP.box(10, 4, 300, 192, '#f0dca8', '#5a3a1a', '#fff4d0');
  PP.text('TREASURE MAP', W / 2, 10, { a: 'c', s: 2, c: '#7a3a1a' });
  PP.text(S.gold + ' GOLD', W / 2, 28, { a: 'c', c: '#a06a10' });
  // dotted route between islands
  const pos = ISL.map((_, i) => { const r = Math.floor(i / 4), c = r % 2 ? 3 - i % 4 : i % 4; return [52 + c * 72, 52 + r * 48]; });
  for (let i = 0; i < pos.length - 1; i++) { const [a, b] = [pos[i], pos[i + 1]]; for (let t = .15; t < .85; t += .1) PP.rect(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 2, 2, i + 1 < S.open ? '#a03a2a' : '#c8b088'); }
  ISL.forEach((n, i) => {
    const [x, y] = pos[i], op = i < S.open, st = S.stars['l' + i] || 0;
    g.fillStyle = op ? '#e8c878' : '#d8c8a0'; g.beginPath(); g.ellipse(x, y, 16, 10, 0, 0, 7); g.fill();
    g.fillStyle = op ? '#5aa048' : '#c0b090'; g.beginPath(); g.ellipse(x, y - 1, 10, 6, 0, 0, 7); g.fill();
    if (op && !st) { PP.rect(x - 3, y - 3, 2, 2, '#c03020'); PP.rect(x - 1, y - 1, 2, 2, '#c03020'); PP.rect(x + 1, y - 3, 2, 2, '#c03020'); PP.rect(x - 3, y + 1, 2, 2, '#c03020'); PP.rect(x + 1, y + 1, 2, 2, '#c03020'); }
    if (st) g.drawImage(CHEST, x - 5, y - 4);
    (op ? PP.wrap(n, 60) : ['???']).forEach((q, j) => PP.text(q, x, y + 12 + j * 8, { a: 'c', c: op ? '#3a2010' : '#a89878' }));
    if (op) for (let k = 0; k < 3; k++) PP.text('★', x - 8 + k * 8, y + 29, { a: 'c', c: k < st ? '#e8a020' : '#d0bc90' });
    if (op && PP.tapped(x - 20, y - 12, 40, 40)) { PP.sfx('click'); start(i); }
  });
}

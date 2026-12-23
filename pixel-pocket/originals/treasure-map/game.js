/* Treasure Map - an original Pixel Pocket game */
const W = 320, H = 200, TS = 14, GW = 14, GH = 11, BX = 8, BY = 22;
const g = ART.start(W, H, '#1a6aa0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
const chA = op => art('tch' + (op ? 1 : 0), 66, 60, c => { if (op) { Q(c, 3, 2, 60, 22, K); Q(c, 7, 6, 52, 14, '#7a4028'); for (const [x, q] of [[14, '#ffe95a'], [24, '#fff4a0'], [34, '#ffc92a'], [44, '#ffe95a'], [52, '#ffc92a']]) { el(c, x, 25, 8, 8, K); el(c, x, 25, 6, 6, q); } el(c, 30, 19, 6, 6, '#ff5a7a'); } else { Q(c, 3, 10, 60, 24, K); Q(c, 7, 6, 52, 8, K); Q(c, 7, 13, 52, 18, '#d8844a'); Q(c, 9, 10, 48, 6, '#ffc890'); } Q(c, 3, 28, 60, 30, K); Q(c, 7, 32, 52, 22, '#b8683a'); Q(c, 7, 32, 52, 5, '#e89a5a'); for (const x of [10, 47]) { Q(c, x, op ? 32 : 11, 9, op ? 22 : 43, '#ffc92a'); Q(c, x, op ? 32 : 11, 3, op ? 22 : 43, '#fff0a0'); } Q(c, 26, 28, 14, 16, K); Q(c, 28, 30, 10, 12, '#ffe95a'); Q(c, 32, 34, 3, 6, K); });
const shoA = () => art('sho', 24, 36, c => { line(c, 12, 2, 12, 20, K, 7); line(c, 12, 3, 12, 20, '#d8904a', 3); Q(c, 6, 0, 12, 6, K); Q(c, 8, 1, 8, 3, '#ff7a5a'); tri(c, [[3, 17], [21, 17], [20, 28], [12, 35], [4, 28]], K); tri(c, [[6, 20], [18, 20], [17, 27], [12, 31], [7, 27]], '#c8d4f4'); tri(c, [[6, 20], [11, 20], [11, 30], [7, 27]], '#ffffff'); });
const feaA = t => art('fe' + t, 48, 54, c => { if (t === 'P') { c.lineCap = 'round'; for (const [q, w] of [[K, 10], ['#c8844a', 5]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(22, 49); c.quadraticCurveTo(20, 32, 25, 18); c.stroke(); } c.lineCap = 'butt'; for (const [q, w, o] of [[K, 11, 0], ['#2fa84a', 6, 0], ['#8ae05a', 2, -1.5]]) for (const [x, y] of [[4, 24], [44, 26], [8, 8], [42, 8], [26, 2]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(25, 18 + o); c.quadraticCurveTo((25 + x) / 2, Math.min(14, y - 2) + o, x, y + o); c.stroke(); } el(c, 22, 21, 4, 4, K); el(c, 22, 21, 2.6, 2.6, '#d8844a'); el(c, 29, 21, 4, 4, K); el(c, 29, 21, 2.6, 2.6, '#d8844a'); }
  if (t === 'T') { Q(c, 19, 34, 11, 17, K); Q(c, 21, 34, 7, 15, '#a8602c'); for (const [o, q] of [[3, K], [0, '#2f9a4a']]) for (const [x, y, r] of [[15, 27, 12], [33, 27, 12], [24, 16, 14]]) el(c, x, y, r + o, r + o, q); for (const [x, y, r] of [[13, 23, 6], [22, 11, 8], [32, 23, 5]]) el(c, x, y, r, r * .8, '#7ae06a'); }
  if (t === 'R') { tri(c, [[2, 44], [6, 24], [18, 12], [34, 14], [45, 30], [46, 44], [38, 50], [8, 50]], K); tri(c, [[6, 42], [10, 26], [20, 16], [32, 18], [41, 31], [42, 42], [36, 46], [10, 46]], '#9aa0c4'); tri(c, [[6, 42], [10, 26], [20, 16], [32, 18], [22, 27], [16, 40]], '#e0e6ff'); tri(c, [[41, 31], [42, 42], [36, 46], [18, 46], [30, 40]], '#6a6e9a'); } });
const bigSea = c => { ART.sky(c, 0, 0, 960, 600, '#3ab8f0', '#1a5ac8', 10); for (let k = 0; k < 90; k++) { const x = (k * 197) % 960, y = (k * 83) % 600; Q(c, x, y, 26, 3, 'rgba(255,255,255,.28)'); Q(c, x + 9, y + 6, 14, 2, 'rgba(255,255,255,.18)'); } };
const COL = { s: ['#ffe8a4', '#ffdf90'], j: ['#3fa84a', '#389c44'], m: ['#8ae05a', '#7ed84e'], h: ['#d8a868', '#cc9c5c'], l: ['#4ac8ff', '#44c0f8'] };
const baseT = t => t === 'P' ? 's' : t === 'R' ? 'h' : t === 'T' ? 'j' : t;
function island() { still('is' + L, c => { bigSea(c); const T3 = 42, at = (x, y) => (grid[y] && grid[y][x]) || 'w', each = fn => { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (grid[y][x] !== 'w') fn(BX * 3 + x * T3, BY * 3 + y * T3, x, y); };
  each((X, Y) => Q(c, X - 18, Y - 15, T3 + 36, T3 + 39, '#5ad0ff')); each((X, Y) => Q(c, X - 11, Y - 9, T3 + 22, T3 + 27, '#a8f0ff')); each((X, Y) => Q(c, X - 3, Y - 3, T3 + 6, T3 + 15, K)); each((X, Y) => Q(c, X, Y, T3, T3 + 9, '#e0a860'));
  each((X, Y, x, y) => { const b = baseT(at(x, y)), q = COL[b][(x + y) % 2], Z = ART.rnd(x * 31 + y * 17 + 5), d = ART.mix(q, '#402050', .18), h = ART.mix(q, '#ffffff', .4); Q(c, X, Y, T3, T3, q); for (let k = 0; k < 4; k++) { const a = X + 4 + Z() * 32, e = Y + 5 + Z() * 32; if (b === 'j' || b === 'm') { line(c, a, e, a - 2, e - 6, d, 2); line(c, a + 3, e, a + 5, e - 6, h, 2); } else if (b === 'h') { Q(c, a - 2, e, 9, 3, d); Q(c, a - 2, e - 2, 9, 2, h); } else if (b === 'l') Q(c, a - 3, e, 12, 2, '#c8f4ff'); else Q(c, a, e, 3, 2, d); } if (b === 'm' && Z() < .35) { const a = X + 12 + Z() * 18, e = Y + 12 + Z() * 18, p = Z() < .5 ? '#ffffff' : '#ff8ab8'; for (const [i, j] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) el(c, a + i, e + j, 3, 3, p); el(c, a, e, 2.6, 2.6, '#ffd23f'); }
    for (const [dx, dy, a, e, w, ht] of [[0, -1, 0, 0, T3, 4], [-1, 0, 0, 0, 4, T3]]) { const o = baseT(at(x + dx, y + dy)); if (o !== b && o !== 'w') Q(c, X + a, Y + e, w, ht, b === 'l' ? 'rgba(20,40,120,.4)' : 'rgba(40,20,60,.18)'); } }); }); }
function cell(x, y) {
  const X = BX + x * TS, Y = BY + y * TS, t = grid[y][x]; if (t === 'w') return;
  if (t === 'l' && (x + Math.floor(wave * 2)) % 3 === 0) PP.rect(X + 3, Y + 6, 6, 1, '#ffffff');
  if ('PTR'.includes(t)) { ART.shade(X + 7, Y + 12.6, 5.5, 1.6, .3); g.drawImage(feaA(t), X - 1, Y - 4, 16, 18); }
  const d = dug[y][x];
  if (d) {
    ART.puff(X + 7, Y + 7.4, 6.8, '#a87040'); ART.puff(X + 7, Y + 7.6, 5.8, '#5a3428'); ART.puff(X + 7, Y + 8.4, 4.8, '#6e4232');
    if (d.n < 0) { ART.glow(X + 7, Y + 6, 13, '#ffe95a', .7); g.drawImage(chA(d.r >= 0), X - .5, Y - .5, 15, 13.6); }
    else { const cur = d.r === round && !ended; const c = !cur ? '#b8a090' : d.n <= 1 ? '#ff8a5a' : d.n <= 3 ? '#ffc03a' : d.n <= 6 ? '#fff4b0' : '#b0e4ff'; PP.text(String(d.n), X + 7.5, Y + 4, { a: 'c', c, sh: K }); }
  } else if (marks[y][x]) { line(g, X + 3, Y + 3, X + 11, Y + 11, K, 4); line(g, X + 11, Y + 3, X + 3, Y + 11, K, 4); line(g, X + 3.4, Y + 3.4, X + 10.6, Y + 10.6, '#ff4a4a', 2.2); line(g, X + 10.6, Y + 3.4, X + 3.4, Y + 10.6, '#ff4a4a', 2.2); }
}
function render() { ART.pace();
  if (state === 'menu') return renderMenu();
  // ocean
  island(); for (let k = 0; k < 9; k++) { const x = (k * 83 + wave * 5) % 210, y = 24 + (k * 47) % 166, gx = Math.floor((x - BX) / TS), gy = Math.floor((y - BY) / TS); if (!(grid[gy] && grid[gy][gx] && grid[gy][gx] !== 'w')) { g.globalAlpha = .5 + Math.sin(wave * 2 + k) * .4; PP.rect(x, y, 7, 1, '#ffffff'); g.globalAlpha = 1; } }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) cell(x, y);
  // selected reading ring
  if (sel && !ended) { const d = dug[sel[1]][sel[0]]; if (d && d.n >= 0) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (md([x, y], sel) === d.n && grid[y][x] !== 'w') { PP.rect(BX + x * TS, BY + y * TS, TS, TS, 'rgba(255,255,255,' + (.2 + Math.sin(wave * 4) * .08) + ')'); g.lineWidth = 1; g.strokeStyle = d.r === round ? '#ffffff' : '#b0b0c8'; g.strokeRect(BX + x * TS + .5, BY + y * TS + .5, TS - 1, TS - 1); } }
  // hover
  const hx = Math.floor((PP.ptr.x - BX) / TS), hy = Math.floor((PP.ptr.y - BY) / TS);
  if (!ended && hx >= 0 && hy >= 0 && hx < GW && hy < GH && canDig(grid[hy][hx]) && !isDug(hx, hy)) { g.strokeStyle = markMode ? '#ff6a5a' : '#fff'; g.strokeRect(BX + hx * TS + .5, BY + hy * TS + .5, TS - 1, TS - 1); }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 16, K); PP.rect(0, 0, W, 15, '#24285c'); PP.rect(0, 0, W, 1.4, '#7a8ad8');
  PP.text((L + 1) + '. ' + ISL[L], 4, 4, { c: '#ffe9b8' });
  PP.text('CHEST ' + Math.min(round + 1, targets.length) + '/' + targets.length, 150, 4, { c: '#ffd23f' });
  // panel (parchment)
  ART.panel(212, 20, 104, 176, '#fff0c4', '#8a4a2a'); for (const [x, y] of [[216, 24], [309, 24], [216, 189], [309, 189]]) PP.rect(x, y, 3, 3, '#e8b870');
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
    if (PP.button(markMode ? 'MARKING: ON' : 'MARK SPOTS', 218, 160, 92, 14, { fill: markMode ? '#ff9a7a' : '#ffc27a' })) markMode = !markMode;
    if (PP.button('MAP', 218, 178, 44, 14, { fill: '#c8a4ff' })) state = 'menu';
    if (PP.button('RETRY', 266, 178, 44, 14, { fill: '#ffd23f' })) start(L);
  }
  if (msgT > 0) PP.text(msg, 104, 92, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel();
}
function shovel(x, y) { g.drawImage(shoA(), x - 1, y - 1, 8, 12); }
function endPanel() {
  if (endT < .7) return;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)');
  ART.panel(70, 40, 180, 120, '#fff0c4', '#8a4a2a');
  const w = ended === 'win';
  PP.rect(72, 42, 176, 19, w ? '#8ae06a' : '#ffb0a0'); PP.text(w ? 'ALL TREASURE FOUND!' : 'OUT OF SHOVELS', 160, 47, { a: 'c', s: 1.5, c: K });
  if (w) { const st = starsNow(); for (let i = 0; i < 3; i++) ART.star(136 + i * 24, 75, i < st, 1); PP.text('+' + endGold + ' GOLD', 160, 88, { a: 'c', c: '#8a5a1a' }); }
  else { targets.slice(round).forEach(t => { dug[t[1]][t[0]] = { r: -1, n: -1 }; }); PP.text('THE CHEST WAS REVEALED', 160, 78, { a: 'c', c: '#3a2010' }); }
  PP.text('DUG ' + used + '  (3 STARS AT ' + (par + targets.length) + ')', 160, 100, { a: 'c', c: '#3a2010' });
  const nx = w && L < ISL.length - 1;
  if (nx && PP.button('NEXT ISLAND', 82, 114, 76, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 82, 114, nx ? 76 : 156, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('MAP', 110, 136, 100, 16, { fill: '#c8a4ff' })) state = 'menu';
}
function renderMenu() {
  ART.pace(); still('tmm', c => { bigSea(c); Q(c, 27, 9, 906, 582, K); Q(c, 32, 14, 896, 572, '#c87a3a'); Q(c, 32, 14, 896, 5, '#ffc88a'); Q(c, 42, 24, 876, 552, K); ART.sky(c, 45, 27, 870, 546, '#fff4d0', '#f8dc9c', 8); for (let k = 0; k < 40; k++) el(c, 60 + (k * 211) % 840, 40 + (k * 97) % 520, 3 + k % 5 * 3, 2 + k % 3 * 2, 'rgba(200,140,70,.13)'); for (const x of [340, 640]) Q(c, x, 27, 3, 546, 'rgba(160,100,50,.16)'); c.strokeStyle = 'rgba(160,90,50,.35)'; c.lineWidth = 3; for (const [x, y] of [[840, 66]]) { c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke(); tri(c, [[x, y - 34], [x + 7, y], [x - 7, y]], 'rgba(200,60,50,.75)'); tri(c, [[x, y + 34], [x + 7, y], [x - 7, y]], 'rgba(160,90,50,.5)'); } });
  PP.text('TREASURE MAP', W / 2, 12, { a: 'c', s: 2, c: '#c8443a', sh: '#ffffff' });
  PP.text(S.gold + ' GOLD', W / 2, 30.4, { a: 'c', c: '#a06a10' });
  // dotted route between islands
  const pos = ISL.map((_, i) => { const r = Math.floor(i / 4), c = r % 2 ? 3 - i % 4 : i % 4; return [52 + c * 72, 52 + r * 48]; });
  for (let i = 0; i < pos.length - 1; i++) { const [a, b] = [pos[i], pos[i + 1]]; for (let t = .15; t < .85; t += .1) PP.rect(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 2, 2, i + 1 < S.open ? '#a03a2a' : '#c8b088'); }
  ISL.forEach((n, i) => {
    const [x, y] = pos[i], op = i < S.open, st = S.stars['l' + i] || 0;
    ART.put(art('mi' + (op ? 1 + i % 4 : 0), 108, 84, c => { const o = op, tp = i % 4; el(c, 54, 56, 52, 26, o ? '#6ad4ff' : 'rgba(180,150,100,.25)'); el(c, 54, 54, 45, 22, o ? K : '#b8a070'); el(c, 54, 52, 42, 19, o ? '#ffe49a' : '#e8d4a0'); el(c, 54, 48, 32, 14, o ? ['#8ae05a', '#5ac85a', '#a8e05a', '#6ad878'][tp] : '#d4c08c'); if (o) { el(c, 46, 45, 16, 6, 'rgba(255,255,255,.3)'); c.drawImage(feaA('PTRP'[tp]), 62, 2, 44, 49); c.drawImage(feaA('RPPT'[tp]), 6, 16, 32, 36); } }), x, y - 5, .3334);
    if (op && !st) { line(g, x - 5, y - 6, x + 5, y + 2, K, 4); line(g, x + 5, y - 6, x - 5, y + 2, K, 4); line(g, x - 4.6, y - 5.6, x + 4.6, y + 1.6, '#ff4a4a', 2.2); line(g, x + 4.6, y - 5.6, x - 4.6, y + 1.6, '#ff4a4a', 2.2); }
    if (st) g.drawImage(chA(1), x - 8, y - 9 + Math.sin(wave * 2 + i) * .8, 16, 14.5);
    (op ? PP.wrap(n, 60) : ['???']).forEach((q, j) => PP.text(q, x, y + 12 + j * 8, { a: 'c', c: op ? '#3a2010' : '#a89878' }));
    if (op) for (let k = 0; k < 3; k++) ART.star(x - 8 + k * 8, y + 32, k < st, .42);
    if (op && PP.tapped(x - 20, y - 12, 40, 40)) { PP.sfx('click'); start(i); }
  });
}

/* Gear Works - an original Pixel Pocket game */
const W = 320, H = 200, CS = 20;
const g = ART.start(W, H, '#3a3070'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);

const NL = 40;
let S = PP.load('gear-works', { open: 1, stars: {} });
const save = () => PP.save('gear-works', S);
/* ---- gear sprites (pixel-perfect, prerendered rotations) ---- */
const TEETH = 8, SH = { gear: 'gear', motor: 'motor', target: 'target', done: 'done', glass: 'glass', chain: 'chain', jam: 'jam' };
const GQ = { gear: ['#ffffff', '#b0b8e8', '#6a72b0'], motor: ['#fff4a8', '#ffc92a', '#d8842a'], target: ['#c8ffb8', '#4ad86a', '#1e9a4a'], done: ['#ffffff', '#8affd0', '#2ac898'], glass: ['#ffffff', '#a8ecff', '#5ab8e8'], chain: ['#ffd8a8', '#ff8a3a', '#c0541e'], jam: ['#ffc0b0', '#ff5a4a', '#b0202a'] };
const gearA = k => art('gr' + k, 78, 78, c => { const [a, b, d] = GQ[k], T9 = (R, r, w, q) => { c.fillStyle = q; c.beginPath(); for (let i = 0; i < TEETH; i++) { const m = i * Math.PI * 2 / TEETH; for (const [an, rr] of [[-.27 - w, r], [-.17 - w, R], [.17 + w, R], [.27 + w, r]]) c.lineTo(39 + Math.cos(m + an) * rr, 39 + Math.sin(m + an) * rr); } c.fill(); }; if (k === 'glass') c.globalAlpha = .92; T9(38, 29, .05, K); T9(34.5, 26, 0, b); el(c, 39, 39, 27, 27, b); c.strokeStyle = a; c.lineWidth = 3; c.beginPath(); c.arc(39, 39, 24, 0, 7); c.stroke(); el(c, 39, 39, 18.5, 18.5, d); el(c, 39, 39, 16, 16, b); for (let i = 0; i < 4; i++) { const m = i * 1.571 + .785; el(c, 39 + Math.cos(m) * 11, 39 + Math.sin(m) * 11, 3.4, 3.4, d); } el(c, 39, 39, 8, 8, K); el(c, 39, 39, 5, 5, a); c.globalAlpha = 1; });
const gshA = () => art('gsh', 78, 78, c => { el(c, 39, 39, 34, 34, 'rgba(255,255,255,.0)'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(39, 39, 22, 3.4, 4.6); c.stroke(); });
/* ---- level generation ---- */
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function chainAt(chains, x, y) { for (const c of chains) { if (c[0] === x && c[1] === y) return [c[2], c[3]]; if (c[2] === x && c[3] === y) return [c[0], c[1]]; } return null; }
function makeLevel(L) {
  for (let tries = 0; tries < 600; tries++) {
    const r = rng(L * 7919 + tries * 104729), ri = n => Math.floor(r() * n);
    const w = Math.min(9, 5 + Math.floor(L / 6)), h = Math.min(7, 4 + Math.floor(L / 7)), nt = 1 + (L > 7 ? 1 : 0) + (L > 21 ? 1 : 0), ng = L > 4 ? Math.min(4, Math.floor((L - 3) / 7) + 1) : 0, nc = L >= 6 ? (L >= 28 ? 3 : L >= 16 ? 2 : 1) : 0;
    const grid = Array.from({ length: h }, () => new Array(w).fill('.')), free = () => { for (let k = 0; k < 200; k++) { const x = ri(w), y = ri(h); if (grid[y][x] === '.') return [x, y]; } return null; };
    const [mx, my] = free(); grid[my][mx] = 'M'; const targets = [], chains = [];
    for (let t = 0; t < nt; t++) { let p, k = 0; do { p = free(); k++; } while (p && (Math.abs(p[0] - mx) + Math.abs(p[1] - my) < 3 + Math.floor(L / 12) || targets.some(q => Math.abs(q.x - p[0]) + Math.abs(q.y - p[1]) < 2)) && k < 100); if (!p || k >= 100) break; grid[p[1]][p[0]] = 'T'; targets.push({ x: p[0], y: p[1] }); }
    if (targets.length < nt) continue;
    for (let c = 0; c < nc; c++) { const a = free(); if (!a) break; grid[a[1]][a[0]] = 'C'; let b2, k = 0; do { b2 = free(); k++; } while (b2 && Math.abs(b2[0] - a[0]) + Math.abs(b2[1] - a[1]) < 3 && k < 100); if (!b2 || k >= 100) break; grid[b2[1]][b2[0]] = 'C'; chains.push([a[0], a[1], b2[0], b2[1]]); }
    if (chains.length < nc) continue;
    const isFixed = c => c === 'M' || c === 'T' || c === 'C';
    for (let i = 0; i < ng; i++) { for (let k = 0; k < 60; k++) { const p = free(); if (!p) break; if (NB.some(([dx, dy]) => { const c = (grid[p[1] + dy] || [])[p[0] + dx]; return c && isFixed(c); })) continue; grid[p[1]][p[0]] = 'G'; break; } }
    const dens = .1 + Math.min(.14, L * .004); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (grid[y][x] === '.' && r() < dens) grid[y][x] = '#';
    const dirs = targets.map(() => L <= 3 ? 0 : (r() < .5 ? 1 : -1));
    /* solve: connect targets one by one with cheapest parity-correct route */
    const test = grid.map(q => q.slice()); let total = 0, fail = false, usedChain = false;
    const order = targets.map((t, i) => i).sort(() => r() - .5);
    for (const i of order) { const t = targets[i], want = dirs[i]; const sim = simulate(test, w, h, chains); if (sim.jam) { fail = true; break; }
      const dist = new Map(), prev = new Map(), key = (x, y, d) => x + ',' + y + ',' + d, dq = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (sim.dir[y][x]) { const k = key(x, y, sim.dir[y][x]); dist.set(k, 0); dq.push([0, x, y, sim.dir[y][x]]); }
      let goal = null;
      while (dq.length) { dq.sort((a, b) => a[0] - b[0]); const [c, x, y, d] = dq.shift(); if (c > dist.get(key(x, y, d))) continue; if (x === t.x && y === t.y && (!want || d === want)) { goal = key(x, y, d); break; }
        const step = (nx, ny, nd, cost) => { const k = key(nx, ny, nd), nc2 = c + cost; if (!dist.has(k) || nc2 < dist.get(k)) { dist.set(k, nc2); prev.set(k, key(x, y, d)); dq.push([nc2, nx, ny, nd]); } };
        for (const [dx, dy] of NB) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const c2 = test[ny][nx]; if (c2 === '.') { if (NB.some(([ex, ey]) => (test[ny + ey] || [])[nx + ex] === 'G')) continue; step(nx, ny, -d, 1); } else if (c2 === 'C' || c2 === 'g' || (c2 === 'T' && nx === t.x && ny === t.y)) step(nx, ny, -d, 0); }
        if (test[y][x] === 'C') { const o = chainAt(chains, x, y); step(o[0], o[1], d, 0); } }
      if (!goal) { fail = true; break; }
      let k = goal; while (prev.has(k)) { const [x, y] = k.split(',').map(Number); if (test[y][x] === '.') { test[y][x] = 'g'; total++; } if (test[y][x] === 'C') usedChain = true; k = prev.get(k); } }
    if (fail || total < 2 + Math.floor(L / 5)) continue;
    const fin = simulate(test, w, h, chains); if (fin.jam || targets.some((t, i) => !fin.dir[t.y][t.x] || (dirs[i] && fin.dir[t.y][t.x] !== dirs[i]))) continue;
    if (nc && !usedChain && L > 8) continue;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test[y][x] === 'G' && fin.dir[y][x]) fail = true; if (fail) continue;
    const extra = L <= 6 ? 2 : L <= 18 ? 1 : 0;
    return { w, h, grid, sol: test, targets, dirs, chains, best: total, inv: total + extra, motor: { x: mx, y: my } };
  }
  return null;
}
function simulate(grid, w, h, chains) {
  const dir = Array.from({ length: h }, () => new Array(w).fill(0)); let jam = false; const q = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (grid[y][x] === 'M') { dir[y][x] = 1; q.push([x, y]); }
  const isGear = c => c === 'M' || c === 'T' || c === 'g' || c === 'G' || c === 'C';
  const link = (x, y, nx, ny, nd) => { if (!dir[ny][nx]) { dir[ny][nx] = nd; q.push([nx, ny]); } else if (dir[ny][nx] !== nd) jam = true; };
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of NB) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h || !isGear(grid[ny][nx])) continue; link(x, y, nx, ny, -dir[y][x]); } if (grid[y][x] === 'C') { const o = chainAt(chains || [], x, y); if (o) link(x, y, o[0], o[1], dir[y][x]); } }
  return { dir, jam };
}
/* ---- game state ---- */
let state = 'menu', lvl = null, L = 1, board = null, used = 0, sim = null, cur = { x: 0, y: 0 }, won = 0, page = 0, ang = 0, msg = '', msgT = 0, undo = [], ox = 0, oy = 0, broke = null;
function load(n) { PP.parts.length = 0; L = n; lvl = makeLevel(n); board = lvl.grid.map(r => r.slice()); used = 0; undo = []; won = 0; broke = null; ox = Math.floor((196 - lvl.w * CS) / 2) + 4; oy = 16 + Math.floor((180 - lvl.h * CS) / 2); cur = { x: lvl.motor.x, y: lvl.motor.y }; resim(); state = 'play'; }
function resim() { sim = simulate(board, lvl.w, lvl.h, lvl.chains); const glassTurn = []; for (let y = 0; y < lvl.h; y++) for (let x = 0; x < lvl.w; x++) if (board[y][x] === 'G' && sim.dir[y][x] && !sim.jam) glassTurn.push([x, y]);
  if (glassTurn.length) { broke = glassTurn; PP.tone({ n: 1, f: 4000, e: 1500, d: .3, v: .3 }); glassTurn.forEach(([x, y]) => PP.burst(ox + x * CS + 10, oy + y * CS + 10, 12, ['#e8ffff', '#9ae0f0', '#fff'], 60, .6, 120)); } else broke = null;
  if (sim.jam) PP.tone({ f: 90, d: .2, w: 'sawtooth', v: .2 });
  const okT = lvl.targets.every((t, i) => sim.dir[t.y][t.x] && (!lvl.dirs[i] || sim.dir[t.y][t.x] === lvl.dirs[i]));
  if (okT && !sim.jam && !broke && !won) { won = 1; const st = used <= lvl.best ? 3 : used <= lvl.best + 1 ? 2 : 1; const k = 'l' + L; S.stars[k] = Math.max(S.stars[k] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); won = { st, t: 0 }; PP.sfx('win'); lvl.targets.forEach(t => PP.burst(ox + t.x * CS + 10, oy + t.y * CS + 10, 18, ['#8affc8', '#ffd23f', '#fff'], 70, .8, 40)); } }
function toggle(x, y) { if (won) return; const c = board[y][x]; if (c === '.' && used < lvl.inv) { undo.push([x, y, c]); board[y][x] = 'g'; used++; PP.tone({ f: 500, e: 700, d: .05, w: 'square', v: .2 }); resim(); } else if (c === 'g') { undo.push([x, y, c]); board[y][x] = '.'; used--; PP.tone({ f: 400, e: 250, d: .05, w: 'square', v: .15 }); resim(); } else if (c === '.' && used >= lvl.inv) { msg = 'NO GEARS LEFT'; msgT = 1.2; PP.sfx('hit'); } }
const MUS_G = PP.genSong('gear-works', true);
function update(dt) { PP.playSong(MUS_G); msgT -= dt; ang += dt;
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 20); } return; }
  if (state === 'levels') { for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 40 + Math.floor(i / 5) * 34; if (PP.tapped(x, y, 46, 28) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(10, 176, 40, 16) && page > 0) page--; if (PP.tapped(270, 176, 40, 16) && page < 1) page++; if (PP.tapped(130, 176, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (won) { won.t += dt; if (won.t > .8 && (PP.ptr.hit || PP.hit(' ', 'Enter'))) { PP.sfx('click'); if (PP.tapped(70, 140, 80, 20) || PP.hit(' ', 'Enter')) { if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 140, 80, 20)) state = 'levels'; } return; }
  if (PP.hit('Escape')) { state = 'levels'; return; }
  if (PP.hit('ArrowLeft', 'a')) cur.x = Math.max(0, cur.x - 1); if (PP.hit('ArrowRight', 'd')) cur.x = Math.min(lvl.w - 1, cur.x + 1); if (PP.hit('ArrowUp', 'w')) cur.y = Math.max(0, cur.y - 1); if (PP.hit('ArrowDown', 's')) cur.y = Math.min(lvl.h - 1, cur.y + 1); if (PP.hit(' ', 'Enter')) toggle(cur.x, cur.y);
  if (PP.ptr.hit) { const x = Math.floor((PP.ptr.x - ox) / CS), y = Math.floor((PP.ptr.y - oy) / CS); if (x >= 0 && y >= 0 && x < lvl.w && y < lvl.h) { cur = { x, y }; toggle(x, y); } }
  if (PP.button && PP.tapped(214, 150, 46, 16) || PP.hit('z', 'u')) { const u = undo.pop(); if (u) { board[u[1]][u[0]] = u[2]; used += u[2] === '.' ? 1 : -1; resim(); PP.sfx('click'); } }
  if (PP.tapped(266, 150, 46, 16) || PP.hit('r')) { board = lvl.grid.map(r => r.slice()); used = 0; undo = []; resim(); PP.sfx('click'); }
  if (PP.tapped(214, 172, 98, 16)) state = 'levels';
}
function badge(x, y, want, good) { ART.puff(x, y, 6.4, K); ART.puff(x, y, 5.4, good ? '#6affc0' : '#ffe04a'); g.strokeStyle = K; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 2.9, want > 0 ? -3.6 : 0, want > 0 ? 0 : 3.6 - Math.PI * 2 + Math.PI * 2, false); g.stroke(); const ea = want > 0 ? 0 : 3.14, ex = x + Math.cos(ea) * 2.9, ey = y; g.fillStyle = K; g.beginPath(); g.moveTo(ex - 2.4, ey - .6); g.lineTo(ex + 2.4, ey - .6); g.lineTo(ex, ey + 2.6); g.fill(); g.lineWidth = 1; }
function drawGear(kind, cx, cy, dir, phase) { ART.shade(cx + .6, cy + 2.2, 12, 11.4, .28); if (kind === 'motor' || kind === 'done') ART.glow(cx, cy, 18, kind === 'motor' ? '#ffd23f' : '#8affd0', .5); ART.put(gearA(kind), cx, cy, 1 / 3, { rot: dir * ang * 3 + phase }); ART.put(gshA(), cx, cy, 1 / 3, {}); if (kind === 'motor') { g.fillStyle = K; g.beginPath(); g.moveTo(cx + 1.4, cy - 4.6); g.lineTo(cx - 3, cy + .8); g.lineTo(cx - .4, cy + .8); g.lineTo(cx - 1.4, cy + 4.6); g.lineTo(cx + 3, cy - .8); g.lineTo(cx + .4, cy - .8); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx + .7, cy - 2.8); g.lineTo(cx - 1.6, cy + .2); g.lineTo(cx + .2, cy + .2); g.lineTo(cx - .5, cy + 2.6); g.lineTo(cx + 1.7, cy - .2); g.lineTo(cx - .1, cy - .2); g.fill(); } }
function render() {
  ART.pace(); still('gwb', c => { ART.sky(c, 0, 0, 960, 600, '#4a3a98', '#2c2468', 10); const Z = ART.rnd(5); for (const [x, y, r] of [[70, 90, 80], [880, 110, 100], [120, 520, 110], [800, 540, 90], [470, 300, 130]]) { c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); for (let i = 0; i < 48; i++) { const a = i * .1309, q = i % 4 < 2 ? r : r * .8; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); el(c, x, y, r * .35, r * .35, '#3e3084'); } for (const y of [18, 582]) { Q(c, 0, y - 9, 960, 18, K); Q(c, 0, y - 5, 960, 10, '#c8743e'); Q(c, 0, y - 5, 960, 3, '#ffb880'); for (let x = 30; x < 960; x += 120) { Q(c, x, y - 13, 20, 26, K); Q(c, x + 4, y - 9, 12, 18, '#ffc060'); } } });
  if (state === 'menu') { const t = PP.time; [[90, 110, 1, 'motor'], [110, 110, -1, 'gear'], [130, 110, 1, 'gear'], [130, 130, -1, 'gear'], [150, 130, 1, 'gear'], [170, 130, -1, 'target'], [210, 100, 1, 'glass']].forEach(([x, y, d, s], i) => drawGear(SH[s], x + 30, y, s === 'glass' ? 0 : d, ((x + y) / 20 % 2) * Math.PI / TEETH));
    ART.title(['GEAR', 'WORKS'], 18, ['#ffe04a', '#ffffff'], PP.time, 3); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 164, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); ART.star(130, 183, 1, .6); PP.text(tot + ' / ' + NL * 3, W / 2 + 5, 179, { a: 'c', c: '#ffffff', sh: K }); return; }
  if (state === 'levels') { PP.text('CHOOSE A LEVEL', W / 2, 14, { a: 'c', s: 2, c: '#ffc83a', sh: K }); for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 40 + Math.floor(i / 5) * 34, op = n <= S.open, st = S.stars['l' + n] || 0; if (!op) { PP.button('LOCKED', x, y, 46, 28, { disabled: true }); continue; } PP.box(x, y, 46, 28, st ? '#ffe9a8' : '#c8d0ff', K, '#ffffff'); PP.text(String(n), x + 23, y + 4, { a: 'c', c: K, s: 1 }); for (let k = 0; k < 3; k++) ART.star(x + 13 + k * 10, y + 20, k < st, .44); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  /* board */ { const bw = lvl.w * CS, bh = lvl.h * CS; PP.rect(ox - 7, oy - 7, bw + 14, bh + 16, K); PP.rect(ox - 6, oy - 6, bw + 12, bh + 12, '#d8844a'); PP.rect(ox - 6, oy - 6, bw + 12, 1.4, '#ffc890'); PP.rect(ox - 6, oy + bh + 4, bw + 12, 4, '#a8562e'); PP.rect(ox - 1, oy - 1, bw + 2, bh + 2, K); for (const x of [ox - 3.6, ox + bw + 3.6]) for (const y of [oy - 3.6, oy + bh + 3.6]) { ART.puff(x, y, 1.9, K); ART.puff(x, y, 1.2, '#ffe27a'); } }
  for (let y = 0; y < lvl.h; y++) for (let x = 0; x < lvl.w; x++) { const X = ox + x * CS, Y = oy + y * CS; PP.rect(X, Y, CS, CS, (x + y) % 2 ? '#54489c' : '#5c50a8'); PP.rect(X, Y, CS, .7, 'rgba(255,255,255,.14)'); PP.rect(X, Y, .7, CS, 'rgba(255,255,255,.14)'); ART.puff(X + 10, Y + 10, 2.4, '#3a2e7a'); ART.puff(X + 9.6, Y + 9.6, 1, '#8a80d8'); }
  lvl.chains.forEach(c => { const x0 = ox + c[0] * CS + 10, y0 = oy + c[1] * CS + 10, x1 = ox + c[2] * CS + 10, y1 = oy + c[3] * CS + 10, L2 = Math.hypot(x1 - x0, y1 - y0), on = !sim.jam && sim.dir[c[1]][c[0]], sp = on ? ang * 20 * sim.dir[c[1]][c[0]] : 0; for (let i = 0; i < L2; i += 4) { const f = ((i + sp) % L2 + L2) % L2 / L2, px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f; ART.puff(px, py, 2.2, K); ART.puff(px, py, 1.3, '#ffb05a'); } });
  for (let y = 0; y < lvl.h; y++) for (let x = 0; x < lvl.w; x++) { const c = board[y][x], X = ox + x * CS + 10, Y = oy + y * CS + 10, d = sim.jam ? 0 : sim.dir[y][x], ph = ((x + y) % 2) * Math.PI / TEETH;
    if (c === '#') ART.put(art('blk', 60, 60, c => { Q(c, 2, 2, 56, 56, K); Q(c, 6, 6, 48, 48, '#8a90b8'); Q(c, 6, 6, 48, 6, '#e0e6ff'); Q(c, 6, 6, 6, 48, '#c0c8ec'); Q(c, 6, 47, 48, 7, '#5a608c'); line(c, 14, 14, 46, 46, '#5a608c', 7); line(c, 46, 14, 14, 46, '#5a608c', 7); for (const x of [12, 48]) for (const y of [12, 48]) { el(c, x, y, 4.4, 4.4, K); el(c, x, y, 2.8, 2.8, '#ffe27a'); } }), X, Y, .3334, {});
    else if (c === 'C') drawGear(SH.chain, X, Y, d, ph);
    else if (c === 'M') drawGear(SH.motor, X, Y, sim.jam ? (Math.sin(ang * 40) * .02) : 1, ph);
    else if (c === 'T') { const i = lvl.targets.findIndex(t => t.x === x && t.y === y), want = lvl.dirs[i], good = d && (!want || d === want); drawGear(good ? SH.done : SH.target, X, Y, d, ph); if (want) badge(X + 7, Y - 7, want, good); }
    else if (c === 'G') { if (!(broke && broke.some(([bx, by]) => bx === x && by === y))) drawGear(SH.glass, X, Y, 0, ph); else { for (const [a, b, q] of [[-6, 4, '#a8ecff'], [2, 5, '#ffffff'], [-1, 2, '#5ab8e8'], [5, 0, '#a8ecff']]) { g.fillStyle = q; g.beginPath(); g.moveTo(X + a, Y + b - 2.6); g.lineTo(X + a + 3, Y + b + 1.6); g.lineTo(X + a - 2, Y + b + 1.4); g.fill(); } } }
    else if (c === 'g') drawGear(sim.jam && sim.dir[y][x] ? SH.jam : SH.gear, X + (sim.jam && sim.dir[y][x] ? Math.sin(ang * 50) : 0), Y, d, ph); }
  if (!PP.isTouch) { const X = ox + cur.x * CS, Y = oy + cur.y * CS; g.strokeStyle = '#ffd23f'; g.strokeRect(X + .5, Y + .5, CS - 1, CS - 1); }
  /* side panel */ ART.panel(208, 13, 106, 180, '#24285c'); PP.text('LEVEL ' + L, 261, 20, { a: 'c', c: '#ffc83a', s: 1.5 }); drawGear(SH.gear, 228, 52, 0, 0); PP.text('x ' + (lvl.inv - used), 244, 49, { c: '#fff', s: 1.5 });
  for (let k = 0; k < 3; k++) ART.star(218 + k * 8, 74, 1, .36); PP.text('WITH ' + lvl.best, 270, 70, { a: 'c', c: '#ffd23f' }); const okCount = lvl.targets.filter((t, i) => sim.dir[t.y][t.x] && !sim.jam && (!lvl.dirs[i] || sim.dir[t.y][t.x] === lvl.dirs[i])).length; PP.text('TARGETS ' + okCount + '/' + lvl.targets.length, 261, 84, { a: 'c', c: '#8affc8' });
  const hint = sim.jam ? ['JAMMED!', 'A LOOP OF GEARS', 'IS FIGHTING ITSELF'] : broke ? ['GLASS GEAR', 'SHATTERED!', 'UNDO OR RESET'] : L === 1 ? ['TAP SQUARES TO', 'ADD GEARS. LINK', 'THE GOLD MOTOR', 'TO THE GREEN GEAR'] : L === 4 ? ['ARROWS SHOW WHICH', 'WAY A TARGET', 'MUST SPIN'] : L === 5 ? ['NEVER LET GLASS', 'GEARS TURN!'] : L === 6 ? ['ORANGE CHAINED', 'GEARS SPIN THE', 'SAME WAY. USE', 'THEM TO FLIP A', 'DIRECTION!'] : ['NEIGHBOURS SPIN', 'OPPOSITE WAYS'];
  hint.forEach((l, i) => PP.text(l, 261, 100 + i * 10, { a: 'c', c: sim.jam || broke ? '#ff8a7a' : '#e0e4ff' }));
  PP.button('UNDO', 214, 150, 46, 16, { fill: '#a8a8c0' }); PP.button('RESET', 266, 150, 46, 16, { fill: '#a8a8c0' }); PP.button('LEVELS', 214, 172, 98, 16, { fill: '#c8a4ff' });
  PP.drawParts(); if (msgT > 0) PP.text(msg, ox + lvl.w * CS / 2, 100, { a: 'c', s: 1.5, c: '#ff8a7a', sh: K });
  if (won) { PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(50, 40, 220, 130, '#24285c'); PP.rect(51, 41, 218, 22, '#8ae06a'); PP.text('MACHINE RUNNING!', W / 2, 45, { a: 'c', s: 2, c: K }); for (let k = 0; k < 3; k++) ART.star(W / 2 - 32 + k * 32, 88, k < won.st && won.t > .2 + k * .15, 1.4); PP.text('GEARS USED ' + used + (won.st < 3 ? '  (BEST ' + lvl.best + ')' : ''), W / 2, 114, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 140, 80, 20); PP.button('LEVELS', 170, 140, 80, 20, { fill: '#a8a8c0' }); }
}
PP.loop(update, render);

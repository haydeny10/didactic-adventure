/* Gear Works - an original Pixel Pocket game */
const W = 320, H = 200, CS = 20;
PP.screen(W, H, '#2a2230');
const g = PP.x, K = '#16101c', NL = 40;
let S = PP.load('gear-works', { open: 1, stars: {} });
const save = () => PP.save('gear-works', S);
/* ---- gear sprites (pixel-perfect, prerendered rotations) ---- */
const FR = 16, TEETH = 8;
function gearSheet(c1, c2, c3, hole = 2.5, alpha = 1) { const sz = 24, cv = document.createElement('canvas'); cv.width = sz * FR; cv.height = sz; const b = cv.getContext('2d'), id = b.createImageData(sz * FR, sz), hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const A = hex(c1), B = hex(c2), C = hex(c3), D = hex(K);
  for (let f = 0; f < FR; f++) { const rot = f / FR * Math.PI * 2 / TEETH; for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { const dx = x - sz / 2 + .5, dy = y - sz / 2 + .5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), tooth = Math.cos(TEETH * (a - rot)) > .25, R = tooth ? 10.6 : 8.2; let col = null;
      if (r <= R && r > hole) { col = r > R - 1.2 ? D : (dy + dx * .3 < -2 ? A : dy > 3 ? C : B); if (r < 5.2 && r > 4.2) col = C; if (Math.abs(r - 6.5) < .6 && Math.cos(4 * (a - rot * 1)) > .7) col = D; } else if (r <= hole + 1 && r > hole) col = D;
      if (col) { const i = (y * sz * FR + f * sz + x) * 4; id.data[i] = col[0]; id.data[i + 1] = col[1]; id.data[i + 2] = col[2]; id.data[i + 3] = 255 * alpha; } } }
  b.putImageData(id, 0, 0); return cv; }
const SH = { gear: gearSheet('#e0e0f0', '#a8a8c0', '#6a6a88'), motor: gearSheet('#fff0a0', '#ffc83a', '#c8862a', 3.5), target: gearSheet('#b0ffb0', '#4ad06a', '#2a8a4a'), done: gearSheet('#ffffff', '#8affc8', '#3ab88a'), glass: gearSheet('#e8ffff', '#9ae0f0', '#5aa8c8', 2.5, .75), chain: gearSheet('#ffd0a0', '#ff8a3a', '#a8522a', 3), jam: gearSheet('#ffb0a0', '#ff5a4a', '#a82a2a') };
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
function badge(x, y, want, good) { g.fillStyle = K; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.fillStyle = good ? '#3ab88a' : '#ffd23f'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 2.5, want > 0 ? -2.8 : -.3, want > 0 ? .3 : 2.8, want < 0); g.stroke(); const ea = want > 0 ? .3 : 2.8, ex = x + Math.cos(ea) * 2.5, ey = y + Math.sin(ea) * 2.5; g.fillStyle = K; g.fillRect(Math.round(ex) - 1 + (want > 0 ? 0 : 0), Math.round(ey) - 2, 2, 3); g.lineWidth = 1; }
function drawGear(sheet, cx, cy, dir, phase) { const f = ((Math.floor((dir * ang * 3 + phase) / (Math.PI * 2 / TEETH) * FR) % FR) + FR) % FR; g.drawImage(sheet, f * 24, 0, 24, 24, Math.round(cx - 12), Math.round(cy - 12), 24, 24); }
function render() {
  g.fillStyle = '#2a2230'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 4; x < W; x += 8) PP.rect(x, y, 1, 1, '#342a3c');
  if (state === 'menu') { const t = PP.time; [[90, 110, 1, 'motor'], [110, 110, -1, 'gear'], [130, 110, 1, 'gear'], [130, 130, -1, 'gear'], [150, 130, 1, 'gear'], [170, 130, -1, 'target'], [210, 100, 1, 'glass']].forEach(([x, y, d, s], i) => drawGear(SH[s], x + 30, y, s === 'glass' ? 0 : d, ((x + y) / 20 % 2) * Math.PI / TEETH));
    PP.text('GEAR', W / 2, 20, { a: 'c', s: 3, c: '#ffc83a', sh: K }); PP.text('WORKS', W / 2, 46, { a: 'c', s: 3, c: '#e0e0f0', sh: K }); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 168, { a: 'c', c: '#fff' }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 182, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A LEVEL', W / 2, 14, { a: 'c', s: 2, c: '#ffc83a', sh: K }); for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 40 + Math.floor(i / 5) * 34, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 46, 28, op ? (st ? '#4a3a5a' : '#5a4a6a') : '#2a2230', op ? '#a8a8c0' : '#4a3a5a'); PP.text(op ? String(n) : '-', x + 23, y + 5, { a: 'c', c: op ? '#fff' : '#6a5a7a', s: 1 }); for (let k = 0; k < 3; k++) PP.text('★', x + 9 + k * 10, y + 16, { c: k < st ? '#ffd23f' : '#3a2e44' }); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  /* board */ PP.rect(ox - 4, oy - 4, lvl.w * CS + 8, lvl.h * CS + 8, '#4a3a2a'); PP.rect(ox - 3, oy - 3, lvl.w * CS + 6, lvl.h * CS + 6, '#7a5a3a');
  for (let y = 0; y < lvl.h; y++) for (let x = 0; x < lvl.w; x++) { const X = ox + x * CS, Y = oy + y * CS; PP.rect(X, Y, CS, CS, (x + y) % 2 ? '#3e3248' : '#443852'); PP.rect(X + 9, Y + 9, 2, 2, '#2a2230'); }
  lvl.chains.forEach(c => { const x0 = ox + c[0] * CS + 10, y0 = oy + c[1] * CS + 10, x1 = ox + c[2] * CS + 10, y1 = oy + c[3] * CS + 10, L2 = Math.hypot(x1 - x0, y1 - y0), on = !sim.jam && sim.dir[c[1]][c[0]], sp = on ? ang * 20 * sim.dir[c[1]][c[0]] : 0; for (let i = 0; i < L2; i += 4) { const f = ((i + sp) % L2 + L2) % L2 / L2, px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f; PP.rect(px - 1, py - 1, 3, 3, K); PP.rect(px - 1, py - 1, 2, 2, '#c87a3a'); } });
  for (let y = 0; y < lvl.h; y++) for (let x = 0; x < lvl.w; x++) { const c = board[y][x], X = ox + x * CS + 10, Y = oy + y * CS + 10, d = sim.jam ? 0 : sim.dir[y][x], ph = ((x + y) % 2) * Math.PI / TEETH;
    if (c === '#') { PP.rect(X - 8, Y - 6, 16, 13, K); PP.rect(X - 7, Y - 7, 14, 13, '#7a6a7a'); PP.rect(X - 6, Y - 6, 8, 4, '#9a8a9a'); PP.rect(X - 2, Y + 1, 6, 3, '#5a4a5a'); }
    else if (c === 'C') drawGear(SH.chain, X, Y, d, ph);
    else if (c === 'M') drawGear(SH.motor, X, Y, sim.jam ? (Math.sin(ang * 40) * .02) : 1, ph);
    else if (c === 'T') { const i = lvl.targets.findIndex(t => t.x === x && t.y === y), want = lvl.dirs[i], good = d && (!want || d === want); drawGear(good ? SH.done : SH.target, X, Y, d, ph); if (want) badge(X + 7, Y - 7, want, good); }
    else if (c === 'G') { if (!(broke && broke.some(([bx, by]) => bx === x && by === y))) drawGear(SH.glass, X, Y, 0, ph); else { PP.rect(X - 6, Y + 4, 3, 2, '#9ae0f0'); PP.rect(X + 2, Y + 5, 4, 2, '#e8ffff'); PP.rect(X - 1, Y + 3, 2, 2, '#5aa8c8'); } }
    else if (c === 'g') drawGear(sim.jam && sim.dir[y][x] ? SH.jam : SH.gear, X + (sim.jam && sim.dir[y][x] ? Math.sin(ang * 50) : 0), Y, d, ph); }
  if (!PP.isTouch) { const X = ox + cur.x * CS, Y = oy + cur.y * CS; g.strokeStyle = '#ffd23f'; g.strokeRect(X + .5, Y + .5, CS - 1, CS - 1); }
  /* side panel */ PP.rect(206, 14, 110, 182, '#00000044'); PP.text('LEVEL ' + L, 261, 20, { a: 'c', c: '#ffc83a', s: 1.5 }); drawGear(SH.gear, 228, 52, 0, 0); PP.text('× ' + (lvl.inv - used), 244, 49, { c: '#fff', s: 1.5 });
  PP.text('3★ WITH ' + lvl.best, 261, 70, { a: 'c', c: '#ffd23f' }); const okCount = lvl.targets.filter((t, i) => sim.dir[t.y][t.x] && !sim.jam && (!lvl.dirs[i] || sim.dir[t.y][t.x] === lvl.dirs[i])).length; PP.text('TARGETS ' + okCount + '/' + lvl.targets.length, 261, 84, { a: 'c', c: '#8affc8' });
  const hint = sim.jam ? ['JAMMED!', 'A LOOP OF GEARS', 'IS FIGHTING ITSELF'] : broke ? ['GLASS GEAR', 'SHATTERED!', 'UNDO OR RESET'] : L === 1 ? ['TAP SQUARES TO', 'ADD GEARS. LINK', 'THE GOLD MOTOR', 'TO THE GREEN GEAR'] : L === 4 ? ['ARROWS SHOW WHICH', 'WAY A TARGET', 'MUST SPIN'] : L === 5 ? ['NEVER LET GLASS', 'GEARS TURN!'] : L === 6 ? ['ORANGE CHAINED', 'GEARS SPIN THE', 'SAME WAY. USE', 'THEM TO FLIP A', 'DIRECTION!'] : ['NEIGHBOURS SPIN', 'OPPOSITE WAYS'];
  hint.forEach((l, i) => PP.text(l, 261, 100 + i * 10, { a: 'c', c: sim.jam || broke ? '#ff8a7a' : '#c8b8d8' }));
  PP.button('UNDO', 214, 150, 46, 16, { fill: '#a8a8c0', hover: '#c8c8e0' }); PP.button('RESET', 266, 150, 46, 16, { fill: '#a8a8c0', hover: '#c8c8e0' }); PP.button('LEVELS', 214, 172, 98, 16, { fill: '#8a7aa8', hover: '#aa9ac8' });
  PP.drawParts(); if (msgT > 0) PP.text(msg, ox + lvl.w * CS / 2, 100, { a: 'c', s: 1.5, c: '#ff8a7a', sh: K });
  if (won) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('MACHINE RUNNING!', W / 2, 50, { a: 'c', s: 2, c: '#8affc8', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 80, { a: 'c', s: 3, c: k < won.st && won.t > .2 + k * .15 ? '#ffd23f' : '#3a2e44' }); PP.text('GEARS USED ' + used + (won.st < 3 ? '  (3★ = ' + lvl.best + ')' : ''), W / 2, 114, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 140, 80, 20); PP.button('LEVELS', 170, 140, 80, 20, { fill: '#a8a8c0', hover: '#c8c8e0' }); }
}
PP.loop(update, render);

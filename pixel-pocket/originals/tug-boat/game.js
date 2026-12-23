/* Tug Boat - an original Pixel Pocket game */
const W = 320, H = 180, T = 16, OY = 12, COLS = 20, ROWS = 10;
const g = ART.start(W, H, '#2a7ac0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('tug-boat', { stars: [] });
const save = () => PP.save('tug-boat', S);
const COL = { a: '#ff5a4a', b: '#ffd23f', c: '#5ad07a' };
// # quay  . water  T tug  a/b/c berth  A/B/C barge (across)  D/E/F barge (up-down)  > < ^ v current  r rock
const LV = [
  { n: 'FIRST NUDGE', par: 20, m: [
'####################', '#..................#', '#..................#', '#..T......A........#', '#..................#', '#..............aaa.#', '#..............aaa.#', '#..............aaa.#', '#..................#', '####################'] },
  { n: 'TWO BY TWO', par: 35, m: [
'####################', '#.....bbb..........#', '#.....bbb..........#', '#.....bbb..........#', '#..T....B....A.....#', '#..................#', '#..........aaa.....#', '#..........aaa.....#', '#..........aaa.....#', '####################'] },
  { n: 'STAND UP', par: 30, m: [
'####################', '#..................#', '#.............aaa..#', '#.............aaa..#', '#.............aaa..#', '#...T....D.........#', '#..................#', '#..........#####...#', '#..................#', '####################'] },
  { n: 'THE NARROWS', par: 40, m: [
'####################', '#.......#.....aaa..#', '#.......#.....aaa..#', '#..A....#.....aaa..#', '#..................#', '#..................#', '#..T....#..........#', '#.......#..........#', '#.......#..........#', '####################'] },
  { n: 'ROCKY BAY', par: 45, m: [
'####################', '#.............bbb..#', '#..T...r......bbb..#', '#.......r.....bbb..#', '#...B.....r........#', '#..........r.......#', '#....A.......r.....#', '#........aaa..r....#', '#........aaa.......#', '####################'] },
  { n: 'RIVER RUN', par: 45, m: [
'####################', '#.........aaa......#', '#.T.......aaa......#', '#.........aaa......#', '#>>>>>>>>>>>>>>>>>>#', '#>>>>>>>>>>>>>>>>>>#', '#......A...........#', '#..................#', '#..................#', '####################'] },
  { n: 'THREE BERTHS', par: 60, m: [
'####################', '#aaa......bbb...ccc#', '#aaa......bbb...ccc#', '#aaa......bbb...ccc#', '#..................#', '#...C....A....B....#', '#..................#', '#.........T........#', '#..................#', '####################'] },
  { n: 'UPSTREAM', par: 55, m: [
'####################', '#......<<<<<<......#', '#.bbb..<<<<<<......#', '#.bbb..<<<<<<...E..#', '#.bbb..<<<<<<......#', '#......<<<<<<......#', '#.aaa..<<<<<<.T....#', '#.aaa..<<<<<<...A..#', '#.aaa..<<<<<<......#', '####################'] },
  { n: 'THE LOCK', par: 60, m: [
'####################', '#..........#..ccc..#', '#..A.......#..ccc..#', '#..........#..ccc..#', '#...T..............#', '#..................#', '#..C.......#..aaa..#', '#..........#..aaa..#', '#..........#..aaa..#', '####################'] },
  { n: 'BUSY HARBOUR', par: 80, m: [
'####################', '#ccc............aaa#', '#ccc............aaa#', '#ccc.....^^.....aaa#', '#..B..A..^^..C.....#', '#....T...^^........#', '#........^^.....bbb#', '#.r......^^.....bbb#', '#........^^.....bbb#', '####################'] },
];
let state = 'menu', li = 0, L, tiles, tug, barges, berths, t, ended, endT, clock = 0, BOT = null, wake = [], tgt = null;
function load(i) {
  li = i; L = LV[i]; tiles = L.m.map(r => r.split('')); barges = []; berths = {};
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = tiles[y][x], cx = x * T + T / 2, cy = OY + y * T + T / 2;
    if (c === 'T') { tug = { x: cx, y: cy, a: 0, vx: 0, vy: 0, va: 0 }; tiles[y][x] = '.'; }
    if ('ABCDEF'.includes(c)) { const k = 'abcabc'['ABCDEF'.indexOf(c)], up = 'DEF'.includes(c); barges.push(mkBarge(cx, cy, up ? Math.PI / 2 : 0, k)); tiles[y][x] = '.'; }
    if ('abc'.includes(c)) { const b = berths[c] || (berths[c] = { k: c, x0: 1e9, y0: 1e9, x1: -1, y1: -1 }); b.x0 = Math.min(b.x0, x * T); b.y0 = Math.min(b.y0, OY + y * T); b.x1 = Math.max(b.x1, x * T + T); b.y1 = Math.max(b.y1, OY + y * T + T); }
  }
  t = 0; ended = 0; endT = 0; state = 'play'; wake = []; tgt = null; PP.parts.length = 0; PP.sfx('click');
}
function mkBarge(x, y, a, k) { return { x, y, a, vx: 0, vy: 0, va: 0, k, m: 6, I: 6 * 260, parts: [[-13, 0], [0, 0], [13, 0]], r: 7, docked: 0, dockT: 0 }; }
function solid(px, py) { const tx = Math.floor(px / T), ty = Math.floor((py - OY) / T); if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true; const c = tiles[ty][tx]; return c === '#' || c === 'r'; }
function tileAt(px, py) { const tx = Math.floor(px / T), ty = Math.floor((py - OY) / T); return (tiles[ty] || [])[tx] || '#'; }
function partPos(b, p) { const c = Math.cos(b.a), s = Math.sin(b.a); return { x: b.x + p[0] * c - p[1] * s, y: b.y + p[0] * s + p[1] * c }; }
// push a circle out of walls; returns contact normal or null
function wallPush(x, y, r) {
  let nx = 0, ny = 0, hit = 0;
  const x0 = Math.floor((x - r) / T), x1 = Math.floor((x + r) / T), y0 = Math.floor((y - r - OY) / T), y1 = Math.floor((y + r - OY) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const c = tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS ? '#' : tiles[ty][tx]; if (c !== '#' && c !== 'r') continue;
    let qx = Math.max(tx * T, Math.min(x, tx * T + T)), qy = Math.max(OY + ty * T, Math.min(y, OY + ty * T + T));
    if (c === 'r') { const cx = tx * T + 8, cy = OY + ty * T + 8, d = Math.hypot(x - cx, y - cy), rr = 6 + r; if (d < rr && d > 0) { nx += (x - cx) / d * (rr - d); ny += (y - cy) / d * (rr - d); hit = 1; } continue; }
    const dx = x - qx, dy = y - qy, d = Math.hypot(dx, dy);
    if (d < r && d > 0) { nx += dx / d * (r - d); ny += dy / d * (r - d); hit = 1; }
  }
  return hit ? { x: nx, y: ny } : null;
}
function applyImpulse(b, px, py, ix, iy) { b.vx += ix / b.m; b.vy += iy / b.m; b.va += ((px - b.x) * iy - (py - b.y) * ix) / b.I; }
function velAt(b, px, py) { return { x: b.vx - b.va * (py - b.y), y: b.vy + b.va * (px - b.x) }; }
function physics(dt) {
  // tug drive
  let thr = 0, turn = 0;
  if (BOT) { const c = BOT(); thr = c.thr; turn = c.turn; }
  else {
    if (PP.down('ArrowUp', 'KeyW')) thr = 1; if (PP.down('ArrowDown', 'KeyS')) thr = -.6;
    if (PP.down('ArrowLeft', 'KeyA')) turn = -1; if (PP.down('ArrowRight', 'KeyD')) turn = 1;
    const p = PP.ptr; if (p.down && p.y > OY && !ended) tgt = { x: p.x, y: p.y }; else if (!p.down) tgt = null; if (PP.axis.on) { tgt = { x: tug.x + PP.axis.x * 40, y: tug.y + PP.axis.y * 40 }; }
    if (tgt) { const da = Math.atan2(tgt.y - tug.y, tgt.x - tug.x) - tug.a, w = Math.atan2(Math.sin(da), Math.cos(da)); turn = Math.max(-1, Math.min(1, w * 3)); const d = Math.hypot(tgt.x - tug.x, tgt.y - tug.y); thr = d < 6 ? 0 : Math.abs(w) > 1.6 ? -.3 : Math.min(1, d / 30) * (1 - Math.abs(w) / 2.2); }
  }
  tug.a += turn * 3.2 * dt;
  tug.vx += Math.cos(tug.a) * thr * 160 * dt; tug.vy += Math.sin(tug.a) * thr * 160 * dt;
  // drag (sideways drag is stronger, like a keel)
  const fx = Math.cos(tug.a), fy = Math.sin(tug.a), fwd = tug.vx * fx + tug.vy * fy, side = -tug.vx * fy + tug.vy * fx;
  const nf = fwd * Math.exp(-1.6 * dt), ns = side * Math.exp(-5 * dt); tug.vx = fx * nf - fy * ns; tug.vy = fy * nf + fx * ns;
  if (Math.abs(thr) > .1 && Math.random() < .5) wake.push({ x: tug.x - fx * 7, y: tug.y - fy * 7, t: 0 });
  // currents
  const cur = (x, y) => { const c = tileAt(x, y); return c === '>' ? [40, 0] : c === '<' ? [-40, 0] : c === '^' ? [0, -40] : c === 'v' ? [0, 40] : [0, 0]; };
  { const c = cur(tug.x, tug.y); tug.vx += c[0] * .5 * dt; tug.vy += c[1] * .5 * dt; }
  for (const b of barges) {
    if (b.docked) continue;
    for (const p of b.parts) { const q = partPos(b, p), c = cur(q.x, q.y); if (c[0] || c[1]) applyImpulse(b, q.x, q.y, c[0] * b.m / 3 * .55 * dt, c[1] * b.m / 3 * .55 * dt); }
    const d = Math.exp(-.9 * dt); b.vx *= d; b.vy *= d; b.va *= Math.exp(-1.6 * dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
  }
  tug.x += tug.vx * dt; tug.y += tug.vy * dt;
  // collisions: tug vs walls
  for (let k = 0; k < 2; k++) {
    const w = wallPush(tug.x, tug.y, 6); if (w) { tug.x += w.x; tug.y += w.y; const n = Math.hypot(w.x, w.y), nx = w.x / n, ny = w.y / n, vn = tug.vx * nx + tug.vy * ny; if (vn < 0) { tug.vx -= nx * vn * 1.4; tug.vy -= ny * vn * 1.4; if (vn < -30) PP.sfx('tick'); } }
    // barges vs walls
    for (const b of barges) for (const p of b.parts) {
      const q = partPos(b, p), w2 = wallPush(q.x, q.y, b.r); if (!w2) continue;
      const n = Math.hypot(w2.x, w2.y), nx = w2.x / n, ny = w2.y / n; b.x += w2.x * .8; b.y += w2.y * .8;
      const v = velAt(b, q.x, q.y), vn = v.x * nx + v.y * ny; if (vn < 0) applyImpulse(b, q.x, q.y, -nx * vn * b.m * .5, -ny * vn * b.m * .5);
    }
    // tug vs barges
    for (const b of barges) for (const p of b.parts) {
      const q = partPos(b, p), dx = tug.x - q.x, dy = tug.y - q.y, d = Math.hypot(dx, dy), rr = 6 + b.r;
      if (d >= rr || d === 0) continue;
      const nx = dx / d, ny = dy / d, ov = rr - d; tug.x += nx * ov * .8; tug.y += ny * ov * .8; if (!b.docked) { b.x -= nx * ov * .2; b.y -= ny * ov * .2; }
      const bv = velAt(b, q.x, q.y), rv = (tug.vx - bv.x) * nx + (tug.vy - bv.y) * ny;
      if (rv < 0) { const tm = 1, j = -rv * 1.05 / (1 / tm + (b.docked ? 0 : 1 / b.m)); tug.vx += nx * j / tm; tug.vy += ny * j / tm; if (!b.docked) applyImpulse(b, q.x, q.y, -nx * j, -ny * j); if (rv < -40) { PP.sfx('hit'); PP.burst(q.x + nx * b.r, q.y + ny * b.r, 4, ['#fff', '#bfe8ff'], 25, .3); } }
    }
    // barge vs barge
    for (let i = 0; i < barges.length; i++) for (let j = i + 1; j < barges.length; j++) { const A = barges[i], B = barges[j];
      for (const pa of A.parts) for (const pb of B.parts) { const qa = partPos(A, pa), qb = partPos(B, pb), dx = qb.x - qa.x, dy = qb.y - qa.y, d = Math.hypot(dx, dy), rr = A.r + B.r;
        if (d >= rr || d === 0) continue; const nx = dx / d, ny = dy / d, ov = rr - d, ma = A.docked ? 0 : 1, mb = B.docked ? 0 : 1; if (!ma && !mb) continue;
        A.x -= nx * ov * ma / (ma + mb); A.y -= ny * ov * ma / (ma + mb); B.x += nx * ov * mb / (ma + mb); B.y += ny * ov * mb / (ma + mb);
        const va = velAt(A, qa.x, qa.y), vb = velAt(B, qb.x, qb.y), rv = (vb.x - va.x) * nx + (vb.y - va.y) * ny;
        if (rv < 0) { const jj = -rv * 1.1 / ((ma ? 1 / A.m : 0) + (mb ? 1 / B.m : 0)); if (ma) applyImpulse(A, qa.x, qa.y, -nx * jj, -ny * jj); if (mb) applyImpulse(B, qb.x, qb.y, nx * jj, ny * jj); } } }
  }
  // docking
  for (const b of barges) {
    if (b.docked) continue; const z = berths[b.k];
    const inside = b.parts.every(p => { const q = partPos(b, p); return q.x - b.r + 3 > z.x0 && q.x + b.r - 3 < z.x1 && q.y - b.r + 3 > z.y0 && q.y + b.r - 3 < z.y1; });
    if (inside && Math.hypot(b.vx, b.vy) < 22) { b.dockT += dt; if (b.dockT > .6) { b.docked = 1; b.vx = b.vy = b.va = 0; PP.sfx('coin'); PP.burst(b.x, b.y, 16, ['#ffe066', '#fff', COL[b.k]], 50, .8); PP.floatText('DOCKED!', b.x, b.y - 14, '#ffe066'); } }
    else b.dockT = 0;
  }
}
const MUS_G = PP.genSong('tug-boat', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt;
  for (const w of wake) w.t += dt; wake = wake.filter(w => w.t < 1);
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  t += dt; physics(Math.min(dt, 1 / 30));
  if (barges.every(b => b.docked)) { ended = 'win'; endT = 0; const st = stars(); S.stars[li] = Math.max(S.stars[li] || 0, st); save(); PP.sfx('win'); }
}
function stars() { return t <= L.par ? 3 : t <= L.par * 1.6 ? 2 : 1; }
// ---------- drawing ----------
const twt = art('tbw', 96, 96, c => { Q(c, 0, 0, 96, 96, '#2f8ae4'); [[6, 10], [50, 22], [20, 46], [64, 60], [8, 78], [44, 86]].forEach(([x, y], i) => { Q(c, x, y, 20, 2, i % 2 ? '#6ac0ff' : '#58b0fa'); Q(c, x + 5, y + 4, 11, 2, '#4aa0f4'); }); }), twc = art('tbc2', 96, 96, c => { Q(c, 0, 0, 96, 96, '#2272cc'); for (let k = 0; k < 10; k++) { const x = (k * 37) % 80, y = k * 10 + 2; Q(c, x, y, 26, 3, k % 2 ? '#8ad4ff' : '#4a9cf0'); } }), twv = art('tbc3', 96, 96, c => { Q(c, 0, 0, 96, 96, '#2272cc'); for (let k = 0; k < 10; k++) { const x = (k * 37) % 80, y = k * 10 + 2; Q(c, y, x, 3, 26, k % 2 ? '#8ad4ff' : '#4a9cf0'); } });
const qyA = art('tbq', 96, 96, c => { Q(c, 0, 0, 96, 96, '#8088a8'); for (const [x, y, w] of [[0, 0, 60], [60, 0, 36], [0, 32, 30], [30, 32, 60], [90, 32, 6], [0, 64, 50], [50, 64, 46]]) { Q(c, x + 1, y + 1, w - 2, 30, (x + y) % 3 ? '#b8c0dc' : '#a8b0d0'); Q(c, x + 1, y + 1, w - 2, 4, '#dce2f6'); Q(c, x + 1, y + 27, w - 2, 4, '#8c94b4'); } });
const bolA = art('tbb', 24, 24, c => { el(c, 12, 14, 10, 9, K); el(c, 12, 12, 10, 9, K); el(c, 12, 12, 8, 7, '#ffb02a'); el(c, 10, 9, 4, 3, '#fff0a8'); }), rkA = art('tbr', 48, 48, c => { el(c, 24, 28, 23, 18, 'rgba(255,255,255,.75)'); tri(c, [[4, 30], [10, 12], [26, 5], [40, 14], [44, 32], [30, 41], [12, 40]], K); tri(c, [[7, 30], [12, 14], [26, 8], [38, 16], [41, 31], [29, 38], [13, 37]], '#8a80a0'); tri(c, [[12, 14], [26, 8], [38, 16], [26, 22], [14, 24]], '#d0c8e4'); });
function water() { ART.pace(); const o = clock * 3; ART.tile(twt, 0, 0, W, H, o, Math.sin(clock * .7) * 3);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const c = tiles[y][x], px = x * T, py = OY + y * T, C = (a, b) => (tiles[y + b] || [])[x + a] || '#';
    if (c === '#') { ART.tile(qyA, px, py, T + .3, T + .3, px, py); if (C(0, 1) !== '#') { PP.rect(px, py + T, T + .3, 4, '#5a6288'); PP.rect(px, py + T + 4, T + .3, 1, 'rgba(255,255,255,.6)'); PP.rect(px, py + T - 1, T + .3, 1.4, K); } if (C(0, -1) !== '#') PP.rect(px, py, T + .3, 1, K); if (C(-1, 0) !== '#') PP.rect(px, py, 1, T, K); if (C(1, 0) !== '#') PP.rect(px + T - 1, py, 1, T, K);
      if ((x + y) % 3 === 0 && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => { const n = (tiles[y + b] || [])[x + a]; return n && n !== '#'; })) ART.put(bolA, px + 8, py + 8, .3334); }
    else if (c === 'r') ART.put(rkA, px + 8, py + 8, .3334);
    else if ('<>^v'.includes(c)) { const s = clock * 30, h = c === '>' || c === '<', d = c === '>' || c === 'v' ? -s : s; ART.tile(h ? twc : twv, px, py, T + .3, T + .3, px + (h ? d : 0), py + (h ? 0 : d)); if ((x + y) % 3 === 0) { g.save(); g.translate(px + 8, py + 8); g.rotate({ '>': 0, '<': Math.PI, '^': -Math.PI / 2, v: Math.PI / 2 }[c]); tri(g, [[-3, -5], [4, 0], [-3, 5]], 'rgba(255,255,255,.75)'); g.restore(); } } }
  for (const k in berths) { const b = berths[k], cc = COL[k], w = b.x1 - b.x0, h = b.y1 - b.y0; g.globalAlpha = .34 + Math.sin(clock * 3) * .06; PP.rect(b.x0, b.y0, w, h, cc); g.globalAlpha = 1; g.setLineDash([6, 4]); for (const [q, z] of [[K, 3], [cc, 1.6]]) { g.strokeStyle = q; g.lineWidth = z; g.strokeRect(b.x0 + 1.5, b.y0 + 1.5, w - 3, h - 3); } g.setLineDash([]); for (const [X, Y] of [[b.x0 + 2, b.y0 + 2], [b.x1 - 2, b.y0 + 2], [b.x0 + 2, b.y1 - 2], [b.x1 - 2, b.y1 - 2]]) { ART.puff(X, Y, 3, K); ART.puff(X, Y, 2.1, '#ffffff'); ART.puff(X, Y, 1.1, cc); } } }
const bgA = k => art('tbbg' + k, 132, 60, c => { const f = COL[k], l = ART.mix(f, '#ffffff', .5), d = ART.mix(f, '#301050', .35); Q(c, 3, 3, 126, 54, K); Q(c, 0, 8, 132, 44, K); Q(c, 6, 6, 120, 48, '#a8683c'); Q(c, 3, 11, 126, 38, '#a8683c'); Q(c, 6, 6, 120, 5, '#e8a86a'); Q(c, 6, 49, 120, 5, '#74442a'); for (let i = 0; i < 3; i++) { const x = 13 + i * 34; Q(c, x, 13, 32, 34, K); Q(c, x + 2, 15, 28, 30, f); Q(c, x + 2, 15, 28, 6, l); Q(c, x + 2, 39, 28, 6, d); for (let q = 0; q < 4; q++) Q(c, x + 6 + q * 7, 22, 2, 16, d); } Q(c, 118, 22, 9, 16, K); Q(c, 120, 24, 5, 12, '#ffd23f'); });
function bargeDraw(b) { ART.shade(b.x + 2, b.y + 4, 19, 9, .14); ART.put(bgA(b.k), b.x, b.y, .3334, { rot: b.a }); if (b.dockT > 0 && !b.docked) ART.bar(b.x - 12, b.y - 17, 24, 5, b.dockT / .6, '#ffe066'); if (b.docked) ART.star(b.x, b.y, 1, .8); }
const tgA = art('tbt', 60, 42, c => { const P = o => [[2 + o, 6 + o], [10 + o, 2 + o], [40, 2 + o], [57 - o, 14], [59 - o, 21], [57 - o, 28], [40, 40 - o], [10 + o, 40 - o], [2 + o, 36 - o]]; tri(c, P(0), K); tri(c, P(3), '#f0483e'); tri(c, [[8, 6], [40, 5], [54, 15], [40, 11], [8, 11]], '#ff9a8a'); Q(c, 11, 11, 28, 20, '#ffd8a0'); Q(c, 14, 9, 21, 24, K); Q(c, 16, 11, 17, 20, '#ffffff'); Q(c, 27, 13, 5, 16, '#5ad0ff'); Q(c, 16, 28, 17, 3, '#c0c8e4'); el(c, 11, 21, 7, 7, K); el(c, 11, 21, 5, 5, '#ffc22b'); el(c, 11, 21, 3, 3, K); Q(c, 53, 14, 6, 14, K); });
function tugDraw(x, y, a) { ART.shade(x + 1, y + 3, 9, 6, .18); ART.put(tgA, x, y, .32, { rot: a }); }
function render() { PP.pad(state === 'play' && !ended && { move: 'STEER' });
  if (state === 'menu' || state === 'levels') return menu();
  water();
  for (const w of wake) { g.globalAlpha = (1 - w.t) * .8; ART.puff(w.x, w.y, 1.6 + w.t * 3, '#e8fbff'); } g.globalAlpha = 1;
  for (const b of barges) bargeDraw(b);
  tugDraw(tug.x, tug.y, tug.a);
  if (tgt) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(tgt.x, tgt.y, 5 + Math.sin(clock * 8), 0, 7); g.stroke(); }
  PP.drawParts();
  PP.rect(0, 0, W, OY, '#24285c'); PP.rect(0, OY - 1, W, 1, K);
  PP.text(L.n, 3, 2, { c: '#ffe066' });
  PP.text('DOCKED ' + barges.filter(b => b.docked).length + '/' + barges.length, 120, 2, { c: '#fff' });
  PP.text(t.toFixed(1) + '  PAR ' + L.par, 196, 2, { c: t <= L.par ? '#7ad05a' : '#ffb84a' });
  if (PP.button('II', W - 20, 0, 20, OY, { fill: '#8ad4ff' })) { state = 'levels'; return; }
  if (PP.button('R', W - 42, 0, 20, OY, { fill: '#8ad4ff' })) { load(li); return; }
  if (li === 0 && t < 6) { ART.panel(48, 148, 224, 25, '#24285c'); PP.text('HOLD WHERE YOU WANT THE TUG TO GO', 160, 154, { a: 'c', c: '#fff' }); PP.text('PUSH THE BARGE INTO ITS BERTH', 160, 163, { a: 'c', c: '#ffe066' }); }
  if (ended && endT > .6) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(70, 38, 180, 94, '#24285c'); PP.rect(71, 39, 178, 23, '#8ae06a');
    PP.text('ALL DOCKED!', 160, 44, { a: 'c', s: 2, c: K });
    const st = stars(); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 70 + 6.8, i < st, 0.88);
    PP.text('TIME ' + t.toFixed(1) + '   PAR ' + L.par, 160, 92, { a: 'c', c: '#c8e8ff' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 106, 70, 18, { fill: '#8ae06a' })) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 106, 70, 18, { fill: '#8ad4ff' })) load(li);
  }
}
function menu() {
  if (!tiles || state === 'menu') { L = LV[0]; tiles = LV[6].m.map(r => r.split('')); berths = {}; }
  ART.pace(); ART.tile(twt, 0, 0, W, H, clock * 4, 0); ART.tile(qyA, 0, 152, W, 28); PP.rect(0, 148, W, 5, '#5a6288'); PP.rect(0, 151, W, 1.4, K); for (let i = 0; i < 8; i++) ART.put(bolA, 20 + i * 40, 160, .3334);
  const bx = 120 + Math.sin(clock * .5) * 40; bargeDraw({ x: bx + 34, y: 120, a: 0, k: 'a', docked: 0, dockT: 0 }); tugDraw(bx + 6, 120, 0);
  bargeDraw({ x: 60, y: 136, a: 0, k: 'b', docked: 0, dockT: 0 }); bargeDraw({ x: 260, y: 100, a: .3, k: 'c', docked: 0, dockT: 0 });
  ART.title(['TUG BOAT'], state === 'menu' ? 18 : 10, ['#ffd23f'], clock, 3);
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); { const y9 = state === 'menu' ? 46 : 40; ART.star(142, y9 + 3, 1, .5); PP.text(tot + '/' + LV.length * 3, 152, y9, { c: '#ffffff', sh: K }); }
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  ART.panel(8, 53, 304, 122, '#24285c');
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 60 + Math.floor(i / 5) * 56, open = i === 0 || (S.stars[i - 1] || 0) > 0;
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 30, { fill: open ? '#8ad4ff' : '#8ad4ff', disabled: !open }) && open) load(i);
    PP.text(l.n.split(' ').pop(), x + 25, y + 33, { a: 'c', c: open ? '#ffffff' : '#a8b0d8' });
    for (let k = 0; k < 3; k++) ART.star(x + 13 + k * 12, y + 43 + 3.4, k < (S.stars[i] || 0), 0.44); });
}
PP.loop(update, render);

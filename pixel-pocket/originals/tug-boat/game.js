/* Tug Boat - an original Pixel Pocket game */
const W = 320, H = 180, T = 16, OY = 12, COLS = 20, ROWS = 10;
PP.screen(W, H, '#2a7ac0');
const g = PP.x, K = '#000';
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
function water() {
  PP.rect(0, 0, W, H, '#2a7ac0');
  for (let i = 0; i < 50; i++) { const x = (i * 71 + Math.sin(clock + i) * 6) % W, y = OY + (i * 37) % (H - OY); PP.rect(x, y, 5, 1, 'rgba(255,255,255,.18)'); }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = tiles[y][x], px = x * T, py = OY + y * T;
    if (c === '#') { PP.rect(px, py, T, T, '#8a8a92'); PP.rect(px, py, T, 3, '#a8a8b0'); PP.rect(px + (y % 2) * 8, py + 7, 1, 9, '#6a6a72'); PP.rect(px, py + 7, T, 1, '#6a6a72');
      const open = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => { const n = (tiles[y + dy] || [])[x + dx]; return n && n !== '#'; });
      if (open && (x + y) % 3 === 0) { PP.rect(px + 6, py + 5, 4, 4, '#4a3a2a'); PP.rect(px + 7, py + 4, 2, 1, '#6a5a4a'); } }
    else if (c === 'r') { PP.rect(px + 2, py + 3, 12, 10, '#6a6a62'); PP.rect(px + 3, py + 2, 9, 4, '#8a8a7a'); PP.rect(px + 1, py + 11, 14, 3, 'rgba(255,255,255,.4)'); }
    else if ('<>^v'.includes(c)) { const o = (clock * 30) % 16; PP.rect(px, py, T, T, '#2470b4'); const h = c === '>' || c === '<'; for (let k = 0; k < 2; k++) { const off = ((c === '>' || c === 'v') ? o : 16 - o) + k * 8; PP.rect(h ? px + off % 16 : px + 4 + k * 6, h ? py + 4 + k * 6 : py + off % 16, h ? 4 : 1, h ? 1 : 4, 'rgba(255,255,255,.35)'); } }
  }
  for (const k in berths) { const b = berths[k], cc = COL[k];
    g.globalAlpha = .25; PP.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, cc); g.globalAlpha = 1;
    for (let x = b.x0; x < b.x1; x += 6) { PP.rect(x, b.y0, 3, 1, cc); PP.rect(x, b.y1 - 1, 3, 1, cc); }
    for (let y = b.y0; y < b.y1; y += 6) { PP.rect(b.x0, y, 1, 3, cc); PP.rect(b.x1 - 1, y, 1, 3, cc); } }
}
function bargeDraw(b) {
  g.save(); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(b.a);
  PP.rect(-21, -8, 42, 16, '#3a2a1a'); PP.rect(-20, -7, 40, 14, '#6a4a2a'); PP.rect(-19, -6, 38, 2, '#8a6a3a');
  const cc = COL[b.k]; for (let i = 0; i < 3; i++) { PP.rect(-16 + i * 11, -4, 9, 8, cc); PP.rect(-16 + i * 11, -4, 9, 2, 'rgba(255,255,255,.4)'); PP.rect(-12 + i * 11, -4, 1, 8, 'rgba(0,0,0,.25)'); }
  PP.rect(18, -2, 3, 4, '#c8c8c8');
  g.restore();
  if (b.dockT > 0 && !b.docked) PP.rect(b.x - 8, b.y - 14, 16 * Math.min(1, b.dockT / .6), 2, '#ffe066');
  if (b.docked) PP.text('★', b.x, b.y - 3, { a: 'c', c: '#fff', sh: K });
}
function tugDraw(x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  PP.rect(-7, -5, 13, 10, '#1a1a1a'); PP.rect(-6, -4, 12, 8, '#e83a3a'); PP.rect(4, -3, 4, 6, '#e83a3a'); PP.rect(7, -2, 2, 4, '#e83a3a');
  PP.rect(-6, -4, 12, 1, '#ff8a7a'); PP.rect(-4, -3, 6, 6, '#f4ecd8'); PP.rect(-2, -2, 2, 4, '#5ac8ff');
  PP.rect(-6, -2, 2, 4, '#2a2a2a'); PP.rect(8, -3, 1, 6, '#2a2a2a');
  g.restore();
}
function render() { PP.pad(state === 'play' && !ended && { move: 'STEER' });
  if (state === 'menu' || state === 'levels') return menu();
  water();
  for (const w of wake) { g.globalAlpha = 1 - w.t; PP.rect(w.x - 1, w.y - 1, 3, 3, '#dff4ff'); } g.globalAlpha = 1;
  for (const b of barges) bargeDraw(b);
  tugDraw(tug.x, tug.y, tug.a);
  if (tgt) { PP.rect(tgt.x - 3, tgt.y, 7, 1, 'rgba(255,255,255,.6)'); PP.rect(tgt.x, tgt.y - 3, 1, 7, 'rgba(255,255,255,.6)'); }
  PP.drawParts();
  PP.rect(0, 0, W, OY, 'rgba(10,30,60,.9)');
  PP.text(L.n, 3, 2, { c: '#ffe066' });
  PP.text('DOCKED ' + barges.filter(b => b.docked).length + '/' + barges.length, 120, 2, { c: '#fff' });
  PP.text(t.toFixed(1) + 's  PAR ' + L.par, 196, 2, { c: t <= L.par ? '#7ad05a' : '#ffb84a' });
  if (PP.button('II', W - 20, 0, 20, OY, { fill: '#2a4a6a' })) { state = 'levels'; return; }
  if (PP.button('R', W - 42, 0, 20, OY, { fill: '#2a4a6a' })) { load(li); return; }
  if (li === 0 && t < 6) { PP.box(50, 150, 220, 22, 'rgba(10,30,60,.9)', '#ffe066'); PP.text('HOLD WHERE YOU WANT THE TUG TO GO', 160, 154, { a: 'c', c: '#fff' }); PP.text('PUSH THE BARGE INTO ITS BERTH', 160, 163, { a: 'c', c: '#ffe066' }); }
  if (ended && endT > .6) {
    PP.box(70, 40, 180, 92, 'rgba(10,30,60,.95)', '#7ad05a');
    PP.text('ALL DOCKED!', 160, 50, { a: 'c', s: 2, c: '#fff', sh: K });
    const st = stars(); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 70, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a5a', sh: K });
    PP.text('TIME ' + t.toFixed(1) + 's   PAR ' + L.par + 's', 160, 92, { a: 'c', c: '#c8e8ff' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 106, 70, 18, { fill: '#3a9a4a' })) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 106, 70, 18, { fill: '#4a5a7a' })) load(li);
  }
}
function menu() {
  if (!tiles || state === 'menu') { L = LV[0]; tiles = LV[6].m.map(r => r.split('')); berths = {}; }
  PP.rect(0, 0, W, H, '#2a7ac0');
  for (let i = 0; i < 50; i++) { const x = (i * 71 + Math.sin(clock + i) * 6) % W, y = (i * 37) % H; PP.rect(x, y, 5, 1, 'rgba(255,255,255,.18)'); }
  PP.rect(0, 150, W, 30, '#8a8a92'); PP.rect(0, 150, W, 3, '#a8a8b0');
  const bx = 120 + Math.sin(clock * .5) * 40; bargeDraw({ x: bx + 34, y: 120, a: 0, k: 'a', docked: 0, dockT: 0 }); tugDraw(bx + 6, 120, 0);
  bargeDraw({ x: 60, y: 136, a: 0, k: 'b', docked: 0, dockT: 0 }); bargeDraw({ x: 260, y: 100, a: .3, k: 'c', docked: 0, dockT: 0 });
  PP.box(80, 14, 160, 36, 'rgba(10,30,60,.88)', '#ffe066');
  PP.text('TUG BOAT', 160, 20, { a: 'c', s: 2, c: '#fff', sh: '#e83a3a' });
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 160, 38, { a: 'c', c: '#ffe066' });
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  g.fillStyle = 'rgba(10,30,60,.94)'; g.fillRect(0, 54, W, 126);
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 60 + Math.floor(i / 5) * 56, open = i === 0 || (S.stars[i - 1] || 0) > 0;
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 30, { fill: open ? '#2a6aa8' : '#3a4a5a', disabled: !open }) && open) load(i);
    PP.text(l.n.split(' ').pop(), x + 25, y + 33, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' });
    for (let k = 0; k < 3; k++) PP.text('★', x + 13 + k * 12, y + 43, { a: 'c', c: k < (S.stars[i] || 0) ? '#ffd23f' : '#3a4a5a' }); });
}
PP.loop(update, render);

/* Ghost Mansion - an original Pixel Pocket puzzle game */
const W = 320, H = 200;
PP.screen(W, H, '#2a2440'); PP.wide = 'free';
const g = PP.x, K = '#1e1e2e', TS = 16;
const ROOMS = [
  { n: 'THE HALLWAY', gh: 'LITTLE PIP', it: 'teddy', m: [
    '#########',
    '#@......#',
    '#.###.#.#',
    '#...#.#I#',
    '#G..#...#',
    '#########'] },
  { n: 'THE PARLOUR', gh: 'LADY LUNA', it: 'locket', m: [
    '##########',
    '#@..#...I#',
    '#...B....#',
    '#...#....#',
    '#G..#....#',
    '##########'] },
  { n: 'THE LIBRARY', gh: 'PROFESSOR BOO', it: 'book', m: [
    '###########',
    '#@...#....#',
    '#..B.O..I.#',
    '#....#....#',
    '#G...######',
    '###########'] },
  { n: 'THE PANTRY', gh: 'COOKIE', it: 'cupcake', m: [
    '###########',
    '#@..#.....#',
    '#.K.D...I.#',
    '#...#.....#',
    '#G..#.....#',
    '###########'] },
  { n: 'THE MUSIC ROOM', gh: 'MAESTRO MIST', it: 'violin', m: [
    '###########',
    '#@...#..I.#',
    '#.B..=....#',
    '#..._#....#',
    '#G...#....#',
    '###########'] },
  { n: 'THE GALLERY', gh: 'SIR WISP', it: 'hat', m: [
    '############',
    '#@..#...#..#',
    '#.B.O.B.O.I#',
    '#...#...#..#',
    '#G..#...####',
    '############'] },
  { n: 'THE KITCHEN', gh: 'GRANNY GLOW', it: 'teapot', m: [
    '############',
    '#@...#..K..#',
    '#.B..O.....#',
    '#....###D###',
    '#G....#..I.#',
    '############'] },
  { n: 'THE BALLROOM', gh: 'TWIRLY', it: 'shoes', m: [
    '############',
    '#@.....#...#',
    '#.B._..=.I.#',
    '#..B._.#...#',
    '#G.....#...#',
    '############'] },
  { n: 'THE NURSERY', gh: 'BABY BOO', it: 'rattle', m: [
    '###########',
    '#G..#######',
    '#...#..I..#',
    '#.@.B..#..#',
    '#..B#.##..#',
    '#...O.....#',
    '###########'] },
  { n: 'THE ATTIC', gh: 'DUSTY', it: 'telescope', m: [
    '#############',
    '#@..O..#..K.#',
    '#.B....=....#',
    '#...._.#....#',
    '#G.....##D###',
    '#......#...I#',
    '#############'] },
  { n: 'THE CONSERVATORY', gh: 'FERN', it: 'flower', m: [
    '#############',
    '#@.#.....#..#',
    '#..B..B..=I.#',
    '#.##.##._#..#',
    '#..O.....#..#',
    '#G...B...####',
    '#############'] },
  { n: 'THE TOWER', gh: 'COUNT CUDDLES', it: 'crown', m: [
    '##############',
    '#@...#....K..#',
    '#.B..O..B....#',
    '#..B.#..##D###',
    '#G._.#..#..=I#',
    '#....#..#...##',
    '##############'] } ];
let save = PP.load('ghost-mansion', { stars: [], open: 1 });
let state = 'menu', ri = 0, R, hist = [], moves = 0, anim = { t: 1, fx: 0, fy: 0 }, freedT = 0, sparkle = [], bump = 0, PAR = [];
function parse(i) { const m = ROOMS[i].m, r = { w: m[0].length, h: m.length, wall: new Set(), holes: new Set(), btn: new Set(), gates: new Set(), doors: new Set(), boxes: [], px: 0, py: 0, gx: 0, gy: 0, ix: -1, iy: -1, kx: -1, ky: -1, key: 0, item: 0, freed: 0 };
  m.forEach((row, y) => [...row].forEach((c, x) => { const k = x + ',' + y; if (c === '#') r.wall.add(k); if (c === 'O') r.holes.add(k); if (c === '_') r.btn.add(k); if (c === '=') r.gates.add(k); if (c === 'D') r.doors.add(k); if (c === 'B') r.boxes.push([x, y]); if (c === '@') { r.px = x; r.py = y; } if (c === 'G') { r.gx = x; r.gy = y; } if (c === 'I') { r.ix = x; r.iy = y; } if (c === 'K') { r.kx = x; r.ky = y; } })); return r; }
function clone(r) { return { ...r, holes: new Set(r.holes), doors: new Set(r.doors), boxes: r.boxes.map(b => b.slice()) }; }
function gateOpen(r) { for (const b of r.btn) if (!r.boxes.some(([x, y]) => x + ',' + y === b)) return false; return true; }
const boxAt = (r, x, y) => r.boxes.findIndex(([a, b]) => a === x && b === y);
/* pure step used by game and solver; returns new state or null */
function step(r, dx, dy) { const nx = r.px + dx, ny = r.py + dy, k = nx + ',' + ny; if (r.wall.has(k)) return null; if (nx === r.gx && ny === r.gy) { if (r.item && !r.freed) { const s = clone(r); s.freed = 1; s.item = 0; return s; } return null; }
  if (r.holes.has(k)) return null; if (r.gates.has(k) && !gateOpen(r)) return null;
  let s = null; if (r.doors.has(k)) { if (!r.key) return null; s = clone(r); s.doors.delete(k); s.key = 0; }
  const bi = boxAt(r, nx, ny); if (bi >= 0) { const bx = nx + dx, by = ny + dy, bk = bx + ',' + by; if (r.wall.has(bk) || boxAt(r, bx, by) >= 0 || r.gates.has(bk) || r.doors.has(bk) || (bx === r.gx && by === r.gy) || (bx === r.ix && by === r.iy && !r.item) || (bx === r.kx && by === r.ky)) return null; s = s || clone(r); if (s.holes.has(bk)) { s.holes.delete(bk); s.boxes.splice(bi, 1); s.filled = (s.filled || 0) + 1; s.fillAt = bk; } else s.boxes[bi] = [bx, by]; }
  s = s || clone(r); s.px = nx; s.py = ny; if (nx === s.kx && ny === s.ky) { s.key = 1; s.kx = -1; } if (nx === s.ix && ny === s.iy && !s.item) { s.item = 1; s.ix = -1; } return s; }
function key(r) { return r.px + ',' + r.py + '|' + r.boxes.map(b => b.join(',')).sort().join(';') + '|' + [...r.holes].sort().join(';') + '|' + [...r.doors].join(';') + '|' + r.key + r.item + r.freed + r.kx + r.ix; }
function solve(i) { const s0 = parse(i), q = [s0], d = new Map([[key(s0), 0]]); while (q.length) { const s = q.shift(), dd = d.get(key(s)); if (s.freed) return dd; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = step(s, dx, dy); if (!n) continue; const k = key(n); if (!d.has(k)) { d.set(k, dd + 1); q.push(n); } } if (d.size > 400000) return -1; } return -1; }
function load(i) { ri = i; R = parse(i); hist = []; moves = 0; state = 'play'; freedT = 0; anim = { t: 1, fx: R.px, fy: R.py }; if (PAR[i] === undefined) PAR[i] = solve(i); PP.sfx('click'); }
function move(dx, dy) { if (anim.t < 1 || R.freed) return; const n = step(R, dx, dy); if (!n) { bump = .15; PP.sfx('tick'); return; } hist.push(R); anim = { t: 0, fx: R.px, fy: R.py }; const hadKey = R.key, hadItem = R.item, nb = n.boxes.length !== R.boxes.length, door = n.doors.size !== R.doors.size; R = n; moves++;
  const Z = TS * SC(), sx = ox() + R.px * Z + Z / 2, sy = oy() + R.py * Z + Z / 2;
  if (R.freed) { freedT = 0.01; PP.sfx('win'); const s = Math.max(1, (moves <= PAR[ri]) ? 3 : moves <= Math.ceil(PAR[ri] * 1.4) ? 2 : 1); stars = s; save.stars[ri] = Math.max(save.stars[ri] || 0, s); save.open = Math.max(save.open, Math.min(ROOMS.length, ri + 2)); PP.save('ghost-mansion', save); }
  else if (!hadKey && R.key) { PP.sfx('coin'); PP.floatText('KEY!', sx, sy - 10, '#ffd23f'); } else if (!hadItem && R.item) { PP.sfx('power'); PP.floatText('FOUND IT!', sx, sy - 10, '#8ae0ff'); PP.burst(sx, sy, 14, ['#8ae0ff', '#fff', '#ffd23f'], 50, .6, 0); } else if (nb) { PP.sfx('boom'); PP.shake(3); const [hx, hy] = R.fillAt.split(',').map(Number); PP.burst(ox() + hx * Z + Z / 2, oy() + hy * Z + Z / 2, 12, ['#8a6a4a', '#c0a070'], 50, .5, 80); } else if (door) { PP.sfx('pop'); } else PP.sfx('jump'); }
let stars = 0;
function undo() { if (!hist.length || R.freed) return; R = hist.pop(); moves = Math.max(0, moves - 1); anim = { t: 1, fx: R.px, fy: R.py }; PP.sfx('pop'); }
const SC = () => Math.min(304 / (R.w * TS), 152 / (R.h * TS), 2), ox = () => Math.floor((W - R.w * TS * SC()) / 2), oy = () => 26 + Math.floor((154 - R.h * TS * SC()) / 2);
const MUS_G = PP.genSong('ghost-mansion', true);
function update(dt) { PP.playSong(MUS_G); if (bump > 0) bump -= dt; if (anim.t < 1) anim.t = Math.min(1, anim.t + dt / .1);
  if (state === 'menu') { for (let i = 0; i < ROOMS.length; i++) { const x = 22 + (i % 4) * 72, y = 56 + Math.floor(i / 4) * 40; if (i < save.open && PP.tapped(x, y, 62, 32)) load(i); } return; }
  if (freedT > 0) { freedT += dt; if (freedT > 1.2 && (PP.ptr.hit || PP.hit('Space', 'Enter'))) { if (PP.ptr.hit && PP.inRect(PP.ptr, 96, 160, 60, 16)) { state = 'menu'; return; } if (ri < ROOMS.length - 1) load(ri + 1); else state = 'menu'; } return; }
  if (PP.tapped(4, 4, 40, 13)) { state = 'menu'; return; } if (PP.tapped(W - 92, 4, 42, 13) || PP.hit('KeyZ', 'Backspace')) undo(); if (PP.tapped(W - 46, 4, 42, 13) || PP.hit('KeyR')) load(ri);
  if (PP.hit('ArrowLeft', 'KeyA')) move(-1, 0); else if (PP.hit('ArrowRight', 'KeyD')) move(1, 0); else if (PP.hit('ArrowUp', 'KeyW')) move(0, -1); else if (PP.hit('ArrowDown', 'KeyS')) move(0, 1);
  else if (PP.ptr.hit && (PP.ptr.y > 20 || PP.ptr.out)) { const Z = TS * SC(), dx = PP.ptr.x - (ox() + R.px * Z + Z / 2), dy = PP.ptr.y - (oy() + R.py * Z + Z / 2); if (Math.abs(dx) > 6 || Math.abs(dy) > 6) { if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy)); } }
  if (PP.ptr.down && !PP.ptr.hit && anim.t >= 1 && (PP.ptr.y > 20 || PP.ptr.out) && state === 'play' && !R.freed) { holdT = (holdT || 0) + dt; if (holdT > .28) { holdT = .2; const Z = TS * SC(), dx = PP.ptr.x - (ox() + R.px * Z + Z / 2), dy = PP.ptr.y - (oy() + R.py * Z + Z / 2); if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy)); } } } else if (!PP.ptr.down) holdT = 0; }
let holdT = 0;
/* ---------- drawing ---------- */
function drawItem(type, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const R2 = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
  if (type === 'teddy') { R2(-5, -6, 4, 4, K); R2(1, -6, 4, 4, K); R2(-4, -5, 2, 2, '#c08a4a'); R2(2, -5, 2, 2, '#c08a4a'); R2(-5, -4, 10, 10, K); R2(-4, -3, 8, 8, '#c08a4a'); R2(-2, -1, 1, 1, K); R2(1, -1, 1, 1, K); R2(-1, 1, 2, 1, K); }
  else if (type === 'locket') { g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(0, -4, 4, Math.PI, 0); g.stroke(); R2(-4, -2, 8, 8, K); R2(-3, -1, 6, 6, '#ffd23f'); R2(-1, 1, 2, 2, '#ff7aa8'); }
  else if (type === 'book') { R2(-5, -5, 10, 11, K); R2(-4, -4, 8, 9, '#a03a5a'); R2(-4, -4, 1, 9, '#ffd23f'); R2(-1, -2, 4, 1, '#ffd23f'); }
  else if (type === 'cupcake') { R2(-4, 0, 8, 6, K); R2(-3, 1, 6, 4, '#c08a4a'); R2(-5, -5, 10, 6, K); R2(-4, -4, 8, 4, '#ff9ac0'); R2(-1, -7, 2, 2, '#ff5a5a'); }
  else if (type === 'violin') { R2(-3, -2, 6, 9, K); R2(-2, -1, 4, 7, '#c06a2a'); R2(-1, -8, 2, 7, K); R2(-1, 2, 2, 1, K); }
  else if (type === 'hat') { R2(-6, 2, 12, 3, K); R2(-4, -5, 8, 8, K); R2(-3, -4, 6, 6, '#3a3a5a'); R2(-5, 3, 10, 1, '#3a3a5a'); R2(-3, 0, 6, 1, '#ff5a5a'); }
  else if (type === 'teapot') { R2(-5, -3, 10, 8, K); R2(-4, -2, 8, 6, '#5ab0ff'); R2(4, -2, 3, 2, K); R2(-7, -1, 3, 2, K); R2(-1, -5, 2, 2, K); }
  else if (type === 'shoes') { R2(-6, 0, 6, 4, K); R2(1, 0, 6, 4, K); R2(-5, 1, 4, 2, '#ff5a8a'); R2(2, 1, 4, 2, '#ff5a8a'); }
  else if (type === 'rattle') { g.fillStyle = K; g.beginPath(); g.arc(0, -3, 5, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -3, 4, 0, 7); g.fill(); R2(-1, 1, 2, 6, K); R2(-2, -4, 1, 1, '#ff5a5a'); }
  else if (type === 'telescope') { g.rotate(-.5); R2(-7, -2, 14, 5, K); R2(-6, -1, 12, 3, '#c0a070'); R2(4, -2, 2, 5, '#ffd23f'); }
  else if (type === 'flower') { R2(0, 0, 1, 7, '#3a8a3a'); for (let a = 0; a < 5; a++) { g.fillStyle = '#ff7aa8'; g.beginPath(); g.arc(Math.cos(a * 1.26) * 3, -3 + Math.sin(a * 1.26) * 3, 2.2, 0, 7); g.fill(); } R2(-1, -4, 2, 2, '#ffd23f'); }
  else if (type === 'crown') { R2(-6, -4, 12, 9, K); R2(-5, -1, 10, 5, '#ffd23f'); R2(-5, -3, 2, 2, '#ffd23f'); R2(-1, -3, 2, 2, '#ffd23f'); R2(3, -3, 2, 2, '#ffd23f'); R2(-1, 1, 2, 2, '#ff5a5a'); }
  g.restore(); }
function drawGhost(x, y, t, happy, sc = 1) { const b = Math.sin(t * 3) * 2; g.save(); g.translate(x, y + b); g.scale(sc, sc); g.fillStyle = K; g.beginPath(); g.arc(0, -2, 7, Math.PI, 0); g.lineTo(7, 6); for (let i = 0; i < 4; i++) { g.lineTo(7 - i * 3.5 - 1.75, 3 + (i % 2) * 2 + Math.sin(t * 6 + i)); g.lineTo(7 - (i + 1) * 3.5, 6); } g.closePath(); g.fill(); g.fillStyle = happy ? '#fffbe0' : '#e8eaff'; g.beginPath(); g.arc(0, -2, 6, Math.PI, 0); g.lineTo(6, 5); for (let i = 0; i < 4; i++) { g.lineTo(6 - i * 3 - 1.5, 2.5 + (i % 2) * 2 + Math.sin(t * 6 + i)); g.lineTo(6 - (i + 1) * 3, 5); } g.closePath(); g.fill(); g.fillStyle = K; if (happy) { g.fillRect(-4, -3, 3, 1); g.fillRect(1, -3, 3, 1); } else { g.fillRect(-3, -4, 2, 3); g.fillRect(1, -4, 2, 3); } g.fillStyle = '#ff9ac0'; g.fillRect(-5, -1, 2, 1); g.fillRect(3, -1, 2, 1); g.fillStyle = K; g.fillRect(-1, 0, 2, 1); g.restore(); }
function drawKid(x, y) { g.fillStyle = '#00000044'; g.fillRect(x + 3, y + 13, 10, 3); g.fillStyle = K; g.fillRect(x + 3, y + 1, 10, 14); g.fillStyle = '#f4c8a0'; g.fillRect(x + 4, y + 3, 8, 5); g.fillStyle = '#7a4a2a'; g.fillRect(x + 4, y + 1, 8, 3); g.fillStyle = K; g.fillRect(x + 6, y + 5, 1, 1); g.fillRect(x + 9, y + 5, 1, 1); g.fillStyle = '#5a8ad0'; g.fillRect(x + 4, y + 8, 8, 5); g.fillStyle = '#ffd23f'; g.fillRect(x + 12, y + 8, 3, 4); g.fillStyle = '#fff6b0'; g.fillRect(x + 13, y + 9, 1, 2); }
function draw() { PP.pad(state === 'play' && !freedT && { grid: 2, b: [['UNDO', 'KeyZ']] }); g.fillStyle = '#2a2440'; g.fillRect(0, 0, W, H); const t = PP.time;
  /* wallpaper */ for (let x = 0; x < W; x += 20) { g.fillStyle = '#322a4c'; g.fillRect(x, 0, 10, H); } g.fillStyle = '#3a2a5a'; for (let x = 10; x < W; x += 20) for (let y = 6; y < H; y += 24) g.fillRect(x - 1, y, 2, 2);
  if (state === 'menu') { PP.text('GHOST MANSION', W / 2, 10, { a: 'c', s: 2, c: '#e8eaff', sh: K }); drawGhost(30, 22, t, true, 1.5); drawGhost(290, 22, t + 1, false, 1.5); PP.text('FREE EVERY FRIENDLY GHOST', W / 2, 34, { a: 'c', c: '#ffd23f' });
    for (let i = 0; i < ROOMS.length; i++) { const x = 22 + (i % 4) * 72, y = 56 + Math.floor(i / 4) * 40, ok = i < save.open; PP.box(x, y, 62, 32, ok ? '#4a3a6a' : '#2a2238', K); if (ok) { drawItem(ROOMS[i].it, x + 12, y + 15); PP.text('' + (i + 1), x + 54, y + 4, { a: 'r', c: '#fff' }); for (let s = 0; s < 3; s++) PP.rect(x + 26 + s * 8, y + 22, 6, 5, s < (save.stars[i] || 0) ? '#ffd23f' : '#00000066'); if (save.stars[i]) drawGhost(x + 40, y + 12, t + i, true, .8); } else PP.text('?', x + 31, y + 12, { a: 'c', c: '#5a4a7a' }); }
    PP.text('ARROWS OR SWIPE TO MOVE  -  Z UNDO  -  R RESTART', W / 2, 186, { a: 'c', c: '#b0a8d0' }); return; }
  const X = 0, Y = 0, sc = SC(); g.save(); g.translate(ox(), oy()); g.scale(sc, sc); g.fillStyle = K; g.fillRect(X - 2, Y - 2, R.w * TS + 4, R.h * TS + 4);
  for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) { const k = x + ',' + y, px = X + x * TS, py = Y + y * TS; if (R.wall.has(k)) { g.fillStyle = '#3e3260'; g.fillRect(px, py, TS, TS); g.fillStyle = '#5e4e88'; g.fillRect(px, py, TS, 3); g.fillStyle = '#2e2448'; g.fillRect(px + (y % 2) * 8, py + 8, 1, 8); g.fillRect(px, py + 8, TS, 1); continue; }
    g.fillStyle = (x + y) % 2 ? '#b07e52' : '#a07048'; g.fillRect(px, py, TS, TS); g.fillStyle = '#00000022'; g.fillRect(px, py + 15, TS, 1);
    if (R.holes.has(k)) { g.fillStyle = K; g.fillRect(px + 1, py + 1, 14, 14); g.fillStyle = '#120e1e'; g.fillRect(px + 2, py + 3, 12, 12); }
    if (R.btn.has(k)) { const on = boxAt(R, x, y) >= 0; g.fillStyle = K; g.fillRect(px + 3, py + 3, 10, 10); g.fillStyle = on ? '#5ad06a' : '#ff5a5a'; g.fillRect(px + 4, py + (on ? 6 : 4), 8, on ? 6 : 8); }
    if (R.gates.has(k)) { const op = gateOpen(R); g.fillStyle = K; for (let i = 0; i < 4; i++) g.fillRect(px + 1 + i * 4, op ? py + 12 : py, 2, op ? 4 : 16); g.fillStyle = op ? '#5ad06a' : '#c0c0d0'; for (let i = 0; i < 4; i++) g.fillRect(px + 1 + i * 4, op ? py + 13 : py + 1, 1, op ? 2 : 14); }
    if (R.doors.has(k)) { g.fillStyle = K; g.fillRect(px + 1, py, 14, 16); g.fillStyle = '#a06a3a'; g.fillRect(px + 2, py + 1, 12, 15); g.fillStyle = '#ffd23f'; g.fillRect(px + 7, py + 7, 2, 3); } }
  if (R.kx >= 0) { const px = X + R.kx * TS, py = Y + R.ky * TS + Math.sin(t * 4) * 1.5; g.fillStyle = K; g.fillRect(px + 3, py + 5, 7, 6); g.fillRect(px + 8, py + 7, 6, 2); g.fillStyle = '#ffd23f'; g.fillRect(px + 4, py + 6, 5, 4); g.fillRect(px + 9, py + 7, 4, 1); g.fillRect(px + 12, py + 8, 1, 2); }
  if (R.ix >= 0) { g.fillStyle = '#8ae0ff33'; g.beginPath(); g.arc(X + R.ix * TS + 8, Y + R.iy * TS + 8, 8 + Math.sin(t * 4), 0, 7); g.fill(); drawItem(ROOMS[ri].it, X + R.ix * TS + 8, Y + R.iy * TS + 9 + Math.sin(t * 3)); }
  for (const [bx, by] of R.boxes) { const px = X + bx * TS, py = Y + by * TS; g.fillStyle = K; g.fillRect(px + 1, py + 1, 14, 15); g.fillStyle = '#b07a4a'; g.fillRect(px + 2, py + 2, 12, 12); g.fillStyle = '#d09a5a'; g.fillRect(px + 2, py + 2, 12, 3); g.fillStyle = '#7a4a2a'; g.fillRect(px + 2, py + 8, 12, 1); g.fillRect(px + 7, py + 5, 2, 9); }
  /* ghost */ const gx = X + R.gx * TS + 8, gy = Y + R.gy * TS + 8; if (!R.freed) { drawGhost(gx, gy, t, false); if (!R.item) { PP.box(gx + 6, gy - 22, 18, 14, '#fff', K); drawItem(ROOMS[ri].it, gx + 15, gy - 15, .7); } else { const b = Math.abs(Math.sin(t * 5)) * 2; PP.text('!', gx + 10, gy - 18 - b, { c: '#ffd23f', sh: K }); } } else { const f = Math.min(1, freedT / 1.2); drawGhost(gx, gy - f * 40, t * 2, true, 1 + f * .3); for (let i = 0; i < 6; i++) { const a = t * 3 + i; g.fillStyle = '#ffd23f'; g.fillRect(gx + Math.cos(a) * 12, gy - f * 40 + Math.sin(a) * 12, 2, 2); } }
  /* player */ const k2 = anim.t, px = X + (anim.fx + (R.px - anim.fx) * k2) * TS + (bump > 0 ? Math.sin(bump * 60) : 0), py = Y + (anim.fy + (R.py - anim.fy) * k2) * TS; drawKid(px, py - (k2 < 1 ? Math.sin(k2 * Math.PI) * 2 : 0)); if (R.item) drawItem(ROOMS[ri].it, px + 8, py - 6, .7); if (R.key) { g.fillStyle = '#ffd23f'; g.fillRect(px + 1, py - 3, 4, 3); }
  g.restore(); /* lantern glow */ const lx = ox() + (px + 13) * sc, ly = oy() + (py + 9) * sc; const grd = g.createRadialGradient(lx, ly, 30, lx, ly, 170); grd.addColorStop(0, 'rgba(20,14,40,0)'); grd.addColorStop(1, 'rgba(20,14,40,.4)'); g.fillStyle = grd; g.fillRect(0, 20, W, H - 20);
  PP.drawParts();
  PP.rect(0, 0, W, 21, '#1a1430'); PP.button('MENU', 4, 4, 40, 13); PP.button('UNDO', W - 92, 4, 42, 13); PP.button('RESET', W - 46, 4, 42, 13); PP.text(ROOMS[ri].n, W / 2 - 20, 3, { a: 'c', c: '#e8eaff' }); PP.text('MOVES ' + moves + '  PAR ' + PAR[ri], W / 2 - 20, 12, { a: 'c', c: moves <= PAR[ri] ? '#ffd23f' : '#b0a8d0' });
  const hint = R.freed ? '' : !R.item ? 'FIND ' + ROOMS[ri].gh + "'S " + ROOMS[ri].it.toUpperCase() : 'BRING IT BACK TO ' + ROOMS[ri].gh + '!'; PP.text(hint, W / 2, 188, { a: 'c', c: '#e8eaff', sh: K });
  if (freedT > 1.2) { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(70, 40, 180, 140, '#3a2a5a', '#ffd23f'); drawGhost(W / 2, 68, t, true, 2); PP.text(ROOMS[ri].gh + ' IS FREE!', W / 2, 92, { a: 'c', c: '#ffd23f' }); PP.text('"THANK YOU FOR FINDING MY ' + ROOMS[ri].it.toUpperCase() + '!"', W / 2, 106, { a: 'c', c: '#e8eaff' }); for (let s = 0; s < 3; s++) PP.text('*', 136 + s * 24, 118, { a: 'c', s: 3, c: s < stars ? '#ffd23f' : '#2a2240' }); PP.text(moves + ' MOVES  -  PAR ' + PAR[ri], W / 2, 146, { a: 'c', c: '#b0a8d0' }); PP.button('ROOMS', 96, 160, 60, 16, { fill: '#c8c8d8' }); PP.button(ri < ROOMS.length - 1 ? 'NEXT' : 'DONE', 164, 160, 60, 16); } }
PP.loop(update, draw);

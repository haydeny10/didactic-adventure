/* Ghost Mansion - an original Pixel Pocket puzzle game */
const W = 320, H = 200;
const g = ART.start(W, H, '#2a2440'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'free'; const TS = 16;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
const IT = { teddy: c => { for (const s of [-1, 1]) { el(c, 24 + s * 11, 9, 7, 7, K); el(c, 24 + s * 11, 9, 5, 5, '#d89a58'); el(c, 24 + s * 13, 30, 7, 6, K); el(c, 24 + s * 13, 30, 5, 4, '#d89a58'); el(c, 24 + s * 9, 42, 7, 6, K); el(c, 24 + s * 9, 42, 5, 4, '#ffd0a0'); } el(c, 24, 33, 13, 12, K); el(c, 24, 33, 11, 10, '#d89a58'); el(c, 24, 34, 6, 6, '#ffd0a0'); el(c, 24, 16, 14, 13, K); el(c, 24, 16, 12, 11, '#d89a58'); el(c, 24, 20, 6, 5, '#ffe4c4'); Q(c, 18, 13, 3, 4, K); Q(c, 27, 13, 3, 4, K); el(c, 24, 18, 2, 2, K); tri(c, [[16, 26], [24, 29], [16, 32]], '#ff5a7a'); tri(c, [[32, 26], [24, 29], [32, 32]], '#ff5a7a'); },
  locket: c => { for (const [w, f] of [[9, K], [5, '#ffd23f']]) { line(c, 8, 4, 24, 20, f, w); line(c, 40, 4, 24, 20, f, w); } const h = (o, f) => { el(c, 16, 24, 11 - o, 10 - o, f); el(c, 32, 24, 11 - o, 10 - o, f); tri(c, [[6 + o, 28], [42 - o, 28], [24, 47 - o * 1.4]], f); }; h(0, K); h(3, '#ffd23f'); el(c, 24, 29, 7, 6, '#ff6a9a'); el(c, 14, 21, 4, 3, '#fff4b0'); }, book: c => { Q(c, 5, 3, 38, 43, K); Q(c, 8, 6, 32, 37, '#e04a7a'); Q(c, 8, 6, 6, 37, '#a82a5a'); Q(c, 14, 38, 26, 5, '#fff4e0'); Q(c, 18, 12, 18, 14, '#ffd23f'); Q(c, 21, 15, 12, 8, '#e04a7a'); Q(c, 26, 26, 4, 18, '#5ad0ff'); }, cupcake: c => { tri(c, [[7, 26], [41, 26], [35, 47], [13, 47]], K); tri(c, [[11, 28], [37, 28], [33, 44], [15, 44]], '#5ad0ff'); for (const x of [17, 24, 31]) line(c, x, 30, x, 43, '#2a90d0', 2); el(c, 24, 24, 21, 9, K); el(c, 24, 15, 15, 10, K); el(c, 24, 24, 18, 6, '#ff9ac8'); el(c, 24, 15, 12, 7, '#ffb8dc'); el(c, 24, 6, 6, 6, K); el(c, 24, 6, 4, 4, '#ff4a5a'); [[14, 23, '#fff'], [22, 17, '#ffd23f'], [31, 24, '#8ae06a'], [29, 14, '#fff']].forEach(([x, y, f]) => Q(c, x, y, 4, 3, f)); }, violin: c => { line(c, 10, 46, 44, 12, K, 5); line(c, 10, 46, 44, 12, '#ffe0a8', 2); Q(c, 18, 0, 8, 22, K); Q(c, 20, 2, 4, 20, '#7a4a2c'); el(c, 22, 22, 11, 8, K); el(c, 22, 36, 14, 11, K); el(c, 22, 22, 8, 5, '#e08a3a'); el(c, 22, 36, 11, 8, '#e08a3a'); Q(c, 18, 24, 8, 8, '#e08a3a'); Q(c, 20, 14, 4, 22, '#3a2030'); Q(c, 14, 38, 3, 4, K); Q(c, 27, 38, 3, 4, K); }, hat: c => { el(c, 24, 38, 22, 8, K); el(c, 24, 37, 19, 5, '#5a5aa8'); Q(c, 10, 6, 28, 33, K); Q(c, 13, 9, 22, 28, '#5a5aa8'); Q(c, 13, 9, 6, 28, '#8a8ae0'); Q(c, 13, 28, 22, 6, '#ff5a6a'); el(c, 24, 9, 11, 3, '#8a8ae0'); }, teapot: c => { line(c, 36, 28, 45, 16, K, 10); line(c, 36, 28, 44, 17, '#5ab8ff', 5); el(c, 9, 28, 9, 9, K); el(c, 9, 28, 4, 4, '#a07048'); el(c, 24, 30, 17, 15, K); el(c, 24, 30, 14, 12, '#5ab8ff'); el(c, 18, 25, 5, 4, '#d0f0ff'); el(c, 24, 16, 9, 4, K); el(c, 24, 11, 4, 4, K); el(c, 24, 11, 2, 2, '#ffd23f'); el(c, 25, 33, 4, 4, '#ff8ac0'); }, shoes: c => { for (const x of [0, 21]) { tri(c, [[x + 2, 12], [x + 13, 8], [x + 14, 24], [x + 26, 30], [x + 26, 40], [x + 2, 40]], K); tri(c, [[x + 5, 15], [x + 11, 12], [x + 11, 26], [x + 23, 32], [x + 23, 37], [x + 5, 37]], '#ff6a9a'); el(c, x + 14, 28, 3, 3, '#ffffff'); } }, rattle: c => { line(c, 24, 26, 24, 44, K, 8); line(c, 24, 26, 24, 43, '#8ad4ff', 4); el(c, 24, 44, 6, 4, K); el(c, 24, 17, 16, 16, K); el(c, 24, 17, 13, 13, '#ffd23f'); Q(c, 11, 15, 26, 5, '#ff6a7a'); el(c, 18, 10, 4, 3, '#ffffff'); }, telescope: c => { line(c, 6, 38, 42, 12, K, 18); line(c, 8, 37, 24, 25, '#e0a85a', 12); line(c, 24, 25, 40, 14, '#7a5ac8', 12); line(c, 23, 26, 26, 24, '#ffd23f', 13); line(c, 38, 15, 41, 13, '#8ae8ff', 11); }, flower: c => { line(c, 24, 22, 24, 47, K, 6); line(c, 24, 22, 24, 46, '#4ac05a', 3); oe(c, 32, 38, 7, 4, '#4ac05a', K); for (const o of [3, 0]) for (let a = 0; a < 5; a++) el(c, 24 + Math.cos(a * 1.257 - 1.57) * 11, 18 + Math.sin(a * 1.257 - 1.57) * 11, 6 + o, 6 + o, o ? K : '#ff7ab8'); el(c, 24, 18, 6, 6, '#ffd23f'); }, crown: c => { tri(c, [[3, 10], [14, 22], [24, 4], [34, 22], [45, 10], [41, 42], [7, 42]], K); tri(c, [[8, 18], [15, 27], [24, 11], [33, 27], [40, 18], [37, 38], [11, 38]], '#ffd23f'); Q(c, 10, 33, 28, 5, '#e09a1a'); [[4, 9], [24, 4], [44, 9]].forEach(([x, y]) => oe(c, x, y, 3, 3, '#ff6a7a')); el(c, 24, 28, 4, 4, '#5ad0ff'); } };
const itA = k => art('gmi' + k, 48, 48, IT[k]);
function drawItem(type, x, y, s = 1) { ART.put(itA(type), x, y, .3 * s); }
const ghA = (h, f) => art('gmg' + h + f, 60, 66, c => { const S = (o, q) => { el(c, 30, 26, 25 - o, 24 - o, q); Q(c, 5 + o, 26, 50 - o * 2, 26, q); for (let k = 0; k < 4; k++) el(c, 11 + k * 12.6, 52 + ((k + f) % 2) * 4, 7 - o * .5, 8 - o, q); }; S(0, K); S(3, h ? '#fff8d0' : '#eaf0ff'); el(c, 44, 34, 8, 16, h ? '#ffe49a' : '#c4d0fa'); el(c, 40, 32, 9, 17, h ? '#fff8d0' : '#eaf0ff'); el(c, 21, 12, 8, 5, '#ffffff'); if (h) { [[20, 24], [40, 24]].forEach(([x, y]) => { line(c, x - 5, y + 2, x, y - 3, K, 3); line(c, x, y - 3, x + 5, y + 2, K, 3); }); el(c, 30, 35, 6, 5, K); el(c, 30, 37, 4, 2, '#ff7a9a'); } else { [[21, 25], [39, 25]].forEach(([x, y]) => { el(c, x, y, 5, 7, K); el(c, x - 1, y - 3, 2, 2, '#ffffff'); }); el(c, 30, 37, 3, 3, K); } el(c, 13, 32, 4, 3, '#ffa8c8'); el(c, 47, 32, 4, 3, '#ffa8c8'); });
function drawGhost(x, y, t, happy, sc = 1) { ART.glow(x, y, 19 * sc, happy ? '#fff0a0' : '#c8d8ff', .5); ART.put(ghA(happy ? 1 : 0, Math.floor(t * 4) % 2), x, y + Math.sin(t * 3) * 2, .285 * sc); }
const GK = { c: '#4a8af0', s: '#f8d0a8', h: '#7a4a2c', p: '#5a4a9a', t: 'curly' }; let kf = 0, kFlip = false; const lanA = art('gmlan', 24, 36, c => { el(c, 12, 7, 8, 7, K); el(c, 12, 7, 5, 4, '#a07048'); Q(c, 2, 10, 20, 26, K); Q(c, 5, 13, 14, 20, '#ffb02a'); Q(c, 8, 16, 8, 14, '#fff8c0'); });
function drawKid(x, y) { const dx = R.px - anim.fx, dy = R.py - anim.fy, w = anim.t < 1; if (w) { kf = dy < 0 ? 3 : 0; kFlip = dx < 0; } ART.shade(x + 8, y + 15, 6, 2, .35); ART.kid(GK, kf === 3 ? 3 : w ? Math.floor(PP.time * 10) % 2 : 0, x + 8, y + 15.4, .74, { flip: kFlip }); const lx = x + (kFlip ? 0 : 15); ART.glow(lx, y + 10, 18, '#ffd87a', .6); ART.put(lanA, lx, y + 10, .24); }
const GT = { wall: c => { Q(c, 0, 0, 48, 48, '#5a4694'); Q(c, 0, 0, 48, 14, '#9a84e0'); Q(c, 0, 0, 48, 4, '#c4b4ff'); Q(c, 0, 14, 48, 3, '#2c2058'); for (const x of [4, 28]) { Q(c, x, 21, 16, 22, '#453478'); Q(c, x, 21, 16, 2, '#33265e'); Q(c, x + 2, 41, 14, 2, '#7a66c0'); } }, floor: c => { Q(c, 0, 0, 48, 48, '#d89a62'); for (let k = 0; k < 4; k++) { Q(c, 0, k * 12, 48, 1, '#f4c08a'); Q(c, 0, k * 12 + 10, 48, 2, '#a86c44'); Q(c, (k * 19 + 8) % 44, k * 12, 2, 11, '#a86c44'); Q(c, (k * 23 + 20) % 36, k * 12 + 5, 9, 1, '#bc8052'); } }, hole: c => { GT.floor(c); tri(c, [[4, 8], [16, 3], [30, 6], [44, 4], [45, 24], [42, 43], [26, 45], [6, 43], [3, 26]], K); tri(c, [[9, 14], [20, 10], [38, 10], [40, 26], [36, 38], [12, 38], [8, 26]], '#120a2c'); tri(c, [[4, 8], [16, 3], [14, 16]], '#a86c44'); tri(c, [[44, 4], [45, 20], [36, 12]], '#a86c44'); }, btn: c => { GT.floor(c); Q(c, 6, 6, 36, 38, K); Q(c, 9, 9, 30, 31, '#a8b0d8'); Q(c, 12, 11, 24, 22, '#ff5a6a'); Q(c, 12, 11, 24, 6, '#ffb0b0'); Q(c, 12, 30, 24, 5, '#b82a4a'); }, btn1: c => { GT.floor(c); Q(c, 6, 6, 36, 38, K); Q(c, 9, 9, 30, 31, '#a8b0d8'); Q(c, 12, 15, 24, 21, '#5ae06a'); }, door: c => { GT.floor(c); Q(c, 2, 0, 44, 48, K); Q(c, 5, 3, 38, 45, '#b8683a'); Q(c, 5, 3, 38, 5, '#f0a870'); Q(c, 10, 12, 12, 14, '#7a4024'); Q(c, 26, 12, 12, 14, '#7a4024'); Q(c, 10, 31, 12, 13, '#7a4024'); Q(c, 26, 31, 12, 13, '#7a4024'); Q(c, 17, 21, 15, 15, K); Q(c, 19, 23, 11, 11, '#ffd23f'); el(c, 24, 27, 2, 2, K); Q(c, 23, 28, 3, 4, K); }, gate: c => { GT.floor(c); Q(c, 0, 4, 48, 6, K); Q(c, 0, 36, 48, 6, K); Q(c, 0, 6, 48, 2, '#d0d8f4'); Q(c, 0, 38, 48, 2, '#d0d8f4'); for (let k = 0; k < 4; k++) { const x = 6 + k * 12; tri(c, [[x - 5, 6], [x, -3], [x + 5, 6]], K); Q(c, x - 4, 2, 8, 46, K); Q(c, x - 2, 2, 4, 44, '#a0acd8'); Q(c, x - 2, 2, 1, 44, '#ffffff'); } }, gate1: c => { GT.floor(c); for (let k = 0; k < 4; k++) { const x = 6 + k * 12; el(c, x, 40, 5, 4, K); el(c, x, 40, 3, 2, '#5ae06a'); } }, box: c => { Q(c, 1, 1, 46, 46, K); Q(c, 4, 4, 40, 40, '#e0a060'); Q(c, 4, 4, 40, 8, '#ffd8a0'); Q(c, 4, 24, 40, 2, '#a86a3a'); Q(c, 4, 38, 40, 6, '#b8743c'); Q(c, 19, 4, 10, 40, '#5a8ae8'); Q(c, 19, 4, 3, 40, '#a8ccff'); Q(c, 14, 18, 20, 13, K); Q(c, 16, 20, 16, 9, '#ffd23f'); Q(c, 23, 22, 3, 5, K); }, key: c => { el(c, 15, 24, 12, 12, K); el(c, 15, 24, 9, 9, '#ffd23f'); el(c, 15, 24, 5, 5, K); Q(c, 24, 19, 24, 9, K); Q(c, 24, 21, 21, 5, '#ffd23f'); Q(c, 34, 24, 13, 12, K); Q(c, 36, 25, 4, 8, '#ffd23f'); Q(c, 42, 25, 3, 7, '#ffd23f'); el(c, 11, 18, 3, 2, '#fff8c0'); } };
const gt = (k, px, py) => g.drawImage(art('gmt' + k, 48, 48, GT[k]), px, py, 16.06, 16.06);
function draw() { PP.pad(state === 'play' && !freedT && { grid: 2, b: [['UNDO', 'KeyZ']] }); const t = PP.time; ART.pace(); still('gmwp', c => { Q(c, 0, 0, 960, 600, '#4a3888'); for (let x = 0; x < 960; x += 96) { Q(c, x, 0, 48, 600, '#54409a'); for (let y = 20; y < 600; y += 72) for (const [X, Y] of [[x + 24, y], [x + 72, y + 36]]) { tri(c, [[X, Y - 14], [X + 10, Y], [X, Y + 14], [X - 10, Y]], '#6a54b4'); el(c, X - 10, Y + 8, 4, 4, '#6a54b4'); el(c, X + 10, Y + 8, 4, 4, '#6a54b4'); el(c, X, Y, 3, 3, '#9a84e0'); } } for (let y = 0; y < 6; y++) Q(c, 0, y * 20, 960, 20, 'rgba(20,10,60,' + (.42 - y * .07) + ')'); });
  if (state === 'menu') { ART.title(['GHOST MANSION'], 9, ['#f0f0ff'], t, 2.6); drawGhost(30, 22, t, true, 1.5); drawGhost(290, 22, t + 1, false, 1.5); PP.text('FREE EVERY FRIENDLY GHOST', W / 2, 38, { a: 'c', c: '#ffd23f', sh: K });
    for (let i = 0; i < ROOMS.length; i++) { const x = 22 + (i % 4) * 72, y = 56 + Math.floor(i / 4) * 40, ok = i < save.open; PP.button(ok ? '' : 'LOCKED', x, y, 62, 32, { fill: ok ? '#d8c4ff' : '#8ad4ff', disabled: !ok }); if (ok) { drawItem(ROOMS[i].it, x + 12, y + 15); PP.text('' + (i + 1), x + 56, y + 4, { a: 'r', c: K }); for (let s = 0; s < 3; s++) ART.star(x + 28 + s * 11, y + 24, s < (save.stars[i] || 0), .4); if (save.stars[i]) drawGhost(x + 40, y + 12, t + i, true, .8); } }
    PP.text('ARROWS OR SWIPE TO MOVE  -  Z UNDO  -  R RESTART', W / 2, 186, { a: 'c', c: '#ffffff', sh: K }); return; }
  const X = 0, Y = 0, sc = SC(); g.save(); g.translate(ox(), oy()); g.scale(sc, sc); PP.rect(X, Y + 3, R.w * TS + 4, R.h * TS + 3, 'rgba(10,6,40,.4)'); PP.rect(X - 2, Y - 2, R.w * TS + 4, R.h * TS + 4, K);
  for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) { const k = x + ',' + y, px = X + x * TS, py = Y + y * TS; if (R.wall.has(k)) { gt('wall', px, py); continue; } gt(R.holes.has(k) ? 'hole' : R.btn.has(k) ? (boxAt(R, x, y) >= 0 ? 'btn1' : 'btn') : R.gates.has(k) ? (gateOpen(R) ? 'gate1' : 'gate') : R.doors.has(k) ? 'door' : 'floor', px, py); if (R.wall.has(x + ',' + (y - 1)) && !R.holes.has(k)) PP.rect(px, py, TS, 3, 'rgba(40,10,60,.28)'); if (R.wall.has((x - 1) + ',' + y) && !R.holes.has(k)) PP.rect(px, py, 2, TS, 'rgba(40,10,60,.2)'); }
  if (R.kx >= 0) { const px = X + R.kx * TS + 8, py = Y + R.ky * TS + 8 + Math.sin(t * 4) * 1.5; ART.glow(px, py, 13, '#ffe27a', .6); ART.put(art('gmtkey', 48, 48, GT.key), px, py, .3); }
  if (R.ix >= 0) { ART.glow(X + R.ix * TS + 8, Y + R.iy * TS + 8, 15 + Math.sin(t * 4), '#a8f0ff', .75); drawItem(ROOMS[ri].it, X + R.ix * TS + 8, Y + R.iy * TS + 9 + Math.sin(t * 3)); }
  for (const [bx, by] of R.boxes) { ART.shade(bx * TS + 8.6, by * TS + 15, 8, 2, .3); gt('box', X + bx * TS, Y + by * TS); }
  /* ghost */ const gx = X + R.gx * TS + 8, gy = Y + R.gy * TS + 8; if (!R.freed) { drawGhost(gx, gy, t, false); if (!R.item) { PP.box(gx + 6, gy - 22, 18, 14, '#fff', K); drawItem(ROOMS[ri].it, gx + 15, gy - 15, .7); } else { const b = Math.abs(Math.sin(t * 5)) * 2; PP.text('!', gx + 10, gy - 18 - b, { c: '#ffd23f', sh: K }); } } else { const f = Math.min(1, freedT / 1.2); drawGhost(gx, gy - f * 40, t * 2, true, 1 + f * .3); for (let i = 0; i < 6; i++) { const a = t * 3 + i; ART.star(gx + Math.cos(a) * 13, gy - f * 40 + Math.sin(a) * 13, 1, .25); } }
  /* player */ const k2 = anim.t, px = X + (anim.fx + (R.px - anim.fx) * k2) * TS + (bump > 0 ? Math.sin(bump * 60) : 0), py = Y + (anim.fy + (R.py - anim.fy) * k2) * TS; drawKid(px, py - (k2 < 1 ? Math.sin(k2 * Math.PI) * 2 : 0)); if (R.item) drawItem(ROOMS[ri].it, px + 8, py - 9, .7); if (R.key) ART.put(art('gmtkey', 48, 48, GT.key), px, py - 4, .2);
  g.restore(); /* lantern glow */ const lx = ox() + (px + 13) * sc, ly = oy() + (py + 9) * sc; const grd = g.createRadialGradient(lx, ly, 30, lx, ly, 170); grd.addColorStop(0, 'rgba(20,14,40,0)'); grd.addColorStop(1, 'rgba(24,12,70,.38)'); g.fillStyle = grd; g.fillRect(0, 20, W, H - 20);
  PP.drawParts();
  ART.hud(21); PP.button('MENU', 4, 4, 40, 13); PP.button('UNDO', W - 92, 4, 42, 13); PP.button('RESET', W - 46, 4, 42, 13); PP.text(ROOMS[ri].n, W / 2 - 20, 3, { a: 'c', c: '#e8eaff' }); PP.text('MOVES ' + moves + '  PAR ' + PAR[ri], W / 2 - 20, 12, { a: 'c', c: moves <= PAR[ri] ? '#ffd23f' : '#b0a8d0' });
  const hint = R.freed ? '' : !R.item ? 'FIND ' + ROOMS[ri].gh + "'S " + ROOMS[ri].it.toUpperCase() : 'BRING IT BACK TO ' + ROOMS[ri].gh + '!'; PP.text(hint, W / 2, 188, { a: 'c', c: '#e8eaff', sh: K });
  if (freedT > 1.2) { PP.rect(0, 0, W, H, 'rgba(22,14,72,.5)'); ART.panel(40, 34, 240, 148, '#24285c'); PP.rect(41, 35, 238, 16, '#8ae06a'); PP.text(ROOMS[ri].gh + ' IS FREE!', W / 2, 40, { a: 'c', c: K }); drawGhost(W / 2, 77, t, true, 1.9); PP.text('THANK YOU FOR FINDING MY ' + ROOMS[ri].it.toUpperCase() + '!', W / 2, 104, { a: 'c', c: '#e8eaff' }); for (let s = 0; s < 3; s++) ART.star(136 + s * 24, 126, s < stars, .85); PP.text(moves + ' MOVES  -  PAR ' + PAR[ri], W / 2, 145, { a: 'c', c: '#b0a8d0' }); PP.button('ROOMS', 96, 160, 60, 16, { fill: '#c8c8d8' }); PP.button(ri < ROOMS.length - 1 ? 'NEXT' : 'DONE', 164, 160, 60, 16); } }
PP.loop(update, draw);

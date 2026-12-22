/* Pixel Parkour - an original Pixel Pocket platformer */
const W = 320, H = 200;
PP.screen(W, H, '#2a3a6a');
const g = PP.x;
const T = 8, ROWS = 12, OY = 4, VW = 160;
/* chunks: 12 rows (world rows 10..21), 16 cols. # solid, ^ spike, - one-way, o coin, B bounce, X crumble, M moving platform, C checkpoint, F finish */
const E = '................', G = '################';
const CH = {
  flat: [E, E, E, E, E, E, '......o.o.o.....', E, E, G, G, G],
  gap: [E, E, E, E, E, '.......oo.......', E, E, E, '######....######', '######....######', '######....######'],
  box: [E, E, E, E, E, '.......oooo.....', '......######....', '......######....', '......######....', G, G, G],
  spikes: [E, E, E, E, E, '......oooo......', E, E, '.....^^^^.......', G, G, G],
  pillars: [E, E, E, E, '....o.....o.....', E, '....##....##....', '....##....##....', '....##....##....', '######....##..##', '######....##..##', '######....##..##'],
  bounce: [E, E, '..........####..', '..........####..', '..........####..', '..........####..', '..........####..', '..........####..', '.......B..####..', G, G, G],
  ladder: [E, '..........oo....', E, '..........--....', E, '......--........', E, '...--...........', '..^^^^^^^^^^^^..', G, G, G],
  crumble: [E, E, E, E, E, E, '.....o..o..o....', E, E, '###XXXXXXXXXX###', '###..........###', '###..........###'],
  mover: [E, E, E, E, E, E, '......o..o......', E, '....M...........', '###..........###', '###..........###', '###..........###'],
  hops: [E, E, E, E, E, '...o.....o......', E, E, E, '##.....##.....##', '##.....##.....##', '##.....##.....##'],
  tower: [E, E, E, '.......oo.......', '......####......', '......#..#......', '...--.#..#.--...', '......#..#......', '..^...#..#...^..', G, G, G],
  climb: [E, '.............o..', '............###.', '........--..###.', '............###.', '....--......###.', '............###.', '............###.', '.B........^^###.', G, G, G],
  spikepit: [E, E, E, E, E, '....o.o.o.o.....', E, '....---..---....', E, '###..........###', '###^^^^^^^^^^###', '################'],
  cp: [E, E, E, E, E, E, E, E, '........C.......', G, G, G],
  fin: [E, E, E, E, E, E, E, E, '..........F.....', G, G, G],
};
const EASY = ['flat', 'gap', 'box', 'spikes', 'hops'], MID = ['pillars', 'bounce', 'ladder', 'crumble', 'tower', 'spikepit'], HARD = ['mover', 'climb', 'crumble', 'pillars', 'spikepit'];
const LEVELS = 12;
let save = PP.load('pixel-parkour', { unlocked: 1, best: [], stars: [] });
let tiles, cols, movers, crumbles, coinsTot, coinsGot, pl, cam, level, time, deaths, cp, state = 'menu', fin, flags, parT, trail = [];
function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function buildLevel(n) {
  const r = rng(n * 7 + 3), list = ['flat']; const count = 6 + Math.floor(n * .7);
  for (let i = 0; i < count; i++) { const pool = n < 2 ? EASY : n < 5 ? (r() < .55 ? EASY : MID) : n < 8 ? (r() < .3 ? EASY : r() < .75 ? MID : HARD) : (r() < .5 ? MID : HARD); let pick; do { pick = pool[Math.floor(r() * pool.length)]; } while (pick === list[list.length - 1]); list.push(pick); if (i % 3 === 2 && i < count - 1) list.push('cp'); }
  list.push('fin'); cols = list.length * 16; tiles = []; for (let y = 0; y < ROWS; y++) tiles.push(new Array(cols).fill('.'));
  movers = []; crumbles = {}; coinsTot = 0; flags = [];
  list.forEach((name, ci) => CH[name].forEach((row, ry) => { for (let x = 0; x < 16; x++) { const ch = row[x], wx = ci * 16 + x, wy = ry; if (ch === 'M') { movers.push({ x: wx * T, y: wy * T, x0: wx * T, x1: (wx + 6) * T, w: 3 * T, v: 30, dx: 0 }); continue; } if (ch === 'o') coinsTot++; if (ch === 'C' || ch === 'F') flags.push({ x: wx * T, y: wy * T, k: ch, on: false }); tiles[wy][wx] = ch; } }));
  parT = list.length * 2.4;
}
function start(n) { level = n; buildLevel(n); coinsGot = 0; time = 0; deaths = 0; cp = { x: 3 * T, y: 9 * T }; spawn(); state = 'play'; fin = 0; PP.sfx('click'); }
function spawn() { pl = { x: cp.x, y: cp.y - 12, vx: 0, vy: 0, w: 6, h: 10, on: false, coyote: 0, buf: 0, wall: 0, face: 1, jumps: 0, dead: 0, ride: null, anim: 0 }; }
const tileAt = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); if (tx < 0 || tx >= cols) return '#'; if (ty < 0) return '.'; if (ty >= ROWS) return '.'; return tiles[ty][tx]; };
const isSolid = (c) => c === '#' || c === 'X';
function die() { if (pl.dead) return; pl.dead = .7; deaths++; PP.sfx('hit'); PP.shake(4); PP.burst(pl.x - cam + 3, pl.y + OY + 5, 14, ['#ff5a6a', '#ffd23f', '#fff'], 80, .5, 120); }
function collide(axis) { const x0 = pl.x, y0 = pl.y, x1 = pl.x + pl.w - .01, y1 = pl.y + pl.h - .01;
  for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++) for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) { const c = tileAt(tx * T, ty * T);
    if (isSolid(c)) { if (axis === 'x') { if (pl.vx > 0) pl.x = tx * T - pl.w; else if (pl.vx < 0) pl.x = (tx + 1) * T; pl.hitWall = pl.vx > 0 ? 1 : -1; pl.vx = 0; } else { if (pl.vy > 0) { pl.y = ty * T - pl.h; pl.on = true; if (c === 'X' && !crumbles[tx + ',' + ty]) crumbles[tx + ',' + ty] = .45; } else if (pl.vy < 0) pl.y = (ty + 1) * T; pl.vy = 0; } return true; }
    if (c === '-' && axis === 'y' && pl.vy > 0 && y0 + pl.h - pl.vy / 60 <= ty * T + 1 && !(PP.dn() && PP.down('ArrowDown', 'KeyS'))) { pl.y = ty * T - pl.h; pl.vy = 0; pl.on = true; return true; } }
  return false; }
const MUS_P = { sc: [64,66,67,69,71,72,74,76,78,79], m: ['0.0.2.0.3.0.4.3.','2.2.4.2.5.4.2...','0.0.2.0.3.0.4.6.','7.6.4.3.4.2.0...'], b: [40,36,38,35], st: .115 }, MUS_C = { sc: [64,66,67,69,71,72,74,76,78,79], m: ['0.0.2.0.3.0.4.3.','2.2.4.2.5.4.2...','0.0.2.0.3.0.4.6.','7.6.4.3.4.2.0...'], b: [40,36,38,35], st: .115 , st: .19, w: 'triangle', drums: 0, v: .8 };
function update(dt) { PP.playSong((state === 'play') ? MUS_P : MUS_C);
  if (state === 'menu') { for (let i = 0; i < LEVELS; i++) { const x = 34 + (i % 6) * 44, y = 74 + Math.floor(i / 6) * 50; if (i < save.unlocked && PP.tapped(x - 16, y - 16, 32, 32)) start(i); } return; }
  if (state === 'done') { if (PP.tapped(100, 140, 56, 16)) state = 'menu'; if (PP.tapped(164, 140, 56, 16) || PP.hit('Enter', 'Space')) start(Math.min(LEVELS - 1, level + (fin ? 1 : 0))); return; }
  if (PP.tapped(W - 34, 2, 32, 12)) { state = 'menu'; return; }
  if (PP.hit('KeyR')) { die(); }
  time += dt;
  for (const k in crumbles) { crumbles[k] -= dt; if (crumbles[k] <= 0 && crumbles[k] > -50) { const [x, y] = k.split(',').map(Number); tiles[y][x] = '.'; crumbles[k] = -99; PP.burst(x * T + 4 - cam, y * T + 4 + OY, 5, ['#b08a6a', '#8a6a4a'], 40, .4, 150); PP.sfx('tick'); } }
  for (const m of movers) { const ox = m.x; m.x += m.v * dt; if (m.x > m.x1 || m.x < m.x0) { m.v *= -1; m.x = PP.clamp(m.x, m.x0, m.x1); } m.dx = m.x - ox; }
  if (pl.dead) { pl.dead -= dt; if (pl.dead <= 0) { spawn(); /* restore crumbles */ for (const k in crumbles) { const [x, y] = k.split(',').map(Number); tiles[y][x] = 'X'; } crumbles = {}; } return; }
  const L = PP.down('ArrowLeft', 'KeyA', 'VL'), R = PP.down('ArrowRight', 'KeyD', 'VR'); const jumpHit = PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'VJ'), jumpHeld = PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'VJ');
  const acc = pl.on ? 900 : 600, max = 92; if (L) { pl.vx = Math.max(-max, pl.vx - acc * dt); pl.face = -1; } else if (R) { pl.vx = Math.min(max, pl.vx + acc * dt); pl.face = 1; } else { const f = (pl.on ? 1100 : 300) * dt; pl.vx = Math.abs(pl.vx) < f ? 0 : pl.vx - Math.sign(pl.vx) * f; }
  if (jumpHit) pl.buf = .12; else pl.buf -= dt; pl.coyote = pl.on ? .09 : pl.coyote - dt;
  const sliding = !pl.on && pl.wall && ((pl.wall > 0 && R) || (pl.wall < 0 && L)) && pl.vy > 0;
  if (pl.buf > 0 && pl.coyote > 0) { pl.vy = -262; pl.buf = 0; pl.coyote = 0; pl.on = false; PP.sfx('jump'); }
  else if (pl.buf > 0 && !pl.on && pl.wall) { pl.vy = -245; pl.vx = -pl.wall * 120; pl.buf = 0; pl.face = -pl.wall; PP.sfx('jump'); PP.burst(pl.x - cam + 3, pl.y + OY + 5, 4, ['#fff'], 30, .25, 0); }
  if (!jumpHeld && pl.vy < -100) pl.vy = -100;
  pl.vy = Math.min(sliding ? 50 : 320, pl.vy + 900 * dt);
  if (pl.ride) pl.x += pl.ride.dx;
  pl.hitWall = 0; pl.x += pl.vx * dt; collide('x');
  pl.on = false; pl.ride = null; pl.y += pl.vy * dt; collide('y');
  for (const m of movers) if (pl.vy >= 0 && pl.x + pl.w > m.x && pl.x < m.x + m.w && pl.y + pl.h >= m.y && pl.y + pl.h <= m.y + 5) { pl.y = m.y - pl.h; pl.vy = 0; pl.on = true; pl.ride = m; }
  /* wall check */ pl.wall = 0; if (!pl.on) { if (isSolid(tileAt(pl.x + pl.w + 1, pl.y + 2)) || isSolid(tileAt(pl.x + pl.w + 1, pl.y + pl.h - 2))) pl.wall = 1; else if (isSolid(tileAt(pl.x - 1, pl.y + 2)) || isSolid(tileAt(pl.x - 1, pl.y + pl.h - 2))) pl.wall = -1; }
  /* tiles touched */ for (const [ox, oy] of [[1, 1], [pl.w - 1, 1], [1, pl.h - 1], [pl.w - 1, pl.h - 1], [pl.w / 2, pl.h / 2]]) { const tx = Math.floor((pl.x + ox) / T), ty = Math.floor((pl.y + oy) / T); if (ty < 0 || ty >= ROWS || tx < 0 || tx >= cols) continue; const c = tiles[ty][tx];
    if (c === '^' && (pl.y + oy) % T > 3) die(); if (c === 'o') { tiles[ty][tx] = '.'; coinsGot++; PP.sfx('coin'); PP.burst(tx * T + 4 - cam, ty * T + 4 + OY, 5, ['#ffd23f', '#fff'], 40, .3, 0); } }
  const below = tileAt(pl.x + pl.w / 2, pl.y + pl.h + 1); if (pl.on && below === 'B') { pl.vy = -410; pl.on = false; PP.sfx('power'); }
  for (const f of flags) if (!f.on && Math.abs(pl.x + 3 - (f.x + 4)) < 8 && Math.abs(pl.y - f.y) < 16) { f.on = true; if (f.k === 'C') { cp = { x: f.x, y: f.y + T }; PP.sfx('power'); PP.floatText('CHECKPOINT', f.x - cam + 4, f.y + OY - 10, '#9fffb0'); } else finish(); }
  if (pl.y > ROWS * T + 10) die();
  pl.anim += Math.abs(pl.vx) * dt; trail.push([pl.x, pl.y]); if (trail.length > 5) trail.shift();
}
function finish() { fin = 1; state = 'done'; const st = (time <= parT ? 1 : 0) + (deaths === 0 ? 1 : 0) + (coinsGot === coinsTot ? 1 : 0); doneStars = st; save.stars[level] = Math.max(save.stars[level] || 0, st); save.best[level] = save.best[level] ? Math.min(save.best[level], time) : time; save.unlocked = Math.max(save.unlocked, Math.min(LEVELS, level + 2)); PP.save('pixel-parkour', save); PP.sfx('win'); }
let doneStars = 0;
const RUN = [['..kkk..', '.kssk..', '.kwsk..', '..kk...', '.krrrk.', 'k.rrr.k', '..rrr..', '..bkb..', '.b...b.', 'kk...kk'], ['..kkk..', '.kssk..', '.kwsk..', '..kk...', '.krrrk.', '.krrr.k', '..rrr..', '..bb...', '..b.b..', '.kk.kk.'], ['..kkk..', '.kssk..', '.kwsk..', '..kk...', 'kkrrrk.', '..rrr.k', '..rrr..', '.bb.b..', 'kb...b.', '.....kk']];
const PAL = { k: '#1e1e2e', s: '#f4c8a0', w: '#ff5a6a', r: '#ff9a3a', b: '#3a5aa0' };
const FR = RUN.map(r => PP.sprite(r, PAL, 1)), FRF = FR.map(f => PP.flip ? PP.flip(f) : f);
PP.vbuttons([{ k: 'VL', x: 4, y: 160, w: 34, h: 34, label: '<' }, { k: 'VR', x: 44, y: 160, w: 34, h: 34, label: '>' }, { k: 'VJ', x: W - 50, y: 154, w: 46, h: 40, label: 'JUMP' }]);
const PTH = [{ sky: ['#2a3a6a', '#ff9a6a'], sun: '#ffe0a0', b: ['#5a4a7a', '#3a3a6a'], win: '#ffd23f55' }, { sky: ['#0a0e24', '#2a2050'], sun: '#f4f0d8', b: ['#1e1a3a', '#141228'], win: '#ff5ad0aa', night: 1 }, { sky: ['#5a6a8a', '#c8b8c0'], sun: '', b: ['#6a7088', '#4a5068'], win: '#ffe8a055', rain: 1 }];
const PSTARS = Array.from({ length: 40 }, () => [Math.random() * 320, Math.random() * 110, Math.random() * 6]); let prain = [];
function bg() { const th = PTH[state === 'menu' ? 0 : Math.min(2, Math.floor((level || 0) / 4))], T = PP.time; const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, th.sky[0]); grd.addColorStop(1, th.sky[1]); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  if (th.night) { for (const [x, y, p] of PSTARS) { g.globalAlpha = .4 + Math.sin(T * 3 + p) * .4; g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); } g.globalAlpha = 1; }
  if (th.sun) { g.fillStyle = th.sun + '44'; g.beginPath(); g.arc(250, 70, 26, 0, 7); g.fill(); g.fillStyle = th.sun; g.beginPath(); g.arc(250, 70, 18, 0, 7); g.fill(); if (th.night) { g.fillStyle = th.sky[0]; g.beginPath(); g.arc(258, 64, 15, 0, 7); g.fill(); } }
  for (let i = 0; i < 3; i++) { const bx = ((T * (14 + i * 5) + i * 120) % 400) - 40, by = 40 + i * 18 + Math.sin(T * 2 + i) * 4, f = Math.floor(T * 8 + i) % 2; g.fillStyle = th.night ? '#3a3460' : '#2a2a40'; g.fillRect(bx, by, 3, 1); g.fillRect(bx - 2, by - f, 2, 1); g.fillRect(bx + 3, by - f, 2, 1); }
  const cx = (cam || 0) * 2; for (let layer = 0; layer < 2; layer++) { const sp = layer ? .5 : .25, col = th.b[layer], base = layer ? 150 : 130; for (let i = -1; i < 14; i++) { g.fillStyle = col; const bx = Math.floor(i * 30 - (cx * sp) % 30), k = Math.floor(i + cx * sp / 30), h = 30 + ((k * 37) % 50) + layer * 10, top = base - h + 40; g.fillRect(bx, top, 26, h + 60);
      const deco = ((k * 13) % 5 + 5) % 5; if (deco === 0) { g.fillRect(bx + 8, top - 10, 10, 8); g.fillRect(bx + 9, top - 12, 8, 2); g.fillRect(bx + 9, top - 2, 1, 2); g.fillRect(bx + 16, top - 2, 1, 2); } else if (deco === 1) { g.fillRect(bx + 12, top - 14, 1, 14); g.fillStyle = Math.floor(T * 2 + k) % 2 ? '#ff3a3a' : '#5a1a1a'; g.fillRect(bx + 11, top - 15, 3, 2); g.fillStyle = col; } else if (deco === 2) g.fillRect(bx + 3, top - 4, 8, 4);
      if (layer) { g.fillStyle = th.win; for (let wy = top + 6; wy < 200; wy += 8) for (let wx = 3; wx < 24; wx += 6) if (((k * 7 + wx + wy) % 5) === 0) g.fillRect(bx + wx, wy, 3, 4); if (th.night && k % 3 === 0) { g.fillStyle = ['#ff5ad0', '#5ad0ff', '#ffd23f'][((k % 9) + 9) % 9 / 3 | 0]; g.fillRect(bx + 4, top + 10, 18, 3); } } } }
  if (th.rain) { if (prain.length < 60) for (let i = 0; i < 60; i++) prain.push([Math.random() * W, Math.random() * H]); g.strokeStyle = 'rgba(220,230,255,.3)'; g.beginPath(); for (const r of prain) { r[0] -= 2; r[1] += 6; if (r[1] > H) { r[1] = -4; r[0] = Math.random() * (W + 40); } g.moveTo(r[0], r[1]); g.lineTo(r[0] + 2, r[1] - 6); } g.stroke(); } }
function draw() {
  bg();
  if (state === 'menu') { PP.text('PIXEL PARKOUR', W / 2, 14, { a: 'c', s: 3, c: '#fff', sh: '#1e1e2e' }); PP.text('PICK A COURSE', W / 2, 44, { a: 'c', c: '#ffd23f', sh: '#1e1e2e' });
    for (let i = 0; i < LEVELS; i++) { const x = 34 + (i % 6) * 44, y = 74 + Math.floor(i / 6) * 50, open = i < save.unlocked; PP.box(x - 16, y - 16, 32, 32, open ? '#ff9a3a' : '#4a4a6a', '#1e1e2e', open ? '#ffc080' : 0); PP.text(open ? '' + (i + 1) : '-', x, y - 6, { a: 'c', s: 2, c: '#fff', sh: '#1e1e2e' });
      for (let s = 0; s < 3; s++) PP.rect(x - 8 + s * 6, y + 10, 4, 4, s < (save.stars[i] || 0) ? '#ffd23f' : '#00000066'); if (save.best[i]) PP.text(save.best[i].toFixed(1), x, y + 19, { a: 'c', c: '#fff', sh: '#1e1e2e' }); }
    PP.text('STARS: BEAT PAR TIME - NO FALLS - ALL COINS', W / 2, 180, { a: 'c', c: '#fff', sh: '#1e1e2e' }); return; }
  cam = PP.clamp(pl.x - 60, 0, cols * T - VW);
  g.save(); g.scale(2, 2);
  const c0 = Math.floor(cam / T), c1 = c0 + VW / T + 1;
  for (let y = 0; y < ROWS; y++) for (let x = c0; x <= c1 && x < cols; x++) { const c = tiles[y][x], px = x * T - Math.round(cam), py = y * T + OY;
    if (c === '#') { const top = y === 0 || !isSolid(tiles[y - 1][x]); g.fillStyle = '#5a4a5a'; g.fillRect(px, py, T, T); g.fillStyle = '#6a5a6a'; g.fillRect(px + (y % 2 ? 0 : 4), py + 1, 3, 2); g.fillRect(px + (y % 2 ? 4 : 0), py + 5, 3, 2); if (top) { g.fillStyle = '#9a9ab0'; g.fillRect(px, py, T, 2); g.fillStyle = '#c8c8d8'; g.fillRect(px, py, T, 1); } }
    else if (c === 'X') { const k = crumbles[x + ',' + y], sh = k > 0 ? PP.rnd(-1, 1) : 0; g.fillStyle = '#1e1e2e'; g.fillRect(px + sh, py, T, T); g.fillStyle = '#b08a6a'; g.fillRect(px + 1 + sh, py + 1, T - 2, T - 3); g.fillStyle = '#8a6a4a'; g.fillRect(px + 3 + sh, py + 2, 1, 4); }
    else if (c === '^') { g.fillStyle = '#d8d8e8'; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(px + i * 4, py + T); g.lineTo(px + i * 4 + 2, py + 2); g.lineTo(px + i * 4 + 4, py + T); g.fill(); } g.fillStyle = '#ff5a6a'; g.fillRect(px + 2, py + 2, 1, 1); g.fillRect(px + 6, py + 2, 1, 1); }
    else if (c === '-') { g.fillStyle = '#1e1e2e'; g.fillRect(px, py, T, 4); g.fillStyle = '#ffc22b'; g.fillRect(px, py, T, 3); g.fillStyle = '#1e1e2e'; g.fillRect(px + 2, py, 1, 3); g.fillRect(px + 6, py, 1, 3); }
    else if (c === 'o') { const s = Math.abs(Math.sin(PP.time * 4 + x)); g.fillStyle = '#1e1e2e'; g.fillRect(px + 4 - 2 * s - 1, py + 1, 4 * s + 2, 6); g.fillStyle = '#ffd23f'; g.fillRect(px + 4 - 2 * s, py + 2, 4 * s, 4); }
    else if (c === 'B') { g.fillStyle = '#1e1e2e'; g.fillRect(px, py + 4, T, 4); g.fillStyle = '#5ad06a'; g.fillRect(px + 1, py + 4, T - 2, 2); g.fillStyle = '#9fffb0'; g.fillRect(px + 1, py + 4, T - 2, 1); } }
  for (const m of movers) { const px = Math.round(m.x - cam), py = m.y + OY; g.fillStyle = '#1e1e2e'; g.fillRect(px, py, m.w, 5); g.fillStyle = '#3ac8e0'; g.fillRect(px + 1, py + 1, m.w - 2, 2); g.fillStyle = '#b0f0ff'; g.fillRect(px + 1, py + 1, m.w - 2, 1); }
  for (const f of flags) { const px = Math.round(f.x - cam) + 3, py = f.y + OY; g.fillStyle = '#1e1e2e'; g.fillRect(px, py - 10, 1, 18); g.fillStyle = f.k === 'F' ? (Math.floor(PP.time * 4) % 2 ? '#fff' : '#1e1e2e') : f.on ? '#5ad06a' : '#ff5a6a'; g.fillRect(px + 1, py - 10, 8, 6); if (f.k === 'F') { g.fillStyle = Math.floor(PP.time * 4) % 2 ? '#1e1e2e' : '#fff'; g.fillRect(px + 1, py - 10, 4, 3); g.fillRect(px + 5, py - 7, 4, 3); } }
  if (!pl.dead) { const fr = !pl.on ? FR[2] : Math.abs(pl.vx) > 5 ? FR[Math.floor(pl.anim / 6) % 2] : FR[1]; const px = Math.round(pl.x - cam) - 1, py = Math.round(pl.y) + OY;
    g.globalAlpha = .25; trail.forEach(([tx, ty], i) => { if (Math.abs(pl.vx) > 60) g.drawImage(fr, Math.round(tx - cam) - 1, Math.round(ty) + OY); }); g.globalAlpha = 1;
    if (pl.face < 0) { g.save(); g.translate(px + 7, py); g.scale(-1, 1); g.drawImage(fr, 0, 0); g.restore(); } else g.drawImage(fr, px, py);
    if (pl.wall && !pl.on && pl.vy > 0) PP.burst(px + (pl.wall > 0 ? 7 : 0), py + 8, 1, ['#fff'], 10, .2, 0); }
  PP.drawParts(); g.restore();
  g.fillStyle = '#1e1e2ecc'; g.fillRect(0, 0, W, 16); PP.text('COURSE ' + (level + 1), 4, 4, { c: '#ffd23f' }); PP.text(time.toFixed(1) + 's', 92, 4, { c: time <= parT ? '#fff' : '#ff8f8f' }); PP.text('PAR ' + parT.toFixed(0), 126, 4, { c: '#ffffff88' }); PP.text('COINS ' + coinsGot + '/' + coinsTot, 166, 4, { c: '#ffd23f' }); PP.text('FALLS ' + deaths, 232, 4, { c: deaths ? '#ff8f8f' : '#9fffb0' }); PP.button('MENU', W - 34, 2, 32, 12);
  const prog = PP.clamp(pl.x / (cols * T), 0, 1); PP.rect(0, 16, W, 2, '#1e1e2e'); PP.rect(0, 16, W * prog, 2, '#ff9a3a');
  PP.drawV();
  if (state === 'done') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(80, 40, 160, 124, '#2a3a6a', '#ffd23f'); PP.text('COURSE CLEAR!', W / 2, 50, { a: 'c', s: 2, c: '#ffd23f' });
    for (let s = 0; s < 3; s++) PP.text('*', 136 + s * 24, 70, { a: 'c', s: 3, c: s < doneStars ? '#ffd23f' : '#4a4a6a' });
    PP.text('TIME ' + time.toFixed(1) + 's  (PAR ' + parT.toFixed(0) + ')', W / 2, 98, { a: 'c', c: time <= parT ? '#9fffb0' : '#fff' }); PP.text('FALLS ' + deaths + '   COINS ' + coinsGot + '/' + coinsTot, W / 2, 110, { a: 'c', c: '#fff' }); PP.text('BEST ' + save.best[level].toFixed(1) + 's', W / 2, 122, { a: 'c', c: '#ffd23f' });
    PP.button('MENU', 100, 140, 56, 16); PP.button(level < LEVELS - 1 ? 'NEXT' : 'AGAIN', 164, 140, 56, 16); }
}
PP.loop(update, draw);

/* Mower Mayhem - an original Pixel Pocket game */
const W = 320, H = 200, TS = 16;
const g = ART.start(W, H, '#2e5a2a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('mower-mayhem', { open: 1, stars: {}, best: {} });
const save = () => PP.save('mower-mayhem', S);
const LV = [
 ['FRONT LAWN', 0, ['############', '#S.........#', '#..........#', '#..........#', '#..........#', '############']],
 ['FLOWER BEDS', 0, ['##############', '#S...........#', '#..ff....ff..#', '#..ff....ff..#', '#............#', '#....t.......#', '##############']],
 ['GARDEN PATH', 0, ['################', '#S.....pp......#', '#......pp......#', '#..r...pp...ff.#', '#......pp...ff.#', '#pppppppppppppp#', '#......pp......#', '#......pp..t...#', '################']],
 ['LONG GRASS', 0, ['################', '#S.....TTTT....#', '#......TTTT..f.#', '#..##..TTTT..f.#', '#..##..........#', '#.........TT...#', '#..t......TT...#', '################']],
 ['THE POND', 1, ['##################', '#S...............#', '#....oooo....ff..#', '#...oooooo...ff..#', '#...oooooo.......#', '#....oooo...TT...#', '#...........TT.t.#', '#..ff............#', '##################']],
 ['GNOME GARDEN', 1, ['##################', '#S..g......g.....#', '#.......ff.......#', '#..g...ffff...g..#', '#.......ff.......#', '#.....g....g.....#', '#..TT.......TT...#', '#..TT..g....TT...#', '##################']],
 ['HEDGE MAZE', 1, ['##################', '#S....#..........#', '#.###.#.####.###.#', '#.#...#....#...#.#', '#.#.#####..#.#.#.#', '#...#....TT..#...#', '###.#.ff.TT###.#.#', '#.....ff.......#.#', '##################']],
 ['THE ORCHARD', 2, ['##################', '#S...............#', '#.t..t..t..t..t..#', '#................#', '#..t..t..t..t..t.#', '#....TTTT........#', '#.t..t..t..t..t..#', '#..........ff....#', '#..ff....t.......#', '##################']],
 ['COTTAGE', 2, ['##################', '#S..pppppppp.....#', '#...pHHHHHHp..ff.#', '#...pHHHHHHp..ff.#', '#...pppppppp.....#', '#..TT....t....TT.#', '#..TT.ff....ff...#', '#.....ff....ff...#', '#..t.........r...#', '##################']],
 ['VEGGIE PATCH', 2, ['##################', '#S.ffff..ffff....#', '#................#', '#.ffff..ffff..TT.#', '#.............TT.#', '#.ffff..ffff.....#', '#........o.......#', '#..TTT..ooo..t...#', '#..TTT...o.......#', '##################']],
 ['TOWN PARK', 2, ['##################', '#S.......pp......#', '#..t.....pp..t...#', '#........pp......#', '#.oooo...pp..ff..#', '#.oooo..pppp.ff..#', '#pppppppppppppppp#', '#....TT..pp...g..#', '#.t..TT..pp......#', '##################']],
 ['GRAND ESTATE', 3, ['##################', '#S...........TT..#', '#.ff.g.ff.g.fTT..#', '#................#', '#.###......###...#', '#.#..TT..TT..#.t.#', '#.#..TT..TT..#...#', '#.###......###...#', '#........oo......#', '#.ff.g.ff.oo.ff..#', '##################']]];
const BLOCK = '#rotgH';
let state = 'menu', L = 0, map, GW, GH, OX, OY, mw, moves, fuel, fuelMax, par, trampled, left, dogs, ended, endT, stepT = 0, clip = [], lastDir = [1, 0], msg = '', msgT = 0, BOT = null, swipe = null;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function load(i) {
  const rows = LV[i][2]; GH = rows.length; GW = rows[0].length; OX = Math.floor((W - GW * TS) / 2); OY = 16 + Math.floor((H - 16 - GH * TS) / 2);
  map = rows.map(r => [...r].map(c => ({ c: c === 'S' ? 'p' : c, m: 0 })));
  let sx = 1, sy = 1; rows.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
  return [sx, sy];
}
function need(t) { return t.c === 'T' ? 2 : t.c === '.' ? 1 : 0; }
function countLeft() { let n = 0; for (const r of map) for (const t of r) n += need(t); return n; }
function passable(x, y) { return y >= 0 && y < GH && x >= 0 && x < GW && !BLOCK.includes(map[y][x].c); }
function solve(i) {
  // greedy planner used to set the par
  const [sx, sy] = load(i); let x = sx, y = sy, mv = 0, dir = [1, 0];
  const mow = (x, y, d) => { const t = map[y][x]; if (t.c === 'T') t.c = '.'; else if (t.c === '.') { t.c = 'm'; } };
  let guard = 0;
  while (countLeft() > 0 && guard++ < 5000) {
    // BFS avoiding flowers
    const prev = {}, q = [[x, y]], seen = new Set([x + ',' + y]); let goal = null, best = 1e9;
    for (let h = 0; h < q.length; h++) { const [cx, cy] = q[h]; const t = map[cy][cx]; if (need(t) && !(cx === x && cy === y)) {
        const d = depth(prev, cx, cy); let free = 0; for (const [dx, dy] of N4) if (passable(cx + dx, cy + dy) && need(map[cy + dy][cx + dx])) free++;
        const sc = d * 10 + free; if (sc < best) { best = sc; goal = [cx, cy]; } if (d > best / 10 + 1) break; }
      for (const [dx, dy] of [dir, ...N4.filter(d => d !== dir)]) { const nx = cx + dx, ny = cy + dy, k = nx + ',' + ny; if (!passable(nx, ny) || map[ny][nx].c === 'f' || seen.has(k)) continue; seen.add(k); prev[k] = [cx, cy]; q.push([nx, ny]); } }
    if (!goal) { if (need(map[y][x])) { mow(x, y); mv++; continue; } break; }
    const path = []; let k = goal; while (k && !(k[0] === x && k[1] === y)) { path.push(k); k = prev[k[0] + ',' + k[1]]; } path.reverse();
    for (const [nx, ny] of path) { dir = N4.find(d => d[0] === nx - x && d[1] === ny - y) || dir; x = nx; y = ny; mv++; mow(x, y); }
  }
  return mv;
}
function depth(prev, x, y) { let d = 0, k = prev[x + ',' + y]; while (k) { d++; k = prev[k[0] + ',' + k[1]]; } return d; }
function start(i) {
  L = i; par = solve(i);
  const [sx, sy] = load(i);
  mw = { x: sx, y: sy, px: sx, py: sy, t: 1, dir: [1, 0] };
  moves = 0; trampled = 0; fuelMax = Math.ceil(par * 1.35) + 8; fuel = fuelMax; left = countLeft(); ended = null; endT = 0; clip = []; PP.parts.length = 0;
  dogs = []; const free = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (map[y][x].c === '.' && Math.abs(x - sx) + Math.abs(y - sy) > 6) free.push([x, y]);
  for (let d = 0; d < LV[i][1]; d++) { const [x, y] = free[(d * 37 + 11 + i * 5) % free.length]; dogs.push({ x, y, px: x, py: y, t: 1, wait: 1 + d, bark: 0, dir: 1 }); }
  state = 'play'; msg = LV[i][0]; msgT = 1.6;
  PP.vbuttons([{ k: 'ArrowUp', x: W - 58, y: H - 76, w: 26, h: 24, label: '^' }, { k: 'ArrowLeft', x: W - 86, y: H - 50, w: 26, h: 24, label: '<' }, { k: 'ArrowRight', x: W - 30, y: H - 50, w: 26, h: 24, label: '>' }, { k: 'ArrowDown', x: W - 58, y: H - 26, w: 26, h: 24, label: 'v' }]);
}
function tryMove(dx, dy) {
  const nx = mw.x + dx, ny = mw.y + dy; mw.dir = [dx, dy];
  if (!passable(nx, ny)) { if (stepT <= 0) { PP.sfx('tick'); stepT = .15; } return; }
  const dog = dogs.find(d => d.x === nx && d.y === ny);
  if (dog) { dog.bark = .8; PP.sfx('hit'); stepT = .3; PP.floatText('WOOF!', OX + nx * TS + 8, OY + ny * TS - 2, '#fff'); return; }
  const t = map[ny][nx]; let slow = t.c === 'T' ? .22 : .12;
  mw.px = mw.x; mw.py = mw.y; mw.x = nx; mw.y = ny; mw.t = 0; mw.dur = slow; moves++; fuel--; stepT = slow;
  if (t.c === 'T') { t.c = '.'; t.m = 0; clipBurst(nx, ny, 10); PP.sfx('engine'); }
  else if (t.c === '.') { t.c = 'm'; t.m = dx ? 1 : 2; clipBurst(nx, ny, 5); }
  else if (t.c === 'm') { t.m = t.m === (dx ? 1 : 2) ? t.m : 3; }
  else if (t.c === 'f') { t.c = 'x'; trampled++; PP.sfx('lose'); PP.burst(OX + nx * TS + 8, OY + ny * TS + 8, 10, ['#ff6a9a', '#ffd23f', '#ffffff'], 50, .6, 60); PP.floatText('OOPS!', OX + nx * TS + 8, OY + ny * TS - 2, '#ff8ab0'); }
  left = countLeft();
  if (left === 0) win(); else if (fuel <= 0) { ended = 'fuel'; endT = 0; PP.sfx('lose'); }
}
function clipBurst(x, y, n) { for (let i = 0; i < n; i++) clip.push({ x: OX + x * TS + 8 + (Math.random() - .5) * 8, y: OY + y * TS + 8, vx: (Math.random() - .5) * 50 - mw.dir[0] * 30, vy: -20 - Math.random() * 40 - mw.dir[1] * 30, t: .5 + Math.random() * .3 }); }
function starsNow() { let s = moves <= par ? 3 : moves <= Math.ceil(par * 1.15) ? 2 : 1; if (trampled) s = Math.max(1, s - 1); return s; }
function win() {
  ended = 'win'; endT = 0; PP.sfx('win');
  const st = starsNow(), k = 'l' + L; S.stars[k] = Math.max(S.stars[k] || 0, st); if (!S.best[k] || moves < S.best[k]) S.best[k] = moves;
  S.open = Math.max(S.open, Math.min(LV.length, L + 2)); save();
  PP.burst(W / 2, 70, 40, ['#ffd23f', '#7ed06a', '#ffffff', '#ff8ab0'], 120, 1.2, 80);
}
PP.loop(update, render);
const MUS_G = PP.genSong('mower-mayhem', true);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') { PP.vbuttons([]); return; }
  if (msgT > 0) msgT -= dt;
  mw.t = Math.min(1, mw.t + dt / (mw.dur || .12)); stepT -= dt;
  for (const c of clip) { c.t -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 120 * dt; } clip = clip.filter(c => c.t > 0);
  // dogs wander
  for (const d of dogs) {
    d.t = Math.min(1, d.t + dt / .3); d.bark -= dt; d.wait -= dt;
    if (d.wait <= 0 && d.t >= 1 && !ended) {
      d.wait = .5 + Math.random() * 1.2;
      const opts = N4.map(([dx, dy]) => [d.x + dx, d.y + dy]).filter(([x, y]) => passable(x, y) && map[y][x].c !== 'f' && !(x === mw.x && y === mw.y) && !dogs.some(o => o !== d && o.x === x && o.y === y));
      if (opts.length) { const [x, y] = opts[Math.floor(Math.random() * opts.length)]; d.px = d.x; d.py = d.y; d.dir = x < d.x ? -1 : x > d.x ? 1 : d.dir; d.x = x; d.y = y; d.t = 0; }
    }
  }
  if (ended) { endT += dt; return; }
  if (mw.t >= 1 && stepT <= 0) {
    let dx = 0, dy = 0;
    if (BOT) [dx, dy] = BOT() || [0, 0];
    else if (PP.down('ArrowLeft', 'a')) dx = -1; else if (PP.down('ArrowRight', 'd')) dx = 1; else if (PP.down('ArrowUp', 'w')) dy = -1; else if (PP.down('ArrowDown', 's')) dy = 1;
    if (!BOT && !dx && !dy && swipe && swipe.dir) [dx, dy] = swipe.dir;
    if (dx || dy) tryMove(dx, dy);
  }
  // swipe-and-hold on the lawn for touch
  const P = PP.ptr;
  if (P.hit && P.y > 16 && !(P.x > W - 90 && P.y > H - 80)) swipe = { x: P.x, y: P.y, dir: null };
  if (swipe && P.down) { const ddx = P.x - swipe.x, ddy = P.y - swipe.y; if (Math.hypot(ddx, ddy) > 10) swipe.dir = Math.abs(ddx) > Math.abs(ddy) ? [Math.sign(ddx), 0] : [0, Math.sign(ddy)]; }
  if (!P.down) swipe = null;
  if (PP.hit('KeyR')) start(L);
}
const mmA = [0, 1].map(k => art('mmm' + k, 66, 54, c => { line(c, 4, 15, 20, 18, K, 5); line(c, 4, 39, 20, 36, K, 5); Q(c, 1, 10, 6, 34, K); Q(c, 3, 13, 2, 28, '#8a94b8'); for (const [x, y] of [[20, 5], [46, 5], [20, 41], [46, 41]]) { Q(c, x - 6, y, 14, 9, K); Q(c, x - 4 + k * 3, y + 2, 3, 5, '#6a7090'); Q(c, x + 2 + k * 2, y + 2, 2, 5, '#6a7090'); } el(c, 34, 27, 26, 20, K); el(c, 34, 27, 23, 17, '#f0483e'); el(c, 34, 22, 18, 9, '#ff8a7a'); el(c, 34, 28, 19, 12, '#f0483e'); el(c, 34, 27, 13, 12, K); el(c, 34, 27, 10, 9, '#e8ecfa'); el(c, 34, 27, 5, 5, k ? '#ffd23f' : '#ffb02a'); Q(c, 52, 19, 6, 16, K); Q(c, 54, 21, 3, 12, '#ffd23f'); }));
const MMAN = { c: '#4a7af0', s: '#f8d0a8', h: '#7a4a2c', p: '#4a5a9a', t: 'straw', hc: '#ffd878' }, MDOG = { c: '#d8904a', c2: '#fff0d8', ear: 'down', tail: 'curl', col: '#f0483e' };
const G9 = c => { Q(c, 0, 0, 48, 48, '#5ab84a'); for (let k = 0; k < 16; k++) { const x = (k * 17 + 5) % 46, y = (k * 23 + 3) % 42; Q(c, x, y, 2, 6, k % 3 ? '#409a3c' : '#8ae070'); } };
const MT = { '.': G9, T: c => { Q(c, 0, 0, 48, 48, '#2f8a3a'); for (let k = 0; k < 14; k++) { const x = (k * 11) % 46, y = (k * 19) % 26; tri(c, [[x, y + 24], [x + 3, y], [x + 6, y + 24]], k % 3 ? '#4ab04a' : '#7ad860'); Q(c, x + 2, y + 1, 2, 4, '#c8f08a'); } }, m1: c => { Q(c, 0, 0, 48, 48, '#a8f084'); Q(c, 0, 0, 48, 2, '#c8ffa4'); Q(c, 0, 24, 48, 2, '#94e070'); for (let k = 0; k < 6; k++) Q(c, (k * 17) % 42, (k * 11 + 5) % 44, 5, 1, '#7ccc5c'); }, m2: c => { Q(c, 0, 0, 48, 48, '#8ade6a'); Q(c, 0, 0, 2, 48, '#aaf28a'); Q(c, 24, 0, 2, 48, '#7ace5c'); for (let k = 0; k < 6; k++) Q(c, (k * 17) % 42, (k * 11 + 5) % 44, 1, 5, '#6abc50'); }, m3: c => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) Q(c, x * 24, y * 24, 24, 24, (x + y) % 2 ? '#8ade6a' : '#a8f084'); }, p: c => { Q(c, 0, 0, 48, 48, '#e8cc98'); [[4, 5, 18, 14], [26, 3, 18, 12], [3, 23, 14, 19], [21, 19, 23, 13], [21, 35, 22, 11]].forEach(([x, y, w, h], i) => { Q(c, x, y, w, h, '#b89468'); Q(c, x, y, w - 1, h - 2, i % 2 ? '#fff0cc' : '#f4deb0'); }); },
  f: c => { G9(c); [[12, 13, '#ff6aa0'], [35, 11, '#ffd23f'], [13, 36, '#b87aff'], [36, 34, '#ffffff']].forEach(([x, y, q]) => { line(c, x, y + 4, x, y + 12, '#2a7a3a', 3); for (const o of [2, 0]) for (let a = 0; a < 5; a++) el(c, x + Math.cos(a * 1.257) * 6, y + Math.sin(a * 1.257) * 6, 4 + o, 4 + o, o ? K : q); el(c, x, y, 4, 4, '#ff9a2a'); }); }, x: c => { Q(c, 0, 0, 48, 48, '#a8744c'); [[10, 14, 8, 4], [32, 30, 9, 5], [30, 10, 5, 3]].forEach(([x, y, a, b]) => el(c, x, y, a, b, '#7a4a34')); [[8, 32, '#ff6aa0'], [22, 20, '#ffd23f'], [38, 38, '#fff']].forEach(([x, y, q]) => el(c, x, y, 3, 2, q)); line(c, 14, 34, 24, 38, '#3a8a3a', 3); },
  r: c => { G9(c); oe(c, 24, 28, 19, 14, '#a8b0cc', K); el(c, 24, 32, 17, 9, '#8088a8'); el(c, 19, 22, 10, 5, '#e0e6f8'); }, t: c => { G9(c); el(c, 26, 42, 18, 5, 'rgba(20,50,40,.4)'); Q(c, 19, 32, 10, 14, K); Q(c, 21, 32, 6, 12, '#a8683c'); oe(c, 12, 22, 11, 11, '#3a9a40', '#1a4a2a'); oe(c, 35, 22, 11, 11, '#2f8a3a', '#1a4a2a'); oe(c, 24, 14, 16, 13, '#4ab84a', '#1a4a2a'); el(c, 19, 8, 7, 4, '#9aec78'); [[14, 20], [30, 14], [36, 24], [22, 24]].forEach(([x, y]) => { el(c, x, y, 4, 4, K); el(c, x, y, 2, 2, '#ff4a4a'); }); }, g: c => { G9(c); el(c, 25, 45, 13, 3, 'rgba(20,50,40,.4)'); el(c, 24, 36, 13, 10, K); el(c, 24, 36, 10, 8, '#4a7af0'); Q(c, 14, 36, 20, 3, '#ffd23f'); el(c, 24, 24, 11, 9, K); el(c, 24, 24, 9, 7, '#f8d0a8'); Q(c, 19, 21, 3, 4, K); Q(c, 27, 21, 3, 4, K); tri(c, [[13, 26], [35, 26], [24, 41]], K); tri(c, [[16, 27], [32, 27], [24, 37]], '#ffffff'); el(c, 24, 25, 3, 3, '#ff9a8a'); tri(c, [[11, 19], [37, 19], [24, -2]], K); tri(c, [[15, 17], [33, 17], [24, 3]], '#f0483e'); } };
const mt9 = (k, X, Y) => g.drawImage(art('mmt' + k, 48, 48, MT[k]), X, Y, TS + .2, TS + .2);
const mwatA = art('mmw', 96, 96, c => { Q(c, 0, 0, 96, 96, '#3a9af0'); [[10, 14], [52, 30], [22, 56], [64, 74]].forEach(([x, y]) => { Q(c, x, y, 22, 3, '#8ad4ff'); Q(c, x + 6, y + 5, 12, 2, '#6abcff'); }); });
function tile(x, y, t) { const X = OX + x * TS, Y = OY + y * TS, C = (a, b) => ((map[y + b] || [])[x + a] || { c: '#' }).c;
  if (t.c === '#') { const o = (x * 7 + y * 13) % 3; g.drawImage(hgA, 0, 0, 48, 48, X, Y, TS + .2, TS + .2); if (C(0, 1) !== '#') { PP.rect(X, Y + TS - 4, TS + .2, 4, '#1e5a34'); PP.rect(X, Y + TS - 1, TS + .2, 1, K); } if (C(0, -1) !== '#') { PP.rect(X, Y, TS + .2, 1, K); PP.rect(X, Y + 1, TS + .2, 2, '#8ae06a'); } if (C(-1, 0) !== '#') PP.rect(X, Y, 1, TS, K); if (C(1, 0) !== '#') PP.rect(X + TS - 1, Y, 1, TS, K); return; }
  if (t.c === 'o') { ART.tile(mwatA, X, Y, TS + .2, TS + .2, x * TS + Math.sin(PP.time + y) * 3, y * TS); for (const [a, b] of N4) if (C(a, b) !== 'o') { PP.rect(X + (a > 0 ? TS - 3 : 0), Y + (b > 0 ? TS - 3 : 0), a ? 3 : TS + .2, b ? 3 : TS + .2, '#f0dca8'); PP.rect(X + (a > 0 ? TS - 4 : a < 0 ? 3 : 0), Y + (b > 0 ? TS - 4 : b < 0 ? 3 : 0), a ? 1 : TS + .2, b ? 1 : TS + .2, '#c8f4ff'); } if ((x * 5 + y * 3) % 7 === 0) { ART.puff(X + 8, Y + 8, 3.6, '#1e6a3a'); ART.puff(X + 8, Y + 8, 2.8, '#5ad05a'); ART.puff(X + 9, Y + 7, 1.2, '#ff9ac8'); } return; }
  if (t.c === 'H') { ART.tile(rfA, X, Y, TS + .2, TS + .2, x * TS, y * TS); if (C(0, -1) !== 'H') { PP.rect(X, Y, TS + .2, 1, K); PP.rect(X, Y + 1, TS, 2, '#ffb09a'); } else if (C(0, 1) !== 'H') PP.rect(X, Y, TS + .2, 2, '#ffd0c0'); if (C(0, 1) !== 'H') { PP.rect(X, Y + TS - 3, TS + .2, 2, '#a83a3a'); PP.rect(X, Y + TS - 1, TS + .2, 1, K); } if (C(-1, 0) !== 'H') PP.rect(X, Y, 1, TS, K); if (C(1, 0) !== 'H') PP.rect(X + TS - 1, Y, 1, TS, K); return; }
  mt9(t.c === 'm' ? 'm' + (t.m || 3) : t.c, X, Y); }
const hgA = art('mmh', 48, 48, c => { Q(c, 0, 0, 48, 48, '#2f8a44'); [[8, 10], [28, 6], [42, 18], [16, 26], [34, 32], [6, 40], [24, 44], [46, 42]].forEach(([x, y], i) => { el(c, x, y, 9, 7, '#247038'); el(c, x, y - 1, 7, 5, i % 2 ? '#4ab84a' : '#3fa848'); el(c, x - 2, y - 3, 3, 2, '#9aec78'); }); });
const rfA = art('mmr', 48, 48, c => { Q(c, 0, 0, 48, 48, '#e0584a'); for (let y = 0; y < 48; y += 12) for (let x = (y / 12 % 2) * -8; x < 48; x += 16) { Q(c, x, y, 16, 12, '#a83a3a'); Q(c, x + 1, y, 14, 10, '#e8604e'); Q(c, x + 1, y, 14, 3, '#ff9a80'); } });
function render() { PP.pad(state === 'play' && !ended && { grid: 1, move: 'MOW' });
  if (state === 'menu') return renderMenu();
  ART.pace(); still('mmbg', c => { for (let y = 0; y < 600; y += 48) for (let x = 0; x < 960; x += 48) c.drawImage(hgA, x, y); Q(c, 0, 0, 960, 600, 'rgba(16,40,60,.42)'); }); PP.rect(OX - 2, OY - 2, GW * TS + 4, GH * TS + 5, K);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) tile(x, y, map[y][x]);
  // mower
  const e = mw.t, mx = OX + (mw.px + (mw.x - mw.px) * e) * TS, my = OY + (mw.py + (mw.y - mw.py) * e) * TS;
  const [dx, dy] = mw.dir, go = mw.t < 1, jig = go ? Math.sin(PP.time * 60) * .5 : 0, man = () => { const X = mx + 8 - dx * 13, Y = my + 15 - dy * 12, k = Math.floor(PP.time * 10) % 4; ART.shade(X, Y, 5, 1.8, .3); if (dx) ART.man(MMAN, go ? k : 5, X, Y, .76, { flip: dx < 0 }); else ART.kid(MMAN, dy < 0 ? 3 : go ? k % 2 : 0, X, Y, .7); };
  if (dy >= 0) man(); ART.shade(mx + 9, my + 14, 9, 3, .3); ART.put(mmA[go ? Math.floor(PP.time * 16) % 2 : 0], mx + 8, my + 8 + jig, .3, { rot: Math.atan2(dy, dx) }); if (dy < 0) man();
  for (const d of dogs) { const X = OX + (d.px + (d.x - d.px) * d.t) * TS + 8, Y = OY + (d.py + (d.y - d.py) * d.t) * TS + 14; ART.shade(X, Y, 6, 1.8, .3); ART.beast(MDOG, d.t < 1 ? Math.floor(PP.time * 12) % 4 : 5, X, Y, .7, { flip: d.dir < 0 }); if (d.bark > 0) PP.text('!', X, Y - 24, { a: 'c', s: 2, c: '#ffd23f', sh: K }); }
  for (const c of clip) PP.rect(c.x, c.y, 1.4, 2.4, c.vx > 0 ? '#c8ff9a' : '#6ac85a');
  PP.drawParts();
  // HUD
  ART.hud(15);
  PP.text(String(L + 1) + '. ' + LV[L][0], 4, 4, { c: '#fff' });
  PP.text('FUEL', 132, 4, { c: '#ffb02a' }); const f = fuel / fuelMax; ART.bar(158, 3, 54, 8, f, f < .2 ? '#ff5a4a' : '#ffb02a');
  PP.text('MOVES ' + moves + '/' + par, 256, 4, { a: 'c', c: moves <= par ? '#fff' : '#ffb0a0' });
  if (!ended && PP.button('II', W - 20, 1, 18, 12, { fill: '#8ae06a' })) state = 'menu';
  if (msgT > 0) PP.text(LV[L][0], W / 2, 90, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel(); else PP.drawV();
}
function endPanel() {
  if (endT < .6) return;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)');
  const w = ended === 'win'; ART.panel(80, 36, 160, 128, '#24285c'); PP.rect(81, 37, 158, 21, w ? '#8ae06a' : '#ffb0a0');
  PP.text(w ? 'LAWN DONE!' : 'OUT OF FUEL', 160, 41, { a: 'c', s: 2, c: K });
  if (w) { const st = starsNow(); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 64 + 6.8, i < st, 0.88); }
  else PP.text(left + ' PATCHES LEFT', 160, 70, { a: 'c', c: '#fff' });
  PP.text('MOVES ' + moves + '  PAR ' + par, 160, 88, { a: 'c', c: '#fff' });
  PP.text(trampled ? trampled + ' FLOWERS SQUASHED' : 'NO FLOWERS SQUASHED', 160, 98, { a: 'c', c: trampled ? '#ff9ab0' : '#9ae07a' });
  const nx = w && L < LV.length - 1;
  if (nx && PP.button('NEXT', 92, 114, 66, 16, { fill: '#8ae06a' }) || (nx && PP.hit('Enter'))) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 114, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('GARDENS', 110, 138, 100, 16, { fill: '#c8a4ff' })) state = 'menu';
}
function renderMenu() {
  ART.pace(); still('mmmenu', c => { for (let x = 0; x < 960; x += 48) for (let y = 0; y < 600; y += 48) c.drawImage(art('mmt' + (x / 48 % 2 ? 'm1' : 'm2'), 48, 48, MT[x / 48 % 2 ? 'm1' : 'm2']), x, y); }); ART.title(['MOWER MAYHEM'], 7, ['#ffffff'], PP.time, 2.5); ART.put(mmA[Math.floor(PP.time * 16) % 2], 290, 190, .3); ART.man(MMAN, Math.floor(PP.time * 10) % 4, 276, 197, .76);
  const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text(tot + ' / 36 STARS', W / 2, 29, { a: 'c', c: '#ffd23f', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const x = 18 + (i % 4) * 74, y = 40 + Math.floor(i / 4) * 50, op = i < S.open, st = S.stars['l' + i] || 0;
    PP.button(op ? '' : 'LOCKED', x, y, 66, 44, { fill: op ? '#fff4d0' : '#8ad4ff', disabled: !op });
    if (op) { PP.text(String(i + 1), x + 33, y + 4, { a: 'c', s: 1.5, c: '#e0483e' }); PP.wrap(LV[i][0], 62).forEach((s, k) => PP.text(s, x + 33, y + 16 + k * 8, { a: 'c', c: K }));
      for (let k = 0; k < 3; k++) ART.star(x + 23 + k * 10, y + 34 + 3.4, k < st, 0.44);
      if (PP.tapped(x, y, 66, 44)) { PP.sfx('click'); start(i); } }
  }
}

/* Mower Mayhem - an original Pixel Pocket game */
const W = 320, H = 200, TS = 16;
PP.screen(W, H, '#2e5a2a');
const g = PP.x, K = '#000';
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
const MOW = PP.sprite(['..kkkkkkkk..', '.krrrrrrrrk.', 'krrrrrrrrrrk', 'krrwwwwwwrrk', 'krwwkkkkwwrk', 'krwwkyykwwrk', 'krwwkyykwwrk', 'krwwkkkkwwrk', 'krrwwwwwwrrk', 'krrrrrrrrrrk', '.krrrrrrrrk.', '..kkkkkkkk..'], { r: '#e84a3a', k: '#222', w: '#f0f0f0', y: '#ffd23f' }, 1);
const MAN = PP.sprite(['..hh..', '.hhhh.', '.ffff.', '.bbbb.', 'bbbbbb', '.bbbb.', '.l..l.'], { h: '#f2c03a', f: '#f2c7a1', b: '#3a6ad8', l: '#3a3a5a' }, 1);
const DOGR = PP.sprite(['......kk.', '.....kbbk', 'b....bbbbn', '.bbbbbbbb.', '.bbbbbbb..', '.b.b..b.b.'], { b: '#c8884a', k: '#7a4a2a', n: '#222' }, 1), DOGL = PP.flip(DOGR);
function tile(x, y, t) {
  const X = OX + x * TS, Y = OY + y * TS, h = (x * 7 + y * 13) % 5;
  const grass = () => { PP.rect(X, Y, TS, TS, '#4a9a3a'); PP.rect(X + 2 + h, Y + 4, 1, 3, '#3a8a30'); PP.rect(X + 9 - h, Y + 10, 1, 3, '#3a8a30'); PP.rect(X + 12, Y + 3 + h, 1, 2, '#5aaa48'); };
  switch (t.c) {
    case '.': grass(); break;
    case 'T': PP.rect(X, Y, TS, TS, '#3a8430'); for (let i = 0; i < 6; i++) { const bx = X + 1 + i * 2.6 + (h % 2), sw = Math.sin(PP.time * 2 + x + i) > .6 ? 1 : 0; PP.rect(bx + sw, Y + 1, 1, 6, '#5ab048'); PP.rect(bx, Y + 6, 1, 9, '#4aa03c'); } break;
    case 'm': { const c = t.m === 1 ? '#86d872' : t.m === 2 ? '#6cc05a' : '#7acc66'; PP.rect(X, Y, TS, TS, c); if (t.m === 3) { PP.rect(X, Y, 8, 8, '#86d872'); PP.rect(X + 8, Y + 8, 8, 8, '#86d872'); } PP.rect(X + 3 + h, Y + 7, 1, 1, '#5aa848'); break; }
    case 'p': PP.rect(X, Y, TS, TS, '#c8b48a'); PP.rect(X + h * 2, Y + 3, 3, 2, '#b8a47a'); PP.rect(X + 10 - h, Y + 11, 3, 2, '#d8c49a'); break;
    case '#': PP.rect(X, Y, TS, TS, '#2a6a2a'); PP.rect(X + 1, Y + 1, TS - 2, TS - 4, '#348034'); PP.rect(X + 3 + h, Y + 4, 2, 2, '#44a044'); PP.rect(X + 10 - h, Y + 8, 2, 2, '#44a044'); break;
    case 'f': grass(); for (let i = 0; i < 4; i++) { const fx = X + 2 + (i % 2) * 8 + (h % 2), fy = Y + 2 + (i >> 1) * 7; PP.rect(fx + 1, fy, 2, 1, ['#ff6a9a', '#ffd23f', '#c86aff', '#ffffff'][(i + h) % 4]); PP.rect(fx, fy + 1, 4, 2, ['#ff6a9a', '#ffd23f', '#c86aff', '#ffffff'][(i + h) % 4]); PP.rect(fx + 1, fy + 1, 2, 2, '#ffb02a'); PP.rect(fx + 1, fy + 3, 1, 3, '#2a7a2a'); } break;
    case 'x': PP.rect(X, Y, TS, TS, '#7a5a3a'); PP.rect(X + 3, Y + 5, 3, 2, '#5a3e26'); PP.rect(X + 9, Y + 10, 3, 2, '#5a3e26'); PP.rect(X + 6, Y + 3, 2, 2, '#ff6a9a'); break;
    case 'H': PP.rect(X, Y, TS, TS, '#b84a3a'); for (let q = 0; q < 4; q++) PP.rect(X, Y + q * 4 + 3, TS, 1, '#8a3428'); PP.rect(X + (x % 2) * 8, Y, 1, TS, '#9a3a2e'); if (y === 2 || y === 3) PP.rect(X, y === 2 ? Y + TS - 2 : Y, TS, 2, '#6a2a20'); break;
    case 'r': grass(); g.fillStyle = '#8a8a92'; g.beginPath(); g.ellipse(X + 8, Y + 9, 7, 5, 0, 0, 7); g.fill(); PP.rect(X + 4, Y + 6, 4, 2, '#aaaab2'); break;
    case 'o': PP.rect(X, Y, TS, TS, '#3a7ad8'); if ((x + y + Math.floor(PP.time * 2)) % 3 === 0) PP.rect(X + 3, Y + 6, 5, 1, '#8ac0ff'); break;
    case 't': grass(); g.fillStyle = '#2e6a2a'; g.beginPath(); g.arc(X + 8, Y + 7, 8, 0, 7); g.fill(); PP.rect(X + 4, Y + 2, 4, 3, '#4a9a3a'); PP.rect(X + 10, Y + 8, 2, 2, '#e84a3a'); PP.rect(X + 7, Y + 13, 2, 3, '#6a4a2a'); break;
    case 'g': grass(); PP.rect(X + 5, Y + 1, 6, 6, '#e84a3a'); PP.rect(X + 7, Y - 1, 2, 2, '#e84a3a'); PP.rect(X + 5, Y + 7, 6, 3, '#f2c7a1'); PP.rect(X + 5, Y + 9, 6, 3, '#ffffff'); PP.rect(X + 4, Y + 11, 8, 4, '#3a6ad8'); PP.rect(X + 5, Y + 15, 2, 1, '#222'); PP.rect(X + 9, Y + 15, 2, 1, '#222'); break;
  }
}
function render() { PP.pad(state === 'play' && !ended && { grid: 1, move: 'MOW' });
  if (state === 'menu') return renderMenu();
  PP.rect(0, 0, W, H, '#2e5a2a');
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) tile(x, y, map[y][x]);
  // mower
  const e = mw.t, mx = OX + (mw.px + (mw.x - mw.px) * e) * TS, my = OY + (mw.py + (mw.y - mw.py) * e) * TS;
  const [dx, dy] = mw.dir, jig = mw.t < 1 ? (Math.random() < .5 ? 1 : 0) : 0;
  g.save(); g.translate(mx + 8, my + 8 + jig); g.rotate(Math.atan2(dy, dx)); PP.rect(-11, -4, 1, 8, '#555'); PP.rect(-11, -1, 6, 1, '#555'); g.drawImage(MOW, -6, -6); g.restore();
  g.drawImage(MAN, Math.round(mx + 8 - dx * 13 - 3), Math.round(my + 8 - dy * 13 - 6));
  for (const d of dogs) { const dx2 = OX + (d.px + (d.x - d.px) * d.t) * TS, dy2 = OY + (d.py + (d.y - d.py) * d.t) * TS; g.drawImage(d.dir < 0 ? DOGL : DOGR, Math.round(dx2 + 3), Math.round(dy2 + 6 - (d.t < 1 ? 1 : 0))); if (d.bark > 0) PP.text('!', dx2 + 8, dy2 - 4, { a: 'c', c: '#fff', sh: K }); }
  for (const c of clip) PP.rect(c.x, c.y, 1, 2, '#9ae07a');
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 15, '#1e3a1c');
  PP.text(String(L + 1) + '. ' + LV[L][0], 4, 4, { c: '#fff' });
  PP.text('FUEL', 132, 4, { c: '#ffb02a' }); PP.rect(158, 4, 52, 7, '#000'); const f = fuel / fuelMax; PP.rect(159, 5, 50 * f, 5, f < .2 ? '#ff5a3a' : '#ffb02a');
  PP.text('MOVES ' + moves + '/' + par, 256, 4, { a: 'c', c: moves <= par ? '#fff' : '#ffb0a0' });
  if (!ended && PP.button('II', W - 20, 1, 18, 12, { fill: '#3a5a3a' })) state = 'menu';
  if (msgT > 0) PP.text(LV[L][0], W / 2, 90, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel(); else PP.drawV();
}
function endPanel() {
  if (endT < .6) return;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  PP.box(80, 36, 160, 128, '#2e5a2a', '#000', '#4a8a3a');
  const w = ended === 'win';
  PP.text(w ? 'LAWN DONE!' : 'OUT OF FUEL', 160, 44, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { const st = starsNow(); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 64, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#2a4a2a' }); }
  else PP.text(left + ' PATCHES LEFT', 160, 70, { a: 'c', c: '#fff' });
  PP.text('MOVES ' + moves + '  PAR ' + par, 160, 88, { a: 'c', c: '#fff' });
  PP.text(trampled ? trampled + ' FLOWERS SQUASHED' : 'NO FLOWERS SQUASHED', 160, 98, { a: 'c', c: trampled ? '#ff9ab0' : '#9ae07a' });
  const nx = w && L < LV.length - 1;
  if (nx && PP.button('NEXT', 92, 114, 66, 16, { fill: '#3a8a4a' }) || (nx && PP.hit('Enter'))) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 114, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('GARDENS', 110, 138, 100, 16, { fill: '#5a3a5a' })) state = 'menu';
}
function renderMenu() {
  PP.rect(0, 0, W, H, '#4a9a3a'); for (let x = 0; x < W; x += 16) PP.rect(x, 0, 8, H, '#58aa46');
  PP.text('MOWER MAYHEM', W / 2, 8, { a: 'c', s: 2, c: '#fff', sh: '#2a5a2a' });
  const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text(tot + ' / 36 STARS', W / 2, 26, { a: 'c', c: '#ffd23f', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const x = 18 + (i % 4) * 74, y = 40 + Math.floor(i / 4) * 50, op = i < S.open, st = S.stars['l' + i] || 0;
    PP.box(x, y, 66, 44, op ? '#2e6a2a' : '#2a3a2a', '#000', op ? '#4a8a3a' : null);
    if (op) { PP.text(String(i + 1), x + 33, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.wrap(LV[i][0], 62).forEach((s, k) => PP.text(s, x + 33, y + 16 + k * 8, { a: 'c', c: '#cfeabf' }));
      for (let k = 0; k < 3; k++) PP.text('★', x + 23 + k * 10, y + 34, { a: 'c', c: k < st ? '#ffd23f' : '#1e3a1c' });
      if (PP.tapped(x, y, 66, 44)) { PP.sfx('click'); start(i); } }
    else PP.text('LOCKED', x + 33, y + 18, { a: 'c', c: '#5a6a5a' });
  }
}

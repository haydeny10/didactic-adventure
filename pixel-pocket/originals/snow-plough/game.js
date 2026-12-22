/* Snow Plough - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#c8d8ec');
const g = PP.x, K = '#000';
let S = PP.load('snow-plough', { open: 1, stars: {} });
const save = () => PP.save('snow-plough', S);
const TOWNS = [
  { n: 'LITTLE HAMLET', c: 5, r: 4, k: 11 }, { n: 'PINE VILLAGE', c: 5, r: 5, k: 14 }, { n: 'MILL TOWN', c: 6, r: 5, k: 17 },
  { n: 'CHURCH GREEN', c: 6, r: 5, k: 19 }, { n: 'MARKET SQUARE', c: 7, r: 5, k: 21 }, { n: 'HARBOUR ROW', c: 7, r: 6, k: 25 },
  { n: 'STATION HILL', c: 8, r: 6, k: 28 }, { n: 'CASTLE GATE', c: 8, r: 6, k: 31 }, { n: 'RIVERSIDE', c: 9, r: 6, k: 34 },
  { n: 'OLD QUARTER', c: 9, r: 7, k: 38 }, { n: 'UPTOWN', c: 10, r: 7, k: 40 }, { n: 'BIG CITY', c: 11, r: 7, k: 44 },
];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
let state = 'menu', Lv, T, grid, cols, rows, TS, ox, oy, pl, hist, moves, best, left, ended, endT, msgT, clock = 0, deco, flakes = [], BOT = null, people = [];
for (let i = 0; i < 70; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: 8 + Math.random() * 14, w: Math.random() * 6 });
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function walk(c, r, k, R) {
  // random self-avoiding walk that prefers squeezing against walls (makes twisty streets)
  for (let tries = 0; tries < 20000; tries++) {
    const sx = Math.floor(R() * c), sy = Math.floor(R() * r), seen = new Set([sx + ',' + sy]), path = [[sx, sy]];
    let x = sx, y = sy;
    while (path.length < k) {
      const sq = (nx, ny) => [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([ax, ay]) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([bx, by]) => { const qx = nx + ax + bx, qy = ny + ay + by; return (qx === nx && qy === ny) || seen.has(qx + ',' + qy); }));
      const opts = DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < c && ny < r && !seen.has(nx + ',' + ny) && !sq(nx, ny));
      if (!opts.length) break;
      const sc = opts.map(([nx, ny]) => DIRS.filter(([dx, dy]) => { const ax = nx + dx, ay = ny + dy; return ax >= 0 && ay >= 0 && ax < c && ay < r && !seen.has(ax + ',' + ay); }).length + R() * 3.5);
      const [nx, ny] = opts[sc.indexOf(Math.min(...sc))];
      x = nx; y = ny; seen.add(x + ',' + y); path.push([x, y]);
    }
    if (path.length === k) {
      // reject towns that are just a single corridor: need some junctions
      let jn = 0; for (const [px, py] of path) { const n = DIRS.filter(([dx, dy]) => seen.has((px + dx) + ',' + (py + dy))).length; if (n >= 3) jn++; }
      if (jn >= Math.floor(k / 5)) return path;
    }
  }
  return null;
}
function start(i) {
  Lv = i; T = TOWNS[i]; cols = T.c; rows = T.r; const R = rng(777 + i * 131);
  const path = walk(cols, rows, T.k, R);
  grid = []; for (let y = 0; y < rows; y++) { grid.push([]); for (let x = 0; x < cols; x++) grid[y].push({ road: 0, snow: 0 }); }
  for (const [x, y] of path) { grid[y][x].road = 1; grid[y][x].snow = 1; }
  const [sx, sy] = path[0]; grid[sy][sx].snow = 0; grid[sy][sx].depot = 1;
  TS = Math.min(Math.floor(300 / cols), Math.floor(136 / rows), 30); ox = Math.floor((W - TS * cols) / 2); oy = 16 + Math.floor((140 - TS * rows) / 2);
  deco = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!grid[y][x].road) deco.push({ x, y, t: R() < .62 ? 'house' : R() < .6 ? 'tree' : 'park', c: Math.floor(R() * 5), v: R() });
  pl = { x: sx, y: sy, d: 0, px: sx, py: sy, t: 1 }; hist = []; moves = 0; best = T.k - 1; left = T.k - 1; ended = 0; endT = 0; msgT = i === 0 ? 4 : 0; people = [];
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
const isRoad = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && grid[y][x].road;
function go(d) {
  if (ended || pl.t < 1) return false;
  const [dx, dy] = DIRS[d], nx = pl.x + dx, ny = pl.y + dy; if (!isRoad(nx, ny)) { PP.sfx('tick'); return false; }
  hist.push({ x: pl.x, y: pl.y, d: pl.d, snow: grid[ny][nx].snow });
  pl.px = pl.x; pl.py = pl.y; pl.x = nx; pl.y = ny; pl.d = d; pl.t = 0; moves++;
  const c = grid[ny][nx]; if (c.snow) { c.snow = 0; left--; c.fresh = .5; PP.sfx('pop'); const cx = ox + nx * TS + TS / 2, cy = oy + ny * TS + TS / 2; PP.burst(cx + dx * TS * .4, cy + dy * TS * .4, 8, ['#ffffff', '#e0ecfa', '#c8d8f0'], 50, .5, 90);
    if (Math.random() < .3) { const sp = DIRS.map(([ax, ay]) => [nx + ax, ny + ay]).filter(([ax, ay]) => ax >= 0 && ay >= 0 && ax < cols && ay < rows && !grid[ay][ax].road)[0]; if (sp) people.push({ x: ox + sp[0] * TS + TS / 2, y: oy + sp[1] * TS + TS - 3, t: 1.6 }); } }
  else PP.sfx('jump');
  if (left === 0) { ended = 'win'; endT = 0; PP.sfx('win'); const st = moves <= best ? 3 : moves <= best + 4 ? 2 : 1; S.stars[Lv] = Math.max(S.stars[Lv] || 0, st); S.open = Math.max(S.open, Math.min(TOWNS.length, Lv + 2)); save(); }
  return true;
}
function undo() { if (!hist.length || ended) return; const h = hist.pop(); if (h.snow) { grid[pl.y][pl.x].snow = 1; left++; } pl.x = h.x; pl.y = h.y; pl.d = h.d; pl.t = 1; moves--; PP.sfx('click'); }
function reset() { start(Lv); }
const MUS_G = PP.genSong('snow-plough', true);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') return;
  clock += dt; if (msgT > 0) msgT -= dt; if (pl.t < 1) pl.t = Math.min(1, pl.t + dt / .11);
  for (const row of grid) for (const c of row) if (c.fresh > 0) c.fresh -= dt;
  for (const p of people) p.t -= dt; people = people.filter(p => p.t > 0);
  if (ended) { endT += dt; return; }
  if (BOT) { BOT(); return; }
  const keys = [['ArrowRight', 'KeyD'], ['ArrowDown', 'KeyS'], ['ArrowLeft', 'KeyA'], ['ArrowUp', 'KeyW']];
  keys.forEach((k, d) => { if (PP.hit(...k)) go(d); });
  if (PP.hit('KeyZ', 'Backspace')) undo();
  if (PP.ptr.hit && PP.ptr.y > 13 && PP.ptr.y < 158) {
    const tx = Math.floor((PP.ptr.x - ox) / TS), ty = Math.floor((PP.ptr.y - oy) / TS);
    if (pl.t >= 1 && (tx === pl.x) !== (ty === pl.y)) { const d = tx > pl.x ? 0 : ty > pl.y ? 1 : tx < pl.x ? 2 : 3, n = Math.abs(tx - pl.x) + Math.abs(ty - pl.y); let ok = true; for (let s = 1; s <= n; s++) if (!isRoad(pl.x + DIRS[d][0] * s, pl.y + DIRS[d][1] * s)) ok = false; if (ok) { queue = n; qd = d; } else PP.sfx('tick'); }
  }
  if (queue > 0 && pl.t >= 1) { if (go(qd)) queue--; else queue = 0; }
}
let queue = 0, qd = 0;
/* ---------- drawing ---------- */
const HC = [['#c84a3a', '#8a2a2a'], ['#3a7ac8', '#2a4a8a'], ['#e8b84a', '#a8782a'], ['#5aa85a', '#3a6a3a'], ['#a86ac8', '#6a4a8a']];
function tileDraw(x, y) {
  const c = grid[y][x], px = ox + x * TS, py = oy + y * TS;
  if (c.road) {
    PP.rect(px, py, TS, TS, '#5a5f6a');
    // kerbs where there is no neighbouring road
    if (!isRoad(x, y - 1)) PP.rect(px, py, TS, 2, '#8a8f9a'); if (!isRoad(x, y + 1)) PP.rect(px, py + TS - 2, TS, 2, '#8a8f9a');
    if (!isRoad(x - 1, y)) PP.rect(px, py, 2, TS, '#8a8f9a'); if (!isRoad(x + 1, y)) PP.rect(px + TS - 2, py, 2, TS, '#8a8f9a');
    // centre markings
    const h = isRoad(x - 1, y) || isRoad(x + 1, y), v = isRoad(x, y - 1) || isRoad(x, y + 1), m = Math.floor(TS / 2);
    if (h && !v) for (let k = 2; k < TS - 2; k += 6) PP.rect(px + k, py + m - 1, 3, 1, '#e8d86a');
    if (v && !h) for (let k = 2; k < TS - 2; k += 6) PP.rect(px + m - 1, py + k, 1, 3, '#e8d86a');
    if (c.depot) { PP.rect(px + 2, py + 2, TS - 4, TS - 4, '#e86a2a'); PP.rect(px + 4, py + 4, TS - 8, TS - 8, '#5a5f6a'); PP.text('P', px + m, py + m - 3, { a: 'c', c: '#ffb08a' }); }
    if (c.snow) { PP.rect(px, py, TS, TS, '#f6f9ff'); PP.rect(px + 3, py + 4, TS - 8, 2, '#ffffff'); PP.rect(px + 5, py + TS - 6, TS - 11, 1, '#dfe8f6'); PP.rect(px + TS - 8, py + 7, 3, 1, '#dfe8f6');
      const kc = '#7a8290'; if (!isRoad(x, y - 1)) PP.rect(px, py, TS, 2, kc); if (!isRoad(x, y + 1)) PP.rect(px, py + TS - 2, TS, 2, kc); if (!isRoad(x - 1, y)) PP.rect(px, py, 2, TS, kc); if (!isRoad(x + 1, y)) PP.rect(px + TS - 2, py, 2, TS, kc); }
    else if (c.fresh > 0) { g.globalAlpha = c.fresh * 2; PP.rect(px, py, TS, TS, '#eef4fc'); g.globalAlpha = 1; }
    if (!c.snow) { // snow banks pushed to the kerbs
      if (!isRoad(x, y - 1)) PP.rect(px, py, TS, 3, '#f4f8ff'); if (!isRoad(x, y + 1)) PP.rect(px, py + TS - 3, TS, 3, '#e0eaf8');
      if (!isRoad(x - 1, y)) PP.rect(px, py, 3, TS, '#f4f8ff'); if (!isRoad(x + 1, y)) PP.rect(px + TS - 3, py, 3, TS, '#e0eaf8'); }
  } else {
    PP.rect(px, py, TS, TS, '#b8c8dc'); PP.rect(px + 2, py + 2, TS - 4, TS - 4, '#d6e0ee'); PP.rect(px + 3, py + TS - 5, 4, 1, '#c4d2e4');
    for (let k = 3; k < TS - 2; k += 4) { PP.rect(px + k, py + 1, 1, 3, '#8a6a4a'); PP.rect(px + k, py + TS - 4, 1, 3, '#8a6a4a'); } PP.rect(px + 2, py + 2, TS - 4, 1, '#8a6a4a'); PP.rect(px + 2, py + TS - 3, TS - 4, 1, '#8a6a4a');
  }
}
function decoDraw(d) {
  const px = ox + d.x * TS, py = oy + d.y * TS, s = TS;
  if (d.t === 'house') { const [wc, rc] = HC[d.c], w = Math.round(s * .7), h = Math.round(s * .42), hx = px + Math.round((s - w) / 2), hy = py + s - h - 3;
    PP.rect(hx + 1, hy + h, w, 2, 'rgba(60,80,120,.25)'); PP.rect(hx, hy, w, h, wc); PP.rect(hx - 2, hy - 2, w + 4, 3, rc); PP.rect(hx, hy - Math.round(s * .25), w, Math.round(s * .25) - 1, rc); PP.rect(hx + 1, hy - Math.round(s * .25), w - 2, 3, '#fff'); PP.rect(hx - 2, hy - 2, w + 4, 1, '#fff');
    PP.rect(hx + Math.round(w / 2) - 2, hy + h - 6, 4, 6, '#5a3a2a'); const lit = Math.sin(clock * 2 + d.v * 9) > -.6; PP.rect(hx + 2, hy + 3, 3, 3, lit ? '#ffe08a' : '#4a5a7a'); PP.rect(hx + w - 5, hy + 3, 3, 3, '#ffe08a');
    PP.rect(hx + w - 5, hy - Math.round(s * .25) - 4, 3, 5, '#7a5a4a'); if (Math.sin(clock * 3 + d.v * 7) > 0) PP.rect(hx + w - 5 + Math.round(Math.sin(clock * 2) * 2), hy - Math.round(s * .25) - 8 - Math.round((clock * 6 + d.v * 10) % 4), 2, 2, 'rgba(200,210,230,.8)'); }
  else if (d.t === 'tree') { const cx = px + Math.floor(s / 2), b = py + s - 3; PP.rect(cx - 1, b - 4, 3, 4, '#6a4a2a'); for (let k = 0; k < 3; k++) { const w = Math.round(s * (.6 - k * .15)); PP.rect(cx - Math.floor(w / 2), b - 6 - k * 5, w, 5, '#2a6a4a'); PP.rect(cx - Math.floor(w / 2), b - 6 - k * 5, w, 2, '#fff'); } }
  else { PP.rect(px + 3, py + s - 8, s - 6, 4, '#8a6a4a'); PP.rect(px + 3, py + s - 10, s - 6, 1, '#fff'); const cx = px + Math.floor(s / 2); PP.rect(cx - 3, py + s - 18, 6, 6, '#fff'); PP.rect(cx - 2, py + s - 22, 4, 4, '#fff'); PP.rect(cx - 1, py + s - 21, 1, 1, K); PP.rect(cx + 1, py + s - 21, 1, 1, K); PP.rect(cx, py + s - 20, 2, 1, '#ff8a3a'); PP.rect(cx - 3, py + s - 18, 6, 1, '#c83a3a'); }
}
function plough() {
  const k = pl.t, x = ox + (pl.px + (pl.x - pl.px) * k) * TS + TS / 2, y = oy + (pl.py + (pl.y - pl.py) * k) * TS + TS / 2;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(pl.d * Math.PI / 2); const sc = Math.min(1.2, TS / 22); g.scale(sc, sc);
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
  R(-8, -7, 3, 3, '#2a2a2a'); R(-8, 4, 3, 3, '#2a2a2a'); R(2, -7, 3, 3, '#2a2a2a'); R(2, 4, 3, 3, '#2a2a2a');
  R(-9, -5, 14, 10, '#ff8a2a'); R(-9, -5, 14, 2, '#ffb05a'); R(-1, -4, 5, 8, '#ffb05a'); R(0, -3, 3, 6, '#8ac8f0');
  R(6, -8, 3, 16, '#c8c8d0'); R(8, -8, 1, 16, '#8a8a92'); for (let k2 = -6; k2 < 7; k2 += 4) R(6, k2, 3, 1, '#ffd23f');
  R(-6, -2, 3, 4, Math.sin(clock * 10) > 0 ? '#ffd23f' : '#c88a1a');
  g.restore();
}
function render() {
  if (state === 'menu') return menu();
  g.fillStyle = '#c8d8ec'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tileDraw(x, y);
  for (const d of deco) decoDraw(d);
  plough();
  for (const p of people) { const a = Math.sin(clock * 12) > 0; PP.rect(p.x - 1, p.y - 7, 3, 3, '#f0c090'); PP.rect(p.x - 2, p.y - 4, 5, 5, '#c83a3a'); PP.rect(p.x - 2, p.y - 8, 5, 2, '#3a5ac8'); PP.rect(a ? p.x - 4 : p.x + 3, p.y - 7, 1, 3, '#c83a3a'); }
  PP.drawParts();
  g.fillStyle = '#fff'; for (const f of flakes) { const fx = (f.x + Math.sin(clock + f.w) * 6 + W) % W, fy = (f.y + clock * f.s) % H; g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
  // HUD
  PP.rect(0, 0, W, 12, 'rgba(20,30,60,.85)');
  PP.text((Lv + 1) + '. ' + T.n, 3, 3, { c: '#ffe066' });
  PP.text('SNOW ' + left, 170, 3, { c: '#fff' });
  PP.text('MOVES ' + moves + '/' + best, 226, 3, { c: moves > best ? '#ffb08a' : '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#3a4a6a' })) { state = 'menu'; return; }
  if (!ended) {
    if (PP.button('UNDO', 6, 160, 50, 16, { fill: '#5a6a8a', disabled: !hist.length })) undo();
    if (PP.button('RESET', 60, 160, 50, 16, { fill: '#8a4a4a' })) reset();
  }
  if (msgT > 0 && !ended) { PP.box(116, 160, 198, 16, 'rgba(20,30,60,.9)', '#ffe066'); PP.text('TAP A STREET TO DRIVE. CLEAR ALL SNOW!', 215, 165, { a: 'c', c: '#fff' }); }
  else if (!ended) PP.text(moves > best ? 'TOO MANY MOVES FOR 3 STARS' : 'NEVER DRIVE THE SAME ROAD TWICE!', 215, 165, { a: 'c', c: moves > best ? '#a84a3a' : '#3a4a7a' });
  if (ended && endT > .5) {
    PP.box(60, 40, 200, 96, 'rgba(20,30,60,.94)', '#7ad05a');
    PP.text('TOWN CLEARED!', 160, 48, { a: 'c', s: 2, c: '#fff', sh: K });
    const st = moves <= best ? 3 : moves <= best + 4 ? 2 : 1; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a', sh: K });
    PP.text(st === 3 ? 'PERFECT ROUTE!' : moves + ' MOVES - BEST IS ' + best, 160, 90, { a: 'c', c: '#c8d8f0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#4a6a8a' })) start(Lv);
    if (PP.button('TOWNS', 132, 108, 56, 20, { fill: '#4a4a6a' })) state = 'menu';
    if (Lv + 1 < TOWNS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#3a9a4a' })) start(Lv + 1);
  }
}
function menu() {
  clock += 1 / 60; g.fillStyle = '#c8d8ec'; g.fillRect(0, 0, W, H);
  PP.rect(0, 150, W, 30, '#5a5f6a'); PP.rect(0, 150, W, 3, '#f4f8ff'); PP.rect(0, 177, W, 3, '#f4f8ff');
  const mx = (clock * 50) % (W + 40) - 20; PP.rect(mx, 155, W + 40, 20, '#eef4fc');
  g.save(); g.translate(Math.round(mx), 165); g.scale(1.4, 1.4); g.fillStyle = '#ff8a2a'; g.fillRect(-9, -5, 14, 10); g.fillStyle = '#8ac8f0'; g.fillRect(0, -3, 3, 6); g.fillStyle = '#c8c8d0'; g.fillRect(6, -8, 3, 16); g.fillStyle = '#2a2a2a'; g.fillRect(-8, -7, 3, 3); g.fillRect(-8, 4, 3, 3); g.fillRect(2, -7, 3, 3); g.fillRect(2, 4, 3, 3); g.restore();
  PP.text('SNOW PLOUGH', 160, 8, { a: 'c', s: 3, c: '#ffffff', sh: '#3a5a8a' });
  for (let i = 0; i < TOWNS.length; i++) { const c = i % 6, r = Math.floor(i / 6), x = 14 + c * 50, y = 44 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 46, 44, { fill: op ? '#3a5a9a' : '#5a6a7a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 23, y + 5, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) PP.text('★', x + 13 + j * 10, y + 30, { a: 'c', c: j < st ? '#ffd23f' : '#2a3a6a' }); }
    else PP.text('LOCKED', x + 23, y + 19, { a: 'c', c: '#8a9aaa' }); }
  g.fillStyle = '#fff'; for (const f of flakes) { const fx = (f.x + Math.sin(clock + f.w) * 6 + W) % W, fy = (f.y + clock * f.s) % H; g.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
}
PP.loop(update, render);

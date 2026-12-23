/* Snow Plough - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#c8d8ec'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
const spS = art('spsn', 192, 192, c => { Q(c, 0, 0, 192, 192, '#c4daf4'); const r = ART.rnd(5); for (let k = 0; k < 60; k++) { const x = r() * 180, y = r() * 186; Q(c, x, y, 5 + r() * 14, 2, k % 2 ? '#dcebfb' : '#aac6e8'); } });
const spD = art('spdp', 96, 96, c => { const r = ART.rnd(15); Q(c, 0, 0, 96, 96, '#f8fcff'); for (let k = 0; k < 9; k++) { const x = 10 + r() * 76, y = 14 + r() * 74, w = 8 + r() * 12; el(c, x, y + 3, w, 5, '#c8dcf4'); el(c, x, y, w, 5, '#ffffff'); } for (let k = 0; k < 8; k++) Q(c, r() * 90, r() * 90, 2, 2, '#9ac4f0'); });
const spR = art('sprd', 96, 96, c => { const r = ART.rnd(3); Q(c, 0, 0, 96, 96, '#6a7090'); for (let k = 0; k < 50; k++) Q(c, r() * 92, r() * 94, 3, 2, k % 2 ? '#7a80a2' : '#5a6080'); });
function tileDraw(x, y) { const c = grid[y][x], px = ox + x * TS, py = oy + y * TS, U = isRoad(x, y - 1), D = isRoad(x, y + 1), L9 = isRoad(x - 1, y), R9 = isRoad(x + 1, y), m = TS / 2; if (!c.road) return;
  g.drawImage(spR, px, py, TS + .3, TS + .3); const h = L9 || R9, v = U || D; if (h && !v) for (let k = 3; k < TS - 2; k += 7) PP.rect(px + k, py + m - .8, 4, 1.6, '#ffe27a'); if (v && !h) for (let k = 3; k < TS - 2; k += 7) PP.rect(px + m - .8, py + k, 1.6, 4, '#ffe27a');
  if (c.depot) { PP.rect(px + 3, py + 3, TS - 6, TS - 6, '#ff9a3a'); PP.rect(px + 4.4, py + 4.4, TS - 8.8, TS - 8.8, '#5a6080'); PP.text('P', px + m + .5, py + m - 3, { a: 'c', c: '#ffd08a' }); }
  if (c.snow) g.drawImage(spD, px, py, TS + .3, TS + .3); else if (c.fresh > 0) { g.globalAlpha = Math.min(1, c.fresh * 2); g.drawImage(spD, px, py, TS, TS); g.globalAlpha = 1; }
  const bank = (a, b, w, h9, s) => { PP.rect(a, b, w, h9, K); }; const e = 3.2; if (!U) { PP.rect(px, py, TS + .3, e, '#ffffff'); PP.rect(px, py + e, TS + .3, .8, '#8aa4cc'); } if (!D) { PP.rect(px, py + TS - e, TS + .3, e, '#ffffff'); PP.rect(px, py + TS - e - .8, TS + .3, .8, '#a8c0e0'); } if (!L9) { PP.rect(px, py, e, TS + .3, '#ffffff'); PP.rect(px + e, py, .8, TS + .3, '#8aa4cc'); } if (!R9) { PP.rect(px + TS - e, py, e, TS + .3, '#ffffff'); PP.rect(px + TS - e - .8, py, .8, TS + .3, '#a8c0e0'); } }
const hseA = i => art('sphs' + i, 90, 96, c => { const [wc, rc] = [['#f8d0a0', '#f0483e'], ['#a8d4ff', '#3f6ae0'], ['#ffe49a', '#d8803a'], ['#c0ecb0', '#2f9a5a'], ['#e0c4ff', '#8a4ac8']][i]; Q(c, 62, 10, 13, 24, K); Q(c, 64, 13, 9, 20, '#b86a5a'); Q(c, 60, 7, 17, 6, '#ffffff'); Q(c, 12, 44, 66, 49, K); Q(c, 15, 46, 60, 45, wc); Q(c, 15, 46, 60, 5, 'rgba(60,20,70,.22)'); tri(c, [[2, 50], [22, 16], [68, 16], [88, 50]], K); tri(c, [[7, 47], [24, 19], [66, 19], [83, 47]], rc); tri(c, [[14, 36], [24, 17], [66, 17], [76, 36], [66, 32], [56, 38], [44, 31], [32, 38], [22, 32]], '#ffffff'); Q(c, 3, 46, 84, 5, '#ffffff'); Q(c, 38, 62, 15, 30, K); Q(c, 40, 64, 11, 27, '#8a5434'); el(c, 48, 78, 1, 1, '#ffd23f'); [[20, 58], [58, 58]].forEach(([x, y]) => { Q(c, x, y, 13, 14, K); Q(c, x + 2, y + 2, 9, 10, '#ffe27a'); Q(c, x + 6, y, 2, 14, K); Q(c, x - 1, y + 13, 15, 3, '#ffffff'); }); });
const smnA = art('spsm', 60, 84, c => { line(c, 12, 46, 0, 36, K, 3); line(c, 48, 46, 59, 34, K, 3); el(c, 30, 62, 21, 19, K); el(c, 30, 62, 18, 16, '#ffffff'); el(c, 38, 66, 8, 11, '#d4e4f8'); el(c, 30, 32, 16, 15, K); el(c, 30, 32, 13, 12, '#ffffff'); Q(c, 16, 14, 28, 5, K); Q(c, 20, 0, 20, 16, K); Q(c, 22, 2, 16, 10, '#4a4a74'); Q(c, 22, 9, 16, 4, '#f0483e'); el(c, 24, 29, 2, 2, K); el(c, 36, 29, 2, 2, K); tri(c, [[28, 32], [46, 36], [28, 37]], K); tri(c, [[29, 33], [42, 36], [29, 36]], '#ff8a2a'); Q(c, 16, 43, 28, 7, K); Q(c, 17, 44, 26, 5, '#f0483e'); Q(c, 37, 46, 8, 16, K); Q(c, 38, 47, 5, 13, '#f0483e'); [58, 68].forEach(y => el(c, 29, y, 2, 2, K)); });
function decoDraw(d) { const px = ox + d.x * TS, py = oy + d.y * TS, k = TS / 30; ART.shade(px + TS / 2, py + TS - 2.6, TS * .38, 2, .16); if (d.t === 'house') { ART.base(hseA(d.c), px + TS / 2, py + TS - 2, .315 * k); for (let i = 0; i < 3; i++) { const u = (clock * .5 + i / 3 + d.v) % 1; ART.puff(px + TS / 2 + 8 * k + Math.sin(u * 5) * 2, py + TS - (30 + u * 9) * k, (1 + u * 2) * k, 'rgba(255,255,255,' + (.8 - u * .8) + ')'); } } else if (d.t === 'tree') ART.stand('fir', px + TS / 2, py + TS - 2, .62 * k); else ART.base(smnA, px + TS / 2, py + TS - 2, .3 * k); }
const plA = art('sppl', 96, 84, c => { [[14, 6], [14, 66], [46, 6], [46, 66]].forEach(([x, y]) => { Q(c, x, y, 18, 13, K); Q(c, x + 3, y + 3, 12, 7, '#5a5a7a'); }); Q(c, 6, 14, 62, 56, K); Q(c, 9, 17, 56, 50, '#ff8a2a'); Q(c, 9, 17, 56, 8, '#ffb868'); Q(c, 9, 60, 56, 7, '#d8641a'); Q(c, 11, 26, 25, 32, K); Q(c, 13, 28, 21, 28, '#c8783a'); el(c, 23, 42, 8, 10, '#ffffff'); Q(c, 40, 23, 20, 38, K); Q(c, 42, 25, 16, 34, '#ffc27a'); Q(c, 52, 27, 7, 30, '#8ae0ff'); Q(c, 52, 27, 3, 30, '#ffffff'); Q(c, 68, 24, 8, 5, K); Q(c, 68, 55, 8, 5, K); tri(c, [[74, 2], [90, 8], [90, 76], [74, 82]], K); tri(c, [[77, 6], [87, 10], [87, 74], [77, 78]], '#ffd23f'); for (let k = 0; k < 5; k++) tri(c, [[77, 10 + k * 14], [87, 14 + k * 14], [87, 20 + k * 14], [77, 16 + k * 14]], K); Q(c, 87, 9, 3, 66, '#e8f0ff'); });
function plough9(x, y, d, sc) { const on = Math.sin(clock * 7) > 0; g.save(); g.translate(x, y); ART.shade(1, 2, 13 * sc, 11 * sc, .22); ART.put(plA, 0, 0, .3 * sc, { rot: d * Math.PI / 2 }); g.rotate(d * Math.PI / 2); ART.glow(1 * sc, 0, 9 * sc, '#ffd23f', on ? .8 : .2); ART.puff(1 * sc, 0, 2.2 * sc, K); ART.puff(1 * sc, 0, 1.5 * sc, on ? '#fff0a0' : '#ff9a2a'); g.restore(); }
function plough() { const k = pl.t, x = ox + (pl.px + (pl.x - pl.px) * k) * TS + TS / 2, y = oy + (pl.py + (pl.y - pl.py) * k) * TS + TS / 2; plough9(x, y, pl.d, Math.min(1.2, TS / 22) * .92); if (k < 1) for (let i = 0; i < 4; i++) ART.puff(x + Math.cos(pl.d * 1.571) * 13 + Math.sin(i * 9 + clock * 30) * 4, y + Math.sin(pl.d * 1.571) * 13 + Math.cos(i * 7 + clock * 30) * 4, 2, '#ffffff'); }
const snowfall = () => { for (const f of flakes) ART.puff((f.x + Math.sin(clock + f.w) * 6 + W) % W, (f.y + clock * f.s) % H, .5 + (f.s % 3) * .3, '#ffffff'); };
function render() {
  if (state === 'menu') return menu();
  ART.pace(); ART.tile(spS, 0, 0, W, H); for (let i = 0; i < 16; i++) { const L9 = i % 2, x = L9 ? 6 + (i * 13) % Math.max(8, ox - 14) : W - 6 - (i * 13) % Math.max(8, ox - 14); if (ox > 24) ART.stand('fir', x, 34 + i * 8.4, .5); } PP.rect(ox - 3, oy - 3, cols * TS + 6, rows * TS + 6, 'rgba(90,120,180,.22)'); PP.rect(ox - 2, oy - 2, cols * TS + 4, rows * TS + 4, '#d0e0f4');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tileDraw(x, y);
  for (const d of deco) decoDraw(d);
  plough();
  for (const p of people) ART.kid({ c: '#f0483e', t: 'beanie', hc: '#3f6ae0' }, 2, p.x, p.y + 1 - Math.abs(Math.sin(clock * 9)) * 2, .55);
  PP.drawParts();
  snowfall();
  // HUD
  ART.hud(12);
  PP.text((Lv + 1) + '. ' + T.n, 3, 3, { c: '#ffe066' });
  PP.text('SNOW ' + left, 170, 3, { c: '#fff' });
  PP.text('MOVES ' + moves + '/' + best, 226, 3, { c: moves > best ? '#ffb08a' : '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#8ad4ff' })) { state = 'menu'; return; }
  if (!ended) {
    if (PP.button('UNDO', 6, 160, 50, 16, { fill: '#8ad4ff', disabled: !hist.length })) undo();
    if (PP.button('RESET', 60, 160, 50, 16, { fill: '#ff9a7a' })) reset();
  }
  if (msgT > 0 && !ended) { PP.box(114, 160, 202, 16, '#24285c', K, '#7a8ad8'); PP.text('TAP A STREET AND CLEAR THE SNOW!', 215, 165, { a: 'c', c: '#fff' }); }
  else if (!ended) PP.text(moves > best ? 'TOO MANY MOVES FOR 3 STARS' : 'NEVER DRIVE THE SAME ROAD TWICE!', 215, 165, { a: 'c', c: moves > best ? '#b83a2a' : '#24285c' });
  if (ended && endT > .5) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(60, 38, 200, 100, '#24285c'); PP.rect(61, 39, 198, 22, '#8ae06a');
    PP.text('TOWN CLEARED!', 160, 43, { a: 'c', s: 2, c: K });
    const st = moves <= best ? 3 : moves <= best + 4 ? 2 : 1; for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 66 + 6.8, i < st, 0.88);
    PP.text(st === 3 ? 'PERFECT ROUTE!' : moves + ' MOVES - BEST IS ' + best, 160, 90, { a: 'c', c: '#c8d8f0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#8ad4ff' })) start(Lv);
    if (PP.button('TOWNS', 132, 108, 56, 20, { fill: '#c4cce8' })) state = 'menu';
    if (Lv + 1 < TOWNS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#8ae06a' })) start(Lv + 1);
  }
}
function menu() {
  ART.pace(); clock += 1 / 60; ART.bg('spm', c => ART.sky(c, 0, 0, W, 60, '#6ab4f0', '#e0f2ff', 10)); ART.roll(ART.hills('spmh', '#a8c8ec', { y: 60, amp: 10, peaks: 4, snow: 1, min: 40, max: 70 }), 30, 14, 60); ART.tile(spS, 0, 56, W, H); for (let i = 0; i < 11; i++) { if (i % 3 === 1) ART.base(hseA(i % 5), 14 + i * 30, 151, .3); else ART.stand('fir', 14 + i * 30, 151, .7); }
  PP.rect(0, 149, W, 31, K); for (let x = 0; x < W; x += 32) g.drawImage(spR, x, 151, 32, 28); PP.rect(0, 149, W, 4, '#ffffff'); PP.rect(0, 176, W, 4, '#ffffff'); const mx = (clock * 50) % (W + 40) - 20; for (let x = -((mx - 14) % 28 ? 0 : 0); x < W + 60; x += 23) g.drawImage(spD, mx + 14 + x, 153, 23.4, 23); for (let k = 0; k < 7; k++) PP.rect(k * 40 + 6, 163.6, 14, 1.8, k * 40 + 20 < mx ? '#ffe27a' : 'rgba(0,0,0,0)'); plough9(mx, 164, 0, 1.3); ART.title(['SNOW PLOUGH'], 9, ['#ffd23f'], clock, 3);
  for (let i = 0; i < TOWNS.length; i++) { const c = i % 6, r = Math.floor(i / 6), x = 14 + c * 50, y = 44 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 46, 44, { fill: op ? '#8ad4ff' : '#c4cce8', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 23, y + 5, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) ART.star(x + 13 + j * 10, y + 30 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 23, y + 19, { a: 'c', c: '#8a9aaa' }); }
  snowfall();
}
PP.loop(update, render);

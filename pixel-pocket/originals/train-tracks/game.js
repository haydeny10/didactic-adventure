/* Train Tracks - an original Pixel Pocket track puzzle */
const W = 320, H = 200;
PP.screen(W, H, '#6ab04a');
const g = PP.x;
const K = '#1e1e2e';
const D = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }, OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
const PIECES = ['', 'EW', 'NS', 'NE', 'NW', 'SE', 'SW'];
let save = PP.load('train-tracks', { unlocked: 1, stars: [] });
const LEVELS = 20;
let L, grid, state = 'menu', level, train, used, msg = '', msgT = 0, cs, ox, oy, puffs = [];
function rng(seed) { let s = seed * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function genLevel(n) { const r = rng(n + 11); const gw = Math.min(11, 6 + Math.floor(n / 3)), gh = Math.min(7, 4 + Math.floor(n / 4));
  for (let attempt = 0; attempt < 400; attempt++) { const sy = Math.floor(r() * gh); let x = 0, y = sy; const path = [[x, y]], seen = new Set([x + ',' + y]); let ok = false;
    for (let step = 0; step < 200; step++) { const opts = ['E', 'E', 'N', 'S', 'E', 'N', 'S', 'W'].filter(d => { const nx = x + D[d][0], ny = y + D[d][1]; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh || seen.has(nx + ',' + ny)) return false; return true; }); if (!opts.length) break; const d = opts[Math.floor(r() * opts.length)]; x += D[d][0]; y += D[d][1]; path.push([x, y]); seen.add(x + ',' + y); if (x === gw - 1 && path.length >= gw + Math.floor(n / 2)) { ok = true; break; } }
    if (!ok) continue; if (path.length < gw + 1) continue;
    const cells = []; for (let yy = 0; yy < gh; yy++) { cells.push([]); for (let xx = 0; xx < gw; xx++) cells[yy].push({ t: '', fixed: false, obs: '', stop: false }); }
    const onPath = new Set(path.map(p => p.join(','))); const nObs = Math.floor(gw * gh * (.12 + Math.min(.22, n * .012)));
    for (let k = 0; k < nObs; k++) { const xx = Math.floor(r() * gw), yy = Math.floor(r() * gh); if (onPath.has(xx + ',' + yy)) continue; cells[yy][xx].obs = PP.pick ? ['rock', 'tree', 'tree', 'water'][Math.floor(r() * 4)] : 'rock'; }
    const nStops = Math.min(4, 1 + Math.floor(n / 4)); for (let k = 0; k < nStops; k++) { const p = path[2 + Math.floor(r() * (path.length - 4))]; if (p) cells[p[1]][p[0]].stop = true; }
    /* a few fixed pieces as hints on longer levels */ const pieceFor = (i) => { const [px, py] = path[i], prev = path[i - 1] || [px - 1, py], next = path[i + 1] || [px + 1, py]; const dirTo = (a, b) => b[0] > a[0] ? 'E' : b[0] < a[0] ? 'W' : b[1] > a[1] ? 'S' : 'N'; const s = [dirTo([px, py], prev), dirTo([px, py], next)].sort((a, b) => 'NSEW'.indexOf(a) - 'NSEW'.indexOf(b)).join(''); const map = { EW: 'EW', NS: 'NS', NE: 'NE', NW: 'NW', SE: 'SE', SW: 'SW' }; return map[s] || map[s.split('').reverse().join('')]; };
    if (n >= 3) { for (let k = 0; k < Math.floor(path.length / 7); k++) { const i = 1 + Math.floor(r() * (path.length - 2)); const c = cells[path[i][1]][path[i][0]]; if (!c.stop) { c.t = pieceFor(i); c.fixed = true; } } }
    return { gw, gh, cells, start: path[0], end: path[path.length - 1], par: path.length, pathLen: path.length }; }
  return null; }
function startLevel(n) { level = n; L = genLevel(n); grid = L.cells; train = null; used = 0; cs = Math.min(Math.floor(270 / (L.gw + 2)), Math.floor(160 / L.gh), 26); ox = Math.floor((W - (L.gw + 2) * cs) / 2) + cs; oy = 22 + Math.floor((160 - L.gh * cs) / 2); state = 'build'; puffs = []; PP.parts = []; PP.sfx('click'); }
function countUsed() { let n = 0; for (const row of grid) for (const c of row) if (c.t && !c.fixed) n++; return n; }
function go() { train = { x: L.start[0] - 1, y: L.start[1], dir: 'E', t: 0, path: [], carried: 0, done: false, crash: false, picked: new Set() }; state = 'run'; PP.sfx('power'); }
function stepTrain() { const nx = train.x + D[train.dir][0], ny = train.y + D[train.dir][1];
  if (nx === L.end[0] + 1 && ny === L.end[1] && train.dir === 'E') { return 'win'; }
  if (nx < 0 || ny < 0 || nx >= L.gw || ny >= L.gh) return 'crash'; const c = grid[ny][nx]; if (!c.t) return 'crash'; const from = OPP[train.dir]; if (!c.t.includes(from)) return 'crash'; const out = c.t.replace(from, ''); train.px = train.x; train.py = train.y; train.x = nx; train.y = ny; train.inDir = train.dir; train.dir = out; if (c.stop && !train.picked.has(nx + ',' + ny)) { train.picked.add(nx + ',' + ny); PP.sfx('coin'); PP.floatText('+1', ox + nx * cs + cs / 2, oy + ny * cs, '#ffd23f'); } return 'ok'; }
const MUS_G = PP.genSong('train-tracks', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; puffs.forEach(p => { p.t += dt; p.y -= 12 * dt; p.x -= 4 * dt; }); puffs = puffs.filter(p => p.t < 1.2);
  if (state === 'menu') { for (let i = 0; i < LEVELS; i++) { const x = 30 + (i % 5) * 65, y = 50 + Math.floor(i / 5) * 34; if (i < save.unlocked && PP.tapped(x - 22, y - 12, 44, 26)) startLevel(i); } return; }
  if (state === 'win' || state === 'crash') { if (PP.tapped(100, 140, 56, 16)) state = 'menu'; if (PP.tapped(164, 140, 56, 16) || PP.hit('Enter', 'Space')) { if (state === 'win') startLevel(Math.min(LEVELS - 1, level + 1)); else { state = 'build'; train = null; } } return; }
  if (PP.tapped(4, 4, 40, 13)) { state = 'menu'; return; }
  if (state === 'build') { if (PP.tapped(W - 60, H - 20, 56, 16) || PP.hit('Space', 'Enter')) { go(); return; } if (PP.tapped(4, H - 20, 56, 16)) { for (const row of grid) for (const c of row) if (!c.fixed) c.t = ''; PP.sfx('hit'); }
    if (PP.ptr.hit) { const cx = Math.floor((PP.ptr.x - ox) / cs), cy = Math.floor((PP.ptr.y - oy) / cs); if (cx >= 0 && cy >= 0 && cx < L.gw && cy < L.gh) { const c = grid[cy][cx]; if (c.fixed || c.obs) { PP.sfx('tick'); return; } const i = PIECES.indexOf(c.t); c.t = PIECES[(i + 1) % PIECES.length]; PP.sfx('pop'); } } return; }
  if (state === 'run') { train.t += dt * 2.6; if (Math.random() < dt * 8) puffs.push({ x: trainPos().x, y: trainPos().y - 6, t: 0 }); if (train.t >= 1) { train.t = 0; const r = stepTrain(); if (r === 'crash') { state = 'crash'; PP.sfx('boom'); PP.shake(6); const p = trainPos(); PP.burst(p.x, p.y, 20, ['#ff9a3a', '#ffd23f', '#5a5a6a'], 80, .6, 60); } if (r === 'win') { finish(); } } }
}
function finish() { const stops = grid.flat().filter(c => c.stop).length; const all = train.picked.size === stops; const pieces = countUsed() + grid.flat().filter(c => c.fixed).length; const st = 1 + (all ? 1 : 0) + (all && pieces <= L.par ? 1 : 0); save.stars[level] = Math.max(save.stars[level] || 0, st); save.unlocked = Math.max(save.unlocked, Math.min(LEVELS, level + 2)); PP.save('train-tracks', save); winSt = st; winAll = all; state = 'win'; PP.sfx('win'); }
let winSt = 0, winAll = false;
function trainPos() { if (!train) return { x: 0, y: 0, a: 0 }; const t = train.t; const cx = ox + train.x * cs + cs / 2, cy = oy + train.y * cs + cs / 2; const nx = cx + D[train.dir][0] * cs, ny = cy + D[train.dir][1] * cs;
  /* moving from current cell centre towards next cell centre: first half exits current cell along dir, curve handled by entering dir */
  const ex = cx + D[train.dir][0] * cs / 2, ey = cy + D[train.dir][1] * cs / 2; let x, y; if (t < .5) { const k = t * 2; x = cx + (ex - cx) * k; y = cy + (ey - cy) * k; } else { const k = (t - .5) * 2; x = ex + (nx - ex) * k; y = ey + (ny - ey) * k; } return { x, y, a: Math.atan2(D[train.dir][1], D[train.dir][0]) }; }
function drawTrack(t, x, y, s, fixed) { const half = s / 2; g.save(); g.translate(x + half, y + half); const dirs = t.split(''); const sleeper = fixed ? '#5a4a6a' : '#8a5a3a', rail = fixed ? '#c8c8e0' : '#b0b0c0';
  if (t === 'EW' || t === 'NS') { if (t === 'NS') g.rotate(Math.PI / 2); g.fillStyle = sleeper; for (let i = -half + 2; i < half; i += 5) g.fillRect(i, -half * .55, 3, half * 1.1); g.fillStyle = rail; g.fillRect(-half, -half * .38, s, 2); g.fillRect(-half, half * .38 - 2, s, 2); }
  else { const rot = { SE: 0, SW: Math.PI / 2, NW: Math.PI, NE: -Math.PI / 2 }[t]; g.rotate(rot); g.lineWidth = 2; g.strokeStyle = sleeper; g.lineWidth = 3; for (let a = 0.1; a < Math.PI / 2; a += .32) { const r1 = half - half * .55, r2 = half + half * .55; g.beginPath(); g.moveTo(half + Math.cos(Math.PI + a) * r1, half + Math.sin(Math.PI + a) * r1); g.lineTo(half + Math.cos(Math.PI + a) * r2, half + Math.sin(Math.PI + a) * r2); g.stroke(); } g.strokeStyle = rail; g.lineWidth = 2; for (const rr of [half - half * .38, half + half * .38]) { g.beginPath(); g.arc(half, half, rr, Math.PI, Math.PI * 1.5); g.stroke(); } }
  g.restore(); g.lineWidth = 1; }
function drawTrain(p) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); const s = cs / 22; g.scale(s, s); g.fillStyle = K; g.fillRect(-10, -6, 20, 12); g.fillStyle = '#d03a3a'; g.fillRect(-9, -5, 18, 10); g.fillStyle = '#3a3a4a'; g.fillRect(-9, -5, 7, 10); g.fillStyle = '#ffd23f'; g.fillRect(7, -2, 2, 4); g.fillStyle = K; g.fillRect(2, -2, 4, 4); g.fillStyle = '#b0e0ff'; g.fillRect(-8, -3, 4, 6); g.restore(); }
function station(x, y, col) { g.fillStyle = K; g.fillRect(x - 1, y + 3, cs - 2, cs - 6); g.fillStyle = col; g.fillRect(x, y + 4, cs - 4, cs - 8); g.fillStyle = '#d04a4a'; g.beginPath(); g.moveTo(x - 3, y + 6); g.lineTo(x + cs / 2 - 2, y - 1); g.lineTo(x + cs - 1, y + 6); g.fill(); g.fillStyle = '#8a5a3a'; g.fillRect(x + cs / 2 - 5, y + cs - 12, 6, 8); }
function draw() {
  g.fillStyle = '#6ab04a'; g.fillRect(0, 0, W, H); g.fillStyle = '#7ac05a'; for (let i = 0; i < 90; i++) g.fillRect((i * 67) % W, (i * 41) % H, 2, 2);
  if (state === 'menu') { PP.text('TRAIN TRACKS', W / 2, 10, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('PICK A LEVEL', W / 2, 30, { a: 'c', c: '#ffd23f', sh: K });
    for (let i = 0; i < LEVELS; i++) { const x = 30 + (i % 5) * 65, y = 50 + Math.floor(i / 5) * 34, open = i < save.unlocked; PP.box(x - 22, y - 12, 44, 26, open ? '#c86a3a' : '#5a7a4a', K); PP.text(open ? '' + (i + 1) : '-', x, y - 8, { a: 'c', c: '#fff', sh: K }); for (let s = 0; s < 3; s++) PP.rect(x - 8 + s * 6, y + 4, 4, 4, s < (save.stars[i] || 0) ? '#ffd23f' : '#00000055'); }
    PP.text('TAP SQUARES TO LAY TRACK, THEN PRESS GO', W / 2, 188, { a: 'c', c: '#fff', sh: K }); return; }
  /* board */ PP.box(ox - 3, oy - 3, L.gw * cs + 6, L.gh * cs + 6, '#5a9a3a', K);
  for (let y = 0; y < L.gh; y++) for (let x = 0; x < L.gw; x++) { const c = grid[y][x], px = ox + x * cs, py = oy + y * cs; g.fillStyle = (x + y) % 2 ? '#8ad06a' : '#82c862'; g.fillRect(px, py, cs, cs);
    if (c.obs === 'rock') { g.fillStyle = K; g.fillRect(px + 3, py + cs * .35, cs - 6, cs * .55); g.fillStyle = '#8a8a9a'; g.fillRect(px + 4, py + cs * .35 + 1, cs - 8, cs * .55 - 2); g.fillStyle = '#b0b0c0'; g.fillRect(px + 5, py + cs * .35 + 2, cs * .3, 2); }
    if (c.obs === 'tree') { g.fillStyle = '#6a4a2a'; g.fillRect(px + cs / 2 - 2, py + cs * .6, 4, cs * .35); g.fillStyle = K; g.beginPath(); g.arc(px + cs / 2, py + cs * .42, cs * .34, 0, 7); g.fill(); g.fillStyle = '#2a8a3a'; g.beginPath(); g.arc(px + cs / 2, py + cs * .42, cs * .3, 0, 7); g.fill(); g.fillStyle = '#4ab04a'; g.fillRect(px + cs * .35, py + cs * .25, 3, 3); }
    if (c.obs === 'water') { g.fillStyle = '#3a8ad0'; g.fillRect(px, py, cs, cs); g.fillStyle = '#8ac8f0'; g.fillRect(px + 2 + (Math.floor(PP.time * 3 + x) % 4) * 2, py + cs / 3, 5, 1); g.fillRect(px + cs / 2, py + cs * .7, 5, 1); }
    if (c.t) drawTrack(c.t, px, py, cs, c.fixed);
    if (c.stop) { const picked = train && train.picked.has(x + ',' + y); if (!picked) { const b = Math.abs(Math.sin(PP.time * 4 + x)) * 2; const hx = px + cs - 10, hy = py + 1 - b, cols = ['#ff7aa8', '#5ab0ff', '#ffd23f', '#a07aff']; g.fillStyle = K; g.fillRect(hx - 1, hy - 1, 10, 15); g.fillStyle = '#f4c8a0'; g.fillRect(hx, hy, 8, 6); g.fillStyle = '#6a4a2a'; g.fillRect(hx, hy, 8, 2); g.fillStyle = K; g.fillRect(hx + 2, hy + 3, 1, 1); g.fillRect(hx + 5, hy + 3, 1, 1); g.fillStyle = cols[(x + y) % 4]; g.fillRect(hx, hy + 6, 8, 7); g.fillStyle = '#ffffff'; g.fillRect(hx + 9, hy + 2 + Math.round(Math.sin(PP.time * 6)), 2, 2); } } }
  station(ox - cs, oy + L.start[1] * cs, '#f0e0c0'); PP.text('A', ox - cs / 2 - 1, oy + L.start[1] * cs + cs / 2 - 2, { a: 'c', c: K }); station(ox + L.gw * cs, oy + L.end[1] * cs, '#c0e0f0'); PP.text('B', ox + L.gw * cs + cs / 2 - 1, oy + L.end[1] * cs + cs / 2 - 2, { a: 'c', c: K });
  g.fillStyle = '#ffffff66'; g.fillRect(ox - 4, oy + L.start[1] * cs + cs / 2 - 1, 4, 2); g.fillRect(ox + L.gw * cs, oy + L.end[1] * cs + cs / 2 - 1, 4, 2);
  for (const p of puffs) { g.fillStyle = `rgba(255,255,255,${.8 - p.t * .6})`; g.beginPath(); g.arc(p.x, p.y, 2 + p.t * 3, 0, 7); g.fill(); }
  if (train) drawTrain(trainPos()); else drawTrain({ x: ox - cs / 2, y: oy + L.start[1] * cs + cs / 2, a: 0 });
  PP.drawParts();
  PP.button('MENU', 4, 4, 40, 13); PP.text('LEVEL ' + (level + 1), W / 2, 6, { a: 'c', c: '#fff', sh: K }); const stops = grid.flat().filter(c => c.stop).length, pieces = countUsed() + grid.flat().filter(c => c.fixed).length; PP.text('TRACK ' + pieces + ' / PAR ' + L.par, W - 4, 6, { a: 'r', c: pieces <= L.par ? '#fff' : '#ffd0a0', sh: K });
  if (state === 'build') { PP.button('GO!', W - 60, H - 20, 56, 16, { fill: '#5ad06a' }); PP.button('CLEAR', 4, H - 20, 56, 16); PP.text('PICK UP ' + stops + ' PASSENGER' + (stops > 1 ? 'S' : ''), W / 2, H - 16, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'win' || state === 'crash') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(80, 50, 160, 112, '#3a6a3a', '#ffd23f'); PP.text(state === 'win' ? 'ALL ABOARD!' : 'OOPS! DERAILED', W / 2, 60, { a: 'c', s: state === 'win' ? 2 : 1, c: state === 'win' ? '#ffd23f' : '#ff8f8f' });
    if (state === 'win') { for (let s = 0; s < 3; s++) PP.text('*', 136 + s * 24, 80, { a: 'c', s: 3, c: s < winSt ? '#ffd23f' : '#2a4a2a' }); PP.text(winAll ? 'ALL PASSENGERS ON BOARD' : 'YOU MISSED A PASSENGER', W / 2, 108, { a: 'c', c: '#fff' }); PP.text('PAR ' + L.par + ' FOR 3 STARS', W / 2, 120, { a: 'c', c: '#ffffffaa' }); }
    else PP.text('FIX THE GAP AND TRY AGAIN', W / 2, 100, { a: 'c', c: '#fff' });
    PP.button('MENU', 100, 140, 56, 16); PP.button(state === 'win' ? 'NEXT' : 'FIX IT', 164, 140, 56, 16); }
}
PP.loop(update, draw);

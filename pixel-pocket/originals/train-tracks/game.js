/* Train Tracks - an original Pixel Pocket track puzzle */
const W = 320, H = 200;
const g = ART.start(W, H, '#6ab04a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
const trackA = (t, fx) => art('tk' + t + fx, 96, 96, c => { const SL = fx ? ['#8a5ac8', '#c8a0ff'] : ['#a8602c', '#e0a060'], half = 48; c.save(); c.translate(48, 48); if (t === 'EW' || t === 'NS') { if (t === 'NS') c.rotate(Math.PI / 2); Q(c, -48, -30, 96, 60, 'rgba(160,140,120,.55)'); for (let i = -48; i < 48; i += 19) { Q(c, i + 3, -29, 13, 58, K); Q(c, i + 5, -27, 9, 54, SL[0]); Q(c, i + 5, -27, 3, 54, SL[1]); } for (const y of [-18, 18]) { Q(c, -48, y - 6, 96, 12, K); Q(c, -48, y - 3, 96, 6, '#c8d0ea'); Q(c, -48, y - 3, 96, 2, '#ffffff'); } }
  else { c.rotate({ SE: 0, SW: Math.PI / 2, NW: Math.PI, NE: -Math.PI / 2 }[t]); const arc = (r, w, q) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(half, half, r, Math.PI, Math.PI * 1.5); c.stroke(); }; arc(48, 60, 'rgba(160,140,120,.55)'); for (let k = 0; k < 5; k++) { const a = Math.PI + .16 + k * .313; for (const [w, q, o] of [[13, K, 0], [9, SL[0], 2], [3, SL[1], 2]]) { const r1 = 19 + o, r2 = 77 - o, d = q === SL[1] ? -.05 : 0; line(c, half + Math.cos(a + d) * r1, half + Math.sin(a + d) * r1, half + Math.cos(a + d) * r2, half + Math.sin(a + d) * r2, q, w); } } for (const r of [30, 66]) { arc(r, 12, K); arc(r, 6, '#c8d0ea'); arc(r + 2, 2, '#ffffff'); } } c.restore(); });
function drawTrack(t, x, y, s, fixed) { g.drawImage(trackA(t, fixed ? 1 : 0), x, y, s, s); }
const trainA = () => art('trn', 126, 84, c => { for (const x of [16, 44, 76, 96]) for (const y of [2, 70]) { Q(c, x, y, 18, 12, K); Q(c, x + 3, y + 3, 12, 6, '#8a94c4'); } tri(c, [[106, 24], [124, 34], [124, 50], [106, 60]], K); tri(c, [[106, 30], [119, 37], [119, 47], [106, 54]], '#ffc92a'); Q(c, 4, 10, 108, 64, K); Q(c, 8, 14, 100, 56, '#ff4a4a'); Q(c, 8, 14, 100, 10, '#ffb0a0'); Q(c, 8, 60, 100, 10, '#b82a3a'); Q(c, 8, 14, 40, 56, '#3f6ad8'); Q(c, 8, 14, 40, 9, '#a0c0ff'); Q(c, 8, 61, 40, 9, '#2a469a'); Q(c, 15, 27, 26, 30, K); Q(c, 18, 30, 20, 24, '#a8ecff'); tri(c, [[20, 54], [30, 30], [35, 30], [25, 54]], '#ffffff'); Q(c, 48, 10, 4, 64, K); el(c, 66, 42, 9, 9, K); el(c, 66, 42, 6, 6, '#ffd23f'); el(c, 90, 42, 14, 14, K); el(c, 90, 42, 10, 10, '#5a6090'); el(c, 90, 42, 6, 6, K); for (const y of [20, 58]) { el(c, 106, y + 3, 6, 6, K); el(c, 106, y + 3, 4, 4, '#fff8b0'); } });
function drawTrain(p) { const s = cs / 22; ART.shade(p.x, p.y + 3 * s, 12 * s, 5 * s, .3); ART.put(trainA(), p.x, p.y - (train && state === 'run' ? Math.abs(Math.sin(PP.time * 18)) * .5 : 0), .185 * s, { rot: p.a }); }
function station(x, y, col) { ART.shade(x + cs / 2 - 1, y + cs - 2, cs * .5, 2, .3); g.drawImage(art('stn' + col, 90, 96, c => { Q(c, 8, 36, 74, 56, K); Q(c, 11, 39, 68, 50, col); Q(c, 11, 39, 68, 5, '#ffffff'); Q(c, 11, 80, 68, 9, '#c87a40'); tri(c, [[0, 42], [45, 4], [90, 42]], K); tri(c, [[9, 38], [45, 10], [81, 38]], '#ff5a5a'); tri(c, [[9, 38], [45, 10], [45, 20], [22, 38]], '#ffa8a0'); for (const q of [16, 60]) { Q(c, q, 62, 14, 14, K); Q(c, q + 3, 65, 8, 8, '#ffe27a'); } Q(c, 36, 62, 18, 28, K); Q(c, 39, 65, 12, 24, '#8a4e2c'); }), x - 2, y - 2, cs + 2, cs + 2); }
const PASS = [['#ff7aa8', '#7a4a2c'], ['#5ab0ff', '#2a2a3a'], ['#ffd23f', '#c84a2a'], ['#a07aff', '#e8a03a']].map(([c, h], i) => ({ c, h, s: ['#f8d0a8', '#8d5a3b', '#f8d0a8', '#d9a074'][i], p: '#4a4a7a', t: i % 2 ? 'curly' : 'short' }));
function draw() {
  ART.pace(); still('tkb' + (state === 'menu' ? 1 : 0), c => { ART.sky(c, 0, 0, 960, 600, '#8ae06a', '#58b44a', 10); for (let i = 0; i < 90; i++) { const x = (i * 157) % 956, y = (i * 89) % 596; line(c, x, y, x - 3, y - 7, '#3a9a40', 2); line(c, x + 3, y, x + 6, y - 6, '#3a9a40', 2); if (i % 4 === 0) { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) el(c, x + 20 + a, y + b, 3, 3, ['#ffffff', '#ffc8e4', '#fff0a0'][i % 3]); el(c, x + 20, y, 2, 2, '#ffb02a'); } } if (state === 'menu') { for (let x = 0; x < 960; x += 96) { c.drawImage(trackA('EW', 0), x, 504, 96, 96); } } });
  if (state === 'menu') { ART.title(['TRAIN TRACKS'], 7, ['#ffe95a'], PP.time, 2.4); PP.text('TAP SQUARES TO LAY TRACK, THEN PRESS GO', W / 2, 28, { a: 'c', c: '#fff', sh: K }); { const sv = cs; cs = 26; const tx = (PP.time * 34) % 400 - 40; for (let k = 0; k < 3; k++) { const u = (PP.time + k / 3) % 1; ART.puff(tx + 8 - u * 22, 176 - u * 12, 2 + u * 4, 'rgba(255,255,255,' + (.8 - u * .8) + ')'); } drawTrain({ x: tx, y: 184, a: 0 }); cs = sv; }
    for (let i = 0; i < LEVELS; i++) { const x = 30 + (i % 5) * 65, y = 50 + Math.floor(i / 5) * 34, open = i < save.unlocked; PP.button(open ? '' : 'LOCKED', x - 22, y - 12, 44, 26, { fill: open ? '#ffe0a8' : '#8a94c4', disabled: !open }); if (open) { PP.text('' + (i + 1), x, y - 8, { a: 'c', c: K }); for (let s = 0; s < 3; s++) ART.star(x - 11 + s * 11, y + 6, s < (save.stars[i] || 0), .4); } }
     return; }
  /* board */ PP.rect(ox - 4, oy - 4, L.gw * cs + 11, L.gh * cs + 12, 'rgba(20,60,30,.35)'); PP.rect(ox - 5, oy - 5, L.gw * cs + 10, L.gh * cs + 10, K); PP.rect(ox - 4, oy - 4, L.gw * cs + 8, L.gh * cs + 8, '#d8904a'); PP.rect(ox - 4, oy - 4, L.gw * cs + 8, 1.4, '#ffd098'); PP.rect(ox - 1, oy - 1, L.gw * cs + 2, L.gh * cs + 2, K);
  for (let y = 0; y < L.gh; y++) for (let x = 0; x < L.gw; x++) { const c = grid[y][x], px = ox + x * cs, py = oy + y * cs; PP.rect(px, py, cs, cs, (x + y) % 2 ? '#a8f088' : '#9ae67a');
    if (c.obs === 'water') { PP.rect(px, py, cs, cs, '#4ab0f0'); PP.rect(px, py, cs, cs * .5, '#5ac0ff'); if (!(y && grid[y - 1][x].obs === 'water')) PP.rect(px, py, cs, 2, '#ffe8b0'); for (let k = 0; k < 2; k++) PP.rect(px + 2 + ((PP.time * 4 + x * 5 + k * 9) % (cs - 8)), py + cs * (.35 + k * .35), 6, 1, '#ffffff'); }
    if (c.obs === 'rock') ART.stand('rock', px + cs / 2, py + cs * .86, cs / 26); if (c.obs === 'tree') ART.stand((x + y) % 2 ? 'tree' : 'pine', px + cs / 2, py + cs * .96, cs / 40);
    if (c.t) drawTrack(c.t, px, py, cs, c.fixed);
    if (c.stop) { const picked = train && train.picked.has(x + ',' + y); if (!picked) { const b = Math.abs(Math.sin(PP.time * 4 + x)) * 2, hx = px + cs - 5, hy = py + cs - 2; ART.shade(hx, hy, 4.4, 1.3, .3); ART.kid(PASS[(x + y) % 4], 2, hx, hy - b, Math.min(.78, cs / 27)); } } }
  station(ox - cs, oy + L.start[1] * cs, '#f0e0c0'); PP.text('A', ox - cs / 2 - 1, oy + L.start[1] * cs + cs / 2 - 2, { a: 'c', c: K }); station(ox + L.gw * cs, oy + L.end[1] * cs, '#c0e0f0'); PP.text('B', ox + L.gw * cs + cs / 2 - 1, oy + L.end[1] * cs + cs / 2 - 2, { a: 'c', c: K });
  
  for (const p of puffs) { ART.puff(p.x, p.y, 2 + p.t * 4, `rgba(255,255,255,${.85 - p.t * .7})`); }
  if (train) drawTrain(trainPos()); else drawTrain({ x: ox - cs / 2, y: oy + L.start[1] * cs + cs / 2, a: 0 });
  PP.drawParts();
  PP.button('MENU', 4, 4, 40, 13); PP.text('LEVEL ' + (level + 1), W / 2, 6, { a: 'c', c: '#fff', sh: K }); const stops = grid.flat().filter(c => c.stop).length, pieces = countUsed() + grid.flat().filter(c => c.fixed).length; PP.text('TRACK ' + pieces + ' / PAR ' + L.par, W - 4, 6, { a: 'r', c: pieces <= L.par ? '#fff' : '#ffd0a0', sh: K });
  if (state === 'build') { PP.button('GO!', W - 60, H - 20, 56, 16, { fill: '#5ad06a' }); PP.button('CLEAR', 4, H - 20, 56, 16); PP.text('PICK UP ' + stops + ' PASSENGER' + (stops > 1 ? 'S' : ''), W / 2, H - 16, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'win' || state === 'crash') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(76, 48, 168, 114, '#24285c'); PP.rect(77, 49, 166, 19, state === 'win' ? '#8ae06a' : '#ffb0a0'); PP.text(state === 'win' ? 'ALL ABOARD!' : 'OOPS! DERAILED', W / 2, state === 'win' ? 52 : 53, { a: 'c', s: state === 'win' ? 1.8 : 1.5, c: K });
    if (state === 'win') { for (let s = 0; s < 3; s++) ART.star(130 + s * 30, 87, s < winSt, 1.05); PP.text(winAll ? 'ALL PASSENGERS ON BOARD' : 'YOU MISSED A PASSENGER', W / 2, 108, { a: 'c', c: '#fff' }); PP.text('PAR ' + L.par + ' FOR 3 STARS', W / 2, 120, { a: 'c', c: '#ffffffaa' }); }
    else PP.text('FIX THE GAP AND TRY AGAIN', W / 2, 100, { a: 'c', c: '#fff' });
    PP.button('MENU', 100, 140, 56, 16); PP.button(state === 'win' ? 'NEXT' : 'FIX IT', 164, 140, 56, 16); }
}
PP.loop(update, draw);

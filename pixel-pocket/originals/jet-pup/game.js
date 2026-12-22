/* Jet Pup - an original Pixel Pocket jetpack platformer */
const W = 320, H = 200, T = 12, ROWS = 16, OY = H - ROWS * T;
const g = ART.start(W, H, '#7ac8f0'), K = '#1a1a2a';
// chunks: 12 rows x 16 cols, placed in rows 4-15. Row 0 is the ceiling.
// # ground  = metal  ^ spikes  v ceiling spikes  o bone  B golden bone  L laser  R robot vacuum  b bird  F fan  K fuel can  C checkpoint  P start  D doghouse
const E = '................';
const CH = {
  start: [E, E, E, E, E, E, E, E, '...o.o.o........', '.P..............', '################', '################'],
  flat: [E, E, E, E, E, E, E, E, '.....o.o.o......', '..........R.....', '################', '################'],
  wall: [E, E, '........B.......', E, '.......###......', '.......###......', '.......###......', '.......###......', '....o..###..o...', '.......###......', '################', '################'],
  pit: [E, E, E, E, E, '.....o..o..o....', E, '.......==.......', E, E, '##^^^^^^^^^^^^##', '################'],
  fan: [E, '.......oBo......', E, E, E, '.....=======....', E, E, E, E, '###FF######^^###', '################'],
  laser: [E, E, E, '.....L....L.....', E, E, E, E, '..o...o....o..o.', E, '################', '################'],
  roombas: [E, E, E, E, E, E, E, '.......o........', '...o......o.....', '...R.......R....', '################', '################'],
  birds: [E, E, E, '......b.........', E, '..........b.....', E, E, '....o..o..o.....', E, '################', '################'],
  ceiling: [E, E, E, '################', 'vvvvvvvvvvvvvvvv', E, E, '..o..o..B..o..o.', E, E, '################', '################'],
  fuel: [E, E, E, '.......B........', E, '.......K........', E, '...o.......o....', E, E, '#^^^^^^^^^^^^^^#', '################'],
  steps: [E, E, E, '............oo..', '...........####.', E, '.......====.....', E, '...====.........', E, '################', '################'],
  gate: ['.......X........', '.......X........', '.......X........', '.......X........', '.......X........', '..o....X....o...', '.......B........', E, '.......X........', '.......X........', '################', '################'],
  gate2: ['.....X.....X....', '.....X.....X....', '.....X.....X....', '..o..X..o..X....', '.....X.....X..o.', E, E, '.....X.....X....', '.....X.....X....', '.....X..R..X....', '################', '################'],
  sky: ['.....b......b...', E, '..o.....b.....o.', E, E, E, '...====...====..', E, E, E, '###^^^^^^^^^^###', '################'],
  cp: [E, E, E, E, E, E, E, E, E, '.......C........', '################', '################'],
  end: [E, E, E, E, E, E, E, '....o.o.........', E, '..........D.....', '################', '################'],
};
const LEVELS = [
  { n: 'BACKYARD', th: 0, c: ['start', 'flat', 'wall', 'flat', 'cp', 'roombas', 'pit', 'end'] },
  { n: 'DOG PARK', th: 0, c: ['start', 'flat', 'fan', 'wall', 'cp', 'birds', 'steps', 'pit', 'end'] },
  { n: 'ROOFTOPS', th: 1, c: ['start', 'steps', 'wall', 'laser', 'cp', 'pit', 'fan', 'birds', 'end'] },
  { n: 'THE DRAINS', th: 2, c: ['start', 'ceiling', 'roombas', 'gate', 'cp', 'fuel', 'ceiling', 'laser', 'end'] },
  { n: 'BIG CITY', th: 1, c: ['start', 'birds', 'laser', 'gate', 'cp', 'sky', 'fuel', 'steps', 'gate2', 'fan', 'end'] },
  { n: 'TOY FACTORY', th: 2, c: ['start', 'laser', 'gate2', 'fan', 'cp', 'laser', 'ceiling', 'gate', 'fuel', 'pit', 'end'] },
  { n: 'STORM CLOUDS', th: 3, c: ['start', 'sky', 'fuel', 'birds', 'gate', 'cp', 'wall', 'ceiling', 'sky', 'laser', 'gate2', 'pit', 'end'] },
  { n: 'STAR PORT', th: 3, c: ['start', 'laser', 'gate', 'fuel', 'ceiling', 'cp', 'sky', 'gate2', 'laser', 'cp', 'fan', 'gate', 'fuel', 'sky', 'end'] },
];
const THEMES = [{ s1: '#4aa8f0', s2: '#d0f0ff' }, { s1: '#f08a5a', s2: '#ffe0a8' }, { s1: '#2a4a5a', s2: '#4a7a7c' }, { s1: '#1e1448', s2: '#6a3a90' }];
let S = PP.load('jet-pup', { open: 1, gold: [], best: [] });
const save = () => PP.save('jet-pup', S);
let state = 'menu', lv = 0, map, cols, pl, foes, bones, golds, goldTot, lasers, fans, fuels, cps, cp0, cam = 0, t = 0, clock = 0, msg = '', msgT = 0, ctl = null, got, gotGold, deaths, doorX = 0, fin = null, puffs = [];
function build(i) {
  const L = LEVELS[i]; cols = L.c.length * 16; map = []; for (let r = 0; r < ROWS; r++) map.push(Array(cols).fill('.')); for (let c = 0; c < cols; c++) map[0][c] = '#';
  foes = []; bones = []; golds = []; lasers = []; fans = []; fuels = []; cps = []; let start = [20, 120];
  L.c.forEach((name, k) => CH[name].forEach((row, r) => [...row].forEach((ch, c) => { const x = k * 16 + c, y = r + 4, px = x * T, py = y * T;
    if ('#=^vX'.includes(ch)) { map[y][x] = ch; if (r === 0 && ch === 'X') for (let yy = 1; yy < 4; yy++) map[yy][x] = 'X'; } else if (ch === 'o') bones.push({ x: px + 6, y: py + 6 }); else if (ch === 'B') golds.push({ x: px + 6, y: py + 6 });
    else if (ch === 'L') lasers.push({ x: px + 6, y: T, ph: (x * 7) % 3 }); else if (ch === 'F') { map[y][x] = '#'; fans.push({ x: px, y: py }); } else if (ch === 'K') fuels.push({ x: px + 6, y: py + 6, t: 0 });
    else if (ch === 'C') cps.push({ x: px, y: py, on: false }); else if (ch === 'P') start = [px, py]; else if (ch === 'D') doorX = px;
    else if (ch === 'R') foes.push({ k: 'R', x: px, y: py + 6, w: 12, h: 6, vx: 30, dead: 0 }); else if (ch === 'b') foes.push({ k: 'b', x: px, y: py, w: 10, h: 7, hx: px, hy: py, t: x, dead: 0 }); })));
  lasers.forEach(l => { let y = l.y + T; while (y < ROWS * T && !solidAt(l.x, y)) y += T; l.y2 = Math.floor(y / T) * T; });
  goldTot = golds.length; return start; }
function startLevel(i) { lv = i; const s = build(i); cp0 = s.slice(); got = 0; gotGold = 0; deaths = 0; t = 0; fin = null; puffs = [];
  spawn(); state = 'play'; msg = LEVELS[i].n; msgT = 1.6; PP.sfx('click'); }
function spawn() { pl = { x: cp0[0], y: cp0[1], vx: 0, vy: 0, w: 9, h: 10, face: 1, on: false, fuel: 1, jet: false, inv: 1, hp: 3, anim: 0, coyote: 0 }; cam = Math.max(0, pl.x - 100); }
const tileAt = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); if (c < 0 || c >= cols) return '#'; if (r < 0) return '#'; if (r >= ROWS) return '.'; return map[r][c]; };
const solidAt = (x, y) => { const tt = tileAt(x, y); return tt === '#' || tt === '=' || tt === 'X'; };
function move(b, dt) { let on = false, hit = false; b.x += b.vx * dt;
  if (b.vx > 0 && (solidAt(b.x + b.w, b.y + 1) || solidAt(b.x + b.w, b.y + b.h - 1))) { b.x = Math.floor((b.x + b.w) / T) * T - b.w - .01; b.vx = 0; hit = true; }
  if (b.vx < 0 && (solidAt(b.x, b.y + 1) || solidAt(b.x, b.y + b.h - 1))) { b.x = Math.floor(b.x / T + 1) * T; b.vx = 0; hit = true; }
  b.y += b.vy * dt;
  if (b.vy > 0 && (solidAt(b.x + 1, b.y + b.h) || solidAt(b.x + b.w - 1, b.y + b.h))) { b.y = Math.floor((b.y + b.h) / T) * T - b.h; b.vy = 0; on = true; }
  if (b.vy < 0 && (solidAt(b.x + 1, b.y) || solidAt(b.x + b.w - 1, b.y))) { b.y = Math.floor(b.y / T + 1) * T; b.vy = 0; }
  return { on, hit }; }
const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const laserOn = l => ((clock + l.ph) % 3) < 1.6, laserWarn = l => !laserOn(l) && ((clock + l.ph) % 3) > 2.6;
function hurt() { if (pl.inv > 0) return; pl.hp--; pl.inv = 1.3; pl.vy = -160; PP.sfx('hit'); PP.shake(4); PP.burst(pl.x + 4, pl.y + 5, 10, ['#ff5a5a', '#fff'], 60, .5, 60); if (pl.hp <= 0) die(); }
function die() { deaths++; PP.sfx('lose'); PP.burst(pl.x + 4, pl.y + 5, 20, ['#e8c890', '#e83a3a', '#fff'], 90, .7, 80); spawn(); msg = 'OUCH! TRY AGAIN'; msgT = 1.2; }
const MUS_G = PP.genSong('jet-pup', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  puffs = puffs.filter(p => (p.t -= dt) > 0); puffs.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; });
  if (state !== 'play') return;
  t += dt; const p = pl, I = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), j: PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jet'), jh: PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jet') };
  const ax = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (ax) p.face = ax; p.vx += (ax * 100 - p.vx) * Math.min(1, dt * (p.on ? 12 : 6));
  if (I.jh && (p.on || p.coyote > 0)) { p.vy = -170; p.on = false; p.coyote = 0; PP.sfx('jump'); }
  p.jet = I.j && !p.on && p.fuel > 0 && p.vy > -260; p.vy += 560 * dt;
  if (p.jet) { p.vy -= 1000 * dt; p.fuel = Math.max(0, p.fuel - dt * .85); if (Math.random() < .7) puffs.push({ x: p.x + (p.face > 0 ? 0 : 8), y: p.y + 9, vx: (Math.random() - .5) * 20, vy: 50 + Math.random() * 30, t: .35, c: Math.random() < .5 ? '#ffd23f' : '#ff7a2a' }); if (Math.floor(clock * 20) % 3 === 0) PP.sfx('tick'); }
  fans.forEach(f => { if (p.x + p.w > f.x && p.x < f.x + T * 2 && p.y > f.y - T * 7 && p.y < f.y) { p.vy -= 1300 * dt; if (Math.random() < .3) puffs.push({ x: f.x + Math.random() * 24, y: f.y - 2, vx: 0, vy: -90, t: .6, c: '#ffffffaa' }); } });
  p.vy = Math.max(-260, Math.min(300, p.vy));
  const wasOn = p.on, r = move(p, dt); p.on = r.on; if (p.on) { p.fuel = Math.min(1, p.fuel + dt * 2.2); p.coyote = .1; if (!wasOn) PP.sfx('tick'); } else p.coyote -= dt;
  if (p.inv > 0) p.inv -= dt; p.anim += Math.abs(p.vx) * dt;
  if (p.y > ROWS * T + 20) die();
  // hazards
  const feet = tileAt(p.x + 2, p.y + p.h + 1) === '^' || tileAt(p.x + p.w - 2, p.y + p.h + 1) === '^', head = tileAt(p.x + 2, p.y - 1) === 'v' || tileAt(p.x + p.w - 2, p.y - 1) === 'v';
  if (feet || head || tileAt(p.x + 4, p.y + 5) === '^') hurt();
  lasers.forEach(l => { if (laserOn(l) && p.x + p.w > l.x - 2 && p.x < l.x + 2 && p.y + p.h > l.y + 4 && p.y < l.y2) hurt(); });
  foes.forEach(f => { if (f.dead) { f.dead -= dt; return; }
    if (f.k === 'R') { const nx = f.x + (f.vx > 0 ? f.w + 1 : -1); if (solidAt(nx, f.y + 2) || !solidAt(nx, f.y + f.h + 2) || tileAt(nx, f.y + f.h + 2) === '^') f.vx = -f.vx; f.x += f.vx * dt; }
    else { f.t += dt; f.x = f.hx + Math.sin(f.t * 1.3) * 40; f.y = f.hy + Math.sin(f.t * 3.1) * 8; }
    if (f.dead <= 0 && over(p, f)) { if (p.vy > 30 && p.y + p.h < f.y + 6) { f.dead = 99; p.vy = -190; PP.sfx('pop'); PP.burst(f.x + 5, f.y + 3, 12, f.k === 'R' ? ['#8a8aa8', '#fff'] : ['#3f7ad9', '#fff'], 60, .5, 60); } else hurt(); } });
  // pickups
  bones = bones.filter(b => { if (Math.abs(b.x - p.x - 4) < 9 && Math.abs(b.y - p.y - 5) < 10) { got++; PP.sfx('coin'); return false; } return true; });
  golds = golds.filter(b => { if (Math.abs(b.x - p.x - 4) < 10 && Math.abs(b.y - p.y - 5) < 11) { gotGold++; PP.sfx('power'); PP.floatText('GOLDEN BONE!', b.x, b.y - 8, '#ffd23f'); PP.burst(b.x, b.y, 16, ['#ffd23f', '#fff'], 60, .6, 0); return false; } return true; });
  fuels.forEach(f => { if (f.t > 0) { f.t -= dt; return; } if (Math.abs(f.x - p.x - 4) < 10 && Math.abs(f.y - p.y - 5) < 11) { p.fuel = 1; f.t = 3; PP.sfx('power'); PP.floatText('FUEL!', f.x, f.y - 8, '#5ad87a'); } });
  cps.forEach(c => { if (!c.on && Math.abs(c.x - p.x) < 14 && Math.abs(c.y - p.y) < 20) { c.on = true; cp0 = [c.x, c.y]; PP.sfx('power'); msg = 'CHECKPOINT'; msgT = 1; } });
  if (p.x > doorX - 2 && p.x < doorX + 22) win();
  cam += (Math.max(0, Math.min(cols * T - W, p.x - 120)) - cam) * Math.min(1, dt * 6); }
function win() { state = 'done'; PP.sfx('win'); const L = lv; S.gold[L] = Math.max(S.gold[L] || 0, gotGold); if (!S.best[L] || t < S.best[L]) S.best[L] = +t.toFixed(1); S.open = Math.max(S.open, L + 2); save(); fin = { t, got, gold: gotGold }; PP.burst(pl.x, pl.y, 30, ['#ffd23f', '#fff', '#5ad87a'], 100, 1, 60); }
// ---------- drawing ----------
const { R, el, oe, tri, line, art } = EDU;
/* the pup at double size. poses: r0-r3 run, s stand, j fly */
const pupA = p => art('jp' + p, 56, 48, c => { const B = '#f0cc8c', L = '#fff0c4', D = '#c08a50', n = +p[1] || 0, fly = p === 'j', bob = p[0] === 'r' && n % 2 ? 1 : 0;
  const lg = fly ? [[22, 36, 15, 41], [34, 36, 28, 42]] : p === 's' ? [[21, 36, 21, 44], [33, 36, 33, 44]] : [[[21, 36, 14, 43], [33, 36, 40, 43]], [[21, 36, 22, 44], [33, 36, 32, 44]], [[21, 36, 27, 43], [33, 36, 27, 43]], [[21, 36, 19, 44], [33, 36, 36, 44]]][n]; lg.forEach(l => { line(c, ...l, K, 8); }); lg.forEach((l, i) => { line(c, ...l, i ? B : D, 5); });
  /* tail */ const w = n % 2 || fly ? -3 : 0; line(c, 16, 29 - bob, 8, 20 + w, K, 7); line(c, 16, 29 - bob, 8, 20 + w, D, 4);
  oe(c, 27, 31 - bob, 13, 7, B); el(c, 28, 35 - bob, 9, 2, L); el(c, 18, 29 - bob, 5, 4, D);
  /* jetpack */ R(c, 9, 15 - bob, 15, 19, K); R(c, 11, 17 - bob, 11, 14, '#e8483a'); R(c, 11, 17 - bob, 4, 14, '#ff8a74'); R(c, 11, 22 - bob, 11, 3, '#ffffff'); R(c, 12, 31 - bob, 9, 5, K); R(c, 13, 31 - bob, 7, 3, '#8a94b8'); line(c, 22, 22 - bob, 30, 34 - bob, '#5a4a6a', 2);
  /* head */ oe(c, 38, 18 - bob, 11, 10, B); el(c, 35, 13 - bob, 6, 3, L); oe(c, 47, 22 - bob, 6, 4, L); oe(c, 51, 19 - bob, 2, 2, '#3a2a3a'); el(c, 40, 17 - bob, 2, 3, K); R(c, 40, 15 - bob, 1, 2, '#ffffff'); el(c, 40, 23 - bob, 2, 1, '#ffa890'); line(c, 45, 26 - bob, 49, 25 - bob, K); if (fly) { oe(c, 47, 28 - bob, 2, 2, '#ff7a8a'); }
  const e = fly ? -5 : 0; tri(c, [[27, 10 - bob], [35, 9 - bob], [33, 26 + e - bob], [25 + e, 25 + e - bob]], K); tri(c, [[29, 12 - bob], [33, 11 - bob], [32, 23 + e - bob], [27 + e, 22 + e - bob]], D); R(c, 30, 27 - bob, 13, 3, '#3f8af0'); oe(c, 40, 31 - bob, 2, 2, '#ffd23f'); });
function pup(x, y, face, jet, run, air) { const p = jet || air ? 'j' : run === undefined ? 's' : 'r' + Math.floor(run / 7) % 4; ART.put(pupA(p), x + 5 - face, y + 2 - (jet ? Math.random() * .6 : 0), .5, { flip: face < 0, rot: jet ? face * .1 : 0 }); }
const flameA = (x, y, k = 1) => { const h = (7 + Math.random() * 5) * k; [[3, h, '#ff6a2a'], [2.1, h * .75, '#ffb02a'], [1.1, h * .45, '#fff4b0']].forEach(([w, q, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, y); g.lineTo(x + w * k, y); g.lineTo(x, y + q); g.fill(); }); ART.glow(x, y + 3, 11 * k, '#ffa03a', .5); };
/* the ground changes with the place: garden, rooftops, drains, star port */
const GR = [{ f: '#a4683e', l: '#c88a58', d: '#744228', t: '#58b848', tl: '#a4ec6a', td: '#2f8038' }, { f: '#b46a5a', l: '#d8907c', d: '#84463e', t: '#c4c8d8', tl: '#f0f2fc', td: '#7a80a0' }, { f: '#5a7480', l: '#7e9aa4', d: '#3c505c', t: '#6ad06a', tl: '#c0ff8a', td: '#2f8a5a' }, { f: '#5a5098', l: '#7e74c4', d: '#3a326c', t: '#6ae0f0', tl: '#d8fcff', td: '#3a8ab8' }];
const tile = (th, tp, v) => art('jt' + th + tp + v, 24, 24, c => { const G = GR[th], r = ART.rnd(11 + v * 7 + th); R(c, 0, 0, 24, 24, G.f); if (th === 1) for (let y = 0; y < 24; y += 6) { R(c, 0, y + 5, 24, 1, G.d); R(c, 0, y, 24, 1, G.l); for (let x = (y / 6 % 2) * 6; x < 24; x += 12) R(c, x, y, 1, 5, G.d); } else if (th === 3) { R(c, 0, 0, 24, 1, G.l); R(c, 0, 0, 1, 24, G.l); R(c, 0, 23, 24, 1, G.d); R(c, 23, 0, 1, 24, G.d); if (v === 1) R(c, 5, 10, 14, 4, G.d); [[3, 3], [20, 3], [3, 20], [20, 20]].forEach(p => R(c, p[0], p[1], 1, 1, G.l)); } else for (let k = 0; k < 5; k++) { const x = r() * 20, y = r() * 20; el(c, x + 2, y + 2, 2, 1, k % 2 ? G.d : G.l); } if (tp) { R(c, 0, 0, 24, 2, K); R(c, 0, 2, 24, 7, G.t); R(c, 0, 2, 24, 2, G.tl); if (th === 1 || th === 3) R(c, 0, 8, 24, 2, G.td); else for (let x = 0; x < 24; x += 4) { const h = 2 + (x * 5 + v * 3) % 5; R(c, x, 9, 4, h, G.t); R(c, x, 9 + h, 4, 1, G.td); } if (th === 0) { line(c, 4 + v * 5, 2, 3 + v * 5, -1, G.tl); if (v === 2) el(c, 17, 3, 1, 1, '#ff8aa0'); } } });
const brick = v => art('jbrick' + v, 24, 24, c => { R(c, 0, 0, 24, 24, '#c8584a'); for (let y = 0; y < 24; y += 8) { R(c, 0, y, 24, 1, '#ec8a74'); R(c, 0, y + 7, 24, 1, '#7a2e30'); for (let x = ((y / 8 + v) % 2) * 6; x < 24; x += 12) R(c, x, y, 1, 7, '#7a2e30'); } R(c, 0, 0, 2, 24, K); R(c, 22, 0, 2, 24, K); });
const plate = art('jplate', 24, 14, c => { R(c, 0, 0, 24, 14, K); R(c, 0, 2, 24, 9, '#8a96c4'); R(c, 0, 2, 24, 3, '#dce6ff'); R(c, 0, 9, 24, 2, '#5a6494'); for (let x = 0; x < 24; x += 8) tri(c, [[x, 9], [x + 4, 5], [x + 7, 5], [x + 3, 9]], '#ffc22b'); });
const spike = u => art('jspk' + u, 24, 24, c => { const Y = y => u ? y : 24 - y; for (let k = 0; k < 3; k++) { const x = k * 8; tri(c, [[x + 4, Y(4)], [x + 8, Y(24)], [x, Y(24)]], K); tri(c, [[x + 4, Y(8)], [x + 6.6, Y(23)], [x + 1.4, Y(23)]], '#c4d0ec'); tri(c, [[x + 4, Y(8)], [x + 4, Y(23)], [x + 1.4, Y(23)]], '#ffffff'); } R(c, 0, u ? 21 : 0, 24, 3, '#5a6494'); });
const boneA = f => art('jbone' + f, 32, 20, c => { const b = (o, q) => { [[6, 6], [6, 13], [25, 6], [25, 13]].forEach(p => el(c, p[0], p[1], 4 + o, 4 + o, q)); R(c, 6 - o, 7 - o, 20 + o * 2, 6 + o * 2, q); }; b(1, K); b(-1, f); el(c, 6, 5, 2, 1, '#ffffff'); R(c, 9, 8, 14, 1, '#ffffff'); R(c, 9, 11, 14, 1, ART.mix(f, '#6a5a8a', .3)); });
const doghouse = art('jhouse', 84, 84, c => { R(c, 12, 36, 60, 48, K); R(c, 14, 38, 56, 46, '#e8604a'); for (let y = 44; y < 84; y += 8) R(c, 14, y, 56, 1, '#a83a34'); R(c, 14, 38, 4, 46, '#ff9a80'); tri(c, [[42, 2], [84, 42], [0, 42]], K); tri(c, [[42, 7], [77, 39], [7, 39]], '#4a6ad0'); tri(c, [[42, 7], [20, 39], [7, 39]], '#7a9af0'); for (let k = 0; k < 3; k++) R(c, 22 - k * 6 + 4, 22 + k * 6, 32 + k * 12, 1, '#3048a0'); el(c, 42, 60, 14, 14, K); R(c, 28, 60, 29, 24, K); el(c, 42, 60, 11, 11, '#3a2030'); R(c, 31, 60, 23, 24, '#3a2030'); R(c, 22, 26, 41, 14, K); R(c, 23, 27, 39, 12, '#fff4d8'); });
function backdrop(th) { ART.bg('jpsky' + th, c => { const Q = THEMES[th]; ART.sky(c, 0, 0, W, H, Q.s1, Q.s2, 14); if (th === 2) { for (let y = 0; y < H; y += 12) for (let x = (y / 12 % 2) * 14; x < W + 28; x += 28) { R(c, x, y, 27, 11, (x * 3 + y) % 5 ? '#3a5c68' : '#446a74'); R(c, x, y, 27, 1, '#527c84'); } return; } const [x, y, r, a] = [[270, 42, 13, '#fff2a8'], [250, 92, 22, '#fff0a0'], 0, [262, 48, 16, '#e0b8ff']][th]; el(c, x, y, r + 6, r + 6, ART.mix(Q.s1, a, .4)); el(c, x, y, r, r, a); if (th === 3) { el(c, x - 4, y - 3, 6, 4, '#c494e8'); el(c, x + 6, y + 6, 4, 3, '#c494e8'); for (let q = 0; q < 200; q++) { const b = q / 200 * 6.283, X = Math.cos(b) * 28, Y = Math.sin(b) * 5; if (Y < 0 && Math.abs(X) < 17) continue; R(c, x + X, y + Y - X * .28, 2, 1, q % 3 ? '#ffd8a0' : '#fff4d8'); } } else el(c, x - 2, y - 2, r - 4, r - 4, '#ffffff'); });
  if (th === 3) for (let i = 0; i < 50; i++) { const x = ((i * 53 - cam * .05) % W + W) % W; g.globalAlpha = .5 + .5 * Math.sin(clock * 2 + i); const z = i % 6 ? .8 : 1.5; PP.rect(x, 14 + (i * 37) % 130, z, z, '#fff'); g.globalAlpha = 1; }
  if (th !== 2) for (let i = 0; i < 6; i++) { const x = ((i * 90 - cam * (.1 + (i % 3) * .06)) % 460 + 460) % 460 - 60; ART.put(th === 3 ? ART.tinted('cloud', '#4a2a80', .7) : th === 1 ? ART.tinted('cloud', '#ffa07a', .4) : ART.deco('cloud'), x, 32 + (i * 17) % 48, .6 + (i % 3) * .22, { a: .9, flip: i % 2 }); }
  if (th === 0) { ART.roll(ART.hills('jpa', '#7cc8a4', { y: 90, trees: 'round', size: 6 }), cam * .2, 84); ART.roll(ART.hills('jpb', '#5cb468', { y: 120, trees: 'round', size: 13, n: 13 }), cam * .4, 84); ART.roll(art('jpfence', 640, 48, c => { [10, 28].forEach(y => { R(c, 0, y, 640, 8, K); R(c, 0, y + 1, 640, 5, '#e4ecf8'); R(c, 0, y + 5, 640, 1, '#a8b8d4'); }); for (let x = 0; x < 640; x += 20) { tri(c, [[x + 2, 6], [x + 8, 0], [x + 14, 6], [x + 14, 48], [x + 2, 48]], K); tri(c, [[x + 3.6, 7], [x + 8, 2], [x + 12.6, 7], [x + 12.6, 48], [x + 3.6, 48]], '#ffffff'); R(c, x + 11, 8, 2, 40, '#c4d0e4'); } }), cam * .65, 154); }
  else if (th === 1) { ART.roll(ART.hills('jpc', '#e0a080', { town: 20, y: 200, min: 70, max: 70 }), cam * .2, 100); ART.roll(ART.hills('jpd', '#a86a72', { town: 13, y: 200, min: 40, max: 60 }), cam * .4, 100); } else if (th === 3) { ART.roll(ART.hills('jpe', '#5a3a94', { y: 110, peaks: 3 }), cam * .2, 100); ART.roll(ART.hills('jpf', '#3e2a70', { town: 14, y: 200, min: 30, max: 60, lights: .4 }), cam * .4, 100); }
  else ART.roll(art('jppipe', 640, 300, c => { [[60, 30], [330, 40], [520, 26]].forEach(([x, w]) => { R(c, x, 0, w, 300, K); R(c, x + 2, 0, w - 4, 300, '#4a8a7a'); R(c, x + 4, 0, 6, 300, '#7ac4a4'); R(c, x + w - 10, 0, 8, 300, '#2f6460'); [70, 200].forEach(y => { R(c, x - 5, y, w + 10, 16, K); R(c, x - 3, y + 2, w + 6, 12, '#5aa48c'); R(c, x - 3, y + 2, w + 6, 3, '#94dcb8'); }); }); [[190, 110], [450, 80]].forEach(([x, y]) => { oe(c, x, y, 26, 26, '#243c48'); for (let k = -18; k <= 18; k += 9) R(c, x + k - 1, y - 24, 3, 48, '#5a7a84'); for (let q = 0; q < 46; q++) R(c, x - 6 + Math.sin(q * .3), y + 26 + q, 12, 1, q % 7 ? '#6ad06a' : '#a4f08a'); }); }), cam * .4, 20); }
function render() { ART.pace(); const lt = LEVELS[lv].th; backdrop(lt);
  if (state === 'menu') return menu();
  const c0 = Math.floor(cam / T), ox = -Math.round(cam);
  for (let r = 0; r < ROWS; r++) for (let c = c0; c < c0 + W / T + 2 && c < cols; c++) { const tt = map[r][c], x = c * T + ox, y = r * T + OY;
    if (tt === '#') { const top = r > 0 && map[r - 1][c] !== '#'; ART.put(tile(lt, top ? 1 : 0, (c * 5 + r * 3) % 3), x + 6, y + 6, .5); if (c > 0 && r > 0 && map[r][c - 1] !== '#') PP.rect(x, y, 1, T, K); if (r > 0 && map[r][c + 1] !== '#' && c < cols - 1) PP.rect(x + T - 1, y, 1, T, K); if (r + 1 < ROWS && map[r + 1][c] !== '#') PP.rect(x, y + T - 1, T, 1, K); }
    else if (tt === 'X') { ART.put(brick((r * 3) % 2), x + 6, y + 6, .5); if (r + 1 < ROWS && map[r + 1][c] !== 'X' && map[r + 1][c] !== '#') PP.rect(x, y + T - 1, T, 1, K); if (r > 0 && map[r - 1][c] !== 'X') PP.rect(x, y, T, 1, K); }
    else if (tt === '=') { ART.put(plate, x + 6, y + 3.5, .5); if (map[r][c - 1] !== '=') PP.rect(x, y, 1, 7, K); if (map[r][c + 1] !== '=') PP.rect(x + T - 1, y, 1, 7, K); } else if (tt === '^') ART.put(spike(1), x + 6, y + 6, .5); else if (tt === 'v') ART.put(spike(0), x + 6, y + 6, .5); }
  fans.forEach(f => { const x = f.x + ox, y = f.y + OY; for (let k = 0; k < 5; k++) { const p = (clock * 1.4 + k / 5) % 1; g.globalAlpha = (1 - p) * .7; PP.rect(x + 3 + (k * 7) % 19, y - p * T * 6, .9, 9, '#ffffff'); } g.globalAlpha = 1; PP.rect(x, y, 24, T, K); PP.rect(x + 1, y + 1, 22, T - 2, '#8a96c4'); PP.rect(x + 1, y + 1, 22, 1.4, '#dce6ff'); PP.rect(x + 2.6, y + 3, 18.8, 6, '#24243c'); const s = Math.abs(Math.sin(clock * 24)); el(g, x + 12, y + 6, 8.6 * s + .6, 1.4, '#e4ecff'); el(g, x + 12, y + 6, 1.6, 1.6, '#ffc22b'); });
  cps.forEach(c => { const x = c.x + ox + 6, y = c.y + OY + T; ART.shade(x, y, 6, 1.2, .25); ART.put(art('jhyd' + c.on, 28, 36, k => { const f = c.on ? '#4ac85a' : '#e8483a', l = c.on ? '#a4f08a' : '#ff9a84', d = c.on ? '#2a8a44' : '#a82a34'; R(k, 5, 30, 18, 6, K); R(k, 6, 31, 16, 4, d); R(k, 7, 10, 14, 21, K); R(k, 9, 11, 10, 20, f); R(k, 9, 11, 3, 20, l); R(k, 16, 11, 3, 20, d); el(k, 14, 9, 8, 6, K); el(k, 14, 9, 6, 4, f); el(k, 12, 7, 2, 1, l); R(k, 12, 0, 5, 4, K); oe(k, 4, 19, 3, 3, d); oe(k, 24, 19, 3, 3, d); oe(k, 14, 20, 3, 3, '#ffd23f'); }), x, y - 8.5, .5); if (c.on) { PP.rect(x + 8, y - 26, 2, 26, K); PP.rect(x + 8.5, y - 25, .9, 25, '#fff'); for (let k = 0; k < 12; k++) { const w = Math.sin(clock * 7 - k * .5) * k * .1; PP.rect(x + 10 + k, y - 26 + w, 1.4, 9, K); PP.rect(x + 10 + k, y - 25.2 + w, 1.4, 7.4, '#ffd23f'); } } });
  { const x = doorX + ox + 10, y = (ROWS - 2) * T + OY; ART.shade(x, y, 22, 2, .25); ART.glow(x, y - 10, 24, '#ffd86a', .25 + Math.sin(clock * 3) * .1); ART.put(doghouse, x, y - 20.6, .5); PP.text('HOME', x + .5, y - 28.4, { a: 'c', c: '#c8402a' }); PP.text('♥', x, y - 50 + Math.sin(clock * 3) * 2, { a: 'c', c: '#ff5a7a', sh: K }); }
  lasers.forEach(l => { const x = l.x + ox, on = laserOn(l), warn = laserWarn(l), y0 = l.y + OY, y2 = l.y2 + OY; if (x < -20 || x > W + 20) return; if (on) { const w = 3 + Math.sin(clock * 40); ART.glow(x, y2 - 2, 13, '#ff4a4a', .8); PP.rect(x - w, y0 + 8, w * 2, y2 - y0 - 8, 'rgba(255,60,60,.35)'); PP.rect(x - 1.7, y0 + 8, 3.4, y2 - y0 - 8, '#ff4a4a'); PP.rect(x - .7, y0 + 8, 1.4, y2 - y0 - 8, '#fff0e8'); if (Math.random() < .5) PP.parts.push({ x, y: y2 - 1, vx: PP.rnd(-40, 40), vy: PP.rnd(-50, -10), t: .3, c: '#ffd23f', g: 120, sz: 1 }); } else if (warn) for (let y = y0 + 10; y < y2; y += 6) PP.rect(x - .6, y + (clock * 30) % 6, 1.2, 2.6, '#ff9a3a');
    ART.put(art('jlas', 28, 20, c => { R(c, 2, 0, 24, 10, K); R(c, 4, 0, 20, 8, '#8a96c4'); R(c, 4, 0, 20, 2, '#dce6ff'); R(c, 7, 9, 14, 9, K); R(c, 9, 9, 10, 7, '#5a6494'); }), x, y0 + 4, .5); el(g, x, y0 + 7, 1.8, 1.4, on ? '#ffb0a0' : warn ? '#ffb02a' : '#4a3a5a'); });
  bones.forEach(b => ART.put(boneA('#f4ecdc'), b.x + ox, b.y + OY + Math.sin(clock * 4 + b.x) * 1.5, .42, { rot: Math.sin(clock * 2 + b.x) * .25 - .4 }));
  golds.forEach(b => { const x = b.x + ox, y = b.y + OY + Math.sin(clock * 3 + b.x) * 2; ART.glow(x, y, 17, '#ffd23f', .6); ART.put(boneA('#ffc22b'), x, y, .55, { rot: Math.sin(clock * 2) * .3 - .4 }); const a = clock * 2; PP.text('·', x + Math.cos(a) * 11, y + Math.sin(a) * 9 - 4, { a: 'c', c: '#fff8c0' }); });
  fuels.forEach(f => { if (f.t > 0) return; const x = f.x + ox, y = f.y + OY + Math.sin(clock * 4) * 1.5; ART.glow(x, y, 14, '#5af08a', .45); ART.put(art('jfuel', 28, 34, c => { R(c, 9, 0, 10, 7, K); R(c, 11, 2, 6, 5, '#ffc22b'); R(c, 3, 6, 22, 27, K); R(c, 5, 8, 18, 23, '#4ac85a'); R(c, 5, 8, 4, 23, '#a4f08a'); R(c, 19, 8, 4, 23, '#2a8a44'); tri(c, [[14, 11], [20, 21], [14, 28], [8, 21]], '#ffffff'); tri(c, [[14, 16], [17, 22], [14, 26], [11, 22]], '#ff8a2a'); }), x, y - 1, .5); });
  foes.forEach(f => { if (f.dead > 0) return; const x = f.x + ox, y = f.y + OY;
    if (f.k === 'R') { ART.shade(x + 6, y + 6.4, 8, 1, .3); ART.put(art('jrob', 40, 26, c => { oe(c, 20, 16, 18, 8, '#6a74a0'); el(c, 20, 12, 16, 5, '#c4d0f0'); el(c, 15, 10, 8, 2, '#ffffff'); R(c, 1, 19, 38, 3, K); oe(c, 20, 7, 7, 4, '#4a5484'); [32, 26].forEach(q => { R(c, q, 12, 4, 5, K); R(c, q + 1, 13, 2, 3, '#ff5a4a'); }); line(c, 25, 9, 30, 11, K, 2); line(c, 37, 10, 32, 11, K, 2); for (let k = 3; k < 38; k += 5) line(c, k, 22, k + 1, 25, '#ffc22b'); }), x + 6, y + 1.4 + Math.sin(clock * 26) * .25, .5, { flip: f.vx < 0 }); if (Math.floor(clock * 4) % 2) ART.glow(x + 6, y - 3, 6, '#ff5a4a', .8); }
    else ART.put(ART.fowl(2, ART.flap(clock * 9 + f.hx)), x + 5, y + 3, .42, { flip: Math.cos(f.t * 1.3) > 0 }); });
  puffs.forEach(p => { const z = p.t * 5 + .6; el(g, p.x + ox + 1, p.y + OY + 1, z, z, p.c); });
  { const p = pl; if (!(p.inv > 0 && Math.floor(clock * 16) % 2)) { const x = p.x + ox, y = p.y + OY; if (p.on) ART.shade(x + 5, y + 10.4, 8, 1.2, .28); if (p.jet) flameA(x + (p.face > 0 ? -.5 : 10.5), y + 8); pup(x, y, p.face, p.jet, Math.abs(p.vx) > 8 ? p.anim : undefined, !p.on); } }
  PP.drawParts();
  // HUD
  ART.hud(12); for (let i = 0; i < 3; i++) ART.heart(8 + i * 9.5, 6.2, i < pl.hp, .42);
  PP.text('FUEL', 36, 3, { c: '#fff' }); ART.bar(62, 3, 42, 6, pl.fuel, pl.fuel < .25 ? '#ff5a3a' : '#5ad87a');
  PP.text('BONES ' + got, 112, 3, { c: '#fff' }); PP.text('GOLD ' + gotGold + '/' + goldTot, 184, 3, { c: '#ffd23f' }); PP.text(t.toFixed(1), W - 4, 3, { a: 'r', c: '#fff' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'play') PP.drawV();
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(20,20,60,.5)'); ART.panel(40, 26, 240, 128); PP.rect(42, 28, 236, 24, '#8ae06a'); PP.text('HOME SWEET HOME!', W / 2, 33, { a: 'c', s: 2, c: K });
    PP.text('TIME ' + fin.t.toFixed(1) + '   BONES ' + fin.got + '   GOLD ' + fin.gold + '/' + goldTot, W / 2, 66, { a: 'c', c: K });
    if (lv < LEVELS.length - 1 && PP.button('NEXT LEVEL', 104, 92, 112, 22, { fill: '#5ad87a' }) || PP.hit('Enter')) { if (lv < LEVELS.length - 1) startLevel(lv + 1); else state = 'menu'; }
    if (PP.button('LEVELS', 120, 122, 80, 18, { fill: '#8ad4ff' })) state = 'menu'; }
}
function menu() {
  ART.title(['JET PUP'], 6, ['#ffd23f'], clock, 3.6); { const my = 42 + Math.sin(clock * 3) * 3; flameA(150, my + 14, 1.5); ART.put(pupA('j'), 160, my + 4, .85, { rot: -.08 }); }
  PP.text(PP.isTouch ? 'ARROWS TO RUN - HOLD JET TO FLY' : 'ARROWS TO RUN - HOLD SPACE TO FLY', W / 2, 70, { a: 'c', c: '#fff', sh: K });
  LEVELS.forEach((L, i) => { const x = 12 + (i % 4) * 76, y = 86 + Math.floor(i / 4) * 52, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 70, 46, { disabled: !open, fill: ['#a4ec8a', '#ffc08a', '#94dcc8', '#c8a8ff'][L.th] })) startLevel(i);
    if (open) { PP.text(String(i + 1), x + 35, y + 5, { a: 'c', s: 2, c: K }); PP.text(L.n, x + 35, y + 22, { a: 'c', c: K }); const gd = S.gold[i] || 0; PP.text((S.best[i] ? S.best[i] + '  ' : '') + 'GOLD ' + gd, x + 35, y + 33, { a: 'c', c: '#6a3a1a' }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 156, w: 40, h: 40, label: '←' }, { k: 'rt', x: 48, y: 156, w: 40, h: 40, label: '→' }, { k: 'jet', x: 268, y: 152, w: 48, h: 44, label: 'JET' }]);
PP.loop(update, render);

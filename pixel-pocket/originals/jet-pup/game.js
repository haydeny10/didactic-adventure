/* Jet Pup - an original Pixel Pocket jetpack platformer */
const W = 320, H = 200, T = 12, ROWS = 16, OY = H - ROWS * T;
PP.screen(W, H, '#7ac8f0');
const g = PP.x, K = '#1a1420';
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
const THEMES = [{ s1: '#7ac8f0', s2: '#c8ecff', far: '#8ad08a', near: '#5aa85a' }, { s1: '#f0a070', s2: '#ffd8a0', far: '#c88a8a', near: '#8a5a6a' }, { s1: '#3a4a5a', s2: '#5a6a7a', far: '#4a5a4a', near: '#3a4a3a' }, { s1: '#2a1a4a', s2: '#5a3a7a', far: '#4a3a6a', near: '#3a2a5a' }];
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
const pupPal = { b: '#e8c890', d: '#a8784a', k: K, w: '#fff', r: '#e83a3a', g: '#8a8aa8', p: '#ff8a9a' };
function pup(x, y, face, jet, run) { g.save(); if (face < 0) { g.translate(x * 2 + 10, 0); g.scale(-1, 1); }
  PP.rect(x - 2, y + 2, 4, 6, '#c83a3a'); PP.rect(x - 2, y + 2, 4, 1, '#ff6a5a'); PP.rect(x - 1, y + 8, 2, 1, '#8a8aa8');               // jetpack
  PP.rect(x + 1, y + 3, 7, 5, '#e8c890'); PP.rect(x + 1, y + 7, 7, 1, '#c8a070');                                                  // body
  PP.rect(x + 5, y - 1, 5, 5, '#e8c890'); PP.rect(x + 9, y + 1, 2, 2, '#e8c890'); PP.rect(x + 10, y + 1, 1, 1, K); PP.rect(x + 7, y, 1, 1, K);   // head, nose, eye
  PP.rect(x + 4, y - 1, 2, 4, '#a8784a'); PP.rect(x, y + 2, 2, 1, '#a8784a');                                                      // ear, tail
  const s = run ? Math.floor(run / 6) % 2 : 0; PP.rect(x + 2, y + 8, 1, 2 - s, '#a8784a'); PP.rect(x + 6, y + 8, 1, 1 + s, '#a8784a');
  PP.rect(x + 5, y + 3, 4, 1, '#3f7ad9');                                                                                          // collar
  g.restore(); }
function render() {
  const th = THEMES[LEVELS[lv].th], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, th.s1); gr.addColorStop(1, th.s2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (LEVELS[lv].th === 3) for (let i = 0; i < 40; i++) PP.rect((i * 53 - cam * .05) % W + (i * 53 - cam * .05 < 0 ? W : 0), (i * 37) % 120, 1, 1, '#fff');
  for (let i = 0; i < 6; i++) { const cx = ((i * 90 - cam * .15) % 420 + 420) % 420 - 50; PP.rect(cx, 22 + (i % 3) * 14, 30, 6, '#ffffff88'); PP.rect(cx + 6, 18 + (i % 3) * 14, 16, 5, '#ffffff88'); }
  if (LEVELS[lv].th === 0) {   // hills, trees and a fence
    g.fillStyle = th.far; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, 120 + Math.sin((x + cam * .2) * .02) * 14 + Math.sin((x + cam * .2) * .047) * 6); g.lineTo(W, H); g.fill();
    for (let i = 0; i < 9; i++) { const tx = ((i * 70 - cam * .45) % 630 + 630) % 630 - 40, ty = 132 + (i % 3) * 5; PP.rect(tx + 8, ty, 4, 22, '#7a5a3a'); g.fillStyle = th.near; g.beginPath(); g.arc(tx + 10, ty - 4, 12, 0, 7); g.arc(tx + 3, ty + 2, 8, 0, 7); g.arc(tx + 17, ty + 2, 8, 0, 7); g.fill(); g.fillStyle = '#6ac86a'; g.beginPath(); g.arc(tx + 7, ty - 8, 5, 0, 7); g.fill(); }
    const fo = ((-cam * .7) % 10 + 10) % 10; for (let x = fo - 10; x < W; x += 10) { PP.rect(x, 158, 6, 18, '#f4ecd8'); PP.rect(x + 1, 156, 4, 2, '#f4ecd8'); } PP.rect(0, 162, W, 2, '#d8ccb8'); PP.rect(0, 170, W, 2, '#d8ccb8');
  } else for (let i = 0; i < 12; i++) { const bx = ((i * 46 - cam * .3) % 552 + 552) % 552 - 40, bh = 40 + (i * 29) % 50; PP.rect(bx, H - bh - 20, 34, bh + 20, th.far); if (LEVELS[lv].th === 1 || LEVELS[lv].th === 2) for (let wy = H - bh - 14; wy < H - 26; wy += 10) for (let wx = 4; wx < 30; wx += 8) PP.rect(bx + wx, wy, 4, 5, (i + wy) % 3 ? '#ffe8a055' : '#00000033'); }
  if (state === 'menu') return menu();
  const c0 = Math.floor(cam / T), ox = -Math.round(cam);
  for (let r = 0; r < ROWS; r++) for (let c = c0; c < c0 + W / T + 2 && c < cols; c++) { const tt = map[r][c], x = c * T + ox, y = r * T + OY;
    if (tt === '#') { const top = r > 0 && map[r - 1][c] !== '#'; PP.rect(x, y, T, T, r === 0 ? '#3a3040' : '#8a5a3a'); if (r > 0) { PP.rect(x + ((c * 5 + r * 3) % 8), y + 6, 2, 2, '#6a4228'); PP.rect(x + ((c * 3 + r) % 9), y + 9, 1, 1, '#a8704a'); } if (top && r > 0) { PP.rect(x, y, T, 4, '#5ab84a'); PP.rect(x, y + 4, T, 1, '#3a8a3a'); PP.rect(x + (c % 4) * 3, y - 1, 1, 1, '#5ab84a'); } }
    else if (tt === 'X') { PP.rect(x, y, T, T, '#a8584a'); PP.rect(x, y + ((r % 2) ? 0 : 6), T, 1, '#6a3028'); PP.rect(x + ((r % 2) ? 3 : 8), y, 1, 6, '#6a3028'); PP.rect(x + ((r % 2) ? 8 : 3), y + 6, 1, 6, '#6a3028'); PP.rect(x, y, 1, T, '#c8786a'); PP.rect(x + T - 1, y, 1, T, '#5a2820'); }
    else if (tt === '=') { PP.rect(x, y, T, 6, '#8a8aa8'); PP.rect(x, y, T, 1, '#c8c8e0'); PP.rect(x, y + 5, T, 1, '#5a5a78'); PP.rect(x + 5, y + 2, 2, 2, '#5a5a78'); }
    else if (tt === '^') { for (let k = 0; k < 3; k++) { PP.rect(x + k * 4 + 1, y + 6, 3, 6, '#c8c8d8'); PP.rect(x + k * 4 + 2, y + 3, 1, 3, '#e8e8f0'); } }
    else if (tt === 'v') { for (let k = 0; k < 3; k++) { PP.rect(x + k * 4 + 1, y, 3, 6, '#c8c8d8'); PP.rect(x + k * 4 + 2, y + 6, 1, 3, '#e8e8f0'); } } }
  fans.forEach(f => { const x = f.x + ox, y = f.y + OY; PP.rect(x, y, 24, T, '#6a6a88'); PP.rect(x + 2, y + 2, 20, 4, '#3a3a50'); const s = Math.floor(clock * 20) % 2; for (let k = 0; k < 4; k++) PP.rect(x + 3 + k * 5 + s * 2, y + 3, 2, 2, '#c8c8e0'); });
  cps.forEach(c => { const x = c.x + ox + 3, y = c.y + OY; PP.rect(x, y + 2, 6, 10, c.on ? '#5ad87a' : '#e83a3a'); PP.rect(x - 1, y + 4, 8, 2, c.on ? '#3aa85a' : '#a82a2a'); PP.rect(x + 1, y, 4, 2, c.on ? '#5ad87a' : '#e83a3a'); if (c.on) { PP.rect(x + 7, y - 10, 1, 12, '#fff'); PP.rect(x + 8, y - 10, 6, 4, '#ffd23f'); } });
  { const x = doorX + ox - 4, y = (ROWS - 6) * T + OY + 2; PP.rect(x, y + 10, 28, 22, '#c84a3a'); PP.rect(x + 2, y + 12, 24, 1, '#e86a5a'); g.fillStyle = '#6a3a2a'; g.beginPath(); g.moveTo(x - 4, y + 11); g.lineTo(x + 14, y - 2); g.lineTo(x + 32, y + 11); g.fill(); PP.rect(x + 9, y + 18, 10, 14, K); g.fillStyle = K; g.beginPath(); g.arc(x + 14, y + 18, 5, Math.PI, 0); g.fill(); PP.text('HOME', x + 14, y + 2, { a: 'c', c: '#ffd23f' }); }
  lasers.forEach(l => { const x = l.x + ox, on = laserOn(l), warn = laserWarn(l); PP.rect(x - 4, l.y + OY, 8, 6, '#5a5a78'); PP.rect(x - 2, l.y + OY + 6, 4, 2, on ? '#ff3a3a' : warn ? '#ffaa3a' : '#3a3a50');
    if (on) { PP.rect(x - 1, l.y + OY + 8, 3, l.y2 - l.y - 8, Math.floor(clock * 30) % 2 ? '#ff3a3a' : '#ff7a7a'); PP.rect(x, l.y + OY + 8, 1, l.y2 - l.y - 8, '#fff'); } else if (warn) for (let y = l.y + 8; y < l.y2; y += 6) PP.rect(x, y + OY, 1, 2, '#ff7a3a'); });
  const bone = (x, y, c) => { PP.rect(x - 4, y - 1, 8, 2, c); PP.rect(x - 5, y - 2, 2, 2, c); PP.rect(x - 5, y + 1, 2, 2, c); PP.rect(x + 3, y - 2, 2, 2, c); PP.rect(x + 3, y + 1, 2, 2, c); };
  bones.forEach(b => { const x = b.x + ox, y = b.y + OY + Math.round(Math.sin(clock * 4 + b.x) * 1.5); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bone(x + dx, y + dy, '#5a4a5a'); bone(x, y, '#fff'); PP.rect(x - 4, y + 1, 8, 1, '#c8c8d8'); });
  golds.forEach(b => { const x = b.x + ox, y = b.y + OY + Math.round(Math.sin(clock * 3 + b.x) * 2); g.fillStyle = 'rgba(255,210,63,.25)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); const c = Math.floor(clock * 6) % 4 ? '#ffd23f' : '#fff6c0'; PP.rect(x - 5, y - 1, 10, 3, c); PP.rect(x - 7, y - 3, 3, 3, c); PP.rect(x - 7, y + 1, 3, 3, c); PP.rect(x + 4, y - 3, 3, 3, c); PP.rect(x + 4, y + 1, 3, 3, c); });
  fuels.forEach(f => { if (f.t > 0) return; const x = f.x + ox, y = f.y + OY + Math.round(Math.sin(clock * 4) * 1.5); PP.rect(x - 4, y - 5, 8, 10, '#5ad87a'); PP.rect(x - 4, y - 5, 8, 1, '#9af0a8'); PP.rect(x - 1, y - 7, 3, 2, '#3a3a50'); PP.text('F', x - 2, y - 3, { c: K }); });
  foes.forEach(f => { if (f.dead > 0) return; const x = Math.round(f.x) + ox, y = Math.round(f.y) + OY;
    if (f.k === 'R') { PP.rect(x, y + 1, 12, 5, '#5a5a78'); PP.rect(x + 1, y, 10, 2, '#8a8aa8'); PP.rect(x + 5, y, 2, 1, Math.floor(clock * 4) % 2 ? '#ff3a3a' : '#5ad87a'); PP.rect(x + (f.vx > 0 ? 9 : 1), y + 3, 2, 1, '#c8c8e0'); }
    else { const fl = Math.floor(clock * 10) % 2; PP.rect(x + 1, y + 2, 8, 4, '#3f7ad9'); PP.rect(x + 3, y + (fl ? -1 : 5), 4, 2, '#2a5ab8'); PP.rect(x + 7, y + 3, 1, 1, '#fff'); PP.rect(x + 9, y + 3, 2, 1, '#ffd23f'); } });
  puffs.forEach(p => PP.rect(p.x + ox, p.y + OY, 2, 2, p.c));
  if (state !== 'done' || true) { const p = pl; if (!(p.inv > 0 && Math.floor(clock * 16) % 2)) pup(Math.round(p.x) + ox, Math.round(p.y) + OY, p.face, p.jet, p.on ? p.anim : 0);
    if (p.jet) { const fx = Math.round(p.x) + ox + (p.face > 0 ? -1 : 9), fy = Math.round(p.y) + OY + 9; PP.rect(fx, fy, 2, 3 + Math.floor(clock * 30) % 3, '#ffd23f'); } }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 12, 'rgba(26,20,32,.7)'); for (let i = 0; i < 3; i++) PP.rect(4 + i * 9, 3, 7, 6, i < pl.hp ? '#ff5a6a' : '#4a3a4a');
  PP.text('FUEL', 36, 3, { c: '#fff' }); PP.rect(62, 3, 42, 6, '#3a3040'); PP.rect(63, 4, 40 * pl.fuel, 4, pl.fuel < .25 ? '#ff5a3a' : '#5ad87a');
  PP.text('BONES ' + got, 112, 3, { c: '#fff' }); PP.text('GOLD ' + gotGold + '/' + goldTot, 184, 3, { c: '#ffd23f' }); PP.text(t.toFixed(1), W - 4, 3, { a: 'r', c: '#fff' });
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'play') PP.drawV();
  if (state === 'done') { g.fillStyle = 'rgba(26,20,32,.7)'; g.fillRect(0, 0, W, H); PP.text('HOME SWEET HOME!', W / 2, 40, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    PP.text('TIME ' + fin.t.toFixed(1) + '   BONES ' + fin.got + '   GOLD ' + fin.gold + '/' + goldTot, W / 2, 70, { a: 'c', c: '#fff' });
    if (lv < LEVELS.length - 1 && PP.button('NEXT LEVEL', 104, 92, 112, 22, { fill: '#5ad87a' }) || PP.hit('Enter')) { if (lv < LEVELS.length - 1) startLevel(lv + 1); else state = 'menu'; }
    if (PP.button('LEVELS', 120, 122, 80, 18)) state = 'menu'; }
}
function menu() {
  PP.text('JET PUP', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K }); { const my = 41 + Math.round(Math.sin(clock * 3) * 3); g.save(); g.translate(144, my); g.scale(2, 2); pup(0, 0, 1, true, 0); PP.rect(-1, 9, 2, 3 + Math.floor(clock * 30) % 3, '#ffd23f'); PP.rect(-2, 12, 1, 2, '#ff7a2a'); g.restore(); }
  PP.text(PP.isTouch ? 'ARROWS TO RUN - HOLD JET TO FLY' : 'ARROWS TO RUN - HOLD SPACE TO FLY', W / 2, 70, { a: 'c', c: '#fff', sh: K });
  LEVELS.forEach((L, i) => { const x = 12 + (i % 4) * 76, y = 86 + Math.floor(i / 4) * 52, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 70, 46, { disabled: !open })) startLevel(i);
    if (open) { PP.text(String(i + 1), x + 35, y + 5, { a: 'c', s: 2, c: K }); PP.text(L.n, x + 35, y + 22, { a: 'c', c: K }); const gd = S.gold[i] || 0; PP.text((S.best[i] ? S.best[i] + 'S ' : '') + 'GOLD ' + gd, x + 35, y + 33, { a: 'c', c: '#7a4a1a' }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 156, w: 40, h: 40, label: '←' }, { k: 'rt', x: 48, y: 156, w: 40, h: 40, label: '→' }, { k: 'jet', x: 268, y: 152, w: 48, h: 44, label: 'JET' }]);
PP.loop(update, render);

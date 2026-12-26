/* Little Knight - an original Pixel Pocket action platformer */
const W = 320, H = 200, T = 10, ROWS = 18, TOP = 18, Z = 2, VW = W / Z, CAMY = ROWS * T - (H - 14) / Z;
PP.screen(W, H, '#1e1a2e');
const g = PP.x, K = '#0e0a16';
// each chunk: 10 rows x 16 cols placed in the bottom of an 18 row level (rows 0-1 are the ceiling)
// # stone  = ledge  ^ spikes  o coin  h heart  k key  D door  P start  s slime  b bat  a archer  g guard  c checkpoint
const CH = {
  start: ['................', '................', '................', '................', '................', '................', '.........o.o....', '.P..............', '################', '################'],
  flat: ['................', '................', '................', '................', '................', '......o.o.o.....', '................', '...........s....', '################', '################'],
  steps: ['................', '................', '................', '................', '............oo..', '...........####.', '.......o..#####.', '......###.######', '################', '################'],
  gap: ['................', '................', '................', '................', '................', '.......oo.......', '......====......', '................', '#####......#####', '#####......#####'],
  spikes: ['................', '................', '................', '................', '.......o........', '......===.......', '................', '................', '####^^^^^^^#####', '################'],
  ledges: ['................', '................', '..........oo....', '.........====...', '................', '....====........', '................', '.o..........b...', '####......######', '####......######'],
  bats: ['................', '................', '.....b.....b....', '................', '................', '....o..o..o.....', '................', '................', '################', '################'],
  archer: ['................', '................', '................', '................', '..........a.....', '.........####...', '....o....####...', '.........####...', '################', '################'],
  tower: ['................', '................', '.......oo.......', '......====......', '................', '..===......===..', '................', '.....s....s.....', '################', '################'],
  pit: ['................', '................', '................', '.....o....o.....', '....===..===....', '................', '................', '................', '###..........###', '###^^^^^^^^^^###'],
  guard: ['................', '................', '................', '................', '................', '................', '.....o...o......', '........g.......', '################', '################'],
  high: ['................', '................', '..o..........o..', '.===........===.', '................', '.....======.....', '................', '..^^........^^..', '################', '################'],
  heart: ['................', '................', '................', '................', '.......h........', '......###.......', '................', '................', '################', '################'],
  cp: ['................', '................', '................', '................', '................', '................', '................', '.......c........', '################', '################'],
  key: ['................', '................', '.......k........', '......###.......', '................', '...===....===...', '................', '..s..........s..', '################', '################'],
  keyhigh: ['................', '..........k.....', '.........===....', '................', '.....===........', '................', '.==.........b...', '................', '########....####', '########....####'],
  door: ['................', '................', '................', '................', '................', '................', '................', '...........D....', '################', '################'],
};
const LEVELS = [
  { n: 'CASTLE GATE', c: ['start', 'flat', 'steps', 'gap', 'flat', 'cp', 'spikes', 'key', 'door'] },
  { n: 'GREAT HALL', c: ['start', 'bats', 'ledges', 'cp', 'tower', 'gap', 'heart', 'key', 'spikes', 'door'] },
  { n: 'ARCHERY', c: ['start', 'flat', 'archer', 'gap', 'cp', 'archer', 'bats', 'keyhigh', 'steps', 'door'] },
  { n: 'THE DUNGEON', c: ['start', 'pit', 'tower', 'cp', 'guard', 'spikes', 'heart', 'ledges', 'key', 'pit', 'door'] },
  { n: 'BAT TOWER', c: ['start', 'bats', 'high', 'cp', 'bats', 'pit', 'archer', 'heart', 'keyhigh', 'ledges', 'door'] },
  { n: 'GUARD POST', c: ['start', 'guard', 'steps', 'archer', 'cp', 'guard', 'pit', 'heart', 'high', 'key', 'guard', 'door'] },
  { n: 'SPIKE HALLS', c: ['start', 'spikes', 'high', 'pit', 'cp', 'ledges', 'spikes', 'heart', 'archer', 'keyhigh', 'pit', 'door'] },
  { n: 'THRONE ROOM', c: ['start', 'guard', 'bats', 'archer', 'cp', 'pit', 'guard', 'heart', 'high', 'archer', 'cp', 'keyhigh', 'guard', 'pit', 'door'] },
];
let S = PP.load('little-knight', { open: 1, best: [], coins: [] });
const save = () => PP.save('little-knight', S);
let state = 'menu', lv = 0, map, cols, pl, foes, arrows, coins, coinTot, got, keyHave, cp0, cam = 0, t = 0, deaths = 0, hurtsTaken = 0, clock = 0, msg = '', msgT = 0, fin = null, ctl = null, hearts = [], doorPos;
function build(i) {
  const L = LEVELS[i]; cols = L.c.length * 16; map = []; for (let r = 0; r < ROWS; r++) map.push(Array(cols).fill('.')); for (let c = 0; c < cols; c++) { map[0][c] = '#'; map[1][c] = '#'; }
  foes = []; coins = []; hearts = []; arrows = []; coinTot = 0; let start = [20, 100];
  L.c.forEach((name, k) => CH[name].forEach((row, r) => [...row].forEach((ch, c) => { const x = k * 16 + c, y = r + 8, px = x * T, py = y * T;
    if ('#=^'.includes(ch)) map[y][x] = ch; else if (ch === 'o') { coins.push({ x: px + 5, y: py + 5 }); coinTot++; } else if (ch === 'h') hearts.push({ x: px + 5, y: py + 5 });
    else if (ch === 'k') map[y][x] = 'k'; else if (ch === 'D') { map[y][x] = 'D'; doorPos = [px, py]; } else if (ch === 'P') start = [px, py]; else if (ch === 'c') map[y][x] = 'c';
    else if (ch === 's') foes.push({ k: 's', x: px, y: py + 4, w: 10, h: 6, vx: 22, hp: 1 }); else if (ch === 'b') foes.push({ k: 'b', x: px, y: py, w: 9, h: 6, hx: px, hy: py, hp: 1, t: Math.random() * 6, dive: 0 });
    else if (ch === 'a') foes.push({ k: 'a', x: px, y: py, w: 8, h: 12, hp: 2, cd: 1.5, face: -1 }); else if (ch === 'g') foes.push({ k: 'g', x: px, y: py - 3, w: 10, h: 13, vx: 18, hp: 3, kb: 0 }); })));
  foes.forEach(f => { f.y = Math.min(f.y, f.y); f.vy = 0; });
  return start; }
function startLevel(i) { lv = i; const s = build(i); cp0 = s.slice(); pl = { x: s[0], y: s[1], vx: 0, vy: 0, w: 7, h: 11, face: 1, on: false, coyote: 0, jbuf: 0, atk: 0, acd: 0, dash: 0, dcd: 0, inv: 0, hp: 3, max: 3, anim: 0 }; got = 0; keyHave = false; t = 0; deaths = 0; hurtsTaken = 0; cam = 0; state = 'play'; msg = LEVELS[i].n; msgT = 1.8; fin = null; PP.sfx('click'); }
const tileAt = (x, y) => { const c = Math.floor(x / T), r = Math.floor(y / T); if (c < 0 || c >= cols) return '#'; if (r < 0) return '#'; if (r >= ROWS) return '.'; return map[r][c]; };
const solid = (x, y) => tileAt(x, y) === '#';
function moveBody(b, dt, oneWay) { // returns contacts
  let hitX = false, on = false; b.x += b.vx * dt;
  if (b.vx > 0 && (solid(b.x + b.w, b.y + 1) || solid(b.x + b.w, b.y + b.h - 1))) { b.x = Math.floor((b.x + b.w) / T) * T - b.w - .01; hitX = true; }
  if (b.vx < 0 && (solid(b.x, b.y + 1) || solid(b.x, b.y + b.h - 1))) { b.x = Math.floor(b.x / T + 1) * T; hitX = true; }
  const oy = b.y; b.y += b.vy * dt;
  if (b.vy > 0) { const fy = b.y + b.h; for (const xx of [b.x + 1, b.x + b.w - 1]) { const tt = tileAt(xx, fy); const rowTop = Math.floor(fy / T) * T; if (tt === '#' || (oneWay && tt === '=' && oy + b.h <= rowTop + .5)) { b.y = rowTop - b.h; b.vy = 0; on = true; break; } } }
  if (b.vy < 0 && (solid(b.x + 1, b.y) || solid(b.x + b.w - 1, b.y))) { b.y = Math.floor(b.y / T + 1) * T; b.vy = 0; }
  return { hitX, on }; }
function hurt(src) { if (pl.inv > 0 || pl.dash > 0) return; pl.hp--; hurtsTaken++; pl.inv = 1.2; pl.vy = -170; pl.vx = (src && src.x > pl.x ? -1 : 1) * 120; PP.sfx('hit'); PP.shake(4); PP.burst(pl.x + 4, pl.y + 6, 8, ['#ff5a5a', '#fff'], 50, .4, 100); if (pl.hp <= 0) die(); }
function die() { deaths++; PP.sfx('lose'); pl.hp = pl.max; pl.x = cp0[0]; pl.y = cp0[1]; pl.vx = pl.vy = 0; pl.inv = 1.5; msg = 'TRY AGAIN!'; msgT = 1.2; }
function fallOut() { deaths++; pl.hp--; hurtsTaken++; PP.sfx('hit'); if (pl.hp <= 0) { pl.hp = pl.max; msg = 'TRY AGAIN!'; msgT = 1.2; } pl.x = cp0[0]; pl.y = cp0[1]; pl.vx = pl.vy = 0; pl.inv = 1.2; }
const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function input() { if (ctl) return ctl(); return { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), j: PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp'), jh: PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp'), a: PP.hit('KeyX', 'KeyJ', 'atk'), d: PP.hit('KeyC', 'KeyK', 'ShiftLeft', 'ShiftRight', 'dsh') }; }
const SONGS = { menu: { sc: [57, 59, 60, 62, 64, 65, 67, 69, 71, 72], m: ['4...3...2...1...', '2...3...4.......', '4...5...7...5...', '4...3...1.......'], b: [45, 41, 43, 40], w: 'triangle', st: .18, drums: 0 },
  play: { sc: [57, 59, 60, 62, 64, 65, 67, 69, 71, 72], m: ['0.2.4.0.2.4.5.4.', '3.2.1.2.3...0...', '4.5.7.5.4.2.4.5.', '6.5.4.3.2.1.0...'], b: [45, 41, 43, 40], w: 'square', st: .14 },
  late: { sc: [57, 59, 60, 62, 64, 65, 67, 69, 71, 72], m: ['0.0.4.0.5.0.4.2.', '0.0.4.0.6.5.4...', '7.6.5.4.5.4.3.2.', '3.4.5.6.7...4...'], b: [45, 45, 41, 40], w: 'square', st: .125 } };
const motes = Array.from({ length: 26 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, s: 4 + Math.random() * 8, p: Math.random() * 7 }));
function update(dt) {
  clock += dt; PP.playSong(state === 'menu' ? SONGS.menu : lv >= 5 ? SONGS.late : SONGS.play); for (const m of motes) { m.y -= m.s * dt; m.x += Math.sin(clock + m.p) * 4 * dt; if (m.y < 0) { m.y = H; m.x = Math.random() * W; } } if (msgT > 0) msgT -= dt; if (state !== 'play') return; t += dt;
  const I = input(), p = pl;
  // horizontal
  const want = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (want) p.face = want;
  if (p.dash > 0) { p.dash -= dt; p.vx = p.face * 250; p.vy = 0; if (Math.random() < .7) PP.parts.push({ x: p.x + 3, y: p.y + 4 + Math.random() * 6, vx: -p.face * 20, vy: 0, life: .25, max: .25, c: '#9ab8ff', s: 2, g: 0 }); }
  else { const acc = p.on ? 900 : 600; p.vx += (want * 92 - p.vx) * Math.min(1, dt * acc / 92); p.vy = Math.min(320, p.vy + 900 * dt); if (!I.j && p.vy < -80) p.vy += 1600 * dt; }
  if (I.jh) p.jbuf = .12; else p.jbuf -= dt; p.coyote -= dt;
  if (p.jbuf > 0 && (p.on || p.coyote > 0)) { p.vy = -292; p.on = false; p.coyote = 0; p.jbuf = 0; PP.sfx('jump'); }
  if (I.d && p.dcd <= 0) { p.dash = .17; p.dcd = .6; PP.sfx('power'); } p.dcd -= dt;
  if (I.a && p.acd <= 0) { p.atk = .22; p.acd = .34; PP.sfx('shoot'); } p.atk -= dt; p.acd -= dt; if (p.inv > 0) p.inv -= dt;
  const c = moveBody(p, dt, true); if (c.on) { if (!p.on) PP.burst(p.x + 4, p.y + p.h, 3, ['#8a7a9a'], 20, .25, 0); p.on = true; p.coyote = .09; } else if (p.vy !== 0) p.on = false;
  p.anim += Math.abs(p.vx) * dt;
  if (p.y > ROWS * T + 20) fallOut();
  // spikes
  if (tileAt(p.x + 2, p.y + p.h - 2) === '^' || tileAt(p.x + p.w - 2, p.y + p.h - 2) === '^') { hurt(null); if (pl.inv > 0) { p.vy = -230; } }
  // items in tiles
  for (const [xx, yy] of [[p.x + 3, p.y + 3], [p.x + 3, p.y + p.h - 3]]) { const r = Math.floor(yy / T), cc = Math.floor(xx / T); const tt = map[r] && map[r][cc];
    if (tt === 'k') { map[r][cc] = '.'; keyHave = true; msg = 'GOT THE KEY!'; msgT = 1.5; PP.sfx('power'); PP.burst(cc * T + 5, r * T + 5, 16, ['#ffd23f', '#fff'], 60, .6, 40); }
    if (tt === 'c' && (cp0[0] !== cc * T)) { cp0 = [cc * T, r * T - 1]; msg = 'CHECKPOINT'; msgT = 1; PP.sfx('coin'); }
  }
  if (Math.abs(p.x + 3.5 - doorPos[0] - 5) < 7 && p.y + p.h > doorPos[1] - 12 && p.y < doorPos[1] + 10) { if (keyHave) return win(); else if (msgT <= 0) { msg = 'FIND THE KEY FIRST!'; msgT = 1.3; PP.sfx('tick'); } }
  coins = coins.filter(o => { if (Math.abs(o.x - p.x - 3) < 7 && Math.abs(o.y - p.y - 6) < 9) { got++; PP.sfx('coin'); PP.burst(o.x, o.y, 5, ['#ffd23f'], 30, .3, 0); return false; } return true; });
  hearts = hearts.filter(o => { if (Math.abs(o.x - p.x - 3) < 8 && Math.abs(o.y - p.y - 6) < 9) { if (p.hp >= p.max) p.max = Math.min(5, p.max + 1); p.hp = Math.min(p.max, p.hp + 1); PP.sfx('power'); PP.floatText('+♥', o.x, o.y - 6, '#ff8aa8'); return false; } return true; });
  // sword
  const sw = p.atk > .06 ? { x: p.face > 0 ? p.x + p.w : p.x - 14, y: p.y - 1, w: 14, h: 12 } : null;
  // foes
  foes.forEach(f => { if (f.dead) return; f.hit = Math.max(0, (f.hit || 0) - dt);
    if (f.k === 's' || f.k === 'g') { f.vy = Math.min(300, (f.vy || 0) + 900 * dt); if (f.kb > 0) { f.kb -= dt; } const sp = f.k === 'g' ? 18 : 22; if (!(f.kb > 0)) { const ahead = f.vx > 0 ? f.x + f.w + 1 : f.x - 1; if (!solid(ahead, f.y + f.h + 3) && tileAt(ahead, f.y + f.h + 3) !== '=') f.vx = -f.vx; if (f.k === 'g' && Math.abs(pl.x - f.x) < 70 && Math.abs(pl.y - f.y) < 20) f.vx = Math.sign(pl.x - f.x) * 34; else f.vx = Math.sign(f.vx || 1) * sp; } const cc = moveBody(f, dt, true); if (cc.hitX) f.vx = -f.vx; }
    if (f.k === 'b') { f.t += dt; const dx = pl.x - f.x, dy = pl.y - f.y; if (!f.dive && Math.abs(dx) < 50 && dy > 0 && dy < 70) f.dive = 1; if (f.dive) { f.x += Math.sign(dx) * 48 * dt; f.y += Math.sign(dy + 4) * 40 * dt; if (Math.abs(dx) > 120) f.dive = 0; } else { f.x = f.hx + Math.sin(f.t * 1.4) * 20; f.y += (f.hy + Math.sin(f.t * 3) * 6 - f.y) * Math.min(1, dt * 3); } }
    if (f.k === 'a') { f.face = pl.x < f.x ? -1 : 1; f.cd -= dt; if (f.cd <= 0 && Math.abs(pl.x - f.x) < 100 && Math.abs(pl.y - f.y) < 50) { f.cd = 2.2; const a = Math.atan2(pl.y + 5 - (f.y + 4), pl.x - f.x); arrows.push({ x: f.x + 4, y: f.y + 4, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, life: 2.5 }); PP.sfx('shoot'); } }
    if (sw && over(sw, f) && !f.hit) { f.hp--; f.hit = .25; PP.sfx('hit'); PP.burst(f.x + f.w / 2, f.y + f.h / 2, 6, ['#fff', '#ffd23f'], 50, .3, 0); if (f.k === 'g') { f.kb = .25; f.vx = p.face * 90; } if (f.k === 's' || f.k === 'b') { f.x += p.face * 4; } if (f.hp <= 0) { f.dead = true; PP.sfx('pop'); PP.burst(f.x + f.w / 2, f.y + f.h / 2, 14, f.k === 's' ? ['#6ad85a', '#3a9a3a'] : f.k === 'b' ? ['#8a5ab8', '#5a3a7a'] : ['#e8e0d0', '#8a8aa0'], 60, .5, 80); if (Math.random() < .3) coins.push({ x: f.x + f.w / 2, y: f.y + 2 }), coinTot++; } }
    if (!f.dead && over(p, f)) hurt(f); });
  foes = foes.filter(f => !f.dead || false);
  arrows.forEach(a => { a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt; if (solid(a.x, a.y)) a.life = 0; if (sw && a.x > sw.x && a.x < sw.x + sw.w && a.y > sw.y && a.y < sw.y + sw.h) { a.life = 0; PP.sfx('tick'); PP.burst(a.x, a.y, 4, ['#fff'], 30, .2, 0); } if (a.life > 0 && a.x > p.x && a.x < p.x + p.w && a.y > p.y && a.y < p.y + p.h) { a.life = 0; hurt(a); } }); arrows = arrows.filter(a => a.life > 0);
  cam += (Math.max(0, Math.min(cols * T - VW, p.x - VW / 2 + p.face * 18)) - cam) * Math.min(1, dt * 6);
}
function win() { state = 'done'; const stars = 1 + (got >= coinTot ? 1 : 0) + (hurtsTaken === 0 ? 1 : 0); fin = { stars, time: t }; const b = S.best[lv]; if (!b || stars > b) S.best[lv] = stars; S.open = Math.max(S.open, Math.min(LEVELS.length, lv + 2)); save(); PP.sfx('win'); }
// ---------- drawing ----------
function bg() { g.fillStyle = '#1e1a2e'; g.fillRect(0, 0, W, H); const off = cam * .4;
  for (let y = 0; y < H; y += 8) for (let x = -((off) % 16) - 16; x < W; x += 16) PP.rect(x + ((y / 8) % 2) * 8, y, 15, 7, '#242038');
  for (let i = -1; i < 5; i++) { const wx = i * 110 - (off % 110) + 40; PP.rect(wx, 40, 22, 40, '#14101e'); g.fillStyle = '#14101e'; g.beginPath(); g.arc(wx + 11, 40, 11, Math.PI, 0); g.fill(); PP.rect(wx + 3, 42, 16, 36, '#2a3a6a'); g.fillStyle = '#2a3a6a'; g.beginPath(); g.arc(wx + 11, 42, 8, Math.PI, 0); g.fill(); PP.rect(wx + 10, 34, 2, 44, '#14101e'); PP.rect(wx + 3, 58, 16, 2, '#14101e'); g.fillStyle = '#e8e8c8'; g.beginPath(); g.arc(wx + 15, 47, 3, 0, 7); g.fill();
    { const q = g.createLinearGradient(0, 50, 0, 176); q.addColorStop(0, 'rgba(170,200,255,.16)'); q.addColorStop(1, 'rgba(170,200,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(wx + 4, 40); g.lineTo(wx + 18, 40); g.lineTo(wx + 66, 176); g.lineTo(wx + 26, 176); g.fill(); LIVE.glow(wx + 15, 47, 16, '#dce8ff', .3); }
    PP.rect(wx + 50, 30, 14, 34, '#6a2a3a'); PP.rect(wx + 50, 30, 14, 3, '#ffd23f'); PP.rect(wx + 54, 40, 6, 8, '#ffd23f'); g.fillStyle = '#6a2a3a'; g.beginPath(); g.moveTo(wx + 50, 64); g.lineTo(wx + 57, 58); g.lineTo(wx + 64, 64); g.fill(); g.fillStyle = '#1e1a2e'; g.beginPath(); g.moveTo(wx + 50, 64); g.lineTo(wx + 57, 59); g.lineTo(wx + 64, 64); g.fill(); } }
function pillarsZ() { const off = cam * .75; const cx = cam; for (let i = -1; i < 6; i++) { const px = Math.round(i * 70 - (off % 70)) + cx; PP.rect(px, 70, 12, 110, '#1a1628'); PP.rect(px + 2, 70, 8, 110, '#2a2540'); PP.rect(px + 2, 70, 2, 110, '#342e4e'); PP.rect(px - 2, 70, 16, 5, '#342e4e');
    const tx = px + 6, ty = 98, fl = Math.sin(clock * 13 + i * 3) * .5 + Math.sin(clock * 7.3 + i) * .5, r = 22 + fl * 3; const gr = g.createRadialGradient(tx, ty - 4, 1, tx, ty - 4, r); gr.addColorStop(0, 'rgba(255,170,80,.26)'); gr.addColorStop(.5, 'rgba(255,140,60,.08)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(tx - r, ty - 4 - r, r * 2, r * 2);
    PP.rect(tx - 2, ty, 4, 2, '#5a4a3a'); PP.rect(tx - 1, ty + 2, 2, 5, '#3a2e24'); flame(tx, ty + .4, 1.15); LIVE.glow(tx, ty - 4, 30 + fl * 2, '#ff9a4a', .34); } }
const flame = (x, y, z) => { const f = 1 + Math.sin(clock * 13 + x) * .12 + Math.sin(clock * 21 + x) * .08; for (const [k, c] of [[1, '#ff7a2a'], [.68, '#ffb83c'], [.36, '#fff2b8']]) { const w = 2.5 * z * k, h = 7 * z * k * f; g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 1.1, y - h * .5, x + Math.sin(clock * 9 + x) * .7 * k, y - h); g.quadraticCurveTo(x + w * 1.1, y - h * .5, x + w, y); g.quadraticCurveTo(x, y + w * .7, x - w, y); g.fill(); } };
function tiles() { const c0 = Math.floor(cam / T), c1 = Math.min(cols - 1, c0 + 17);
  for (let r = 7; r < ROWS; r++) for (let c = c0; c <= c1; c++) { const tt = map[r][c], x = Math.round(c * T - cam), y = r * T + 0;
    if (tt === '#') { PP.rect(x, y, T, T, '#4a4260'); const top = r > 0 && map[r - 1][c] !== '#'; PP.rect(x, y + (r % 2 ? 4 : 0), T, 1, '#3a3450'); PP.rect(x + (r % 2 ? 2 : 7), y, 1, T, '#3a3450'); if (top) { PP.rect(x, y, T, 2.4, '#8a80ac'); PP.rect(x, y, T, .7, '#b4aad4'); PP.rect(x, y + 2.4, T, .8, '#38324e'); if ((c * 7) % 5 === 0) { g.strokeStyle = '#5aa858'; g.lineWidth = .8; g.beginPath(); for (const k of [-1.6, 0, 1.6]) { g.moveTo(x + 4 + k * .5, y + .3); g.quadraticCurveTo(x + 4 + k, y - 1.6, x + 4 + k * 1.7 + Math.sin(clock * 1.6 + c) * .5, y - 3); } g.stroke(); g.lineWidth = 1; } } }
    else if (tt === '=') { PP.rect(x, y, T, 3, '#8a5a32'); PP.rect(x, y, T, 1, '#b07a4a'); PP.rect(x + 1, y + 3, 1, 3, '#5a3a1a'); PP.rect(x + 8, y + 3, 1, 3, '#5a3a1a'); }
    else if (tt === '^') { for (let i = 0; i < 2; i++) { g.fillStyle = '#c8c8d8'; g.beginPath(); g.moveTo(x + i * 5, y + T); g.lineTo(x + i * 5 + 2.5, y + 3); g.lineTo(x + i * 5 + 5, y + T); g.fill(); PP.rect(x + i * 5 + 2, y + 4, 1, 2, '#fff'); } }
    else if (tt === 'k') { const by = y + Math.sin(clock * 4) * 1.5; g.fillStyle = 'rgba(255,210,63,.25)'; g.beginPath(); g.arc(x + 5, by + 5, 7, 0, 7); g.fill(); PP.rect(x + 1, by + 2, 4, 4, '#ffd23f'); PP.rect(x + 2, by + 3, 2, 2, '#1e1a2e'); PP.rect(x + 5, by + 3, 5, 2, '#ffd23f'); PP.rect(x + 8, by + 5, 1, 2, '#ffd23f'); PP.rect(x + 6, by + 5, 1, 2, '#ffd23f'); }
    else if (tt === 'D') { PP.rect(x - 3, y - 12, 16, 22, '#2a2238'); g.fillStyle = '#2a2238'; g.beginPath(); g.arc(x + 5, y - 12, 8, Math.PI, 0); g.fill(); PP.rect(x - 1, y - 10, 12, 20, keyHave ? '#a86a3a' : '#6a4228'); g.fillStyle = keyHave ? '#a86a3a' : '#6a4228'; g.beginPath(); g.arc(x + 5, y - 10, 6, Math.PI, 0); g.fill(); PP.rect(x + 4, y - 14, 1, 24, '#4a2a18'); PP.rect(x + 7, y, 2, 2, '#ffd23f'); if (!keyHave) { PP.rect(x + 3, y - 4, 5, 4, '#8a8aa0'); } }
    else if (tt === 'c') { const on = cp0[0] === c * T; PP.rect(x + 4, y - 10, 1, 20, '#8a8aa0'); PP.rect(x + 5, y - 10, 7, 5, on ? '#5af07a' : '#8a3a3a'); }
    else if (tt === '.' && map[r + 1] && map[r + 1][c] === '#' && (c * 31 + r * 17) % 9 === 0) { const kind = (c * 7) % 4; if (kind === 0) { PP.rect(x + 1, y + 2, 8, 8, '#5a3a1a'); PP.rect(x + 1, y + 3, 8, 1, '#8a6a3a'); PP.rect(x + 1, y + 7, 8, 1, '#8a6a3a'); PP.rect(x + 2, y + 2, 6, 1, '#7a5a32'); } else if (kind === 1) { PP.rect(x, y + 3, 9, 7, '#6a4a28'); PP.rect(x + 1, y + 4, 7, 5, '#8a6a3a'); PP.rect(x, y + 6, 9, 1, '#5a3a1a'); PP.rect(x + 4, y + 3, 1, 7, '#5a3a1a'); } else if (kind === 2) { PP.rect(x + 3, y + 5, 5, 5, '#a8583a'); PP.rect(x + 4, y + 3, 3, 2, '#a8583a'); PP.rect(x + 4, y + 6, 2, 2, '#c8784a'); } else { PP.rect(x + 2, y + 8, 6, 2, '#d8d0c0'); PP.rect(x + 6, y + 6, 3, 3, '#e8e0d0'); PP.rect(x + 7, y + 7, 1, 1, K); } }
    else if (r > 2 && r < 14 && map[r + 1] && (c * 13 + r * 7) % 47 === 0 && tt === '.') { PP.rect(x + 4, y + 2, 2, 6, '#6a4a2a'); const fl = Math.sin(clock * 12 + c) > 0; flame(x + 5, y + 2, 1); LIVE.glow(x + 5, y - 1, 24 + Math.sin(clock * 12 + c) * 1.5, '#ff9a4a', .42); } } }
/* the people of the castle come from the sprite library; bigger than their hit boxes, feet on the floor */
const who = (c, x, y, k, o = {}) => { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a) g.globalAlpha *= o.a; const w = c.width * k; g.drawImage(c, -w / 2, -w * .96, w, w); g.restore(); };
function sword(a) { g.save(); g.rotate(a); g.fillStyle = K; g.beginPath(); g.moveTo(1.4, -1.5); g.lineTo(11, -1.5); g.lineTo(13.4, 0); g.lineTo(11, 1.5); g.lineTo(1.4, 1.5); g.fill(); g.fillStyle = '#eef2ff'; g.beginPath(); g.moveTo(2, -.9); g.lineTo(10.8, -.9); g.lineTo(12.4, 0); g.lineTo(2, 0); g.fill(); g.fillStyle = '#a8b4d0'; g.beginPath(); g.moveTo(2, 0); g.lineTo(12.4, 0); g.lineTo(10.8, .9); g.lineTo(2, .9); g.fill(); g.fillStyle = K; g.fillRect(.6, -2.9, 2.2, 5.8); g.fillRect(-2.4, -1.1, 3.4, 2.2); g.fillStyle = '#ffd23f'; g.fillRect(1.1, -2.4, 1.2, 4.8); g.fillStyle = '#a8602c'; g.fillRect(-1.9, -.6, 2.8, 1.2); g.restore(); }
function knight() { const p = pl; if (p.inv > 0 && Math.floor(clock * 16) % 2 && p.dash <= 0) return; const x = p.x - cam + 3.5, y = p.y + 11, run = p.on && Math.abs(p.vx) > 10, c = !p.on ? SPR.hero('knight', 'jump', 0) : run ? SPR.hero('knight', 'walk', Math.floor(p.anim / 5)) : SPR.hero('knight', 'idle', Math.floor(clock * 2)), st = p.on ? 0 : Math.max(-.12, Math.min(.14, -p.vy / 1500));
  if (p.on) LIVE.shadow(x, y + .4, 11, .4); if (p.dash > 0) for (let i = 3; i; i--) who(c, x - p.face * i * 6, y, .4, { flip: p.face < 0, a: .16 }); LIVE.glow(x, y - 8, 34, '#ffd8a0', .2);
  who(c, x, y, .4, { flip: p.face < 0, sy: 1 + st, sx: 1 - st, rot: p.dash > 0 ? p.face * .2 : 0 });
  g.save(); g.translate(x, y - 6 + (run ? Math.sin(p.anim * .5) * .5 : 0)); g.scale(p.face, 1);
  if (p.atk > 0) { const k = 1 - p.atk / .22, a = -1.5 + k * 2.6; for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(200,230,255,${.55 - i * .1})`; g.lineWidth = 3.4 - i * .5; g.beginPath(); g.arc(3, 0, 12.5, a - .3 - i * .22, a - .06 - i * .2); g.stroke(); } g.lineWidth = 1; g.translate(3.6, 0); sword(a); } else { g.translate(5.4, .6); sword(-1.05 + Math.sin(clock * 3) * .04); }
  g.restore(); }
function foe(f) { const x = f.x - cam, y = f.y, hx = f.hit > 0 ? Math.sin(clock * 70) * 1.2 : 0, L9 = f.k === 'a' ? f.face < 0 : f.vx < 0;
  if (f.k === 's') { const sq = Math.sin(clock * 8 + f.x) * .07; LIVE.shadow(x + 5, y + 7.2, 13, .4); who(SPR.get('slimegreen', Math.floor(clock * 4) % 2), x + 5 + hx, y + 8, .34, { flip: L9, sy: 1 - sq, sx: 1 + sq }); }
  else if (f.k === 'b') who(SPR.get('batpurple', Math.floor(clock * 9) % 2), x + 5 + hx, y + 11, .36, { flip: L9 });
  else if (f.k === 'a') { LIVE.shadow(x + 4, y + 12.2, 11, .4); who(SPR.get('skeletonguy', Math.floor(clock * 2) % 2), x + 4 + hx, y + 12.4, .38, { flip: L9 }); g.save(); g.translate(x + 4 + f.face * 6 + hx, y + 5.6); g.scale(f.face, 1); for (const [w, c] of [[2.6, K], [1.3, '#c88a4a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(-2.6, 0, 5, -1.15, 1.15); g.stroke(); } g.strokeStyle = '#f0ecdc'; g.lineWidth = .5; g.beginPath(); g.moveTo(-.6, -4.6); g.lineTo(-.6, 4.6); g.stroke(); g.lineWidth = 1; g.restore(); }
  else { LIVE.shadow(x + 5, y + 13.2, 13, .4); who(SPR.get('goblin', Math.floor(clock * 5) % 2), x + 5 + hx, y + 13.4, .42, { flip: L9 }); g.drawImage(SPR.get('kiteshield', 0), x + (f.vx > 0 ? 6.4 : -7.4) + hx, y + 1.4, 11, 11); } }
let VIG = null;
function render() {
  bg(); for (const m of motes) { g.globalAlpha = .25 + Math.sin(clock * 2 + m.p) * .15; PP.rect(m.x, m.y, 1, 1, '#e8d8ff'); } g.globalAlpha = 1; if (state === 'menu') return menu();
  g.save(); g.translate(0, 14 - CAMY * Z); g.scale(Z, Z);
  g.save(); g.translate(-cam, 0); pillarsZ(); g.restore();
  tiles();
  coins.forEach(o => { const x = o.x - cam, w = Math.abs(Math.sin(clock * 3 + o.x)) * 2.9 + .5, e = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, o.y, a, b, 0, 0, 7); g.fill(); }; LIVE.glow(x, o.y, 8, '#ffd86a', .35); e(w + .7, 3.9, K); e(w, 3.2, '#ffb01e'); e(w * .72, 2.4, '#ffe06a'); g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(x - w * .3, o.y - 1, w * .22, .7, 0, 0, 7); g.fill(); });
  hearts.forEach(o => PP.text('♥', o.x - cam - 2, o.y - 3 + Math.sin(clock * 4) * 1.5, { c: '#ff6a8a' }));
  foes.forEach(foe); knight();
  arrows.forEach(a => { g.strokeStyle = '#e8e0d0'; g.beginPath(); g.moveTo(a.x - cam, a.y); g.lineTo(a.x - cam - a.vx * .05, a.y - a.vy * .05); g.stroke(); });
  g.save(); g.translate(-cam, 0); PP.drawParts(); g.restore();
  g.restore();
  if (!VIG) { VIG = document.createElement('canvas'); VIG.width = W; VIG.height = H; const v = VIG.getContext('2d'), gr = v.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .62); gr.addColorStop(0, 'rgba(8,4,16,0)'); gr.addColorStop(1, 'rgba(8,4,16,.55)'); v.fillStyle = gr; v.fillRect(0, 0, W, H); } g.drawImage(VIG, 0, 0);
  PP.rect(0, 0, W, 14, 'rgba(14,10,22,.85)');
  for (let i = 0; i < pl.max; i++) PP.text('♥', 4 + i * 8, 4, { c: i < pl.hp ? '#ff5a6a' : '#4a4060' });
  PP.text(LEVELS[lv].n, W / 2, 4, { a: 'c', c: '#c8b8f0' }); for (const [r, c] of [[4.4, K], [3.7, '#ffb01e'], [2.5, '#ffe06a']]) { g.fillStyle = c; g.beginPath(); g.arc(W - 42, 7.2, r, 0, 7); g.fill(); } PP.text(got + '/' + coinTot, W - 36, 4, { c: '#ffd23f' }); if (keyHave) { PP.rect(W - 58, 5, 4, 4, '#ffd23f'); PP.rect(W - 54, 6, 4, 2, '#ffd23f'); }
  if (state === 'play') { PP.drawV(); if (PP.button('II', 4 + pl.max * 8 + 4, 1, 14, 12)) state = 'pause'; }
  if (msgT > 0) PP.text(msg, W / 2, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'pause') { g.fillStyle = 'rgba(14,10,22,.8)'; g.fillRect(0, 0, W, H); PP.text('PAUSED', W / 2, 60, { a: 'c', s: 2, c: '#fff' }); if (PP.button('RESUME', 110, 84, 100, 18, { fill: '#5af07a' })) state = 'play'; if (PP.button('RESTART', 110, 106, 100, 18)) startLevel(lv); if (PP.button('LEVELS', 110, 128, 100, 18)) state = 'menu'; }
  if (state === 'done') { g.fillStyle = 'rgba(14,10,22,.85)'; g.fillRect(50, 36, 220, 128); PP.text('STAGE CLEAR!', W / 2, 46, { a: 'c', s: 2, c: '#ffd23f' });
    for (let i = 0; i < 3; i++) PP.text('★', W / 2 - 24 + i * 22, 70, { s: 2, c: i < fin.stars ? '#ffd23f' : '#4a4060' });
    PP.text((got >= coinTot ? '★ ' : '- ') + 'ALL COINS ' + got + '/' + coinTot, W / 2, 96, { a: 'c', c: got >= coinTot ? '#ffd23f' : '#a898c8' }); PP.text((hurtsTaken === 0 ? '★ ' : '- ') + 'NO DAMAGE', W / 2, 108, { a: 'c', c: hurtsTaken === 0 ? '#ffd23f' : '#a898c8' });
    if (PP.button('RETRY', 64, 134, 56, 18)) startLevel(lv); if (PP.button('LEVELS', 132, 134, 56, 18)) state = 'menu'; const nx = lv + 1 < LEVELS.length; if (PP.button(nx ? 'NEXT' : 'DONE', 200, 134, 56, 18, { fill: '#5af07a' })) nx ? startLevel(lv + 1) : (state = 'menu'); }
}
function menu() {
  PP.text('LITTLE KNIGHT', W / 2, 12, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  PP.text(PP.isTouch ? 'BUTTONS: MOVE - JUMP - SWORD - DASH' : 'ARROWS MOVE - SPACE JUMP - X SWORD - C DASH', W / 2, 38, { a: 'c', c: '#c8b8f0' });
  LEVELS.forEach((L, i) => { const x = 20 + (i % 4) * 72, y = 56 + Math.floor(i / 4) * 64, open = i < S.open; PP.box(x, y, 64, 56, open ? '#3a3258' : '#241e36', open ? '#ffd23f' : '#3a3258');
    if (open) { PP.text(String(i + 1), x + 32, y + 6, { a: 'c', s: 2, c: '#fff' }); PP.wrap(L.n, 60).forEach((l, k) => PP.text(l, x + 32, y + 24 + k * 9, { a: 'c', c: '#c8b8f0' })); for (let s = 0; s < 3; s++) PP.text('★', x + 16 + s * 12, y + 44, { c: s < (S.best[i] || 0) ? '#ffd23f' : '#4a4060' }); if (PP.ptr.hit && PP.inRect(PP.ptr, x, y, 64, 56)) startLevel(i); }
    else PP.text('LOCKED', x + 32, y + 24, { a: 'c', c: '#5a5078' }); });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 156, w: 36, h: 38, label: '←' }, { k: 'rt', x: 44, y: 156, w: 36, h: 38, label: '→' }, { k: 'dsh', x: 196, y: 160, w: 36, h: 34, label: 'D' }, { k: 'atk', x: 236, y: 160, w: 36, h: 34, label: 'X' }, { k: 'jmp', x: 278, y: 152, w: 38, h: 42, label: '↑' }]);
PP.loop(update, render);

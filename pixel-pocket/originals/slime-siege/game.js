/* Slime Siege - an original Pixel Pocket 3D survival shooter (raycaster) */
const W = 240, H = 150;
PP.screen(W, H, '#1a1420');
const g = PP.x;
const MAP = [
  '################',
  '#......#.......#',
  '#.##...#...##..#',
  '#.#..........#.#',
  '#......##......#',
  '###..........###',
  '#....#....#....#',
  '#..............#',
  '#..............#',
  '#....#....#....#',
  '###..........###',
  '#......##......#',
  '#.#..........#.#',
  '#.##...#...##..#',
  '#......#.......#',
  '################'];
const MW = 16, MH = 16, wall = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || MAP[y | 0][x | 0] === '#';
/* procedural wall textures 16x16 */
function tex(f) { const d = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) d.push(f(x, y)); return d; }
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const BRICK = tex((x, y) => { const row = y >> 2, off = row % 2 ? 4 : 0; const mortar = (y % 4 === 3) || ((x + off) % 8 === 7); const n = ((x * 7 + y * 13) % 5); return hex(mortar ? '#3a2e3a' : n === 0 ? '#7a6a7a' : n === 1 ? '#5a4a5a' : '#6a5a6a'); });
const MOSS = tex((x, y) => { const row = y >> 2, off = row % 2 ? 4 : 0; const mortar = (y % 4 === 3) || ((x + off) % 8 === 7); const m = ((x * 3 + y * 5) % 7) < 2 && y > 6; return hex(mortar ? '#2a3a2a' : m ? '#4a8a3a' : ((x + y) % 3 ? '#6a6a5a' : '#5a5a4a')); });
const TEX = [BRICK, MOSS];
/* slime sprite (12x10) as pixel grid, tinted per type */
const SL = ['....kkkk....', '..kkggggkk..', '.kggggggwgk.', 'kgggggggwwgk', 'kgggkggkgggk', 'kgggkggkgggk', 'kggggggggggk', 'kgggg..ggggk', '.kgggggggggk', '..kkkkkkkk..'];
const TYPES = { small: { hp: 2, sp: 1.6, sz: .45, col: ['#5ad06a', '#2a8a3a'], dmg: 6, pts: 10 }, blue: { hp: 6, sp: 1.2, sz: .7, col: ['#4a9ae0', '#2a5a9a'], dmg: 10, pts: 30, split: 'small' }, purple: { hp: 14, sp: .95, sz: .95, col: ['#b06ae0', '#6a3a9a'], dmg: 14, pts: 60, split: 'blue' }, king: { hp: 80, sp: .7, sz: 1.5, col: ['#ffc22b', '#b07a10'], dmg: 25, pts: 500, split: 'purple' } };
function slimeTex(t) { const c = TYPES[t].col; return SL.map(r => [...r].map(ch => ch === 'k' ? hex('#1e1e2e') : ch === 'g' ? hex(c[0]) : ch === 'w' ? hex('#ffffff') : null)); }
const STEX = {}; for (const k in TYPES) STEX[k] = slimeTex(k);
const POT = ['..kk..', '..kk..', '.kppk.', 'kppwpk', 'kppppk', '.kkkk.'].map(r => [...r].map(ch => ch === 'k' ? hex('#1e1e2e') : ch === 'p' ? hex('#ff5a8a') : ch === 'w' ? hex('#fff') : null));
let px, py, pa, hp, state = 'title', slimes, bolts, pots, wave, waveT, score, cd, hurt, kills, msg = '', msgT = 0, bob = 0, flash = 0, toSpawn;
let best = PP.load('slime-siege', { wave: 0, score: 0 });
const view = document.createElement('canvas'); view.width = W; view.height = H; const vx = view.getContext('2d'), img = vx.createImageData(W, H), buf = img.data, zbuf = new Float32Array(W);
function reset() { px = 7.5; py = 7.5; pa = 0; hp = 100; slimes = []; bolts = []; pots = []; wave = 0; score = 0; cd = 0; hurt = 0; kills = 0; nextWave(); state = 'play'; PP.sfx('click'); }
function nextWave() { wave++; toSpawn = []; const n = 4 + wave * 2; for (let i = 0; i < n; i++) toSpawn.push(wave > 3 && i % 4 === 0 ? 'purple' : wave > 1 && i % 2 === 0 ? 'blue' : 'small'); if (wave % 5 === 0) toSpawn.push('king'); waveT = 2; msg = 'WAVE ' + wave; msgT = 2; PP.sfx('power'); }
const GATES = [[1.5, 1.5], [14.5, 1.5], [1.5, 14.5], [14.5, 14.5], [5.5, 1.5], [10.5, 14.5]];
function spawn(type, x, y) { if (x === undefined) { const gs = GATES.filter(([gx, gy]) => Math.hypot(gx - px, gy - py) > 5); [x, y] = PP.pick(gs.length ? gs : GATES); } const T = TYPES[type]; slimes.push({ type, x, y, hp: T.hp * (1 + wave * .08), T, hop: Math.random() * 6, hitT: 0, vx: 0, vy: 0 }); }
function tryMove(o, dx, dy, r) { if (!wall(o.x + dx + Math.sign(dx) * r, o.y)) o.x += dx; if (!wall(o.x, o.y + dy + Math.sign(dy) * r)) o.y += dy; }
function shoot() { if (cd > 0) return; cd = .28; flash = .08; bolts.push({ x: px, y: py, vx: Math.cos(pa) * 9, vy: Math.sin(pa) * 9, t: 1.2 }); PP.sfx('shoot'); }
let flow = new Int16Array(256), flowT = 0;
function buildFlow() { flow.fill(999); const q = [(py | 0) * 16 + (px | 0)]; flow[q[0]] = 0; while (q.length) { const c = q.shift(), x = c % 16, y = c >> 4; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (wall(nx, ny)) continue; const n = ny * 16 + nx; if (flow[n] > flow[c] + 1) { flow[n] = flow[c] + 1; q.push(n); } } } }
function steer(m) { const cx = m.x | 0, cy = m.y | 0; if (flow[cy * 16 + cx] <= 1) return [px - m.x, py - m.y]; let best = null, bv = flow[cy * 16 + cx];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (wall(nx, ny)) continue; const v = flow[ny * 16 + nx]; if (v < bv) { bv = v; best = [nx + .5 - m.x, ny + .5 - m.y]; } }
  return best || [px - m.x, py - m.y]; }
function step(dt) {
  flowT -= dt; if (flowT <= 0) { flowT = .2; buildFlow(); }
  if (msgT > 0) msgT -= dt; cd -= dt; hurt -= dt; flash -= dt;
  const turn = (PP.down('ArrowLeft', 'KeyQ', 'VTL') ? -1 : 0) + (PP.down('ArrowRight', 'KeyE', 'VTR') ? 1 : 0);
  pa += turn * 2.6 * dt;
  /* drag on the right side of the screen to turn (no pointer lock) */
  if (PP.ptr.down && !PP.isTouch) { if (dragX !== null) pa += (PP.ptr.x - dragX) * .02; dragX = PP.ptr.x; } else dragX = null;
  let f = (PP.down('ArrowUp', 'KeyW', 'VF') ? 1 : 0) - (PP.down('ArrowDown', 'KeyS', 'VB') ? 1 : 0), s = (PP.down('KeyD') ? 1 : 0) - (PP.down('KeyA') ? 1 : 0);
  const sp = 2.8 * dt, c = Math.cos(pa), sn = Math.sin(pa); const me = { x: px, y: py }; tryMove(me, (c * f - sn * s) * sp, (sn * f + c * s) * sp, .25); px = me.x; py = me.y; if (f || s) bob += dt * 10;
  if (PP.down('Space', 'KeyJ', 'VS') || (PP.ptr.hit && !PP.isTouch)) shoot();
  /* waves */
  if (toSpawn.length) { waveT -= dt; if (waveT <= 0) { spawn(toSpawn.shift()); waveT = Math.max(.35, 1.4 - wave * .08); } }
  else if (!slimes.length) { score += wave * 50; nextWave(); }
  /* slimes */
  for (const m of slimes) { m.hop += dt * 6 * m.T.sp; m.hitT -= dt; const [sx0, sy0] = steer(m), sd = Math.hypot(sx0, sy0) || 1; const dx = px - m.x, dy = py - m.y, d = Math.hypot(dx, dy) || 1; const go = Math.max(0, Math.sin(m.hop)) * m.T.sp * 1.9 * dt;
    const o = { x: m.x, y: m.y }; tryMove(o, sx0 / sd * go + m.vx * dt, sy0 / sd * go + m.vy * dt, Math.min(.3, m.T.sz * .3)); m.x = o.x; m.y = o.y; m.vx *= .9; m.vy *= .9;
    if (d < .45 + m.T.sz * .3 && hurt <= 0) { hp -= m.T.dmg; hurt = .7; PP.sfx('hit'); PP.shake(5); m.vx = -dx / d * 4; m.vy = -dy / d * 4; if (hp <= 0) return over(); } }
  for (let i = 0; i < slimes.length; i++) for (let j = i + 1; j < slimes.length; j++) { const a = slimes[i], b = slimes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy), r = (a.T.sz + b.T.sz) * .3; if (d < r && d > 0) { const p = (r - d) / 2; a.x += dx / d * p; a.y += dy / d * p; b.x -= dx / d * p; b.y -= dy / d * p; } }
  /* bolts */
  for (const b of bolts) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (wall(b.x, b.y)) b.t = 0;
    for (const m of slimes) if (!m.dead && Math.hypot(m.x - b.x, m.y - b.y) < m.T.sz * .45 + .1) { b.t = 0; m.hp--; m.hitT = .12; m.vx += b.vx * .25; m.vy += b.vy * .25; PP.sfx('pop'); if (m.hp <= 0) { m.dead = true; kills++; score += m.T.pts; PP.sfx(m.type === 'king' ? 'win' : 'coin');
      if (m.T.split) for (let k = 0; k < (m.type === 'king' ? 4 : 2); k++) spawn(m.T.split, m.x + PP.rnd(-.2, .2), m.y + PP.rnd(-.2, .2));
      if (Math.random() < .08 + (m.type !== 'small' ? .1 : 0)) pots.push({ x: m.x, y: m.y }); } break; } }
  bolts = bolts.filter(b => b.t > 0); slimes = slimes.filter(m => !m.dead);
  for (const p of pots) if (Math.hypot(p.x - px, p.y - py) < .5) { p.got = true; hp = Math.min(100, hp + 25); PP.sfx('power'); msg = '+25 HEALTH'; msgT = 1; }
  pots = pots.filter(p => !p.got);
}
let dragX = null;
function over() { state = 'over'; PP.sfx('lose'); if (wave > best.wave) best.wave = wave; if (score > best.score) best.score = score; PP.save('slime-siege', best); }
function render() {
  const c = Math.cos(pa), s = Math.sin(pa), fov = .66, horizon = H / 2 + Math.sin(bob) * 1.5;
  /* floor and ceiling */
  for (let y = 0; y < H; y++) { const floor = y > horizon; const dist = Math.abs(H / 2 / (y - horizon + .001)); const sh = Math.max(.3, Math.min(1, 3 / dist));
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (floor) { const cam = 2 * x / W - 1; const fx = px + dist * (c - s * fov * -cam * -1), fy = py + dist * (s + c * fov * cam); const chk = ((Math.floor(fx * 2) + Math.floor(fy * 2)) & 1); const base = chk ? [74, 58, 70] : [58, 46, 58]; buf[i] = base[0] * sh; buf[i + 1] = base[1] * sh; buf[i + 2] = base[2] * sh; } else { const sk = y / horizon; buf[i] = 26 + sk * 30; buf[i + 1] = 20 + sk * 16; buf[i + 2] = 40 + sk * 40; } buf[i + 3] = 255; } }
  /* walls (DDA) */
  for (let x = 0; x < W; x++) {
    const cam = 2 * x / W - 1, rx = c - s * fov * cam, ry = s + c * fov * cam; let mx = px | 0, my = py | 0; const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry); let sx, sy, sdx, sdy, side = 0;
    if (rx < 0) { sx = -1; sdx = (px - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - px) * ddx; } if (ry < 0) { sy = -1; sdy = (py - my) * ddy; } else { sy = 1; sdy = (my + 1 - py) * ddy; }
    for (let k = 0; k < 64; k++) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; } if (wall(mx, my)) break; }
    const pd = side ? (my - py + (1 - sy) / 2) / ry : (mx - px + (1 - sx) / 2) / rx; zbuf[x] = pd;
    const lh = H / pd, top = horizon - lh / 2; let wx = side ? px + pd * rx : py + pd * ry; wx -= Math.floor(wx); const tx = (wx * 16) | 0; const T = TEX[(mx * 7 + my * 3) % 5 === 0 ? 1 : 0]; const shade = Math.max(.3, Math.min(1, 2.6 / pd)) * (side ? .8 : 1);
    const y0 = Math.max(0, top | 0), y1 = Math.min(H, (top + lh) | 0);
    for (let y = y0; y < y1; y++) { const ty = (((y - top) / lh) * 16) | 0; const col = T[(ty & 15) * 16 + tx]; const i = (y * W + x) * 4; buf[i] = col[0] * shade; buf[i + 1] = col[1] * shade; buf[i + 2] = col[2] * shade; }
  }
  /* sprites */
  const spr = []; for (const m of slimes) spr.push({ x: m.x, y: m.y, tex: STEX[m.type], sz: m.T.sz, hop: Math.max(0, Math.sin(m.hop)) * .25 * m.T.sz, hit: m.hitT > 0, w: 12, h: 10 });
  for (const p of pots) spr.push({ x: p.x, y: p.y, tex: POT, sz: .3, hop: Math.sin(PP.time * 4) * .05, w: 6, h: 6 });
  for (const b of bolts) spr.push({ bolt: 1, x: b.x, y: b.y, sz: .15, hop: .25 });
  spr.forEach(o => o.d = (o.x - px) ** 2 + (o.y - py) ** 2); spr.sort((a, b) => b.d - a.d);
  const inv = 1 / (fov * c * c + fov * s * s);
  for (const o of spr) {
    const dx = o.x - px, dy = o.y - py; const tX = inv * (c * dy - s * dx) / fov * -1 * -1, tY = inv * (c * dx + s * dy); if (tY < .15) continue;
    const camX = (s * dx - c * dy) / (fov) ; const sxc = (W / 2) * (1 - (-(c * dy - s * dx) / fov) / tY * -1 * -1);
    const scX = (W / 2) * (1 + ((c * dy - s * dx) / fov) / tY);
    const size = H / tY * o.sz, fy = horizon + H / tY * .5 - size - o.hop * H / tY; const x0 = scX - size / 2 * (o.w ? o.w / o.h : 1);
    const sw = o.bolt ? size : size * o.w / o.h; const shade = Math.max(.4, Math.min(1, 3 / tY));
    for (let x = Math.max(0, x0 | 0); x < Math.min(W, x0 + sw); x++) { if (zbuf[x] < tY) continue;
      for (let y = Math.max(0, fy | 0); y < Math.min(H, fy + size); y++) { let col; if (o.bolt) { const u = (x - x0) / sw - .5, v = (y - fy) / size - .5; if (u * u + v * v > .25) continue; col = u * u + v * v < .08 ? [255, 255, 255] : [127, 227, 255]; } else { const tx = (((x - x0) / sw) * o.w) | 0, ty = (((y - fy) / size) * o.h) | 0; col = o.tex[ty] && o.tex[ty][tx]; if (!col) continue; if (o.hit) col = [255, 255, 255]; }
        const i = (y * W + x) * 4, sh = o.bolt ? 1 : shade; buf[i] = col[0] * sh; buf[i + 1] = col[1] * sh; buf[i + 2] = col[2] * sh; } }
  }
  vx.putImageData(img, 0, 0); g.drawImage(view, 0, 0, W, H);
}
function drawWand() {
  const bx = W / 2 + 34 + Math.sin(bob) * 3, by = H - 34 + Math.abs(Math.cos(bob)) * 3 + (cd > .18 ? 4 : 0);
  g.fillStyle = '#6a4a2a'; for (let i = 0; i < 30; i++) g.fillRect(bx + i * .55, by + i, 4, 2);
  g.fillStyle = '#ffd23f'; g.fillRect(bx - 3, by - 5, 8, 7); g.fillStyle = '#7fe3ff'; g.fillRect(bx - 1, by - 8, 4, 4);
  if (flash > 0) { g.fillStyle = '#ffffffcc'; g.beginPath(); g.arc(bx + 1, by - 7, 7, 0, 7); g.fill(); }
}
const MUS_G = PP.genSong('slime-siege', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' && PP.isTouch ? [{ k: 'VTL', x: 2, y: H - 40, w: 26, h: 26, label: '<' }, { k: 'VF', x: 30, y: H - 54, w: 26, h: 26, label: '^' }, { k: 'VB', x: 30, y: H - 27, w: 26, h: 25, label: 'v' }, { k: 'VTR', x: 58, y: H - 40, w: 26, h: 26, label: '>' }, { k: 'VS', x: W - 46, y: H - 46, w: 44, h: 44, label: 'ZAP' }] : []);
  if (state === 'title' || state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); if (state === 'title') { pa += dt * .3; bob += dt; } return; }
  if (state === 'pause') { if (PP.hit('KeyP', 'Escape') || PP.ptr.hit) state = 'play'; return; } if (PP.hit('KeyP', 'Escape')) { state = 'pause'; return; }
  step(dt);
}
function draw() { PP.pad(state === 'play' && { b: [['ZAP', 'Space']] });
  if (state === 'title' && px === undefined) { px = 2.5; py = 7.5; pa = 0; slimes = []; bolts = []; pots = []; wave = 1; for (let i = 0; i < 6; i++) { slimes.push({ type: ['small', 'blue', 'purple'][i % 3], x: 6 + i * 1.2, y: 7 + (i % 2) * 1.2 - .6, T: TYPES[['small', 'blue', 'purple'][i % 3]], hop: i, hitT: 0 }); } }
  if (state === 'title') for (const m of slimes) m.hop += 1 / 60 * 5;
  render(); if (state !== 'title') drawWand();
  if (hurt > .4) { g.fillStyle = '#ff000044'; g.fillRect(0, 0, W, H); }
  if (state === 'title') { g.fillStyle = '#00000088'; g.fillRect(0, 0, W, H); PP.text('SLIME SIEGE', W / 2, 22, { a: 'c', s: 3, c: '#5ad06a', sh: '#1e1e2e' }); PP.text('HOLD THE COURTYARD AGAINST', W / 2, 60, { a: 'c', c: '#fff' }); PP.text('WAVES OF BOUNCING SLIMES', W / 2, 70, { a: 'c', c: '#fff' });
    PP.text('WASD OR ARROWS TO MOVE AND TURN', W / 2, 88, { a: 'c', c: '#ffffffaa' }); PP.text('SPACE OR CLICK TO ZAP', W / 2, 98, { a: 'c', c: '#ffffffaa' });
    PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 118, { a: 'c', c: Math.sin(PP.time * 5) > 0 ? '#fff' : '#ffd23f' }); if (best.wave) PP.text('BEST WAVE ' + best.wave + '   BEST SCORE ' + best.score, W / 2, 136, { a: 'c', c: '#9fe0b0' }); return; }
  /* crosshair + HUD */
  g.fillStyle = '#ffffffcc'; g.fillRect(W / 2 - 1, H / 2 - 4, 2, 3); g.fillRect(W / 2 - 1, H / 2 + 2, 2, 3); g.fillRect(W / 2 - 4, H / 2 - 1, 3, 2); g.fillRect(W / 2 + 2, H / 2 - 1, 3, 2);
  PP.box(3, 3, 64, 10, '#1e1e2e', '#000'); PP.rect(5, 5, 60 * Math.max(0, hp) / 100, 6, hp > 35 ? '#5ad06a' : '#ff5a6a'); PP.text('HP', 7, 5, { c: '#fff' });
  PP.text('WAVE ' + wave, W / 2, 4, { a: 'c', c: '#ffd23f', sh: '#000' }); PP.text('' + score, W - 4, 4, { a: 'r', c: '#fff', sh: '#000' }); PP.text('SLIMES ' + (slimes.length + toSpawn.length), W - 4, 14, { a: 'r', c: '#9fe0b0', sh: '#000' });
  /* minimap */
  const mmx = 4, mmy = 18; g.fillStyle = '#00000088'; g.fillRect(mmx, mmy, 32, 32); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === '#') { g.fillStyle = '#6a5a6a'; g.fillRect(mmx + x * 2, mmy + y * 2, 2, 2); }
  g.fillStyle = '#5ad06a'; for (const m of slimes) g.fillRect(mmx + m.x * 2 - 1, mmy + m.y * 2 - 1, 2, 2); g.fillStyle = '#fff'; g.fillRect(mmx + px * 2 - 1, mmy + py * 2 - 1, 2, 2); g.fillStyle = '#ffd23f'; g.fillRect(mmx + (px + Math.cos(pa)) * 2, mmy + (py + Math.sin(pa)) * 2, 1, 1);
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', s: 2, c: '#ffd23f', sh: '#000' });
  PP.drawV();
  if (state === 'pause') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('PAUSED - PRESS P OR TAP', W / 2, 70, { a: 'c', c: '#fff' }); }
  if (state === 'over') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.text('SLIMED!', W / 2, 34, { a: 'c', s: 3, c: '#5ad06a', sh: '#000' }); PP.text('YOU HELD ' + (wave - 1) + ' WAVES', W / 2, 70, { a: 'c', c: '#fff' }); PP.text('SCORE ' + score + '   SLIMES ' + kills, W / 2, 82, { a: 'c', c: '#fff' }); PP.text('BEST WAVE ' + best.wave, W / 2, 96, { a: 'c', c: '#9fe0b0' }); PP.text('TAP TO PLAY AGAIN', W / 2, 120, { a: 'c', c: '#ffd23f' }); }
}
PP.loop(update, draw);

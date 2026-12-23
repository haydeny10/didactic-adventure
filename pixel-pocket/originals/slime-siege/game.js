/* Slime Siege - an original Pixel Pocket 3D survival shooter (raycaster) */
const W = 240, H = 150;
const g = ART.start(W, H, '#1a1420'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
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
/* painted wall, floor and sky pictures, kept as raw numbers in 8 steps of haze so the 3D view stays quick */
const RW = 480, RH = 300, HAZE = [58, 40, 110], raw = (a, n = 8) => { const w = a.width, h = a.height, d = a.getContext('2d').getImageData(0, 0, w, h).data; return [...Array(n)].map((_, l) => { const o = new Uint32Array(w * h), t = l / 8; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 127) o[i] = 0xff000000 | Math.round(d[i * 4 + 2] + (HAZE[2] - d[i * 4 + 2]) * t) << 16 | Math.round(d[i * 4 + 1] + (HAZE[1] - d[i * 4 + 1]) * t) << 8 | Math.round(d[i * 4] + (HAZE[0] - d[i * 4]) * t); return o; }); };
const wlS = m => art('ssw' + m, 64, 64, c => { Q(c, 0, 0, 64, 64, '#4a3a78'); const r = ART.rnd(m * 31 + 7); for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) { const X = x * 32 + (y % 2) * 16, v = r(), f = v < .3 ? '#a894d8' : v < .6 ? '#8a78c0' : '#9a88cc'; Q(c, X + 1, y * 16 + 1, 30, 14, f); Q(c, X + 1, y * 16 + 1, 30, 3, '#cfc0f4'); Q(c, X + 1, y * 16 + 12, 30, 3, '#6a5aa0'); } if (m === 1) for (let k = 0; k < 9; k++) { const x = k * 7 + 2, h = 14 + r() * 34; line(c, x, 0, x + 2, h, '#2a7a3a', 5); el(c, x + 2, h, 5, 5, '#3fa848'); el(c, x, h * .5, 4, 4, '#8ae06a'); } if (m === 2) { Q(c, 22, 14, 20, 34, K); el(c, 32, 14, 10, 8, K); Q(c, 24, 14, 16, 32, '#ffb03a'); el(c, 32, 14, 8, 6, '#ffb03a'); Q(c, 26, 28, 12, 16, '#ffe88a'); Q(c, 31, 8, 2, 38, K); Q(c, 24, 26, 16, 2, K); } });
const flS = art('ssf', 64, 64, c => { Q(c, 0, 0, 64, 64, '#4a8a5a'); const r = ART.rnd(5); for (const [x, y, w, h] of [[1, 1, 34, 26], [37, 1, 26, 20], [37, 23, 26, 24], [1, 29, 20, 34], [23, 29, 12, 18], [23, 49, 40, 14]]) { Q(c, x, y, w - 1, h - 1, '#8a88b8'); Q(c, x, y, w - 1, 2, '#b4b2dc'); Q(c, x, y + h - 3, w - 1, 2, '#6a689a'); } for (let k = 0; k < 20; k++) Q(c, r() * 62, r() * 62, 3, 1, k % 2 ? '#a4a2d0' : '#76749f'); });
const WL = [raw(wlS(0)), raw(wlS(1)), raw(wlS(2))], FL = raw(flS);
const SKY = raw(art('sssky', 960, 150, c => { ART.sky(c, 0, 0, 960, 150, '#2a1f78', '#ff9a8a', 18); const r = ART.rnd(11); for (let k = 0; k < 160; k++) Q(c, r() * 958, r() * 90, k % 6 ? 1 : 2, k % 6 ? 1 : 2, '#ffffff'); el(c, 240, 46, 22, 22, '#fff4c8'); el(c, 232, 40, 5, 4, '#e8d8a0'); el(c, 248, 54, 4, 4, '#e8d8a0'); for (let k = 0; k < 9; k++) { const x = k * 107, y = 60 + (k * 37) % 40; for (let q = 0; q < 5; q++) el(c, x + q * 13, y + Math.abs(q - 2) * 2, 13, 6, 'rgba(255,200,220,.5)'); } for (let k = 0; k < 8; k++) { const x = k * 120 + 30, h = 40 + (k * 29) % 34; Q(c, x, 150 - h, 34, h, '#4a3488'); tri(c, [[x - 5, 150 - h], [x + 17, 120 - h], [x + 39, 150 - h]], '#6a48b0'); Q(c, x + 13, 162 - h, 8, 11, '#ffd87a'); } }), 1)[0];
const TYPES = { small: { hp: 2, sp: 1.6, sz: .45, col: ['#5ad06a', '#2a8a3a'], dmg: 6, pts: 10 }, blue: { hp: 6, sp: 1.2, sz: .7, col: ['#4a9ae0', '#2a5a9a'], dmg: 10, pts: 30, split: 'small' }, purple: { hp: 14, sp: .95, sz: .95, col: ['#b06ae0', '#6a3a9a'], dmg: 14, pts: 60, split: 'blue' }, king: { hp: 80, sp: .7, sz: 1.5, col: ['#ffc22b', '#b07a10'], dmg: 25, pts: 500, split: 'purple' } };
const slA = t => art('sss' + t, 96, 96, c => { const [f, d] = { small: ['#5ae06a', '#2a9a48'], blue: ['#4ab0ff', '#2a6ad8'], purple: ['#c87aff', '#7a3ad0'], king: ['#ffc93a', '#d8801a'] }[t], l = ART.mix(f, '#ffffff', .6), y = 18; el(c, 48, 62 + y * .2, 46, 34, K); el(c, 48, 50, 36, 34, K); Q(c, 2, 66, 92, 20, K); el(c, 48, 86, 46, 10, K); el(c, 48, 64, 42, 31, d); el(c, 48, 49, 33, 31, f); el(c, 48, 62, 41, 26, f); el(c, 48, 84, 42, 8, d); el(c, 32, 32, 12, 9, l); el(c, 24, 44, 4, 6, l); el(c, 72, 76, 8, 5, l); for (const x of [33, 63]) { el(c, x, 58, 9, 11, K); el(c, x, 58, 7, 9, '#ffffff'); el(c, x + 1, 60, 4, 6, K); el(c, x - 1, 56, 2, 2, '#fff'); } if (t !== 'small') { line(c, 24, 45, 40, 50, K, 5); line(c, 72, 45, 56, 50, K, 5); } el(c, 48, 76, 11, 7, K); el(c, 48, 78, 8, 4, '#ff6a8a'); Q(c, 41, 71, 4, 4, '#fff'); Q(c, 51, 71, 4, 4, '#fff'); if (t === 'king') { tri(c, [[20, 2], [34, 14], [48, 0], [62, 14], [76, 2], [72, 30], [24, 30]], K); tri(c, [[25, 9], [35, 18], [48, 5], [61, 18], [71, 9], [68, 27], [28, 27]], '#fff08a'); for (const x of [34, 48, 62]) el(c, x, 23, 3, 3, '#ff4a6a'); } });
const STEX = {}; for (const k in TYPES) STEX[k] = raw(slA(k)); const POT = raw(art('ssp', 48, 48, c => { Q(c, 17, 0, 15, 16, K); Q(c, 20, 0, 9, 7, '#c88a4a'); Q(c, 20, 8, 9, 8, '#e8f8ff'); el(c, 24, 30, 20, 18, K); el(c, 24, 30, 17, 15, '#ff4a7a'); el(c, 24, 25, 15, 6, '#ff9ab8'); el(c, 16, 25, 4, 5, '#ffffff'); Q(c, 22, 27, 5, 13, '#fff'); Q(c, 18, 31, 13, 5, '#fff'); }));
let px, py, pa, hp, state = 'title', slimes, bolts, pots, wave, waveT, score, cd, hurt, kills, msg = '', msgT = 0, bob = 0, flash = 0, toSpawn;
let best = PP.load('slime-siege', { wave: 0, score: 0 });
const view = document.createElement('canvas'); view.width = RW; view.height = RH; const vx = view.getContext('2d'), img = vx.createImageData(RW, RH), buf = new Uint32Array(img.data.buffer), zbuf = new Float32Array(RW), lvO = d => Math.max(0, Math.min(6, (d - 1.6) * .85)) | 0;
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
function render() { ART.pace();
  const c = Math.cos(pa), s = Math.sin(pa), fov = .66, hz = RH / 2 + Math.sin(bob) * 3, hr = Math.ceil(hz), skO = (pa / 6.2832 % 1 + 1) % 1 * 960;
  for (let x = 0; x < RW; x++) { const u = ((skO + Math.atan(fov * (2 * x / RW - 1)) / 6.2832 * 960 | 0) + 960) % 960; for (let y = 0; y < hr; y++) buf[y * RW + x] = SKY[(y * 149 / hr | 0) * 960 + u]; }
  for (let y = hr; y < RH; y++) { const dist = RH / 2 / (y - hz + .5), T = FL[lvO(dist)], x0 = c + s * fov, dx = -2 * s * fov / RW, y0 = s - c * fov, dy = 2 * c * fov / RW; let fx = (px + dist * x0) * 64 + 6400, fy = (py + dist * y0) * 64 + 6400; const ax = dist * dx * 64, ay = dist * dy * 64; for (let x = 0, i = y * RW; x < RW; x++, i++) { buf[i] = T[(fy & 63) * 64 + (fx & 63)]; fx += ax; fy += ay; } }
  for (let x = 0; x < RW; x++) {
    const cam = 2 * x / RW - 1, rx = c - s * fov * cam, ry = s + c * fov * cam; let mx = px | 0, my = py | 0; const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry); let sx, sy, sdx, sdy, side = 0;
    if (rx < 0) { sx = -1; sdx = (px - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - px) * ddx; } if (ry < 0) { sy = -1; sdy = (py - my) * ddy; } else { sy = 1; sdy = (my + 1 - py) * ddy; }
    for (let k = 0; k < 64; k++) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; } if (wall(mx, my)) break; }
    const pd = side ? (my - py + (1 - sy) / 2) / ry : (mx - px + (1 - sx) / 2) / rx; zbuf[x] = pd;
    const lh = RH / pd, tp = hz - lh / 2; let wx = side ? px + pd * rx : py + pd * ry; wx -= Math.floor(wx); const tx = (wx * 64) & 63, q = (mx * 7 + my * 3) % 7, T = WL[q === 0 ? 1 : q === 3 ? 2 : 0][Math.min(7, lvO(pd) + side)];
    const y0 = Math.max(0, tp | 0), y1 = Math.min(RH, tp + lh | 0), st = 64 / lh; let ty = (y0 - tp) * st; for (let y = y0, i = y0 * RW + x; y < y1; y++, i += RW) { buf[i] = T[((ty & 63) << 6) + tx]; ty += st; }
  }
  const spr = []; for (const m of slimes) spr.push({ x: m.x, y: m.y, tex: STEX[m.type], sz: m.T.sz, hop: Math.max(0, Math.sin(m.hop)) * .25 * m.T.sz, hit: m.hitT > 0, w: 96, q: Math.sin(m.hop) < 0 ? 1 + Math.sin(m.hop) * -.16 : .94, shd: 1 });
  for (const p of pots) spr.push({ x: p.x, y: p.y, tex: POT, sz: .3, hop: .06 + Math.sin(PP.time * 4) * .05, w: 48, q: 1, shd: 1 });
  for (const b of bolts) spr.push({ bolt: 1, x: b.x, y: b.y, sz: .26, hop: .2, q: 1 });
  spr.forEach(o => o.d = (o.x - px) ** 2 + (o.y - py) ** 2); spr.sort((a, b) => b.d - a.d);
  for (const o of spr) {
    const dx = o.x - px, dy = o.y - py, tY = c * dx + s * dy; if (tY < .15) continue; const scX = RW / 2 * (1 + (c * dy - s * dx) / fov / tY), sq = o.q || 1, sw = RH / tY * o.sz * sq * 1.1 + (o.hit ? Math.sin(PP.time * 50) * 5 : 0), size = RH / tY * o.sz / sq, gy = hz + RH / tY * .5, fy = gy - size - o.hop * RH / tY, x0 = scX - sw / 2, T = o.tex && o.tex[Math.min(5, lvO(tY))];
    if (o.shd) { const ew = sw * .5, eh = ew * .28; for (let y = Math.max(0, gy - eh | 0); y < Math.min(RH, gy + eh); y++) for (let x = Math.max(0, scX - ew | 0); x < Math.min(RW, scX + ew); x++) if (zbuf[x] >= tY && ((x - scX) / ew) ** 2 + ((y - gy) / eh) ** 2 < 1) { const i = y * RW + x; buf[i] = 0xff000000 | (buf[i] >>> 1 & 0x7f7f7f); } }
    for (let x = Math.max(0, x0 | 0); x < Math.min(RW, x0 + sw); x++) { if (zbuf[x] < tY) continue; const tx = (x - x0) / sw * o.w | 0;
      for (let y = Math.max(0, fy | 0); y < Math.min(RH, fy + size); y++) { let v; if (o.bolt) { const u = ((x - x0) / sw - .5) ** 2 + ((y - fy) / size - .5) ** 2; if (u > .25) continue; v = u < .05 ? 0xffffffff : u < .12 ? 0xffffe87a : u < .18 ? 0xffff9a3a : (x + y) % 2 ? 0xffff9a3a : 0; if (!v) continue; } else { v = T[((y - fy) / size * o.w | 0) * o.w + tx]; if (!v) continue; } buf[y * RW + x] = v; } }
  }
  vx.putImageData(img, 0, 0); g.drawImage(view, 0, 0, W, H);
}
const wnA = art('sswn', 108, 150, c => { line(c, 40, 40, 82, 148, K, 20); line(c, 40, 40, 82, 148, '#8a5434', 13); line(c, 37, 42, 77, 148, '#c88a5a', 4); el(c, 80, 132, 24, 20, K); el(c, 80, 132, 21, 17, '#f8d0a8'); for (const y of [122, 132, 142]) line(c, 64, y, 84, y - 3, '#d89a78', 3); Q(c, 62, 144, 46, 8, K); line(c, 26, 46, 56, 34, K, 17); line(c, 26, 46, 56, 34, '#ffd23f', 11); line(c, 26, 43, 54, 32, '#fff4a8', 3); tri(c, [[36, 0], [54, 18], [42, 40], [24, 34], [18, 14]], K); tri(c, [[36, 5], [49, 18], [40, 36], [27, 31], [22, 15]], '#5ad8ff'); tri(c, [[36, 5], [22, 15], [32, 20]], '#e0fbff'); });
function drawWand() {
  const bx = W / 2 + 34 + Math.sin(bob) * 3, by = H - 34 + Math.abs(Math.cos(bob)) * 3 + (cd > .18 ? 4 : 0); ART.glow(bx + 1, by - 7, flash > 0 ? 26 : 13, '#8af0ff', flash > 0 ? 1 : .6); ART.put(wnA, bx + 8, by + 12, .3334);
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
  if (state === 'title') { ART.title(['SLIME SIEGE'], 20, ['#8af07a'], PP.time, 3); PP.rect(16, 54, 208, 56, 'rgba(26,32,72,.62)'); PP.text('HOLD THE COURTYARD AGAINST', W / 2, 60, { a: 'c', c: '#fff' }); PP.text('WAVES OF BOUNCING SLIMES', W / 2, 70, { a: 'c', c: '#fff' });
    PP.text('WASD OR ARROWS TO MOVE AND TURN', W / 2, 88, { a: 'c', c: '#d8e0ff' }); PP.text('SPACE OR CLICK TO ZAP', W / 2, 98, { a: 'c', c: '#d8e0ff' });
    PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 118, { a: 'c', c: '#ffd23f', sh: K }); if (best.wave) PP.text('BEST WAVE ' + best.wave + '   BEST SCORE ' + best.score, W / 2, 136, { a: 'c', c: '#ffffff', sh: K }); return; }
  /* crosshair + HUD */
  for (const [o, q] of [[.6, K], [0, '#ffffff']]) for (const [x, y, w, h] of [[-.7, -6, 1.4, 4], [-.7, 2, 1.4, 4], [-6, -.7, 4, 1.4], [2, -.7, 4, 1.4]]) PP.rect(W / 2 + x - o, H / 2 + y - o, w + o * 2, h + o * 2, q);
  ART.bar(3, 3, 66, 11, hp / 100, hp > 35 ? '#5ad06a' : '#ff5a6a'); PP.text('HP', 7, 5, { c: '#fff' });
  PP.text('WAVE ' + wave, W / 2, 4, { a: 'c', c: '#ffd23f', sh: K }); PP.text('' + score, W - 4, 4, { a: 'r', c: '#fff', sh: K }); PP.text('SLIMES ' + (slimes.length + toSpawn.length), W - 4, 14, { a: 'r', c: '#9fe0b0', sh: K });
  /* minimap */
  const mmx = 4, mmy = 18; PP.rect(mmx - 1, mmy - 1, 34, 34, K); PP.rect(mmx, mmy, 32, 32, '#3a3a78'); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === '#') { g.fillStyle = '#a894d8'; g.fillRect(mmx + x * 2, mmy + y * 2, 2, 2); }
  for (const m of slimes) ART.puff(mmx + m.x * 2, mmy + m.y * 2, 1.4, '#8af07a'); g.fillStyle = '#fff'; g.fillRect(mmx + px * 2 - 1, mmy + py * 2 - 1, 2, 2); g.fillStyle = '#ffd23f'; g.fillRect(mmx + (px + Math.cos(pa)) * 2, mmy + (py + Math.sin(pa)) * 2, 1, 1);
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  PP.drawV();
  if (state === 'pause') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); PP.text('PAUSED - PRESS P OR TAP', W / 2, 70, { a: 'c', c: '#fff' }); }
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(24, 26, 192, 110, '#24285c'); PP.rect(25, 27, 190, 28, '#8ae06a'); PP.text('SLIMED!', W / 2, 31, { a: 'c', s: 3, c: K }); PP.text('YOU HELD ' + (wave - 1) + ' WAVES', W / 2, 70, { a: 'c', c: '#fff' }); PP.text('SCORE ' + score + '   SLIMES ' + kills, W / 2, 82, { a: 'c', c: '#fff' }); PP.text('BEST WAVE ' + best.wave, W / 2, 96, { a: 'c', c: '#9fe0b0' }); PP.text('TAP TO PLAY AGAIN', W / 2, 120, { a: 'c', c: '#ffd23f' }); }
}
PP.loop(update, draw);

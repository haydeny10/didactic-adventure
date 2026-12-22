/* Paint Wars - an original Pixel Pocket 2-player paint battle */
const W = 320, H = 200;
const g = ART.start(W, H, '#24285c'), K = '#1a1a2a';
const T = 8, GW = 38, GH = 20, AX = 8, AY = 18;
const PC = [{ c: '#ff5a8a', l: '#ffb0c8', d: '#a02a5a', name: 'PINK' }, { c: '#3ac8e0', l: '#b0f0ff', d: '#1a7a9a', name: 'BLUE' }];
const BLOB = (i) => PP.sprite(['..kkkk..', '.kccccck', 'kclcccck', 'kcwkcwkk', 'kcccccck', 'kccddcck', '.kcccck.', '..kkkk..'], { k: '#1e1e2e', c: PC[i].c, l: PC[i].l, d: PC[i].d, w: '#fff' }, 1);
const IMGS = [BLOB(0), BLOB(1)];
let floor, walls, pl, items, timeLeft, state = 'menu', mode = 2, round = 0, wins = [0, 0], itemT, cpuTgt = null, splats = [], arena = 0, countdown = 0;
function makeArena(n) { walls = new Set(); const add = (x, y, w, h) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) walls.add(i + ',' + j); };
  if (n === 0) { add(8, 4, 3, 3); add(27, 4, 3, 3); add(8, 13, 3, 3); add(27, 13, 3, 3); add(17, 8, 4, 4); }
  if (n === 1) { add(12, 0, 2, 7); add(24, 13, 2, 7); add(5, 9, 6, 2); add(27, 9, 6, 2); add(18, 5, 2, 2); add(18, 13, 2, 2); }
  if (n === 2) { for (let i = 0; i < 5; i++) { add(6 + i * 6, 3 + (i % 2) * 2, 2, 5); add(6 + i * 6, 12 - (i % 2) * 2, 2, 5); } } }
function startRound() {
  makeArena(arena); floor = []; for (let y = 0; y < GH; y++) floor.push(new Array(GW).fill(-1));
  pl = [{ x: 3 * T, y: GH / 2 * T, vx: 0, vy: 0, sp: 62, boost: 0, frozen: 0, big: 0 }, { x: (GW - 4) * T, y: GH / 2 * T, vx: 0, vy: 0, sp: 62, boost: 0, frozen: 0, big: 0 }];
  PP.vbuttons(mode === 1 ? PADS.filter(b => b.k.endsWith('1')).concat(PADS.filter(b => b.k.endsWith('2')).map(b => ({ ...b, k: b.k.replace('2', '1') }))) : PADS); items = []; itemT = 2; timeLeft = 60; state = 'count'; countdown = 3; splats = []; PP.sfx('click');
}
function solid(px, py) { const tx = Math.floor(px / T), ty = Math.floor(py / T); return tx < 0 || ty < 0 || tx >= GW || ty >= GH || walls.has(tx + ',' + ty); }
function paint(i, px, py, r) { const cx = px / T, cy = py / T; let n = 0; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { if (x < 0 || y < 0 || x >= GW || y >= GH || walls.has(x + ',' + y)) continue; if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r && floor[y][x] !== i) { floor[y][x] = i; n++; } } return n; }
function counts() { const c = [0, 0]; let tot = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (walls.has(x + ',' + y)) continue; tot++; if (floor[y][x] >= 0) c[floor[y][x]]++; } return { c, tot }; }
function input(i) { let dx = 0, dy = 0;
  if (i === 0) { if (PP.down('KeyA') || (mode === 1 && PP.down('ArrowLeft')) || PP.down('L1')) dx--; if (PP.down('KeyD') || (mode === 1 && PP.down('ArrowRight')) || PP.down('R1')) dx++; if (PP.down('KeyW') || (mode === 1 && PP.down('ArrowUp')) || PP.down('U1')) dy--; if (PP.down('KeyS') || (mode === 1 && PP.down('ArrowDown')) || PP.down('D1')) dy++; }
  else { if (PP.down('ArrowLeft') || PP.down('L2')) dx--; if (PP.down('ArrowRight') || PP.down('R2')) dx++; if (PP.down('ArrowUp') || PP.down('U2')) dy--; if (PP.down('ArrowDown') || PP.down('D2')) dy++; }
  return [dx, dy]; }
function cpu(dt) { const p = pl[1]; if (!cpuTgt || Math.hypot(cpuTgt[0] - p.x, cpuTgt[1] - p.y) < 6 || PP.rnd() < dt * .4) {
    let best = null, bs = -1e9; for (let k = 0; k < 40; k++) { const x = PP.ri(0, GW - 1), y = PP.ri(0, GH - 1); if (walls.has(x + ',' + y)) continue; let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = floor[y + j] && floor[y + j][x + i]; if (v === undefined) continue; s += v === 1 ? -1 : v === 0 ? 1.6 : 1; }
      for (const it of items) if (Math.hypot(it.x - x * T, it.y - y * T) < 20) s += 12; s -= Math.hypot(x * T - p.x, y * T - p.y) / 14; if (s > bs) { bs = s; best = [x * T + 4, y * T + 4]; } } cpuTgt = best; }
  if (!cpuTgt) return [0, 0]; const dx = cpuTgt[0] - p.x, dy = cpuTgt[1] - p.y; let mx = Math.abs(dx) > 3 ? Math.sign(dx) : 0, my = Math.abs(dy) > 3 ? Math.sign(dy) : 0;
  if (p.stuck > .3) { cpuTgt = null; p.stuck = 0; } return [mx, my]; }
const ITYPES = ['bomb', 'boots', 'freeze', 'big'];
const MUS_G = PP.genSong('paint-wars', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.tapped(60, 80, 90, 34) || PP.hit('Digit1')) { mode = 1; wins = [0, 0]; round = 0; arena = 0; startRound(); } if (PP.tapped(170, 80, 90, 34) || PP.hit('Digit2')) { mode = 2; wins = [0, 0]; round = 0; arena = 0; startRound(); } return; }
  if (state === 'roundEnd') { if (PP.tapped(120, 140, 80, 16) || PP.hit('Space', 'Enter')) { if (wins[0] >= 2 || wins[1] >= 2) { state = 'menu'; return; } round++; arena = round % 3; startRound(); } return; }
  if (PP.tapped(W - 30, 2, 28, 12)) { state = 'menu'; return; }
  if (state === 'count') { countdown -= dt; if (Math.ceil(countdown) !== Math.ceil(countdown + dt)) PP.sfx(countdown <= 0 ? 'power' : 'tick'); if (countdown <= 0) state = 'play'; return; }
  timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; const { c } = counts(); const w = c[0] === c[1] ? -1 : c[0] > c[1] ? 0 : 1; if (w >= 0) wins[w]++; lastWin = w; state = 'roundEnd'; PP.sfx('win'); return; }
  itemT -= dt; if (itemT <= 0 && items.length < 3) { itemT = PP.rnd(3, 5); let x, y, k = 0; do { x = PP.ri(1, GW - 2); y = PP.ri(1, GH - 2); k++; } while (walls.has(x + ',' + y) && k < 50); items.push({ x: x * T + 4, y: y * T + 4, k: PP.pick(ITYPES), t: 0 }); }
  items.forEach(it => it.t += dt);
  pl.forEach((p, i) => { if (p.frozen > 0) { p.frozen -= dt; return; } p.boost -= dt; p.big -= dt; const [dx, dy] = (i === 1 && mode === 1) ? cpu(dt) : input(i); const L = Math.hypot(dx, dy) || 1; const sp = p.sp * (p.boost > 0 ? 1.6 : 1) * (i === 1 && mode === 1 ? .92 : 1);
    const ox = p.x, oy = p.y; const nx = p.x + dx / L * sp * dt, ny = p.y + dy / L * sp * dt; const r = 3;
    if (!solid(nx - r, p.y - r) && !solid(nx + r, p.y - r) && !solid(nx - r, p.y + r) && !solid(nx + r, p.y + r)) p.x = nx;
    if (!solid(p.x - r, ny - r) && !solid(p.x + r, ny - r) && !solid(p.x - r, ny + r) && !solid(p.x + r, ny + r)) p.y = ny;
    p.stuck = (dx || dy) && Math.hypot(p.x - ox, p.y - oy) < .1 ? (p.stuck || 0) + dt : 0; p.moving = dx || dy;
    paint(i, p.x, p.y, p.big > 0 ? 2.6 : 1.4);
    for (const it of items) if (!it.got && Math.hypot(it.x - p.x, it.y - p.y) < 8) { it.got = true; PP.sfx('power');
      if (it.k === 'bomb') { paint(i, it.x, it.y, 6); splats.push({ x: it.x, y: it.y, t: .4, c: PC[i].c }); PP.shake(4); PP.sfx('boom'); }
      if (it.k === 'boots') p.boost = 5; if (it.k === 'big') p.big = 5;
      if (it.k === 'freeze') { pl[1 - i].frozen = 2.5; PP.floatText('FROZEN!', pl[1 - i].x + AX, pl[1 - i].y + AY - 8, '#b0f0ff'); } } });
  items = items.filter(it => !it.got);
  /* bump */ const d = Math.hypot(pl[0].x - pl[1].x, pl[0].y - pl[1].y); if (d < 7 && d > 0) { const ux = (pl[0].x - pl[1].x) / d, uy = (pl[0].y - pl[1].y) / d; [0, 1].forEach(i => { const s = i ? -1 : 1, p = pl[i]; const nx = p.x + ux * s * 2, ny = p.y + uy * s * 2; if (!solid(nx, ny)) { p.x = nx; p.y = ny; } }); }
  splats.forEach(s => s.t -= dt); splats = splats.filter(s => s.t > 0);
}
let lastWin = -1;
const { R: Q, el, oe, tri, line, art } = EDU;
/* the painters at double size: a jelly blob with a beret and a roller */
const blobA = (i, v) => art('pwb' + i + v, 44, 44, c => { const { c: f, l, d } = PC[i], y = v === 'b' ? 1 : 0; el(c, 21, 25 + y, 15, 14, K); Q(c, 6, 27, 31, 12, K); el(c, 21, 25 + y, 13, 12, f); Q(c, 8, 27, 27, 9, f); for (let k = 0; k < 4; k++) { el(c, 10 + k * 7, 37, 3, 3, K); el(c, 10 + k * 7, 36, 3, 2, d); } el(c, 21, 33, 11, 3, d); el(c, 14, 18 + y, 5, 4, l); [15, 27].forEach(x => { el(c, x, 25 + y, 4, v === 'z' ? 1 : 5, '#ffffff'); if (v !== 'z') { el(c, x + 1, 26 + y, 2, 3, K); Q(c, x, 24 + y, 1, 1, '#ffffff'); } }); if (v === 'z') line(c, 18, 33, 25, 33, K, 2); else { el(c, 21, 32 + y, 3, 2, K); el(c, 21, 33 + y, 1, 1, '#ff8a9a'); } el(c, 19, 10 + y, 13, 5, K); el(c, 19, 9 + y, 12, 4, i ? '#ff8a3a' : '#7a4ad0'); el(c, 14, 7 + y, 5, 1, i ? '#ffc88a' : '#b490ff'); Q(c, 21, 3 + y, 2, 4, K); /* roller */ line(c, 34, 32, 39, 22, K, 4); line(c, 34, 32, 39, 22, '#c89058', 2); Q(c, 32, 10, 12, 12, K); Q(c, 33, 11, 10, 9, l); Q(c, 33, 15, 10, 5, f); });
/* paint on the floor lives on its own picture; only tiles that changed are redrawn */
let pc = null, was = null, wasF = null; const PT = T * 3;
function paintFloor() { if (!pc) { pc = document.createElement('canvas'); pc.width = GW * PT; pc.height = GH * PT; } const c = pc.getContext('2d'); if (wasF !== floor) { wasF = floor; was = floor.map(r => r.map(() => -1)); c.clearRect(0, 0, pc.width, pc.height); }
  const dirty = new Set(); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (was[y][x] !== floor[y][x]) { was[y][x] = floor[y][x]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (x + i >= 0 && y + j >= 0 && x + i < GW && y + j < GH) dirty.add((y + j) * GW + x + i); }
  const at = (x, y) => y < 0 || y >= GH || x < 0 || x >= GW ? -1 : floor[y][x]; dirty.forEach(n => { const x = n % GW, y = (n - x) / GW, v = floor[y][x], X = x * PT, Y = y * PT; c.clearRect(X, Y, PT, PT); if (v < 0) return; const p = PC[v], u = at(x, y - 1) === v, b = at(x, y + 1) === v, l = at(x - 1, y) === v, r = at(x + 1, y) === v, z = 7; c.fillStyle = p.c; c.beginPath(); c.roundRect(X, Y, PT, PT, [u || l ? 0 : z, u || r ? 0 : z, b || r ? 0 : z, b || l ? 0 : z]); c.fill();
    if (!b) Q(c, X + (l ? 0 : 5), Y + PT - 4, PT - (l ? 0 : 5) - (r ? 0 : 5), 4, p.d); if (!r) Q(c, X + PT - 2, Y + (u ? 0 : 6), 2, PT - (u ? 0 : 6) - (b ? 0 : 6), ART.mix(p.c, p.d, .6)); if (!u) Q(c, X + (l ? 0 : 5), Y + 1, PT - (l ? 0 : 5) - (r ? 0 : 5), 3, p.l); const h = (x * 7 + y * 13) % 17; if (h === 3) { el(c, X + 9, Y + 10, 4, 2, p.l); Q(c, X + 16, Y + 12, 2, 2, p.l); } else if (h === 9) el(c, X + 14, Y + 15, 5, 3, ART.mix(p.c, p.d, .3)); else if (h === 13) Q(c, X + 6, Y + 8, 8, 2, ART.mix(p.c, p.l, .6)); }); g.drawImage(pc, AX, AY, GW * T, GH * T); }
function room() { ART.bg('pwr' + arena, c => { Q(c, 0, 0, W, H, '#24285c'); for (let y = 0; y < H; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) Q(c, x, y, 10, 10, '#2a3068'); const r = ART.rnd(arena * 9 + 4); for (let k = 0; k < 40; k++) { const e = r() < .5 ? r() * 14 : H - r() * 18; el(c, r() * W, e, 1 + r() * 3, 1 + r() * 2, PC[k % 2].d); } const X = AX - 5, Y = AY - 5, w = GW * T + 10, h = GH * T + 10; Q(c, X + 2, Y + 3, w, h, '#141840'); Q(c, X, Y, w, h, K); Q(c, X + 1, Y + 1, w - 2, h - 2, '#c89058'); Q(c, X + 1, Y + 1, w - 2, 1, '#f4c890'); Q(c, AX - 1, AY - 1, GW * T + 2, GH * T + 2, K);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = AX + x * T, py = AY + y * T, e = (Math.floor(x / 2) + Math.floor(y / 2)) % 2; Q(c, px, py, T, T, e ? '#e4e8f4' : '#f8faff'); if (x % 2 === 0) Q(c, px, py, 1, T, '#d0d6e8'); if (y % 2 === 0) Q(c, px, py, T, 1, '#d0d6e8'); }
    const has = (x, y) => walls.has(x + ',' + y); walls.forEach(s => { const [x, y] = s.split(',').map(Number), px = AX + x * T, py = AY + y * T; Q(c, px + 2, py + 3, T, T, '#a8b0cc'); }); walls.forEach(s => { const [x, y] = s.split(',').map(Number), px = AX + x * T, py = AY + y * T, u = has(x, y - 1), b = has(x, y + 1), l = has(x - 1, y), q = has(x + 1, y); Q(c, px, py, T, T, '#6a74b0'); Q(c, px, py, T, 1, u ? '#7680bc' : '#c4ccf4'); if ((x + y) % 2) Q(c, px + 2, py + 2, 4, 4, '#7680bc'); if (!b) { Q(c, px, py + T - 4, T, 4, '#444c84'); Q(c, px, py + T - 1, T, 1, K); } if (!u) Q(c, px, py, T, 1, '#dce2ff'); if (!l) Q(c, px, py, 1, T, K); if (!q) Q(c, px + T - 1, py, 1, T, K); }); }); }
function drawItem(it) { const x = AX + it.x, y = AY + it.y + Math.sin(it.t * 5) * 1.5 - 2, G = { bomb: '#ffd23f', boots: '#ffb02a', freeze: '#8ae8ff', big: '#7af08a' }[it.k]; ART.shade(x, y + 8, 6, 1.6, .25); ART.glow(x, y, 13, G, .55); ART.put(art('pwi' + it.k, 32, 32, c => { el(c, 16, 16, 15, 15, K); el(c, 16, 16, 13, 13, G); el(c, 15, 14, 11, 10, ART.mix(G, '#ffffff', .55));
  if (it.k === 'bomb') { oe(c, 15, 18, 7, 7, '#3a3a60'); el(c, 12, 15, 2, 2, '#c4c8f0'); line(c, 19, 12, 23, 7, K, 3); line(c, 19, 12, 23, 7, '#c89058'); el(c, 24, 6, 2, 2, '#ff5a3a'); el(c, 13, 20, 2, 2, '#ff5a8a'); el(c, 18, 20, 2, 2, '#3ac8e0'); } if (it.k === 'boots') { tri(c, [[10, 7], [17, 7], [17, 16], [25, 19], [25, 24], [10, 24]], K); tri(c, [[12, 9], [15, 9], [15, 17], [23, 20], [23, 21], [12, 21]], '#f0483e'); Q(c, 12, 22, 11, 1, '#fff'); [10, 14].forEach(q => line(c, 4, q, 8, q, '#ffffff')); } if (it.k === 'freeze') for (let k = 0; k < 3; k++) { const a = k * 1.047 + .52; line(c, 16 - Math.cos(a) * 9, 16 - Math.sin(a) * 9, 16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, '#2f7ad8', 3); line(c, 16 - Math.cos(a) * 9, 16 - Math.sin(a) * 9, 16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, '#ffffff'); } if (it.k === 'big') { Q(c, 13, 7, 7, 19, K); Q(c, 7, 13, 19, 7, K); Q(c, 14, 8, 5, 17, '#1f9a42'); Q(c, 8, 14, 17, 5, '#1f9a42'); } }), x, y, .42); }
function draw() { PP.pad((state === 'play' || state === 'count') && mode === 1 && {});
  ART.pace();
  if (state === 'menu') { ART.bg('pwmenu', c => { Q(c, 0, 0, W, H, '#fbf6ea'); for (let y = 0; y < H; y += 16) for (let x = (y / 16 % 2) * 16; x < W; x += 32) Q(c, x, y, 16, 16, '#f2ecdc'); const r = ART.rnd(12), sp = (x, y, z, p) => { el(c, x, y + 2, z, z * .8, p.d); el(c, x, y, z, z * .8, p.c); for (let k = 0; k < 11; k++) { const a = k * .571 + x, d = z * (1.1 + r() * .7), q = 1.5 + r() * z * .16; el(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, q, q, p.c); } el(c, x - z * .35, y - z * .35, z * .3, z * .16, p.l); }; [[20, 30, 34], [60, 170, 40], [10, 110, 24], [120, 196, 22], [92, 40, 14]].forEach(p => sp(...p, PC[0])); [[300, 36, 34], [262, 176, 38], [312, 112, 24], [200, 194, 20], [232, 44, 14]].forEach(p => sp(...p, PC[1])); });
    ART.title(['PAINT WARS'], 12, ['#ff7aa8'], PP.time, 3.8); const bb = Math.abs(Math.sin(PP.time * 4)) * 4; ART.put(blobA(0, 'a'), 128, 62 - bb, .75); ART.put(blobA(1, 'a'), 192, 58 + bb, .75, { flip: true });
    [[60, 0, '1 PLAYER', 'VS CPU'], [170, 1, '2 PLAYERS', 'ONE DEVICE']].forEach(([x, i, a, b]) => { PP.rect(x + 2, 84, 90, 34, 'rgba(30,30,80,.3)'); PP.box(x, 80, 90, 34, PC[i].c, K, '#ffffffa0'); PP.rect(x + 1, 81, 88, 14, 'rgba(255,255,255,.18)'); PP.text(a, x + 45, 87, { a: 'c', c: '#fff', sh: K }); PP.text(b, x + 45, 100, { a: 'c', c: K }); }); PP.rect(48, 126, 224, 42, 'rgba(36,40,92,.88)');
    PP.text('PINK  WASD     BLUE  ARROWS', W / 2, 130, { a: 'c', c: '#fff' }); PP.text('PAINT THE MOST FLOOR IN 60 SECONDS', W / 2, 144, { a: 'c', c: '#ffd23f' }); PP.text('BEST OF 3 ROUNDS', W / 2, 156, { a: 'c', c: '#c8d0ff' }); return; }
  /* arena */
  room(); paintFloor();
  for (const s of splats) { const q = 1 - s.t / .4; g.globalAlpha = 1 - q; g.lineWidth = 7 * (1 - q) + 1; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(AX + s.x, AY + s.y, q * 52, 0, 7); g.stroke(); for (let k = 0; k < 10; k++) { const a = k * .628; el(g, AX + s.x + Math.cos(a) * q * 58, AY + s.y + Math.sin(a) * q * 58, 3 * (1 - q) + 1, 3 * (1 - q) + 1, s.c); } g.globalAlpha = 1; g.lineWidth = 1; }
  items.forEach(drawItem);
  [...pl.keys()].sort((a, b) => pl[a].y - pl[b].y).forEach(i => { const p = pl[i], sc = p.big > 0 ? .72 : .48, X = AX + p.x, Y = AY + p.y, fr = p.frozen > 0, sq = p.moving && !fr ? Math.sin(PP.time * 18) * .1 : Math.sin(PP.time * 3 + i) * .03; if (p.ox !== undefined && Math.abs(p.x - p.ox) > .05) p.fl = p.x < p.ox; else if (p.fl === undefined) p.fl = i === 1; p.ox = p.x; ART.shade(X, Y + 5, 17 * sc, 4 * sc, .28); if (p.boost > 0) ART.glow(X, Y, 14, '#ffd23f', .5); ART.put(blobA(i, fr ? 'z' : 'a'), X, Y - 22 * sc + 7.4, sc, { flip: p.fl, sx: 1 + sq, sy: 1 - sq });
    if (fr) { const z = sc * 40; g.globalAlpha = .62; PP.rect(X - z / 2, Y - z + 8, z, z, '#a4ecff'); g.globalAlpha = 1; PP.rect(X - z / 2, Y - z + 8, z, .8, '#ffffff'); PP.rect(X - z / 2, Y - z + 8, .8, z, '#ffffff'); PP.rect(X - z / 2 + 3, Y - z + 11, 2, z * .4, '#ffffff'); PP.rect(X + z / 2 - .8, Y - z + 8, .8, z, '#4aa8e0'); PP.rect(X - z / 2, Y + 7.2, z, .8, '#4aa8e0'); } if (p.boost > 0 && p.moving) PP.burst(X, Y + 3, 1, [PC[i].l], 10, .2, 0); else if (p.moving && !fr && Math.random() < .25) PP.parts.push({ x: X, y: Y + 3, vx: PP.rnd(-20, 20), vy: PP.rnd(-26, -6), t: .3, c: PC[i].c, g: 120, sz: 1.5 }); });
  PP.drawParts();
  /* hud */
  const { c, tot } = counts(); const a = c[0] / tot, b = c[1] / tot;
  PP.rect(70, 2, 180, 10, K); PP.rect(71, 3, 178, 8, '#f0f2fc'); PP.rect(71, 3, 178 * a, 8, PC[0].c); PP.rect(71, 3, 178 * a, 2.4, PC[0].l); PP.rect(249 - 178 * b, 3, 178 * b, 8, PC[1].c); PP.rect(249 - 178 * b, 3, 178 * b, 2.4, PC[1].l); el(g, W / 2, 7, 9.6, 7.4, K); el(g, W / 2, 7, 8.6, 6.4, timeLeft < 10 && Math.floor(timeLeft * 3) % 2 ? '#e8384a' : '#24285c');
  PP.text(Math.round(a * 100) + '%', 66, 4, { a: 'r', c: PC[0].c }); PP.text(Math.round(b * 100) + '%', 254, 4, { c: PC[1].c });
  PP.text('' + Math.ceil(timeLeft), W / 2, 4, { a: 'c', c: timeLeft < 10 ? '#ff8f8f' : '#fff', sh: '#1e1e2e' });
  for (let i = 0; i < 2; i++) { ART.star(8 + i * 11, 7, wins[0] > i, .38); ART.star(W - 42 + i * 8, 7, wins[1] > i, .3); }
  PP.button('X', W - 30, 2, 28, 12);
  if (PP.isTouch && state === 'play') drawPads();
  if (state === 'count') { const q = 1 + (countdown % 1) * .6; PP.text(countdown > 0 ? '' + Math.ceil(countdown) : 'GO!', W / 2, 98 - 14 * q, { a: 'c', s: 5 * q, c: '#ffd23f', sh: K }); }
  if (state === 'roundEnd') { PP.rect(0, 0, W, H, 'rgba(20,24,70,.55)'); const over = wins[0] >= 2 || wins[1] >= 2; ART.panel(66, 46, 188, 118); PP.rect(68, 48, 184, 22, lastWin < 0 ? '#ffd23f' : PC[lastWin].c);
    PP.text(lastWin < 0 ? 'A DRAW!' : PC[lastWin].name + (over ? ' WINS THE MATCH!' : ' WINS THE ROUND!'), W / 2, 55, { a: 'c', c: lastWin < 0 ? K : '#fff', sh: lastWin < 0 ? null : K });
    if (lastWin >= 0) { ART.glow(W / 2, 90, 26, '#ffe08a', .7); ART.put(blobA(lastWin, 'a'), W / 2, 90 - Math.abs(Math.sin(PP.time * 5)) * 4, .7); }
    PP.text(Math.round(a * 100) + '%  VS  ' + Math.round(b * 100) + '%', W / 2, 112, { a: 'c', c: K }); PP.text('ROUNDS ' + wins[0] + ' - ' + wins[1], W / 2, 125, { a: 'c', c: '#a86a00' }); PP.button(over ? 'MENU' : 'NEXT', 120, 140, 80, 16, { fill: '#8ae06a' }); }
}
/* touch pads: P1 on left edge, P2 on right edge (2P) or none for CPU */
const PADS = []; function pad(n, cx, cy) { PADS.push({ k: 'U' + n, x: cx - 9, y: cy - 27, w: 18, h: 18, label: '' }, { k: 'D' + n, x: cx - 9, y: cy + 9, w: 18, h: 18, label: '' }, { k: 'L' + n, x: cx - 27, y: cy - 9, w: 18, h: 18, label: '<' }, { k: 'R' + n, x: cx + 9, y: cy - 9, w: 18, h: 18, label: '>' }); }
pad(1, 34, 160); pad(2, W - 34, 160);
function drawPads() { PP.drawV(); g.fillStyle = '#222'; for (const b of PADS) { if (mode === 1 && b.k.endsWith('2')) continue; const cx = b.x + 9, cy = b.y + 9; if (b.k[0] === 'U') for (let i = 0; i < 4; i++) g.fillRect(cx - i, cy - 2 + i, i * 2 + 1, 1); if (b.k[0] === 'D') for (let i = 0; i < 4; i++) g.fillRect(cx - i, cy + 2 - i, i * 2 + 1, 1); } }
PP.loop(update, draw);

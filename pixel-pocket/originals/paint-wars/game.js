/* Paint Wars - an original Pixel Pocket 2-player paint battle */
const W = 320, H = 200;
PP.screen(W, H, '#2a2a3a');
const g = PP.x;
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
function drawItem(it) { const x = AX + it.x, y = AY + it.y + Math.sin(it.t * 5) * 1.5; g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
  if (it.k === 'bomb') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#ff5a8a'; g.fillRect(x - 3, y - 1, 2, 2); g.fillStyle = '#3ac8e0'; g.fillRect(x + 1, y, 2, 2); g.fillStyle = '#ffd23f'; g.fillRect(x - 1, y - 3, 2, 2); }
  if (it.k === 'boots') { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#1e1e2e'; g.fillRect(x - 2, y - 3, 2, 4); g.fillRect(x - 2, y, 4, 2); }
  if (it.k === 'freeze') { g.fillStyle = '#b0f0ff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - .5, y - 3, 1, 6); g.fillRect(x - 3, y - .5, 6, 1); }
  if (it.k === 'big') { g.fillStyle = '#9fffb0'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#1e1e2e'; g.fillRect(x - 2, y - .5, 4, 1); g.fillRect(x - .5, y - 2, 1, 4); } }
function draw() { PP.pad((state === 'play' || state === 'count') && mode === 1 && {});
  g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, W, H);
  if (state === 'menu') { for (let i = 0; i < 80; i++) { g.fillStyle = PC[i % 2].c + '55'; g.beginPath(); g.arc((i * 61) % W, (i * 43) % H, 3 + i % 5, 0, 7); g.fill(); }
    PP.text('PAINT WARS', W / 2, 18, { a: 'c', s: 3, c: '#fff', sh: '#ff5a8a' }); g.drawImage(IMGS[0], 120, 54, 16, 16); g.drawImage(IMGS[1], 184, 54, 16, 16);
    PP.box(60, 80, 90, 34, '#ff5a8a', '#1e1e2e'); PP.text('1 PLAYER', 105, 88, { a: 'c', c: '#fff', sh: '#1e1e2e' }); PP.text('VS CPU', 105, 100, { a: 'c', c: '#1e1e2e' });
    PP.box(170, 80, 90, 34, '#3ac8e0', '#1e1e2e'); PP.text('2 PLAYERS', 215, 88, { a: 'c', c: '#fff', sh: '#1e1e2e' }); PP.text('ONE DEVICE', 215, 100, { a: 'c', c: '#1e1e2e' });
    PP.text('PINK: WASD   BLUE: ARROWS', W / 2, 130, { a: 'c', c: '#fff' }); PP.text('PAINT THE MOST FLOOR IN 60 SECONDS', W / 2, 144, { a: 'c', c: '#ffd23f' }); PP.text('BEST OF 3 ROUNDS', W / 2, 156, { a: 'c', c: '#ffffffaa' }); return; }
  /* arena */
  PP.box(AX - 3, AY - 3, GW * T + 6, GH * T + 6, '#1e1e2e', '#000');
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = AX + x * T, py = AY + y * T; if (walls.has(x + ',' + y)) { g.fillStyle = '#5a5a7a'; g.fillRect(px, py, T, T); g.fillStyle = '#7a7a9a'; g.fillRect(px, py, T, 2); continue; }
    const v = floor[y][x]; g.fillStyle = v < 0 ? ((x + y) % 2 ? '#e8e4dc' : '#f4f0e8') : ((x + y) % 2 ? PC[v].c : PC[v].d === '#a02a5a' ? '#ff6a96' : '#4ad0e8'); g.fillRect(px, py, T, T); }
  for (const s of splats) { g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(AX + s.x, AY + s.y, (1 - s.t / .4) * 50, 0, 7); g.fill(); }
  items.forEach(drawItem);
  pl.forEach((p, i) => { const sc = p.big > 0 ? 2 : 1.25, sq = p.moving ? Math.sin(PP.time * 20) * .1 : 0; const w = 8 * sc * (1 + sq), h = 8 * sc * (1 - sq);
    g.fillStyle = '#00000033'; g.fillRect(AX + p.x - w / 2, AY + p.y + h / 2 - 2, w, 2); g.drawImage(IMGS[i], AX + p.x - w / 2, AY + p.y - h / 2 - 1, w, h);
    if (p.frozen > 0) { g.fillStyle = '#b0f0ffaa'; g.fillRect(AX + p.x - 6, AY + p.y - 7, 12, 12); } if (p.boost > 0 && p.moving) PP.burst(AX + p.x, AY + p.y + 3, 1, [PC[i].l], 10, .2, 0); });
  PP.drawParts();
  /* hud */
  const { c, tot } = counts(); const a = c[0] / tot, b = c[1] / tot;
  PP.rect(70, 4, 180, 8, '#1e1e2e'); PP.rect(71, 5, 178 * a, 6, PC[0].c); PP.rect(249 - 178 * b, 5, 178 * b, 6, PC[1].c);
  PP.text(Math.round(a * 100) + '%', 66, 4, { a: 'r', c: PC[0].c }); PP.text(Math.round(b * 100) + '%', 254, 4, { c: PC[1].c });
  PP.text('' + Math.ceil(timeLeft), W / 2, 4, { a: 'c', c: timeLeft < 10 ? '#ff8f8f' : '#fff', sh: '#1e1e2e' });
  for (let i = 0; i < 2; i++) { PP.rect(4 + i * 6, 6, 4, 4, wins[0] > i ? '#ffd23f' : '#4a4a5a'); PP.rect(W - 44 + i * 6, 6, 4, 4, wins[1] > i ? '#ffd23f' : '#4a4a5a'); }
  PP.button('X', W - 30, 2, 28, 12);
  if (PP.isTouch && state === 'play') drawPads();
  if (state === 'count') { PP.box(W / 2 - 30, 80, 60, 40, '#1e1e2ecc', '#ffd23f'); PP.text(countdown > 0 ? '' + Math.ceil(countdown) : 'GO!', W / 2, 92, { a: 'c', s: 2, c: '#ffd23f' }); }
  if (state === 'roundEnd') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); const over = wins[0] >= 2 || wins[1] >= 2; PP.box(70, 50, 180, 112, '#2a2a3a', '#ffd23f');
    PP.text(lastWin < 0 ? 'A DRAW!' : PC[lastWin].name + (over ? ' WINS THE MATCH!' : ' WINS THE ROUND!'), W / 2, 62, { a: 'c', c: lastWin < 0 ? '#fff' : PC[lastWin].c });
    if (lastWin >= 0) g.drawImage(IMGS[lastWin], W / 2 - 12, 78, 24, 24);
    PP.text(Math.round(a * 100) + '%  VS  ' + Math.round(b * 100) + '%', W / 2, 110, { a: 'c', c: '#fff' }); PP.text('ROUNDS ' + wins[0] + ' - ' + wins[1], W / 2, 124, { a: 'c', c: '#ffd23f' }); PP.button(over ? 'MENU' : 'NEXT', 120, 140, 80, 16); }
}
/* touch pads: P1 on left edge, P2 on right edge (2P) or none for CPU */
const PADS = []; function pad(n, cx, cy) { PADS.push({ k: 'U' + n, x: cx - 9, y: cy - 27, w: 18, h: 18, label: '' }, { k: 'D' + n, x: cx - 9, y: cy + 9, w: 18, h: 18, label: '' }, { k: 'L' + n, x: cx - 27, y: cy - 9, w: 18, h: 18, label: '<' }, { k: 'R' + n, x: cx + 9, y: cy - 9, w: 18, h: 18, label: '>' }); }
pad(1, 34, 160); pad(2, W - 34, 160);
function drawPads() { PP.drawV(); g.fillStyle = '#222'; for (const b of PADS) { if (mode === 1 && b.k.endsWith('2')) continue; const cx = b.x + 9, cy = b.y + 9; if (b.k[0] === 'U') for (let i = 0; i < 4; i++) g.fillRect(cx - i, cy - 2 + i, i * 2 + 1, 1); if (b.k[0] === 'D') for (let i = 0; i < 4; i++) g.fillRect(cx - i, cy + 2 - i, i * 2 + 1, 1); } }
PP.loop(update, draw);

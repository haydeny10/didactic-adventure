/* Pinball Pocket - an original Pixel Pocket pinball game */
const W = 320, H = 200;
PP.screen(W, H, '#1a1a3a'); PP.wide = 'in';
const g = PP.x;
const TX = 90, TY = 4, BR = 3;
const TABLES = [
  { name: 'STAR STATION', bg: '#101838', bg2: '#18244a', wall: '#8ab0ff', acc: '#ffd23f', bump: [[45, 58, '#ff5a8a'], [95, 58, '#3ac8e0'], [70, 84, '#ffd23f']], targets: [[6, 92], [6, 104], [6, 116]], lanes: [44, 64, 84], extra: 'stars' },
  { name: 'CANDY CASTLE', bg: '#3a1838', bg2: '#4a2048', wall: '#ffb0d8', acc: '#9fffb0', bump: [[40, 70, '#ff8a3a'], [70, 50, '#ff5a8a'], [100, 70, '#b06ae0'], [70, 92, '#5ad06a']], targets: [[116, 92], [116, 104], [116, 116]], lanes: [40, 60, 80, 100], extra: 'candy' },
];
let T, walls, ball, fl, score, balls, mult, laneLit, tgtUp, bumpGlow, plunger, best, state = 'menu', tableI = 0, saveT = 0, msg = '', msgT = 0, lastBump = 0, gate;
let save = PP.load('pinball-pocket', { best: [0, 0] });
function seg(ax, ay, bx, by, o = {}) { return { ax, ay, bx, by, ...o }; }
function build() {
  walls = [];
  const outer = [[0, 160], [0, 34], [4, 20], [12, 9], [24, 3], [40, 0], [100, 0], [116, 3], [128, 9], [136, 18], [140, 32], [140, 196]];
  for (let i = 0; i < outer.length - 1; i++) walls.push(seg(...outer[i], ...outer[i + 1]));
  walls.push(seg(128, 44, 128, 196)); /* lane wall */
  gate = seg(128, 44, 138, 34, { oneway: 1 });
  walls.push(seg(0, 160, 30, 178), seg(128, 160, 98, 178)); /* inlanes to flippers */
  walls.push(seg(10, 140, 10, 156), seg(10, 156, 26, 166), seg(118, 140, 118, 156), seg(118, 156, 102, 166)); /* inlane guides */
  walls.push(seg(18, 130, 30, 152, { kick: 150, sling: 'L' }), seg(18, 130, 18, 146), seg(18, 146, 30, 152), seg(110, 130, 98, 152, { kick: 150, sling: 'R' }), seg(110, 130, 110, 146), seg(110, 146, 98, 152));
  T.lanes.forEach((x, i) => { if (i < T.lanes.length - 1) walls.push(seg((x + T.lanes[i + 1]) / 2, 12, (x + T.lanes[i + 1]) / 2, 22)); });
  if (T.extra === 'candy') walls.push(seg(30, 104, 44, 112), seg(110, 104, 96, 112)); else walls.push(seg(40, 108, 52, 116), seg(100, 108, 88, 116));
  fl = [{ px: 33, py: 180, dir: 1, a: .5, w: 0, rest: .5, up: -.42, L: 22, on: false }, { px: 95, py: 180, dir: -1, a: .5, w: 0, rest: .5, up: -.42, L: 22, on: false }];
}
function start(i) { tableI = i; T = TABLES[i]; build(); score = 0; balls = 3; mult = 1; laneLit = T.lanes.map(() => false); tgtUp = T.targets.map(() => true); bumpGlow = T.bump.map(() => 0); best = save.best[i]; newBall(); state = 'play'; PP.sfx('click'); }
function newBall() { ball = { x: 134, y: 186, vx: 0, vy: 0, lane: true }; plunger = 0; }
function flipEnds(f) { const ang = f.dir > 0 ? f.a : Math.PI - f.a; return [f.px, f.py, f.px + Math.cos(ang) * f.L, f.py + Math.sin(ang) * f.L]; }
function collideSeg(ax, ay, bx, by, rad, rest, kick, sx, sy) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let t = ((ball.x - ax) * dx + (ball.y - ay) * dy) / L2; t = PP.clamp(t, 0, 1); const px = ax + dx * t, py = ay + dy * t; let nx = ball.x - px, ny = ball.y - py; const d = Math.hypot(nx, ny);
  if (d >= rad || d === 0) return false; nx /= d; ny /= d; ball.x = px + nx * rad; ball.y = py + ny * rad; let rvx = ball.vx - (sx || 0), rvy = ball.vy - (sy || 0); const vn = rvx * nx + rvy * ny; if (vn < 0) { rvx -= (1 + rest) * vn * nx; rvy -= (1 + rest) * vn * ny; ball.vx = rvx + (sx || 0); ball.vy = rvy + (sy || 0); if (kick) { ball.vx += nx * kick; ball.vy += ny * kick; } return true; } return false; }
function addScore(n) { score += n * mult; }
function step(dt) {
  /* flippers */ for (const f of fl) { const target = f.on ? f.up : f.rest, old = f.a; const sp = 22; if (f.a > target) f.a = Math.max(target, f.a - sp * dt); else f.a = Math.min(target, f.a + sp * .6 * dt); f.w = (f.a - old) / dt; }
  if (ball.lane && ball.y >= 186 && ball.vy >= 0) { ball.y = 186; ball.vy = 0; ball.x = 134; }
  ball.vy += 250 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  const sp = Math.hypot(ball.vx, ball.vy); if (sp > 520) { ball.vx *= 520 / sp; ball.vy *= 520 / sp; }
  for (const w of walls) if (collideSeg(w.ax, w.ay, w.bx, w.by, BR, w.kick ? .5 : .45, w.kick)) { if (w.kick) { addScore(10); PP.sfx('tick'); slingGlow[w.sling] = .15; } }
  if (ball.vy > 0 || ball.x < 128) if (collideSeg(gate.ax, gate.ay, gate.bx, gate.by, BR, .3)) {}
  if (ball.lane && ball.y < 40) ball.lane = false;
  T.bump.forEach((b, i) => { const dx = ball.x - b[0], dy = ball.y - b[1], d = Math.hypot(dx, dy), R = 8 + BR; if (d < R) { const nx = dx / d, ny = dy / d; ball.x = b[0] + nx * R; ball.y = b[1] + ny * R; const vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny; } ball.vx += nx * 140; ball.vy += ny * 140; bumpGlow[i] = .2; addScore(100); if (PP.time - lastBump > .05) PP.sfx('pop'); lastBump = PP.time; } });
  T.targets.forEach((t, i) => { if (!tgtUp[i]) return; const isL = t[0] < 60; const x = isL ? t[0] + 3 : t[0] + 7; if (collideSeg(x, t[1] - 4, x, t[1] + 4, BR + 1, .5)) { tgtUp[i] = false; addScore(250); PP.sfx('hit'); if (tgtUp.every(v => !v)) { addScore(2000); msg = 'TARGETS DOWN! +2000'; msgT = 1.6; PP.sfx('power'); setTimeout(() => { tgtUp = T.targets.map(() => true); }, 1500); } } });
  T.lanes.forEach((x, i) => { if (Math.abs(ball.x - x) < 5 && ball.y > 12 && ball.y < 22 && ball.vy > 0 && !laneLit[i]) { laneLit[i] = true; addScore(150); PP.sfx('coin'); if (laneLit.every(v => v)) { mult = Math.min(6, mult + 1); laneLit = laneLit.map(() => false); msg = 'MULTIPLIER x' + mult + '!'; msgT = 1.6; PP.sfx('win'); } } });
  for (const f of fl) { const [ax, ay, bx, by] = flipEnds(f); const angW = f.dir > 0 ? f.w : -f.w; const cx = ball.x - f.px, cy = ball.y - f.py; collideSeg(ax, ay, bx, by, BR + 2, .3, 0, -angW * cy, angW * cx); }
}
let slingGlow = { L: 0, R: 0 };
const MUS_G = PP.genSong('pinball-pocket', false);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; bumpGlow && bumpGlow.forEach((v, i) => bumpGlow[i] = Math.max(0, v - dt)); slingGlow.L -= dt; slingGlow.R -= dt;
  if (state === 'menu') { TABLES.forEach((t, i) => { if (PP.tapped(40 + i * 130, 60, 110, 100)) start(i); }); return; }
  if (state === 'over') { if (PP.tapped(110, 140, 100, 18) || PP.hit('Enter', 'Space')) state = 'menu'; return; }
  if (PP.tapped(4, 184, 50, 12)) { state = 'menu'; return; }
  let L = PP.down('ArrowLeft', 'KeyZ', 'ShiftLeft', 'KeyA'), R = PP.down('ArrowRight', 'Slash', 'ShiftRight', 'KeyD'), P = PP.down('Space', 'ArrowDown', 'KeyS');
  for (const p of PP.pointers()) { if (p.x < W / 2) L = true; else R = true; }
  if (ball.lane) { if (P || R) { plunger = Math.min(1, plunger + dt * 1.3); } else if (plunger > 0) { ball.vy = -(220 + plunger * 300); plunger = 0; saveT = 6; PP.sfx('shoot'); } R = R && !ball.lane; }
  if (L && !fl[0].on) PP.sfx('tick'); if (R && !fl[1].on) PP.sfx('tick'); fl[0].on = L; fl[1].on = R;
  if (saveT > 0) saveT -= dt;
  const n = 10; for (let i = 0; i < n; i++) step(dt / n);
  if (ball.y > 200) { if (saveT > 0) { msg = 'BALL SAVED!'; msgT = 1.2; newBall(); PP.sfx('power'); return; } balls--; PP.sfx('lose'); PP.shake(3); mult = 1; if (balls <= 0) { state = 'over'; if (score > save.best[tableI]) { save.best[tableI] = score; PP.save('pinball-pocket', save); } } else { newBall(); msg = 'BALL ' + (4 - balls); msgT = 1.2; } }
}
function drawTable() { const X = (x) => TX + x, Y = (y) => TY + y;
  g.fillStyle = T.bg; g.beginPath(); g.moveTo(X(0), Y(196)); g.lineTo(X(0), Y(34)); g.lineTo(X(4), Y(20)); g.lineTo(X(12), Y(9)); g.lineTo(X(24), Y(3)); g.lineTo(X(40), Y(0)); g.lineTo(X(100), Y(0)); g.lineTo(X(116), Y(3)); g.lineTo(X(128), Y(9)); g.lineTo(X(136), Y(18)); g.lineTo(X(140), Y(32)); g.lineTo(X(140), Y(196)); g.fill(); g.save(); g.clip();
  g.fillStyle = T.bg2; for (let y = 0; y < 196; y += 8) for (let x = (y / 8 % 2) * 8; x < 140; x += 16) g.fillRect(X(x), Y(y), 8, 8);
  if (T.extra === 'stars') { for (let i = 0; i < 30; i++) { g.fillStyle = i % 3 ? '#ffffff66' : '#ffd23f88'; g.fillRect(X((i * 47) % 126 + 2), Y((i * 71) % 150 + 20), 1, 1); } g.fillStyle = '#ffffff22'; g.beginPath(); g.arc(X(64), Y(130), 18, 0, 7); g.fill(); g.fillStyle = '#ffd23f44'; g.beginPath(); g.arc(X(64), Y(130), 10, 0, 7); g.fill(); PP.text('STAR', X(64), Y(127), { a: 'c', c: '#ffffff66' }); }
  else { for (let i = 0; i < 12; i++) { g.fillStyle = ['#ff5a8a55', '#9fffb055', '#ffd23f55'][i % 3]; g.beginPath(); g.arc(X((i * 37) % 110 + 14), Y((i * 53) % 90 + 100), 3, 0, 7); g.fill(); } g.fillStyle = '#ffffff22'; g.fillRect(X(52), Y(120), 24, 18); g.fillRect(X(50), Y(116), 4, 4); g.fillRect(X(62), Y(116), 4, 4); g.fillRect(X(74), Y(116), 4, 4); }
  g.restore();
  /* lane arrows */ g.fillStyle = '#ffffff22'; g.fillRect(X(131), Y(60), 6, 120);
  /* walls */ g.strokeStyle = T.wall; g.lineWidth = 2; g.lineCap = 'round'; for (const w of walls) { if (w.kick) continue; g.beginPath(); g.moveTo(X(w.ax), Y(w.ay)); g.lineTo(X(w.bx), Y(w.by)); g.stroke(); }
  g.strokeStyle = T.wall + '88'; g.beginPath(); g.moveTo(X(gate.ax), Y(gate.ay)); g.lineTo(X(gate.bx), Y(gate.by)); g.stroke();
  /* slings */ [['L', [18, 130], [30, 152], [18, 146]], ['R', [110, 130], [98, 152], [110, 146]]].forEach(([k, a, b, c]) => { g.fillStyle = slingGlow[k] > 0 ? '#fff' : T.acc; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.lineTo(X(c[0]), Y(c[1])); g.fill(); g.strokeStyle = '#1e1e2e'; g.lineWidth = 1; g.stroke(); });
  g.lineWidth = 1;
  /* lanes */ T.lanes.forEach((x, i) => { g.fillStyle = laneLit[i] ? T.acc : '#ffffff33'; g.fillRect(X(x) - 2, Y(25), 5, 3); });
  /* targets */ T.targets.forEach((t, i) => { const isL = t[0] < 60; const x = isL ? t[0] + 1 : t[0] + 5; g.fillStyle = tgtUp[i] ? '#ff5a5a' : '#5a2a2a'; g.fillRect(X(x), Y(t[1] - 4), tgtUp[i] ? 4 : 2, 8); g.fillStyle = '#fff'; if (tgtUp[i]) g.fillRect(X(x) + 1, Y(t[1] - 3), 1, 2); });
  /* bumpers */ T.bump.forEach((b, i) => { const gl = bumpGlow[i] > 0; g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(X(b[0]), Y(b[1]), 9.5, 0, 7); g.fill(); g.fillStyle = gl ? '#fff' : b[2]; g.beginPath(); g.arc(X(b[0]), Y(b[1]), 8, 0, 7); g.fill(); g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(X(b[0]), Y(b[1]), 4, 0, 7); g.fill(); g.fillStyle = '#1e1e2e'; g.fillRect(X(b[0]) - 1, Y(b[1]) - 1, 2, 2); });
  /* flippers */ for (const f of fl) { const [ax, ay, bx, by] = flipEnds(f); g.strokeStyle = '#1e1e2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(ax), Y(ay)); g.lineTo(X(bx), Y(by)); g.stroke(); g.strokeStyle = '#f0f0f8'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(ax), Y(ay)); g.lineTo(X(bx), Y(by)); g.stroke(); g.strokeStyle = '#ff5a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(ax), Y(ay)); g.lineTo(X(ax + (bx - ax) * .3), Y(ay + (by - ay) * .3)); g.stroke(); } g.lineWidth = 1;
  /* plunger */ g.fillStyle = '#c8c8d8'; g.fillRect(X(132), Y(190 + plunger * 6), 4, 8); g.fillStyle = '#ff5a5a'; g.fillRect(X(131), Y(189 + plunger * 6), 6, 2);
  /* ball */ g.fillStyle = '#1e1e2e'; g.beginPath(); g.arc(X(ball.x), Y(ball.y), BR + 1, 0, 7); g.fill(); g.fillStyle = '#e0e4f0'; g.beginPath(); g.arc(X(ball.x), Y(ball.y), BR, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(X(ball.x) - 2, Y(ball.y) - 2, 2, 2);
  if (saveT > 0 && Math.sin(PP.time * 10) > 0) PP.text('SAVE', X(64), Y(186), { a: 'c', c: '#9fffb0' }); }
function draw() {
  g.fillStyle = '#1a1a3a'; g.fillRect(0, 0, W, H);
  if (state === 'menu') { PP.text('PINBALL POCKET', W / 2, 16, { a: 'c', s: 3, c: '#ffd23f', sh: '#ff5a8a' }); PP.text('PICK A TABLE', W / 2, 44, { a: 'c', c: '#fff' });
    TABLES.forEach((t, i) => { const x = 40 + i * 130; PP.box(x, 60, 110, 100, t.bg2, t.wall); t.bump.forEach(b => { g.fillStyle = b[2]; g.beginPath(); g.arc(x + 14 + b[0] * .6, 70 + b[1] * .5, 5, 0, 7); g.fill(); }); PP.text(t.name, x + 55, 128, { a: 'c', c: t.wall }); PP.text('BEST ' + PP.fmt(save.best[i]), x + 55, 142, { a: 'c', c: '#fff' }); });
    PP.text('FLIPPERS: LEFT/RIGHT OR Z / OR TAP EACH SIDE', W / 2, 172, { a: 'c', c: '#ffffffaa' }); PP.text('LAUNCH: HOLD SPACE OR THE RIGHT SIDE', W / 2, 182, { a: 'c', c: '#ffffffaa' }); return; }
  drawTable();
  /* side panels */ PP.box(4, 8, 80, 60, '#2a2a4a', '#000'); PP.text('SCORE', 44, 13, { a: 'c', c: '#ffffffaa' }); PP.text(PP.fmt(score), 44, 25, { a: 'c', s: 2, c: '#fff' }); PP.text('BEST ' + PP.fmt(Math.max(best, score)), 44, 47, { a: 'c', c: '#ffd23f' });
  PP.box(4, 72, 80, 36, '#2a2a4a', '#000'); PP.text('BALLS', 44, 77, { a: 'c', c: '#ffffffaa' }); for (let i = 0; i < 3; i++) { g.fillStyle = i < balls ? '#e0e4f0' : '#3a3a5a'; g.beginPath(); g.arc(28 + i * 16, 95, 5, 0, 7); g.fill(); }
  PP.box(4, 112, 80, 36, '#2a2a4a', '#000'); PP.text('MULTIPLIER', 44, 117, { a: 'c', c: '#ffffffaa' }); PP.text('x' + mult, 44, 129, { a: 'c', s: 2, c: T.acc });
  PP.button('TABLES', 4, 184, 50, 12);
  PP.box(236, 8, 80, 140, '#2a2a4a', '#000'); PP.text(T.name.split(' ')[0], 276, 14, { a: 'c', c: T.wall }); PP.text(T.name.split(' ')[1], 276, 24, { a: 'c', c: T.wall });
  ['LIGHT ALL', 'TOP LANES', 'FOR x MULT', '', 'HIT ALL', 'RED TARGETS', 'FOR +2000', '', 'BUMPERS 100', 'SLINGS 10'].forEach((t, i) => PP.text(t, 276, 42 + i * 10, { a: 'c', c: '#fff' }));
  if (ball.lane) PP.text(PP.isTouch ? 'HOLD RIGHT SIDE' : 'HOLD SPACE', 276, 160, { a: 'c', c: '#ffd23f' }), PP.text('TO LAUNCH', 276, 170, { a: 'c', c: '#ffd23f' });
  if (ball.lane && plunger > 0) { PP.rect(250, 182, 52, 6, '#1e1e2e'); PP.rect(251, 183, 50 * plunger, 4, '#ff5a5a'); }
  if (msgT > 0) { const w = PP.tw(msg) + 10; PP.box(160 - w / 2, 100, w, 14, '#1e1e2e', T.acc); PP.text(msg, 160, 104, { a: 'c', c: T.acc }); }
  PP.drawParts();
  if (state === 'over') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.box(80, 50, 160, 116, '#2a2a4a', '#ffd23f'); PP.text('GAME OVER', W / 2, 60, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('SCORE ' + PP.fmt(score), W / 2, 92, { a: 'c', c: '#fff' }); PP.text(score >= save.best[tableI] && score > 0 ? 'NEW BEST!' : 'BEST ' + PP.fmt(save.best[tableI]), W / 2, 108, { a: 'c', c: '#9fffb0' }); PP.button('TABLES', 110, 140, 100, 18); }
}
PP.loop(update, draw);

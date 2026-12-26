/* Pinball Pocket - an original Pixel Pocket pinball game */
const W = 320, H = 200;
const g = ART.start(W, H, '#1a1a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const TX = 90, TY = 4, BR = 3;
const TABLES = [
  { name: 'STAR STATION', bg: '#1c2470', bg2: '#2a3a9c', wall: '#8ae0ff', acc: '#ffd23f', bump: [[45, 58, '#ff5a8a'], [95, 58, '#3ac8e0'], [70, 84, '#ffd23f']], targets: [[6, 92], [6, 104], [6, 116]], lanes: [44, 64, 84], extra: 'stars' },
  { name: 'CANDY CASTLE', bg: '#8a2a80', bg2: '#b8489c', wall: '#ffb0d8', acc: '#9fffb0', bump: [[40, 70, '#ff8a3a'], [70, 50, '#ff5a8a'], [100, 70, '#b06ae0'], [70, 92, '#5ad06a']], targets: [[116, 92], [116, 104], [116, 116]], lanes: [40, 60, 80, 100], extra: 'candy' },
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
const tbA = i => art('pbt' + i, 420, 588, c => { const s = i === 0, r = ART.rnd(7); ART.sky(c, 0, 0, 420, 588, s ? '#141a5c' : '#5a2a9a', s ? '#5a3ab0' : '#ff8ac0', 18); if (s) { for (let k = 0; k < 90; k++) { const x = r() * 416, y = r() * 580; Q(c, x, y, k % 7 ? 2 : 4, k % 7 ? 2 : 4, k % 5 ? '#ffffff' : '#ffd87a'); } c.drawImage(ART.planet(26, '#ff9a5a', 5), 110, 312); c.drawImage(ART.planet(9, '#5ad8e8', 2), 292, 250); c.drawImage(ART.planet(6, '#c87aff', 3), 64, 232); for (let k = 0; k < 3; k++) { line(c, 20 + k * 130, 520 - k * 120, 60 + k * 130, 480 - k * 120, 'rgba(255,255,255,.35)', 3); } } else { for (let k = 0; k < 40; k++) { const x = r() * 400, y = 40 + r() * 250; el(c, x, y, 5, 5, ['#ffd23f', '#9affc8', '#ffffff', '#8ad8ff'][k % 4]); el(c, x - 1, y - 2, 2, 1, '#ffffff'); } const T9 = (x, y, w, h, f, q) => { Q(c, x - 3, y, w + 6, h, K); Q(c, x, y, w, h, f); Q(c, x, y, w * .25, h, 'rgba(255,255,255,.45)'); tri(c, [[x - 12, y + 3], [x + w / 2, y - 48], [x + w + 12, y + 3]], K); tri(c, [[x - 6, y], [x + w / 2, y - 40], [x + w + 6, y]], q); }; T9(120, 360, 46, 170, '#fff0f8', '#ff5a9a'); T9(220, 360, 46, 170, '#fff0f8', '#5ac8ff'); T9(164, 320, 58, 210, '#ffd8ec', '#ffb02a'); Q(c, 180, 470, 26, 60, K); el(c, 193, 470, 13, 12, K); Q(c, 183, 472, 20, 58, '#a8683c'); for (const x of [136, 236, 186]) { Q(c, x, 400, 14, 20, K); Q(c, x + 3, 403, 8, 14, '#ffe27a'); } for (let k = 0; k < 7; k++) el(c, 30 + k * 56, 548, 40, 26, k % 2 ? '#ffffff' : '#ffe0f0'); } });
const path9 = o => { const X = x => TX + x, Y = y => TY + y; g.beginPath(); [[0 - o, 196], [0 - o, 34], [4 - o, 20 - o], [12 - o, 9 - o], [24, 3 - o], [40, 0 - o], [100, 0 - o], [116, 3 - o], [128 + o, 9 - o], [136 + o, 18 - o], [140 + o, 32], [140 + o, 196]].forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); };
const dbl = (c, w, f) => { for (const [q, z] of [[K, w + 1.8], [c, w]]) { g.strokeStyle = q; g.lineWidth = z; f(); g.stroke(); } };
function drawTable() { const X = (x) => TX + x, Y = (y) => TY + y; g.lineCap = g.lineJoin = 'round'; path9(4); g.fillStyle = K; g.fill(); path9(3); g.fillStyle = '#d88a3a'; g.fill(); path9(1.4); g.fillStyle = K; g.fill();
  path9(0); g.save(); g.clip(); g.drawImage(tbA(tableI), X(0), Y(0), 140, 196); PP.rect(X(129), Y(44), 11, 152, 'rgba(10,8,50,.45)'); for (let k = 0; k < 5; k++) { const y = 172 - ((k * 26 + PP.time * 30) % 130); tri(g, [[X(130.5), Y(y)], [X(134), Y(y - 5)], [X(137.5), Y(y)]], 'rgba(255,225,120,.75)'); } g.restore();
  T.lanes.forEach((x, i) => { if (laneLit[i]) ART.glow(X(x), Y(20), 12, T.acc, .8); ART.puff(X(x), Y(27), 3.4, K); ART.puff(X(x), Y(27), 2.4, laneLit[i] ? T.acc : '#5a62a8'); if (laneLit[i]) ART.puff(X(x) - .7, Y(26.3), .8, '#fff'); });
  for (const w of walls) if (!w.kick) dbl(T.wall, 2, () => { g.beginPath(); g.moveTo(X(w.ax), Y(w.ay)); g.lineTo(X(w.bx), Y(w.by)); }); for (const w of walls) if (!w.kick) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .6; g.beginPath(); g.moveTo(X(w.ax) - .5, Y(w.ay) - .4); g.lineTo(X(w.bx) - .5, Y(w.by) - .4); g.stroke(); }
  dbl('#ff9a8a', 1.4, () => { g.beginPath(); g.moveTo(X(gate.ax), Y(gate.ay)); g.lineTo(X(gate.bx), Y(gate.by)); });
  [['L', [18, 130], [30, 152], [18, 146]], ['R', [110, 130], [98, 152], [110, 146]]].forEach(([k, a, b, c]) => { const on = slingGlow[k] > 0, m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], P = z => [a, b, c].map(p => [X(m[0] + (p[0] - m[0]) * z), Y(m[1] + (p[1] - m[1]) * z)]); if (on) ART.glow(X(m[0]), Y(m[1]), 22, T.acc, .9); tri(g, P(1.24), K); tri(g, P(1), T.acc); tri(g, P(.5), on ? '#ffffff' : ART.mix(T.acc, '#c0305a', .6)); });
  T.targets.forEach((t, i) => { const L9 = t[0] < 60, x = L9 ? t[0] + 1 : t[0] + 5, up = tgtUp[i]; PP.rect(X(x) - 1, Y(t[1] - 5.4), up ? 6 : 4, 10.8, K); PP.rect(X(x), Y(t[1] - 4.4), up ? 4 : 2, 8.8, up ? '#ff5a5a' : '#5a3a6a'); if (up) { PP.rect(X(x) + 1, Y(t[1] - 2.6), 2, 5.2, '#ffffff'); PP.rect(X(x) + 1.5, Y(t[1] - 1), 1, 2, '#ff5a5a'); } });
  T.bump.forEach((b, i) => { const gl = bumpGlow[i] > 0, x = X(b[0]), y = Y(b[1]), r = gl ? 10.6 : 9.6; ART.glow(x, y, gl ? 26 : 17, b[2], gl ? 1 : .55); ART.puff(x + .8, y + 1.6, r, 'rgba(10,5,40,.4)'); ART.puff(x, y, r, K); ART.puff(x, y, r - 1.2, '#ffffff'); ART.puff(x, y, r - 2.4, b[2]); ART.puff(x, y + .8, r - 3.6, ART.mix(b[2], '#30105a', .28)); ART.puff(x, y, r - 4.6, gl ? '#fff8d0' : ART.mix(b[2], '#ffffff', .45)); ART.star(x, y, 1, gl ? .5 : .42); });
  for (const f of fl) { const [ax, ay, bx, by] = flipEnds(f), cp = z => { const n = 8; for (let k = 0; k <= n; k++) { const u = k / n; ART.puff(X(ax + (bx - ax) * u), Y(ay + (by - ay) * u), 3.6 - u * 1.4 + z, z ? K : '#ffffff'); } }; cp(1); cp(0); ART.puff(X(ax), Y(ay), 2.4, '#ff5a5a'); for (let k = 3; k < 8; k++) ART.puff(X(ax + (bx - ax) * k / 8), Y(ay + (by - ay) * k / 8 + .8), 1.1, '#ffb0a8'); }
  const p9 = plunger * 6; PP.rect(X(131), Y(191 + p9), 6, 10, K); PP.rect(X(132), Y(191 + p9), 4, 9, '#d8e0f8'); PP.rect(X(130.4), Y(188.6 + p9), 7.2, 4, K); PP.rect(X(131.2), Y(189.4 + p9), 5.6, 2.4, '#ff5a5a');
  const x = X(ball.x), y = Y(ball.y); ART.puff(x + 1, y + 1.8, BR + .4, 'rgba(10,5,40,.4)'); ART.puff(x, y, BR + 1.1, K); ART.puff(x, y, BR + .2, '#aab4d4'); ART.puff(x - .4, y - .5, BR - .7, '#eef2ff'); ART.puff(x - 1, y - 1.1, .9, '#ffffff');
  if (saveT > 0) PP.text('SAVE', X(64), Y(186) + Math.sin(PP.time * 8), { a: 'c', c: '#9fffb0', sh: K }); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 1; }
function draw() {
  ART.pace(); still('pbbg', c => { ART.sky(c, 0, 0, 960, 600, '#3a3aa8', '#7a3aa8', 14); for (let k = 0; k < 70; k++) { const x = (k * 137) % 960, y = (k * 211) % 600; tri(c, [[x, y - 12], [x + 12, y], [x, y + 12], [x - 12, y]], 'rgba(255,255,255,.07)'); } });
  if (state === 'menu') { ART.title(['PINBALL POCKET'], 14, ['#ffd23f'], PP.time, 3); PP.text('PICK A TABLE', W / 2, 44, { a: 'c', c: '#fff' });
    TABLES.forEach((t, i) => { const x = 40 + i * 130; ART.panel(x, 60, 110, 100, t.bg2); g.drawImage(tbA(i), 0, 60, 420, 236, x + 3, 63, 104, 60); PP.rect(x + 1, 123, 108, 1, K); t.bump.forEach(b => { const X = x + 14 + b[0] * .6, Y = 68 + b[1] * .45; ART.glow(X, Y, 11, b[2], .6); ART.puff(X, Y, 6.4, K); ART.puff(X, Y, 5.4, '#fff'); ART.puff(X, Y, 4.4, b[2]); ART.star(X, Y, 1, .28); }); PP.text(t.name, x + 55, 128, { a: 'c', c: '#ffffff', sh: K }); PP.text('BEST ' + PP.fmt(save.best[i]), x + 55, 142, { a: 'c', c: '#fff' }); });
    PP.text('FLIPPERS: LEFT/RIGHT OR Z / OR TAP EACH SIDE', W / 2, 172, { a: 'c', c: '#c8d0ff' }); PP.text('LAUNCH: HOLD SPACE OR THE RIGHT SIDE', W / 2, 182, { a: 'c', c: '#c8d0ff' }); return; }
  drawTable(); LIVE.glow(TX + ball.x, TY + ball.y, 15, '#ffffff', .3); LIVE.glow(TX + 64 + Math.sin(PP.time * .6) * 40, TY + 30, 60, T.acc, .16 + .06 * Math.sin(PP.time * 2));
  /* side panels */ ART.panel(4, 8, 80, 60, '#24285c'); PP.text('SCORE', 44, 13, { a: 'c', c: '#c8d0ff' }); PP.text(PP.fmt(score), 44, 25, { a: 'c', s: 2, c: '#fff' }); PP.text('BEST ' + PP.fmt(Math.max(best, score)), 44, 47, { a: 'c', c: '#ffd23f' });
  ART.panel(4, 72, 80, 36, '#24285c'); PP.text('BALLS', 44, 77, { a: 'c', c: '#c8d0ff' }); for (let i = 0; i < 3; i++) { ART.puff(28 + i * 16, 95, 5.6, K); ART.puff(28 + i * 16, 95, 4.6, i < balls ? '#aab4d4' : '#4a5078'); if (i < balls) { ART.puff(27.4 + i * 16, 94.4, 3.4, '#eef2ff'); ART.puff(26.4 + i * 16, 93.4, 1.2, '#fff'); } }
  ART.panel(4, 112, 80, 36, '#24285c'); PP.text('MULTIPLIER', 44, 117, { a: 'c', c: '#c8d0ff' }); PP.text('x' + mult, 44, 129, { a: 'c', s: 2, c: T.acc });
  PP.button('TABLES', 4, 184, 50, 12);
  ART.panel(236, 8, 80, 140, '#24285c'); PP.text(T.name.split(' ')[0], 276, 14, { a: 'c', c: T.wall }); PP.text(T.name.split(' ')[1], 276, 24, { a: 'c', c: T.wall });
  ['LIGHT ALL', 'TOP LANES', 'FOR x MULT', '', 'HIT ALL', 'RED TARGETS', 'FOR +2000', '', 'BUMPERS 100', 'SLINGS 10'].forEach((t, i) => PP.text(t, 276, 42 + i * 10, { a: 'c', c: '#fff' }));
  if (ball.lane) PP.text(PP.isTouch ? 'HOLD RIGHT SIDE' : 'HOLD SPACE', 276, 160, { a: 'c', c: '#ffd23f' }), PP.text('TO LAUNCH', 276, 170, { a: 'c', c: '#ffd23f' });
  if (ball.lane && plunger > 0) { ART.bar(246, 181, 60, 9, plunger, '#ff6a5a'); }
  if (msgT > 0) { const w = PP.tw(msg) + 10; PP.box(160 - w / 2, 100, w, 14, '#1e1e2e', T.acc); PP.text(msg, 160, 104, { a: 'c', c: T.acc }); }
  PP.drawParts();
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(80, 50, 160, 116, '#24285c'); PP.rect(81, 51, 158, 24, '#ffd23f'); PP.text('GAME OVER', W / 2, 56, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + PP.fmt(score), W / 2, 92, { a: 'c', c: '#fff' }); PP.text(score >= save.best[tableI] && score > 0 ? 'NEW BEST!' : 'BEST ' + PP.fmt(save.best[tableI]), W / 2, 108, { a: 'c', c: '#9fffb0' }); PP.button('TABLES', 110, 140, 100, 18); }
}
PP.loop(update, draw);

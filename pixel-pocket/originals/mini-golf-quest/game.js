/* Mini Golf Quest - an original Pixel Pocket game */
const W = 320, H = 200, U = 10, OY = 6;
PP.screen(W, H, '#2e6a3a');
const g = PP.x, K = '#1a2a1a';
const R = (a, b, c, d) => [a, b, c, b, c, d, a, d];
/* holes in grid units (x10 px). polys = course areas, blocks = solid, slope = [x0,y0,x1,y1,dx,dy] */
const HOLES = [
  { n: 'FIRST PUTT', par: 2, tee: [6, 10], cup: [25, 10], polys: [R(4, 7, 28, 13)] },
  { n: 'THE BEND', par: 3, tee: [5, 12], cup: [23, 5], polys: [[3, 14, 3, 10, 20, 10, 20, 3, 26, 3, 26, 14]] },
  { n: 'THE ROCK', par: 2, tee: [5, 10], cup: [26, 10], polys: [R(3, 4, 28, 16)], blocks: [R(13, 7, 18, 13)] },
  { n: 'DUCK POND', par: 3, tee: [5, 10], cup: [26, 10], polys: [R(3, 5, 28, 15)], water: [[11, 7, 19, 13]] },
  { n: 'WINDMILL', par: 3, tee: [5, 10], cup: [26, 10], polys: [R(3, 7, 28, 13)], mill: [[16, 10, 2.6, 1.6]] },
  { n: 'UPHILL', par: 3, tee: [5, 15], cup: [26, 5], polys: [R(3, 3, 28, 17)], slope: [[10, 3, 20, 17, 0, 1]] },
  { n: 'ZIG ZAG', par: 3, tee: [5, 5], cup: [25, 15], polys: [R(3, 3, 28, 17)], blocks: [R(10, 3, 11, 13), R(19, 7, 20, 17)] },
  { n: 'PINBALL', par: 3, tee: [5, 10], cup: [26, 10], polys: [R(3, 3, 28, 17)], bump: [[11, 7, 1.4], [15, 12, 1.4], [19, 7, 1.4], [13, 15, 1.2], [21, 13, 1.2]] },
  { n: 'WARP ROOM', par: 3, tee: [5, 10], cup: [25, 6], polys: [R(3, 4, 13, 16), R(17, 4, 28, 16)], blocks: [R(21, 8, 28, 9)], tele: [[11, 13, 19, 14]] },
  { n: 'SLANT', par: 2, tee: [6, 14], cup: [24, 6], polys: [[3, 14, 7, 17, 28, 7, 24, 3]] },
  { n: 'SLIDER', par: 3, tee: [5, 10], cup: [26, 10], polys: [R(3, 7, 28, 13)], mover: [[14, 7, 16, 9.5, 0, 3.5, 2.4], [20, 10.5, 22, 13, 0, -3.5, 3]] },
  { n: 'THE BRIDGE', par: 3, tee: [5, 10], cup: [25, 10], polys: [R(3, 3, 28, 17)], water: [[9, 3, 20, 9], [9, 11, 20, 17]] },
  { n: 'HAIRPIN', par: 3, tee: [5, 5], cup: [5, 15], polys: [R(3, 3, 28, 17)], blocks: [R(3, 8, 23, 12)], sand: [[24, 8, 28, 12]] },
  { n: 'SAND SLOPE', par: 3, tee: [5, 10], cup: [26, 13], polys: [R(3, 5, 28, 15)], slope: [[8, 5, 21, 15, 0, -1]], sand: [[22, 5, 24, 15]] },
  { n: 'FUNNEL', par: 2, tee: [5, 10], cup: [26, 10], polys: [[3, 3, 14, 8, 28, 8, 28, 12, 14, 12, 3, 17]], bump: [[9, 7, 1.1], [9, 13, 1.1]] },
  { n: 'TWIN MILLS', par: 3, tee: [5, 10], cup: [26, 10], polys: [R(3, 7, 28, 13)], mill: [[11, 10, 2.6, 1.3], [20, 10, 2.6, -1.9]] },
  { n: 'MAZE', par: 4, tee: [5, 15], cup: [25, 15], polys: [R(3, 3, 28, 17)], blocks: [R(8, 6, 9, 17), R(14, 3, 15, 14), R(20, 6, 21, 17)], slope: [[9, 3, 14, 6, 1, 0]] },
  { n: 'GRAND FINALE', par: 4, tee: [5, 15], cup: [26, 5], polys: [R(3, 3, 28, 17)], water: [[9, 3, 13, 12]], slope: [[14, 3, 20, 17, 1, 0]], bump: [[23, 5, 1], [26, 8.5, 1]], mover: [[21, 10, 23, 12, 3, 0, 2.2]] },
];
HOLES.forEach(h => { if (h.blocks) h.blocks = h.blocks.map(q => q.length === 8 ? [q[0], q[1], q[2], q[5]] : q); });
const COURSES = [{ n: 'FRONT NINE', a: 0, b: 9 }, { n: 'BACK NINE', a: 9, b: 18 }, { n: 'FULL 18', a: 0, b: 18 }];
const COLS = ['#ffffff', '#ffd23f'];
let S = PP.load('mini-golf-quest', { best: [0, 0, 0], aces: 0 });
const save = () => PP.save('mini-golf-quest', S);
let state = 'menu', course = 0, nPlayers = 1, hi = 0, hole = null, walls = [], bg = null, players = [], cur = 0, ball = null, drag = null, ang = 0, power = 0, charging = false, msg = '', msgT = 0, card = null, tcool = 0, trail = [];
const px = v => v * U, py = v => v * U + OY;
function segs(poly) { const s = []; for (let i = 0; i < poly.length; i += 2) { const j = (i + 2) % poly.length; s.push([px(poly[i]), py(poly[i + 1]), px(poly[j]), py(poly[j + 1])]); } return s; }
function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const xi = px(p[i]), yi = py(p[i + 1]), xj = px(p[j]), yj = py(p[j + 1]); if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const inR = (x, y, r) => x >= px(r[0]) && x <= px(r[2]) && y >= py(r[1]) && y <= py(r[3]);
function buildHole() {
  hole = HOLES[hi]; walls = []; hole.polys.forEach(p => walls.push(...segs(p))); (hole.blocks || []).forEach(b => walls.push(...segs(R(...b))));
  bg = document.createElement('canvas'); bg.width = W; bg.height = H; const b = bg.getContext('2d');
  b.fillStyle = '#2e6a3a'; b.fillRect(0, 0, W, H); let sd = hi * 97 + 13; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const x = rr() * W, y = rr() * H; b.fillStyle = rr() < .5 ? '#367a42' : '#285e33'; b.fillRect(x | 0, y | 0, 2, 1); }
  for (let i = 0; i < 14; i++) { const x = rr() * W | 0, y = rr() * H | 0; b.fillStyle = ['#ff8ad8', '#ffd23f', '#fff'][i % 3]; b.fillRect(x, y, 1, 1); }
  const path = p => { b.beginPath(); for (let i = 0; i < p.length; i += 2) b.lineTo(px(p[i]), py(p[i + 1])); b.closePath(); };
  /* frame shadow */ b.save(); b.translate(2, 2); b.fillStyle = '#1e4a26'; hole.polys.forEach(p => { path(p); b.fill(); }); b.restore();
  b.save(); b.beginPath(); hole.polys.forEach(p => { for (let i = 0; i < p.length; i += 2) (i ? b.lineTo : b.moveTo).call(b, px(p[i]), py(p[i + 1])); b.closePath(); }); b.clip();
  for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) { b.fillStyle = ((x + y) / 10) % 2 ? '#5cc85a' : '#52bc52'; b.fillRect(x, y, 10, 10); }
  (hole.sand || []).forEach(s => { const x = px(s[0]), y = py(s[1]), w = px(s[2]) - x, h = py(s[3]) - y; b.fillStyle = '#e8d08a'; b.fillRect(x, y, w, h); b.fillStyle = '#d4b870'; for (let i = 0; i < w * h / 18; i++) b.fillRect(x + rr() * w | 0, y + rr() * h | 0, 1, 1); });
  (hole.slope || []).forEach(s => { b.fillStyle = 'rgba(0,0,0,.08)'; b.fillRect(px(s[0]), py(s[1]), px(s[2]) - px(s[0]), py(s[3]) - py(s[1])); });
  b.restore();
  (hole.blocks || []).forEach(r => { const x = px(r[0]), y = py(r[1]), w = px(r[2]) - x, h = py(r[3]) - y; b.fillStyle = '#5a3a1e'; b.fillRect(x - 1, y - 1, w + 2, h + 2); b.fillStyle = '#9a6a3a'; b.fillRect(x, y, w, h); b.fillStyle = '#b8824a'; for (let yy = y + 2; yy < y + h; yy += 4) b.fillRect(x + 1, yy, w - 2, 1); });
  b.lineWidth = 3; b.lineJoin = 'round'; b.strokeStyle = '#5a3a1e'; hole.polys.forEach(p => { path(p); b.stroke(); }); b.lineWidth = 1; b.strokeStyle = '#b8824a'; hole.polys.forEach(p => { path(p); b.stroke(); });
  /* tee mat */ b.fillStyle = '#3a9a46'; b.fillRect(px(hole.tee[0]) - 6, py(hole.tee[1]) - 6, 12, 12); b.fillStyle = '#fff6'; b.fillRect(px(hole.tee[0]) - 6, py(hole.tee[1]) - 6, 12, 1);
}
function startHole() { buildHole(); cur = 0; players.forEach(p => { p.x = px(hole.tee[0]); p.y = py(hole.tee[1]); p.vx = p.vy = 0; p.st = 0; p.done = false; p.lx = p.x; p.ly = p.y; }); ball = players[0]; ang = Math.atan2(py(hole.cup[1]) - ball.y, px(hole.cup[0]) - ball.x); say('HOLE ' + (hi + 1) + ' - PAR ' + hole.par); state = 'play'; tcool = 0; trail = []; }
function start(c) { course = c; hi = COURSES[c].a; players = []; for (let i = 0; i < nPlayers; i++) players.push({ n: nPlayers > 1 ? 'P' + (i + 1) : 'YOU', col: COLS[i], score: [], x: 0, y: 0 }); PP.parts.length = 0; startHole(); }
function say(t) { msg = t; msgT = 2.2; }
const moving = () => Math.hypot(ball.vx, ball.vy) > 0;
function shoot(a, pw) { ball.lx = ball.x; ball.ly = ball.y; ball.vx = Math.cos(a) * pw * 330; ball.vy = Math.sin(a) * pw * 330; ball.st++; PP.tone({ f: 260 + pw * 200, e: 120, d: .08, w: 'triangle', v: .4 }); }
function millSegs(m, t) { const a = t * m[3], c = [px(m[0]), py(m[1])], L = m[2] * U, out = []; for (let k = 0; k < 2; k++) { const aa = a + k * Math.PI / 2, dx = Math.cos(aa) * L, dy = Math.sin(aa) * L; out.push({ s: [c[0] - dx, c[1] - dy, c[0] + dx, c[1] + dy], c, w: m[3] }); } return out; }
function moverRect(m, t) { const f = (Math.sin(t / m[6] * Math.PI * 2) + 1) / 2, ox = m[4] * f, oy = m[5] * f, vf = Math.cos(t / m[6] * Math.PI * 2) * Math.PI / m[6]; return { r: [m[0] + ox, m[1] + oy, m[2] + ox, m[3] + oy], vx: m[4] * vf * U, vy: m[5] * vf * U }; }
function collideSeg(b, s, rad, vx0 = 0, vy0 = 0, e = .78) {
  const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, t = PP.clamp(((b.x - x1) * dx + (b.y - y1) * dy) / L2, 0, 1), cx = x1 + dx * t, cy = y1 + dy * t; let nx = b.x - cx, ny = b.y - cy; const d = Math.hypot(nx, ny);
  if (d >= rad || d === 0) return false; nx /= d; ny /= d; b.x = cx + nx * rad; b.y = cy + ny * rad; const rvx = b.vx - vx0, rvy = b.vy - vy0, vn = rvx * nx + rvy * ny;
  if (vn < 0) { b.vx = rvx - (1 + e) * vn * nx + vx0; b.vy = rvy - (1 + e) * vn * ny + vy0; if (-vn > 30) PP.tone({ f: 180, d: .04, w: 'square', v: Math.min(.3, -vn / 600) }); } return true;
}
function physics(dt) {
  const b = ball, sp = Math.hypot(b.vx, b.vy), n = Math.min(14, Math.ceil(sp * dt / .8) + 1), h = dt / n, cx = px(hole.cup[0]), cy = py(hole.cup[1]);
  for (let k = 0; k < n; k++) {
    const t = PP.time + h * k; b.x += b.vx * h; b.y += b.vy * h;
    for (const s of walls) collideSeg(b, s, 3.6);
    (hole.mill || []).forEach(m => millSegs(m, t).forEach(o => { const mx = (o.s[0] + o.s[2]) / 2; const rx = b.x - o.c[0], ry = b.y - o.c[1]; collideSeg(b, o.s, 3.2, -ry * o.w, rx * o.w, .7); }));
    (hole.mover || []).forEach(m => { const o = moverRect(m, t); segs(R(...o.r)).forEach(s => collideSeg(b, s, 3.2, o.vx, o.vy, .7)); });
    (hole.bump || []).forEach(q => { const qx = px(q[0]), qy = py(q[1]), rr = q[2] * U + 2.5, dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy); if (d < rr && d > 0) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = qx + nx * rr; b.y = qy + ny * rr; if (vn < 0) { b.vx -= 2.15 * vn * nx; b.vy -= 2.15 * vn * ny; const s2 = Math.hypot(b.vx, b.vy); if (s2 < 90) { b.vx *= 90 / s2; b.vy *= 90 / s2; } q.flash = .2; PP.tone({ f: 700, e: 1100, d: .06, w: 'sine', v: .25 }); } } });
    /* cup */ const dx = cx - b.x, dy = cy - b.y, d = Math.hypot(dx, dy), s = Math.hypot(b.vx, b.vy);
    if (d < 6 && s < 190) { b.vx += dx / d * 260 * h; b.vy += dy / d * 260 * h; } if (d < 3.2 && s < 150) { sink(); return; }
  }
  /* surfaces */ let fr = 1.1, dec = 16; const onSand = (hole.sand || []).some(r => inR(b.x, b.y, r)); if (onSand) { fr = 4; dec = 70; }
  let sloped = false; (hole.slope || []).forEach(r => { if (inR(b.x, b.y, r)) { b.vx += r[4] * 55 * dt; b.vy += r[5] * 55 * dt; sloped = true; } });
  const s = Math.hypot(b.vx, b.vy); if (s > 0) { const ns = Math.max(0, s * Math.exp(-fr * dt) - dec * dt); b.vx *= ns / s; b.vy *= ns / s; if (ns < 4 && !sloped) b.vx = b.vy = 0; }
  if (sloped && s < 4 && Math.hypot(b.vx, b.vy) < 4) { /* rolling on hill keeps moving */ }
  if (PP.time % .03 < dt) { trail.push([b.x, b.y, .25]); }
  /* water */ if ((hole.water || []).some(r => inR(b.x, b.y, r))) { PP.burst(b.x, b.y, 14, ['#aee0ff', '#fff', '#4aa0e0'], 50, .5, 100); PP.sfx('boom'); b.x = b.lx; b.y = b.ly; b.vx = b.vy = 0; b.st++; say('SPLASH! +1 STROKE'); }
  /* teleport */ tcool -= dt; (hole.tele || []).forEach(t => { if (tcool <= 0 && Math.hypot(b.x - px(t[0]), b.y - py(t[1])) < 5) { PP.burst(b.x, b.y, 10, ['#c88aff', '#fff'], 40, .4, 0); b.x = px(t[2]); b.y = py(t[3]); tcool = .8; PP.burst(b.x, b.y, 10, ['#c88aff', '#fff'], 40, .4, 0); PP.sfx('power'); } });
  /* safety: escaped ball */ if (!hole.polys.some(p => inPoly(b.x, b.y, p)) || (hole.blocks || []).some(r => inR(b.x, b.y, r))) { b.x = b.lx; b.y = b.ly; b.vx = b.vy = 0; }
  if (!moving() && !ball.done) afterShot();
}
function afterShot() { if (ball.st >= 10) { ball.done = true; say('PICKED UP AT 10'); setTimeout(nextTurn, 900); return; } if (players.length > 1) nextTurn(); }
function sink() {
  const b = ball; b.vx = b.vy = 0; b.done = true; b.x = px(hole.cup[0]); b.y = py(hole.cup[1]); const dpar = b.st - hole.par;
  const lab = b.st === 1 ? 'HOLE IN ONE!' : dpar <= -2 ? 'EAGLE!' : dpar === -1 ? 'BIRDIE!' : dpar === 0 ? 'PAR' : dpar === 1 ? 'BOGEY' : dpar === 2 ? 'DOUBLE BOGEY' : '+' + dpar;
  if (b.st === 1) { S.aces++; save(); PP.sfx('win'); PP.burst(b.x, b.y, 40, ['#ffd23f', '#ff5a5a', '#5ad06a', '#3a8aff', '#fff'], 100, 1, 60); } else { PP.sfx(dpar <= 0 ? 'coin' : 'pop'); PP.burst(b.x, b.y, 14, ['#fff', '#ffd23f'], 50, .5, 0); }
  say((players.length > 1 ? b.n + ': ' : '') + lab); setTimeout(nextTurn, 1300);
}
function nextTurn() {
  if (state !== 'play') return; if (players.every(p => p.done)) { players.forEach(p => p.score.push(Math.min(10, p.st))); state = 'card'; card = 1.5; return; }
  const live = players.filter(p => !p.done); let i = cur; do { i = (i + 1) % players.length; } while (players[i].done); 
  if (players.length > 1) { const far = live.reduce((a, p) => Math.hypot(p.x - px(hole.cup[0]), p.y - py(hole.cup[1])) > Math.hypot(a.x - px(hole.cup[0]), a.y - py(hole.cup[1])) ? p : a); i = players.indexOf(far); }
  cur = i; ball = players[cur]; ang = Math.atan2(py(hole.cup[1]) - ball.y, px(hole.cup[0]) - ball.x); power = 0;
}
function finishRound() { const tot = players[0].score.reduce((a, b) => a + b, 0); if (nPlayers === 1 && (!S.best[course] || tot < S.best[course])) { S.best[course] = tot; save(); } state = 'end'; PP.sfx('win'); }
const MUS_G = PP.genSong('mini-golf-quest', false);
function update(dt) { PP.playSong(MUS_G);
  msgT -= dt; HOLES.forEach(h => (h.bump || []).forEach(q => q.flash = Math.max(0, (q.flash || 0) - dt))); trail.forEach(t => t[2] -= dt); trail = trail.filter(t => t[2] > 0);
  if (state === 'menu') { if (PP.tapped(110, 150, 100, 18)) { nPlayers = 3 - nPlayers; PP.sfx('click'); } COURSES.forEach((c, i) => { if (PP.tapped(110, 78 + i * 22, 100, 18)) { PP.sfx('click'); start(i); } }); if (PP.hit('Enter', ' ')) start(0); return; }
  if (state === 'card') { card -= dt; if (card < 0 && (PP.ptr.hit || PP.hit('Enter', ' '))) { PP.sfx('click'); hi++; if (hi >= COURSES[course].b) finishRound(); else startHole(); } return; }
  if (state === 'end') { if (PP.ptr.hit || PP.hit('Enter')) { state = 'menu'; PP.sfx('click'); } return; }
  if (PP.hit('Escape')) { state = 'menu'; return; }
  if (moving()) { physics(dt); return; }
  if (ball.done) return;
  /* keyboard aim */ if (PP.left()) ang -= dt * 1.8; if (PP.right()) ang += dt * 1.8; if (PP.up()) ang -= dt * .35; if (PP.dn()) ang += dt * .35;
  if (PP.down(' ')) { charging = true; power = (Math.sin(PP.time * 3.2 - Math.PI / 2) + 1) / 2; } else if (charging) { charging = false; if (power > .03) shoot(ang, power); power = 0; }
  /* pointer: pull back */ const p = PP.ptr;
  if (p.hit && !drag) drag = { x: p.x, y: p.y };
  if (drag && p.down) { const dx = drag.x - p.x, dy = drag.y - p.y, d = Math.hypot(dx, dy); if (d > 3) { ang = Math.atan2(dy, dx); power = Math.min(1, d / 70); } else power = 0; }
  if (drag && p.up) { if (power > .03) shoot(ang, power); drag = null; power = 0; }
}
function drawBall(b, x, y) { PP.rect(x - 2, y - 1, 5, 4, 'rgba(0,0,0,.3)'); g.fillStyle = K; g.fillRect(x - 3, y - 2, 5, 5); g.fillRect(x - 2, y - 3, 3, 7); g.fillStyle = b.col; g.fillRect(x - 2, y - 2, 3, 3); g.fillRect(x - 3, y - 1, 5, 1); g.fillRect(x - 1, y - 3, 1, 5); PP.rect(x - 2, y - 2, 1, 1, '#fff'); }
function render() {
  if (state === 'menu') { g.fillStyle = '#2e6a3a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 10) for (let x = 0; x < W; x += 10) if ((x + y) / 10 % 2) PP.rect(x, y, 10, 10, '#327040');
    PP.text('MINI GOLF', W / 2, 18, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('QUEST', W / 2, 44, { a: 'c', s: 2, c: '#fff', sh: K });
    const t = PP.time; PP.rect(258, 38, 1, 22, '#fff'); g.fillStyle = '#ff5a5a'; g.fillRect(259, 38, 10 + Math.sin(t * 4) * 2, 6); PP.rect(254, 60, 9, 3, K);
    COURSES.forEach((c, i) => { PP.button(c.n, 110, 78 + i * 22, 100, 18); PP.text(S.best[i] ? 'BEST ' + S.best[i] : '', 216, 84 + i * 22, { c: '#aee0ff' }); });
    PP.button(nPlayers + (nPlayers > 1 ? ' PLAYERS' : ' PLAYER'), 110, 150, 100, 18, { fill: '#8ad0ff', hover: '#aee0ff' }); PP.text('HOLES IN ONE: ' + S.aces, W / 2, 178, { a: 'c', c: '#fff8' }); PP.text(PP.isTouch ? 'PULL BACK TO AIM, LET GO TO PUTT' : 'DRAG BACK TO PUTT  OR  ARROWS + HOLD SPACE', W / 2, 190, { a: 'c', c: '#fff8' }); return; }
  g.drawImage(bg, 0, 0); const t = PP.time;
  (hole.water || []).forEach(r => { const x = px(r[0]), y = py(r[1]), w = px(r[2]) - x, h = py(r[3]) - y; PP.rect(x, y, w, h, '#3a8ad0'); for (let yy = y + 3; yy < y + h; yy += 6) for (let xx = x + ((yy / 6 | 0) % 2) * 6; xx < x + w - 4; xx += 12) PP.rect(xx + Math.sin(t * 2 + yy) * 2, yy, 4, 1, '#8ac8ff'); g.strokeStyle = '#2a6aa0'; g.strokeRect(x + .5, y + .5, w - 1, h - 1); });
  (hole.slope || []).forEach(r => { const x0 = px(r[0]), y0 = py(r[1]), x1 = px(r[2]), y1 = py(r[3]); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = 'rgba(255,255,255,.18)'; const off = (t * 14) % 20; for (let yy = y0 - 20; yy < y1 + 20; yy += 20) for (let xx = x0 - 20; xx < x1 + 20; xx += 20) { const cx = xx + 10 + r[4] * off, cy = yy + 10 + r[5] * off; g.beginPath(); g.moveTo(cx + r[4] * 4, cy + r[5] * 4); g.lineTo(cx - r[4] * 3 + r[5] * 4, cy - r[5] * 3 + r[4] * 4); g.lineTo(cx - r[4] * 3 - r[5] * 4, cy - r[5] * 3 - r[4] * 4); g.fill(); } g.restore(); });
  (hole.tele || []).forEach(tp => [[tp[0], tp[1]], [tp[2], tp[3]]].forEach(([a, b], k) => { const x = px(a), y = py(b); for (let i = 0; i < 3; i++) { g.strokeStyle = ['#c88aff', '#8a5aff', '#fff'][i]; g.beginPath(); g.arc(x, y, 3 + ((t * 6 + i * 2) % 6), 0, 7); g.stroke(); } PP.text(k ? 'OUT' : 'IN', x, y - 14, { a: 'c', c: '#c88aff' }); }));
  (hole.bump || []).forEach(q => { const x = px(q[0]), y = py(q[1]), r = q[2] * U; g.fillStyle = K; g.beginPath(); g.arc(x, y + 1, r + 1, 0, 7); g.fill(); g.fillStyle = q.flash > 0 ? '#fff' : '#ff5a8a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = q.flash > 0 ? '#ffd23f' : '#ffaad0'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .4, 0, 7); g.fill(); });
  /* cup + flag */ const cx = px(hole.cup[0]), cy = py(hole.cup[1]); g.fillStyle = '#3ea83e'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(cx, cy, 3.6, 0, 7); g.fill(); PP.rect(cx, cy - 18, 1, 18, '#eee'); g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(cx + 1, cy - 18); g.lineTo(cx + 10 + Math.sin(t * 5) * 1.5, cy - 15); g.lineTo(cx + 1, cy - 12); g.fill(); PP.text(String(hi + 1), cx + 5, cy - 17, { c: '#fff' });
  trail.forEach(tr => PP.rect(tr[0], tr[1], 1, 1, 'rgba(255,255,255,' + tr[2] * 2 + ')'));
  players.forEach(p => { if (!(p.done && p.x === cx && p.y === cy)) drawBall(p, Math.round(p.x), Math.round(p.y)); });
  (hole.mover || []).forEach(m => { const o = moverRect(m, t), x = px(o.r[0]), y = py(o.r[1]), w = px(o.r[2]) - x, h = py(o.r[3]) - y; PP.rect(x + 1, y + 2, w, h, 'rgba(0,0,0,.3)'); PP.rect(x, y, w, h, '#4a4a6a'); PP.rect(x + 1, y + 1, w - 2, h - 2, '#8a8ab0'); for (let i = 2; i < w - 2; i += 4) PP.rect(x + i, y + 2, 2, h - 4, '#ffd23f'); });
  (hole.mill || []).forEach(m => { const x = px(m[0]), y = py(m[1]); millSegs(m, t).forEach(o => { g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(o.s[0], o.s[1]); g.lineTo(o.s[2], o.s[3]); g.stroke(); g.strokeStyle = '#e8e0d0'; g.lineWidth = 2; g.stroke(); }); g.lineWidth = 1; g.fillStyle = '#c84a3a'; g.fillRect(x - 3, y - 3, 6, 6); PP.rect(x - 1, y - 1, 2, 2, '#ffd23f'); });
  /* aim */ if (state === 'play' && !moving() && !ball.done) { const pw = power, L = 10 + pw * 60; for (let i = 0; i < L; i += 4) { const x = ball.x + Math.cos(ang) * (i + 6), y = ball.y + Math.sin(ang) * (i + 6); PP.rect(x, y, 1, 1, pw > .75 ? '#ff5a5a' : pw > .4 ? '#ffd23f' : '#fff'); }
    if (pw > 0) { PP.rect(ball.x - 10, ball.y + 7, 20, 3, K); PP.rect(ball.x - 9, ball.y + 8, 18 * pw, 1, pw > .75 ? '#ff5a5a' : '#ffd23f'); } }
  PP.drawParts();
  /* HUD */ PP.rect(0, 0, W, 12, '#000a'); PP.text('HOLE ' + (hi + 1) + ' ' + hole.n, 4, 3, { c: '#ffd23f' }); PP.text('PAR ' + hole.par, 170, 3, { c: '#fff' });
  players.forEach((p, i) => { const tot = p.score.reduce((a, b) => a + b, 0), par = HOLES.slice(COURSES[course].a, COURSES[course].a + p.score.length).reduce((a, h) => a + h.par, 0), d = tot - par; PP.text((players.length > 1 ? p.n + ' ' : '') + 'SHOTS ' + p.st + ' ' + (d > 0 ? '+' + d : d === 0 ? 'E' : d), 316, 3 + i * 9, { a: 'r', c: i === cur && players.length > 1 ? p.col : '#fff' }); });
  if (msgT > 0) PP.text(msg, W / 2, 182, { a: 'c', s: 1.5, c: '#ffd23f', sh: K });
  if (state === 'card' || state === 'end') { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); const c = COURSES[course], hs = HOLES.slice(c.a, c.b), cols = hs.length, cw = Math.min(16, 250 / cols), x0 = W / 2 - (cols * cw + 40) / 2;
    PP.text(state === 'end' ? 'ROUND COMPLETE' : 'SCORECARD', W / 2, 30, { a: 'c', s: 2, c: '#ffd23f' });
    PP.text('HOLE', x0, 62, { c: '#aaa' }); PP.text('PAR', x0, 74, { c: '#aaa' }); hs.forEach((h, i) => { PP.text(String(c.a + i + 1), x0 + 30 + i * cw + cw / 2, 62, { a: 'c', c: '#aaa' }); PP.text(String(h.par), x0 + 30 + i * cw + cw / 2, 74, { a: 'c', c: '#fff' }); });
    players.forEach((p, k) => { PP.text(p.n, x0, 88 + k * 12, { c: p.col }); p.score.forEach((s, i) => { const d = s - hs[i].par; PP.text(String(s), x0 + 30 + i * cw + cw / 2, 88 + k * 12, { a: 'c', c: d < 0 ? '#8ae08a' : d === 0 ? '#fff' : '#ff8a8a' }); }); });
    players.forEach((p, k) => { const tot = p.score.reduce((a, b) => a + b, 0), par = hs.slice(0, p.score.length).reduce((a, h) => a + h.par, 0); PP.text(p.n + ' TOTAL ' + tot + ' (' + (tot - par > 0 ? '+' : '') + (tot - par === 0 ? 'EVEN' : tot - par) + ')', W / 2, 124 + k * 12, { a: 'c', c: p.col }); });
    if (state === 'end') { if (players.length > 1) { const a = players[0].score.reduce((x, y) => x + y, 0), b = players[1].score.reduce((x, y) => x + y, 0); PP.text(a === b ? 'A TIE!' : (a < b ? 'P1' : 'P2') + ' WINS!', W / 2, 152, { a: 'c', s: 2, c: '#ffd23f' }); } else PP.text('BEST ' + S.best[course], W / 2, 152, { a: 'c', c: '#aee0ff' }); }
    if (state === 'end' || card < 0) PP.text(state === 'end' ? 'TAP FOR MENU' : 'TAP FOR NEXT HOLE', W / 2, 178, { a: 'c', c: '#fff8' }); }
}
PP.loop(update, render);

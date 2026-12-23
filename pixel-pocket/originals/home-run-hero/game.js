/* Home Run Hero - an original Pixel Pocket batting game */
const W = 320, H = 200;
const g = ART.start(W, H, '#5ab85a'), K = '#1a1a2a', { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const GY = 160, PX = 74, MX = 262, ZT = 118, ZB = 148, CX = PX + 16;
const PARKS = [
  { n: 'SANDLOT', fence: 290, T: .95, mix: ['fast'], stars: [300, 800, 1500], sky: ['#78c8f8', '#c8ecff'] },
  { n: 'TOWN FIELD', fence: 310, T: .85, mix: ['fast', 'fast', 'change'], stars: [300, 750, 1400], sky: ['#68b8f0', '#b8e0ff'] },
  { n: 'CITY STADIUM', fence: 325, T: .78, mix: ['fast', 'change', 'curve'], stars: [300, 700, 1300], sky: ['#88a8d8', '#d0e0f8'] },
  { n: 'DESERT DIAMOND', fence: 335, T: .72, mix: ['fast', 'change', 'curve'], stars: [300, 650, 1200], sky: ['#f8b878', '#ffe0b0'] },
  { n: 'NIGHT GAME', fence: 345, T: .66, mix: ['fast', 'fast', 'change', 'curve'], stars: [250, 600, 1100], sky: ['#0a1a3a', '#2a3a6a'] },
  { n: 'ALL-STAR PARK', fence: 360, T: .6, mix: ['fast', 'change', 'curve', 'curve'], stars: [250, 550, 1000], sky: ['#5a9ae8', '#c8e0ff'] },
];
const PITCHES = 10;
let S = PP.load('home-run-hero', { open: 1, best: [], stars: [] });
let state = 'menu', pi = 0, P, phase, pt, ball, aim = 134, swingT = -1, n, score, hrs, streak, msg = '', msgT = 0, clock = 0, fly = null, ctl = null, result = null, log = [], popups = [], lastHit = null;
function start(i) { pi = i; P = PARKS[i]; n = 0; score = 0; hrs = 0; streak = 0; log = []; popups = []; state = 'play'; next(); PP.sfx('click'); }
function next() { if (n >= PITCHES) return end(); phase = 'wind'; pt = 0; swingT = -1; fly = null; lastHit = null;
  const type = P.mix[Math.floor(Math.random() * P.mix.length)], T = P.T * (type === 'change' ? 1.35 : type === 'curve' ? 1.15 : 1) * (.94 + Math.random() * .12);
  const endY = ZT + 6 + Math.random() * (ZB - ZT - 12); ball = { type, T, y0: GY - 38, endY, drop: type === 'curve' ? 16 + Math.random() * 8 : 0, x: MX - 14, y: GY - 38, t: 0 }; }
function ballAt(tt) { const k = tt / ball.T, x = (MX - 14) + (CX - (MX - 14)) * k; let y = ball.y0 + (ball.endY - ball.drop - ball.y0) * k + ball.drop * k * k * k; if (k <= 1) y -= Math.sin(k * Math.PI) * (ball.type === 'change' ? 10 : 4); return { x, y }; }
function swing(at) { if (swingT >= 0 || phase !== 'pitch') return; if (at != null) aim = Math.max(ZT, Math.min(ZB, at)); swingT = 0; PP.sfx('tick');
  // contact happens 0.08s into the swing
  const tc = ball.t + .08, e = tc - ball.T, b = ballAt(Math.min(ball.T, tc)), d = ball.endY - aim;
  ball.swing = { e, d }; }
function resolve() { const sw = ball.swing; n++;
  if (!sw || Math.abs(sw.e) > .12 || Math.abs(sw.d) > 10) { streak = 0; log.push('K'); lastHit = { k: 'STRIKE' }; msg = sw ? 'SWING AND A MISS' : 'STRIKE'; msgT = 1.2; PP.sfx('hit'); phase = 'after'; pt = 0; return; }
  if (Math.abs(sw.e) > .075) { streak = 0; log.push('F'); lastHit = { k: 'FOUL' }; msg = 'FOUL BALL - ' + (sw.e < 0 ? 'TOO EARLY' : 'TOO LATE'); msgT = 1.3; PP.sfx('pop'); fly = { x: 0, y: 0, vx: 60, vy: 120, foul: true, t: 0 }; phase = 'after'; pt = 0; return; }
  const ft = 1 - Math.pow(Math.abs(sw.e) / .075, 1.3) * .5, hq = 1 - Math.pow(Math.abs(sw.d) / 10, 1.5) * .4, q = ft * hq;
  const ang = Math.max(-8, Math.min(68, 27 - sw.d * 4)) * Math.PI / 180, v = 60 + 100 * Math.pow(q, 1.5); // ft/s units scaled
  const dist = ang <= 0 ? 40 + v * .5 : v * v * Math.sin(2 * ang) / 32 * .58 + 15;
  fly = { v, ang, dist, t: 0, x: 0, y: 0, T: Math.max(.8, 2 * v * Math.sin(Math.max(.08, ang)) / 32 * .7) };
  PP.sfx(q > .8 ? 'boom' : 'hit'); PP.shake(q > .8 ? 4 : 2); phase = 'fly'; pt = 0;
  const hr = dist >= P.fence && ang > 8 * Math.PI / 180;
  if (hr) { hrs++; streak++; const pts = Math.round(100 + (dist - P.fence) * 1.5) * (streak >= 3 ? 2 : 1); score += pts; lastHit = { k: 'HR', dist: Math.round(dist), pts }; log.push('H'); }
  else { streak = 0; const kind = ang < 8 * Math.PI / 180 ? (dist > 120 ? 'GROUND BALL HIT' : 'GROUNDER') : ang > 50 * Math.PI / 180 ? 'POP FLY' : dist > P.fence * .8 ? 'DEEP FLY' : 'BASE HIT'; const pts = kind === 'POP FLY' || kind === 'GROUNDER' ? 5 : Math.round(dist / 10); score += pts; lastHit = { k: kind, dist: Math.round(dist), pts }; log.push('S'); } }
function end() { const st = P.stars.filter(x => score >= x).length; result = { score, st, hrs }; if (st) S.open = Math.max(S.open, pi + 2); if (!S.best[pi] || score > S.best[pi]) S.best[pi] = score; S.stars[pi] = Math.max(S.stars[pi] || 0, st); PP.save('home-run-hero', S); state = 'done'; PP.sfx(st ? 'win' : 'lose'); if (st === 3) PP.burst(160, 80, 40, ['#ffd23f', '#fff'], 120, 1, 60); }
const MUS_G = PP.genSong('home-run-hero', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; popups.forEach(p => p.t -= dt); popups = popups.filter(p => p.t > 0);
  if (state !== 'play') return;
  const c = ctl ? ctl(ball, phase) : null;
  if (c) { if (c.aim != null) aim = c.aim; if (c.swing) swing(); }
  else { if (PP.down('ArrowUp', 'KeyW', 'up')) aim -= 70 * dt; if (PP.down('ArrowDown', 'KeyS', 'dn')) aim += 70 * dt;
    if (!PP.isTouch && PP.ptr.x > 30 && PP.ptr.x < 160 && PP.ptr.y > ZT - 20 && PP.ptr.y < ZB + 20 && (PP.ptr.mx !== PP.ptr.x || PP.ptr.my !== PP.ptr.y)) { aim = PP.ptr.y; } PP.ptr.mx = PP.ptr.x; PP.ptr.my = PP.ptr.y;
    aim = Math.max(ZT, Math.min(ZB, aim));
    if (PP.hit('Space', 'Enter', 'swing')) swing(); else if (PP.ptr.hit && PP.ptr.y > 16) swing(PP.isTouch || (PP.ptr.y > ZT - 20 && PP.ptr.y < ZB + 20) ? PP.ptr.y : null); }
  if (swingT >= 0) swingT += dt;
  pt += dt;
  if (phase === 'wind' && pt > 1.1) { phase = 'pitch'; pt = 0; ball.t = 0; PP.sfx('click'); }
  else if (phase === 'pitch') { ball.t += dt; const b = ballAt(Math.min(ball.t, ball.T + .3)); ball.x = b.x; ball.y = b.y; if (ball.t > ball.T + .12 || (ball.swing && ball.t > ball.T + ball.swing.e - .0 && swingT > .08)) resolve(); }
  else if (phase === 'fly') { fly.t += dt; if (fly.t > fly.T + 1.4) { phase = 'after'; pt = .6; } }
  else if (phase === 'after') { if (fly && fly.foul) fly.t += dt; if (pt > 1.3) next(); }
  if (phase === 'fly' && fly.t > fly.T && !fly.shown) { fly.shown = true; const h = lastHit; if (h.k === 'HR') { msg = 'HOME RUN!'; msgT = 1.6; PP.sfx('win'); PP.burst(160, 70, 30, ['#ffd23f', '#fff', '#ff5a5a'], 100, 1, 40); popups.push({ s: h.dist + ' FT  +' + h.pts + (streak >= 3 ? '  STREAK X2' : ''), t: 1.6, c: '#ffd23f' }); } else { msg = h.k; msgT = 1.4; popups.push({ s: h.dist + ' FT  +' + h.pts, t: 1.4, c: '#fff' }); } }
}
// ---------- drawing ----------
const HRB = { c: '#ffffff', t: 'helmet', hc: '#3f5af0', p: '#e8ecf8', b: '#2a2a4a' }, HRP = { c: '#f0483e', t: 'cap', hc: '#f0483e', p: '#e8ecf8', b: '#2a2a4a', h: '#2a2030' };
const batB = art('hrbat', 78, 18, c => { line(c, 3, 9, 30, 9, K, 8); line(c, 28, 9, 70, 9, K, 14); el(c, 71, 9, 6, 7, K); line(c, 3, 9, 30, 9, '#f0c078', 3); line(c, 30, 9, 70, 9, '#e8a04a', 9); line(c, 32, 6, 70, 6, '#ffdc9a', 3); el(c, 71, 9, 4, 5, '#e8a04a'); Q(c, 4, 6, 12, 6, '#f0483e'); });
function kidBat(x, y, sw, sc = 2) { const a = sw < 0 ? -2.2 : sw < .08 ? -2.2 + sw / .08 * 2.2 : sw < .2 ? -(sw - .08) / .12 * 1.1 : -1.1, k = sc * 1.24; ART.shade(x, y, 14 * k / 2.4, 2.4, .25); const hx = x + (sw < 0 ? 1 : 6) * k * .6, hy = y - 13 * k; if (sw < 0) ART.put(batB, hx + Math.cos(a) * 9 * k * .9, hy + Math.sin(a) * 9 * k * .9, .28 * k, { rot: a }); ART.man(HRB, sw < 0 ? 5 : 6, x, y, k); ART.puff(hx, hy, 1.9 * k, K); ART.puff(hx, hy, 1.4 * k, '#f8d0a8'); if (sw >= 0) { ART.put(batB, hx + Math.cos(a) * 9 * k * .9, hy + Math.sin(a) * 9 * k * .9, .28 * k, { rot: a }); if (sw < .2) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(hx, hy, 18 * k, a - .9, a); g.arc(hx, hy, 10 * k, a, a - .9, true); g.fill(); } } }
function pitcher(x, y, ph, tt) { const u = ph === 'wind' ? Math.min(1, tt / 1.1) : 1; ART.shade(x, y, 14, 2.4, .25); ART.man(HRP, ph === 'wind' ? (u < .55 ? 5 : u < .85 ? 8 : 4) : tt < .35 && ph === 'pitch' ? 6 : 5, x - (ph === 'wind' && u > .85 ? 3 : 0), y - (ph === 'wind' && u > .55 && u < .85 ? 1 : 0), 2.3, { flip: true }); }
const catA = { c: '#6a78a8', t: 'helmet', hc: '#3a3f68', p: '#8a96c0', b: '#2a2a4a' };
const HRS = [['#3a9cf0', '#d0f2ff'], ['#3aa8f0', '#d8f6e8'], ['#5a86e0', '#e0ecff'], ['#f08048', '#ffe8a8'], ['#141848', '#4a4a9a'], ['#4a7af0', '#ffe0f0']];
function field() { ART.bg('hrs' + pi, c => { ART.sky(c, 0, 0, W, 110, HRS[pi][0], HRS[pi][1], 14); if (pi === 4) { const r = ART.rnd(4); for (let i = 0; i < 60; i++) Q(c, r() * W, r() * 70, 1, 1, '#ffffff'); } }); if (pi !== 4) { ART.glow(270, 22, 50, '#fff8c0', .7); for (let i = 0; i < 3; i++) ART.stand('cloud', (i * 130 + clock * 3) % 400 - 40, 40 + i * 13, .8, { a: .9 }); }
  if (pi === 3) ART.roll(ART.hills('hrd', '#d87848', { y: 100, amp: 26, lit: '#ffb878' }), 0, 48, 70); else if (pi === 2 || pi === 4) ART.roll(ART.hills('hrc' + pi, pi === 4 ? '#2c2c6a' : '#88a0d0', { y: 110, town: 22, min: 30, max: 90, lights: .6 }), 40, 26, 100); else ART.roll(ART.hills('hrt', '#5aa890', { y: 90, amp: 16, trees: 'tree', n: 26, size: .9 }), pi * 60, 50, 80);
  if (pi === 4) for (const lx of [40, 280]) { PP.rect(lx - 1, 20, 4, 74, K); PP.rect(lx, 20, 2, 74, '#8a94c0'); PP.box(lx - 10, 12, 22, 11, '#4a5288', K); for (let q = 0; q < 6; q++) ART.puff(lx - 6 + (q % 3) * 7, 15 + (q / 3 | 0) * 5, 1.8, '#fffbd0'); ART.glow(lx + 1, 17, 34, '#fff8c0', .7); }
  if (pi >= 2) { ART.roll(ART.crowd(5 + pi), 0, 62 - (lastHit && lastHit.k === 'HR' && phase !== 'wind' ? Math.abs(Math.sin(clock * 9)) * 2 : 0), 36); }
  still('hrf' + pi, c => { const r = ART.rnd(8), d = pi === 3; Q(c, 0, 318, 960, 300, d ? '#8ac04a' : '#5ac04a'); for (let k = 0; k < 12; k++) { const x0 = 480 + (k - 6) * 60, x1 = 480 + (k - 6) * 190; if (k % 2) tri(c, [[x0, 318], [x0 + 60, 318], [x1 + 190, 600], [x1, 600]], d ? '#9acc58' : '#6ad056'); } for (let k = 0; k < 260; k++) { const x = r() * 960, y = 326 + r() * 270; Q(c, x, y, 2, 5, k % 2 ? '#3f9a3a' : '#a4ec7a'); }
    Q(c, 0, 276, 960, 45, K); if (pi === 0) { for (let x = 0; x < 960; x += 24) { Q(c, x + 1, 270 + (x / 24 % 2) * 4, 21, 50, '#c88a4a'); Q(c, x + 1, 270 + (x / 24 % 2) * 4, 4, 50, '#e8b070'); } Q(c, 0, 284, 960, 5, '#8a5428'); Q(c, 0, 306, 960, 5, '#8a5428'); } else { Q(c, 0, 279, 960, 38, '#2a7a5a'); Q(c, 0, 279, 960, 5, '#ffd23f'); for (let x = 0; x < 960; x += 80) Q(c, x, 284, 3, 33, '#1a5a44'); }
    for (const [x, w] of [[MX, 36], [PX, 54]]) { el(c, x * 3, (GY + 3) * 3, w * 3 + 4, 26, '#9a6238'); el(c, x * 3, (GY + 3) * 3, w * 3, 23, '#d8985a'); el(c, x * 3, (GY + 2) * 3, w * 2.6, 15, '#e8b078'); for (let k = 0; k < 24; k++) Q(c, x * 3 + (r() - .5) * w * 4, (GY + 3) * 3 + (r() - .5) * 26, 4, 2, '#b87844'); } tri(c, [[PX * 3 - 4, GY * 3 + 8], [PX * 3 + 44, GY * 3 + 8], [PX * 3 + 38, GY * 3 + 20], [PX * 3 + 2, GY * 3 + 20]], '#ffffff'); Q(c, MX * 3 - 16, GY * 3 + 4, 32, 6, '#ffffff'); });
  PP.box(W / 2 - 21, 91, 42, 13, '#24285c', K, '#7a8ad8'); PP.text(P.fence + 'FT', W / 2, 94, { a: 'c', c: '#fff' }); }
const bbA = art('hrball', 24, 24, c => { oe(c, 12, 12, 10, 10, '#ffffff'); el(c, 14, 15, 7, 6, '#dce4f4'); el(c, 11, 10, 7, 7, '#ffffff'); [[4, 5], [6, 8], [6, 12], [4, 16], [19, 6], [17, 9], [17, 13], [19, 17]].forEach(q => Q(c, q[0], q[1], 2, 2, '#f0483e')); });
function render() { ART.pace();
  if (!P) P = PARKS[0];
  field();
  if (state === 'menu') return menu();
  // strike zone guide
  PP.rect(CX - 11, ZT - 1, 22, ZB - ZT + 2, 'rgba(255,255,255,.14)'); for (const [q, w] of [[-1, 1], [1, -1]]) { PP.rect(CX + q * 11 - .5, ZT - 1, 1, 6, '#fff'); PP.rect(CX + q * 11 - .5, ZB - 5, 1, 6, '#fff'); PP.rect(CX + (q < 0 ? -11 : 6), ZT - 1, 5, 1, '#fff'); PP.rect(CX + (q < 0 ? -11 : 6), ZB, 5, 1, '#fff'); } 
  if (phase !== 'fly') { PP.rect(CX - 15, aim - 1, 30, 2.6, K); PP.rect(CX - 14, aim - .3, 28, 1.2, '#ffd23f'); tri(g, [[CX + 13, aim], [CX + 20, aim - 4], [CX + 20, aim + 4]], K); tri(g, [[CX + 14.6, aim], [CX + 19, aim - 2.6], [CX + 19, aim + 2.6]], '#ffd23f'); }
  // catcher
  ART.shade(PX - 42, GY, 13, 2.4, .25); ART.man(catA, 7, PX - 42, GY, 2); ART.puff(PX - 26, GY - 20, 5, K); ART.puff(PX - 26, GY - 20, 4, '#b8743a'); ART.puff(PX - 25, GY - 20, 2, '#8a5028');
  kidBat(PX - 14, GY, swingT);
  pitcher(MX, GY, phase, pt);
  if (phase === 'pitch' || (phase === 'after' && !fly && lastHit && lastHit.k === 'STRIKE' && pt < .3)) { const bx = phase === 'pitch' ? ball.x : PX - 30, by = phase === 'pitch' ? ball.y : ball.endY; ART.shade(bx, GY + 3, 4, 1.6, .3); if (phase === 'pitch') for (let q = 1; q < 5; q++) ART.puff(bx + q * 5, by - q * .5, 2.4 - q * .4, 'rgba(255,255,255,' + (.5 - q * .1) + ')'); ART.put(bbA, bx, by, .33, { rot: -clock * 18 }); }
  if (phase === 'fly' || (phase === 'after' && fly && !fly.foul)) flight();
  if (fly && fly.foul) { const t = fly.t; ART.put(bbA, PX + 10 + t * 40, ball.endY - t * 160 + t * t * 80, .33, { rot: clock * 14 }); }
  // HUD
  ART.hud(14); PP.text(P.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 112, 4, { c: '#ffd23f' }); PP.text('HR ' + hrs, 190, 4, { c: '#ff9a6a' });
  for (let k = 0; k < PITCHES; k++) { const l = log[k]; PP.rect(227 + k * 9, 3, 9, 8, K); PP.rect(228 + k * 9, 4, 7, 6, l === 'H' ? '#ffd23f' : l === 'S' ? '#5ad87a' : l === 'F' ? '#c8c8c8' : l === 'K' ? '#e85a5a' : '#ffffff33'); }
  if (phase === 'wind' && ball) PP.text(n === 0 ? (PP.isTouch ? 'TAP AT THE BALL HEIGHT TO SWING' : 'MOUSE OR ARROWS TO AIM - CLICK TO SWING') : 'PITCH ' + (n + 1) + ' OF ' + PITCHES, W / 2, 24, { a: 'c', c: '#fff', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', s: 2, c: msg === 'HOME RUN!' ? '#ffd23f' : '#fff', sh: K });
  popups.forEach((p, i) => PP.text(p.s, W / 2, 56 + i * 11, { a: 'c', c: p.c, sh: K }));
  PP.drawParts();
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); const r = result;
    ART.panel(30, 18, 260, 134, '#24285c'); PP.rect(31, 19, 258, 24, r.st ? '#8ae06a' : '#ffb0a0'); PP.text('GAME OVER', W / 2, 24, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + r.score, W / 2, 50, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text(r.hrs + ' HOME RUN' + (r.hrs === 1 ? '' : 'S'), W / 2, 70, { a: 'c', c: '#ff9a6a' });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 88, k < r.st, .85); }
    PP.text('STARS AT ' + P.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8c8e8' }); const nx = r.st && pi < PARKS.length - 1;
    if (nx && PP.button('NEXT PARK', 40, 122, 76, 22, { fill: '#ffd23f' })) start(pi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(pi); if (PP.button('PARKS', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch) PP.drawV();
}
function flight() { // inset view of the ball's flight
  const bx = 150, by = 18, bw = 166, bh = 72; ART.panel(bx, by, bw, bh, '#6ac0f8'); ART.stand('cloud', bx + 46, by + 26, .5); ART.stand('cloud', bx + 104, by + 34, .4); const sc = (bw - 12) / Math.max(P.fence + 40, fly.dist + 20), gy = by + bh - 10;
  PP.rect(bx + 1, gy, bw - 2, 9, '#5ac04a'); PP.rect(bx + 1, gy, bw - 2, 2, '#a4ec7a'); const fx = bx + 6 + P.fence * sc; PP.rect(fx - 1, gy - 11, 5, 12, K); PP.rect(fx, gy - 10, 3, 10, '#2a9a5a'); PP.rect(fx, gy - 10, 3, 2, '#ffd23f'); PP.text(String(P.fence), fx + 1, gy - 18, { a: 'c', c: K });
  const k = Math.min(1, fly.t / fly.T), d = fly.dist * k, hmax = Math.max(4, fly.dist * Math.tan(fly.ang) / 4 * sc), h = 4 * hmax * k * (1 - k);
  g.strokeStyle = '#ffffffaa'; g.lineWidth = 1; g.beginPath(); for (let q = 0; q <= k; q += .02) { g.lineTo(bx + 6 + fly.dist * q * sc, gy - 4 * hmax * q * (1 - q)); } g.stroke();
  ART.put(bbA, bx + 6 + d * sc, gy - h, .3, { rot: clock * 12 }); PP.text(Math.round(d) + ' FT', bx + bw - 4, by + 4, { a: 'r', c: K }); }
function menu() { ART.title(['HOME RUN HERO'], 7, ['#ffd23f'], clock, 2.6);
  kidBat(156, 73, (clock % 2.5) < .6 ? clock % 2.5 : -1, 1.4);
  PARKS.forEach((Pk, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#c8f0a8' })) start(i);
    if (open) { PP.text(Pk.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 34 - 2 + k * 14, y + 21 + 4, k < (S.stars[i] || 0), .5); PP.text(S.best[i] ? String(S.best[i]) : 'FENCE ' + Pk.fence, x + 46, y + 35, { a: 'c', c: '#2a4a2a' }); } }); }
PP.loop(update, render);

/* Home Run Hero - an original Pixel Pocket batting game */
const W = 320, H = 200;
PP.screen(W, H, '#5ab85a');
const g = PP.x, K = '#1a1a2a', GY = 160, PX = 74, MX = 262, ZT = 118, ZB = 148, CX = PX + 16;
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
function kidBat(x, y, sw, sc = 2) { // batter facing right
  g.save(); g.translate(x, y); g.scale(sc, sc); x = 0; y = 0;
  PP.rect(x - 4, y - 8, 3, 8, '#e8e8f0'); PP.rect(x + 1, y - 8, 3, 8, '#e8e8f0'); PP.rect(x - 5, y - 1, 4, 2, K); PP.rect(x + 1, y - 1, 4, 2, K);
  PP.rect(x - 5, y - 18, 10, 10, '#e8e8f0'); PP.rect(x - 5, y - 15, 10, 2, '#e85a5a'); PP.rect(x - 4, y - 25, 8, 7, '#f0c8a0'); PP.rect(x - 5, y - 27, 10, 4, '#2a4ae8'); PP.rect(x + 3, y - 25, 4, 2, '#2a4ae8'); PP.rect(x + 2, y - 22, 1, 1, K);
  const a = sw < 0 ? -2.2 : sw < .08 ? -2.2 + sw / .08 * 2.2 : sw < .2 ? -(sw - .08) / .12 * 1.1 : -1.1; // bat angle
  const hx = x + 2, hy = y - 14; g.save(); g.translate(hx, hy); g.rotate(a); PP.rect(0, -1.5, 18, 3, '#c8904a'); PP.rect(12, -2, 6, 4, '#b8803a'); PP.rect(-1, -1, 3, 2, K); g.restore(); PP.rect(hx - 2, hy - 2, 4, 4, '#f0c8a0'); g.restore(); }
function pitcher(x, y, ph, tt) { g.save(); g.translate(x, y); g.scale(2, 2); x = 0; y = 0; const wind = ph === 'wind' ? tt / 1.1 : 1; const arm = ph === 'wind' ? -Math.PI / 2 - wind * 2 : ph === 'pitch' && tt < .2 ? .5 : .9;
  PP.rect(x - 4, y - 8, 3, 8, '#e8e8f0'); PP.rect(x + 1, y - 8, 3, 8, '#e8e8f0'); PP.rect(x - 5, y - 18, 10, 10, '#e8e8f0'); PP.rect(x - 5, y - 15, 10, 2, '#3a7ad8'); PP.rect(x - 4, y - 25, 8, 7, '#d8a878'); PP.rect(x - 5, y - 27, 10, 3, '#3a7ad8'); PP.rect(x - 8, y - 26, 4, 1, '#3a7ad8'); PP.rect(x - 3, y - 22, 1, 1, K);
  g.save(); g.translate(x + 3, y - 16); g.rotate(arm); PP.rect(0, -1, 9, 2, '#d8a878'); g.restore(); PP.rect(x - 9, y - 15, 4, 4, '#8a5a2a'); g.restore(); }
function field() { const sk = g.createLinearGradient(0, 0, 0, 110); sk.addColorStop(0, P.sky[0]); sk.addColorStop(1, P.sky[1]); g.fillStyle = sk; g.fillRect(0, 0, W, 110);
  if (pi === 4) { for (let i = 0; i < 30; i++) PP.rect((i * 67) % W, (i * 23) % 50, 1, 1, '#fff'); for (const lx of [40, 280]) { PP.rect(lx, 20, 2, 70, '#5a5a6a'); PP.rect(lx - 8, 16, 18, 6, '#fff8c8'); g.fillStyle = 'rgba(255,250,200,.1)'; g.beginPath(); g.moveTo(lx - 8, 22); g.lineTo(lx - 60, 160); g.lineTo(lx + 60, 160); g.lineTo(lx + 10, 22); g.fill(); } }
  else if (pi === 3) { g.fillStyle = '#d8985a'; g.beginPath(); g.moveTo(0, 110); g.lineTo(60, 76); g.lineTo(110, 110); g.fill(); g.beginPath(); g.moveTo(200, 110); g.lineTo(260, 70); g.lineTo(320, 110); g.fill(); }
  else { g.fillStyle = '#ffffffcc'; for (const [cx, cy] of [[60, 34], [230, 44]]) { g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 10, cy - 3, 10, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 20, cy, 7, 0, 7); g.fill(); } }
  // stands
  if (pi >= 2) { PP.rect(0, 70, W, 34, pi === 4 ? '#2a2a4a' : '#5a6a8a'); for (let i = 0; i < 80; i++) PP.rect((i * 13) % W, 74 + (i * 7) % 26, 3, 3, ['#e85a5a', '#ffd23f', '#5a8ae8', '#f0f0f0', '#5ad87a'][i % 5]); }
  PP.rect(0, 98, W, 8, '#2a6a3a'); PP.rect(0, 98, W, 1, '#ffd23f'); PP.rect(W / 2 - 17, 90, 34, 10, '#1a4a2a'); PP.text(P.fence + 'FT', W / 2, 92, { a: 'c', c: '#fff' });
  if (pi === 0) { PP.rect(0, 92, W, 14, '#a8784a'); for (let x = 0; x < W; x += 8) PP.rect(x, 92, 1, 14, '#8a5a3a'); }
  PP.rect(0, 106, W, 94, '#5ab85a'); for (let x = 0; x < W; x += 20) PP.rect(x, 106, 10, 94, '#52ac52');
  g.fillStyle = '#c89a6a'; g.beginPath(); g.ellipse(MX, GY + 2, 34, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(PX, GY + 4, 50, 8, 0, 0, 7); g.fill(); PP.rect(PX - 6, GY + 2, 12, 3, '#fff'); PP.rect(MX - 5, GY, 10, 2, '#fff'); }
function render() {
  if (!P) P = PARKS[0];
  field();
  if (state === 'menu') return menu();
  // strike zone guide
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(CX - 10.5, ZT - .5, 21, ZB - ZT); 
  if (phase !== 'fly') { PP.rect(CX - 14, aim, 28, 1, '#ffd23f'); PP.rect(CX + 14, aim - 2, 3, 5, '#ffd23f'); }
  // catcher
  g.save(); g.translate(PX - 40, GY); g.scale(2, 2); PP.rect(-5, -10, 10, 10, '#8a8a9a'); PP.rect(-4, -16, 8, 6, '#3a3a4a'); PP.rect(4, -10, 4, 4, '#8a5a2a'); g.restore();
  kidBat(PX - 14, GY, swingT);
  pitcher(MX, GY, phase, pt);
  if (phase === 'pitch' || (phase === 'after' && !fly && lastHit && lastHit.k === 'STRIKE' && pt < .3)) { const bx = phase === 'pitch' ? ball.x : PX - 30, by = phase === 'pitch' ? ball.y : ball.endY; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(bx, GY + 3, 3, 1.5, 0, 0, 7); g.fill(); PP.rect(bx - 2, by - 2, 4, 4, '#fff'); PP.rect(bx - 1, by - 1, 1, 2, '#e85a5a'); }
  if (phase === 'fly' || (phase === 'after' && fly && !fly.foul)) flight();
  if (fly && fly.foul) { const t = fly.t; PP.rect(PX + 10 + t * 40, ball.endY - t * 160 + t * t * 80, 3, 3, '#fff'); }
  // HUD
  PP.rect(0, 0, W, 14, 'rgba(20,20,40,.65)'); PP.text(P.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 112, 4, { c: '#ffd23f' }); PP.text('HR ' + hrs, 190, 4, { c: '#ff9a6a' });
  for (let k = 0; k < PITCHES; k++) { const l = log[k]; PP.rect(228 + k * 9, 4, 7, 6, l === 'H' ? '#ffd23f' : l === 'S' ? '#5ad87a' : l === 'F' ? '#c8c8c8' : l === 'K' ? '#e85a5a' : '#ffffff33'); }
  if (phase === 'wind' && ball) PP.text(n === 0 ? (PP.isTouch ? 'TAP AT THE BALL HEIGHT TO SWING' : 'AIM WITH THE MOUSE OR ARROWS - CLICK OR SPACE TO SWING') : 'PITCH ' + (n + 1) + ' OF ' + PITCHES, W / 2, 24, { a: 'c', c: '#fff', sh: K });
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', s: 2, c: msg === 'HOME RUN!' ? '#ffd23f' : '#fff', sh: K });
  popups.forEach((p, i) => PP.text(p.s, W / 2, 56 + i * 11, { a: 'c', c: p.c, sh: K }));
  PP.drawParts();
  if (state === 'done') { g.fillStyle = 'rgba(20,20,40,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text('GAME OVER', W / 2, 26, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('SCORE ' + r.score, W / 2, 50, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text(r.hrs + ' HOME RUN' + (r.hrs === 1 ? '' : 'S'), W / 2, 70, { a: 'c', c: '#ff9a6a' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#3a3a5a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 92 + Math.sin(an) * rr); } g.fill(); }
    PP.text('STARS AT ' + P.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8c8e8' }); const nx = r.st && pi < PARKS.length - 1;
    if (nx && PP.button('NEXT PARK', 40, 122, 76, 22, { fill: '#ffd23f' })) start(pi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(pi); if (PP.button('PARKS', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch) PP.drawV();
}
function flight() { // inset view of the ball's flight
  const bx = 150, by = 18, bw = 166, bh = 72; PP.box(bx, by, bw, bh, '#78c8f8', K); const sc = (bw - 12) / Math.max(P.fence + 40, fly.dist + 20), gy = by + bh - 10;
  PP.rect(bx + 2, gy, bw - 4, 8, '#5ab85a'); const fx = bx + 6 + P.fence * sc; PP.rect(fx, gy - 10, 3, 10, '#2a6a3a'); PP.text(String(P.fence), fx + 1, gy - 18, { a: 'c', c: K });
  const k = Math.min(1, fly.t / fly.T), d = fly.dist * k, hmax = Math.max(4, fly.dist * Math.tan(fly.ang) / 4 * sc), h = 4 * hmax * k * (1 - k);
  g.strokeStyle = '#ffffffaa'; g.lineWidth = 1; g.beginPath(); for (let q = 0; q <= k; q += .02) { g.lineTo(bx + 6 + fly.dist * q * sc, gy - 4 * hmax * q * (1 - q)); } g.stroke();
  PP.rect(bx + 6 + d * sc - 2, gy - h - 2, 4, 4, '#fff'); PP.text(Math.round(d) + ' FT', bx + bw - 4, by + 4, { a: 'r', c: K }); }
function menu() { g.fillStyle = 'rgba(20,20,40,.4)'; g.fillRect(0, 0, W, H); PP.text('HOME RUN HERO', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  kidBat(156, 72, (clock % 2.5) < .6 ? clock % 2.5 : -1, 1.4);
  PARKS.forEach((Pk, i) => { const x = 14 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#c8f0a8' })) start(i);
    if (open) { PP.text(Pk.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 21, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000033'); PP.text(S.best[i] ? String(S.best[i]) : 'FENCE ' + Pk.fence, x + 46, y + 35, { a: 'c', c: '#2a4a2a' }); } }); }
PP.loop(update, render);

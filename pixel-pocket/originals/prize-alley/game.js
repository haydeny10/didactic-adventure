/* Prize Alley - an original Pixel Pocket arcade game */
const W = 320, H = 200;
PP.screen(W, H, '#2a1a4a'); PP.wide = 'in';
const g = PP.x, K = '#1a1028', BCX = 160, BCY = 60;
const LANES = [
  { n: 'LANE 1', hz: 0.7, target: 120, c: '#ff5a8a' }, { n: 'LANE 2', hz: 0.8, target: 150, c: '#5ac8ff' }, { n: 'LANE 3', hz: 0.9, target: 180, c: '#5ad87a' },
  { n: 'LANE 4', hz: 1.0, target: 200, c: '#ffd23f' }, { n: 'LANE 5', hz: 1.1, target: 220, c: '#c87aff' }, { n: 'LANE 6', hz: 1.2, target: 240, c: '#ff9a4a' },
];
const PRIZES = [['STICKER', 20], ['YOYO', 40], ['RUBBER DUCK', 60], ['KAZOO', 80], ['SUNGLASSES', 120], ['ROBOT', 160], ['ROCKET', 200], ['TEDDY BEAR', 260], ['GUITAR', 320], ['UNICORN', 400], ['DRAGON', 500], ['TROPHY', 650]];
const BALLS = 9;
let S = PP.load('prize-alley', { open: 1, best: [], stars: [], tickets: 0, owned: [] });
let state = 'menu', li = 0, L, aim = 0, power = 0, charging = false, chargeT = 0, ball = null, n, score, popups = [], clock = 0, ctl = null, result = null, log = [];
function start(i) { li = i; L = LANES[i]; n = 0; score = 0; ball = null; log = []; popups = []; state = 'aim'; aim = 0; charging = false; PP.sfx('click'); }
function release() { if (!charging) return; charging = false; const p = power; const tx = BCX + aim * 52 + (Math.random() - .5) * 5, ty = 96 - p * 86 + (Math.random() - .5) * 5;
  ball = { t: 0, x0: 160 + aim * 30, tx, ty, p }; state = 'roll'; PP.sfx('jump'); }
function zone(x, y) { for (const sx of [-1, 1]) if (Math.hypot(x - (BCX + sx * 44), y - 22) < 5.5) return 100; if (Math.hypot(x - BCX, y - 26) < 6) return 50;
  const d = Math.hypot(x - BCX, y - BCY); if (d < 8) return 40; if (d < 16) return 30; if (d < 25) return 20; if (y > 36 && y < 90 && Math.abs(x - BCX) < 46) return 10; return 0; }
const MUS_G = PP.genSong('prize-alley', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; popups.forEach(p => p.t -= dt); popups = popups.filter(p => p.t > 0);
  if (state === 'aim') {
    const c = ctl ? ctl() : null;
    if (c) { aim = c.aim; if (c.hold && !charging) { charging = true; chargeT = 0; } if (charging) { chargeT += dt; power = .5 - .5 * Math.cos(chargeT * L.hz * Math.PI * 2); } if (c.release) release(); return; }
    if (PP.down('ArrowLeft', 'KeyA')) aim -= dt * 1.2; if (PP.down('ArrowRight', 'KeyD')) aim += dt * 1.2;
    if (PP.ptr.down && PP.ptr.y > 100) aim = (PP.ptr.x - 160) / 60; else if (!PP.isTouch && PP.ptr.y > 100 && PP.ptr.y < 196) aim = (PP.ptr.x - 160) / 60;
    aim = Math.max(-1, Math.min(1, aim));
    const hold = PP.down('Space') || (PP.ptr.down && PP.ptr.y > 100);
    if (hold && !charging) { charging = true; chargeT = 0; PP.sfx('tick'); }
    if (charging) { chargeT += dt; power = .5 - .5 * Math.cos(chargeT * L.hz * Math.PI * 2); if (!hold) release(); }
  } else if (state === 'roll') { ball.t += dt;
    if (ball.t > 1.25 && !ball.done) { ball.done = true; const z = zone(ball.tx, ball.ty); score += z; log.push(z); n++; popups.push({ s: z ? '+' + z : 'MISS', t: 1, c: z >= 50 ? '#ffd23f' : '#fff', x: ball.tx, y: ball.ty - 8 }); PP.sfx(z >= 100 ? 'win' : z >= 50 ? 'power' : z ? 'coin' : 'hit'); if (z >= 50) PP.burst(ball.tx, ball.ty, 20, ['#ffd23f', '#fff', L.c], 60, .6, 20); }
    if (ball.t > 1.8) { ball = null; if (n >= BALLS) end(); else state = 'aim'; } }
}
function end() { const st = [0, 60, 120].filter(k => score >= L.target + k).length; const tk = Math.round(score / 10) + st * 5; S.tickets += tk; if (st) S.open = Math.max(S.open, li + 2); S.stars[li] = Math.max(S.stars[li] || 0, st); if (!S.best[li] || score > S.best[li]) S.best[li] = score; PP.save('prize-alley', S); result = { st, tk }; state = 'done'; PP.sfx(st ? 'win' : 'lose'); }
// ---------- drawing ----------
function prizeIcon(i, x, y) { const c = ['#ff5a8a', '#5ac8ff', '#ffd23f', '#ff9a4a', '#2a2a3a', '#a8a8b8', '#ff5a5a', '#b87a4a', '#c8503a', '#f4f4f4', '#5ad87a', '#ffd23f'][i];
  switch (i) { case 0: g.fillStyle = c; g.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 3 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); break;
    case 1: g.fillStyle = c; g.beginPath(); g.arc(x, y + 2, 5, 0, 7); g.fill(); PP.rect(x, y - 8, 1, 6, '#fff'); break;
    case 2: PP.rect(x - 5, y, 9, 5, c); PP.rect(x, y - 5, 5, 5, c); PP.rect(x + 5, y - 3, 2, 2, '#ff8a2a'); PP.rect(x + 2, y - 4, 1, 1, K); break;
    case 3: PP.rect(x - 6, y - 1, 10, 3, c); g.fillStyle = c; g.beginPath(); g.moveTo(x + 3, y - 2); g.lineTo(x + 8, y - 5); g.lineTo(x + 8, y + 5); g.lineTo(x + 3, y + 3); g.fill(); break;
    case 4: PP.rect(x - 7, y - 2, 6, 4, c); PP.rect(x + 1, y - 2, 6, 4, c); PP.rect(x - 1, y - 2, 2, 1, c); break;
    case 5: PP.rect(x - 4, y - 3, 8, 8, c); PP.rect(x - 3, y - 8, 6, 5, c); PP.rect(x - 2, y - 7, 1, 1, '#5ad8ff'); PP.rect(x + 1, y - 7, 1, 1, '#5ad8ff'); PP.rect(x, y - 10, 1, 2, c); break;
    case 6: PP.rect(x - 2, y - 7, 4, 11, '#f4f4f4'); PP.rect(x - 2, y - 9, 4, 2, c); PP.rect(x - 4, y + 1, 2, 4, c); PP.rect(x + 2, y + 1, 2, 4, c); PP.rect(x - 1, y + 4, 2, 2, '#ffd23f'); break;
    case 7: g.fillStyle = c; g.beginPath(); g.arc(x, y + 2, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 4, 4, 0, 7); g.fill(); g.beginPath(); g.arc(x - 3, y - 7, 2, 0, 7); g.fill(); g.beginPath(); g.arc(x + 3, y - 7, 2, 0, 7); g.fill(); PP.rect(x - 1, y - 4, 1, 1, K); PP.rect(x + 1, y - 4, 1, 1, K); break;
    case 8: g.fillStyle = c; g.beginPath(); g.arc(x - 1, y + 3, 4, 0, 7); g.fill(); PP.rect(x + 1, y - 8, 2, 10, '#7a4a2a'); PP.rect(x - 2, y + 2, 2, 2, K); break;
    case 9: PP.rect(x - 5, y - 2, 10, 5, c); PP.rect(x + 3, y - 6, 4, 5, c); PP.rect(x + 5, y - 9, 1, 3, '#ffd23f'); PP.rect(x - 6, y - 3, 3, 3, '#ff9ad8'); PP.rect(x - 4, y + 3, 2, 3, c); PP.rect(x + 2, y + 3, 2, 3, c); break;
    case 10: PP.rect(x - 5, y - 2, 10, 6, c); PP.rect(x + 3, y - 6, 5, 5, c); PP.rect(x - 7, y - 5, 4, 4, '#3aa85a'); PP.rect(x + 6, y - 5, 1, 1, K); PP.rect(x - 4, y + 4, 2, 2, c); PP.rect(x + 2, y + 4, 2, 2, c); break;
    case 11: PP.rect(x - 4, y - 7, 8, 6, c); PP.rect(x - 1, y - 1, 2, 4, c); PP.rect(x - 4, y + 3, 8, 2, '#b8901a'); PP.rect(x - 6, y - 6, 2, 3, c); PP.rect(x + 4, y - 6, 2, 3, c); break; } }
function scene() { g.fillStyle = '#2a1a4a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) PP.rect(i * 20 + 4, 2, 10, 3, (Math.floor(clock * 4) + i) % 3 ? '#ff5aaa55' : '#ffd23f'); }
function alley() { const c = L.c;
  // cabinet + board
  PP.rect(92, 8, 136, 92, '#3a2a5a'); PP.rect(96, 10, 128, 88, '#1a1030'); g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(93, 9, 134, 90);
  g.fillStyle = '#4a3a7a'; g.beginPath(); g.arc(BCX, BCY, 25, 0, 7); g.fill(); g.fillStyle = '#5a4a9a'; g.beginPath(); g.arc(BCX, BCY, 16, 0, 7); g.fill(); g.fillStyle = '#6a5ab8'; g.beginPath(); g.arc(BCX, BCY, 8, 0, 7); g.fill();
  for (const [r, cc] of [[25, '#ff8aaa'], [16, '#8ad8ff'], [8, '#ffd23f']]) { g.strokeStyle = cc; g.lineWidth = 1; g.beginPath(); g.arc(BCX, BCY, r, 0, 7); g.stroke(); }
  g.fillStyle = K; g.beginPath(); g.arc(BCX, BCY, 4, 0, 7); g.fill(); g.beginPath(); g.arc(BCX, 26, 6, 0, 7); g.fill(); g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(BCX, 26, 6, 0, 7); g.stroke();
  for (const sx of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.arc(BCX + sx * 44, 22, 5.5, 0, 7); g.fill(); g.strokeStyle = '#ff5a5a'; g.beginPath(); g.arc(BCX + sx * 44, 22, 5.5, 0, 7); g.stroke(); PP.text('100', BCX + sx * 44, 30, { a: 'c', c: '#ff8a8a' }); }
  PP.text('50', BCX - 16, 23, { a: 'c', c: '#ffd23f' }); [['40', '#ffd23f'], ['30', '#8ad8ff'], ['20', '#ff8aaa'], ['10', '#c8b8e8']].forEach(([v, cc], k) => { PP.rect(BCX - 50 + k * 26, 88, 4, 4, cc); PP.text(v, BCX - 44 + k * 26, 87, { c: cc }); });
  // ramp + lane
  PP.rect(108, 96, 104, 6, '#8a6a4a'); g.fillStyle = '#c89a5a'; g.beginPath(); g.moveTo(112, 102); g.lineTo(208, 102); g.lineTo(250, 200); g.lineTo(70, 200); g.fill();
  for (let k = 0; k < 7; k++) { const t = k / 6; g.strokeStyle = '#b8884a'; g.lineWidth = 1; g.beginPath(); g.moveTo(112 + t * 96, 102); g.lineTo(70 + t * 180, 200); g.stroke(); }
  g.fillStyle = c; g.beginPath(); g.moveTo(106, 102); g.lineTo(112, 102); g.lineTo(70, 200); g.lineTo(58, 200); g.fill(); g.beginPath(); g.moveTo(208, 102); g.lineTo(214, 102); g.lineTo(262, 200); g.lineTo(250, 200); g.fill();
  PP.rect(140, 102, 40, 4, '#a8783a'); }
function render() { if (!L) L = LANES[0]; scene();
  if (state === 'menu') return menu(); if (state === 'shop') return shop();
  alley();
  // aim guide + ball in hand
  if (state === 'aim') { const bx = 160 + aim * 60; g.setLineDash([3, 3]); g.strokeStyle = '#ffffff55'; g.beginPath(); g.moveTo(bx, 186); g.lineTo(160 + aim * 30, 104); g.stroke(); g.setLineDash([]);
    ballDraw(bx, 186, 6); PP.rect(276, 104, 12, 80, '#1a1030'); PP.rect(277, 105, 10, 78, '#3a2a5a'); const ph = charging ? power : 0; for (let k = 0; k < 78 * ph; k += 3) PP.rect(278, 182 - k, 8, 2, k > 60 ? '#ff5a5a' : k > 35 ? '#ffd23f' : '#5ad87a'); PP.text('POWER', 282, 96, { a: 'c', c: '#fff' }); }
  if (ball) { const t = ball.t; if (t < .7) { const k = t / .7, y = 186 - k * 82, x = (160 + aim * 60) + (ball.x0 - (160 + aim * 60)) * k; ballDraw(x, y, 6 - k * 3); }
    else if (t < 1.25) { const k = (t - .7) / .55, x = ball.x0 + (ball.tx - ball.x0) * k, y = 102 + (ball.ty - 102) * k - Math.sin(k * Math.PI) * 26; ballDraw(x, y, 3); }
    else if (t < 1.5) ballDraw(ball.tx, ball.ty + (t - 1.25) * 12, 3 * (1 - (t - 1.25) * 3)); }
  popups.forEach(p => PP.text(p.s, p.x, p.y - (1 - p.t) * 10, { a: 'c', c: p.c, sh: K }));
  PP.drawParts();
  PP.text(L.n, 6, 12, { c: L.c }); PP.text('SCORE', 6, 26, { c: '#c8b8e8' }); PP.text(String(score), 6, 36, { s: 2, c: '#ffd23f' }); PP.text('TARGET ' + L.target, 6, 56, { c: '#c8b8e8' });
  PP.text('BALLS', 6, 72, { c: '#c8b8e8' }); for (let k = 0; k < BALLS; k++) ballDraw(10 + (k % 5) * 12, 86 + Math.floor(k / 5) * 12, 4, k < n);
  PP.text('TICKETS', 316, 12, { a: 'r', c: '#ffd23f' }); PP.text(String(S.tickets), 316, 22, { a: 'r', c: '#fff' });
  log.forEach((z, k) => PP.text(String(z), 316, 40 + k * 8, { a: 'r', c: z >= 50 ? '#ffd23f' : '#c8b8e8' }));
  if (state === 'aim' && n === 0 && !charging) PP.text(PP.isTouch ? 'HOLD ON THE LANE - RELEASE TO ROLL' : 'AIM WITH MOUSE OR ARROWS - HOLD AND RELEASE TO ROLL', W / 2, 192, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(26,16,40,.85)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text('GAME OVER', W / 2, 24, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('SCORE ' + score, W / 2, 48, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#3a3a5a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 78 + Math.sin(an) * rr); } g.fill(); }
    PP.text('STARS AT ' + L.target + '  ' + (L.target + 60) + '  ' + (L.target + 120), W / 2, 94, { a: 'c', c: '#c8b8e8' }); PP.text('+' + r.tk + ' TICKETS', W / 2, 106, { a: 'c', c: '#5ad87a' });
    const nx = r.st && li < LANES.length - 1; if (nx && PP.button('NEXT LANE', 40, 122, 76, 22, { fill: '#ffd23f' })) start(li + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(li); if (PP.button('MENU', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); } }
function ballDraw(x, y, r, used) { g.fillStyle = used ? '#4a3a6a' : '#e8e0f8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (!used && r > 2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .35, 0, 7); g.fill(); } }
function menu() { PP.text('PRIZE ALLEY', W / 2, 12, { a: 'c', s: 3, c: '#ffd23f', sh: '#ff5aaa' }); PP.text('TICKETS ' + S.tickets, W / 2, 40, { a: 'c', c: '#fff' });
  LANES.forEach((Ln, i) => { const x = 14 + (i % 3) * 100, y = 54 + Math.floor(i / 3) * 52, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 44, { disabled: !open, fill: '#e8d8ff' })) start(i);
    if (open) { PP.rect(x + 6, y + 6, 80, 9, Ln.c); PP.text(Ln.n, x + 46, y + 7, { a: 'c', c: K }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 19, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000033'); PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'TARGET ' + Ln.target, x + 46, y + 31, { a: 'c', c: '#3a2a5a' }); } });
  if (PP.button('PRIZE COUNTER', 100, 166, 120, 24, { fill: '#ffd23f' })) state = 'shop'; }
function shop() { PP.text('PRIZE COUNTER', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f', sh: '#ff5aaa' }); PP.text('TICKETS ' + S.tickets, W / 2, 28, { a: 'c', c: '#fff' });
  PRIZES.forEach(([nm, cost], i) => { const x = 10 + (i % 4) * 76, y = 40 + Math.floor(i / 4) * 46, own = S.owned.includes(i);
    PP.box(x, y, 70, 40, own ? '#4a3a7a' : '#3a2a5a', '#ffd23f33'); prizeIcon(i, x + 35, y + 14); PP.text(nm, x + 35, y + 24, { a: 'c', c: '#fff' });
    if (own) PP.text('OWNED', x + 35, y + 32, { a: 'c', c: '#5ad87a' }); else if (PP.button(cost + ' T', x + 15, y + 30, 40, 9, { disabled: S.tickets < cost, fill: '#ffd23f' })) { S.tickets -= cost; S.owned.push(i); PP.save('prize-alley', S); PP.sfx('win'); PP.burst(x + 35, y + 14, 20, ['#ffd23f', '#fff'], 60, .6, 20); } });
  PP.drawParts(); if (PP.button('BACK', 130, 180, 60, 16)) state = 'menu'; }
PP.loop(update, render);

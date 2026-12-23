/* Prize Alley - an original Pixel Pocket arcade game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a2a8a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
 PP.wide = 'in';
const BCX = 160, BCY = 60;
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
const prizeA = i => art('pz' + i, 78, 78, c => { const X = 39, S9 = (a, b, r, R, n = 5) => [...Array(n * 2)].map((_, k) => { const t = -1.571 + k * Math.PI / n, q = k % 2 ? r : R; return [a + Math.cos(t) * q, b + Math.sin(t) * q]; }), B = (x, y, w, h, f, l = ART.mix(f, '#ffffff', .5)) => { Q(c, x - 3, y - 3, w + 6, h + 6, K); Q(c, x, y, w, h, f); Q(c, x, y, w, 4, l); }, E = (x, y, r, R, f) => { el(c, x, y, r + 3, R + 3, K); el(c, x, y, r, R, f); el(c, x - r * .35, y - R * .4, r * .35, R * .25, ART.mix(f, '#ffffff', .6)); }, eye = (x, y) => { el(c, x, y, 3, 4, K); el(c, x - 1, y - 1, 1, 1, '#fff'); };
  if (i === 0) { tri(c, S9(X, 41, 18, 37), K); tri(c, S9(X, 41, 15, 31), '#ff5a9a'); tri(c, S9(X, 41, 10, 20), '#ffb0d0'); eye(32, 40); eye(46, 40); el(c, 39, 48, 5, 3, K); }
  else if (i === 1) { line(c, 39, 2, 39, 30, '#ffffff', 3); E(39, 46, 24, 24, '#4ab8ff'); E(39, 46, 13, 13, '#ffe95a'); tri(c, S9(39, 46, 4, 9), '#ff5a6a'); }
  else if (i === 2) { E(34, 50, 27, 18, '#ffd92a'); tri(c, [[4, 34], [18, 44], [10, 56]], K); tri(c, [[9, 40], [18, 46], [13, 54]], '#ffd92a'); E(50, 27, 16, 15, '#ffd92a'); tri(c, [[62, 24], [77, 29], [62, 36]], K); tri(c, [[63, 26], [73, 30], [63, 34]], '#ff8a2a'); eye(54, 24); E(30, 50, 11, 7, '#ffb81a'); }
  else if (i === 3) { tri(c, [[2, 34], [54, 27], [76, 12], [76, 64], [54, 49], [2, 44]], K); tri(c, [[6, 37], [55, 31], [71, 20], [71, 56], [55, 45], [6, 41]], '#ff8a3a'); tri(c, [[6, 37], [55, 31], [71, 20], [71, 28], [55, 36]], '#ffc89a'); E(32, 28, 9, 7, '#7ff0ff'); }
  else if (i === 4) { B(6, 28, 28, 20, '#5a3ad8', '#b0a0ff'); B(44, 28, 28, 20, '#5a3ad8', '#b0a0ff'); Q(c, 34, 29, 10, 6, K); tri(c, [[12, 46], [22, 31], [27, 31], [17, 46]], 'rgba(255,255,255,.6)'); tri(c, [[50, 46], [60, 31], [65, 31], [55, 46]], 'rgba(255,255,255,.6)'); }
  else if (i === 5) { Q(c, 37, 2, 4, 10, K); el(c, 39, 4, 5, 5, K); el(c, 39, 4, 3, 3, '#ff5a5a'); B(20, 14, 38, 24, '#a8b8e0'); for (const x of [30, 48]) { el(c, x, 25, 6, 6, K); el(c, x, 25, 4, 4, '#7ff0ff'); } B(16, 44, 46, 24, '#7a8ac8'); Q(c, 28, 50, 22, 10, K); for (let k = 0; k < 3; k++) Q(c, 31 + k * 6, 53, 4, 4, ['#ff5a5a', '#ffe95a', '#6af07a'][k]); B(5, 46, 7, 16, '#a8b8e0'); B(66, 46, 7, 16, '#a8b8e0'); B(23, 72, 10, 4, '#5a6aa8'); B(45, 72, 10, 4, '#5a6aa8'); }
  else if (i === 6) { tri(c, [[14, 66], [26, 38], [52, 38], [64, 66]], K); tri(c, [[20, 61], [28, 44], [50, 44], [58, 61]], '#ff5a5a'); E(39, 34, 14, 30, '#ffffff'); c.save(); c.beginPath(); c.rect(0, 0, 78, 20); c.clip(); el(c, 39, 34, 14, 30, '#ff5a5a'); c.restore(); E(39, 34, 7, 7, '#7ff0ff'); tri(c, [[30, 63], [48, 63], [39, 78]], '#ffb02a'); tri(c, [[34, 63], [44, 63], [39, 72]], '#fff4a0'); }
  else if (i === 7) { E(20, 14, 8, 8, '#c87a40'); E(58, 14, 8, 8, '#c87a40'); E(18, 52, 8, 10, '#c87a40'); E(60, 52, 8, 10, '#c87a40'); E(26, 70, 9, 6, '#c87a40'); E(52, 70, 9, 6, '#c87a40'); E(39, 54, 20, 18, '#c87a40'); el(c, 39, 56, 12, 11, '#ffd8a8'); E(39, 26, 22, 19, '#d88a4c'); el(c, 39, 33, 10, 7, '#ffd8a8'); el(c, 39, 30, 4, 3, K); eye(30, 24); eye(48, 24); }
  else if (i === 8) { c.save(); c.translate(39, 40); c.rotate(.5); Q(c, -7, -42, 14, 42, K); Q(c, -4, -40, 8, 40, '#a8602c'); Q(c, -9, -44, 18, 10, K); Q(c, -6, -42, 12, 6, '#7a3a2a'); c.restore(); E(36, 48, 15, 13, '#ff6a4a'); E(27, 60, 20, 16, '#ff6a4a'); el(c, 32, 55, 7, 7, K); c.save(); c.translate(39, 40); c.rotate(.5); for (const x of [-2, 1]) Q(c, x, -36, 1, 60, '#fff4dc'); c.restore(); }
  else if (i === 9) { for (const x of [22, 34, 46, 56]) { Q(c, x - 3, 54, 9, 22, K); Q(c, x, 54, 4, 18, '#ffffff'); } E(38, 48, 23, 14, '#ffffff'); for (const [x, y, q] of [[10, 44, '#ff8ac8'], [7, 54, '#8ad4ff'], [12, 62, '#ffe95a']]) E(x, y, 5, 8, q); tri(c, [[58, 14], [72, 0], [68, 20]], K); tri(c, [[61, 14], [69, 6], [66, 18]], '#ffd23f'); E(58, 28, 14, 13, '#ffffff'); E(70, 32, 6, 6, '#ffd8e8'); for (const [x, y, q] of [[46, 16, '#ff8ac8'], [42, 26, '#8ad4ff'], [42, 36, '#c8a0ff']]) E(x, y, 6, 6, q); eye(60, 26); }
  else if (i === 10) { tri(c, [[26, 38], [4, 8], [2, 46], [20, 52]], K); tri(c, [[23, 38], [8, 17], [7, 43], [20, 47]], '#ffa04a'); for (const x of [24, 46]) { Q(c, x - 3, 58, 13, 18, K); Q(c, x, 58, 7, 15, '#3aa85a'); } E(36, 52, 22, 15, '#4ad06a'); el(c, 38, 57, 13, 8, '#ffe8a8'); tri(c, [[48, 14], [52, 0], [58, 14]], K); tri(c, [[58, 14], [66, 1], [68, 16]], K); E(58, 26, 16, 14, '#4ad06a'); eye(60, 22); el(c, 69, 28, 2, 2, K); tri(c, [[62, 36], [68, 36], [65, 42]], '#fff'); tri(c, [[4, 60], [18, 50], [18, 62]], K); }
  else { for (const x of [14, 64]) { el(c, x, 22, 13, 13, K); el(c, x, 22, 9, 9, '#ffd23f'); el(c, x, 22, 6, 6, K); } tri(c, [[14, 4], [64, 4], [56, 44], [22, 44]], K); tri(c, [[18, 7], [60, 7], [53, 41], [25, 41]], '#ffd23f'); tri(c, [[18, 7], [30, 7], [32, 41], [25, 41]], '#fff4a0'); Q(c, 33, 42, 12, 18, K); Q(c, 36, 42, 6, 18, '#e8a02a'); B(20, 60, 38, 13, '#a8602c'); tri(c, S9(39, 23, 5, 11), '#ff8a2a'); } });
const prizeIcon = (i, x, y, own) => ART.put(prizeA(i), x, y - (own ? Math.abs(Math.sin(clock * 2.4 + i)) * 1.5 : 0), .27, { rot: own ? Math.sin(clock * 2 + i) * .06 : 0 });
function scene() { still('pzb', c => { ART.sky(c, 0, 0, 960, 600, '#6a3ac8', '#2e2478', 14); for (let k = 0; k < 34; k++) { const x = (k * 173) % 960, y = (k * 97) % 590, q = ['#ff6ab8', '#5ad8ff', '#ffe95a', '#8aff9a'][k % 4]; c.globalAlpha = .3; if (k % 3 === 0) { c.strokeStyle = q; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 14, 0, 7); c.stroke(); } else if (k % 3 === 1) tri(c, [[x - 14, y + 11], [x, y - 14], [x + 14, y + 11]], q); else { line(c, x - 14, y, x - 5, y - 9, q, 4); line(c, x - 5, y - 9, x + 5, y + 5, q, 4); line(c, x + 5, y + 5, x + 14, y - 5, q, 4); } c.globalAlpha = 1; } Q(c, 0, 0, 960, 24, K); Q(c, 0, 0, 960, 20, '#e83a7a'); Q(c, 0, 0, 960, 5, '#ff9ac0'); }); for (let i = 0; i < 16; i++) { const on = (Math.floor(clock * 4) + i) % 3 === 0; if (on) ART.glow(i * 20 + 9, 4.4, 9, '#fff4a0', .8); ART.puff(i * 20 + 9, 4.4, 3, K); ART.puff(i * 20 + 9, 4.4, 2.2, on ? '#fffbe0' : '#ffb02a'); } }
function alley() { const c0 = L.c; still('al' + c0, c => { const X = BCX * 3, Y = BCY * 3, q = c0, l = ART.mix(q, '#ffffff', .5), d = ART.mix(q, '#201050', .4), ring = (y, r, a, b) => { el(c, X, y + 4, r + 7, r + 7, 'rgba(10,6,50,.4)'); el(c, X, y, r + 6, r + 6, K); el(c, X, y, r + 3, r + 3, a); el(c, X, y - 2, r + 1, r + 1, '#ffffff'); el(c, X, y, r - 1, r - 1, b); };
    Q(c, 268, 18, 424, 288, K); Q(c, 273, 23, 414, 278, q); Q(c, 273, 23, 414, 7, l); Q(c, 273, 23, 7, 278, l); Q(c, 285, 33, 390, 262, K); ART.sky(c, 289, 37, 382, 254, '#4a4ac0', '#3a2e98', 8); for (let k = 0; k < 30; k++) el(c, 300 + (k * 131) % 360, 46 + (k * 67) % 236, 2, 2, 'rgba(255,255,255,.35)');
    ring(Y, 75, '#ff7aa8', '#7a5ae0'); ring(Y, 48, '#5ac8ff', '#6a4ad0'); ring(Y, 24, '#ffd23f', '#5a3ab8'); el(c, X, Y, 14, 14, K); el(c, X, Y + 3, 10, 9, '#2a1a5a'); const hole = (x, y, r, a) => { el(c, x, y, r + 8, r + 8, K); el(c, x, y, r + 5, r + 5, a); el(c, x, y - 2, r + 2, r + 2, '#ffffff'); el(c, x, y, r, r, K); el(c, x, y + 4, r - 4, r - 5, '#2a1a5a'); }; hole(X, 78, 16, '#ffd23f'); hole(X - 132, 66, 15, '#ff5a5a'); hole(X + 132, 66, 15, '#ff5a5a');
    Q(c, 318, 288, 324, 20, K); Q(c, 322, 291, 316, 14, '#c87a40'); Q(c, 322, 291, 316, 4, '#ffc890'); tri(c, [[330, 304], [630, 304], [758, 600], [202, 600]], K); tri(c, [[336, 306], [624, 306], [750, 600], [210, 600]], '#f0b870'); for (let k = 0; k < 9; k++) { const t = k / 9, u = (k + 1) / 9; if (k % 2) tri(c, [[336 + t * 288, 306], [336 + u * 288, 306], [210 + u * 540, 600], [210 + t * 540, 600]], '#e0a058'); line(c, 336 + t * 288, 306, 210 + t * 540, 600, '#b87840', 2); } tri(c, [[430, 306], [470, 306], [440, 600], [360, 600]], 'rgba(255,255,255,.18)');
    for (const s of [-1, 1]) { const x = v => X + s * v; tri(c, [[x(142), 300], [x(166), 300], [x(312), 600], [x(268), 600]], K); tri(c, [[x(146), 304], [x(162), 304], [x(305), 600], [x(274), 600]], q); tri(c, [[x(158), 304], [x(162), 304], [x(305), 600], [x(296), 600]], l); } for (const [x, y] of [[-26, 470], [0, 440], [26, 470]]) tri(c, [[X + x * 1.6, y - 16], [X + x * 1.6 + 9, y + 8], [X + x * 1.6 - 9, y + 8]], '#a85a30'); Q(c, 408, 306, 144, 14, '#c88848'); });
  for (const sx of [-1, 1]) PP.text('100', BCX + sx * 44, 30, { a: 'c', c: '#ffb0a0', sh: K });
  PP.text('50', BCX - 16, 23, { a: 'c', c: '#ffe95a', sh: K }); [['40', '#ffd23f'], ['30', '#8ad8ff'], ['20', '#ff9ac0'], ['10', '#d8c8ff']].forEach(([v, cc], k) => { ART.puff(BCX - 48 + k * 26, 90, 3, K); ART.puff(BCX - 48 + k * 26, 90, 2.2, cc); PP.text(v, BCX - 43 + k * 26, 87, { c: '#fff', sh: K }); }); }
function render() { if (!L) L = LANES[0]; ART.pace(); scene();
  if (state === 'menu') return menu(); if (state === 'shop') return shop();
  alley();
  // aim guide + ball in hand
  if (state === 'aim') { const bx = 160 + aim * 60; for (let k = 1; k < 10; k++) { const t = ((k + clock * 3) % 10) / 10, r = 1.9 - t; ART.puff(bx + (160 + aim * 30 - bx) * t, 186 - 82 * t, r + .7, K); ART.puff(bx + (160 + aim * 30 - bx) * t, 186 - 82 * t, r, '#ffffff'); }
    ballDraw(bx, 186, 6); PP.rect(275, 103, 14, 82, K); PP.rect(276.4, 104.4, 11.2, 79.2, '#5a4ac0'); PP.rect(276.4, 121, 11.2, 26, '#7a6ae0'); const ph = charging ? power : 0; for (let k = 0; k < 78 * ph; k += 3) PP.rect(278, 182 - k, 8, 2, k > 60 ? '#ff5a5a' : k > 35 ? '#ffd23f' : '#5ad87a'); PP.text('POWER', 282, 96, { a: 'c', c: '#fff', sh: K }); }
  if (ball) { const t = ball.t; if (t < .7) { const k = t / .7, y = 186 - k * 82, x = (160 + aim * 60) + (ball.x0 - (160 + aim * 60)) * k; ballDraw(x, y, 6 - k * 3); }
    else if (t < 1.25) { const k = (t - .7) / .55, x = ball.x0 + (ball.tx - ball.x0) * k, y = 102 + (ball.ty - 102) * k - Math.sin(k * Math.PI) * 26; ballDraw(x, y, 3); }
    else if (t < 1.5) ballDraw(ball.tx, ball.ty + (t - 1.25) * 12, 3 * (1 - (t - 1.25) * 3)); }
  popups.forEach(p => PP.text(p.s, p.x, p.y - (1 - p.t) * 10, { a: 'c', c: p.c, sh: K }));
  PP.drawParts();
  ART.panel(3, 11, 74, 96, '#24285c'); PP.text(L.n, 8, 15, { c: ART.mix(L.c, '#ffffff', .4) }); PP.text('SCORE', 8, 27, { c: '#c8d0ff' }); PP.text(String(score), 8, 37, { s: 2, c: '#ffd23f' }); PP.text('TARGET ' + L.target, 8, 56, { c: '#fff' });
  PP.text('BALLS', 8, 72, { c: '#c8d0ff' }); for (let k = 0; k < BALLS; k++) ballDraw(10 + (k % 5) * 12, 86 + Math.floor(k / 5) * 12, 4, k < n);
  ART.panel(264, 11, 53, 22, '#24285c'); PP.text('TICKETS', 313, 14, { a: 'r', c: '#ffd23f' }); PP.text(String(S.tickets), 313, 23.6, { a: 'r', c: '#fff' });
  log.forEach((z, k) => PP.text(String(z), 316, 38 + k * 7.4, { a: 'r', c: z >= 50 ? '#ffd23f' : '#fff', sh: K }));
  if (state === 'aim' && n === 0 && !charging) PP.text(PP.isTouch ? 'HOLD ON THE LANE - RELEASE TO ROLL' : 'AIM WITH MOUSE OR ARROWS - HOLD AND RELEASE TO ROLL', W / 2, 192, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { const r = result; PP.rect(0, 0, W, H, 'rgba(40,20,100,.45)'); ART.panel(26, 18, 268, 134, '#24285c'); PP.rect(27, 19, 266, 20, r.st ? '#8ae06a' : '#ffb0a0');
    PP.text('GAME OVER', W / 2, 22, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + score, W / 2, 45, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 76, k < r.st, .85); }
    PP.text('STARS AT ' + L.target + '  ' + (L.target + 60) + '  ' + (L.target + 120), W / 2, 94, { a: 'c', c: '#c8b8e8' }); PP.text('+' + r.tk + ' TICKETS', W / 2, 106, { a: 'c', c: '#5ad87a' });
    const nx = r.st && li < LANES.length - 1; if (nx && PP.button('NEXT LANE', 40, 122, 76, 22, { fill: '#ffd23f' })) start(li + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(li); if (PP.button('MENU', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); } }
function ballDraw(x, y, r, used) { if (r <= 0) return; if (used) { ART.puff(x, y, r, '#3a3a80'); return; } ART.shade(x, y + r * .8, r, r * .35, .3); ART.put(art('bl9', 54, 54, c => { el(c, 27, 27, 25, 25, K); el(c, 27, 27, 22, 22, '#c8783a'); el(c, 27, 24, 21, 19, '#f0a85a'); c.strokeStyle = '#a85a2a'; c.lineWidth = 3; c.beginPath(); c.arc(8, 27, 22, -.7, .7); c.stroke(); c.beginPath(); c.arc(50, 30, 22, 2.4, 3.8); c.stroke(); el(c, 18, 15, 7, 5, '#fff0d0'); }), x, y, r / 24, { rot: ball ? clock * 9 : 0 }); }
function menu() { ART.title(['PRIZE ALLEY'], 13, ['#ffe95a'], clock, 3); PP.text('TICKETS ' + S.tickets, W / 2, 42, { a: 'c', c: '#fff', sh: K });
  LANES.forEach((Ln, i) => { const x = 14 + (i % 3) * 100, y = 54 + Math.floor(i / 3) * 52, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 44, { disabled: !open, fill: '#e8d8ff' })) start(i);
    if (open) { PP.rect(x + 6, y + 6, 80, 9, Ln.c); PP.text(Ln.n, x + 46, y + 7, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 32 + k * 14, y + 23, k < (S.stars[i] || 0), .5); PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'TARGET ' + Ln.target, x + 46, y + 31, { a: 'c', c: '#3a2a5a' }); } });
  if (PP.button('PRIZE COUNTER', 100, 166, 120, 24, { fill: '#ffd23f' })) state = 'shop'; }
function shop() { PP.text('PRIZE COUNTER', W / 2, 11, { a: 'c', s: 2, c: '#ffe95a', sh: K }); PP.text('TICKETS ' + S.tickets, W / 2, 29, { a: 'c', c: '#fff', sh: K });
  PRIZES.forEach(([nm, cost], i) => { const x = 10 + (i % 4) * 76, y = 40 + Math.floor(i / 4) * 46, own = S.owned.includes(i);
    ART.panel(x, y, 70, 42, own ? '#7a5ae0' : '#24285c', own ? '#ffd23f' : K); prizeIcon(i, x + 35, y + 11, own); PP.text(nm, x + 35, y + 19.6, { a: 'c', c: '#fff' });
    if (own) PP.text('OWNED', x + 35, y + 32, { a: 'c', c: '#5ad87a' }); else if (PP.button(cost + ' T', x + 14, y + 28, 42, 11, { disabled: S.tickets < cost, fill: '#ffd23f' })) { S.tickets -= cost; S.owned.push(i); PP.save('prize-alley', S); PP.sfx('win'); PP.burst(x + 35, y + 14, 20, ['#ffd23f', '#fff'], 60, .6, 20); } });
  PP.drawParts(); if (PP.button('BACK', 130, 180, 60, 16)) state = 'menu'; }
PP.loop(update, render);

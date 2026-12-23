/* Pony Derby - an original Pixel Pocket horse racing game */
const W = 320, H = 180;
const g = ART.start(W, H, '#5cb450'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const mkPony = (B, M, silk) => [B, M, silk], RIDER = c => c;
const PONIES = [
  { n: 'BISCUIT', fr: mkPony('#c9925a', '#5a3a1e', '#e0503a'), rider: RIDER('#e0503a'), col: '#e0503a' },
  { n: 'MIDNIGHT', fr: mkPony('#4a4872', '#2a2646', '#3f7ad9'), rider: RIDER('#3f7ad9'), col: '#3f7ad9' },
  { n: 'SNOWDROP', fr: mkPony('#f2f2f2', '#c4d0ec', '#5fd35f'), rider: RIDER('#5fd35f'), col: '#5fd35f' },
  { n: 'GINGER', fr: mkPony('#e07a3a', '#fff', '#c98cff'), rider: RIDER('#c98cff'), col: '#c98cff' },
  { n: 'PEPPER', fr: mkPony('#a0a4bc', '#4a4a6a', '#ffd23f'), rider: RIDER('#ffd23f'), col: '#ffd23f' },
  { n: 'HONEY', fr: mkPony('#e8c06a', '#fff4c0', '#ff9eb5'), rider: RIDER('#ff9eb5'), col: '#ff9eb5' },
];
const CUPS = [
  { n: 'MEADOW CUP', len: 1400, hurd: 0, ai: .9 },
  { n: 'RIVER CUP', len: 1700, hurd: 3, ai: .95 },
  { n: 'HILLTOP CUP', len: 2000, hurd: 5, ai: 1 },
  { n: 'ROYAL CUP', len: 2300, hurd: 6, ai: 1.04 },
  { n: 'GRAND DERBY', len: 2600, hurd: 8, ai: 1.08 },
];
let save = PP.load('pony-derby', { rib: {} });
let state = 'menu', cup = 0, racers = [], camX = 0, cd = 0, rt = 0, order = [], beat = 0, combo = 0, hurdles = [], fb = '', fbT = 0, fbC = '#fff';
const LANE0 = 96, LANE = 12;
function start(i) { cup = i; const c = CUPS[i]; racers = PONIES.map((p, j) => ({ p, x: 0, v: 0, lane: j, stam: 1, fr: 0, jump: 0, ai: j > 0, done: false, t: 0, trip: 0, pace: c.ai * PP.rnd(.92, 1.04), kick: PP.rnd(.55, .8) }));
  hurdles = []; for (let k = 0; k < c.hurd; k++) hurdles.push(250 + (c.len - 400) / Math.max(1, c.hurd) * (k + .5));
  order = []; state = 'count'; cd = 3.4; rt = 0; camX = 0; beat = 0; combo = 0; PP.sfx('click'); }
const BEAT = .55;
const MUS_G = PP.genSong('pony-derby', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.hit(...PP.K.U)) cup = (cup + 4) % 5; if (PP.hit(...PP.K.D)) cup = (cup + 1) % 5; if (PP.hit(...PP.K.A)) { if (open(cup)) start(cup); else PP.sfx('lose'); } return; }
  if (state === 'results') { if (PP.hit(...PP.K.A) || PP.ptr.hit) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons([{ k: 'Space', x: W - 70, y: H - 50, w: 66, h: 46, label: 'GALLOP' }, { k: 'ArrowUp', x: 4, y: H - 50, w: 66, h: 46, label: 'JUMP' }]);
  if (state === 'count') { const b = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== b && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } return; }
  rt += dt; beat = (beat + dt / BEAT) % 1; if (fbT > 0) fbT -= dt;
  const C = CUPS[cup], me = racers[0];
  /* player rhythm: tap near beat = 0 (pulse) */
  if (!me.done && PP.hit(...PP.K.A, 'Enter')) {
    const off = Math.min(beat, 1 - beat);
    if (me.stam < .05) { fb = 'TOO TIRED!'; fbC = '#e0503a'; fbT = .5; PP.sfx('lose'); }
    else if (off < .1) { combo++; me.v += 26 + Math.min(14, combo * 2); me.stam -= .035; fb = combo > 2 ? 'PERFECT x' + combo : 'PERFECT!'; fbC = '#ffd23f'; fbT = .5; PP.sfx('coin'); }
    else if (off < .22) { combo = 0; me.v += 14; me.stam -= .05; fb = 'GOOD'; fbC = '#fff'; fbT = .4; PP.sfx('click'); }
    else { combo = 0; me.v -= 8; me.stam -= .07; fb = 'OFF BEAT'; fbC = '#ff9eb5'; fbT = .4; PP.sfx('tick'); }
  }
  if (!me.done && PP.hit('ArrowUp', 'KeyW', 'KeyJ', 'ShiftLeft') && me.jump <= 0) { me.jump = .55; PP.sfx('jump'); }
  for (const r of racers) {
    if (r.done) { r.v *= Math.pow(.4, dt); r.x += r.v * dt; r.fr += r.v * dt * .05; continue; }
    if (r.ai) { const prog = r.x / C.len, want = (95 + 25 * (prog > r.kick && r.stam > .2 ? 1 : 0)) * r.pace; r.v += (want - r.v) * dt * 1.2; r.stam = Math.max(0, r.stam - dt * (prog > r.kick ? .09 : .015));
      const nh = hurdles.find(h => h > r.x + 6 && h < r.x + 30); if (nh && r.jump <= 0 && Math.random() < .93) r.jump = .55; }
    else { r.v -= r.v * .55 * dt; r.stam = Math.min(1, r.stam + dt * .05); r.v = Math.min(r.v, 150); }
    if (r.trip > 0) { r.trip -= dt; r.v *= Math.pow(.15, dt); }
    if (r.jump > 0) r.jump -= dt;
    const before = r.x; r.x += Math.max(0, r.v) * dt; r.fr += r.v * dt * .05;
    for (const h of hurdles) if (before < h && r.x >= h && r.jump <= 0) { r.trip = .7; r.v *= .4; if (!r.ai) { PP.sfx('hit'); PP.shake(4); fb = 'CLIPPED THE HURDLE!'; fbC = '#e0503a'; fbT = 1; combo = 0; } }
    if (r.x >= C.len) { r.done = true; r.t = rt; order.push(r); if (!r.ai) PP.sfx(order.length === 1 ? 'win' : 'coin'); }
  }
  if (me.done && (order.length === 6 || rt - me.t > 3)) { racers.filter(r => !r.done).sort((a, b) => b.x - a.x).forEach(r => { r.done = true; order.push(r); }); const pl = order.indexOf(me); const k = CUPS[cup].n; if (save.rib[k] === undefined || pl < save.rib[k]) save.rib[k] = pl; PP.save('pony-derby', save); state = 'results'; }
  camX += (me.x - 90 - camX) * Math.min(1, dt * 5);
}
const open = i => i === 0 || (save.rib[CUPS[i - 1].n] !== undefined && save.rib[CUPS[i - 1].n] < 3);
const RIB = ['#3f7ad9', '#e0503a', '#ffd23f'], RN = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
/* a galloping pony with its jockey, nose right, 4 strides + jumping; 3 painted pixels to a unit */
const LEGS = [[[-14, 8, -20, 22], [-8, 10, -2, 24], [12, 9, 8, 24], [18, 8, 26, 20]], [[-14, 10, -8, 24], [-8, 9, -16, 22], [12, 10, 18, 24], [18, 8, 12, 22]], [[-14, 9, -4, 20], [-8, 10, 2, 22], [12, 8, 4, 20], [18, 9, 10, 24]], [[-16, 7, -28, 16], [-10, 9, -22, 20], [16, 7, 28, 16], [20, 6, 34, 12]], [[-16, 7, -28, 12], [-10, 9, -24, 16], [16, 4, 26, 8], [20, 3, 24, 12]]];
const ponyA = (i, f, rd = 1) => art('pd' + i + f + rd, 156, 126, c => { const [B, M, S2] = PONIES[i].fr, l = ART.mix(B, '#ffffff', .4), d = ART.mix(B, '#201040', .35), ml = ART.mix(M, '#ffffff', .3), X = 68, Y = 78, leg = (q, col) => { const [a, b, e, h] = q, pts = [[X + a, Y + b], [X + (a + e) / 2 + 3, Y + (b + h) / 2 + 3], [X + e, Y + h + 14]]; for (const [z, w] of [[K, 11], [col, 7]]) { line(c, ...pts[0], ...pts[1], z, w); line(c, ...pts[1], ...pts[2], z, w - 2); } Q(c, pts[2][0] - 4, pts[2][1] - 1, 10, 7, K); Q(c, pts[2][0] - 2, pts[2][1], 6, 4, '#5a4a5a'); if (i !== 1) line(c, pts[2][0], pts[2][1] - 5, pts[2][0], pts[2][1] - 3, '#ffffff', 5); }; const L = LEGS[f];
  leg(L[1], d); leg(L[2], d); /* tail */ const tw = [0, 4, 2, -3, -5][f]; for (const [q, w] of [[K, 14], [M, 10], [ml, 3]]) { line(c, X - 26, Y - 8, X - 44, Y - 8 + tw, q, w); line(c, X - 44, Y - 8 + tw, X - 58, Y + 2 + tw * 2, q, w - 2); }
  /* body, neck, head */ el(c, X, Y, 32, 17, K); tri(c, [[X + 10, Y - 14], [X + 34, Y - 44], [X + 52, Y - 34], [X + 34, Y + 8]], K); el(c, X, Y, 30, 15, B); el(c, X - 2, Y + 8, 24, 6, d); el(c, X - 6, Y - 9, 20, 4, l); leg(L[0], B); leg(L[3], B); el(c, X - 16, Y + 2, 12, 12, B); el(c, X + 18, Y + 2, 11, 11, B); tri(c, [[X + 12, Y - 11], [X + 35, Y - 40], [X + 49, Y - 33], [X + 31, Y + 6]], B); tri(c, [[X + 30, Y - 6], [X + 47, Y - 32], [X + 49, Y - 30], [X + 34, Y + 2]], d);
  tri(c, [[X + 34, Y - 50], [X + 40, Y - 60], [X + 46, Y - 48]], K); tri(c, [[X + 37, Y - 50], [X + 40, Y - 56], [X + 43, Y - 49]], l); el(c, X + 44, Y - 40, 13, 11, K); tri(c, [[X + 44, Y - 50], [X + 72, Y - 34], [X + 70, Y - 24], [X + 42, Y - 29]], K); el(c, X + 44, Y - 40, 11, 9, B); tri(c, [[X + 44, Y - 48], [X + 69, Y - 33], [X + 68, Y - 26], [X + 43, Y - 31]], B); el(c, X + 66, Y - 29, 4, 4, l); Q(c, X + 67, Y - 31, 2, 2, K); el(c, X + 49, Y - 41, 3, 3, '#ffffff'); el(c, X + 50, Y - 41, 1, 2, K); if (i !== 2) line(c, X + 54, Y - 40, X + 62, Y - 34, '#ffffff', 2);
  /* mane */ [[33, -50], [27, -43], [22, -35], [17, -27], [12, -19]].forEach(([a, b], k) => { el(c, X + a - (f % 2 ? 2 : 0), Y + b, 7, 7, K); }); [[33, -50], [27, -43], [22, -35], [17, -27], [12, -19]].forEach(([a, b], k) => { el(c, X + a - (f % 2 ? 2 : 0), Y + b, 5, 5, M); el(c, X + a - 1, Y + b - 2, 2, 2, ml); }); line(c, X + 52, Y - 46, X + 56, Y - 27, S2, 2); line(c, X + 55, Y - 32, X + 14, Y - 24, K, 1);
  /* saddle cloth and jockey */ const sl = ART.mix(S2, '#ffffff', .5), sd = ART.mix(S2, '#201040', .3); Q(c, X - 16, Y - 16, 25, 21, K); Q(c, X - 14, Y - 15, 21, 18, S2); Q(c, X - 14, Y - 1, 21, 3, sl); el(c, X - 4, Y - 7, 6, 6, '#ffffff'); Q(c, X - 5, Y - 10, 2, 7, K);
  if (rd) { const b = [0, -2, 0, -2, -4][f], j = (x, y) => [X + x, Y + y + b]; for (const [q, w] of [[K, 11], ['#ffffff', 7]]) { line(c, ...j(-6, -20), ...j(6, -14), q, w); } line(c, ...j(5, -14), ...j(0, -4), K, 9); line(c, ...j(5, -14), ...j(0, -5), '#4a4468', 5); tri(c, [j(-14, -22), j(-8, -36), j(12, -42), j(16, -30), j(-2, -17)], K); tri(c, [j(-11, -22), j(-6, -33), j(11, -39), j(13, -31), j(-3, -20)], S2); tri(c, [j(-6, -33), j(11, -39), j(11, -36), j(-5, -29)], sl); el(c, X + 2, Y - 29 + b, 3, 3, '#ffffff'); for (const [q, w] of [[K, 9], [sd, 5]]) line(c, ...j(10, -34), ...j(22, -25), q, w); oe(c, X + 23, Y - 25 + b, 3, 3, '#f8d0a8'); oe(c, X + 16, Y - 44 + b, 8, 8, '#f8d0a8'); Q(c, X + 20, Y - 46 + b, 2, 4, K); el(c, X + 14, Y - 49 + b, 10, 7, K); el(c, X + 14, Y - 49 + b, 8, 5, S2); el(c, X + 11, Y - 52 + b, 4, 2, sl); Q(c, X + 20, Y - 48 + b, 9, 4, K); Q(c, X + 20, Y - 47 + b, 7, 2, S2); } });
const pony = (i, f, x, y, k = 1, rd = 1, rot = 0) => ART.put(ponyA(i, f, rd), x, y - 13 * k, k / 3, { rot });
const turfA = art('pdturf', 640, 40, c => { const r = ART.rnd(4); Q(c, 0, 0, 640, 40, '#54ac4c'); Q(c, 0, 0, 640, 3, '#94e874'); for (let k = 0; k < 260; k++) { const x = r() * 640, y = 8 + r() * 30; line(c, x, y, x + 1, y - 5, k % 2 ? '#8ae06a' : '#3a8c40'); } for (let k = 0; k < 34; k++) { const x = r() * 640, y = 10 + r() * 24; [[-3, 0], [3, 0], [0, -3], [0, 3]].forEach(p => el(c, x + p[0], y + p[1], 1, 1, ['#ffffff', '#ffd23f', '#ff9ac0'][k % 3])); Q(c, x, y, 2, 2, '#ff9a3c'); } });
const trackA = art('pdtrack', 640, 180, c => { const r = ART.rnd(7); Q(c, 0, 0, 640, 180, '#c89460'); for (let i = 0; i < 6; i++) if (i % 2) Q(c, 0, 30 + i * 24, 640, 24, '#c08a56'); for (let k = 0; k < 420; k++) Q(c, r() * 640, r() * 180, 3, 1, k % 2 ? '#dcac78' : '#a87444'); for (let k = 0; k < 90; k++) { const x = r() * 640, y = r() * 176; el(c, x, y, 3, 2, '#a87444'); Q(c, x - 1, y, 3, 1, '#8c5c34'); } Q(c, 0, 0, 640, 4, '#a87444'); });
function draw() { ART.pace();
  ART.bg('pdsky', c => { ART.sky(c, 0, 0, W, 70, '#4aa8f4', '#d8f4ff', 12); el(c, 280, 20, 13, 13, '#ffeeb0'); el(c, 280, 20, 10, 10, '#fffbe4'); });
  for (let i = 0; i < 5; i++) ART.put(ART.deco('cloud'), ((i * 90 - camX * .06) % 420 + 420) % 420 - 50, 14 + (i % 2) * 12, .6 + i % 2 * .2, { a: .95 }); ART.roll(ART.hills('pda', '#84ccb0', { y: 60, amp: 8, trees: 'round', size: 7 }), camX * .12, 12, 100); ART.roll(ART.hills('pdb', '#5cb468', { y: 60, amp: 5, trees: 'round', size: 10, n: 30 }), camX * .25, 20, 100);
  /* grandstand with a striped roof and flags */ ART.roll(ART.crowd(9), camX * .5, 45 + (state === 'race' ? -Math.abs(Math.sin(PP.time * 7)) : 0)); for (let x = -((camX * .5) % 80) - 80; x < W + 80; x += 80) { PP.rect(x, 39, 81, 7, K); for (let q = 0; q < 10; q++) PP.rect(x + q * 8, 40, 8, 5, q % 2 ? '#ffffff' : '#f0483e'); PP.rect(x + 6, 45, 2.4, 28, K); PP.rect(x + 6.6, 45, 1.2, 28, '#c4d0f4'); PP.rect(x + 40, 28, 1.6, 12, K); const w = Math.sin(PP.time * 6 + x) * 1.2; tri(g, [[x + 41, 28], [x + 52, 31 + w], [x + 41, 35]], K); tri(g, [[x + 41.6, 29.2], [x + 50, 31.2 + w], [x + 41.6, 33.8]], x / 80 % 2 ? '#ffc22b' : '#5ac8ff'); }
  g.drawImage(turfA, 0, 0, 640, 40, -(camX % 320), 78, 320, 6); g.drawImage(turfA, 0, 0, 640, 40, 320 - (camX % 320), 78, 320, 6); ART.roll(trackA, camX, 83); for (let x = -(camX % 24); x < W; x += 24) { PP.rect(x - .6, 77, 3.2, 11, K); PP.rect(x, 77, 2, 10, '#fff'); } PP.rect(0, 76, W, 4, K); PP.rect(0, 76.8, W, 2.4, '#fff'); PP.rect(0, 78.4, W, .8, '#c4d0ec'); ART.roll(turfA, camX, H - 14);
  if (state === 'menu') { drawMenu(); return; }
  const C = CUPS[cup];
  /* distance markers & finish */
  for (let m = 200; m < C.len; m += 200) { const x = m - camX; if (x > -10 && x < W + 10) { PP.rect(x - .6, 60, 3.2, 20, K); PP.rect(x, 60, 2, 19, '#fff'); el(g, x + 1, 62, 8, 8, K); el(g, x + 1, 62, 7, 7, '#ffffff'); PP.text('' + ((C.len - m) / 100 | 0), x + 1.5, 59, { a: 'c', c: K }); } }
  const fx = C.len - camX + 18; if (fx < W + 30) { for (let y = 0; y < 20; y++) for (let k = 0; k < 2; k++) PP.rect(fx + k * 4, 84 + y * 4.1, 4, 4.2, (y + k) % 2 ? '#fff' : K); PP.rect(fx + 1, 44, 6, 40, K); PP.rect(fx + 2, 44, 4, 39, '#f0483e'); for (let q = 0; q < 5; q++) PP.rect(fx + 2, 46 + q * 8, 4, 4, '#ffffff'); PP.rect(fx - 19, 33, 46, 14, K); PP.rect(fx - 18, 34, 44, 12, '#f0483e'); PP.rect(fx - 18, 34, 44, 2, '#ff9a88'); PP.text('FINISH', fx + 4, 37, { a: 'c', c: '#fff', sh: K }); }
  const hedge = art('pdhedge', 36, 48, c => { Q(c, 4, 12, 28, 34, K); Q(c, 6, 14, 24, 30, '#3a9a48'); for (let k = 0; k < 22; k++) el(c, 8 + k * 7 % 21, 16 + k * 11 % 27, 2, 2, k % 2 ? '#7cd668' : '#2c7a3c'); Q(c, 0, 6, 36, 9, K); Q(c, 2, 8, 32, 5, '#ffffff'); [2, 18].forEach(x => Q(c, x, 8, 8, 5, '#f0483e')); });
  const ln = racers.slice().sort((a, b) => a.lane - b.lane); for (let i = 0; i < 6; i++) { for (const h of hurdles) { const x = h - camX + 18; if (x > -16 && x < W + 16) ART.put(hedge, x, LANE0 + i * LANE - 3, .34); }
    const r = ln[i]; if (!r) continue; const x = r.x - camX, gy = LANE0 + r.lane * LANE + 1, up = r.jump > 0 ? Math.sin((1 - r.jump / .55) * Math.PI) : 0, f = up > .05 ? 4 : r.v > 5 ? Math.floor(r.fr * 1.3) % 4 : 1; if (x < -60 || x > W + 40) continue; ART.shade(x + 20, gy + .6, 17 - up * 4, 2.2, .3); if (r.v > 60 && up < .1) for (let q = 0; q < 4; q++) { const z = (PP.time * 3 + q * .25 + i * .3) % 1; g.fillStyle = `rgba(232,196,148,${.7 - z * .7})`; g.beginPath(); g.arc(x + 4 - z * 16, gy - 1 - z * 5, 1 + z * 2.6, 0, 7); g.fill(); }
    pony(PONIES.indexOf(r.p), f, x + 22, gy - 5 - up * 14, .86, 1, r.trip > 0 ? .22 : up > .05 ? (r.jump > .275 ? -.16 : .14) : Math.sin(r.fr * 2) * .03); if (!r.ai) { const y = gy - 47 - up * 14 + Math.sin(PP.time * 6); tri(g, [[x + 21, y - 1], [x + 31, y - 1], [x + 26, y + 6]], K); tri(g, [[x + 22.8, y], [x + 29.2, y], [x + 26, y + 4.4]], '#ffd23f'); } }
  PP.drawParts();
  /* hud */
  const me = racers[0], place = racers.slice().sort((a, b) => (b.done ? 1e6 - order.indexOf(b) : b.x) - (a.done ? 1e6 - order.indexOf(a) : a.x)).indexOf(me);
  PP.box(4, 4, 70, 27, '#24285c', K, '#7a8ad8'); PP.text(RN[place], 8, 7, { c: '#ffd23f', s: 1.8 }); PP.text(Math.max(0, (C.len - me.x) / 100).toFixed(0) + ' TO GO', 70, 21.5, { a: 'r', c: '#fff' });
  /* rhythm meter */
  const mx = W / 2 - 60; PP.box(mx, 5, 120, 18, '#24285c', K, '#7a8ad8'); PP.rect(mx + 34, 7, 52, 14, '#5a64a8'); PP.rect(mx + 48, 7, 24, 14, '#4ac85a'); PP.rect(mx + 48, 7, 24, 3, '#b0ffb0');
  const bx = mx + 60 + Math.sin(beat * Math.PI * 2) * 0 + ((beat + .5) % 1 - .5) * 110; PP.rect(bx - 2.4, 4, 5.6, 20, K); PP.rect(bx - 1.4, 5, 3.6, 18, '#ffd23f'); PP.rect(bx - 1.4, 5, 1.2, 18, '#fff4b0'); if (beat < .12 || beat > .9) ART.glow(mx + 60, 14, 26, '#8aff9a', .5);
  PP.text('TAP ON THE GREEN', W / 2, 26, { a: 'c', c: '#fff', sh: K });
  PP.box(W - 74, 4, 70, 27, '#24285c', K, '#7a8ad8'); PP.text('STAMINA', W - 70, 8, { c: '#fff' }); ART.bar(W - 70, 18, 62, 9, me.stam, me.stam > .3 ? '#5fd35f' : '#e0503a');
  if (fbT > 0) { const w = PP.tw(fb, 1.5) + 12; PP.box(W / 2 - w / 2, 40, w, 17, '#24285c', K); PP.text(fb, W / 2, 43.5, { a: 'c', s: 1.5, c: fbC === '#e0503a' ? '#ff9a88' : fbC }); }
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? C.n : '' + n, W / 2, 60, { a: 'c', c: '#fff', s: n > 3 ? 2 : 4, sh: K }); PP.text(PP.isTouch ? 'GALLOP ON THE BEAT, JUMP THE HURDLES' : 'SPACE ON THE BEAT TO GALLOP, ↑ TO JUMP', W / 2, 140, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'results') { PP.rect(0, 0, W, H, 'rgba(26,28,70,.5)'); const pl = order.indexOf(me); ART.panel(12, 10, 296, 162); PP.rect(14, 12, 292, 32, pl < 3 ? '#8ae06a' : '#ffb0a0'); PP.text(pl === 0 ? 'WINNER!' : RN[pl] + ' PLACE', W / 2, 17, { a: 'c', c: K, s: 3 }); pony(0, pl < 3 ? Math.floor(PP.time * 9) % 4 : 1, 70, 94, 1.3); pony(PONIES.indexOf(order[0] === me ? order[1].p : order[0].p), Math.floor(PP.time * 9 + 2) % 4, 250, 94, 1.3);
    if (pl < 3) { rosette(W / 2, 66, RIB[pl], 1); PP.text(RN[pl], W / 2 + .5, 63, { a: 'c', c: K }); }
    order.slice(0, 6).forEach((r, i) => PP.text(RN[i] + ' ' + r.p.n, 20 + (i % 3) * 100, 112 + Math.floor(i / 3) * 12, { c: r === me ? '#c8402a' : K }));
    if (pl < 3 && cup < 4) PP.text(CUPS[cup + 1].n + ' UNLOCKED!', W / 2, 142, { a: 'c', c: '#1f8a42' });
    if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 157, { a: 'c', c: '#6a5a7a' }); }
  PP.drawV();
}
function rosette(x, y, f, k) { const s = art('pdros' + f, 90, 120, c => { const l = ART.mix(f, '#ffffff', .4), d = ART.mix(f, '#201040', .3); [[24, 1], [52, -1]].forEach(([q, z]) => { tri(c, [[q, 50], [q + 16, 50], [q + 16 - z * 6, 116], [q + 8 - z * 6, 106], [q - z * 6, 116]], K); tri(c, [[q + 2, 50], [q + 14, 50], [q + 13 - z * 6, 110], [q + 8 - z * 6, 102], [q + 3 - z * 6, 110]], d); }); for (let i = 0; i < 14; i++) { const a = i * .4488; el(c, 45 + Math.cos(a) * 31, 42 + Math.sin(a) * 31, 11, 11, K); } for (let i = 0; i < 14; i++) { const a = i * .4488; el(c, 45 + Math.cos(a) * 31, 42 + Math.sin(a) * 31, 9, 9, i % 2 ? f : l); } el(c, 45, 42, 27, 27, K); el(c, 45, 42, 25, 25, '#fff8e4'); }); ART.put(s, x, y + 6 * k, k / 3); }
function drawMenu() {
  PP.rect(0, 58, W, H, 'rgba(26,28,70,.3)'); ART.title(['PONY DERBY'], 6, ['#ffd23f'], PP.time, 4);
  PONIES.forEach((p, i) => pony(i, Math.floor(PP.time * 9 + i) % 4, 36 + i * 50, 52, .84));
  CUPS.forEach((c, i) => { const y = 60 + i * 21, on = cup === i, o = open(i), rb = save.rib[c.n]; PP.box(60, y, 200, 19, on ? '#ffd23f' : o ? '#fff8e4' : '#8a90b4', K, '#ffffff70'); PP.text(o ? c.n : 'WIN A TOP 3 TO OPEN', 68, y + 6, { c: o ? K : '#4a5074' }); if (c.hurd && o) PP.text('HURDLES', 226, y + 6, { a: 'r', c: '#8a4a1e' });
    if (rb !== undefined && rb < 3) { rosette(246, y + 8, RIB[rb], .42); }
    if (PP.tapped(60, y, 200, 19)) { if (cup === i || PP.isTouch) { if (o) start(i); else PP.sfx('lose'); } else { cup = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A CUP TO RACE' : '↑↓ PICK A CUP, SPACE TO RACE', W / 2, 170, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, draw);

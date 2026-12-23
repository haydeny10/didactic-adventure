/* Field Day - an original Pixel Pocket game */
const W = 320, H = 180, PX = 8, LANE0 = 104, LANEH = 14;
const g = ART.start(W, H, '#5cb450'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
let S = PP.load('field-day', { best: {}, golds: 0, cups: 0 });
const save = () => PP.save('field-day', S);
const EV = [
  { id: 'sprint', n: '100M SPRINT', len: 100, how: ['TAP LEFT AND RIGHT IN TURN TO RUN', 'FASTER TAPS = FASTER FEET'], unit: 's', low: 1 },
  { id: 'hurdles', n: '110M HURDLES', len: 110, how: ['TAP LEFT AND RIGHT TO RUN', 'PRESS JUMP TO CLEAR EACH HURDLE'], unit: 's', low: 1 },
  { id: 'long', n: 'LONG JUMP', len: 40, how: ['RUN UP, THEN HOLD JUMP AT THE BOARD', 'LET GO AT A GOOD ANGLE. DONT STEP OVER!'], unit: 'm' },
  { id: 'jav', n: 'JAVELIN', len: 30, how: ['RUN UP, THEN HOLD THROW BEFORE THE LINE', 'LET GO AT A GOOD ANGLE'], unit: 'm' },
];
const RIVALS = [{ n: 'BOLT-ISH BEN', c: '#3a7ae0', sk: .85 }, { n: 'QUICK KIM', c: '#e0c83a', sk: .7 }, { n: 'STEADY SAM', c: '#3ac07a', sk: .55 }];
let state = 'menu', ei = 0, P, rivals, t, phase, results, medals, last = 0, ang, angT, held, msgT, clock = 0, BOT = null, flags = [], camX = 0, cheer = 0, hurdles;
for (let i = 0; i < 40; i++) flags.push({ x: i * 26, c: ['#e05a5a', '#5a8ae0', '#ffd23f', '#5ad08a', '#e08a3a'][i % 5] });
function startChamp() { ei = 0; medals = [0, 0, 0, 0]; results = []; intro(); }
function intro() { state = 'intro'; PP.sfx('click'); }
function startEvent() {
  const e = EV[ei]; state = 'play'; t = -2.2; phase = 'ready'; P = { x: 0, v: 0, y: 0, vy: 0, step: 0, done: 0, foul: 0, res: null, fly: null, hit: 0 }; last = 0; ang = 0; angT = 0; held = 0; msgT = 0; cheer = 0;
  rivals = RIVALS.map(r => ({ ...r, x: 0, v: 0, y: 0, step: 0, done: 0, res: null, target: rivalResult(e, r.sk), fly: null }));
  hurdles = e.id === 'hurdles' ? Array.from({ length: 10 }, (_, i) => 13.7 + i * 9.14) : [];
  PP.parts.length = 0;
}
function rivalResult(e, sk) {
  const r = Math.random() * .25 - .125 + sk;
  if (e.id === 'sprint') return 14.3 - r * 3.5;
  if (e.id === 'hurdles') return 16.0 - r * 3.5;
  if (e.id === 'long') return 4.8 + r * 3.6;
  return 48 + r * 40;
}
function tap(side) {
  if (phase !== 'go' || P.done || P.fly) return;
  if (side !== last) { P.v += 1.45 * Math.max(0, 1 - P.v / 13); P.step++; } else P.v += .12;
  last = side;
}
const MUS_G = PP.genSong('field-day', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt;
  if (state !== 'play') return;
  const e = EV[ei];
  t += dt; if (phase === 'ready' && t >= 0) { phase = 'go'; PP.sfx('shoot'); }
  if (BOT) BOT(dt);
  else {
    if (PP.hit('ArrowLeft', 'KeyA', 'KeyZ')) tap(0);
    if (PP.hit('ArrowRight', 'KeyD', 'KeyX')) tap(1);
    if (PP.hit('Space', 'ArrowUp', 'KeyW') && !held) press(); if (held === 'key' && !PP.down('Space', 'ArrowUp', 'KeyW')) release();
  }
  if (phase !== 'go') return;
  // player
  const planted = held && (e.id === 'long' || e.id === 'jav');
  if (!P.fly && !P.done) {
    if (!planted) { P.v = Math.max(0, P.v - (P.v * .25 + .35) * dt); P.x += P.v * dt; }
    if (P.y > 0 || P.vy) { P.vy -= 30 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; } }
    for (const hx of hurdles) if (!P.hit && Math.abs(P.x - hx) < .4 && P.y < .55) { P.hit = hx; P.v *= .5; PP.sfx('hit'); PP.shake(3); }
    if (P.hit && P.x > P.hit + 1) P.hit = 0;
    if (e.len > 50 && P.x >= e.len) { P.done = 1; P.res = t; PP.sfx('win'); }
    if (held && (e.id === 'long' || e.id === 'jav')) { angT += dt; ang = Math.min(75, angT * 60); }
    if ((e.id === 'long' || e.id === 'jav') && P.x > e.len + 1.2 && !P.res) { P.foul = 1; P.done = 1; P.res = 0; PP.sfx('lose'); PP.floatText('FOUL!', 160, 60, '#ff6a6a'); }
  }
  if (P.fly) {
    const f = P.fly; f.vy -= 9.8 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
    if (e.id === 'long') { P.x = f.x; P.y = f.y; }
    if (f.y <= 0) { f.y = 0; const d = Math.max(0, f.x - e.len); P.res = Math.round(d * 100) / 100; P.fly = null; P.done = 1; P.y = 0; PP.sfx(d > 0 ? 'coin' : 'lose'); PP.burst(160, LANE0 + 6, 12, e.id === 'long' ? ['#e8c87a', '#c8a05a'] : ['#6a4a2a', '#5ab04a'], 40, .6, 60); f.land = d; P.landX = f.x; }
  }
  // rivals
  for (const r of rivals) {
    if (r.done) continue;
    if (e.len > 50) { const vt = e.len / (r.target - .9); r.v = Math.min(vt * 1.08, r.v + 4.5 * dt); r.x += r.v * dt; r.step += r.v * dt * 1.1;
      for (const hx of hurdles) if (Math.abs(r.x - hx) < 1.6) r.y = Math.sin((r.x - hx + 1.6) / 3.2 * 3.14) * .7; else if (!hurdles.some(h => Math.abs(r.x - h) < 1.6)) r.y = 0;
      if (r.x >= e.len) { r.done = 1; r.res = t; } }
    else { r.done = 1; r.res = Math.round(r.target * 100) / 100; }
  }
  cheer = Math.max(0, cheer - dt);
  if (P.done && rivals.every(r => r.done) && phase === 'go') { phase = 'over'; finishEvent(); }
  if (t > 60 && phase === 'go') { P.done = 1; P.res = P.res || (e.low ? 60 : 0); }
}
function press() {
  const e = EV[ei]; if (phase !== 'go' || P.done || P.fly) return;
  held = BOT ? 'bot' : PP.ptr.down ? 'ptr' : 'key';
  if (e.id === 'hurdles') { if (P.y === 0) { P.vy = 7.5; PP.sfx('jump'); } held = 0; return; }
  if (e.id === 'sprint') { held = 0; return; }
  angT = 0; ang = 0;
  if (P.x > e.len) { held = 0; P.foul = 1; P.done = 1; P.res = 0; PP.sfx('lose'); PP.floatText('FOUL!', 160, 60, '#ff6a6a'); }
}
function release() {
  const e = EV[ei]; const was = held; held = 0; if (!was || phase !== 'go' || P.done || P.fly || e.len > 50) return;
  const a = ang * Math.PI / 180;
  if (e.id === 'long') { const sp = 3 + P.v * .6; P.fly = { x: P.x, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }; PP.sfx('jump'); }
  else { const sp = 9 + P.v * 1.95; P.fly = { x: P.x, y: 1.8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp }; PP.sfx('shoot'); }
  if (P.x > e.len) { P.foul = 1; P.fly = null; P.done = 1; P.res = 0; PP.sfx('lose'); PP.floatText('FOUL!', 160, 60, '#ff6a6a'); }
}
function finishEvent() {
  const e = EV[ei], all = [{ n: 'YOU', res: P.foul ? (e.low ? 99 : 0) : P.res, me: 1 }, ...rivals.map(r => ({ n: r.n, res: r.res }))];
  all.sort((a, b) => e.low ? a.res - b.res : b.res - a.res);
  const place = all.findIndex(a => a.me);
  if (place < 3) medals[place]++;
  results.push({ e, all, place });
  if (!P.foul && P.res) { const b = S.best[e.id]; if (b == null || (e.low ? P.res < b : P.res > b)) { S.best[e.id] = P.res; P.pb = 1; } }
  if (place === 0) S.golds++; save();
  state = 'result'; PP.sfx(place === 0 ? 'win' : place < 3 ? 'coin' : 'lose');
}
function fmt(e, v) { return e.low ? (v >= 59 ? '--' : v.toFixed(2)) : (v ? v.toFixed(2) + 'm' : 'FOUL'); }
// ---------- drawing ----------
/* athletes, facing right: 0-3 running, 4 leaping, 5 standing, 6 throwing; the feet are at y 70 */
const LOOK = { '#e83a3a': ['#f8d0a8', '#6a3a20', 0], '#3a7ae0': ['#c88c5c', '#2a2030', 1], '#e0c83a': ['#ffe0c0', '#d86a2a', 2], '#3ac07a': ['#8a5a3c', '#2a2030', 1] };
const RUNP = [{ b: [[29, 47], [40, 52], [47, 45]], f: [[31, 47], [27, 58], [16, 63]], ab: [[28, 32], [18, 38], [12, 32]], af: [[33, 32], [38, 41], [47, 36]] }, { b: [[29, 47], [37, 56], [36, 69]], f: [[31, 47], [29, 58], [19, 56]], ab: [[28, 32], [23, 41], [18, 40]], af: [[33, 32], [35, 42], [43, 42]] }, { b: [[29, 47], [25, 58], [14, 63]], f: [[31, 47], [42, 52], [49, 45]], ab: [[28, 32], [36, 41], [45, 36]], af: [[33, 32], [23, 38], [14, 32]] }, { b: [[29, 47], [27, 58], [17, 56]], f: [[31, 47], [39, 56], [38, 69]], ab: [[28, 32], [34, 42], [42, 42]], af: [[33, 32], [27, 41], [20, 40]] }, { b: [[29, 47], [18, 52], [8, 58]], f: [[31, 47], [43, 48], [54, 52]], ab: [[28, 32], [18, 26], [12, 18]], af: [[33, 32], [44, 28], [52, 20]] }, { b: [[28, 47], [26, 58], [25, 69]], f: [[32, 47], [33, 58], [34, 69]], ab: [[27, 32], [22, 40], [24, 47]], af: [[34, 32], [38, 40], [37, 47]] }, { b: [[28, 47], [20, 57], [14, 69]], f: [[32, 47], [40, 56], [44, 69]], ab: [[28, 32], [38, 28], [48, 24]], af: [[33, 32], [24, 24], [18, 14]] }];
const manA = (col, p) => art('fd' + col + p, 66, 75, c => { const [s, h, st] = LOOK[col], q = RUNP[p], l = ART.mix(col, '#ffffff', .45), d = ART.mix(col, '#201040', .3), sd = ART.mix(s, '#a04030', .3), limb = (P, f, w) => { for (const [e, z] of [[K, w + 4], [f, w]]) for (let k = 0; k < 2; k++) line(c, ...P[k], ...P[k + 1], e, z); }, shoe = P => { Q(c, P[2][0] - 5, P[2][1] - 2, 12, 7, K); Q(c, P[2][0] - 3, P[2][1] - 1, 9, 4, '#ffffff'); Q(c, P[2][0] - 3, P[2][1] + 2, 9, 1, col); };
  limb(q.ab, sd, 4); limb(q.b, sd, 5); shoe(q.b); Q(c, 22, 27, 18, 25, K); Q(c, 24, 29, 14, 16, col); Q(c, 24, 29, 14, 3, l); Q(c, 24, 29, 3, 16, d); Q(c, 28, 33, 7, 7, '#ffffff'); Q(c, 31, 34, 2, 5, K); limb(q.f, s, 5); shoe(q.f); Q(c, 23, 44, 16, 7, K); Q(c, 24, 44, 14, 5, '#ffffff'); Q(c, 24, 47, 14, 1, col); limb(q.af, s, 4); el(c, q.af[2][0], q.af[2][1], 3, 3, s);
  oe(c, 33, 17, 10, 10, s); el(c, 24, 18, 2, 3, sd); Q(c, 37, 14, 3, 5, K); el(c, 40, 21, 2, 1, '#a03a3a'); if (st === 0) { el(c, 30, 9, 11, 6, K); el(c, 30, 9, 9, 4, h); el(c, 24, 14, 4, 6, h); } else if (st === 1) { [[24, 12], [29, 7], [36, 7], [41, 11], [22, 18]].forEach(a => el(c, a[0], a[1], 6, 5, K)); [[24, 12], [29, 7], [36, 7], [41, 11], [22, 18]].forEach(a => el(c, a[0], a[1], 4, 3, h)); } else { el(c, 31, 9, 12, 6, K); el(c, 31, 9, 10, 4, h); for (const [e, w] of [[K, 9], [h, 5]]) line(c, 22, 14, 11, p % 2 ? 20 : 15, e, w); } Q(c, 24, 11, 19, 3, col); });
function runner(x, y, col, step, air, pose) { const p = pose !== undefined && pose > 1 ? pose : air ? 4 : !step ? 5 : Math.floor(step) % 4; ART.put(manA(col, p), x + .6, y - 11.4 + (p === 0 || p === 2 ? -.8 : 0), .345); }
const flagA = art('fdflag', 640, 24, c => { Q(c, 0, 0, 640, 24, '#2c3a78'); Q(c, 0, 0, 640, 3, K); Q(c, 0, 21, 640, 3, K); for (let i = 0; i < 20; i++) { const x = i * 32, f = ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a', '#ffffff'][i % 5]; tri(c, [[x + 1, 3], [x + 31, 3], [x + 16, 21]], K); tri(c, [[x + 4, 3], [x + 28, 3], [x + 16, 18]], f); tri(c, [[x + 4, 3], [x + 14, 3], [x + 16, 18]], ART.mix(f, '#ffffff', .4)); } });
const lawnA = (h, k) => art('fdlawn' + h + k, 640, h, c => { const r = ART.rnd(h + 3); for (let x = 0; x < 640; x += 80) { Q(c, x, 0, 40, h, '#5cb450'); Q(c, x + 40, 0, 40, h, '#68c25a'); } for (let i = 0; i < h * 5; i++) { const x = r() * 640, y = 4 + r() * (h - 4); line(c, x, y, x + 1, y - 3, i % 2 ? '#8ae06a' : '#449a44'); } if (k) for (let i = 0; i < 26; i++) { const x = r() * 640, y = 10 + r() * (h - 14); el(c, x, y, 2, 2, ['#ffffff', '#ffd23f', '#ff9ac0'][i % 3]); Q(c, x, y, 1, 1, '#ff9a3c'); } });
const lanesA = art('fdtrack', 640, 124, c => { const r = ART.rnd(5); Q(c, 0, 0, 640, 124, '#d8694a'); for (let i = 0; i < 4; i++) if (i % 2) Q(c, 0, 4 + i * 28, 640, 28, '#cc5e42'); for (let k = 0; k < 700; k++) Q(c, r() * 640, r() * 124, 2, 1, k % 2 ? '#e88464' : '#b84e38'); for (let l = 0; l <= 4; l++) { Q(c, 0, 3 + l * 28, 640, 3, '#ffffff'); Q(c, 0, 6 + l * 28, 640, 1, '#a84634'); } });
const sandA = art('fdsand', 640, 36, c => { const r = ART.rnd(6); Q(c, 0, 0, 640, 36, K); Q(c, 0, 2, 640, 32, '#f4d48c'); Q(c, 0, 2, 640, 4, '#c89c5c'); for (let k = 0; k < 300; k++) Q(c, r() * 640, 6 + r() * 26, 3, 1, k % 2 ? '#fff0c0' : '#d8b068'); });
const hurdA = hit => art('fdhur' + hit, 36, 42, c => { [6, 26].forEach(x => { Q(c, x, 8, 5, 32, K); Q(c, x + 1, 8, 3, 31, '#c4d0ec'); }); Q(c, 1, 36, 34, 5, K); Q(c, 2, 37, 32, 2, '#8a94b8'); Q(c, 0, 2, 36, 12, K); Q(c, 2, 4, 32, 8, hit ? '#ffb0a0' : '#ffffff'); [2, 26].forEach(x => Q(c, x, 4, 8, 8, '#f0483e')); Q(c, 2, 4, 32, 2, '#ffffff'); });
const TY = 90 + LANEH * 3;
function stadium() { ART.pace(); const e = EV[ei], cx = camX; ART.bg('fdsky', c => ART.sky(c, 0, 0, W, 40, '#4aa8f4', '#c8f0ff', 8));
  ART.roll(ART.hills('fda', '#84ccb0', { y: 50, amp: 6, trees: 'round', size: 7 }), cx * .15, -9, 60); ART.roll(ART.crowd(3), cx * .5, 24 - (cheer > 0 || state === 'play' && phase === 'go' ? Math.abs(Math.sin(clock * 8)) * 1.6 : 0)); ART.roll(flagA, cx * .9, 59, 8); ART.roll(lawnA(66, 0), cx, 66); ART.roll(lanesA, cx, 89); ART.roll(lawnA(90, 1), cx, 150);
  for (let m = 0; m <= e.len + 60; m += 10) { const x = m * PX - cx; if (x < -20 || x > W + 20) continue; PP.rect(x, 90, 1, LANEH * 4, 'rgba(255,255,255,.4)'); if (e.id !== 'jav' || m < 30) { PP.rect(x - 11, 77, 22, 11, K); PP.rect(x - 10, 78, 20, 9, '#ffffff'); PP.text(String(m), x, 79, { a: 'c', c: K }); } }
  if (e.len > 50) { const fx = e.len * PX - cx; if (fx < W + 40) { for (let y = 0; y < 14; y++) for (let k = 0; k < 2; k++) PP.rect(fx + k * 4, 90 + y * 4, 4, 4, (y + k) % 2 ? '#fff' : K); PP.rect(fx + 1, 52, 5, 38, K); PP.rect(fx + 2, 52, 3, 37, '#c4d0ec'); PP.rect(fx - 20, 42, 47, 14, K); PP.rect(fx - 19, 43, 45, 12, '#f0483e'); PP.rect(fx - 19, 43, 45, 2, '#ff9a88'); PP.text('FINISH', fx + 3.5, 46, { a: 'c', c: '#fff', sh: K }); } }
  if (e.id === 'long') { const bx = e.len * PX - cx; if (bx < W) { g.save(); g.beginPath(); g.rect(bx + 1, TY - 3, W, 20); g.clip(); ART.roll(sandA, cx, TY - 3, 20); g.restore(); PP.rect(bx - 3, TY, 5, LANEH, K); PP.rect(bx - 2, TY, 3, LANEH, '#ffffff'); PP.rect(bx - .6, TY, 1.6, LANEH, '#f0483e'); } for (let m = 1; m < 12; m++) { PP.rect(bx + m * PX - .5, TY - 5, 2, 5, K); PP.rect(bx + m * PX, TY - 5, 1, 4, '#fff'); if (m % 5 === 0) PP.text(m + 'M', bx + m * PX, 90 + LANEH * 4 + 6, { a: 'c', c: '#fff', sh: K }); } }
  if (e.id === 'jav') { const lx = e.len * PX - cx; PP.rect(lx - 1, TY, 4, LANEH, K); PP.rect(lx, TY, 2, LANEH, '#fff'); for (let m = 10; m <= 110; m += 10) { const x = lx + m * PX; if (x < -20 || x > W + 20) continue; PP.rect(x, 66, 1.4, 23, '#ffffff'); PP.rect(x - 13, 70, 27, 12, K); PP.rect(x - 12, 71, 25, 10, '#ffd23f'); PP.text(m + 'M', x + 1, 73, { a: 'c', c: K }); } }
  for (let l = 0; l < 4; l++) for (const hx of hurdles) { const x = hx * PX - cx, y = 90 + l * LANEH + LANEH - 2; if (x < -14 || x > W + 14) continue; ART.shade(x + 1, y, 6, 1.4, .25); ART.put(hurdA(l === 3 && P.hit === hx ? 1 : 0), x + 1, y - 6.4, .33, { rot: l === 3 && P.hit === hx ? .3 : 0 }); }
}
const spear = (x, y, a) => { const s = art('fdspear', 78, 9, c => { Q(c, 0, 2, 66, 5, K); Q(c, 2, 3, 62, 3, '#ffb04c'); Q(c, 26, 2, 12, 5, '#f0483e'); tri(c, [[62, 0], [78, 4], [62, 9]], K); tri(c, [[64, 2], [75, 4], [64, 7]], '#e8f0ff'); }); ART.put(s, x, y, .33, { rot: a }); };
function render() {
  if (state === 'menu') return menu();
  if (state === 'intro') return introScreen();
  if (state === 'result') return resultScreen();
  if (state === 'final') return finalScreen();
  const e = EV[ei];
  const target = (P.fly && e.id === 'jav' ? P.fly.x : P.x) * PX - 90; camX += (Math.max(0, target) - camX) * Math.min(1, 10 / 60);
  stadium();
  const sh = (x, i, y) => ART.shade(x, 90 + i * LANEH + LANEH - .6, 7 - Math.min(3, y * 2), 1.7, .28);
  rivals.forEach((r, i) => { const x = (e.len > 50 ? r.x : 0) * PX - camX, y = 90 + i * LANEH + LANEH - 1 - r.y * 14; if (e.len > 50) { sh(x, i, r.y); runner(x, y, r.c, r.step, r.y > .05); } });
  const px = P.x * PX - camX, py = 90 + 3 * LANEH + LANEH - 1 - P.y * 14;
  sh(px, 3, P.y); if (P.v > 8 && !P.fly && !P.done) for (let k = 0; k < 4; k++) PP.rect(px - 13 - (k * 7 + clock * 90) % 18, py - 18 + k * 5, 9, .8, 'rgba(255,255,255,.6)');
  runner(px, py, '#e83a3a', P.v > .3 || P.fly ? P.step + 1 : 0, P.y > .05 || !!P.fly && e.id === 'long', e.id === 'jav' && (held || P.fly || P.done) ? 6 : 0); if (!P.done && !P.fly) { const q = py - 32 + Math.sin(clock * 6); tri(g, [[px - 5, q - 1], [px + 5, q - 1], [px, q + 6]], K); tri(g, [[px - 3.2, q], [px + 3.2, q], [px, q + 4.4]], '#ffd23f'); }
  if (e.id === 'jav') { const f = P.fly; if (f) { const jx = f.x * PX - camX, jy = 90 + 3 * LANEH + LANEH - 12 - f.y * 7 * .5, a = Math.atan2(-f.vy, f.vx); ART.shade(jx, TY + LANEH, 8, 1.4, .2); spear(jx, jy, a); }
    else if (!P.done) spear(px - 4, py - (held ? 21 : 18), -(held ? ang : 20) * Math.PI / 180);
    else if (P.landX) { const jx = P.landX * PX - camX; spear(jx - 5, TY + LANEH - 10, .9); } }
  PP.drawParts();
  // HUD
  ART.hud(13, 'rgba(26,32,72,.9)');
  PP.text(e.n, 4, 3, { c: '#ffe066' });
  PP.text(e.low ? Math.max(0, t).toFixed(2) : (P.res != null && !P.foul ? P.res.toFixed(2) + 'm' : P.fly ? 'GO GO GO!' : P.foul ? 'FOUL' : Math.max(0, e.len - P.x).toFixed(1) + 'm TO GO'), 150, 3, { c: '#fff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#8ad4ff' })) { state = 'menu'; return; }
  // speed meter
  ART.bar(4, 16, 64, 8, P.v / 12, P.v > 9 ? '#ff6a4a' : '#ffd23f');
  if (held && (e.id === 'long' || e.id === 'jav')) { PP.box(130, 16, 60, 16, '#24285c', K, '#7a8ad8'); PP.text(Math.round(ang) + ' DEG', 160, 20, { a: 'c', c: ang > 35 && ang < 50 ? '#7ad05a' : '#fff' }); }
  if (phase === 'ready') PP.text(t < -1.2 ? 'READY...' : 'SET...', 160, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  else if (t < .6) PP.text('GO!', 160, 40, { a: 'c', s: 2, c: '#7ad05a', sh: K });
  // buttons
  if (!P.done) {
    const b1 = PP.button('L', 4, 150, 44, 26, { fill: last === 0 ? '#b8c8e8' : '#5ab8ff' }), b2 = PP.button('R', 52, 150, 44, 26, { fill: last === 1 ? '#b8c8e8' : '#5ab8ff' });
    if (b1 && !BOT) tap(0); if (b2 && !BOT) tap(1);
    if (e.id !== 'sprint') { const lbl = e.id === 'hurdles' ? 'JUMP' : e.id === 'long' ? 'JUMP' : 'THROW', bx = 248, by = 150, inB = PP.inRect(PP.ptr, bx, by, 68, 26);
      PP.button(lbl, bx, by, 68, 26, { fill: '#ff9a5a' });
      if (!BOT) { if (PP.ptr.hit && inB) { press(); if (held) held = 'ptr'; } if (held === 'ptr' && !PP.ptr.down) release(); } }
  }
}
function introScreen() {
  const e = EV[ei]; camX = 0; P = P || { x: 0, step: 0, y: 0 }; hurdles = []; stadium();
  
  PP.rect(0, 0, W, H, 'rgba(26,28,70,.35)'); PP.box(40, 18, 240, 108, '#24285c', K, '#7a8ad8');
  PP.text('EVENT ' + (ei + 1) + ' OF 4', 160, 26, { a: 'c', c: '#8ab0e0' });
  PP.text(e.n, 160, 38, { a: 'c', s: 2, c: '#fff', sh: K });
  PP.text(e.how[0], 160, 62, { a: 'c', c: '#ffe066' }); PP.text(e.how[1], 160, 74, { a: 'c', c: '#ffe066' });
  PP.text('KEYS: LEFT/RIGHT TO RUN, SPACE TO ACT', 160, 86, { a: 'c', c: '#8ab0e0' });
  const b = S.best[e.id]; PP.text('PERSONAL BEST ' + (b != null ? fmt(e, b) : '--'), 160, 96, { a: 'c', c: '#c8e8ff' });
  if (PP.button('START', 120, 106, 80, 16, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) startEvent(); runner(100 + Math.sin(clock) * 30, 162, '#e83a3a', clock * 9 + 1, 0); runner(220 + Math.sin(clock + 2) * 30, 168, '#3ac07a', clock * 9 + 1, 0);
}
function resultScreen() {
  const r = results[results.length - 1]; stadium();
  PP.rect(0, 0, W, H, 'rgba(26,28,70,.35)'); PP.box(40, 16, 240, 148, '#24285c', K, '#7a8ad8');
  PP.text(r.e.n + ' RESULTS', 160, 24, { a: 'c', c: '#ffe066' });
  r.all.forEach((a, i) => { const y = 42 + i * 18, mc = ['#ffd23f', '#d0d8e0', '#d88a4a'][i];
    if (i < 3) { el(g, 65, y + 3, 7.6, 7.6, K); el(g, 65, y + 3, 6.4, 6.4, mc); PP.text(String(i + 1), 65.5, y, { a: 'c', c: K }); } else PP.text(String(i + 1), 65, y, { a: 'c', c: '#8a9aba' });
    PP.text(a.n, 80, y, { c: a.me ? '#ff8a8a' : '#fff' }); PP.text(fmt(r.e, a.res), 260, y, { a: 'r', c: a.me ? '#ff8a8a' : '#c8e8ff' }); });
  PP.text(r.place === 0 ? 'GOLD MEDAL!' : r.place === 1 ? 'SILVER MEDAL!' : r.place === 2 ? 'BRONZE MEDAL!' : 'NO MEDAL THIS TIME', 160, 116, { a: 'c', c: r.place < 3 ? '#ffe066' : '#8a9aba' });
  if (P.pb) PP.text('NEW PERSONAL BEST!', 160, 128, { a: 'c', c: '#7ad05a' });
  if (PP.button('RETRY', 70, 140, 80, 18, { fill: '#8ad4ff' })) { results.pop(); if (r.place < 3) medals[r.place]--; startEvent(); }
  if (PP.button(ei < 3 ? 'NEXT EVENT' : 'FINISH', 170, 140, 80, 18, { fill: '#8ae06a' }) || PP.hit('Enter')) { if (ei < 3) { ei++; intro(); } else { state = 'final'; if (medals[0] >= 3) { S.cups++; save(); } } }
}
function finalScreen() {
  stadium(); PP.box(50, 20, 220, 140, '#24285c', K, '#7a8ad8');
  PP.text('FIELD DAY OVER', 160, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  ['GOLD', 'SILVER', 'BRONZE'].forEach((m, i) => { el(g, 115, 61 + i * 16, 7, 7, K); el(g, 115, 61 + i * 16, 5.8, 5.8, ['#ffd23f', '#d0d8e0', '#e0985a'][i]); el(g, 113.6, 59.6 + i * 16, 2, 1.6, '#ffffff'); PP.text(m + ' x' + medals[i], 128, 58 + i * 16, { c: '#fff' }); });
  PP.text(medals[0] >= 3 ? 'CHAMPION! YOU WIN THE CUP' : medals[0] + medals[1] + medals[2] >= 3 ? 'GREAT EFFORT!' : 'KEEP TRAINING!', 160, 110, { a: 'c', c: '#ffe066' });
  PP.text('CUPS WON ' + S.cups + '   GOLDS ' + S.golds, 160, 122, { a: 'c', c: '#c8e8ff' });
  if (PP.button('AGAIN', 80, 136, 76, 18, { fill: '#8ae06a' })) startChamp();
  if (PP.button('MENU', 164, 136, 76, 18, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  ei = 0; camX = clock * 30; hurdles = []; P = { hit: 0 }; stadium();
  ['#3ac07a', '#3a7ae0', '#e83a3a', '#e0c83a'].forEach((c, i) => { const x = 90 + i * 44 + Math.sin(clock * 1.3 + i * 2) * 8, y = 90 + LANEH * (i + 1) - 1; ART.shade(x, y + .4, 7, 1.7, .28); runner(x, y, c, clock * 10 + i * 1.3 + 1, 0); });
  ART.title(['FIELD DAY'], 10, ['#ffd23f'], clock, 5);
  PP.text('CUPS ' + S.cups + '   GOLDS ' + S.golds, 160, 68, { a: 'c', c: '#ffffff', sh: K });
  if (PP.button('START', 124, 152, 72, 22, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) startChamp();
}
PP.loop(update, render);

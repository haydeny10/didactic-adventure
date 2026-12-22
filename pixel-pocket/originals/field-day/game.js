/* Field Day - an original Pixel Pocket game */
const W = 320, H = 180, PX = 8, LANE0 = 104, LANEH = 14;
PP.screen(W, H, '#5ab04a');
const g = PP.x, K = '#000';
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
function fmt(e, v) { return e.low ? (v >= 59 ? '--' : v.toFixed(2) + 's') : (v ? v.toFixed(2) + 'm' : 'FOUL'); }
// ---------- drawing ----------
function runner(x, y, col, step, air, crouch) {
  const ph = Math.floor(step * 2) % 2, s = air ? 2 : ph;
  PP.rect(x - 2, y - 15, 5, 5, '#f0c8a0'); PP.rect(x - 2, y - 15, 5, 2, '#3a2a1a');
  PP.rect(x - 3, y - 10, 6, 6, col); PP.rect(x - 1, y - 8, 2, 2, '#fff');
  if (s === 0) { PP.rect(x - 4, y - 4, 2, 4, '#f0c8a0'); PP.rect(x + 2, y - 4, 2, 3, '#f0c8a0'); PP.rect(x + 3, y - 2, 2, 2, '#f0c8a0'); PP.rect(x - 5, y - 9, 2, 3, '#f0c8a0'); PP.rect(x + 3, y - 10, 2, 3, '#f0c8a0'); }
  else if (s === 1) { PP.rect(x + 2, y - 4, 2, 4, '#f0c8a0'); PP.rect(x - 3, y - 4, 2, 3, '#f0c8a0'); PP.rect(x - 5, y - 2, 2, 2, '#f0c8a0'); PP.rect(x + 3, y - 9, 2, 3, '#f0c8a0'); PP.rect(x - 5, y - 10, 2, 3, '#f0c8a0'); }
  else { PP.rect(x - 5, y - 4, 4, 2, '#f0c8a0'); PP.rect(x + 2, y - 4, 4, 2, '#f0c8a0'); PP.rect(x - 5, y - 11, 2, 3, '#f0c8a0'); PP.rect(x + 3, y - 11, 2, 3, '#f0c8a0'); }
  PP.rect(x - 3, y - 4, 6, 1, '#fff');
}
function stadium() {
  const e = EV[ei], cx = camX;
  PP.rect(0, 0, W, 60, '#7ac8f0'); PP.rect(0, 22, W, 40, '#5a5a6a');
  for (let i = 0; i < 70; i++) { const x = ((i * 9 - cx * .5) % W + W) % W, y = 26 + (i % 4) * 8; PP.rect(x, y, 5, 4, ['#e05a5a', '#5a8ae0', '#ffd23f', '#5ad08a', '#e08aea'][i % 5]); PP.rect(x + 1, y - 3, 3, 3, ['#f0c8a0', '#c89a7a', '#8a6a4a'][i % 3]); if (cheer > 0 && (i + Math.floor(clock * 8)) % 3 === 0) PP.rect(x + 1, y - 6, 3, 2, '#f0c8a0'); }
  PP.rect(0, 60, W, 6, '#3a3a4a'); for (const f of flags) { const x = ((f.x - cx * .9) % (W + 26) + W + 26) % (W + 26) - 13; PP.rect(x, 60, 22, 6, f.c); }
  PP.rect(0, 66, W, 22, '#4aa04a');
  for (let i = 0; i < 12; i++) PP.rect(((i * 40 - cx) % W + W) % W, 70 + (i % 3) * 5, 14, 1, '#5ab85a');
  PP.rect(0, 88, W, LANEH * 4 + 6, '#c85a3a');
  for (let l = 0; l <= 4; l++) PP.rect(0, 90 + l * LANEH, W, 1, '#f0e0d0');
  PP.rect(0, 90 + 4 * LANEH + 4, W, H, '#4aa04a');
  // distance markers
  for (let m = 0; m <= e.len + 60; m += 10) { const x = m * PX - cx; if (x < -20 || x > W + 20) continue; PP.rect(x, 90, 1, LANEH * 4, 'rgba(255,255,255,.25)'); PP.text(String(m), x, 82, { a: 'c', c: '#e8f8e0' }); }
  if (e.len > 50) { const fx = e.len * PX - cx; for (let y = 90; y < 90 + LANEH * 4; y += 2) PP.rect(fx, y, 2, 1, (y / 2) % 2 ? '#fff' : '#1a1a1a'); }
  if (e.id === 'long') { const bx = e.len * PX - cx; PP.rect(bx - 2, 90 + LANEH * 3, 3, LANEH, '#fff'); PP.rect(bx + 1, 90 + LANEH * 3 - 2, 100 * PX, LANEH + 4, '#e8c87a'); for (let m = 1; m < 12; m++) { PP.rect(bx + m * PX, 90 + LANEH * 3 - 4, 1, 3, '#fff'); if (m % 5 === 0) PP.text(m + 'M', bx + m * PX, 90 + LANEH * 4 + 6, { a: 'c', c: '#fff' }); } }
  if (e.id === 'jav') { const lx = e.len * PX - cx; PP.rect(lx, 90 + LANEH * 3, 2, LANEH, '#fff'); PP.rect(lx + 2, 66, W * 20, 22, '#58b058'); for (let m = 10; m <= 110; m += 10) { const x = lx + m * PX; PP.rect(x, 66, 1, 22, '#fff'); PP.text(m + 'M', x, 70, { a: 'c', c: '#fff' }); } }
  for (const hx of hurdles) for (let l = 0; l < 4; l++) { const x = hx * PX - cx, y = 90 + l * LANEH + LANEH - 2; if (x < -10 || x > W + 10) continue; PP.rect(x - 1, y - 9, 1, 9, '#e0e0e0'); PP.rect(x + 3, y - 9, 1, 9, '#e0e0e0'); PP.rect(x - 2, y - 10, 7, 2, (l === 3 && P.hit === hx) ? '#ff8a8a' : '#fff'); PP.rect(x - 2, y - 10, 2, 2, '#e03a3a'); PP.rect(x + 3, y - 10, 2, 2, '#e03a3a'); }
}
function render() {
  if (state === 'menu') return menu();
  if (state === 'intro') return introScreen();
  if (state === 'result') return resultScreen();
  if (state === 'final') return finalScreen();
  const e = EV[ei];
  const target = (P.fly && e.id === 'jav' ? P.fly.x : P.x) * PX - 90; camX += (Math.max(0, target) - camX) * Math.min(1, 10 / 60);
  stadium();
  rivals.forEach((r, i) => { const x = (e.len > 50 ? r.x : 0) * PX - camX, y = 90 + i * LANEH + LANEH - 1 - r.y * 14; if (e.len > 50) runner(x, y, r.c, r.step, r.y > .05); });
  const px = P.x * PX - camX, py = 90 + 3 * LANEH + LANEH - 1 - P.y * 14;
  if (e.id !== 'jav' || !P.fly) runner(px, py, '#e83a3a', P.step, P.y > .05 || !!P.fly);
  else runner(px, py, '#e83a3a', 0, 0);
  if (e.id === 'jav') { const f = P.fly; if (f) { const jx = f.x * PX - camX, jy = 90 + 3 * LANEH + LANEH - 12 - f.y * 7 * .5, a = Math.atan2(-f.vy, f.vx); for (let k = -6; k <= 6; k++) PP.rect(jx + Math.cos(a) * k, jy + Math.sin(a) * k, 1, 1, k > 4 ? '#c0c0c8' : '#e8c87a'); }
    else if (!P.done) { const a = -(held ? ang : 20) * Math.PI / 180; for (let k = -6; k <= 6; k++) PP.rect(px + 2 + Math.cos(a) * k, py - 12 + Math.sin(a) * k, 1, 1, '#e8c87a'); }
    else if (P.landX) { const jx = P.landX * PX - camX; PP.rect(jx - 4, 90 + 3 * LANEH + LANEH - 8, 1, 8, '#e8c87a'); } }
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 13, 'rgba(20,30,50,.85)');
  PP.text(e.n, 4, 3, { c: '#ffe066' });
  PP.text(e.low ? Math.max(0, t).toFixed(2) + 's' : (P.res != null && !P.foul ? P.res.toFixed(2) + 'm' : P.fly ? 'GO GO GO!' : P.foul ? 'FOUL' : Math.max(0, e.len - P.x).toFixed(1) + 'm TO GO'), 150, 3, { c: '#fff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#2a3a6a' })) { state = 'menu'; return; }
  // speed meter
  PP.rect(4, 16, 62, 6, 'rgba(0,0,0,.45)'); PP.rect(5, 17, Math.min(60, P.v / 12 * 60), 4, P.v > 9 ? '#ff6a4a' : '#ffd23f');
  if (held && (e.id === 'long' || e.id === 'jav')) { PP.box(130, 16, 60, 16, 'rgba(20,30,50,.85)', '#ffe066'); PP.text(Math.round(ang) + ' DEG', 160, 20, { a: 'c', c: ang > 35 && ang < 50 ? '#7ad05a' : '#fff' }); }
  if (phase === 'ready') PP.text(t < -1.2 ? 'READY...' : 'SET...', 160, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  else if (t < .6) PP.text('GO!', 160, 40, { a: 'c', s: 2, c: '#7ad05a', sh: K });
  // buttons
  if (!P.done) {
    const b1 = PP.button('L', 4, 150, 44, 26, { fill: last === 0 ? '#3a5a8a' : '#2a6ad8' }), b2 = PP.button('R', 52, 150, 44, 26, { fill: last === 1 ? '#3a5a8a' : '#2a6ad8' });
    if (b1 && !BOT) tap(0); if (b2 && !BOT) tap(1);
    if (e.id !== 'sprint') { const lbl = e.id === 'hurdles' ? 'JUMP' : e.id === 'long' ? 'JUMP' : 'THROW', bx = 248, by = 150, inB = PP.inRect(PP.ptr, bx, by, 68, 26);
      PP.button(lbl, bx, by, 68, 26, { fill: '#e8603a' });
      if (!BOT) { if (PP.ptr.hit && inB) { press(); if (held) held = 'ptr'; } if (held === 'ptr' && !PP.ptr.down) release(); } }
  }
}
function introScreen() {
  const e = EV[ei]; camX = 0; P = P || { x: 0, step: 0, y: 0 }; hurdles = []; stadium();
  runner(140 + Math.sin(clock) * 30, 145, '#e83a3a', clock * 4, 0);
  PP.box(40, 18, 240, 108, 'rgba(20,30,50,.94)', '#ffe066');
  PP.text('EVENT ' + (ei + 1) + ' OF 4', 160, 26, { a: 'c', c: '#8ab0e0' });
  PP.text(e.n, 160, 38, { a: 'c', s: 2, c: '#fff', sh: K });
  PP.text(e.how[0], 160, 62, { a: 'c', c: '#ffe066' }); PP.text(e.how[1], 160, 74, { a: 'c', c: '#ffe066' });
  PP.text('KEYS: LEFT/RIGHT TO RUN, SPACE TO ACT', 160, 88, { a: 'c', c: '#8ab0e0' });
  const b = S.best[e.id]; PP.text('PERSONAL BEST ' + (b != null ? fmt(e, b) : '--'), 160, 100, { a: 'c', c: '#c8e8ff' });
  if (PP.button('START', 120, 106, 80, 16, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) startEvent();
}
function resultScreen() {
  const r = results[results.length - 1]; stadium();
  PP.box(40, 16, 240, 148, 'rgba(20,30,50,.95)', '#ffe066');
  PP.text(r.e.n + ' RESULTS', 160, 24, { a: 'c', c: '#ffe066' });
  r.all.forEach((a, i) => { const y = 42 + i * 18, mc = ['#ffd23f', '#d0d8e0', '#d88a4a'][i];
    if (i < 3) { PP.rect(60, y - 2, 10, 10, mc); PP.text(String(i + 1), 65, y, { a: 'c', c: '#1a1a1a' }); } else PP.text(String(i + 1), 65, y, { a: 'c', c: '#8a9aba' });
    PP.text(a.n, 80, y, { c: a.me ? '#ff8a8a' : '#fff' }); PP.text(fmt(r.e, a.res), 260, y, { a: 'r', c: a.me ? '#ff8a8a' : '#c8e8ff' }); });
  PP.text(r.place === 0 ? 'GOLD MEDAL!' : r.place === 1 ? 'SILVER MEDAL!' : r.place === 2 ? 'BRONZE MEDAL!' : 'NO MEDAL THIS TIME', 160, 116, { a: 'c', c: r.place < 3 ? '#ffe066' : '#8a9aba' });
  if (P.pb) PP.text('NEW PERSONAL BEST!', 160, 128, { a: 'c', c: '#7ad05a' });
  if (PP.button('RETRY', 70, 140, 80, 18, { fill: '#4a5a7a' })) { results.pop(); if (r.place < 3) medals[r.place]--; startEvent(); }
  if (PP.button(ei < 3 ? 'NEXT EVENT' : 'FINISH', 170, 140, 80, 18, { fill: '#3a9a4a' }) || PP.hit('Enter')) { if (ei < 3) { ei++; intro(); } else { state = 'final'; if (medals[0] >= 3) { S.cups++; save(); } } }
}
function finalScreen() {
  stadium(); PP.box(50, 20, 220, 140, 'rgba(20,30,50,.95)', '#ffe066');
  PP.text('FIELD DAY OVER', 160, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  ['GOLD', 'SILVER', 'BRONZE'].forEach((m, i) => { PP.rect(110, 56 + i * 16, 10, 10, ['#ffd23f', '#d0d8e0', '#d88a4a'][i]); PP.text(m + ' x' + medals[i], 128, 58 + i * 16, { c: '#fff' }); });
  PP.text(medals[0] >= 3 ? 'CHAMPION! YOU WIN THE CUP' : medals[0] + medals[1] + medals[2] >= 3 ? 'GREAT EFFORT!' : 'KEEP TRAINING!', 160, 110, { a: 'c', c: '#ffe066' });
  PP.text('CUPS WON ' + S.cups + '   GOLDS ' + S.golds, 160, 122, { a: 'c', c: '#c8e8ff' });
  if (PP.button('AGAIN', 80, 136, 76, 18, { fill: '#3a9a4a' })) startChamp();
  if (PP.button('MENU', 164, 136, 76, 18, { fill: '#4a5a7a' })) state = 'menu';
}
function menu() {
  ei = 0; camX = clock * 30; hurdles = []; P = { hit: 0 }; stadium();
  runner(110, 90 + LANEH * 2 - 1, '#e83a3a', clock * 6, 0); runner(150, 90 + LANEH * 3 - 1, '#3a7ae0', clock * 6 + .5, 0); runner(190, 90 + LANEH * 4 - 1, '#e0c83a', clock * 6 + .2, 0);
  PP.box(70, 16, 180, 40, 'rgba(20,30,50,.9)', '#ffe066');
  PP.text('FIELD DAY', 160, 22, { a: 'c', s: 2, c: '#fff', sh: '#e83a3a' });
  PP.text('CUPS ' + S.cups + '   GOLDS ' + S.golds, 160, 42, { a: 'c', c: '#ffe066' });
  if (PP.button('START', 124, 152, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) startChamp();
}
PP.loop(update, render);

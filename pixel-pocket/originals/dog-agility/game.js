/* Dog Agility - an original Pixel Pocket game */
const W = 320, H = 180, GY = 150, DX = 90;
const g = ART.start(W, H, '#5aa84a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('dog-agility', { open: 1, med: {}, best: {}, dog: 0 });
const save = () => PP.save('dog-agility', S);
const DOGS = [
  { n: 'PIP', d: 'TERRIER', sp: 74, jw: 1, need: 0, c: '#f0e0c0', c2: '#a87a4a', ear: 'up' },
  { n: 'BISCUIT', d: 'CORGI', sp: 80, jw: 1.15, need: 4, c: '#e8a050', c2: '#fff4e0', ear: 'up' },
  { n: 'INKY', d: 'POODLE', sp: 86, jw: 1.25, need: 10, c: '#3a3a44', c2: '#5a5a66', ear: 'down' },
  { n: 'DASH', d: 'COLLIE', sp: 94, jw: 1.35, need: 16, c: '#2a2a2a', c2: '#ffffff', ear: 'down' },
];
const COURSES = ['HJHTJWH', 'HJTHWAH', 'HWJTAJH', 'JHTWAHJB', 'HTJWAJBH', 'HJWTAHJBW', 'JWHAJTBHJW', 'HWJBAJTWHJA'];
const NAMES = ['PUPPY PARK', 'GREEN MEADOW', 'COUNTY SHOW', 'RIVERSIDE CUP', 'AUTUMN TRIALS', 'CITY ARENA', 'GRAND REGIONAL', 'CHAMPIONS FINAL'];
let state = 'menu', Ci, course, dog, x, vx, y, vy, air, t, faults, ended, endT, ob, oi, hold, fx, msg, msgT, stopT, holdT, BOT = null, trail, crowdT = 0, bars, landX, page = 0, flags = [], timeLeftBonus;
function build(i) {
  const out = []; let px = 140;
  for (const ch of COURSES[i]) {
    if (ch === 'H') { out.push({ t: 'H', x: px + 30, h: 18 }); px += 110; }
    else if (ch === 'J') { out.push({ t: 'H', x: px + 30, h: 18 }); out.push({ t: 'H', x: px + 120, h: 18 }); px += 200; }
    else if (ch === 'T') { out.push({ t: 'T', x: px + 30, h: 26 }); px += 120; }
    else if (ch === 'W') { const n = 8 + Math.min(4, i); out.push({ t: 'W', x: px + 20, n, sp: 16, hit: 0, miss: 0, next: 0 }); px += 40 + n * 16 + 50; }
    else if (ch === 'A') { out.push({ t: 'A', x: px + 20, w: 120, h: 44 }); px += 200; }
    else if (ch === 'B') { out.push({ t: 'B', x: px + 20, w: 34 }); px += 130; }
  }
  out.forEach((o, k) => o.num = k + 1);
  return { obs: out, end: px + 40, par: 0 };
}
function start(i) {
  Ci = i; course = build(i); dog = DOGS[S.dog]; x = 40; vx = 0; y = 0; vy = 0; air = 0; t = 0; faults = 0; ended = 0; endT = 0; oi = 0; hold = 0; fx = []; msg = ''; msgT = 0; stopT = 0; holdT = 0; trail = [];
  // par time: distance / speed + extras
  let par = (course.end - 40) / 84; for (const o of course.obs) { if (o.t === 'W') par += o.n * .1; if (o.t === 'B') par += 3; if (o.t === 'A') par += .6; }
  course.par = Math.round(par * 12.2) / 10;
  const v0 = 150 * Math.sqrt(dog.jw) * .95, pk = v0 * v0 / 1040 + 1; for (const o of course.obs) { if (o.t === 'H') o.h = Math.round(pk - 3.5); if (o.t === 'T') o.h = Math.round(pk - 2); }
  state = 'play'; PP.parts.length = 0; PP.sfx('click'); say('GO!', '#7aff8a');
}
function say(m, c = '#fff') { msg = m; msgT = 1.1; fx.push({ m, c, t: 1.1, x: DX, y: GY - 50 }); }
function fault(m) { faults++; say(m || 'FAULT', '#ff6a5a'); PP.sfx('hit'); }
PP.loop(update, render);
function input() { if (BOT) return BOT(); return { tap: PP.hit(' ', 'ArrowUp', 'w') || (PP.ptr.hit && !(PP.ptr.y < 14 && PP.ptr.x > W - 22)), hold: PP.down(' ', 'ArrowUp', 'w') || PP.ptr.down }; }
const MUS_G = PP.genSong('dog-agility', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  for (const f of fx) { f.t -= dt; f.y -= 12 * dt; } fx = fx.filter(f => f.t > 0);
  if (ended) { endT += dt; return; }
  const inp = input(); hold = inp.hold;
  t += dt;
  const cur = course.obs[oi];
  let target = dog.sp;
  // obstacle-specific behaviour
  if (cur && cur.t === 'W' && x > cur.x - 8 && x < cur.x + cur.n * cur.sp + 4) {
    target = dog.sp * .55;
    const pole = cur.x + cur.next * cur.sp;
    if (inp.tap && cur.next < cur.n) {
      if (Math.abs(x - pole) < 7) { cur.next++; cur.hit++; PP.sfx('tick'); PP.burst(pole - x + DX, GY - 8, 3, ['#fff', '#ffd23f'], 20, .3, 0); }
      else if (x < pole - 7) { /* too early: ignore but small wobble */ stopT = .12; }
    }
    if (cur.next < cur.n && x > pole + 7) { cur.next++; cur.miss++; stopT = .5; fault('MISSED POLE'); }
  }
  if (cur && cur.t === 'B' && x >= cur.x + 6 && !cur.done) {
    x = cur.x + 6 + cur.w / 2 - 6; vx = 0; target = 0;
    if (hold) { if (holdT === 0) { say('3', '#ffd23f'); PP.sfx('tick'); } holdT += dt; if (Math.floor(holdT) !== Math.floor(holdT - dt) && holdT < 3) { PP.sfx('tick'); say(String(3 - Math.floor(holdT)), '#ffd23f'); } }
    else if (holdT > 0) { holdT = 0; say('STAY!', '#ff9a5a'); PP.sfx('click'); }
    if (holdT >= 3) { cur.done = 1; holdT = 0; say('GOOD DOG!', '#7aff8a'); PP.sfx('coin'); }
  }
  if (cur && cur.t === 'A') {
    const top = cur.x + cur.w / 2, cz = cur.x + cur.w - 24;
    if (x > cur.x && x < cur.x + cur.w) { target = dog.sp * (x < top ? .7 : hold ? .65 : 1.2); }
    if (x >= cz && x < cur.x + cur.w && !cur.chk) { cur.zoneT = (cur.zoneT || 0) + (hold ? dt : 0); }
    if (x >= cur.x + cur.w - 2 && !cur.chk) { cur.chk = 1; if ((cur.zoneT || 0) < .12) fault('MISSED CONTACT'); else { say('NICE CONTACT', '#7aff8a'); PP.sfx('coin'); } }
  }
  // jumps
  if (inp.tap && !air && !(cur && (cur.t === 'W' && x > cur.x - 8 && x < cur.x + cur.n * cur.sp + 4 || cur.t === 'B' && x >= cur.x - 4 || cur.t === 'A' && x > cur.x - 6 && x < cur.x + cur.w))) {
    air = 1; vy = 150 * Math.sqrt(dog.jw) * .95; PP.sfx('jump');
  }
  if (stopT > 0) { stopT -= dt; target = Math.min(target, 15); }
  vx += (target - vx) * Math.min(1, dt * 5);
  x += vx * dt;
  if (air) { y += vy * dt; vy -= 520 * dt; if (y <= 0) { y = 0; air = 0; vy = 0; PP.burst(DX, GY, 4, ['#c8e8a0', '#8ac870'], 20, .3, 30); } }
  // ground height on a-frame
  let gh = 0; if (cur && cur.t === 'A' && x > cur.x && x < cur.x + cur.w) { const u = (x - cur.x) / cur.w; gh = cur.h * (1 - Math.abs(u - .5) * 2); if (!air) y = gh; }
  else if (!air && y > 0) { y = 0; }
  // hurdle / tyre checks
  if (cur && (cur.t === 'H' || cur.t === 'T')) {
    if (x >= cur.x - 3 && !cur.chk) {
      cur.chk = 1; const need = cur.h;
      if (cur.t === 'T') { if (!air || y < cur.h - 5 || y > cur.h + 6) { fault(air ? 'TOUCHED TYRE' : 'REFUSAL'); if (!air) { stopT = .8; cur.knock = 1; } } else { say(Math.abs(y - cur.h) < 2.5 ? 'PERFECT!' : 'CLEAR!', '#7aff8a'); PP.sfx('coin'); } }
      else { if (!air) { fault('REFUSAL'); stopT = .8; cur.knock = 1; } else if (y < need) { fault('BAR DOWN'); cur.knock = 1; } else { say(y > need + 2.5 ? 'CLEAR!' : 'CLOSE ONE!', '#7aff8a'); PP.sfx('coin'); } }
    }
  }
  if (cur && passed(cur)) oi++;
  if (x >= course.end) finish();
}
function passed(o) {
  if (o.t === 'H' || o.t === 'T') return o.chk && x > o.x + 6;
  if (o.t === 'W') return o.next >= o.n && x > o.x + o.n * o.sp + 4;
  if (o.t === 'A') return o.chk;
  if (o.t === 'B') return o.done && x > o.x + o.w;
  return true;
}
function score() { return Math.round((t + faults * 5) * 10) / 10; }
function medal(sc) { return sc <= course.par ? 3 : sc <= course.par + 5 ? 2 : sc <= course.par + 20 ? 1 : 0; }
function finish() {
  ended = 1; const sc = score(), m = medal(sc); PP.sfx(m ? 'win' : 'lose');
  S.med[Ci] = Math.max(S.med[Ci] || 0, m); if (!S.best[Ci] || sc < S.best[Ci]) S.best[Ci] = sc;
  if (m && Ci + 2 > S.open) S.open = Math.min(8, Ci + 2); save();
  if (m) for (let i = 0; i < 20; i++) PP.parts.push({ x: Math.random() * W, y: -5, vx: (Math.random() - .5) * 30, vy: 40 + Math.random() * 40, t: 2, c: PP.pick(['#ff5a5a', '#ffd23f', '#5ab0ff', '#7aff8a']), g: 10 });
}
function medals() { let n = 0; for (const k in S.med) n += S.med[k]; return n; }
// ---------- render ----------
const dgT = art('dgt', 640, 200, c => { Q(c, 0, 0, 640, 200, '#6ac04a'); const r = ART.rnd(11); for (let k = 0; k < 14; k++) Q(c, k * 45.72, 0, 22.86, 200, '#7ad058'); for (let k = 0; k < 260; k++) { const x = r() * 634, y = r() * 196; Q(c, x, y, 2, 4, k % 2 ? '#4a9c3a' : '#a8e87a'); Q(c, x + 3, y + 1, 2, 3, k % 2 ? '#4a9c3a' : '#a8e87a'); } for (let k = 0; k < 22; k++) { const x = r() * 630, y = r() * 190; el(c, x, y, 3, 3, ['#ffffff', '#ffe05a', '#ff9ac8'][k % 3]); el(c, x, y, 1, 1, '#ff9a2a'); } });
const dgF = art('dgf', 640, 34, c => { Q(c, 0, 4, 640, 28, K); Q(c, 0, 6, 640, 24, '#ffffff'); for (let k = 0; k < 8; k++) { Q(c, k * 80, 8, 78, 20, ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a'][k % 4]); Q(c, k * 80, 8, 78, 4, 'rgba(255,255,255,.4)'); el(c, k * 80 + 39, 19, 5, 4, '#ffffff'); [[-6, -5], [-2, -7], [3, -7], [7, -5]].forEach(q => el(c, k * 80 + 39 + q[0], 19 + q[1], 1.6, 2, '#ffffff')); } });
function scene(cam, cheer) { ART.bg('dgs', c => ART.sky(c, 0, 0, W, 70, '#3a9cf0', '#c8f0ff', 10)); for (let i = 0; i < 4; i++) ART.stand('cloud', ((i * 103 - cam * .08) % 400 + 400) % 400 - 40, 26 + i * 9 % 20, .7, { a: .95 }); ART.roll(ART.hills('dgh', '#5aa880', { y: 40, amp: 14, trees: 'tree', n: 22, size: .8 }), cam * .2, 16, 60);
  const j = cheer ? Math.abs(Math.sin(PP.time * 9)) * 2 : 0; ART.roll(ART.crowd(5), cam * .4, 46 - j, 36); for (let k = -1; k < 18; k++) { const px = k * 20 - (cam * .6) % 20, n = ((k + Math.floor(cam * .6 / 20)) % 4 + 4) % 4; PP.rect(px, 82, 20, .8, K); tri(g, [[px + 3, 82], [px + 17, 82], [px + 10, 91]], K); tri(g, [[px + 5, 83], [px + 15, 83], [px + 10, 89]], ['#f0483e', '#ffd23f', '#3f8af0', '#ffffff'][n]); }
  ART.roll(dgT, cam, 92); ART.roll(dgF, cam, 88, 17); PP.rect(0, GY, W, 3, 'rgba(20,70,40,.35)'); }
const postA = (h, f) => art('dgp' + h + f, 24, h * 3, c => { Q(c, 6, 0, 12, h * 3, K); Q(c, 8, 2, 8, h * 3 - 6, f); Q(c, 8, 2, 3, h * 3 - 6, '#ffffff'); Q(c, 1, h * 3 - 8, 22, 8, K); Q(c, 3, h * 3 - 6, 18, 4, '#f0483e'); });
const barA = art('dgbar', 60, 15, c => { Q(c, 0, 1, 60, 13, K); for (let i = 0; i < 4; i++) { Q(c, 2 + i * 14, 3, 14, 9, i % 2 ? '#ffffff' : '#f0483e'); } Q(c, 2, 3, 56, 3, 'rgba(255,255,255,.5)'); });
const tyreA = art('dgty', 78, 78, c => { for (let i = 0; i < 12; i++) { const a = i * .5236; el(c, 39 + Math.cos(a) * 28, 39 + Math.sin(a) * 28, 10, 10, K); } for (let i = 0; i < 24; i++) { const a = i * .2618; el(c, 39 + Math.cos(a) * 28, 39 + Math.sin(a) * 28, 7, 7, i % 6 < 3 ? '#ffd23f' : '#4a4a6a'); } for (let i = 0; i < 12; i++) { const a = 3.4 + i * .13; el(c, 39 + Math.cos(a) * 31, 39 + Math.sin(a) * 31, 2, 2, '#ffffff'); } });
const frameA = art('dgfr', 96, 156, c => { [[6], [82]].forEach(([x]) => { Q(c, x, 0, 9, 156, K); Q(c, x + 2, 2, 5, 152, '#d88a4a'); Q(c, x + 2, 2, 2, 152, '#ffc088'); }); Q(c, 2, 0, 92, 11, K); Q(c, 4, 2, 88, 6, '#3f8af0'); Q(c, 4, 2, 88, 2, '#a8d4ff'); });
const conA = art('dgco', 36, 39, c => { Q(c, 1, 32, 34, 7, K); Q(c, 3, 33, 30, 4, '#ff8a3a'); tri(c, [[13, 0], [23, 0], [33, 34], [3, 34]], K); tri(c, [[14, 3], [22, 3], [30, 33], [6, 33]], '#ff7a2a'); tri(c, [[14, 3], [17, 3], [13, 33], [6, 33]], '#ffb070'); el(c, 18, 21, 9, 8, '#ffffff'); });
function render() {
  if (state === 'menu') return menu();
  const cam = x - DX; ART.pace();
  scene(cam, ended);
  // finish
  const fxp = course.end - cam; if (fxp < W + 30) { ART.base(postA(62, '#8ad4ff'), fxp, GY + 1, .33); ART.base(postA(62, '#8ad4ff'), fxp + 40, GY + 1, .33); PP.box(fxp - 4, GY - 66, 48, 14, '#f0483e', K); PP.text('FINISH', fxp + 20, GY - 62, { a: 'c', c: '#fff' }); for (let i = 0; i < 12; i++) PP.rect(fxp - 2 + i * 3.7, GY - 52 + (i % 2) * 0, 3.7, 3, i % 2 ? K : '#fff'); }
  // obstacles
  for (const o of course.obs) drawOb(o, o.x - cam, o === course.obs[oi]);
  // dog
  drawDog(DX, GY - y);
  PP.drawParts();
  for (const f of fx) PP.text(f.m, f.x, f.y, { a: 'c', c: f.c, sh: K });
  // hud
  ART.hud(12);
  PP.text(NAMES[Ci], 4, 3, { c: '#ffd23f' });
  PP.text('TIME ' + t.toFixed(1), 120, 3, { c: '#fff' });
  PP.text('FAULTS ' + faults, 190, 3, { c: faults ? '#ff8a7a' : '#7aff8a' });
  PP.text('PAR ' + course.par.toFixed(1), W - 24, 3, { a: 'r', c: '#a8c8f0' });
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) state = 'menu';
  // hint for current obstacle
  const cur = course.obs[oi];
  if (!ended && cur && Ci < 3) { const d = cur.x - x; let h = ''; if (d < 90) h = cur.t === 'H' ? 'TAP TO JUMP THE HURDLE' : cur.t === 'T' ? 'JUMP THROUGH THE TYRE' : cur.t === 'W' ? 'TAP AS YOU REACH EACH POLE' : cur.t === 'A' ? 'HOLD ON THE YELLOW ZONE' : 'HOLD FOR 3 TO STAY'; if (h) { PP.box(60, 160, 200, 16, 'rgba(0,0,0,.55)', '#ffd23f'); PP.text(h, 160, 165, { a: 'c', c: '#fff' }); } }
  if (ended && endT > .7) endPanel();
}
function drawOb(o, sx, active) {
  if (sx < -140 || sx > W + 40) return;
  const n = o.num;
  if (o.t === 'H') { const p = postA(28, '#c8a4ff'); ART.base(p, sx - 9, GY + 1, .33); if (o.knock) ART.put(barA, sx, GY - 1, .33, { rot: .1 }); else ART.put(barA, sx, GY - o.h + 1.5, .33); ART.base(p, sx + 9, GY + 2, .33);
  } else if (o.t === 'T') { ART.base(frameA, sx + .5, GY, .33); PP.rect(sx - 13, GY - o.h - 9, 6, 1.4, K); PP.rect(sx + 8, GY - o.h - 9, 6, 1.4, K); ART.put(tyreA, sx + .5, GY - o.h - 8, .33, { rot: o.knock ? .4 : 0 });
  } else if (o.t === 'W') { PP.rect(sx - 5, GY - 1, (o.n - 1) * o.sp + 10, 3, K); PP.rect(sx - 4, GY - .4, (o.n - 1) * o.sp + 8, 1.6, '#b8c0dc'); for (let i = 0; i < o.n; i++) { const px = sx + i * o.sp, done = i < o.next, nx = i === o.next && active, c9 = done ? '#7ae87a' : nx ? '#ffd23f' : '#ffffff'; PP.rect(px - 2.4, GY - 27, 5, 28, K); PP.rect(px - 1.4, GY - 26, 3, 26, c9); if (!done) for (let q = 0; q < 3; q++) PP.rect(px - 1.4, GY - 22 + q * 8, 3, 3.4, nx ? '#ff9a2a' : ['#f0483e', '#3f8af0'][i % 2]); if (nx) ART.here(px, GY - 32, PP.time); }
  } else if (o.t === 'A') { const zy = (u) => GY - o.h * (1 - Math.abs(u - .5) * 2), M = sx + o.w / 2; PP.rect(M - 3, GY - o.h, 6, o.h, K); PP.rect(M - 2, GY - o.h + 1, 4, o.h, '#a86a3a'); const sl = (a, b, f, w, d) => line(g, sx + a * o.w, zy(a) + d, sx + b * o.w, zy(b) + d, f, w); sl(0, .5, K, 7, 2); sl(.5, 1, K, 7, 2); sl(.01, .5, '#3f7af0', 4.6, 2); sl(.5, .99, '#3f7af0', 4.6, 2); sl(.01, .5, '#8ac0ff', 1.2, .4); sl(.5, .99, '#8ac0ff', 1.2, .4); const z = 24 / o.w; sl(.01, z, '#ffd23f', 4.6, 2); sl(1 - z, .99, '#ffd23f', 4.6, 2); for (let k = 1; k < 10; k++) { const u = k / 10; if (k !== 5) PP.rect(sx + u * o.w - 1, zy(u) - .6, 2, 2.4, '#1a2a6a'); }
  } else if (o.t === 'B') { PP.rect(sx - 1, GY - 15, o.w + 2, 8, K); PP.rect(sx, GY - 14, o.w, 4, '#ff8ab8'); PP.rect(sx, GY - 14, o.w, 1.4, '#ffd0e4'); PP.rect(sx, GY - 10, o.w, 2, '#c84a80'); for (const q of [3, o.w - 6]) { PP.rect(sx + q - 1, GY - 8, 5, 9, K); PP.rect(sx + q, GY - 8, 3, 8, '#b8c0dc'); } if (active && holdT > 0) for (let i = 0; i < 3; i++) { PP.rect(sx + 3 + i * 10, GY - 48, 9, 7, K); PP.rect(sx + 4 + i * 10, GY - 47, 7, 5, i < holdT ? '#7ae87a' : '#4a5288'); } }
  // number cone
  { const q = sx - 21 - (o.t === 'A' ? -4 : 0); ART.base(conA, q, GY + 1, .34); PP.text(String(n), q, GY - 9, { a: 'c', c: K }); }
}
const DL = [{ c: '#f0dcb8', c2: '#b0743c', ear: 'up', tail: 'thin', col: '#f0483e' }, { c: '#f09a40', c2: '#fff4e0', ear: 'up', tail: 'stub', col: '#3f8af0' }, { c: '#54546c', c2: '#8a8aa8', ear: 'down', tail: 'curl', col: '#ff8ab8' }, { c: '#34344a', c2: '#ffffff', ear: 'down', tail: 'bushy', col: '#ffd23f' }];
function drawDog(px, py) { const run = vx > 10 && !air && stopT <= 0, cur = course.obs[oi], sit = cur && cur.t === 'B' && holdT > 0, onB = cur && cur.t === 'B' && !cur.done && x > cur.x - 2; let tilt = 0; if (cur && cur.t === 'A' && x > cur.x && x < cur.x + cur.w && !air) tilt = x < cur.x + cur.w / 2 ? -.6 : .6; if (air) tilt = -Math.max(-.4, Math.min(.4, vy / 400));
  if (y > 0 || air) ART.shade(px, GY + 1, 10, 2, .2); ART.beast(DL[DOGS.indexOf(dog)], sit ? 6 : air ? 4 : run ? Math.floor(PP.time * 12) % 4 : 5, px, py - (onB && !air ? 14 : 0), 1.45, { rot: tilt }); }
const DISK = (x, y, r, m) => { ART.puff(x, y, r + 1.2, K); ART.puff(x, y, r, ['', '#d8843c', '#d0d4e8', '#ffc22b'][m]); ART.puff(x - r * .25, y - r * .3, r * .5, 'rgba(255,255,255,.5)'); };
function endPanel() {
  const sc = score(), m = medal(sc);
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(66, 24, 188, 126, '#24285c'); PP.rect(67, 25, 186, 24, m ? '#8ae06a' : '#ffb0a0');
  PP.text(m ? ['', 'BRONZE', 'SILVER', 'GOLD'][m] + ' MEDAL!' : 'TOO SLOW', 160, 31, { a: 'c', s: 1.8, c: K });
  if (m) { const mc = ['', '#c87a3a', '#c8c8d8', '#ffd23f'][m]; tri(g, [[150, 50], [158, 50], [162, 62], [156, 64]], '#f0483e'); tri(g, [[170, 50], [162, 50], [158, 62], [164, 64]], '#3f8af0'); DISK(160, 66, 8, m); }
  PP.text('TIME ' + t.toFixed(1) + '   FAULTS ' + faults + ' X 5', 160, 80, { a: 'c', c: '#fff' });
  PP.text('SCORE ' + sc.toFixed(1) + '   PAR ' + course.par.toFixed(1), 160, 90, { a: 'c', c: '#ffd23f' });
  const nx = m && Ci + 1 < 8;
  if (nx && PP.button('NEXT', 78, 104, 80, 16, { fill: '#8ae06a' })) start(Ci + 1);
  if (PP.button('RETRY', nx ? 162 : 78, 104, nx ? 80 : 164, 16, { fill: '#ffc27a' })) start(Ci);
  if (PP.button('COURSES', 110, 126, 100, 14, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); scene(PP.time * 20, 0); ART.title(['DOG AGILITY'], 6, ['#ffd23f'], PP.time, 2.6);
  const nm = medals();
  PP.text('MEDAL POINTS ' + nm, 160, 30, { a: 'c', c: '#ffd23f', sh: K });
  for (let i = 0; i < 8; i++) { const c = i % 4, r = Math.floor(i / 4), bx = 10 + c * 76, by = 40 + r * 34, op = i < S.open, m = S.med[i] || 0;
    if (PP.button('', bx, by, 72, 30, { fill: op ? '#8ad4ff' : '#c4cce8', disabled: !op }) && op) start(i);
    PP.text(op ? NAMES[i] : 'LOCKED', bx + 36, by + 4, { a: 'c', c: op ? K : '#a8b0d0' });
    if (op) { if (m) { DISK(bx + 14, by + 20, 5, m); }
      PP.text(S.best[i] ? S.best[i].toFixed(1) : '-', bx + 46, by + 17, { a: 'c', c: K }); } }
  PP.text('WIN MEDALS TO UNLOCK FASTER DOGS', 160, 112, { a: 'c', c: '#fff', sh: K });
  DOGS.forEach((d, i) => { const bx = 10 + i * 76, by = 122, un = nm >= d.need, on = S.dog === i;
    if (PP.button('', bx, by, 72, 40, { fill: on ? '#3a8a4a' : un ? '#2a5a9a' : '#3a4a3a', disabled: !un }) && un) { S.dog = i; save(); PP.sfx('click'); }
    if (un) { const sd = dog; dog = d; const sv = vx, so = course; vx = 0; course = course || { obs: [] }; const sOi = oi; oi = 99; drawDog(bx + 34, by + 38); dog = sd; vx = sv; course = so; oi = sOi;
      PP.text(d.n, bx + 4, by + 3, { c: K }); for (let q = 0; q <= i; q++) ART.star(bx + 65 - q * 7, by + 7, 1, .28); }
    else { g.globalAlpha = .4; ART.beast(DL[i], 5, bx + 34, by + 36, 1.2); g.globalAlpha = 1; PP.text(d.need + ' POINTS', bx + 36, by + 6, { a: 'c', c: '#ffffff', sh: K }); } });
  PP.text('TAP OR SPACE TO JUMP, HOLD TO STAY', 160, 168, { a: 'c', c: '#e8ffe0', sh: K });
}

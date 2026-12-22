/* Dog Agility - an original Pixel Pocket game */
const W = 320, H = 180, GY = 150, DX = 90;
PP.screen(W, H, '#5aa84a'); PP.wide = 'in';
const g = PP.x, K = '#000';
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
function render() {
  if (state === 'menu') return menu();
  const cam = x - DX;
  // sky + stands
  g.fillStyle = '#8ad0ff'; g.fillRect(0, 0, W, 60);
  for (let i = 0; i < 6; i++) { const cx = ((i * 83 - cam * .1) % 400 + 400) % 400 - 40; PP.rect(cx, 14 + (i % 3) * 6, 26, 5, '#fff'); PP.rect(cx + 5, 10 + (i % 3) * 6, 14, 5, '#fff'); }
  const sx = -(cam * .4) % 8;
  PP.rect(0, 46, W, 34, '#3a4a7a');
  for (let r = 0; r < 4; r++) PP.rect(0, 50 + r * 8, W, 2, '#2a3a5a');
  for (let k = -1; k < 42; k++) for (let r = 0; r < 4; r++) { const px = k * 8 + sx + (r % 2) * 4; const c = ['#ff6a5a', '#ffd23f', '#5ab0ff', '#fff', '#b07aff', '#7ae87a'][(k * 7 + r * 3 + Math.floor(cam / 8 * .4)) % 6 + 0 < 0 ? 0 : (k * 7 + r * 3) % 6]; const jump = Math.sin(PP.time * 8 + k + r) > .7 && ended ? 2 : 0; if ((k + r) % 3 === 2) continue; PP.rect(px, 45 + r * 8 - jump, 3, 3, ['#f0c090', '#c8946a', '#8a5a3a'][(k + r) % 3]); PP.rect(px - 1, 48 + r * 8 - jump, 5, 3, c); }
  // flags bunting
  for (let k = -1; k < 34; k++) { const px = k * 10 - (cam * .6) % 10; PP.rect(px, 80, 10, 1, '#fff'); g.fillStyle = ['#ff5a5a', '#ffd23f', '#5ab0ff'][((k + Math.floor(cam * .6 / 10)) % 3 + 3) % 3]; g.beginPath(); g.moveTo(px + 1, 81); g.lineTo(px + 9, 81); g.lineTo(px + 5, 87); g.fill(); }
  // fence + grass
  PP.rect(0, 88, W, 92, '#5aa84a');
  for (let k = -1; k < 30; k++) { const px = k * 12 - cam % 12; PP.rect(px, 88, 12, 2, (k + Math.floor(cam / 12)) % 2 ? '#62b452' : '#52a042'); }
  PP.rect(0, 92, W, 10, '#fff'); PP.rect(0, 94, W, 2, '#e85a5a'); PP.rect(0, 99, W, 2, '#e85a5a');
  for (let k = -1; k < 30; k++) { const px = Math.round(k * 24 - cam % 24); PP.rect(px, 102, 24, 48, (k + Math.floor(cam / 24)) % 2 ? '#62b452' : '#5aa84a'); }
  PP.rect(0, GY, W, H - GY, '#4a9a3a'); PP.rect(0, GY, W, 2, '#3a8a2a');
  for (let k = -1; k < 40; k++) { const px = k * 9 - cam % 9; PP.rect(px, GY + 6 + (k % 3) * 9, 2, 1, '#3a8a2a'); }
  // finish
  const fxp = course.end - cam; if (fxp < W + 20) { PP.rect(fxp - 1, GY - 60, 3, 60, '#fff'); PP.rect(fxp + 30, GY - 60, 3, 60, '#fff'); for (let i = 0; i < 6; i++) PP.rect(fxp + 2 + i * 5, GY - 60, 5, 6, i % 2 ? '#000' : '#fff'); PP.text('FINISH', fxp + 16, GY - 70, { a: 'c', c: '#fff', sh: K }); }
  // obstacles
  for (const o of course.obs) drawOb(o, o.x - cam, o === course.obs[oi]);
  // dog
  drawDog(DX, GY - y);
  PP.drawParts();
  for (const f of fx) PP.text(f.m, f.x, f.y, { a: 'c', c: f.c, sh: K });
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.45)');
  PP.text(NAMES[Ci], 4, 3, { c: '#ffd23f' });
  PP.text('TIME ' + t.toFixed(1), 120, 3, { c: '#fff' });
  PP.text('FAULTS ' + faults, 190, 3, { c: faults ? '#ff8a7a' : '#7aff8a' });
  PP.text('PAR ' + course.par.toFixed(1), W - 24, 3, { a: 'r', c: '#a8c8f0' });
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) state = 'menu';
  // hint for current obstacle
  const cur = course.obs[oi];
  if (!ended && cur && Ci < 3) { const d = cur.x - x; let h = ''; if (d < 90) h = cur.t === 'H' ? 'TAP TO JUMP THE HURDLE' : cur.t === 'T' ? 'JUMP THROUGH THE TYRE' : cur.t === 'W' ? 'TAP AS YOU REACH EACH POLE' : cur.t === 'A' ? 'HOLD ON THE YELLOW ZONE' : 'HOLD FOR 3 TO STAY'; if (h) { PP.box(60, 160, 200, 16, 'rgba(0,0,0,.55)', '#ffd23f'); PP.text(h, 160, 165, { a: 'c', c: '#fff' }); } }
  if (ended && endT > .7) endPanel();
}
function drawOb(o, sx, active) {
  if (sx < -140 || sx > W + 40) return;
  const n = o.num;
  if (o.t === 'H') {
    PP.rect(sx - 8, GY - 28, 2, 28, '#fff'); PP.rect(sx + 7, GY - 28, 2, 28, '#fff');
    if (o.knock) { PP.rect(sx - 8, GY - 3, 17, 3, '#e85a5a'); }
    else { for (let i = 0; i < 4; i++) PP.rect(sx - 6 + i * 4, GY - o.h, 4, 3, i % 2 ? '#fff' : '#e85a5a'); }
    PP.rect(sx - 7, GY - 2, 4, 2, '#8a8a8a'); PP.rect(sx + 6, GY - 2, 4, 2, '#8a8a8a');
  } else if (o.t === 'T') {
    PP.rect(sx - 14, GY - 50, 2, 50, '#8a6a4a'); PP.rect(sx + 13, GY - 50, 2, 50, '#8a6a4a'); PP.rect(sx - 14, GY - 50, 29, 2, '#8a6a4a');
    g.strokeStyle = o.knock ? '#8a3a2a' : '#222'; g.lineWidth = 4; g.beginPath(); g.arc(sx + .5, GY - o.h - 8, 9, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.beginPath(); g.arc(sx + .5, GY - o.h - 8, 9, 0, 7); g.stroke();
    PP.rect(sx - 13, GY - 36, 5, 1, '#666'); PP.rect(sx + 8, GY - 36, 5, 1, '#666');
  } else if (o.t === 'W') {
    for (let i = 0; i < o.n; i++) { const px = sx + i * o.sp, done = i < o.next, nx = i === o.next; PP.rect(px - 1, GY - 26, 3, 26, done ? '#7ae87a' : nx && active ? '#ffd23f' : '#fff'); PP.rect(px - 1, GY - 26 + 6, 3, 3, '#e85a5a'); PP.rect(px - 1, GY - 26 + 14, 3, 3, '#e85a5a'); }
    PP.rect(sx - 4, GY - 1, (o.n - 1) * o.sp + 8, 2, '#8a8a8a');
  } else if (o.t === 'A') {
    g.fillStyle = '#4a6ad8'; g.beginPath(); g.moveTo(sx, GY); g.lineTo(sx + o.w / 2, GY - o.h); g.lineTo(sx + o.w, GY); g.lineTo(sx + o.w - 4, GY); g.lineTo(sx + o.w / 2, GY - o.h + 5); g.lineTo(sx + 4, GY); g.fill();
    const zy = (u) => GY - o.h * (1 - Math.abs(u - .5) * 2);
    g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx + o.w - 24, zy((o.w - 24) / o.w)); g.lineTo(sx + o.w - 1, GY - 1); g.stroke();
    g.beginPath(); g.moveTo(sx + 1, GY - 1); g.lineTo(sx + 24, zy(24 / o.w)); g.stroke();
    for (let k = 1; k < 8; k++) { const u = k / 8, px = sx + u * o.w; PP.rect(px, zy(u) - 1, 1, 2, '#2a3a8a'); }
    PP.rect(sx + o.w / 2 - 1, GY - o.h, 2, o.h, '#6a5a4a');
  } else if (o.t === 'B') {
    PP.rect(sx, GY - 14, o.w, 4, '#e8e8f0'); PP.rect(sx, GY - 10, o.w, 2, '#c8c8d0'); PP.rect(sx + 2, GY - 10, 3, 10, '#8a8a8a'); PP.rect(sx + o.w - 5, GY - 10, 3, 10, '#8a8a8a');
    if (active && holdT > 0) { for (let i = 0; i < 3; i++) PP.rect(sx + 6 + i * 8, GY - 22, 6, 4, i < holdT ? '#7ae87a' : '#3a4a3a'); }
  }
  // number cone
  PP.rect(sx - 4 - (o.t === 'A' ? -4 : 0) - 18, GY - 12, 9, 12, '#ff8a3a'); PP.text(String(n), sx - 18 - (o.t === 'A' ? -4 : 0), GY - 10, { a: 'c', c: '#fff' });
}
function drawDog(px, py) {
  const run = vx > 10 && !air && stopT <= 0, f = run ? Math.floor(PP.time * 12) % 2 : 0, sit = course.obs[oi] && course.obs[oi].t === 'B' && holdT > 0;
  const c = dog.c, c2 = dog.c2;
  g.save(); g.translate(px, py); g.scale(1.6, 1.6); const X = -8, Y = 0;
  let tilt = 0; const cur = course.obs[oi]; if (cur && cur.t === 'A' && x > cur.x && x < cur.x + cur.w && !air) tilt = x < cur.x + cur.w / 2 ? -.35 : .35;
  if (air) tilt = -Math.max(-.4, Math.min(.4, vy / 400));
  g.rotate(tilt);
  if (sit) { PP.rect(X + 2, Y - 8, 10, 6, c); PP.rect(X + 2, Y - 3, 4, 3, c2); PP.rect(X + 9, Y - 14, 6, 9, c); }
  else { PP.rect(X + 2, Y - 10, 12, 6, c); PP.rect(X + 4, Y - 8, 6, 3, c2);
    const l = air ? [[-1, 2], [12, 2]] : f ? [[2, 0], [11, 0]] : [[4, 0], [9, 0]];
    PP.rect(X + l[0][0] + 1, Y - 5 + (air ? -1 : 0), 2, 5 - (air ? 2 : 0), c); PP.rect(X + l[1][0] + 1, Y - 5 + (air ? -1 : 0), 2, 5 - (air ? 2 : 0), c);
    PP.rect(X + 4, Y - 5, 2, 5, c2); PP.rect(X + 11, Y - 5, 2, 5, c2); }
  PP.rect(X + 12, Y - 15, 7, 6, c); PP.rect(X + 18, Y - 12, 3, 3, c); PP.rect(X + 20, Y - 12, 1, 1, '#000'); PP.rect(X + 16, Y - 14, 1, 1, '#000');
  if (dog.ear === 'up') { PP.rect(X + 13, Y - 18, 2, 3, c2); PP.rect(X + 16, Y - 17, 2, 2, c2); } else { PP.rect(X + 12, Y - 15, 2, 6, c2); }
  const wag = Math.sin(PP.time * 20) * 2; PP.rect(X - 1, Y - 13 + wag, 3, 2, c); PP.rect(X - 2, Y - 14 + wag, 2, 2, c);
  PP.rect(X + 12, Y - 9, 5, 1, '#e85a5a');
  g.restore();
}
function endPanel() {
  const sc = score(), m = medal(sc);
  PP.box(66, 26, 188, 124, '#1a2a4a', ['#6a6a7a', '#c87a3a', '#c8c8d8', '#ffd23f'][m]);
  PP.text(m ? ['', 'BRONZE', 'SILVER', 'GOLD'][m] + ' MEDAL!' : 'TOO SLOW', 160, 34, { a: 'c', s: 2, c: ['#aaa', '#e89a5a', '#e8e8f8', '#ffd23f'][m], sh: K });
  if (m) { const mc = ['', '#c87a3a', '#c8c8d8', '#ffd23f'][m]; PP.rect(152, 54, 16, 6, '#e85a5a'); g.fillStyle = mc; g.beginPath(); g.arc(160, 66, 8, 0, 7); g.fill(); PP.text('★', 160, 63, { a: 'c', c: '#fff' }); }
  PP.text('TIME ' + t.toFixed(1) + '   FAULTS ' + faults + ' X 5S', 160, 80, { a: 'c', c: '#fff' });
  PP.text('SCORE ' + sc.toFixed(1) + '   PAR ' + course.par.toFixed(1), 160, 90, { a: 'c', c: '#ffd23f' });
  const nx = m && Ci + 1 < 8;
  if (nx && PP.button('NEXT', 78, 104, 80, 16, { fill: '#3a8a4a' })) start(Ci + 1);
  if (PP.button('RETRY', nx ? 162 : 78, 104, nx ? 80 : 164, 16, { fill: '#8a6a3a' })) start(Ci);
  if (PP.button('COURSES', 110, 126, 100, 14, { fill: '#3a5a9a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#5aa84a'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 14; k++) PP.rect(k * 24, 0, 12, H, '#62b452');
  PP.text('DOG AGILITY', 160, 5, { a: 'c', s: 3, c: '#fff', sh: '#2a5a2a' });
  const nm = medals();
  PP.text('MEDAL POINTS ' + nm, 160, 28, { a: 'c', c: '#ffd23f', sh: K });
  for (let i = 0; i < 8; i++) { const c = i % 4, r = Math.floor(i / 4), bx = 10 + c * 76, by = 40 + r * 34, op = i < S.open, m = S.med[i] || 0;
    if (PP.button('', bx, by, 72, 30, { fill: op ? '#2a5a9a' : '#3a4a3a', disabled: !op }) && op) start(i);
    PP.text(op ? NAMES[i] : 'LOCKED', bx + 36, by + 4, { a: 'c', c: op ? '#fff' : '#7a8a7a' });
    if (op) { if (m) { g.fillStyle = ['', '#c87a3a', '#c8c8d8', '#ffd23f'][m]; g.beginPath(); g.arc(bx + 14, by + 20, 5, 0, 7); g.fill(); }
      PP.text(S.best[i] ? S.best[i].toFixed(1) + 'S' : '-', bx + 46, by + 17, { a: 'c', c: '#c8d8f0' }); } }
  PP.text('YOUR DOG  (FASTER DOGS UNLOCK WITH MEDALS)', 160, 112, { a: 'c', c: '#fff', sh: '#2a5a2a' });
  DOGS.forEach((d, i) => { const bx = 10 + i * 76, by = 122, un = nm >= d.need, on = S.dog === i;
    if (PP.button('', bx, by, 72, 40, { fill: on ? '#3a8a4a' : un ? '#2a5a9a' : '#3a4a3a', disabled: !un }) && un) { S.dog = i; save(); PP.sfx('click'); }
    if (un) { const sd = dog; dog = d; const sv = vx, so = course; vx = 0; course = course || { obs: [] }; const sOi = oi; oi = 99; drawDog(bx + 34, by + 38); dog = sd; vx = sv; course = so; oi = sOi;
      PP.text(d.n, bx + 4, by + 3, { c: '#fff' }); PP.text('★'.repeat(i + 1), bx + 68, by + 3, { a: 'r', c: '#ffd23f' }); }
    else { PP.text('LOCKED', bx + 36, by + 10, { a: 'c', c: '#7a8a7a' }); PP.text(d.need + ' POINTS', bx + 36, by + 22, { a: 'c', c: '#9aaa9a' }); } });
  PP.text('TAP OR SPACE TO JUMP, HOLD TO STAY', 160, 168, { a: 'c', c: '#e8ffe0', sh: '#2a5a2a' });
}

/* Trampoline Tricks - an original Pixel Pocket bouncing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#7ac8f8'), K = '#1a1a2a', { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const TY = 168, TX = 160;
const VENUES = [
  { n: 'BACKYARD', grav: 420, len: 60, stars: [4000, 14000, 30000], tol: 0.62, sky: ['#6ab8f0', '#c8e8ff'] },
  { n: 'SCHOOL GYM', grav: 420, len: 60, stars: [5000, 16000, 33000], tol: 0.56, sky: ['#d8c8a8', '#e8dcc0'] },
  { n: 'CITY PARK', grav: 420, len: 60, stars: [6000, 18000, 36000], tol: 0.5, sky: ['#f8a868', '#fcd8a8'] },
  { n: 'BEACH PARTY', grav: 400, len: 60, stars: [7000, 20000, 39000], tol: 0.46, sky: ['#58c0f0', '#b8ecff'] },
  { n: 'BIG TOP CIRCUS', grav: 400, len: 60, stars: [8000, 22000, 42000], tol: 0.42, sky: ['#5a2a4a', '#8a3a5a'] },
  { n: 'SPACE STATION', grav: 230, len: 60, stars: [8000, 23000, 44000], tol: 0.48, sky: ['#0a0a2a', '#1a1a4a'] },
];
let S = PP.load('trampoline-tricks', { open: 1, best: [], stars: [] });
let state = 'menu', vn = 0, V, y, vy, a, w, t, score, combo, airSpin, poseT, posed, contactT, pumpT, bailT, msg = '', msgT = 0, clock = 0, result = null, ctl = null, dip = 0, best1 = 0, tuck = false, popups = [];
function start(i) { vn = i; V = VENUES[i]; y = 0; vy = 160; a = 0; w = 0; t = V.len; score = 0; combo = 0; airSpin = 0; poseT = 0; posed = false; pumpT = -9; contactT = 0; bailT = 0; best1 = 0; state = 'count'; msgT = 2; msg = V.n; PP.sfx('click'); }
const norm = x => Math.atan2(Math.sin(x), Math.cos(x));
function land() { // touching the mat
  const dev = Math.abs(norm(a)), flips = Math.round(Math.abs(airSpin) / (Math.PI * 2) - .1 + .1), clean = dev < V.tol;
  if (Math.abs(airSpin) > 1.2 || posed) {
    if (clean) { const fl = Math.round(Math.abs(airSpin) / (Math.PI * 2)); const h = Math.min(3, (vy * vy) / (2 * V.grav) / 60); combo++;
      const pts = Math.round((fl * 100 * (fl > 1 ? 1.5 : 1) + (posed ? 60 : 0) + (fl && posed ? 40 : 0)) * (1 + h * .5) * Math.min(5, 1 + combo * .25)); score += pts;
      const name = (fl === 0 ? '' : fl === 1 ? (airSpin > 0 ? 'BACKFLIP' : 'FRONTFLIP') : fl === 2 ? 'DOUBLE ' + (airSpin > 0 ? 'BACK' : 'FRONT') : fl === 3 ? 'TRIPLE FLIP' : fl + 'X FLIP') + (posed ? (fl ? ' + STAR' : 'STAR JUMP') : '');
      popups.push({ s: name + ' +' + pts, t: 1.4, c: fl >= 2 ? '#ffd23f' : '#fff' }); if (combo > 1) popups.push({ s: 'COMBO X' + combo, t: 1.2, c: '#5ad87a' }); PP.sfx(fl >= 2 ? 'win' : 'coin'); best1 = Math.max(best1, pts); }
    else { combo = 0; bailT = 1; popups.push({ s: 'BAIL!', t: 1.2, c: '#ff5a5a' }); PP.sfx('hit'); PP.shake(3); vy = 120; a = 0; airSpin = 0; posed = false; return; } }
  else if (!clean) { combo = 0; bailT = .8; popups.push({ s: 'WOBBLE', t: 1, c: '#ffb86a' }); PP.sfx('hit'); vy = 120; a = 0; airSpin = 0; return; }
  a = 0; airSpin = 0; posed = false; }
const MUS_G = PP.genSong('trampoline-tricks', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; popups.forEach(p => p.t -= dt); popups = popups.filter(p => p.t > 0);
  if (state === 'count') { if (msgT <= 0) { state = 'play'; PP.sfx('power'); } return; }
  if (state !== 'play') return;
  t -= dt; if (t <= 0) return end();
  const c = ctl ? ctl() : { pump: PP.hit('Space', 'ArrowDown', 'KeyS', 'bounce'), pumpHeld: PP.down('Space', 'ArrowDown', 'KeyS', 'bounce'), l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), pose: PP.down('ArrowUp', 'KeyW', 'pose') };
  if (c.pump) pumpT = clock;
  if (bailT > 0) { bailT -= dt; }
  // physics
  vy -= V.grav * dt; y += vy * dt;
  if (y <= 0) { y = 0; dip = Math.min(10, -vy / 30);
    if (vy < 0) { const down = -vy; land();
      const timed = clock - pumpT < .22 || c.pumpHeld && clock - pumpT < .4; const prevH = down;
      if (bailT > 0) vy = 140; else if (timed) { vy = Math.min(V.grav > 300 ? 330 : 250, prevH * 1.03 + 45); PP.sfx('jump'); if (prevH > 250) popups.push({ s: 'PERFECT BOUNCE', t: .8, c: '#9fe0ff' }); }
      else vy = Math.max(150, prevH * .86); pumpT = -9; } }
  else dip = Math.max(0, dip - dt * 60);
  // spinning in the air
  if (y > 8 && bailT <= 0) { tuck = c.l || c.r; const tw = (c.r ? -1 : 0) + (c.l ? 1 : 0); w += ((tw * 8.5) - w) * Math.min(1, dt * 10); a += w * dt; airSpin += w * dt;
    if (c.pose && Math.abs(norm(a)) < .5 && !tw) { poseT += dt; if (poseT > .18 && !posed) { posed = true; PP.sfx('pop'); } } else poseT = 0; }
  else { w *= .5; tuck = false; }
}
function end() { const st = V.stars.filter(s => score >= s).length; result = { score, st }; if (st) S.open = Math.max(S.open, vn + 2); if (!S.best[vn] || score > S.best[vn]) S.best[vn] = score; S.stars[vn] = Math.max(S.stars[vn] || 0, st); PP.save('trampoline-tricks', S); state = 'done'; PP.sfx(st ? 'win' : 'lose'); if (st === 3) PP.burst(160, 80, 40, ['#ffd23f', '#fff'], 120, 1, 60); }
// ---------- drawing ----------
const TRK = { c: '#ff5a6a', t: 'pony', h: '#8a4a20', p: '#3f6ae0', b: '#ffffff' };
function kid(x, yy, ang, pose, tk) { g.save(); g.translate(x, yy); g.rotate(-ang); if (tk) { ART.man(TRK, 7, 0, 16, 1.65); } else if (pose) { ART.man(TRK, 8, 0, 18, 1.65); ART.man(TRK, 4, 0, 18, 1.65); [[-18, -14], [18, -14], [-20, 8], [20, 8]].forEach(([a, b], i) => ART.star(a, b, 1, .4, clock * 3 + i)); } else ART.kid(TRK, vy > 0 ? 2 : 0, 0, 18, 1.45); g.restore(); }
const TS = [['#3a9cf0', '#d4f4ff'], ['#f0d8a8', '#fff0d0'], ['#f07a5a', '#ffe0a0'], ['#3ab4f0', '#d0f6ff'], ['#4a1a5a', '#a03a6a'], ['#0c0e34', '#2c2a70']];
const trussA = art('trts', 640, 60, c => { Q(c, 0, 0, 640, 60, K); Q(c, 0, 4, 640, 52, '#5a6496'); Q(c, 0, 4, 640, 6, '#a8b4e0'); for (let x = 0; x < 640; x += 80) { Q(c, x, 4, 3, 52, K); Q(c, x + 14, 18, 52, 24, K); Q(c, x + 17, 21, 46, 18, x % 160 ? '#ffd23f' : '#6ae0ff'); el(c, x + 6, 10, 2, 2, K); el(c, x + 74, 10, 2, 2, K); } });
function scene() { const Z = TS[vn]; ART.bg('tr' + vn, c => { ART.sky(c, 0, 0, W, 178, Z[0], Z[1], 16); if (vn === 5) { const r = ART.rnd(8); for (let i = 0; i < 110; i++) Q(c, r() * W, r() * 178, 1, 1, i % 4 ? '#8a8ad0' : '#ffffff'); } });
  if (vn === 0) { ART.glow(40, 26, 60, '#fff8c0', .7); for (let i = 0; i < 3; i++) ART.stand('cloud', (i * 140 + clock * 3) % 400 - 40, 46 + i * 16, 1, { a: .95 }); ART.roll(ART.hills('tra', '#6ac09a', { y: 80, amp: 16, trees: 'tree', n: 18, size: .8 }), 20, 100, 90); }
  if (vn === 2) { ART.glow(262, 60, 90, '#fff0a0', .9); ART.puff(262, 60, 18, '#fff4c0'); ART.roll(ART.hills('trc', '#b8607a', { y: 130, town: 16, min: 40, max: 110, lights: .5 }), 0, 64); ART.roll(ART.hills('trd', '#8a4468', { y: 140, town: 14, min: 20, max: 70, lights: .6 }), 60, 76); }
  if (vn === 3) { ART.glow(60, 40, 70, '#fff8b0', .9); ART.puff(60, 40, 15, '#fffbd8'); for (let i = 0; i < 3; i++) ART.stand('cloud', (i * 120 + 120 + clock * 3) % 400 - 40, 50 + i * 14, .9); PP.rect(0, 128, W, 40, '#2a8ae0'); for (let k = 0; k < 26; k++) PP.rect((k * 37 + clock * 9) % (W + 20) - 14, 131 + (k * 7) % 28, 10, 1, k % 2 ? '#8ae0ff' : '#1a6ac0'); }
  if (vn === 5) { ART.put(ART.planet(30, '#4a9af0', 2), 268, 54, .34); ART.put(ART.planet(10, '#c8c0d8', 0), 40, 46, .34); for (let i = 0; i < 6; i++) ART.twinkle(30 + i * 53, 20 + (i * 37) % 110, 1, clock + i); }
  still('trf' + vn, c => { const r = ART.rnd(vn + 5); if (vn === 0) { c.save(); Q(c, 672, 330, 246, 200, K); Q(c, 678, 336, 234, 190, '#ffd8a8'); Q(c, 678, 336, 234, 14, '#d8986a'); tri(c, [[650, 342], [795, 240], [940, 342]], K); tri(c, [[668, 336], [795, 248], [922, 336]], '#f0584a'); for (let k = 1; k < 5; k++) Q(c, 795 - k * 25, 252 + k * 17, k * 50, 3, '#b83a3a'); [[702, 380], [846, 380]].forEach(([x, y]) => { Q(c, x, y, 54, 46, K); Q(c, x + 4, y + 4, 46, 38, '#8ae0ff'); Q(c, x + 25, y, 4, 46, K); Q(c, x, y + 21, 54, 4, K); }); Q(c, 772, 424, 48, 102, K); Q(c, 777, 429, 38, 100, '#4a7ad8'); el(c, 808, 480, 3, 3, '#ffd23f'); c.restore(); for (let x = 0; x < 960; x += 30) { tri(c, [[x, 456], [x + 13, 442], [x + 26, 456], [x + 26, 526], [x, 526]], K); tri(c, [[x + 3, 458], [x + 13, 447], [x + 23, 458], [x + 23, 526], [x + 3, 526]], '#fffaf0'); } Q(c, 0, 474, 960, 9, K); Q(c, 0, 476, 960, 5, '#e8dcc8'); Q(c, 0, 502, 960, 9, K); Q(c, 0, 504, 960, 5, '#e8dcc8'); }
    if (vn === 1) { for (let y = 0; y < 522; y += 36) for (let x = -(y / 36 % 2) * 40; x < 960; x += 80) { Q(c, x, y, 78, 34, (x * 3 + y) % 7 < 2 ? '#fff4dc' : '#f4e0b8'); Q(c, x, y, 78, 3, '#ffffff'); } Q(c, 0, 400, 960, 122, '#3f8ae0'); Q(c, 0, 400, 960, 8, '#ffffff'); Q(c, 54, 150, 312, 372, K); for (let x = 60; x < 360; x += 42) { Q(c, x, 156, 9, 366, '#c8803a'); Q(c, x, 156, 3, 366, '#f0b070'); } for (let y = 170; y < 520; y += 34) { Q(c, 60, y, 300, 9, K); Q(c, 60, y + 1, 300, 6, '#f0b070'); } Q(c, 640, 180, 230, 130, K); Q(c, 648, 188, 214, 114, '#2a7a5a'); Q(c, 648, 188, 214, 8, '#1a5a44'); Q(c, 640, 306, 230, 12, '#c8803a'); }
    if (vn === 4) { for (let i = 0; i < 14; i++) tri(c, [[480, -90], [i * 90 - 160, 524], [i * 90 - 70, 524]], i % 2 ? '#e0405a' : '#fff0d8'); c.globalAlpha = .45; Q(c, 0, 0, 960, 524, '#3a1048'); c.globalAlpha = 1; for (let x = -20; x < 960; x += 60) { oe(c, x + 30, 34, 34, 28, x / 60 % 2 ? '#ffd23f' : '#f0483e'); } Q(c, 0, 0, 960, 36, '#8a2a5a'); }
    if (vn === 5) { Q(c, 0, 0, 960, 24, '#5a6496'); Q(c, 0, 20, 960, 5, K); for (let x = 0; x < 960; x += 96) { Q(c, x, 0, 4, 22, K); Q(c, x + 30, 6, 40, 8, '#6ae0ff'); } }
    const F9 = [['#5ac04a', '#a4ec7a', '#3f9a3a'], ['#e8a860', '#ffd8a0', '#b87838'], ['#6ab84a', '#b0e87a', '#4a9038'], ['#f8dc98', '#fff4cc', '#e0ba74'], ['#c86a3a', '#f0a060', '#a04a2a'], ['#5a6496', '#a8b4e0', '#3a4270']][vn]; Q(c, 0, 520, 960, 80, K); Q(c, 0, 524, 960, 80, F9[0]); Q(c, 0, 524, 960, 5, F9[1]); if (vn === 1) for (let x = 0; x < 960; x += 54) Q(c, x, 529, 2, 80, F9[2]); else if (vn === 5) for (let x = 0; x < 960; x += 96) { Q(c, x, 529, 4, 80, F9[2]); Q(c, x + 34, 545, 28, 14, K); Q(c, x + 37, 548, 22, 8, x % 192 ? '#ff7a5a' : '#6ae0ff'); } else for (let k = 0; k < 130; k++) { const x = r() * 960, y = 532 + r() * 62; Q(c, x, y, vn === 3 ? 5 : 2, vn === 3 ? 2 : 5, k % 2 ? F9[1] : F9[2]); } });
  if (vn === 1) PP.text('GO TEAM!', 251, 80, { a: 'c', c: '#ffffff' }); if (vn === 0) ART.stand('tree', 38, 178, 1.7); if (vn === 2) { ART.stand('tree', 34, 178, 1.2); ART.stand('tree', 290, 178, 1.3); } if (vn === 3) { ART.stand('palm', 34, 178, 1.5); ART.stand('palm', 292, 178, 1.4, { flip: true }); }
  if (vn === 4) { for (const sx of [70, 250]) { const lg = g.createLinearGradient(0, 0, 0, 190); lg.addColorStop(0, 'rgba(255,250,190,.5)'); lg.addColorStop(1, 'rgba(255,250,190,.06)'); g.fillStyle = lg; g.beginPath(); g.moveTo(sx - 4, 0); g.lineTo(sx + 4, 0); g.lineTo(TX + 44, 186); g.lineTo(TX - 44, 186); g.fill(); } }
  const C9 = ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a', '#c08aff', '#ff8ab8']; for (let i = 0; i < 10; i++) { const x = i < 5 ? 10 + i * 18 : 238 + (i - 5) * 18, j = combo > 1 && y > 60 ? Math.abs(Math.sin(clock * 8 + i)) * 3 : 0; ART.kid({ c: C9[(i * 5 + vn) % 6], t: vn === 5 ? 'helmet' : ['short', 'pony', 'cap', 'curly', 'beanie'][(i + vn) % 5], h: ['#5a3420', '#e8a840', '#2a2030'][i % 3], hc: '#ffffff' }, j ? 2 : 0, x, 197 - j, .85); } }
function tramp() { const d = dip; ART.shade(TX, TY + 17, 56, 4, .3); for (const q of [-44, -16, 16, 44]) { PP.rect(TX + q - 2, TY, 5, 17, K); PP.rect(TX + q - 1, TY, 3, 16, '#a8b4d8'); } PP.rect(TX - 54, TY - 4, 108, 8, K); PP.rect(TX - 53, TY - 3, 106, 6, '#3f7af0'); PP.rect(TX - 53, TY - 3, 106, 2, '#9ac8ff');
  g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(TX - 44, TY - 1); g.quadraticCurveTo(TX, TY - 1 + d * 2, TX + 44, TY - 1); g.lineTo(TX + 44, TY + 2); g.quadraticCurveTo(TX, TY + 2.4 + d * 2, TX - 44, TY + 2); g.fill();
  for (let k = -44; k <= 44; k += 8) PP.rect(TX + k, TY - 2.4, 2, 2.4, '#ffd23f'); }
function render() {
  if (!V) V = VENUES[0];
  ART.pace(); scene(); tramp();
  if (state === 'menu') return menu();
  const cam = Math.max(0, y - 120); g.save(); g.translate(0, cam * .0);
  const ky = TY - 16 - Math.min(y, 140) * .85 + dip * 1.5; kid(TX, ky, bailT > 0 ? Math.sin(clock * 30) * .3 : a, posed && y > 8, tuck && y > 8);
  g.restore();
  
  // HUD
  ART.hud(14); PP.text(V.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 120, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, t)), 316, 4, { a: 'r', c: t < 10 ? '#ff9a6a' : '#fff' });
  if (combo > 1) PP.text('COMBO X' + combo, 220, 4, { c: '#5ad87a' });
  const hh = Math.min(1, y / 136); PP.rect(308, 19, 8, 142, K); PP.rect(309, 20, 6, 140, '#3a3a5c'); PP.rect(309, 160 - 140 * hh, 6, 140 * hh, '#5ad0ff'); PP.rect(309, 160 - 140 * hh, 2, 140 * hh, '#c4f0ff'); for (let q = 1; q < 5; q++) PP.rect(309, 20 + q * 28, 3, .8, '#ffffff99');
  popups.slice(-4).forEach((p, i) => PP.text(p.s, 6, 22 + i * 11 - (1.4 - p.t) * 4, { c: p.c, sh: K }));
  if (state === 'count') { PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text(PP.isTouch ? 'TAP BOUNCE AS YOU LAND - HOLD THE ARROWS TO FLIP' : 'SPACE AS YOU LAND TO BOUNCE HIGHER', W / 2, 76, { a: 'c', c: '#fff', sh: K }); if (!PP.isTouch) PP.text('LEFT AND RIGHT TO FLIP - UP FOR A STAR POSE', W / 2, 88, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); const r = result;
    ART.panel(30, 20, 260, 132, '#24285c'); PP.rect(31, 21, 258, 24, r.st ? '#8ae06a' : '#ffb0a0'); PP.text('TIME UP!', W / 2, 26, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + r.score, W / 2, 56, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 88, k < r.st, .85); }
    PP.text('STARS AT ' + V.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8c8e8' });
    if (r.st && vn < VENUES.length - 1 && PP.button('NEXT VENUE', 40, 122, 76, 22, { fill: '#ffd23f' })) start(vn + 1);
    if (PP.button('AGAIN', r.st && vn < VENUES.length - 1 ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(vn); if (PP.button('VENUES', r.st && vn < VENUES.length - 1 ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() {
  ART.title(['TRAMPOLINE TRICKS'], 8, ['#ffd23f'], clock, 2.2); const my = 152 - Math.abs(Math.sin(clock * 2.2)) * 100; kid(TX, my, Math.max(0, Math.sin(clock * 2.2 - .4)) > .6 ? clock * 7 : 0, false, false);
  VENUES.forEach((Vn, i) => { const x = i < 3 ? 8 : 228, y = 34 + (i % 3) * 46, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 84, 40, { disabled: !open, fill: '#9fe0ff' })) start(i);
    if (open) { PP.text(Vn.n, x + 42, y + 6, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 30 - 2 + k * 14, y + 17 + 4, k < (S.stars[i] || 0), .5); PP.text(S.best[i] ? String(S.best[i]) : 'NEW', x + 42, y + 28, { a: 'c', c: '#2a4a6a' }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: 'BACK' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: 'FRONT' }, { k: 'pose', x: 210, y: 150, w: 46, h: 46, label: 'STAR' }, { k: 'bounce', x: 260, y: 150, w: 56, h: 46, label: 'BOUNCE' }]);
PP.loop(update, render);

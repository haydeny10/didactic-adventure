/* Trampoline Tricks - an original Pixel Pocket bouncing game */
const W = 320, H = 200;
PP.screen(W, H, '#7ac8f8');
const g = PP.x, K = '#1a1a2a', TY = 168, TX = 160;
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
function kid(x, yy, ang, pose, tk) { g.save(); g.translate(Math.round(x), Math.round(yy)); g.scale(1.7, 1.7); g.rotate(-ang);
  const skin = '#f0c8a0', shirt = '#ff5a6a', pants = '#3a6ad8';
  if (tk) { PP.rect(-5, -6, 10, 8, shirt); PP.rect(-4, 1, 8, 4, pants); PP.rect(-3, -12, 7, 6, skin); PP.rect(-3, -13, 7, 2, '#5a3a1a'); PP.rect(2, -10, 1, 1, K); PP.rect(-6, -2, 3, 3, skin); PP.rect(4, -2, 3, 3, skin); }
  else if (pose) { PP.rect(-3, -9, 6, 9, shirt); PP.rect(-3, -15, 6, 6, skin); PP.rect(-3, -16, 6, 2, '#5a3a1a'); PP.rect(1, -13, 1, 1, K); PP.rect(-2, -12, 1, 1, K);
    for (const sd of [-1, 1]) { g.fillStyle = skin; g.save(); g.translate(sd * 2.5, -8); g.rotate(sd * -2.3); g.fillRect(-1, 0, 2, 8); g.restore(); g.fillStyle = pants; g.save(); g.translate(sd * 1.5, 0); g.rotate(sd * -.45); g.fillRect(-1.5, 0, 3, 9); g.restore(); } PP.rect(-3, -9, 6, 9, shirt); PP.rect(-3, -15, 6, 6, skin); PP.rect(-3, -16, 6, 2, '#5a3a1a'); PP.rect(1, -13, 1, 1, K); PP.rect(-2, -12, 1, 1, K); }
  else { PP.rect(-3, -9, 6, 9, shirt); PP.rect(-3, 0, 6, 4, pants); PP.rect(-3, 4, 2, 5, pants); PP.rect(1, 4, 2, 5, pants); PP.rect(-3, -15, 6, 6, skin); PP.rect(-3, -16, 6, 2, '#5a3a1a'); PP.rect(1, -13, 1, 1, K); PP.rect(-2, -12, 1, 1, K); PP.rect(-5, -9, 2, 6, skin); PP.rect(3, -9, 2, 6, skin); PP.rect(-3, 9, 2, 1, '#fff'); PP.rect(1, 9, 2, 1, '#fff'); }
  g.restore(); }
function scene() { const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, V.sky[0]); sky.addColorStop(1, V.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (vn === 0) { g.fillStyle = '#ffffffcc'; for (const [cx, cy] of [[50, 30], [240, 50]]) { g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.arc(cx + 12, cy - 4, 12, 0, 7); g.arc(cx + 24, cy, 9, 0, 7); g.fill(); }
    PP.rect(230, 110, 70, 64, '#e8a878'); g.fillStyle = '#b85a3a'; g.beginPath(); g.moveTo(224, 112); g.lineTo(265, 84); g.lineTo(306, 112); g.fill(); PP.rect(244, 130, 14, 12, '#8ac8e8'); PP.rect(272, 140, 14, 34, '#7a4a2a');
    PP.rect(36, 110, 8, 64, '#7a5a3a'); g.fillStyle = '#4aa84a'; for (const [cx, cy, r] of [[40, 100, 22], [26, 112, 14], [54, 112, 14]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); } g.fillStyle = '#5ab85a'; g.beginPath(); g.arc(34, 94, 9, 0, 7); g.fill();
    for (let x = 0; x < W; x += 10) PP.rect(x, 150, 7, 24, '#f4ecd8'); PP.rect(0, 156, W, 2, '#d8ccb8'); PP.rect(0, 166, W, 2, '#d8ccb8'); PP.rect(0, 174, W, 26, '#5ab85a'); }
  else if (vn === 1) { for (let x = 0; x < W; x += 20) PP.rect(x, 0, 2, 174, '#c8b898'); PP.rect(0, 40, W, 3, '#b8a888'); for (let x = 20; x < 120; x += 12) PP.rect(x, 60, 3, 100, '#a8783a'); for (let y2 = 64; y2 < 160; y2 += 10) PP.rect(20, y2, 99, 2, '#c8985a'); PP.rect(220, 70, 60, 34, '#3a6a3a'); PP.rect(222, 72, 56, 30, '#2a4a2a'); PP.text('GO TEAM', 250, 84, { a: 'c', c: '#fff' }); PP.rect(0, 174, W, 26, '#c89a5a'); for (let x = 0; x < W; x += 16) PP.rect(x, 174, 1, 26, '#a87a3a'); }
  else if (vn === 2) { g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(260, 40, 18, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const x = 20 + i * 56; PP.rect(x, 120 - (i % 2) * 20, 30, 60 + (i % 2) * 20, '#8a6a7a'); for (let k = 0; k < 4; k++) PP.rect(x + 4 + (k % 2) * 14, 128 - (i % 2) * 20 + Math.floor(k / 2) * 14, 8, 8, '#ffd88a'); } PP.rect(0, 174, W, 26, '#4a9a4a'); for (const tx of [40, 280]) { PP.rect(tx - 2, 140, 4, 34, '#6a4a2a'); g.fillStyle = '#3a8a3a'; g.beginPath(); g.arc(tx, 134, 14, 0, 7); g.fill(); } }
  else if (vn === 3) { g.fillStyle = '#fff4a0'; g.beginPath(); g.arc(60, 36, 16, 0, 7); g.fill(); PP.rect(0, 130, W, 30, '#2a8ad8'); for (let k = 0; k < 20; k++) PP.rect((k * 37 + clock * 10) % W, 134 + (k * 7) % 22, 6, 1, '#8ad0ff'); PP.rect(0, 160, W, 40, '#f0d890'); for (const px of [36, 284]) { PP.rect(px, 110, 4, 60, '#a87a4a'); g.fillStyle = '#3aa85a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(px + 2 + Math.cos(k * 1.3) * 12, 110 + Math.sin(k * 1.3) * 4, 12, 4, k * 1.3, 0, 7); g.fill(); } } }
  else if (vn === 4) { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#c83a4a' : '#f4e8d8'; g.beginPath(); g.moveTo(160, -20); g.lineTo(i * 30 - 20, 200); g.lineTo(i * 30 + 10, 200); g.fill(); } g.fillStyle = 'rgba(40,10,30,.55)'; g.fillRect(0, 0, W, H); for (const sx of [70, 250]) { g.fillStyle = 'rgba(255,250,200,.18)'; g.beginPath(); g.moveTo(sx, 0); g.lineTo(TX - 30, 190); g.lineTo(TX + 30, 190); g.fill(); } PP.rect(0, 174, W, 26, '#7a3a2a'); for (let i = 0; i < 16; i++) PP.rect(i * 20 + 4, 150 + (i % 2) * 2, 12, 24, ['#e85a5a', '#5a8ae8', '#ffd23f', '#5ad87a'][i % 4] + '88'); }
  else { for (let i = 0; i < 60; i++) PP.rect((i * 73) % W, (i * 41) % 170, 1, 1, '#fff'); g.fillStyle = '#3a8ae8'; g.beginPath(); g.arc(270, 50, 26, 0, 7); g.fill(); g.fillStyle = '#5ac85a'; g.beginPath(); g.arc(262, 44, 10, 0, 7); g.arc(278, 60, 7, 0, 7); g.fill(); PP.rect(0, 174, W, 26, '#5a5a6a'); for (let x = 0; x < W; x += 32) { PP.rect(x, 174, 30, 2, '#8a8a9a'); PP.rect(x + 12, 180, 6, 4, '#ff5a5a'); } PP.rect(0, 0, W, 6, '#8a8a9a'); } }
function tramp() { const d = dip; PP.rect(TX - 46, TY + 2, 4, 6, '#3a3a4a'); PP.rect(TX + 42, TY + 2, 4, 6, '#3a3a4a'); PP.rect(TX - 50, TY - 2, 100, 4, '#3a6ad8');
  g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(TX - 44, TY - 1); g.quadraticCurveTo(TX, TY - 1 + d * 2, TX + 44, TY - 1); g.lineTo(TX + 44, TY + 1); g.quadraticCurveTo(TX, TY + 1 + d * 2, TX - 44, TY + 1); g.fill();
  for (let k = -44; k <= 44; k += 8) PP.rect(TX + k, TY - 3, 2, 2, '#c8c8d8'); PP.rect(TX - 50, TY - 3, 100, 1, '#5a8ae8'); }
function render() {
  if (!V) V = VENUES[0];
  scene(); tramp();
  if (state === 'menu') return menu();
  const cam = Math.max(0, y - 120); g.save(); g.translate(0, cam * .0);
  const ky = TY - 16 - Math.min(y, 140) * .85 + dip * 1.5; kid(TX, ky, bailT > 0 ? Math.sin(clock * 30) * .3 : a, posed && y > 8, tuck && y > 8);
  g.restore();
  
  // HUD
  PP.rect(0, 0, W, 14, 'rgba(20,20,40,.6)'); PP.text(V.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 120, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, t)) + 'S', 316, 4, { a: 'r', c: t < 10 ? '#ff9a6a' : '#fff' });
  if (combo > 1) PP.text('COMBO X' + combo, 220, 4, { c: '#5ad87a' });
  const hh = Math.min(1, y / 136); PP.rect(310, 20, 5, 140, '#00000044'); PP.rect(310, 160 - 140 * hh, 5, 140 * hh, '#9fe0ff');
  popups.slice(-4).forEach((p, i) => PP.text(p.s, 6, 22 + i * 11 - (1.4 - p.t) * 4, { c: p.c, sh: K }));
  if (state === 'count') { PP.text(msg, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text(PP.isTouch ? 'TAP BOUNCE AS YOU LAND - HOLD THE ARROWS TO FLIP' : 'SPACE AS YOU LAND TO BOUNCE HIGHER', W / 2, 76, { a: 'c', c: '#fff', sh: K }); if (!PP.isTouch) PP.text('LEFT AND RIGHT TO FLIP - UP FOR A STAR POSE', W / 2, 88, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'done') { g.fillStyle = 'rgba(20,20,40,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text('TIME UP!', W / 2, 30, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('SCORE ' + r.score, W / 2, 56, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#3a3a5a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 92 + Math.sin(an) * rr); } g.fill(); }
    PP.text('STARS AT ' + V.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8c8e8' });
    if (r.st && vn < VENUES.length - 1 && PP.button('NEXT VENUE', 40, 122, 76, 22, { fill: '#ffd23f' })) start(vn + 1);
    if (PP.button('AGAIN', r.st && vn < VENUES.length - 1 ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(vn); if (PP.button('VENUES', r.st && vn < VENUES.length - 1 ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() { g.fillStyle = 'rgba(20,20,40,.45)'; g.fillRect(0, 0, W, H);
  PP.text('TRAMPOLINE TRICKS', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f', sh: K }); const my = 152 - Math.abs(Math.sin(clock * 2.2)) * 100; kid(TX, my, Math.max(0, Math.sin(clock * 2.2 - .4)) > .6 ? clock * 7 : 0, false, false);
  VENUES.forEach((Vn, i) => { const x = i < 3 ? 8 : 228, y = 34 + (i % 3) * 46, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 84, 40, { disabled: !open, fill: '#9fe0ff' })) start(i);
    if (open) { PP.text(Vn.n, x + 42, y + 6, { a: 'c', c: K }); for (let k = 0; k < 3; k++) PP.rect(x + 30 + k * 9, y + 17, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000033'); PP.text(S.best[i] ? String(S.best[i]) : 'NEW', x + 42, y + 28, { a: 'c', c: '#2a4a6a' }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: 'BACK' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: 'FRONT' }, { k: 'pose', x: 210, y: 150, w: 46, h: 46, label: 'STAR' }, { k: 'bounce', x: 260, y: 150, w: 56, h: 46, label: 'BOUNCE' }]);
PP.loop(update, render);

/* Surf Champ - an original Pixel Pocket surfing game */
const W = 320, H = 200;
PP.screen(W, H, '#5ac8f0');
const g = PP.x, K = '#10202a', SX = 196, TROUGH = 168, LIP = 74, FH = TROUGH - LIP;
const BEACHES = [
  { n: 'DAWN PATROL', curl: 66, obs: 0.2, stars: [1500, 4000, 8000], sky: ['#f8b888', '#ffe0b8'], sea: '#3a8ac8' },
  { n: 'SUNNY BAY', curl: 70, obs: 0.28, stars: [2000, 5000, 9500], sky: ['#58b8f0', '#b8e8ff'], sea: '#2a9ad8' },
  { n: 'CORAL COVE', curl: 74, obs: 0.36, stars: [2500, 6000, 11000], sky: ['#68c8e8', '#c8f0ff'], sea: '#1aa8c8' },
  { n: 'BIG SWELL', curl: 80, obs: 0.42, stars: [3000, 7000, 12500], sky: ['#78a8d8', '#c8d8f0'], sea: '#2a78b8' },
  { n: 'SUNSET POINT', curl: 84, obs: 0.48, stars: [3500, 8000, 14000], sky: ['#e86a6a', '#ffc078'], sea: '#4a6aa8' },
  { n: 'STORM REEF', curl: 90, obs: 0.55, stars: [4000, 9000, 15500], sky: ['#4a5a6a', '#8a9aa8'], sea: '#2a5a7a' },
];
let S = PP.load('surf-champ', { open: 1, best: [], stars: [] });
let state = 'menu', bi = 0, B, s, vs, v, gap, air, ay, avy, ang, spin, grabT, score, combo, t, wipeT, clock = 0, things, wx, nextT, popups = [], ctl = null, result = null, tubeT = 0, spray = [], msgT = 0;
function start(i) { bi = i; B = BEACHES[i]; t = 60; score = 0; combo = 0; things = []; wx = 0; nextT = 1.5; popups = []; spray = []; result = null; respawn(); state = 'count'; msgT = 2; PP.sfx('click'); }
function respawn() { s = .45; vs = 0; v = B.curl + 30; gap = 110; air = false; ang = 0; spin = 0; grabT = 0; wipeT = 0; tubeT = 0; }
const norm = x => Math.atan2(Math.sin(x), Math.cos(x));
function wipe(why) { if (wipeT > 0) return; wipeT = 2.2; combo = 0; air = false; popups.push({ s: why, t: 1.6, c: '#ff6a5a' }); PP.sfx('lose'); PP.shake(4); for (let k = 0; k < 24; k++) spray.push({ x: SX, y: TROUGH - s * FH, vx: (Math.random() - .5) * 120, vy: -Math.random() * 120, t: .9 }); }
function add(pts, name, c) { combo++; const m = Math.min(4, 1 + (combo - 1) * .25), p = Math.round(pts * m); score += p; popups.push({ s: name + ' +' + p, t: 1.4, c: c || '#fff' }); if (combo > 1) popups.push({ s: 'COMBO X' + m.toFixed(2).replace(/\.?0+$/, ''), t: 1.1, c: '#5ad87a' }); }
const MUS_G = PP.genSong('surf-champ', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; popups.forEach(p => p.t -= dt); popups = popups.filter(p => p.t > 0);
  spray.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }); spray = spray.filter(p => p.t > 0);
  if (state === 'count') { if (msgT <= 0) { state = 'play'; PP.sfx('power'); } return; }
  if (state !== 'play') return;
  t -= dt; if (t <= 0) return end();
  if (wipeT > 0) { wipeT -= dt; if (wipeT <= 0) respawn(); return; }
  const c = ctl ? ctl() : { up: PP.down('ArrowUp', 'Space', 'KeyW', 'carve'), l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt') };
  if (!air) {
    vs += (c.up ? 3.4 : -2.6) * dt; vs = Math.max(-1.6, Math.min(1.8, vs)); const s0 = s; s += vs * dt;
    if (s <= 0) { s = 0; vs = Math.max(0, vs); }
    const ds = s - s0; v += -ds * 60; // dropping gives speed, climbing costs it
    if (s > .2 && s < .9) v += (22 + Math.abs(vs) * 22) * dt; else if (s <= .08) v -= 50 * dt; v -= 9 * dt; v = Math.max(20, Math.min(175, v));
    ang = Math.atan2(vs * FH * .5, v);
    if (s >= 1) { if (vs > 1.0 && v > B.curl) { air = true; ay = 0; avy = vs * 95; spin = 0; grabT = 0; ang = Math.atan2(avy, v); PP.sfx('jump'); } else { s = 1; vs = Math.min(0, vs) - .2; } }
    if (Math.random() < v / 300) spray.push({ x: SX - 8, y: TROUGH - s * FH + 3, vx: -v * .4 + (Math.random() - .5) * 20, vy: -20 - Math.random() * 30, t: .4 });
  } else {
    ay += avy * dt; avy -= 300 * dt; v -= 4 * dt;
    const tw = (c.l ? 1 : 0) - (c.r ? 1 : 0); spin += tw * 9 * dt; ang = Math.atan2(avy * .5, v) + spin;
    if (c.up && !tw) grabT += dt;
    if (ay <= 0) { air = false; s = 1; vs = -.6; const dev = Math.abs(norm(spin)), fl = Math.round(Math.abs(spin) / (Math.PI * 2));
      if (dev > .75) wipe('WIPEOUT'); else { const grab = grabT > .2; if (fl || grab) { const names = ['', '360', '720', '1080']; add(fl * 300 * (fl > 1 ? 1.6 : 1) + (grab ? 150 : 0) + (!fl && grab ? 0 : 0), (fl ? (names[fl] || fl * 360 + '') + ' AIR' : 'GRAB AIR') + (grab && fl ? ' + GRAB' : ''), fl >= 2 ? '#ffd23f' : '#fff'); PP.sfx(fl >= 2 ? 'win' : 'coin'); } else { add(80, 'AIR', '#9fe0ff'); PP.sfx('coin'); } }
      ang = 0; spin = 0; }
  }
  gap += (v - B.curl) * dt; gap = Math.min(170, gap);
  if (gap < 8) { wipe('CAUGHT BY THE CURL'); gap = 60; }
  else if (gap < 38 && !air) { tubeT += dt; if (tubeT > 1) { tubeT -= 1; add(120, 'TUBE RIDE', '#9fe0ff'); PP.sfx('power'); } } else tubeT = Math.max(0, tubeT - dt);
  if (gap > 150 && !air) v -= 20 * dt; // too far ahead, the wave flattens out
  // things on the face
  wx += v * dt; nextT -= dt;
  if (nextT <= 0) { nextT = .9 + Math.random() * 1.3; const bad = Math.random() < B.obs; things.push({ x: wx + 200, s: .15 + Math.random() * .75, k: bad ? (Math.random() < .5 ? 'jelly' : 'buoy') : 'shell', bob: Math.random() * 6 }); }
  things.forEach(o => { const sx = SX + (o.x - wx); if (o.got) return; if (Math.abs(sx - SX) < 8) { const sy = TROUGH - o.s * FH, py = air ? LIP - ay : TROUGH - s * FH; if (Math.abs(sy - py) < 10) { o.got = true; if (o.k === 'shell') { score += 50; popups.push({ s: 'SHELL +50', t: 1, c: '#ffd8a8' }); PP.sfx('coin'); } else wipe(o.k === 'jelly' ? 'JELLYFISH' : 'HIT A BUOY'); } } });
  things = things.filter(o => !o.got && o.x - wx > -150);
}
function end() { const st = B.stars.filter(x => score >= x).length; result = { score, st }; if (st) S.open = Math.max(S.open, bi + 2); if (!S.best[bi] || score > S.best[bi]) S.best[bi] = score; S.stars[bi] = Math.max(S.stars[bi] || 0, st); PP.save('surf-champ', S); state = 'done'; PP.sfx(st ? 'win' : 'lose'); if (st === 3) PP.burst(160, 80, 40, ['#ffd23f', '#fff'], 120, 1, 60); }
// ---------- drawing ----------
function surfer(x, y, a, grab, wip) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(1.35, 1.35); g.rotate(-a);
  PP.rect(-11, 0, 22, 3, '#ff8a3a'); PP.rect(-10, 1, 20, 1, '#ffd23f'); PP.rect(10, 1, 2, 1, '#ff8a3a');
  if (wip) { g.restore(); return; }
  if (grab) { PP.rect(-4, -7, 8, 7, '#f0c8a0'); PP.rect(-4, -8, 8, 4, '#2a6ad8'); PP.rect(-3, -14, 6, 6, '#f0c8a0'); PP.rect(-3, -15, 6, 2, '#ffd23f'); PP.rect(1, -12, 1, 1, K); PP.rect(4, -5, 2, 5, '#f0c8a0'); }
  else { PP.rect(-4, -4, 2, 4, '#2a6ad8'); PP.rect(2, -4, 2, 4, '#2a6ad8'); PP.rect(-4, -8, 8, 4, '#2a6ad8'); PP.rect(-3, -15, 6, 7, '#f0c8a0'); PP.rect(-3, -13, 6, 5, '#f0c8a0'); PP.rect(-3, -16, 6, 2, '#ffd23f'); PP.rect(1, -14, 1, 1, K); PP.rect(-8, -12, 5, 2, '#f0c8a0'); PP.rect(3, -12, 5, 2, '#f0c8a0'); PP.rect(-3, -10, 6, 3, '#f0c8a0'); }
  g.restore(); }
function scene() { const sk = g.createLinearGradient(0, 0, 0, 70); sk.addColorStop(0, B.sky[0]); sk.addColorStop(1, B.sky[1]); g.fillStyle = sk; g.fillRect(0, 0, W, 70);
  if (bi === 0 || bi === 4) { g.fillStyle = bi ? '#ffd88a' : '#fff0c8'; g.beginPath(); g.arc(250, 56, 14, 0, 7); g.fill(); }
  else if (bi === 5) { g.fillStyle = '#3a4a5a'; for (const [cx, cy] of [[40, 20], [150, 14], [260, 24]]) { g.beginPath(); g.ellipse(cx, cy, 40, 10, 0, 0, 7); g.fill(); } if (Math.floor(clock * 2) % 9 === 0) PP.rect(180, 0, 2, 40, '#fff8c8'); }
  else { g.fillStyle = '#fff'; g.beginPath(); g.arc(60, 36, 8, 0, 7); g.fill(); g.beginPath(); g.arc(70, 32, 10, 0, 7); g.fill(); g.beginPath(); g.arc(80, 36, 7, 0, 7); g.fill(); }
  PP.rect(0, 58, W, 12, B.sea); for (let k = 0; k < 14; k++) PP.rect((k * 53 - wx * .1) % (W + 20) + (k * 53 - wx * .1 < 0 ? W + 20 : 0), 61 + (k % 3) * 3, 6, 1, '#ffffff66');
  PP.rect(0, 70, W, 110, B.sea); for (let k = 0; k < 18; k++) PP.rect(((k * 71 - wx * .3) % W + W) % W, 74 + (k * 23) % 80, 7, 1, '#ffffff44');
  // wave face
  const fg = g.createLinearGradient(0, LIP, 0, TROUGH + 10); fg.addColorStop(0, '#1a6a9a'); fg.addColorStop(.35, B.sea); fg.addColorStop(1, '#7ad8f0'); g.fillStyle = fg;
  g.beginPath(); g.moveTo(0, 70); for (let x = 0; x <= W; x += 8) { const sh = Math.max(0, (x - 260) / 60), ly = LIP + sh * sh * 30 - 4 * Math.sin((x + wx) * .05) * .3; g.lineTo(x, Math.min(150, ly)); } g.lineTo(W, H); g.lineTo(0, H); g.fill();
  for (let k = 0; k < 40; k++) { const x = ((k * 61 - wx) % W + W) % W, y = LIP + 10 + (k * 37) % (FH - 10); PP.rect(x, y, 8, 1, 'rgba(255,255,255,.25)'); }
  for (let x = 0; x <= W; x += 4) { const sh = Math.max(0, (x - 260) / 60), ly = LIP + sh * sh * 30; PP.rect(x, Math.min(150, ly) - 1, 4, 2, '#e8f8ff'); }
  PP.rect(0, TROUGH + 6, W, H - TROUGH, '#8ae0f0'); for (let k = 0; k < 20; k++) PP.rect(((k * 47 - wx * 1.1) % W + W) % W, TROUGH + 10 + (k * 13) % 22, 6, 1, '#d8f8ff');
}
function curl() { const cx = SX - gap; // whitewater + barrel
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(-10, 60); for (let y = 60; y <= H; y += 6) g.lineTo(cx - 14 + Math.sin(y * .3 + clock * 9) * 4 - (y - 60) * .15, y); g.lineTo(-10, H); g.fill();
  for (let k = 0; k < 26; k++) { const fx = cx - 20 - ((k * 37 + clock * 30) % (cx + 40)), fy = 66 + (k * 29) % 130; if (fx > -6) { PP.rect(fx, fy, 6 + k % 4 * 2, 1, '#c8e8f8'); PP.rect(fx + 2, fy + 3, 2, 2, '#e0f4ff'); } }
  g.fillStyle = '#0a5a8a'; g.beginPath(); g.moveTo(cx - 20, LIP - 2); g.quadraticCurveTo(cx + 30, LIP - 26, cx + 34, LIP + 22); g.quadraticCurveTo(cx + 14, LIP + 2, cx - 20, LIP + 30); g.fill();
  g.strokeStyle = '#e8f8ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 20, LIP - 2); g.quadraticCurveTo(cx + 30, LIP - 26, cx + 34, LIP + 22); g.stroke();
  for (let k = 0; k < 8; k++) PP.rect(cx + 30 + Math.sin(clock * 10 + k) * 4, LIP + 16 + k * 3 + (clock * 40 + k * 7) % 12, 2, 2, '#fff'); }
function render() {
  if (!B) B = BEACHES[0];
  scene();
  if (state === 'menu') return menu();
  things.forEach(o => { const x = SX + (o.x - wx), y = TROUGH - o.s * FH + Math.sin(clock * 3 + o.bob) * 1.5; if (x < -10 || x > W + 10) return;
    if (o.k === 'shell') { g.fillStyle = '#ffd8a8'; g.beginPath(); g.arc(x, y, 4, Math.PI, 0); g.fill(); PP.rect(x - 4, y, 8, 2, '#e8a878'); PP.rect(x - 1, y - 4, 1, 4, '#e8a878'); PP.rect(x + 2, y - 3, 1, 3, '#e8a878'); }
    else if (o.k === 'jelly') { g.fillStyle = '#e88ad8cc'; g.beginPath(); g.arc(x, y - 2, 5, Math.PI, 0); g.fill(); for (let k = -3; k <= 3; k += 2) PP.rect(x + k, y - 2, 1, 4 + Math.sin(clock * 6 + k) * 1.5, '#e88ad8'); PP.rect(x - 2, y - 5, 1, 1, '#fff'); }
    else { PP.rect(x - 3, y - 7, 6, 9, '#ff5a3a'); PP.rect(x - 3, y - 4, 6, 2, '#fff'); PP.rect(x - 1, y - 10, 2, 3, '#3a3a3a'); } });
  const py = air ? LIP - ay : TROUGH - s * FH; if (wipeT > 0) { surfer(SX - (2.2 - wipeT) * 30, TROUGH + 4, (2.2 - wipeT) * 4, false, true); PP.rect(SX - 10 - (2.2 - wipeT) * 20, TROUGH + Math.sin(clock * 8) * 2, 6, 6, '#f0c8a0'); }
  else surfer(SX, py, air ? ang : ang * .6, air && grabT > .1, false);
  curl();
  spray.forEach(p => PP.rect(p.x, p.y, 2, 2, 'rgba(255,255,255,' + Math.min(1, p.t * 2.5) + ')'));
  PP.drawParts();
  PP.rect(0, 0, W, 14, 'rgba(16,32,42,.65)'); PP.text(B.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 116, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, t)) + 'S', 316, 4, { a: 'r', c: t < 10 ? '#ff9a6a' : '#fff' });
  PP.text('SPEED', 206, 4, { c: '#9fe0ff' }); PP.rect(238, 5, 40, 5, '#00000055'); PP.rect(238, 5, 40 * Math.min(1, v / 175), 5, v > B.curl ? '#5ad87a' : '#ff8a5a'); PP.rect(238 + 40 * B.curl / 175, 4, 1, 7, '#fff');
  popups.slice(-4).forEach((p, i) => PP.text(p.s, 316, 20 + i * 11 - (1.4 - p.t) * 4, { a: 'r', c: p.c, sh: K }));
  if (state === 'count') { PP.text(B.n, W / 2, 26, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text(PP.isTouch ? 'HOLD CARVE TO CLIMB - LET GO TO DROP' : 'HOLD UP TO CLIMB - LET GO TO DROP', W / 2, 46, { a: 'c', c: '#fff', sh: K }); PP.text('STAY AHEAD OF THE CURL - SPIN IN THE AIR', W / 2, 56, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'done') { g.fillStyle = 'rgba(16,32,42,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text('HEAT OVER', W / 2, 30, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('SCORE ' + r.score, W / 2, 56, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#3a4a5a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 92 + Math.sin(an) * rr); } g.fill(); }
    PP.text('STARS AT ' + B.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8d8e8' });
    const nx = r.st && bi < BEACHES.length - 1;
    if (nx && PP.button('NEXT BEACH', 40, 122, 76, 22, { fill: '#ffd23f' })) start(bi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(bi); if (PP.button('BEACHES', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() { g.fillStyle = 'rgba(16,32,42,.4)'; g.fillRect(0, 0, W, H); PP.text('SURF CHAMP', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  surfer(160, 52 + Math.sin(clock * 2) * 3, Math.sin(clock * 1.3) * .25, false, false);
  BEACHES.forEach((Bn, i) => { const x = 14 + (i % 3) * 100, y = 72 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#9fe0ff' })) start(i);
    if (open) { PP.text(Bn.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 21, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000033'); PP.text(S.best[i] ? String(S.best[i]) : 'NEW', x + 46, y + 35, { a: 'c', c: '#2a4a6a' }); } }); }
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: 'SPIN' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: 'SPIN' }, { k: 'carve', x: 236, y: 140, w: 80, h: 56, label: 'CARVE' }]);
PP.loop(update, render);

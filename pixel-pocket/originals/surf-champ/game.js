/* Surf Champ - an original Pixel Pocket surfing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#5ac8f0'), K = '#1a1a2a', { R: Q, el, oe, tri, line, art } = EDU;
const SX = 196, TROUGH = 168, LIP = 74, FH = TROUGH - LIP;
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
const SURF = { c: '#ffd0a0', s: '#ffd0a0', h: '#ffcf4a', p: '#3f8af0', t: 'short', b: '#ffd0a0' };
const boardA = art('srfb', 120, 22, c => { el(c, 60, 10, 58, 8, K); el(c, 60, 9, 56, 6, '#ff7a3a'); el(c, 58, 8, 48, 3, '#ffe27a'); Q(c, 30, 5, 5, 9, '#ffffff'); Q(c, 38, 5, 3, 9, '#ffffff'); tri(c, [[12, 14], [22, 14], [12, 22]], K); });
function surfer(x, y, a, grab, wip) { g.save(); g.translate(x, y); g.rotate(-a); ART.put(boardA, 0, 3, .33); if (!wip) ART.man(SURF, grab ? 11 : 6, grab ? -2 : 0, grab ? 3 : 1, 1.12); g.restore(); }
const SCN = [['#ff9a8a', '#ffe8b0'], ['#3a9cf0', '#c4f0ff'], ['#3ab4e0', '#d4faf0'], ['#5a90dc', '#d4e8fc'], ['#a03a8a', '#ffb060'], ['#343c60', '#8a9ab8']];
const tx9 = art('srtx', 192, 192, c => { const r = ART.rnd(5); for (let i = 0; i < 60; i++) { const x = r() * 170, y = r() * 190, w = 8 + r() * 26; Q(c, x, y, w, 2, 'rgba(255,255,255,.55)'); Q(c, x + 4, y + 2, w - 6, 2, 'rgba(10,50,110,.18)'); } });
function scene() { const Z = SCN[bi]; ART.bg('srf' + bi, c => ART.sky(c, 0, 0, W, 76, Z[0], Z[1], 12)); if (bi === 0 || bi === 4) { ART.glow(250, 54, 70, '#fff0a0', .8); ART.puff(250, 54, 15, '#fff4c0'); } else ART.glow(280, 14, 60, '#fffbe0', .6);
  for (let k = 0; k < 4; k++) ART.put(bi === 5 ? ART.tinted('cloud', '#3a4060', .7) : ART.deco('cloud'), ((k * 107 + 20 - wx * .02) % 400 + 400) % 400 - 40, 16 + k * 13 % 30, .8 + (k % 2) * .4, { a: .9 }); if (bi === 5 && Math.floor(clock * 2) % 9 === 0) { PP.rect(180, 0, 2, 22, '#fff8c8'); PP.rect(176, 20, 6, 2, '#fff8c8'); PP.rect(176, 20, 2, 24, '#fff8c8'); }
  ART.roll(ART.hills('srh' + bi, bi === 4 ? '#6a3a7a' : bi === 5 ? '#4a5678' : '#6ab8a0', { y: 60, amp: 14, trees: 'palm', n: 14, size: .7 }), wx * .05, 26, 50);
  PP.rect(0, 58, W, H, B.sea); PP.rect(0, 58, W, 1, '#ffffff'); ART.tile(tx9, 0, 60, W, 40, wx * .15, 0, .33);
  const fg = g.createLinearGradient(0, LIP, 0, TROUGH + 10); fg.addColorStop(0, '#12508c'); fg.addColorStop(.35, B.sea); fg.addColorStop(1, '#8af0f0'); g.fillStyle = fg;
  g.beginPath(); g.moveTo(0, 70); for (let x = 0; x <= W; x += 8) { const sh = Math.max(0, (x - 260) / 60), ly = LIP + sh * sh * 30 - 4 * Math.sin((x + wx) * .05) * .3; g.lineTo(x, Math.min(150, ly)); } g.lineTo(W, H); g.lineTo(0, H); g.fill();
  g.save(); g.clip(); ART.tile(tx9, 0, LIP, W, H - LIP, wx, clock * 14, .5); for (let k = 0; k < 16; k++) { const x = ((k * 26 - wx) % 416 + 416) % 416 - 40; g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.moveTo(x, LIP); g.lineTo(x + 6, LIP); g.quadraticCurveTo(x + 30, 130, x + 54, TROUGH + 10); g.lineTo(x + 36, TROUGH + 10); g.quadraticCurveTo(x + 14, 130, x, LIP); g.fill(); } g.restore();
  for (let x = 0; x <= W; x += 4) { const sh = Math.max(0, (x - 260) / 60), ly = Math.min(150, LIP + sh * sh * 30), q = Math.sin(x * .4 + clock * 8 + wx * .1); PP.rect(x, ly - 2 + q, 4, 4, '#ffffff'); PP.rect(x, ly + 2 + q, 4, 1.5, '#a8e4fa'); }
  PP.rect(0, TROUGH + 6, W, H - TROUGH, '#8aecf4'); PP.rect(0, TROUGH + 6, W, 1, '#e8ffff'); ART.tile(tx9, 0, TROUGH + 8, W, 30, wx * 1.1, 0, .5);
}
const foamA = art('srfo', 48, 48, c => { oe(c, 24, 24, 21, 21, '#ffffff', '#a8dcf4'); el(c, 28, 30, 13, 11, '#dcf4ff'); el(c, 16, 15, 6, 4, '#ffffff'); });
function curl() { const cx = SX - gap;
  PP.rect(-10, 62, Math.max(0, cx - 14), H, '#f4fcff'); ART.tile(tx9, 0, 62, Math.max(0, cx - 14), H, -clock * 40, clock * 30, .5);
  for (let k = 0; k < 14; k++) { const y = 62 + k * 11; ART.put(foamA, cx - 18 - (y - 60) * .15 + Math.sin(k * 2.1 + clock * 7) * 4, y, .42 + (k % 3) * .1, { rot: clock * 2 + k }); } for (let k = 0; k < 14; k++) { const fx = cx - 26 - ((k * 37 + clock * 30) % (cx + 40)); if (fx > -10) ART.put(foamA, fx, 70 + (k * 29) % 126, .26 + (k % 3) * .06); }
  g.fillStyle = '#0c4680'; g.beginPath(); g.moveTo(cx - 20, LIP - 2); g.quadraticCurveTo(cx + 30, LIP - 26, cx + 34, LIP + 22); g.quadraticCurveTo(cx + 14, LIP + 2, cx - 20, LIP + 30); g.fill(); g.fillStyle = '#2a86c4'; g.beginPath(); g.moveTo(cx - 20, LIP - 2); g.quadraticCurveTo(cx + 30, LIP - 26, cx + 34, LIP + 22); g.quadraticCurveTo(cx + 22, LIP - 10, cx - 20, LIP + 12); g.fill();
  for (let k = 0; k <= 12; k++) { const t9 = k / 12, a = 1 - t9, X = a * a * (cx - 20) + 2 * a * t9 * (cx + 30) + t9 * t9 * (cx + 34), Y = a * a * (LIP - 2) + 2 * a * t9 * (LIP - 26) + t9 * t9 * (LIP + 22); ART.put(foamA, X, Y + Math.sin(clock * 9 + k) * 1.2, .16 + t9 * .1, { rot: clock * 3 + k }); }
  for (let k = 0; k < 10; k++) ART.puff(cx + 30 + Math.sin(clock * 10 + k) * 5, LIP + 18 + k * 3 + (clock * 40 + k * 7) % 14, 1.4, '#fff'); }
const shellA = art('srsh', 36, 34, c => { el(c, 18, 18, 16, 14, K); el(c, 18, 18, 14, 12, '#ffd0b0'); for (let k = -2; k < 3; k++) line(c, 18, 29, 18 + k * 6, 8, '#f09a8a', 2); oe(c, 18, 28, 5, 3, '#ffb89a'); el(c, 11, 11, 3, 2, '#ffffff'); });
const jellyA = [0, 1].map(k => art('srj' + k, 42, 48, c => { for (let i = -3; i < 4; i++) { line(c, 21 + i * 5, 20, 21 + i * 5 + (k ? 2 : -2), 40 + i % 2 * 4, K, 4); line(c, 21 + i * 5, 20, 21 + i * 5 + (k ? 2 : -2), 39 + i % 2 * 4, '#ffb0ec', 2); } el(c, 21, 15, 18, 14, K); el(c, 21, 15, 16, 12, '#f07ad8'); el(c, 15, 9, 6, 3, '#ffd0f4'); Q(c, 14, 16, 4, 5, K); Q(c, 24, 16, 4, 5, K); Q(c, 14, 16, 2, 2, '#fff'); Q(c, 24, 16, 2, 2, '#fff'); }));
const buoyA = art('srb', 42, 54, c => { Q(c, 19, 2, 5, 14, K); oe(c, 21, 5, 4, 4, '#ffe27a'); tri(c, [[12, 14], [30, 14], [36, 38], [6, 38]], K); tri(c, [[14, 16], [28, 16], [33, 36], [9, 36]], '#ff5a3a'); Q(c, 12, 23, 19, 6, '#ffffff'); el(c, 21, 41, 19, 7, K); el(c, 21, 40, 17, 5, '#ff7a5a'); });
function render() { ART.pace();
  if (!B) B = BEACHES[0];
  scene();
  if (state === 'menu') return menu();
  things.forEach(o => { const x = SX + (o.x - wx), y = TROUGH - o.s * FH + Math.sin(clock * 3 + o.bob) * 1.5; if (x < -10 || x > W + 10) return;
    ART.put(o.k === 'shell' ? shellA : o.k === 'jelly' ? jellyA[Math.floor(clock * 5) % 2] : buoyA, x, y - 1, .36, { rot: Math.sin(clock * 3 + o.bob) * .15 }); });
  const py = air ? LIP - ay : TROUGH - s * FH; if (wipeT > 0) { surfer(SX - (2.2 - wipeT) * 30, TROUGH + 4, (2.2 - wipeT) * 4, false, true); ART.man(SURF, 9, SX - 7 - (2.2 - wipeT) * 20, TROUGH + 14 + Math.sin(clock * 8) * 2, 1.1); for (let k = 0; k < 5; k++) ART.put(foamA, SX - 20 + k * 7 - (2.2 - wipeT) * 20, TROUGH + 12 + Math.sin(clock * 7 + k) * 2, .28); }
  else surfer(SX, py, air ? ang : ang * .6, air && grabT > .1, false);
  curl();
  spray.forEach(p => ART.puff(p.x, p.y, 1.8, 'rgba(255,255,255,' + Math.min(1, p.t * 2.5) + ')'));
  PP.drawParts();
  ART.hud(14); PP.text(B.n, 4, 4, { c: '#fff' }); PP.text('SCORE ' + score, 116, 4, { c: '#ffd23f' }); PP.text(Math.ceil(Math.max(0, t)), 316, 4, { a: 'r', c: t < 10 ? '#ff9a6a' : '#fff' });
  PP.text('SPEED', 206, 4, { c: '#9fe0ff' }); ART.bar(238, 4, 42, 7, Math.min(1, v / 175), v > B.curl ? '#5ad87a' : '#ff8a5a'); PP.rect(238 + 40 * B.curl / 175, 3, 1, 9, '#fff');
  popups.slice(-4).forEach((p, i) => PP.text(p.s, 316, 20 + i * 11 - (1.4 - p.t) * 4, { a: 'r', c: p.c, sh: K }));
  if (state === 'count') { PP.text(B.n, W / 2, 26, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text(PP.isTouch ? 'HOLD CARVE TO CLIMB - LET GO TO DROP' : 'HOLD UP TO CLIMB - LET GO TO DROP', W / 2, 46, { a: 'c', c: '#fff', sh: K }); PP.text('STAY AHEAD OF THE CURL - SPIN IN THE AIR', W / 2, 56, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); const r = result;
    ART.panel(30, 22, 260, 130, '#24285c'); PP.rect(31, 23, 258, 24, r.st ? '#8ae06a' : '#ffb0a0'); PP.text('HEAT OVER', W / 2, 28, { a: 'c', s: 2, c: K }); PP.text('SCORE ' + r.score, W / 2, 56, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 88, k < r.st, .85); }
    PP.text('STARS AT ' + B.stars.join('  '), W / 2, 106, { a: 'c', c: '#c8d8e8' });
    const nx = r.st && bi < BEACHES.length - 1;
    if (nx && PP.button('NEXT BEACH', 40, 122, 76, 22, { fill: '#ffd23f' })) start(bi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 122, 76, 22, { fill: r.st ? '#f4f4f4' : '#ffd23f' })) start(bi); if (PP.button('BEACHES', nx ? 204 : 164, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV();
}
function menu() { ART.title(['SURF CHAMP'], 10, ['#ffd23f'], clock, 3.4);
  surfer(160, 62 + Math.sin(clock * 2) * 3, Math.sin(clock * 1.3) * .25, false, false);
  BEACHES.forEach((Bn, i) => { const x = 14 + (i % 3) * 100, y = 72 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#9fe0ff' })) start(i);
    if (open) { PP.text(Bn.n, x + 46, y + 9, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 32 + k * 14, y + 25, k < (S.stars[i] || 0), .5); PP.text(S.best[i] ? String(S.best[i]) : 'NEW', x + 46, y + 35, { a: 'c', c: '#2a4a6a' }); } }); }
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: 'SPIN' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: 'SPIN' }, { k: 'carve', x: 236, y: 140, w: 80, h: 56, label: 'CARVE' }]);
PP.loop(update, render);

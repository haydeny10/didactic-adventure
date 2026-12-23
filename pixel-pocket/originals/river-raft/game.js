/* River Raft - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#2a6a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('river-raft', { open: 1, coins: 0, best: {}, pad: 0, plank: 0 });
const save = () => PP.save('river-raft', S);
const RIVERS = [
  { n: 'MEADOW CREEK', len: 2400, cur: 42, hw: 86, rock: .5, log: 0, whirl: 0, rap: 0, grass: '#5aa84a', dark: '#3a8a3a', tree: '#2a7a3a' },
  { n: 'WILLOW BEND', len: 3000, cur: 46, hw: 82, rock: .65, log: .25, whirl: 0, rap: .1, grass: '#62a848', dark: '#428a38', tree: '#3a8a3a' },
  { n: 'FOGGY GORGE', len: 3400, cur: 50, hw: 78, rock: .7, log: .3, whirl: .2, rap: .15, grass: '#7a8a6a', dark: '#5a6a4a', tree: '#4a6a4a' },
  { n: 'PINE RAPIDS', len: 3800, cur: 54, hw: 74, rock: .85, log: .35, whirl: .2, rap: .3, grass: '#4a8a4a', dark: '#2a6a3a', tree: '#1a5a3a' },
  { n: 'RED CANYON', len: 4200, cur: 58, hw: 70, rock: .9, log: .3, whirl: .35, rap: .3, grass: '#c87a4a', dark: '#a85a3a', tree: '#8a7a3a' },
  { n: 'THUNDER RIVER', len: 4800, cur: 62, hw: 68, rock: 1, log: .45, whirl: .4, rap: .4, grass: '#5a7a5a', dark: '#3a5a4a', tree: '#2a4a3a' },
];
const UP = [60, 140, 260];
let state = 'menu', R, Li = 0, ry, rx, vx, hp, maxHp, coins, ducks, follow, obs, decor, ended, endT, hitT, camY, ph1, ph2, rnd, BOT = null, msgT, splashT = 0, steerVis = 0, rescued, totalDucks, dmgTaken;
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function cx(y) { return 160 + 46 * Math.sin(y * .0032 + ph1) + 20 * Math.sin(y * .0105 + ph2); }
function hw(y) { return R.hw + 10 * Math.sin(y * .0061 + ph2) - (rapidAt(y) ? 6 : 0); }
let rapids = [];
function rapidAt(y) { for (const r of rapids) if (y > r[0] && y < r[1]) return true; return false; }
function start(i) {
  Li = i; R = RIVERS[i]; rnd = rng(777 + i * 4111); ph1 = rnd() * 6; ph2 = rnd() * 6;
  ry = 0; rx = cx(0); vx = 0; maxHp = 3 + S.plank; hp = maxHp; coins = 0; ducks = []; follow = []; obs = []; decor = []; ended = 0; endT = 0; hitT = 0; msgT = 2.5; rescued = 0; dmgTaken = 0;
  rapids = []; for (let y = 500; y < R.len - 300; y += 400) if (rnd() < R.rap) rapids.push([y, y + 160 + rnd() * 120]);
  let lastRock = 0;
  for (let y = 260; y < R.len - 120; y += 34 + rnd() * 22) {
    const c = cx(y), h = hw(y), r = rnd();
    if (r < R.whirl * .18 && y - lastRock > 80) { obs.push({ t: 'whirl', x: c + (rnd() - .5) * h * .8, y, r: 22 }); lastRock = y; continue; }
    if (r < R.whirl * .18 + R.log * .25) { obs.push({ t: 'log', x: c + (rnd() - .5) * h, y, w: 30 + rnd() * 10, v: (rnd() < .5 ? -1 : 1) * (8 + rnd() * 10) }); continue; }
    if (r < .15 + R.rock * .45) { const rr = 8 + rnd() * 6, x = c + (rnd() * 2 - 1) * Math.max(0, h - rr - 40); obs.push({ t: 'rock', x, y, r: rr }); if (rnd() < R.rock * .3) { const rr2 = 6 + rnd() * 3, sd = x < c ? 1 : -1; obs.push({ t: 'rock', x: x + sd * (rr + rr2 - 2), y: y + 4, r: rr2 }); } }
    else if (r < .85) { const n = 3 + Math.floor(rnd() * 3), x0 = c + (rnd() - .5) * h; for (let k = 0; k < n; k++) obs.push({ t: 'coin', x: x0 + Math.sin(k) * 6, y: y + k * 10, r: 4 }); }
  }
  // fix overlapping: rocks can't sit on top of gaps; make sure every band has a gap of 30px
  totalDucks = 0;
  for (let k = 0; k < 5; k++) { const y = 400 + (R.len - 700) * (k + rnd() * .6) / 5; const c = cx(y), h = hw(y); obs.push({ t: 'duck', x: c + (rnd() - .5) * h * 1.2, y, r: 5, ph: rnd() * 6 }); totalDucks++; }
  obs = obs.filter(o => o.t === 'duck' || !obs.some(d => d.t === 'duck' && Math.hypot(d.x - o.x, d.y - o.y) < 22));
  for (let y = -200; y < R.len + 400; y += 5) for (const s of [-1, 1]) if (rnd() < .6) decor.push({ s, y, d: 8 + rnd() * 70, t: rnd() < .55 ? 'tree' : rnd() < .5 ? 'bush' : rnd() < .5 ? 'flower' : 'stone', c: rnd() });
  PP.parts.length = 0; state = 'play'; PP.sfx('click');
}
PP.loop(update, render);
function hurt(o) {
  if (hitT > 0) return; hp--; dmgTaken++; hitT = 1.2; PP.shake(5); PP.sfx('hit'); PP.burst(rx, ry - camY, 10, ['#a8784a', '#fff', '#8ad0ff'], 50, .6, 40);
  if (follow.length) { const d = follow.pop(); d.lost = 1; PP.floatText('DUCKLING LOST', rx, ry - camY - 14, '#ffd23f'); }
  if (hp <= 0) { ended = 'sink'; PP.sfx('lose'); }
}
const MUS_G = PP.genSong('river-raft', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') { PP.vbuttons([]); return; }
  PP.vbuttons([{ k: 'ArrowLeft', x: 4, y: H - 40, w: 40, h: 36, label: '<' }, { k: 'ArrowRight', x: W - 44, y: H - 40, w: 40, h: 36, label: '>' }]);
  if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; if (ended === 'sink') ry += 10 * dt; return; }
  hitT -= dt;
  let st = 0;
  if (BOT) st = BOT();
  else {
    if (PP.down('ArrowLeft', 'a')) st = -1; if (PP.down('ArrowRight', 'd')) st = 1;
    const p = PP.ptr; if (!st && p.down && !(p.y > H - 42 && (p.x < 46 || p.x > W - 46))) { const d = p.x - rx; st = Math.abs(d) < 4 ? 0 : Math.max(-1, Math.min(1, d / 24)); }
  }
  steerVis += (st - steerVis) * Math.min(1, dt * 8);
  const acc = 260 + S.pad * 60, cur = R.cur * (rapidAt(ry) ? 1.5 : 1) * (Li === 0 && ry < 200 ? .8 : 1);
  vx += st * acc * dt; vx *= Math.pow(.12, dt);
  // gentle flow to the middle
  vx += (cx(ry + 30) - cx(ry)) * dt * 1.2;
  let vy = cur;
  for (const o of obs) if (o.t === 'whirl') { const dx = o.x - rx, dy = o.y - ry, d = Math.hypot(dx, dy); if (d < o.r * 2) { const f = (1 - d / (o.r * 2)); vx += dx / d * 140 * f * dt; vy *= 1 - f * .8; vx += -dy / d * 60 * f * dt; if (d < 6) { hurt(o); vx = (rx < o.x ? -1 : 1) * 120; } } }
  rx += vx * dt; ry += vy * dt;
  const c = cx(ry), h = hw(ry);
  if (rx < c - h + 15) { rx = c - h + 15; if (vx < -85) hurt(); vx = Math.abs(vx) * .5 + 20; PP.sfx('tick'); }
  if (rx > c + h - 15) { rx = c + h - 15; if (vx > 85) hurt(); vx = -Math.abs(vx) * .5 - 20; PP.sfx('tick'); }
  for (const o of obs) {
    if (o.gone) continue;
    if (o.t === 'log') { o.x += o.v * dt; const oc = cx(o.y), oh = hw(o.y); if (o.x - o.w / 2 < oc - oh + 4 || o.x + o.w / 2 > oc + oh - 4) o.v = -o.v; }
    if (o.t === 'duck') { o.ph += dt; }
    if (Math.abs(o.y - ry) > 40) continue;
    if (o.t === 'rock' && !o.hit && Math.hypot(o.x - rx, (o.y - ry) * 1.2) < o.r + 11) { o.hit = 1; hurt(o); vx = (rx < o.x ? -1 : 1) * 110; }
    if (o.t === 'log' && !o.hit && Math.abs(o.x - rx) < o.w / 2 + 11 && Math.abs(o.y - ry) < 13) { o.hit = 1; hurt(o); vx = (rx < o.x ? -1 : 1) * 100; o.v = (rx < o.x ? 1 : -1) * Math.abs(o.v) * 1.5; }
    if (o.t === 'coin' && Math.hypot(o.x - rx, o.y - ry) < 15) { o.gone = 1; coins++; PP.sfx('coin'); PP.burst(o.x, o.y - camY, 4, ['#ffd23f', '#fff'], 25, .3, 0); }
    if (o.t === 'duck' && Math.hypot(o.x - rx, o.y - ry) < 17) { o.gone = 1; follow.push({ x: o.x, y: o.y }); PP.sfx('power'); PP.floatText('QUACK!', o.x, o.y - camY - 10, '#ffd23f'); }
  }
  // ducklings follow in a line
  let px = rx, py = ry; for (const d of follow) { const dx = px - d.x, dy = py - d.y, dd = Math.hypot(dx, dy); if (dd > 13) { d.x += dx / dd * (dd - 13); d.y += dy / dd * (dd - 13); } px = d.x; py = d.y; }
  splashT -= dt; if (splashT < 0) { splashT = rapidAt(ry) ? .04 : .12; PP.parts.push({ x: rx + (Math.random() - .5) * 16, y: ry - camY - 8, vx: (Math.random() - .5) * 20, vy: -10 - Math.random() * 10, t: .5, c: '#d8f0ff', g: 0 }); }
  if (ry > R.len) finish();
}
function finish() {
  ended = 'win'; rescued = follow.length; const st = 1 + (rescued >= 3 ? 1 : 0) + (rescued >= 5 ? 1 : 0);
  const bonus = rescued * 5 + (dmgTaken ? 0 : 10); coins += bonus; S.coins += coins;
  S.best[Li] = Math.max(S.best[Li] || 0, st); if (Li + 2 > S.open) S.open = Math.min(RIVERS.length, Li + 2); save(); PP.sfx('win');
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  camY = ry - 52;
  ART.pace(); riverbed(camY, cx, hw, rapidAt, Li);
  if (Li === 0 || true) { // finish dock
    const dy = R.len - camY + 20; if (dy < H + 10) { const c = cx(R.len + 20), h = hw(R.len + 20); ART.shade(c, dy + 15, h, 4, .3); PP.rect(c - h - 8, dy - 2, h * 2 + 16, 16, K); for (let x = c - h - 7; x < c + h + 6; x += 7) { PP.rect(x, dy - 1, 6.4, 14, '#d8904a'); PP.rect(x, dy - 1, 6.4, 1.6, '#ffcc8a'); PP.rect(x + 5.4, dy - 1, 1, 14, '#a05a2a'); } for (const q of [-1, 1]) { ART.puff(c + q * (h + 2), dy + 1, 4, K); ART.puff(c + q * (h + 2), dy + 1, 3, '#f0483e'); } PP.box(c - 26, dy - 1, 52, 13, '#24285c', K, '#7a8ad8'); PP.text('FINISH', c, dy + 2, { a: 'c', c: '#ffd23f' }); }
  }
  // decor
  for (const d of decor) { const sy = d.y - camY; if (sy < -20 || sy > H + 20) continue; const c = cx(d.y), h = hw(d.y), x = d.s < 0 ? c - h - 8 - d.d : c + h + 8 + d.d; if (x < -10 || x > W + 10) continue;
    if (d.t === 'tree') { ART.shade(x + 1, sy + 5, 7, 2.4, .22); if (Li === 4 && d.c < .5) ART.put(cacA, x, sy - 4, .4); else ART.stand(TREES[Li], x, sy + 6, .44 + d.c * .22); } else if (d.t === 'bush') ART.stand('bush', x, sy + 3, .36 + d.c * .1); else if (d.t === 'flower') ART.put(flwA[Math.floor(d.c * 4)], x, sy, .36); else ART.stand('rock', x, sy + 3, .4); }
  // objects
  for (const o of obs) { if (o.gone) continue; const sy = o.y - camY; if (sy < -30 || sy > H + 30) continue;
    if (o.t === 'rock') { const w9 = Math.sin(PP.time * 4 + o.y) * .8; g.strokeStyle = '#e8fbff'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(o.x, sy + o.r * .5, o.r * 1.25 + w9, o.r * .7, 0, 0, 7); g.stroke(); ART.put(rkA[Li === 4 ? 1 : 0], o.x, sy - o.r * .12, o.r * 2.15 / 66); }
    else if (o.t === 'log') { PP.rect(o.x - o.w / 2 - 5, sy + 4, o.w + 10, 2, 'rgba(232,251,255,.8)'); ART.put(logA(Math.round(o.w)), o.x, sy + Math.sin(PP.time * 3 + o.y) * .6, .3334); }
    else if (o.t === 'whirl') { ART.shade(o.x, sy, o.r * .95, o.r * .8, .28); for (let k = 0; k < 5; k++) { const a = PP.time * 3.4 + k * 1.3; g.strokeStyle = k % 2 ? '#1c5cb8' : '#d4f6ff'; g.lineWidth = 2.2 - k * .2; g.beginPath(); g.ellipse(o.x, sy, o.r * (.22 + k * .18), o.r * (.18 + k * .15), 0, a, a + 3.2); g.stroke(); } ART.puff(o.x, sy, 3, '#0c3a80'); }
    else if (o.t === 'coin') ART.coin(o.x, sy, .9, PP.time);
    else if (o.t === 'duck') drawDuck(o.x, sy + Math.sin(o.ph * 3), 1); }
  for (const d of follow) drawDuck(d.x, d.y - camY + Math.sin(PP.time * 6 + d.x) * .5, 0);
  drawRaft(rx, ry - camY);
  PP.drawParts(); if (state === 'play') PP.drawV();
  // hud
  ART.hud(12);
  for (let i = 0; i < maxHp; i++) ART.heart(9 + i * 10, 6.4, i < hp, .42);
  PP.text('$' + coins, 4 + maxHp * 10 + 8, 3, { c: '#ffd23f' });
  for (let i = 0; i < totalDucks; i++) drawDuck(130 + i * 11, 7, 2, i < follow.length);
  const pr = Math.min(1, ry / R.len); ART.bar(195, 3, 102, 6, pr, '#5ac8ff'); PP.rect(196 + 100 * pr - 3, 2, 6, 8, K); PP.rect(196 + 100 * pr - 2, 3, 4, 6, '#ffb060');
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) state = 'menu';
  if (msgT > 0 && !ended) { ART.panel(70, 126, 180, 27, '#24285c'); PP.text(R.n, 160, 132, { a: 'c', c: '#ffd23f' }); PP.text(Li === 0 ? 'HOLD LEFT OR RIGHT TO STEER' : 'RESCUE THE DUCKLINGS!', 160, 142, { a: 'c', c: '#fff' }); }
  if (ended && endT > .8) endPanel();
}
const TREES = ['tree', 'tree', 'pine', 'pine', 'bush', 'pine'], RG = [['#6ac84a', '#8ae06a', '#4aa83a'], ['#74c44a', '#98e070', '#54a43a'], ['#7ab088', '#9ccca4', '#5a9070'], ['#52b06a', '#74d088', '#3a9054'], ['#f09a5a', '#ffbe84', '#d07a40'], ['#5a9a80', '#7cbca0', '#427e68']];
const grsA = i => art('rvg' + i, 192, 192, c => { const [f, l, d] = RG[i], r = ART.rnd(i + 4); Q(c, 0, 0, 192, 192, f); for (let k = 0; k < 90; k++) { const x = r() * 186, y = r() * 186; if (i === 4) Q(c, x, y, 5 + r() * 9, 2, k % 2 ? l : d); else { Q(c, x, y, 2, 6, k % 2 ? l : d); Q(c, x + 3, y + 2, 2, 4, k % 2 ? l : d); } } });
const wtrA = art('rvw', 192, 192, c => { Q(c, 0, 0, 192, 192, '#2f86e4'); const r = ART.rnd(8); for (let k = 0; k < 26; k++) { const x = r() * 180, y = r() * 170, h = 8 + r() * 18; Q(c, x, y, 3, h, k % 3 ? '#4a9cf4' : '#2474d0'); if (k % 4 === 0) Q(c, x + 3, y + 3, 2, h * .5, '#8accff'); } });
function riverbed(cam, cxf, hwf, rp, i) { ART.tile(grsA(i), 0, 0, W, H, 0, cam); const L = [], R9 = []; for (let sy = -6; sy <= H + 6; sy += 4) { const y = cam + sy, c = cxf(y), h = hwf(y); L.push([c - h, sy]); R9.push([c + h, sy]); } const shape = (o, f) => { g.fillStyle = f; g.beginPath(); L.forEach((p, k) => k ? g.lineTo(p[0] - o, p[1]) : g.moveTo(p[0] - o, p[1])); for (let k = R9.length - 1; k >= 0; k--) g.lineTo(R9[k][0] + o, R9[k][1]); g.fill(); };
  shape(11, 'rgba(20,50,40,.28)'); shape(7, i === 4 ? '#b85a34' : '#c89a5a'); shape(5.4, i === 4 ? '#ffb880' : '#ffe8b0'); shape(1.4, '#e8fbff'); shape(0, '#2f86e4'); g.save(); g.clip(); ART.tile(wtrA, 0, 0, W, H, 0, cam - PP.time * 34); for (const [P, s] of [[L, 1], [R9, -1]]) { g.strokeStyle = 'rgba(200,240,255,.45)'; g.lineWidth = 2; g.beginPath(); P.forEach((p, k) => g.lineTo(p[0] + s * (6 + Math.sin(PP.time * 2 + (p[1] + cam) * .08) * 1.6), p[1])); g.stroke(); }
  for (let k = 0; k < 26; k++) { const y0 = Math.floor((cam - PP.time * 60) / 60) * 60 + k * 15 - 60, wy = y0 + PP.time * 60, sy = wy - cam; if (sy < -14 || sy > H) continue; if (!rp(wy)) continue; const c = cxf(wy), h = hwf(wy), fx = c + (((k * 53) % 100) / 50 - 1) * (h - 10); ART.puff(fx, sy, 3.4, '#ffffff'); ART.puff(fx + 3, sy - 3, 2.4, '#ffffff'); PP.rect(fx - 2, sy - 12, 2, 10, 'rgba(255,255,255,.7)'); PP.rect(fx + 2, sy - 10, 1.4, 8, 'rgba(255,255,255,.6)'); } g.restore(); }
const cacA = art('rvcac', 54, 66, c => { for (const [f, w] of [[K, 14], ['#4aa85a', 9]]) { line(c, 27, 62, 27, 10, f, w); line(c, 10, 34, 27, 40, f, w - 3); line(c, 10, 34, 10, 22, f, w - 3); line(c, 44, 28, 27, 34, f, w - 3); line(c, 44, 28, 44, 16, f, w - 3); } Q(c, 24, 10, 2, 48, '#8ae08a'); el(c, 27, 6, 4, 4, '#ff8ab8'); });
const flwA = ['#ff6a8a', '#ffd23f', '#ffffff', '#b07aff'].map((f, i) => art('rvf' + i, 24, 30, c => { line(c, 12, 12, 12, 28, '#1e6a34', 3); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 5, 5, K)); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 3, 3, f)); el(c, 12, 11, 3, 3, '#ff9a2a'); }));
const rkA = [['#8a90a8', '#c0c8dc', '#5e6480'], ['#c87850', '#f0ac80', '#924a38']].map(([f, l, d], i) => art('rvr' + i, 72, 60, c => { tri(c, [[3, 38], [10, 16], [30, 3], [52, 7], [68, 26], [69, 44], [54, 57], [16, 57]], K); tri(c, [[6, 38], [13, 18], [31, 6], [51, 10], [65, 27], [66, 43], [53, 54], [17, 54]], f); tri(c, [[13, 18], [31, 6], [51, 10], [42, 22], [22, 26]], l); tri(c, [[42, 22], [51, 10], [65, 27], [66, 43], [53, 54], [46, 40]], d); Q(c, 24, 14, 9, 3, '#ffffff'); line(c, 22, 26, 18, 44, d, 2); }));
const logA = w => art('rvl' + w, w * 3 + 18, 36, c => { const W3 = w * 3; Q(c, 6, 3, W3 + 6, 30, K); Q(c, 8, 6, W3 + 2, 24, '#a86a3a'); Q(c, 8, 6, W3 + 2, 7, '#d8985a'); Q(c, 8, 24, W3 + 2, 6, '#74422a'); for (let k = 0; k < 5; k++) Q(c, 16 + k * W3 / 5, 14 + (k * 5) % 9, 12, 2, '#74422a'); el(c, 9, 18, 8, 15, K); el(c, 9, 18, 6, 12, '#ffd8a0'); el(c, 9, 18, 4, 7, '#d8985a'); el(c, 9, 18, 2, 3, '#ffd8a0'); oe(c, W3 * .6, 5, 6, 3, '#6ac84a', '#1e5a34'); oe(c, W3 * .6 + 9, 6, 5, 3, '#8ae06a', '#1e5a34'); });
const dkA = [0, 1].map(k => art('rvd' + k, 48, 48, c => { const f = k ? '#5a6488' : '#ffd83a', l = k ? '#7a86b0' : '#fff2a0'; tri(c, [[1, 22], [12, 26], [6, 36]], K); el(c, 21, 31, 18, 12, K); el(c, 21, 31, 15, 9, f); el(c, 32, 16, 12, 12, K); el(c, 32, 16, 10, 10, f); el(c, 29, 11, 5, 3, l); el(c, 17, 30, 8, 5, k ? f : '#f0b02a'); el(c, 17, 28, 7, 4, l); tri(c, [[40, 13], [48, 17], [40, 22]], K); tri(c, [[40, 15], [46, 17], [40, 20]], k ? l : '#ff7a2a'); el(c, 34, 14, 2, 3, K); Q(c, 34, 12, 1, 1, '#fff'); }));
function drawDuck(x, y, wild, on = 1) { if (wild === 2) { ART.put(dkA[on ? 0 : 1], x, y - 1, .22); return; } PP.rect(x - 8, y + 5, 16, 1.6, 'rgba(232,251,255,.85)'); ART.put(dkA[0], x, y - 1, .36); if (wild) { const b = Math.sin(PP.time * 4) * 1.5; PP.box(x - 5, y - 24 + b, 10, 12, '#ffffff', K); PP.text('!', x + .5, y - 21 + b, { a: 'c', c: '#f0483e' }); } }
const rftA = art('rvraft', 102, 78, c => { for (let i = 0; i < 4; i++) { const y = 0; Q(c, 3 + i * 24, 4 + (i % 2) * 3, 24, 68 - (i % 2) * 6, K); Q(c, 5 + i * 24, 7 + (i % 2) * 3, 19, 62 - (i % 2) * 6, i % 2 ? '#c8803e' : '#e0a05a'); Q(c, 5 + i * 24, 7 + (i % 2) * 3, 6, 62 - (i % 2) * 6, '#ffcc8a'); el(c, 14 + i * 24, 68 - (i % 2) * 3, 9, 4, '#ffe0b0'); } for (const y of [18, 54]) { Q(c, 0, y, 102, 9, K); Q(c, 2, y + 2, 98, 5, '#fff0c8'); for (let x = 6; x < 98; x += 8) Q(c, x, y + 2, 2, 5, '#c8a878'); } });
const pdlA = art('rvpd', 24, 90, c => { Q(c, 8, 0, 8, 62, K); Q(c, 10, 2, 4, 58, '#ffd8a0'); el(c, 12, 74, 11, 16, K); el(c, 12, 73, 8, 13, '#f0483e'); Q(c, 9, 62, 3, 18, '#ff9a8a'); });
function drawRaft(x, y) { g.save(); if (hitT > 0 && !ended) g.globalAlpha = .6 + Math.sin(PP.time * 14) * .25; const t9 = steerVis * .12; g.translate(x, y); ART.shade(1, 5, 20, 12, .25); for (let k = 0; k < 4; k++) ART.puff(-15 + k * 10, -12 + Math.sin(PP.time * 9 + k) * 1.5, 3, 'rgba(255,255,255,.85)'); g.rotate(t9); ART.put(rftA, 0, 0, .335); const ps = Math.sin(PP.time * 6) * 4, side = steerVis > .1 ? -1 : steerVis < -.1 ? 1 : (Math.sin(PP.time * 2) > 0 ? 1 : -1); ART.kid({ c: '#ff8a3a', t: 'cap', hc: '#f0483e', p: '#3f6ae0' }, 0, 0, 9, .95); ART.put(pdlA, side * 11, 0 + ps, .34, { rot: side * .3 }); g.restore(); }
function endPanel() {
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(70, 32, 180, 114, '#24285c'); PP.rect(71, 33, 178, 23, ended === 'win' ? '#8ae06a' : '#ffb0a0');
  if (ended === 'win') {
    const st = 1 + (rescued >= 3 ? 1 : 0) + (rescued >= 5 ? 1 : 0);
    PP.text('SAFE ASHORE!', 160, 37, { a: 'c', s: 1.8, c: K });
    for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 62 + 6.8, i < st, 0.88);
    PP.text('DUCKLINGS ' + rescued + '/' + totalDucks, 160, 82, { a: 'c', c: '#fff' });
    PP.text('COINS +' + coins + (dmgTaken ? '' : '  (NO BUMPS +10)'), 160, 92, { a: 'c', c: '#ffd23f' });
  } else { PP.text('RAFT SANK!', 160, 37, { a: 'c', s: 1.8, c: K }); PP.text('YOU MADE IT ' + Math.round(ry / R.len * 100) + '% DOWN', 160, 70, { a: 'c', c: '#fff' }); PP.text('UPGRADE YOUR PLANKS IN THE SHOP', 160, 82, { a: 'c', c: '#a8c8e8' }); }
  const nx = ended === 'win' && Li + 1 < RIVERS.length;
  if (nx && PP.button('NEXT', 82, 106, 76, 16, { fill: '#8ae06a' })) start(Li + 1);
  if (PP.button('RETRY', nx ? 162 : 82, 106, nx ? 76 : 156, 16, { fill: '#ffc27a' })) start(Li);
  if (PP.button('MAP', 110, 126, 100, 14, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); riverbed(PP.time * 18, y => 160 + Math.sin(y * .03) * 24, () => 44, () => false, 0); [[24, 60], [296, 80], [40, 176], [280, 172], [14, 116]].forEach(([x, y], i) => ART.stand('tree', x, y, .7 + i % 2 * .2)); ART.title(['RIVER RAFT'], 6, ['#ffd23f'], PP.time, 2.6);
  PP.text('$' + S.coins, 160, 31, { a: 'c', c: '#ffd23f', sh: K });
  RIVERS.forEach((r, i) => { const x = i % 2 ? 166 : 14, y = 42 + Math.floor(i / 2) * 26, op = i < S.open;
    if (PP.button('', x, y, 140, 22, { fill: op ? '#8ad4ff' : '#8ad4ff', disabled: !op }) && op) start(i);
    PP.text((i + 1) + '. ' + (op ? r.n : 'LOCKED'), x + 6, y + 4, { c: op ? K : '#c8d0f0' });
    if (op) for (let j = 0; j < 3; j++) ART.star(x + 10 + j * 9 + 3, y + 13 + 3.4, j < (S.best[i] || 0), 0.44); });
  // shop
  const items = [['pad', 'PADDLES', 'STEER FASTER'], ['plank', 'PLANKS', '+1 HEALTH']];
  items.forEach(([k, n, d], j) => { const x = 14 + j * 152, y = 124, lv = S[k], c = UP[lv], can = lv < 3 && S.coins >= c;
    ART.panel(x, y, 140, 34, '#24285c');
    PP.text(n, x + 6, y + 4, { c: '#fff' }); for (let q = 0; q < 3; q++) ART.star(x + 60 + q * 9, y + 7, q < lv, .34); PP.text(d, x + 6, y + 13, { c: '#a8c8e8' });
    if (lv >= 3) PP.text('MAX', x + 112, y + 12, { a: 'c', c: '#7aff8a' });
    else if (PP.button('$' + c, x + 88, y + 18, 48, 13, { fill: can ? '#8ae06a' : '#8ad4ff', disabled: !can }) && can) { S.coins -= c; S[k]++; save(); PP.sfx('power'); } });
  PP.text('STEER WITH ARROWS OR HOLD LEFT/RIGHT', 160, 166, { a: 'c', c: '#ffffff', sh: K });
}

/* River Raft - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#2a6a3a');
const g = PP.x, K = '#000';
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
  g.fillStyle = R.grass; g.fillRect(0, 0, W, H);
  for (let sy = 0; sy < H; sy += 2) {
    const y = camY + sy, c = cx(y), h = hw(y), rp = rapidAt(y);
    PP.rect(0, sy, W, 2, R.grass);
    PP.rect(c - h - 10, sy, h * 2 + 20, 2, R.dark);
    PP.rect(c - h - 4, sy, h * 2 + 8, 2, '#e8d8a0');
    PP.rect(c - h, sy, h * 2, 2, rp ? '#3a8ad8' : '#2a78c8');
    PP.rect(c - h, sy, 3, 2, '#5aa8e8'); PP.rect(c + h - 3, sy, 3, 2, '#5aa8e8');
  }
  for (let k = 0; k < 70; k++) { const wy = Math.floor(camY / 8) * 8 + ((k * 71) % 200) - 10, sy = wy - camY; const x = (k * 137 + Math.floor(wy / 8) * 29) % W; const c = cx(wy), h = hw(wy); if (Math.abs(x - c) < h + 12) continue; PP.rect(x, sy, 1, 2, R.dark); PP.rect(x + 2, sy + 1, 1, 2, R.dark); }
  // flow lines
  for (let k = 0; k < 40; k++) { const y0 = Math.floor(camY / 60) * 60 + k * 15 - 60, wy = y0 + ((k * 37) % 13), sy = wy - camY; if (sy < -10 || sy > H) continue; const c = cx(wy), h = hw(wy), fx = c + (((k * 53) % 100) / 50 - 1) * (h - 12), rp = rapidAt(wy); PP.rect(fx, sy, rp ? 2 : 1, rp ? 8 : 5, rp ? '#e8f6ff' : '#5ab0f0'); }
  if (Li === 0 || true) { // finish dock
    const dy = R.len - camY + 20; if (dy < H + 10) { const c = cx(R.len + 20), h = hw(R.len + 20); PP.rect(c - h - 6, dy, h * 2 + 12, 10, '#8a5a3a'); for (let x = c - h; x < c + h; x += 8) PP.rect(x, dy, 1, 10, '#6a4028'); PP.text('FINISH', c, dy + 2, { a: 'c', c: '#ffd23f', sh: K }); }
  }
  // decor
  for (const d of decor) { const sy = d.y - camY; if (sy < -20 || sy > H + 20) continue; const c = cx(d.y), h = hw(d.y), x = d.s < 0 ? c - h - 8 - d.d : c + h + 8 + d.d; if (x < -10 || x > W + 10) continue;
    if (d.t === 'tree') { PP.rect(x - 1, sy, 3, 6, '#6a4a2a'); PP.rect(x - 6, sy - 9, 12, 9, R.tree); PP.rect(x - 4, sy - 12, 8, 4, R.tree); PP.rect(x - 3, sy - 10, 3, 2, 'rgba(255,255,255,.18)'); }
    else if (d.t === 'bush') { PP.rect(x - 4, sy - 3, 8, 5, R.tree); PP.rect(x - 2, sy - 2, 1, 1, d.c < .5 ? '#ff6a8a' : '#fff'); }
    else if (d.t === 'flower') { PP.rect(x, sy, 1, 3, '#2a6a2a'); PP.rect(x - 1, sy - 2, 3, 2, ['#ff6a8a', '#ffd23f', '#fff', '#b07aff'][Math.floor(d.c * 4)]); }
    else { PP.rect(x - 3, sy - 2, 6, 4, '#8a8a8a'); PP.rect(x - 2, sy - 2, 3, 1, '#b8b8b8'); } }
  // objects
  for (const o of obs) { if (o.gone) continue; const sy = o.y - camY; if (sy < -30 || sy > H + 30) continue;
    if (o.t === 'rock') { PP.rect(o.x - o.r - 2, sy + o.r * .4, o.r * 2 + 4, 3, '#d8f0ff'); g.fillStyle = '#6a6a74'; g.beginPath(); g.ellipse(o.x, sy, o.r, o.r * .8, 0, 0, 7); g.fill(); g.fillStyle = '#8a8a94'; g.beginPath(); g.ellipse(o.x - o.r * .2, sy - o.r * .25, o.r * .6, o.r * .45, 0, 0, 7); g.fill(); PP.rect(o.x - o.r * .4, sy - o.r * .5, 2, 1, '#c8c8d0'); }
    else if (o.t === 'log') { PP.rect(o.x - o.w / 2, sy - 4, o.w, 9, '#7a4a2a'); PP.rect(o.x - o.w / 2, sy - 4, o.w, 3, '#9a6a3a'); PP.rect(o.x - o.w / 2 + 6, sy + 1, o.w - 14, 1, '#5a3418'); PP.rect(o.x - o.w / 2 - 2, sy - 4, 4, 9, '#c8a070'); PP.rect(o.x - o.w / 2 - 1, sy - 1, 2, 2, '#8a6a40'); PP.rect(o.x + o.w / 2 - 1, sy - 4, 4, 9, '#c8a070'); PP.rect(o.x - 4, sy - 5, 2, 2, '#3a8a3a'); PP.rect(o.x - o.w / 2 - 3, sy + 4, o.w + 6, 1, '#d8f0ff'); }
    else if (o.t === 'whirl') { for (let k = 0; k < 4; k++) { const a = PP.time * 3 + k * 1.57; g.strokeStyle = k % 2 ? '#1a5aa8' : '#8ac8f8'; g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, sy, o.r * (.3 + k * .2), a, a + 2.6); g.stroke(); } PP.rect(o.x - 1, sy - 1, 3, 3, '#0a3a7a'); }
    else if (o.t === 'coin') { const w = Math.abs(Math.sin(PP.time * 4 + o.y)) * 3 + 1; PP.rect(o.x - w, sy - 3, w * 2, 6, '#ffd23f'); PP.rect(o.x - w * .3, sy - 2, 1, 4, '#fff8c0'); }
    else if (o.t === 'duck') drawDuck(o.x, sy + Math.sin(o.ph * 3), 1); }
  for (const d of follow) drawDuck(d.x, d.y - camY + Math.sin(PP.time * 6 + d.x) * .5, 0);
  drawRaft(rx, ry - camY);
  PP.drawParts(); if (state === 'play') PP.drawV();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.45)');
  for (let i = 0; i < maxHp; i++) { const c = i < hp ? '#c8945a' : '#3a2a1a'; PP.rect(4 + i * 10, 3, 8, 6, c); PP.rect(4 + i * 10, 5, 8, 1, i < hp ? '#8a5a2a' : '#2a1a0a'); }
  PP.text('$' + coins, 4 + maxHp * 10 + 8, 3, { c: '#ffd23f' });
  for (let i = 0; i < totalDucks; i++) drawDuck(130 + i * 11, 7, 2, i < follow.length);
  const pr = Math.min(1, ry / R.len); PP.rect(196, 4, 100, 4, '#1a3a5a'); PP.rect(196, 4, 100 * pr, 4, '#5ab0f0'); PP.rect(196 + 100 * pr - 1, 2, 3, 8, '#c8945a');
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) state = 'menu';
  if (msgT > 0 && !ended) { PP.box(70, 128, 180, 24, 'rgba(10,30,50,.85)', '#5ab0f0'); PP.text(R.n, 160, 132, { a: 'c', c: '#ffd23f' }); PP.text(Li === 0 ? 'HOLD LEFT OR RIGHT TO STEER' : 'RESCUE THE DUCKLINGS!', 160, 142, { a: 'c', c: '#fff' }); }
  if (ended && endT > .8) endPanel();
}
function drawDuck(x, y, wild, on = 1) {
  if (wild === 2) { PP.rect(x - 3, y - 2, 6, 4, on ? '#ffd23f' : '#3a3a4a'); PP.rect(x + 1, y - 4, 3, 3, on ? '#ffd23f' : '#3a3a4a'); PP.rect(x + 4, y - 3, 2, 1, on ? '#ff8a3a' : '#3a3a4a'); return; }
  g.save(); g.translate(x, y); g.scale(1.4, 1.4); x = 0; y = 0;
  PP.rect(x - 4, y - 1, 8, 4, '#ffd23f'); PP.rect(x + 1, y - 5, 4, 4, '#ffd23f'); PP.rect(x + 5, y - 3, 2, 1, '#ff8a3a'); PP.rect(x + 3, y - 4, 1, 1, '#000'); PP.rect(x - 5, y + 3, 10, 1, '#d8f0ff');
  if (wild && Math.sin(PP.time * 4) > 0) PP.text('!', x, y - 13, { a: 'c', c: '#fff', sh: K });
  g.restore();
}
function drawRaft(x, y) {
  const fl = hitT > 0 && Math.sin(PP.time * 30) > 0; if (fl && !ended) return;
  g.save(); g.translate(x, y); g.scale(1.6, 1.6); x = 0; y = 0;
  const tilt = steerVis * 2;
  PP.rect(x - 11, y + 6, 22, 2, '#d8f0ff');
  for (let i = 0; i < 4; i++) { PP.rect(x - 10 + i * 5, y - 7 + (i < 2 ? -tilt : tilt) * .3, 5, 14, i % 2 ? '#b07a4a' : '#c8945a'); PP.rect(x - 10 + i * 5, y - 7, 1, 14, '#8a5a2a'); }
  PP.rect(x - 10, y - 4, 20, 2, '#6a4028'); PP.rect(x - 10, y + 3, 20, 2, '#6a4028');
  // kid with paddle
  PP.rect(x - 3, y - 3, 6, 6, '#3a7ad8'); PP.rect(x - 2, y - 8, 5, 5, '#f0c090'); PP.rect(x - 3, y - 9, 6, 2, '#e85a3a'); PP.rect(x - 2, y - 2, 4, 2, '#ff8a3a');
  const ps = Math.sin(PP.time * 6) * 3, side = steerVis > .1 ? -1 : steerVis < -.1 ? 1 : (Math.sin(PP.time * 2) > 0 ? 1 : -1);
  PP.rect(x + side * 6 - 1, y - 8 + ps, 2, 14, '#8a5a3a'); PP.rect(x + side * 6 - 2, y + 4 + ps, 4, 5, '#c8945a');
  g.restore();
}
function endPanel() {
  PP.box(70, 34, 180, 112, '#14324a', ended === 'win' ? '#ffd23f' : '#ff6a4a');
  if (ended === 'win') {
    const st = 1 + (rescued >= 3 ? 1 : 0) + (rescued >= 5 ? 1 : 0);
    PP.text('SAFE ASHORE!', 160, 42, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 62, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#2a4a6a' });
    PP.text('DUCKLINGS ' + rescued + '/' + totalDucks, 160, 82, { a: 'c', c: '#fff' });
    PP.text('COINS +' + coins + (dmgTaken ? '' : '  (NO BUMPS +10)'), 160, 92, { a: 'c', c: '#ffd23f' });
  } else { PP.text('RAFT SANK!', 160, 46, { a: 'c', s: 2, c: '#ff8a6a', sh: K }); PP.text('YOU MADE IT ' + Math.round(ry / R.len * 100) + '% DOWN', 160, 70, { a: 'c', c: '#fff' }); PP.text('UPGRADE YOUR PLANKS IN THE SHOP', 160, 82, { a: 'c', c: '#a8c8e8' }); }
  const nx = ended === 'win' && Li + 1 < RIVERS.length;
  if (nx && PP.button('NEXT', 82, 106, 76, 16, { fill: '#3a8a4a' })) start(Li + 1);
  if (PP.button('RETRY', nx ? 162 : 82, 106, nx ? 76 : 156, 16, { fill: '#8a6a3a' })) start(Li);
  if (PP.button('MAP', 110, 126, 100, 14, { fill: '#2a5a8a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#5aa84a'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) { const c = 160 + Math.sin(y * .05 + PP.time * .5) * 20; PP.rect(c - 34, y, 68, 2, '#2a78c8'); PP.rect(c - 37, y, 3, 2, '#e8d8a0'); PP.rect(c + 34, y, 3, 2, '#e8d8a0'); }
  PP.text('RIVER RAFT', 160, 6, { a: 'c', s: 3, c: '#fff', sh: '#1a4a7a' });
  PP.text('$' + S.coins, 160, 30, { a: 'c', c: '#ffd23f', sh: K });
  RIVERS.forEach((r, i) => { const x = i % 2 ? 166 : 14, y = 42 + Math.floor(i / 2) * 26, op = i < S.open;
    if (PP.button('', x, y, 140, 22, { fill: op ? '#2a5a8a' : '#2a3a4a', disabled: !op }) && op) start(i);
    PP.text((i + 1) + '. ' + (op ? r.n : 'LOCKED'), x + 6, y + 4, { c: op ? '#fff' : '#6a7a8a' });
    if (op) for (let j = 0; j < 3; j++) PP.text('★', x + 10 + j * 9, y + 13, { c: j < (S.best[i] || 0) ? '#ffd23f' : '#1a3a5a' }); });
  // shop
  const items = [['pad', 'PADDLES', 'STEER FASTER'], ['plank', 'PLANKS', '+1 HEALTH']];
  items.forEach(([k, n, d], j) => { const x = 14 + j * 152, y = 124, lv = S[k], c = UP[lv], can = lv < 3 && S.coins >= c;
    PP.box(x, y, 140, 34, '#1a3a5a', '#5ab0f0');
    PP.text(n + ' ' + '★'.repeat(lv), x + 6, y + 4, { c: '#fff' }); PP.text(d, x + 6, y + 13, { c: '#a8c8e8' });
    if (lv >= 3) PP.text('MAX', x + 112, y + 12, { a: 'c', c: '#7aff8a' });
    else if (PP.button('$' + c, x + 88, y + 18, 48, 13, { fill: can ? '#3a8a4a' : '#3a4a5a', disabled: !can }) && can) { S.coins -= c; S[k]++; save(); PP.sfx('power'); } });
  PP.text('STEER WITH ARROWS OR HOLD LEFT/RIGHT', 160, 166, { a: 'c', c: '#e8ffe0', sh: '#2a5a2a' });
}

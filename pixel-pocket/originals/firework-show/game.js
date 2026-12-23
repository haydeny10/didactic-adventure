/* Firework Show - an original Pixel Pocket game */
const W = 320, H = 180, WL = 136;
const g = ART.start(W, H, '#0a0e24'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('firework-show', { open: 1, stars: {}, best: {} });
const save = () => PP.save('firework-show', S);
const SHOWS = ['NEW YEAR', 'SUMMER FAIR', 'HARBOUR LIGHTS', 'CASTLE NIGHT', 'LANTERN FEST', 'MIDNIGHT PIER', 'STAR CARNIVAL', 'GRAND GALA', 'SKY PARADE', 'THE BIG FINALE'];
const COLS = [['#ff5a6a', '#ffb0b8'], ['#ffd23f', '#fff2a8'], ['#5ab0ff', '#b8e0ff'], ['#7aff8a', '#c8ffd0'], ['#c87aff', '#e8c8ff'], ['#ff9a3a', '#ffd0a0'], ['#5affe8', '#c0fff8']];
let state = 'menu', Lv, rockets, bursts, sched, t, dur, score, combo, best, total, hits, ended, endT, BOT = null, stars = [], crowd = [], msg, msgT, flash = 0;
function plan(i) {
  const out = []; const d = 34 + i * 3; let tt = 2;
  const gap = Math.max(.55, 1.5 - i * .1);
  let k = 0;
  while (tt < d) {
    const r = Math.random(); let type = 'n';
    if (i >= 1 && r < .12 + i * .01) type = 'dud'; else if (i >= 3 && r < .3) type = 'dbl'; else if (i >= 5 && r < .4) type = 'fast';
    out.push({ at: tt, type, x: 36 + Math.random() * 248 });
    if (i >= 2 && Math.random() < .15 + i * .03) { out.push({ at: tt + .05, type: 'n', x: 36 + Math.random() * 248 }); }
    tt += gap * (.7 + Math.random() * .7); k++;
  }
  // finale salvo
  for (let j = 0; j < 4 + i; j++) out.push({ at: d + .3 * j, type: 'n', x: 40 + (j * 61) % 240, fin: 1 });
  return { list: out.sort((a, b) => a.at - b.at), dur: d + .3 * (4 + i) + 3.5 };
}
function start(i) {
  Lv = i; const p = plan(i); sched = p.list; dur = p.dur; t = 0; rockets = []; bursts = []; score = 0; combo = 0; best = 0; hits = 0; ended = 0; endT = 0; msgT = 0;
  total = sched.reduce((a, s) => a + (s.type === 'dud' ? 0 : s.type === 'dbl' ? 2 : 1), 0);
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function launch(s) {
  const c = PP.pick(COLS), fast = s.type === 'fast';
  const vy = -(fast ? 175 : 125 + Math.random() * 25), vx = (Math.random() - .5) * 14;
  const r = { x: s.x, y: WL + 2, vx, vy, c, type: s.type, targets: [], trail: [], age: 0, shape: PP.pick(['peony', 'ring', 'willow', 'star', 'peony']) };
  if (s.type !== 'dud') {
    // rocket decelerates: y(t) = y0 + vy t + .5 a t^2 with a = 38
    const apex = WL + 2 - vy * vy / (2 * 38);
    const ty = Math.max(apex + 14, 22 + Math.random() * 60);
    r.targets.push(ty);
    if (s.type === 'dbl') { r.targets = [Math.min(WL - 30, ty + 34), ty]; }
  }
  rockets.push(r); PP.sfx('tick');
}
function burst(x, y, c, shape, big, q) {
  const n = big ? 72 : 40, sp = big ? 70 : 46;
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2 + Math.random() * .1; let v = sp * (shape === 'ring' ? 1 : .4 + Math.random() * .6);
    if (shape === 'star') v *= .7 + .3 * Math.abs(Math.cos(a * 2.5));
    bursts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: shape === 'willow' ? 2.2 : 1.4, c: Math.random() < .3 ? c[1] : c[0], g: shape === 'willow' ? 30 : 14, drag: shape === 'willow' ? .5 : 1.4, tw: shape === 'peony' && Math.random() < .3 });
  }
  flash = Math.max(flash, big ? .35 : .18); PP.sfx(big ? 'boom' : 'pop');
  if (q === 3) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; bursts.push({ x, y, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, t: 0, life: 1, c: '#fff', g: 0, drag: 2 }); }
}
function tapAt(px, py) {
  let best = null, bd = 30;
  for (const r of rockets) { if (r.dead) continue; const d = Math.hypot(r.x - px, (r.y - py) * .8); if (d < bd) { bd = d; best = r; } }
  if (!best) return;
  detonate(best);
}
function detonate(r) {
  if (r.type === 'dud') { r.dead = 1; combo = 0; PP.sfx('hit'); score = Math.max(0, score - 50); pop('DUD!  -50', r.x, r.y, '#aaa'); PP.burst(r.x, r.y, 6, ['#888', '#555'], 20, .5, 30); return; }
  const ty = r.targets[0], d = Math.abs(r.y - ty);
  let q = d <= 3 ? 3 : d <= 7 ? 2 : d <= 14 ? 1 : 0;
  const pts = [10, 30, 60, 100][q]; combo = q >= 2 ? combo + 1 : 0; best = Math.max(best, combo);
  const mult = 1 + Math.min(4, Math.floor(combo / 4));
  score += pts * mult; if (q) hits++;
  pop(['EARLY', 'GOOD', 'GREAT', 'PERFECT!'][q] + (mult > 1 ? ' X' + mult : ''), r.x, ty - 14, ['#aaa', '#c8d8ff', '#7aff8a', '#ffd23f'][q]);
  const last = r.targets.length === 1;
  burst(r.x, r.y, r.c, last ? r.shape : 'ring', last && q >= 2, q);
  r.targets.shift(); if (!r.targets.length) r.dead = 1; else { r.c = PP.pick(COLS); }
}
function pop(m, x, y, c) { PP.floatText(m, Math.max(30, Math.min(W - 30, x)), Math.max(24, y), c); }
PP.loop(update, render);
const MUS_G = PP.genSong('firework-show', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  flash = Math.max(0, flash - dt);
  if (!ended) {
    t += dt;
    while (sched.length && sched[0].at <= t) launch(sched.shift());
    if (BOT) BOT(); else if (PP.ptr.hit && !(PP.ptr.y < 14 && PP.ptr.x > W - 22)) tapAt(PP.ptr.x, PP.ptr.y);
  }
  for (const r of rockets) {
    if (r.dead) continue; r.age += dt; r.vy += 38 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
    r.trail.push({ x: r.x, y: r.y, t: .35 }); 
    if (r.targets.length && r.y < r.targets[0] - 22) { // overshot
      r.targets.shift(); combo = 0; pop('MISSED', r.x, r.y - 6, '#ff6a6a'); PP.sfx('lose');
      if (!r.targets.length) { r.dead = 1; PP.burst(r.x, r.y, 5, ['#888', '#666'], 15, .5, 20); }
    }
    if (r.type === 'dud' && r.vy > -10) { r.dead = 1; PP.burst(r.x, r.y, 5, ['#777', '#999'], 12, .6, 30); }
    if (!r.targets.length && r.type !== 'dud' && r.vy > 0) r.dead = 1;
  }
  for (const r of rockets) for (const p of r.trail) p.t -= dt;
  for (const r of rockets) r.trail = r.trail.filter(p => p.t > 0);
  rockets = rockets.filter(r => !r.dead || r.trail.length);
  for (const b of bursts) { b.t += dt; b.vx *= Math.pow(.5, dt * b.drag); b.vy *= Math.pow(.5, dt * b.drag); b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  bursts = bursts.filter(b => b.t < b.life);
  if (!ended && t > dur && !rockets.some(r => !r.dead)) finish();
  if (ended) endT += dt;
}
function maxScore() { return total * 100 * 2.2; }
function starCount() { const r = score / (total * 100); return r >= 2.8 ? 3 : r >= 1.2 ? 2 : hits / total >= .6 ? 1 : 0; }
function finish() {
  ended = 1; const st = starCount(); S.stars[Lv] = Math.max(S.stars[Lv] || 0, st); S.best[Lv] = Math.max(S.best[Lv] || 0, score);
  if (st && Lv + 2 > S.open) S.open = Math.min(SHOWS.length, Lv + 2); save(); PP.sfx(st ? 'win' : 'lose');
}
// ---------- render ----------
function sky() { ART.pace(); ART.bg('fws', c => ART.sky(c, 0, 0, W, WL + 2, '#120c48', '#5a3a9c', 18)); for (let i = 0; i < 60; i++) ART.twinkle((i * 97 + 13) % W, (i * 53) % (WL - 30), (i * 7 % 10) / 10, PP.time); ART.glow(268, 26, 34, '#fff4c8', .6); ART.puff(268, 26, 9, '#fff8dc'); ART.puff(265, 24, 2, '#e8dcb0'); ART.puff(271, 29, 1.4, '#e8dcb0'); }
const cstA = art('fwc', 186, 168, c => { const T9 = (x, y, w, h, f) => { Q(c, x - 3, y, w + 6, h, K); Q(c, x, y, w, h, f); Q(c, x, y, w * .3, h, ART.mix(f, '#ffffff', .25)); for (let k = 0; k * 10 < w; k++) if (k % 2 === 0) { Q(c, x + k * 10 - 2, y - 8, 12, 9, K); Q(c, x + k * 10, y - 6, 8, 8, f); } }; T9(16, 84, 154, 84, '#5a4aa8'); T9(6, 60, 30, 108, '#6a5ac0'); T9(150, 60, 30, 108, '#6a5ac0'); T9(68, 36, 50, 132, '#7a68d4'); tri(c, [[58, 34], [93, -2], [128, 34]], K); tri(c, [[66, 31], [93, 3], [120, 31]], '#ff6a9a'); for (const x of [6, 150]) { tri(c, [[x - 8, 56], [x + 15, 26], [x + 38, 56]], K); tri(c, [[x - 2, 53], [x + 15, 31], [x + 32, 53]], '#5ab8ff'); } for (const [x, y] of [[15, 84], [159, 84], [86, 56], [44, 104], [132, 104], [15, 116], [159, 116]]) { Q(c, x - 2, y - 2, 14, 19, K); Q(c, x, y, 10, 15, '#ffe27a'); } Q(c, 78, 120, 30, 48, K); el(c, 93, 120, 15, 13, K); Q(c, 82, 122, 22, 46, '#ffb04a'); el(c, 93, 122, 11, 10, '#ffb04a'); });
function scene() { ART.roll(ART.hills('fw1', '#3a2e8a', { y: 90, amp: 16, trees: 'fir', n: 30 }), 40, WL - 62, 64); ART.roll(ART.hills('fw2', '#2a2470', { y: 130, amp: 3, town: 24, min: 26, max: 40, lit: '#ffd27a', roofs: 1 }), 110, WL - 55, 56); ART.base(cstA, 160, WL + 1, .3334);
  PP.rect(0, WL, W, H - WL, '#241c68'); PP.rect(0, WL, W, 1.4, '#8a7ae0'); PP.rect(0, WL + 14, W, H, '#1c1656'); }
const FWL = [['#4a7af0', '#7a4a2c', 'short'], ['#ff7ab8', '#2a1a2a', 'pony'], ['#5ac86a', '#e8b03a', 'curly'], ['#ffb02a', '#1a1a2a', 'cap'], ['#c87aff', '#c85a2a', 'pony'], ['#5ad0e8', '#3a2a2a', 'beanie'], ['#f0584a', '#5a3a2a', 'short']].map(([c, h, t]) => ({ c, h, t, s: '#f0c8a0', p: '#3a3a78' }));
const rkF = (q, ty) => art('fwr' + q + ty, 33, 60, c => { line(c, 16, 34, 16, 59, K, 6); line(c, 16, 34, 16, 58, '#d8a060', 3); Q(c, 5, 14, 23, 27, K); tri(c, [[2, 17], [16, -1], [31, 17]], K); tri(c, [[6, 15], [16, 3], [27, 15]], '#ffffff'); Q(c, 8, 16, 17, 22, q); Q(c, 8, 16, 5, 22, ART.mix(q, '#ffffff', .5)); if (ty === 'dbl') { Q(c, 8, 21, 17, 4, '#fff'); Q(c, 8, 29, 17, 4, '#fff'); } if (ty === 'fast') { tri(c, [[6, 26], [-1, 42], [6, 40]], K); tri(c, [[27, 26], [34, 42], [27, 40]], K); Q(c, 14, 20, 5, 14, '#ffe95a'); } if (ty === 'dud') { line(c, 12, 22, 21, 32, K, 3); line(c, 21, 22, 12, 32, K, 3); } });
function crowd9(j) { PP.rect(0, H - 7, W, 7, '#141046'); for (let k = 0; k < 23; k++) { const x = 6 + k * 14 + (k * 7) % 5, y = H + 9 + (k * 5) % 5 - Math.abs(Math.sin(PP.time * 8 + k * 1.7)) * 5 * j; ART.kid(FWL[k * 3 % 7], 3, x, y, .92); } g.globalAlpha = Math.max(.1, .32 - flash * .5); PP.rect(0, H - 22, W, 22, '#141046'); g.globalAlpha = 1; }
function render() {
  if (state === 'menu') return menu();
  sky();
  if (flash > 0) { PP.rect(0, 0, W, WL, `rgba(255,220,240,${flash * .16})`); }
  scene();
  // targets (ghost rings)
  for (const r of rockets) { if (r.dead || !r.targets.length) continue; const ty = r.targets[0], d = r.y - ty, near = Math.max(0, 1 - Math.abs(d) / 60);
    const ex = r.x + r.vx * ((ty - r.y) / Math.min(-20, r.vy));
    g.strokeStyle = r.c[0]; g.globalAlpha = .25 + near * .6; g.lineWidth = 1.8; g.setLineDash([4, 3]); g.beginPath(); g.arc(ex, ty, 9 + (1 - near) * 4, 0, 7); g.stroke(); g.setLineDash([]);
    if (Math.abs(d) < 5) { g.globalAlpha = .9; g.beginPath(); g.arc(ex, ty, 5, 0, 7); g.stroke(); }
    if (r.targets.length > 1) { g.globalAlpha = .25; g.beginPath(); g.arc(ex, r.targets[1], 8, 0, 7); g.stroke(); }
    g.globalAlpha = 1; }
  // rockets
  for (const r of rockets) {
    for (const p of r.trail) ART.puff(p.x, p.y + 6, .5 + p.t * 3.4, p.t > .24 ? '#fff0b0' : p.t > .14 ? 'rgba(255,170,80,.8)' : 'rgba(200,150,220,.35)');
    if (r.dead) continue;
    const col = r.type === 'dud' ? '#8a8a8a' : r.c[0];
    ART.glow(r.x, r.y, 17, col, .7); ART.flame(r.x, r.y + 13, .5, -PP.time - r.x); ART.put(rkF(col, r.type), r.x, r.y + 2, .3334, { rot: Math.atan2(r.vx, -r.vy) });
  }
  g.globalCompositeOperation = 'lighter';
  for (const b of bursts) { const a = 1 - b.t / b.life; if (b.tw && Math.sin(b.t * 40) > 0) continue; const A9 = Math.min(1, a * 1.6); ART.glow(b.x, b.y, 7, b.c, A9 * .5); g.globalAlpha = A9; g.strokeStyle = b.c; g.lineWidth = .4 + a * 1.4; g.beginPath(); g.moveTo(b.x - b.vx * .09, b.y - b.vy * .09); g.lineTo(b.x, b.y); g.stroke(); ART.puff(b.x, b.y, .5 + a * 1.1, a > .55 ? '#ffffff' : b.c); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  scene();
  // reflections
  g.save(); g.beginPath(); g.rect(0, WL, W, H - WL); g.clip(); g.globalAlpha = .35;
  for (const b of bursts) { const a = 1 - b.t / b.life, ry = WL + (WL - b.y) * .5; if (ry > H) continue; PP.rect(b.x - 2 + Math.sin(PP.time * 6 + b.y) * 1.5, ry, 5, 1, b.c); }
  for (const r of rockets) if (!r.dead) PP.rect(r.x, WL + (WL - r.y) * .5, 1, 2, '#ffd8a0');
  g.restore(); g.globalAlpha = 1;
  for (let k = 0; k < 12; k++) PP.rect((k * 37 + PP.time * 8) % (W + 14) - 12, WL + 4 + (k % 5) * 7, 12, 1, 'rgba(160,150,255,.35)');
  // crowd silhouettes on the shore
  crowd9(ended ? 1 : flash > .2 ? .5 : 0);
  PP.drawParts();
  // hud
  ART.hud(12);
  PP.text(SHOWS[Lv], 4, 3, { c: '#ffd23f' });
  PP.text('SCORE ' + score, 120, 3, { c: '#fff' });
  const mult = 1 + Math.min(4, Math.floor(combo / 4)); PP.text('COMBO ' + combo + (mult > 1 ? ' X' + mult : ''), 196, 3, { c: mult > 1 ? '#ffd23f' : '#a8b8e0' });
  const pr = Math.min(1, t / dur); PP.rect(0, 12, W * pr, 1.6, '#ffd23f');
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) state = 'menu';
  if (t < 4 && Lv < 2 && !ended) { ART.panel(48, 90, 224, 27, '#24285c', '#ffd23f'); PP.text('TAP EACH ROCKET AS IT REACHES', 160, 96, { a: 'c', c: '#fff' }); PP.text(Lv === 0 ? 'ITS DOTTED RING' : 'GREY ROCKETS ARE DUDS - LEAVE THEM!', 160, 106, { a: 'c', c: '#c8d8ff' }); }
  if (Lv === 3 && t < 5 && !ended) { ART.panel(48, 90, 224, 27, '#24285c', '#ffd23f'); PP.text('STRIPED ROCKETS HAVE TWO RINGS', 160, 96, { a: 'c', c: '#fff' }); PP.text('TAP THEM TWICE!', 160, 106, { a: 'c', c: '#c8d8ff' }); }
  if (ended && endT > 1.2) endPanel();
}
function endPanel() {
  const st = starCount();
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.35)'); ART.panel(70, 28, 180, 110, '#24285c'); PP.rect(71, 29, 178, 21, st ? '#8ae06a' : '#ffb0a0');
  PP.text(st ? 'WHAT A SHOW!' : 'THE CROWD WANTS MORE', 160, st ? 33 : 36, { a: 'c', s: st ? 2 : 1, c: K });
  for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 58 + 6.8, i < st, 0.88);
  PP.text('SCORE ' + score, 160, 78, { a: 'c', c: '#fff' });
  PP.text('BURSTS ' + hits + '/' + total + '   BEST COMBO ' + best, 160, 88, { a: 'c', c: '#a8b8e0' });
  const nx = st && Lv + 1 < SHOWS.length;
  if (nx && PP.button('NEXT', 82, 100, 76, 16, { fill: '#8ae06a' })) start(Lv + 1);
  if (PP.button('AGAIN', nx ? 162 : 82, 100, nx ? 76 : 156, 16, { fill: '#ffc27a' })) start(Lv);
  if (PP.button('SHOWS', 110, 120, 100, 13, { fill: '#8ad4ff' })) state = 'menu';
}
let mt = 0, mb = [];
function menu() {
  sky(); mt += 1 / 60;
  if (Math.random() < .03) { const c = PP.pick(COLS), x = 40 + Math.random() * 240, y = 30 + Math.random() * 40; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.28; mb.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, t: 0, c: c[k % 2] }); } }
  for (const b of mb) { b.t += 1 / 60; b.vx *= .97; b.vy = b.vy * .97 + .3; b.x += b.vx / 60; b.y += b.vy / 60; g.globalAlpha = Math.max(0, 1 - b.t / 1.4); ART.puff(b.x, b.y, 1.1, b.c); } g.globalAlpha = 1; mb = mb.filter(b => b.t < 1.4);
  scene();
  crowd9(.3); ART.title(['FIREWORK SHOW'], 8, ['#ffd23f'], mt, 3);
  for (let i = 0; i < SHOWS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 12 + c * 60, y = 38 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 56, 43, { fill: op ? '#c8b8ff' : '#8ad4ff', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 28, y + 4, { a: 'c', c: K }); const nm = SHOWS[i].split(' '); PP.text(nm[0], x + 28, y + 15, { a: 'c', c: '#4a2a9a' }); if (nm[1]) PP.text(nm.slice(1).join(' '), x + 28, y + 23, { a: 'c', c: '#4a2a9a' }); for (let j = 0; j < 3; j++) ART.star(x + 18 + j * 10, y + 33 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 28, y + 16, { a: 'c', c: '#4a5070' }); }
  PP.text('TAP ROCKETS AT THEIR RINGS', 160, 134, { a: 'c', c: '#c8d8ff', sh: K });
}

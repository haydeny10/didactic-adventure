/* Firework Show - an original Pixel Pocket game */
const W = 320, H = 180, WL = 136;
PP.screen(W, H, '#0a0e24');
const g = PP.x, K = '#000';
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
function sky() {
  const gr = g.createLinearGradient(0, 0, 0, WL); gr.addColorStop(0, '#05081a'); gr.addColorStop(1, '#1a1e48'); g.fillStyle = gr; g.fillRect(0, 0, W, WL);
  for (let i = 0; i < 60; i++) PP.rect((i * 97 + 13) % W, (i * 53) % (WL - 30), 1, 1, Math.sin(PP.time * 2 + i) > .6 ? '#fff' : '#6a6aa0');
  PP.rect(262, 18, 10, 10, '#f4f0d8'); PP.rect(265, 18, 7, 10, '#e4e0c8'); PP.rect(260, 20, 2, 6, '#f4f0d8');
}
function scene() {
  // hills and town
  g.fillStyle = '#10142e'; g.beginPath(); g.moveTo(0, WL); for (let x = 0; x <= W; x += 10) g.lineTo(x, WL - 14 - 10 * Math.sin(x * .02) - 6 * Math.sin(x * .07)); g.lineTo(W, WL); g.fill();
  const bld = [[20, 16], [34, 24], [46, 12], [58, 30], [74, 18], [210, 22], [224, 34], [238, 14], [250, 26], [266, 20], [282, 28], [298, 16]];
  for (const [x, h] of bld) { PP.rect(x, WL - h, 12, h, '#0c1026'); for (let wy = WL - h + 3; wy < WL - 3; wy += 5) for (let wx = x + 2; wx < x + 10; wx += 4) if (((wx * 7 + wy * 3) % 5) < 2) PP.rect(wx, wy, 2, 2, '#ffd27a'); }
  // castle in middle
  PP.rect(140, WL - 28, 40, 28, '#0c1026'); for (let k = 0; k < 5; k++) PP.rect(140 + k * 9, WL - 32, 5, 4, '#0c1026'); PP.rect(152, WL - 44, 16, 16, '#0c1026'); PP.rect(156, WL - 50, 8, 6, '#0c1026'); PP.rect(158, WL - 40, 4, 5, '#ffd27a');
  // water
  const gw = g.createLinearGradient(0, WL, 0, H); gw.addColorStop(0, '#141a40'); gw.addColorStop(1, '#070a1c'); g.fillStyle = gw; g.fillRect(0, WL, W, H - WL);
}
function render() {
  if (state === 'menu') return menu();
  sky();
  if (flash > 0) { g.fillStyle = `rgba(255,240,220,${flash * .25})`; g.fillRect(0, 0, W, WL); }
  scene();
  // targets (ghost rings)
  for (const r of rockets) { if (r.dead || !r.targets.length) continue; const ty = r.targets[0], d = r.y - ty, near = Math.max(0, 1 - Math.abs(d) / 60);
    const ex = r.x + r.vx * ((ty - r.y) / Math.min(-20, r.vy));
    g.strokeStyle = r.c[0]; g.globalAlpha = .25 + near * .6; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.arc(ex, ty, 9 + (1 - near) * 4, 0, 7); g.stroke(); g.setLineDash([]);
    if (Math.abs(d) < 5) { g.globalAlpha = .9; g.beginPath(); g.arc(ex, ty, 5, 0, 7); g.stroke(); }
    if (r.targets.length > 1) { g.globalAlpha = .25; g.beginPath(); g.arc(ex, r.targets[1], 8, 0, 7); g.stroke(); }
    g.globalAlpha = 1; }
  // rockets
  for (const r of rockets) {
    for (const p of r.trail) PP.rect(p.x, p.y, 1, 1, p.t > .2 ? '#ffd8a0' : '#8a6a5a');
    if (r.dead) continue;
    const col = r.type === 'dud' ? '#8a8a8a' : r.c[0];
    g.globalAlpha = .3; PP.rect(r.x - 3, r.y - 5, 7, 9, col); g.globalAlpha = 1; PP.rect(r.x - 1, r.y - 4, 3, 6, col); PP.rect(r.x - 1, r.y - 5, 3, 1, '#fff'); PP.rect(r.x, r.y + 2, 1, 3, '#8a5a3a');
    if (r.type === 'dbl') PP.rect(r.x - 2, r.y - 1, 5, 1, '#fff');
    if (r.type === 'fast') PP.rect(r.x - 2, r.y + 1, 1, 2, col), PP.rect(r.x + 2, r.y + 1, 1, 2, col);
    if (Math.random() < .6) PP.rect(r.x + (Math.random() - .5) * 2, r.y + 3 + Math.random() * 3, 1, 1, '#ffb050');
  }
  g.globalCompositeOperation = 'lighter';
  for (const b of bursts) { const a = 1 - b.t / b.life; if (b.tw && Math.sin(b.t * 40) > 0) continue; g.globalAlpha = Math.min(1, a * 1.6) * .35; PP.rect(b.x - 2, b.y - 2, 5, 5, b.c); g.globalAlpha = Math.min(1, a * 1.6); PP.rect(b.x - (a > .4 ? 1 : 0), b.y - (a > .4 ? 1 : 0), a > .4 ? 3 : 2, a > .4 ? 3 : 2, b.c); g.globalAlpha = Math.min(1, a * 1.2) * .5; PP.rect(b.x - b.vx * .05, b.y - b.vy * .05, 1, 1, b.c); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  scene();
  // reflections
  g.save(); g.beginPath(); g.rect(0, WL, W, H - WL); g.clip(); g.globalAlpha = .35;
  for (const b of bursts) { const a = 1 - b.t / b.life, ry = WL + (WL - b.y) * .5; if (ry > H) continue; PP.rect(b.x + Math.sin(PP.time * 6 + b.y) * 1.5, ry, 2, 1, b.c); }
  for (const r of rockets) if (!r.dead) PP.rect(r.x, WL + (WL - r.y) * .5, 1, 2, '#ffd8a0');
  g.restore(); g.globalAlpha = 1;
  for (let k = 0; k < 12; k++) PP.rect((k * 37 + PP.time * 8) % W, WL + 4 + (k % 5) * 8, 6, 1, '#2a3264');
  // crowd silhouettes on the shore
  for (let k = 0; k < 40; k++) { const x = k * 8 + (k % 3), h = 8 + (k * 5) % 5, cheer = ended && Math.sin(PP.time * 9 + k) > .3 ? 2 : flash > .2 && k % 2 ? 1 : 0; PP.rect(x, H - h - cheer, 5, h + cheer, '#04060e'); PP.rect(x + 1, H - h - 4 - cheer, 3, 3, '#04060e'); if (cheer > 1 && k % 3 === 0) PP.rect(x + 4, H - h - 8, 1, 4, '#04060e'); }
  PP.drawParts();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.4)');
  PP.text(SHOWS[Lv], 4, 3, { c: '#ffd23f' });
  PP.text('SCORE ' + score, 120, 3, { c: '#fff' });
  const mult = 1 + Math.min(4, Math.floor(combo / 4)); PP.text('COMBO ' + combo + (mult > 1 ? ' X' + mult : ''), 196, 3, { c: mult > 1 ? '#ffd23f' : '#a8b8e0' });
  const pr = Math.min(1, t / dur); PP.rect(4, 13, (W - 8) * pr, 1, '#5a6ab0');
  if (!ended && PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) state = 'menu';
  if (t < 4 && Lv < 2 && !ended) { PP.box(50, 92, 220, 24, 'rgba(0,0,0,.6)', '#ffd23f'); PP.text('TAP EACH ROCKET AS IT REACHES', 160, 96, { a: 'c', c: '#fff' }); PP.text(Lv === 0 ? 'ITS DOTTED RING' : 'GREY ROCKETS ARE DUDS - LEAVE THEM!', 160, 106, { a: 'c', c: '#c8d8ff' }); }
  if (Lv === 3 && t < 5 && !ended) { PP.box(50, 92, 220, 24, 'rgba(0,0,0,.6)', '#ffd23f'); PP.text('STRIPED ROCKETS HAVE TWO RINGS', 160, 96, { a: 'c', c: '#fff' }); PP.text('TAP THEM TWICE!', 160, 106, { a: 'c', c: '#c8d8ff' }); }
  if (ended && endT > 1.2) endPanel();
}
function endPanel() {
  const st = starCount();
  PP.box(70, 30, 180, 108, '#141a3a', st ? '#ffd23f' : '#8a8aa0');
  PP.text(st ? 'WHAT A SHOW!' : 'THE CROWD WANTS MORE', 160, 38, { a: 'c', s: st ? 2 : 1, c: st ? '#ffd23f' : '#c8c8e0', sh: K });
  for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 58, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#2a3060' });
  PP.text('SCORE ' + score, 160, 78, { a: 'c', c: '#fff' });
  PP.text('BURSTS ' + hits + '/' + total + '   BEST COMBO ' + best, 160, 88, { a: 'c', c: '#a8b8e0' });
  const nx = st && Lv + 1 < SHOWS.length;
  if (nx && PP.button('NEXT', 82, 100, 76, 16, { fill: '#3a8a4a' })) start(Lv + 1);
  if (PP.button('AGAIN', nx ? 162 : 82, 100, nx ? 76 : 156, 16, { fill: '#8a5a3a' })) start(Lv);
  if (PP.button('SHOWS', 110, 120, 100, 13, { fill: '#3a4a8a' })) state = 'menu';
}
let mt = 0, mb = [];
function menu() {
  sky(); mt += 1 / 60;
  if (Math.random() < .03) { const c = PP.pick(COLS), x = 40 + Math.random() * 240, y = 30 + Math.random() * 40; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.28; mb.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, t: 0, c: c[k % 2] }); } }
  for (const b of mb) { b.t += 1 / 60; b.vx *= .97; b.vy = b.vy * .97 + .3; b.x += b.vx / 60; b.y += b.vy / 60; g.globalAlpha = Math.max(0, 1 - b.t / 1.4); PP.rect(b.x, b.y, 1, 1, b.c); } g.globalAlpha = 1; mb = mb.filter(b => b.t < 1.4);
  scene();
  PP.text('FIREWORK SHOW', 160, 8, { a: 'c', s: 3, c: '#ffd23f', sh: '#5a2a1a' });
  for (let i = 0; i < SHOWS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 12 + c * 60, y = 38 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 56, 43, { fill: op ? '#26306a' : '#181c34', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 28, y + 3, { a: 'c', c: '#fff' }); const nm = SHOWS[i].split(' '); PP.text(nm[0], x + 28, y + 15, { a: 'c', c: '#a8b8e0' }); if (nm[1]) PP.text(nm.slice(1).join(' '), x + 28, y + 23, { a: 'c', c: '#a8b8e0' }); for (let j = 0; j < 3; j++) PP.text('★', x + 18 + j * 10, y + 33, { a: 'c', c: j < st ? '#ffd23f' : '#141a3a' }); }
    else PP.text('LOCKED', x + 28, y + 16, { a: 'c', c: '#4a5070' }); }
  PP.text('TAP ROCKETS AT THEIR RINGS', 160, 134, { a: 'c', c: '#c8d8ff', sh: K });
}

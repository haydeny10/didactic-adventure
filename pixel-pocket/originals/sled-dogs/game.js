/* Sled Dogs - an original Pixel Pocket game */
const W = 320, H = 180, PY = 132, HW = 44;
PP.screen(W, H, '#e8f2fa');
const g = PP.x, K = '#000';
let S = PP.load('sled-dogs', { best: [], medals: [] });
const save = () => PP.save('sled-dogs', S);
const CO = [
  { n: 'PINE TRAIL', len: 3200, a1: 50, l1: 260, a2: 20, l2: 90, rocks: .5, ice: 0, logs: 0, sky: 'day', skill: [0.935, 0.895, 0.855] },
  { n: 'FROZEN LAKE', len: 3600, a1: 60, l1: 300, a2: 26, l2: 110, rocks: .5, ice: 1.2, logs: 0, sky: 'day', skill: [0.985, 0.935, 0.895] },
  { n: 'LOGGING ROAD', len: 3800, a1: 58, l1: 220, a2: 30, l2: 80, rocks: .8, ice: .3, logs: 1, sky: 'dusk', skill: [1.015, 0.965, 0.915] },
  { n: 'BLIZZARD PASS', len: 4000, a1: 66, l1: 240, a2: 32, l2: 70, rocks: 1, ice: .6, logs: .6, sky: 'storm', skill: [1.045, 0.995, 0.935] },
  { n: 'GLACIER RUN', len: 4200, a1: 70, l1: 200, a2: 34, l2: 64, rocks: 1, ice: 1.4, logs: .5, sky: 'day', skill: [1.075, 1.025, 0.965] },
  { n: 'NORTHERN LIGHTS', len: 4600, a1: 74, l1: 210, a2: 36, l2: 60, rocks: 1.2, ice: .9, logs: .9, sky: 'night', skill: [1.105, 1.055, 0.995] },
];
const TEAMS = [{ n: 'YOU', c: '#e83a3a' }, { n: 'BLUE PAWS', c: '#3a7ae0' }, { n: 'GOLDIES', c: '#e0b83a' }, { n: 'FROSTBITES', c: '#3ac08a' }];
let state = 'menu', ci = 0, C, sleds, obs, camS, t, ended, endT, place, clock = 0, BOT = null, flakes = [], go = 0, finishOrder;
for (let i = 0; i < 80; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: .5 + Math.random() });
function center(s) { return W / 2 + C.a1 * Math.sin(s / C.l1) + C.a2 * Math.sin(s / C.l2 + 1.3) * Math.min(1, s / 400); }
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function load(i) {
  ci = i; C = CO[i]; const r = rng(1234 + i * 77); obs = [];
  for (let s = 260; s < C.len - 120; s += 26 + r() * 30) {
    const k = r(), off = (r() * 2 - 1) * (HW - 8);
    if (k < .22 * C.rocks) obs.push({ k: 'rock', s, off });
    else if (k < .22 * C.rocks + .08 * C.logs) obs.push({ k: 'log', s, off: (r() < .5 ? -1 : 1) * (HW - 22) });
    else if (k < .22 * C.rocks + .08 * C.logs + .1 * C.ice) obs.push({ k: 'ice', s, off });
    else if (k > .9) obs.push({ k: 'fish', s, off });
  }
  sleds = TEAMS.map((tm, j) => ({ ...tm, me: j === 0, s: 0, x: center(0) + (j - 1.5) * 18, v: 0, sta: 1, stun: 0, fin: 0, ft: 0, lane: (j - 1.5) * 18, mush: 0, sk: j ? C.skill[j - 1] : 1, slide: 0 }));
  camS = 0; t = -2.5; ended = 0; endT = 0; place = 0; finishOrder = []; go = 0; state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function onTrail(x, s) { return Math.abs(x - center(s)) < HW; }
function sledStep(sl, dt, steer, mush) {
  if (sl.fin) { sl.v *= Math.exp(-2 * dt); sl.s += sl.v * dt; return; }
  if (sl.stun > 0) { sl.stun -= dt; sl.v = Math.max(0, sl.v - 200 * dt); }
  let top = 96 * sl.sk;
  if (mush && sl.sta > .05 && sl.stun <= 0) { top = 150 * (sl.me ? 1 : sl.sk); sl.sta = Math.max(0, sl.sta - dt * .45); sl.mush = .2; } else sl.sta = Math.min(1, sl.sta + dt * .09);
  sl.mush -= dt;
  if (!onTrail(sl.x, sl.s)) top = 48;
  const onIce = obs.some(o => o.k === 'ice' && Math.abs(o.s - sl.s) < 16 && Math.abs(center(o.s) + o.off - sl.x) < 16);
  if (sl.stun <= 0) sl.v += (top - sl.v) * Math.min(1, dt * (sl.v < top ? 1.3 : 2.5));
  sl.slide += ((onIce ? sl.slide : steer * 78) - sl.slide) * Math.min(1, dt * (onIce ? .6 : 9));
  sl.x += sl.slide * dt; sl.s += sl.v * dt;
  sl.x = Math.max(8, Math.min(W - 8, sl.x));
  for (const o of obs) { if (o.done && o.k === 'fish') continue; const ox = center(o.s) + o.off, d = Math.abs(o.s - sl.s);
    if (o.k === 'rock' && d < 8 && Math.abs(ox - sl.x) < 11 && sl.stun <= 0 && !(o.hit && o.hit.has(sl))) { (o.hit = o.hit || new Set()).add(sl); sl.stun = .7; sl.v *= .3; if (sl.me) { PP.sfx('hit'); PP.shake(4); PP.burst(sl.x, PY - 10, 10, ['#fff', '#c8d8e8'], 50, .5); } }
    if (o.k === 'log' && d < 7 && Math.abs(ox - sl.x) < 24 && sl.stun <= 0 && !(o.hit && o.hit.has(sl))) { (o.hit = o.hit || new Set()).add(sl); sl.stun = .9; sl.v *= .25; if (sl.me) { PP.sfx('hit'); PP.shake(5); } }
    if (o.k === 'fish' && sl.me && d < 10 && Math.abs(ox - sl.x) < 12) { o.done = 1; sl.sta = Math.min(1, sl.sta + .45); PP.sfx('coin'); PP.floatText('FISH SNACK!', sl.x, PY - 26, '#ffe066'); }
  }
  if (sl.s >= C.len) { sl.fin = 1; sl.ft = t; finishOrder.push(sl); if (sl.me) finish(); }
}
function cpuSteer(sl) {
  let want = center(sl.s + 50) + sl.lane * .8;
  for (const o of obs) { if (o.s < sl.s + 6 || o.s > sl.s + 70 || o.k === 'fish' || o.k === 'ice') continue; const ox = center(o.s) + o.off, wide = o.k === 'log' ? 28 : 15;
    if (Math.abs(ox - want) < wide) want = ox + (want >= ox ? 1 : -1) * wide * 1.3; }
  want = Math.max(center(sl.s + 50) - HW + 8, Math.min(center(sl.s + 50) + HW - 8, want));
  return Math.max(-1, Math.min(1, (want - sl.x) / 14));
}
const MUS_G = PP.genSong('sled-dogs', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; for (const f of flakes) { f.y += (20 + f.s * 30) * dt * (C && C.sky === 'storm' ? 2.5 : 1); f.x += Math.sin(clock + f.s * 9) * 10 * dt + (C && C.sky === 'storm' ? 40 * dt : 0); if (f.y > H) { f.y = -2; f.x = Math.random() * W; } if (f.x > W) f.x = 0; }
  if (state !== 'play') return;
  dt = Math.min(dt, 1 / 30); t += dt;
  if (ended) endT += dt;
  if (t < 0) { const k = Math.ceil(-t); if (k !== go) { go = k; PP.sfx('tick'); } return; }
  if (go !== -1) { go = -1; PP.sfx('shoot'); }
  const me = sleds[0];
  let steer = 0, mush = 0;
  if (BOT) ({ steer, mush } = BOT());
  else { if (PP.down('ArrowLeft', 'KeyA', 'VL')) steer = -1; if (PP.down('ArrowRight', 'KeyD', 'VR')) steer = 1; mush = PP.down('Space', 'ArrowUp', 'KeyW', 'VM');
    const p = PP.ptr; if (p.down && PP.isTouch === false && p.y > 20 && !(p.x > W - 70 && p.y > 140)) steer = Math.max(-1, Math.min(1, (p.x - me.x) / 16)); }
  if (ended) steer = 0, mush = 0;
  sledStep(me, dt, steer, mush);
  for (let j = 1; j < 4; j++) { const sl = sleds[j]; const m = sl.sta > .6 || (sl.mush > 0 && sl.sta > .15) || (C.len - sl.s < 400 && sl.sta > .05); sledStep(sl, dt, cpuSteer(sl), m && Math.random() < .995); }
  // bump between sleds
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const A = sleds[a], B = sleds[b]; if (Math.abs(A.s - B.s) < 20 && Math.abs(A.x - B.x) < 14) { const push = (14 - Math.abs(A.x - B.x)) / 2 * Math.sign(A.x - B.x || 1); A.x += push; B.x -= push; } }
  camS += (me.s - camS) * Math.min(1, dt * 8);
  place = 1 + sleds.slice(1).filter(s => s.s > me.s).length;
  if (ended && !sleds.every(s => s.fin) && endT > 4) for (const s of sleds) if (!s.fin) { s.fin = 1; finishOrder.push(s); }
}
function finish() {
  ended = 1; endT = 0; place = finishOrder.length;
  const b = S.best[ci]; if (b == null || t < b) S.best[ci] = +t.toFixed(2);
  S.medals[ci] = Math.min(S.medals[ci] || 9, place); save(); PP.sfx(place === 1 ? 'win' : place <= 3 ? 'coin' : 'lose');
}
const sy = s => PY - (s - camS);
function scene() {
  const night = C.sky === 'night', dusk = C.sky === 'dusk', storm = C.sky === 'storm';
  PP.rect(0, 0, W, H, night ? '#5a6a8a' : dusk ? '#e8d8e0' : storm ? '#c8d0d8' : '#f0f6fc');
  // deep snow texture
  for (let i = 0; i < 60; i++) { const s = Math.floor((camS - 60) / 12) * 12 + i * 12, y = sy(s); PP.rect(((s * 37) % W + W) % W, y, 4, 1, night ? '#4a5a7a' : '#dfe8f2'); }
  // trail
  for (let y = 0; y < H; y += 2) { const s = camS + (PY - y), c = center(s); PP.rect(c - HW, y, HW * 2, 2, night ? '#8a9ab8' : '#d8e4ee'); PP.rect(c - HW, y, 2, 2, night ? '#6a7a98' : '#b8c8d8'); PP.rect(c + HW - 2, y, 2, 2, night ? '#6a7a98' : '#b8c8d8');
    if ((Math.floor(s / 6)) % 2) { PP.rect(c - 14, y, 1, 2, night ? '#7a8aa8' : '#c8d6e4'); PP.rect(c + 13, y, 1, 2, night ? '#7a8aa8' : '#c8d6e4'); } }
  // trees and lanterns at the side
  for (let k = Math.floor((camS - 60) / 34); k < (camS + 200) / 34; k++) { const s = k * 34, y = sy(s); const side = (k % 2 ? 1 : -1), c = center(s), x = c + side * (HW + 14 + ((k * 13) % 40));
    if (y < -20 || y > H + 20) continue;
    tree(x, y, night); if (night && k % 4 === 0) { PP.rect(c + side * (HW + 4), y - 10, 1, 10, '#3a2a1a'); PP.rect(c + side * (HW + 4) - 2, y - 13, 5, 4, '#ffd23f'); } }
  // finish line
  const fy = sy(C.len); if (fy > -10 && fy < H + 10) { const c = center(C.len); for (let x = c - HW; x < c + HW; x += 4) { PP.rect(x, fy, 4, 3, ((x - c + HW) / 4) % 2 ? '#1a1a1a' : '#fff'); PP.rect(x, fy + 3, 4, 3, ((x - c + HW) / 4) % 2 ? '#fff' : '#1a1a1a'); } PP.rect(c - HW - 4, fy - 22, 3, 28, '#7a4a2a'); PP.rect(c + HW + 1, fy - 22, 3, 28, '#7a4a2a'); PP.rect(c - HW - 4, fy - 24, HW * 2 + 8, 6, '#e83a3a'); PP.text('FINISH', c, fy - 23, { a: 'c', c: '#fff' }); }
  for (const o of obs) { const y = sy(o.s); if (y < -20 || y > H + 20) continue; const x = center(o.s) + o.off;
    if (o.k === 'rock') { PP.rect(x - 7, y - 5, 14, 9, '#6a6a72'); PP.rect(x - 5, y - 7, 10, 4, '#8a8a92'); PP.rect(x - 6, y - 7, 6, 2, '#fff'); }
    else if (o.k === 'log') { PP.rect(x - 22, y - 3, 44, 7, '#7a4a2a'); PP.rect(x - 22, y - 3, 44, 2, '#9a6a3a'); PP.rect(x - 23, y - 3, 3, 7, '#c8a070'); PP.rect(x + 20, y - 3, 3, 7, '#c8a070'); PP.rect(x - 10, y - 4, 16, 1, '#fff'); }
    else if (o.k === 'ice') { g.fillStyle = 'rgba(140,210,255,.6)'; g.fillRect(x - 15, y - 9, 30, 18); PP.rect(x - 10, y - 5, 8, 1, '#fff'); PP.rect(x + 2, y + 2, 6, 1, '#fff'); }
    else if (o.k === 'fish' && !o.done) { const b = Math.sin(clock * 5 + o.s) * 1; PP.rect(x - 5, y - 2 + b, 8, 4, '#ff9a5a'); PP.rect(x + 3, y - 3 + b, 3, 6, '#ff7a3a'); PP.rect(x - 4, y - 1 + b, 1, 1, '#1a1a1a'); }
  }
}
function tree(x, y, night) { PP.rect(x - 1, y - 2, 3, 5, '#5a3a22'); const c1 = night ? '#2a5a4a' : '#2a7a4a', c2 = night ? '#3a6a5a' : '#3a9a5a'; PP.rect(x - 8, y - 8, 17, 6, c1); PP.rect(x - 6, y - 14, 13, 6, c2); PP.rect(x - 3, y - 19, 7, 5, c1); PP.rect(x - 6, y - 14, 5, 2, '#fff'); PP.rect(x - 8, y - 8, 6, 2, '#fff'); }
function sledDraw(sl) {
  const x = Math.round(sl.x), y = Math.round(sy(sl.s)); if (y < -40 || y > H + 30) return;
  const run = Math.floor(clock * (sl.v / 12 + 2)) % 2, wob = sl.stun > 0 ? Math.sin(clock * 30) * 2 : 0;
  // sled + musher
  PP.rect(x - 5, y - 2, 10, 12, '#7a4a2a'); PP.rect(x - 6, y + 9, 2, 3, '#5a3a22'); PP.rect(x + 4, y + 9, 2, 3, '#5a3a22'); PP.rect(x - 4, y, 8, 6, '#c8a070');
  PP.rect(x - 4 + wob, y + 2, 8, 7, sl.c); PP.rect(x - 3 + wob, y - 2, 6, 5, '#f0c8a0'); PP.rect(x - 3 + wob, y - 3, 6, 2, sl.c);
  // gang line and four dogs in pairs
  PP.rect(x, y - 30, 1, 28, '#3a2a1a');
  for (let k = 0; k < 2; k++) for (const sd of [-1, 1]) { const dx = x + sd * 5 + wob, dy = y - 14 - k * 13 + (run === (k + (sd > 0 ? 1 : 0)) % 2 ? 1 : 0);
    PP.rect(dx - 2, dy - 4, 5, 9, k ? '#8a8a92' : '#5a5a62'); PP.rect(dx - 2, dy - 4, 5, 3, '#fff'); PP.rect(dx - 1, dy - 7, 3, 4, k ? '#8a8a92' : '#5a5a62'); PP.rect(dx - 1, dy - 7, 1, 1, '#1a1a1a'); PP.rect(dx + 1, dy - 7, 1, 1, '#1a1a1a');
    PP.rect(dx - 3, dy + (run ? -2 : 1), 1, 3, '#3a3a42'); PP.rect(dx + 3, dy + (run ? 1 : -2), 1, 3, '#3a3a42'); PP.rect(dx, dy + 5, 1, 2, '#fff'); }
  if (sl.mush > 0 && sl.me) PP.text('MUSH!', x + 12, y - 10, { c: '#e83a3a' });
  if (!sl.me) PP.rect(x - 2, y - 40, 5, 3, sl.c);
}
function render() {
  if (state !== 'play') return menu();
  scene();
  for (const sl of sleds.slice().sort((a, b) => b.s - a.s)) sledDraw(sl);
  if (C.sky === 'night') { g.fillStyle = 'rgba(20,30,70,.35)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(90,255,170,' + (.12 + .06 * Math.sin(clock + i)) + ')'; for (let x = 0; x < W; x += 4) g.fillRect(x, 10 + i * 8 + Math.sin(x / 30 + clock + i) * 6, 4, 6); } }
  for (const f of flakes) PP.rect(f.x, f.y, f.s > 1 ? 2 : 1, f.s > 1 ? 2 : 1, '#fff');
  if (C.sky === 'storm') { g.fillStyle = 'rgba(230,240,250,.3)'; g.fillRect(0, 0, W, H); }
  PP.drawParts();
  const me = sleds[0];
  PP.rect(0, 0, W, 13, 'rgba(20,40,70,.85)');
  PP.text(C.n, 3, 3, { c: '#ffe066' });
  PP.text(['1ST', '2ND', '3RD', '4TH'][place - 1], 120, 3, { c: place === 1 ? '#ffd23f' : '#fff' });
  PP.text(Math.max(0, t).toFixed(1) + 's', 160, 3, { c: '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#2a4a6a' })) { state = 'levels'; return; }
  // progress bar
  PP.rect(206, 4, 86, 5, '#1a2a4a'); for (const sl of sleds) PP.rect(206 + Math.min(1, sl.s / C.len) * 84, 3, 2, 7, sl.c);
  // stamina
  PP.rect(4, 16, 52, 7, 'rgba(20,40,70,.7)'); PP.rect(5, 17, 50 * me.sta, 5, me.sta > .3 ? '#5ad07a' : '#ff8a4a'); PP.text('DOGS', 60, 16, { c: '#fff', sh: K });
  if (t < 0) PP.text(String(Math.ceil(-t)), 160, 50, { a: 'c', s: 3, c: '#fff', sh: K }); else if (t < .8) PP.text('GO!', 160, 50, { a: 'c', s: 3, c: '#5ad07a', sh: K });
  if (ci === 0 && t > 0 && t < 5) { PP.box(60, 150, 200, 22, 'rgba(20,40,70,.85)', '#ffe066'); PP.text('LEFT / RIGHT TO STEER', 160, 154, { a: 'c', c: '#fff' }); PP.text('HOLD MUSH (SPACE) FOR SPEED', 160, 163, { a: 'c', c: '#ffe066' }); }
  PP.drawV();
  if (ended && endT > 1) {
    PP.box(60, 30, 200, 120, 'rgba(20,40,70,.95)', place <= 3 ? '#7ad05a' : '#ff8a6a');
    PP.text(place === 1 ? 'YOU WIN!' : ['', '', '2ND PLACE', '3RD PLACE', '4TH PLACE'][place], 160, 38, { a: 'c', s: 2, c: '#fff', sh: K });
    finishOrder.forEach((s, i) => { PP.text((i + 1) + '. ' + s.n, 100, 62 + i * 12, { c: s.me ? '#ff8a8a' : '#fff' }); PP.text(s.ft ? s.ft.toFixed(1) + 's' : '--', 230, 62 + i * 12, { a: 'r', c: '#c8e8ff' }); });
    const nx = place <= 3 && ci < CO.length - 1;
    if (PP.button(nx ? 'NEXT' : 'RETRY', 76, 120, 80, 20, { fill: '#3a9a4a' })) load(nx ? ci + 1 : ci);
    if (PP.button('COURSES', 164, 120, 80, 20, { fill: '#4a5a7a' })) state = 'levels';
  }
}
function menu() {
  if (!C) { C = CO[0]; obs = []; sleds = []; }
  camS = clock * 60; scene();
  sledDraw({ x: center(camS + 10) - 10, s: camS + 10, v: 100, c: '#e83a3a', me: 0, stun: 0, mush: 0 }); sledDraw({ x: center(camS + 40) + 14, s: camS + 40, v: 100, c: '#3a7ae0', me: 0, stun: 0, mush: 0 });
  for (const f of flakes) PP.rect(f.x, f.y, 1, 1, '#fff');
  PP.box(80, 12, 160, 36, 'rgba(20,40,70,.9)', '#ffe066');
  PP.text('SLED DOGS', 160, 18, { a: 'c', s: 2, c: '#fff', sh: '#e83a3a' });
  const golds = S.medals.filter(m => m === 1).length; PP.text('GOLDS ' + golds + '/' + CO.length, 160, 36, { a: 'c', c: '#ffe066' });
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  g.fillStyle = 'rgba(20,40,70,.94)'; g.fillRect(0, 54, W, 126);
  CO.forEach((c, i) => { const x = 14 + (i % 3) * 100, y = 60 + Math.floor(i / 3) * 56, open = i === 0 || (S.medals[i - 1] && S.medals[i - 1] <= 3);
    if (PP.button(open ? c.n : 'LOCKED', x, y, 92, 24, { fill: open ? '#2a6aa8' : '#3a4a5a', disabled: !open }) && open) load(i);
    const m = S.medals[i]; PP.text(m ? ['GOLD', 'SILVER', 'BRONZE', '4TH'][m - 1] : open ? 'NO MEDAL YET' : 'PODIUM TO OPEN', x + 46, y + 28, { a: 'c', c: m === 1 ? '#ffd23f' : m === 2 ? '#d0d8e0' : m === 3 ? '#d88a4a' : '#8a9aba' });
    if (S.best[i]) PP.text('BEST ' + S.best[i] + 's', x + 46, y + 38, { a: 'c', c: '#c8e8ff' }); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 146, w: 32, h: 30, label: '<' }, { k: 'VR', x: 40, y: 146, w: 32, h: 30, label: '>' }, { k: 'VM', x: W - 60, y: 142, w: 56, h: 34, label: 'MUSH' }]);
PP.loop(update, render);

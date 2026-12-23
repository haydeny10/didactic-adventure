/* Sled Dogs - an original Pixel Pocket game */
const W = 320, H = 180, PY = 132, HW = 44;
const g = ART.start(W, H, '#e8f2fa'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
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
/* snow and trail colours for each sky: ground, bump shade, trail, groove, bank */
const SKC = { day: ['#f0f7ff', '#cfe0f4', '#dbe8f8', '#b4c8e4', '#a4bce0'], dusk: ['#f8e4ec', '#e0c0d8', '#e8ccdc', '#c8a4c4', '#b890b8'], storm: ['#dce6f0', '#b8c8dc', '#c8d6e6', '#a0b4cc', '#90a6c4'], night: ['#8aa0d4', '#6c82ba', '#7a90c8', '#5a70ac', '#4e629c'] };
const snowA = sk => art('sdsn' + sk, 640, 360, c => { const [f, d] = SKC[sk], w = ART.mix(f, '#ffffff', .7), r = ART.rnd(12); Q(c, 0, 0, 640, 360, f); for (let i = 0; i < 46; i++) { const x = r() * 640, y = 12 + r() * 330, z = 20 + r() * 40; el(c, x, y, z, 5, d); el(c, x, y - 3, z, 4, w); el(c, x, y - 1, z * .9, 3, f); } for (let i = 0; i < 260; i++) Q(c, r() * 640, r() * 360, 2, 2, i % 3 ? w : d); });
const logA = art('sdlog', 150, 42, c => { Q(c, 8, 8, 134, 26, K); Q(c, 10, 10, 130, 22, '#9a5f38'); Q(c, 10, 10, 130, 6, '#c88a54'); Q(c, 10, 27, 130, 5, '#6c3e28'); for (let x = 22; x < 130; x += 19) Q(c, x, 19, 11, 2, '#6c3e28'); [10, 140].forEach(x => { oe(c, x, 21, 7, 13, '#f0cc94'); el(c, x, 21, 4, 8, '#c8935c'); el(c, x, 21, 2, 4, '#f0cc94'); }); el(c, 62, 10, 34, 5, '#ffffff'); el(c, 112, 9, 16, 4, '#ffffff'); el(c, 66, 14, 26, 2, '#c4d8f4'); });
const iceA = art('sdice', 102, 66, c => { el(c, 51, 33, 48, 30, '#ffffff'); el(c, 51, 33, 45, 27, '#8adcfa'); el(c, 47, 28, 36, 17, '#b8f0ff'); line(c, 26, 38, 42, 20, '#ffffff', 3); line(c, 36, 42, 48, 28, '#ffffff', 2); line(c, 62, 20, 72, 34, '#5ab4e4', 1); line(c, 72, 34, 66, 46, '#5ab4e4', 1); line(c, 72, 34, 84, 36, '#5ab4e4', 1); });
const fishS = art('sdfish', 48, 30, c => { tri(c, [[33, 15], [47, 2], [47, 28]], K); tri(c, [[34, 15], [45, 6], [45, 24]], '#ff8a4a'); oe(c, 19, 15, 17, 10, '#ffa85a'); el(c, 19, 19, 14, 5, '#fff0c8'); el(c, 22, 9, 9, 3, '#ffe0a0'); el(c, 9, 12, 3, 3, '#ffffff'); el(c, 8, 12, 1, 2, K); });
const snowman = art('sdman', 54, 78, c => { oe(c, 27, 60, 18, 15, '#ffffff', '#7a90c0'); el(c, 32, 66, 12, 8, '#d0e0f8'); oe(c, 27, 34, 13, 12, '#ffffff', '#7a90c0'); Q(c, 14, 43, 27, 6, '#f0483e'); Q(c, 30, 46, 7, 14, '#f0483e'); Q(c, 21, 30, 3, 4, K); Q(c, 31, 30, 3, 4, K); tri(c, [[26, 35], [40, 38], [26, 40]], '#ff9a3c'); Q(c, 12, 20, 31, 5, K); Q(c, 17, 5, 21, 17, K); Q(c, 19, 7, 17, 11, '#4a4a78'); Q(c, 19, 16, 17, 4, '#f0483e'); });
const lampA = art('sdlamp', 24, 54, c => { Q(c, 9, 18, 6, 36, K); Q(c, 10, 18, 3, 35, '#8a5a34'); Q(c, 2, 2, 20, 20, K); Q(c, 4, 6, 16, 14, '#ffd24a'); Q(c, 8, 8, 8, 9, '#fff8d0'); Q(c, 1, 0, 22, 5, '#ffffff'); });
const TS = { day: 'pine', dusk: ['#a04a8a', .25], storm: ['#a8bcd8', .4], night: ['#1c2a78', .5] };
function treeA(x, y, k) { const q = TS[C.sky]; ART.shade(x + 3, y + 1, 9 * k, 2.4, .2); if (q === 'pine') ART.stand('pine', x, y + 2, k); else ART.base(ART.tinted('pine', q[0], q[1]), x, y + 2, k); }
function scene() { ART.pace(); const sk = C.sky, night = sk === 'night', SC = SKC[sk], sn = snowA(sk), o = ((camS % 180) + 180) % 180; g.drawImage(sn, 0, o - 180, 320, 180.4); g.drawImage(sn, 0, o, 320, 180.4);
  // trail: a snow bank either side and two sled grooves
  const band = (a, b, c) => { g.fillStyle = c; g.beginPath(); for (let y = -4; y <= H + 4; y += 4) g.lineTo(center(camS + PY - y) + a, y); for (let y = H + 4; y >= -4; y -= 4) g.lineTo(center(camS + PY - y) + b, y); g.fill(); };
  band(-HW - 5, HW + 5, SC[4]); band(-HW - 5, -HW - 1.6, '#ffffff'); band(HW + 1.6, HW + 5, '#ffffff'); band(-HW, HW, SC[2]); band(-HW, -HW + 3, SC[3]); [-27, -9, 9, 27].forEach(q => { band(q - 5.4, q - 4, SC[3]); band(q + 4, q + 5.4, SC[3]); }); for (let k = Math.floor((camS - 60) / 9); k < (camS + 150) / 9; k++) { const s = k * 9, y = sy(s), x = center(s) + ((k * 37) % 70) - 35; PP.rect(x, y, 2, 1.4, SC[3]); PP.rect(x + 5, y + 3, 1.4, 1, '#ffffff'); }
  const fy = sy(C.len); if (fy > -14 && fy < H + 14) { const c = center(C.len); for (let i = 0; i < 22; i++) for (let j = 0; j < 2; j++) PP.rect(c - HW + i * 4, fy + j * 4, 4, 4, (i + j) % 2 ? '#fff' : K); }
  for (const o of obs) { const y = sy(o.s); if (y < -24 || y > H + 24) continue; const x = center(o.s) + o.off; if (o.k === 'ice') ART.put(iceA, x, y, .34); }
  for (const o of obs) { const y = sy(o.s); if (y < -24 || y > H + 24) continue; const x = center(o.s) + o.off; if (o.k === 'rock') { ART.shade(x + 1, y + 5, 9, 2.4, .25); ART.put(ART.deco('rock'), x, y, .8); el(g, x - 2, y - 5, 5, 2, '#ffffff'); } else if (o.k === 'log') { ART.shade(x, y + 5, 24, 2.6, .25); ART.put(logA, x, y, .33); } else if (o.k === 'fish' && !o.done) { const b = Math.sin(clock * 5 + o.s) * 1.4; ART.shade(x, y + 6, 6, 1.8, .2); ART.glow(x, y + b, 13, '#fff0a0', .8); ART.put(fishS, x, y + b, .32); } }
  for (let k = Math.ceil((camS + 200) / 34); k >= Math.floor((camS - 80) / 34); k--) { const s = k * 34, y = sy(s), side = k % 2 ? 1 : -1, c = center(s), x = c + side * (HW + 16 + ((k * 13) % 40)); if (y < -30 || y > H + 50) continue; if (k % 11 === 5) { ART.shade(x + 2, y, 8, 2, .2); ART.base(snowman, x, y + 1, .36); } else treeA(x, y, .72 + (k * 7 % 5) * .07); treeA(c + side * (HW + 62 + (k * 29) % 30), y - 15, .8); if (night && k % 4 === 0) { const q = c + side * (HW + 8); ART.base(lampA, q, y + 1, .34); ART.glow(q, y - 13, 26, '#ffc84a', .75); } }
  if (fy > -14 && fy < H + 44) { const c = center(C.len); [-HW - 5, HW + 2].forEach(q => { PP.rect(c + q - 1, fy - 26, 5, 34, K); PP.rect(c + q, fy - 26, 3, 33, '#b8783a'); }); PP.rect(c - HW - 8, fy - 33, HW * 2 + 16, 14, K); PP.rect(c - HW - 7, fy - 32, HW * 2 + 14, 12, '#f0483e'); PP.rect(c - HW - 7, fy - 32, HW * 2 + 14, 2, '#ff9a88'); PP.text('FINISH', c, fy - 29, { a: 'c', c: '#fff', sh: K }); el(g, c - 20, fy - 34, 18, 2, '#ffffff'); el(g, c + 24, fy - 34, 14, 2, '#ffffff'); }
}
/* a husky from behind, running up the screen: coat 0-2, stride 0-1, harness colour */
const dogA = (k, f, h) => art('sddog' + k + f + h, 36, 57, c => { const [a, l, d] = [['#6a7494', '#ffffff', '#4a5274'], ['#c8824a', '#fff4e0', '#94582c'], ['#4a4468', '#e8e4f8', '#302a4a']][k]; [[7, f ? 14 : 21], [26, f ? 21 : 14], [7, f ? 40 : 33], [26, f ? 33 : 40]].forEach(([x, y]) => { Q(c, x - 2, y, 8, 11, K); Q(c, x, y + 1, 4, 8, l); }); el(c, 18, 29, 11, 17, K); el(c, 18, 29, 9, 15, a); el(c, 14, 28, 3, 11, ART.mix(a, '#ffffff', .3)); Q(c, 9, 20, 19, 5, K); Q(c, 10, 21, 17, 3, h); Q(c, 16, 21, 5, 18, h); el(c, 18, 11, 10, 9, K); el(c, 18, 11, 8, 7, a); [[9, 2], [27, 2]].forEach(([x, y]) => { tri(c, [[x - 5, y + 9], [x, y - 2], [x + 5, y + 9]], K); tri(c, [[x - 3, y + 8], [x, y + 1], [x + 3, y + 8]], d); }); el(c, 18, 7, 4, 3, l); /* curled tail */ el(c, f ? 22 : 14, 46, 6, 8, K); el(c, f ? 22 : 14, 46, 4, 6, l); el(c, f ? 22 : 14, 43, 3, 2, a); });
const sledS = f => art('sdsl' + f, 60, 78, c => { const l = ART.mix(f, '#ffffff', .4), d = ART.mix(f, '#201040', .35); [9, 45].forEach(x => { Q(c, x - 1, 4, 7, 70, K); Q(c, x + 1, 5, 3, 68, '#dca860'); }); [14, 30, 46].forEach(y => { Q(c, 8, y, 44, 6, K); Q(c, 10, y + 1, 40, 3, '#a8683c'); }); Q(c, 13, 5, 34, 28, K); Q(c, 15, 7, 30, 24, '#f0d8a4'); Q(c, 15, 7, 30, 5, '#fff4d8'); Q(c, 15, 16, 30, 3, d); Q(c, 27, 7, 4, 24, d);
  /* musher from behind */ el(c, 30, 56, 17, 16, K); el(c, 30, 56, 15, 14, f); el(c, 24, 50, 6, 7, l); el(c, 30, 66, 13, 4, d); [[11, 46], [49, 46]].forEach(([x, y]) => { oe(c, x, y + 4, 5, 7, f); oe(c, x, y - 4, 4, 4, '#4a4468'); }); el(c, 30, 41, 13, 12, K); el(c, 30, 41, 11, 10, '#fff4e0'); el(c, 30, 42, 9, 8, f); el(c, 27, 38, 5, 3, l); });
function sledDraw(sl) { const x = sl.x, y = sy(sl.s); if (y < -46 || y > H + 30) return; const wob = sl.stun > 0 ? Math.sin(clock * 30) * 2 : 0, run = Math.floor(clock * (sl.v / 12 + 2)) % 2, ln = (a, b, c2, d) => { for (const [w, q] of [[1.8, K], [.8, '#ffe0a0']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); } };
  if (sl.v > 70) for (let q = 0; q < 6; q++) { g.fillStyle = `rgba(255,255,255,${.9 - q * .13})`; g.beginPath(); g.arc(x + (q % 2 ? 7 : -7) + Math.sin(clock * 30 + q * 3) * 2, y + 14 + q * 2.6, 1.2 + q * .5, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(40,50,110,.2)'; g.beginPath(); g.ellipse(x + 2, y + 4, 11, 13, 0, 0, 7); g.fill(); ln(x + wob, y - 4, x + wob, y - 34); for (let k = 0; k < 2; k++) for (const sd of [-1, 1]) { const dx = x + sd * 6 + wob, dy = y - 15 - k * 15, f = (run + k + (sd > 0 ? 1 : 0)) % 2; ln(x + wob, dy + 7, dx, dy); g.fillStyle = 'rgba(40,50,110,.2)'; g.beginPath(); g.ellipse(dx + 1.4, dy + 2, 5, 8, 0, 0, 7); g.fill(); ART.put(dogA((k * 2 + (sd > 0 ? 1 : 0)) % 3, f, sl.c), dx, dy - (f ? .8 : 0), .33); }
  ART.put(sledS(sl.c), x + wob * .5, y + 3, .33, { rot: (sl.slide || 0) * .003 }); if (sl.mush > 0 && sl.me) PP.text('MUSH!', x + 14, y - 8, { c: '#ffe066', sh: K }); if (sl.me) { const q = y - 47 + Math.sin(clock * 6) * 1.2; tri(g, [[x - 5, q - 1], [x + 5, q - 1], [x, q + 6]], K); tri(g, [[x - 3.2, q], [x + 3.2, q], [x, q + 4.4]], '#ffd23f'); } }
const UB = ['#24285c', K, '#7a8ad8'];
function render() {
  if (state !== 'play') return menu();
  scene();
  for (const sl of sleds.slice().sort((a, b) => b.s - a.s)) sledDraw(sl);
  if (C.sky === 'night') { for (let i = 0; i < 3; i++) { g.fillStyle = ['rgba(90,255,170,', 'rgba(90,200,255,', 'rgba(210,120,255,'][i] + (.2 + .06 * Math.sin(clock + i)) + ')'; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, 14 + i * 9 + Math.sin(x / 34 + clock + i) * 7); for (let x = W; x >= 0; x -= 8) g.lineTo(x, 30 + i * 11 + Math.sin(x / 34 + clock + i + .5) * 8); g.fill(); } }
  for (const f of flakes) { const z = f.s > 1 ? 2 : 1.2; PP.rect(f.x - .4, f.y + .5, z + .6, z, 'rgba(90,120,180,.35)'); PP.rect(f.x, f.y, z, z, '#fff'); }
  if (C.sky === 'storm') { g.fillStyle = 'rgba(230,240,250,.3)'; g.fillRect(0, 0, W, H); }
  PP.drawParts();
  const me = sleds[0];
  ART.hud(13, 'rgba(26,32,72,.88)');
  PP.text(C.n, 3, 3, { c: '#ffe066' });
  PP.text(['1ST', '2ND', '3RD', '4TH'][place - 1], 120, 3, { c: place === 1 ? '#ffd23f' : '#fff' });
  PP.text(Math.max(0, t).toFixed(1), 160, 3, { c: '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#8ad4ff' })) { state = 'levels'; return; }
  // progress bar
  ART.bar(205, 4, 88, 6, 0, '#fff'); for (const sl of sleds.slice().reverse()) { const X = 207 + Math.min(1, sl.s / C.len) * 84, z = sl.me ? 3.4 : 2.6; el(g, X, 6.6, z, z, K); el(g, X, 6.6, z - 1, z - 1, sl.c); }
  // stamina
  ART.bar(4, 16, 54, 9, me.sta, me.sta > .3 ? '#5ad07a' : '#ff8a4a'); PP.text('DOGS', 62, 17, { c: '#fff', sh: K });
  if (t < 0) PP.text(String(Math.ceil(-t)), 160, 50, { a: 'c', s: 3, c: '#fff', sh: K }); else if (t < .8) PP.text('GO!', 160, 50, { a: 'c', s: 3, c: '#5ad07a', sh: K });
  if (ci === 0 && t > 0 && t < 5) { PP.box(60, 150, 200, 22, ...UB); PP.text('LEFT / RIGHT TO STEER', 160, 154, { a: 'c', c: '#fff' }); PP.text('HOLD MUSH (SPACE) FOR SPEED', 160, 163, { a: 'c', c: '#ffe066' }); }
  PP.drawV();
  if (ended && endT > 1) {
    PP.rect(0, 0, W, H, 'rgba(30,40,100,.35)'); ART.panel(60, 30, 200, 116); PP.rect(62, 32, 196, 24, place <= 3 ? '#8ae06a' : '#ffb0a0');
    PP.text(place === 1 ? 'YOU WIN!' : ['', '', '2ND PLACE', '3RD PLACE', '4TH PLACE'][place], 160, 37, { a: 'c', s: 2, c: K });
    finishOrder.forEach((s, i) => { PP.text((i + 1) + '. ' + s.n, 100, 62 + i * 12, { c: s.me ? '#c8402a' : K }); PP.text(s.ft ? s.ft.toFixed(1) : '--', 230, 62 + i * 12, { a: 'r', c: '#2f5ad0' }); });
    const nx = place <= 3 && ci < CO.length - 1;
    if (PP.button(nx ? 'NEXT' : 'RETRY', 76, 120, 80, 20, { fill: '#8ae06a' })) load(nx ? ci + 1 : ci);
    if (PP.button('COURSES', 164, 120, 80, 20, { fill: '#8ad4ff' })) state = 'levels';
  }
}
function menu() {
  if (!C) { C = CO[0]; obs = []; sleds = []; }
  camS = clock * 60; scene();
  sledDraw({ x: center(camS + 10) - 10, s: camS + 10, v: 100, c: '#e83a3a', me: 0, stun: 0, mush: 0 }); sledDraw({ x: center(camS + 40) + 14, s: camS + 40, v: 100, c: '#3a7ae0', me: 0, stun: 0, mush: 0 });
  for (const f of flakes) PP.rect(f.x, f.y, 1.4, 1.4, '#fff');
  ART.title(['SLED DOGS'], 6, ['#5ac8ff'], clock, 4);
  const golds = S.medals.filter(m => m === 1).length; PP.text('GOLDS ' + golds + '/' + CO.length, 160, 44, { a: 'c', c: '#ffe066', sh: K });
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#8ae06a', s: 1.5 }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  PP.rect(0, 53, W, 127, K); PP.rect(0, 54, W, 126, '#24285c'); PP.rect(0, 54, W, 1, '#7a8ad8');
  CO.forEach((c, i) => { const x = 14 + (i % 3) * 100, y = 60 + Math.floor(i / 3) * 56, open = i === 0 || (S.medals[i - 1] && S.medals[i - 1] <= 3);
    if (PP.button(open ? c.n : 'LOCKED', x, y, 92, 24, { fill: ['#8ae06a', '#8ad4ff', '#ffb07a', '#b8c8dc', '#a0f0ff', '#c8a4ff'][i], disabled: !open }) && open) load(i);
    const m = S.medals[i]; if (m && m < 4) { const X = x + 7, Y = y + 37; tri(g, [[X - 5, y + 25], [X + 5, y + 25], [X, y + 34]], '#f0483e'); el(g, X, Y, 6, 6, K); el(g, X, Y, 4.6, 4.6, ['#ffd23f', '#d8e0f0', '#e0985a'][m - 1]); el(g, X - 1, Y - 1, 1.6, 1.4, '#ffffff'); } PP.text(m ? ['GOLD', 'SILVER', 'BRONZE', '4TH'][m - 1] : open ? 'NO MEDAL YET' : 'PODIUM TO OPEN', x + 46, y + 28, { a: 'c', c: m === 1 ? '#ffd23f' : m === 2 ? '#d0d8e0' : m === 3 ? '#e8a068' : '#a8b4dc' });
    if (S.best[i]) PP.text('BEST ' + S.best[i], x + 46, y + 38, { a: 'c', c: '#c8e8ff' }); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 146, w: 32, h: 30, label: '<' }, { k: 'VR', x: 40, y: 146, w: 32, h: 30, label: '>' }, { k: 'VM', x: W - 60, y: 142, w: 56, h: 34, label: 'MUSH' }]);
PP.loop(update, render);

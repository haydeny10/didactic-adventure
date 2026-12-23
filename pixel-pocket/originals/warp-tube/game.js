/* Warp Tube - an original Pixel Pocket 3D tunnel racer */
const W = 320, H = 200;
const g = ART.start(W, H, '#070314'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
const N = 16, TAU = Math.PI * 2, F = 150, PZ = 1.25, FAR = 34;
const shpA = art('wtship', 132, 78, c => { [[16, 44], [102, 44]].forEach(([x]) => { Q(c, x, 40, 14, 28, K); Q(c, x + 3, 43, 8, 22, '#ff4fd8'); Q(c, x + 3, 43, 3, 22, '#ffb0f0'); }); tri(c, [[66, 2], [96, 44], [130, 62], [128, 72], [4, 72], [2, 62], [36, 44]], K); tri(c, [[66, 8], [92, 46], [125, 64], [124, 69], [8, 69], [7, 64], [40, 46]], '#3f9af0'); tri(c, [[66, 8], [40, 46], [7, 64], [8, 69], [50, 66]], '#8ad4ff'); tri(c, [[66, 8], [82, 60], [66, 70], [50, 60]], '#e8f4ff'); tri(c, [[66, 8], [82, 60], [66, 70]], '#b8d0f0'); el(c, 66, 42, 9, 15, K); el(c, 66, 42, 7, 12, '#ffd23f'); el(c, 63, 36, 3, 5, '#fff8c0'); [44, 66, 88].forEach(x => { Q(c, x - 7, 66, 14, 9, K); Q(c, x - 5, 68, 10, 5, '#ff8a3a'); }); Q(c, 20, 60, 12, 4, '#ff4fd8'); Q(c, 100, 60, 12, 4, '#ff4fd8'); });
const ZONES = [
  { n: 'NEON DRIFT', a: '#3a1488', b: '#54209c', line: '#ff4fd8', wall: '#ff4fd8', wall2: '#ffd23f' },
  { n: 'ICE CORE', a: '#0e4488', b: '#165aa4', line: '#7fe3ff', wall: '#7fe3ff', wall2: '#fff' },
  { n: 'SOLAR FLARE', a: '#8a2c14', b: '#a83c1c', line: '#ffd23f', wall: '#ff9a3c', wall2: '#fff1a8' },
  { n: 'TOXIC LOOP', a: '#0e6a3c', b: '#167e4a', line: '#5fffb0', wall: '#5fffb0', wall2: '#c98cff' },
];
let best = PP.load('warp-tube', { best: 0 });
let state = 'title', ang = 0, av = 0, dist = 0, speed = 0, obs = [], nextZ = 0, shields = 3, inv = 0, orbs = 0, boost = 0, zone = 0, zoneMsg = 0, over = 0, stars = [];
for (let i = 0; i < 80; i++) stars.push({ a: PP.rnd(TAU), r: PP.rnd(.2, 1), z: PP.rnd(1, FAR) });
function reset() { ang = 0; av = 0; dist = 0; speed = 9; obs = []; nextZ = 18; shields = 3; inv = 0; orbs = 0; boost = 0; zone = 0; zoneMsg = 2; state = 'play'; PP.sfx('power'); }
const lvl = () => Math.min(1, dist / 1500);
function spawn(z) {
  const r = Math.random(), L = lvl();
  if (r < .5) { const n = PP.ri(3, 6 + Math.floor(L * 6)), s = PP.ri(0, N - 1); obs.push({ k: 'wall', z, s, n }); }
  else if (r < .62 + L * .1) { const gap = PP.ri(3, 5) - Math.floor(L * 1.5), s = PP.ri(0, N - 1); obs.push({ k: 'wall', z, s: (s + gap) % N, n: N - gap }); }
  else if (r < .75) { const s = PP.ri(0, N - 1); for (let i = 0; i < 2; i++) obs.push({ k: 'wall', z, s: (s + i * N / 2) % N, n: 3 + Math.floor(L * 3), spin: PP.pick([-1, 1]) * (1 + L) }); }
  if (Math.random() < .7) { const s = PP.ri(0, N - 1); for (let i = 0; i < 4; i++) obs.push({ k: 'orb', z: z + 3 + i * 1.2, s: (s + i) % N, n: 1 }); }
  if (Math.random() < .12) obs.push({ k: 'ring', z: z + 8, s: 0, n: N });
}
const sectorOf = a => ((Math.round(a / TAU * N) % N) + N) % N;
const MUS_G = PP.genSong('warp-tube', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' ? [{ k: 'ArrowLeft', x: 0, y: 0, w: W / 2, h: H, label: '' }, { k: 'ArrowRight', x: W / 2, y: 0, w: W / 2, h: H, label: '' }] : []);
  for (const s of stars) { s.z -= dt * (speed + 4) * .5; if (s.z < .5) { s.z = FAR; s.a = PP.rnd(TAU); } }
  if (state !== 'play') { over -= dt; if ((PP.hit(...PP.K.A) || PP.ptr.hit) && over <= 0) reset(); speed = 6; dist += dt * 6; ang += dt * .3; return; }
  const steer = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0);
  av += steer * 22 * dt; av *= Math.pow(.004, dt); ang += av * dt;
  const target = (9 + lvl() * 13) * (boost > 0 ? 1.6 : 1); speed += (target - speed) * dt * 1.5;
  dist += speed * dt; if (inv > 0) inv -= dt; if (boost > 0) boost -= dt; if (zoneMsg > 0) zoneMsg -= dt;
  const z2 = Math.floor(dist / 400) % ZONES.length; if (z2 !== zone) { zone = z2; zoneMsg = 2; PP.sfx('win'); }
  while (nextZ < dist + FAR) { spawn(nextZ); nextZ += PP.rnd(7, 11) - lvl() * 2.5; }
  const me = sectorOf(ang);
  for (const o of obs) {
    if (o.spin) o.s = (o.s + o.spin * dt * 2 + N) % N;
    const rz = o.z - dist; if (o.done || rz > PZ + .2 || rz < PZ - .5) continue;
    const s0 = Math.floor(o.s), inside = ((me - s0) % N + N) % N < o.n;
    if (o.k === 'ring') { o.done = 1; boost = 2.5; PP.sfx('power'); PP.shake(3); continue; }
    if (!inside) continue;
    o.done = 1;
    if (o.k === 'orb') { orbs++; PP.sfx('coin'); }
    else if (inv <= 0) { shields--; inv = 1.2; PP.sfx('hit'); PP.shake(8); speed *= .6; if (shields < 0) { shields = 0; state = 'over'; over = 1; score = Math.floor(dist) + orbs * 25; nb = score > best.best; if (nb) { best.best = score; PP.save('warp-tube', best); } PP.sfx('lose'); } }
  }
  obs = obs.filter(o => o.z - dist > PZ - 1);
  if (Math.random() < dt * 4) PP.tone({ f: 80 + speed * 6, d: .1, w: 'triangle', v: .02 });
}
let score = 0, nb = false;
function pt(a, r, z) { const s = F / z; return [W / 2 + Math.cos(a) * r * s, H / 2 - 20 + Math.sin(a) * r * s * .9]; }
const view = i => i / N * TAU - ang + Math.PI / 2;
function quad(a1, a2, r1, r2, z1, z2, c) { const p = [pt(a1, r1, z1), pt(a2, r1, z1), pt(a2, r2, z2), pt(a1, r2, z2)]; g.fillStyle = c; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); g.fill(); }
function draw() {
  const Z = ZONES[zone];
  ART.pace(); g.fillStyle = '#0a0626'; g.fillRect(0, 0, W, H);
  /* tube, far to near */
  const step = 1, off = dist % (step * 2);
  for (let z = FAR; z > -1.5; z -= step) {
    let za = z - off, zb = za + step; if (zb < .35) continue; za = Math.max(.35, za);
    const band = Math.floor((dist + za) / step) % 2, fade = Math.min(1, 1.6 - za / FAR);
    g.globalAlpha = Math.max(0, fade);
    for (let i = 0; i < N; i++) { const a1 = view(i), a2 = view(i + 1); quad(a1, a2, 1, 1, zb, za, (i + band) % 2 ? Z.a : Z.b); if (za < 9 && (i + band) % 2 === 0) { const m = (a1 + a2) / 2; quad(a1 + (m - a1) * .3, a2 - (a2 - m) * .3, 1, 1, zb - step * .22, za + step * .22, 'rgba(255,255,255,.07)'); } if (i % 4 === 1 && band === 0 && za > .5) quad(a1 + .12, a2 - .12, .995, .995, za + step * .62, za + step * .42, Z.wall2); }
    for (let i = 0; i < N; i += 2) { const a = view(i); const p1 = pt(a, 1, za), p2 = pt(a, 1, zb); g.strokeStyle = Z.line; for (const [w9, a9] of [[Math.min(7, 5 / za), .22], [Math.min(2.6, 1.2 + .8 / za), 1]]) { const ga = g.globalAlpha; g.globalAlpha = ga * a9; g.lineWidth = w9; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.globalAlpha = ga; } }
  } g.globalAlpha = 1; ART.glow(W / 2, H / 2 - 20, 46, Z.wall2.length === 4 ? '#ffffff' : Z.wall2, .7); ART.puff(W / 2, H / 2 - 20, 5, '#ffffff');
  g.globalAlpha = 1;
  for (const s of stars) { const p = pt(s.a, s.r * .8, s.z); PP.rect(p[0], p[1], s.z < 6 ? 2 : 1, 1, '#ffffff99'); }
  /* objects far to near */
  const list = obs.filter(o => !o.done || o.k === 'wall').map(o => ({ o, z: o.z - dist })).filter(x => x.z > .6 && x.z < FAR).sort((a, b) => b.z - a.z);
  for (const { o, z } of list) {
    if (o.k === 'wall') { const s0 = Math.floor(o.s); for (let i = 0; i < o.n; i++) { const a1 = view(s0 + i), a2 = view(s0 + i + 1); quad(a1, a2, .62, .62, z + .5, z, Z.wall2); quad(a1, a2, 1, .62, z, z, Z.wall); quad(a1, a2, .7, .62, z, z, '#ffffff'); quad(a1, a2, 1, .94, z, z, 'rgba(20,8,60,.4)'); const m = (a1 + a2) / 2, h9 = (a2 - a1) * .16; quad(m - h9, m + h9, .88, .76, z, z, 'rgba(20,8,60,.55)'); g.strokeStyle = 'rgba(16,8,44,.9)'; g.lineWidth = Math.min(2.4, 2.4 / z); g.beginPath(); [pt(a1, 1, z), pt(a2, 1, z), pt(a2, .62, z), pt(a1, .62, z)].forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.stroke(); } }
    else if (o.k === 'orb') { if (o.done) continue; const a = view(o.s + .5), p = pt(a, .8, z), r = Math.max(1, 6 / z * 2.2); ART.glow(p[0], p[1], r * 2.6, '#ffd23f', .7); ART.puff(p[0], p[1], r * 1.2, K); ART.puff(p[0], p[1], r, '#ffd23f'); ART.puff(p[0] - r * .25, p[1] - r * .3, r * .5, '#fff8c8'); }
    else if (o.k === 'ring') { if (o.done) continue; for (const [w9, c9] of [[Math.max(3, 26 / z), 'rgba(95,255,176,.3)'], [Math.max(1.4, 12 / z), '#5fffb0'], [Math.max(.7, 4 / z), '#ffffff']]) { g.strokeStyle = c9; g.lineWidth = w9; g.beginPath(); for (let i = 0; i <= N; i++) { const p = pt(view(i), .9, z); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } }
  }
  /* ship */
  if (state !== 'title') { const p = pt(Math.PI / 2, .78, PZ); const by = Math.sin(PP.time * 5) * 1.2; if (state === 'play') for (const q of [-7, 0, 7]) { const l9 = (boost > 0 ? 17 : 9) + Math.sin(PP.time * 40 + q) * 2, c9 = boost > 0 ? '#5fffb0' : '#ff8ae0'; ART.glow(p[0] + q, p[1] + by + 13, 9, c9, .7); tri(g, [[p[0] + q - 2.4, p[1] + by + 11], [p[0] + q + 2.4, p[1] + by + 11], [p[0] + q, p[1] + by + 11 + l9]], c9); tri(g, [[p[0] + q - 1.2, p[1] + by + 11], [p[0] + q + 1.2, p[1] + by + 11], [p[0] + q, p[1] + by + 11 + l9 * .6]], '#ffffff'); }
    ART.put(shpA, p[0], p[1] + by, .38, { rot: -av * .05, a: inv > 0 ? .6 + Math.sin(PP.time * 14) * .25 : 1 }); }
  if (boost > 0) { for (let i = 0; i < 8; i++) { const a = PP.rnd(TAU), p1 = pt(a, .95, 2), p2 = pt(a, .95, 1); g.strokeStyle = '#ffffff88'; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); } }
  PP.drawParts();
  if (state === 'title') { ART.put(shpA, W / 2, 148 + Math.sin(PP.time * 2) * 3, .6, { rot: Math.sin(PP.time * 1.4) * .2 }); ART.title(['WARP TUBE'], 34, ['#ff8ae8'], PP.time, 4.4); if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO LAUNCH' : 'PRESS SPACE TO LAUNCH', W / 2, 92, { a: 'c', c: '#fff', sh: K }); if (best.best) PP.text('BEST ' + best.best, W / 2, 106, { a: 'c', c: '#ffd23f', sh: K }); PP.text(PP.isTouch ? 'TAP LEFT OR RIGHT SIDE TO SPIN' : '←→ SPIN AROUND THE TUBE', W / 2, 184, { a: 'c', c: '#fff', sh: K }); return; }
  /* hud */
  PP.text(Math.floor(dist) + '', 6, 6, { c: '#fff', s: 2, sh: K }); PP.text('WARP ' + (speed / 9).toFixed(1) + 'X', 6, 24, { c: boost > 0 ? '#5fffb0' : '#7fe3ff', sh: K });
  for (let i = 0; i < 3; i++) { const on = i < shields, X = W - 12 - i * 15; tri(g, [[X - 7, 5], [X + 7, 5], [X + 6, 14], [X, 21], [X - 6, 14]], K); tri(g, [[X - 5.6, 6.4], [X + 5.6, 6.4], [X + 4.8, 13.4], [X, 19], [X - 4.8, 13.4]], on ? '#5ac8ff' : '#4a4a74'); if (on) tri(g, [[X - 5.6, 6.4], [X, 6.4], [X, 19], [X - 4.8, 13.4]], '#b8ecff'); }
  PP.text('ORBS ' + orbs, W - 6, 24, { a: 'r', c: '#ffd23f', sh: K });
  if (zoneMsg > 0) PP.text(Z.n, W / 2, 50, { a: 'c', c: Z.wall, s: 2, sh: K });
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(16,10,56,.6)'); ART.panel(50, 34, 220, 114, '#24285c'); PP.rect(51, 35, 218, 26, '#ffb0a0'); PP.text('SHIP DOWN!', W / 2, 41, { a: 'c', c: K, s: 2 }); PP.text('DISTANCE ' + Math.floor(dist) + '   ORBS ' + orbs, W / 2, 74, { a: 'c', c: '#fff' }); PP.text('SCORE ' + score, W / 2, 92, { a: 'c', c: '#ffd23f', s: 2 }); PP.text(nb ? 'NEW BEST!' : 'BEST ' + best.best, W / 2, 122, { a: 'c', c: nb ? '#5fffb0' : '#7fe3ff' }); if (over <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO FLY AGAIN' : 'PRESS SPACE TO FLY AGAIN', W / 2, 160, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

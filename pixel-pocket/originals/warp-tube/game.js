/* Warp Tube - an original Pixel Pocket 3D tunnel racer */
const W = 320, H = 200;
PP.screen(W, H, '#070314'); PP.wide = 'in';
const g = PP.x; g.imageSmoothingEnabled = false;
const N = 16, TAU = Math.PI * 2, F = 150, PZ = 1.25, FAR = 34;
const pal = { k: '#0b0b14', w: '#fff', c: '#7fe3ff', C: '#2a8fbf', p: '#ff4fd8', P: '#a02a8a', y: '#ffd23f', g: '#9e9e9e', G: '#555' };
const SHIP = PP.sprite(['.......cc.......', '......cwwc......', '.....cCwwCc.....', '..p.cCCwwCCc.p..', '.pPcCCCCCCCCcPp.', 'pPPCCCCyyCCCCPPp', 'pP..CCC..CCC..Pp', '.....pp..pp.....'], pal, 2);
const ZONES = [
  { n: 'NEON DRIFT', a: '#2a0a5a', b: '#3a1070', line: '#ff4fd8', wall: '#ff4fd8', wall2: '#ffd23f' },
  { n: 'ICE CORE', a: '#082a4a', b: '#0b3a62', line: '#7fe3ff', wall: '#7fe3ff', wall2: '#fff' },
  { n: 'SOLAR FLARE', a: '#4a1a08', b: '#62240b', line: '#ffd23f', wall: '#ff9a3c', wall2: '#fff1a8' },
  { n: 'TOXIC LOOP', a: '#0a3a1a', b: '#0f4a22', line: '#5fffb0', wall: '#5fffb0', wall2: '#c98cff' },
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
  g.fillStyle = Z.b; g.fillRect(0, 0, W, H);
  /* tube, far to near */
  const step = 1, off = dist % (step * 2);
  for (let z = FAR; z > -1.5; z -= step) {
    let za = z - off, zb = za + step; if (zb < .35) continue; za = Math.max(.35, za);
    const band = Math.floor((dist + za) / step) % 2, fade = Math.min(1, 1.6 - za / FAR);
    g.globalAlpha = Math.max(0, fade);
    for (let i = 0; i < N; i++) { const a1 = view(i), a2 = view(i + 1); quad(a1, a2, 1, 1, zb, za, (i + band) % 2 ? Z.a : Z.b); }
    for (let i = 0; i < N; i += 2) { const a = view(i); const p1 = pt(a, 1, za), p2 = pt(a, 1, zb); g.strokeStyle = Z.line; g.lineWidth = 1; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); }
  }
  g.globalAlpha = 1;
  for (const s of stars) { const p = pt(s.a, s.r * .8, s.z); PP.rect(p[0], p[1], s.z < 6 ? 2 : 1, 1, '#ffffff99'); }
  /* objects far to near */
  const list = obs.filter(o => !o.done || o.k === 'wall').map(o => ({ o, z: o.z - dist })).filter(x => x.z > .6 && x.z < FAR).sort((a, b) => b.z - a.z);
  for (const { o, z } of list) {
    if (o.k === 'wall') { const s0 = Math.floor(o.s); for (let i = 0; i < o.n; i++) { const a1 = view(s0 + i), a2 = view(s0 + i + 1); quad(a1, a2, .62, .62, z + .5, z, Z.wall2); quad(a1, a2, 1, .62, z, z, Z.wall); } }
    else if (o.k === 'orb') { if (o.done) continue; const a = view(o.s + .5), p = pt(a, .8, z), r = Math.max(1, 6 / z * 2.2); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(p[0] - r / 3, p[1] - r / 3, Math.max(1, r / 2), Math.max(1, r / 2)); }
    else if (o.k === 'ring') { if (o.done) continue; g.strokeStyle = '#5fffb0'; g.lineWidth = Math.max(1, 3 / z * 3); g.beginPath(); for (let i = 0; i <= N; i++) { const p = pt(view(i), .9, z); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
  }
  /* ship */
  if (state !== 'title') { const p = pt(Math.PI / 2, .78, PZ); if (!(inv > 0 && Math.sin(PP.time * 30) > 0)) { g.save(); g.translate(Math.round(p[0]), Math.round(p[1])); g.rotate(-av * .04); g.drawImage(SHIP, -16, -10); g.restore(); }
    if (state === 'play') for (let i = 0; i < 3; i++) PP.rect(p[0] - 6 + i * 6 + PP.rnd(-1, 1), p[1] + 6 + PP.rnd(0, 4), 2, 2, boost > 0 ? '#5fffb0' : '#ff4fd8'); }
  if (boost > 0) { for (let i = 0; i < 8; i++) { const a = PP.rnd(TAU), p1 = pt(a, .95, 2), p2 = pt(a, .95, 1); g.strokeStyle = '#ffffff88'; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); } }
  PP.drawParts();
  if (state === 'title') { PP.text('WARP', W / 2, 40, { a: 'c', c: '#ff4fd8', s: 4, sh: '#000' }); PP.text('TUBE', W / 2, 74, { a: 'c', c: '#7fe3ff', s: 4, sh: '#000' }); if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO LAUNCH' : 'PRESS SPACE TO LAUNCH', W / 2, 120, { a: 'c', c: '#fff', sh: '#000' }); if (best.best) PP.text('BEST ' + best.best, W / 2, 134, { a: 'c', c: '#ffd23f', sh: '#000' }); PP.text(PP.isTouch ? 'TAP LEFT OR RIGHT SIDE TO SPIN' : '←→ SPIN AROUND THE TUBE', W / 2, 170, { a: 'c', c: '#fff', sh: '#000' }); return; }
  /* hud */
  PP.text(Math.floor(dist) + '', 6, 6, { c: '#fff', s: 2, sh: '#000' }); PP.text('WARP ' + (speed / 9).toFixed(1) + 'X', 6, 24, { c: boost > 0 ? '#5fffb0' : '#7fe3ff', sh: '#000' });
  for (let i = 0; i < 3; i++) { const on = i < shields; g.fillStyle = on ? '#7fe3ff' : '#333'; g.beginPath(); g.moveTo(W - 12 - i * 14, 6); g.lineTo(W - 6 - i * 14, 9); g.lineTo(W - 7 - i * 14, 16); g.lineTo(W - 12 - i * 14, 19); g.lineTo(W - 17 - i * 14, 16); g.lineTo(W - 18 - i * 14, 9); g.fill(); }
  PP.text('ORBS ' + orbs, W - 6, 24, { a: 'r', c: '#ffd23f', sh: '#000' });
  if (zoneMsg > 0) PP.text(Z.n, W / 2, 50, { a: 'c', c: Z.wall, s: 2, sh: '#000' });
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('SHIP DOWN!', W / 2, 46, { a: 'c', c: '#ff4fd8', s: 3, sh: '#000' }); PP.text('DISTANCE ' + Math.floor(dist) + '   ORBS ' + orbs, W / 2, 88, { a: 'c', c: '#fff' }); PP.text('SCORE ' + score, W / 2, 104, { a: 'c', c: '#ffd23f', s: 2 }); PP.text(nb ? 'NEW BEST!' : 'BEST ' + best.best, W / 2, 128, { a: 'c', c: nb ? '#5fffb0' : '#7fe3ff' }); if (over <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO FLY AGAIN' : 'PRESS SPACE TO FLY AGAIN', W / 2, 160, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

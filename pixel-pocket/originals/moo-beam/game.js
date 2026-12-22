/* Moo Beam - an original Pixel Pocket arcade game */
const W = 320, H = 200;
const g = ART.start(W, H, '#1a1c4c'), K = '#1a1a2a', GY = 172, UY = 42;
const { R: Q, el, oe, tri, line, art } = EDU;
const KINDS = { chick: { w: 7, h: 7, pts: 1, wt: 1.4 }, sheep: { w: 13, h: 10, pts: 2, wt: 1 }, cow: { w: 17, h: 12, pts: 3, wt: .8 }, gold: { w: 17, h: 12, pts: 10, wt: .7 } };
const NIGHTS = [
  { quota: 18, len: 60, lights: [[262, 150, .5, 1.6]], farmer: 0 },
  { quota: 24, len: 60, lights: [[262, 150, .6, 1.4], [40, GY, .45, 2.2]], farmer: 0 },
  { quota: 30, len: 60, lights: [[262, 150, .65, 1.2], [40, GY, .5, 2]], farmer: 1 },
  { quota: 36, len: 65, lights: [[262, 150, .75, 1.1], [40, GY, .55, 1.8], [160, GY, .4, 2.6]], farmer: 1 },
  { quota: 42, len: 65, lights: [[262, 150, .72, 1], [40, GY, .55, 1.6], [160, GY, .45, 2.4]], farmer: 2 },
  { quota: 48, len: 70, lights: [[262, 150, .9, .9], [40, GY, .7, 1.5], [160, GY, .55, 2.2]], farmer: 2 },
];
const UP = [{ n: 'BEAM POWER', c: [8, 16, 28] }, { n: 'ENGINE', c: [6, 14, 24] }, { n: 'BATTERY', c: [8, 16, 28] }];
let S = PP.load('moo-beam', { open: 1, coins: 0, up: [0, 0, 0], best: [] });
let state = 'menu', night = 0, ufo, animals, lights, farmers, pts, t, spot, energy, beam, clock = 0, msg = '', msgT = 0, result = null, ctl = null, stars = [], spawnT;
for (let i = 0; i < 60; i++) stars.push([Math.random() * W, Math.random() * 120, Math.random()]);
function addAnimal(k) { const A = KINDS[k]; animals.push({ k, x: 20 + Math.random() * (W - 40), y: GY - A.h, vx: 0, vy: 0, dir: Math.random() < .5 ? -1 : 1, walk: Math.random() * 3, lift: false, ground: true, wob: 0 }); }
function randKind() { const r = Math.random(); return r < .04 + night * .01 ? 'gold' : r < .35 ? 'cow' : r < .7 ? 'sheep' : 'chick'; }
function startNight(n) { night = n; const N = NIGHTS[n]; ufo = { x: W / 2, vx: 0 }; animals = []; for (let i = 0; i < 11; i++) addAnimal(randKind());
  lights = N.lights.map(([x, y, sp, ph]) => ({ x, y, sp, ph, a: 0 })); farmers = []; for (let i = 0; i < N.farmer; i++) farmers.push({ x: 60 + i * 180, dir: 1, sp: 22 + i * 6, a: 0 });
  result = null; pts = 0; t = N.len; spot = 0; energy = 1; beam = false; spawnT = 3; state = 'play'; msg = 'NIGHT ' + (n + 1) + ' - BEAM UP ' + N.quota + ' POINTS'; msgT = 2.4; PP.sfx('click'); }
const beamW = () => 14, liftV = () => 58 + S.up[0] * 16, ufoV = () => 110 + S.up[1] * 25, drain = () => .2 - S.up[2] * .04;
function lightAngle(L) { return -Math.PI / 2 + Math.sin(clock * L.sp + L.ph) * 1.05; }
function inLight(L, x, y, half) { const a = Math.atan2(y - L.y, x - L.x), d = a - L.a; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < half; }
const MUS_G = PP.genSong('moo-beam', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  t -= dt; if (t <= 0) return endNight(false);
  const c = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), b: PP.down('Space', 'ArrowDown', 'KeyS', 'beam') };
  const ax = (c.r ? 1 : 0) - (c.l ? 1 : 0); ufo.vx += ax * 600 * dt; ufo.vx *= Math.pow(.02, dt); ufo.vx = Math.max(-ufoV(), Math.min(ufoV(), ufo.vx)); ufo.x = Math.max(16, Math.min(W - 16, ufo.x + ufo.vx * dt));
  const wasBeam = beam; beam = c.b && energy > .02; if (beam) energy = Math.max(0, energy - drain() * dt); else energy = Math.min(1, energy + .3 * dt); if (beam && !wasBeam) PP.sfx('power');
  // lights and farmers
  let seen = false;
  lights.forEach(L => { L.a = lightAngle(L); if (inLight(L, ufo.x, UY, .09)) seen = true; });
  farmers.forEach(f => { f.x += f.dir * f.sp * dt; if (f.x < 20 || f.x > W - 20) f.dir *= -1; f.a = -Math.PI / 2 + Math.sin(clock * 1.3 + f.x * .01) * .5 + f.dir * .2; if (inLight({ x: f.x, y: GY - 12, a: f.a }, ufo.x, UY, .14)) seen = true; });
  if (seen) { spot += dt * .38; if (Math.random() < dt * 6) PP.sfx('tick'); } else spot = Math.max(0, spot - dt * .16);
  if (spot >= 1) return endNight(true);
  // animals
  animals.forEach(an => { const A = KINDS[an.k], under = beam && Math.abs(an.x - ufo.x) < beamW() / 2 + A.w / 3;
    if (under) { an.lift = true; an.ground = false; an.vy = -liftV() * A.wt; an.x += (ufo.x - an.x) * Math.min(1, dt * 3); an.wob += dt * 12; }
    else if (!an.ground) { an.lift = false; an.vy += 220 * dt; }
    else { an.walk -= dt; if (an.walk <= 0) { an.walk = 1 + Math.random() * 3; an.dir = Math.random() < .3 ? 0 : Math.random() < .5 ? -1 : 1; }
      // animals shuffle away from a nearby saucer shadow
      const near = Math.abs(an.x - ufo.x) < 40 ? Math.sign(an.x - ufo.x || 1) * .6 : 0; an.vx = (an.dir + near) * (an.k === 'chick' ? 22 : 12); an.x = Math.max(8, Math.min(W - 8, an.x + an.vx * dt)); }
    if (!an.ground) { an.y += an.vy * dt; if (an.y >= GY - A.h) { an.y = GY - A.h; an.ground = true; an.vy = 0; PP.sfx('tick'); } }
    if (an.y < UY + 6) { an.gone = true; pts += A.pts; PP.sfx(an.k === 'gold' ? 'win' : 'coin'); PP.floatText('+' + A.pts, ufo.x, UY - 14, an.k === 'gold' ? '#ffd23f' : '#9fffb0'); PP.burst(ufo.x, UY + 4, 10, ['#9fffb0', '#fff'], 50, .5, 10); } });
  animals = animals.filter(a => !a.gone);
  spawnT -= dt; if (spawnT <= 0 && animals.length < 13) { spawnT = 1.6; addAnimal(randKind()); const a = animals[animals.length - 1]; a.x = Math.random() < .5 ? -10 : W + 10; a.dir = a.x < 0 ? 1 : -1; a.walk = 4; }
  if (pts >= NIGHTS[night].quota && !result) { msg = 'QUOTA REACHED - KEEP GOING FOR BONUS'; msgT = 2; result = 'q'; PP.sfx('power'); }
}
function endNight(spotted) { const N = NIGHTS[night], ok = !spotted && pts >= N.quota; const earned = ok ? pts + (pts - N.quota) : Math.floor(pts / 2);
  S.coins += earned; if (ok) S.open = Math.max(S.open, night + 2); if (!S.best[night] || pts > S.best[night]) S.best[night] = pts; PP.save('moo-beam', S);
  result = { ok, spotted, pts, earned }; state = 'done'; PP.sfx(ok ? 'win' : 'lose'); }
// ---------- drawing ----------
/* farm animals at triple size, facing right; f 0-1 walking, 2 floating in the beam */
const beast = (k, f) => art('mb' + k + f, 72, 60, c => { const L = (x, y, h, q, w = 5) => { Q(c, x - 1, y, w + 2, h + 1, K); Q(c, x, y, w, h, q); }, st = f === 2 ? [3, 0, 3, 0] : f ? [0, 4, 3, 0] : [3, 0, 0, 4];
  if (k === 'chick') { [[31, 0], [38, 1]].forEach(([x, i]) => { const h = 9 - (f === 2 ? 0 : st[i + (f ? 1 : 0)] ? 3 : 0); Q(c, x, 47, 2, h, '#ff9a2a'); Q(c, x - 1, 46 + h, 6, 2, '#ff9a2a'); }); tri(c, [[24, 34], [12, 26], [16, 42]], K); tri(c, [[24, 35], [15, 30], [18, 41]], '#fff4e0'); oe(c, 32, 39, 12, 10, '#ffffff'); el(c, 29, 42, 6, 4, '#d8d4ec'); oe(c, 42, 28, 7, 8, '#ffffff'); [38, 42, 46].forEach((x, i) => oe(c, x, 19 - i % 2 * 2, 2, 2, '#f0403a')); tri(c, [[48, 26], [57, 30], [48, 33]], K); tri(c, [[49, 27], [55, 30], [49, 32]], '#ffb02a'); el(c, 48, 36, 1, 2, '#f0403a'); el(c, 44, 27, f === 2 ? 3 : 1, f === 2 ? 3 : 2, K); if (f === 2) el(c, 44, 27, 1, 1, '#ffffff'); return; }
  const gold = k === 'gold';
  if (k === 'sheep') { [20, 28, 40, 47].forEach((x, i) => L(x, 44, 12 - st[i], '#4a4258')); [[20, 34, 9], [32, 28, 10], [44, 34, 9], [32, 38, 13], [22, 40, 7], [43, 41, 7]].forEach(p => el(c, p[0], p[1], p[2] + 2, p[2] + 1, K)); [[20, 34, 9], [32, 28, 10], [44, 34, 9], [32, 38, 13], [22, 40, 7], [43, 41, 7]].forEach(p => el(c, p[0], p[1], p[2], p[2] - 1, '#f4f0ff')); [[24, 41], [34, 43], [42, 40]].forEach(p => el(c, p[0], p[1], 5, 2, '#ccc4e4')); [[18, 31], [30, 25], [40, 30]].forEach(p => el(c, p[0], p[1], 4, 2, '#ffffff')); oe(c, 55, 30, 7, 8, '#5a5068'); el(c, 53, 22, 6, 4, K); el(c, 53, 21, 5, 3, '#f4f0ff'); oe(c, 48, 28, 3, 2, '#5a5068'); const e = f === 2 ? 3 : 2; el(c, 57, 28, e, e, '#ffffff'); el(c, 58, 28, 1, e - 1, K); el(c, 59, 35, 2, 1, '#ff9ab0'); return; }
  const B = gold ? '#ffd23f' : '#fff8f0', S2 = gold ? '#d8901a' : '#3a3450', L2 = gold ? '#fff4b0' : '#ffffff', D = gold ? '#e0a82a' : '#d4ccdc'; line(c, 10, 28, 5, 40, K, 4); line(c, 10, 28, 5, 40, B, 2); oe(c, 5, 42, 2, 3, S2); [14, 22, 40, 48].forEach((x, i) => { L(x, 42, 14 - st[i], i % 2 ? B : D, 6); Q(c, x, 53 - st[i], 6, 3, S2); }); Q(c, 9, 21, 46, 26, K); Q(c, 7, 24, 50, 20, K); Q(c, 9, 25, 46, 18, B); Q(c, 11, 23, 42, 21, B); Q(c, 11, 23, 42, 3, L2); Q(c, 11, 41, 42, 3, D); el(c, 22, 30, 7, 5, S2); el(c, 40, 37, 6, 5, S2); el(c, 15, 40, 3, 2, S2); oe(c, 34, 45, 5, 3, '#ff9ab0'); if (gold) { Q(c, 17, 27, 3, 1, '#ffd88a'); }
  oe(c, 58, 22, 9, 9, B); el(c, 54, 16, 5, 3, S2); [[50, 11], [62, 10]].forEach(p => { line(c, p[0] + (p[0] < 56 ? 2 : -1), 15, p[0], p[1] - 2, K, 4); line(c, p[0] + (p[0] < 56 ? 2 : -1), 14, p[0], p[1] - 1, '#f0d8a0', 2); }); oe(c, 48, 19, 4, 2, S2); oe(c, 63, 28, 6, 5, '#ffb0c0'); el(c, 62, 28, 1, 1, '#a04a68'); el(c, 66, 28, 1, 1, '#a04a68'); const e = f === 2 ? 4 : 2; el(c, 60, 20, e, e, '#ffffff'); el(c, 61, 20, 1, 2, K); if (f === 2) el(c, 64, 32, 2, 2, '#a04a68'); Q(c, 50, 31, 8, 3, '#f0403a'); oe(c, 54, 36, 3, 3, '#ffc22b'); });
function animal(an) { const A = KINDS[an.k], fl = an.ground && Math.abs(an.vx) > 1 ? Math.floor(clock * 7 + an.x * .1) % 2 : 0, up = !an.ground; if (!up) ART.shade(an.x, GY + .4, A.w * .55, 1.6, .35); if (an.k === 'gold') ART.glow(an.x, an.y + 5, 17, '#ffd23f', .55 + Math.sin(clock * 6) * .15); if (an.vx < -.5) an.fl = 1; else if (an.vx > .5) an.fl = 0; ART.base(beast(an.k, up ? 2 : fl), an.x, an.y + A.h + (up ? 2 : 1.6), an.k === 'chick' ? .34 : an.k === 'sheep' ? .34 : .37, { flip: !!an.fl, rot: up ? Math.sin(an.wob) * .22 : 0 }); }
const ufoA = art('mbufo', 116, 84, c => { el(c, 58, 34, 25, 26, K); el(c, 58, 34, 23, 24, '#3a6a9a'); /* pilot */ line(c, 50, 22, 45, 12, K, 4); line(c, 66, 22, 71, 12, K, 4); line(c, 50, 22, 45, 12, '#5ae0a0', 2); line(c, 66, 22, 71, 12, '#5ae0a0', 2); oe(c, 45, 12, 2, 2, '#ffd23f'); oe(c, 71, 12, 2, 2, '#ffd23f'); oe(c, 58, 34, 14, 13, '#5ae0a0'); el(c, 52, 28, 5, 3, '#c0ffdc'); [52, 64].forEach(x => { el(c, x, 34, 4, 5, '#ffffff'); el(c, x + 1, 35, 2, 3, K); Q(c, x, 33, 1, 1, '#fff'); }); el(c, 58, 42, 4, 2, K); el(c, 58, 43, 2, 1, '#ff8a9a'); c.globalAlpha = .22; el(c, 58, 34, 23, 24, '#c0f4ff'); c.globalAlpha = .95; line(c, 42, 24, 48, 15, '#ffffff', 4); c.globalAlpha = 1;
  el(c, 58, 54, 54, 17, K); el(c, 58, 53, 52, 15, '#8a9ad0'); el(c, 58, 50, 48, 11, '#d0dcfa'); el(c, 58, 47, 36, 5, '#ffffff'); el(c, 58, 64, 36, 6, '#4a5690'); el(c, 58, 67, 22, 5, K); el(c, 58, 67, 20, 3, '#9affc8'); });
function saucer(x, y, b) { y += Math.sin(clock * 3) * 1.5; ART.glow(x, y + 6, b ? 30 : 20, '#8affc8', b ? .6 : .35); ART.put(ufoA, x, y - 4, .345, { rot: ufo && state === 'play' ? ufo.vx * .0012 : 0 }); for (let i = 0; i < 7; i++) { const a = (i - 3) / 3.4, X = x + Math.sin(a * 1.3) * 16.4, Y = y + 2 + Math.cos(a * 1.4) * 1.6, on = (Math.floor(clock * 8) + i) % 4 === 0; el(g, X, Y, 1.6, 1.5, K); el(g, X, Y, 1, 1, on ? '#ffffff' : ['#ff5a6a', '#ffd23f', '#5ad8ff', '#9fff7a', '#ff9aff', '#ffb02a', '#5affc8'][i]); } }
const farmA = f => art('mbfm' + f, 48, 84, c => { [[17, f ? 0 : 4], [27, f ? 4 : 0]].forEach(([x, q]) => { Q(c, x - 1, 54, 9, 25 - q, K); Q(c, x, 54, 7, 22 - q, '#3a5ab0'); Q(c, x - 1, 75 - q, 11, 6, K); Q(c, x, 76 - q, 9, 4, '#8a5030'); }); Q(c, 13, 34, 24, 24, K); Q(c, 15, 36, 20, 21, '#e84a3a'); Q(c, 17, 42, 16, 16, '#4a6ac8'); Q(c, 18, 35, 3, 9, '#4a6ac8'); Q(c, 29, 35, 3, 9, '#4a6ac8'); line(c, 14, 40, 9, 52, K, 7); line(c, 14, 40, 9, 51, '#e84a3a', 4); line(c, 35, 39, 42, 30, K, 7); line(c, 35, 39, 42, 31, '#e84a3a', 4); oe(c, 43, 28, 3, 3, '#f8d0a8'); Q(c, 40, 16, 8, 11, K); Q(c, 41, 18, 6, 8, '#8a94b8'); Q(c, 41, 17, 6, 2, '#fff8c0'); oe(c, 25, 24, 10, 10, '#f8d0a8'); el(c, 27, 30, 7, 4, '#e8e0d8'); Q(c, 26, 22, 2, 3, K); Q(c, 32, 22, 2, 3, K); oe(c, 30, 26, 2, 2, '#ffb090'); el(c, 25, 15, 17, 4, K); el(c, 25, 14, 16, 2, '#f0c860'); Q(c, 16, 4, 19, 11, K); Q(c, 17, 5, 17, 10, '#f0c860'); Q(c, 17, 11, 17, 3, '#d0503a'); });
const cone = (x, y, a, h, len, s) => { const m = g.createRadialGradient(x, y, 2, x, y, len); m.addColorStop(0, `rgba(255,246,180,${s})`); m.addColorStop(1, 'rgba(255,246,180,0)'); g.fillStyle = m; for (const q of [1, .55]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - h * q) * len, y + Math.sin(a - h * q) * len); g.lineTo(x + Math.cos(a + h * q) * len, y + Math.sin(a + h * q) * len); g.fill(); } };
function render() { ART.pace(); const N = NIGHTS[night], dawn = state === 'play' ? Math.max(0, 1 - t / 12) : 0;
  ART.bg('mbsky', c => { ART.sky(c, 0, 0, W, GY, '#161848', '#4a3a88', 16); const r = ART.rnd(8); for (let k = 0; k < 900; k++) { const x = r() * W, q = (r() - .5) * (r() + r()) * 40; c.globalAlpha = .5; Q(c, x, 96 - x * .22 + q, 1, 1, k % 3 ? '#5a4ea8' : '#8a78d8'); c.globalAlpha = 1; } el(c, 46, 34, 21, 21, '#2c2a6c'); el(c, 46, 34, 16, 16, '#fff4c8'); [[41, 29, 4, 3], [51, 38, 3, 3], [49, 27, 2, 1], [39, 39, 2, 2]].forEach(p => el(c, ...p, '#e0cc94')); });
  if (dawn > 0) { const m = g.createLinearGradient(0, 0, 0, GY); m.addColorStop(0, `rgba(120,80,150,${dawn * .5})`); m.addColorStop(1, `rgba(255,150,80,${dawn * .85})`); g.fillStyle = m; g.fillRect(0, 0, W, GY); }
  stars.forEach(([x, y, b], i) => { g.globalAlpha = (.4 + .6 * Math.abs(Math.sin(clock * b * 2 + x))) * (1 - dawn); const z = b > .85 ? 1.4 : .8; PP.rect(x, y, z, z, '#fff'); if (b > .92) { PP.rect(x - 1.6, y + .4, 4.6, .5, '#cfe0ff'); PP.rect(x + .4, y - 1.6, .5, 4.6, '#cfe0ff'); } }); g.globalAlpha = 1;
  ART.roll(ART.hills('mba', '#3a4488', { y: 120, trees: 'round', size: 6 }), 40, 76); ART.roll(ART.hills('mbb', '#2c4a6e', { y: 156, trees: 'round', size: 9, n: 22 }), 150, 76);
  ART.bg('mbfarm', c => { /* barn */ Q(c, 89, 127, 48, 46, K); Q(c, 90, 128, 46, 45, '#a83c4c'); for (let x = 94; x < 136; x += 5) Q(c, x, 128, 1, 45, '#7c2a40'); Q(c, 90, 128, 2, 45, '#cc5c60'); tri(c, [[84, 130], [92, 114], [113, 101], [134, 114], [142, 130]], K); tri(c, [[87, 128], [94, 115], [113, 103], [132, 115], [139, 128]], '#54406c'); tri(c, [[87, 128], [94, 115], [113, 103], [113, 106], [96, 117], [90, 128]], '#8068a0'); Q(c, 106, 113, 14, 12, K); Q(c, 107, 114, 12, 10, '#ffd86a'); Q(c, 112, 114, 2, 10, K); Q(c, 107, 114, 12, 2, '#fff4b8'); Q(c, 101, 144, 25, 29, K); Q(c, 102, 145, 23, 28, '#7c2a40'); Q(c, 113, 145, 1, 28, K); [[103, 146, 112, 171], [115, 146, 124, 171]].forEach(p => { line(c, p[0], p[1], p[2], p[3], '#f0dcc0'); line(c, p[2], p[1], p[0], p[3], '#f0dcc0'); }); Q(c, 102, 145, 23, 2, '#f0dcc0');
    /* silo */ Q(c, 144, 122, 17, 51, K); Q(c, 145, 123, 15, 50, '#7c8cc0'); Q(c, 146, 123, 3, 50, '#b0c0ec'); Q(c, 156, 123, 4, 50, '#54649c'); for (let y = 132; y < 172; y += 10) Q(c, 145, y, 15, 1, '#54649c'); el(c, 152, 122, 9, 8, K); el(c, 152, 122, 7, 6, '#d05060'); Q(c, 143, 122, 19, 2, K);
    /* house */ Q(c, 239, 147, 43, 26, K); Q(c, 240, 148, 41, 25, '#8c9cd0'); for (let y = 151; y < 172; y += 4) Q(c, 240, y, 41, 1, '#6c7cb4'); Q(c, 268, 128, 8, 14, K); Q(c, 269, 129, 6, 13, '#a05868'); tri(c, [[233, 151], [260, 129], [288, 151]], K); tri(c, [[237, 149], [260, 131], [284, 149]], '#54406c'); tri(c, [[237, 149], [260, 131], [260, 134], [241, 149]], '#8068a0'); [[245, 154], [267, 154]].forEach(([x, y]) => { Q(c, x, y, 11, 10, K); Q(c, x + 1, y + 1, 9, 8, '#ffd86a'); Q(c, x + 1, y + 1, 9, 2, '#fff4b8'); Q(c, x + 5, y + 1, 1, 8, K); }); Q(c, 257, 158, 9, 15, K); Q(c, 258, 159, 7, 14, '#a05868');
    /* field and fence */ Q(c, 0, GY, W, 40, '#2f6a58'); Q(c, 0, GY, W, 1, '#7ad08a'); Q(c, 0, GY + 1, W, 2, '#4a9a6a'); Q(c, 0, GY + 13, W, 20, '#24544c'); const r = ART.rnd(5); for (let k = 0; k < 170; k++) { const x = r() * W, y = GY + 5 + r() * 22; line(c, x, y, x - 1, y - 2, k % 2 ? '#4a9a6a' : '#1f4a48'); } for (let k = 0; k < 16; k++) el(c, r() * W, GY + 6 + r() * 18, 1, 1, ['#ffd23f', '#ff9ac0', '#ffffff'][k % 3]); [GY - 9, GY - 4].forEach(y => { Q(c, 0, y - 1, W, 4, K); Q(c, 0, y, W, 2, '#8c7088'); }); for (let x = 4; x < W; x += 20) { Q(c, x - 1, GY - 13, 5, 14, K); Q(c, x, GY - 12, 3, 13, '#a88ca0'); Q(c, x, GY - 12, 1, 13, '#ccb4c4'); } });
  ART.glow(113, 119, 17, '#ffd86a', .35); ART.glow(250, 159, 14, '#ffd86a', .3); ART.glow(272, 159, 14, '#ffd86a', .3); for (let i = 0; i < 9; i++) { const x = (i * 41 + Math.sin(clock * .7 + i) * 14 + 320) % W, y = 158 + Math.sin(clock * 1.1 + i * 2) * 12; if (Math.sin(clock * 2 + i * 3) > .1) ART.glow(x, y, 4, '#e8ff8a', .9); }
  if (state === 'menu') return menu();
  if (state === 'shop') return shop();
  // search lights
  lights.forEach(L => { cone(L.x, L.y, L.a, .09, 270, .3); g.save(); g.translate(L.x, L.y); g.rotate(L.a); PP.rect(-6, -4.6, 11, 9.2, K); PP.rect(-5, -3.6, 8, 7.2, '#8a96c4'); PP.rect(-5, -3.6, 8, 1.6, '#dce6ff'); PP.rect(3, -3.6, 1.6, 7.2, '#fff8c0'); g.restore(); if (L.y >= GY) { PP.rect(L.x - 6, L.y + 2, 12, 4, K); PP.rect(L.x - 5, L.y + 2.6, 10, 2.4, '#5a6494'); } ART.glow(L.x + Math.cos(L.a) * 4, L.y + Math.sin(L.a) * 4, 9, '#fff4a0', .8); });
  farmers.forEach(f => { cone(f.x + f.dir * 6, GY - 16, f.a, .14, 175, .26); ART.shade(f.x, GY + .4, 7, 1.6, .35); ART.base(farmA(Math.floor(clock * 6) % 2), f.x, GY + 1, .36, { flip: f.dir < 0 }); });
  if (beam) { const bw = beamW(), y0 = UY + 6; ART.glow(ufo.x, GY, 24, '#8affc8', .6); const m = g.createLinearGradient(0, y0, 0, GY); m.addColorStop(0, 'rgba(190,255,220,.75)'); m.addColorStop(1, 'rgba(120,255,190,.28)'); g.fillStyle = m; g.beginPath(); g.moveTo(ufo.x - 6, y0); g.lineTo(ufo.x + 6, y0); g.lineTo(ufo.x + bw, GY); g.lineTo(ufo.x - bw, GY); g.fill(); g.lineWidth = 1.4; for (let k = 0; k < 6; k++) { const y = GY - ((clock * 70 + k * 22) % (GY - y0)), q = (y - y0) / (GY - y0), w = 6 + (bw - 6) * q; g.strokeStyle = `rgba(240,255,248,${.35 + q * .5})`; g.beginPath(); g.ellipse(ufo.x, y, w, w * .22, 0, 0, 7); g.stroke(); } for (let k = 0; k < 9; k++) { const p = (clock * 1.2 + k * .11) % 1, y = GY - p * (GY - y0); PP.rect(ufo.x + Math.sin(k * 2.4 + clock) * bw * (1 - p * .6) * .8, y, 1.2, 1.2, '#ffffff'); } }
  animals.forEach(animal);
  saucer(ufo.x, UY, beam);
  PP.drawParts();
  // HUD
  ART.hud(13);
  PP.text('NIGHT ' + (night + 1), 4, 3, { c: '#fff' }); PP.text(pts + '/' + N.quota, 70, 3, { c: pts >= N.quota ? '#9fffb0' : '#ffd23f' });
  PP.text('BEAM', 122, 3, { c: '#9fffd0' }); ART.bar(149, 3, 42, 7, energy, energy > .25 ? '#5ad8a0' : '#ff9a5a');
  PP.text('SEEN', 198, 3, { c: '#ffb0a0' }); ART.bar(224, 3, 42, 7, spot, spot > .7 ? '#ff3a3a' : '#ffd23f');
  PP.text(Math.ceil(t), 316, 3, { a: 'r', c: t < 10 ? '#ff9a5a' : '#fff' });
  if (msgT > 0) PP.text(msg, W / 2, 20, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(16,16,60,.5)'); const r = result; ART.panel(28, 26, 264, 116); PP.rect(30, 28, 260, 23, r.ok ? '#8ae06a' : '#ffb0a0');
    PP.text(r.ok ? 'NIGHT COMPLETE!' : r.spotted ? 'SPOTTED!' : 'THE SUN CAME UP', W / 2, 33, { a: 'c', s: 2, c: K });
    PP.text('POINTS ' + r.pts + ' OF ' + NIGHTS[night].quota, W / 2, 62, { a: 'c', c: K }); PP.text('+' + r.earned + ' STAR COINS', W / 2, 74, { a: 'c', c: '#a86a00' });
    PP.text(r.ok ? 'EXTRA POINTS EARN DOUBLE COINS' : r.spotted ? 'STAY OUT OF THE SEARCHLIGHTS' : 'BEAM UP ANIMALS FASTER', W / 2, 88, { a: 'c', c: '#6a6a8a' });
    if (PP.button('UPGRADES', 40, 110, 76, 22, { fill: '#9fffd0' })) state = 'shop';
    if (PP.button(r.ok && night < NIGHTS.length - 1 ? 'NEXT NIGHT' : 'TRY AGAIN', 122, 110, 76, 22, { fill: '#8ae06a' })) startNight(r.ok && night < NIGHTS.length - 1 ? night + 1 : night);
    if (PP.button('NIGHTS', 204, 110, 76, 22, { fill: '#8ad4ff' })) state = 'menu'; PP.drawParts(); }
  if (state === 'play' && PP.isTouch) PP.drawV();
}
function shop() { PP.rect(0, 0, W, H, 'rgba(16,16,60,.6)');
  PP.text('SAUCER UPGRADES', W / 2, 12, { a: 'c', s: 2, c: '#9fffd0', sh: K }); PP.text('STAR COINS ' + S.coins, W / 2, 34, { a: 'c', c: '#ffd23f' });
  UP.forEach((u, i) => { const y = 50 + i * 36, lv = S.up[i], cost = u.c[lv]; ART.panel(30, y - 2, 260, 32); PP.text(u.n, 40, y + 4, { c: K }); for (let k = 0; k < 3; k++) { PP.rect(40 + k * 14, y + 16, 12, 8, K); PP.rect(41 + k * 14, y + 17, 10, 6, k < lv ? '#3ad89a' : '#d0c8b8'); if (k < lv) PP.rect(41 + k * 14, y + 17, 10, 2, '#b0ffd8'); }
    if (lv < 3) { if (PP.button('BUY ' + cost, 200, y + 2, 80, 22, { disabled: S.coins < cost, fill: '#ffd23f' })) { S.coins -= cost; S.up[i]++; PP.save('moo-beam', S); PP.sfx('coin'); } } else PP.text('MAX', 240, y + 9, { a: 'c', c: '#1f8a42' }); });
  PP.text('POWER LIFTS - ENGINE FLIES - BATTERY BEAMS LONGER', W / 2, 160, { a: 'c', c: '#fff', sh: K });
  if (PP.button('BACK', 120, 172, 80, 22)) state = result && result.pts != null ? 'done' : 'menu'; }
function menu() {
  ART.title(['MOO BEAM'], 6, ['#8affc8'], clock, 3.8); saucer(W / 2 + Math.sin(clock) * 60, 54, true);
  PP.text(PP.isTouch ? 'FLY WITH THE ARROWS - HOLD BEAM TO LIFT' : 'ARROWS TO FLY - HOLD SPACE TO BEAM UP ANIMALS', W / 2, 69, { a: 'c', c: '#fff', sh: K });
  NIGHTS.forEach((N, i) => { const x = 14 + (i % 3) * 100, y = 80 + Math.floor(i / 3) * 40, open = i < S.open;
    if (PP.button(open ? 'NIGHT ' + (i + 1) : 'LOCKED', x, y, 92, 34, { disabled: !open, fill: '#9fffd0' })) startNight(i);
    if (open) PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'NEED ' + N.quota, x + 46, y + 23, { a: 'c', c: '#2a4a3a' }); });
  if (PP.button('UPGRADES ' + S.coins, 110, 172, 100, 22, { fill: '#ffd23f' })) { result = null; state = 'shop'; }
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: '←' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: '→' }, { k: 'beam', x: 262, y: 150, w: 54, h: 46, label: 'BEAM' }]);
PP.loop(update, render);

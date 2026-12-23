/* Pedal Peaks - an original Pixel Pocket BMX racer */
const W = 320, H = 180;
const g = ART.start(W, H, '#7fc8ff'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const TRAILS = [
  { n: 'GREEN VALLEY', len: 2600, amp: 26, ramps: 4, sky: ['#7fc8ff', '#d8f0ff'], grass: '#5fb04a', dirt: '#8a5a2e', hill: '#9ad08a', medals: [0, 0, 0] },
  { n: 'DUSTY CANYON', len: 3000, amp: 38, ramps: 6, sky: ['#ffb36b', '#ffe3b0'], grass: '#d9a05a', dirt: '#a0582e', hill: '#e0a070', medals: [0, 0, 0] },
  { n: 'PINE RIDGE', len: 3400, amp: 46, ramps: 7, sky: ['#6fb0e0', '#cfe8f8'], grass: '#3f8a3a', dirt: '#6b4a2e', hill: '#5a9a6a', medals: [0, 0, 0] },
  { n: 'SNOW CAPS', len: 3800, amp: 52, ramps: 8, sky: ['#9fc0e0', '#eef6fc'], grass: '#f4f8fc', dirt: '#8a9aaa', hill: '#cfdcea', medals: [0, 0, 0] },
  { n: 'SUNSET PEAKS', len: 4200, amp: 60, ramps: 10, sky: ['#ff7a6b', '#ffd08a'], grass: '#c06a8a', dirt: '#5a2a3a', hill: '#e08a8a', medals: [0, 0, 0] },
];
/* medal times (seconds), from test runs */
[[14, 17, 21], [16, 20, 25], [18, 22, 27], [23, 28, 35], [25, 30, 37]].forEach((m, i) => TRAILS[i].medals = m);
let save = PP.load('pedal-peaks', { best: {}, medal: {} });
let terrain = [], TR, sel = 0, state = 'menu', b, t = 0, cd = 0, msg = '', msgT = 0, camX = 0, camY = 0, finalT = 0, finalM = 3, newBest = false, bonus = 0, crashT = 0, clouds = [];
for (let i = 0; i < 8; i++) clouds.push([PP.rnd(0, 600), PP.rnd(10, 60)]);
const STEP = 8;
function build(tr) {
  TR = tr; terrain = []; let seedA = PP.rnd(0, 9), seedB = PP.rnd(0, 9);
  const N = Math.ceil((tr.len + 600) / STEP);
  for (let i = 0; i < N; i++) { const x = i * STEP, ramp = 0; let y = 130 - Math.sin(x * .004 + seedA) * tr.amp * .6 - Math.sin(x * .011 + seedB) * tr.amp * .4; if (x < 200) y = 130 + (y - 130) * x / 200; terrain.push(y); }
  /* ramps: steep kickers */
  for (let r = 0; r < tr.ramps; r++) { const at = Math.floor((300 + (tr.len - 500) * (r + .5) / tr.ramps) / STEP), L = 6; for (let k = 0; k < L; k++) terrain[at + k] -= (k / L) * (k / L) * 26; for (let k = L; k < L + 10; k++) terrain[at + k] += 0; terrain[at + L] = terrain[at + L - 1]; for (let k = L + 1; k < L + 14; k++) terrain[at + k] = terrain[at + k] + 0; }
}
const hAt = x => { const i = Math.floor(x / STEP), f = x / STEP - i; const a = terrain[Math.max(0, i)] ?? 130, c = terrain[Math.max(0, i + 1)] ?? 130; return a + (c - a) * f; };
const slopeAt = x => Math.atan2(hAt(x + 4) - hAt(x - 4), 8);
function start(i) { sel = i; build(TRAILS[i]); b = { x: 40, y: hAt(40), vx: 0, vy: 0, a: 0, ground: true, spin: 0, wheel: 0, checkX: 40 }; t = 0; bonus = 0; crashT = 0; state = 'count'; cd = 2.4; camX = 0; PP.sfx('click'); }
const MUS_G = PP.genSong('pedal-peaks', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.hit(...PP.K.U)) sel = (sel + 4) % 5; if (PP.hit(...PP.K.D)) sel = (sel + 1) % 5; if (PP.hit(...PP.K.A)) { if (unl(sel)) start(sel); else PP.sfx('lose'); } return; }
  if (state === 'done') { cd -= dt; if (cd < 0 && (PP.hit(...PP.K.A) || PP.ptr.hit)) { state = 'menu'; PP.sfx('click'); } return; }
  PP.vbuttons([{ k: 'ArrowLeft', x: 4, y: H - 48, w: 44, h: 44, label: '↺' }, { k: 'ArrowRight', x: 52, y: H - 48, w: 44, h: 44, label: '↻' }, { k: 'Space', x: W - 60, y: H - 48, w: 56, h: 44, label: 'PEDAL' }]);
  if (state === 'count') { cd -= dt; if (cd <= 0) { state = 'ride'; PP.sfx('power'); } return; }
  t += dt; if (msgT > 0) msgT -= dt;
  if (crashT > 0) { crashT -= dt; if (crashT <= 0) { b.x = b.checkX; b.y = hAt(b.x) - 1; b.vx = 0; b.vy = 0; b.a = slopeAt(b.x); b.ground = true; b.spin = 0; } return; }
  const pedal = PP.down(...PP.K.A, 'ArrowUp', 'KeyW', 'KeyD') && !(PP.down('KeyD') && !PP.down(...PP.K.A)), rotL = PP.left(), rotR = PP.down('ArrowRight');
  if (b.ground) {
    const s = slopeAt(b.x), sp = b.vx * Math.cos(s) + b.vy * Math.sin(s);
    let ns = sp + (pedal ? 95 : 0) * dt + 260 * Math.sin(s) * dt - sp * .25 * dt; if (PP.left() && !pedal) ns -= 60 * dt; ns = PP.clamp(ns, -40, 230);
    b.vx = Math.cos(s) * ns; b.vy = Math.sin(s) * ns; b.a = s; b.checkX = b.x > b.checkX + 200 ? b.x - 20 : b.checkX;
    b.x += b.vx * dt; b.y += b.vy * dt; const gy = hAt(b.x);
    /* leave ground if terrain falls away faster than we follow */
    if (b.y < gy - 1.5 || hAt(b.x + 6) - gy > 0 && b.vy < (hAt(b.x + b.vx * dt * 3) - gy) / (dt * 3) - 30) { b.ground = false; } else b.y = gy;
    if (b.ground && PP.hit('ArrowUp', 'KeyW', 'KeyJ') && false) {}
    b.wheel += ns * dt * .2;
  } else {
    b.vy += 300 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const r = (rotR ? 1 : 0) - (rotL ? 1 : 0); b.a += r * 6 * dt; b.spin += r * 6 * dt;
    if (b.y >= hAt(b.x)) {
      const s = slopeAt(b.x); let d = ((b.a - s) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      if (Math.abs(d) > .75) { crashT = 1.2; PP.sfx('hit'); PP.shake(6); msg = 'WIPEOUT!'; msgT = 1; PP.burst(b.x - camX, b.y - camY, 14, ['#8a5a2e', '#fff', '#e0503a'], 60); b.y = hAt(b.x); }
      else { const flips = Math.floor(Math.abs(b.spin) / (Math.PI * 2) + .15); if (flips > 0) { bonus += flips * 1.5; msg = (flips > 1 ? flips + 'X ' : '') + (b.spin > 0 ? 'FRONT' : 'BACK') + 'FLIP! -' + (flips * 1.5) + 'S'; msgT = 1.4; PP.sfx('win'); } else PP.sfx('tick');
        b.ground = true; b.y = hAt(b.x); const sp = b.vx * Math.cos(s) + b.vy * Math.sin(s); b.vx = Math.cos(s) * sp; b.vy = Math.sin(s) * sp; }
      b.spin = 0;
    }
  }
  camX += (b.x - 100 - camX) * Math.min(1, dt * 6); camY += (b.y - 110 - camY) * Math.min(1, dt * 4);
  if (b.x >= TR.len) { state = 'done'; cd = 1; finalT = Math.max(0, t - bonus); let m = 3; TR.medals.forEach((mt, i) => { if (finalT <= mt && m === 3) m = i; }); finalM = m; const k = TR.n; newBest = !save.best[k] || finalT < save.best[k]; if (newBest) save.best[k] = finalT; if (save.medal[k] === undefined || m < save.medal[k]) save.medal[k] = m; PP.save('pedal-peaks', save); PP.sfx(m < 3 ? 'win' : 'coin'); }
}
const unl = i => i === 0 || save.medal[TRAILS[i - 1].n] !== undefined && save.medal[TRAILS[i - 1].n] < 3;
const MC = ['#ffd23f', '#cfd8dc', '#d9884a'], MN = ['GOLD', 'SILVER', 'BRONZE'];
const shdD = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .8).toString(16).padStart(2, '0')).join('');
function drawBike() {
  const x = b.x - camX, y = b.y - camY; if (!b.ground) ART.shade(x, hAt(b.x) - camY + 1, 12, 2, .25); g.save(); g.translate(x, y); g.rotate(b.a); if (crashT > 0) { g.translate(0, -8); g.rotate(crashT * 6); g.translate(0, 8); } [-10, 10].forEach(q => ART.put(whA, q, -6, .33, { rot: b.wheel })); ART.put(bmxA, 0, -10, .33);
  const pd = Math.floor(Math.abs(b.wheel) * 1.4) % 2; ART.man(RDR, b.ground ? (pd ? 11 : 7) : 7, -2, -3 - (b.ground ? 0 : 2), 1.05); g.restore(); }
const RDR = { c: '#3f8af0', t: 'helmet', hc: '#ffd23f', p: '#2a3a7a', b: '#ffffff' };
const whA = art('ppwh', 42, 42, c => { el(c, 21, 21, 19, 19, K); el(c, 21, 21, 14, 14, '#c8d4ec'); el(c, 21, 21, 12, 12, '#7a86a8'); for (let k = 0; k < 4; k++) { const a = k * .785; line(c, 21 - Math.cos(a) * 12, 21 - Math.sin(a) * 12, 21 + Math.cos(a) * 12, 21 + Math.sin(a) * 12, '#e8f0ff', 2); } el(c, 21, 21, 4, 4, K); el(c, 21, 21, 2, 2, '#ffd23f'); });
const bmxA = art('ppbmx', 96, 54, c => { for (const [f, w] of [[K, 9], ['#f0483e', 5]]) { line(c, 18, 42, 44, 42, f, w); line(c, 44, 42, 70, 18, f, w); line(c, 44, 42, 36, 16, f, w); line(c, 36, 18, 70, 18, f, w); line(c, 18, 42, 36, 18, f, w - 1); line(c, 70, 14, 78, 42, f, w); } Q(c, 26, 8, 20, 8, K); Q(c, 28, 10, 16, 4, '#4a4a74'); line(c, 70, 18, 68, 4, K, 7); line(c, 62, 4, 78, 2, K, 8); line(c, 63, 4, 77, 2, '#ffd23f', 3); el(c, 44, 42, 6, 6, K); el(c, 44, 42, 4, 4, '#c8d4ec'); });
const PPS = [['#4aa8f8', '#d8f6ff', '#9adcb0', '#5ac07a', 'tree', '#6ac84a', '#a8703e'], ['#ff9a4a', '#ffeab0', '#f0b47a', '#d8804a', 'rock', '#f0b45a', '#b85e34'], ['#4a94dc', '#d4eefc', '#8accb0', '#3f9a6a', 'pine', '#52b04a', '#8a5a3c'], ['#6aa8e8', '#f0faff', '#c4dcf4', '#98bce4', 'fir', '#ffffff', '#7a90b8'], ['#e84a6a', '#ffd890', '#f0888a', '#b84a7a', 'palm', '#f07aa0', '#6a2e4a']];
const flgA = ['#f0483e', '#ffc22b', '#3f8af0'].map((f, i) => art('ppf' + i, 48, 66, c => { Q(c, 4, 2, 7, 64, K); Q(c, 6, 4, 3, 60, '#ffffff'); tri(c, [[10, 4], [46, 16], [10, 29]], K); tri(c, [[11, 8], [40, 16], [11, 25]], f); }));
function draw() {
  const tr = TR || TRAILS[sel]; if (!TR) build(tr);
  ART.pace(); const cx = state === 'menu' ? PP.time * 40 : camX, cy = state === 'menu' ? 0 : camY, n = TRAILS.indexOf(tr), Z = PPS[n];
  ART.bg('pps' + n, c => ART.sky(c, 0, 0, W, H, Z[0], Z[1], 16)); ART.glow(262, n === 4 ? 66 : 28, n === 4 ? 90 : 56, '#fff4b0', .8); ART.puff(262, n === 4 ? 66 : 28, n === 4 ? 18 : 10, '#fffbd8'); for (const c of clouds) ART.stand('cloud', ((c[0] - cx * .1 + PP.time * 2) % 640 + 640) % 640 - 40, c[1] + 14, .8, { a: n === 4 ? .7 : .95 });
  ART.roll(ART.hills('ppa' + n, Z[2], { y: 90, amp: 16, peaks: n === 0 ? 0 : 5, snow: n === 3 || n === 2, min: 50, max: 90 }), cx * .15, 46 - cy * .12, 150); ART.roll(ART.hills('ppb' + n, Z[3], { y: 110, amp: 22, trees: Z[4] === 'rock' ? 0 : Z[4], n: 26, size: .9, snow: n === 3 }), cx * .32, 66 - cy * .22, 170);
  { const tx = ART.turf('pp' + n, Z[5], Z[6]); for (let x = 0; x < W; x += 2) { const y = hAt(x + cx) - cy, u = Math.min(636, Math.floor((((x + cx) % 320) + 320) % 320) * 2); g.drawImage(tx, u, 0, 4, 200, x, y - 3, 2.35, 100); if (y + 96 < H) PP.rect(x, y + 96, 2.35, H, shdD(Z[6])); } }
  for (let k = Math.floor(cx / 50) - 1; k < Math.floor(cx / 50) + 9; k++) { const h = (k * 2654435761 >>> 0) % 100, x = k * 50 + h % 40 - cx, y = hAt(x + cx) - cy + 1; if (h < 30) ART.stand(Z[4] === 'rock' ? 'bush' : Z[4], x, y + 1, .8 + h * .014); else if (h < 50) ART.stand('rock', x, y + 1, .5); else if (h < 62) ART.base(flgA[h % 3], x, y + 1, .33); else if (h < 78) ART.stand('bush', x, y + 1, .42); }
  if (state === 'menu') return drawMenu();
  /* ramps marker & finish */
  const fx = TR.len - cx; if (fx > -10 && fx < W + 10) { const fy = hAt(TR.len) - cy; for (let y = 0; y < 30; y += 4) for (let i = 0; i < 2; i++) PP.rect(fx + i * 4, fy - 30 + y, 4, 4, ((y / 4 + i) % 2) ? '#fff' : K); PP.box(fx - 18, fy - 46, 46, 14, '#f0483e', K); PP.text('FINISH', fx + 5, fy - 42, { a: 'c', c: '#fff', sh: K }); }
  drawBike(); PP.drawParts();
  /* hud */
  PP.box(4, 4, 84, 24, '#24285ce0', K, '#7a8ad8'); PP.text(Math.max(0, t - bonus).toFixed(2), 82, 7, { a: 'r', c: '#fff' }); PP.text(TR.n, 8, 17, { c: '#ffd23f' });
  ART.bar(W / 2 - 58, 7, 120, 7, PP.clamp(b.x / TR.len, 0, 1), '#ffd23f');
  if (msgT > 0) PP.text(msg, W / 2, 30, { a: 'c', c: msg[0] === 'W' ? '#e0503a' : '#ffd23f', sh: K, s: 1 });
  if (state === 'count') { PP.text(cd > .8 ? 'READY...' : 'GO!', W / 2, 60, { a: 'c', c: '#fff', s: 3, sh: K }); PP.text(PP.isTouch ? 'PEDAL, SPIN IN THE AIR, LAND ON YOUR WHEELS' : 'SPACE PEDAL   ←→ SPIN IN THE AIR', W / 2, 92, { a: 'c', c: '#fff', sh: K }); PP.text('FLIPS TAKE 1.5S OFF YOUR TIME!', W / 2, 102, { a: 'c', c: '#ffd23f', sh: K }); }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.5)'); ART.panel(50, 14, 220, 132, '#24285c'); PP.rect(51, 15, 218, 28, finalM < 3 ? '#8ae06a' : '#ffb0a0'); PP.text('FINISH!', W / 2, 22, { a: 'c', c: K, s: 2 }); PP.text(finalT.toFixed(2) + ' SECONDS', W / 2, 54, { a: 'c', c: '#ffd23f', s: 2 }); if (bonus) PP.text('FLIP BONUS -' + bonus.toFixed(1), W / 2, 74, { a: 'c', c: '#7fe3ff' });
    if (finalM < 3) { tri(g, [[W / 2 - 12, 82], [W / 2 - 3, 82], [W / 2 + 3, 96], [W / 2 - 6, 98]], '#f0483e'); tri(g, [[W / 2 + 12, 82], [W / 2 + 3, 82], [W / 2 - 3, 96], [W / 2 + 6, 98]], '#3f8af0'); ART.puff(W / 2, 102, 11, K); ART.puff(W / 2, 102, 9.6, MC[finalM]); ART.puff(W / 2 - 3, 99, 4, '#ffffff99'); PP.text(MN[finalM] + ' MEDAL!', W / 2, 118, { a: 'c', c: MC[finalM] }); } else PP.text('BRONZE IS ' + TR.medals[2] + ' SECONDS - TRY AGAIN!', W / 2, 100, { a: 'c', c: '#fff' });
    if (newBest) PP.text('NEW BEST!', W / 2, 132, { a: 'c', c: '#5fd35f' }); if (cd < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
function drawMenu() {
  ART.title(['PEDAL PEAKS'], 9, ['#ffd23f'], PP.time, 3);
  TRAILS.forEach((s, i) => { const y = 40 + i * 25, on = sel === i, u = unl(i), m = save.medal[s.n]; ART.panel(60, y, 200, 21, on ? '#ffd23f' : u ? '#ffffff' : '#a8b0cc'); if (u) ART.stand(PPS[i][4], 214, y + 19, .36); PP.text(u ? s.n : 'LOCKED', 68, y + 7, { c: '#2a1a00' });
    if (m !== undefined && m < 3) { ART.puff(248, y + 10.5, 7, K); ART.puff(248, y + 10.5, 5.8, MC[m]); ART.puff(246.4, y + 8.6, 2.4, '#ffffff99'); } if (save.best[s.n]) PP.text(save.best[s.n].toFixed(1), 202, y + 7, { a: 'r', c: '#3f7ad9' });
    if (PP.tapped(60, y, 200, 21)) { if (sel === i || PP.isTouch) { if (u) start(i); else PP.sfx('lose'); } else { sel = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A TRAIL' : '↑↓ PICK A TRAIL, SPACE TO RIDE', W / 2, 168, { a: 'c', c: '#fff', sh: K });
}
PP.loop(update, draw);

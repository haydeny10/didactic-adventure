/* Pedal Peaks - an original Pixel Pocket BMX racer */
const W = 320, H = 180;
PP.screen(W, H, '#7fc8ff');
const g = PP.x; g.imageSmoothingEnabled = false;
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
function drawBike() {
  const x = Math.round(b.x - camX), y = Math.round(b.y - camY);
  g.save(); g.translate(x, y); g.rotate(b.a);
  if (crashT > 0) g.rotate(crashT * 6);
  const wheel = (wx) => { g.strokeStyle = '#1a1a2a'; g.lineWidth = 2; g.beginPath(); g.arc(wx, -5, 5, 0, 7); g.stroke(); g.fillStyle = '#9e9e9e'; const sa = b.wheel; g.fillRect(wx + Math.cos(sa) * 3 - .5, -5 + Math.sin(sa) * 3 - .5, 1, 1); g.fillRect(wx - Math.cos(sa) * 3 - .5, -5 - Math.sin(sa) * 3 - .5, 1, 1); };
  wheel(-8); wheel(8);
  g.strokeStyle = '#e0503a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -5); g.lineTo(-1, -6); g.lineTo(6, -12); g.moveTo(-1, -6); g.lineTo(-3, -12); g.lineTo(6, -12); g.lineTo(8, -5); g.stroke();
  g.fillStyle = '#1a1a2a'; g.fillRect(4, -15, 4, 2);
  /* rider */
  const pd = Math.sin(b.wheel) * 2; g.fillStyle = '#3f7ad9'; g.fillRect(-4, -20, 4, 9); g.fillStyle = '#22488a'; g.fillRect(-2 + pd, -12, 2, 6); g.fillRect(-1 - pd, -12, 2, 6); g.fillStyle = '#ffd23f'; g.fillRect(-4, -26, 6, 6); g.fillStyle = '#f2c7a1'; g.fillRect(0, -24, 2, 3); g.fillStyle = '#3f7ad9'; g.fillRect(0, -19, 6, 2);
  g.restore();
}
function draw() {
  const tr = TR || TRAILS[sel]; if (!TR) build(tr);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, tr.sky[0]); gr.addColorStop(1, tr.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cx = state === 'menu' ? PP.time * 40 : camX, cy = state === 'menu' ? 0 : camY;
  for (const c of clouds) { const x = ((c[0] - cx * .1) % 640 + 640) % 640 - 40; PP.rect(x, c[1], 30, 6, '#ffffffcc'); PP.rect(x + 6, c[1] - 4, 16, 4, '#ffffffcc'); }
  g.fillStyle = tr.hill; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, 100 - cy * .2 - Math.sin((x + cx * .3) * .015) * 22 - Math.sin((x + cx * .3) * .041) * 8); g.lineTo(W, H); g.fill();
  /* terrain */
  g.fillStyle = tr.dirt; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + STEP; x += 4) g.lineTo(x, Math.round(hAt(x + cx) - cy)); g.lineTo(W, H); g.fill();
  for (let x = 0; x <= W; x += 2) { const y = Math.round(hAt(x + cx) - cy); PP.rect(x, y, 2, 4, tr.grass); if (((x + Math.floor(cx)) % 14) === 0) PP.rect(x, y + 8, 2, 2, '#00000022'); }
  for (let k = Math.floor(cx / 50) - 1; k < Math.floor(cx / 50) + 9; k++) { const h = (k * 2654435761 >>> 0) % 100, x = k * 50 + h % 40 - cx, y = Math.round(hAt(x + cx) - cy) + 1; if (h < 30) { PP.rect(x - 1, y - 8, 2, 8, '#6b4a2e'); g.fillStyle = sel === 3 ? '#2e6b4a' : tr.grass; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x - 7, y - 6); g.lineTo(x + 7, y - 6); g.fill(); if (sel === 3) PP.rect(x - 2, y - 22, 4, 3, '#fff'); } else if (h < 50) { g.fillStyle = '#00000033'; g.beginPath(); g.arc(x, y - 2, 5, Math.PI, 0); g.fill(); PP.rect(x - 4, y - 5, 3, 2, '#ffffff55'); } else if (h < 62) { PP.rect(x, y - 10, 2, 10, '#fff'); PP.rect(x + 2, y - 10, 8, 5, ['#e0503a', '#ffd23f', '#3f7ad9'][h % 3]); } }
  if (state === 'menu') return drawMenu();
  /* ramps marker & finish */
  const fx = TR.len - cx; if (fx > -10 && fx < W + 10) { const fy = hAt(TR.len) - cy; for (let y = 0; y < 30; y += 4) for (let i = 0; i < 2; i++) PP.rect(fx + i * 4, fy - 30 + y, 4, 4, ((y / 4 + i) % 2) ? '#fff' : '#111'); PP.text('FINISH', fx + 4, fy - 40, { a: 'c', c: '#fff', sh: '#000' }); }
  drawBike(); PP.drawParts();
  /* hud */
  PP.box(4, 4, 80, 22, '#00000099', '#000'); PP.text(Math.max(0, t - bonus).toFixed(2) + 'S', 80, 8, { a: 'r', c: '#fff' }); PP.text(TR.n, 8, 17, { c: '#ffd23f' });
  PP.rect(W / 2 - 60, 8, 120, 4, '#00000066'); PP.rect(W / 2 - 60, 8, 120 * PP.clamp(b.x / TR.len, 0, 1), 4, '#ffd23f');
  if (msgT > 0) PP.text(msg, W / 2, 30, { a: 'c', c: msg[0] === 'W' ? '#e0503a' : '#ffd23f', sh: '#000', s: 1 });
  if (state === 'count') { PP.text(cd > .8 ? 'READY...' : 'GO!', W / 2, 60, { a: 'c', c: '#fff', s: 3, sh: '#000' }); PP.text(PP.isTouch ? 'PEDAL, SPIN IN THE AIR, LAND ON YOUR WHEELS' : 'SPACE PEDAL   ←→ SPIN IN THE AIR', W / 2, 92, { a: 'c', c: '#fff', sh: '#000' }); PP.text('FLIPS TAKE 1.5S OFF YOUR TIME!', W / 2, 102, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  if (state === 'done') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('FINISH!', W / 2, 20, { a: 'c', c: '#fff', s: 3 }); PP.text(finalT.toFixed(2) + ' SECONDS', W / 2, 54, { a: 'c', c: '#ffd23f', s: 2 }); if (bonus) PP.text('FLIP BONUS -' + bonus.toFixed(1) + 'S', W / 2, 74, { a: 'c', c: '#7fe3ff' });
    if (finalM < 3) { g.fillStyle = MC[finalM]; g.beginPath(); g.arc(W / 2, 100, 12, 0, 7); g.fill(); PP.text(MN[finalM] + ' MEDAL!', W / 2, 118, { a: 'c', c: MC[finalM] }); } else PP.text('BRONZE IS ' + TR.medals[2] + 'S - TRY AGAIN!', W / 2, 100, { a: 'c', c: '#fff' });
    if (newBest) PP.text('NEW BEST!', W / 2, 132, { a: 'c', c: '#5fd35f' }); if (cd < 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
function drawMenu() {
  g.fillStyle = '#00000055'; g.fillRect(0, 0, W, H);
  PP.text('PEDAL PEAKS', W / 2, 8, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' });
  TRAILS.forEach((s, i) => { const y = 40 + i * 25, on = sel === i, u = unl(i), m = save.medal[s.n]; PP.box(60, y, 200, 21, on ? '#ffd23f' : u ? '#fff' : '#9e9e9e', '#000'); PP.text(u ? s.n : 'LOCKED', 68, y + 7, { c: '#2a1a00' });
    if (m !== undefined && m < 3) { g.fillStyle = MC[m]; g.beginPath(); g.arc(246, y + 10, 6, 0, 7); g.fill(); } if (save.best[s.n]) PP.text(save.best[s.n].toFixed(1) + 'S', 234, y + 7, { a: 'r', c: '#3f7ad9' });
    if (PP.tapped(60, y, 200, 21)) { if (sel === i || PP.isTouch) { if (u) start(i); else PP.sfx('lose'); } else { sel = i; PP.sfx('click'); } } });
  PP.text(PP.isTouch ? 'TAP A TRAIL' : '↑↓ PICK A TRAIL, SPACE TO RIDE', W / 2, 168, { a: 'c', c: '#fff', sh: '#000' });
}
PP.loop(update, draw);

/* Cannon Cove - an original Pixel Pocket game */
const W = 320, H = 180, SEA = 134, CX = 34, CY = 104, GR = 120, COVE = 74;
const g = ART.start(W, H, '#7ac8f0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('cannon-cove', { stars: [] });
const save = () => PP.save('cannon-cove', S);
const SHIP = {
  sloop: { hp: 1, sp: 13, w: 26, h: 7, mast: 22, sail: '#f4ecd8', hull: '#8a5a32' },
  brig: { hp: 2, sp: 9.5, w: 36, h: 9, mast: 28, sail: '#f4ecd8', hull: '#6a4022' },
  galleon: { hp: 3, sp: 6.5, w: 48, h: 11, mast: 34, sail: '#e8d8b0', hull: '#5a3018' },
  raft: { hp: 1, sp: 17, w: 18, h: 4, mast: 12, sail: '#d8c890', hull: '#a87a4a', zig: 1 },
};
// [type, spawn time]; wind; barrels
const LV = [
  { n: 'CALM WATERS', wind: 0, s: [['sloop', 0], ['sloop', 7], ['sloop', 14]], bar: 0 },
  { n: 'A BIGGER BOAT', wind: 0, s: [['sloop', 0], ['brig', 5], ['sloop', 13], ['brig', 18]], bar: 1 },
  { n: 'HEADWIND', wind: -14, s: [['brig', 0], ['sloop', 6], ['sloop', 11], ['brig', 17]], bar: 1 },
  { n: 'THE GALLEON', wind: 8, s: [['galleon', 0], ['sloop', 8], ['brig', 14], ['sloop', 20]], bar: 1 },
  { n: 'RAFT RAIDERS', wind: -6, s: [['raft', 0], ['raft', 4], ['brig', 8], ['raft', 13], ['raft', 17]], bar: 2 },
  { n: 'TAILWIND', wind: 18, s: [['brig', 0], ['galleon', 5], ['sloop', 12], ['brig', 16], ['sloop', 22]], bar: 2 },
  { n: 'SQUALL', wind: -20, s: [['sloop', 0], ['brig', 4], ['raft', 9], ['galleon', 12], ['raft', 19], ['sloop', 23]], bar: 2, rain: 1 },
  { n: 'THE FLEET', wind: 10, s: [['galleon', 0], ['brig', 3], ['brig', 9], ['sloop', 14], ['galleon', 19], ['raft', 25]], bar: 2 },
  { n: 'GUSTY GAP', wind: 'gust', s: [['brig', 0], ['raft', 5], ['sloop', 8], ['galleon', 12], ['brig', 18], ['raft', 22], ['sloop', 26]], bar: 3 },
  { n: 'GRAND ARMADA', wind: 'gust', s: [['galleon', 0], ['brig', 4], ['raft', 8], ['galleon', 12], ['sloop', 16], ['brig', 20], ['raft', 24], ['galleon', 28]], bar: 3, sunset: 1 },
];
LV.forEach(l => { l.ammo = Math.ceil(l.s.reduce((a, [k]) => a + SHIP[k].hp, 0) * 1.6) + 2; });
let state = 'menu', L, li = 0, ships, balls, barrels, ammo, ang, pow, reload, t, queue, harbour, sunk, ended, endT, wind, drag = null, clock = 0, BOT = null, clouds = [];
for (let i = 0; i < 6; i++) clouds.push({ x: Math.random() * W, y: 12 + Math.random() * 40, w: 20 + Math.random() * 26 });
function start(i) {
  li = i; L = LV[i]; ships = []; balls = []; barrels = []; ammo = L.ammo; ang = -.6; pow = .6; reload = 0; t = 0; harbour = 3; sunk = 0; ended = 0; endT = 0;
  queue = L.s.map(([k, at]) => ({ k, at })); wind = L.wind === 'gust' ? 0 : L.wind;
  for (let b = 0; b < L.bar; b++) barrels.push({ x: 150 + b * 50 + Math.random() * 20, y: SEA, t: Math.random() * 6, vx: -2 - Math.random() * 2 });
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function windAt(tt) { return L.wind === 'gust' ? Math.sin(tt * .35) * 22 + Math.sin(tt * .9) * 6 : L.wind; }
function shipBoxes(s) {
  const d = SHIP[s.k], bob = Math.sin(s.t * 2) * 1;
  return [{ x: s.x - d.w / 2, y: SEA - d.h + bob, w: d.w, h: d.h + 2 }, { x: s.x - d.w * .3, y: SEA - d.h - d.mast + bob, w: d.w * .6, h: d.mast - 2 }];
}
function fire() {
  if (reload > 0 || ammo <= 0 || ended) return;
  const v = 90 + pow * 150;
  balls.push({ x: CX + Math.cos(ang) * 12, y: CY + Math.sin(ang) * 12, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v });
  ammo--; reload = .9; PP.sfx('boom'); PP.shake(3);
  PP.burst(CX + Math.cos(ang) * 14, CY + Math.sin(ang) * 14, 8, ['#fff', '#d8d8d8', '#ffb84a'], 40, .5, -20);
}
function stepBall(b, dt, w) { b.vx += w * dt; b.vy += GR * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
const MUS_G = PP.genSong('cannon-cove', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt;
  for (const c of clouds) { c.x += (4 + (state === 'play' ? windAt(t) * .3 : 0)) * dt; if (c.x > W + 30) c.x = -40; if (c.x < -50) c.x = W + 20; }
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  t += dt; wind = windAt(t); reload = Math.max(0, reload - dt);
  // aim input
  if (BOT) BOT(dt);
  else {
    if (PP.down('ArrowUp', 'KeyW')) ang = Math.max(-1.45, ang - 1.2 * dt);
    if (PP.down('ArrowDown', 'KeyS')) ang = Math.min(.15, ang + 1.2 * dt);
    if (PP.down('ArrowRight', 'KeyD')) pow = Math.min(1, pow + .7 * dt);
    if (PP.down('ArrowLeft', 'KeyA')) pow = Math.max(0, pow - .7 * dt);
    if (PP.hit('Space', 'Enter')) fire();
    const p = PP.ptr;
    if (p.hit && p.y > 14) drag = { x: p.x, y: p.y };
    if (drag && p.down) {
      const dx = drag.x - p.x, dy = drag.y - p.y, d = Math.hypot(dx, dy);
      if (d > 4) { ang = Math.max(-1.45, Math.min(.15, Math.atan2(dy, dx))); pow = Math.min(1, Math.max(0, (d - 4) / 70)); }
    }
    if (drag && !p.down) { const moved = Math.hypot(drag.x - p.x, drag.y - p.y); drag = null; if (moved > 6) fire(); }
  }
  // spawns
  while (queue.length && queue[0].at <= t) { const q = queue.shift(), d = SHIP[q.k]; ships.push({ k: q.k, x: W + d.w, hp: d.hp, t: Math.random() * 6, hitT: 0, sink: 0, zig: 0 }); }
  if (!queue.length && !ships.length) end('win');
  for (const s of ships) {
    s.t += dt; s.hitT = Math.max(0, s.hitT - dt);
    const d = SHIP[s.k];
    if (s.sink) { s.sink += dt; continue; }
    s.x -= d.sp * dt * (d.zig ? 1 + Math.sin(s.t * 1.5) * .6 : 1);
    if (s.x < COVE) { s.sink = .001; s.lost = 1; harbour--; PP.sfx('hit'); PP.shake(6); PP.floatText('THEY GOT IN!', 80, 90, '#ff6a6a'); if (harbour <= 0) end('lose'); }
  }
  ships = ships.filter(s => !s.sink || s.sink < 2.2);
  for (const b of barrels) { b.t += dt; b.x += b.vx * dt; if (b.x < COVE) b.x = W + 10; }
  for (const b of balls) {
    stepBall(b, dt, wind);
    for (const s of ships) { if (s.sink || b.done) continue;
      if (shipBoxes(s).some(r => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h)) {
        b.done = 1; s.hp--; s.hitT = .3; PP.sfx('hit'); PP.burst(b.x, b.y, 10, ['#8a5a32', '#ffb84a', '#fff'], 50, .6, 60);
        if (s.hp <= 0) { s.sink = .001; sunk++; PP.sfx('pop'); PP.floatText('SUNK!', s.x, SEA - 40, '#ffe066'); }
      } }
    for (const r of barrels) if (!b.done && Math.hypot(b.x - r.x, b.y - (r.y - 3)) < 7) { b.done = 1; r.x = W + 60 + Math.random() * 60; ammo += 3; PP.sfx('coin'); PP.floatText('+3 SHOT', b.x, b.y - 10, '#ffe066'); PP.burst(b.x, b.y, 8, ['#c8904a', '#ffe066'], 40, .5, 60); }
    if (!b.done && b.y > SEA + 2) { b.done = 1; PP.burst(b.x, SEA, 10, ['#e0f8ff', '#8ad8ff', '#fff'], 45, .6, 90); PP.sfx('pop'); }
    if (b.x > W + 40 || b.x < -20) b.done = 1;
  }
  balls = balls.filter(b => !b.done);
  if (!ended && ammo <= 0 && !balls.length && ships.some(s => !s.sink) ) end('lose');
}
function stars() { const left = ammo / L.ammo; return harbour < 3 ? 1 : left >= .45 ? 3 : left >= .25 ? 2 : 1; }
function end(r) {
  ended = r; endT = 0;
  if (r === 'win') { const st = stars(); S.stars[li] = Math.max(S.stars[li] || 0, st); save(); PP.sfx('win'); } else PP.sfx('lose');
}
// ---------- drawing ----------
function sky() { ART.pace(); const sun = L && L.sunset ? 1 : 0, rain = L && L.rain ? 1 : 0; ART.bg('ccs' + sun + rain, c => ART.sky(c, 0, 0, W, SEA + 6, sun ? '#ff7a6a' : rain ? '#5a6aa8' : '#3a9cf4', sun ? '#ffe8a0' : rain ? '#b0c0e4' : '#d4f6ff', 16)); if (!rain) { ART.glow(258, 34, 56, sun ? '#ffd27a' : '#fff4b0', .9); ART.puff(258, 34, 11, sun ? '#ff9a5a' : '#fffbdc'); }
  for (const c of clouds) ART.put(rain ? ART.tinted('cloud', '#5a6a9a', .55) : ART.deco('cloud'), c.x + c.w / 2, c.y + 4, c.w / 44, { a: .95 }); ART.put(islA, 226, SEA - 8, .3334, { a: sun ? .8 : 1 }); }
const islA = art('cci', 210, 60, c => { tri(c, [[0, 56], [30, 34], [70, 40], [104, 14], [140, 36], [176, 32], [210, 56]], '#4a8ab8'); tri(c, [[70, 40], [104, 14], [116, 24], [96, 44]], '#8ac0dc'); for (const x of [40, 160, 176]) { line(c, x, 36, x + 4, 14, '#3a6a98', 3); for (const [a, b] of [[-14, 4], [-9, -5], [8, -5], [15, 4]]) line(c, x + 4, 14, x + 4 + a, 14 + b, '#3a8a90', 4); } });
function sea() { const sun = L && L.sunset, [a, b, c] = sun ? ['#4a7ac0', '#3a62a8', '#2c4a8c'] : ['#2f94ec', '#2478d0', '#1a5cb0']; PP.rect(0, SEA, W, H - SEA, a); for (const [y, q, s] of [[14, b, 9], [30, c, 13]]) { PP.rect(0, SEA + y, W, H, q); for (let k = -1; k < 12; k++) { const x = (k * 30 + clock * s) % 360 - 20; g.fillStyle = q; g.beginPath(); g.ellipse(x, SEA + y + .4, 15, 2.6, 0, 0, 7); g.fill(); } } for (let i = 0; i < 26; i++) { const x = ((i * 47 + clock * 8 * (i % 2 ? 1 : -1)) % (W + 20) + W + 20) % (W + 20) - 10; PP.rect(x, SEA + 4 + (i * 7) % 40, 8 + (i % 3) * 3, 1, i % 3 ? 'rgba(255,255,255,.4)' : 'rgba(180,240,255,.7)'); } for (let x = 0; x < W; x += 4) PP.rect(x, SEA - 1.4 + Math.sin(clock * 2 + x * .07) * .8, 4.3, 2, '#e4fbff'); }
const clfA = art('ccc', 234, 252, c => { const P = [[0, 24], [186, 24], [196, 70], [210, 78], [216, 120], [232, 130], [234, 252], [0, 252]]; tri(c, P, K); tri(c, [[0, 27], [183, 27], [193, 72], [207, 80], [213, 122], [229, 132], [231, 252], [0, 252]], '#c89a6a'); const r = ART.rnd(4); c.save(); c.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 46; k++) { const x = r() * 226, y = 34 + r() * 216, w = 16 + r() * 28; tri(c, [[x, y], [x + w, y - 3], [x + w - 5, y + 11], [x + 5, y + 13]], k % 3 ? '#b08256' : '#e0b484'); } tri(c, [[183, 24], [234, 130], [234, 252], [204, 252]], 'rgba(80,30,60,.22)'); c.restore(); Q(c, 0, 18, 190, 16, K); Q(c, 0, 20, 188, 11, '#6ad04a'); Q(c, 0, 20, 188, 4, '#a8f078'); for (let x = 4; x < 184; x += 13) tri(c, [[x, 30], [x + 10, 30], [x + 5, 38 + x % 5]], '#4aa83a'); });
const fortA = art('ccf', 162, 84, c => { for (let x = 6; x < 150; x += 26) { Q(c, x, 0, 21, 20, K); Q(c, x + 3, 3, 15, 17, '#d8d0e4'); } Q(c, 3, 12, 156, 72, K); Q(c, 6, 15, 150, 66, '#c0b8d4'); Q(c, 6, 15, 150, 5, '#f0ecfa'); for (let y = 24; y < 80; y += 14) for (let x = 8 + (y / 14 % 2 | 0) * 12; x < 146; x += 24) { Q(c, x, y, 22, 1, '#8a82a8'); Q(c, x, y, 1, 13, '#8a82a8'); } Q(c, 22, 36, 24, 45, K); el(c, 34, 36, 12, 11, K); Q(c, 25, 38, 18, 43, '#a8683c'); el(c, 34, 37, 9, 8, '#a8683c'); Q(c, 33, 28, 2, 53, '#74442a'); Q(c, 116, 32, 16, 20, K); Q(c, 119, 35, 10, 14, '#ffd87a'); });
function cliff() { ART.put(clfA, 39, 146, .3334); ART.base(fortA, 27, 113, .3334); const wf = Math.sign(wind || .01), wl = 8 + Math.min(12, Math.abs(wind) * .6), wy = Math.sin(clock * 6); PP.rect(6, 66, 4, 26, K); PP.rect(7, 67, 2, 25, '#ffffff'); ART.puff(8, 66, 2.6, K); ART.puff(8, 66, 1.7, '#ffd23f'); const F = (o, c) => tri(g, [[8 + wf * o, 68 + o], [8 + wf * (wl + 2 - o * 2), 72 + wy], [8 + wf * o, 79 - o]], c); F(0, K); F(1.2, '#ff5a4a');
  for (const x of [COVE - 5, COVE + 7]) { PP.rect(x - 1, SEA - 2, 4, 14, K); PP.rect(x, SEA - 2, 2, 13, '#a8683c'); } PP.rect(COVE - 9, SEA - 5, 24, 5, K); PP.rect(COVE - 8, SEA - 4, 22, 3, '#e8a86a'); for (let k = 0; k < 4; k++) PP.rect(COVE - 3 + k * 5, SEA - 4, .7, 3, '#8a4e2c'); }
const canA = art('cccn', 72, 42, c => { Q(c, 4, 6, 46, 30, K); Q(c, 46, 9, 20, 24, K); Q(c, 60, 5, 11, 32, K); el(c, 6, 21, 6, 8, K); Q(c, 7, 9, 42, 24, '#5a628c'); Q(c, 46, 12, 16, 18, '#5a628c'); Q(c, 62, 8, 7, 26, '#8a94c4'); Q(c, 7, 11, 55, 6, '#a8b4e4'); Q(c, 7, 28, 55, 4, '#3a4068'); Q(c, 20, 7, 6, 28, '#ffc22b'); Q(c, 42, 8, 5, 26, '#ffc22b'); });
function cannon() { const r = reload > 0 ? -reload * 4 : 0; ART.put(canA, CX + Math.cos(ang) * (6 + r), CY + Math.sin(ang) * (6 + r), .3, { rot: ang }); tri(g, [[CX - 11, CY + 10], [CX - 6, CY], [CX + 5, CY], [CX + 11, CY + 10]], K); tri(g, [[CX - 9, CY + 9], [CX - 5, CY + 1.2], [CX + 4, CY + 1.2], [CX + 9, CY + 9]], '#c8783c'); for (const x of [-6, 6]) { ART.puff(CX + x, CY + 8.4, 4.4, K); ART.puff(CX + x, CY + 8.4, 3, '#e8a86a'); ART.puff(CX + x, CY + 8.4, 1.1, K); } }
const shpA = k => { const d = SHIP[k], w = d.w * 3, h = d.h * 3, m = d.mast * 3, X = 21, wd = w + 42, ht = h + m + 30, [hl, hi, hd] = { sloop: ['#c87a44', '#f0b07a', '#8a4e2c'], brig: ['#a85a3a', '#e08a5a', '#6e3426'], galleon: ['#8a4438', '#d07a54', '#5a2830'], raft: ['#d8a060', '#ffd49a', '#a06a3a'] }[k]; return art('ccs' + k, wd, ht, c => { const T = ht - h - 6, masts = k === 'galleon' ? [-30, 21] : k === 'brig' ? [-18, 21] : [0], cx = X + w / 2;
    for (const mx of masts) { const x = cx + mx, sw = k === 'raft' ? 34 : w * .36, sh = m * .7, y = T - m + 8; Q(c, x - 3, T - m, 8, m + 4, K); Q(c, x - 1, T - m + 2, 4, m, '#a8683c'); const S9 = (o, q) => { tri(c, [[x - sw / 2 - 2 + o, y + o], [x + sw / 2 - 2 - o, y + o], [x + sw / 2 + 3 - o, y + sh / 2], [x + sw / 2 - o, y + sh - o], [x - sw / 2 - 4 + o, y + sh - o], [x - sw / 2 - 9 + o, y + sh / 2]], q); }; S9(0, K); S9(3, k === 'raft' ? '#ffe4a0' : '#fff8ec'); c.save(); c.globalCompositeOperation = 'source-atop'; tri(c, [[x + sw * .12, y + 3], [x + sw / 2, y + 3], [x + sw / 2 + 3, y + sh / 2], [x + sw / 2, y + sh - 3], [x + sw * .16, y + sh - 3]], 'rgba(140,110,180,.28)'); c.restore(); const q = k === 'galleon' ? '#f0483e' : k === 'brig' ? '#3f7af0' : k === 'raft' ? '#e08a3a' : '#4ac06a'; Q(c, x - sw / 2 - 5, y + sh * .38, sw + 5, sh * .2, q); if (k === 'galleon' && mx < 0) { el(c, x - 2, y + sh * .34, 7, 7, K); el(c, x - 2, y + sh * .34, 5, 5, '#fff'); Q(c, x - 5, y + sh * .32, 2, 3, K); Q(c, x + 1, y + sh * .32, 2, 3, K); } }
    const fx = cx + masts[0]; tri(c, [[fx + 2, T - m - 2], [fx + 24, T - m + 5], [fx + 2, T - m + 12]], K); tri(c, [[fx + 3, T - m + 1], [fx + 19, T - m + 5], [fx + 3, T - m + 9]], k === 'galleon' ? '#f0483e' : '#3a3e78');
    const H9 = (o, q) => tri(c, [[X - 16 + o * 1.6, T + o], [X + w + 6 - o, T - (k === 'raft' ? 0 : 6) + o], [X + w - 2 - o, ht - 6], [X + w - 12, ht], [X + 12, ht], [X + 2 + o, ht - 6]], q); H9(0, K); H9(3, hl); c.save(); c.globalCompositeOperation = 'source-atop'; Q(c, 0, T, wd, 6, hi); Q(c, 0, ht - h * .3, wd, 40, hd); if (h > 18) for (let x = X + 12; x < X + w - 8; x += 21) { Q(c, x, T + h * .34, 11, 9, K); Q(c, x + 2, T + h * .34 + 2, 7, 5, '#ffc22b'); } c.restore(); }); };
function shipDraw(s) { const d = SHIP[s.k], bob = Math.sin(s.t * 2), sk = s.sink || 0, a = shpA(s.k); g.save(); g.beginPath(); g.rect(0, 0, W, SEA + 3); g.clip(); g.translate(s.x + (s.hitT > 0 ? Math.sin(s.hitT * 60) * 1.6 : 0), SEA + 2 + bob + sk * 16); g.rotate(s.lost ? 0 : sk * .25 + bob * .012); if (s.lost) g.globalAlpha = Math.max(0, 1 - sk); g.drawImage(a, -a.width / 6, -a.height / 3, a.width / 3, a.height / 3); g.restore(); for (let k = -2; k < 3; k++) ART.puff(s.x + k * d.w * .22, SEA + 2.5 + Math.sin(clock * 5 + k) * .8, 2.4, 'rgba(232,251,255,.9)'); if (!s.sink && d.hp > 1) for (let i = 0; i < d.hp; i++) ART.heart(s.x - (d.hp - 1) * 4 + i * 8, SEA - d.h - d.mast - 14, i < s.hp, .36); }
const brA = art('ccb', 33, 39, c => { Q(c, 3, 2, 27, 35, K); Q(c, 0, 8, 33, 23, K); Q(c, 5, 4, 23, 31, '#e08a4a'); Q(c, 2, 10, 29, 19, '#e08a4a'); Q(c, 7, 4, 5, 31, '#ffc08a'); Q(c, 2, 11, 29, 4, '#8a94c4'); Q(c, 2, 25, 29, 4, '#8a94c4'); el(c, 17, 20, 5, 5, K); el(c, 17, 20, 3, 3, '#ffe95a'); });
function barrelDraw(b) { const y = b.y + Math.sin(b.t * 3) * 1.2; ART.glow(b.x, y - 3, 13, '#ffe27a', .5); ART.put(brA, b.x, y - 3, .3334, { rot: Math.sin(b.t * 2) * .12 }); for (const x of [-4, 0, 4]) ART.puff(b.x + x, SEA + 2.6, 2, '#e4fbff'); }
function aimGuide() {
  const v = 90 + pow * 150, b = { x: CX + Math.cos(ang) * 12, y: CY + Math.sin(ang) * 12, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v };
  for (let i = 0; i < 9; i++) { for (let k = 0; k < 4; k++) stepBall(b, 1 / 60, 0); if (i > 1) { ART.puff(b.x, b.y, 2.1 - i * .12, 'rgba(26,26,60,' + (.6 - i * .05) + ')'); ART.puff(b.x, b.y, 1.4 - i * .08, '#ffffff'); } }
}
function render() { PP.pad(state === 'play' && !ended && { move: 'AIM', b: [['FIRE', 'Space']] });
  if (state === 'menu' || state === 'levels') return menu();
  sky(); sea(); cliff();
  for (const b of barrels) barrelDraw(b);
  for (const s of ships) shipDraw(s);
  cannon();
  if (!ended) aimGuide();
  for (const b of balls) { for (let k = 3; k > 0; k--) ART.puff(b.x - b.vx * .016 * k, b.y - b.vy * .016 * k, 2.4 - k * .5, 'rgba(255,255,255,.4)'); ART.puff(b.x, b.y, 3.4, K); ART.puff(b.x, b.y, 2.4, '#4a5078'); ART.puff(b.x - .8, b.y - .8, .9, '#d8e0ff'); }
  if (L.rain) {  for (let i = 0; i < 60; i++) { const x = (i * 53 + clock * 140 + wind * clock) % W, y = (i * 31 + clock * 220) % H; line(g, x, y, x + wind * .06, y + 6, 'rgba(230,240,255,.6)', 1); } }
  PP.drawParts();
  // HUD
  ART.hud(13);
  PP.text(L.n, 3, 3, { c: '#ffe066' });
  PP.text('SHOT ' + ammo, 110, 3, { c: ammo <= 3 ? '#ff8a6a' : '#fff' });
  PP.text('COVE', 160, 3, { c: '#8ad8ff' }); for (let i = 0; i < 3; i++) ART.heart(191 + i * 10, 6.5, i < harbour, .42);
  const wa = Math.round(wind); PP.text('WIND ' + (wa > 0 ? '>' : wa < 0 ? '<' : '') + Math.abs(wa), 232, 3, { c: '#c8e8ff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#8ad4ff' })) { state = 'levels'; return; }
  // power bar
  ART.bar(4, 16, 46, 7, pow, pow > .8 ? '#ff6a4a' : '#ffd23f');
  if (t < 5 && li === 0) { ART.panel(76, 149, 208, 27, '#24285c'); PP.text('DRAG BACK AND LET GO TO FIRE', 180, 154, { a: 'c', c: '#fff' }); PP.text('OR ARROWS TO AIM, SPACE TO FIRE', 180, 164, { a: 'c', c: '#8ad8ff' }); }
  if (ended && endT > .8) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(42, 34, 236, 102, '#24285c'); PP.rect(43, 35, 234, 22, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'COVE DEFENDED!' : harbour <= 0 ? 'THE PIRATES LANDED' : 'OUT OF SHOT', 160, 39, { a: 'c', s: 2, c: K });
    if (ended === 'win') { const st = stars(); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 66 + 6.8, i < st, 0.88); }
    PP.text('SHIPS SUNK ' + sunk + '   SHOT LEFT ' + ammo, 160, 88, { a: 'c', c: '#c8e8ff' });
    const nx = ended === 'win' && li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'RETRY', 72, 106, 84, 20, { fill: '#8ae06a' })) start(nx ? li + 1 : li);
    if (PP.button('LEVELS', 164, 106, 84, 20, { fill: '#8ad4ff' })) state = 'levels';
  }
}
function menu() {
  L = null; wind = 6; ang = -.5 + Math.sin(clock) * .2;
  sky(); sea(); cliff(); cannon();
  shipDraw({ k: 'galleon', x: 230 - (clock * 5) % 40, t: clock, hp: 3, hitT: 0 }); shipDraw({ k: 'sloop', x: 140 + Math.sin(clock * .4) * 10, t: clock + 1, hp: 1, hitT: 0 });
  if (state === 'menu') ART.title(['CANNON COVE'], 18, ['#ffd23f'], clock, 3.2);
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); if (state === 'menu') { ART.star(146, 54, 1, .5); PP.text(tot + '/' + LV.length * 3, 156, 51, { c: '#ffffff', sh: K }); }
  if (state === 'levels') return levels();
  if (PP.button('PLAY', 128, 70, 74, 22, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) state = 'levels';
}
function levels() {
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.3)'); ART.panel(8, 28, 304, 128, '#24285c');
  PP.text('PICK A BATTLE', 160, 10, { a: 'c', s: 2, c: '#fff', sh: K });
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 36 + Math.floor(i / 5) * 62, open = i === 0 || (S.stars[i - 1] || 0) > 0;
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 34, { fill: open ? '#8ad4ff' : '#8ad4ff', disabled: !open }) && open) start(i);
    PP.text(l.n.replace(/^(A|THE) /, '').split(' ')[0], x + 25, y + 38, { a: 'c', c: open ? '#ffffff' : '#a8b0d8' });
    for (let k = 0; k < 3; k++) ART.star(x + 13 + k * 12, y + 48 + 3.4, k < (S.stars[i] || 0), 0.44); });
  if (PP.button('BACK', 130, 160, 60, 16, { fill: '#8ad4ff' })) state = 'menu';
}
PP.loop(update, render);

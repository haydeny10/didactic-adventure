/* Carnival Corks - an original Pixel Pocket shooting gallery */
const W = 320, H = 200;
const g = ART.start(W, H, '#1a1a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const STALLS = [
  { n: 'TIN CANS', d: 'KNOCK THE PYRAMIDS DOWN', c: '#e05050' },
  { n: 'DUCK PARADE', d: 'LEAD YOUR SHOTS - GOLD DUCKS = 50', c: '#ffd23f' },
  { n: 'BALLOON WALL', d: 'POP BALLOONS - AVOID GREY DUDS', c: '#5ab0ff' },
  { n: 'STAR WHEELS', d: 'HIT EVERY PLATE ON THE WHEELS', c: '#b070e0' },
  { n: 'GRAND MIX', d: 'A BIT OF EVERYTHING!', c: '#5ad87a' }
];
// ticket targets per stall: 1, 2 and 3 tickets
const GOAL = [[1800, 3800, 6800], [1600, 3500, 3900], [650, 1450, 1950], [1000, 2300, 3500], [1650, 3600, 6000]];
const PRIZES = [{ n: 'TEDDY', at: 3 }, { n: 'BUNNY', at: 6 }, { n: 'ROCKET', at: 9 }, { n: 'DRAGON', at: 12 }, { n: 'UNICORN', at: 15 }];
let S = PP.load('carnival-corks', { stars: [], best: [] });
const save = () => PP.save('carnival-corks', S);
let state = 'menu', si = 0, tg = [], corks = [], ammo = 6, reload = 0, score = 0, combo = 0, time = 45, clock = 0, spawnT = 0, endT = 0, aim = { x: 160, y: 100 }, shots = 0, hits = 0, puffs = [], gunA = 0, recoil = 0, msg = '', msgT = 0;
let botFire = null, respawn = [];
const SHELF = [98, 156];
function start(i) { si = i; tg = []; corks = []; puffs = []; ammo = 6; reload = 0; score = 0; combo = 0; time = 45; spawnT = 0; endT = 0; shots = 0; hits = 0; respawn = []; state = 'play'; setup(); msg = STALLS[i].d; msgT = 2.5; PP.sfx('click'); }
function setup() {
  const k = STALLS[si].n;
  if (k === 'TIN CANS' || k === 'GRAND MIX') { pyramid(0); if (k === 'TIN CANS') pyramid(1); }
  if (k === 'STAR WHEELS') { wheel(95, 92, 1); wheel(225, 92, -1); }
  if (k === 'GRAND MIX') wheel(236, 112, 1);
}
function pyramid(sh) { const mix = STALLS[si].n === 'GRAND MIX', base = sh || mix ? 3 : 4, cx = mix ? 60 + Math.random() * 70 : 60 + Math.random() * 200, y = SHELF[sh];
  for (let r = 0; r < base; r++) for (let c = 0; c < base - r; c++) tg.push({ t: 'can', x: cx - (base - r) * 6 + c * 12 + 6, y: y - 14 - r * 14, w: 10, h: 14, sh, row: r, alive: 1, col: ['#e05050', '#5ab0ff', '#5ad87a', '#ffd23f'][(r + c) % 4] }); }
function wheel(x, y, dir) { const n = 5, w = { t: 'wheel', x, y, a: 0, v: (1.1 + Math.random() * .4) * dir, plates: [], alive: 1, r: 30 }; for (let i = 0; i < n; i++) w.plates.push(1); tg.push(w); }
function duckRow(y, v, gold) { tg.push({ t: 'duck', x: v > 0 ? -16 : W + 16, y, v, w: 16, h: 14, alive: 1, gold: gold || Math.random() < .12, flip: 0 }); }
function balloon() { const dud = Math.random() < .18; tg.push({ t: 'bal', x: 30 + Math.random() * 260, y: H + 10, v: 18 + Math.random() * 18 + si * 2, ph: Math.random() * 6, alive: 1, dud, col: dud ? '#8a8a9a' : PP.pick(['#ff5a6a', '#5ab0ff', '#ffd23f', '#5ad87a', '#ff8ad8', '#ff9a3a']) }); }
function hitTest(o, x, y) {
  if (!o.alive) return false;
  if (o.t === 'can') return x > o.x - o.w / 2 - 1 && x < o.x + o.w / 2 + 1 && y > o.y - 1 && y < o.y + o.h + 1;
  if (o.t === 'duck') return !o.flip && x > o.x - 9 && x < o.x + 9 && y > o.y - 8 && y < o.y + 8;
  if (o.t === 'bal') return Math.hypot(x - o.x, (y - o.y) * .85) < 9;
  if (o.t === 'wheel') { for (let i = 0; i < o.plates.length; i++) if (o.plates[i]) { const a = o.a + i * Math.PI * 2 / o.plates.length, px = o.x + Math.cos(a) * o.r, py = o.y + Math.sin(a) * o.r; if (Math.hypot(x - px, y - py) < 7) { o.hitI = i; return true; } } return false; }
}
function award(p, x, y, col) { const mult = 1 + Math.min(3, Math.floor(combo / 3)); const v = p * (p > 0 ? mult : 1); score = Math.max(0, score + v); PP.floatText((v > 0 ? '+' : '') + v, x, y - 6, col || '#fff'); }
function knock(o, x, y) {
  if (o.t === 'can') { o.alive = 0; o.fly = { vx: (o.x - x) * 8 + (Math.random() - .5) * 60, vy: -120 - Math.random() * 60, r: 0, vr: (Math.random() - .5) * 20 }; combo++; award(10, o.x, o.y, '#ffd23f'); PP.sfx('hit'); settle(o.sh); }
  else if (o.t === 'duck') { o.flip = .01; combo++; award(o.gold ? 50 : 15, o.x, o.y, o.gold ? '#ffd23f' : '#fff'); PP.sfx(o.gold ? 'coin' : 'hit'); }
  else if (o.t === 'bal') { o.alive = 0; PP.burst(o.x, o.y, 12, [o.col, '#fff'], 70, .4, 60); PP.sfx('pop'); if (o.dud) { combo = 0; award(-20, o.x, o.y, '#ff6a6a'); } else { combo++; award(10, o.x, o.y, o.col); } }
  else if (o.t === 'wheel') { o.plates[o.hitI] = 0; combo++; const a = o.a + o.hitI * Math.PI * 2 / o.plates.length; award(20, o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r, '#ffd23f'); PP.sfx('hit'); PP.burst(o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r, 8, ['#fff', '#ffd23f'], 50, .4, 80);
    if (!o.plates.some(p => p)) { award(60, o.x, o.y - 10, '#5af07a'); PP.sfx('win'); o.reset = 1; } }
}
// cans whose support was knocked out fall too
function settle(sh) {
  let changed = true; while (changed) { changed = false;
    tg.forEach(o => { if (o.t !== 'can' || !o.alive || o.sh !== sh || o.row === 0) return; const sup = tg.filter(b => b.t === 'can' && b.alive && b.sh === sh && b.row === o.row - 1 && Math.abs(b.x - o.x) < 10); if (sup.length < 2) { o.alive = 0; o.fly = { vx: (Math.random() - .5) * 80, vy: -40, r: 0, vr: (Math.random() - .5) * 14 }; award(5, o.x, o.y, '#ffd23f'); changed = true; } }); }
  if (!tg.some(o => o.t === 'can' && o.alive && o.sh === sh)) { award(50, 160, SHELF[sh] - 30, '#5af07a'); PP.sfx('power'); respawn.push({ sh, t: .7 }); }
}
function fire(x, y) {
  if (reload > 0 || ammo <= 0) { if (ammo <= 0 && reload <= 0) reload = .8; return; }
  ammo--; shots++; recoil = .12; corks.push({ x0: 160, y0: H - 10, x1: x, y1: y, t: 0 }); PP.sfx('shoot');
  if (ammo === 0) reload = .8;
}
const MUS_G = PP.genSong('carnival-corks', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  if (endT > 0) { endT += dt; return; }
  time -= dt;
  if (time <= 0) { time = 0; endT = .01; const st = score >= GOAL[si][2] ? 3 : score >= GOAL[si][1] ? 2 : score >= GOAL[si][0] ? 1 : 0; S.stars[si] = Math.max(S.stars[si] || 0, st); S.best[si] = Math.max(S.best[si] || 0, score); save(); PP.sfx(st ? 'win' : 'lose'); return; }
  if (!botFire) { aim.x = PP.ptr.x; aim.y = PP.ptr.y; }
  if (reload > 0) { reload -= dt; if (reload <= 0) { ammo = 6; PP.sfx('click'); } }
  if (recoil > 0) recoil -= dt;
  gunA = Math.atan2(aim.y - (H - 10), aim.x - 160);
  if (botFire) { const s = botFire(dt); if (s) fire(s.x, s.y); }
  else if (PP.ptr.hit) { if (PP.inRect(PP.ptr, 4, H - 26, 56, 24) || PP.inRect(PP.ptr, W - 40, H - 26, 38, 24)) { if (ammo < 6 && reload <= 0) reload = .8; } else if (PP.ptr.y < H - 26) fire(PP.ptr.x, PP.ptr.y); }
  if (PP.hit('KeyR') && ammo < 6 && reload <= 0) reload = .8;
  // corks in flight
  corks = corks.filter(c => { c.t += dt / .16; if (c.t < 1) return true;
    const hit = [...tg].reverse().find(o => hitTest(o, c.x1, c.y1)); if (hit) { hits++; knock(hit, c.x1, c.y1); } else { combo = 0; puffs.push({ x: c.x1, y: c.y1, t: .3 }); PP.sfx('tick'); } return false; });
  puffs = puffs.filter(p => (p.t -= dt) > 0);
  respawn = respawn.filter(r => { r.t -= dt; if (r.t > 0) return true; tg = tg.filter(o => !(o.t === 'can' && o.sh === r.sh)); pyramid(r.sh); return false; });
  // spawning
  const k = STALLS[si].n; spawnT -= dt;
  if ((k === 'DUCK PARADE' || k === 'GRAND MIX') && spawnT <= 0) { const rows = k === 'GRAND MIX' ? [[50, 48]] : [[52, 46], [94, -60], [136, 74]]; const r = PP.pick(rows); duckRow(r[0], r[1] * (1 + (45 - time) / 90)); spawnT = k === 'GRAND MIX' ? .9 : .5; }
  if (k === 'BALLOON WALL' && spawnT <= 0) { balloon(); spawnT = .45 - Math.min(.2, (45 - time) / 200); }
  if (k === 'GRAND MIX' && Math.random() < dt * 1.1) balloon();
  tg.forEach(o => {
    if (o.t === 'duck') { o.x += o.v * dt; if (o.flip) { o.flip += dt * 4; if (o.flip > 1) o.alive = 0; } if (o.x < -30 || o.x > W + 30) o.alive = 0; }
    if (o.t === 'bal') { o.y -= o.v * dt; o.x += Math.sin(clock * 2 + o.ph) * 8 * dt; if (o.y < -20) o.alive = 0; }
    if (o.t === 'wheel') { o.a += o.v * dt; if (o.reset) { o.reset = 0; o.plates = o.plates.map(() => 1); o.v *= 1.15; } }
    if (o.fly) { o.fly.vy += 400 * dt; o.x += o.fly.vx * dt; o.y += o.fly.vy * dt; o.fly.r += o.fly.vr * dt; }
  });
  tg = tg.filter(o => o.alive || (o.t === 'can' && o.y < H + 20) || (o.t === 'duck' && o.flip && o.flip <= 1) || o.t === 'wheel');
}
// ---------- drawing ----------
const awn = art('ccaw', 120, 84, c => { [0, 60].forEach((x, i) => { Q(c, x, 0, 60, 50, i ? '#fff4e0' : '#f0483e'); Q(c, x, 0, 60, 8, i ? '#ffffff' : '#ff8a7a'); el(c, x + 30, 50, 30, 26, K); el(c, x + 30, 48, 28, 24, i ? '#fff4e0' : '#f0483e'); Q(c, x, 0, 60, 48, i ? '#fff4e0' : '#f0483e'); Q(c, x, 0, 60, 6, i ? '#ffffff' : '#ff8a7a'); Q(c, x + 48, 0, 12, 48, i ? '#e8d4c0' : '#c02a38'); }); });
function booth() { ART.pace(); still('ccb', c => { for (let x = 0; x < 960; x += 60) { Q(c, x, 0, 60, 600, x % 120 ? '#4a3a9a' : '#3a2c84'); Q(c, x, 0, 4, 600, '#5a4ab0'); } const r = ART.rnd(9); for (let k = 0; k < 46; k++) { const x = r() * 960, y = 80 + r() * 420, s = 5 + r() * 5; tri(c, [[x, y - s], [x + s * .3, y - s * .3], [x + s, y], [x + s * .3, y + s * .3], [x, y + s], [x - s * .3, y + s * .3], [x - s, y], [x - s * .3, y - s * .3]], '#6a5ac8'); } for (const x of [0, 936]) { Q(c, x, 0, 24, 600, K); Q(c, x + 3, 0, 18, 600, '#b8743a'); Q(c, x + 3, 0, 5, 600, '#e8a860'); } });
  ART.glow(W / 2, 40, 180, '#ffb0f0', .25); for (let x = 0; x < W; x += 40) ART.put(awn, x + 20, 14, .3334); PP.rect(0, 0, W, 2, K);
  for (let x = 6; x < W; x += 16) { const on = (Math.floor(clock * 3) + (x - 6) / 16) % 3 < 2, f = ['#ffd23f', '#ff7a6a', '#6af0ff'][((x - 6) / 16) % 3]; if (on) ART.glow(x + 1.5, 28, 9, f, .8); ART.puff(x + 1.5, 28, 2.8, K); ART.puff(x + 1.5, 28, 2, on ? f : '#6a6a9a'); if (on) PP.rect(x + .5, 26.8, 1, 1, '#fff'); } }
const plank = y => { PP.rect(13, y + 6, 294, 5, 'rgba(10,4,40,.35)'); PP.rect(12, y - 1, 296, 9, K); PP.rect(13, y, 294, 6, '#d8904a'); PP.rect(13, y, 294, 1.6, '#ffcc8a'); PP.rect(13, y + 5, 294, 2, '#9a5a2a'); for (let x = 40; x < 300; x += 52) PP.rect(x, y + 1.6, .8, 4, '#9a5a2a'); };
const water = (y, h) => { PP.rect(0, y - 1, W, h + 2, K); PP.rect(0, y, W, h, '#2f7ae0'); const o = (clock * 30) % 16; for (let x = -16; x < W; x += 16) { ART.puff(x + o + 8, y + 2.4, 5, '#5ab4ff'); } PP.rect(0, y + 3, W, h - 3, '#2f7ae0'); for (let x = -16; x < W; x += 16) PP.rect(x + o + 3, y + 5, 7, 1.2, '#8ad8ff'); };
function shelves() { const k = STALLS[si].n; if (k === 'TIN CANS' || k === 'GRAND MIX') (k === 'TIN CANS' ? SHELF : [SHELF[0]]).forEach(plank); if (k === 'DUCK PARADE') [52, 94, 136].forEach(y => water(y + 8, 9)); if (k === 'GRAND MIX') water(58, 7); }
const canA = col => art('ccan' + col, 36, 48, c => { Q(c, 1, 3, 34, 42, K); el(c, 18, 44, 17, 4, K); Q(c, 4, 4, 28, 38, '#c8d0e4'); el(c, 18, 42, 14, 3, '#8a94b8'); Q(c, 4, 12, 28, 23, col); Q(c, 4, 12, 28, 2, K); Q(c, 4, 34, 28, 2, K); el(c, 18, 23, 7, 7, '#ffffff'); tri(c, [[18, 17], [23, 24], [18, 29], [13, 24]], col); Q(c, 6, 6, 5, 36, 'rgba(255,255,255,.55)'); Q(c, 27, 6, 5, 36, 'rgba(20,10,60,.25)'); el(c, 18, 4, 17, 4, K); el(c, 18, 4, 14, 2, '#f4f8ff'); });
const dukA = gd => art('ccdk' + gd, 72, 72, c => { const f = gd ? '#ffc22b' : '#ffe24a', l = gd ? '#fff0a0' : '#fff8b0', d = gd ? '#d8881a' : '#f0b02a'; tri(c, [[4, 34], [18, 42], [10, 54]], K); el(c, 32, 50, 27, 18, K); el(c, 32, 50, 24, 15, f); el(c, 48, 25, 18, 17, K); el(c, 48, 25, 15, 14, f); el(c, 30, 41, 16, 4, l); el(c, 43, 16, 7, 3, l); tri(c, [[7, 38], [18, 44], [14, 52]], f); el(c, 26, 50, 13, 8, d); el(c, 25, 48, 12, 7, l); tri(c, [[60, 22], [72, 28], [60, 34]], K); tri(c, [[60, 25], [69, 28], [60, 31]], '#ff7a2a'); el(c, 52, 23, 3, 4, K); Q(c, 51, 20, 2, 3, '#fff'); el(c, 46, 31, 3, 2, '#ff9a7a'); if (gd) { tri(c, [[36, 12], [36, 0], [42, 6], [48, 0], [54, 6], [60, 0], [60, 12]], K); tri(c, [[39, 10], [39, 5], [43, 8], [48, 3], [53, 8], [57, 5], [57, 10]], '#ffffff'); } });
const balA = (col, dud) => art('ccbl' + col + dud, 60, 78, c => { const n = i => parseInt(col.slice(i, i + 2), 16), l = 'rgb(' + [1, 3, 5].map(i => Math.round(n(i) + (255 - n(i)) * .55)).join() + ')', d = 'rgb(' + [1, 3, 5].map(i => Math.round(n(i) * .72)).join() + ')'; tri(c, [[30, 60], [38, 72], [22, 72]], K); tri(c, [[30, 62], [35, 70], [25, 70]], col); el(c, 30, 32, 26, 31, K); el(c, 30, 32, 23, 28, d); el(c, 28, 30, 21, 25, col); el(c, 20, 17, 7, 9, l); el(c, 18, 14, 3, 4, '#ffffff'); if (dud) { for (const x of [21, 39]) { line(c, x - 4, 28, x + 4, 36, K, 3); line(c, x + 4, 28, x - 4, 36, K, 3); } line(c, 22, 47, 30, 43, K, 3); line(c, 30, 43, 38, 47, K, 3); } });
const pltA = art('ccpl', 54, 54, c => { [[26, K], [23, '#ffffff'], [17, '#f0483e'], [11, '#ffffff'], [6, '#f0483e']].forEach(([r, f]) => el(c, 27, 27, r, r, f)); el(c, 18, 14, 6, 3, 'rgba(255,255,255,.8)'); });
function drawT(o) { if (o.t === 'can') { ART.put(canA(o.col), o.x, o.y + o.h / 2, .335, { rot: o.fly ? o.fly.r : 0 }); }
  if (o.t === 'duck') { const sq = o.flip ? Math.max(.02, 1 - o.flip) : 1, b = Math.sin(clock * 4 + o.x * .06) * .8; if (o.gold) ART.glow(o.x, o.y - 2, 20, '#ffe27a', .6); ART.put(dukA(o.gold ? 1 : 0), o.x, o.y + 9 - 11 * sq + b, .335, { flip: o.v < 0, sy: sq }); PP.rect(o.x - 11, o.y + 8, 22, 2.6, '#5ab4ff'); }
  if (o.t === 'bal') { g.strokeStyle = '#e8ecff'; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x, o.y + 11); g.quadraticCurveTo(o.x + 3, o.y + 17, o.x + Math.sin(clock * 3 + o.ph) * 3, o.y + 26); g.stroke(); ART.put(balA(o.col, o.dud ? 1 : 0), o.x, o.y + 2, .335); }
  if (o.t === 'wheel') { PP.rect(o.x - 3.5, o.y, 7, H - o.y - 28, K); PP.rect(o.x - 2.5, o.y, 5, H - o.y - 28, '#b8743a'); PP.rect(o.x - 2.5, o.y, 1.6, H - o.y - 28, '#e8a860'); g.strokeStyle = K; g.lineWidth = 3.4; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.stroke(); g.strokeStyle = '#ffd23f'; g.lineWidth = 1.8; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.stroke(); o.plates.forEach((p, i) => { const a = o.a + i * Math.PI * 2 / o.plates.length, px = o.x + Math.cos(a) * o.r, py = o.y + Math.sin(a) * o.r; for (const [f, w] of [[K, 4], ['#ffd8a0', 2]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(px, py); g.stroke(); } if (p) ART.put(pltA, px, py, .3, { rot: a }); else { ART.puff(px, py, 3.2, K); ART.puff(px, py, 2.2, '#8a94c0'); } }); ART.star(o.x, o.y, 1, .95, o.a * 2); } }
function counter() {
  PP.rect(0, H - 30, W, 30, K); ART.tile(ART.wallA('plank', '#a85a3a'), 0, H - 25, W, 25, 0, 0, .5); PP.rect(0, H - 29, W, 5, '#e8a05a'); PP.rect(0, H - 29, W, 1.6, '#ffd09a'); PP.rect(0, H - 24, W, 1, K);
  // popgun
  const gx = 160, gy = H - 10, r = recoil > 0 ? -3 : 0; g.save(); g.translate(gx, gy); g.rotate(gunA); if (ammo > 0 && reload <= 0) { PP.rect(r + 29, -3, 6, 6, K); PP.rect(r + 29, -2.2, 5, 4.4, '#f0c080'); } PP.rect(r - 1, -5, 33, 10, K); PP.rect(r, -4, 31, 8, '#3f8af0'); PP.rect(r, -4, 31, 2.4, '#a8d4ff'); PP.rect(r + 24, -5, 7, 10, K); PP.rect(r + 25, -4, 5, 8, '#ffd23f'); PP.rect(r + 8, -4, 3, 8, '#ffffff'); g.restore();
  PP.rect(gx - 10, gy - 3, 20, 14, K); PP.rect(gx - 9, gy - 2, 18, 13, '#f0483e'); PP.rect(gx - 9, gy - 2, 18, 3, '#ff9a8a');
  // cork tray
  PP.box(4, H - 26, 56, 23, '#24285c', K, '#7a8ad8'); for (let i = 0; i < 6; i++) { const x = 8 + i * 8; if (i < ammo && reload <= 0) { PP.rect(x - .4, H - 23.4, 7, 9.4, K); PP.rect(x + .4, H - 22.6, 5.4, 7.8, '#e0a868'); PP.rect(x + .4, H - 22.6, 5.4, 2.4, '#ffe0a8'); } else PP.rect(x + 1, H - 17, 4, 2, '#4a5288'); }
  if (reload > 0) PP.text('RELOAD', 32, H - 12, { a: 'c', c: '#ffd23f' }); else PP.text('TAP=LOAD', 32, H - 12, { a: 'c', c: '#c8d0ff' });
  PP.box(W - 40, H - 26, 36, 23, '#24285c', K, '#7a8ad8'); PP.text('X' + (1 + Math.min(3, Math.floor(combo / 3))), W - 22, H - 21, { a: 'c', c: combo >= 3 ? '#ffd23f' : '#c8d0ff', s: 1 }); PP.text('COMBO', W - 22, H - 12, { a: 'c', c: '#c8d0ff' });
}
function render() {
  if (state !== 'play') return menu();
  booth(); shelves(); tg.forEach(drawT); corks.forEach(c => { const x = c.x0 + (c.x1 - c.x0) * c.t, y = c.y0 + (c.y1 - c.y0) * c.t, s = Math.max(1, 4 - c.t * 3); ART.puff(x, y, s * .9 + .8, K); ART.puff(x, y, s * .9, '#f0c080'); });
  puffs.forEach(p => { g.fillStyle = 'rgba(220,210,190,' + p.t * 2 + ')'; g.beginPath(); g.arc(p.x, p.y, 4 + (.3 - p.t) * 12, 0, 7); g.fill(); });
  PP.drawParts(); counter();
  PP.text(STALLS[si].n, 12, 34, { c: STALLS[si].c, sh: K }); PP.text('SCORE ' + score, W / 2, 34, { a: 'c', c: '#fff', sh: K }); PP.text(Math.ceil(time), W - 12, 34, { a: 'r', c: time < 10 ? '#ff6a6a' : '#fff', sh: K });
  if (msgT > 0) { PP.box(40, 150, 240, 16, 'rgba(20,20,40,.9)', STALLS[si].c); PP.text(msg, 160, 155, { a: 'c', c: '#fff' }); }
  if (endT <= 0 && aim.y < H - 28) { const x = Math.round(aim.x), y = Math.round(aim.y); for (const [f9, w9] of [[K, 3.4], ['#ffffff', 1.6]]) { g.strokeStyle = f9; g.lineWidth = w9; g.beginPath(); g.arc(x, y, 7, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * 4, y + b * 4); g.lineTo(x + a * 10, y + b * 10); } g.stroke(); } ART.puff(x, y, 1.4, '#ff5a4a'); }
  if (endT > .5) { const st = score >= GOAL[si][2] ? 3 : score >= GOAL[si][1] ? 2 : score >= GOAL[si][0] ? 1 : 0;
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(60, 38, 200, 112, '#24285c'); PP.rect(61, 39, 198, 24, st ? '#8ae06a' : '#ffb0a0'); PP.text("TIME'S UP!", 160, 44, { a: 'c', s: 2, c: K });
    for (let i = 0; i < 3; i++) ticket(131 + i * 29, 70, i < st);
    PP.text('SCORE ' + score + '   BEST ' + (S.best[si] || 0), 160, 92, { a: 'c', c: '#ffd23f' }); PP.text('HITS ' + hits + '/' + shots, 160, 102, { a: 'c', c: '#c8d8ff' });
    PP.text(st < 3 ? 'NEXT TICKET AT ' + GOAL[si][st] : 'ALL 3 TICKETS!', 160, 112, { a: 'c', c: '#c8d8ff' });
    if (PP.button('AGAIN', 76, 126, 80, 18, { fill: '#8ae06a' })) start(si); if (PP.button('STALLS', 164, 126, 80, 18, { fill: '#8ad4ff' })) state = 'menu'; }
}
const tikA = on => art('cctk' + on, 78, 48, c => { Q(c, 0, 0, 78, 48, K); Q(c, 3, 3, 72, 42, on ? '#ffc22b' : '#4a5288'); Q(c, 3, 3, 72, 6, on ? '#ffe88a' : '#6a74b0'); for (const x of [0, 78]) for (const y of [12, 24, 36]) el(c, x, y, 5, 4, K); Q(c, 13, 9, 52, 30, on ? '#f0803a' : '#3a4270'); Q(c, 15, 11, 48, 26, on ? '#ff9a4a' : '#404a80'); });
function ticket(x, y, on) { ART.put(tikA(on), x, y + 7, .335); ART.star(x, y + 7, on, .42); }
function prize(n, x, y, on) { const o = on ? {} : { a: .28 }, t9 = Math.sin(clock * 2 + x) * .06; if (on) ART.glow(x, y - 6, 20, '#ffe27a', .5); if (n === 'TEDDY') ART.face('bear', x, y - 6, 1.05, { ...o, rot: t9 }); else if (n === 'BUNNY') ART.face('bunny', x, y - 7, 1.05, { ...o, rot: t9 }); else if (n === 'ROCKET') ART.put(rokA, x, y - 7, .34, { ...o, rot: .3 + t9 }); else ART.put(n === 'DRAGON' ? drgA : uniA, x, y - 6, .34, { ...o, rot: t9 }); }
const rokA = art('ccrk', 48, 72, c => { tri(c, [[2, 58], [12, 36], [12, 60]], K); tri(c, [[46, 58], [36, 36], [36, 60]], K); tri(c, [[5, 55], [12, 42], [12, 57]], '#3f8af0'); tri(c, [[43, 55], [36, 42], [36, 57]], '#3f8af0'); tri(c, [[16, 60], [32, 60], [24, 72]], '#ff9a2a'); el(c, 24, 36, 14, 27, K); el(c, 24, 36, 11, 24, '#ffffff'); tri(c, [[13, 24], [24, 6], [35, 24]], K); tri(c, [[16, 23], [24, 10], [32, 23]], '#f0483e'); oe(c, 24, 34, 6, 6, '#6ad4ff'); Q(c, 14, 50, 20, 4, '#f0483e'); });
const headA = (nm, f, ex) => art(nm, 66, 66, c => { ex(c, 0); el(c, 33, 38, 22, 19, K); el(c, 33, 38, 19, 16, f); el(c, 27, 28, 9, 4, 'rgba(255,255,255,.5)'); el(c, 33, 47, 12, 7, 'rgba(255,255,255,.55)'); [-9, 9].forEach(q => { el(c, 33 + q, 37, 3, 4, K); Q(c, 31 + q, 34, 2, 3, '#fff'); el(c, 33 + q * 1.8, 45, 3, 2, '#ff8a9a'); }); Q(c, 29, 46, 2, 2, K); Q(c, 35, 46, 2, 2, K); ex(c, 1); });
const drgA = headA('ccdr', '#5ad06a', (c, z) => { if (!z) { tri(c, [[14, 28], [8, 6], [26, 20]], K); tri(c, [[52, 28], [58, 6], [40, 20]], K); tri(c, [[15, 24], [11, 11], [23, 20]], '#fff0c0'); tri(c, [[51, 24], [55, 11], [43, 20]], '#fff0c0'); } else { tri(c, [[27, 22], [33, 10], [39, 22]], K); tri(c, [[29, 21], [33, 14], [37, 21]], '#ff9a3a'); } });
const uniA = headA('ccun', '#fff4ff', (c, z) => { if (!z) { tri(c, [[14, 30], [11, 12], [25, 22]], K); tri(c, [[52, 30], [55, 12], [41, 22]], K); tri(c, [[16, 27], [14, 16], [23, 22]], '#ffb8dc'); tri(c, [[50, 27], [52, 16], [43, 22]], '#ffb8dc'); } else { tri(c, [[27, 24], [33, 0], [39, 24]], K); tri(c, [[29, 23], [33, 5], [37, 23]], '#ffd23f'); [['#ff7ab0', 18, 24], ['#ffd23f', 14, 32], ['#6ad4ff', 13, 42]].forEach(([f, x, y]) => oe(c, x, y, 6, 5, f)); } });
function menu() {
  booth();
  ART.title(['CARNIVAL CORKS'], 32, ['#ffd23f'], clock, 2);
  const tix = S.stars.reduce((a, b) => a + (b || 0), 0);
  STALLS.forEach((s, i) => { const y = 54 + i * 21, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? s.n : 'LOCKED', 14, y, 124, 18, { fill: open ? s.c : '#3a3a5a', disabled: !open }) && open) start(i);
    for (let k = 0; k < 3; k++) ART.star(148 + k * 10 + 3, y + 6 + 3.4, k < (S.stars[i] || 0), 0.44); });
  ART.panel(186, 52, 122, 106, '#24285c'); PP.text('PRIZE SHELF', 248, 57, { a: 'c', c: '#ffd23f' }); PP.text('TICKETS ' + tix, 248, 67, { a: 'c', c: '#c8d8ff' });
  for (const y of [102, 145]) { PP.rect(190, y - 1, 114, 6, K); PP.rect(191, y, 112, 4, '#d8904a'); PP.rect(191, y, 112, 1.3, '#ffcc8a'); }
  PRIZES.forEach((p, i) => { const x = i < 3 ? 210 + i * 38 : 228 + (i - 3) * 40, y = i < 3 ? 96 : 138; prize(p.n, x, y, tix >= p.at); if (tix < p.at) PP.text(String(p.at), x, y - 8, { a: 'c', c: '#ffffff', sh: K }); });
  PP.text('TAP TO SHOOT - TAP THE TRAY TO RELOAD', W / 2, 161, { a: 'c', c: '#ffffff', sh: K });
  counter();
}
PP.loop(update, render);

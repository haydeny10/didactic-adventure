/* Carnival Corks - an original Pixel Pocket shooting gallery */
const W = 320, H = 200;
PP.screen(W, H, '#1a1a3a');
const g = PP.x, K = '#1a1a2a';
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
function booth() {
  g.fillStyle = '#1a1a3a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) PP.rect((i * 53) % W, 20 + (i * 31) % 120, 1, 1, '#4a4a7a');
  g.fillStyle = '#2a2a50'; for (let x = 0; x < W; x += 20) g.fillRect(x, 18, 10, 170);
  // tent top
  for (let x = 0; x < W; x += 20) { PP.rect(x, 0, 10, 16, '#e03a3a'); PP.rect(x + 10, 0, 10, 16, '#f8f0e0'); g.fillStyle = x % 40 ? '#f8f0e0' : '#e03a3a'; g.beginPath(); g.arc(x + 10, 16, 10, 0, Math.PI); g.fill(); }
  for (let x = 6; x < W; x += 16) { const on = (Math.floor(clock * 3) + x / 16) % 3 < 2; PP.rect(x, 26, 3, 3, on ? PP.pick ? ['#ffd23f', '#ff6a6a', '#5af0ff'][(x / 16 | 0) % 3] : '#fff' : '#4a4a5a'); PP.rect(x + 1, 24, 1, 2, '#3a3a3a'); }
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, 24 + Math.sin(x / 16 * Math.PI) * 1.5); g.stroke();
}
function shelves() { const k = STALLS[si].n; if (k === 'TIN CANS' || k === 'GRAND MIX') (k === 'TIN CANS' ? SHELF : [SHELF[0]]).forEach(y => { PP.rect(20, y, 280, 5, '#a0703a'); PP.rect(20, y, 280, 1, '#c8904a'); PP.rect(20, y + 5, 280, 2, '#5a3a1a'); });
  if (k === 'DUCK PARADE') [52, 94, 136].forEach(y => { PP.rect(0, y + 8, W, 6, '#3a6ab0'); for (let x = (clock * 30) % 12 - 12; x < W; x += 12) PP.rect(x, y + 10, 6, 2, '#5a8ad0'); PP.rect(0, y + 14, W, 2, '#1a2a50'); });
  if (k === 'GRAND MIX') { PP.rect(0, 58, W, 6, '#3a6ab0'); for (let x = (clock * 30) % 12 - 12; x < W; x += 12) PP.rect(x, 60, 6, 2, '#5a8ad0'); }
}
function drawT(o) {
  if (o.t === 'can') { g.save(); g.translate(o.x, o.y + o.h / 2); if (o.fly) g.rotate(o.fly.r); PP.rect(-5, -7, 10, 14, '#8a8a9a'); PP.rect(-5, -4, 10, 8, o.col); PP.rect(-4, -7, 2, 14, 'rgba(255,255,255,.35)'); PP.rect(-5, -7, 10, 1, '#c8c8d8'); g.restore(); }
  if (o.t === 'duck') { const sq = o.flip ? Math.max(0, 1 - o.flip) : 1, d = o.v > 0 ? 1 : -1, c = o.gold ? '#ffd23f' : '#f0f0f0', c2 = o.gold ? '#c89a20' : '#c8c8d0';
    g.save(); g.translate(o.x, o.y + 8); g.scale(d, sq); PP.rect(-8, -8, 14, 8, c2); PP.rect(-8, -9, 13, 7, c); PP.rect(2, -15, 7, 7, c); PP.rect(8, -12, 4, 2, '#f0a030'); PP.rect(5, -13, 1, 1, K); PP.rect(-6, -7, 6, 3, c2); PP.rect(-2, 0, 4, 2, '#8a5a3a'); g.restore();
    if (!o.flip) { PP.rect(o.x - 1, o.y + 8, 2, 2, '#5a3a1a'); } }
  if (o.t === 'bal') { g.strokeStyle = '#c8c8c8'; g.beginPath(); g.moveTo(o.x, o.y + 9); g.lineTo(o.x + Math.sin(clock * 3 + o.ph) * 2, o.y + 22); g.stroke();
    g.fillStyle = K; g.beginPath(); g.ellipse(o.x, o.y, 8, 10, 0, 0, 7); g.fill(); g.fillStyle = o.col; g.beginPath(); g.ellipse(o.x, o.y, 7, 9, 0, 0, 7); g.fill(); PP.rect(o.x - 4, o.y - 5, 2, 3, 'rgba(255,255,255,.6)'); PP.rect(o.x - 1, o.y + 9, 3, 2, o.col);
    if (o.dud) { PP.rect(o.x - 3, o.y - 2, 2, 2, K); PP.rect(o.x + 2, o.y - 2, 2, 2, K); PP.rect(o.x - 2, o.y + 3, 5, 1, K); } }
  if (o.t === 'wheel') { PP.rect(o.x - 1, o.y, 3, H - o.y - 30, '#6a4a2a');
    o.plates.forEach((p, i) => { const a = o.a + i * Math.PI * 2 / o.plates.length, px = o.x + Math.cos(a) * o.r, py = o.y + Math.sin(a) * o.r; g.strokeStyle = '#c8a060'; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(px, py); g.stroke();
      if (p) { g.fillStyle = K; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(px, py, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 2, 0, 7); g.fill(); } else { PP.rect(px - 2, py - 2, 4, 4, '#6a6a7a'); } });
    g.fillStyle = '#ffd23f'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = o.a * 2 + k * Math.PI / 5, rr = k % 2 ? 4 : 9; g.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr); } g.fill(); }
}
function counter() {
  PP.rect(0, H - 28, W, 28, '#7a4a2a'); PP.rect(0, H - 28, W, 3, '#a8703a'); for (let x = 0; x < W; x += 32) PP.rect(x, H - 25, 1, 25, '#5a3018');
  // popgun
  const gx = 160, gy = H - 10, r = recoil > 0 ? -3 : 0; g.save(); g.translate(gx, gy); g.rotate(gunA); PP.rect(r, -3, 26, 6, '#5a3a1a'); PP.rect(r + 18, -3, 8, 6, '#3a3a4a'); PP.rect(r, -3, 26, 1, '#8a5a3a'); if (ammo > 0 && reload <= 0) PP.rect(r + 26, -2, 3, 4, '#d8a868'); g.restore();
  PP.rect(gx - 8, gy - 2, 16, 12, '#4a2a18');
  // cork tray
  PP.box(4, H - 25, 56, 22, '#5a3018', K); for (let i = 0; i < 6; i++) { const x = 8 + i * 8; if (i < ammo && reload <= 0) { PP.rect(x, H - 20, 6, 8, '#d8a868'); PP.rect(x, H - 20, 6, 2, '#f0c888'); } else PP.rect(x + 1, H - 14, 4, 2, '#3a2010'); }
  if (reload > 0) PP.text('RELOAD', 32, H - 9, { a: 'c', c: '#ffd23f' }); else PP.text('TAP=LOAD', 32, H - 9, { a: 'c', c: '#c8a080' });
  PP.box(W - 40, H - 25, 36, 22, '#5a3018', K); PP.text('X' + (1 + Math.min(3, Math.floor(combo / 3))), W - 22, H - 21, { a: 'c', c: combo >= 3 ? '#ffd23f' : '#c8a080', s: 1 }); PP.text('COMBO', W - 22, H - 11, { a: 'c', c: '#c8a080' });
}
function render() {
  if (state !== 'play') return menu();
  booth(); shelves(); tg.forEach(drawT); corks.forEach(c => { const x = c.x0 + (c.x1 - c.x0) * c.t, y = c.y0 + (c.y1 - c.y0) * c.t, s = Math.max(1, 4 - c.t * 3); PP.rect(x - s / 2, y - s / 2, s, s, '#d8a868'); });
  puffs.forEach(p => { g.fillStyle = 'rgba(220,210,190,' + p.t * 2 + ')'; g.beginPath(); g.arc(p.x, p.y, 4 + (.3 - p.t) * 12, 0, 7); g.fill(); });
  PP.drawParts(); counter();
  PP.text(STALLS[si].n, 4, 32, { c: STALLS[si].c, sh: K }); PP.text('SCORE ' + score, W / 2, 32, { a: 'c', c: '#fff', sh: K }); PP.text(Math.ceil(time) + 'S', W - 4, 32, { a: 'r', c: time < 10 ? '#ff6a6a' : '#fff', sh: K });
  if (msgT > 0) { PP.box(40, 150, 240, 16, 'rgba(20,20,40,.9)', STALLS[si].c); PP.text(msg, 160, 155, { a: 'c', c: '#fff' }); }
  if (endT <= 0 && aim.y < H - 28) { const x = Math.round(aim.x), y = Math.round(aim.y); PP.rect(x - 7, y, 5, 1, '#fff'); PP.rect(x + 3, y, 5, 1, '#fff'); PP.rect(x, y - 7, 1, 5, '#fff'); PP.rect(x, y + 3, 1, 5, '#fff'); PP.rect(x, y, 1, 1, '#ff5a5a'); }
  if (endT > .5) { const st = score >= GOAL[si][2] ? 3 : score >= GOAL[si][1] ? 2 : score >= GOAL[si][0] ? 1 : 0;
    PP.box(60, 40, 200, 110, 'rgba(20,20,40,.95)', STALLS[si].c); PP.text("TIME'S UP!", 160, 48, { a: 'c', s: 2, c: '#fff', sh: '#a03a3a' });
    for (let i = 0; i < 3; i++) ticket(124 + i * 26, 68, i < st);
    PP.text('SCORE ' + score + '   BEST ' + (S.best[si] || 0), 160, 92, { a: 'c', c: '#ffd23f' }); PP.text('HITS ' + hits + '/' + shots, 160, 102, { a: 'c', c: '#c8d8ff' });
    PP.text(st < 3 ? 'NEXT TICKET AT ' + GOAL[si][st] : 'ALL 3 TICKETS!', 160, 112, { a: 'c', c: '#c8d8ff' });
    if (PP.button('AGAIN', 76, 126, 80, 18, { fill: '#3a9a4a' })) start(si); if (PP.button('STALLS', 164, 126, 80, 18, { fill: '#4a5a7a' })) state = 'menu'; }
}
function ticket(x, y, on) { PP.rect(x - 10, y, 20, 12, on ? '#ffd23f' : '#3a3a5a'); PP.rect(x - 10, y + 5, 2, 2, '#1a1a3a'); PP.rect(x + 8, y + 5, 2, 2, '#1a1a3a'); PP.rect(x - 6, y + 2, 12, 8, on ? '#e8a020' : '#2a2a4a'); PP.text('★', x - 2, y + 3, { c: on ? '#fff' : '#4a4a6a' }); }
function prize(n, x, y, on) {
  const c = on ? 1 : 0, P = (px, py, w, h, col) => PP.rect(x + px, y + py, w, h, on ? col : '#2a2a40');
  if (n === 'TEDDY') { P(-6, -14, 4, 4, '#a0703a'); P(2, -14, 4, 4, '#a0703a'); P(-5, -12, 10, 9, '#c08a4a'); P(-6, -3, 12, 10, '#c08a4a'); P(-3, -9, 2, 2, K); P(1, -9, 2, 2, K); P(-1, -6, 2, 2, '#5a3a1a'); P(-2, 0, 4, 4, '#e8c890'); }
  if (n === 'BUNNY') { P(-4, -18, 3, 8, '#f0f0f0'); P(1, -18, 3, 8, '#f0f0f0'); P(-3, -16, 1, 5, '#ffaac8'); P(2, -16, 1, 5, '#ffaac8'); P(-5, -10, 10, 8, '#f0f0f0'); P(-6, -2, 12, 9, '#f0f0f0'); P(-3, -7, 2, 2, K); P(1, -7, 2, 2, K); P(-1, -4, 2, 1, '#ff8aa8'); }
  if (n === 'ROCKET') { P(-3, -18, 6, 4, '#e03a3a'); P(-4, -14, 8, 16, '#e8e8f0'); P(-2, -10, 4, 4, '#5ab0ff'); P(-7, -2, 3, 6, '#e03a3a'); P(4, -2, 3, 6, '#e03a3a'); P(-2, 2, 4, 4, '#ffd23f'); }
  if (n === 'DRAGON') { P(-7, -6, 12, 9, '#5ad87a'); P(2, -13, 7, 7, '#5ad87a'); P(6, -11, 1, 1, K); P(-8, -10, 5, 5, '#3aa85a'); P(-10, 0, 4, 3, '#5ad87a'); P(-5, 3, 3, 4, '#3aa85a'); P(1, 3, 3, 4, '#3aa85a'); P(-4, -4, 6, 5, '#e8f0a0'); }
  if (n === 'UNICORN') { P(-7, -6, 12, 9, '#f8f0ff'); P(2, -13, 7, 7, '#f8f0ff'); P(5, -18, 2, 5, '#ffd23f'); P(6, -11, 1, 1, K); P(-1, -13, 3, 8, '#ff8ad8'); P(-9, -6, 3, 7, '#8ad8ff'); P(-5, 3, 2, 4, '#f8f0ff'); P(1, 3, 2, 4, '#f8f0ff'); }
}
function menu() {
  booth();
  PP.text('CARNIVAL CORKS', W / 2, 34, { a: 'c', s: 2, c: '#ffd23f', sh: '#a03a3a' });
  const tix = S.stars.reduce((a, b) => a + (b || 0), 0);
  STALLS.forEach((s, i) => { const y = 54 + i * 21, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? s.n : 'LOCKED', 14, y, 124, 18, { fill: open ? s.c : '#3a3a5a', disabled: !open }) && open) start(i);
    for (let k = 0; k < 3; k++) PP.text('★', 148 + k * 10, y + 6, { c: k < (S.stars[i] || 0) ? '#ffd23f' : '#3a3a5a' }); });
  PP.box(184, 52, 128, 104, 'rgba(10,10,30,.85)', '#a0703a'); PP.text('PRIZE SHELF', 248, 57, { a: 'c', c: '#ffd23f' }); PP.text('TICKETS ' + tix, 248, 67, { a: 'c', c: '#c8d8ff' });
  PP.rect(190, 102, 116, 3, '#a0703a'); PP.rect(190, 144, 116, 3, '#a0703a');
  PRIZES.forEach((p, i) => { const x = i < 3 ? 210 + i * 38 : 228 + (i - 3) * 40, y = i < 3 ? 96 : 138; prize(p.n, x, y, tix >= p.at); if (tix < p.at) PP.text(String(p.at), x, y - 6, { a: 'c', c: '#6a6a8a' }); });
  PP.text('TAP TO SHOOT - TAP THE TRAY TO RELOAD', W / 2, 166, { a: 'c', c: '#a8a8c8' });
  counter();
}
PP.loop(update, render);

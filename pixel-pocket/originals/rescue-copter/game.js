/* Rescue Copter - an original Pixel Pocket game */
const W = 320, H = 180, STEP = 4;
const g = ART.start(W, H, '#8ac8f0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
let S = PP.load('rescue-copter', { open: 1, stars: {}, best: {} });
const save = () => PP.save('rescue-copter', S);
const LV = [
  { n: 'HILL WALKERS', sky: ['#8ac8f0', '#d8f0ff'], wind: 0, birds: 0, f: [['pad'], ['flat', 60], ['hill', 140, 50, 1], ['flat', 40], ['hill', 160, 70, 1], ['flat', 60]] },
  { n: 'MOUNTAIN LEDGES', sky: ['#7ab8e8', '#d0e8ff'], wind: 0, birds: 0, f: [['pad'], ['flat', 40], ['mountain', 220, 110, 2], ['flat', 50], ['hill', 120, 60, 1], ['flat', 40]] },
  { n: 'FLOODED VILLAGE', sky: ['#9ab0c8', '#d8e0ea'], wind: 0, birds: 0, f: [['pad'], ['flat', 30], ['water', 360, [['roof', 60, 34, 1], ['roof', 150, 44, 1], ['roof', 240, 30, 1], ['roof', 310, 50, 1]]], ['flat', 50]] },
  { n: 'STORMY BAY', sky: ['#6a88a8', '#b8c8d8'], wind: 40, birds: 0, f: [['pad'], ['cliff', 40], ['water', 420, [['raft', 80], ['raft', 210], ['raft', 340]]], ['flat', 40]] },
  { n: 'PINE FOREST', sky: ['#8ac8f0', '#e0f4ff'], wind: 0, birds: 2, f: [['pad'], ['trees', 120], ['flat', 30, 1], ['trees', 140], ['hill', 120, 50, 1], ['trees', 100], ['flat', 30, 1], ['trees', 60]] },
  { n: 'ICE FLOES', sky: ['#a8d0f0', '#f0f8ff'], wind: 30, birds: 0, f: [['pad'], ['flat', 20], ['water', 460, [['ice', 60, 40, 1], ['ice', 160, 30, 1], ['ice', 260, 50, 1], ['ice', 380, 36, 1]]], ['flat', 40]] },
  { n: 'DEEP CANYON', sky: ['#f0b888', '#ffe8c8'], wind: 0, birds: 1, f: [['pad'], ['flat', 40], ['canyon', 120, 2], ['flat', 30], ['canyon', 140, 2], ['flat', 40]] },
  { n: 'CITY TOWERS', sky: ['#88b0e0', '#d8e8ff'], wind: 25, birds: 3, f: [['pad'], ['flat', 20], ['tower', 30, 70, 1], ['flat', 20], ['tower', 34, 100, 1], ['tower', 30, 40, 0], ['flat', 24], ['tower', 30, 120, 1], ['flat', 20], ['tower', 36, 80, 1], ['tower', 26, 50, 0], ['flat', 30], ['tower', 30, 90, 1], ['flat', 40]] },
  { n: 'WILD RIVER', sky: ['#90c0e0', '#e0f0ff'], wind: 20, birds: 2, f: [['pad'], ['trees', 60], ['water', 200, [['raft', 60], ['raft', 150]]], ['mountain', 160, 90, 1], ['water', 180, [['roof', 90, 40, 1]]], ['trees', 60], ['flat', 30]] },
  { n: 'THE BIG STORM', sky: ['#4a5a78', '#8a98b0'], wind: 55, birds: 3, f: [['pad'], ['cliff', 30], ['water', 260, [['raft', 70], ['ice', 170, 40, 1]]], ['mountain', 180, 120, 2], ['flat', 20], ['tower', 30, 90, 1], ['flat', 20], ['canyon', 120, 1], ['flat', 40]] }];
let state = 'menu', L = 0, hs, ty, people, pads, len, cop, rope, hook, cam, fuel, hearts, rescued, total, tm, ended, endT, birds, gust, gustT, rain, BOT = null, msg = '', msgT = 0, inv = 0, walkers = [];
const GY = 150, WATER = 158;

function gen(i) {
  const lv = LV[i]; const cols = []; people = []; pads = [];
  const push = (h, t) => cols.push([h, t]);
  const X = () => cols.length * STEP;
  for (const f of lv.f) {
    const k = f[0];
    if (k === 'pad') { pads.push(X() + 24); for (let q = 0; q < 14; q++) push(GY, 'p'); }
    else if (k === 'flat') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(GY, 'g'); if (f[2]) people.push(X() - f[1] / 2); }
    else if (k === 'cliff') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(GY, 'r'); }
    else if (k === 'hill') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(GY - Math.sin(q / n * Math.PI) * f[2], 'g'); if (f[3]) people.push(X() - f[1] / 2); }
    else if (k === 'mountain') { const n = f[1] / STEP, hh = f[2]; const x0 = X(); for (let q = 0; q < n; q++) { const u = q / n, base = Math.sin(u * Math.PI) * hh; const stepd = Math.round(base / 22) * 22; push(GY - stepd, 'r'); } if (f[3] >= 1) people.push(x0 + f[1] * .5); if (f[3] >= 2) people.push(x0 + f[1] * .22); }
    else if (k === 'water') { const x0 = X(), n = f[1] / STEP; for (let q = 0; q < n; q++) push(WATER + 30, 'w'); for (const it of f[2]) { const c0 = Math.floor((x0 + it[1]) / STEP); if (it[0] === 'roof') { const w = 7; for (let q = 0; q < w; q++) cols[c0 + q] = [WATER - it[2] + Math.abs(q - 3) * 2, 'b']; people.push(x0 + it[1] + 14); } if (it[0] === 'ice') { for (let q = 0; q < 8; q++) cols[c0 + q] = [WATER - 4, 'i']; people.push(x0 + it[1] + 16); } if (it[0] === 'raft') { for (let q = 0; q < 5; q++) cols[c0 + q] = [WATER - 2, 'f']; people.push(x0 + it[1] + 10); } } }
    else if (k === 'trees') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(GY - (q % 5 === 2 ? 36 + (q * 7) % 14 : q % 5 === 1 || q % 5 === 3 ? 26 : 2), 't'); }
    else if (k === 'tower') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(GY - f[2], 'b'); if (f[3]) people.push(X() - f[1] / 2); }
    else if (k === 'canyon') { const n = f[1] / STEP; for (let q = 0; q < n; q++) push(q < 2 || q >= n - 2 ? GY - 30 : GY + 30, 'r'); for (let p = 0; p < f[2]; p++) people.push(X() - f[1] * (p + 1) / (f[2] + 1)); }
  }
  for (let q = 0; q < 10; q++) push(GY, 'g');
  hs = new Float32Array(cols.map(c => c[0])); ty = cols.map(c => c[1]); len = cols.length * STEP;
  people = people.map((x, j) => {
    let bx = x, bd = 1e9; if (typeAt(x) === 'r') for (let o = -36; o <= 36; o += 2) { const xx = x + o, g0 = ground(xx); if ([-10, -5, 5, 10].every(d => ground(xx + d) === g0) && Math.abs(o) < bd) { bd = Math.abs(o); bx = xx; } }
    return { x: bx, y: ground(bx), st: 'wait', ph: j * 1.7 }; });
}
function ground(x) { const k = Math.max(0, Math.min(hs.length - 1, Math.floor(x / STEP))); return hs[k]; }
function typeAt(x) { return ty[Math.max(0, Math.min(ty.length - 1, Math.floor(x / STEP)))]; }
function start(i) {
  L = i; gen(i);
  cop = { x: pads[0], y: GY - 7, vx: 0, vy: 0, tilt: 0, landed: true, rot: 0, inside: 0 };
  rope = 0; hook = { x: cop.x, y: cop.y + 6, px: cop.x, py: cop.y + 6, who: null };
  fuel = 100; hearts = 3; rescued = 0; total = people.length; tm = 0; ended = null; endT = 0; inv = 0; walkers = []; PP.parts.length = 0;
  birds = []; for (let b = 0; b < LV[i].birds; b++) { const bx = (b + 1) * len / (LV[i].birds + 1); birds.push({ x: bx, x0: bx, y: 50 + (b % 2) * 26, d: b % 2 ? -1 : 1, ph: b }); }
  gust = 0; gustT = 2; rain = [];
  cam = { x: 0, y: 0 }; state = 'play'; msg = LV[i].n; msgT = 2;
  PP.vbuttons([{ k: 'ArrowLeft', x: 4, y: H - 40, w: 34, h: 36, label: '<' }, { k: 'ArrowRight', x: 42, y: H - 40, w: 34, h: 36, label: '>' }, { k: 'VW', x: W - 116, y: H - 40, w: 52, h: 36, label: 'WINCH' }, { k: 'ArrowUp', x: W - 58, y: H - 40, w: 54, h: 36, label: 'LIFT' }]);
}
function hurt() {
  if (inv > 0 || ended) return; hearts--; inv = 1.5; PP.sfx('hit'); PP.shake(5);
  PP.burst(cop.x - cam.x, cop.y - cam.y, 14, ['#ffd23f', '#ff8a3a', '#888'], 70, .6, 80);
  if (hearts <= 0) { ended = 'crash'; endT = 0; PP.sfx('boom'); PP.burst(cop.x - cam.x, cop.y - cam.y, 40, ['#ffd23f', '#ff5a3a', '#555', '#fff'], 110, 1, 100); }
}
PP.loop(update, render);
const MUS_G = PP.genSong('rescue-copter', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') { PP.vbuttons([]); return; }
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  const inp = BOT ? BOT() : { l: PP.down('ArrowLeft', 'a'), r: PP.down('ArrowRight', 'd'), u: PP.down('ArrowUp', 'w', ' '), w: PP.down('ArrowDown', 's', 'VW', 'z') };
  if (ended) { endT += dt; if (ended === 'crash') { cop.vy += 200 * dt; cop.y = Math.min(cop.y + cop.vy * dt, ground(cop.x) - 4); } updWalk(dt); return; }
  tm += dt; inv -= dt;
  const lv = LV[L];
  // wind gusts
  gustT -= dt; if (gustT <= 0) { gust = lv.wind ? (Math.random() - .3) * lv.wind : 0; gustT = 2 + Math.random() * 3; }
  const wind = lv.wind ? lv.wind * .3 + gust * .5 : 0;
  // control
  const tgt = inp.l ? -.38 : inp.r ? .38 : 0; cop.tilt += (tgt - cop.tilt) * Math.min(1, dt * 6);
  const load = (hook.who ? 1 : 0) + cop.inside * .5, G = 150;
  let lift = G * (.86 - load * .03); if (inp.u && fuel > 0) lift += G * .55;
  if (cop.landed) { if (inp.u && fuel > 0) { cop.landed = false; cop.vy = -20; } else { cop.vx = 0; cop.vy = 0; } }
  if (!cop.landed) {
    cop.vx += (Math.sin(cop.tilt) * 230 - cop.vx * .9 + wind) * dt;
    cop.vy += (G - lift * Math.cos(cop.tilt) - cop.vy * .6) * dt;
    cop.x += cop.vx * dt; cop.y += cop.vy * dt;
    fuel -= dt * (inp.u ? 1.6 : .8);
  }
  fuel = Math.max(0, fuel); cop.rot += dt * (cop.landed ? 8 : 30);
  if (cop.y < -60) { cop.y = -60; cop.vy = Math.max(0, cop.vy); }
  if (cop.x < 20) { cop.x = 20; cop.vx = 0; } if (cop.x > len - 20) { cop.x = len - 20; cop.vx = 0; }
  // terrain collision (skids at y+7, body +-14 wide)
  if (!cop.landed) {
    let hit = false, top = 1e9; for (let dx = -12; dx <= 12; dx += 4) top = Math.min(top, ground(cop.x + dx));
    if (cop.y + 7 > top) {
      const t = typeAt(cop.x), flatL = Math.abs(ground(cop.x - 10) - ground(cop.x + 10)) < 3;
      if (t === 'w' && cop.y + 7 > WATER) { hurt(); cop.y = WATER - 10; cop.vy = -60; }
      else if (cop.vy < 70 && Math.abs(cop.tilt) < .3 && Math.abs(cop.vx) < 60 && flatL) { cop.landed = true; cop.y = top - 7; cop.vx = 0; cop.vy = 0; if (cop.vy > 20) PP.sfx('tick'); landedAt(); }
      else { hurt(); cop.y = top - 9; cop.vy = -Math.abs(cop.vy) * .5 - 30; cop.vx *= -.5; }
    }
    if (typeAt(cop.x) === 'w' && cop.y + 7 > WATER) { hurt(); cop.y = WATER - 10; cop.vy = -60; }
  } else landedAt();
  // winch
  const maxR = 100; if (inp.w && !cop.landed) rope = Math.min(maxR, rope + dt * 60); else rope = Math.max(0, rope - dt * 45);
  const ax = cop.x, ay = cop.y + 6;
  const hx = hook.x - hook.px, hy = hook.y - hook.py; hook.px = hook.x; hook.py = hook.y; hook.x += hx * .985 + wind * dt * dt * .12; hook.y += hy * .985 + 300 * dt * dt;
  const dx = hook.x - ax, dy = hook.y - ay, d = Math.hypot(dx, dy) || 1, R = Math.max(2, rope);
  if (d > R) { hook.x = ax + dx / d * R; hook.y = ay + dy / d * R; }
  const gh = ground(hook.x); if (hook.y > gh - 1 && !(typeAt(hook.x) === 'w' && gh > WATER)) { hook.y = gh - 1; hook.px = hook.x - (hook.x - hook.px) * .5; }
  if (typeAt(hook.x) === 'w' && hook.y > WATER) hook.y = WATER;
  // pickup
  if (!hook.who && rope > 8) for (const p of people) if (p.st === 'wait' && Math.abs(p.x - hook.x) < 7 && Math.abs(p.y - 6 - hook.y) < 11) { p.st = 'hook'; hook.who = p; PP.sfx('coin'); PP.floatText('GOT YOU!', p.x - cam.x, p.y - cam.y - 16, '#fff'); break; }
  if (hook.who) { const p = hook.who; p.x = hook.x; p.y = hook.y + 10;
    if (rope < 4) { if (cop.inside < 3) { p.st = 'in'; cop.inside++; hook.who = null; PP.sfx('pop'); } }
    // lowered onto a pad
    for (const px of pads) if (Math.abs(hook.x - px) < 26 && hook.y > GY - 14) { p.st = 'safe'; hook.who = null; rescued++; PP.sfx('win'); PP.floatText('SAFE!', px - cam.x, GY - cam.y - 20, '#7aff8a'); walkers.push({ x: hook.x, y: GY, d: px < cop.x ? -1 : 1, t: 2 }); checkDone(); break; }
  }
  for (const p of people) if (p.st === 'wait') p.ph += dt;
  // birds
  for (const b of birds) { b.x += b.d * 45 * dt; b.ph += dt * 10; if (b.x < b.x0 - 90) b.d = 1; if (b.x > b.x0 + 90) b.d = -1; b.y += Math.sin(b.ph * .3) * .3; if (Math.abs(b.x - cop.x) < 14 && Math.abs(b.y - cop.y) < 9) { hurt(); b.d *= -1; b.x += b.d * 20; } }
  if (fuel <= 0 && cop.landed && !pads.some(px => Math.abs(cop.x - px) < 26)) { ended = 'fuel'; endT = 0; PP.sfx('lose'); }
  updWalk(dt);
  cam.x += (cop.x - W / 2 + cop.vx * .5 - cam.x) * Math.min(1, dt * 4); cam.x = Math.max(0, Math.min(len - W, cam.x));
  cam.y += (Math.min(0, cop.y - 60) - cam.y) * Math.min(1, dt * 3);
  if (lv.wind > 30) { for (let q = 0; q < 2; q++) rain.push({ x: cam.x + Math.random() * (W + 40), y: cam.y - 5, t: 1 }); }
  for (const r of rain) { r.x += (wind - 40) * dt; r.y += 260 * dt; r.t -= dt; } rain = rain.filter(r => r.t > 0 && r.y < cam.y + H);
  if (PP.hit('KeyR')) start(L);
}
function landedAt() {
  const onPad = pads.some(px => Math.abs(cop.x - px) < 26);
  if (onPad) { if (cop.inside) { for (let q = 0; q < cop.inside; q++) walkers.push({ x: cop.x + (q - 1) * 6, y: GY, d: -1, t: 2 + q * .3 }); rescued += cop.inside; PP.sfx('win'); PP.floatText('+' + cop.inside + ' SAFE!', cop.x - cam.x, cop.y - cam.y - 18, '#7aff8a'); cop.inside = 0; checkDone(); } if (fuel < 100) { fuel = Math.min(100, fuel + 1.2); } }
}
function updWalk(dt) { for (const w of walkers) { w.t -= dt; w.x += w.d * 18 * dt; } walkers = walkers.filter(w => w.t > 0); }
function checkDone() {
  if (rescued < total) return;
  ended = 'win'; endT = 0;
  const st = 1 + (hearts === 3 ? 1 : 0) + (tm <= par() ? 1 : 0), k = 'l' + L;
  S.stars[k] = Math.max(S.stars[k] || 0, st); if (!S.best[k] || tm < S.best[k]) S.best[k] = Math.round(tm);
  S.open = Math.max(S.open, Math.min(LV.length, L + 2)); save();
  PP.burst(W / 2, 60, 40, ['#ffd23f', '#ff5a5a', '#ffffff', '#5ae8ff'], 120, 1.2, 80);
}
const PARS = [29, 39, 58, 37, 48, 61, 60, 65, 77, 88];
function par() { return PARS[L]; }

const BLD = [['#d89a7a', '#f4c8a8'], ['#8a9ac8', '#b8c8f0'], ['#e0c088', '#fff0c0'], ['#a88ac0', '#d4b8ec']], sameB = (a, b) => ty[a] === 'b' && ty[b] === 'b' && Math.abs(hs[a] - hs[b]) < 10, blk = k => { while (k > 0 && sameB(k, k - 1)) k--; return k; }, nearW = k => { let a = k, b = k; while (ty[a] === 'b') a--; while (ty[b] === 'b') b++; return ty[a] === 'w' || ty[b] === 'w'; };
const soil = t => art('rcg' + t, 640, 300, c => { const [f, l, d, e] = t === 'g' ? ['#6ac84a', '#a8ec7a', '#3f9a44', '#8a5a3a'] : t === 'r' ? ['#c8b8b0', '#ece0d8', '#8a7a84', '#8a7880'] : ['#5a6088', '#8a94c0', '#3a3f62', '#7a5a4a'], r = ART.rnd(6); Q(c, 0, 4, 640, 296, e); for (let k = 0; k < 220; k++) { const x = r() * 630, y = 16 + r() * 280; el(c, x, y, 2 + r() * 6, 1 + r() * 3, k % 3 ? 'rgba(30,12,50,.22)' : 'rgba(255,255,255,.2)'); } if (t === 'r') for (let k = 0; k < 60; k++) { const x = r() * 620, y = 10 + r() * 280; line(c, x, y, x + 8 + r() * 14, y + 4 + r() * 10, 'rgba(40,24,60,.3)', 2); } Q(c, 0, 110, 640, 190, 'rgba(20,8,40,.14)'); Q(c, 0, 3, 640, 9, f); Q(c, 0, 3, 640, 3, l); if (t !== 'p') for (let x = 0; x < 640; x += 4) { const h = 2 + r() * 5; Q(c, x, 11, 4, h, f); Q(c, x + 1, 11 + h, 3, 2, d); if (t === 'g' && r() < .4) Q(c, x, 0, 2, 4, l); } });
const padA = art('rcpad', 168, 15, c => { Q(c, 0, 0, 168, 14, K); Q(c, 3, 2, 162, 8, '#5a6290'); Q(c, 3, 2, 162, 2, '#a8b4e0'); for (let k = 0; k < 6; k++) { Q(c, 6 + k * 9, 4, 5, 5, k % 2 ? '#ffd23f' : K); Q(c, 114 + k * 9, 4, 5, 5, k % 2 ? '#ffd23f' : K); } Q(c, 76, 3, 4, 8, '#fff'); Q(c, 88, 3, 4, 8, '#fff'); Q(c, 78, 5, 12, 3, '#fff'); });
const copA = art('rcop', 132, 84, c => { /* facing right */ line(c, 40, 34, 8, 26, K, 14); line(c, 40, 34, 8, 26, '#f0483e', 9); line(c, 40, 32, 8, 24, '#ff8a7a', 2); tri(c, [[2, 6], [15, 6], [18, 30], [6, 30]], K); tri(c, [[5, 9], [12, 9], [15, 28], [8, 28]], '#ffd23f'); [[56, 60], [92, 60]].forEach(([x, y]) => line(c, x, y, x - 3, 74, K, 5)); line(c, 38, 75, 108, 75, K, 7); line(c, 40, 75, 106, 75, '#c0c8e4', 3); line(c, 106, 75, 113, 69, K, 6); line(c, 106, 74, 112, 69, '#c0c8e4', 2);
  Q(c, 66, 8, 7, 14, K); el(c, 74, 42, 40, 25, K); el(c, 74, 42, 37, 22, '#f0483e'); el(c, 66, 27, 24, 5, '#ff9a8a'); Q(c, 40, 47, 64, 6, '#ffffff'); el(c, 66, 59, 28, 5, '#b02a3a'); el(c, 94, 36, 18, 15, K); el(c, 95, 36, 16, 13, '#7ad4ff'); el(c, 100, 30, 7, 4, '#ffffff'); Q(c, 90, 24, 4, 26, K); Q(c, 52, 30, 26, 19, K); Q(c, 54, 32, 22, 15, '#2a3a6a'); Q(c, 27, 28, 9, 9, '#ffffff'); Q(c, 30, 26, 3, 13, '#f0483e'); Q(c, 25, 31, 13, 3, '#f0483e'); });
const rotr = (x, y, w) => { PP.rect(x - w / 2, y - 1, w, 2, K); PP.rect(x - w / 2 + .6, y - .5, w - 1.2, .9, '#d8e0f8'); PP.rect(x - 2, y - 1.4, 4, 2.8, K); g.fillStyle = 'rgba(230,240,255,.3)'; g.beginPath(); g.ellipse(x, y, 18, 2, 0, 0, 7); g.fill(); };
const birdA = [0, 1].map(k => art('rcb' + k, 48, 36, c => { oe(c, 24, 19, 11, 7, '#5a6088'); oe(c, 36, 16, 6, 6, '#5a6088'); tri(c, [[40, 14], [48, 17], [40, 20]], '#ffb02a'); Q(c, 37, 13, 3, 3, '#fff'); Q(c, 38, 14, 2, 2, K); tri(c, [[2, 14], [15, 18], [6, 24]], K); tri(c, k ? [[14, 18], [28, 18], [16, 34]] : [[14, 20], [28, 20], [14, 1]], K); tri(c, k ? [[17, 19], [25, 19], [17, 30]] : [[17, 19], [25, 19], [15, 6]], '#a8b4e0'); el(c, 24, 23, 8, 2, '#e8ecff'); }));
const PLK = [{ c: '#ff8a3a', t: 'beanie', hc: '#f0483e' }, { c: '#3f8af0', t: 'pony', h: '#e8a840' }, { c: '#8ae06a', t: 'cap', hc: '#ffc22b' }, { c: '#c08aff', t: 'curly', h: '#5a3420' }, { c: '#ffc22b', t: 'straw', hc: '#f0483e' }];
function render() {
  if (state === 'menu') return renderMenu();
  const lv = LV[L];
  ART.pace(); const cx = cam.x, cy = cam.y, dk = lv.wind > 35; ART.bg('rcs' + L, c => ART.sky(c, 0, 0, W, H, lv.sky[0], lv.sky[1], 16)); if (!dk) ART.glow(270, 30, 56, '#fff6c0', .6);
  for (let c = 0; c < 5; c++) ART.put(dk ? ART.tinted('cloud', '#3a4668', .55) : ART.deco('cloud'), ((c * 90 - cx * .12 + PP.time * 3) % 430 + 430) % 430 - 40, 24 + (c * 37) % 50 - cy * .2, .8 + c % 3 * .15, { a: .92 });
  const FH = [['#9ac8d8', '#6ab09a', 'tree'], ['#b0c8e4', '#8ab0d0', 'fir'], ['#a0b4c4', '#7aa09a', 'tree'], ['#7a90b0', '#5a7898', 'pine'], ['#9ad0d0', '#5aa07a', 'pine'], ['#c0dcf4', '#a0c8e8', 'fir'], ['#f0b088', '#d8885a', 0], ['#a8c0e8', '#88a4d8', 0], ['#a0ccd4', '#6aae94', 'tree'], ['#64749c', '#4a5a80', 'pine']][L];
  ART.roll(ART.hills('rca' + L, FH[0], { y: 90, amp: 14, peaks: L === 1 || L === 5 || L === 9 ? 5 : 0, snow: 1, min: 50, max: 90 }), cx * .15, 34 - cy * .15, 160); ART.roll(ART.hills('rcb' + L, FH[1], FH[2] ? { y: 110, amp: 16, trees: FH[2], n: 28, size: .8 } : L === 7 ? { y: 126, town: 18, min: 30, max: 80, lights: .5 } : { y: 110, amp: 22 }), cx * .3, 52 - cy * .3, 160);
  const k0 = Math.floor(cx / STEP), k1 = k0 + W / STEP + 2, wy = WATER - cy;
  for (let k = k0; k <= k1 && k < hs.length; k++) { const x = k * STEP - cx, y = hs[k] - cy, t = ty[k], u = (k * 8) % 632; if (t === 'w') continue;
    if (t === 't') { g.drawImage(soil('g'), u, 0, 8, 300, x, GY - cy - 2, STEP + .34, 150); continue; }
    if (t === 'b') { PP.rect(x, y, STEP + .34, GY + 60 - hs[k], BLD[(blk(k) * 7) % 4][0]); if (!sameB(k, k - 1)) PP.rect(x, y, 1.4, 200, 'rgba(255,255,255,.35)'); if (!sameB(k, k + 1)) PP.rect(x + STEP - 1.6, y, 2, 200, 'rgba(20,10,50,.35)'); if ((k - blk(k)) % 2 === 1 && sameB(k, k + 1)) for (let yy = Math.max(y, hs[k + 1] - cy) + 9, n = 0; yy < GY - cy - 4; yy += 10, n++) { PP.rect(x, yy, 4, 6, K); PP.rect(x + .7, yy + .7, 2.7, 4.6, (k * 3 + n * 5) % 7 < 4 ? '#ffe49a' : '#7ab8e8'); } PP.rect(x, y - .6, STEP + .34, 3.4, K); PP.rect(x, y, STEP + .34, 2, BLD[(blk(k) * 7) % 4][1]); if (L === 2) { PP.rect(x, y, STEP + .34, 5, K); PP.rect(x, y, STEP + .34, 4, '#f0584a'); PP.rect(x, y, STEP + .34, 1.2, '#ffa090'); } continue; }
    if (t === 'i' || t === 'f') { PP.rect(x, y - .6, STEP + .34, 7.6, K); PP.rect(x, y, STEP + .34, 3, t === 'i' ? '#ffffff' : '#e0a860'); PP.rect(x, y + 3, STEP + .34, 3, t === 'i' ? '#8ac8ec' : '#a86a34'); if (t === 'f') PP.rect(x + STEP - .6, y, .9, 6, '#7a4a28'); continue; }
    g.drawImage(soil(t === 'r' ? 'r' : t === 'p' ? 'p' : 'g'), u, 0, 8, 300, x, y - 2, STEP + .34, 150); }
  for (let k = k0 - 4; k <= k1 + 3 && k < hs.length; k++) { if (k < 0) continue; const x = k * STEP - cx, t = ty[k]; if (t === 't' && hs[k] < Math.min(hs[k - 1] || 999, hs[k + 1] || 999)) { const h9 = GY - hs[k]; ART.stand('pine', x + 2, GY - cy + 2, h9 / 42); } else if (t === 'g' && ty[k + 1] === 'g' && k % 9 === 4) ART.stand(L === 1 || L === 5 ? 'fir' : L === 6 ? 'rock' : ['bush', 'tree', 'bush'][k % 3], x, hs[k] - cy + 2, .28 + k % 4 * .04, { a: .95 }); }
  for (let k = k0; k <= k1 && k < hs.length; k++) if (ty[k] === 'w' || ty[k] === 'b' && (hs[k] < WATER) && nearW(k)) { const x = k * STEP - cx, q = Math.sin(PP.time * 2.4 + k * .5) * .9; PP.rect(x, wy + q, STEP + .34, H - wy + 2, 'rgba(36,104,206,.9)'); PP.rect(x, wy + 6 + q, STEP + .34, 3, 'rgba(90,170,240,.5)'); PP.rect(x, wy + q, STEP + .34, 1.5, '#d4f4ff'); }
  for (let k = k0; k <= k1 && k < hs.length; k++) if (ty[k] === 'f' || ty[k] === 'i') { const x = k * STEP - cx; PP.rect(x, wy + 2, STEP + .34, H, 'rgba(36,104,206,.75)'); }
  for (const px of pads) { const x = px - cx, y = GY - cy; ART.put(padA, x, y + 2, .33); PP.rect(x + 31, y - 22, 2.6, 23, K); PP.rect(x + 31.8, y - 21, 1, 21, '#ffffff'); const w9 = Math.sin(PP.time * 4) * 1.5; tri(g, [[x + 33, y - 22], [x + 44, y - 19 + w9], [x + 33, y - 14]], K); tri(g, [[x + 33, y - 20.6], [x + 41.5, y - 18.6 + w9], [x + 33, y - 15.4]], '#ff7a2a'); [-24, 24].forEach(q => { ART.puff(x + q, y - 1, 1.6, K); ART.puff(x + q, y - 1, 1, Math.sin(PP.time * 5) > 0 ? '#aaff9a' : '#4a8a4a'); }); }
  // people
  for (const p of people) if (p.st === 'wait' || p.st === 'hook') person(p.x - cam.x, p.y - cam.y, p.st === 'wait' ? p.ph : 0, p.st === 'hook');
  for (const w of walkers) person(w.x - cam.x, w.y - cam.y, PP.time * 2, false, true);
  // rope + hook
  if (rope > 1 || hook.who) { for (const [c9, w9] of [[K, 1.6], ['#ffe8a0', .7]]) { g.strokeStyle = c9; g.lineWidth = w9; g.beginPath(); g.moveTo(cop.x - cam.x, cop.y + 6 - cam.y); g.lineTo(hook.x - cam.x, hook.y - cam.y); g.stroke(); } ART.puff(hook.x - cam.x, hook.y - cam.y, 3, K); ART.puff(hook.x - cam.x, hook.y - cam.y, 2, '#ffd23f'); }
  copter();
  for (const b of birds) bird(b.x - cam.x, b.y - cam.y, b.ph, b.d);
  for (const r of rain) PP.rect(r.x - cam.x, r.y - cam.y, .8, 4, 'rgba(230,240,255,.7)');
  PP.drawParts();
  hud();
  if (msgT > 0) PP.text(LV[L].n, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel(); else PP.drawV();
}
function copter() { if (ended === 'crash' && endT > .3) return; const x = cop.x - cam.x, y = cop.y - cam.y, fl = cop.vx < -5 || (cop.tilt < -.1); if (cop.landed || cop.y > GY - 60) ART.shade(x, Math.min(H, ground(cop.x) - cam.y + 1), 16, 2, .2);
  g.save(); if (inv > 0) g.globalAlpha = .6 + Math.sin(PP.time * 14) * .25; g.translate(x, y); g.rotate(cop.tilt * .6); const s = fl ? -1 : 1; ART.put(copA, -s * 2.4, -6, .33, { flip: fl }); for (let q = 0; q < cop.inside; q++) { ART.puff(s * (-5.5 + q * 3), -7.6, 1.7, '#f8d0a8'); PP.rect(s * (-5.5 + q * 3) - 1.6, -9.6, 3.2, 1.4, PLK[q].hc || PLK[q].h); } rotr(-s * 1, -18, Math.abs(Math.cos(cop.rot)) * 30 + 8); const tr = Math.abs(Math.sin(cop.rot * 1.3)) * 5 + 2; PP.rect(-s * 21 - tr / 2, -14, tr, 1.6, K); g.restore(); }
function person(x, y, ph, hang, walk) { const wave = !hang && !walk && Math.sin(ph * 6) > 0, L9 = PLK[Math.abs(Math.round(ph * 0 + (walk ? x * .1 : 0) + people.findIndex(p => Math.abs(p.x - cam.x - x) < .01))) % 5] || PLK[0]; if (hang) ART.man(L9, 9, x, y + 6, .78); else ART.kid(L9, walk ? Math.floor(PP.time * 6) % 2 : wave ? 2 : 0, x, y + 1, .7); if (!hang && !walk) { const w9 = wave ? -1 : 0; PP.box(x - 15, y - 31 + w9, 30, 11, '#ffffff', K); tri(g, [[x - 2, y - 20.6 + w9], [x + 2, y - 20.6 + w9], [x, y - 18 + w9]], K); PP.text('HELP', x, y - 29 + w9, { a: 'c', c: '#d8303a' }); } }
function bird(x, y, ph, d) { ART.put(birdA[Math.sin(ph) > 0 ? 0 : 1], x, y, .36, { flip: d < 0 }); }
function hud() {
  ART.hud(14);
  for (let i = 0; i < 3; i++) heart(4 + i * 10, 3, i < hearts);
  PP.text('FUEL', 38, 4, { c: '#ffb02a' }); ART.bar(64, 3, 52, 8, fuel / 100, fuel < 25 ? '#ff5a3a' : '#ffb02a');
  PP.text('SAVED ' + rescued + '/' + total, 124, 4, { c: '#7aff8a' });
  PP.text('ON BOARD ' + cop.inside + '/3', 194, 4, { c: '#fff' });
  PP.text(PP.fmtTime(tm), 282, 4, { a: 'c', c: tm <= par() ? '#fff' : '#fcc' });
  if (!ended && PP.button('II', W - 18, 1, 16, 12, { fill: '#c4cce8' })) state = 'menu';
  // pointer to nearest waiting person
  const wait = people.filter(p => p.st === 'wait'); if (wait.length && !ended) { const p = wait.reduce((a, b) => Math.abs(a.x - cop.x) < Math.abs(b.x - cop.x) ? a : b), sx = p.x - cam.x; if (sx < 0 || sx > W) PP.text(sx < 0 ? '<' : '>', sx < 0 ? 6 : W - 10, 24, { c: '#fff', sh: K, s: 1.5 }); }
  if ((cop.inside >= 3 || (rescued + cop.inside === total && cop.inside)) && !ended) { const sx = pads[0] - cam.x; PP.text(sx < 0 ? '< FLY TO THE PAD' : sx > W ? 'FLY TO THE PAD >' : 'LAND ON THE PAD', W / 2, 24, { a: 'c', c: '#ffd23f', sh: K }); }
}
function heart(x, y, on) { ART.heart(x + 4, y + 4, on, .46); }
function endPanel() {
  if (endT < .8) return;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)');
  const w = ended === 'win'; ART.panel(80, 26, 160, 126, '#24285c'); PP.rect(81, 27, 158, 20, w ? '#8ae06a' : '#ffb0a0');
  PP.text(w ? 'ALL RESCUED!' : ended === 'fuel' ? 'OUT OF FUEL' : 'COPTER DOWN', 160, 31, { a: 'c', s: 1.5, c: K });
  if (w) { const st = 1 + (hearts === 3 ? 1 : 0) + (tm <= par() ? 1 : 0); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 54 + 6.8, i < st, 0.88); PP.text(hearts === 3 ? 'NO DAMAGE' : 'TOOK DAMAGE', 160, 76, { a: 'c', c: hearts === 3 ? '#7aff8a' : '#ccc' }); PP.text('TIME ' + PP.fmtTime(tm) + '  PAR ' + PP.fmtTime(par()), 160, 86, { a: 'c', c: tm <= par() ? '#fff' : '#fcc' }); }
  else PP.text(rescued + ' OF ' + total + ' RESCUED', 160, 70, { a: 'c', c: '#fff' });
  const nx = w && L < LV.length - 1;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('MISSIONS', 110, 128, 100, 16, { fill: '#c8a4ff' })) state = 'menu';
}
let mt = 0;
function renderMenu() {
  mt += 1 / 60;
  ART.pace(); ART.bg('rcm', c => ART.sky(c, 0, 0, W, H, '#3a9cf0', '#d8f4ff', 16)); ART.glow(40, 30, 50, '#fff6c0', .7); for (let i = 0; i < 4; i++) ART.stand('cloud', (i * 101 + mt * 5) % 400 - 40, 36 + i * 13, .8, { a: .9 }); ART.roll(ART.hills('rca1', '#b0c8e4', { y: 90, amp: 14, peaks: 5, snow: 1, min: 50, max: 90 }), mt * 6, 50); ART.roll(ART.hills('rcb0', '#6ab09a', { y: 110, amp: 16, trees: 'tree', n: 28, size: .8 }), mt * 12, 76); for (let x = 0; x < W; x += 320) g.drawImage(soil('g'), (0), 0, 640, 300, x, 160, 320, 150);
  g.save(); g.translate(274, 32 + Math.sin(mt * 2) * 3); g.scale(1.15, 1.15); g.rotate(.06); ART.put(copA, -2.4, -6, .33); rotr(-1, -18, Math.abs(Math.cos(mt * 30)) * 30 + 8); g.restore();
  g.save(); g.translate(-34, 0); ART.title(['RESCUE COPTER'], 11, ['#ffd23f'], mt, 2.2); g.restore();
  for (let i = 0; i < LV.length; i++) {
    const x = 12 + (i % 5) * 60, y = 44 + Math.floor(i / 5) * 56, op = i < S.open, st = S.stars['l' + i] || 0;
    ART.panel(x, y, 56, 50, op ? '#3f7ae0' : '#4a5078');
    if (op) { PP.text(String(i + 1), x + 28, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.wrap(LV[i].n, 52).forEach((s, k) => PP.text(s, x + 28, y + 17 + k * 8, { a: 'c', c: '#ffffff' }));
      for (let k = 0; k < 3; k++) ART.star(x + 18 + k * 10, y + 38 + 3.4, k < st, 0.44);
      if (PP.tapped(x, y, 56, 50)) { PP.sfx('click'); start(i); } }
    else PP.button('LOCKED', x + 12, y + 14, 32, 22, { disabled: true });
  }
}

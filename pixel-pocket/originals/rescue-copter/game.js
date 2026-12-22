/* Rescue Copter - an original Pixel Pocket game */
const W = 320, H = 180, STEP = 4;
PP.screen(W, H, '#8ac8f0');
const g = PP.x, K = '#000';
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

function render() {
  if (state === 'menu') return renderMenu();
  const lv = LV[L];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, lv.sky[0]); gr.addColorStop(1, lv.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // far hills
  g.fillStyle = 'rgba(80,110,140,.35)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) { const wx = x + cam.x * .3; g.lineTo(x, 110 - cam.y * .3 + Math.sin(wx / 60) * 16 + Math.sin(wx / 23) * 6); } g.lineTo(W, H); g.fill();
  // clouds
  for (let c = 0; c < 6; c++) { const cx = ((c * 140 - cam.x * .15) % 840 + 840) % 840 - 100, cy = 20 + (c * 37) % 50 - cam.y * .2; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(cx, cy, 22, 7, 0, 0, 7); g.ellipse(cx + 14, cy - 4, 14, 7, 0, 0, 7); g.fill(); }
  // terrain
  const k0 = Math.floor(cam.x / STEP), k1 = k0 + W / STEP + 2;
  for (let k = k0; k <= k1 && k < hs.length; k++) {
    const x = k * STEP - cam.x, y = hs[k] - cam.y, t = ty[k];
    if (t === 'w') continue;
    const col = { g: '#5aa848', r: '#8a7a6a', p: '#6a6a72', b: '#c8a888', t: '#2e6a2a', i: '#e8f4ff', f: '#a87a3a' }[t];
    if (t === 't') { PP.rect(x, GY - cam.y, STEP, H, '#4a9a3a'); PP.rect(x, y, STEP, GY - hs[k], '#2e6a2a'); if (k % 5 === 2) PP.rect(x + 1, GY - cam.y - 6, 2, 6, '#6a4a2a'); if (hs[k] < GY - 20) PP.rect(x + 1, y + 2, 1, 2, '#4a8a3a'); continue; }
    if (t === 'b') { PP.rect(x, y, STEP, H, col); if ((k % 3) === 1) for (let yy = y + 5; yy < GY - cam.y; yy += 9) PP.rect(x, yy, 2, 4, '#5a8ac8'); PP.rect(x, y, STEP, 2, '#a87858'); if (hs[k] < WATER && ty[k + 1] === 'w' || ty[k - 1] === 'w') {} continue; }
    if (t === 'i' || t === 'f') { PP.rect(x, y, STEP, 4, col); PP.rect(x, y + 4, STEP, 2, t === 'i' ? '#a8c8e0' : '#7a5a2a'); continue; }
    PP.rect(x, y, STEP, H - y, t === 'g' || t === 'p' ? '#7a5a3a' : '#6a5a4e'); PP.rect(x, y, STEP, 3, col);
    if (t === 'r') { PP.rect(x, y + 3, STEP, H, '#7a6a5e'); if (k % 4 === 0) PP.rect(x + 1, y + 8 + (k % 7) * 3, 2, 1, '#5a4a3e'); }
    if (t === 'p') { PP.rect(x, y, STEP, 3, '#4a4a52'); }
  }
  // water
  const wy = WATER - cam.y; g.fillStyle = 'rgba(40,110,190,.85)';
  for (let k = k0; k <= k1 && k < hs.length; k++) if (ty[k] === 'w' || (hs[k] < WATER && (ty[k] === 'b' || ty[k] === 'i' || ty[k] === 'f') )) { const x = k * STEP - cam.x; if (ty[k] === 'w' || ty[k] === 'b') { g.fillStyle = 'rgba(40,110,190,.85)'; g.fillRect(x, wy, STEP, H - wy); if ((k + Math.floor(PP.time * 4)) % 6 === 0) PP.rect(x, wy, STEP, 1, '#cfe8ff'); } }
  // pads
  for (const px of pads) { const x = px - cam.x, y = GY - cam.y; PP.rect(x - 26, y, 52, 3, '#3a3a42'); PP.text('H', x, y - 1 - 0, { a: 'c', c: '#ffd23f' }); PP.rect(x - 24, y, 2, 3, '#ffd23f'); PP.rect(x + 22, y, 2, 3, '#ffd23f'); PP.rect(x + 30, y - 18, 1, 18, '#ddd'); PP.rect(x + 31, y - 18 + (Math.sin(PP.time * 3) > 0 ? 0 : 1), 6, 3, '#ff7a2a'); }
  // people
  for (const p of people) if (p.st === 'wait' || p.st === 'hook') person(p.x - cam.x, p.y - cam.y, p.st === 'wait' ? p.ph : 0, p.st === 'hook');
  for (const w of walkers) person(w.x - cam.x, w.y - cam.y, PP.time * 2, false, true);
  // rope + hook
  if (rope > 1 || hook.who) { g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(cop.x - cam.x, cop.y + 6 - cam.y); g.lineTo(hook.x - cam.x, hook.y - cam.y); g.stroke(); PP.rect(hook.x - cam.x - 1, hook.y - cam.y - 1, 3, 3, '#ffd23f'); }
  copter();
  for (const b of birds) bird(b.x - cam.x, b.y - cam.y, b.ph, b.d);
  for (const r of rain) PP.rect(r.x - cam.x, r.y - cam.y, 1, 3, 'rgba(220,230,255,.6)');
  PP.drawParts();
  hud();
  if (msgT > 0) PP.text(LV[L].n, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (ended) endPanel(); else PP.drawV();
}
const COP = PP.sprite([
  '..........r.........',
  '.....rrrrrrrrrr.....',
  '....rrwwwwrrrrrrrrrr',
  'rr.rrwwwwwrrrrr....r',
  'rrrrrrwwwrrrrrr.....',
  '.r..rrrrrrrrrr......',
  '.....k.....k........',
  '...kkkkkkkkkkkk.....'], { r: '#e84a3a', w: '#bfe8ff', k: '#333' }, 1);
const COPR = COP, COPL = PP.flip(COP);
function copter() {
  if (ended === 'crash' && endT > .3) return;
  const x = cop.x - cam.x, y = cop.y - cam.y; if (inv > 0 && Math.floor(inv * 10) % 2) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(cop.tilt * .6); g.scale(1.4, 1.4); g.translate(0, -1);
  const fl = cop.vx < -5 || (cop.tilt < -.1);
  g.drawImage(fl ? COPR : COPL, -10, -4);
  const rw = Math.abs(Math.cos(cop.rot)) * 18 + 4; PP.rect(-rw / 2, -6, rw, 1, '#222'); PP.rect(-1, -6, 2, 2, '#444');
  if (cop.inside) for (let q = 0; q < cop.inside; q++) PP.rect((fl ? 2 : -6) + q * 2, -1, 1, 1, '#f2c7a1');
  g.restore();
}
function person(x, y, ph, hang, walk) {
  const wave = !hang && !walk && Math.sin(ph * 6) > 0;
  PP.rect(x - 1, y - 10, 3, 3, '#f2c7a1'); PP.rect(x - 2, y - 7, 5, 4, '#ff8a3a'); PP.rect(x - 2, y - 3, 2, 3, '#3a4a8a'); PP.rect(x + 1, y - 3, 2, 3, '#3a4a8a');
  if (hang) { PP.rect(x - 3, y - 12, 1, 5, '#f2c7a1'); PP.rect(x + 3, y - 12, 1, 5, '#f2c7a1'); }
  else { PP.rect(x + 3, wave ? y - 12 : y - 8, 1, 4, '#f2c7a1'); PP.rect(x - 3, y - 7, 1, 3, '#f2c7a1'); }
  if (!hang && !walk) { PP.text('HELP', x, y - 20 + (wave ? -1 : 0), { a: 'c', c: '#fff', sh: K }); }
}
function bird(x, y, ph, d) { const up = Math.sin(ph) > 0; PP.rect(x - 2, y, 5, 2, '#333'); PP.rect(x + (d > 0 ? 3 : -4), y - 1, 2, 2, '#333'); PP.rect(x - 5, up ? y - 3 : y + 1, 4, 1, '#333'); PP.rect(x + 2, up ? y - 3 : y + 1, 4, 1, '#333'); }
function hud() {
  PP.rect(0, 0, W, 14, 'rgba(0,0,0,.5)');
  for (let i = 0; i < 3; i++) heart(4 + i * 10, 3, i < hearts);
  PP.text('FUEL', 38, 4, { c: '#ffb02a' }); PP.rect(64, 4, 50, 6, '#222'); PP.rect(65, 5, 48 * fuel / 100, 4, fuel < 25 ? (Math.sin(PP.time * 10) > 0 ? '#ff5a3a' : '#7a2a1a') : '#ffb02a');
  PP.text('SAVED ' + rescued + '/' + total, 124, 4, { c: '#7aff8a' });
  PP.text('ON BOARD ' + cop.inside + '/3', 194, 4, { c: '#fff' });
  PP.text(PP.fmtTime(tm), 282, 4, { a: 'c', c: tm <= par() ? '#fff' : '#fcc' });
  if (!ended && PP.button('II', W - 18, 1, 16, 12, { fill: '#445' })) state = 'menu';
  // pointer to nearest waiting person
  const wait = people.filter(p => p.st === 'wait'); if (wait.length && !ended) { const p = wait.reduce((a, b) => Math.abs(a.x - cop.x) < Math.abs(b.x - cop.x) ? a : b), sx = p.x - cam.x; if (sx < 0 || sx > W) PP.text(sx < 0 ? '<' : '>', sx < 0 ? 6 : W - 10, 24, { c: '#fff', sh: K, s: 1.5 }); }
  if ((cop.inside >= 3 || (rescued + cop.inside === total && cop.inside)) && !ended) { const sx = pads[0] - cam.x; PP.text(sx < 0 ? '< FLY TO THE PAD' : sx > W ? 'FLY TO THE PAD >' : 'LAND ON THE PAD', W / 2, 24, { a: 'c', c: '#ffd23f', sh: K }); }
}
const HRT = PP.sprite(['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#ff4a5a' }, 1), HRT0 = PP.sprite(['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], { r: '#553' }, 1);
function heart(x, y, on) { g.drawImage(on ? HRT : HRT0, x, y); }
function endPanel() {
  if (endT < .8) return;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  PP.box(80, 26, 160, 128, '#2a3a5a', '#000', '#4a5a8a');
  const w = ended === 'win';
  PP.text(w ? 'ALL RESCUED!' : ended === 'fuel' ? 'OUT OF FUEL' : 'COPTER DOWN', 160, 34, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { const st = 1 + (hearts === 3 ? 1 : 0) + (tm <= par() ? 1 : 0); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 54, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a' }); PP.text(hearts === 3 ? 'NO DAMAGE' : 'TOOK DAMAGE', 160, 76, { a: 'c', c: hearts === 3 ? '#7aff8a' : '#ccc' }); PP.text('TIME ' + PP.fmtTime(tm) + '  PAR ' + PP.fmtTime(par()), 160, 86, { a: 'c', c: tm <= par() ? '#fff' : '#fcc' }); }
  else PP.text(rescued + ' OF ' + total + ' RESCUED', 160, 70, { a: 'c', c: '#fff' });
  const nx = w && L < LV.length - 1;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('MISSIONS', 110, 128, 100, 16, { fill: '#5a3a5a' })) state = 'menu';
}
let mt = 0;
function renderMenu() {
  mt += 1 / 60;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ac8f0'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  PP.rect(0, 160, W, 20, '#5aa848');
  g.save(); g.translate(260, 24 + Math.sin(mt * 2) * 3); g.scale(2, 2); g.drawImage(COPL, -10, -4); const rw = Math.abs(Math.cos(mt * 30)) * 18 + 4; PP.rect(-rw / 2, -6, rw, 1, '#222'); g.restore();
  PP.text('RESCUE COPTER', 120, 12, { a: 'c', s: 2, c: '#fff', sh: '#a03a2a' });
  for (let i = 0; i < LV.length; i++) {
    const x = 12 + (i % 5) * 60, y = 44 + Math.floor(i / 5) * 56, op = i < S.open, st = S.stars['l' + i] || 0;
    PP.box(x, y, 56, 50, op ? '#2a3a5a' : '#3a4250', '#000', op ? '#4a5a8a' : null);
    if (op) { PP.text(String(i + 1), x + 28, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.wrap(LV[i].n, 52).forEach((s, k) => PP.text(s, x + 28, y + 17 + k * 8, { a: 'c', c: '#b8c8e8' }));
      for (let k = 0; k < 3; k++) PP.text('★', x + 18 + k * 10, y + 38, { a: 'c', c: k < st ? '#ffd23f' : '#3a4a6a' });
      if (PP.tapped(x, y, 56, 50)) { PP.sfx('click'); start(i); } }
    else PP.text('LOCKED', x + 28, y + 20, { a: 'c', c: '#6a7280' });
  }
}

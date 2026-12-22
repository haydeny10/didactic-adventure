/* Space Miner - an original Pixel Pocket game */
const W = 320, H = 180, WW = 760, WH = 460;
PP.screen(W, H, '#05060f');
const g = PP.x, K = '#000';
let S = PP.load('space-miner', { open: 1, stars: {}, cr: 0, up: { l: 0, e: 0, c: 0, m: 0, h: 0 } });
const save = () => PP.save('space-miner', S);
const UPS = [['l', 'LASER', 'MINES FASTER'], ['e', 'ENGINE', 'FLY FASTER'], ['c', 'CARGO', 'CARRY MORE'], ['m', 'MAGNET', 'LONGER REACH'], ['h', 'HULL', 'MORE BUMPS']];
const COST = [30, 60, 110, 180, 280];
const ORE = { rock: { c: '#8a8a94', v: 1, hp: 1 }, iron: { c: '#e07a3a', v: 3, hp: 1.3 }, ice: { c: '#8ad8ff', v: 0, hp: .8 }, gold: { c: '#ffd23f', v: 7, hp: 1.8 }, gem: { c: '#d07aff', v: 15, hp: 2.6 } };
const LV = [
  { n: 'HOME BELT', q: 50, mix: { rock: 5, iron: 4, ice: 2 }, n0: 16, comet: 0, flare: 0, well: 0, t: 150 },
  { n: 'RUSTY RING', q: 100, mix: { rock: 4, iron: 6, ice: 2, gold: 1 }, n0: 18, comet: 0, flare: 0, well: 0, t: 150 },
  { n: 'ICY DRIFT', q: 160, mix: { rock: 3, iron: 3, ice: 5, gold: 3 }, n0: 20, comet: 12, flare: 0, well: 0, t: 150 },
  { n: 'GOLD RUSH', q: 260, mix: { rock: 3, iron: 3, ice: 2, gold: 6 }, n0: 20, comet: 9, flare: 0, well: 0, t: 160 },
  { n: 'GEM NEBULA', q: 380, mix: { rock: 3, iron: 2, ice: 2, gold: 4, gem: 3 }, n0: 22, comet: 10, flare: 40, well: 0, t: 160 },
  { n: 'DEEP VOID', q: 540, mix: { rock: 2, iron: 2, ice: 2, gold: 5, gem: 5 }, n0: 24, comet: 7, flare: 32, well: 1, t: 170 },
];
const ST = { x: WW / 2, y: WH / 2 };
let state = 'menu', L = 0, ship, rocks = [], nug = [], comets = [], stars = [], cam = { x: 0, y: 0 }, tm = 0, earned = 0, cargo = [], fuel = 100, hull = 3, ended = 0, endT = 0, cometT = 0, flareT = 0, flareW = 0, flareOn = 0, laser = null, msg = '', msgT = 0, inv = 0, BOT = null;
const cap = () => 6 + S.up.c * 3, _z = 0, maxHull = () => 3 + S.up.h, mag = () => 22 + S.up.m * 10, maxSp = () => 70 + S.up.e * 12, dps = () => 1 + S.up.l * .45;
function rndMix(m) { let t = 0; for (const k in m) t += m[k]; let r = Math.random() * t; for (const k in m) { r -= m[k]; if (r <= 0) return k; } return 'rock'; }
function mkRock(x, y, sz, kind, vx, vy) {
  const pts = []; const n = 7 + sz * 2; for (let i = 0; i < n; i++) pts.push(.75 + Math.random() * .3);
  const spots = []; for (let i = 0; i < sz * 3; i++) spots.push([Math.random() * 6.28, Math.random() * .7]);
  const r = 7 + sz * 7;
  return { x, y, sz, r, kind, vx: vx ?? (Math.random() - .5) * 8, vy: vy ?? (Math.random() - .5) * 8, a: Math.random() * 6, va: (Math.random() - .5) * .6, pts, spots, hp: (2 + sz * 2) * ORE[kind].hp, mx: (2 + sz * 2) * ORE[kind].hp, hit: 0 };
}
function start(i) {
  L = i; const lv = LV[i];
  ship = { x: ST.x, y: ST.y + 26, vx: 0, vy: 0, a: -Math.PI / 2, thr: 0 };
  rocks = []; nug = []; comets = []; cargo = []; PP.parts.length = 0;
  let k = 0; while (rocks.length < lv.n0 && k++ < 500) { const x = 30 + Math.random() * (WW - 60), y = 30 + Math.random() * (WH - 60), sz = 1 + Math.floor(Math.random() * 3); if (Math.hypot(x - ST.x, y - ST.y) < 70 || rocks.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 10 + sz * 5 + 12)) continue; rocks.push(mkRock(x, y, sz, rndMix(lv.mix))); }
  stars = []; for (let j = 0; j < 140; j++) stars.push({ x: Math.random() * WW, y: Math.random() * WH, d: .3 + Math.random() * .6, c: Math.random() < .2 ? '#aac8ff' : '#fff' });
  tm = lv.t; earned = 0; fuel = 100; hull = maxHull(); ended = 0; endT = 0; cometT = lv.comet || 0; flareT = lv.flare ? lv.flare * .6 : 0; flareW = 0; flareOn = 0; inv = 0; msgT = 2.5; msg = lv.n;
  state = 'play'; PP.sfx('click');
}
PP.loop(update, render);
const MUS_G = PP.genSong('space-miner', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') { PP.vbuttons([]); return; }
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  const lv = LV[L]; tm -= dt; inv -= dt;
  // input
  let ax = 0, ay = 0;
  if (BOT) { const b = BOT(); ax = b.x; ay = b.y; }
  else {
    if (PP.down('ArrowLeft', 'a')) ax -= 1; if (PP.down('ArrowRight', 'd')) ax += 1; if (PP.down('ArrowUp', 'w')) ay -= 1; if (PP.down('ArrowDown', 's')) ay += 1;
    const p = PP.ptr; if (p.down && p.y > 12) { const dx = p.x + cam.x - ship.x, dy = p.y + cam.y - ship.y, d = Math.hypot(dx, dy); if (d > 6) { ax = dx / d; ay = dy / d; } }
  }
  const al = Math.hypot(ax, ay); ship.thr = 0;
  if (al > 0 && fuel > 0) { ax /= al; ay /= al; const A = 120; ship.vx += ax * A * dt; ship.vy += ay * A * dt; ship.thr = 1; fuel -= dt * 2.2; let da = Math.atan2(ay, ax) - ship.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; ship.a += da * Math.min(1, dt * 10); }
  const sp = Math.hypot(ship.vx, ship.vy), mx = maxSp(); if (sp > mx) { ship.vx *= mx / sp; ship.vy *= mx / sp; }
  ship.vx *= 1 - dt * .5; ship.vy *= 1 - dt * .5;
  if (lv.well) { const wx = WW * .8, wy = WH * .25, dx = wx - ship.x, dy = wy - ship.y, d = Math.max(30, Math.hypot(dx, dy)); ship.vx += dx / d * 3000 / d * dt; ship.vy += dy / d * 3000 / d * dt; if (d < 32) { damage(); ship.vx -= dx / d * 120; ship.vy -= dy / d * 120; } }
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  if (ship.x < 6 || ship.x > WW - 6) { ship.vx *= -.6; ship.x = Math.max(6, Math.min(WW - 6, ship.x)); }
  if (ship.y < 6 || ship.y > WH - 6) { ship.vy *= -.6; ship.y = Math.max(6, Math.min(WH - 6, ship.y)); }
  // rocks
  for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; r.hit -= dt; if (r.x < r.r || r.x > WW - r.r) r.vx *= -1; if (r.y < r.r || r.y > WH - r.r) r.vy *= -1;
    if (Math.hypot(r.x - ST.x, r.y - ST.y) < r.r + 30) { const dx = r.x - ST.x, dy = r.y - ST.y, d = Math.hypot(dx, dy) || 1; r.vx = dx / d * 8; r.vy = dy / d * 8; }
    const dx = ship.x - r.x, dy = ship.y - r.y, d = Math.hypot(dx, dy);
    if (d < r.r + 6) { const nx = dx / d, ny = dy / d, vn = ship.vx * nx + ship.vy * ny; if (vn < 0) { ship.vx -= 1.6 * vn * nx; ship.vy -= 1.6 * vn * ny; if (-vn > 40) damage(); else PP.sfx('tick'); } ship.x = r.x + nx * (r.r + 6); ship.y = r.y + ny * (r.r + 6); }
  }
  // laser: nearest rock in range
  laser = null; let best = 1e9;
  for (const r of rocks) { const d = Math.hypot(r.x - ship.x, r.y - ship.y) - r.r; if (d < 46 && d < best) { best = d; laser = r; } }
  if (laser) { laser.hp -= dps() * dt; laser.hit = .1; if (Math.random() < dt * 14) { const a = Math.atan2(ship.y - laser.y, ship.x - laser.x); PP.burst(laser.x + Math.cos(a) * laser.r - cam.x, laser.y + Math.sin(a) * laser.r - cam.y, 1, ['#fff', ORE[laser.kind].c], 30, .3, 0); } if (Math.random() < dt * 3) PP.sfx('tick'); if (laser.hp <= 0) crack(laser); }
  rocks = rocks.filter(r => r.hp > 0);
  // respawn rocks at edges
  if (rocks.length < lv.n0 * .7 && Math.random() < dt * .6) { const side = Math.random() < .5, x = side ? (Math.random() < .5 ? 20 : WW - 20) : Math.random() * WW, y = side ? Math.random() * WH : (Math.random() < .5 ? 20 : WH - 20); if (Math.hypot(x - ship.x, y - ship.y) > 160) rocks.push(mkRock(x, y, 1 + Math.floor(Math.random() * 3), rndMix(lv.mix))); }
  // nuggets
  for (const n of nug) { n.t += dt; const dx = ship.x - n.x, dy = ship.y - n.y, d = Math.hypot(dx, dy);
    const full = n.kind !== 'ice' && cargo.length >= cap();
    if (d < mag() && !full && n.t > .4) { n.vx += dx / d * 260 * dt; n.vy += dy / d * 260 * dt; }
    n.vx *= 1 - dt * 1.2; n.vy *= 1 - dt * 1.2; n.x += n.vx * dt; n.y += n.vy * dt;
    if (d < 6 && !full && n.t > .4) { n.got = 1; if (n.kind === 'ice') { fuel = Math.min(100, fuel + 12); PP.floatText('+FUEL', n.x - cam.x, n.y - cam.y - 6, '#8ad8ff'); } else cargo.push(n.kind); PP.sfx('coin'); }
  }
  nug = nug.filter(n => !n.got && n.t < 40);
  // comets
  if (lv.comet) { cometT -= dt; if (cometT <= 0) { cometT = lv.comet * (.6 + Math.random() * .8); const fromL = Math.random() < .5, y = ship.y + (Math.random() - .5) * 200; comets.push({ x: fromL ? -20 : WW + 20, y, vx: fromL ? 110 : -110, vy: (Math.random() - .5) * 40, warn: 1.4 }); PP.sfx('power'); } }
  for (const c of comets) { if (c.warn > 0) { c.warn -= dt; continue; } c.x += c.vx * dt; c.y += c.vy * dt; if (Math.random() < .8) PP.parts.push({ x: c.x - cam.x, y: c.y - cam.y, vx: -c.vx * .2 + (Math.random() - .5) * 20, vy: (Math.random() - .5) * 20, t: .5, c: Math.random() < .5 ? '#ffb02a' : '#ff5a2a', g: 0 });
    if (Math.hypot(c.x - ship.x, c.y - ship.y) < 9) { damage(); c.dead = 1; }
    for (const r of rocks) if (Math.hypot(c.x - r.x, c.y - r.y) < r.r + 3) { r.hp = 0; crack(r); c.dead = 1; break; } }
  rocks = rocks.filter(r => r.hp > 0);
  comets = comets.filter(c => !c.dead && c.x > -40 && c.x < WW + 40);
  // solar flare
  if (lv.flare) { flareT -= dt; if (flareT <= 0 && !flareW && !flareOn) { flareW = 3.5; PP.sfx('power'); }
    if (flareW > 0) { flareW -= dt; if (flareW <= 0) { flareW = 0; flareOn = 2.5; PP.sfx('boom'); PP.shake(3); } }
    if (flareOn > 0) { flareOn -= dt; if (!sheltered() && inv <= 0) damage(); if (flareOn <= 0) flareT = lv.flare * (.8 + Math.random() * .4); } }
  // station
  if (Math.hypot(ship.x - ST.x, ship.y - ST.y) < 22) dock();
  // camera
  cam.x += (ship.x - W / 2 + ship.vx * .4 - cam.x) * Math.min(1, dt * 4); cam.y += (ship.y - H / 2 + ship.vy * .3 - cam.y) * Math.min(1, dt * 4);
  cam.x = Math.max(0, Math.min(WW - W, cam.x)); cam.y = Math.max(0, Math.min(WH - H, cam.y));
  if (tm <= 0) { tm = 0; finish(); }
}
function sheltered() { // flare comes from the left: shadow behind a rock or the station
  const occ = rocks.concat([{ x: ST.x, y: ST.y, r: 18 }]);
  return occ.some(r => r.x < ship.x && ship.x - r.x < 70 && Math.abs(ship.y - r.y) < r.r * .9);
}
function crack(r) {
  PP.sfx('boom'); PP.burst(r.x - cam.x, r.y - cam.y, 8 + r.sz * 4, [ORE[r.kind].c, '#6a6a74', '#fff'], 50, .6, 0);
  const n = r.kind === 'rock' ? r.sz : r.sz + 1;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; nug.push({ x: r.x, y: r.y, vx: Math.cos(a) * 30 + r.vx, vy: Math.sin(a) * 30 + r.vy, kind: r.kind, t: 0 }); }
  if (r.sz > 1) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; rocks.push(mkRock(r.x + Math.cos(a) * 6, r.y + Math.sin(a) * 6, r.sz - 1, Math.random() < .7 ? r.kind : 'rock', Math.cos(a) * 14, Math.sin(a) * 14)); }
}
function damage() { if (inv > 0) return; hull--; inv = 1.2; PP.sfx('hit'); PP.shake(4); PP.burst(ship.x - cam.x, ship.y - cam.y, 10, ['#ffd23f', '#ff5a3a', '#888'], 60, .5, 0);
  if (cargo.length) { const k = cargo.pop(); nug.push({ x: ship.x, y: ship.y, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, kind: k, t: -1 }); }
  if (hull <= 0) { PP.sfx('lose'); msg = 'TOWED BACK TO THE STATION'; msgT = 2; hull = maxHull(); cargo = []; ship.x = ST.x; ship.y = ST.y + 26; ship.vx = ship.vy = 0; fuel = 100; tm = Math.max(0, tm - 10); } }
function dock() {
  if (cargo.length) { let v = 0; for (const k of cargo) v += ORE[k].v; earned += v; PP.sfx('win'); PP.floatText('+' + v, ST.x - cam.x, ST.y - cam.y - 20, '#ffd23f'); cargo = []; }
  if (fuel < 100) fuel = Math.min(100, fuel + 40 * (1 / 30));
}
function finish() {
  const lv = LV[L], st = earned >= lv.q * 2 ? 3 : earned >= lv.q * 1.5 ? 2 : earned >= lv.q ? 1 : 0;
  ended = st ? 'win' : 'lose'; S.cr += earned; if (st) { S.stars[L] = Math.max(S.stars[L] || 0, st); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); }
  save(); PP.sfx(st ? 'win' : 'lose');
}
// ---------- render ----------
function render() { PP.pad(state === 'play' && !ended && { move: 'FLY' });
  if (state === 'menu') return menu();
  if (state === 'shop') return shop();
  const lv = LV[L], ox = cam.x, oy = cam.y;
  g.fillStyle = '#05060f'; g.fillRect(0, 0, W, H);
  if (lv.n === 'GEM NEBULA' || lv.well) { for (let k = 0; k < 14; k++) { const r = 30 + (k * 37) % 50; g.globalAlpha = .07; g.fillStyle = k % 3 ? (lv.well ? '#4a3a8a' : '#8a3a9a') : '#2a5a9a'; g.beginPath(); g.arc((k * 131) % WW - ox * .5 + 60, (k * 89) % WH - oy * .5 + 40, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
  for (const s of stars) { const x = (s.x - ox * s.d) % W, y = (s.y - oy * s.d) % H; PP.rect(x < 0 ? x + W : x, y < 0 ? y + H : y, 1, 1, s.c); }
  if (lv.well) { const wx = WW * .8 - ox, wy = WH * .25 - oy; for (let k = 4; k > 0; k--) { g.globalAlpha = .12 * k; g.strokeStyle = '#b08aff'; g.lineWidth = 1; g.beginPath(); g.arc(wx, wy, 14 + k * 9 + Math.sin(PP.time * 3 + k) * 2, 0, 7); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#000'; g.beginPath(); g.arc(wx, wy, 14, 0, 7); g.fill(); g.strokeStyle = '#d0b0ff'; g.beginPath(); g.arc(wx, wy, 15, 0, 7); g.stroke(); }
  // world border
  g.strokeStyle = 'rgba(90,120,200,.25)'; g.setLineDash([3, 3]); g.strokeRect(.5 - ox, .5 - oy, WW - 1, WH - 1); g.setLineDash([]);
  drawStation(ST.x - ox, ST.y - oy);
  for (const r of rocks) drawRock(r, ox, oy);
  for (const n of nug) { const x = n.x - ox, y = n.y - oy, c = ORE[n.kind].c; PP.rect(x - 3, y - 3, 6, 6, '#1a1a24'); PP.rect(x - 2, y - 2, 4, 4, c); if (Math.sin(PP.time * 8 + n.x) > .6) PP.rect(x - 1, y - 1, 1, 1, '#fff'); }
  if (laser) { const a = Math.atan2(laser.y - ship.y, laser.x - ship.x), ex = laser.x - Math.cos(a) * laser.r * .85, ey = laser.y - Math.sin(a) * laser.r * .85; g.strokeStyle = Math.sin(PP.time * 40) > 0 ? '#ff6ad0' : '#ffb0e8'; g.lineWidth = 1 + (S.up.l > 2 ? 1 : 0); g.beginPath(); g.moveTo(ship.x - ox, ship.y - oy); g.lineTo(ex - ox, ey - oy); g.stroke(); PP.rect(ex - ox - 1, ey - oy - 1, 3, 3, '#fff'); }
  for (const c of comets) { if (c.warn > 0) { if (Math.sin(PP.time * 16) > 0) { const y = Math.max(16, Math.min(H - 8, c.y - oy)); PP.text('!', c.vx > 0 ? 4 : W - 8, y, { c: '#ff7a3a', s: 2 }); } continue; } const x = c.x - ox, y = c.y - oy; g.fillStyle = '#ff7a2a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); PP.rect(x - 2, y - 2, 4, 4, '#fff0a0'); }
  drawShip(ship.x - ox, ship.y - oy);
  PP.drawParts();
  if (flareW > 0) { g.globalAlpha = .15 + Math.sin(PP.time * 10) * .08; g.fillStyle = '#ffb02a'; g.fillRect(0, 0, 18, H); g.globalAlpha = 1; PP.text('SOLAR FLARE! HIDE BEHIND A ROCK', W / 2, 24, { a: 'c', c: '#ffd23f', sh: K }); PP.text('<', 6, 80, { c: '#ffd23f', s: 2 }); }
  if (flareOn > 0) { g.globalAlpha = .22; g.fillStyle = '#ffe0a0'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; for (const r of rocks.concat([{ x: ST.x, y: ST.y, r: 18 }])) { const x = r.x - ox, y = r.y - oy; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y - r.r * .9, 70, r.r * 1.8); } }
  hud();
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', s: msg.length > 14 ? 1 : 2, c: '#fff', sh: K });
  if (ended && endT > .6) endPanel();
}
function drawRock(r, ox, oy) {
  const x = r.x - ox, y = r.y - oy; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return;
  const base = r.kind === 'ice' ? '#5a7a9a' : r.kind === 'gem' ? '#4a3a5a' : '#5a5660';
  g.fillStyle = r.hit > 0 && Math.sin(PP.time * 50) > 0 ? '#9a96a0' : base; g.beginPath();
  for (let i = 0; i < r.pts.length; i++) { const a = r.a + i / r.pts.length * 6.283, rr = r.r * r.pts[i]; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(x - r.r * .25, y - r.r * .25, r.r * .45, 0, 7); g.fill();
  if (r.kind !== 'rock') for (const [a, d] of r.spots) { const px = x + Math.cos(a + r.a) * d * r.r, py = y + Math.sin(a + r.a) * d * r.r; PP.rect(px - 1.5, py - 1.5, 3, 3, ORE[r.kind].c); }
  else for (const [a, d] of r.spots) { const px = x + Math.cos(a + r.a) * d * r.r, py = y + Math.sin(a + r.a) * d * r.r; PP.rect(px - 1, py, 2, 1, '#3a3640'); }
  if (r.hp < r.mx) { PP.rect(x - 8, y - r.r - 6, 16, 2, '#2a2a34'); PP.rect(x - 8, y - r.r - 6, 16 * r.hp / r.mx, 2, ORE[r.kind].c); }
}
function drawShip(x, y) {
  if (inv > 0 && Math.sin(PP.time * 30) > 0) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(ship.a); g.scale(1.5, 1.5);
  if (ship.thr) { const f = 3 + Math.random() * 4; g.fillStyle = '#ffb02a'; g.fillRect(-6 - f, -2, f, 4); g.fillStyle = '#fff0a0'; g.fillRect(-6 - f / 2, -1, f / 2, 2); }
  g.fillStyle = '#d8dce8'; g.fillRect(-6, -4, 10, 8); g.fillStyle = '#ffb02a'; g.fillRect(-6, -5, 6, 2); g.fillRect(-6, 3, 6, 2);
  g.fillStyle = '#d8dce8'; g.beginPath(); g.moveTo(4, -4); g.lineTo(8, 0); g.lineTo(4, 4); g.fill();
  g.fillStyle = '#3aa0ff'; g.fillRect(0, -2, 4, 4); g.fillStyle = '#aee0ff'; g.fillRect(1, -2, 2, 1);
  g.restore();
  // cargo dots
  const c = cargo.length; if (c) { PP.rect(x - 7, y + 8, 14, 2, '#2a2a34'); PP.rect(x - 7, y + 8, 14 * c / cap(), 2, c >= cap() ? '#ff7a4a' : '#ffd23f'); }
}
function drawStation(x, y) {
  const t = PP.time * .5;
  g.strokeStyle = '#6a7a9a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 18, 0, 7); g.stroke();
  for (let i = 0; i < 6; i++) { const a = t + i / 6 * 6.283; PP.rect(x + Math.cos(a) * 18 - 2, y + Math.sin(a) * 18 - 2, 4, 4, i % 2 ? '#ffd23f' : '#d8dce8'); }
  PP.rect(x - 6, y - 6, 12, 12, '#a8b0c8'); PP.rect(x - 4, y - 4, 8, 8, '#3a4a6a'); PP.rect(x - 2, y - 2, 4, 4, Math.sin(PP.time * 4) > 0 ? '#5aff8a' : '#2a8a4a');
  PP.rect(x - 22, y - 1, 4, 2, '#8a9ab8'); PP.rect(x + 18, y - 1, 4, 2, '#8a9ab8');
  if (cargo.length) PP.text('SELL', x, y + 24, { a: 'c', c: '#5aff8a' });
}
function hud() {
  const lv = LV[L];
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.6)');
  PP.text('$' + earned + '/' + lv.q, 3, 3, { c: earned >= lv.q ? '#7aff8a' : '#ffd23f' });
  PP.text(PP.fmtTime(Math.ceil(tm)), 84, 3, { c: tm < 15 ? '#ff7a6a' : '#fff' });
  PP.text('CARGO', 122, 3, { c: '#c8c8d8' }); PP.rect(154, 3, 40, 6, '#2a2a34'); PP.rect(154, 3, 40 * cargo.length / cap(), 6, cargo.length >= cap() ? '#ff7a4a' : '#ffd23f');
  PP.text('FUEL', 200, 3, { c: '#c8c8d8' }); PP.rect(226, 3, 36, 6, '#2a2a34'); PP.rect(226, 3, 36 * Math.max(0, fuel) / 100, 6, fuel < 25 ? (Math.sin(PP.time * 10) > 0 ? '#ff5a3a' : '#7a2a1a') : '#8ad8ff');
  for (let i = 0; i < maxHull(); i++) PP.rect(268 + i * 5, 3, 4, 6, i < hull ? '#5aff8a' : '#2a3a2a');
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#445' })) state = 'menu';
  // station arrow
  const sx = ST.x - cam.x, sy = ST.y - cam.y;
  if (sx < 0 || sx > W || sy < 12 || sy > H) { const a = Math.atan2(sy - H / 2, sx - W / 2), x = W / 2 + Math.cos(a) * 140, y = H / 2 + 4 + Math.sin(a) * 74; const on = cargo.length < cap() || Math.sin(PP.time * 8) > 0; g.fillStyle = on ? '#5aff8a' : '#1a5a2a'; g.beginPath(); g.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.lineTo(x + Math.cos(a + 2.4) * 5, y + Math.sin(a + 2.4) * 5); g.lineTo(x + Math.cos(a - 2.4) * 5, y + Math.sin(a - 2.4) * 5); g.fill(); PP.text('BASE', x - Math.cos(a) * 12, y - Math.sin(a) * 10 - 3, { a: 'c', c: '#5aff8a', sh: K }); }
  if (cargo.length >= cap() && Math.sin(PP.time * 4) > -.3) PP.text('CARGO FULL - FLY TO THE STATION', W / 2, 16, { a: 'c', c: '#ffb06a', sh: K });
  else if (fuel <= 0) PP.text('OUT OF FUEL - GRAB ICE OR DRIFT HOME', W / 2, 16, { a: 'c', c: '#ff9a8a', sh: K });
}
function endPanel() {
  const w = ended === 'win', lv = LV[L], st = S.stars[L] && earned >= lv.q ? (earned >= lv.q * 2 ? 3 : earned >= lv.q * 1.5 ? 2 : 1) : 0;
  PP.box(70, 34, 180, 116, '#10142a', '#6a7aaa');
  PP.text(w ? 'SHIFT COMPLETE!' : 'QUOTA MISSED', 160, 42, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 60, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#2a3050' });
  PP.text('EARNED $' + earned + '  QUOTA $' + lv.q, 160, 80, { a: 'c', c: '#fff' });
  PP.text('2★ $' + Math.ceil(lv.q * 1.5) + '   3★ $' + lv.q * 2, 160, 90, { a: 'c', c: '#a8b0d0' });
  PP.text('BANK $' + S.cr, 160, 100, { a: 'c', c: '#ffd23f' });
  const nx = w && L + 1 < LV.length;
  if (PP.button('UPGRADES', 76, 112, 82, 16, { fill: '#3a6a9a' })) state = 'shop';
  if (PP.button('RETRY', 162, 112, 82, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button(nx ? 'NEXT SECTOR' : 'SECTORS', 100, 132, 120, 14, { fill: nx ? '#3a8a4a' : '#5a3a5a' })) { if (nx) start(L + 1); else state = 'menu'; }
}
function shop() {
  g.fillStyle = '#05060f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 50; i++) PP.rect((i * 67) % W, (i * 41) % H, 1, 1, '#556');
  PP.text('SHIP UPGRADES', 160, 6, { a: 'c', s: 2, c: '#fff', sh: '#3a4a8a' });
  PP.text('BANK $' + S.cr, 160, 24, { a: 'c', c: '#ffd23f' });
  UPS.forEach(([k, n, d], i) => { const y = 36 + i * 24, lv = S.up[k];
    PP.box(20, y, 280, 21, '#14183a', '#3a4a7a'); PP.text(n, 26, y + 4, { c: '#fff' }); PP.text(d, 26, y + 12, { c: '#8a96c0' });
    for (let j = 0; j < 5; j++) PP.rect(140 + j * 13, y + 7, 11, 6, j < lv ? '#3aa0ff' : '#2a2e4a');
    if (lv >= 5) PP.text('MAX', 254, y + 7, { a: 'c', c: '#5aff8a' });
    else { const c = COST[lv]; if (PP.button('$' + c, 220, y + 3, 70, 15, { fill: S.cr >= c ? '#3a8a4a' : '#3a3a4a', disabled: S.cr < c }) && S.cr >= c) { S.cr -= c; S.up[k]++; save(); PP.sfx('power'); } } });
  if (PP.button('BACK', 120, 160, 80, 16, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#05060f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) { const x = ((i * 67) + PP.time * (5 + i % 3 * 4)) % W, y = (i * 41) % H; PP.rect(x, y, 1, 1, i % 5 ? '#556' : '#ccd'); }
  const bx = 290 + Math.sin(PP.time) * 3, by = 18 + Math.cos(PP.time * .8) * 3;
  g.save(); g.translate(bx, by); g.rotate(-.3); g.fillStyle = '#d8dce8'; g.fillRect(-12, -8, 20, 16); g.fillStyle = '#3aa0ff'; g.fillRect(0, -4, 8, 8); g.fillStyle = '#ffb02a'; g.fillRect(-12, -10, 12, 4); g.fillRect(-12, 6, 12, 4); g.fillRect(-20 - Math.random() * 6, -3, 8, 6); g.restore();
  PP.text('SPACE MINER', 140, 10, { a: 'c', s: 3, c: '#ffd23f', sh: '#6a3a1a' });
  PP.text('CRACK ROCKS. GRAB ORE. BEAT THE QUOTA.', 160, 36, { a: 'c', c: '#a8b8e0' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 3, r = Math.floor(i / 3), x = 16 + c * 98, y = 50 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 92, 46, { fill: op ? '#1a2250' : '#101428', disabled: !op }) && op) start(i);
    if (op) { PP.text((i + 1) + ' ' + LV[i].n, x + 46, y + 5, { a: 'c', c: '#fff' }); PP.text('QUOTA $' + LV[i].q, x + 46, y + 17, { a: 'c', c: '#ffd23f' });
      const tags = [LV[i].comet ? 'COMETS' : '', LV[i].flare ? 'FLARES' : '', LV[i].well ? 'GRAVITY' : ''].filter(Boolean).join(' '); PP.text(tags || 'CALM', x + 46, y + 26, { a: 'c', c: '#8a96c0' });
      for (let k = 0; k < 3; k++) PP.text('★', x + 36 + k * 10, y + 36, { a: 'c', c: k < st ? '#ffd23f' : '#2a3050' }); }
    else PP.text('LOCKED', x + 46, y + 18, { a: 'c', c: '#4a5070' });
  }
  if (PP.button('UPGRADES  $' + S.cr, 90, 156, 140, 18, { fill: '#3a6a9a' })) state = 'shop';
}

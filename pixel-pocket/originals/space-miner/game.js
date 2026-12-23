/* Space Miner - an original Pixel Pocket game */
const W = 320, H = 180, WW = 760, WH = 460;
const g = ART.start(W, H, '#0e0c2c'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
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
  space(L); stars.forEach((s, i) => { let x = (s.x - ox * s.d) % W, y = (s.y - oy * s.d) % H; if (x < 0) x += W; if (y < 0) y += H; g.globalAlpha = .5 + .5 * Math.sin(PP.time * 2 + i); const z = s.d > .7 ? 1.3 : .8; PP.rect(x, y, z, z, s.c); if (s.d > .84) { PP.rect(x - 1.6, y + .4, 4.6, .5, s.c); PP.rect(x + .4, y - 1.6, .5, 4.6, s.c); } }); g.globalAlpha = 1;
  if (lv.well) { const wx = WW * .8 - ox, wy = WH * .25 - oy; ART.glow(wx, wy, 70, '#9a5aff', .55); for (let k = 0; k < 5; k++) { g.save(); g.translate(wx, wy); g.rotate(PP.time * (1.6 - k * .22) + k * 1.3); g.lineWidth = 2.6 - k * .35; g.strokeStyle = ['#fff0c0', '#ffb0e8', '#d08aff', '#9a6aff', '#6a5ae0'][k]; g.globalAlpha = .9 - k * .15; const R2 = 17 + k * 7.5; for (let q = 0; q < 2; q++) { g.beginPath(); g.arc(0, 0, R2, q * 3.14, q * 3.14 + 2.1); g.stroke(); } g.restore(); } el(g, wx, wy, 14, 14, '#05030f'); }
  // world border
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(130,170,255,.45)'; g.setLineDash([5, 4]); g.strokeRect(.5 - ox, .5 - oy, WW - 1, WH - 1); g.setLineDash([]);
  drawStation(ST.x - ox, ST.y - oy);
  for (const r of rocks) drawRock(r, ox, oy);
  for (const n of nug) { const x = n.x - ox, y = n.y - oy; if (n.kind !== 'rock') ART.glow(x, y, 9, ORE[n.kind].c, .55 + Math.sin(PP.time * 6 + n.x) * .2); ART.put(nugA(n.kind), x, y, .33, { rot: Math.sin(PP.time * 2 + n.x) * .5 }); }
  if (laser) { const a = Math.atan2(laser.y - ship.y, laser.x - ship.x), ex = laser.x - Math.cos(a) * laser.r * .85 - ox, ey = laser.y - Math.sin(a) * laser.r * .85 - oy, sx = ship.x - ox, sy = ship.y - oy, w = 1.6 + S.up.l * .3 + Math.sin(PP.time * 40) * .4; for (const [z, c] of [[w * 3, 'rgba(255,90,200,.28)'], [w * 1.5, '#ff5ac8'], [w * .6, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = z; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); } ART.glow(ex, ey, 13 + Math.random() * 4, '#ff8adc', .9); PP.rect(ex - 1.4, ey - 1.4, 2.8, 2.8, '#fff'); }
  for (const c of comets) { if (c.warn > 0) { if (Math.sin(PP.time * 16) > 0) { const y = Math.max(20, Math.min(H - 10, c.y - oy)), X = c.vx > 0 ? 9 : W - 9; tri(g, [[X, y - 8], [X + 8, y + 7], [X - 8, y + 7]], K); tri(g, [[X, y - 6], [X + 6.4, y + 6], [X - 6.4, y + 6]], '#ff7a3a'); PP.text('!', X, y - 3, { a: 'c', c: K }); } continue; } const x = c.x - ox, y = c.y - oy, d = c.vx > 0 ? -1 : 1; ART.glow(x, y, 20, '#ff8a2a', .8); g.save(); g.translate(x, y); g.rotate(Math.atan2(c.vy, c.vx)); tri(g, [[2, -5.4], [2, 5.4], [-24 - Math.random() * 6, 0]], '#ff6a2a'); tri(g, [[2, -3.4], [2, 3.4], [-15, 0]], '#ffc84a'); g.restore(); ART.put(art('mscm', 36, 36, k => { oe(k, 18, 18, 14, 14, '#ff9a3c'); el(k, 15, 14, 9, 8, '#ffd86a'); el(k, 13, 12, 4, 3, '#fffbe0'); [[23, 22, 3], [14, 25, 2], [25, 13, 2]].forEach(p => el(k, p[0], p[1], p[2], p[2], '#c8501a')); }), x, y, .36, { rot: PP.time * 6 * -d }); }
  drawShip(ship.x - ox, ship.y - oy);
  PP.drawParts();
  if (flareW > 0) { g.globalAlpha = .15 + Math.sin(PP.time * 10) * .08; g.fillStyle = '#ffb02a'; g.fillRect(0, 0, 18, H); g.globalAlpha = 1; PP.text('SOLAR FLARE! HIDE BEHIND A ROCK', W / 2, 24, { a: 'c', c: '#ffd23f', sh: K }); PP.text('<', 6, 80, { c: '#ffd23f', s: 2 }); }
  if (flareOn > 0) { g.globalAlpha = .22; g.fillStyle = '#ffe0a0'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; for (const r of rocks.concat([{ x: ST.x, y: ST.y, r: 18 }])) { const x = r.x - ox, y = r.y - oy; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y - r.r * .9, 70, r.r * 1.8); } }
  hud();
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', s: msg.length > 14 ? 1 : 2, c: '#fff', sh: K });
  if (ended && endT > .6) endPanel();
}
/* far space: a dusty nebula and a planet, different for every sector */
const NEB = [['#3a4a9a', '#5a9ad8', '#c88a5a'], ['#9a4a4a', '#d88a5a', '#d86a4a'], ['#2a6a9a', '#7ad8f0', '#a8e8ff'], ['#8a6a2a', '#f0c05a', '#f0b84a'], ['#8a2a8a', '#ff7ad8', '#c87aff'], ['#4a2a9a', '#8a6aff', '#5a6ad8']];
function space(i) { const N = NEB[i]; ART.bg('msn' + i, c => { ART.sky(c, 0, 0, W, H, '#0e0c2c', '#1e1848', 14); const r = ART.rnd(i * 31 + 9), bl = [...Array(5)].map(() => [r() * W, 20 + r() * (H - 30), 30 + r() * 40]); for (let k = 0; k < 3800; k++) { const b = bl[k % 5], a = r() * 6.28, d = (r() + r() + r()) / 3 * b[2] * 1.7; c.globalAlpha = .32; Q(c, b[0] + Math.cos(a) * d * 1.5, b[1] + Math.sin(a) * d * .8, 1, 1, k % 4 ? N[0] : N[1]); } c.globalAlpha = 1; });
  const X = [250, 60, 270, 52, 240, 46][i] - (cam.x - WW / 2 + W / 2) * .05, Y = [130, 128, 44, 54, 120, 132][i] - (cam.y - WH / 2 + H / 2) * .05, z = [.36, .3, .4, .33, .3, .34][i]; ART.put(art('msp' + i, 150, 110, c => { const f = N[2], d = ART.mix(f, '#160c3a', .55), l = ART.mix(f, '#ffffff', .4); if (i % 2) { el(c, 75, 55, 73, 12, '#1a1438'); el(c, 75, 55, 71, 10, ART.mix(f, '#ffffff', .3)); el(c, 75, 55, 58, 6, '#1a1438'); } el(c, 75, 55, 42, 42, d); for (let y = -40; y <= 40; y++) { const w = Math.sqrt(1640 - y * y); Q(c, 75 - w, 55 + y, w * 1.45, 1, Math.floor((y + 44 + Math.sin(y) * 2) / 9) % 2 ? f : ART.mix(f, d, .3)); Q(c, 75 - w, 55 + y, w * .4, 1, l); } if (i % 2) { c.save(); c.beginPath(); c.rect(0, 55, 150, 60); c.clip(); for (let x = -72; x <= 72; x++) { const y = 10 * Math.sqrt(1 - (x / 73) ** 2); Q(c, 75 + x, 55 + y - 3, 1, 5, ART.mix(f, '#ffffff', .4)); } c.restore(); } else [[60, 40, 6], [80, 62, 8], [56, 70, 4]].forEach(p => { el(c, p[0], p[1], p[2], p[2] * .7, d); }); }), X, Y, z, { a: .85 }); }
const ROCKC = { rock: ['#8a86a8', '#b4b0d0', '#5c5880'], iron: ['#8a7488', '#b89cac', '#5e4a68'], ice: ['#6a9ad0', '#a8d8f8', '#4468a8'], gold: ['#8a7a80', '#b8a8a0', '#5e5068'], gem: ['#6a5498', '#9a84cc', '#44346c'] };
const crystal = (c, x, y, z, f) => { const l = ART.mix(f, '#ffffff', .6), d = ART.mix(f, '#201040', .35); tri(c, [[x, y - z - 2], [x + z * .8 + 2, y - z * .2], [x, y + z + 2], [x - z * .8 - 2, y - z * .2]], K); tri(c, [[x, y - z], [x + z * .8, y - z * .2], [x, y + z], [x - z * .8, y - z * .2]], f); tri(c, [[x, y - z], [x - z * .8, y - z * .2], [x, y]], l); tri(c, [[x + z * .8, y - z * .2], [x, y + z], [x, y]], d); };
const rockA = (kd, sz, v) => { const R2 = 7 + sz * 7, D = R2 * 6 + 14; return art('msr' + kd + sz + v, D, D, c => { const [f, l, d] = ROCKC[kd], M = D / 2, r = ART.rnd(sz * 97 + v * 331 + kd.length * 13 + 7), n = 9 + sz * 2, pt = [...Array(n)].map(() => .8 + r() * .22), P = (k, dx = 0, dy = 0, e = 0) => pt.map((q, i) => { const a = i / n * 6.283; return [M + dx + Math.cos(a) * (R2 * 3 * q * k + e), M + dy + Math.sin(a) * (R2 * 3 * q * k + e)]; });
  tri(c, P(1, 0, 0, 2.5), K); tri(c, P(1), d); tri(c, P(.88, -R2 * .16, -R2 * .18), f); tri(c, P(.5, -R2 * .6, -R2 * .7), l); for (let i = 0; i < 3 + sz * 2; i++) { const a = r() * 6.28, q = r() * R2 * 2, z = 2 + r() * (2 + sz * 1.6), x = M + Math.cos(a) * q, y = M + Math.sin(a) * q; el(c, x, y, z, z * .85, d); el(c, x + 1, y + 1, z - 1, z * .85 - 1, ART.mix(d, '#100820', .3)); el(c, x + z * .3, y + z * .7, z * .6, 1, l); }
  if (kd !== 'rock') for (let i = 0; i < 2 + sz * 2; i++) { const a = i / (2 + sz * 2) * 6.28 + r() * .6, q = R2 * (1 + r() * 1.1), x = M + Math.cos(a) * q, y = M + Math.sin(a) * q, z = 5 + r() * 3 + sz; if (kd === 'gold' || kd === 'iron') { oe(c, x, y, z, z * .75, ORE[kd].c); el(c, x - z * .3, y - z * .3, z * .4, z * .25, '#fff4c8'); el(c, x + z * .3, y + z * .3, z * .4, z * .2, ART.mix(ORE[kd].c, '#402010', .4)); } else { crystal(c, x - z * .6, y + 2, z * .8, ORE[kd].c); crystal(c, x + z * .4, y, z * 1.25, ORE[kd].c); } } }); };
const nugA = k => art('msn_' + k, 30, 30, c => { if (k === 'gem' || k === 'ice') crystal(c, 15, 15, 12, ORE[k].c); else { const f = k === 'rock' ? '#a8a4c4' : ORE[k].c; oe(c, 15, 16, 11, 9, f); el(c, 11, 12, 5, 3, ART.mix(f, '#ffffff', .65)); el(c, 18, 21, 6, 3, ART.mix(f, '#301848', .35)); oe(c, 21, 10, 4, 4, f); } });
function drawRock(r, ox, oy) {
  const x = r.x - ox, y = r.y - oy; if (x < -36 || x > W + 36 || y < -36 || y > H + 36) return; const v = Math.floor(r.pts[0] * 1000) % 4;
  if (r.kind === 'gem' || r.kind === 'gold') ART.glow(x, y, r.r * 1.6, ORE[r.kind].c, .22); ART.put(rockA(r.kind, r.sz, v), x + (r.hit > 0 ? Math.sin(PP.time * 46) * .7 : 0), y, .32, { rot: r.a });
  if (r.hp < r.mx) { ART.bar(x - 10, y - r.r - 8, 20, 5, r.hp / r.mx, ORE[r.kind].c); }
}
const shipA = art('msship', 84, 66, c => { /* pods */ [5, 47].forEach(y => { Q(c, 6, y, 40, 14, K); Q(c, 8, y + 2, 36, 10, '#ffb02a'); Q(c, 8, y + 2, 36, 3, '#ffe49a'); Q(c, 8, y + 9, 36, 3, '#d8781a'); Q(c, 2, y + 3, 6, 8, K); Q(c, 3, y + 4, 4, 6, '#6a7494'); Q(c, 20, y + 2, 4, 10, K); }); Q(c, 0, 25, 12, 16, K); Q(c, 2, 27, 10, 12, '#6a7494'); Q(c, 2, 27, 10, 4, '#a8b4d8');
  tri(c, [[10, 16], [50, 14], [70, 24], [78, 33], [70, 42], [50, 52], [10, 50]], K); tri(c, [[12, 18], [49, 16], [68, 25], [75, 33], [68, 41], [49, 50], [12, 48]], '#dfe6fa'); tri(c, [[12, 18], [49, 16], [68, 25], [49, 22], [12, 23]], '#ffffff'); tri(c, [[12, 48], [49, 50], [68, 41], [49, 44], [12, 43]], '#9aa8d0'); Q(c, 16, 26, 10, 14, '#f0584a'); Q(c, 16, 26, 10, 4, '#ff9a88'); oe(c, 50, 33, 12, 10, '#3a9af0'); el(c, 47, 28, 7, 3, '#c8f0ff'); oe(c, 50, 34, 5, 5, '#ffd8b0'); Q(c, 52, 31, 2, 5, K); Q(c, 74, 29, 9, 8, K); Q(c, 75, 31, 7, 4, '#ff5ac8'); });
function drawShip(x, y) {
  if (inv > 0 && Math.sin(PP.time * 30) > 0) return; const ca = Math.cos(ship.a), sa = Math.sin(ship.a);
  if (ship.thr) { const f = 8 + Math.random() * 7; ART.glow(x - ca * 14, y - sa * 14, 13, '#ff9a3c', .7); g.save(); g.translate(x, y); g.rotate(ship.a); tri(g, [[-11, -2.6], [-11, 2.6], [-11 - f, 0]], '#ff8a2a'); tri(g, [[-11, -1.4], [-11, 1.4], [-11 - f * .6, 0]], '#fff4a0'); [-7, 7].forEach(q => tri(g, [[-11, q - 1.4], [-11, q + 1.4], [-11 - f * .5, q]], '#ffc84a')); g.restore(); }
  ART.put(shipA, x, y, .3, { rot: ship.a });
  // cargo dots
  const c = cargo.length; if (c) { ART.bar(x - 9, y + 11, 18, 5, c / cap(), c >= cap() ? '#ff7a4a' : '#ffd23f'); }
}
const ringA = art('msring', 150, 150, c => { const M = 75, rg = (R2, w, q) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(M, M, R2, 0, 7); c.stroke(); }; for (let i = 0; i < 3; i++) { const a = i * 1.0472; line(c, M - Math.cos(a) * 58, M - Math.sin(a) * 58, M + Math.cos(a) * 58, M + Math.sin(a) * 58, K, 9); line(c, M - Math.cos(a) * 58, M - Math.sin(a) * 58, M + Math.cos(a) * 58, M + Math.sin(a) * 58, '#8a96c4', 5); } rg(58, 18, K); rg(58, 13, '#aab6de'); rg(62, 3, '#eef2ff'); rg(53, 3, '#6a76a8'); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; Q(c, M + Math.cos(a) * 58 - 2, M + Math.sin(a) * 58 - 2, 4, 4, i % 3 ? '#3a4678' : '#ffe27a'); } for (let i = 0; i < 6; i++) { const a = i * 1.0472, x = M + Math.cos(a) * 58, y = M + Math.sin(a) * 58; oe(c, x, y, 9, 9, i % 2 ? '#ffb02a' : '#f0584a'); el(c, x - 2, y - 3, 4, 3, i % 2 ? '#ffe8a0' : '#ffa898'); } });
const hubA = on => art('mshub' + on, 66, 66, c => { [[2, 26, 14, 14], [50, 26, 14, 14]].forEach(p => { Q(c, ...p, K); Q(c, p[0] + 2, p[1] + 2, 10, 10, '#6a76a8'); }); oe(c, 33, 33, 20, 20, '#dfe6fa'); el(c, 33, 37, 18, 14, '#aab6de'); el(c, 30, 26, 12, 8, '#ffffff'); oe(c, 33, 33, 11, 11, '#2a3468'); el(c, 33, 33, 7, 7, on ? '#5aff9a' : '#2a8a5a'); if (on) el(c, 31, 31, 2, 2, '#ffffff'); });
function drawStation(x, y) { const on = Math.sin(PP.time * 4) > 0; ART.glow(x, y, 42, '#8ab4ff', .3); ART.put(ringA, x, y, .32, { rot: PP.time * .5 }); ART.put(hubA(on), x, y, .32); if (on) ART.glow(x, y, 12, '#5aff9a', .7);
  if (cargo.length) PP.text('SELL', x, y + 27, { a: 'c', c: '#8affb0', sh: K });
}
function hud() {
  const lv = LV[L];
  ART.hud(12);
  PP.text('$' + earned + '/' + lv.q, 3, 3, { c: earned >= lv.q ? '#7aff8a' : '#ffd23f' });
  PP.text(PP.fmtTime(Math.ceil(tm)), 84, 3, { c: tm < 15 ? '#ff7a6a' : '#fff' });
  PP.text('CARGO', 122, 3, { c: '#c8c8d8' }); ART.bar(154, 2, 40, 8, cargo.length / cap(), cargo.length >= cap() ? '#ff7a4a' : '#ffd23f');
  PP.text('FUEL', 200, 3, { c: '#c8c8d8' }); ART.bar(226, 2, 36, 8, fuel / 100, fuel < 25 ? (Math.sin(PP.time * 10) > 0 ? '#ff5a3a' : '#7a2a1a') : '#8ad8ff');
  for (let i = 0; i < maxHull(); i++) { PP.rect(266 + i * 4.8, 2, 4.6, 8, K); PP.rect(267 + i * 4.8, 3, 2.7, 6, i < hull ? '#5aff8a' : '#3a4a5c'); }
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#8ad4ff' })) state = 'menu';
  // station arrow
  const sx = ST.x - cam.x, sy = ST.y - cam.y;
  if (sx < 0 || sx > W || sy < 12 || sy > H) { const a = Math.atan2(sy - H / 2, sx - W / 2), x = W / 2 + Math.cos(a) * 140, y = H / 2 + 4 + Math.sin(a) * 74; const on = cargo.length < cap() || Math.sin(PP.time * 8) > 0; for (const [z, c] of [[1.5, K], [1, on ? '#5aff8a' : '#1a6a4a']]) tri(g, [[x + Math.cos(a) * 7 * z, y + Math.sin(a) * 7 * z], [x + Math.cos(a + 2.4) * 6 * z, y + Math.sin(a + 2.4) * 6 * z], [x + Math.cos(a - 2.4) * 6 * z, y + Math.sin(a - 2.4) * 6 * z]], c); PP.text('BASE', x - Math.cos(a) * 12, y - Math.sin(a) * 10 - 3, { a: 'c', c: '#5aff8a', sh: K }); }
  if (cargo.length >= cap() && Math.sin(PP.time * 4) > -.3) PP.text('CARGO FULL - FLY TO THE STATION', W / 2, 16, { a: 'c', c: '#ffb06a', sh: K });
  else if (fuel <= 0) PP.text('OUT OF FUEL - GRAB ICE OR DRIFT HOME', W / 2, 16, { a: 'c', c: '#ff9a8a', sh: K });
}
function endPanel() {
  const w = ended === 'win', lv = LV[L], st = S.stars[L] && earned >= lv.q ? (earned >= lv.q * 2 ? 3 : earned >= lv.q * 1.5 ? 2 : 1) : 0;
  PP.rect(0, 0, W, H, 'rgba(16,12,60,.45)'); ART.panel(66, 30, 188, 122); PP.rect(68, 32, 184, 21, w ? '#8ae06a' : '#ffb0a0');
  PP.text(w ? 'SHIFT COMPLETE!' : 'QUOTA MISSED', 160, 36, { a: 'c', s: 1.5, c: K });
  for (let i = 0; i < 3; i++) ART.star(136 + i * 24, 66, i < st, .75);
  PP.text('EARNED $' + earned + '  QUOTA $' + lv.q, 160, 80, { a: 'c', c: K });
  PP.text('2★ $' + Math.ceil(lv.q * 1.5) + '   3★ $' + lv.q * 2, 160, 90, { a: 'c', c: '#6a6a8a' });
  PP.text('BANK $' + S.cr, 160, 100, { a: 'c', c: '#a86a00' });
  const nx = w && L + 1 < LV.length;
  if (PP.button('UPGRADES', 76, 112, 82, 16, { fill: '#8ad4ff' })) state = 'shop';
  if (PP.button('RETRY', 162, 112, 82, 16)) start(L);
  if (PP.button(nx ? 'NEXT SECTOR' : 'SECTORS', 100, 132, 120, 14, { fill: nx ? '#8ae06a' : '#c8a4ff' })) { if (nx) start(L + 1); else state = 'menu'; }
}
function shop() {
  ART.pace(); cam = { x: WW / 2 - W / 2, y: WH / 2 - H / 2 }; space(0); for (let i = 0; i < 50; i++) PP.rect((i * 67) % W, (i * 41) % H, 1, 1, i % 4 ? '#8a94d0' : '#ffffff');
  PP.text('SHIP UPGRADES', 160, 6, { a: 'c', s: 2, c: '#8ad4ff', sh: K });
  PP.text('BANK $' + S.cr, 160, 24, { a: 'c', c: '#ffd23f' });
  UPS.forEach(([k, n, d], i) => { const y = 36 + i * 24, lv = S.up[k];
    ART.panel(20, y, 280, 21); PP.text(n, 26, y + 3, { c: K }); PP.text(d, 26, y + 12, { c: '#6a6a8a' });
    for (let j = 0; j < 5; j++) { PP.rect(136 + j * 14, y + 6, 12, 9, K); PP.rect(137 + j * 14, y + 7, 10, 7, j < lv ? '#3aa0ff' : '#d0c8b8'); if (j < lv) PP.rect(137 + j * 14, y + 7, 10, 2, '#b0e0ff'); }
    if (lv >= 5) PP.text('MAX', 254, y + 7, { a: 'c', c: '#1f8a42' });
    else { const c = COST[lv]; if (PP.button('$' + c, 220, y + 3, 70, 15, { fill: '#8ae06a', disabled: S.cr < c }) && S.cr >= c) { S.cr -= c; S.up[k]++; save(); PP.sfx('power'); } } });
  if (PP.button('BACK', 120, 160, 80, 16, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); cam = { x: WW / 2 - W / 2, y: WH / 2 - H / 2 }; space(0); for (let i = 0; i < 80; i++) { const x = ((i * 67) + PP.time * (5 + i % 3 * 4)) % W, y = (i * 41) % H; PP.rect(x, y, 1, 1, i % 5 ? '#8a94d0' : '#ffffff'); }
  [['gem', 2, 14, 24], ['gold', 1, 300, 40]].forEach(([k, z, x, y], i) => { ART.glow(x, y, 26, ORE[k].c, .3); ART.put(rockA(k, z, i), x, y + Math.sin(PP.time + i) * 2, .32, { rot: PP.time * (i ? -.2 : .2) }); }); const X = (PP.time * 40) % 420 - 50; g.save(); tri(g, [[X - 10, 39.4], [X - 10, 44.6], [X - 22 - Math.random() * 6, 42]], '#ff9a3c'); g.restore(); ART.put(shipA, X, 42, .3);
  ART.title(['SPACE MINER'], 6, ['#ffc22b'], PP.time, 4);
  PP.text('CRACK ROCKS. GRAB ORE. BEAT THE QUOTA.', 160, 41, { a: 'c', c: '#ffffff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 3, r = Math.floor(i / 3), x = 16 + c * 98, y = 50 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button(op ? '' : 'LOCKED', x, y, 92, 46, { fill: ['#8ad4ff', '#ffa07a', '#b0f0ff', '#ffd23f', '#ff9ae0', '#c8a4ff'][i], disabled: !op }) && op) start(i);
    if (op) { PP.text((i + 1) + ' ' + LV[i].n, x + 46, y + 5, { a: 'c', c: K }); PP.text('QUOTA $' + LV[i].q, x + 46, y + 15, { a: 'c', c: K });
      const tags = [LV[i].comet ? 'COMETS' : '', LV[i].flare ? 'FLARES' : '', LV[i].well ? 'GRAVITY' : ''].filter(Boolean).join(' '); PP.text(LV[i].well ? 'ALL DANGERS' : tags || 'CALM', x + 46, y + 25, { a: 'c', c: '#3a3a6a' });
      for (let k = 0; k < 3; k++) ART.star(x + 33 + k * 13, y + 39, k < st, .42); }
  }
  if (PP.button('UPGRADES  $' + S.cr, 90, 156, 140, 18, { fill: '#8ae06a' })) state = 'shop';
}

/* Lunar Rover - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#05060f'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
let S = PP.load('lunar-rover', { open: 1, stars: {}, best: {}, rocks: 0, up: { e: 0, t: 0, f: 0 } });
const save = () => PP.save('lunar-rover', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const LV = [
  { n: 'TRANQUIL PLAINS', len: 2600, amp: 10, f: ['bump', 'ramp', 'crater'] },
  { n: 'CRATER FIELD', len: 3200, amp: 14, f: ['crater', 'crater', 'bump', 'crater'] },
  { n: 'DUSTY DUNES', len: 3600, amp: 22, f: ['dune', 'dune', 'ramp', 'bump'] },
  { n: 'RIDGE RUN', len: 4000, amp: 18, f: ['ridge', 'ramp', 'crater', 'ridge'] },
  { n: 'LOW-G LEAPS', len: 4200, amp: 16, f: ['ramp', 'gap', 'ramp', 'gap'] },
  { n: 'SHADOW VALLEY', len: 4600, amp: 26, f: ['valley', 'crater', 'ridge', 'bump'] },
  { n: 'MOUNTAIN PASS', len: 5000, amp: 32, f: ['climb', 'ridge', 'gap', 'dune'] },
  { n: 'FAR SIDE', len: 5600, amp: 30, f: ['gap', 'ridge', 'crater', 'climb', 'ramp'] }];
const STEP = 8;
[24, 34, 26, 29, 24, 44, 33, 30].forEach((p, i) => LV[i].par = p);
let state = 'menu', L = 0, hs, rocks, crys, fuels, rv, cam, fuel, fuelMax, tm, got, gotC, ended, endT, dust = [], wheelA = 0, stars = [], msg = '', msgT = 0, stuck = 0, BOT = null;
for (let i = 0; i < 90; i++) stars.push([Math.random() * 640, Math.random() * 120, Math.random() < .2 ? 2 : 1, Math.random()]);
const UPN = [['ENGINE', 'e', 'FASTER CLIMBS'], ['TYRES', 't', 'BETTER GRIP'], ['FUEL TANK', 'f', 'LONGER TRIPS']];
const cost = lv => [15, 35, 70][lv];

function gen(i) {
  const r = rng(i * 4241 + 99), lv = LV[i], n = Math.ceil(lv.len / STEP) + 60;
  hs = new Float32Array(n);
  const p1 = r() * 6, p2 = r() * 6, p3 = r() * 6;
  for (let k = 0; k < n; k++) { const x = k * STEP; hs[k] = 120 + Math.sin(x / 260 + p1) * lv.amp + Math.sin(x / 97 + p2) * lv.amp * .35 + Math.sin(x / 41 + p3) * 2; }
  // flatten start and end
  const flat = (a, b, y) => { for (let k = a; k < b && k < n; k++) hs[k] = y; };
  const blend = (a, b) => { const y0 = hs[a], y1 = hs[b]; for (let k = a; k <= b; k++) hs[k] = y0 + (y1 - y0) * (k - a) / (b - a); };
  // features
  const feats = lv.f, span = (n - 90) / (feats.length + 1);
  feats.forEach((f, j) => {
    const c = Math.floor(span * (j + 1) + 30 + (r() - .5) * span * .4);
    if (f === 'bump') for (let k = -20; k < 20; k++) hs[c + k] -= Math.max(0, Math.cos(k / 20 * Math.PI / 2)) * 4 * Math.abs(Math.sin(k * .6)) * 2;
    if (f === 'crater') { const w = 10 + Math.floor(r() * 6); for (let k = -w - 4; k <= w + 4; k++) { const u = k / w; hs[c + k] += Math.abs(u) <= 1 ? (1 - u * u) * 18 : 0; if (Math.abs(u) > .8 && Math.abs(u) < 1.4) hs[c + k] -= (1 - Math.abs(Math.abs(u) - 1.1) / .3) * 7; } }
    if (f === 'ramp') { const base = hs[c - 12]; for (let k = -12; k <= 0; k++) hs[c + k] = base - (k + 12) * 2.2; const lip = hs[c]; for (let k = 1; k < 26; k++) hs[c + k] = Math.max(hs[c + k], lip + 30); blend(c + 25, c + 40); }
    if (f === 'gap') { const base = hs[c - 14]; for (let k = -14; k <= 0; k++) hs[c + k] = base - (k + 14) * 1.6; const lip = hs[c]; for (let k = 1; k <= 16; k++) hs[c + k] = lip + 70; const land = lip + 6; for (let k = 17; k < 30; k++) hs[c + k] = land + (k - 17) * .8; blend(c + 29, c + 45); }
    if (f === 'dune') for (let k = -30; k < 30; k++) hs[c + k] -= Math.cos(k / 30 * Math.PI / 2) ** 2 * 34;
    if (f === 'ridge') for (let k = -16; k < 16; k++) hs[c + k] -= (1 - Math.abs(k) / 16) * 30;
    if (f === 'valley') { for (let k = -40; k < 40; k++) hs[c + k] += Math.cos(k / 40 * Math.PI / 2) ** 2 * 40; }
    if (f === 'climb') { for (let k = -40; k < 60; k++) { const u = Math.min(1, Math.max(0, (k + 40) / 60)); hs[c + k] -= u * 50 * (k < 20 ? 1 : 1 - (k - 20) / 40); } }
  });
  flat(0, 22, hs[22]); const e = n - 50; for (let k = e; k < n; k++) hs[k] = hs[e];
  // pickups
  rocks = []; crys = []; fuels = [];
  for (let x = 180; x < lv.len - 80; x += 46 + r() * 50) { const cnt = 2 + Math.floor(r() * 3); for (let q = 0; q < cnt; q++) rocks.push({ x: x + q * 12, y: ground(x + q * 12) - 10 - (r() < .25 ? 26 : 0), got: 0 }); }
  for (let q = 0; q < 3; q++) { const x = lv.len * (q + 1) / 4 + (r() - .5) * 120; crys.push({ x, y: ground(x) - 16 - r() * 34, got: 0 }); }
  const fd = 900 - i * 20; for (let x = fd; x < lv.len - 200; x += fd + r() * 200) fuels.push({ x, y: ground(x) - 10, got: 0 });
}
function hAt(k) { return hs[Math.max(0, Math.min(hs.length - 1, k))]; }
function ground(x) { const k = Math.floor(x / STEP), u = x / STEP - k; return hAt(k) * (1 - u) + hAt(k + 1) * u; }
function slope(x) { return (ground(x + 2) - ground(x - 2)) / 4; }

function pt(x, y) { return { x, y, px: x, py: y }; }
function start(i) {
  L = i; gen(i);
  const x0 = 60, y0 = ground(60);
  rv = { a: pt(x0 - 13, y0 - 7), b: pt(x0 + 13, y0 - 7), c: pt(x0, y0 - 24), onA: 0, onB: 0, spin: 0 };
  fuelMax = 100 + S.up.f * 35; fuel = fuelMax; tm = 0; got = 0; gotC = 0; ended = null; endT = 0; dust = []; PP.parts.length = 0; stuck = 0;
  cam = { x: 0, y: y0 - 100 }; state = 'play'; msg = LV[i].n; msgT = 2;
  PP.vbuttons([{ k: 'VB', x: 4, y: H - 40, w: 52, h: 36, label: 'BRAKE' }, { k: 'VG', x: W - 56, y: H - 40, w: 52, h: 36, label: 'GAS' }]);
}
const GR = 120, DT = 1 / 120;
const RW = 6;
function len(p, q) { return Math.hypot(q.x - p.x, q.y - p.y); }
const REST = { ab: 26, ac: Math.hypot(13, 17), bc: Math.hypot(13, 17) };
function constrain(p, q, d, k) { const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, f = (l - d) / l * .5 * k; p.x += dx * f; p.y += dy * f; q.x -= dx * f; q.y -= dy * f; }
function phys(gas, brake) {
  const ps = [rv.a, rv.b, rv.c], acc = 150 + S.up.e * 45, grip = .9 + S.up.t * .06;
  for (const p of ps) { const vx = (p.x - p.px) * .9995, vy = (p.y - p.py) * .9995; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + GR * DT * DT; }
  const ground1 = !!(rv.onA || rv.onB);
  if (!ground1) { const vcx = ps.reduce((a, p) => a + p.x - p.px, 0) / 3, vcy = ps.reduce((a, p) => a + p.y - p.py, 0) / 3; for (const p of ps) { p.px += ((p.x - p.px) - vcx) * .012; p.py += ((p.y - p.py) - vcy) * .012; } }
  // air control: rotate around centre
  if (!ground1 && (gas || brake)) {
    const cx = (rv.a.x + rv.b.x + rv.c.x) / 3, cy = (rv.a.y + rv.b.y + rv.c.y) / 3, ang = (brake ? -1 : 1) * 10 * DT * DT;
    for (const p of ps) { const dx = p.x - cx, dy = p.y - cy; p.x -= -dy * ang * .5; p.y -= dx * ang * .5; }
  }
  for (let it = 0; it < 3; it++) { constrain(rv.a, rv.b, REST.ab, 1); constrain(rv.a, rv.c, REST.ac, 1); constrain(rv.b, rv.c, REST.bc, 1); }
  rv.onA = wheel(rv.a, gas, brake, acc, grip); rv.onB = wheel(rv.b, gas, brake, acc, grip);
  // cabin collision
  const cg = ground(rv.c.x);
  if (rv.c.y > cg - 4 && !ended) crash();
}
function wheel(p, gas, brake, acc, grip) {
  const gy = ground(p.x), s = slope(p.x), cs = 1 / Math.hypot(1, s), nx = s * cs, ny = -cs; // normal (up)
  const d = (gy - p.y) * cs - RW;
  if (d >= 0) return 0;
  p.x -= nx * d; p.y -= ny * d;
  // velocity split
  let vx = p.x - p.px, vy = p.y - p.py; const tx = cs, ty = s * cs; let vt = vx * tx + vy * ty, vn = vx * nx + vy * ny;
  if (vn < 0) vn *= -.1;
  const top = (2.6 + S.up.e * .35) * DT * 60;
  if (gas && fuel > 0 && vt < top) vt += acc * DT * DT * grip;
  else if (brake) { if (vt > 0) vt = Math.max(0, vt - 260 * DT * DT); else if (vt > -top * .5) vt -= acc * .6 * DT * DT; }
  else vt *= .9992;
  vx = tx * vt + nx * vn; vy = ty * vt + ny * vn;
  p.px = p.x - vx; p.py = p.y - vy;
  return 1;
}
function crash() {
  ended = 'crash'; endT = 0; PP.sfx('boom'); PP.shake(6);
  PP.burst(rv.c.x - cam.x, rv.c.y - cam.y, 30, ['#ffffff', '#c8c8d0', '#ffd23f', '#ff8a3a'], 90, 1, 60);
}
function finish() {
  ended = 'win'; endT = 0; PP.sfx('win');
  const st = 1 + (gotC === 3 ? 1 : 0) + (tm <= LV[L].par ? 1 : 0), k = 'l' + L;
  S.stars[k] = Math.max(S.stars[k] || 0, st); if (!S.best[k] || tm < S.best[k]) S.best[k] = Math.round(tm * 10) / 10;
  S.open = Math.max(S.open, Math.min(LV.length, L + 2)); save();
  PP.burst(W / 2, 60, 40, ['#ffd23f', '#5ae8ff', '#ffffff', '#ff6ad5'], 120, 1.2, 80);
}

PP.loop(update, render);
let acc = 0;
const MUS_G = PP.genSong('lunar-rover', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu' || state === 'garage') { PP.vbuttons([]); return; }
  if (msgT > 0) msgT -= dt;
  const gas = BOT ? BOT.g : PP.down('ArrowRight', 'd', 'ArrowUp', 'w', 'VG', ' '), brake = BOT ? BOT.b : PP.down('ArrowLeft', 'a', 'ArrowDown', 's', 'VB');
  if (ended) { endT += dt; if (ended === 'crash' || ended === 'fuel') { /* let it settle */ } }
  acc += Math.min(dt, .05);
  while (acc >= DT) {
    acc -= DT;
    phys(!ended && gas, !ended && brake);
    if (!ended) tm += DT;
  }
  const cx = (rv.a.x + rv.b.x) / 2, cy = (rv.a.y + rv.b.y) / 2, vx = ((rv.a.x - rv.a.px) + (rv.b.x - rv.b.px)) / 2 / DT;
  wheelA += vx * dt / RW;
  if (!ended) {
    if (gas && fuel > 0) { fuel -= dt * 6; if (Math.random() < .5 && (rv.onA || rv.onB)) dust.push({ x: rv.a.x - 4, y: rv.a.y + 4, vx: -20 - Math.random() * 30, vy: -10 - Math.random() * 20, t: .7 }); }
    fuel = Math.max(0, fuel);
    if (fuel <= 0 && Math.abs(vx) < 4) { stuck += dt; if (stuck > 2.5) { ended = 'fuel'; endT = 0; PP.sfx('lose'); } } else stuck = 0;
    for (const o of rocks) if (!o.got && Math.abs(o.x - cx) < 14 && Math.abs(o.y - (cy - 6)) < 16) { o.got = 1; got++; PP.sfx('coin'); }
    for (const o of crys) if (!o.got && Math.abs(o.x - cx) < 16 && Math.abs(o.y - (cy - 6)) < 18) { o.got = 1; gotC++; PP.sfx('power'); PP.burst(o.x - cam.x, o.y - cam.y, 16, ['#5ae8ff', '#ffffff', '#ff6ad5'], 70, .7, 40); PP.floatText('CRYSTAL ' + gotC + '/3', o.x - cam.x, o.y - cam.y - 8, '#5ae8ff'); }
    for (const o of fuels) if (!o.got && Math.abs(o.x - cx) < 14 && Math.abs(o.y - (cy - 4)) < 18) { o.got = 1; fuel = Math.min(fuelMax, fuel + 35); PP.sfx('jump'); PP.floatText('+FUEL', o.x - cam.x, o.y - cam.y - 8, '#ffb02a'); }
    if (cx >= LV[L].len) finish();
    if (cy > 400) crash();
  }
  if (ended && endT > .1 && endT < .15 && ended !== 'win') { }
  for (const d of dust) { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 30 * dt; }
  dust = dust.filter(d => d.t > 0);
  cam.x += (cx - 110 + Math.max(-40, Math.min(60, vx * .4)) - cam.x) * Math.min(1, dt * 5);
  cam.y += (cy - 105 - cam.y) * Math.min(1, dt * 3);
  if (PP.hit('KeyR') && !ended) start(L);
}

function render() {
  if (state === 'menu') return renderMenu();
  if (state === 'garage') return renderGarage();
  sky();
  const k0 = Math.floor(cam.x / STEP) - 1, k1 = k0 + Math.ceil(W / STEP) + 3, P9 = o => { g.beginPath(); g.moveTo(-STEP, H + 9); for (let k = k0; k <= k1; k++) g.lineTo(k * STEP - cam.x, hAt(k) - cam.y + o); g.lineTo(W + STEP, H + 9); g.closePath(); };
  P9(-1.2); g.fillStyle = K; g.fill(); P9(0); g.fillStyle = '#f4f2ff'; g.fill(); P9(2.4); g.fillStyle = '#c4c0e0'; g.fill(); P9(6); g.save(); g.clip(); ART.tile(monA, 0, 0, W, H, cam.x, cam.y); g.restore();
  for (let k = k0; k <= k1; k++) { const h9 = (k * 2654435761 >>> 0) % 97, x = k * STEP - cam.x, y = hAt(k) - cam.y; if (h9 < 7) ART.put(pebA, x, y - 1, .2 + h9 * .015, { rot: slope(k * STEP), flip: h9 % 2 }); }
  // start + finish markers
  flag(LV[L].len, true);
  base(40);
  // pickups
  for (const o of rocks) if (!o.got && near(o.x)) rockSpr(o.x - cam.x, o.y - cam.y);
  for (const o of crys) if (!o.got && near(o.x)) crysSpr(o.x - cam.x, o.y - cam.y + Math.sin(PP.time * 3 + o.x) * 2);
  for (const o of fuels) if (!o.got && near(o.x)) { ART.glow(o.x - cam.x, o.y - cam.y, 14, '#ff9a5a', .5); ART.put(FUL, o.x - cam.x, o.y - cam.y + Math.sin(PP.time * 3 + o.x), .3334); }
  for (const d of dust) ART.puff(d.x - cam.x, d.y - cam.y, 1.4 + (1 - Math.min(1, d.t)) * 2.4, `rgba(230,226,250,${Math.min(.9, d.t)})`);
  rover();
  PP.drawParts();
  hud();
  if (ended) endPanel(); else PP.drawV();
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
}
function near(x) { return x > cam.x - 30 && x < cam.x + W + 30; }
const monA = art('lrm', 288, 288, c => { Q(c, 0, 0, 288, 288, '#9a94c0'); const r = ART.rnd(9); for (let k = 0; k < 90; k++) Q(c, r() * 280, r() * 284, 4 + r() * 9, 2, k % 2 ? '#b4aed8' : '#847eac'); for (let k = 0; k < 13; k++) { const x = 26 + r() * 236, y = 22 + r() * 244, z = 7 + r() * 13; el(c, x, y, z + 2, z * .62 + 2, '#c4bee4'); el(c, x, y + 1, z, z * .6, '#6e6898'); el(c, x + 1, y + 3, z * .8, z * .4, '#847eac'); } });
const pebA = art('lrp', 48, 36, c => { tri(c, [[3, 34], [8, 14], [22, 4], [38, 10], [46, 34]], K); tri(c, [[7, 32], [11, 16], [22, 7], [36, 13], [42, 32]], '#8c86b4'); tri(c, [[11, 16], [22, 7], [36, 13], [24, 20]], '#dcd8f4'); });
function near(x) { return x > cam.x - 30 && x < cam.x + W + 30; }
function sky() { ART.pace(); ART.space('lr', '#3a2a8a', '#6a3a9a'); for (const [x, y, s, tw] of stars) { const sx = ((x - cam.x * .05) % 640 + 640) % 640 - 160; if (sx > -2 && sx < W) ART.twinkle(sx, y, s > 1 ? .95 : tw * .8, PP.time + tw * 9); }
  const ex = 262 - cam.x * .01 % 40; ART.glow(ex, 36, 42, '#8ad4ff', .5); ART.put(ART.planet(20, '#3a8af0', 2), ex, 36, 1 / 3); ART.roll(ART.hills('lr1', '#4a4488', { y: 80, amp: 20, peaks: 3 }), cam.x * .25, 60 - (cam.y + 100) * .1, 140); ART.roll(ART.hills('lr2', '#6a64a4', { y: 90, amp: 16 }), cam.x * .5, 80 - (cam.y + 100) * .3, 140); }
const rkA9 = art('lrr', 36, 33, c => { tri(c, [[3, 20], [8, 6], [20, 2], [32, 10], [34, 24], [22, 31], [8, 29]], K); tri(c, [[6, 20], [10, 8], [20, 5], [29, 12], [31, 23], [21, 28], [9, 26]], '#ffb02a'); tri(c, [[10, 8], [20, 5], [29, 12], [18, 16]], '#fff0a0'); tri(c, [[18, 16], [29, 12], [31, 23], [21, 28]], '#d8801a'); });
const FUL = art('lrf', 39, 42, c => { Q(c, 4, 6, 32, 36, K); Q(c, 7, 9, 26, 30, '#f0483e'); Q(c, 7, 9, 26, 6, '#ff9a8a'); Q(c, 8, 0, 14, 8, K); Q(c, 11, 2, 8, 6, '#f0483e'); Q(c, 25, 2, 9, 6, K); Q(c, 12, 18, 16, 16, K); Q(c, 14, 20, 12, 12, '#ffd23f'); tri(c, [[20, 20], [15, 28], [20, 28], [18, 33], [25, 25], [20, 25]], K); });
function rockSpr(x, y) { ART.put(rkA9, x, y, .26); }
function crysSpr(x, y) { ART.gem(x, y, '#5ae8ff', 1.3 + Math.sin(PP.time * 5) * .06); }
function flag(x, fin) { const gx = x - cam.x, gy = ground(x) - cam.y; if (gx < -20 || gx > W + 20) return; PP.rect(gx - 1, gy - 44, 4, 44, K); PP.rect(gx, gy - 43, 2, 43, '#ffffff'); ART.puff(gx + 1, gy - 44, 3, K); ART.puff(gx + 1, gy - 44, 2, '#ffd23f'); PP.rect(gx + 3, gy - 42, 23, 16, K); for (let xx = 0; xx < 7; xx++) for (let yy = 0; yy < 4; yy++) PP.rect(gx + 4 + xx * 3, gy - 41 + yy * 3.5 + Math.sin(PP.time * 4 + xx) * .7, 3.1, 3.6, (xx + yy) % 2 ? K : '#fff'); }
function base(x) { const gx = x - cam.x, gy = ground(x) - cam.y; if (gx < -60 || gx > W + 20) return; ART.base(bseA, gx - 22, gy + 2, .3334); PP.rect(gx - 7.5, gy - 34, 2, 2, Math.sin(PP.time * 5) > 0 ? '#ff5a5a' : '#8a2a3a'); }
const bseA = art('lrb', 132, 108, c => { Q(c, 118, 14, 5, 60, K); Q(c, 114, 8, 13, 8, K); el(c, 52, 66, 50, 44, K); el(c, 52, 66, 46, 40, '#e8ecff'); el(c, 40, 46, 24, 12, '#ffffff'); Q(c, 0, 84, 132, 24, K); Q(c, 3, 87, 126, 21, '#a8b0dc'); Q(c, 3, 87, 126, 5, '#dce4ff'); Q(c, 2, 66, 100, 5, '#ff8a3a'); for (const x of [18, 70]) { el(c, x + 6, 56, 11, 10, K); el(c, x + 6, 56, 8, 7, '#8af0ff'); el(c, x + 3, 53, 3, 2, '#fff'); } Q(c, 38, 72, 28, 36, K); Q(c, 41, 75, 22, 33, '#5a6aa8'); Q(c, 51, 75, 2, 33, K); Q(c, 96, 74, 30, 14, K); Q(c, 98, 76, 26, 10, '#ffd23f'); });
const bdA = art('lrbd', 102, 75, c => { Q(c, 88, 4, 4, 42, K); el(c, 90, 6, 9, 5, K); el(c, 90, 5, 7, 3, '#dce4fa'); Q(c, 4, 28, 26, 14, K); Q(c, 6, 30, 22, 9, '#3a6af0'); for (const x of [11, 17, 23]) Q(c, x, 30, 1, 9, '#8ab4ff'); Q(c, 16, 38, 4, 8, K); el(c, 48, 24, 20, 20, K); el(c, 48, 24, 17, 17, '#ffffff'); el(c, 52, 24, 13, 12, K); el(c, 52, 24, 11, 10, '#ffb03a'); el(c, 48, 19, 5, 3, '#fff4c0'); Q(c, 32, 34, 34, 14, K); Q(c, 34, 36, 30, 12, '#ffffff'); Q(c, 42, 38, 12, 6, '#f0483e'); Q(c, 0, 44, 102, 24, K); Q(c, 3, 47, 96, 17, '#e8ecff'); Q(c, 3, 47, 96, 5, '#ffffff'); Q(c, 3, 58, 96, 6, '#a8b0dc'); Q(c, 8, 52, 20, 7, '#ff8a3a'); Q(c, 74, 52, 20, 7, '#ff8a3a'); Q(c, 40, 52, 22, 7, K); Q(c, 42, 54, 5, 3, '#8ae06a'); Q(c, 50, 54, 5, 3, '#ffd23f'); el(c, 99, 52, 3, 4, '#fff4b0'); for (const x of [10, 86]) line(c, x, 64, x + (x < 50 ? 4 : -4), 74, K, 7); });
function rover() {
  const a = rv.a, b = rv.b, ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2 - cam.x, my = (a.y + b.y) / 2 - cam.y;
  if (ended === 'crash') g.globalAlpha = Math.max(0, 1 - endT);
  // suspension struts
  g.save(); g.translate(Math.round(mx), Math.round(my)); g.rotate(ang);
  ART.put(bdA, 0, -10, .3334);
  g.restore();
  wheelD(a.x - cam.x, a.y - cam.y); wheelD(b.x - cam.x, b.y - cam.y);
  g.globalAlpha = 1;
}
const wlA = art('lrw', 42, 42, c => { for (let a = 0; a < 12; a++) el(c, 21 + Math.cos(a * .5236) * 18, 21 + Math.sin(a * .5236) * 18, 3, 3, K); el(c, 21, 21, 18, 18, K); el(c, 21, 21, 15, 15, '#4a4e78'); el(c, 21, 21, 10, 10, '#dce4fa'); for (let a = 0; a < 5; a++) line(c, 21, 21, 21 + Math.cos(a * 1.257) * 9, 21 + Math.sin(a * 1.257) * 9, '#6a74a8', 2); el(c, 21, 21, 3, 3, '#ff8a3a'); });
function wheelD(x, y) {
  ART.put(wlA, x, y, RW / 19, { rot: wheelA });
}
function hud() {
  ART.hud(14);
  ART.put(FUL, 9, 7, .26); const f = fuel / fuelMax; ART.bar(17, 3, 62, 8, f, f < .25 ? '#ff5a4a' : '#ffb02a');
  ART.put(rkA9, 88, 7, .22); PP.text(String(got), 94, 4, { c: '#ffd23f' });
  for (let i = 0; i < 3; i++) ART.put(ART.gemA('#5ae8ff'), 122 + i * 9, 7, .2, { a: i < gotC ? 1 : .25 });
  const cx = (rv.a.x + rv.b.x) / 2, pr = Math.max(0, Math.min(1, cx / LV[L].len));
  ART.bar(150, 4, 80, 6, pr, '#8ae06a'); ART.puff(151 + pr * 78, 7, 3.4, K); ART.puff(151 + pr * 78, 7, 2.4, '#ffffff');
  PP.text(PP.fmtTime(tm), 252, 4, { a: 'c', c: tm <= LV[L].par ? '#fff' : '#c88' });
  if (!ended && PP.button('II', W - 20, 1, 18, 12, { fill: '#c4cce8' })) { state = 'menu'; }
}
function endPanel() {
  if (endT < .8) return;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)');
  const win = ended === 'win'; ART.panel(80, 30, 160, 124, '#24285c'); PP.rect(81, 31, 158, 19, win ? '#8ae06a' : '#ffb0a0');
  PP.text(win ? 'MISSION DONE!' : ended === 'fuel' ? 'OUT OF FUEL' : 'ROVER CRASHED', 160, 36, { a: 'c', s: 1.5, c: K });
  if (win) {
    const st = 1 + (gotC === 3 ? 1 : 0) + (tm <= LV[L].par ? 1 : 0);
    for (let i = 0; i < 3; i++) ART.star(138 + i * 22, 65, i < st, .8);
    PP.text('CRYSTALS ' + gotC + '/3', 160, 80, { a: 'c', c: gotC === 3 ? '#5ae8ff' : '#aab' });
    PP.text('TIME ' + PP.fmtTime(tm) + '  PAR ' + PP.fmtTime(LV[L].par), 160, 90, { a: 'c', c: tm <= LV[L].par ? '#fff' : '#c88' });
  } else PP.text('THE MOON IS BUMPY!', 160, 70, { a: 'c', c: '#aab' });
  PP.text('+' + got + ' MOON ROCKS', 160, 102, { a: 'c', c: '#ffd23f' });
  if (!S._banked) { S.rocks += got; S._banked = 1; save(); }
  if (win && L < LV.length - 1 && PP.button('NEXT', 92, 114, 66, 16, { fill: '#8ae06a' })) { delete S._banked; start(L + 1); }
  if (PP.button('RETRY', win && L < LV.length - 1 ? 162 : 92, 114, win && L < LV.length - 1 ? 66 : 136, 16, { fill: '#ffc27a' })) { delete S._banked; start(L); }
  if (PP.button('GARAGE', 92, 134, 66, 14, { fill: '#8ad4ff' })) { delete S._banked; state = 'garage'; }
  if (PP.button('MAP', 162, 134, 66, 14, { fill: '#c8a4ff' })) { delete S._banked; state = 'menu'; }
}
function renderMenu() {
  cam = cam || { x: 0, y: 0 }; cam.x += .3; const keep = cam.y; cam.y = 0; sky(); cam.y = keep;
  ART.title(['LUNAR ROVER'], 7, ['#ffffff'], PP.time, 2.6); ART.put(rkA9, 126, 34, .22); PP.text(S.rocks + ' MOON ROCKS', 136, 30, { c: '#ffd23f' });
  for (let i = 0; i < LV.length; i++) {
    const x = 18 + (i % 4) * 74, y = 46 + Math.floor(i / 4) * 50, op = i < S.open, st = S.stars['l' + i] || 0;
    PP.button(op ? '' : 'LOCKED', x, y, 66, 42, { fill: op ? '#d8ccff' : '#8ad4ff', disabled: !op });
    if (op) {
      PP.text(String(i + 1), x + 33, y + 5, { a: 'c', s: 1.5, c: '#5a3ac0' });
      PP.wrap(LV[i].n, 62).forEach((s, k) => PP.text(s, x + 33, y + 17 + k * 8, { a: 'c', c: K }));
      for (let k = 0; k < 3; k++) ART.star(x + 21 + k * 12, y + 36, k < st, .42);
      if (PP.tapped(x, y, 66, 42)) { PP.sfx('click'); delete S._banked; start(i); }
    }
  }
  if (PP.button('GARAGE', 120, 150, 80, 18, { fill: '#8ad4ff' })) state = 'garage';
}
function renderGarage() {
  ART.pace(); ART.bg('lrg', c => { ART.sky(c, 0, 0, W, H, '#3a3a88', '#5a4aa0', 12); for (let x = 0; x < W; x += 32) Q(c, x, 0, 1, H, 'rgba(20,10,60,.4)'); for (let y = 20; y < H; y += 32) Q(c, 0, y, W, 1, 'rgba(20,10,60,.4)'); Q(c, 0, 78, W, 102, '#7a74b0'); Q(c, 0, 78, W, 2, '#c4c0ec'); });
  PP.text('GARAGE', W / 2, 6, { a: 'c', s: 2, c: '#ffd23f', sh: K }); ART.glow(160, 50, 70, '#a8c8ff', .5);
  ART.put(rkA9, 126, 30, .22); PP.text(S.rocks + ' MOON ROCKS', 136, 26, { c: '#ffd23f' });
  ART.shade(160, 80, 44, 4, .35); ART.put(bdA, 160, 52, .62);
  for (const ox of [-24, 24]) ART.put(wlA, 160 + ox, 70, .58, { rot: PP.time });
  UPN.forEach(([nm, k, d], i) => {
    const x = 14 + i * 100, y = 84, lv = S.up[k];
    ART.panel(x, y, 92, 70, '#24285c');
    PP.text(nm, x + 46, y + 6, { a: 'c', c: '#fff' }); PP.text(d, x + 46, y + 16, { a: 'c', c: '#8a9ad8' });
    for (let q = 0; q < 3; q++) { PP.rect(x + 21 + q * 17, y + 27, 16, 8, K); PP.rect(x + 22 + q * 17, y + 28, 14, 6, q < lv ? '#5ae8ff' : '#4a5088'); }
    if (lv < 3) { const c = cost(lv); if (PP.button('BUY ' + c, x + 10, y + 46, 72, 16, { fill: S.rocks >= c ? '#8ae06a' : '#8ad4ff', disabled: S.rocks < c })) { if (S.rocks >= c) { S.rocks -= c; S.up[k]++; save(); PP.sfx('power'); } } }
    else PP.text('MAXED', x + 46, y + 50, { a: 'c', c: '#ffd23f' });
  });
  if (PP.button('BACK', 130, 160, 60, 16, { fill: '#c8a4ff' })) state = 'menu';
}

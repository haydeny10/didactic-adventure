/* Lunar Rover - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#05060f');
const g = PP.x, K = '#000';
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
  // ground polygon
  g.fillStyle = '#7c7c88'; g.beginPath(); g.moveTo(0, H);
  const k0 = Math.floor(cam.x / STEP) - 1, k1 = k0 + Math.ceil(W / STEP) + 3;
  for (let k = k0; k <= k1; k++) g.lineTo(k * STEP - cam.x, hAt(k) - cam.y);
  g.lineTo(W, H); g.closePath(); g.fill();
  for (let k = k0; k <= k1; k++) { const x = k * STEP - cam.x, y = hAt(k) - cam.y, y2 = hAt(k + 1) - cam.y; g.strokeStyle = '#b4b4c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + STEP, y2 + 1); g.stroke();
    const hsh = (k * 2654435761 >>> 0) % 97; if (hsh < 18) { PP.rect(x + hsh % 7, y + 8 + hsh % 20, 3 + hsh % 4, 2, '#6a6a76'); } if (hsh > 90) PP.rect(x + 2, y + 24 + hsh % 9, 5, 3, '#5e5e6a'); }
  // start + finish markers
  flag(LV[L].len, true);
  base(40);
  // pickups
  for (const o of rocks) if (!o.got && near(o.x)) rockSpr(o.x - cam.x, o.y - cam.y);
  for (const o of crys) if (!o.got && near(o.x)) crysSpr(o.x - cam.x, o.y - cam.y + Math.sin(PP.time * 3 + o.x) * 2);
  for (const o of fuels) if (!o.got && near(o.x)) g.drawImage(FUEL, Math.round(o.x - cam.x - 5), Math.round(o.y - cam.y - 6));
  for (const d of dust) PP.rect(d.x - cam.x, d.y - cam.y, 2, 2, `rgba(200,200,210,${d.t})`);
  rover();
  PP.drawParts();
  hud();
  if (ended) endPanel(); else PP.drawV();
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
}
function near(x) { return x > cam.x - 30 && x < cam.x + W + 30; }
function sky() {
  PP.rect(0, 0, W, H, '#05060f');
  for (const [x, y, s, tw] of stars) { const sx = ((x - cam.x * .05) % 640 + 640) % 640 - 160; if (sx < -2 || sx > W) continue; PP.rect(sx, y, s, s, Math.sin(PP.time * 2 + tw * 9) > .7 ? '#8890b0' : '#e8ecff'); }
  // planet
  const ex = 250 - cam.x * .01 % 40; g.drawImage(PLANET, Math.round(ex), 16);
  // far hills
  g.fillStyle = '#2a2a38'; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 8; x += 8) { const wx = x + cam.x * .25; g.lineTo(x, 110 + Math.sin(wx / 70) * 14 + Math.sin(wx / 23) * 5 - (cam.y + 100) * .1); }
  g.lineTo(W, H); g.fill();
  g.fillStyle = '#3e3e4e'; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 8; x += 8) { const wx = x + cam.x * .5; g.lineTo(x, 128 + Math.sin(wx / 50 + 2) * 10 + Math.sin(wx / 17) * 3 - (cam.y + 100) * .3); }
  g.lineTo(W, H); g.fill();
}
const PLANET = (() => { const c = document.createElement('canvas'); c.width = c.height = 30; const x = c.getContext('2d'); for (let yy = 0; yy < 30; yy++) for (let xx = 0; xx < 30; xx++) { const dx = xx - 14.5, dy = yy - 14.5, d = Math.hypot(dx, dy); if (d > 14) continue; const n = Math.sin(xx * .7) + Math.cos(yy * .5 + xx * .2) + Math.sin((xx + yy) * .35); x.fillStyle = n > .9 ? '#5fb85a' : (yy < 4 || yy > 26) ? '#e8f4ff' : '#3a78d8'; if (dx + dy > 10) x.fillStyle = x.fillStyle === '#3a78d8' ? '#244c90' : '#3a7a3a'; x.fillRect(xx, yy, 1, 1); } return c; })();
const ROCK = PP.sprite(['.ooo.', 'ooyoo', 'oyyyo', '.ooo.'], { o: '#c08a3a', y: '#ffd23f' }, 1);
const CRY = PP.sprite(['...c...', '..cwc..', '.ccwcc.', 'ccccccc', '.ccccc.', '..ccc..', '...c...'], { c: '#5ae8ff', w: '#ffffff' }, 2);
const FUEL = PP.sprite(['..rr......', '.rrrrrrrr.', 'rrwwwwwwrr', 'rrwyyyywrr', 'rrwyyyywrr', 'rrwwwwwwrr', 'rrrrrrrrrr', '.rrrrrrrr.'], { r: '#d84a3a', w: '#ffffff', y: '#ffb02a' }, 1);
function rockSpr(x, y) { g.drawImage(ROCK, Math.round(x - 2), Math.round(y - 2)); }
function crysSpr(x, y) { g.globalAlpha = .25 + Math.sin(PP.time * 5) * .1; g.fillStyle = '#5ae8ff'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.globalAlpha = 1; g.drawImage(CRY, Math.round(x - 7), Math.round(y - 7)); }
function flag(x, fin) { const gx = x - cam.x, gy = ground(x) - cam.y; if (gx < -20 || gx > W + 20) return; PP.rect(gx, gy - 40, 2, 40, '#e8e8f0'); for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 6; xx++) PP.rect(gx + 2 + xx * 3, gy - 40 + yy * 3, 3, 3, (xx + yy) % 2 ? '#111' : '#fff'); }
function base(x) { const gx = x - cam.x, gy = ground(x) - cam.y; if (gx < -60 || gx > W + 20) return; PP.box(gx - 40, gy - 22, 34, 22, '#c8c8d0', '#555', '#fff'); PP.rect(gx - 36, gy - 16, 8, 6, '#5ae8ff'); PP.rect(gx - 20, gy - 12, 8, 12, '#8a8a96'); PP.rect(gx - 26, gy - 34, 1, 12, '#aaa'); PP.rect(gx - 30, gy - 36, 9, 2, '#ddd'); }
const BODY = PP.sprite([
  '...........gggg.........a..',
  '..........gwwwwg........a..',
  '.........gwsskkg.......aaa.',
  '.........gwssssg........a..',
  '.........ggwwwgg........a..',
  '..ppppp..yyyyyyyyy......a..',
  '.ppppp...y.......y......a..',
  'yyyyyyyyyyyyyyyyyyyyyyyyyyyy',
  'yrrrryyyyyykkkkyyyyyyrrrryyy',
  'yyyyyyyyyyyyyyyyyyyyyyyyyyyy',
  '.dddddddddddddddddddddddddd.'], { g: '#9ad8ff', w: '#ffffff', s: '#f2c7a1', k: '#1e1e2e', y: '#e8e8f0', r: '#d84a3a', d: '#6a6a76', p: '#3a5ad8', a: '#c8c8d0' }, 1);
function rover() {
  const a = rv.a, b = rv.b, ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2 - cam.x, my = (a.y + b.y) / 2 - cam.y;
  if (ended === 'crash') g.globalAlpha = Math.max(0, 1 - endT);
  // suspension struts
  g.save(); g.translate(Math.round(mx), Math.round(my)); g.rotate(ang);
  PP.rect(-14, -6, 3, 6, '#555'); PP.rect(11, -6, 3, 6, '#555');
  g.drawImage(BODY, -14, -16);
  g.restore();
  wheelD(a.x - cam.x, a.y - cam.y); wheelD(b.x - cam.x, b.y - cam.y);
  g.globalAlpha = 1;
}
function wheelD(x, y) {
  g.fillStyle = '#2a2a32'; g.beginPath(); g.arc(Math.round(x), Math.round(y), RW, 0, 7); g.fill();
  g.fillStyle = '#9a9aa6'; g.beginPath(); g.arc(Math.round(x), Math.round(y), RW - 2.5, 0, 7); g.fill();
  for (let k = 0; k < 3; k++) { const t = wheelA + k * 2.094; PP.rect(x + Math.cos(t) * 2.5 - .5, y + Math.sin(t) * 2.5 - .5, 1.5, 1.5, '#2a2a32'); }
}
function hud() {
  PP.rect(0, 0, W, 14, 'rgba(0,0,0,.55)');
  g.drawImage(FUEL, 4, 3); PP.rect(17, 4, 62, 6, '#222'); const f = fuel / fuelMax; PP.rect(18, 5, 60 * f, 4, f < .25 ? (Math.sin(PP.time * 10) > 0 ? '#ff5a3a' : '#7a2a1a') : '#ffb02a');
  g.drawImage(ROCK, 86, 4); PP.text(String(got), 94, 4, { c: '#ffd23f' });
  for (let i = 0; i < 3; i++) PP.text(i < gotC ? '+' : '-', 122 + i * 7, 4, { c: i < gotC ? '#5ae8ff' : '#445' });
  const cx = (rv.a.x + rv.b.x) / 2, pr = Math.max(0, Math.min(1, cx / LV[L].len));
  PP.rect(150, 6, 80, 2, '#334'); PP.rect(150 + pr * 78, 4, 3, 6, '#fff'); PP.rect(229, 3, 2, 8, '#ffd23f');
  PP.text(PP.fmtTime(tm), 252, 4, { a: 'c', c: tm <= LV[L].par ? '#fff' : '#c88' });
  if (!ended && PP.button('II', W - 20, 1, 18, 12, { fill: '#445' })) { state = 'menu'; }
}
function endPanel() {
  if (endT < .8) return;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, W, H);
  PP.box(80, 30, 160, 124, '#1e2238', '#000', '#3a4068');
  const win = ended === 'win';
  PP.text(win ? 'MISSION DONE!' : ended === 'fuel' ? 'OUT OF FUEL' : 'ROVER CRASHED', 160, 40, { a: 'c', s: 1.5, c: win ? '#ffd23f' : '#ff8a6a', sh: K });
  if (win) {
    const st = 1 + (gotC === 3 ? 1 : 0) + (tm <= LV[L].par ? 1 : 0);
    for (let i = 0; i < 3; i++) PP.text("★", 140 + i * 20, 58, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#556' });
    PP.text('CRYSTALS ' + gotC + '/3', 160, 80, { a: 'c', c: gotC === 3 ? '#5ae8ff' : '#aab' });
    PP.text('TIME ' + PP.fmtTime(tm) + '  PAR ' + PP.fmtTime(LV[L].par), 160, 90, { a: 'c', c: tm <= LV[L].par ? '#fff' : '#c88' });
  } else PP.text('THE MOON IS BUMPY!', 160, 70, { a: 'c', c: '#aab' });
  PP.text('+' + got + ' MOON ROCKS', 160, 102, { a: 'c', c: '#ffd23f' });
  if (!S._banked) { S.rocks += got; S._banked = 1; save(); }
  if (win && L < LV.length - 1 && PP.button('NEXT', 92, 114, 66, 16, { fill: '#3a8a4a' })) { delete S._banked; start(L + 1); }
  if (PP.button('RETRY', win && L < LV.length - 1 ? 162 : 92, 114, win && L < LV.length - 1 ? 66 : 136, 16, { fill: '#8a6a3a' })) { delete S._banked; start(L); }
  if (PP.button('GARAGE', 92, 134, 66, 14, { fill: '#3a5a8a' })) { delete S._banked; state = 'garage'; }
  if (PP.button('MAP', 162, 134, 66, 14, { fill: '#5a3a5a' })) { delete S._banked; state = 'menu'; }
}
function renderMenu() {
  cam = cam || { x: 0, y: 0 }; cam.x += .3; const keep = cam.y; cam.y = 0; sky(); cam.y = keep;
  PP.text('LUNAR ROVER', W / 2, 10, { a: 'c', s: 2, c: '#fff', sh: '#3a5ad8' });
  g.drawImage(ROCK, 128, 30); PP.text(S.rocks + ' MOON ROCKS', 136, 30, { c: '#ffd23f' });
  for (let i = 0; i < LV.length; i++) {
    const x = 18 + (i % 4) * 74, y = 46 + Math.floor(i / 4) * 50, op = i < S.open, st = S.stars['l' + i] || 0;
    PP.box(x, y, 66, 42, op ? '#2a3050' : '#14161f', op ? '#8a9ad8' : '#2a2e40');
    if (op) {
      PP.text(String(i + 1), x + 33, y + 5, { a: 'c', s: 1.5, c: '#fff' });
      PP.wrap(LV[i].n, 62).forEach((s, k) => PP.text(s, x + 33, y + 17 + k * 8, { a: 'c', c: '#aab4e0' }));
      for (let k = 0; k < 3; k++) PP.text("★", x + 23 + k * 10, y + 32, { a: 'c', c: k < st ? '#ffd23f' : '#445' });
      if (PP.tapped(x, y, 66, 42)) { PP.sfx('click'); delete S._banked; start(i); }
    } else PP.text('LOCKED', x + 33, y + 17, { a: 'c', c: '#3a3e55' });
  }
  if (PP.button('GARAGE', 120, 150, 80, 18, { fill: '#3a5a8a' })) state = 'garage';
}
function renderGarage() {
  PP.rect(0, 0, W, H, '#12141f');
  for (let x = 0; x < W; x += 20) PP.rect(x, 120, 10, 60, '#181a28');
  PP.text('GARAGE', W / 2, 8, { a: 'c', s: 2, c: '#fff' });
  g.drawImage(ROCK, 128, 26); PP.text(S.rocks + ' MOON ROCKS', 136, 26, { c: '#ffd23f' });
  g.save(); g.translate(160, 54); g.scale(3, 3); g.drawImage(BODY, -14, -12); g.restore();
  g.fillStyle = '#2a2a32'; for (const ox of [-39, 39]) { g.beginPath(); g.arc(160 + ox, 60, 16, 0, 7); g.fill(); }
  UPN.forEach(([nm, k, d], i) => {
    const x = 14 + i * 100, y = 84, lv = S.up[k];
    PP.box(x, y, 92, 70, '#1e2238', '#000', '#3a4068');
    PP.text(nm, x + 46, y + 6, { a: 'c', c: '#fff' }); PP.text(d, x + 46, y + 16, { a: 'c', c: '#8a9ad8' });
    for (let q = 0; q < 3; q++) PP.rect(x + 22 + q * 17, y + 28, 14, 6, q < lv ? '#5ae8ff' : '#333a55');
    if (lv < 3) { const c = cost(lv); if (PP.button('BUY ' + c, x + 10, y + 46, 72, 16, { fill: S.rocks >= c ? '#3a8a4a' : '#444', disabled: S.rocks < c })) { if (S.rocks >= c) { S.rocks -= c; S.up[k]++; save(); PP.sfx('power'); } } }
    else PP.text('MAXED', x + 46, y + 50, { a: 'c', c: '#ffd23f' });
  });
  if (PP.button('BACK', 130, 160, 60, 16, { fill: '#5a3a5a' })) state = 'menu';
}

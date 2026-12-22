/* Paper Plane - an original Pixel Pocket game */
const W = 320, H = 180, SC = 3, GYS = 160;
const g = ART.start(W, H, '#9ad4f4'), K = '#1a1a2a'; PP.wide = 'in';
let S = PP.load('paper-plane', { coins: 0, best: 0, up: { t: 0, f: 0, p: 0, b: 0, s: 0 }, ms: {} });
const save = () => PP.save('paper-plane', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const UPS = [['t', 'THROW', 'LAUNCH FASTER'], ['f', 'FOLD', 'MORE LIFT'], ['p', 'PAPER', 'GLIDES LONGER'], ['b', 'PUFFS', 'EXTRA AIR BOOSTS'], ['s', 'TAPE', 'SHRUG OFF BIRDS']];
const cost = (k, l) => Math.round([30, 70, 140, 260, 450][l] * (k === 'b' ? .8 : 1));
const ZONES = [[0, 'SCHOOLYARD', '#9ad4f4', '#5aa848'], [150, 'THE PARK', '#8ccff2', '#4a9a3a'], [400, 'OLD TOWN', '#a8d0ec', '#6a8a5a'], [800, 'GOLDEN FIELDS', '#f2d8a8', '#c8a84a'], [1300, 'THE COAST', '#8ad0f0', '#e8d090'], [1900, 'MISTY HILLS', '#c8d8e8', '#5a8a6a']];
const MILES = [50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500];
const zoneAt = x => { let z = ZONES[0]; for (const q of ZONES) if (x >= q[0]) z = q; return z; };
// world: obstacles, thermals, coins, birds
const R = rng(77), obs = [], therm = [], coinsW = [], birdsW = [], winds = [];
for (let x = 40; x < 5000; x += 18 + R() * 40) {
  const z = zoneAt(x)[1]; let o = null;
  if (z === 'SCHOOLYARD') o = R() < .4 ? { t: 'tree', w: 6, h: 5 + R() * 3 } : { t: 'fence', w: 8, h: 2 };
  else if (z === 'THE PARK') o = R() < .7 ? { t: 'tree', w: 7, h: 8 + R() * 7 } : { t: 'swing', w: 8, h: 4 };
  else if (z === 'OLD TOWN') o = { t: 'house', w: 12 + R() * 8, h: 9 + R() * 16 };
  else if (z === 'GOLDEN FIELDS') o = R() < .3 ? { t: 'mill', w: 6, h: 22 + R() * 6 } : R() < .5 ? { t: 'hay', w: 4, h: 2 } : null;
  else if (z === 'THE COAST') o = x > 1500 && x < 1800 ? null : R() < .3 ? { t: 'light', w: 5, h: 26 } : R() < .5 ? { t: 'boat', w: 8, h: 4 } : null;
  else o = { t: 'pine', w: 6, h: 10 + R() * 14 };
  if (o) { o.x = x; obs.push(o); }
}
for (let x = 70; x < 5000; x += 60 + R() * 80) therm.push({ x, w: 10 + R() * 8, s: 3 + R() * 3, h: 50 + R() * 50 });
for (let x = 30; x < 5000; x += 25 + R() * 45) { const y = 6 + R() * 40, n = 3 + Math.floor(R() * 4), arc = R() < .5; for (let k = 0; k < n; k++) coinsW.push({ x: x + k * 3, y: y + (arc ? Math.sin(k / (n - 1) * Math.PI) * 4 : 0), got: 0, v: x > 1000 ? 5 : x > 400 ? 2 : 1 }); }
for (let x = 120; x < 5000; x += 120 + R() * 200) birdsW.push({ x, y: 15 + R() * 35, d: R() < .5 ? -1 : 1, ph: R() * 6 });
for (let x = 600; x < 5000; x += 300 + R() * 300) winds.push({ x, w: 40 + R() * 40, s: (R() < .5 ? -1 : 1) * (2 + R() * 2) });

let state = 'menu', pl, cam, aimT = 0, phase = 0, ang = 0, pow = 0, puffs = 0, flown = 0, earned = 0, ended = false, endT = 0, trail = [], newMs = [], BOT = null, hitT = 0, msg = '', msgT = 0;
function launch() {
  const v = 11 + S.up.t * 3 * (.55 + pow * .45) + pow * 4;
  pl = { x: 0, y: 12, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, a: ang, spin: 0 };
  puffs = 1 + S.up.b; earned = 0; ended = false; endT = 0; trail = []; newMs = []; PP.parts.length = 0; hitT = 0;
  for (const c of coinsW) c.got = 0;
  state = 'fly'; PP.sfx('jump');
  PP.vbuttons([{ k: 'ArrowUp', x: 4, y: H - 76, w: 40, h: 34, label: 'UP' }, { k: 'ArrowDown', x: 4, y: H - 38, w: 40, h: 34, label: 'DOWN' }, { k: 'VP', x: W - 52, y: H - 40, w: 48, h: 36, label: 'PUFF' }]);
}
function air(x, y) {
  let wx = 0, wy = 0;
  for (const t of therm) if (Math.abs(x - t.x) < t.w && y < t.h) wy += t.s * Math.cos((x - t.x) / t.w * Math.PI / 2) * (y > t.h - 10 ? (t.h - y) / 10 : 1);
  for (const w of winds) if (x > w.x && x < w.x + w.w) wx += w.s;
  return [wx, wy];
}
function obstacleAt(x, y) { for (const o of obs) if (x > o.x - o.w / 2 && x < o.x + o.w / 2 && y < o.h) return o; return null; }
function step(dt, up, dn, puff) {
  const [wx, wy] = air(pl.x, pl.y), rx = pl.vx - wx, ry = pl.vy - wy, v = Math.hypot(rx, ry) || .01, gam = Math.atan2(ry, rx);
  // pitch: control + weathervane stability
  const ctl = (up ? 1 : 0) - (dn ? 1 : 0);
  if (pl.spin > 0) { pl.spin -= dt; pl.a += dt * 9; }
  else { pl.a += ctl * 1.6 * dt; pl.a += ((gam + .04) - pl.a) * dt * (1.6 + S.up.f * .1); }
  let al = pl.a - gam; while (al > Math.PI) al -= 6.283; while (al < -Math.PI) al += 6.283;
  const stall = .34, cl = Math.abs(al) < stall ? 5.2 * al : Math.sign(al) * 5.2 * stall * Math.max(.2, 1 - (Math.abs(al) - stall) * 3);
  const KL = .03 + S.up.f * .005, KD = (.0048 - S.up.p * .0005) * (1 + 12 * al * al);
  const lift = cl * v * v * KL, drag = v * v * KD;
  const nx = -Math.sin(gam), ny = Math.cos(gam);
  let ax = nx * lift - Math.cos(gam) * drag, ay = ny * lift - Math.sin(gam) * drag - 9.8;
  pl.vx += ax * dt; pl.vy += ay * dt;
  if (puff && puffs > 0) { puffs--; pl.vx += Math.cos(pl.a) * 6; pl.vy += Math.sin(pl.a) * 6; PP.sfx('power'); for (let i = 0; i < 8; i++) PP.parts.push({ x: (pl.x - cam.x) * SC, y: GYS - (pl.y - cam.y) * SC, vx: -40 - Math.random() * 40, vy: (Math.random() - .5) * 40, t: .5, c: '#ffffff', g: 0, sz: 2 }); }
  pl.x += pl.vx * dt; pl.y += pl.vy * dt;
}
PP.loop(update, render);
const MUS_G = PP.genSong('paper-plane', false);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  if (state === 'aim') {
    aimT += dt;
    if (phase === 0) ang = .1 + (Math.sin(aimT * 2.2) * .5 + .5) * .7; else pow = Math.abs(Math.sin(aimT * 3));
    const tap = PP.ptr.hit && PP.ptr.y > 20 || PP.hit('Space', 'Enter', 'ArrowUp');
    if (tap) { PP.sfx('tick'); if (phase === 0) { phase = 1; aimT = 0; } else launch(); }
    return;
  }
  if (state !== 'fly') { PP.vbuttons([]); return; }
  if (ended) { endT += dt; return; }
  const inp = BOT ? BOT() : { up: PP.down('ArrowUp', 'w', 'ArrowLeft'), dn: PP.down('ArrowDown', 's', 'ArrowRight'), puff: PP.hit('Space', 'VP', 'z') };
  for (let i = 0; i < 4; i++) { step(dt / 4, inp.up, inp.dn, i === 0 && inp.puff); if (land()) break; }
  hitT -= dt;
  // coins
  for (const c of coinsW) if (!c.got && Math.abs(c.x - pl.x) < 1.6 && Math.abs(c.y - pl.y) < 1.8) { c.got = 1; earned += c.v; PP.sfx('coin'); }
  // birds
  for (const b of birdsW) { b.ph += dt * 8; b.x += b.d * 4 * dt; if (hitT <= 0 && Math.abs(b.x - pl.x) < 2 && Math.abs(b.y - pl.y) < 1.6) { hitT = 1; PP.sfx('hit'); PP.shake(3); const k = .45 + S.up.s * .1; pl.vx *= k; pl.vy *= k; if (S.up.s < 3) pl.spin = .4 - S.up.s * .12; for (let i = 0; i < 6; i++) PP.parts.push({ x: (pl.x - cam.x) * SC, y: GYS - (pl.y - cam.y) * SC, vx: (Math.random() - .5) * 60, vy: -Math.random() * 50, t: .6, c: '#fff', g: 80, sz: 1 }); } }
  if (Math.floor(PP.time * 20) % 2 === 0) { trail.push([pl.x, pl.y]); if (trail.length > 40) trail.shift(); }
  for (const m of MILES) if (pl.x >= m && !S.ms[m]) { S.ms[m] = 1; newMs.push(m); earned += m / 5; msg = m + ' M! NEW MILESTONE'; msgT = 1.6; PP.sfx('win'); }
  cam.x = pl.x - 30; cam.y += (Math.max(0, pl.y - 30) - cam.y) * Math.min(1, dt * 3);
  const z = zoneAt(pl.x); if (z !== curZone) { curZone = z; if (pl.x > 5) { msg = z[1]; msgT = 1.5; } }
}
let curZone = null;
function land() {
  if (ended) return true;
  const o = obstacleAt(pl.x, pl.y), sea = zoneAt(pl.x)[1] === 'THE COAST' && pl.x > 1500 && pl.x < 1800;
  if (pl.y <= 0 || o) {
    ended = true; endT = 0; flown = Math.max(0, pl.x); pl.y = Math.max(0, pl.y);
    PP.sfx(o ? 'hit' : sea ? 'pop' : 'tick');
    earned += Math.floor(flown / 4); S.coins += Math.floor(earned);
    if (flown > S.best) { S.best = Math.floor(flown); msg = 'NEW BEST!'; msgT = 2; PP.sfx('win'); }
    save(); return true;
  }
  return false;
}
// drawing
function sx(x) { return (x - cam.x) * SC; } function sy(y) { return GYS - (y - cam.y) * SC; }
function render() { ART.pace();
  if (state === 'menu') return renderMenu();
  if (!pl) { pl = { x: 0, y: 12, vx: 0, vy: 0, a: ang, spin: 0 }; cam = { x: -30, y: 0 }; }
  const z = zoneAt(Math.max(0, pl.x));
  const zi = ZONES.indexOf(z), gy = sy(0), tm = PP.time; ART.bg('ppsky' + zi, c => { const T = ['#4aa4f0', '#4a9cec', '#6aa0dc', '#f0a45a', '#3a9cec', '#8aa4c8'][zi]; ART.sky(c, 0, 0, W, H, T, ART.mix(z[2], '#ffffff', .45), 14); el(c, 268, 34, 18, 18, ART.mix(T, '#fff4b0', .5)); el(c, 268, 34, 13, 13, '#fff2a8'); el(c, 266, 32, 9, 9, '#ffffff'); });
  for (let c = 0; c < 9; c++) { const d = .12 + (c % 3) * .07, x = ((c * 97 - cam.x * SC * d) % 480 + 480) % 480 - 70, y = 26 + (c * 31) % 70 + cam.y * SC * (d - .02); ART.put(ART.deco('cloud'), x, y, .55 + (c % 3) * .25, { a: .9, flip: c % 2 }); }
  [[0, .22, .55], [1, .45, .78]].forEach(([m, d, u]) => { const y = 160 + cam.y * SC * u; if (y - 66 < H) { roll(hill(zi, m), cam.x * SC * d, y - 66, 80); PP.rect(0, y + 13, W, Math.max(0, H - y), HC[zi][m]); } });
  /* rising warm air: soft column with curling wisps */
  for (const t of therm) { const x = sx(t.x); if (x < -50 || x > W + 50) continue; const w = t.w * SC, a = sy(t.h); for (const [k, q] of [[1, .1], [.7, .1], [.4, .12]]) PP.rect(x - w * k, a + (1 - k) * 8, w * k * 2, gy - a, `rgba(255,244,190,${q})`); for (let k = 0; k < 7; k++) { const p = (tm * t.s * 3 / t.h + k / 7) % 1, yy = sy(p * t.h), xx = x + Math.sin(tm * 2 + k * 2) * w * .55; g.strokeStyle = `rgba(255,255,255,${.75 * Math.sin(p * 3.14)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(xx, yy, 2.6, .3, 4.4); g.lineTo(xx - 1, yy + 6); g.stroke(); } }
  // wind zones
  for (const w of winds) { const x = sx(w.x); if (x > W + 10 || x + w.w * SC < -10) continue; for (let k = 0; k < 12; k++) { const yy = 20 + k * 13, xx = x + ((PP.time * w.s * 30 + k * 37) % (w.w * SC) + w.w * SC) % (w.w * SC); const e = Math.sin((xx - x) / (w.w * SC) * 3.14); g.globalAlpha = Math.max(0, e) * .75; PP.rect(xx, yy, 12, .8, '#ffffff'); PP.rect(xx + (w.s > 0 ? 9 : 0), yy - 1.4, 3, .8, '#ffffff'); PP.rect(xx + 4, yy + 3, 7, .6, '#ffffff'); g.globalAlpha = 1; } }
  // ground
  roll(floor(zi), cam.x * SC, gy, 40);
  if (pl.x > 1450 && pl.x < 1850) { const a = Math.max(-2, sx(1500)), b = Math.min(W + 2, sx(1800)); PP.rect(a, gy, b - a, H - gy, '#2f8ae0'); PP.rect(a, gy + 9, b - a, H - gy, '#2470c4'); for (let k = 0; k < 40; k++) { const x = sx(1500 + k * 7.5) + Math.sin(tm * 2 + k) * 3, y = gy + 2 + (k * 5) % 16; PP.rect(x, y, 7, .8, k % 2 ? '#a4e4ff' : '#ffffff'); } PP.rect(a, gy, b - a, 1, '#c8f0ff'); }
   if (S.best) { const x = sx(S.best); if (x > -30 && x < W + 10) { PP.rect(x - 1, gy - 40, 2.4, 41, K); PP.rect(x - .4, gy - 39.4, 1.2, 40, '#ffd0d0'); for (let k = 0; k < 14; k++) { const w = Math.sin(tm * 6 - k * .5) * k * .1; PP.rect(x + 1 + k * 2, gy - 40 + w, 2.4, 11, K); PP.rect(x + 1 + k * 2, gy - 39 + w, 2.4, 9, k > 12 ? K : '#e8503a'); } PP.text('BEST', x + 4, gy - 38, { c: '#fff' }); } }
  // the school balcony
  { const x = sx(0); if (x > -60) { const y = sy(12); ART.put(art('ppschool', 120, 110, c => { Q(c, 0, 12, 108, 98, K); Q(c, 0, 14, 106, 96, '#d8845c'); for (let r = 0; r < 24; r++) for (let k = (r % 2) * 6; k < 106; k += 12) { Q(c, k, 14 + r * 4, 11, 3, (r * 5 + k) % 7 ? '#e09468' : '#c8704c'); } [18, 58].forEach(q => { Q(c, q, 30, 30, 34, K); Q(c, q + 2, 32, 26, 30, '#fff4dc'); Q(c, q + 4, 34, 10, 26, '#6ac4f4'); Q(c, q + 16, 34, 10, 26, '#6ac4f4'); Q(c, q + 4, 34, 10, 6, '#c8f0ff'); Q(c, q + 16, 34, 10, 6, '#c8f0ff'); Q(c, q - 2, 62, 34, 5, K); Q(c, q - 1, 63, 32, 3, '#fff4dc'); }); Q(c, 0, 0, 120, 14, K); Q(c, 0, 2, 118, 10, '#8a5a3a'); Q(c, 0, 2, 118, 3, '#c08a5a'); }), x - 30, y + 26, .5); PP.rect(x - 60, y + 50, 53, H, '#c8704c'); PP.rect(x - 7, y + 50, 1, H, K); kid(x - 8, y - 1); } }
  for (const o of obs) { const x = sx(o.x); if (x < -60 || x > W + 60) continue; obstacle(o, x, gy); }
  for (let m = Math.max(50, Math.ceil(cam.x / 50) * 50 - 50); m < cam.x + W / SC; m += 50) sign(sx(m), gy, m + 'M', '#fff8e4', 13);
  for (const c of coinsW) { if (c.got) continue; const x = sx(c.x), y = sy(c.y); if (x < -5 || x > W + 5) continue; const v = c.v >= 5 ? 2 : c.v >= 2 ? 1 : 0; ART.put(art('ppcoin' + v, 24, 24, k => { const f = [['#ffd23f', '#fff4b0', '#d89a1a'], ['#6ae0ff', '#e4fcff', '#2a94d0'], ['#ff8ad8', '#ffe0f6', '#c83a9c']][v]; oe(k, 12, 12, 9, 9, f[2], K); el(k, 11, 11, 8, 8, f[0]); el(k, 12, 12, 5, 5, f[2]); el(k, 11, 11, 4, 4, f[1]); Q(k, 7, 5, 3, 2, '#ffffff'); }), x, y, .32, { sx: Math.max(.15, Math.abs(Math.sin(tm * 4 + c.x))) }); }
  for (const b of birdsW) { const x = sx(b.x), y = sy(b.y); if (x < -10 || x > W + 10) continue; ART.put(bird(Math.floor(((b.ph % 6.28) + 6.28) % 6.28 / 1.571) % 4), x, y, .42, { flip: b.d > 0 }); }
  // trail + plane
  for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], q = i / trail.length; g.strokeStyle = `rgba(255,255,255,${q * .8})`; g.lineWidth = q * 1.8; g.beginPath(); g.moveTo(sx(a[0]), sy(a[1])); g.lineTo(sx(b[0]), sy(b[1])); g.stroke(); }
  if (pl.y < 40) ART.shade(sx(pl.x), gy + 2, 7 - pl.y * .1, 1.4, .25 - pl.y * .005);
  if (state === 'fly' || state === 'aim') plane(sx(pl.x), sy(pl.y), state === 'aim' ? ang : pl.a);
  PP.drawParts();
  hud();
  if (state === 'aim') aimUI();
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'fly' && !ended) PP.drawV();
  if (ended && endT > .9) endPanel();
}
const { R: Q, el, oe, tri, line, art } = EDU, TAU = Math.PI * 2;
const HC = [['#7cc8b0', '#5cb070'], ['#6cc0a8', '#4aa860'], ['#94a8c8', '#7a98a0'], ['#e8b470', '#d8a048'], ['#5ab4e0', '#4aa8d8'], ['#a4b8d0', '#7a9cb0']];
const wv = (x, a, b, c, d) => Math.sin(x * TAU / 640 * a) * b + Math.sin(x * TAU / 640 * c + 1) * d;
const hill = (z, m) => art('pph' + z + m, 640, 160, c => { const f = HC[z][m], l = ART.mix(f, '#ffffff', .3), d = ART.mix(f, '#1e4a50', .3), r = ART.rnd(5 + z * 3 + m); if (z === 4 && m) { Q(c, 0, 118, 640, 60, f); for (let k = 0; k < 80; k++) Q(c, r() * 640, 120 + r() * 38, 8 + r() * 18, 1, '#c8f0ff'); [90, 400].forEach(x => { tri(c, [[x - 12, 114], [x + 14, 114], [x + 8, 121], [x - 7, 121]], K); tri(c, [[x, 86], [x, 112], [x - 13, 112]], '#ffffff'); tri(c, [[x + 3, 90], [x + 3, 112], [x + 13, 112]], '#ffb0a0'); }); return; }
  if (z === 2 && m) { for (let k = 0; k < 16; k++) { const x = k * 40, h = 30 + r() * 46, y = 160 - 30 - h; Q(c, x, y, 38, 160, d); Q(c, x, y, 3, 160, l); tri(c, [[x - 3, y + 1], [x + 19, y - 16], [x + 41, y + 1]], ART.mix('#c86a5a', f, .45)); if (k % 4 === 1) { Q(c, x + 14, y - 44, 10, 44, d); tri(c, [[x + 11, y - 43], [x + 19, y - 66], [x + 27, y - 43]], ART.mix('#c86a5a', f, .35)); } for (let q = y + 7; q < 130; q += 12) for (let i = 6; i < 34; i += 11) Q(c, x + i, q, 5, 6, r() < .5 ? '#ffe8a0' : f); } Q(c, 0, 130, 640, 40, f); return; }
  for (let x = 0; x < 640; x++) { const y = Math.round((m ? 108 : 66) + wv(x, m ? 3 : 2, 14, m ? 7 : 5, 7) + (z === 5 && !m ? Math.abs((x * 3 % 640) / 640 - .5) * 70 - 20 : 0)); Q(c, x, y, 1, 160, f); Q(c, x, y, 1, 3, l); if (z === 3 && m) for (let q = y + 8; q < 160; q += 8) Q(c, x, q, 1, 1, l); } for (let k = 0; k < (z === 3 ? 8 : 24); k++) { const x = 12 + r() * 616, y = (m ? 110 : 70) + wv(x, m ? 3 : 2, 14, m ? 7 : 5, 7), q = m ? 9 : 6; if (z === 5) { if (!m) continue; tri(c, [[x, y - 24], [x - 8, y + 4], [x + 8, y + 4]], d); tri(c, [[x, y - 24], [x - 8, y + 4], [x - 1, y + 4]], ART.mix(d, '#ffffff', .15)); } else { Q(c, x - 1, y - 2, 3, 6, d); el(c, x, y - q, q, q, d); el(c, x - 2, y - q - 2, q * .5, q * .4, l); } } });
const floor = z => art('ppf' + z, 640, 80, c => { const f = ZONES[z][3], l = ART.mix(f, '#ffffff', .4), d = ART.mix(f, '#103038', .28), r = ART.rnd(60 + z); Q(c, 0, 0, 640, 80, f); Q(c, 0, 0, 640, 3, l); for (let x = 0; x < 640; x++) Q(c, x, 13 + Math.sin(x * TAU / 80) * 2, 1, 80, d); for (let k = 0; k < 150; k++) { const x = r() * 640, y = 4 + r() * 36; if (z === 4) Q(c, x, y, 2, 1, k % 2 ? '#fff4c8' : '#c8a860'); else if (z === 3) { line(c, x, y + 5, x, y - 2, '#f8e08a'); Q(c, x - 1, y - 3, 3, 3, '#ffd23f'); } else { line(c, x, y + 4, x - 1, y, k % 2 ? l : d); line(c, x + 1, y + 4, x + 3, y, d); } } if (z < 2) for (let k = 0; k < 18; k++) { const x = r() * 640; Q(c, x, 4, 1, 5, d); el(c, x, 3, 2, 2, ['#ff7a9a', '#ffd23f', '#ffffff'][k % 3]); } });
const roll = (a, m, y, h) => { const o = ((m % 320) + 320) % 320; g.drawImage(a, -o, y, 320, h); g.drawImage(a, 320 - o, y, 320, h); };
function sign(x, gy, s, f, h) { const w = PP.tw(s, 1) + 5; if (x < -w - 5 || x > W + w) return; PP.rect(x - 1, gy - h, 2.4, h + 1, K); PP.rect(x - .4, gy - h, 1.2, h, '#c89058'); PP.rect(x - w / 2 - .7, gy - h - 6.7, w + 1.4, 11.4, K); PP.rect(x - w / 2, gy - h - 6, w, 10, f); PP.text(s, x + .5, gy - h - 4.5, { a: 'c', c: K }); }
const bird = f => art('ppb' + f, 48, 40, c => { const y = [-15, -5, 9, -5][f]; tri(c, [[36, 17], [46, 13], [45, 24]], K); tri(c, [[36, 18], [43, 16], [43, 22]], '#2c3454'); oe(c, 25, 20, 13, 6, '#4a5478'); el(c, 25, 23, 10, 3, '#c8d0ec'); oe(c, 12, 17, 6, 6, '#4a5478'); tri(c, [[7, 14], [0, 19], [7, 21]], K); tri(c, [[7, 16], [2, 19], [7, 20]], '#ffb02a'); Q(c, 9, 14, 3, 4, '#ffffff'); Q(c, 9, 15, 2, 2, K); tri(c, [[17, 18], [33, 18], [31, 20 + y * 1.25]], K); tri(c, [[19, 18], [31, 18], [30, 20 + y]], '#7484b0'); });
function kid(x, y) { const u = state === 'aim'; ART.put(art('ppkid' + u, 40, 52, c => { [[16, 36], [22, 36]].forEach(([a, b]) => { Q(c, a - 1, b, 6, 14, K); Q(c, a, b, 4, 12, '#3a5ab0'); Q(c, a - 1, 48, 7, 4, K); Q(c, a, 49, 5, 2, '#ffffff'); }); oe(c, 19, 30, 7, 8, '#e84a3a'); el(c, 16, 27, 3, 4, '#ff8a7a'); Q(c, 12, 31, 15, 2, '#ffffff'); const e = u ? [29, 17] : [28, 34]; line(c, 22, 27, e[0], e[1], K, 6); line(c, 22, 27, e[0], e[1], '#e84a3a', 4); oe(c, e[0] + 1, e[1], 2, 2, '#f8c89a'); oe(c, 19, 13, 9, 9, '#f8c89a'); el(c, 17, 7, 9, 4, '#6a3a1a'); el(c, 11, 12, 3, 5, '#6a3a1a'); Q(c, 21, 13, 2, 4, K); Q(c, 26, 13, 2, 4, K); Q(c, 22, 19, 5, 1, '#a04a3a'); el(c, 19, 17, 1, 1, '#ff9a8a'); }), x, y - 11.5 + Math.sin(PP.time * 3) * .3, .5); }
function plane(x, y, a) { ART.put(art('ppplane', 72, 44, c => { tri(c, [[69, 22], [6, 3], [15, 22], [8, 38]], K); tri(c, [[65, 22], [10, 6], [18, 21]], '#ffffff'); tri(c, [[65, 22], [18, 21], [12, 34]], '#a8bcd8'); tri(c, [[65, 22], [20, 21], [16, 27]], '#d4e0f0'); line(c, 18, 21, 62, 22, '#7a90b8'); [26, 34, 42].forEach(k => line(c, k, 13 + (k - 26) * .25, k + 5, 20, '#c4dcf8')); }), x, y, .24, { rot: -a }); }
const houseA = (w, h, v) => art('pph' + w + '_' + h + '_' + v, w * 2 + 16, h * 2 + 40, c => { const f = ['#f0d4a4', '#e8a890', '#b8cce0', '#fff0cc'][v], l = ART.mix(f, '#ffffff', .5), d = ART.mix(f, '#4a2a4a', .3), rf = ['#d85a4a', '#4a6ab0', '#c8704a', '#5a8a6a'][v], Y = 32, B = h * 2 + 40, M = w + 8; Q(c, M + w * .45, 2, 12, 22, K); Q(c, M + w * .45 + 2, 4, 8, 20, '#b0604a'); Q(c, 7, Y - 1, w * 2 + 2, B, K); Q(c, 8, Y, w * 2, B, f); Q(c, 8, Y, 4, B, l); Q(c, 2 + w * 2, Y, 6, B, d); for (let y = Y + 9; y < B - 24; y += 22) for (let x = 16; x < w * 2 - 4; x += 20) { Q(c, x, y, 12, 14, K); Q(c, x + 1, y + 1, 10, 12, (x + y) % 3 ? '#6ac0f0' : '#ffe48a'); Q(c, x + 1, y + 1, 10, 3, '#ffffff'); Q(c, x + 5, y + 1, 1, 12, K); Q(c, x - 1, y + 14, 14, 3, K); Q(c, x, y + 14, 12, 2, '#ff8a9a'); } Q(c, M - 7, B - 20, 14, 20, K); Q(c, M - 6, B - 19, 12, 19, '#8a5034'); Q(c, M + 2, B - 10, 2, 2, '#ffd23f'); tri(c, [[0, Y + 4], [10, 14], [w * 2 + 6, 14], [w * 2 + 16, Y + 4]], K); tri(c, [[4, Y + 2], [11, 16], [w * 2 + 5, 16], [w * 2 + 12, Y + 2]], rf); for (let y = 19; y < Y + 1; y += 5) Q(c, 9, y, w * 2 - 2, 1, ART.mix(rf, '#ffffff', .3)); });
function obstacle(o, x, gy) { const w = o.w * SC, h = o.h * SC, tm = PP.time; if (o.t !== 'fence' && o.t !== 'boat') ART.shade(x, gy + 1, w * .5, 1.8, .25);
  if (o.t === 'tree') ART.stand('tree', x, gy + 1, h / 41, { sx: Math.min(1.5, w / (h / 41 * 32)), rot: Math.sin(tm * 1.4 + o.x) * .01 }); else if (o.t === 'pine') ART.stand('pine', x, gy + 1, h / 44, { sx: Math.min(1.5, w / (h / 44 * 30)) });
  else if (o.t === 'fence') ART.put(art('ppfence', 52, 18, c => { Q(c, 0, 5, 52, 4, K); Q(c, 0, 6, 52, 2, '#e4ecf8'); Q(c, 0, 11, 52, 4, K); Q(c, 0, 12, 52, 2, '#e4ecf8'); for (let k = 1; k < 50; k += 9) { tri(c, [[k, 4], [k + 3, 0], [k + 7, 4], [k + 7, 18], [k, 18]], K); tri(c, [[k + 1, 5], [k + 3, 2], [k + 6, 5], [k + 6, 17], [k + 1, 17]], '#ffffff'); Q(c, k + 5, 5, 1, 12, '#b8c8dc'); } }), x, gy - 3.5, .5);
  else if (o.t === 'swing') { const a = Math.sin(tm * 2 + o.x) * .5, t = gy - h, X = x + Math.sin(a) * h * .7, Y = t + Math.cos(a) * h * .7; [[-1, 0], [1, 0]].forEach(([d]) => { for (const [q, c] of [[2.8, K], [1.4, '#e8503a']]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(x + d * w * .5, gy); g.lineTo(x + d * w * .36, t); g.lineTo(x, t); g.stroke(); } }); g.strokeStyle = K; g.lineWidth = .8; [-2.5, 2.5].forEach(d => { g.beginPath(); g.moveTo(x + d, t); g.lineTo(X + d, Y); g.stroke(); }); PP.rect(X - 4, Y - .5, 8, 2.6, K); PP.rect(X - 3.4, Y, 6.8, 1.4, '#ffd23f'); }
  else if (o.t === 'house') { const a = houseA(Math.round(w), Math.round(h), Math.floor(o.x) % 4); ART.put(a, x, gy + 1 - a.height / 4, .5); }
  else if (o.t === 'mill') { ART.put(art('ppmill' + Math.round(h), 44, Math.round(h) * 2 + 10, c => { const B = Math.round(h) * 2 + 10; tri(c, [[14, 14], [30, 14], [41, B], [3, B]], K); tri(c, [[16, 16], [28, 16], [38, B], [6, B]], '#fff4dc'); tri(c, [[25, 16], [28, 16], [38, B], [29, B]], '#d0bca0'); tri(c, [[10, 16], [22, 0], [34, 16]], K); tri(c, [[13, 14], [22, 3], [31, 14]], '#d85a4a'); [30, 60, 90].forEach(y => { if (y < B - 30) { Q(c, 18, y, 8, 11, K); Q(c, 19, y + 1, 6, 9, '#6ac0f0'); } }); Q(c, 15, B - 22, 14, 22, K); Q(c, 16, B - 21, 12, 21, '#8a5034'); }), x, gy + 1 - (Math.round(h) * 2 + 10) / 4, .5); ART.put(art('ppsail', 84, 84, c => { for (let k = 0; k < 4; k++) { const D = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], N = [-D[1], D[0]]; const P = (a, b) => [42 + D[0] * a + N[0] * b, 42 + D[1] * a + N[1] * b]; tri(c, [P(8, -1), P(40, -1), P(40, 11), P(8, 9)], K); tri(c, [P(10, 1), P(38, 1), P(38, 9), P(10, 7)], '#fff8e8'); for (let q = 16; q < 38; q += 7) line(c, ...P(q, 1), ...P(q, 8), '#c8a070'); line(c, ...P(0, 0), ...P(40, 0), '#8a5a34', 3); } oe(c, 42, 42, 4, 4, '#ffd23f'); }), x, gy - h + 5, .42, { rot: tm * 1.3 }); }
  else if (o.t === 'hay') ART.put(art('pphay', 32, 26, c => { oe(c, 15, 13, 13, 11, '#e8b83a'); el(c, 12, 9, 8, 5, '#ffe07a'); [9, 6, 3].forEach((r, i) => { for (let a = 0; a < 6.2; a += .2) Q(c, 15 + Math.cos(a) * r, 13 + Math.sin(a) * r, 1, 1, i % 2 ? '#fff0a8' : '#b8862a'); }); }), x, gy - 5.5, .5);
  else if (o.t === 'light') { ART.put(art('pplight', 48, 184, c => { tri(c, [[15, 26], [33, 26], [40, 184], [8, 184]], K); for (let y = 28; y < 184; y++) { const q = 7 + (y - 26) * .043, f = Math.floor((y - 28) / 26) % 2; Q(c, 24 - q, y, q * 2, 1, f ? '#ffffff' : '#e8503a'); Q(c, 24 - q, y, 3, 1, f ? '#ffffff' : '#ff9a8a'); Q(c, 24 + q * .4, y, q * .6, 1, f ? '#c4d0e4' : '#a83030'); } Q(c, 9, 22, 30, 6, K); Q(c, 10, 23, 28, 3, '#8a9ac0'); Q(c, 14, 8, 20, 15, K); Q(c, 16, 10, 16, 12, '#ffe88a'); Q(c, 23, 10, 2, 12, K); tri(c, [[11, 9], [24, 0], [37, 9]], K); tri(c, [[14, 8], [24, 2], [34, 8]], '#e8503a'); Q(c, 18, 166, 12, 18, K); Q(c, 19, 167, 10, 17, '#8a5034'); }), x, gy + 1 - 46, .5); ART.glow(x, gy - h - 6, 16 + Math.sin(tm * 3) * 4, '#ffe88a', .7); }
  else if (o.t === 'boat') ART.put(art('ppboat', 60, 68, c => { Q(c, 28, 2, 3, 52, K); tri(c, [[26, 4], [26, 46], [6, 46]], K); tri(c, [[24, 10], [24, 44], [9, 44]], '#ffffff'); tri(c, [[33, 8], [33, 46], [52, 46]], K); tri(c, [[35, 14], [35, 44], [48, 44]], '#ffd23f'); tri(c, [[3, 50], [57, 50], [48, 67], [12, 67]], K); tri(c, [[7, 52], [53, 52], [46, 65], [14, 65]], '#d85a4a'); Q(c, 8, 52, 44, 3, '#ffffff'); }), x, gy - 14 + Math.sin(tm * 2 + o.x) * .8, .5, { rot: Math.sin(tm * 1.6 + o.x) * .05 }); }
function hud() {
  PP.rect(0, 0, W, 14, 'rgba(26,36,80,.78)'); PP.rect(0, 14, W, .7, 'rgba(255,255,255,.4)');
  PP.text(Math.floor(Math.max(0, pl.x)) + ' M', 6, 4, { c: '#fff' });
  PP.text('BEST ' + S.best + ' M', 60, 4, { c: '#ffd9a0' });
  PP.text('+' + Math.floor(earned), 150, 4, { c: '#ffd23f' });
  PP.text('HEIGHT ' + Math.max(0, Math.floor(pl.y)) + ' M', 190, 4, { c: '#cfe' });
  for (let i = 0; i < puffs; i++) el(g, 284 + i * 5.6, 7, 1.7, 2.2, '#ffffff');
}
function aimUI() {
  PP.box(80, 22, 160, 30, '#24407c', K, '#7aa4e8');
  PP.text(phase === 0 ? 'TAP TO SET THE ANGLE' : 'TAP TO SET THE POWER', 160, 27, { a: 'c', c: '#fff' });
  if (phase === 1) { PP.rect(100, 38, 120, 8, K); PP.rect(101, 39, 118 * pow, 6, pow > .85 ? '#7aff8a' : pow > .5 ? '#ffd23f' : '#ff8a5a'); }
  const x = sx(0) + 2, y = sy(12) - 8; for (let k = 2; k < 9; k++) { const X = x + Math.cos(ang) * k * 4, Y = y - Math.sin(ang) * k * 4; PP.rect(X - .7, Y - .7, 3.4, 3.4, K); PP.rect(X, Y, 2, 2, (PP.time * 8 - k) % 7 < 1 ? '#ffd23f' : '#ffffff'); }
}
function endPanel() {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  ART.panel(70, 22, 180, 136); PP.rect(72, 24, 176, 24, flown >= S.best ? '#ffd23f' : '#8ad4ff');
  PP.text(Math.floor(flown) + ' METRES', 160, 29, { a: 'c', s: 2, c: K });
  PP.text(flown >= S.best ? 'NEW BEST FLIGHT!' : 'BEST ' + S.best + ' M', 160, 52, { a: 'c', c: flown >= S.best ? '#c8501a' : '#4a5a8a' });
  PP.text('COINS +' + Math.floor(earned), 160, 63, { a: 'c', c: '#a86a00' });
  newMs.forEach((m, i) => PP.text('MILESTONE ' + m + ' M  +' + m / 5, 160, 74 + i * 9, { a: 'c', c: '#1f8a42' }));
  if (PP.button('FLY AGAIN', 82, 118, 76, 16, { fill: '#8ae06a' }) || PP.hit('Enter', 'Space')) toAim();
  if (PP.button('UPGRADES', 162, 118, 76, 16, { fill: '#ffc86a' })) state = 'menu';
  PP.text('YOU HAVE ' + S.coins + ' COINS', 160, 142, { a: 'c', c: '#4a5a8a' });
}
function toAim() { state = 'aim'; phase = 0; aimT = 0; pow = 0; pl = { x: 0, y: 12, vx: 0, vy: 0, a: 0, spin: 0 }; cam = { x: -30, y: 0 }; trail = []; ended = false; curZone = null; PP.vbuttons([]); }
function renderMenu() {
  ART.bg('ppmenu', c => { Q(c, 0, 0, W, H, '#fff6e0'); for (let y = 10; y < H; y += 10) Q(c, 0, y, W, 1, '#c4d8f4'); Q(c, 22, 0, 1, H, '#f49a9a'); Q(c, 24, 0, 1, H, '#f49a9a'); for (let y = 12; y < H; y += 26) { oe(c, 10, y, 4, 4, '#8a94b8', '#c8c0b0'); el(c, 10, y + 1, 3, 3, '#5a6488'); } }); ART.title(['PAPER PLANE'], 3, ['#4aa4f0'], PP.time, 2);
  { const X = 284, Y = 16 + Math.sin(PP.time * 2) * 3; for (let k = 1; k < 7; k++) PP.rect(X - 16 - k * 4, Y + 3 + Math.sin(PP.time * 2 - k * .4) * 3, 2, .8, '#8ab0e0'); g.save(); g.translate(X, Y); g.scale(2, 2); plane(0, 0, .15); g.restore(); }
  PP.text(S.coins + ' COINS   BEST ' + S.best + ' M', 160, 26, { a: 'c', c: '#8a5a1a' });
  UPS.forEach(([k, n, d], i) => {
    const y = 36 + i * 22, l = S.up[k];
    PP.rect(31, y + 2, 260, 19, 'rgba(60,70,120,.18)'); PP.box(30, y, 260, 19, '#ffffff', '#5a74b0');
    PP.text(n, 36, y + 2, { c: '#2a4a8a' }); PP.text(d, 36, y + 10, { c: '#7484a8' });
    for (let q = 0; q < 5; q++) { PP.rect(152 + q * 11, y + 6, 9, 7, '#5a74b0'); PP.rect(152.7 + q * 11, y + 6.7, 7.6, 5.6, q < l ? '#4aa4f0' : '#e4ecf8'); if (q < l) PP.rect(152.7 + q * 11, y + 6.7, 7.6, 1.6, '#b8e0ff'); }
    if (l < 5) { const c = cost(k, l); if (PP.button(c + '', 214, y + 2, 70, 15, { fill: S.coins >= c ? '#8ae06a' : '#a0a8b0', disabled: S.coins < c }) && S.coins >= c) { S.coins -= c; S.up[k]++; save(); PP.sfx('power'); } }
    else PP.text('MAX', 249, y + 6, { a: 'c', c: '#3a8a4a' });
  });
  const got = MILES.filter(m => S.ms[m]).length; PP.text('MILESTONES ' + got + '/' + MILES.length, 92, 152, { a: 'c', c: '#3a5a8a' });
  for (let i = 0; i < MILES.length; i++) ART.star(45 + i * 11, 166, !!S.ms[MILES[i]], .4);
  if (PP.button('FLY!', 200, 150, 90, 22, { fill: '#ff8a5a', s: 1.5 }) || PP.hit('Enter')) toAim();
}

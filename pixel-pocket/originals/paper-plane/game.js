/* Paper Plane - an original Pixel Pocket game */
const W = 320, H = 180, SC = 3, GYS = 160;
PP.screen(W, H, '#9ad4f4'); PP.wide = 'in';
const g = PP.x, K = '#000';
let S = PP.load('paper-plane', { coins: 0, best: 0, up: { t: 0, f: 0, p: 0, b: 0, s: 0 }, ms: {} });
const save = () => PP.save('paper-plane', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const UPS = [['t', 'THROW', 'LAUNCH FASTER'], ['f', 'FOLD', 'MORE LIFT'], ['p', 'PAPER', 'LIGHTER, GLIDES LONGER'], ['b', 'PUFFS', 'EXTRA AIR BOOSTS'], ['s', 'TAPE', 'SHRUG OFF BIRDS']];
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
function render() {
  if (state === 'menu') return renderMenu();
  if (!pl) { pl = { x: 0, y: 12, vx: 0, vy: 0, a: ang, spin: 0 }; cam = { x: -30, y: 0 }; }
  const z = zoneAt(Math.max(0, pl.x));
  g.fillStyle = z[2]; g.fillRect(0, 0, W, H);
  // sun + clouds
  PP.rect(260, 18 + cam.y * .3, 16, 16, '#fff3b0');
  for (let c = 0; c < 7; c++) { const cx = ((c * 97 - cam.x * SC * .2) % 700 + 700) % 700 - 60, cy = 14 + (c * 31) % 60 + cam.y * SC * .15; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx, cy, 20, 6, 0, 0, 7); g.ellipse(cx + 12, cy - 4, 12, 6, 0, 0, 7); g.fill(); }
  // far hills
  g.fillStyle = 'rgba(90,140,110,.35)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, sy(0) - 30 + cam.y * SC * .6 - Math.sin((x + cam.x * SC * .3) / 50) * 10 - 10); g.lineTo(W, H); g.fill();
  // thermals
  for (const t of therm) { const x = sx(t.x); if (x < -40 || x > W + 40) continue; g.fillStyle = 'rgba(255,240,200,.16)'; g.fillRect(x - t.w * SC, sy(t.h), t.w * SC * 2, sy(0) - sy(t.h)); for (let k = 0; k < 6; k++) { const yy = sy(((PP.time * t.s * 3 + k * t.h / 6) % t.h)); PP.rect(x + Math.sin(PP.time * 3 + k) * t.w * 1.5, yy, 1, 4, 'rgba(255,255,255,.5)'); } }
  // wind zones
  for (const w of winds) { const x = sx(w.x); if (x > W + 10 || x + w.w * SC < -10) continue; for (let k = 0; k < 12; k++) { const yy = 20 + k * 13, xx = x + ((PP.time * w.s * 30 + k * 37) % (w.w * SC) + w.w * SC) % (w.w * SC); PP.rect(xx, yy, 8, 1, 'rgba(255,255,255,.45)'); } }
  // ground
  const gy = sy(0); PP.rect(0, gy, W, H - gy, z[3]); PP.rect(0, gy, W, 2, 'rgba(255,255,255,.25)');
  if (pl.x > 1450 && pl.x < 1850) { const a = sx(1500), b = sx(1800); PP.rect(a, gy, b - a, H - gy, '#3a8ad0'); for (let x = a; x < b; x += 12) PP.rect(x + (PP.time * 10) % 12, gy + 2, 5, 1, '#9ad8ff'); }
  // markers every 50 m
  for (let m = Math.ceil(cam.x / 50) * 50; m < cam.x + W / SC; m += 50) { const x = sx(m); PP.rect(x, gy - 8, 1, 8, '#fff'); PP.text(m + 'M', x + 2, gy - 8, { c: '#fff', sh: K }); }
  if (S.best) { const x = sx(S.best); if (x > -5 && x < W) { PP.rect(x, gy - 40, 1, 40, '#ff5a5a'); PP.text('BEST', x + 2, gy - 40, { c: '#ff5a5a', sh: K }); } }
  // start balcony
  { const x = sx(0); if (x > -60) { PP.rect(x - 30, sy(12), 26, sy(0) - sy(12), '#d8a878'); PP.rect(x - 30, sy(12) - 2, 30, 3, '#8a5a3a'); for (let k = 0; k < 3; k++) PP.rect(x - 26 + k * 8, sy(10), 5, 6, '#9ad4f4'); kid(x - 6, sy(12)); } }
  for (const o of obs) { const x = sx(o.x); if (x < -60 || x > W + 60) continue; obstacle(o, x, gy); }
  for (const c of coinsW) { if (c.got) continue; const x = sx(c.x), y = sy(c.y); if (x < -5 || x > W + 5) continue; const f = Math.abs(Math.sin(PP.time * 4 + c.x)); PP.rect(x - 2 * f, y - 2, 4 * f + 1, 4, c.v >= 5 ? '#ff8ad8' : c.v >= 2 ? '#7ae8ff' : '#ffd23f'); }
  for (const b of birdsW) { const x = sx(b.x), y = sy(b.y); if (x < -10 || x > W + 10) continue; const u = Math.sin(b.ph) > 0; PP.rect(x - 2, y, 5, 2, '#333'); PP.rect(x - 6, u ? y - 3 : y + 1, 4, 1, '#333'); PP.rect(x + 3, u ? y - 3 : y + 1, 4, 1, '#333'); PP.rect(x + (b.d > 0 ? 3 : -3), y - 1, 2, 1, '#e8a020'); }
  // trail + plane
  trail.forEach(([x, y], i) => PP.rect(sx(x), sy(y), 1, 1, `rgba(255,255,255,${i / trail.length * .7})`));
  if (state === 'fly' || state === 'aim') plane(sx(pl.x), sy(pl.y), state === 'aim' ? ang : pl.a);
  PP.drawParts();
  hud();
  if (state === 'aim') aimUI();
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'fly' && !ended) PP.drawV();
  if (ended && endT > .9) endPanel();
}
function kid(x, y) { PP.rect(x - 2, y - 12, 5, 5, '#f2c7a1'); PP.rect(x - 2, y - 13, 5, 2, '#5a3a1a'); PP.rect(x - 3, y - 7, 7, 5, '#e84a3a'); PP.rect(x - 2, y - 2, 2, 2, '#3a4a8a'); PP.rect(x + 1, y - 2, 2, 2, '#3a4a8a'); PP.rect(x + 4, y - 7, 3, 1, '#f2c7a1'); }
function plane(x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(-a);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(7, 0); g.lineTo(-6, -4); g.lineTo(-4, 0); g.lineTo(-6, 2); g.closePath(); g.fill();
  g.fillStyle = '#c8d8e8'; g.beginPath(); g.moveTo(7, 0); g.lineTo(-4, 0); g.lineTo(-6, 2); g.closePath(); g.fill();
  PP.rect(-5, -1, 10, 1, '#8aa0b8'); g.restore();
}
function obstacle(o, x, gy) {
  const w = o.w * SC, h = o.h * SC;
  if (o.t === 'tree' || o.t === 'pine') { PP.rect(x - 2, gy - h * .4, 4, h * .4, '#6a4a2a'); g.fillStyle = o.t === 'pine' ? '#2a5a3a' : '#2e7a2a'; if (o.t === 'pine') { g.beginPath(); g.moveTo(x, gy - h); g.lineTo(x - w / 2, gy - h * .3); g.lineTo(x + w / 2, gy - h * .3); g.fill(); } else { g.beginPath(); g.ellipse(x, gy - h * .65, w / 2, h * .38, 0, 0, 7); g.fill(); PP.rect(x - w / 4, gy - h * .85, 4, 3, '#4aa04a'); } }
  else if (o.t === 'fence') { for (let k = -w / 2; k < w / 2; k += 4) PP.rect(x + k, gy - h, 2, h, '#f0f0f0'); PP.rect(x - w / 2, gy - h + 2, w, 1, '#f0f0f0'); }
  else if (o.t === 'swing') { PP.rect(x - w / 2, gy - h, 2, h, '#c84a3a'); PP.rect(x + w / 2 - 2, gy - h, 2, h, '#c84a3a'); PP.rect(x - w / 2, gy - h, w, 2, '#c84a3a'); PP.rect(x - 3, gy - h * .4, 6, 2, '#6a4a2a'); }
  else if (o.t === 'house') { const c = ['#e8d0a8', '#d8b0a0', '#c8d0d8', '#f0e0c0'][Math.floor(o.x) % 4]; PP.rect(x - w / 2, gy - h, w, h, c); PP.rect(x - w / 2 - 2, gy - h - 4, w + 4, 5, '#a84a3a'); for (let yy = gy - h + 6; yy < gy - 8; yy += 10) for (let xx = x - w / 2 + 4; xx < x + w / 2 - 6; xx += 10) PP.rect(xx, yy, 5, 6, '#5a8ac8'); }
  else if (o.t === 'mill') { PP.rect(x - 4, gy - h, 8, h, '#e8e0d0'); const a = PP.time * 2; for (let k = 0; k < 4; k++) { const aa = a + k * 1.57; g.strokeStyle = '#8a6a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, gy - h + 2); g.lineTo(x + Math.cos(aa) * 16, gy - h + 2 + Math.sin(aa) * 16); g.stroke(); } }
  else if (o.t === 'hay') { PP.rect(x - w / 2, gy - h, w, h, '#e8c85a'); PP.rect(x - w / 2, gy - h, w, 2, '#f8e08a'); }
  else if (o.t === 'light') { for (let k = 0; k < h; k += 8) PP.rect(x - w / 2 + k / 20, gy - k - 8, w - k / 10, 8, (k / 8) % 2 ? '#e84a3a' : '#ffffff'); PP.rect(x - 4, gy - h - 6, 8, 6, '#ffd23f'); }
  else if (o.t === 'boat') { PP.rect(x - w / 2, gy - h * .5, w, h * .5, '#8a5a3a'); PP.rect(x - 1, gy - h * 2, 2, h * 1.5, '#ddd'); PP.rect(x + 1, gy - h * 2, 8, 8, '#fff'); }
}
function hud() {
  PP.rect(0, 0, W, 14, 'rgba(0,0,0,.4)');
  PP.text(Math.floor(Math.max(0, pl.x)) + ' M', 6, 4, { c: '#fff' });
  PP.text('BEST ' + S.best + ' M', 60, 4, { c: '#ffd9a0' });
  PP.text('+' + Math.floor(earned), 150, 4, { c: '#ffd23f' });
  PP.text('HEIGHT ' + Math.max(0, Math.floor(pl.y)) + ' M', 190, 4, { c: '#cfe' });
  for (let i = 0; i < puffs; i++) PP.rect(286 + i * 6, 4, 4, 6, '#ffffff');
}
function aimUI() {
  PP.box(80, 22, 160, 30, 'rgba(0,0,0,.55)', '#000');
  PP.text(phase === 0 ? 'TAP TO SET THE ANGLE' : 'TAP TO SET THE POWER', 160, 27, { a: 'c', c: '#fff' });
  if (phase === 1) { PP.rect(100, 38, 120, 8, '#222'); PP.rect(101, 39, 118 * pow, 6, pow > .85 ? '#7aff8a' : pow > .5 ? '#ffd23f' : '#ff8a5a'); }
  const x = sx(0) + 2, y = sy(12) - 8; for (let k = 2; k < 9; k++) PP.rect(x + Math.cos(ang) * k * 4, y - Math.sin(ang) * k * 4, 2, 2, '#ffffff');
}
function endPanel() {
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  PP.box(70, 22, 180, 136, '#2a4a6a', '#000', '#4a7aa8');
  PP.text(Math.floor(flown) + ' METRES', 160, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  PP.text(flown >= S.best ? 'NEW BEST FLIGHT!' : 'BEST ' + S.best + ' M', 160, 50, { a: 'c', c: flown >= S.best ? '#ffd23f' : '#cfe' });
  PP.text('COINS +' + Math.floor(earned), 160, 62, { a: 'c', c: '#ffd23f' });
  newMs.forEach((m, i) => PP.text('MILESTONE ' + m + ' M  +' + m / 5, 160, 74 + i * 9, { a: 'c', c: '#7aff8a' }));
  if (PP.button('FLY AGAIN', 82, 118, 76, 16, { fill: '#3a8a4a' }) || PP.hit('Enter', 'Space')) toAim();
  if (PP.button('UPGRADES', 162, 118, 76, 16, { fill: '#8a6a3a' })) state = 'menu';
  PP.text('YOU HAVE ' + S.coins + ' COINS', 160, 142, { a: 'c', c: '#cfe' });
}
function toAim() { state = 'aim'; phase = 0; aimT = 0; pow = 0; pl = { x: 0, y: 12, vx: 0, vy: 0, a: 0, spin: 0 }; cam = { x: -30, y: 0 }; trail = []; ended = false; curZone = null; PP.vbuttons([]); }
function renderMenu() {
  PP.rect(0, 0, W, H, '#f4ecd8'); for (let y = 10; y < H; y += 10) PP.rect(0, y, W, 1, '#c8d8f0'); PP.rect(24, 0, 1, H, '#f0a0a0');
  PP.text('PAPER PLANE', 160, 6, { a: 'c', s: 2, c: '#3a5a8a' });
  g.save(); g.translate(258, 14 + Math.sin(PP.time * 2) * 3); g.scale(2, 2); plane(0, 0, .15); g.restore();
  PP.text(S.coins + ' COINS   BEST ' + S.best + ' M', 160, 24, { a: 'c', c: '#8a5a1a' });
  UPS.forEach(([k, n, d], i) => {
    const y = 36 + i * 22, l = S.up[k];
    PP.box(30, y, 260, 19, '#ffffff', '#8aa0c8');
    PP.text(n, 36, y + 3, { c: '#3a5a8a' }); PP.text(d, 36, y + 11, { c: '#8a9ab8' });
    for (let q = 0; q < 5; q++) PP.rect(150 + q * 11, y + 6, 9, 6, q < l ? '#3a8ae8' : '#d8e0f0');
    if (l < 5) { const c = cost(k, l); if (PP.button(c + '', 214, y + 2, 70, 15, { fill: S.coins >= c ? '#3a8a4a' : '#a0a8b0', disabled: S.coins < c }) && S.coins >= c) { S.coins -= c; S.up[k]++; save(); PP.sfx('power'); } }
    else PP.text('MAX', 249, y + 6, { a: 'c', c: '#3a8a4a' });
  });
  const got = MILES.filter(m => S.ms[m]).length; PP.text('MILESTONES ' + got + '/' + MILES.length, 92, 152, { a: 'c', c: '#3a5a8a' });
  for (let i = 0; i < MILES.length; i++) PP.rect(40 + i * 11, 162, 9, 6, S.ms[MILES[i]] ? '#ffd23f' : '#d8e0f0');
  if (PP.button('FLY!', 200, 150, 90, 22, { fill: '#e8603a' }) || PP.hit('Enter')) toAim();
}

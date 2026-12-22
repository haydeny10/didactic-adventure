/* Soapbox Racer - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#3a7a3a');
const g = PP.x, K = '#000';
let S = PP.load('soapbox-racer', { open: 1, best: {}, place: {}, coins: 0, up: { w: 0, s: 0, b: 0 }, col: 0 });
const save = () => PP.save('soapbox-racer', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const TH = [
  { n: 'VILLAGE HILL', grass: '#4a9a3a', g2: '#428a34', road: '#7a7a82', edge: '#e8e8e8', len: 4800, curve: .5, skill: .9, prop: 'house' },
  { n: 'FOREST LANE', grass: '#3a7a30', g2: '#346e2b', road: '#8a6a4a', edge: '#c8a070', len: 5400, curve: .7, skill: .94, prop: 'tree' },
  { n: 'SEASIDE ROAD', grass: '#e0c888', g2: '#d4bc7c', road: '#7a7a82', edge: '#ffffff', len: 5700, curve: .75, skill: .97, prop: 'palm' },
  { n: 'VINEYARD BENDS', grass: '#6a9a3a', g2: '#5e8c34', road: '#9a7a5a', edge: '#d8b888', len: 6300, curve: 1, skill: 1, prop: 'vine' },
  { n: 'ALPINE TWISTS', grass: '#e8f0f8', g2: '#d8e4f0', road: '#6a6a72', edge: '#ff5a5a', len: 6900, curve: 1.2, skill: 1.03, prop: 'pine' },
  { n: 'THE BIG DESCENT', grass: '#5a8a3a', g2: '#507e34', road: '#5a5a62', edge: '#ffd23f', len: 7800, curve: 1.3, skill: 1.06, prop: 'flag' }];
const SEG = 16, COLS = ['#e84a4a', '#3a8ae8', '#f2c03a', '#4ac85a', '#c85ae8', '#ff8a3a'];
const NAMES = ['YOU', 'PIP', 'ROSA', 'MILO'];
const UPN = [['WHEELS', 'w', 'GRIP AND STEERING'], ['SHELL', 's', 'LESS WIND DRAG'], ['BALLAST', 'b', 'FASTER DOWNHILL']];
const cost = l => [20, 45, 90][l];
let state = 'menu', L = 0, cy, cw, sl, obs, carts, me, cam, tm, cd, fin, finT, order, msgT = 0, skid = [], BOT = null, spect;

function gen(i) {
  const t = TH[i], r = rng(i * 733 + 11), n = Math.ceil(t.len / SEG) + 40;
  cy = new Float32Array(n); cw = new Float32Array(n); sl = new Float32Array(n);
  let y = 0, vy = 0, a = 0;
  for (let k = 0; k < n; k++) {
    if (k % 18 === 0) a = (r() - .5) * 2.2 * t.curve;
    vy += a * .18; vy *= .93; vy = Math.max(-2.4, Math.min(2.4, vy)); if (k < 20 || k > n - 40) vy *= .8;
    y += vy * SEG / 6; if (Math.abs(y) > 260) vy -= Math.sign(y) * .3;
    cy[k] = y; cw[k] = 72 - Math.min(18, Math.abs(vy) * 6) - i * 2;
    sl[k] = .68 + .3 * Math.sin(k / 23 + i) + .12 * Math.sin(k / 7.3);
  }
  // smooth
  for (let p = 0; p < 3; p++) for (let k = 1; k < n - 1; k++) cy[k] = (cy[k - 1] + cy[k] * 2 + cy[k + 1]) / 4;
  obs = [];
  for (let x = 400; x < t.len - 200; x += 90 + r() * 120) {
    const k = Math.floor(x / SEG), side = r() < .5 ? -1 : 1, kind = r();
    if (kind < .35) obs.push({ t: 'hay', x, y: cy[k] + side * (cw[k] / 2 - 6) });
    else if (kind < .55) obs.push({ t: 'cone', x, y: cy[k] + (r() - .5) * cw[k] * .7 });
    else if (kind < .72) obs.push({ t: 'puddle', x, y: cy[k] + (r() - .5) * cw[k] * .5 });
    else if (kind < .84 && i > 0) obs.push({ t: 'ramp', x, y: cy[k] + (r() - .5) * cw[k] * .4 });
    else obs.push({ t: 'boost', x, y: cy[k] + (r() - .5) * cw[k] * .5 });
  }
  spect = []; for (let q = 0; q < 26; q++) spect.push({ dx: (q % 13) * 8 - 50, side: q < 13 ? -1 : 1, c: COLS[q % 6], ph: r() * 6 });
}
function ki(x) { return Math.max(0, Math.min(cy.length - 2, Math.floor(x / SEG))); }
function centre(x) { const k = ki(x), u = x / SEG - k; return cy[k] * (1 - u) + cy[k + 1] * u; }
function width(x) { return cw[ki(x)]; }
function slopeAt(x) { return sl[ki(x)]; }
function start(i) {
  L = i; gen(i);
  carts = [0, 1, 2, 3].map(j => ({ x: 30 - (j >> 1) * 22, y: centre(30) + (j % 2 ? 12 : -12), h: 0, v: 0, vx: 0, vy: 0, z: 0, vz: 0, col: j === 0 ? COLS[S.col] : COLS[(S.col + j) % 6], ai: j > 0, lane: (j - 2) * 9, sk: TH[i].skill * (1 + (j - 2) * .025), name: NAMES[j], fin: 0, ft: 0, spin: 0, boost: 0, puddle: 0 }));
  me = carts[0]; cam = { x: 0, y: me.y - H / 2 }; tm = 0; cd = 3; fin = 0; finT = 0; order = []; skid = []; PP.parts.length = 0;
  state = 'race'; PP.vbuttons([{ k: 'VU', x: 4, y: H - 78, w: 40, h: 36, label: '^' }, { k: 'VD', x: 4, y: H - 40, w: 40, h: 36, label: 'v' }, { k: 'VT', x: W - 58, y: H - 44, w: 54, h: 40, label: 'TUCK' }]);
}
function stepCart(c, dt, up, dn, tuck, brake) {
  const air = c.z > 0, off = Math.abs(c.y - centre(c.x)) > width(c.x) / 2;
  const grip = (.9 + (c.ai ? 1 : S.up.w) * .12) * (c.puddle > 0 ? .25 : 1) * (off ? .7 : 1);
  const drag = (c.ai ? .0009 : .0011 - S.up.s * .00012) * (tuck ? .62 : 1);
  const push = 58 * (1 + (c.ai ? 1 : S.up.b) * .07) * (c.ai ? c.sk : 1);
  let a = push * slopeAt(c.x) - drag * c.v * c.v - 6;
  if (off && !air) a -= c.v * 1.6;
  if (brake) a -= 90;
  if (c.boost > 0) { a += 140; c.boost -= dt; }
  if (!air) c.v = Math.max(0, c.v + a * dt);
  const turn = (2.6 - Math.min(1.2, c.v / 120)) * grip * (tuck ? .55 : 1) * (air ? 0 : 1);
  if (c.spin > 0) { c.spin -= dt; c.h += dt * 12; }
  else { if (up) c.h -= turn * dt; if (dn) c.h += turn * dt; c.h = Math.max(-1.3, Math.min(1.3, c.h)); }
  const tx = Math.cos(c.h) * c.v, ty = Math.sin(c.h) * c.v, k = Math.min(1, dt * 6 * grip * (air ? 0 : 1));
  c.vx += (tx - c.vx) * k; c.vy += (ty - c.vy) * k;
  if (Math.abs(c.vx - tx) + Math.abs(c.vy - ty) > 40 && !air && !c.ai && Math.random() < .5) skid.push({ x: c.x, y: c.y, t: 1.2 });
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (air) { c.vz -= 260 * dt; c.z += c.vz * dt; if (c.z <= 0) { c.z = 0; c.vz = 0; if (!c.ai) { PP.sfx('hit'); PP.shake(2); } } }
  if (c.puddle > 0) c.puddle -= dt;
  // obstacles
  for (const o of obs) {
    if (Math.abs(o.x - c.x) > 14 || Math.abs(o.y - c.y) > 14 || air) continue;
    const d = Math.hypot(o.x - c.x, o.y - c.y);
    if (o.t === 'hay' && d < 11) { const nx = (c.x - o.x) / d, ny = (c.y - o.y) / d; c.x = o.x + nx * 11; c.y = o.y + ny * 11; c.v *= .55; c.vx = c.vx * .4 + nx * 20; c.vy = c.vy * .4 + ny * 30; if (!c.ai) { PP.sfx('hit'); PP.shake(3); PP.burst(o.x - cam.x, o.y - cam.y, 8, ['#e8c85a', '#c8a03a'], 40, .5, 40); } }
    if (o.t === 'cone' && d < 8 && !o.hit) { o.hit = 1; o.vx = c.vx * 1.2; o.vy = c.vy * 1.2 + (Math.random() - .5) * 60; c.v *= .85; if (!c.ai) PP.sfx('pop'); }
    if (o.t === 'puddle' && d < 10) { if (c.puddle <= 0 && !c.ai) PP.sfx('tick'); c.puddle = .6; }
    if (o.t === 'ramp' && d < 10 && c.v > 40) { c.vz = 60 + c.v * .35; c.z = .1; if (!c.ai) PP.sfx('jump'); }
    if (o.t === 'boost' && d < 10) { if (c.boost <= 0 && !c.ai) PP.sfx('power'); c.boost = .7; }
  }
}
function aiInput(c) {
  const look = c.x + 50 + c.v * .35, ty = centre(look) + c.lane * (width(look) / 70);
  let avoid = 0; for (const o of obs) if ((o.t === 'hay' || o.t === 'cone' || o.t === 'puddle') && o.x > c.x && o.x - c.x < 70 && Math.abs(o.y - ty) < 12) avoid = o.y > ty ? -14 : 14;
  const want = Math.atan2(ty + avoid - c.y, look - c.x), d = want - c.h;
  const curvy = Math.abs(centre(c.x + 120) - centre(c.x)) > 50;
  return { up: d < -.05, dn: d > .05, tuck: !curvy, brake: false };
}
PP.loop(update, render);
const MUS_G = PP.genSong('soapbox-racer', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'race') { PP.vbuttons([]); return; }
  dt = Math.min(dt, .05);
  for (const o of obs) if (o.vx) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= .96; o.vy *= .96; o.rot = (o.rot || 0) + dt * 8; }
  if (cd > 0) { const p = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== p) PP.sfx(cd <= 0 ? 'power' : 'tick'); camFollow(dt); return; }
  tm += dt;
  for (const c of carts) {
    if (c.fin) { c.v *= .97; c.x += c.v * dt; continue; }
    let inp;
    if (c.ai) inp = aiInput(c);
    else if (BOT) inp = BOT(c);
    else inp = { up: PP.down('ArrowUp', 'w', 'VU', 'ArrowLeft', 'a'), dn: PP.down('ArrowDown', 's', 'VD', 'ArrowRight', 'd'), tuck: PP.down(' ', 'VT', 'z'), brake: PP.down('x', 'Shift') };
    stepCart(c, dt, inp.up, inp.dn, inp.tuck, inp.brake);
    if (c.x >= TH[L].len) { c.fin = order.length + 1; c.ft = tm; order.push(c); if (!c.ai) finish(); }
  }
  // cart collisions
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = carts[i], b = carts[j]; if (a.z > 2 || b.z > 2) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 15 && d > 0) { const p = (15 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; const t = a.vy; a.vy = a.vy * .6 + b.vy * .4; b.vy = b.vy * .6 + t * .4; if (!a.ai || !b.ai) { if (Math.random() < .2) PP.sfx('tick'); } } }
  for (const s of skid) s.t -= dt; skid = skid.filter(s => s.t > 0).slice(-300);
  if (fin) finT += dt;
  camFollow(dt);
  if (PP.hit('KeyR')) start(L);
}
function camFollow(dt) { cam.x += (me.x - 100 + me.v * .25 - cam.x) * Math.min(1, dt * 6); const ty = (me.y + centre(me.x + 120)) / 2 - H / 2; cam.y += (ty - cam.y) * Math.min(1, dt * 3); }
function finish() {
  fin = me.fin; finT = 0; PP.sfx(fin === 1 ? 'win' : fin <= 3 ? 'coin' : 'lose');
  const prize = [40, 25, 15, 5][fin - 1]; me.prize = prize; S.coins += prize;
  const k = 'l' + L; if (!S.place[k] || fin < S.place[k]) S.place[k] = fin; if (!S.best[k] || tm < S.best[k]) S.best[k] = Math.round(tm * 10) / 10;
  if (fin <= 3) S.open = Math.max(S.open, Math.min(TH.length, L + 2)); save();
  if (fin === 1) PP.burst(W / 2, 60, 40, COLS, 120, 1.2, 80);
}
const ORD = ['1ST', '2ND', '3RD', '4TH'];
function place() { return 1 + carts.filter(c => c !== me && (c.fin ? (!me.fin || c.fin < me.fin) : !me.fin && c.x > me.x)).length; }

function render() {
  if (state === 'menu') return renderMenu();
  if (state === 'garage') return renderGarage();
  const t = TH[L];
  PP.rect(0, 0, W, H, t.grass);
  // grass stripes
  for (let x = -((cam.x * 1) % 32); x < W; x += 32) PP.rect(x, 0, 16, H, t.g2);
  const k0 = ki(cam.x) - 1, k1 = k0 + Math.ceil(W / SEG) + 3;
  // road
  for (let k = k0; k <= k1; k++) {
    const x = k * SEG - cam.x, y0 = cy[k] - cam.y, y1 = cy[k + 1] - cam.y, w0 = cw[k] / 2, w1 = cw[k + 1] / 2;
    g.fillStyle = t.edge; g.beginPath(); g.moveTo(x, y0 - w0 - 3); g.lineTo(x + SEG + .5, y1 - w1 - 3); g.lineTo(x + SEG + .5, y1 + w1 + 3); g.lineTo(x, y0 + w0 + 3); g.fill();
    if (k % 2) { g.fillStyle = '#d84a3a'; g.beginPath(); g.moveTo(x, y0 - w0 - 3); g.lineTo(x + SEG + .5, y1 - w1 - 3); g.lineTo(x + SEG + .5, y1 - w1); g.lineTo(x, y0 - w0); g.fill(); g.beginPath(); g.moveTo(x, y0 + w0); g.lineTo(x + SEG + .5, y1 + w1); g.lineTo(x + SEG + .5, y1 + w1 + 3); g.lineTo(x, y0 + w0 + 3); g.fill(); }
    g.fillStyle = t.road; g.beginPath(); g.moveTo(x, y0 - w0); g.lineTo(x + SEG + .5, y1 - w1); g.lineTo(x + SEG + .5, y1 + w1); g.lineTo(x, y0 + w0); g.fill();
    // slope shading: steeper = darker chevrons
    if (k % 3 === 0 && sl[k] > .8) { PP.rect(x + 4, y0 - 1, 6, 1, 'rgba(255,255,255,.25)'); PP.rect(x + 6, y0 - 3, 2, 1, 'rgba(255,255,255,.25)'); PP.rect(x + 6, y0 + 1, 2, 1, 'rgba(255,255,255,.25)'); }
    if (k % 4 === 0) PP.rect(x, (y0 + y1) / 2, 8, 1, 'rgba(255,255,255,.35)');
  }
  // start/finish lines
  for (const fx of [40, t.len]) { const x = fx - cam.x; if (x < -20 || x > W + 20) continue; const c = centre(fx) - cam.y, w = width(fx) / 2; for (let yy = -w; yy < w; yy += 4) for (let q = 0; q < 2; q++) PP.rect(x + q * 4, c + yy, 4, 4, ((yy / 4 | 0) + q) % 2 ? '#111' : '#fff'); }
  // finish banner + spectators
  { const fx = t.len - cam.x; if (fx > -60 && fx < W + 60) { const c = centre(t.len) - cam.y, w = width(t.len) / 2; for (const s of spect) { const sx = fx + s.dx, sy = c + s.side * (w + 12 + (s.dx % 3) * 2) + Math.sin(PP.time * 8 + s.ph) * (fin ? 1.5 : .5); PP.rect(sx, sy - 4, 4, 6, s.c); PP.rect(sx, sy - 7, 4, 3, '#f2c7a1'); } } }
  // props
  for (let k = k0 - (k0 % 2) - 2; k <= k1; k += 2) { for (let q = 0; q < 3; q++) { const h = ((k * 7 + q * 131) * 2654435761 >>> 0) % 1000; for (const side of [-1, 1]) { const x = k * SEG - cam.x + (h % 16), d = cw[k] / 2 + 16 + q * 34 + (h % 20), y = cy[k] - cam.y + side * d; if (y < -20 || y > H + 20) continue; if ((h >> 3) % 3 === 0) prop(t.prop, x, y, h % 100); else if ((h >> 3) % 3 === 1) { PP.rect(x, y, 1, 2, t.g2); PP.rect(x + 2, y - 1, 1, 3, t.g2); PP.rect(x + 4, y, 1, 2, t.g2); if (h % 5 === 0) PP.rect(x + 2, y - 2, 1, 1, ['#ff8ab0', '#ffe05a', '#ffffff'][h % 3]); } } } }
  for (const s of skid) PP.rect(s.x - cam.x - 1, s.y - cam.y, 2, 2, `rgba(30,30,30,${s.t * .3})`);
  for (const o of obs) { const x = o.x - cam.x, y = o.y - cam.y; if (x < -20 || x > W + 20) continue; drawObs(o, x, y); }
  const sorted = carts.slice().sort((a, b) => a.y - b.y);
  for (const c of sorted) drawCart(c);
  PP.drawParts();
  hud();
  if (cd > 0) PP.text(String(Math.ceil(cd)), W / 2, 60, { a: 'c', s: 4, c: '#fff', sh: K });
  else if (tm < .8) PP.text('GO!', W / 2, 60, { a: 'c', s: 4, c: '#ffd23f', sh: K });
  if (fin) endPanel(); else PP.drawV();
}
function prop(p, x, y, h) {
  if (p === 'house') { PP.rect(x - 8, y - 6, 16, 12, ['#e8d8b8', '#d8b8a8', '#f0e8d0'][h % 3]); PP.rect(x - 10, y - 10, 20, 5, ['#b84a3a', '#5a6a8a', '#8a5a3a'][h % 3]); PP.rect(x - 2, y + 1, 4, 5, '#6a4a2a'); }
  else if (p === 'tree' || p === 'pine') { const c = p === 'pine' ? '#2a5a3a' : '#2e6a2a'; PP.rect(x - 1, y, 3, 5, '#6a4a2a'); g.fillStyle = c; g.beginPath(); g.arc(x, y - 3, 7, 0, 7); g.fill(); PP.rect(x - 3, y - 7, 3, 2, p === 'pine' ? '#fff' : '#3e8a3a'); }
  else if (p === 'palm') { PP.rect(x, y - 6, 2, 10, '#8a6a3a'); PP.rect(x - 6, y - 8, 14, 2, '#3a9a3a'); PP.rect(x - 4, y - 10, 10, 2, '#4aaa4a'); }
  else if (p === 'vine') { for (let q = 0; q < 4; q++) PP.rect(x - 10, y - 6 + q * 4, 22, 2, q % 2 ? '#3a6a2a' : '#4a7a30'); PP.rect(x - 6 + h % 8, y - 4, 2, 2, '#7a3a8a'); }
  else if (p === 'flag') { PP.rect(x, y - 10, 1, 12, '#ddd'); PP.rect(x + 1, y - 10, 6, 4, COLS[h % 6]); }
}
function drawObs(o, x, y) {
  if (o.t === 'hay') { PP.rect(x - 7, y - 5, 14, 10, '#c8a03a'); PP.rect(x - 7, y - 5, 14, 2, '#e8c85a'); PP.rect(x - 7, y - 1, 14, 1, '#a8802a'); }
  else if (o.t === 'cone') { g.save(); g.translate(x, y); g.rotate(o.rot || 0); PP.rect(-3, -3, 6, 6, '#ff7a2a'); PP.rect(-1, -1, 2, 2, '#fff'); g.restore(); }
  else if (o.t === 'puddle') { g.fillStyle = '#5a9ad8'; g.beginPath(); g.ellipse(x, y, 10, 6, 0, 0, 7); g.fill(); PP.rect(x - 4, y - 3, 4, 1, '#bfe0ff'); }
  else if (o.t === 'ramp') { PP.rect(x - 6, y - 8, 12, 16, '#a8783a'); for (let q = 0; q < 4; q++) PP.rect(x - 6 + q * 3, y - 8, 1, 16, '#8a5a2a'); PP.rect(x + 5, y - 8, 1, 16, '#ffd23f'); }
  else if (o.t === 'boost') { const f = Math.sin(PP.time * 10) > 0; for (let q = 0; q < 2; q++) { PP.rect(x - 6 + q * 6, y - 4, 2, 2, f ? '#ffd23f' : '#ff8a3a'); PP.rect(x - 4 + q * 6, y - 2, 2, 4, f ? '#ffd23f' : '#ff8a3a'); PP.rect(x - 6 + q * 6, y + 2, 2, 2, f ? '#ffd23f' : '#ff8a3a'); } }
}
const cartCache = {};
function cartSpr(col) {
  if (cartCache[col]) return cartCache[col];
  return cartCache[col] = PP.sprite([
    '.kk......kk.',
    '.kk......kk.',
    'cccccccccc..',
    'cwccssscccc.',
    'cccshhhsccccy',
    'cccshhhsccccy',
    'cwccssscccc.',
    'cccccccccc..',
    '.kk......kk.',
    '.kk......kk.'], { k: '#1e1e1e', c: col, w: '#ffffff', s: '#3a2a1a', h: col === '#f2c03a' ? '#e84a4a' : '#f2c03a', y: '#fff3a0' }, 1);
}
function drawCart(c) {
  const x = c.x - cam.x, y = c.y - cam.y;
  if (x < -20 || x > W + 20) return;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 1, y + 3, 10, 7, 0, 0, 7); g.fill();
  g.save(); g.translate(Math.round(x), Math.round(y - c.z * .6)); g.rotate(c.h); const sc = 1.5 + c.z / 60; g.scale(sc, sc); g.drawImage(cartSpr(c.col), -6, -5); g.restore();
  if (c.boost > 0) PP.rect(x - 10 - Math.random() * 4, y - 1, 3, 2, '#ffd23f');
  if (c.ai && !fin) PP.text(c.name, x, y - 14 - c.z * .6, { a: 'c', c: '#fff', sh: K });
  if (!c.ai) PP.rect(x - 1, y - 12 - c.z * .6, 3, 2, '#ffd23f');
}
function hud() {
  PP.rect(0, 0, W, 14, 'rgba(0,0,0,.5)');
  PP.text(ORD[(me.fin || place()) - 1], 6, 3, { s: 1.5, c: '#ffd23f', sh: K });
  PP.text(PP.fmtTime(tm), 60, 4, { c: '#fff' });
  const kmh = Math.round(me.v * .6); PP.text(kmh + ' KM/H', 100, 4, { c: me.boost > 0 ? '#ffd23f' : '#cfe' });
  const pr = (x) => 170 + Math.max(0, Math.min(1, x / TH[L].len)) * 110;
  PP.rect(170, 7, 112, 1, '#ccc'); PP.rect(282, 4, 2, 7, '#fff');
  for (const c of carts) PP.rect(pr(c.x) - 1, 5, 3, 4, c.col);
  if (!fin && PP.button('II', W - 20, 1, 18, 12, { fill: '#445' })) state = 'menu';
}
function endPanel() {
  if (finT < .6) return;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  PP.box(70, 26, 180, 150, '#2a3a5a', '#000', '#4a5a8a');
  PP.text(fin === 1 ? 'YOU WIN!' : 'FINISHED ' + ORD[fin - 1], 160, 34, { a: 'c', s: 2, c: fin === 1 ? '#ffd23f' : '#fff', sh: K });
  const rows = carts.slice().sort((a, b) => (a.fin || 9) - (b.fin || 9) || b.x - a.x);
  rows.forEach((c, i) => { PP.rect(96, 58 + i * 12, 8, 8, c.col); PP.text(ORD[i] + '  ' + c.name, 110, 58 + i * 12, { c: c === me ? '#ffd23f' : '#fff' }); PP.text(c.fin ? PP.fmtTime(c.ft) : '--', 224, 58 + i * 12, { a: 'r', c: '#cde' }); });
  PP.text('PRIZE +' + me.prize + ' COINS', 160, 110, { a: 'c', c: '#ffd23f' });
  if (fin > 3) PP.text('FINISH TOP 3 TO UNLOCK THE NEXT HILL', 160, 120, { a: 'c', c: '#ff9a8a' });
  const nx = fin <= 3 && L < TH.length - 1;
  if (nx && PP.button('NEXT HILL', 82, 130, 76, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RACE AGAIN', nx ? 162 : 82, 130, nx ? 76 : 156, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('GARAGE', 82, 152, 76, 16, { fill: '#3a5a8a' })) state = 'garage';
  if (PP.button('HILLS', 162, 152, 76, 16, { fill: '#5a3a5a' })) state = 'menu';
}
function renderMenu() {
  PP.rect(0, 0, W, H, '#5aaa4a'); for (let x = 0; x < W; x += 32) PP.rect(x, 0, 16, H, '#52a044');
  g.fillStyle = '#7a7a82'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= W; x += 10) g.lineTo(x, 160 + Math.sin(x / 40 + PP.time) * 10); g.lineTo(W, 200); g.lineTo(0, 200); g.fill();
  PP.text('SOAPBOX RACER', W / 2, 8, { a: 'c', s: 2, c: '#fff', sh: '#a03a2a' });
  PP.text(S.coins + ' COINS', W / 2, 26, { a: 'c', c: '#ffd23f', sh: K });
  TH.forEach((t, i) => {
    const x = 14 + (i % 3) * 100, y = 40 + Math.floor(i / 3) * 52, op = i < S.open, p = S.place['l' + i];
    PP.box(x, y, 92, 44, op ? t.grass : '#3a4a3a', '#000', op ? '#fff8' : null);
    if (op) { PP.rect(x + 4, y + 22, 84, 8, t.road); PP.rect(x + 4, y + 21, 84, 1, t.edge); PP.rect(x + 4, y + 30, 84, 1, t.edge);
      PP.text((i + 1) + '. ' + t.n, x + 46, y + 6, { a: 'c', c: '#fff', sh: K });
      PP.text(p ? 'BEST ' + ORD[p - 1] : 'NOT RACED', x + 46, y + 34, { a: 'c', c: p === 1 ? '#ffd23f' : '#fff', sh: K });
      if (PP.tapped(x, y, 92, 44)) { PP.sfx('click'); start(i); }
    } else PP.text('LOCKED', x + 46, y + 18, { a: 'c', c: '#9a9' });
  });
  if (PP.button('GARAGE', 120, 150, 80, 18, { fill: '#3a5a8a' })) state = 'garage';
}
function renderGarage() {
  PP.rect(0, 0, W, H, '#4a3a2e'); for (let y = 0; y < 120; y += 10) PP.rect(0, y, W, 1, '#3e3026'); PP.rect(0, 120, W, 80, '#5a5a5e');
  PP.text('GARAGE', W / 2, 6, { a: 'c', s: 2, c: '#fff', sh: K });
  PP.text(S.coins + ' COINS', W / 2, 22, { a: 'c', c: '#ffd23f', sh: K });
  g.save(); g.translate(160, 50); g.scale(4, 4); g.drawImage(cartSpr(COLS[S.col]), -6, -5); g.restore();
  COLS.forEach((c, i) => { const x = 112 + i * 16; PP.box(x, 74, 14, 10, c, S.col === i ? '#fff' : '#000'); if (PP.tapped(x, 74, 14, 10)) { S.col = i; save(); PP.sfx('click'); } });
  UPN.forEach(([nm, k, d], i) => {
    const x = 14 + i * 100, y = 92, lv = S.up[k];
    PP.box(x, y, 92, 70, '#2a3a5a', '#000', '#4a5a8a');
    PP.text(nm, x + 46, y + 6, { a: 'c', c: '#fff' }); PP.wrap(d, 86).forEach((s, q) => PP.text(s, x + 46, y + 16 + q * 8, { a: 'c', c: '#9ab' }));
    for (let q = 0; q < 3; q++) PP.rect(x + 22 + q * 17, y + 32, 14, 6, q < lv ? '#ffd23f' : '#3a4a6a');
    if (lv < 3) { const c = cost(lv); if (PP.button('BUY ' + c, x + 10, y + 48, 72, 16, { fill: S.coins >= c ? '#3a8a4a' : '#444', disabled: S.coins < c }) && S.coins >= c) { S.coins -= c; S.up[k]++; save(); PP.sfx('power'); } }
    else PP.text('MAXED', x + 46, y + 52, { a: 'c', c: '#ffd23f' });
  });
  if (PP.button('BACK', 130, 172, 60, 16, { fill: '#5a3a5a' })) state = 'menu';
}

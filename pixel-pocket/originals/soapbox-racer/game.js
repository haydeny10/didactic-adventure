/* Soapbox Racer - an original Pixel Pocket game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a7a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
  const t = TH[L]; ART.pace();
  ART.tile(grassA(L), 0, 0, W, H, cam.x, cam.y);
  const k0 = ki(cam.x) - 1, k1 = k0 + Math.ceil(W / SEG) + 3;
  // road
  for (let k = k0; k <= k1; k++) {
    const x = k * SEG - cam.x, y0 = cy[k] - cam.y, y1 = cy[k + 1] - cam.y, w0 = cw[k] / 2, w1 = cw[k + 1] / 2;
    g.fillStyle = t.edge; g.beginPath(); g.moveTo(x, y0 - w0 - 3); g.lineTo(x + SEG + .5, y1 - w1 - 3); g.lineTo(x + SEG + .5, y1 + w1 + 3); g.lineTo(x, y0 + w0 + 3); g.fill();
    if (k % 2) { g.fillStyle = '#d84a3a'; g.beginPath(); g.moveTo(x, y0 - w0 - 3); g.lineTo(x + SEG + .5, y1 - w1 - 3); g.lineTo(x + SEG + .5, y1 - w1); g.lineTo(x, y0 - w0); g.fill(); g.beginPath(); g.moveTo(x, y0 + w0); g.lineTo(x + SEG + .5, y1 + w1); g.lineTo(x + SEG + .5, y1 + w1 + 3); g.lineTo(x, y0 + w0 + 3); g.fill(); }
    g.fillStyle = t.road; g.beginPath(); g.moveTo(x, y0 - w0); g.lineTo(x + SEG + .5, y1 - w1); g.lineTo(x + SEG + .5, y1 + w1); g.lineTo(x, y0 + w0); g.fill();
    // slope shading: steeper = darker chevrons
    if (k % 3 === 0 && sl[k] > .8) { PP.rect(x + 4, y0 - 1, 6, 1, 'rgba(255,255,255,.25)'); PP.rect(x + 6, y0 - 3, 2, 1, 'rgba(255,255,255,.25)'); PP.rect(x + 6, y0 + 1, 2, 1, 'rgba(255,255,255,.25)'); }
    if (k % 4 === 0) PP.rect(x, (y0 + y1) / 2 - .6, 8, 1.4, 'rgba(255,255,255,.55)'); { const q = (k * 7919) % 97; PP.rect(x + q % 13, y0 - w0 + q % (w0 * 2 - 6 | 0), 3, 1, 'rgba(0,0,0,.16)'); PP.rect(x + (q * 3) % 13, y0 - w0 + (q * 5) % (w0 * 2 - 6 | 0), 2, 1, 'rgba(255,255,255,.2)'); PP.rect(x, y0 - w0, SEG + .5, 1.4, 'rgba(0,0,0,.22)'); }
  }
  // start/finish lines
  for (const fx of [40, t.len]) { const x = fx - cam.x; if (x < -20 || x > W + 20) continue; const c = centre(fx) - cam.y, w = width(fx) / 2; for (let yy = -w; yy < w; yy += 4) for (let q = 0; q < 2; q++) PP.rect(x + q * 4, c + yy, 4, 4, ((yy / 4 | 0) + q) % 2 ? K : '#fff'); }
  // finish banner + spectators
  { const fx = t.len - cam.x; if (fx > -60 && fx < W + 60) { const c = centre(t.len) - cam.y, w = width(t.len) / 2; for (const s of spect) { const sx = fx + s.dx, sy = c + s.side * (w + 12 + (s.dx % 3) * 2) + Math.sin(PP.time * 8 + s.ph) * (fin ? 1.5 : .5); ART.kid({ c: s.c, t: ['short', 'cap', 'pony', 'curly', 'beanie'][Math.floor(s.ph * 5) % 5], h: ['#5a3420', '#e8a840', '#2a2030'][Math.floor(s.ph * 7) % 3] }, fin ? 2 : 0, sx, sy + 4, .62); } } }
  // props
  for (let k = k0 - (k0 % 2) - 2; k <= k1; k += 2) { for (let q = 0; q < 3; q++) { const h = ((k * 7 + q * 131) * 2654435761 >>> 0) % 1000; for (const side of [-1, 1]) { const x = k * SEG - cam.x + (h % 16), d = cw[k] / 2 + 16 + q * 34 + (h % 20), y = cy[k] - cam.y + side * d; if (y < -20 || y > H + 20) continue; if ((h >> 3) % 3 === 0) prop(t.prop, x, y, h % 100); else if ((h >> 3) % 3 === 1) { ART.put(h % 5 < 2 ? flowA[h % 3] : tuftA, x, y, .33); } } } }
  for (const s of skid) PP.rect(s.x - cam.x - 1, s.y - cam.y, 3, 2, `rgba(30,30,30,${s.t * .3})`);
  for (const o of obs) { const x = o.x - cam.x, y = o.y - cam.y; if (x < -20 || x > W + 20) continue; drawObs(o, x, y); }
  const sorted = carts.slice().sort((a, b) => a.y - b.y);
  for (const c of sorted) drawCart(c);
  PP.drawParts();
  hud();
  if (cd > 0) PP.text(String(Math.ceil(cd)), W / 2, 60, { a: 'c', s: 4, c: '#fff', sh: K });
  else if (tm < .8) PP.text('GO!', W / 2, 60, { a: 'c', s: 4, c: '#ffd23f', sh: K });
  if (fin) endPanel(); else PP.drawV();
}
const grassA = i => art('sbg' + i, 192, 192, c => { const f = ['#6ac04a', '#4aa048', '#f4dc98', '#8ac04a', '#f0f6ff', '#6ab84a'][i], l = mx(f, 1), d = mx(f, 0), r = ART.rnd(i + 3); Q(c, 0, 0, 192, 192, f); Q(c, 0, 0, 96, 192, d); c.globalAlpha = .5; Q(c, 0, 0, 96, 192, f); c.globalAlpha = 1; for (let k = 0; k < 90; k++) { const x = r() * 186, y = r() * 186; if (i === 2 || i === 4) Q(c, x, y, 3 + r() * 6, 2, k % 2 ? l : d); else { Q(c, x, y, 2, 5, k % 2 ? l : d); Q(c, x + 3, y + 2, 2, 3, k % 2 ? l : d); } } });
function mx(h, up) { const n = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return '#' + n.map(v => Math.round(up ? v + (255 - v) * .35 : v * .84).toString(16).padStart(2, '0')).join(''); }
const tuftA = art('sbt', 27, 24, c => { [[4, 10], [10, 3], [16, 5], [22, 11]].forEach(([x, y]) => { line(c, 13, 22, x, y, '#1e5a34', 4); line(c, 13, 21, x, y + 1, '#7ad05a', 2); }); }), flowA = ['#ff8ab8', '#ffe05a', '#ffffff'].map((f, i) => art('sbf' + i, 24, 30, c => { line(c, 12, 14, 12, 28, '#2e7a3a', 3); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 5, 5, K)); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 3, 3, f)); el(c, 12, 11, 3, 3, '#ff9a2a'); }));
const houseA = [['#fff0d0', '#f0483e'], ['#ffd8c0', '#4a6ad0'], ['#f4f0ff', '#b86a3a']].map(([a, b], i) => art('sbh' + i, 96, 90, c => { Q(c, 12, 38, 72, 50, K); Q(c, 15, 40, 66, 45, a); Q(c, 15, 40, 66, 5, 'rgba(60,20,60,.25)'); Q(c, 66, 12, 12, 22, K); Q(c, 68, 14, 8, 20, '#c86a5a'); tri(c, [[2, 44], [22, 12], [74, 12], [94, 44]], K); tri(c, [[7, 41], [24, 15], [72, 15], [89, 41]], b); for (let y = 21; y < 40; y += 8) Q(c, 24 - (y - 15) * .6, y, 48 + (y - 15) * 1.2, 2, 'rgba(30,10,50,.25)'); Q(c, 41, 58, 16, 28, K); Q(c, 43, 60, 12, 25, '#8a5a3a'); Q(c, 51, 72, 2, 3, '#ffd23f'); [21, 63].forEach(x => { Q(c, x, 54, 14, 15, K); Q(c, x + 2, 56, 10, 11, '#8ae0ff'); Q(c, x + 2, 56, 4, 4, '#ffffff'); }); }));
const vineA = art('sbv', 84, 48, c => { for (let k = 0; k < 2; k++) { const y = 12 + k * 22; Q(c, 4, y + 6, 76, 3, '#8a5a34'); for (let i = 0; i < 6; i++) oe(c, 9 + i * 13, y, 7, 7, i % 2 ? '#4a9a3a' : '#6ac04a', '#1e4a28'); for (let i = 0; i < 4; i++) { oe(c, 16 + i * 17, y + 8, 3, 4, '#a04ac8'); el(c, 15 + i * 17, y + 6, 1, 1, '#f0c0ff'); } } });
const poleA = COLS.map((f, i) => art('sbp' + i, 48, 66, c => { Q(c, 6, 4, 6, 60, K); Q(c, 8, 6, 2, 56, '#ffffff'); tri(c, [[11, 6], [46, 17], [11, 29]], K); tri(c, [[12, 9], [40, 17], [12, 26]], f); }));
function prop(p, x, y, h) { if (p === 'house') ART.base(houseA[h % 3], x, y + 8, .33); else if (p === 'vine') ART.put(vineA, x, y, .33); else if (p === 'flag') ART.base(poleA[h % 6], x, y + 2, .33); else ART.stand(p === 'pine' ? 'fir' : p, x, y + 6, .48 + (h % 4) * .06); }
const hayA = art('sbhay', 48, 39, c => { Q(c, 1, 3, 46, 34, K); Q(c, 4, 6, 40, 28, '#f0c04a'); Q(c, 4, 6, 40, 8, '#ffe48a'); const r = ART.rnd(3); for (let k = 0; k < 22; k++) Q(c, 5 + r() * 32, 8 + r() * 24, 6, 2, k % 2 ? '#c8902a' : '#fff0a8'); Q(c, 13, 5, 3, 30, '#f0483e'); Q(c, 32, 5, 3, 30, '#f0483e'); }), coneA = art('sbcone', 30, 33, c => { Q(c, 1, 25, 28, 7, K); Q(c, 3, 26, 24, 4, '#ff8a3a'); tri(c, [[15, 0], [26, 27], [4, 27]], K); tri(c, [[15, 4], [23, 26], [7, 26]], '#ff7a2a'); Q(c, 10, 14, 10, 5, '#ffffff'); }), pudA = art('sbpud', 66, 42, c => { el(c, 33, 21, 31, 18, '#3a6ab0'); el(c, 33, 20, 29, 16, '#5ab4f0'); el(c, 24, 14, 12, 4, '#c4ecff'); el(c, 44, 27, 6, 2, '#c4ecff'); }), rampA = art('sbramp', 48, 54, c => { Q(c, 2, 2, 44, 50, K); Q(c, 5, 5, 38, 44, '#d88a4a'); for (let q = 0; q < 5; q++) { Q(c, 5 + q * 8, 5, 2, 44, '#a05a2a'); } Q(c, 5, 5, 38, 3, '#ffc088'); Q(c, 38, 5, 5, 44, '#ffd23f'); tri(c, [[14, 18], [30, 27], [14, 36]], '#ffffff'); });
const boostA = [0, 1].map(f => art('sbbo' + f, 60, 42, c => { Q(c, 0, 2, 60, 38, K); Q(c, 3, 5, 54, 32, '#4a3a8a'); for (let q = 0; q < 3; q++) { const x = 6 + q * 17, col = (q + f) % 2 ? '#ffd23f' : '#ff9a3a'; tri(c, [[x, 8], [x + 7, 8], [x + 17, 21], [x + 7, 34], [x, 34], [x + 9, 21]], col); } }));
function drawObs(o, x, y) { if (o.t === 'hay') { ART.shade(x + 1, y + 5, 8, 3); ART.put(hayA, x, y - 1, .34); } else if (o.t === 'cone') { ART.shade(x, y + 4, 5, 2); ART.put(coneA, x, y - 1, .34, { rot: o.rot || 0 }); } else if (o.t === 'puddle') ART.put(pudA, x, y, .33); else if (o.t === 'ramp') { ART.shade(x + 2, y + 2, 9, 9); ART.put(rampA, x, y, .33); } else ART.put(boostA[Math.floor(PP.time * 8) % 2], x, y, .32); }
const cartSpr = (col, me9) => art('sbc' + col + !!me9, 84, 66, c => { const l = mx(col, 1), d = mx(col, 0), hc = me9 ? '#ffffff' : col === '#f2c03a' ? '#e84a4a' : '#f2c03a'; [[12, 4], [12, 50], [56, 4], [56, 50]].forEach(([x, y]) => { Q(c, x, y, 17, 12, K); Q(c, x + 3, y + 3, 11, 6, '#7a7a96'); Q(c, x + 6, y + 4, 4, 4, '#ffe27a'); }); Q(c, 18, 8, 4, 50, K); Q(c, 62, 8, 4, 50, K);
  tri(c, [[4, 16], [58, 13], [80, 25], [80, 41], [58, 53], [4, 50]], K); tri(c, [[7, 19], [57, 16], [77, 27], [77, 39], [57, 50], [7, 47]], col); tri(c, [[7, 19], [57, 16], [66, 21], [7, 24]], l); tri(c, [[7, 43], [66, 45], [57, 50], [7, 47]], d); Q(c, 8, 30, 68, 6, '#ffffff'); el(c, 34, 33, 17, 13, K); el(c, 34, 33, 14, 10, '#5a3a2a'); el(c, 34, 33, 11, 11, K); el(c, 34, 33, 9, 9, hc); el(c, 30, 28, 4, 3, '#ffffff'); Q(c, 40, 27, 4, 12, K); line(c, 50, 25, 50, 41, K, 4); el(c, 75, 33, 4, 5, '#fff3a0'); });
function drawCart(c) { const x = c.x - cam.x, y = c.y - cam.y; if (x < -20 || x > W + 20) return; ART.shade(x + 1 + c.z * .2, y + 4, 13, 8, .3); const sc = 1 + c.z / 90; if (c.boost > 0) for (let k = 0; k < 3; k++) ART.puff(x - Math.cos(c.h) * (13 + k * 4 + Math.random() * 3), y - c.z * .6 - Math.sin(c.h) * (13 + k * 4), 3.4 - k, k ? '#ff8a3a' : '#ffe27a');
  ART.put(cartSpr(c.col, !c.ai), x, y - c.z * .6, .33 * sc, { rot: c.h }); if (c.ai && !fin) PP.text(c.name, x, y - 19 - c.z * .6, { a: 'c', c: '#fff', sh: K }); if (!c.ai) ART.here(x, y - 13 - c.z * .6, PP.time); }
function hud() {
  ART.hud(14);
  PP.text(ORD[(me.fin || place()) - 1], 6, 3, { s: 1.5, c: '#ffd23f', sh: K });
  PP.text(PP.fmtTime(tm), 60, 4, { c: '#fff' });
  const kmh = Math.round(me.v * .6); PP.text(kmh + ' KM/H', 100, 4, { c: me.boost > 0 ? '#ffd23f' : '#cfe' });
  const pr = (x) => 170 + Math.max(0, Math.min(1, x / TH[L].len)) * 110;
  PP.rect(169, 5, 114, 4, K); PP.rect(170, 6, 112, 2, '#7a8ad8'); for (let k = 0; k < 6; k++) PP.rect(282 + k % 2 * 2, 3 + (k >> 1) * 3, 2, 3, k % 3 % 2 ? K : '#fff');
  for (const c of carts) { ART.puff(pr(c.x), 7, 3.6, K); ART.puff(pr(c.x), 7, 2.6, c.col); }
  if (!fin && PP.button('II', W - 20, 1, 18, 12, { fill: '#c4cce8' })) state = 'menu';
}
function endPanel() {
  if (finT < .6) return;
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)');
  PP.box(70, 26, 180, 150, '#24285c', K, '#7a8ad8');
  PP.rect(71, 27, 178, 24, fin <= 3 ? '#8ae06a' : '#ffb0a0'); PP.text(fin === 1 ? 'YOU WIN!' : 'FINISHED ' + ORD[fin - 1], 160, 32, { a: 'c', s: fin === 1 ? 2 : 1.5, c: K });
  const rows = carts.slice().sort((a, b) => (a.fin || 9) - (b.fin || 9) || b.x - a.x);
  rows.forEach((c, i) => { PP.rect(95, 57 + i * 12, 10, 10, K); PP.rect(96, 58 + i * 12, 8, 8, c.col); PP.text(ORD[i] + '  ' + c.name, 110, 58 + i * 12, { c: c === me ? '#ffd23f' : '#fff' }); PP.text(c.fin ? PP.fmtTime(c.ft) : '--', 224, 58 + i * 12, { a: 'r', c: '#cde' }); });
  PP.text('PRIZE +' + me.prize + ' COINS', 160, 110, { a: 'c', c: '#ffd23f' });
  if (fin > 3) PP.text('GET IN THE TOP 3 TO GO ON', 160, 120, { a: 'c', c: '#ff9a8a' });
  const nx = fin <= 3 && L < TH.length - 1;
  if (nx && PP.button('NEXT HILL', 82, 130, 76, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RACE AGAIN', nx ? 162 : 82, 130, nx ? 76 : 156, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('GARAGE', 82, 152, 76, 16, { fill: '#8ad4ff' })) state = 'garage';
  if (PP.button('HILLS', 162, 152, 76, 16, { fill: '#c8a4ff' })) state = 'menu';
}
function renderMenu() {
  ART.pace(); ART.tile(grassA(0), 0, 0, W, H, PP.time * 30, 0); for (let i = 0; i < 9; i++) ART.stand(i % 3 ? 'tree' : 'bush', ((i * 61 - PP.time * 30) % 420 + 420) % 420 - 40, 178 - (i % 2) * 6, .7); g.fillStyle = '#ffffff'; g.fillRect(0, 172, W, 28); PP.rect(0, 174, W, 30, '#7a7a92'); for (let k = -1; k < 12; k++) { PP.rect(k * 32 - PP.time * 60 % 32, 186, 14, 1.6, '#e8e8f4'); PP.rect(k * 32 - PP.time * 60 % 32, 171, 16, 3, '#f0483e'); }
  [0, 1, 2, 3].forEach(i => ART.put(cartSpr(COLS[i], !i), 50 + i * 76 + Math.sin(PP.time * 1.4 + i * 2) * 12, 182 + (i % 2) * 9, .36, { rot: Math.sin(PP.time * 3 + i) * .08 })); ART.title(['SOAPBOX RACER'], 7, ['#ffd23f'], PP.time, 2.4);
  ART.coin(124, 30, .9, PP.time); PP.text(S.coins + ' COINS', W / 2 + 6, 29, { a: 'c', c: '#ffd23f', sh: K });
  TH.forEach((t, i) => {
    const x = 14 + (i % 3) * 100, y = 40 + Math.floor(i / 3) * 52, op = i < S.open, p = S.place['l' + i];
    ART.panel(x, y, 92, 44, op ? '#6ac04a' : '#4a5078'); if (op) { ART.tile(grassA(i), x + 1, y + 1, 90, 42, i * 20, 0); PP.rect(x + 1, y + 1, 90, 13, 'rgba(26,30,70,.72)'); PP.rect(x + 1, y + 32, 90, 11, 'rgba(26,30,70,.72)'); }
    if (op) { PP.rect(x + 1, y + 17, 90, 12, t.road); PP.rect(x + 1, y + 16, 90, 1.4, t.edge); PP.rect(x + 1, y + 29, 90, 1.4, t.edge); for (let q = 0; q < 6; q++) PP.rect(x + 5 + q * 15, y + 22.4, 7, 1.2, '#ffffff99'); ART.put(cartSpr(COLS[i], 1), x + 20 + i * 9, y + 23, .24);
      PP.text(t.n, x + 46, y + 4, { a: 'c', c: '#fff', sh: K });
      PP.text(p ? 'BEST ' + ORD[p - 1] : 'NOT RACED', x + 46, y + 34, { a: 'c', c: p === 1 ? '#ffd23f' : '#fff', sh: K });
      if (PP.tapped(x, y, 92, 44)) { PP.sfx('click'); start(i); }
    } else PP.button('LOCKED', x + 14, y + 11, 64, 22, { disabled: true });
  });
  if (PP.button('GARAGE', 120, 147, 80, 18, { fill: '#8ad4ff' })) state = 'garage';
}
function renderGarage() {
  ART.pace(); still('sbgar', c => { for (let y = 0; y < 360; y += 24) for (let x = -(y % 48); x < 960; x += 48) { Q(c, x, y, 46, 22, (x + y * 3) % 7 < 2 ? '#8a5a6a' : '#7a4c60'); Q(c, x, y, 46, 2, '#a07484'); } Q(c, 0, 354, 960, 8, K); for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) Q(c, x * 60, 360 + y * 48, 60, 48, (x + y) % 2 ? '#c8cce0' : '#a8aec8'); [[60, 60], [810, 60]].forEach(([x, y]) => { Q(c, x, y, 96, 72, K); Q(c, x + 4, y + 4, 88, 64, '#ffe49a'); Q(c, x + 46, y, 4, 72, K); Q(c, x, y + 34, 96, 4, K); }); [220, 250, 280, 690, 720].forEach((x, i) => { Q(c, x, 90, 6, 70, K); Q(c, x + 1, 92, 4, 40, '#c0c8dc'); Q(c, x - 3, 130, 12, 30, K); Q(c, x - 1, 132, 8, 26, ['#f0483e', '#ffc22b', '#4ac85a'][i % 3]); }); }); ART.glow(160, 50, 60, '#fff0b0', .5);
  PP.text('GARAGE', W / 2, 6, { a: 'c', s: 2, c: '#fff', sh: K });
  PP.text(S.coins + ' COINS', W / 2, 22, { a: 'c', c: '#ffd23f', sh: K });
  ART.shade(161, 60, 30, 8); ART.put(cartSpr(COLS[S.col], 1), 160, 51, .72);
  COLS.forEach((c, i) => { const x = 112 + i * 16; PP.box(x, 76, 14, 10, c, S.col === i ? '#fff' : K); if (S.col === i) ART.here(x + 7, 74, PP.time); if (PP.tapped(x, 74, 14, 10)) { S.col = i; save(); PP.sfx('click'); } });
  UPN.forEach(([nm, k, d], i) => {
    const x = 14 + i * 100, y = 92, lv = S.up[k];
    PP.box(x, y, 92, 70, '#24285c', K, '#7a8ad8');
    PP.text(nm, x + 46, y + 6, { a: 'c', c: '#fff' }); PP.wrap(d, 86).forEach((s, q) => PP.text(s, x + 46, y + 16 + q * 8, { a: 'c', c: '#9ab' }));
    for (let q = 0; q < 3; q++) { PP.rect(x + 21 + q * 17, y + 31, 16, 8, K); PP.rect(x + 22 + q * 17, y + 32, 14, 6, q < lv ? '#ffd23f' : '#4a5288'); }
    if (lv < 3) { const c = cost(lv); if (PP.button('BUY ' + c, x + 10, y + 48, 72, 16, { fill: S.coins >= c ? '#8ae06a' : '#c4cce8', disabled: S.coins < c }) && S.coins >= c) { S.coins -= c; S.up[k]++; save(); PP.sfx('power'); } }
    else PP.text('MAXED', x + 46, y + 52, { a: 'c', c: '#ffd23f' });
  });
  if (PP.button('BACK', 130, 172, 60, 16, { fill: '#c8a4ff' })) state = 'menu';
}

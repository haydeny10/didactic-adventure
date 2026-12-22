/* Kayak Rapids - an original Pixel Pocket river racing game */
const W = 320, H = 200;
const g = ART.start(W, H, '#2a6a3a'), K = '#1a1a2a', PY = 140;
const { R: Q, el, oe, tri, line, art } = EDU;
const RIVERS = [
  { n: 'MEADOW BROOK', len: 2600, w: 170, curve: 40, rocks: .5, logs: 0, pools: 0, rapids: 0, gates: 6, bank: ['#4aa84a', '#3a8a3a', '#e8d890'], water: ['#3a9ad8', '#4aaae8'], },
  { n: 'PINE CREEK', len: 3000, w: 160, curve: 55, rocks: .7, logs: .25, pools: 0, rapids: .1, gates: 7, bank: ['#2a7a3a', '#1e5a2a', '#c8b880'], water: ['#2a8ac8', '#3a9ad8'], },
  { n: 'CANYON RUN', len: 3400, w: 145, curve: 60, rocks: .9, logs: .2, pools: .2, rapids: .2, gates: 8, bank: ['#c8703a', '#a8582a', '#e8b878'], water: ['#3a8ab8', '#4a9ac8'], },
  { n: 'JUNGLE RIVER', len: 3800, w: 140, curve: 70, rocks: .8, logs: .4, pools: .3, rapids: .25, gates: 9, bank: ['#2a8a3a', '#1a6a2a', '#a89860'], water: ['#2a9a8a', '#3aaa9a'], },
  { n: 'GLACIER FLOW', len: 4100, w: 130, curve: 65, rocks: 1, logs: .3, pools: .35, rapids: .3, gates: 10, bank: ['#e8f0f8', '#c8d8e8', '#a8b8c8'], water: ['#3a7ac8', '#5a9ad8'], },
  { n: 'THUNDER FALLS', len: 4500, w: 125, curve: 75, rocks: 1.2, logs: .45, pools: .4, rapids: .4, gates: 11, bank: ['#5a7a4a', '#3a5a3a', '#8a8a7a'], water: ['#2a6aa8', '#3a7ab8'], },
];
RIVERS.forEach(r => r.med = [Math.round(r.len / 100), Math.round(r.len / 86), Math.round(r.len / 72)]);
let S = PP.load('kayak-rapids', { open: 1, best: [], med: [] });
let state = 'menu', lv = 0, R, obs, gates, coins, foam, p, t, hp, missed, got, clock = 0, msg = '', msgT = 0, result = null, ctl = null, seed = 1, inv = 0, splash = [];
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let ph = [0, 0, 0];
const cx = d => W / 2 + Math.sin(d * .0021 + ph[0]) * R.curve + Math.sin(d * .0053 + ph[1]) * R.curve * .45;
const rw = d => R.w + Math.sin(d * .0031 + ph[2]) * 18 - Math.min(20, d / R.len * 20);
function build(i) { lv = i; R = RIVERS[i]; seed = 1234 + i * 777; ph = [rnd() * 6, rnd() * 6, rnd() * 6]; obs = []; gates = []; coins = []; foam = [];
  for (let d = 260; d < R.len - 120; d += 26) { const c = cx(d), w = rw(d);
    if (rnd() < R.rocks * .3) obs.push({ k: 'rock', x: c + (rnd() - .5) * (w - 30), d, r: 5 + rnd() * 5 });
    if (rnd() < R.logs * .18) obs.push({ k: 'log', x: c + (rnd() - .5) * (w - 60), d, len: 26 + rnd() * 16, vx: (rnd() < .5 ? -1 : 1) * (10 + rnd() * 14) });
    if (rnd() < R.pools * .12) obs.push({ k: 'pool', x: c + (rnd() - .5) * (w - 50), d, r: 16 });
    if (rnd() < R.rapids * .12) obs.push({ k: 'rapid', x: c, d, h: 60 }); }
  for (let k = 0; k < R.gates; k++) { const d = 400 + (R.len - 600) * (k + .5) / R.gates, c = cx(d), w = rw(d), gx = c + (rnd() - .5) * (w - 70); gates.push({ x: gx, d, gap: 34, done: 0 });
    obs = obs.filter(o => !(Math.abs(o.d - d) < 30 && o.k !== 'rapid')); }
  for (let d = 300; d < R.len - 200; d += 160) { const c = cx(d) + (rnd() - .5) * (rw(d) - 50); for (let k = 0; k < 5; k++) { const dd = d + k * 14; coins.push({ x: c + Math.sin(k) * 6, d: dd, got: 0 }); } }
  coins = coins.filter(c => !obs.some(o => o.k === 'rock' && Math.hypot(o.x - c.x, o.d - c.d) < o.r + 8));
  for (let k = 0; k < Math.floor(R.len / 9); k++) foam.push({ x: rnd() * W, d: rnd() * R.len, l: 3 + rnd() * 6 }); }
function start(i) { build(i); p = { x: cx(0), d: 0, vx: 0, v: 60, ang: 0 }; t = 0; hp = 4; missed = 0; got = 0; inv = 0; splash = []; state = 'race'; msg = R.n; msgT = 2; PP.sfx('click'); }
const sy = d => PY - (d - p.d);
function hurt() { if (inv > 0) return; hp--; inv = 1.2; PP.sfx('hit'); PP.shake(4); p.v = 25; if (hp <= 0) { state = 'crash'; result = null; PP.sfx('lose'); msg = 'CAPSIZED!'; msgT = 9; } }
const MUS_G = PP.genSong('kayak-rapids', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'race') { if ((state === 'crash' || state === 'done') && PP.hit('Space', 'Enter')) start(lv); return; }
  t += dt; if (inv > 0) inv -= dt;
  const c = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), f: PP.down('ArrowUp', 'KeyW', 'Space', 'go'), b: PP.down('ArrowDown', 'KeyS') };
  const ax = (c.r ? 1 : 0) - (c.l ? 1 : 0); p.vx += ax * 320 * dt; p.vx *= Math.pow(.12, dt); p.vx = Math.max(-95, Math.min(95, p.vx));
  let tv = c.f ? 108 : c.b ? 38 : 70; let inRapid = false;
  obs.forEach(o => { if (o.k === 'rapid' && p.d > o.d && p.d < o.d + o.h) inRapid = true; });
  if (inRapid) { tv += 40; p.vx += (Math.random() - .5) * 400 * dt; }
  p.v += (tv - p.v) * Math.min(1, dt * 2.2); p.d += p.v * dt; p.x += p.vx * dt; p.ang = p.vx / 95 * .45;
  // banks
  const c0 = cx(p.d), hw = rw(p.d) / 2 - 7; if (Math.abs(p.x - c0) > hw) { p.x = c0 + Math.sign(p.x - c0) * hw; p.vx *= -.4; p.v *= .9; if (Math.random() < .3) PP.sfx('tick'); }
  // obstacles
  obs.forEach(o => {
    if (o.k === 'log') { o.x += o.vx * dt; const oc = cx(o.d), ow = rw(o.d) / 2 - o.len / 2 - 4; if (Math.abs(o.x - oc) > ow) { o.x = oc + Math.sign(o.x - oc) * ow; o.vx *= -1; } }
    if (Math.abs(o.d - p.d) > 40) return;
    if (o.k === 'rock') { for (const k of [-7, 0, 7]) { const px = p.x - Math.sin(p.ang) * k, pd = p.d + Math.cos(p.ang) * k; if (Math.hypot(px - o.x, pd - o.d) < o.r + 3.5) { p.vx += Math.sign(p.x - o.x || 1) * 80; hurt(); break; } } }
    else if (o.k === 'log') { if (Math.abs(p.d - o.d) < 10 && Math.abs(p.x - o.x) < o.len / 2 + 3) { p.vx += Math.sign(p.x - o.x || 1) * 60; hurt(); } }
    else if (o.k === 'pool') { const dx = o.x - p.x, dd = o.d - p.d, dist = Math.hypot(dx, dd); if (dist < o.r + 10) { p.vx += dx / (dist + 1) * 220 * dt; p.v *= Math.pow(.6, dt); if (dist < 7 && inv <= 0) { hurt(); p.d += 22; } } }
  });
  coins.forEach(cn => { if (!cn.got && Math.abs(cn.d - p.d) < 9 && Math.abs(cn.x - p.x) < 8) { cn.got = 1; got++; PP.sfx('coin'); } });
  gates.forEach(gt => { if (!gt.done && p.d > gt.d) { if (Math.abs(p.x - gt.x) < gt.gap / 2) { gt.done = 1; PP.sfx('power'); PP.floatText('GATE', p.x, PY - 22, '#5ad87a'); } else { gt.done = -1; missed++; PP.sfx('hit'); PP.floatText('+5 SEC', p.x, PY - 22, '#ff5a5a'); } } });
  if (Math.random() < p.v / 300) splash.push({ x: p.x + (Math.random() - .5) * 8, d: p.d - 8, t: .6 }); splash = splash.filter(s => (s.t -= dt) > 0);
  if (p.d >= R.len) finish();
}
function finish() { const total = t + missed * 5 - got * .1, m = total <= R.med[0] ? 3 : total <= R.med[1] ? 2 : total <= R.med[2] ? 1 : 0; result = { t, total, m };
  S.open = Math.max(S.open, lv + 2); if (!S.best[lv] || total < S.best[lv]) S.best[lv] = +total.toFixed(1); S.med[lv] = Math.max(S.med[lv] || 0, m); PP.save('kayak-rapids', S);
  state = 'done'; PP.sfx(m ? 'win' : 'coin'); if (m === 3) PP.burst(160, 80, 40, ['#ffd23f', '#fff'], 120, 1, 60); }
// ---------- drawing ----------
function kayak(x, y, a, flash) { g.save(); g.translate(x, y); g.rotate(a); ART.shade(1.6, 2.4, 7, 14, .22); [-1, 1].forEach(s => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * 2, -14); g.quadraticCurveTo(s * 8, -4, s * (10 + Math.sin(clock * 9) * 1), 15); g.stroke(); }); ART.put(ART.kayak('#ff6a2a', '#ffffff'), 0, 0, .33, { flash }); ART.put(ART.paddle, 0, -1.6, .33, { rot: Math.sin(clock * 9) * .55 }); g.restore(); }
/* per river: grass, light tuft, dark tuft, sand, wet sand, water edge, water, deep water, scenery */
const LK = [['#5cb850', '#8ae06a', '#3f9640', '#f4dc9c', '#cfae70', '#7ad4f4', '#4ab0ec', '#3a98dc', ['tree', 'bush']], ['#3f8a4c', '#64b464', '#2a6a3c', '#dcc898', '#b09a68', '#64bce4', '#3a94d0', '#2c7cbc', ['fir', 'fir', 'bush']], ['#d88850', '#f0b074', '#b0603a', '#fcd8a0', '#d8a468', '#7ac8dc', '#46a4c4', '#3488ac', ['cactus', 'rock']], ['#2f9a4c', '#5ad068', '#1e7038', '#d0bc80', '#a0905c', '#64dcc4', '#36b49c', '#249480', ['palm', 'bush']], ['#eaf4ff', '#ffffff', '#c0d8f0', '#d0e4f8', '#a4c4e4', '#a0dcfc', '#5aa8e4', '#4088cc', ['pine', 'ice']], ['#5e7a58', '#84a474', '#445e46', '#a8a08c', '#827a68', '#7ab4dc', '#3c7cb4', '#2c6498', ['fir', 'rock']]];
const cactus = art('krcac', 40, 52, c => { const V = (x, y, w, h) => { el(c, x, y, w + 1, w + 1, K); Q(c, x - w - 1, y, w * 2 + 3, h, K); }, U = (x, y, w, h) => { el(c, x, y, w, w, '#4ab06a'); Q(c, x - w, y, w * 2 + 1, h, '#4ab06a'); Q(c, x - w + 1, y, 1, h, '#a0ec9a'); }; V(20, 9, 5, 43); V(8, 20, 3, 13); V(32, 15, 3, 14); Q(c, 7, 29, 26, 8, K); U(20, 9, 5, 43); U(8, 20, 3, 12); U(32, 15, 3, 13); Q(c, 6, 30, 27, 5, '#4ab06a'); el(c, 20, 3, 3, 2, '#ff6a9a'); });
const iceA = art('krice', 40, 34, c => { tri(c, [[2, 33], [10, 10], [18, 18], [24, 2], [33, 16], [38, 33]], K); tri(c, [[5, 31], [11, 14], [18, 22], [24, 6], [31, 18], [35, 31]], '#a4d8fc'); tri(c, [[11, 14], [18, 22], [14, 31], [5, 31]], '#e8f8ff'); tri(c, [[24, 6], [24, 31], [18, 22]], '#ffffff'); });
function render() { ART.pace();
  if (!R) build(0);
  const pd = p ? p.d : (clock * 60) % (R.len - 300), Z = LK[lv]; const syy = d => PY - (d - pd);
  const G = art('krg' + lv, 640, 400, c => { Q(c, 0, 0, 640, 400, Z[0]); const r = ART.rnd(lv * 7 + 3); for (let k = 0; k < 46; k++) { const x = r() * 640, y = r() * 400, w = 20 + r() * 40; for (const o of [-400, 0, 400]) el(c, x, y + o, w, w * .5, ART.mix(Z[0], Z[k % 2 ? 1 : 2], .22)); } for (let k = 0; k < 520; k++) { const x = r() * 636, y = 6 + r() * 390; if (lv === 2 || lv === 4) Q(c, x, y, 3, 1, k % 2 ? Z[1] : Z[2]); else { line(c, x, y, x - 2, y - 4, Z[k % 2 ? 1 : 2]); line(c, x + 1, y, x + 2, y - 5, Z[k % 2 ? 1 : 2]); } } if (lv !== 2 && lv !== 4) for (let k = 0; k < 46; k++) { const x = r() * 630, y = 6 + r() * 388, f = ['#ffd23f', '#ff7a9a', '#ffffff', '#c890ff'][k % 4]; [[0, -2], [2, 0], [0, 2], [-2, 0]].forEach(q => el(c, x + q[0], y + q[1], 1, 1, f)); Q(c, x, y, 1, 1, '#ffb02a'); } });
  const go = ((pd % 200) + 200) % 200; g.drawImage(G, 0, go, 320, 200); g.drawImage(G, 0, go - 200, 320, 200);
  for (let y = 0; y < H; y++) { const d = pd + (PY - y), c = cx(d), w = rw(d) / 2, j = Math.sin(d * .21) * 1.2 + Math.sin(d * .47) * .8; PP.rect(c - w - 8 + j, y, w * 2 + 16, 1, Z[4]); PP.rect(c - w - 7 + j, y, w * 2 + 14, 1, Z[3]); PP.rect(c - w - 1.4, y, w * 2 + 2.8, 1, Z[4]); PP.rect(c - w, y, w * 2, 1, '#ffffff'); PP.rect(c - w + 1.2 + Math.sin(d * .16 + clock * 3) * .6, y, w * 2 - 2.4, 1, Z[5]); PP.rect(c - w + 6 + Math.sin(d * .09) * 2, y, w * 2 - 12, 1, Z[6]); PP.rect(c - w * .5 + Math.sin(d * .05) * 5, y, w, 1, Z[7]); }
  foam.forEach((f, i) => { const fd = (f.d + clock * 20) % R.len, y = syy(fd); if (y < 0 || y > H) return; const c = cx(fd), w = rw(fd), x = c - w / 2 + 6 + (f.x / W) * (w - 14 - f.l), s = Math.sin(clock * 2 + i) * 1.2; g.strokeStyle = i % 3 ? Z[5] : '#ffffff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + f.l * .5, y - 2 - s, x + f.l, y); g.quadraticCurveTo(x + f.l * 1.5, y + 2 + s, x + f.l * 2, y); g.stroke(); });
  for (let k = Math.ceil((pd + 200) / 46); k >= Math.floor((pd - 100) / 46); k--) { const d = k * 46, y = syy(d); if (y < -10 || y > H + 50) continue; const c = cx(d), w = rw(d); for (const sd of [-1, 1]) { const x = c + sd * (w / 2 + 24 + ((k * 37) % 40)), n = Z[8][Math.abs(k * 3 + (sd > 0 ? 1 : 0)) % Z[8].length], z = .85 + ((k * 13 + (sd > 0 ? 5 : 0)) % 5) * .06; if (x < -26 || x > W + 26) continue; ART.shade(x + 2, y + 1, 12 * z, 3.6, .24); if (n === 'cactus') ART.base(cactus, x, y + 1, .8 * z); else if (n === 'ice') ART.base(iceA, x, y + 1, .8 * z); else ART.stand(n, x, y + 1, z, { rot: n === 'rock' ? 0 : Math.sin(clock * 1.5 + k) * .012 }); } }
  obs.forEach(o => { const y = syy(o.d); if (y < -70 || y > H + 30) return;
    if (o.k === 'rapid') { const c = cx(o.d), w = rw(o.d); for (let k = 0; k < 22; k++) { const yy = syy(o.d + ((k * 13 + clock * 90) % o.h)), xx = c - w / 2 + ((k * 53) % (w - 16)) + 6; g.strokeStyle = k % 3 ? '#ffffff' : Z[5]; g.lineWidth = 1.8; g.beginPath(); g.moveTo(xx - 5, yy + 2); g.quadraticCurveTo(xx, yy - 4, xx + 5, yy + 2); g.stroke(); } for (let k = 0; k < 3; k++) { const yy = syy(o.d + o.h * (.25 + k * .25)); tri(g, [[c - 6, yy + 3], [c, yy - 4], [c + 6, yy + 3], [c, yy]], 'rgba(255,240,150,.75)'); } }
    else if (o.k === 'pool') { for (let k = 0; k < 4; k++) el(g, o.x, y, o.r - k * 4, o.r - k * 4, ART.mix(Z[7], '#0c1a58', .14 + k * .2)); g.lineCap = 'round'; for (let r = 4; r <= o.r + 2; r += 4) { g.strokeStyle = 'rgba(255,255,255,' + (.95 - r / 32) + ')'; g.lineWidth = 1.5; const a = clock * (5 - r * .15) + r; for (const q of [0, 3.14]) { g.beginPath(); g.arc(o.x, y, r, a + q, a + q + 1.8); g.stroke(); } } }
    else if (o.k === 'rock') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(o.x, y + 1, o.r + 2.6 + Math.sin(clock * 4 + o.x) * .7, o.r + 1.6, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(o.x - o.r - 2, y + 3); g.quadraticCurveTo(o.x - o.r - 4, y + o.r + 6, o.x - 3, y + o.r + 9); g.moveTo(o.x + o.r + 2, y + 3); g.quadraticCurveTo(o.x + o.r + 4, y + o.r + 6, o.x + 3, y + o.r + 9); g.stroke(); const v = Math.floor(o.x) % 3, sn = lv === 4, bg = lv === 2; ART.put(art('krrk' + v + sn + bg, 48, 48, c => { const f = bg ? ['#b8684a', '#e89c6c', '#7a3e34'] : ['#8088a8', '#b8c0dc', '#50587c'], n = 9, P = o => [...Array(n)].map((_, i) => { const a = i / n * 6.283 + v, r = 20 * (1 + ((i * 7 + v * 5) % 5 - 2) * .05) + o; return [24 + Math.cos(a) * r, 24 + Math.sin(a) * r]; }); tri(c, P(2), K); tri(c, P(0), f[2]); tri(c, P(-2).map(q => [q[0] - 1, q[1] - 3]), f[0]); tri(c, [[10, 18], [20, 7], [31, 10], [26, 20], [14, 26]], f[1]); line(c, 28, 24, 36, 31, f[2], 2); line(c, 28, 24, 24, 34, f[2], 2); if (sn) { el(c, 22, 13, 12, 6, '#ffffff'); el(c, 15, 18, 5, 3, '#ffffff'); } else { el(c, 31, 14, 4, 2, lv === 2 ? f[1] : '#6ac060'); el(c, 14, 32, 3, 2, lv === 2 ? f[0] : '#6ac060'); } }), o.x, y, o.r / 20); }
    else if (o.k === 'log') { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(o.x, y + 2, o.len / 2 + 5, 7 + Math.sin(clock * 4) * .6, 0, 0, 7); g.stroke(); const L = Math.round(o.len); ART.put(art('krlg' + L, L * 2 + 16, 24, c => { const w = L * 2 + 16; Q(c, 5, 1, w - 10, 22, K); Q(c, 2, 5, w - 4, 14, K); Q(c, 6, 3, w - 12, 18, '#a8683a'); Q(c, 6, 3, w - 12, 5, '#dca064'); Q(c, 6, 17, w - 12, 4, '#6a3c22'); for (let k = 16; k < w - 14; k += 15) { line(c, k, 10, k + 8, 10, '#6a3c22'); line(c, k + 5, 14, k + 12, 14, '#6a3c22'); } [6, w - 7].forEach(x => { oe(c, x, 12, 4, 8, '#f4cc94'); el(c, x, 12, 2, 5, '#c89058'); el(c, x, 12, 1, 2, '#f4cc94'); }); if (lv !== 4) { el(c, w * .4, 4, 7, 2, '#6ac060'); el(c, w * .7, 5, 4, 2, '#6ac060'); } }), o.x, y + Math.sin(clock * 3 + o.d) * .5, .5); } });
  gates.forEach((gt, i) => { const y = syy(gt.d); if (y < -20 || y > H + 30) return; const col = gt.done === 1 ? '#4ac85a' : gt.done === -1 ? '#8a849a' : i % 2 ? '#f0403a' : '#2f8af0', a = gt.x - gt.gap / 2, b = gt.x + gt.gap / 2, nx = !gt.done && gates.findIndex(q => !q.done) === i; if (nx) { g.globalAlpha = .5 + Math.sin(clock * 6) * .2; for (let x = a + 4; x < b - 3; x += 6) PP.rect(x, y - .6, 3.4, 1.4, '#fff4a0'); g.globalAlpha = 1; } [a, b].forEach(x => { ART.shade(x + 1, y + 1, 4, 1.6, .25); PP.rect(x - 2, y - 24, 4, 25, K); for (let k = 0; k < 6; k++) PP.rect(x - 1.2, y - 23.2 + k * 4, 2.4, 4, k % 2 ? '#ffffff' : col); el(g, x, y - 25, 2.4, 2.4, K); el(g, x, y - 25, 1.6, 1.6, '#ffc22b'); }); PP.rect(gt.x - 8, y - 33, 16, 13, K); PP.rect(gt.x - 7, y - 32, 14, 11, col); PP.rect(gt.x - 7, y - 32, 14, 2, 'rgba(255,255,255,.4)'); PP.rect(a, y - 24.4, b - a, 1.4, K); PP.text(String(i + 1), gt.x + .5, y - 30, { a: 'c', c: '#fff' }); });
  coins.forEach(cn => { if (cn.got) return; const y = syy(cn.d); if (y < -5 || y > H + 5) return; ART.shade(cn.x, y + 4, 3.4, 1.2, .22); ART.put(art('krcn', 26, 26, c => { oe(c, 13, 13, 11, 11, '#d89a1a', K); el(c, 12, 12, 10, 10, '#ffd23f'); el(c, 13, 13, 6, 6, '#d89a1a'); el(c, 12, 12, 5, 5, '#fff0a0'); Q(c, 7, 5, 4, 2, '#ffffff'); }), cn.x, y - 1 + Math.sin(clock * 5 + cn.d) * .8, .33, { sx: Math.max(.25, Math.abs(Math.cos(clock * 3 + cn.d * .05))) }); });
  // finish
  { const y = syy(R.len); if (y > -40 && y < H + 40) { const c = cx(R.len), w = rw(R.len), a = c - w / 2 - 5, b = c + w / 2 + 5; [a, b].forEach(x => { PP.rect(x - 2.4, y - 32, 5, 34, K); PP.rect(x - 1.6, y - 31, 3.4, 32, '#f0403a'); PP.rect(x - 1.6, y - 31, 1.2, 32, '#ffa088'); }); PP.rect(a - 3, y - 40, b - a + 6, 14, K); for (let x = 0; x < b - a + 2; x += 4) for (let r = 0; r < 3; r++) PP.rect(a - 1 + x, y - 39 + r * 4, Math.min(4, b - a + 2 - x), 4, (x / 4 + r) % 2 ? '#fff' : '#2a2a44'); } }
  if (p) { splash.forEach(s => { g.globalAlpha = Math.min(1, s.t * 2); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, syy(s.d), .6 + (.6 - s.t) * 3.4, 0, 7); g.fill(); g.globalAlpha = 1; }); kayak(p.x, PY, p.ang, inv > 0 && Math.floor(clock * 12) % 2); }
  PP.drawParts();
  if (state === 'menu') return menu();
  // HUD
  ART.hud(14);
  for (let i = 0; i < 4; i++) ART.heart(8 + i * 9, 7, i < hp, .4);
  PP.text(R.n, 44, 4, { c: '#fff' }); PP.text('TIME ' + (t + missed * 5).toFixed(1), 160, 4, { c: '#fff' });
  PP.text('GATES ' + gates.filter(g2 => g2.done === 1).length + '/' + gates.length, 230, 4, { c: '#9fe0b0' });
  const prog = Math.min(1, p.d / R.len); PP.rect(309, 20, 6, 172, K); PP.rect(310, 21, 4, 170, '#3a4a7c'); PP.rect(310, 21 + 170 * (1 - prog), 4, 170 * prog, '#5ac8ff'); ART.put(ART.kayak('#ff6a2a', '#ffffff'), 312, 21 + 170 * (1 - prog), .17);
  if (msgT > 0 && state === 'race') PP.text(msg, W / 2, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'crash') { PP.rect(0, 0, W, H, 'rgba(16,30,70,.5)'); ART.panel(30, 48, 260, 96); PP.rect(32, 50, 256, 24, '#ffb0a0'); PP.text('CAPSIZED!', W / 2, 55, { a: 'c', s: 2, c: K }); PP.text('WATCH OUT FOR ROCKS, LOGS AND WHIRLPOOLS', W / 2, 88, { a: 'c', c: K });
    if (PP.button('TRY AGAIN', 70, 112, 84, 22, { fill: '#8ae06a' })) start(lv); if (PP.button('RIVERS', 166, 112, 84, 22, { fill: '#8ad4ff' })) state = 'menu'; }
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(16,30,70,.5)'); const r = result; ART.panel(28, 22, 264, 128); PP.rect(30, 24, 260, 30, ['#c4d4e8', '#f0b080', '#dce6f4', '#ffd23f'][r.m]);
    PP.text(['FINISHED', 'BRONZE!', 'SILVER!', 'GOLD!'][r.m], W / 2, 30, { a: 'c', s: 2.5, c: K });
    PP.text('TIME ' + r.t.toFixed(1) + '   MISSED GATES ' + missed + ' (+' + missed * 5 + ')', W / 2, 62, { a: 'c', c: K }); PP.text('COINS ' + got + ' (-' + (got * .1).toFixed(1) + ')', W / 2, 74, { a: 'c', c: '#a86a00' });
    PP.text('TOTAL ' + r.total.toFixed(1) + ' SECONDS', W / 2, 88, { a: 'c', s: 1, c: '#1f8a42' }); PP.text('GOLD ' + R.med[0] + '  SILVER ' + R.med[1] + '  BRONZE ' + R.med[2], W / 2, 102, { a: 'c', c: '#6a6a8a' });
    if (lv < RIVERS.length - 1 && PP.button('NEXT RIVER', 40, 120, 76, 22, { fill: '#8ae06a' })) start(lv + 1);
    if (PP.button('AGAIN', lv < RIVERS.length - 1 ? 122 : 82, 120, 76, 22)) start(lv); if (PP.button('RIVERS', lv < RIVERS.length - 1 ? 204 : 164, 120, 76, 22, { fill: '#8ad4ff' })) state = 'menu'; PP.drawParts(); }
  if (state === 'race' && PP.isTouch) PP.drawV();
}
function menu() {
  ART.title(['KAYAK RAPIDS'], 4, ['#ffd23f'], clock, 3.7); kayak(W / 2, 48, Math.sin(clock * 2) * .2, false);
  PP.text(PP.isTouch ? 'STEER WITH THE ARROWS - HOLD GO TO PADDLE HARD' : 'ARROWS TO STEER - HOLD UP OR SPACE TO PADDLE HARD', W / 2, 67, { a: 'c', c: '#fff', sh: K });
  RIVERS.forEach((Rv, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 58, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 50, { disabled: !open, fill: LK[i][5] })) { start(i); }
    if (open) { PP.text(Rv.n, x + 46, y + 9, { a: 'c', c: K }); const m = S.med[i] || 0; for (let k = 0; k < 3; k++) { const X = x + 33 + k * 13; el(g, X, y + 26, 4.6, 4.6, K); el(g, X, y + 26, 3.7, 3.7, k < m ? ['#e08a4a', '#e4ecff', '#ffd23f'][k] : '#5a6a94'); if (k < m) el(g, X - 1, y + 25, 1.2, .8, '#fff'); }
      PP.text(S.best[i] ? S.best[i] : 'NEW', x + 46, y + 37, { a: 'c', c: K }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: '←' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: '→' }, { k: 'go', x: 264, y: 150, w: 52, h: 46, label: 'GO' }]);
PP.loop(update, render);

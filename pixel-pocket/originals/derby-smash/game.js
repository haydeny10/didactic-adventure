/* Derby Smash - an original Pixel Pocket demolition derby */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a2a4a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const COLS = [['#e0503a', '#a02a2a'], ['#3f7ad9', '#22488a'], ['#5fd35f', '#2e8a3a'], ['#ffd23f', '#c99a1e'], ['#c98cff', '#7a4aa0'], ['#ff9a3c', '#c46a1c'], ['#cfd8dc', '#7f8a90'], ['#ff9eb5', '#c46a80']];
const IMGS = COLS.map((c, i) => i);
/* banger cars from above at triple size, nose right. w: 0 fine, 1 dented, 2 battered, 3 wrecked */
const carA = (i, w) => art('ds' + i + w, 84, 60, c => { const [B, D] = COLS[i], f = w === 3 ? ART.mix(B, '#2a2430', .62) : B, d = w === 3 ? '#2a2430' : D, l = ART.mix(f, '#ffffff', .45), X = 6, Y = 9, dent = w > 0;
  [[14, 0], [54, 0], [14, 1], [54, 1]].forEach(([x, k]) => { if (w === 3 && x === 54 && k) return; Q(c, X + x, k ? Y + 37 : Y - 5, 15, 9, K); for (let q = 1; q < 14; q += 3) Q(c, X + x + q, k ? Y + 42 : Y - 4, 1, 3, '#5a5470'); }); const body = (o, q) => { Q(c, X + 3 - o, Y - o, 66 + o * 2, 42 + o * 2, q); Q(c, X - o, Y + 4 - o, 72 + o * 2, 34 + o * 2, q); }; body(2, K); body(0, f); Q(c, X + 4, Y, 64, 3, l); Q(c, X + 4, Y + 38, 64, 4, d);
  /* bumpers, bonnet stripe, cab */ Q(c, X + 70, Y + 3, 6, 36, K); Q(c, X + 70, Y + 5, 4, 32, '#c4ccec'); Q(c, X - 4, Y + 3, 6, 36, K); Q(c, X - 3, Y + 5, 4, 32, '#8a94b8'); Q(c, X + 50, Y + 14, 20, 5, '#ffffff'); Q(c, X + 50, Y + 23, 20, 5, '#ffffff'); Q(c, X + 2, Y + 14, 12, 5, '#ffffff'); Q(c, X + 2, Y + 23, 12, 5, '#ffffff'); Q(c, X + 14, Y + 4, 36, 34, K); tri(c, [[X + 42, Y + 7], [X + 49, Y + 5], [X + 49, Y + 37], [X + 42, Y + 35]], w > 1 ? '#5a6a94' : '#6ac8f4'); tri(c, [[X + 43, Y + 8], [X + 48, Y + 7], [X + 48, Y + 18], [X + 43, Y + 22]], w > 1 ? '#8a9ac4' : '#d8f6ff'); Q(c, X + 15, Y + 8, 4, 26, '#4a7ab0'); Q(c, X + 20, Y + 7, 21, 28, f); Q(c, X + 20, Y + 7, 21, 4, l); Q(c, X + 20, Y + 32, 21, 3, d); el(c, X + 30, Y + 21, 9, 9, '#ffffff');
  const N = ['1', '2', '3', '4', '5', '6', '7', '8'][i], S5 = { 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111' }[N]; [...S5].forEach((b, k) => { if (b === '1') Q(c, X + 27 + k % 3 * 2, Y + 16 + Math.floor(k / 3) * 2, 2, 2, K); });
  [Y + 5, Y + 31].forEach((y, k) => { if (!(w > 1 && k)) Q(c, X + 65, y, 5, 6, '#fff8c0'); Q(c, X, y, 3, 6, '#ff4a4a'); }); if (dent) { [[62, 30], [8, 9], [54, 6]].slice(0, w + 1).forEach(([x, y]) => { el(c, X + x, Y + y, 5, 3, d); Q(c, X + x - 3, Y + y + 3, 7, 1, l); }); line(c, X + 52, Y + 20, X + 62, Y + 25, K); } if (w > 1) { line(c, X + 44, Y + 9, X + 48, Y + 20, '#ffffff'); line(c, X + 48, Y + 20, X + 43, Y + 30, '#ffffff'); el(c, X + 60, Y + 21, 8, 7, '#3a3450'); el(c, X + 60, Y + 21, 5, 4, '#6a6484'); el(c, X + 10, Y + 32, 6, 4, '#8a5a3a'); } if (w === 3) { [[20, 12], [40, 30], [60, 12]].forEach(p => el(c, X + p[0], Y + p[1], 7, 5, '#1e1a28')); } });
const AR = { x: 14, y: 22, w: W - 28, h: H - 30 };
let best = PP.load('derby-smash', { best: 0, round: 0 });
let state = 'title', cars = [], items = [], round = 0, score = 0, debris = [], marks, mc, cd = 0, msg = '', msgT = 0, itemT = 0;
function mkCar(i, x, y, a, me) { return { i, img: IMGS[i % IMGS.length], x, y, a, vx: 0, vy: 0, hp: 100, me, dead: false, boost: 0, hitT: 0, target: null, think: 0, agg: me ? 0 : Math.min(.9, .3 + round * .08), smoke: 0 }; }
function newRound() {
  round++; const n = Math.min(7, 2 + round); cars = cars.filter(c => c.me && !c.dead);
  if (!cars.length) cars = [mkCar(0, W / 2, H / 2 + 10, -Math.PI / 2, true)];
  const me = cars[0]; me.x = W / 2; me.y = H / 2 + 10; me.vx = me.vy = 0; me.hp = Math.min(100, me.hp + 40);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; cars.push(mkCar(i + 1, W / 2 + Math.cos(a) * 120, H / 2 + 6 + Math.sin(a) * 70, a + Math.PI, false)); }
  items = []; cd = 2.4; state = 'count'; msg = 'ROUND ' + round; msgT = 2.4; PP.sfx('power');
}
function reset() { round = 0; score = 0; cars = []; marks = document.createElement('canvas'); marks.width = W; marks.height = H; mc = marks.getContext('2d'); newRound(); }
function control(c) {
  if (c.me) { const t = PP.isTouch; return { l: PP.left() || PP.down('VL'), r: PP.right() || PP.down('VR'), u: PP.up() || t && !PP.down('VB'), d: PP.dn() || PP.down('VB'), b: PP.hit(...PP.K.A, 'VN') }; }
  c.think -= 1 / 60; if (c.think <= 0 || !c.target || c.target.dead) { const alive = cars.filter(o => o !== c && !o.dead); const me = cars.find(o => o.me && !o.dead); c.target = me && Math.random() < c.agg ? me : PP.pick(alive); c.think = PP.rnd(1, 3); }
  if (!c.target) return { u: false };
  const tx = c.target.x + c.target.vx * .3, ty = c.target.y + c.target.vy * .3; let d = Math.atan2(ty - c.y, tx - c.x) - c.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  const rev = c.stuck > .8; return { l: rev ? d > 0 : d < -.1, r: rev ? d < 0 : d > .1, u: !rev, d: rev, b: Math.abs(d) < .2 && Math.random() < .01 };
}
const MUS_G = PP.genSong('derby-smash', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' || state === 'count' ? [{ k: 'VL', x: 4, y: H - 46, w: 42, h: 42, label: '←' }, { k: 'VR', x: 50, y: H - 46, w: 42, h: 42, label: '→' }, { k: 'VB', x: W - 92, y: H - 46, w: 42, h: 42, label: 'BACK' }, { k: 'VN', x: W - 46, y: H - 46, w: 42, h: 42, label: 'BOOST' }] : []);
  if (msgT > 0) msgT -= dt;
  for (const d of debris) { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .9; d.vy *= .9; d.t -= dt; } debris = debris.filter(d => d.t > 0);
  if (state === 'title' || state === 'over') { cd -= dt; if ((PP.hit(...PP.K.A) || PP.ptr.hit) && cd <= 0) reset(); return; }
  if (state === 'count') { cd -= dt; if (cd <= 0) state = 'play'; else return; }
  itemT -= dt; if (itemT <= 0) { itemT = PP.rnd(5, 9); items.push({ k: Math.random() < .55 ? 'fix' : 'nos', x: PP.rnd(AR.x + 20, AR.x + AR.w - 20), y: PP.rnd(AR.y + 20, AR.y + AR.h - 20), t: 12 }); }
  for (const it of items) it.t -= dt; items = items.filter(it => it.t > 0);
  for (const c of cars) {
    if (c.dead) { c.vx *= .95; c.vy *= .95; c.x += c.vx * dt; c.y += c.vy * dt; continue; }
    const k = control(c), fx = Math.cos(c.a), fy = Math.sin(c.a), sp = c.vx * fx + c.vy * fy, side = -c.vx * fy + c.vy * fx;
    const steer = (k.r ? 1 : 0) - (k.l ? 1 : 0); c.a += steer * dt * 3 * PP.clamp(Math.abs(sp) / 30, .2, 1) * Math.sign(sp || 1);
    if (k.b && c.boost <= 0 && (c.me ? c.nos > 0 : true)) { c.boost = .8; if (c.me) { c.nos--; PP.sfx('boom'); } }
    if (c.boost > 0) c.boost -= dt;
    const top = (c.me ? 95 : 70 + round * 3) * (c.boost > 0 ? 1.6 : 1) * (c.hp < 30 ? .75 : 1); let acc = k.u ? 120 : k.d ? -100 : 0; if (c.boost > 0) acc = 300;
    let nsp = PP.clamp(sp + acc * dt - sp * .8 * dt, -50, top), nside = side * Math.exp(-5 * dt);
    c.vx = fx * nsp - fy * nside; c.vy = fy * nsp + fx * nside;
    const ox = c.x, oy = c.y; c.x += c.vx * dt; c.y += c.vy * dt;
    if (c.x < AR.x + 8 || c.x > AR.x + AR.w - 8) { c.x = PP.clamp(c.x, AR.x + 8, AR.x + AR.w - 8); c.vx *= -.5; if (Math.abs(c.vx) > 20) dmg(c, 3, null); }
    if (c.y < AR.y + 8 || c.y > AR.y + AR.h - 8) { c.y = PP.clamp(c.y, AR.y + 8, AR.y + AR.h - 8); c.vy *= -.5; if (Math.abs(c.vy) > 20) dmg(c, 3, null); }
    c.stuck = Math.hypot(c.x - ox, c.y - oy) < dt * 5 ? (c.stuck || 0) + dt : 0; if (c.stuck > 1.6) c.stuck = 0;
    if (Math.abs(side) > 25) { mc.fillStyle = '#00000022'; mc.fillRect(c.x - fy * 5, c.y + fx * 5, 2, 2); mc.fillRect(c.x + fy * 5, c.y - fx * 5, 2, 2); }
    c.hitT -= dt;
    if (c.me) for (const it of items) if (!it.dead && Math.hypot(it.x - c.x, it.y - c.y) < 12) { it.dead = it.t = 0; if (it.k === 'fix') { c.hp = Math.min(100, c.hp + 35); PP.sfx('power'); msg = 'REPAIRED!'; msgT = 1; } else { c.nos = Math.min(3, (c.nos || 0) + 1); PP.sfx('coin'); msg = '+1 BOOST'; msgT = 1; } }
  }
  /* car vs car */
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 18 || d === 0) continue;
    const nx = dx / d, ny = dy / d, p = (18 - d) / 2; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
    const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv >= 0) continue; const j2 = -rv * 1.1; a.vx -= nx * j2 * .5; a.vy -= ny * j2 * .5; b.vx += nx * j2 * .5; b.vy += ny * j2 * .5;
    const force = -rv; if (force < 20) continue;
    /* whoever hits with the nose does less damage to itself */
    const aNose = Math.cos(a.a) * nx + Math.sin(a.a) * ny, bNose = -(Math.cos(b.a) * nx + Math.sin(b.a) * ny);
    const base = force * .075; dmg(b, base * (1 + Math.max(0, aNose)) * (a.dead ? .3 : 1), a); dmg(a, base * (1 + Math.max(0, bNose)) * (b.dead ? .3 : 1), b);
    PP.burst((a.x + b.x) / 2, (a.y + b.y) / 2, 6, ['#ffd23f', '#fff', '#9e9e9e'], 50, .4, 0); if (a.me || b.me) { PP.sfx('hit'); PP.shake(Math.min(8, force / 15)); } }
  const me = cars.find(c => c.me);
  if (me.dead) { state = 'over'; cd = 1.2; if (score > best.best) best.best = score; if (round > best.round) best.round = round; PP.save('derby-smash', best); PP.sfx('lose'); }
  else if (cars.every(c => c.me || c.dead)) { score += 200 * round; msg = 'ROUND CLEAR! +' + 200 * round; msgT = 2; PP.sfx('win'); state = 'next'; cd = 2; }
  if (state === 'next') { cd -= dt; if (cd <= 0) newRound(); }
}
function dmg(c, v, by) { if (c.dead || v <= 0) return; c.hp -= c.me ? v * .7 : v; c.hitT = .2; if (by && by.me && !c.me) score += Math.round(v * 2); for (let i = 0; i < 2; i++) debris.push({ x: c.x, y: c.y, vx: PP.rnd(-60, 60), vy: PP.rnd(-60, 60), t: PP.rnd(.5, 1.2), c: PP.pick([COLS[c.i % 8][0], '#555', '#9e9e9e']) });
  if (c.hp <= 0) { c.dead = true; c.hp = 0; PP.burst(c.x, c.y, 20, ['#ff9a3c', '#ffd23f', '#555'], 80, .8, 0); if (!c.me) { if (by && by.me) { score += 150; msg = 'WRECKED! +150'; msgT = 1; } PP.sfx('boom'); } } }
const CRO = art('dscrowd', 660, 48, c => { const r = ART.rnd(9); for (const row of [0, 1]) for (let i = 0; i < 45; i++) { const x = i * 15 + row * 7, y = row * 14, f = ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a', '#f4f0ff', '#c87aff'][Math.floor(r() * 6)], sk = ['#f8d0a8', '#c88c5c', '#ffe0c0', '#8a5a3c'][Math.floor(r() * 4)], h = ['#5a3420', '#2a2030', '#e8b040', '#c8582a'][Math.floor(r() * 4)]; el(c, x + 7, y + 25, 8, 10, K); el(c, x + 7, y + 26, 6, 9, f); if (r() < .3) { line(c, x + 1, y + 24, x, y + 10, K, 4); line(c, x + 1, y + 24, x, y + 10, sk, 2); line(c, x + 13, y + 24, x + 14, y + 10, K, 4); line(c, x + 13, y + 24, x + 14, y + 10, sk, 2); } oe(c, x + 7, y + 14, 5, 6, sk); el(c, x + 7, y + 10, 5, 3, h); Q(c, x + 5, y + 14, 1, 2, K); Q(c, x + 9, y + 14, 1, 2, K); } });
function drawArena() { ART.pace(); ART.bg('dsar', c => { Q(c, 0, 0, W, H, '#33285c'); for (let y = 0; y < 22; y += 5) Q(c, 0, y, W, 1, '#443874'); Q(c, AR.x - 9, AR.y - 8, AR.w + 18, AR.h + 17, K); Q(c, AR.x, AR.y, AR.w, AR.h, '#b87c4c'); const r = ART.rnd(21); for (let k = 0; k < 40; k++) el(c, AR.x + r() * AR.w, AR.y + r() * AR.h, 10 + r() * 26, 4 + r() * 9, k % 2 ? '#c08656' : '#ac7040'); for (let k = 0; k < 7; k++) { const x = AR.x + 40 + r() * (AR.w - 80), y = AR.y + 30 + r() * (AR.h - 60), w = 40 + r() * 60; for (let q = 0; q < 130; q++) { const a = q * .048; [0, 5].forEach(o => Q(c, x + Math.cos(a) * (w + o), y + Math.sin(a) * (w + o) * .5, 2, 1, '#9c6238')); } } for (let k = 0; k < 700; k++) Q(c, AR.x + r() * AR.w, AR.y + r() * AR.h, 1 + r() * 2, 1, k % 3 ? '#a4683c' : '#d8a070'); for (let k = 0; k < 18; k++) { const x = AR.x + 8 + r() * (AR.w - 16), y = AR.y + 8 + r() * (AR.h - 16); el(c, x, y, 2, 1, '#8a5430'); el(c, x, y - 1, 1, 1, '#e8b888'); } Q(c, AR.x, AR.y, AR.w, 4, '#96603a'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); });
  g.save(); g.beginPath(); g.rect(0, 0, W, 17); g.clip(); g.drawImage(CRO, -3 + Math.sin(PP.time * .7), -2 + (state === 'play' ? Math.abs(Math.sin(PP.time * 7)) * -2.4 : 0), 330, 24); g.restore(); if (marks) g.drawImage(marks, 0, 0, W, H); const ty = art('dstyre', 30, 27, c => { el(c, 15, 15, 14, 12, K); el(c, 15, 13, 12, 10, '#4a4664'); el(c, 13, 10, 8, 5, '#6e6a90'); el(c, 15, 13, 6, 5, K); el(c, 15, 14, 4, 3, '#2a2440'); }), tr = art('dstyrer', 30, 27, c => { el(c, 15, 15, 14, 12, K); el(c, 15, 13, 12, 10, '#f0483e'); el(c, 13, 10, 8, 5, '#ff9a88'); el(c, 15, 13, 6, 5, K); el(c, 15, 14, 4, 3, '#2a2440'); }); const put = (x, y, k) => ART.put(k % 4 === 0 ? tr : ty, x, y, .31);
  let k = 0; for (let x = AR.x - 4; x <= AR.x + AR.w + 5; x += 8) put(x, AR.y - 3.4, k++); for (let y = AR.y + 4; y < AR.y + AR.h; y += 7.6) { put(AR.x - 4, y, k); put(AR.x + AR.w + 4, y, k++); } for (let x = AR.x - 4; x <= AR.x + AR.w + 5; x += 8) put(x, AR.y + AR.h + 3, k++); }
const smokeFx = d => { if (d.c.length > 7) { const z = 2 + (1 - Math.min(1, d.t)) * 5; g.globalAlpha = Math.min(.55, d.t); g.fillStyle = d.c.slice(0, 7) === '#333333' ? '#3a3450' : '#8a849c'; g.beginPath(); g.arc(d.x, d.y, z, 0, 7); g.fill(); g.globalAlpha = 1; } else { g.save(); g.translate(d.x, d.y); g.rotate(d.t * 9); PP.rect(-2, -1.6, 4, 3.2, K); PP.rect(-1.4, -1, 2.8, 2, d.c); g.restore(); } };
function draw() {
  drawArena();
  if (state === 'title') { [[70, 150, .3, 1, 1], [250, 152, 2.9, 3, 2], [160, 40, 1.4, 4, 0]].forEach(([x, y, a, i, w], k) => { const p = Math.sin(PP.time * 1.6 + k) * 8; ART.shade(x + Math.cos(a) * p + 2, y + Math.sin(a) * p + 3, 13, 9, .28); ART.put(carA(i, w), x + Math.cos(a) * p, y + Math.sin(a) * p, .5, { rot: a }); }); ART.title(['DERBY', 'SMASH'], 42, ['#ff9a3c', '#ffd23f'], PP.time, 5); if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START YOUR ENGINE' : 'PRESS SPACE TO START YOUR ENGINE', W / 2, 132, { a: 'c', c: '#fff', sh: K }); if (best.best) PP.text('BEST ' + best.best + '  (ROUND ' + best.round + ')', W / 2, 146, { a: 'c', c: '#ffe88a', sh: K }); PP.text(PP.isTouch ? '' : 'ARROWS DRIVE  SPACE BOOST', W / 2, 176, { a: 'c', c: '#fff', sh: K }); return; }
  for (const it of items) { if (it.dead || (it.t < 3 && Math.sin(PP.time * 20) > 0)) continue; const by = Math.sin(PP.time * 4 + it.x) * 1.4; ART.shade(it.x, it.y + 7, 7, 2.4, .28); ART.glow(it.x, it.y + by, 17, it.k === 'fix' ? '#ffffff' : '#5ae8ff', .55); ART.put(art('dsit' + it.k, 42, 42, c => { Q(c, 0, 3, 42, 36, K); Q(c, 3, 0, 36, 42, K); if (it.k === 'fix') { Q(c, 3, 3, 36, 36, '#f4f6ff'); Q(c, 3, 3, 36, 6, '#ffffff'); Q(c, 3, 33, 36, 6, '#b8c4e4'); Q(c, 16, 9, 10, 24, '#f0483e'); Q(c, 9, 16, 24, 10, '#f0483e'); Q(c, 16, 9, 10, 3, '#ff9a88'); } else { Q(c, 3, 3, 36, 36, '#3a9af0'); Q(c, 3, 3, 36, 6, '#a4dcff'); Q(c, 3, 33, 36, 6, '#2a68b8'); tri(c, [[25, 5], [10, 23], [19, 23], [16, 37], [32, 18], [23, 18]], K); tri(c, [[24, 8], [13, 21], [21, 21], [19, 31], [29, 20], [21, 20]], '#fff4a0'); } }), it.x, it.y + by, .34, { rot: Math.sin(PP.time * 3) * .1 }); }
  for (const d of debris) if (d.c.length <= 7) smokeFx(d);
  cars.filter(c => c.dead).concat(cars.filter(c => !c.dead)).forEach(c => {
    const ca = Math.cos(c.a), sa = Math.sin(c.a); g.save(); g.translate(c.x + 1.6, c.y + 2.6); g.rotate(c.a); PP.rect(-12.6, -8, 25.2, 16, 'rgba(40,20,40,.32)'); g.restore(); if (c.boost > 0) { ART.glow(c.x - ca * 15, c.y - sa * 15, 14, '#5ac8ff', .8); g.save(); g.translate(c.x, c.y); g.rotate(c.a); const h = 9 + Math.random() * 8; [-3.6, 3.6].forEach(y => { tri(g, [[-12, y - 2.4], [-12, y + 2.4], [-12 - h, y]], '#3a9aff'); tri(g, [[-12, y - 1.2], [-12, y + 1.2], [-12 - h * .6, y]], '#e8fbff'); }); g.restore(); } ART.put(carA(c.i % 8, c.dead ? 3 : c.hp < 34 ? 2 : c.hp < 67 ? 1 : 0), c.x, c.y, .335, { rot: c.a, flash: c.hitT > .1 }); if (c.me && !c.dead) { g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,226,100,.75)'; g.beginPath(); g.arc(c.x, c.y, 17 + Math.sin(PP.time * 5), 0, 7); g.stroke(); } if (c.dead && Math.random() < .5) ART.glow(c.x + 6 * ca, c.y + 6 * sa, 9, '#ff8a3a', .7);
    if (!c.dead && c.hp < 40 && Math.random() < .3) debris.push({ x: c.x, y: c.y, vx: PP.rnd(-10, 10), vy: -20, t: .6, c: '#55555599' });
    if (c.dead && Math.random() < .2) debris.push({ x: c.x + PP.rnd(-4, 4), y: c.y, vx: 0, vy: -15, t: .8, c: '#33333399' });
    if (!c.dead && !c.me) { ART.bar(c.x - 9, c.y - 18, 18, 4, c.hp / 100, c.hp > 50 ? '#5fd35f' : c.hp > 25 ? '#ffd23f' : '#e0503a'); }
    if (c.me && !c.dead) { const y = c.y - 25 + Math.sin(PP.time * 6) * 1.3; tri(g, [[c.x - 5.6, y - 1], [c.x + 5.6, y - 1], [c.x, y + 6.6]], K); tri(g, [[c.x - 3.8, y], [c.x + 3.8, y], [c.x, y + 5]], '#ffd23f'); }
  });
  for (const d of debris) if (d.c.length > 7) smokeFx(d);
  PP.drawParts();
  const me = cars.find(c => c.me);
  const BX = (x, w) => PP.box(x, 2, w, 16, '#24285c', K, '#7a8ad8'); BX(4, 92); ART.bar(8, 5, 64, 10, me.hp / 100, me.hp > 50 ? '#5fd35f' : me.hp > 25 ? '#ffd23f' : '#e0503a'); PP.text('HP', 76, 6, { c: '#fff' });
  BX(152, 70); PP.text('' + score, 187, 6, { a: 'c', c: '#fff' }); BX(W - 96, 92); PP.text('R' + round + '  CARS ' + cars.filter(c => !c.me && !c.dead).length, W - 8, 6, { a: 'r', c: '#ffd23f' }); BX(99, 50); PP.text('NOS ' + (me.nos || 0), 124, 6, { a: 'c', c: '#7fe3ff' });
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', c: '#ffd23f', s: msg.startsWith('ROUND ') && !msg.includes('CLEAR') ? 3 : 1, sh: '#000' });
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(30,20,60,.55)'); ART.panel(60, 42, 200, 132); PP.rect(62, 44, 196, 26, '#ffb0a0'); PP.text('WRECKED!', W / 2, 49, { a: 'c', c: K, s: 2 }); PP.text('SCORE ' + score, W / 2, 82, { a: 'c', c: '#c8501a', s: 2 }); PP.text('YOU REACHED ROUND ' + round, W / 2, 110, { a: 'c', c: K }); PP.text('BEST ' + best.best, W / 2, 125, { a: 'c', c: '#2f5ad0' }); if (cd <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO PLAY AGAIN' : 'PRESS SPACE TO PLAY AGAIN', W / 2, 152, { a: 'c', c: '#5a5a8a' }); }
  PP.drawV();
}
PP.loop(update, draw);

/* Frog Pond - an original Pixel Pocket game */
const W = 320, H = 180, HOP = 74, TONGUE = 46;
const g = ART.start(W, H, '#2a6a7a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('frog-pond', { open: 1, stars: {}, skin: 0 });
const save = () => PP.save('frog-pond', S);
const PONDS = [
  { n: 'MORNING DEW', goal: 8, pads: 22, old: 0, drift: 0, pike: 0, gap: 0, time: 45, tip: 'TAP A PAD TO HOP. TAP A FLY TO CATCH IT!' },
  { n: 'REED BED', goal: 9, pads: 21, old: .2, drift: 0, pike: 0, gap: 0, time: 45, tip: 'YELLOW PADS SINK - DON\'T STAY LONG!' },
  { n: 'LILY LANE', goal: 10, pads: 20, old: .2, drift: 0, pike: 1, gap: 9, time: 45, tip: 'RIPPLES? A PIKE IS COMING - HOP AWAY!' },
  { n: 'MILL POND', goal: 11, pads: 19, old: .25, drift: 6, pike: 1, gap: 8, time: 48, tip: 'THESE PADS DRIFT ON THE CURRENT' },
  { n: 'WILLOW BEND', goal: 12, pads: 18, old: .3, drift: 7, pike: 1, gap: 7, time: 48 },
  { n: 'MOSSY HOLLOW', goal: 13, pads: 18, old: .35, drift: 0, pike: 2, gap: 7.5, time: 50 },
  { n: 'SUNSET MARSH', goal: 14, pads: 17, old: .35, drift: 8, pike: 1, gap: 6, time: 50 },
  { n: 'FOGGY FEN', goal: 15, pads: 17, old: .4, drift: 0, pike: 2, gap: 6.5, time: 50 },
  { n: 'STORMY WATER', goal: 16, pads: 16, old: .4, drift: 9, pike: 2, gap: 6, time: 52 },
  { n: 'KINGS LAKE', goal: 18, pads: 16, old: .45, drift: 8, pike: 2, gap: 5.5, time: 55 },
];
const SKINS = [
  { n: 'MEADOW', b: '#5ab048', d: '#3a7a2a', l: '#a8e070', e: '#ffe066', need: 0 },
  { n: 'TREE', b: '#7ad84a', d: '#3a9a2a', l: '#c8f88a', e: '#ff4a3a', need: 6 },
  { n: 'BERRY', b: '#e8485a', d: '#9a2a3a', l: '#ff98a0', e: '#1a1a1a', need: 12 },
  { n: 'SKY', b: '#4a9ae8', d: '#2a5aa8', l: '#a8d8ff', e: '#1a1a1a', need: 20 },
  { n: 'GOLDEN', b: '#ffc83a', d: '#c8882a', l: '#fff0a0', e: '#1a1a1a', need: 28 },
];
let state = 'menu', Lv, P, pads, flies, pikes, frog, caught, lives, lost, tLeft, ended, endT, msgT, spawnT, BOT = null, clock = 0;
const reeds = [], glints = [];
for (let i = 0; i < 46; i++) { const side = i % 3; reeds.push(side === 0 ? { x: 2 + Math.random() * 12, y: 20 + Math.random() * 158 } : side === 1 ? { x: 306 + Math.random() * 12, y: 20 + Math.random() * 158 } : { x: Math.random() * 320, y: 13 + Math.random() * 6 }); reeds[i].h = 8 + Math.random() * 10; reeds[i].ph = Math.random() * 6; reeds[i].cat = Math.random() < .4; }
for (let i = 0; i < 40; i++) glints.push({ x: Math.random() * 320, y: 16 + Math.random() * 164, ph: Math.random() * 6, w: 3 + Math.random() * 5 });
const totalStars = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
function padPos(p) { return p.x0 + (P.drift && !p.home ? Math.sin(clock * .6 + p.y * .015) * P.drift : 0); }
function genPads(p) {
  const reach = HOP - p.drift - 4;
  for (let tries = 0; tries < 300; tries++) {
    const pads = [{ x0: 160, x: 160, y: 160, r: 15, home: 1, sink: 0, load: 0, gone: 0, rot: -1.57 }];
    let guard = 0;
    while (pads.length < p.pads && guard++ < 4000) {
      const r = 10 + Math.random() * 5, x = 26 + p.drift + Math.random() * (268 - p.drift * 2), y = 30 + Math.random() * 120;
      if (pads.some(q => Math.hypot(q.x0 - x, q.y - y) < q.r + r + 8)) continue;
      pads.push({ x0: x, x, y, r, old: Math.random() < p.old, sink: 0, load: 0, gone: 0, fl: Math.random() < .18, rot: Math.random() * 6.28 });
    }
    if (pads.length < p.pads) continue;
    const seen = new Set([0]), st = [0];
    while (st.length) { const i = st.pop(); pads.forEach((q, j) => { if (!seen.has(j) && !q.old && Math.hypot(q.x0 - pads[i].x0, q.y - pads[i].y) <= reach) { seen.add(j); st.push(j); } }); }
    // every pad (old too) must touch the solid network
    if (pads.every((q, j) => seen.has(j) || pads.some((o, k) => seen.has(k) && Math.hypot(q.x0 - o.x0, q.y - o.y) <= reach))) return pads;
  }
  return null;
}
function start(i) {
  Lv = i; P = PONDS[i]; clock = 0; pads = genPads(P); flies = []; caught = 0; lives = 3; lost = 0; tLeft = P.time; ended = 0; endT = 0; spawnT = 0; msgT = P.tip ? 4 : 0;
  pikes = []; for (let k = 0; k < P.pike; k++) pikes.push({ st: 'idle', t: 3 + k * P.gap / 2 + Math.random() * 2, pad: null, k });
  frog = { pad: 0, x: 160, y: 160, a: -1.57, hop: 0, from: null, to: 0, tong: 0, tx: 0, ty: 0, dead: 0, blink: 0 };
  for (let k = 0; k < 2; k++) spawnFly(0);
  state = 'play'; PP.parts.length = 0; PP.sfx('click');
}
function spawnFly(dragon) {
  const x = 30 + Math.random() * 260, y = 30 + Math.random() * 120;
  flies.push({ x, y, tx: x, ty: y, drag: dragon, life: dragon ? 7 : 99, ph: Math.random() * 6, sp: dragon ? 75 : 26 + Lv * 2 });
}
function usable(p) { return !p.gone && p.sink < .5; }
function hopTo(j) {
  const p = pads[j], f = frog; if (f.hop || f.dead || j === f.pad || !usable(p)) return false;
  const d = Math.hypot(p.x - f.x, p.y - f.y); if (d > HOP) { PP.floatText('TOO FAR', p.x, p.y - 12, '#ffd0d0'); return false; }
  f.from = { x: f.x, y: f.y }; f.to = j; f.hop = .001; f.a = Math.atan2(p.y - f.y, p.x - f.x); f.tong = 0;
  PP.sfx('jump'); return true;
}
function lick(fl) {
  const f = frog; if (f.hop || f.dead || f.tong) return false;
  if (Math.hypot(fl.x - f.x, fl.y - f.y) > TONGUE) { PP.floatText('TOO FAR', fl.x, fl.y - 8, '#ffd0d0'); return false; }
  f.tong = .001; f.tx = fl.x; f.ty = fl.y; f.a = Math.atan2(fl.y - f.y, fl.x - f.x);
  flies.splice(flies.indexOf(fl), 1); const v = fl.drag ? 3 : 1; caught += v;
  PP.sfx(fl.drag ? 'power' : 'pop'); PP.floatText('+' + v, fl.x, fl.y - 6, fl.drag ? '#7ae8ff' : '#ffe066');
  if (caught >= P.goal) win(); return true;
}
function splash(why) {
  const f = frog; if (f.dead) return; f.dead = 1.2; lives--; lost++;
  PP.burst(f.x, f.y, 18, ['#c8f0ff', '#8ad0f0', '#ffffff'], 70, .7, 160); PP.sfx('hit'); PP.shake(3);
  PP.floatText(why, f.x, f.y - 14, '#fff');
  if (lives <= 0) { ended = 'fail'; endT = 0; PP.sfx('lose'); }
}
function win() {
  ended = 'win'; endT = 0; PP.sfx('win');
  const st = 1 + (lost === 0 ? 1 : 0) + (tLeft >= P.time * .35 ? 1 : 0);
  S.stars[Lv] = Math.max(S.stars[Lv] || 0, st); S.open = Math.max(S.open, Math.min(PONDS.length, Lv + 2)); save();
}
const MUS_G = PP.genSong('frog-pond', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') return;
  clock += dt; if (msgT > 0) msgT -= dt;
  for (const p of pads) p.x = padPos(p);
  if (ended) { endT += dt; return; }
  tLeft -= dt; if (tLeft <= 0) { tLeft = 0; ended = 'time'; endT = 0; PP.sfx('lose'); return; }
  const f = frog;
  // pads: old ones sink while loaded
  pads.forEach((p, j) => {
    if (!p.old) return;
    const on = f.pad === j && !f.hop && !f.dead;
    if (p.gone > 0) { p.gone -= dt; p.sink = 1; if (p.gone <= 0) { p.gone = 0; p.sink = 0; p.load = 0; } return; }
    if (on) p.load += dt; else if (p.sink === 0) p.load = Math.max(0, p.load - dt * .5);
    if (p.load > 1.1) { p.sink = Math.min(1, p.sink + dt * .8); if (p.sink >= 1) { p.gone = 4; if (on) splash('SPLASH!'); } }
  });
  // frog
  if (f.dead) { f.dead -= dt; if (f.dead <= 0 && lives > 0) { f.dead = 0; f.pad = 0; f.hop = 0; f.x = pads[0].x; f.y = pads[0].y; PP.sfx('click'); } }
  else if (f.hop) {
    f.hop += dt / .32; const p = pads[f.to];
    const k = Math.min(1, f.hop); f.x = f.from.x + (p.x - f.from.x) * k; f.y = f.from.y + (p.y - f.from.y) * k;
    if (f.hop >= 1) { f.hop = 0; f.pad = f.to; if (!usable(p)) splash('SPLASH!'); else { PP.burst(f.x, f.y + 2, 5, ['#a8e8ff', '#fff'], 30, .3, 0); PP.sfx('tick'); } }
  } else { const p = pads[f.pad]; f.x = p.x; f.y = p.y; }
  if (f.tong) { f.tong += dt / .22; if (f.tong >= 1) f.tong = 0; }
  if (!f.dead && Math.random() < dt * .4) f.blink = .15; if (f.blink > 0) f.blink -= dt;
  // flies
  spawnT -= dt;
  const want = 2 + (Lv >= 4 ? 1 : 0);
  if (spawnT <= 0 && flies.length < want) { spawnFly(Lv >= 1 && Math.random() < .14 + Lv * .01); spawnT = 2.2 + Math.random(); }
  for (const fl of flies) {
    fl.life -= dt; fl.ph += dt * 30;
    const d = Math.hypot(fl.tx - fl.x, fl.ty - fl.y);
    const fd = Math.hypot(fl.x - frog.x, fl.y - frog.y);
    if (fd < 34 && !fl.shy && !frog.hop) { fl.shy = 1; const a = Math.atan2(fl.y - frog.y, fl.x - frog.x) + (Math.random() - .5); fl.tx = Math.max(24, Math.min(296, fl.x + Math.cos(a) * 40)); fl.ty = Math.max(28, Math.min(152, fl.y + Math.sin(a) * 40)); }
    if (fd > 60) fl.shy = 0;
    if (d < 4) { const r = fl.drag ? 70 : 34; fl.tx = Math.max(24, Math.min(296, fl.x + (Math.random() - .5) * r * 2)); fl.ty = Math.max(28, Math.min(152, fl.y + (Math.random() - .5) * r * 2)); }
    else { fl.x += (fl.tx - fl.x) / d * fl.sp * dt; fl.y += (fl.ty - fl.y) / d * fl.sp * dt; }
    if (fl.life < 0) { fl.ty = -20; fl.tx = fl.x; }
  }
  flies = flies.filter(fl => fl.y > -10);
  // pikes
  for (const pk of pikes) {
    pk.t -= dt;
    if (pk.st === 'idle' && pk.t <= 0) {
      const cand = pads.map((p, j) => j).filter(j => j !== 0 && usable(pads[j]) && !pikes.some(o => o !== pk && o.pad === j));
      const tgt = !f.dead && f.pad !== 0 && Math.random() < .7 && cand.includes(f.pad) ? f.pad : PP.pick(cand);
      if (tgt === undefined) { pk.t = 1; continue; }
      pk.st = 'warn'; pk.pad = tgt; pk.t = 1.35 - Lv * .02;
    } else if (pk.st === 'warn' && pk.t <= 0) {
      pk.st = 'snap'; pk.t = .5; const p = pads[pk.pad];
      PP.burst(p.x, p.y, 14, ['#c8f0ff', '#fff', '#8ad0f0'], 60, .5, 150); PP.sfx('boom'); PP.shake(2);
      if (f.pad === pk.pad && !f.hop && !f.dead) splash('CHOMP!');
    } else if (pk.st === 'snap' && pk.t <= 0) { pk.st = 'idle'; pk.pad = null; pk.t = P.gap * (.75 + Math.random() * .5); }
  }
  // input
  if (BOT) { BOT(); return; }
  if (PP.ptr.hit && !(PP.ptr.y < 13 && PP.ptr.x > W - 22)) {
    const px = PP.ptr.x, py = PP.ptr.y;
    const fl = flies.filter(q => Math.hypot(q.x - px, q.y - py) < 11).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    if (fl && Math.hypot(fl.x - f.x, fl.y - f.y) <= TONGUE + 4) lick(fl);
    else { const j = pads.findIndex(p => Math.hypot(p.x - px, p.y - py) < p.r + 4); if (j >= 0) hopTo(j); else if (fl) lick(fl); }
  }
  const dirs = [['ArrowLeft', Math.PI], ['ArrowRight', 0], ['ArrowUp', -Math.PI / 2], ['ArrowDown', Math.PI / 2]];
  for (const [k, ang] of dirs) if (PP.hit(k)) {
    let best = -1, bs = 1e9;
    pads.forEach((p, j) => { if (j === f.pad || !usable(p)) return; const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy); if (d > HOP) return; let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = 2 * Math.PI - da; if (da > 1) return; const s = d + da * 40; if (s < bs) { bs = s; best = j; } });
    if (best >= 0) hopTo(best);
  }
  if (PP.hit('Space')) { const fl = flies.filter(q => Math.hypot(q.x - f.x, q.y - f.y) <= TONGUE).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (fl) lick(fl); }
}
/* ---------- drawing ---------- */
function disc(x, y, r, c) { ART.puff(x, y, r, c); }
function water() { ART.pace(); still('fpw', c => { const r = ART.rnd(9); ART.sky(c, 0, 0, 960, 540, '#2fa0b4', '#1c6a94', 12); for (let k = 0; k < 170; k++) { const x = r() * 960, y = 60 + r() * 470; Q(c, x, y, 10 + r() * 34, 2, k % 2 ? 'rgba(190,250,255,.22)' : 'rgba(10,50,90,.2)'); } for (let k = 0; k < 12; k++) { const x = 90 + r() * 780, y = 100 + r() * 400; el(c, x, y, 14 + r() * 20, 6 + r() * 8, 'rgba(12,60,90,.22)'); }
    const bank = (x, y, w, h) => Q(c, x, y, w, h, '#6abe4a'); Q(c, 0, 0, 960, 66, '#2a6a3a'); Q(c, 0, 30, 54, 510, '#2a6a3a'); Q(c, 906, 30, 54, 510, '#2a6a3a'); for (let x = 0; x < 960; x += 14) el(c, x, 58, 10, 8 + r() * 5, '#2a6a3a'); for (let y = 60; y < 540; y += 14) { el(c, 46, y, 8 + r() * 5, 10, '#2a6a3a'); el(c, 914, y, 8 + r() * 5, 10, '#2a6a3a'); } bank(0, 0, 960, 56); bank(0, 30, 42, 510); bank(918, 30, 42, 510); for (let x = 0; x < 960; x += 14) el(c, x, 52, 9, 6 + r() * 4, '#6abe4a'); for (let y = 60; y < 540; y += 14) { el(c, 40, y, 6 + r() * 4, 9, '#6abe4a'); el(c, 920, y, 6 + r() * 4, 9, '#6abe4a'); } for (let k = 0; k < 200; k++) { const e = k % 3, x = e === 0 ? r() * 960 : e === 1 ? r() * 38 : 922 + r() * 38, y = e === 0 ? 32 + r() * 18 : 40 + r() * 490; Q(c, x, y, 2, 5, k % 2 ? '#a4ec7a' : '#479a34'); } });
  for (const s of glints) { const a = .5 + .5 * Math.sin(clock * 1.5 + s.ph); PP.rect(s.x + Math.sin(clock * .4 + s.ph) * 4, s.y, s.w, 1, 'rgba(230,252,255,' + (a * .6).toFixed(2) + ')'); }
  for (const r of reeds) { const sw = Math.sin(clock * 1.3 + r.ph) * 1.5; line(g, r.x, r.y, r.x + sw, r.y - r.h, '#1e5a34', 2); line(g, r.x, r.y, r.x + sw, r.y - r.h, '#8ad85a', 1); if (r.cat) { PP.rect(r.x + sw - 2, r.y - r.h - 3, 4, 8, K); PP.rect(r.x + sw - 1.2, r.y - r.h - 2.2, 2.4, 6.4, '#a8683c'); } } }
const pdA = o => art('fppad' + o, 96, 96, c => { const [f, l, d] = o ? ['#d8c44a', '#fff08a', '#a08a2a'] : ['#4ab84a', '#8ae86a', '#2a8a3a']; el(c, 48, 48, 46, 46, '#1a4a34'); el(c, 48, 48, 43, 43, l); el(c, 48, 49, 40, 40, f); for (let k = 0; k < 8; k++) { const a = .5 + k * .76; line(c, 48, 48, 48 + Math.cos(a) * 37, 48 + Math.sin(a) * 37, d, 2); } el(c, 34, 30, 12, 6, 'rgba(255,255,255,.28)'); el(c, 48, 48, 5, 5, l); c.globalCompositeOperation = 'destination-out'; tri(c, [[46, 46], [98, 34], [98, 60]], '#000'); c.globalCompositeOperation = 'source-over'; line(c, 48, 47, 92, 36, '#1a4a34', 3); line(c, 48, 49, 92, 58, '#1a4a34', 3); if (o) [[30, 60], [58, 26], [60, 68]].forEach(([x, y]) => { el(c, x, y, 5, 4, '#8a6a2a'); el(c, x, y, 3, 2, '#5a4420'); }); });
const lilA = art('fplil', 60, 54, c => { for (const [a, f, r] of [[0, '#ff8ac0', 20], [1, '#ffb8dc', 14]]) for (let k = 0; k < 7; k++) { const q = k * .898 + a * .45, x = 30 + Math.cos(q) * r, y = 28 + Math.sin(q) * r * .75; el(c, x, y, 9, 7, K); el(c, x, y, 7, 5, f); } el(c, 30, 27, 10, 8, '#ffe8f4'); el(c, 30, 26, 5, 4, '#ffd23f'); });
function padDraw(p, j) { const sk = p.gone > 0 ? 1 : p.sink; if (sk >= 1) { if (p.gone > 0 && p.gone < 1.2) ART.put(pdA(1), p.x, p.y, p.r * .6 / 46, { a: (1.2 - p.gone) / 1.2 * .5, rot: p.rot }); return; } const r = p.r * (1 - sk * .35), x = p.x, y = p.y; ART.shade(x + 1, y + 3, r, r * .95, .28); ART.put(pdA(p.old ? 1 : 0), x, y, r / 45, { rot: p.rot, a: 1 - sk * .5 }); if (p.fl && !p.old) ART.put(lilA, x - r * .4, y + r * .35, .27); if (p.old && p.load > .2 && sk < 1) ART.bar(x - 9, y - r - 6, 18, 5, Math.min(1, p.load / 1.1), '#ff8a3a'); }
const fgA = (i, leap, bl) => art('fpf' + i + leap + bl, 90, 96, c => { const k = SKINS[i], n = q => parseInt(k.b.slice(q, q + 2), 16), l = 'rgb(' + [1, 3, 5].map(q => Math.round(n(q) + (255 - n(q)) * .4)).join() + ')', o = '#12301e'; const leg = (P, f, w) => { for (let q = 0; q < P.length - 1; q++) line(c, P[q][0], P[q][1], P[q + 1][0], P[q + 1][1], f, w); }; for (const s of [-1, 1]) { const X = v => 45 + s * v, B = leap ? [[14, 58], [22, 74], [18, 90]] : [[16, 58], [30, 66], [22, 78]], F9 = leap ? [[14, 38], [26, 22]] : [[14, 40], [28, 42]]; const m = A => A.map(([a, b]) => [X(a), b]); leg(m(B), o, 14); leg(m(F9), o, 10); leg(m(B), k.d, 9); leg(m(F9), k.d, 6); const e = m(B)[2]; el(c, e[0] + s * 3, e[1], 9, 5, o); el(c, e[0] + s * 3, e[1], 6, 3, k.b); const e2 = m(F9)[1]; el(c, e2[0], e2[1], 6, 5, o); el(c, e2[0], e2[1], 4, 3, k.b); } el(c, 45, 52, 22, 25, o); el(c, 45, 52, 19, 22, k.b); el(c, 45, 58, 11, 13, k.l); el(c, 38, 44, 7, 4, l); el(c, 45, 32, 20, 15, o); el(c, 45, 32, 17, 12, k.b); for (const s of [-1, 1]) { el(c, 45 + s * 12, 25, 10, 10, o); el(c, 45 + s * 12, 25, 8, 8, k.b); if (bl) Q(c, 45 + s * 12 - 5, 24, 11, 3, o); else { el(c, 45 + s * 12, 24, 6, 6, k.e === '#1a1a1a' ? '#ffffff' : k.e); el(c, 45 + s * 12, 22, 3, 4, K); Q(c, 45 + s * 12 - 2, 19, 2, 2, '#fff'); } } [[36, 62], [54, 66], [50, 48]].forEach(([x, y]) => el(c, x, y, 2, 2, k.d)); });
function frogDraw(x, y, a, sc, sk, legs) { ART.put(fgA(SKINS.indexOf(sk), legs ? 1 : 0, frog && frog.blink > 0 ? 1 : 0), x, y, .235 * sc, { rot: a + Math.PI / 2 }); }
const pkA = art('fppk', 60, 72, c => { tri(c, [[10, 70], [6, 26], [20, 4], [40, 4], [54, 26], [50, 70]], K); tri(c, [[13, 70], [10, 27], [22, 8], [38, 8], [50, 27], [47, 70]], '#5a9a7a'); el(c, 24, 22, 7, 4, '#9ad8b0'); for (const x of [18, 42]) { el(c, x, 26, 6, 6, K); el(c, x, 26, 4, 4, '#ffe27a'); el(c, x, 27, 2, 3, K); } el(c, 30, 50, 18, 13, K); el(c, 30, 51, 15, 10, '#c8303e'); for (let k = 0; k < 5; k++) { tri(c, [[16 + k * 6, 40], [22 + k * 6, 40], [19 + k * 6, 47]], '#ffffff'); tri(c, [[16 + k * 6, 61], [22 + k * 6, 61], [19 + k * 6, 54]], '#ffffff'); } });
const flA = [0, 1].map(k => art('fpfl' + k, 42, 36, c => { for (const s of [-1, 1]) { el(c, 21 + s * 10, k ? 14 : 10, 9, k ? 5 : 8, K); el(c, 21 + s * 10, k ? 14 : 10, 7, k ? 3 : 6, '#e8fbff'); } el(c, 21, 20, 8, 10, K); el(c, 21, 20, 6, 8, '#4a4a6a'); el(c, 21, 12, 7, 6, K); el(c, 17, 11, 3, 3, '#ff5a4a'); el(c, 25, 11, 3, 3, '#ff5a4a'); })), dgA = [0, 1].map(k => art('fpdg' + k, 66, 60, c => { for (const s of [-1, 1]) for (const y of [16, 30]) { el(c, 33 + s * 17, y + (k ? 3 : 0), 14, k ? 4 : 6, K); el(c, 33 + s * 17, y + (k ? 3 : 0), 12, k ? 2 : 4, '#d0faff'); } Q(c, 29, 18, 9, 42, K); for (let q = 0; q < 6; q++) Q(c, 31, 20 + q * 6, 5, 5, q % 2 ? '#1a9ad8' : '#5ad8ff'); el(c, 33, 13, 9, 8, K); el(c, 33, 13, 7, 6, '#5ad8ff'); el(c, 28, 11, 3, 4, '#0c4a8a'); el(c, 38, 11, 3, 4, '#0c4a8a'); }));
function render() {
  if (state === 'menu') return menu();
  water();
  pads.forEach(padDraw);
  // pike warnings under pads
  for (const pk of pikes) {
    if (pk.st === 'warn') { const p = pads[pk.pad], k = 1 - pk.t / 1.35; g.globalAlpha = .25 + k * .4; disc(p.x, p.y + 3, 8 + k * 12, '#0a2a34'); g.globalAlpha = 1;
      for (let q = 0; q < 2; q++) { const rr = ((clock * 30 + q * 10) % 20) + p.r; g.strokeStyle = 'rgba(220,250,255,' + (.6 - rr / 60).toFixed(2) + ')'; g.beginPath(); g.ellipse(p.x, p.y, rr, rr * .7, 0, 0, 6.29); g.stroke(); }
      PP.text('!', p.x, Math.max(15, p.y - p.r - 12), { a: 'c', s: 2, c: '#ff5a4a', sh: K }); }
    if (pk.st === 'snap') { const p = pads[pk.pad], k = Math.sin(Math.min(1, (.5 - pk.t) / .5) * Math.PI); const hy = Math.round(p.y - k * 10);
ART.base(pkA, p.x, hy + 14, .42); for (let q = 0; q < 5; q++) ART.puff(p.x - 12 + q * 6, hy + 14 + (q % 2) * 2, 3, '#e8fbff'); }
  }
  // flies
  for (const fl of flies) {
    const y = fl.y + Math.sin(fl.ph * .2) * 1.5, wf = Math.sin(fl.ph) > 0 ? 0 : 1; ART.shade(fl.x, y + 8, 3, 1, .25); if (fl.drag) { ART.glow(fl.x, y, 13, '#8aeaff', .5); ART.put(dgA[wf], fl.x, y, .28, { rot: Math.atan2(fl.ty - fl.y, fl.tx - fl.x) + 1.57 }); } else ART.put(flA[wf], fl.x, y, .24); }
  // frog
  const f = frog, sk = SKINS[S.skin];
  if (!f.dead) {
    const arc = f.hop ? Math.sin(Math.min(1, f.hop) * Math.PI) : 0;
    if (f.hop) { g.globalAlpha = .35; disc(f.x, f.y + 3, 6, '#002a34'); g.globalAlpha = 1; }
    if (f.tong) { const k = Math.sin(f.tong * Math.PI), tx = f.x + (f.tx - f.x) * k, ty = f.y + (f.ty - f.y) * k; for (const [c9, w9] of [[K, 4], ['#ff6a9a', 2.4]]) { g.strokeStyle = c9; g.lineWidth = w9; g.beginPath(); g.moveTo(f.x + Math.cos(f.a) * 5, f.y + Math.sin(f.a) * 5); g.lineTo(tx, ty); g.stroke(); } disc(tx, ty, 2, '#ff4a7a'); }
    frogDraw(f.x, f.y - arc * 8, f.a, 1.25 + arc * .4, sk, !!f.hop);
  }
  PP.drawParts();
  if (P.n === 'SUNSET MARSH') { g.fillStyle = 'rgba(255,130,40,.16)'; g.fillRect(0, 12, W, H); }
  if (P.n === 'FOGGY FEN') for (let k = 0; k < 5; k++) { const fx = ((clock * (6 + k * 2) + k * 90) % 420) - 100; g.fillStyle = 'rgba(230,240,240,.16)'; g.fillRect(Math.round(fx), 24 + k * 30, 120, 14); g.fillRect(Math.round(fx) + 10, 21 + k * 30, 90, 20); }
  if (P.n === 'STORMY WATER') { g.fillStyle = 'rgba(20,30,70,.22)'; g.fillRect(0, 12, W, H); g.fillStyle = 'rgba(200,220,255,.45)'; for (let k = 0; k < 40; k++) { const rx = (k * 53 + clock * 60) % W, ry = (k * 37 + clock * 220) % (H - 12) + 12; g.fillRect(Math.round(rx), Math.round(ry), 1, 4); } }
  // HUD
  ART.hud(12);
  PP.text((Lv + 1) + '. ' + P.n, 3, 3, { c: '#ffe066' });
  ART.put(flA[0], 150, 6, .24);
  PP.text(Math.min(caught, P.goal) + '/' + P.goal, 157, 3, { c: '#fff' });
  const tc = tLeft < 10 ? '#ff8a7a' : '#fff';
  PP.text(Math.ceil(tLeft), 212, 3, { c: tc });
  for (let i = 0; i < 3; i++) ART.heart(250 + i * 11, 6, i < lives, .45);
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#8ad4ff' })) { state = 'menu'; return; }
  if (msgT > 0 && P.tip && !ended) { ART.panel(24, 149, 272, 20, '#24285c'); PP.text(P.tip, 160, 156, { a: 'c', c: '#fff' }); }
  if (ended && endT > .5) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(60, 38, 200, 98, '#24285c'); PP.rect(61, 39, 198, 22, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'POND CLEARED!' : ended === 'time' ? 'SUNSET - OUT OF TIME' : 'OUT OF HOPS', 160, ended === 'win' ? 43 : 46, { a: 'c', s: ended === 'win' ? 2 : 1, c: K });
    if (ended === 'win') { const st = 1 + (lost === 0 ? 1 : 0) + (tLeft >= P.time * .35 ? 1 : 0); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 66 + 6.8, i < st, 0.88);
      PP.text(st < 3 ? (lost ? 'NO SPLASHES' : 'BE FASTER') + ' FOR MORE STARS' : 'PERFECT HOPPING!', 160, 88, { a: 'c', c: '#c8e8d0' }); }
    else PP.text('CAUGHT ' + caught + ' OF ' + P.goal + ' FLIES', 160, 72, { a: 'c', c: '#c8e8d0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#8ad4ff' })) start(Lv);
    if (PP.button('PONDS', 132, 108, 56, 20, { fill: '#c4cce8' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < PONDS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#8ae06a' })) start(Lv + 1);
  }
}
function menu() {
  clock += 1 / 60; water();
  const ts = totalStars();
  ART.title(['FROG POND'], 22, ['#b8f86a'], clock, 3);
  for (let i = 0; i < PONDS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 24 + c * 56, y = 54 + r * 40, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 36, { fill: op ? '#8ae06a' : '#c4cce8', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 4, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) ART.star(x + 16 + j * 10, y + 24 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 26, y + 15, { a: 'c', c: '#6a7a7a' }); }
  ART.star(80, 158, 1, .45); PP.text(String(ts), 72, 155, { a: 'r', c: '#ffd23f', sh: K }); PP.text('YOUR FROG', 24, 141, { c: '#fff', sh: K });
  for (let i = 0; i < SKINS.length; i++) { const sk = SKINS[i], x = 90 + i * 44, y = 136, un = ts >= sk.need;
    if (PP.button('', x, y, 40, 30, { fill: S.skin === i ? '#ffe066' : un ? '#2a5a5a' : '#2a3a3a', disabled: !un }) && un) { S.skin = i; save(); }
    if (un) frogDraw(x + 20, y + 14, -Math.PI / 2, 1, sk, false); else { PP.rect(x + 2, y + 2, 36, 25, '#4a5078'); ART.star(x + 12, y + 15, 1, .45); PP.text(String(sk.need), x + 19, y + 12, { c: '#ffffff' }); } }
}
PP.loop(update, render);

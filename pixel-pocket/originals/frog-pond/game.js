/* Frog Pond - an original Pixel Pocket game */
const W = 320, H = 180, HOP = 74, TONGUE = 46;
PP.screen(W, H, '#2a6a7a');
const g = PP.x, K = '#000';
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
function disc(x, y, r, c) { g.fillStyle = c; for (let dy = -Math.floor(r); dy <= r; dy++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); g.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); } }
function water() {
  const gr = g.createLinearGradient(0, 12, 0, H); gr.addColorStop(0, '#2a7a8a'); gr.addColorStop(1, '#1a5a6a'); g.fillStyle = gr; g.fillRect(0, 12, W, H);
  for (const s of glints) { const a = .5 + .5 * Math.sin(clock * 1.5 + s.ph); g.fillStyle = 'rgba(200,240,255,' + (a * .35).toFixed(2) + ')'; g.fillRect(Math.round(s.x + Math.sin(clock * .4 + s.ph) * 4), Math.round(s.y), Math.round(s.w), 1); }
  // banks
  PP.rect(0, 12, W, 8, '#4a7a2a'); PP.rect(0, 19, W, 2, '#3a6a2a'); PP.rect(0, 12, 14, H, '#4a7a2a'); PP.rect(306, 12, 14, H, '#4a7a2a'); PP.rect(14, 20, 2, H, '#3a6a2a'); PP.rect(304, 20, 2, H, '#3a6a2a');
  for (const r of reeds) { const sw = Math.sin(clock * 1.3 + r.ph) * 1.5; g.fillStyle = '#6aa83a'; g.fillRect(Math.round(r.x + sw * .5), Math.round(r.y - r.h), 1, Math.round(r.h)); g.fillStyle = '#8ac84a'; g.fillRect(Math.round(r.x + sw), Math.round(r.y - r.h), 1, 3); if (r.cat) { g.fillStyle = '#7a4a2a'; g.fillRect(Math.round(r.x + sw) - 1, Math.round(r.y - r.h) - 1, 3, 5); } }
}
function padDraw(p, j) {
  const sk = p.gone > 0 ? 1 : p.sink; if (sk >= 1) { if (p.gone > 0 && p.gone < 1.2) { const a = (1.2 - p.gone) / 1.2; g.globalAlpha = a * .4; disc(p.x, p.y, p.r * .6, '#3a8a3a'); g.globalAlpha = 1; } return; }
  const r = p.r * (1 - sk * .35), x = p.x, y = p.y;
  // ripples / shadow
  disc(x + 1, y + 2, r, 'rgba(0,40,50,.35)');
  const base = p.old ? '#a8a83a' : '#3e9a36', rim = p.old ? '#c8c060' : '#6ac04e', vein = p.old ? '#8a882a' : '#2e7a2a';
  g.globalAlpha = 1 - sk * .5;
  disc(x, y, r, rim); disc(x, y + .5, r - 1, base);
  g.strokeStyle = vein; g.lineWidth = 1;
  for (let k = 0; k < 5; k++) { const a = p.rot + .9 + k * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); g.stroke(); }
  // notch
  g.fillStyle = '#226a7a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(p.rot - .25) * (r + 1), y + Math.sin(p.rot - .25) * (r + 1)); g.lineTo(x + Math.cos(p.rot + .25) * (r + 1), y + Math.sin(p.rot + .25) * (r + 1)); g.fill();
  if (p.old) { PP.rect(Math.round(x - r * .4), Math.round(y - r * .3), 2, 2, '#7a6a2a'); PP.rect(Math.round(x + r * .3), Math.round(y + r * .2), 2, 1, '#7a6a2a'); }
  if (p.fl && !p.old) { const fx = Math.round(x - r * .35), fy = Math.round(y + r * .3); PP.rect(fx - 2, fy, 5, 1, '#ff9ac8'); PP.rect(fx, fy - 2, 1, 5, '#ff9ac8'); PP.rect(fx - 1, fy - 1, 3, 3, '#ffc8e0'); PP.rect(fx, fy, 1, 1, '#ffe066'); }
  if (p.home) { PP.rect(Math.round(x) - 6, Math.round(y) + r - 4, 12, 1, 'rgba(255,255,255,.35)'); }
  g.globalAlpha = 1;
  if (p.old && p.load > .2 && sk < 1) { g.globalAlpha = .5 + .5 * Math.sin(clock * 20); PP.rect(Math.round(x) - 6, Math.round(y - r) - 4, Math.round(12 * Math.min(1, p.load / 1.1)), 2, '#ff8a3a'); g.globalAlpha = 1; }
}
function frogDraw(x, y, a, sc, sk, legs, tongue) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round((a + Math.PI / 2) / (Math.PI / 2)) * (Math.PI / 2)); g.scale(Math.round(sc * 4) / 4, Math.round(sc * 4) / 4);
  for (const pass of [0, 1]) {
  const R = (rx, ry, w, h, c) => { if (pass === 0) { g.fillStyle = '#0e2a1a'; g.fillRect(rx - 1, ry - 1, w + 2, h + 2); } else { g.fillStyle = c; g.fillRect(rx, ry, w, h); } };
  if (legs) { R(-7, 3, 3, 7, sk.d); R(4, 3, 3, 7, sk.d); R(-8, 9, 4, 2, sk.b); R(4, 9, 4, 2, sk.b); R(-6, -6, 2, 4, sk.d); R(4, -6, 2, 4, sk.d); }
  else { R(-8, 1, 3, 5, sk.d); R(5, 1, 3, 5, sk.d); R(-9, 5, 3, 2, sk.b); R(6, 5, 3, 2, sk.b); R(-7, -3, 2, 3, sk.d); R(5, -3, 2, 3, sk.d); }
  R(-5, -4, 10, 10, sk.d); R(-4, -5, 8, 12, sk.b); R(-5, -3, 10, 8, sk.b); R(-2, -1, 4, 5, sk.l);
  R(-5, -6, 4, 4, sk.b); R(1, -6, 4, 4, sk.b);
  if (pass === 0) continue;
  if (frog && frog.blink > 0) { R(-4, -5, 2, 1, K); R(2, -5, 2, 1, K); } else { R(-4, -5, 2, 2, sk.e); R(2, -5, 2, 2, sk.e); R(-4, -5, 1, 1, K); R(3, -5, 1, 1, K); }
  }
  g.restore();
}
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
      PP.rect(p.x - 7, hy, 14, 12, '#5a7a5a'); PP.rect(p.x - 6, hy - 3, 12, 4, '#6a8a6a'); PP.rect(p.x - 5, hy + 5, 10, 4, '#2a1a1a'); for (let t = 0; t < 4; t++) { PP.rect(p.x - 5 + t * 3, hy + 5, 1, 2, '#fff'); PP.rect(p.x - 4 + t * 3, hy + 8, 1, 1, '#fff'); } PP.rect(p.x - 5, hy - 1, 2, 2, '#ffe066'); PP.rect(p.x + 3, hy - 1, 2, 2, '#ffe066'); }
  }
  // flies
  for (const fl of flies) {
    const x = Math.round(fl.x), y = Math.round(fl.y + Math.sin(fl.ph * .2) * 1.5), wf = Math.sin(fl.ph) > 0;
    PP.rect(x, y + 6, 2, 1, 'rgba(0,30,40,.35)');
    if (fl.drag) { PP.rect(x - 3, y, 7, 1, '#3ad0ff'); PP.rect(x + 3, y - 1, 2, 3, '#1a7aaa'); g.fillStyle = wf ? 'rgba(220,250,255,.85)' : 'rgba(220,250,255,.45)'; g.fillRect(x - 1, y - 3, 2, 3); g.fillRect(x + 1, y - 3, 2, 3); g.fillRect(x - 1, y + 1, 2, 3); g.fillRect(x + 1, y + 1, 2, 3); }
    else { g.fillStyle = wf ? 'rgba(240,250,255,.95)' : 'rgba(240,250,255,.5)'; g.fillRect(x - 2, y - 2, 3, 2); g.fillRect(x + 2, y - 2, 3, 2); PP.rect(x, y - 1, 3, 3, '#1a1a1a'); PP.rect(x + 2, y - 1, 1, 1, '#ff4a3a'); }
  }
  // frog
  const f = frog, sk = SKINS[S.skin];
  if (!f.dead) {
    const arc = f.hop ? Math.sin(Math.min(1, f.hop) * Math.PI) : 0;
    if (f.hop) { g.globalAlpha = .35; disc(f.x, f.y + 3, 6, '#002a34'); g.globalAlpha = 1; }
    if (f.tong) { const k = Math.sin(f.tong * Math.PI), tx = f.x + (f.tx - f.x) * k, ty = f.y + (f.ty - f.y) * k; g.strokeStyle = '#ff6a8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x + Math.cos(f.a) * 5, f.y + Math.sin(f.a) * 5); g.lineTo(tx, ty); g.stroke(); disc(tx, ty, 2, '#ff4a7a'); }
    frogDraw(f.x, f.y - arc * 8, f.a, 1.25 + arc * .4, sk, !!f.hop);
  }
  PP.drawParts();
  if (P.n === 'SUNSET MARSH') { g.fillStyle = 'rgba(255,110,50,.24)'; g.fillRect(0, 12, W, H); }
  if (P.n === 'FOGGY FEN') for (let k = 0; k < 5; k++) { const fx = ((clock * (6 + k * 2) + k * 90) % 420) - 100; g.fillStyle = 'rgba(230,240,240,.16)'; g.fillRect(Math.round(fx), 24 + k * 30, 120, 14); g.fillRect(Math.round(fx) + 10, 21 + k * 30, 90, 20); }
  if (P.n === 'STORMY WATER') { g.fillStyle = 'rgba(20,30,70,.22)'; g.fillRect(0, 12, W, H); g.fillStyle = 'rgba(200,220,255,.45)'; for (let k = 0; k < 40; k++) { const rx = (k * 53 + clock * 60) % W, ry = (k * 37 + clock * 220) % (H - 12) + 12; g.fillRect(Math.round(rx), Math.round(ry), 1, 4); } }
  // HUD
  PP.rect(0, 0, W, 12, 'rgba(10,30,30,.85)');
  PP.text((Lv + 1) + '. ' + P.n, 3, 3, { c: '#ffe066' });
  PP.rect(150, 3, 2, 2, '#1a1a1a'); PP.rect(148, 2, 2, 1, '#fff'); PP.rect(152, 2, 2, 1, '#fff');
  PP.text(Math.min(caught, P.goal) + '/' + P.goal, 157, 3, { c: '#fff' });
  const tc = tLeft < 10 && Math.sin(clock * 10) > 0 ? '#ff6a6a' : '#fff';
  PP.text(Math.ceil(tLeft) + 's', 212, 3, { c: tc });
  for (let i = 0; i < 3; i++) { const c = i < lives ? '#ff5a6a' : '#3a4a4a', x = 246 + i * 11; PP.rect(x, 3, 3, 2, c); PP.rect(x + 4, 3, 3, 2, c); PP.rect(x, 5, 7, 2, c); PP.rect(x + 1, 7, 5, 1, c); PP.rect(x + 2, 8, 3, 1, c); PP.rect(x + 3, 9, 1, 1, c); }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a4a' })) { state = 'menu'; return; }
  if (msgT > 0 && P.tip && !ended) { PP.box(30, 150, 260, 18, 'rgba(10,30,30,.9)', '#ffe066'); PP.text(P.tip, 160, 156, { a: 'c', c: '#fff' }); }
  if (ended && endT > .5) {
    PP.box(60, 40, 200, 96, 'rgba(10,30,30,.94)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'POND CLEARED!' : ended === 'time' ? 'SUNSET - OUT OF TIME' : 'OUT OF HOPS', 160, 48, { a: 'c', s: ended === 'win' ? 2 : 1, c: '#fff', sh: K });
    if (ended === 'win') { const st = 1 + (lost === 0 ? 1 : 0) + (tLeft >= P.time * .35 ? 1 : 0); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a4a', sh: K });
      PP.text(st < 3 ? (lost ? 'NO SPLASHES' : 'BE FASTER') + ' FOR MORE STARS' : 'PERFECT HOPPING!', 160, 88, { a: 'c', c: '#c8e8d0' }); }
    else PP.text('CAUGHT ' + caught + ' OF ' + P.goal + ' FLIES', 160, 72, { a: 'c', c: '#c8e8d0' });
    if (PP.button('RETRY', 70, 108, 56, 20, { fill: '#4a6a8a' })) start(Lv);
    if (PP.button('PONDS', 132, 108, 56, 20, { fill: '#4a5a5a' })) state = 'menu';
    if (ended === 'win' && Lv + 1 < PONDS.length && PP.button('NEXT', 194, 108, 56, 20, { fill: '#3a9a4a' })) start(Lv + 1);
  }
}
function menu() {
  clock += 1 / 60; water();
  const ts = totalStars();
  PP.text('FROG POND', 160, 24, { a: 'c', s: 3, c: '#c8f88a', sh: '#1a4a2a' });
  for (let i = 0; i < PONDS.length; i++) { const c = i % 5, r = Math.floor(i / 5), x = 24 + c * 56, y = 54 + r * 40, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 52, 36, { fill: op ? '#3e8a36' : '#3a4a4a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 26, y + 4, { a: 'c', s: 2, c: '#fff', sh: K }); for (let j = 0; j < 3; j++) PP.text('★', x + 16 + j * 10, y + 24, { a: 'c', c: j < st ? '#ffd23f' : '#1e4a1e' }); }
    else PP.text('LOCKED', x + 26, y + 15, { a: 'c', c: '#6a7a7a' }); }
  PP.text('FROG: ★' + ts, 24, 141, { c: '#fff', sh: K });
  for (let i = 0; i < SKINS.length; i++) { const sk = SKINS[i], x = 90 + i * 44, y = 136, un = ts >= sk.need;
    if (PP.button('', x, y, 40, 30, { fill: S.skin === i ? '#ffe066' : un ? '#2a5a5a' : '#2a3a3a', disabled: !un }) && un) { S.skin = i; save(); }
    if (un) frogDraw(x + 20, y + 14, -Math.PI / 2, 1, sk, false); else PP.text('★' + sk.need, x + 20, y + 11, { a: 'c', c: '#8a9a9a' }); }
}
PP.loop(update, render);

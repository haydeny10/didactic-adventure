/* Lighthouse Keeper - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#0a1a4a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


let S = PP.load('lighthouse-keeper', { open: 1, stars: {} });
const save = () => PP.save('lighthouse-keeper', S);
const LX = 160, LY = 158, RANGE = 210, HALF = .26, COAST = 166;
const HB = [{ x: 22, y: COAST - 2, c: '#ff5a4a', n: 'RED' }, { x: 298, y: COAST - 2, c: '#5aff7a', n: 'GREEN' }, { x: 92, y: COAST - 2, c: '#ffd23f', n: 'GOLD' }];
// n name, ships, quota, rocks, drift, gap(seconds between ships), harbours, fog, storm, whales, seed
const LV = [
  { n: 'FIRST WATCH', s: 5, q: 4, r: 5, d: .25, gap: 7, hb: 2, fog: 0, st: 0, wh: 0, seed: 11 },
  { n: 'ROCKY POINT', s: 6, q: 5, r: 9, d: .3, gap: 6.5, hb: 2, fog: 0, st: 0, wh: 0, seed: 23 },
  { n: 'BUSY HARBOUR', s: 9, q: 7, r: 8, d: .3, gap: 4.5, hb: 2, fog: 0, st: 0, wh: 0, seed: 37 },
  { n: 'FOGGY NIGHT', s: 8, q: 6, r: 9, d: .35, gap: 5.5, hb: 2, fog: 2, st: 0, wh: 0, seed: 41 },
  { n: 'THREE HARBOURS', s: 9, q: 7, r: 10, d: .35, gap: 5, hb: 3, fog: 0, st: 0, wh: 0, seed: 53 },
  { n: 'STORM WARNING', s: 9, q: 7, r: 10, d: .55, gap: 5, hb: 2, fog: 0, st: 1, wh: 0, seed: 67 },
  { n: 'WHALE SONG', s: 9, q: 7, r: 9, d: .4, gap: 4.8, hb: 3, fog: 0, st: 0, wh: 2, seed: 71 },
  { n: 'NEW MOON', s: 10, q: 7, r: 12, d: .45, gap: 4.4, hb: 3, fog: 2, st: 0, wh: 0, seed: 83 },
  { n: 'GALE FORCE', s: 11, q: 8, r: 11, d: .6, gap: 4.2, hb: 3, fog: 1, st: 1, wh: 1, seed: 97 },
  { n: 'LONGEST NIGHT', s: 14, q: 10, r: 13, d: .55, gap: 3.8, hb: 3, fog: 2, st: 1, wh: 2, seed: 101 },
];
const TYPES = [
  { n: 'row', sp: 9, len: 8, wid: 4, turn: 2.2, hull: '#8a5a2a' },
  { n: 'fish', sp: 12, len: 12, wid: 5, turn: 1.8, hull: '#c84a3a' },
  { n: 'sail', sp: 11, len: 16, wid: 6, turn: 1.2, hull: '#6a4a2a' },
  { n: 'steam', sp: 15, len: 17, wid: 6, turn: 1.1, hull: '#3a4a6a' },
];
let state = 'menu', L = 0, ships = [], rocks = [], fogs = [], whales = [], drops = [], waves = [];
let beam = -Math.PI / 2, beamT = beam, wrecks = 0, docked = 0, lostN = 0, spawned = 0, spawnT = 0, tm = 0, ended = 0, endT = 0, msgT = 0;
let flashN = 2, flashT = 0, kbT = 0, rnd = Math.random, BOT = null;
const dk = document.createElement('canvas'); dk.width = W * 2; dk.height = H * 2; const dg = dk.getContext('2d'); dg.scale(2, 2);
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function coastY(x) { return COAST + Math.sin(x * .07) * 2 + Math.sin(x * .19) * 1.5; }
function start(i) {
  L = i; const lv = LV[i]; rnd = rng(lv.seed * 7919 + 13);
  ships = []; rocks = []; fogs = []; whales = []; waves = []; PP.parts.length = 0;
  wrecks = docked = lostN = spawned = 0; spawnT = 1.5; tm = 0; ended = 0; endT = 0; msgT = 2.5; flashN = 2; flashT = 0; beam = beamT = -Math.PI / 2;
  const hbs = HB.slice(0, lv.hb);
  let tries = 0;
  while (rocks.length < lv.r && tries++ < 2000) {
    const x = 20 + rnd() * 280, y = 34 + rnd() * 106, r = 4 + Math.floor(rnd() * 5);
    if (Math.hypot(x - LX, y - LY) < 34) continue;
    if (hbs.some(h => Math.hypot(x - h.x, y - h.y) < 34)) continue;
    if (rocks.some(o => Math.hypot(x - o.x, y - o.y) < o.r + r + 16)) continue;
    const pts = []; for (let k = 0; k < 7; k++) pts.push(.7 + rnd() * .4);
    rocks.push({ x, y, r, pts, seen: 0 });
  }
  for (let k = 0; k < lv.fog; k++) fogs.push({ x: 60 + rnd() * 200, y: 50 + rnd() * 70, r: 26 + rnd() * 12, vx: (rnd() < .5 ? -1 : 1) * (4 + rnd() * 4), vy: (rnd() - .5) * 3 });
  for (let k = 0; k < lv.wh; k++) whales.push({ x: rnd() * W, y: 50 + rnd() * 80, vx: (rnd() < .5 ? -1 : 1) * 6, t: 3 + rnd() * 6, up: 0, seen: 0 });
  for (let k = 0; k < 40; k++) waves.push({ x: rnd() * W, y: rnd() * COAST, p: rnd() * 6 });
  state = 'play'; PP.sfx('click');
}
function spawnShip() {
  const lv = LV[L], side = rnd();
  let x, y;
  if (side < .6) { x = 30 + rnd() * 260; y = -6; } else if (side < .8) { x = -6; y = 10 + rnd() * 60; } else { x = W + 6; y = 10 + rnd() * 60; }
  const t = TYPES[Math.min(TYPES.length - 1, Math.floor(rnd() * Math.min(4, 2 + L / 2)))];
  const h = HB[Math.floor(rnd() * lv.hb)];
  ships.push({ x, y, a: Math.atan2(h.y - y, h.x - x) + (rnd() - .5) * .3, t, h, g: 0, st: 'sail', lit: 0, dr: (rnd() < .5 ? -1 : 1), wob: rnd() * 6, ft: 0, trail: [] });
  spawned++;
}
function inFog(x, y) { return fogs.some(f => Math.hypot(x - f.x, y - f.y) < f.r * .85); }
function litBy(x, y) {
  if (flashT > 0 && Math.hypot(x - LX, y - LY) < 130) return !inFog(x, y);
  const d = Math.hypot(x - LX, y - LY); if (d > RANGE || d < 4) return false;
  let da = Math.atan2(y - LY, x - LX) - beam; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  return Math.abs(da) < HALF + 6 / d && !inFog(x, y);
}
function obstacles() { const o = rocks.slice(); for (const w of whales) if (w.up > 0) o.push({ x: w.x, y: w.y, r: 8, wh: w }); return o; }
PP.loop(update, render);
const MUS_G = PP.genSong('lighthouse-keeper', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  tm += dt; const lv = LV[L];
  // beam control
  if (BOT) { const b = BOT(); if (b.a !== undefined) beamT = b.a; if (b.f) flash(); }
  else {
    if (PP.down('ArrowLeft', 'a')) { beamT = beam - 2.6 * dt; kbT = 1.5; }
    if (PP.down('ArrowRight', 'd')) { beamT = beam + 2.6 * dt; kbT = 1.5; }
    if (PP.hit(' ', 'ArrowUp', 'w')) flash();
    kbT -= dt;
    const p = PP.ptr, onBtn = PP.inRect(p, W - 52, COAST + 1, 50, 13) || p.y < 13;
    if (!onBtn && p.x >= 0 && p.x <= W && p.y >= 0 && p.y < LY && (p.down || (!p.touch && kbT <= 0))) beamT = Math.atan2(p.y - LY, p.x - LX);
  }
  beamT = Math.max(-Math.PI + .05, Math.min(-.05, beamT));
  let da = beamT - beam; beam += Math.sign(da) * Math.min(Math.abs(da), 3.2 * dt);
  if (flashT > 0) flashT -= dt;
  // spawn
  spawnT -= dt; if (spawned < lv.s && spawnT <= 0 && ships.filter(s => s.st === 'sail').length < 3 + Math.floor(L / 3)) { spawnShip(); spawnT = lv.gap * (.8 + rnd() * .4); }
  // fog, whales
  for (const f of fogs) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < 30 || f.x > 290) f.vx *= -1; if (f.y < 40 || f.y > 130) f.vy *= -1; }
  for (const w of whales) {
    w.t -= dt;
    if (w.up > 0) { w.up -= dt; w.x += w.vx * dt; if (w.up <= 0) w.t = 4 + rnd() * 6; }
    else if (w.t <= 0) { w.up = 5 + rnd() * 3; let k = 0; do { w.x = 30 + rnd() * 260; w.y = 40 + rnd() * 90; } while (k++ < 30 && (rocks.some(r => Math.hypot(r.x - w.x, r.y - w.y) < r.r + 22) || ships.some(s => Math.hypot(s.x - w.x, s.y - w.y) < 30))); PP.sfx('pop'); }
    if (litBy(w.x, w.y) && w.up > 0) w.seen = 1;
  }
  for (const r of rocks) if (!r.seen && litBy(r.x, r.y)) { r.seen = 1; }
  const obs = obstacles(), storm = lv.st ? Math.sin(tm * .4) * 6 + 4 : 0;
  for (const s of ships) {
    if (s.st !== 'sail') { s.ft += dt; continue; }
    const lit = litBy(s.x, s.y);
    if (lit) { if (s.g <= 0) PP.sfx('tick'); s.g = 2.6; s.lit = 1; } else s.g -= dt;
    const T = s.t, want = Math.atan2(s.h.y - 4 - s.y, s.h.x - s.x);
    let tgt;
    if (s.g > 0) {
      let vx = Math.cos(want), vy = Math.sin(want);
      for (const o of obs) { const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy), rr = o.r + 14 + T.len; if (d < rr) { const f = (rr - d) / rr * 2.4; const fx = Math.cos(s.a), fy = Math.sin(s.a); if (dx * fx + dy * fy < 6) { const side = (-fy * dx + fx * dy) >= 0 ? 1 : -1; vx += (dx / d) * f + (-fy * side) * f * .7; vy += (dy / d) * f + (fx * side) * f * .7; } } }
      for (const o of ships) { if (o === s || o.st !== 'sail') continue; const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy) || 1, rr = 14 + (T.len + o.t.len) / 2; if (d < rr) { const fx = Math.cos(s.a), fy = Math.sin(s.a); if (dx * fx + dy * fy < 4) { const f = (rr - d) / rr * 2; vx += (dx / d) * f - fy * f * .8; vy += (dy / d) * f + fx * f * .8; } } }
      if (s.y > COAST - 26 && Math.abs(s.x - s.h.x) > 12) vy -= 1.2;
      tgt = Math.atan2(vy, vx);
    } else {
      s.wob += dt; tgt = s.a + s.dr * lv.d * (1 + Math.sin(s.wob * .7)) * .9;
    }
    let d = tgt - s.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    s.a += Math.sign(d) * Math.min(Math.abs(d), T.turn * dt * (s.g > 0 ? 1 : .35));
    const sp = T.sp * (s.g > 0 ? 1 : .75);
    s.x += Math.cos(s.a) * sp * dt + storm * dt * .5; s.y += Math.sin(s.a) * sp * dt;
    if (Math.random() < dt * 8) { s.trail.push({ x: s.x - Math.cos(s.a) * T.len / 2, y: s.y - Math.sin(s.a) * T.len / 2, t: 1.2 }); }
    // collisions
    for (const o of obs) if (Math.hypot(s.x - o.x, s.y - o.y) < o.r + T.wid * .6 + (o.wh ? 2 : 0)) { wreck(s, o.wh ? 'whale' : 'rock'); break; }
    if (s.st !== 'sail') continue;
    for (const o of ships) if (o !== s && o.st === 'sail' && Math.hypot(s.x - o.x, s.y - o.y) < (T.len + o.t.len) * .26) { wreck(s, 'ship'); wreck(o, 'ship'); break; }
    if (s.st !== 'sail') continue;
    const hd = Math.hypot(s.x - s.h.x, s.y - s.h.y);
    if (hd < 10) { s.st = 'dock'; docked++; PP.sfx('coin'); PP.floatText('SAFE!', s.x, s.y - 10, s.h.c); PP.burst(s.x, s.y, 10, [s.h.c, '#fff'], 40, .6, 0); }
    else if (s.y > coastY(s.x) - 2) { const nh = HB.slice(0, lv.hb).find(h => Math.abs(h.x - s.x) < 12); if (nh && nh !== s.h) { s.st = 'wrong'; lostN++; PP.sfx('lose'); PP.floatText('WRONG PORT', s.x, s.y - 10, '#ffb08a'); } else wreck(s, 'shore'); }
    else if (s.x < -14 || s.x > W + 14 || s.y < -14) { s.st = 'lost'; lostN++; PP.sfx('lose'); PP.floatText('LOST AT SEA', Math.max(30, Math.min(W - 30, s.x)), Math.max(16, s.y + 14), '#ffb08a'); }
  }
  for (const s of ships) for (const t of s.trail) t.t -= dt;
  for (const s of ships) s.trail = s.trail.filter(t => t.t > 0);
  ships = ships.filter(s => s.st === 'sail' || s.st === 'wreck' && s.ft < 6 || s.ft < 1.5 || s.trail.length);
  // end check
  const live = ships.filter(s => s.st === 'sail').length, doneAll = spawned >= lv.s && live === 0;
  const maxMiss = lv.s - lv.q;
  if (wrecks >= 3 || wrecks + lostN > maxMiss) { ended = 'fail'; PP.sfx('lose'); }
  else if (doneAll) { ended = 'win'; PP.sfx('win'); const st = wrecks + lostN === 0 ? 3 : wrecks === 0 || wrecks + lostN <= 1 ? 2 : 1; S.stars[L] = Math.max(S.stars[L] || 0, st); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); }
}
function wreck(s, why) {
  if (s.st !== 'sail') return; s.st = 'wreck'; s.ft = 0; wrecks++;
  PP.sfx('boom'); PP.shake(4); PP.burst(s.x, s.y, 18, ['#8a5a2a', '#fff', '#c8e0ff', '#5a3a1a'], 60, .9, 20);
  PP.floatText(why === 'whale' ? 'WHALE!' : why === 'ship' ? 'CRASH!' : 'WRECKED!', s.x, s.y - 10, '#ff7a6a');
}
function flash() { if (flashN > 0 && flashT <= 0 && !ended) { flashN--; flashT = 2.2; PP.sfx('power'); } }
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L];
  // sea
  ART.pace(); still('lsea', c => { ART.sky(c, 0, 0, 960, 540, '#1a6ac8', '#2a9ae0', 9); for (let k = 0; k < 120; k++) { const x = (k * 197) % 960, y = (k * 71) % 500; Q(c, x, y, 26, 3, 'rgba(255,255,255,.14)'); Q(c, x + 8, y + 5, 14, 3, 'rgba(10,40,130,.18)'); } });
  for (const w of waves) { const o = Math.sin(PP.time * 1.5 + w.p) * 3; g.globalAlpha = .5 + Math.sin(PP.time * 1.5 + w.p) * .3; PP.rect(w.x + o, w.y, 7, 1, '#a8e4ff'); PP.rect(w.x + o + 2, w.y - 1, 3, 1, '#ffffff'); g.globalAlpha = 1; }
  for (const r of rocks) drawRock(r);
  for (const w of whales) drawWhale(w);
  for (const s of ships) for (const t of s.trail) PP.rect(t.x, t.y, 2, 1, `rgba(235,250,255,${t.t * .6})`);
  for (const s of ships) drawShip(s);
  drawCoast();
  // darkness
  dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H);
  dg.fillStyle = lv.n === 'NEW MOON' ? 'rgba(6,8,40,.9)' : 'rgba(10,14,60,.78)'; dg.fillRect(0, 0, W, H);
  dg.globalCompositeOperation = 'destination-out';
  const gr = dg.createRadialGradient(LX, LY - 14, 6, LX, LY - 14, RANGE);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.75, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  dg.fillStyle = gr;
  dg.beginPath(); dg.moveTo(LX, LY - 14); dg.arc(LX, LY - 14, RANGE, beam - HALF, beam + HALF); dg.closePath(); dg.fill();
  if (flashT > 0) { const fr = dg.createRadialGradient(LX, LY, 4, LX, LY, 130); fr.addColorStop(0, `rgba(0,0,0,${Math.min(1, flashT)})`); fr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = fr; dg.beginPath(); dg.arc(LX, LY, 130, 0, 7); dg.fill(); }
  const hole = (x, y, r, a) => { const q = dg.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = q; dg.beginPath(); dg.arc(x, y, r, 0, 7); dg.fill(); };
  hole(LX, LY - 8, 34, 1);
  for (const h of HB.slice(0, lv.hb)) hole(h.x, h.y - 3, 18, .9);
  for (const s of ships) if (s.st === 'sail') hole(s.x, s.y, 12, .75);
  for (let x = 0; x < W; x += 40) hole(x + 20, COAST + 8, 30, .35);
  g.imageSmoothingEnabled = true; g.drawImage(dk, 0, 0, W, H); g.imageSmoothingEnabled = false;
  // fog on top of darkness
  for (const f of fogs) { for (let k = 0; k < 5; k++) { const ox = Math.cos(k * 1.3 + PP.time * .3) * f.r * .4, oy = Math.sin(k * 2.1 + PP.time * .25) * f.r * .25; g.fillStyle = 'rgba(190,205,240,.18)'; g.beginPath(); g.arc(f.x + ox, f.y + oy, f.r * .65, 0, 7); g.fill(); } }
  // beam haze
  g.globalAlpha = .11 + (flashT > 0 ? .06 : 0); g.fillStyle = '#fff6c0'; g.beginPath(); g.moveTo(LX, LY - 14); g.arc(LX, LY - 14, RANGE, beam - HALF, beam + HALF); g.closePath(); g.fill(); g.globalAlpha = 1;
  // charted rocks + lanterns on top
  for (const r of rocks) if (r.seen && !litBy(r.x, r.y)) { const c = 'rgba(255,214,140,.45)', x = Math.round(r.x), y = Math.round(r.y); for (let k = -2; k <= 2; k++) { PP.rect(x + k, y + k, 1, 1, c); PP.rect(x + k, y - k, 1, 1, c); } }
  for (const w of whales) if (w.up > 0 && w.up < 99 && Math.sin(PP.time * 4) > -.2) { const sp = (Math.sin(PP.time * 3 + w.x) + 1) * 2; PP.rect(w.x - 1, w.y - 7 - sp, 2, 3 + sp, 'rgba(220,240,255,.75)'); PP.rect(w.x - 3, w.y - 8 - sp, 6, 1, 'rgba(220,240,255,.6)'); }
  for (const s of ships) if (s.st === 'sail') lantern(s);
  for (const h of HB.slice(0, lv.hb)) harbourLight(h);
  drawLighthouse();
  if (lv.st) rain();
  PP.drawParts();
  hud();
  if (msgT > 0) { PP.text('NIGHT ' + (L + 1), W / 2, 40, { a: 'c', c: '#ffd23f', sh: K }); PP.text(lv.n, W / 2, 50, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('GUIDE ' + lv.q + ' OF ' + lv.s + ' SHIPS HOME', W / 2, 70, { a: 'c', c: '#c8d8f0', sh: K }); }
  if (ended && endT > .8) endPanel();
}
function drawRock(r) {
  const f = (Math.sin(PP.time * 2 + r.x) + 1) * .5; g.fillStyle = `rgba(230,248,255,${.35 + f * .3})`; g.beginPath(); g.ellipse(r.x, r.y + 1.5, r.r + 3 + f, r.r * .85 + 2.4 + f, 0, 0, 7); g.fill();
  g.drawImage(art('rk' + Math.round(r.x) + '_' + Math.round(r.y), 60, 60, c => { const P = s => r.pts.map((p, k) => { const a = k / 7 * 6.283, q = 26 * p * s; return [30 + Math.cos(a) * q, 30 + Math.sin(a) * q]; }); tri(c, P(1.02), K); tri(c, P(.86), '#7a82b0'); const t = P(.86); tri(c, [t[3], t[4], t[5], [32, 28]], '#c8d0f0'); tri(c, [t[4], t[5], [30, 24]], '#ffffff'); tri(c, [t[0], t[1], t[2], [34, 34]], '#565c8c'); }), r.x - r.r * 1.16, r.y - r.r * 1.16, r.r * 2.32, r.r * 2.32);
}
function drawWhale(w) {
  if (w.up <= 0) return; const s = Math.min(1, w.up); ART.put(art('whl', 114, 66, c => { tri(c, [[24, 33], [2, 12], [14, 32], [2, 54]], K); tri(c, [[22, 33], [7, 18], [17, 32], [7, 48]], '#4a7ad8'); el(c, 66, 33, 46, 26, K); el(c, 66, 33, 42, 22, '#4a7ad8'); el(c, 62, 23, 30, 8, '#8ab8ff'); el(c, 78, 44, 24, 8, '#d8ecff'); for (const y of [20, 46]) { el(c, 94, y, 4, 4, K); el(c, 95, y - 1, 1.4, 1.4, '#ffffff'); } tri(c, [[56, 50], [44, 65], [68, 55]], K); el(c, 58, 33, 4, 3, K); }), w.x, w.y, .25 * s, { flip: w.vx < 0, a: Math.min(1, w.up * 2), rot: Math.sin(PP.time * 2 + w.x) * .06 });
}
/* ships from above, bow to the right, 6x */
const shipA = (n, c0) => art('sh' + n + c0, 120, 72, c => { const T9 = TYPES.find(t => t.n === n), l = T9.len * 6, w = T9.wid * 7, q = { row: '#c8783a', fish: '#f0504a', sail: '#a8602c', steam: '#3a5ab8' }[n], x0 = 60 - l / 2, x1 = 60 + l / 2, H9 = (o, z) => tri(c, [[x0 - o, 36 - w * .38 - o], [x0 + 6, 36 - w / 2 - o], [x1 - l * .32, 36 - w / 2 - o], [x1 + o * 1.4, 36], [x1 - l * .32, 36 + w / 2 + o], [x0 + 6, 36 + w / 2 + o], [x0 - o, 36 + w * .38 + o]], z); H9(4, K); H9(0, q); H9(-4, ART.mix(q, '#ffffff', .75)); H9(-7, '#f0c890'); for (let x = x0 + 14; x < x1 - 16; x += 9) line(c, x, 36 - w * .3, x, 36 + w * .3, '#d8a468', 1.6); el(c, x0 + 8, 36, 6, 6, K); el(c, x0 + 8, 36, 4, 4, c0);
  if (n === 'row') { line(c, 58, 36 - w, 58, 36 + w, K, 6); line(c, 58, 36 - w + 2, 58, 36 + w - 2, '#ffe0a8', 3); el(c, 58, 36, 9, 9, K); el(c, 58, 36, 6, 6, '#5ab0ff'); }
  if (n === 'fish') { Q(c, 40, 24, 26, 24, K); Q(c, 43, 27, 20, 18, '#ffffff'); Q(c, 57, 29, 6, 14, '#5ab8ff'); el(c, 32, 36, 6, 7, '#8ad8ff'); }
  if (n === 'sail') { for (const [x, k] of [[72, 1], [40, .8]]) { tri(c, [[x - 5, 36 - 32 * k], [x + 13 * k, 36 - 18 * k], [x + 16 * k, 36], [x + 13 * k, 36 + 18 * k], [x - 5, 36 + 32 * k]], K); tri(c, [[x - 2, 36 - 26 * k], [x + 9 * k, 36 - 16 * k], [x + 12 * k, 36], [x + 9 * k, 36 + 16 * k], [x - 2, 36 + 26 * k]], '#ffffff'); tri(c, [[x - 2, 36 - 26 * k], [x + 2, 36 - 14], [x + 2, 36 + 14], [x - 2, 36 + 26 * k]], '#c8d4f8'); } }
  if (n === 'steam') { Q(c, 34, 22, 48, 28, K); Q(c, 37, 25, 42, 22, '#ffffff'); Q(c, 72, 28, 6, 16, '#5ab8ff'); for (const x of [48, 62]) { el(c, x, 36, 8, 8, K); el(c, x, 36, 6, 6, '#ff5a4a'); el(c, x, 36, 3, 3, K); } } });
function drawShip(s) {
  const T = s.t; let al = 1;
  if (s.st === 'wreck') al = Math.max(0, 1 - s.ft / 5); else if (s.st !== 'sail') al = Math.max(0, 1 - s.ft / 1.2);
  if (al <= 0) return; ART.shade(s.x, s.y + 1.4, T.len * .5, T.wid * .5, .25 * al); ART.put(shipA(T.n, s.h.c), s.x, s.y, 1 / 6, { rot: s.a + (s.st === 'wreck' ? Math.min(1, s.ft) * .9 : Math.sin(PP.time * 2 + s.wob) * .04), a: al });
  if (s.st === 'sail' && s.t.n === 'steam' && Math.random() < .3) PP.burst(s.x, s.y, 1, ['rgba(220,225,245,.6)'], 6, .8, -5);
}
function lantern(s) {
  const gd = s.g > 0, c = gd ? s.h.c : (Math.sin(PP.time * 8) > 0 ? '#ff9a3a' : '#7a3a1a');
  ART.glow(s.x, s.y, 9, c, .9); ART.puff(s.x, s.y, 1.3, '#ffffff');
  if (gd) { g.strokeStyle = s.h.c; g.globalAlpha = .9; g.lineWidth = 1.4; g.beginPath(); g.arc(s.x, s.y, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.g / 2.6)); g.stroke(); g.globalAlpha = 1; }
  else { PP.text('?', s.x, s.y - 10, { a: 'c', c: '#ffb06a', sh: K }); }
}
function harbourLight(h) {
  const b = Math.sin(PP.time * 3 + h.x) > 0; g.drawImage(art('hbr' + h.c, 96, 72, c => { for (const x of [16, 40, 64]) { Q(c, x, 40, 14, 32, K); Q(c, x + 3, 40, 8, 32, '#a8602c'); } Q(c, 4, 42, 88, 14, K); Q(c, 7, 45, 82, 8, '#e8a868'); for (let x = 18; x < 88; x += 14) Q(c, x, 45, 2, 8, '#a8602c'); for (const x of [6, 78]) { Q(c, x, 14, 12, 32, K); Q(c, x + 3, 17, 6, 28, '#ffffff'); Q(c, x + 3, 24, 6, 6, h.c); } }), h.x - 16, h.y - 9, 32, 24);
  for (const x of [-12, 12]) { ART.glow(h.x + x, h.y - 5, 12, h.c, b ? 1 : .4); ART.puff(h.x + x, h.y - 5, 3, K); ART.puff(h.x + x, h.y - 5, 2, b ? '#ffffff' : h.c); }
}
const coastB = () => art('cst' + LV[L].hb, 960, 72, c => { const hbs = HB.slice(0, LV[L].hb), Y0 = 160; for (let x = 0; x < 960; x += 3) { const y = (coastY(x / 3) - Y0) * 3, near = hbs.some(h => Math.abs(h.x - x / 3) < 9); if (near) { Q(c, x, y + 14, 3, 80, '#7a5a48'); continue; } Q(c, x, y - 5, 3, 6, 'rgba(255,255,255,.7)'); Q(c, x, y, 3, 4, K); Q(c, x, y + 3, 3, 10, '#ffe0a0'); Q(c, x, y + 11, 3, 80, '#5ac85a'); Q(c, x, y + 11, 3, 4, '#a8f07a'); }
  const hs = (x, q) => { const y = (coastY(x / 3) - Y0) * 3 + 12; Q(c, x - 3, y + 4, 30, 24, K); Q(c, x, y + 7, 24, 21, '#fff0d0'); tri(c, [[x - 8, y + 9], [x + 12, y - 9], [x + 32, y + 9]], K); tri(c, [[x - 1, y + 6], [x + 12, y - 5], [x + 25, y + 6]], q); Q(c, x + 9, y + 14, 8, 8, '#ffe27a'); }, qs = ['#ff6a5a', '#5ab0ff', '#ffb03a', '#c88aff'];
  let n = 0; for (let x = 90; x < 780; x += 42) { const u = x / 3; if (Math.abs(u - LX) < 26 || hbs.some(h => Math.abs(h.x - u) < 20)) continue; if (n++ % 2) hs(x, qs[n % 4]); else { const y = (coastY(u) - Y0) * 3 + 20; Q(c, x + 8, y, 6, 14, K); for (const [o, q] of [[3, K], [0, '#2f9a4a']]) el(c, x + 11, y - 4, 11 + o, 12 + o, q); el(c, x + 8, y - 9, 5, 4, '#8ae86a'); } } });
function drawCoast() { g.drawImage(coastB(), 0, 160, W, 24); }
/* the lighthouse, 84x120, feet at the bottom */
const lhA = () => art('lhs', 96, 126, c => { tri(c, [[2, 122], [12, 100], [30, 92], [66, 92], [84, 100], [94, 122]], K); tri(c, [[7, 122], [16, 103], [32, 96], [64, 96], [80, 103], [89, 122]], '#8a92c0'); tri(c, [[16, 103], [32, 96], [64, 96], [48, 104]], '#d0d8f4'); tri(c, [[28, 104], [35, 34], [61, 34], [68, 104]], K); tri(c, [[32, 101], [38, 37], [58, 37], [64, 101]], '#ffffff'); for (let k = 0; k < 3; k++) { const a = 88 - k * 21, b = a - 11, W9 = y => 16 - (101 - y) * .094; tri(c, [[48 - W9(a), a], [48 - W9(b), b], [48 + W9(b), b], [48 + W9(a), a]], '#ff4a5a'); } tri(c, [[54, 37], [58, 37], [64, 101], [57, 101]], 'rgba(60,40,120,.22)'); Q(c, 41, 84, 14, 20, K); Q(c, 44, 87, 8, 15, '#a8602c'); Q(c, 26, 28, 44, 9, K); Q(c, 29, 30, 38, 4, '#5a68b8'); Q(c, 34, 10, 28, 20, K); Q(c, 37, 13, 22, 16, '#fff4a0'); Q(c, 46, 13, 3, 16, K); tri(c, [[29, 12], [48, -4], [67, 12]], K); tri(c, [[36, 9], [48, 0], [60, 9]], '#ff4a5a'); });
function drawLighthouse() {
  g.drawImage(lhA(), LX - 16, LY - 30, 32, 42); ART.glow(LX, LY - 23, flashT > 0 ? 40 : 16, '#fff4a0', .9);
  // flash button
  const ok = flashN > 0 && flashT <= 0;
  if (!BOT && PP.button('FLASH ' + flashN, W - 52, COAST + 1, 50, 13, { fill: '#ffd23f', disabled: !ok })) flash();
}
let rainD = []; function rain() { while (rainD.length < 70) rainD.push({ x: Math.random() * W, y: Math.random() * H }); for (const d of rainD) { d.x += 1.6; d.y += 5; if (d.y > H) { d.y = -4; d.x = Math.random() * W - 20; } PP.rect(d.x, d.y, 1, 3, 'rgba(180,200,230,.35)'); } }
function hud() {
  const lv = LV[L];
  PP.rect(0, 0, W, 13, K); PP.rect(0, 0, W, 12, '#24285c'); PP.rect(0, 0, W, 1.2, '#7a8ad8');
  PP.text('NIGHT ' + (L + 1), 4, 3, { c: '#ffd23f' });
  PP.text('HOME ' + docked + '/' + lv.q, 60, 3, { c: docked >= lv.q ? '#7aff8a' : '#fff' });
  PP.text('SHIPS ' + Math.max(0, lv.s - spawned) + ' TO COME', 124, 3, { c: '#a8c0e0' });
  for (let i = 0; i < 3; i++) { const x = 226 + i * 10; const on = i < 3 - wrecks; ART.put(art('rng' + (on ? 1 : 0), 36, 36, c => { el(c, 18, 18, 17, 17, K); el(c, 18, 18, 14, 14, on ? '#ff5a4a' : '#5a5a90'); for (let k = 0; k < 4; k++) { const a = k * 1.571 + .785; line(c, 18 + Math.cos(a) * 7, 18 + Math.sin(a) * 7, 18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, on ? '#ffffff' : '#7a7ab0', 7); } el(c, 18, 18, 8, 8, K); el(c, 18, 18, 5, 5, '#24285c'); }), x, 6, .28); }
  PP.text('LOST ' + lostN + '/' + (lv.s - lv.q), 254, 3, { c: '#ffb08a' });
  if (!ended && PP.button('II', W - 14, 0, 14, 12, { fill: '#c4cce8' })) state = 'menu';
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(70, 34, 180, 112, '#24285c'); PP.rect(71, 35, 178, 21, w ? '#8ae06a' : '#ffb0a0'); PP.text(w ? 'DAWN BREAKS!' : 'A HARD NIGHT', 160, 38.6, { a: 'c', s: 2, c: K });
  if (w) { const st = S.stars[L] && (wrecks + lostN === 0 ? 3 : wrecks === 0 || wrecks + lostN <= 1 ? 2 : 1); for (let i = 0; i < 3; i++) ART.star(136 + i * 24, 70, i < st, .95); }
  PP.text(docked + ' SHIPS HOME SAFE', 160, w ? 84 : 70, { a: 'c', c: '#fff' });
  PP.text(wrecks + ' WRECKED  ' + lostN + ' LOST', 160, w ? 94 : 80, { a: 'c', c: '#ffb08a' });
  if (!w) PP.text(wrecks >= 3 ? 'THREE WRECKS ENDS THE WATCH' : 'NOT ENOUGH SHIPS CAN GET HOME', 160, 92, { a: 'c', c: '#c8d8f0' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 106, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 106, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('NIGHTS', 110, 126, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); still('lmn', c => { ART.sky(c, 0, 0, 960, 440, '#1c2080', '#6a5ad0', 12); for (let k = 0; k < 60; k++) Q(c, (k * 137) % 960, (k * 61) % 260, k % 5 ? 2 : 4, k % 5 ? 2 : 4, '#ffffff'); ART.sky(c, 0, 420, 960, 120, '#2a8ae0', '#1a4ab0', 5); Q(c, 0, 420, 960, 4, '#a8e4ff'); for (let k = 0; k < 40; k++) Q(c, (k * 197) % 960, 432 + (k * 37) % 100, 24, 3, 'rgba(255,255,255,.3)'); });
  const bx = 292, by = 150; g.drawImage(lhA(), bx - 27, by - 68, 54, 71); ART.glow(bx, by - 55, 26, '#fff4a0', .9);
  const a = -Math.PI + Math.sin(PP.time * .6) * .5 + .9; g.globalAlpha = .2; g.fillStyle = '#fff6c0'; g.beginPath(); g.moveTo(bx, by - 55); g.arc(bx, by - 55, 300, a - .2, a + .2); g.closePath(); g.fill(); g.globalAlpha = 1;
  ART.put(shipA('sail', '#ffd23f'), 282, 166, .2, { rot: Math.sin(PP.time * 2) * .06 }); PP.text('LIGHTHOUSE KEEPER', 128, 8, { a: 'c', s: 2, c: '#ffe95a', sh: K });
  PP.text('LIT SHIPS FIND THEIR WAY HOME', 128, 26, { a: 'c', c: '#ffffff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 5, r = Math.floor(i / 5), x = 10 + c * 48, y = 38 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 44, 44, { fill: '#8ad4ff', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 22, y + 4, { a: 'c', s: 1.5, c: K }); PP.wrap(LV[i].n, 42).forEach((s, k) => PP.text(s, x + 22, y + 16 + k * 8, { a: 'c', c: K }));
      for (let k = 0; k < 3; k++) ART.star(x + 12 + k * 10, y + 37.4, k < st, .42); }
    else PP.button('LOCKED', x, y, 44, 44, { disabled: true });
  }
  PP.text('DRAG OR ARROWS TO AIM THE BEAM', 128, 142, { a: 'c', c: '#ffffff', sh: K });
  PP.text('FLASH LIGHTS UP EVERY SHIP NEARBY', 128, 156, { a: 'c', c: '#ffffff', sh: K }); PP.text('LANTERN COLOUR SHOWS THE HARBOUR', 128, 166, { a: 'c', c: '#ffffff', sh: K });
}

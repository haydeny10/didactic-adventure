/* Lighthouse Keeper - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#0a1428');
const g = PP.x, K = '#000';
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
const dk = document.createElement('canvas'); dk.width = W; dk.height = H; const dg = dk.getContext('2d');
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
  g.fillStyle = '#123a5a'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < COAST; y += 12) { g.fillStyle = y % 24 ? '#14405f' : '#123a5a'; g.fillRect(0, y, W, 12); }
  for (const w of waves) { const o = Math.sin(PP.time * 1.5 + w.p) * 3; PP.rect(w.x + o, w.y, 5, 1, '#2a5a80'); PP.rect(w.x + o + 2, w.y - 1, 2, 1, '#2a5a80'); }
  for (const r of rocks) drawRock(r);
  for (const w of whales) drawWhale(w);
  for (const s of ships) for (const t of s.trail) PP.rect(t.x, t.y, 2, 1, `rgba(220,240,255,${t.t * .4})`);
  for (const s of ships) drawShip(s);
  drawCoast();
  // darkness
  dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H);
  dg.fillStyle = lv.n === 'NEW MOON' ? 'rgba(2,4,14,.9)' : 'rgba(4,8,24,.8)'; dg.fillRect(0, 0, W, H);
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
  g.drawImage(dk, 0, 0);
  // fog on top of darkness
  for (const f of fogs) { for (let k = 0; k < 5; k++) { const ox = Math.cos(k * 1.3 + PP.time * .3) * f.r * .4, oy = Math.sin(k * 2.1 + PP.time * .25) * f.r * .25; g.fillStyle = 'rgba(160,175,195,.16)'; g.beginPath(); g.arc(f.x + ox, f.y + oy, f.r * .65, 0, 7); g.fill(); } }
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
  g.fillStyle = '#4a4a52'; g.beginPath();
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr = r.r * r.pts[k]; const x = r.x + Math.cos(a) * rr, y = r.y + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill();
  PP.rect(r.x - r.r * .4, r.y - r.r * .5, r.r * .5, 2, '#7a7a84');
  const f = (Math.sin(PP.time * 2 + r.x) + 1) * .5; g.strokeStyle = `rgba(220,240,255,${.25 + f * .3})`; g.lineWidth = 1; g.beginPath(); g.arc(r.x, r.y, r.r + 1.5 + f, .3, 2.6); g.stroke();
}
function drawWhale(w) {
  if (w.up <= 0) return; const s = Math.min(1, w.up, 1) , dir = Math.sign(w.vx);
  g.globalAlpha = Math.min(1, w.up * 2); g.fillStyle = '#2a3a5a';
  g.beginPath(); g.ellipse(w.x, w.y, 11 * s, 5 * s, 0, 0, 7); g.fill();
  PP.rect(w.x - dir * 12 - 2, w.y - 3, 4, 2, '#2a3a5a'); PP.rect(w.x - dir * 12 - 2, w.y + 1, 4, 2, '#2a3a5a');
  PP.rect(w.x + dir * 6 - 1, w.y - 2, 2, 2, '#fff'); PP.rect(w.x - 4, w.y - 3, 6, 1, '#4a5a7a');
  g.globalAlpha = 1;
}
function drawShip(s) {
  const T = s.t; let al = 1;
  if (s.st === 'wreck') al = Math.max(0, 1 - s.ft / 5); else if (s.st !== 'sail') al = Math.max(0, 1 - s.ft / 1.2);
  if (al <= 0) return;
  g.save(); g.globalAlpha = al; g.translate(Math.round(s.x), Math.round(s.y)); g.rotate(s.a + (s.st === 'wreck' ? Math.min(1, s.ft) * .9 : 0));
  const l = T.len, w = T.wid;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-l / 2 + 1, -w / 2 + 1, l, w);
  g.fillStyle = T.hull; g.beginPath(); g.moveTo(-l / 2, -w / 2); g.lineTo(l / 2 - 3, -w / 2); g.lineTo(l / 2, 0); g.lineTo(l / 2 - 3, w / 2); g.lineTo(-l / 2, w / 2); g.closePath(); g.fill();
  g.fillStyle = '#d8b880'; g.fillRect(-l / 2 + 1, -w / 2 + 1, l - 4, w - 2);
  if (T.n === 'sail') { g.fillStyle = '#f4ecd8'; g.fillRect(-2, -w / 2 - 2, 3, w + 4); g.fillRect(-l / 2 + 2, -w / 2 - 1, 2, w + 2); }
  else if (T.n === 'steam') { g.fillStyle = '#e8e8e8'; g.fillRect(-3, -w / 2 + 1, 6, w - 2); g.fillStyle = '#c83a2a'; g.fillRect(-1, -1, 3, 2); }
  else if (T.n === 'fish') { g.fillStyle = '#f0f0f0'; g.fillRect(-3, -1, 4, 2); }
  g.fillStyle = s.h.c; g.fillRect(-l / 2, -1, 2, 2);
  g.restore(); g.globalAlpha = 1;
  if (s.st === 'sail' && s.t.n === 'steam' && Math.random() < .3) PP.burst(s.x, s.y, 1, ['rgba(200,200,200,.5)'], 6, .8, -5);
}
function lantern(s) {
  const gd = s.g > 0, c = gd ? s.h.c : (Math.sin(PP.time * 8) > 0 ? '#ff9a3a' : '#7a3a1a');
  PP.rect(s.x - 1, s.y - 1, 2, 2, c);
  if (gd) { g.strokeStyle = s.h.c; g.globalAlpha = .7; g.lineWidth = 1; g.beginPath(); g.arc(s.x, s.y, 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.g / 2.6)); g.stroke(); g.globalAlpha = 1; }
  else { PP.text('?', s.x, s.y - 10, { a: 'c', c: '#ffb06a', sh: K }); }
}
function harbourLight(h) {
  const b = Math.sin(PP.time * 3 + h.x) > 0;
  PP.rect(h.x - 9, h.y - 1, 3, 6, '#6a5a4a'); PP.rect(h.x + 7, h.y - 1, 3, 6, '#6a5a4a');
  PP.rect(h.x - 9, h.y - 4, 3, 3, b ? h.c : '#333'); PP.rect(h.x + 7, h.y - 4, 3, 3, b ? h.c : '#333');
  g.globalAlpha = .25; g.fillStyle = h.c; g.beginPath(); g.arc(h.x, h.y - 2, 12, 0, 7); g.fill(); g.globalAlpha = 1;
}
function drawCoast() {
  const lv = LV[L], hbs = HB.slice(0, lv.hb);
  for (let x = 0; x < W; x += 2) { const y = coastY(x), near = hbs.some(h => Math.abs(h.x - x) < 8); if (near) { PP.rect(x, y + 4, 2, H - y, '#3a3226'); continue; } PP.rect(x, y, 2, H - y, '#3a4a2a'); PP.rect(x, y, 2, 2, '#c8b878'); PP.rect(x, y - 1, 2, 1, 'rgba(255,255,255,.35)'); }
  for (const h of hbs) { for (let k = 0; k < 3; k++) PP.rect(h.x - 22 + k * 30 + (h.x < 160 ? 0 : 0), coastY(h.x) + 6 + (k % 2) * 3, 8, 6, k % 2 ? '#8a5a3a' : '#6a4a3a'); }
  for (let k = 0; k < 9; k++) { const x = 120 + k * 20 + (k > 3 ? 40 : 0); if (x > 300 || Math.abs(x - LX) < 18) continue; if (hbs.some(h => Math.abs(h.x - x) < 16)) continue; PP.rect(x, coastY(x) + 3, 4, 4, '#2a3a1a'); PP.rect(x + 1, coastY(x) + 1, 2, 2, '#2a3a1a'); }
}
function drawLighthouse() {
  PP.rect(LX - 14, LY + 2, 28, 10, '#4a4a46'); PP.rect(LX - 12, LY + 1, 24, 2, '#6a6a64');
  for (let y = 0; y < 22; y++) { const w = 10 - y * .12; PP.rect(LX - w / 2, LY - y, w, 1, Math.floor(y / 5) % 2 ? '#c83a2a' : '#f4f0e8'); }
  PP.rect(LX - 4, LY - 26, 8, 4, '#2a2a2a'); PP.rect(LX - 3, LY - 25, 6, 2, flashT > 0 ? '#fff' : '#ffe680'); PP.rect(LX - 5, LY - 28, 10, 2, '#2a2a2a'); PP.rect(LX - 1, LY - 30, 2, 2, '#2a2a2a');
  PP.rect(LX - 2, LY - 6, 3, 4, '#5a3a2a');
  // flash button
  const ok = flashN > 0 && flashT <= 0;
  if (!BOT && PP.button('FLASH ' + flashN, W - 52, COAST + 1, 50, 13, { fill: ok ? '#a07a1a' : '#3a3a3a', disabled: !ok })) flash();
}
let rainD = []; function rain() { while (rainD.length < 70) rainD.push({ x: Math.random() * W, y: Math.random() * H }); for (const d of rainD) { d.x += 1.6; d.y += 5; if (d.y > H) { d.y = -4; d.x = Math.random() * W - 20; } PP.rect(d.x, d.y, 1, 3, 'rgba(180,200,230,.35)'); } }
function hud() {
  const lv = LV[L];
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.55)');
  PP.text('NIGHT ' + (L + 1), 4, 3, { c: '#ffd23f' });
  PP.text('HOME ' + docked + '/' + lv.q, 60, 3, { c: docked >= lv.q ? '#7aff8a' : '#fff' });
  PP.text('SHIPS ' + Math.max(0, lv.s - spawned) + ' TO COME', 124, 3, { c: '#a8c0e0' });
  for (let i = 0; i < 3; i++) { const x = 234 + i * 12; g.strokeStyle = i < 3 - wrecks ? '#ff5a4a' : '#4a3a3a'; g.lineWidth = 2; g.beginPath(); g.arc(x, 6, 3.5, 0, 7); g.stroke(); }
  PP.text('LOST ' + lostN + '/' + (lv.s - lv.q), 270, 3, { c: '#ffb08a' });
  if (!ended && PP.button('II', W - 14, 0, 14, 12, { fill: '#445' })) state = 'menu';
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.box(70, 36, 180, 110, '#14203a', '#c8a85a');
  PP.text(w ? 'DAWN BREAKS!' : 'A HARD NIGHT', 160, 44, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { const st = S.stars[L] && (wrecks + lostN === 0 ? 3 : wrecks === 0 || wrecks + lostN <= 1 ? 2 : 1); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 64, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a' }); }
  PP.text(docked + ' SHIPS HOME SAFE', 160, w ? 84 : 70, { a: 'c', c: '#fff' });
  PP.text(wrecks + ' WRECKED  ' + lostN + ' LOST', 160, w ? 94 : 80, { a: 'c', c: '#ffb08a' });
  if (!w) PP.text(wrecks >= 3 ? 'THREE WRECKS ENDS THE WATCH' : 'NOT ENOUGH SHIPS CAN GET HOME', 160, 92, { a: 'c', c: '#c8d8f0' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 106, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 106, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('NIGHTS', 110, 126, 100, 14, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#0a1428'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53) % 70; PP.rect(x, y, 1, 1, Math.sin(PP.time * 2 + i) > .6 ? '#fff' : '#6a7aa0'); }
  PP.rect(0, 150, W, 30, '#123a5a');
  const bx = 292, by = 150; PP.rect(bx - 12, by - 2, 24, 6, '#4a4a46');
  for (let y = 0; y < 30; y++) PP.rect(bx - 5 + y * .06, by - y, 10 - y * .12, 1, Math.floor(y / 6) % 2 ? '#c83a2a' : '#f4f0e8');
  PP.rect(bx - 4, by - 35, 8, 5, '#ffe680');
  const a = -Math.PI + Math.sin(PP.time * .6) * .5 + .9; g.globalAlpha = .12; g.fillStyle = '#fff6c0'; g.beginPath(); g.moveTo(bx, by - 33); g.arc(bx, by - 33, 300, a - .2, a + .2); g.closePath(); g.fill(); g.globalAlpha = 1;
  PP.text('LIGHTHOUSE KEEPER', 128, 8, { a: 'c', s: 2, c: '#ffe680', sh: '#6a3a1a' });
  PP.text('LIT SHIPS FIND THEIR WAY HOME', 128, 26, { a: 'c', c: '#a8c0e0' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 5, r = Math.floor(i / 5), x = 10 + c * 48, y = 38 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 44, 44, { fill: op ? '#1e3054' : '#151c2a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 22, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.wrap(LV[i].n, 42).forEach((s, k) => PP.text(s, x + 22, y + 16 + k * 8, { a: 'c', c: '#b8c8e8' }));
      for (let k = 0; k < 3; k++) PP.text('★', x + 12 + k * 10, y + 35, { a: 'c', c: k < st ? '#ffd23f' : '#3a4a6a' }); }
    else PP.text('LOCKED', x + 22, y + 18, { a: 'c', c: '#6a7280' });
  }
  PP.text('DRAG OR ARROWS TO AIM THE BEAM', 128, 142, { a: 'c', c: '#c8d8f0' });
  PP.text('FLASH LIGHTS UP EVERY SHIP NEARBY', 128, 156, { a: 'c', c: '#c8d8f0' }); PP.text('LANTERN COLOUR SHOWS THE HARBOUR', 128, 166, { a: 'c', c: '#c8d8f0' });
}

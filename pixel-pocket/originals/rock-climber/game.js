/* Rock Climber - an original Pixel Pocket game */
const W = 320, H = 180, R = 50, JUMP = 1.55;
const g = ART.start(W, H, '#7ab8e0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('rock-climber', { open: 1, stars: {}, best: {} });
const save = () => PP.save('rock-climber', S);
const HT = { jug: { d: .55, c: '#5ac85a', n: 'JUG' }, crimp: { d: 1.7, c: '#ff9a3a', n: 'CRIMP' }, sloper: { d: 2.3, c: '#5aa8ff', n: 'SLOPER' }, crumb: { d: .9, c: '#b08a5a', n: 'CRUMBLY' }, ledge: { d: -14, c: '#e8e0c8', n: 'LEDGE' } };
const LV = [
  { n: 'BOULDER BAY', h: 680, mix: { jug: 6, crimp: 1 }, rock: 0, wet: 0, seed: 3, rock1: '#b89a7a' },
  { n: 'SUNNY SLAB', h: 880, mix: { jug: 4, crimp: 3 }, rock: 0, wet: 0, seed: 7, rock1: '#c8a880' },
  { n: 'CRUMBLY CRAG', h: 1000, mix: { jug: 3, crimp: 2, crumb: 3 }, rock: 0, wet: 0, seed: 11, rock1: '#a8886a' },
  { n: 'SLOPER SPIRE', h: 1080, mix: { jug: 3, crimp: 2, sloper: 3 }, rock: 0, wet: 0, seed: 19, rock1: '#9a9aa8' },
  { n: 'ROCKFALL RIDGE', h: 1240, mix: { jug: 3, crimp: 3, crumb: 1, sloper: 1 }, rock: 5, wet: 0, seed: 23, rock1: '#a8906a' },
  { n: 'RAINY WALL', h: 1280, mix: { jug: 4, crimp: 2, sloper: 2 }, rock: 0, wet: 1, seed: 29, rock1: '#7a7a88' },
  { n: 'EAGLE PEAK', h: 1480, mix: { jug: 3, crimp: 3, crumb: 2, sloper: 2 }, rock: 4, wet: 0, seed: 31, rock1: '#b0a090' },
  { n: 'THE BIG WALL', h: 1840, mix: { jug: 3, crimp: 3, crumb: 2, sloper: 3 }, rock: 3.5, wet: 1, seed: 43, rock1: '#8a8478' },
];
let state = 'menu', L = 0, holds = [], bolts = [], hands, body, stam = 100, chalk = 3, falls = 0, tm = 0, ended = 0, endT = 0, camY = 0, rocks = [], rockT = 0, mv = null, fallAnim = null, msgT = 0, rnd = Math.random, BOT = null, crack = [], drops = [], lastBolt = null;
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function pickMix(m) { let t = 0; for (const k in m) t += m[k]; let r = rnd() * t; for (const k in m) { r -= m[k]; if (r <= 0) return k; } return 'jug'; }
function start(i) {
  L = i; const lv = LV[i]; rnd = rng(lv.seed * 9973 + 1); const HG = lv.h + 60;
  holds = []; bolts = []; rocks = []; crack = []; drops = []; PP.parts.length = 0;
  const add = (x, y, t) => { const h = { x, y, t, used: 0, sz: t === 'ledge' ? 3 : t === 'jug' ? 1 : 0, rot: rnd() * 6 }; holds.push(h); return h; };
  // start holds
  const h0 = add(150, HG - 40, 'jug'), h1 = add(170, HG - 40, 'jug');
  let p = { x: 160, y: HG - 40 }, k = 0; const path = [h0];
  while (p.y > 60) {
    p = { x: Math.max(40, Math.min(280, p.x + (rnd() * 2 - 1) * 26)), y: p.y - (22 + rnd() * 10) }; k++;
    let ty = k % 11 === 0 ? 'ledge' : (k < 3 ? 'jug' : pickMix(lv.mix)); if (ty === 'crumb') ty = rnd() < .5 ? 'jug' : 'crimp'; const ph = add(p.x, p.y, ty); path.push(ph);
    if (k % 3 === 0) bolts.push({ x: p.x + (rnd() < .5 ? -14 : 14), y: p.y + 8, clip: 0, a: path[path.length - 2], b: ph });
  }
  add(p.x, 34, 'ledge');
  // decoys
  let tries = 0; const want = Math.floor(lv.h / 9);
  while (tries++ < 3000 && holds.length < want + k) { const x = 30 + rnd() * 260, y = 40 + rnd() * (HG - 80); if (holds.some(o => Math.hypot(o.x - x, o.y - y) < 18)) continue; add(x, y, pickMix(lv.mix)); }
  for (let j = 0; j < lv.h / 20; j++) crack.push({ x: rnd() * W, y: rnd() * HG, l: 6 + rnd() * 20, a: rnd() < .5 ? 1 : -1 });
  hands = [{ h: h0 }, { h: h1 }];
  body = { x: 160, y: HG - 24, tx: 160, ty: HG - 24 }; setBody(true);
  stam = 100; chalk = 3; falls = 0; tm = 0; ended = 0; endT = 0; mv = null; fallAnim = null; rockT = lv.rock ? lv.rock + 3 : 0; msgT = 2.5; lastBolt = { x: 160, y: HG - 20, start: 1, a: h0, b: h1 };
  camY = body.y - 120; state = 'play'; PP.sfx('click');
}
const HG = () => LV[L].h + 60;
function setBody(snap) {
  const a = hands[0].h, b = hands[1].h;
  if (a && b) { body.tx = (a.x + b.x) / 2; body.ty = (a.y + b.y) / 2 + 20; }
  else if (a || b) { const h = a || b; body.tx = h.x; body.ty = h.y + 22; }
  if (snap) { body.x = body.tx; body.y = body.ty; }
}
function anchorHand(h) { const a = hands[0].h, b = hands[1].h; if (a && b) return Math.hypot(h.x - a.x, h.y - a.y) + (a.y > b.y ? 6 : 0) <= Math.hypot(h.x - b.x, h.y - b.y) + (b.y > a.y ? 6 : 0) ? a : b; return a || b; }
function reach(h) { const a = anchorHand(h); if (!a) return Math.hypot(h.x - body.tx, h.y - body.ty + 20); return Math.hypot(h.x - a.x, h.y - a.y); }
function tryGrab(h) {
  if (mv || fallAnim || ended) return;
  if (hands.some(o => o.h === h)) return;
  const d = reach(h); if (d > R * JUMP) { PP.sfx('tick'); return; }
  let i; if (!hands[0].h) i = 0; else if (!hands[1].h) i = 1; else i = anchorHand(h) === hands[0].h ? 1 : 0;
  const jump = d > R;
  if (jump) { if (stam < 22) { PP.floatText('TOO TIRED TO LEAP', body.x, body.y - 30 - camY, '#ff9a8a'); return; } stam -= 20; }
  const other = hands[1 - i];
  mv = { i, h, t: 0, dur: jump ? .45 : .3, jump, from: { x: hands[i].h ? hands[i].h.x : body.x, y: hands[i].h ? hands[i].h.y : body.y - 20 } };
  if (jump) { hands[1 - i] = { h: null, wasH: other.h }; }
  hands[i] = { h: null };
  PP.sfx(jump ? 'jump' : 'click');
}
function fall(why) {
  falls++; PP.sfx('lose'); PP.shake(4);
  const b = lastBolt; const best = holds.includes(b.b) ? b.b : holds[0], best2 = holds.includes(b.a) ? b.a : best;
  fallAnim = { t: 0, y0: body.y, why }; hands = [{ h: best }, { h: best2 || best }]; mv = null;
  stam = Math.max(stam, 70); tm += 3;
}
PP.loop(update, render);
const MUS_G = PP.genSong('rock-climber', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  const lv = LV[L]; tm += dt;
  if (fallAnim) { fallAnim.t += dt; if (fallAnim.t > .9) { fallAnim = null; setBody(true); } else { setBody(false); body.x += (body.tx - body.x) * Math.min(1, dt * 6); body.y += (body.ty - body.y) * Math.min(1, dt * 6); } camY += (body.y - 110 - camY) * Math.min(1, dt * 5); return; }
  // input
  if (BOT) { const b = BOT(); if (b === 'chalk') useChalk(); else if (b) tryGrab(b); }
  else if (PP.ptr.hit) {
    const p = PP.ptr;
    if (PP.inRect(p, 4, H - 24, 56, 20)) useChalk();
    else if (p.y > 12) { let best = null, bd = 14; for (const h of holds) { const d = Math.hypot(h.x - p.x, h.y - camY - p.y); if (d < bd) { bd = d; best = h; } } if (best) tryGrab(best); }
  }
  if (PP.hit('c', 'Space')) useChalk();
  // move
  if (mv) { mv.t += dt; if (mv.t >= mv.dur) { hands[mv.i] = { h: mv.h }; if (mv.jump) { const o = hands[1 - mv.i]; const oh = o.wasH; hands[1 - mv.i] = { h: oh && Math.hypot(oh.x - mv.h.x, oh.y - mv.h.y) < R ? oh : null }; } mv = null; PP.sfx('tick'); if (hands.some(o => o.h && o.h.y <= 40)) { win(); return; } } }
  setBody(false);
  body.x += (body.tx - body.x) * Math.min(1, dt * 7); body.y += (body.ty - body.y) * Math.min(1, dt * 7);
  // bolts
  for (const b of bolts) if (!b.clip && body.y < b.y + 4 && Math.abs(body.x - b.x) < 60) { b.clip = 1; lastBolt = b; PP.sfx('coin'); PP.floatText('CLIP', b.x, b.y - camY - 6, '#ffd23f'); }
  // stamina
  let d = 0; const hs = hands.map(o => o.h);
  if (hs.some(h => h && h.t === 'ledge')) d = HT.ledge.d;
  else { for (const h of hs) d += h ? HT[h.t].d : 1.4; if (mv) d += .6; if (!hs[0] && !hs[1] && mv) d = 0; }
  if (d > 0) d *= (lv.wet ? 1.3 : 1) * 2.2;
  stam = Math.max(0, Math.min(100, stam - d * dt));
  for (const h of hs) if (h && h.t === 'crumb') { h.used += dt; if (h.used > 2.2) { PP.sfx('boom'); PP.burst(h.x, h.y - camY, 8, ['#b08a5a', '#7a5a3a'], 50, .6, 120); holds = holds.filter(o => o !== h); hands.forEach(o => { if (o.h === h) o.h = null; }); } }
  if (!hands[0].h && !hands[1].h && !mv) { fall('slip'); return; }
  if (stam <= 0) { fall('pump'); PP.floatText('ARMS TOO TIRED!', body.x, body.y - camY - 30, '#ff9a8a'); return; }
  // rocks
  if (lv.rock) { rockT -= dt; if (rockT <= 0) { rockT = lv.rock * (.6 + rnd() * .8); rocks.push({ x: Math.max(20, Math.min(300, body.x + (rnd() * 2 - 1) * 40)), y: camY - 10, vy: 0, warn: 1.3 }); } }
  for (const r of rocks) { if (r.warn > 0) { r.warn -= dt; r.y = camY - 10; continue; } r.vy += 260 * dt; r.y += r.vy * dt; if (!r.hit && Math.abs(r.x - body.x) < 10 && Math.abs(r.y - (body.y - 14)) < 12) { r.hit = 1; stam = Math.max(0, stam - 30); PP.sfx('hit'); PP.shake(4); PP.burst(body.x, body.y - camY - 14, 10, ['#8a7a6a', '#fff'], 50, .5, 100); PP.floatText('OUCH!', body.x, body.y - camY - 34, '#ff9a8a'); } }
  rocks = rocks.filter(r => r.y < camY + H + 20);
  if (lv.wet) { while (drops.length < 50) drops.push({ x: Math.random() * W, y: Math.random() * H }); for (const p of drops) { p.y += 240 * dt; p.x -= 30 * dt; if (p.y > H) { p.y = -5; p.x = Math.random() * W + 20; } } }
  camY += (body.y - 110 - camY) * Math.min(1, dt * 4); camY = Math.min(camY, HG() - H);
}
function useChalk() { if (chalk > 0 && stam < 100 && !ended) { chalk--; stam = Math.min(100, stam + 35); PP.sfx('power'); PP.burst(body.x, body.y - camY - 10, 14, ['#fff', '#eee'], 30, .7, -20); } }
function win() {
  ended = 'win'; PP.sfx('win'); const lv = LV[L], par = Math.round(lv.h / 20);
  const st = 1 + (falls <= 1 ? 1 : 0) + (falls === 0 && tm <= par ? 1 : 0);
  S.stars[L] = Math.max(S.stars[L] || 0, st); S.best[L] = Math.min(S.best[L] || 1e9, Math.round(tm)); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save();
  PP.burst(body.x, body.y - camY - 20, 30, ['#ffd23f', '#5ac85a', '#fff', '#ff6a8a'], 90, 1, 60);
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L], cy = camY, hg = HG();
  ART.pace(); ART.bg('rcs' + (lv.wet ? 1 : 0), c => ART.sky(c, 0, 0, W, H, lv.wet ? '#6a7cc0' : '#3a9cf0', lv.wet ? '#c4d0f0' : '#d8f6ff', 16)); if (!lv.wet) ART.glow(280, 30, 60, '#fff4b8', .8);
  ART.roll(ART.hills('rc1', lv.wet ? '#8a9ad0' : '#8ac8e8', { y: 70, amp: 16, peaks: 4, snow: 1 }), 40, 60 - cy * .03, 160);
  for (let i = 0; i < 5; i++) { const y = ((i * 57 - cy * .12) % 230 + 230) % 230; ART.stand('cloud', (i * 97 + PP.time * 3) % 400 - 40, y, .8, { a: .9 }); }
  { const T9 = cliffA(L), o = ((cy % 160) + 160) % 160, y0 = Math.max(0, 30 - cy); g.save(); g.beginPath(); g.rect(0, y0, W, H); g.clip(); for (let y = -o; y < H; y += 160) g.drawImage(T9, 0, y, 320, 160.34); g.restore(); }
  for (const c of crack) { const y = c.y - cy; if (y < -30 || y > H + 10 || c.y < 40) continue; if (c.l > 18) ART.put(frnA, Math.max(26, Math.min(294, c.x)), y + 8, .3, { flip: c.a < 0 }); else { line(g, c.x, y, c.x + 2 * c.a, y + c.l * .5, 'rgba(50,20,60,.5)', 1); line(g, c.x + 2 * c.a, y + c.l * .5, c.x - c.a, y + c.l, 'rgba(50,20,60,.5)', 1); } }
  const sy = 30 - cy; if (sy > -20) { ART.roll(ART.turf('rct', '#6ad04a', '#a87048'), 0, sy - 3, 14); ART.stand('pine', 52, sy + 1, .7); ART.stand('bush', 246, sy + 1, .8); PP.rect(149, sy - 24, 3, 26, K); PP.rect(150, sy - 23, 1, 25, '#fff'); const w9 = Math.sin(PP.time * 4); tri(g, [[152, sy - 24], [172, sy - 18 + w9], [152, sy - 11]], K); tri(g, [[152, sy - 22.4], [168, sy - 17.8 + w9], [152, sy - 12.6]], '#ff5a4a'); }
  const gy = hg - 10 - cy; if (gy < H) { ART.roll(ART.turf('rct', '#6ad04a', '#a87048'), 90, gy - 3); ART.stand('bush', 30, gy + 1, 1); ART.stand('rock', 268, gy + 1, 1.1); ART.stand('bush', 296, gy + 1, .8); }
  // bolts
  for (const b of bolts) { const y = b.y - cy; if (y < -10 || y > H + 10) continue; ART.puff(b.x, y, 3.4, K); ART.puff(b.x, y, 2.5, b.clip ? '#ffd23f' : '#d0d8f0'); ART.puff(b.x, y, 1, K); if (b.clip) { g.strokeStyle = K; g.lineWidth = 2.4; g.beginPath(); g.ellipse(b.x, y + 5, 2, 3.4, 0, 0, 7); g.stroke(); g.strokeStyle = '#8af0ff'; g.lineWidth = 1.1; g.stroke(); } }
  // holds
  const near = [];
  for (const h of holds) { const y = h.y - cy; if (y < -10 || y > H + 10) continue; const d = reach(h), ok = !mv && !fallAnim && d <= R, jp = !mv && !fallAnim && d > R && d <= R * JUMP; drawHold(h, h.x, y, ok, jp); }
  // rope
  const anchor = lastBolt; g.beginPath(); g.moveTo(body.x, body.y - cy - 4); g.lineTo(anchor.x, anchor.y - cy + 2); let prev = anchor; for (const b of bolts.filter(b => b.clip && b.y > anchor.y).sort((a, c) => a.y - c.y)) { g.lineTo(b.x, b.y - cy + 2); } g.lineTo(160, hg - 10 - cy); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#ff6aa0'; g.lineWidth = 1.3; g.stroke();
  drawClimber();
  for (const r of rocks) { if (r.warn > 0) { PP.text('!', r.x, 16 + Math.sin(PP.time * 12) * 2, { a: 'c', c: '#ff5a3a', s: 2, sh: K }); continue; } const y = r.y - cy; ART.put(bldA, r.x, y, .34, { rot: r.y * .04 }); }
  if (lv.wet) for (const p of drops) line(g, p.x, p.y, p.x - 1, p.y + 6, 'rgba(230,242,255,.6)', 1);
  PP.drawParts();
  hud();
  if (msgT > 0) { PP.text(lv.n, W / 2, 60, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('TAP A GLOWING HOLD TO REACH FOR IT', W / 2, 80, { a: 'c', c: '#fff', sh: K }); }
  if (fallAnim) PP.text(fallAnim.why === 'pump' ? 'FALL! THE ROPE CATCHES YOU' : 'SLIPPED! THE ROPE CATCHES YOU', W / 2, 50, { a: 'c', c: '#ffd23f', sh: K });
  if (ended && endT > .8) endPanel();
}
const RC = ['#e0a070', '#f0b878', '#cc8a60', '#a8acd8', '#d89868', '#8c94c4', '#ccaaa8', '#a8a0c4'];
const cliffA = L => art('rcw' + L, 960, 480, c => { const f = RC[L], l = ART.mix(f, '#ffffff', .3), d = ART.mix(f, '#4a2050', .3), dd = ART.mix(f, '#30104a', .55), r = ART.rnd(L * 7 + 5); const e = (y, s) => 36 + Math.sin(y * Math.PI / 240 * (s + 2)) * 10 + Math.sin(y * Math.PI / 240 * (5 + s)) * 6; const P = []; for (let k = 0; k < 64; k++) P.push([r() * 900 + 10, r() * 480, 40 + r() * 80, 20 + r() * 40, r()]);
    Q(c, 0, 0, 960, 480, f); for (const [x, y, w, h, q] of P) for (const o of [-480, 0, 480]) { const Y = y + o; if (Y < -90 || Y > 570) continue; tri(c, [[x, Y], [x + w * .5, Y - h * .6], [x + w, Y - h * .1], [x + w * .8, Y + h * .5], [x + w * .2, Y + h * .6]], q > .5 ? ART.mix(f, d, .45) : ART.mix(f, l, .4)); tri(c, [[x, Y], [x + w * .5, Y - h * .6], [x + w, Y - h * .1], [x + w * .5, Y - h * .1]], q > .5 ? ART.mix(f, d, .15) : l); line(c, x + w * .2, Y + h * .6, x + w * .8, Y + h * .5, dd, 2); }
    for (let k = 0; k < 150; k++) Q(c, r() * 940, Math.floor(r() * 476), 3 + r() * 6, 2, k % 2 ? l : d);
    for (let y = 0; y < 480; y++) { const a = e(y, 1), b = 960 - e(y, 2); c.clearRect(0, y, a, 1); c.clearRect(b, y, 960, 1); Q(c, a, y, 4, 1, K); Q(c, a + 4, y, 12, 1, l); Q(c, b - 4, y, 4, 1, K); Q(c, b - 22, y, 18, 1, d); } });
const frnA = art('rcfrn', 60, 48, c => { [[-22, 20], [-14, 32], [0, 38], [14, 32], [22, 20]].forEach(([x, y], i) => { line(c, 30, 6, 30 + x, 6 + y, '#1e5a34', 7); line(c, 30, 6, 30 + x, 5 + y, i % 2 ? '#4ab84a' : '#8ae06a', 4); }); el(c, 30, 8, 8, 6, '#2a7a3a'); el(c, 28, 6, 4, 3, '#8ae06a'); });
const bldA = art('rcbld', 48, 48, c => { tri(c, [[2, 26], [8, 8], [24, 1], [42, 8], [47, 28], [36, 45], [14, 46]], K); tri(c, [[5, 26], [11, 10], [24, 4], [40, 10], [44, 28], [34, 42], [15, 43]], '#9a8aa8'); tri(c, [[11, 10], [24, 4], [40, 10], [28, 20], [14, 22]], '#d0c4e0'); tri(c, [[28, 20], [40, 10], [44, 28], [34, 42]], '#74648a'); });
const HA = (t, cr) => art('rch' + t + cr, t === 'ledge' ? 102 : 42, 42, c => { const f = HT[t].c, l = ART.mix(f, '#ffffff', .5), d = ART.mix(f, '#301050', .4); if (t === 'ledge') { tri(c, [[0, 8], [102, 8], [92, 30], [70, 40], [30, 38], [10, 28]], K); tri(c, [[4, 11], [98, 11], [89, 28], [69, 36], [31, 35], [13, 26]], '#a88878'); Q(c, 0, 6, 102, 12, K); Q(c, 2, 8, 98, 8, '#fff0d0'); [14, 78].forEach(x => oe(c, x, 7, 8, 4, '#6ad04a', '#1e5a34')); return; }
    if (t === 'jug') { el(c, 21, 21, 19, 17, K); el(c, 21, 21, 16, 14, f); el(c, 21, 14, 12, 5, l); el(c, 21, 24, 11, 6, d); el(c, 21, 26, 9, 3, K); } else if (t === 'crimp') { tri(c, [[1, 14], [41, 14], [36, 30], [6, 30]], K); tri(c, [[4, 17], [38, 17], [34, 27], [8, 27]], f); Q(c, 4, 16, 34, 4, l); } else if (t === 'sloper') { el(c, 21, 24, 20, 17, K); el(c, 21, 24, 17, 14, f); el(c, 16, 17, 9, 5, l); el(c, 12, 15, 3, 2, '#ffffff'); } else { tri(c, [[2, 14], [16, 5], [38, 9], [41, 27], [26, 37], [5, 32]], K); tri(c, [[5, 16], [17, 8], [35, 12], [38, 26], [25, 34], [8, 30]], '#d8a868'); tri(c, [[5, 16], [17, 8], [35, 12], [22, 18]], '#ffdca0'); line(c, 20, 9, 24, 20, K, 2); line(c, 24, 20, 17, 32, K, 2); if (cr) { line(c, 24, 20, 37, 22, K, 2); line(c, 12, 14, 20, 24, K, 2); } } });
function drawHold(h, x, y, ok, jp) { if (ok || jp) { const u = ok ? 1 + Math.sin(PP.time * 6) * .1 : 1, w = (h.t === 'ledge' ? 19 : 9.5) * u, v = (h.t === 'ledge' ? 9 : 9.5) * u; if (ok) ART.glow(x, y, w * 1.5, '#ffffff', .55); g.strokeStyle = ok ? '#ffffff' : 'rgba(255,210,63,.75)'; g.lineWidth = 1.2; if (!ok) g.setLineDash([2, 2]); g.beginPath(); g.ellipse(x, y, w, v, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  const cr = h.t === 'crumb' && h.used > .2 ? 1 : 0; ART.put(HA(h.t, cr), x + (h.used > 1.2 && h.t === 'crumb' ? Math.sin(PP.time * 50) : 0), y + (h.t === 'ledge' ? 3 : 0), .3334, { flip: h.rot > 3 }); }
const clA = art('rccl', 48, 90, c => { el(c, 24, 48, 15, 20, K); el(c, 24, 47, 12, 17, '#f0483e'); el(c, 18, 38, 5, 6, '#ff9a8a'); Q(c, 22, 34, 4, 28, '#c02a34'); Q(c, 11, 62, 26, 14, K); Q(c, 13, 64, 22, 9, '#3a5ad0'); Q(c, 11, 60, 26, 5, K); Q(c, 13, 61, 22, 3, '#ffd23f'); Q(c, 30, 62, 13, 15, K); Q(c, 32, 65, 9, 10, '#fff4e0'); el(c, 36, 64, 4, 2, '#ffffff'); el(c, 24, 21, 14, 14, K); el(c, 24, 21, 11, 11, '#f8c8a0'); Q(c, 13, 20, 22, 9, '#7a4a2c'); el(c, 24, 14, 15, 12, K); el(c, 24, 13, 12, 9, '#ffc22b'); el(c, 19, 9, 5, 3, '#fff0a8'); Q(c, 11, 18, 26, 3, '#d88a1a'); });
const limb9 = (P, c, w) => { for (const [k, z] of [[K, w + 2], [c, w]]) { g.strokeStyle = k; g.lineWidth = z; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.lineCap = 'butt'; };
function drawClimber() { const bx = body.x, by = body.y - camY;
  const hp = hands.map((o, i) => { if (mv && mv.i === i) { const k = Math.min(1, mv.t / mv.dur); return { x: mv.from.x + (mv.h.x - mv.from.x) * k, y: mv.from.y + (mv.h.y - mv.from.y) * k - camY }; } return o.h ? { x: o.h.x, y: o.h.y - camY } : { x: body.x + (i ? 8 : -8), y: by - 4 + Math.sin(PP.time * 6 + i) * 2 }; });
  const feet = [-1, 1].map(s => { let best = null, bd = 1e9; for (const h of holds) { if (h.y < by + camY - 2 || h.y > by + camY + 26) continue; if (Math.sign(h.x - bx) !== s && Math.abs(h.x - bx) > 4) continue; const d = Math.hypot(h.x - bx - s * 6, h.y - (by + camY + 16)); if (d < bd && d < 22) { bd = d; best = h; } } return best ? { x: best.x, y: best.y - camY - 2 } : { x: bx + s * 4, y: by + 14 + Math.sin(PP.time * 5 + s) }; });
  feet.forEach((q, i) => { const s = i ? 1 : -1; limb9([[bx + s * 2.4, by], [(bx + q.x) / 2 + s * 4, (by + q.y) / 2 - 1], [q.x, q.y]], '#4a6ae0', 3); ART.puff(q.x, q.y + 1, 2.8, K); ART.puff(q.x, q.y + 1, 1.9, '#ffb02a'); });
  ART.put(clA, bx, by - 10, .335, { rot: Math.max(-.25, Math.min(.25, (body.tx - body.x) * .015)) });
  hp.forEach((q, i) => { const s = i ? 1 : -1, sx = bx + s * 4.4, sy = by - 13; limb9([[sx, sy], [(sx + q.x) / 2 + s * 3, (sy + q.y) / 2 + 3], [q.x, q.y + 1]], '#f8c8a0', 2.4); limb9([[sx, sy], [sx + ((sx + q.x) / 2 + s * 3 - sx) * .5, sy + ((sy + q.y) / 2 + 3 - sy) * .5]], '#f0483e', 3); ART.puff(q.x, q.y, 2.7, K); ART.puff(q.x, q.y, 1.9, '#fff4e8'); }); }
function hud() {
  const lv = LV[L], hg = HG();
  ART.hud(12);
  PP.text('GRIP', 4, 3, { c: '#fff' }); ART.bar(30, 2, 72, 8, stam / 100, stam < 30 ? '#ff5a4a' : stam < 60 ? '#ffd23f' : '#5ad85a');
  const ht = Math.max(0, Math.round((hg - 40 - body.y) / 10)), tot = Math.round((hg - 80) / 10);
  PP.text(ht + 'M / ' + tot + 'M', 108, 3, { c: '#fff' });
  PP.text(PP.fmtTime(tm), 182, 3, { c: '#fff' });
  PP.text('FALLS ' + falls, 222, 3, { c: falls ? '#ffb08a' : '#c8e8ff' });
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#c4cce8' })) state = 'menu';
  // height bar
  PP.rect(W - 8, 16, 5, H - 40, K); PP.rect(W - 7, 17, 3, H - 42, '#4a5078'); PP.rect(W - 7, 16 + (H - 40) * (1 - ht / tot), 3, (H - 41) * ht / tot, '#8ae06a'); ART.puff(W - 5.5, 16 + (H - 40) * (1 - ht / tot), 3.6, K); ART.puff(W - 5.5, 16 + (H - 40) * (1 - ht / tot), 2.6, '#ffd23f');
  if (!ended) { ART.panel(4, H - 24, 56, 20, chalk ? '#fff8e8' : '#8a90b0'); PP.text('CHALK ' + chalk, 32, H - 17, { a: 'c', c: '#3a3a4a' }); }
  // hold legend for current hands
  const hs = hands.map(o => o.h).filter(Boolean); if (hs.length && !ended) { const t = hs.map(h => HT[h.t].n).join(' + '); PP.text(t, W / 2, H - 10, { a: 'c', c: '#fff', sh: K }); }
}
function endPanel() {
  const lv = LV[L], par = Math.round(lv.h / 20), st = 1 + (falls <= 1 ? 1 : 0) + (falls === 0 && tm <= par ? 1 : 0);
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(70, 34, 180, 110, '#24285c'); PP.rect(71, 35, 178, 20, '#8ae06a');
  PP.text('TOPPED OUT!', 160, 38, { a: 'c', s: 2, c: K });
  for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 60 + 6.8, i < st, 0.88);
  PP.text('TIME ' + PP.fmtTime(tm) + '   FALLS ' + falls, 160, 80, { a: 'c', c: '#fff' });
  PP.text('3 STARS - NO FALLS UNDER ' + PP.fmtTime(par), 160, 90, { a: 'c', c: '#a8b8c8' });
  const nx = L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('CLIFFS', 110, 124, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); ART.bg('rcm', c => ART.sky(c, 0, 0, W, H, '#3a9cf0', '#d8f6ff', 16)); ART.glow(270, 34, 60, '#fff4b8', .8); for (let i = 0; i < 4; i++) ART.stand('cloud', (i * 101 + PP.time * 4) % 400 - 40, 50 + (i * 23) % 40, .9); ART.roll(ART.hills('rcm1', '#a8b8e8', { y: 74, amp: 10, peaks: 5, snow: 1 }), 20, 40, 170); ART.roll(ART.hills('rcm2', '#5ac07a', { y: 100, amp: 12, trees: 'fir', n: 34 }), 60, 90, 120);
  ART.title(['ROCK CLIMBER'], 5, ['#ffd23f'], PP.time, 3);
  PP.text('REACH, GRIP, REST AND TOP OUT', 160, 32, { a: 'c', c: '#fff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 26 + c * 68, y = 46 + r * 58, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 64, 54, { fill: op ? '#ffd8a8' : '#8ad4ff', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 32, y + 4, { a: 'c', s: 1.5, c: K }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 32, y + 16 + k * 8, { a: 'c', c: K })); PP.text(Math.round(LV[i].h / 10) + 'M', x + 32, y + 34, { a: 'c', c: '#8a4a2a' });
      for (let k = 0; k < 3; k++) ART.star(x + 22 + k * 10, y + 43 + 3.4, k < st, 0.44); }
    else PP.text('LOCKED', x + 32, y + 22, { a: 'c', c: '#7a6a5a' });
  }
}

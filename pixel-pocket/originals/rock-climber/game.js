/* Rock Climber - an original Pixel Pocket game */
const W = 320, H = 180, R = 50, JUMP = 1.55;
PP.screen(W, H, '#7ab8e0');
const g = PP.x, K = '#000';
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
  // sky & distance
  const sky = lv.wet ? ['#7a8aa0', '#a8b4c4'] : ['#6ab0e8', '#c8e8ff'];
  for (let y = 0; y < H; y += 4) { const t = y / H; PP.rect(0, y, W, 4, t < .5 ? sky[0] : sky[1]); }
  for (let i = 0; i < 6; i++) { const x = (i * 71 - cy * .05) % W; PP.rect(x, 20 + (i * 37) % 60, 24, 5, 'rgba(255,255,255,.7)'); }
  // cliff face
  g.fillStyle = lv.rock1; g.fillRect(14, -cy, W - 28, hg);
  for (let y = Math.floor(cy / 16) * 16; y < cy + H; y += 16) { const o = Math.sin(y * .37) * 6; PP.rect(14 + o, y - cy, W - 28, 1, 'rgba(0,0,0,.12)'); const e = Math.sin(y * .13) * 5; PP.rect(10 + e, y - cy, 8, 16, lv.rock1); PP.rect(W - 18 - e, y - cy, 8, 16, lv.rock1); PP.rect(10 + e, y - cy, 2, 16, 'rgba(0,0,0,.2)'); PP.rect(W - 12 - e, y - cy, 2, 16, 'rgba(255,255,255,.15)'); }
  for (const c of crack) { const y = c.y - cy; if (y < -30 || y > H + 10) continue; for (let i = 0; i < c.l; i++) PP.rect(c.x + Math.sin(i * .7) * 2 * c.a, y + i, 1, 1, 'rgba(0,0,0,.25)'); if (c.l > 18) { PP.rect(c.x - 2, y + c.l, 5, 3, '#4a8a3a'); PP.rect(c.x - 1, y + c.l - 1, 3, 1, '#6aaa4a'); } }
  // summit
  const sy = 30 - cy; if (sy > -20) { PP.rect(0, sy - 30, W, 34, sky[1]); PP.rect(14, sy, W - 28, 6, '#6a9a4a'); PP.rect(150, sy - 16, 1, 16, '#8a6a4a'); PP.rect(151, sy - 16, 10, 6, '#ff5a4a'); }
  // ground
  const gy = hg - 10 - cy; if (gy < H) { PP.rect(0, gy, W, H, '#5a8a3a'); PP.rect(0, gy, W, 2, '#7aaa4a'); }
  // bolts
  for (const b of bolts) { const y = b.y - cy; if (y < -10 || y > H + 10) continue; PP.rect(b.x - 2, y - 2, 4, 4, '#c8c8d0'); PP.rect(b.x - 1, y - 1, 2, 2, '#6a6a78'); if (b.clip) { PP.rect(b.x - 1, y + 2, 2, 5, '#ff5a8a'); } }
  // holds
  const near = [];
  for (const h of holds) { const y = h.y - cy; if (y < -10 || y > H + 10) continue; const d = reach(h), ok = !mv && !fallAnim && d <= R, jp = !mv && !fallAnim && d > R && d <= R * JUMP; drawHold(h, h.x, y, ok, jp); }
  // rope
  const anchor = lastBolt; g.strokeStyle = '#ff5a8a'; g.lineWidth = 1; g.beginPath(); g.moveTo(body.x, body.y - cy - 4); g.lineTo(anchor.x, anchor.y - cy + 2); let prev = anchor; for (const b of bolts.filter(b => b.clip && b.y > anchor.y).sort((a, c) => a.y - c.y)) { g.lineTo(b.x, b.y - cy + 2); } g.lineTo(160, hg - 10 - cy); g.stroke();
  drawClimber();
  for (const r of rocks) { if (r.warn > 0) { if (Math.sin(PP.time * 18) > 0) { PP.text('!', r.x, 16, { a: 'c', c: '#ff5a3a', s: 2, sh: K }); } continue; } const y = r.y - cy; PP.rect(r.x - 4, y - 4, 8, 8, '#6a5a4a'); PP.rect(r.x - 3, y - 4, 4, 2, '#8a7a6a'); }
  if (lv.wet) for (const p of drops) PP.rect(p.x, p.y, 1, 4, 'rgba(220,235,255,.5)');
  PP.drawParts();
  hud();
  if (msgT > 0) { PP.text(lv.n, W / 2, 60, { a: 'c', s: 2, c: '#fff', sh: K }); PP.text('TAP A GLOWING HOLD TO REACH FOR IT', W / 2, 80, { a: 'c', c: '#fff', sh: K }); }
  if (fallAnim) PP.text(fallAnim.why === 'pump' ? 'FALL! THE ROPE CATCHES YOU' : 'SLIPPED! THE ROPE CATCHES YOU', W / 2, 50, { a: 'c', c: '#ffd23f', sh: K });
  if (ended && endT > .8) endPanel();
}
function drawHold(h, x, y, ok, jp) {
  const c = HT[h.t].c;
  if (ok || jp) { g.globalAlpha = ok ? .35 + Math.sin(PP.time * 6) * .15 : .18; g.fillStyle = ok ? '#fff' : '#ffd23f'; g.beginPath(); g.arc(x, y, h.t === 'ledge' ? 13 : 7, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (h.t === 'ledge') { PP.rect(x - 14, y - 2, 28, 5, '#7a6a5a'); PP.rect(x - 14, y - 3, 28, 2, c); PP.rect(x - 10, y - 5, 3, 2, '#5a9a3a'); return; }
  const s = h.t === 'jug' ? 4 : h.t === 'sloper' ? 4 : 3;
  PP.rect(x - s, y - s + 1, s * 2, s * 2 - 1, 'rgba(0,0,0,.35)');
  if (h.t === 'jug') { PP.rect(x - 4, y - 3, 8, 5, c); PP.rect(x - 3, y - 1, 6, 2, '#2a5a2a'); }
  else if (h.t === 'crimp') { PP.rect(x - 4, y - 1, 8, 2, c); PP.rect(x - 4, y - 2, 8, 1, '#ffd0a0'); }
  else if (h.t === 'sloper') { PP.rect(x - 4, y - 3, 8, 5, c); PP.rect(x - 3, y - 4, 6, 1, c); PP.rect(x - 2, y - 3, 3, 1, '#c8e4ff'); }
  else { const sh = h.used > 1.2 && Math.sin(PP.time * 40) > 0 ? 1 : 0; PP.rect(x - 4 + sh, y - 2, 8, 4, c); PP.rect(x - 1 + sh, y - 2, 1, 4, '#5a3a2a'); }
}
function drawClimber() {
  const bx = Math.round(body.x), by = Math.round(body.y - camY);
  // arms
  const hp = hands.map((o, i) => { if (mv && mv.i === i) { const k = Math.min(1, mv.t / mv.dur); return { x: mv.from.x + (mv.h.x - mv.from.x) * k, y: mv.from.y + (mv.h.y - mv.from.y) * k - camY }; } return o.h ? { x: o.h.x, y: o.h.y - camY } : { x: body.x + (i ? 8 : -8), y: by - 4 + Math.sin(PP.time * 6 + i) * 2 }; });
  const sh = [{ x: bx - 3, y: by - 14 }, { x: bx + 3, y: by - 14 }];
  g.strokeStyle = '#f0c090'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(sh[i].x, sh[i].y); g.lineTo(hp[i].x, hp[i].y + 1); g.stroke(); PP.rect(hp[i].x - 1, hp[i].y - 1, 3, 3, '#f0c090'); }
  // legs to footholds
  const feet = [-1, 1].map(s => { let best = null, bd = 1e9; for (const h of holds) { if (h.y < by + camY - 2 || h.y > by + camY + 26) continue; if (Math.sign(h.x - bx) !== s && Math.abs(h.x - bx) > 4) continue; const d = Math.hypot(h.x - bx - s * 6, h.y - (by + camY + 16)); if (d < bd && d < 22) { bd = d; best = h; } } return best ? { x: best.x, y: best.y - camY - 2 } : { x: bx + s * 4, y: by + 14 + Math.sin(PP.time * 5 + s) }; });
  g.strokeStyle = '#3a4a8a'; g.lineWidth = 3; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(bx + (i ? 2 : -2), by); g.lineTo(feet[i].x, feet[i].y); g.stroke(); PP.rect(feet[i].x - 2, feet[i].y, 4, 2, '#4a2a1a'); }
  // body
  PP.rect(bx - 4, by - 15, 8, 12, '#e84a3a'); PP.rect(bx - 4, by - 4, 8, 3, '#2a2a3a'); PP.rect(bx - 3, by - 13, 2, 8, '#ff7a5a');
  PP.rect(bx - 3, by - 22, 6, 6, '#f0c090'); PP.rect(bx - 4, by - 24, 8, 3, '#ffd23f'); PP.rect(bx - 3, by - 25, 6, 1, '#ffd23f');
  PP.rect(bx + 4, by - 10, 3, 4, '#f4f0e8');
}
function hud() {
  const lv = LV[L], hg = HG();
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.5)');
  PP.text('GRIP', 4, 3, { c: '#fff' }); PP.rect(30, 3, 70, 6, '#2a2a34'); PP.rect(30, 3, 70 * stam / 100, 6, stam < 30 ? (Math.sin(PP.time * 10) > 0 ? '#ff5a3a' : '#8a2a1a') : stam < 60 ? '#ffd23f' : '#5ac85a');
  const ht = Math.max(0, Math.round((hg - 40 - body.y) / 10)), tot = Math.round((hg - 80) / 10);
  PP.text(ht + 'M / ' + tot + 'M', 108, 3, { c: '#fff' });
  PP.text(PP.fmtTime(tm), 182, 3, { c: '#fff' });
  PP.text('FALLS ' + falls, 222, 3, { c: falls ? '#ffb08a' : '#c8e8ff' });
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#445' })) state = 'menu';
  // height bar
  PP.rect(W - 6, 16, 3, H - 40, 'rgba(0,0,0,.3)'); PP.rect(W - 7, 16 + (H - 40) * (1 - ht / tot) - 1, 5, 3, '#ffd23f');
  if (!ended) { PP.box(4, H - 24, 56, 20, chalk ? '#f4f0e8' : '#888', '#5a5a6a'); PP.text('CHALK ' + chalk, 32, H - 17, { a: 'c', c: '#3a3a4a' }); }
  // hold legend for current hands
  const hs = hands.map(o => o.h).filter(Boolean); if (hs.length && !ended) { const t = hs.map(h => HT[h.t].n).join(' + '); PP.text(t, W / 2, H - 10, { a: 'c', c: '#fff', sh: K }); }
}
function endPanel() {
  const lv = LV[L], par = Math.round(lv.h / 20), st = 1 + (falls <= 1 ? 1 : 0) + (falls === 0 && tm <= par ? 1 : 0);
  PP.box(70, 34, 180, 110, '#1a2a3a', '#ffd23f');
  PP.text('TOPPED OUT!', 160, 42, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 60, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a5a' });
  PP.text('TIME ' + PP.fmtTime(tm) + '   FALLS ' + falls, 160, 80, { a: 'c', c: '#fff' });
  PP.text('3★: NO FALLS UNDER ' + PP.fmtTime(par), 160, 90, { a: 'c', c: '#a8b8c8' });
  const nx = L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('CLIFFS', 110, 124, 100, 14, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  for (let y = 0; y < H; y += 4) PP.rect(0, y, W, 4, y < 90 ? '#6ab0e8' : '#a8d4f4');
  g.fillStyle = '#8a7a6a'; g.beginPath(); g.moveTo(0, H); g.lineTo(60, 40); g.lineTo(110, 70); g.lineTo(170, 20); g.lineTo(240, 80); g.lineTo(290, 50); g.lineTo(W, 90); g.lineTo(W, H); g.fill();
  g.fillStyle = '#f4f4f8'; g.beginPath(); g.moveTo(160, 28); g.lineTo(170, 20); g.lineTo(182, 32); g.fill();
  PP.text('ROCK CLIMBER', 160, 6, { a: 'c', s: 3, c: '#fff', sh: '#5a3a2a' });
  PP.text('REACH, GRIP, REST AND TOP OUT', 160, 30, { a: 'c', c: '#fff', sh: '#5a3a2a' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 26 + c * 68, y = 46 + r * 58, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 64, 54, { fill: op ? '#4a3a2e' : '#3a3430', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 32, y + 4, { a: 'c', s: 1.5, c: '#ffd23f' }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 32, y + 16 + k * 8, { a: 'c', c: '#f0e0c8' })); PP.text(Math.round(LV[i].h / 10) + 'M', x + 32, y + 34, { a: 'c', c: '#c8b090' });
      for (let k = 0; k < 3; k++) PP.text('★', x + 22 + k * 10, y + 43, { a: 'c', c: k < st ? '#ffd23f' : '#5a4a3a' }); }
    else PP.text('LOCKED', x + 32, y + 22, { a: 'c', c: '#7a6a5a' });
  }
}

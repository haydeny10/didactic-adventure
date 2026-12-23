/* Hedgehog Roll - an original Pixel Pocket game */
const W = 320, H = 180, G = 330, RAD = 7;
const g = ART.start(W, H, '#8ad0f4'), K = '#1a1a2a', { R: Q, el, oe, tri, line, art } = EDU;
let S = PP.load('hedgehog-roll', { open: 1, stars: {}, apples: {} });
const save = () => PP.save('hedgehog-roll', S);
// [type, length, height, extras]  extras: a apples, b beetle, B bee, s spring, l high leaf, L low leaf, c checkpoint, k crate
const LV = [
  { n: 'MEADOW MORNING', pal: 0, f: [['flat', 120, 0, 'a'], ['hill', 160, 30, 'a'], ['flat', 80, 0, 'L'], ['valley', 180, 40, 'a'], ['ramp', 90, 26, ''], ['gap', 60], ['flat', 100, 0, 'ac'], ['hill', 200, 50, 'la'], ['flat', 80, 0, 'b'], ['down', 120, -30, 'a'], ['valley', 200, 50, 'a'], ['ramp', 80, 30, ''], ['gap', 70], ['flat', 80, 0, 'L'], ['flat', 120, 0, 'a']] },
  { n: 'BLACKBERRY LANE', pal: 0, f: [['flat', 100, 0, 'a'], ['bramble', 40], ['flat', 80, 0, 'b'], ['hill', 160, 40, 'a'], ['bramble', 50], ['flat', 60, 0, 'L'], ['up', 100, 40, 'a'], ['flat', 80, 0, 'bc'], ['valley', 200, 60, 'a'], ['ramp', 90, 30, ''], ['bramble', 70], ['flat', 80, 0, 'l'], ['down', 120, -40, 'a'], ['flat', 80, 0, 'b'], ['bramble', 40], ['flat', 60, 0, 'a'], ['hill', 140, 40, 'L'], ['flat', 120, 0, 'a']] },
  { n: 'BUSY BEE GARDEN', pal: 1, f: [['flat', 100, 0, 'a'], ['flat', 80, 0, 'sB'], ['flat', 80, 0, 'l'], ['valley', 160, 40, 'aB'], ['flat', 60, 0, 'c'], ['step', 0, 30], ['flat', 80, 0, 'sa'], ['step', 0, 40], ['flat', 100, 0, 'BL'], ['down', 160, -70, 'a'], ['gap', 60], ['flat', 80, 0, 'Bs'], ['flat', 60, 0, 'l'], ['hill', 160, 40, 'aB'], ['flat', 120, 0, 'a']] },
  { n: 'ROLLING DOWNS', pal: 0, f: [['flat', 80, 0, 'a'], ['up', 160, 60, 'a'], ['down', 200, -100, 'a'], ['valley', 240, 50, 'a'], ['ramp', 100, 40, ''], ['gap', 90], ['flat', 80, 0, 'cL'], ['hill', 240, 70, 'al'], ['down', 160, -60, 'b'], ['valley', 260, 70, 'a'], ['ramp', 100, 50, ''], ['gap', 90], ['flat', 60, 0, 'l'], ['hill', 200, 60, 'a'], ['flat', 120, 0, 'a']] },
  { n: 'WOODLAND STEPS', pal: 2, f: [['flat', 100, 0, 'a'], ['step', 0, 20], ['flat', 60, 0, 'k'], ['step', 0, 24], ['flat', 80, 0, 'bL'], ['down', 140, -50, 'a'], ['flat', 60, 0, 'k'], ['flat', 80, 0, 'c'], ['step', 0, 30], ['flat', 60, 0, 'sl'], ['step', 0, 30], ['flat', 80, 0, 'B'], ['down', 200, -90, 'a'], ['valley', 180, 40, 'a'], ['ramp', 80, 30, ''], ['gap', 70], ['flat', 80, 0, 'kL'], ['bramble', 40], ['flat', 120, 0, 'a']] },
  { n: 'STREAM CROSSING', pal: 1, f: [['flat', 100, 0, 'a'], ['ramp', 80, 24, ''], ['gap', 70], ['flat', 60, 0, 'L'], ['flat', 40, 0, 's'], ['gap', 80], ['flat', 80, 0, 'bc'], ['up', 120, 40, 'a'], ['down', 180, -80, 'a'], ['ramp', 90, 30, ''], ['gap', 90], ['flat', 130, 0, 'l'], ['flat', 50, 0, 's'], ['gap', 80], ['flat', 80, 0, 'a'], ['flat', 100, 0, 'a'], ['ramp', 60, 14, ''], ['gap', 64], ['flat', 80, 0, 'L'], ['flat', 120, 0, 'a']] },
  { n: 'MOONLIT HEATH', pal: 3, f: [['flat', 100, 0, 'a'], ['hill', 180, 50, 'aB'], ['bramble', 60], ['flat', 80, 0, 'bL'], ['down', 160, -60, 'a'], ['valley', 220, 60, 'a'], ['ramp', 100, 44, ''], ['gap', 90], ['flat', 80, 0, 'c'], ['step', 0, 30], ['flat', 60, 0, 'ks'], ['flat', 80, 0, 'l'], ['down', 200, -90, 'aB'], ['bramble', 60], ['flat', 80, 0, 'b'], ['valley', 220, 60, 'a'], ['ramp', 100, 44, ''], ['gap', 90], ['flat', 80, 0, 'L'], ['flat', 120, 0, 'a']] },
  { n: 'HOME FOR WINTER', pal: 4, f: [['flat', 100, 0, 'a'], ['up', 140, 50, 'a'], ['down', 220, -110, 'ab'], ['valley', 240, 60, 'aB'], ['ramp', 100, 44, ''], ['gap', 90], ['flat', 80, 0, 'cL'], ['bramble', 50], ['flat', 60, 0, 'k'], ['step', 0, 30], ['flat', 60, 0, 's'], ['step', 0, 40], ['flat', 80, 0, 'lB'], ['down', 200, -100, 'a'], ['gap', 70], ['flat', 80, 0, 'bc'], ['hill', 220, 60, 'aB'], ['valley', 240, 70, 'a'], ['ramp', 100, 48, ''], ['gap', 90], ['flat', 80, 0, 'L'], ['bramble', 40], ['flat', 140, 0, 'a']] },
];
const PAL = [
  { sky: ['#8ad0f4', '#d8f4ff'], hill: '#8ad08a', g1: '#5ab84a', g2: '#3a8a3a', dirt: '#8a5a3a' },
  { sky: ['#9ad8f8', '#fff0d0'], hill: '#a8d878', g1: '#6ac84a', g2: '#4a9a3a', dirt: '#9a6a3a' },
  { sky: ['#6aa8c8', '#c8e8d8'], hill: '#4a8a5a', g1: '#4a9a4a', g2: '#2a6a3a', dirt: '#6a4a2a' },
  { sky: ['#1a2448', '#3a4a7a'], hill: '#2a3a5a', g1: '#3a6a4a', g2: '#2a4a3a', dirt: '#3a2a2a' },
  { sky: ['#a8c0e0', '#f0e8f0'], hill: '#c8d4e8', g1: '#e8eef8', g2: '#a8b8d0', dirt: '#7a5a4a' },
];
let state = 'menu', L = 0, hgt, LW, hh, items, foes, cks, tm = 0, ended = 0, endT = 0, cam = { x: 0, y: 0 }, hearts = 3, inv = 0, apples = 0, leaves = 0, cp, msgT = 0, BOT = null, den = 0, brambles;
function build(lv) {
  const segs = lv.f; let total = 80; for (const s of segs) total += s[1] || 0; total += 160;
  LW = total; hgt = new Float32Array(LW + 2); items = []; foes = []; cks = []; brambles = [];
  let x = 0, base = 120;
  for (let i = 0; i < 80; i++) hgt[x++] = base;
  for (const s of segs) {
    const [t, len, h, ex = ''] = s, x0 = x;
    if (t === 'step') { base -= h; continue; }
    for (let i = 0; i < len; i++, x++) {
      const k = i / len; let y = base;
      if (t === 'hill') y = base - Math.sin(k * Math.PI) * h;
      else if (t === 'valley') y = base + Math.sin(k * Math.PI) * h;
      else if (t === 'ramp') y = base - k * k * Math.min(h, 14);
      else if (t === 'up' || t === 'down') y = base - (1 - Math.cos(k * Math.PI)) / 2 * h;
      else if (t === 'gap') y = 9999;
      hgt[x] = y;
    }
    if (t === 'up' || t === 'down') base -= h;
    if (t === 'bramble') brambles.push([x0, x]);
    // extras
    for (const c of ex) {
      const mid = x0 + len / 2 | 0;
      if (c === 'a') for (let i = 10; i < len - 6; i += 22) { const ax = x0 + i; items.push({ t: 'apple', x: ax, y: hgt[ax] - 14 }); }
      if (c === 'b') foes.push({ t: 'beetle', x: mid, x0: x0 + 6, x1: x - 6, d: 1 });
      if (c === 'B') foes.push({ t: 'bee', x: mid, cx: mid, cy: hgt[mid] - 40, ph: Math.random() * 6 });
      if (c === 's') items.push({ t: 'spring', x: x0 + 20, y: hgt[x0 + 20] });
      if (c === 'l') items.push({ t: 'leaf', x: mid, y: hgt[mid] - 70 });
      if (c === 'L') items.push({ t: 'leaf', x: mid, y: hgt[mid] - 16 });
      if (c === 'c') cks.push({ x: x0 + 20, y: hgt[x0 + 20], on: 0 });
      if (c === 'k') items.push({ t: 'crate', x: mid, y: hgt[mid] });
    }
  }
  for (let i = 0; i < 160; i++) hgt[x++] = base;
  hgt[LW] = hgt[LW + 1] = base;
  den = LW - 70;
}
const gh = x => { const i = Math.max(0, Math.min(LW, x | 0)), f = x - i; const a = hgt[i], b = hgt[Math.min(LW, i + 1)]; if (a > 5000 || b > 5000) return Math.min(a, b) > 5000 ? 9999 : (f < .5 ? a : b); return a + (b - a) * f; };
function start(i) {
  L = i; build(LV[i]);
  hh = { x: 40, y: gh(40) - RAD, vx: 0, vy: 0, curl: 0, ang: 0, ground: 1, face: 1, walk: 0, jumpT: 0 };
  cp = { x: 40 }; tm = 0; ended = 0; endT = 0; hearts = 3; inv = 0; apples = 0; leaves = 0; msgT = 2.5;
  cam.x = 0; cam.y = hh.y - 110; PP.parts.length = 0; state = 'play'; PP.sfx('click');
}
PP.loop(update, render);
const MUS_G = PP.genSong('hedgehog-roll', false);
function update(dt) { PP.playSong(MUS_G);
  if (state !== 'play') { PP.vbuttons([]); return; }
  PP.vbuttons([{ k: 'ArrowLeft', x: 4, y: H - 40, w: 36, h: 36, label: '<' }, { k: 'ArrowRight', x: 44, y: H - 40, w: 36, h: 36, label: '>' }, { k: 'ArrowDown', x: W - 96, y: H - 40, w: 44, h: 36, label: 'CURL' }, { k: 'ArrowUp', x: W - 48, y: H - 40, w: 44, h: 36, label: 'JUMP' }]);
  dt = Math.min(dt, .033); if (msgT > 0) msgT -= dt;
  if (ended) { endT += dt; return; }
  tm += dt; inv -= dt;
  const inp = BOT ? BOT() : { l: PP.down('ArrowLeft', 'a'), r: PP.down('ArrowRight', 'd'), c: PP.down('ArrowDown', 's', 'Shift'), j: PP.hit('ArrowUp', 'w', ' ') };
  const n = 3; for (let k = 0; k < n; k++) phys(dt / n, inp, k === 0);
  // camera
  cam.x += (hh.x - 110 + hh.vx * .5 - cam.x) * Math.min(1, dt * 4); cam.x = Math.max(0, Math.min(LW - W, cam.x));
  cam.y += (hh.y - 105 - cam.y) * Math.min(1, dt * 3);
  // foes
  for (const f of foes) {
    if (f.dead) { f.dead += dt; continue; }
    if (f.t === 'beetle') { f.x += f.d * 14 * dt; if (f.x < f.x0 || f.x > f.x1) f.d *= -1; f.y = gh(f.x) - 3; }
    else { f.ph += dt * 2; f.x = f.cx + Math.sin(f.ph) * 30; f.y = f.cy + Math.sin(f.ph * 2) * 8; }
    const d = Math.hypot(f.x - hh.x, f.y - hh.y);
    if (d < RAD + 6) { const sp = Math.hypot(hh.vx, hh.vy);
      if (hh.curl && sp > 34 || (f.t === 'beetle' && hh.vy > 40 && hh.y < f.y - 2)) { f.dead = .01; PP.sfx('pop'); PP.burst(f.x - cam.x, f.y - cam.y, 10, f.t === 'bee' ? ['#ffd23f', '#2a2a2a'] : ['#3a6a3a', '#7aaa4a'], 60, .5, 60); PP.floatText('+5', f.x - cam.x, f.y - cam.y - 8, '#fff'); apples += 5; if (!hh.curl) hh.vy = -120; }
      else hurt(f.x < hh.x ? 1 : -1); }
  }
  foes = foes.filter(f => !f.dead || f.dead < .3);
  // items
  for (const it of items) {
    if (it.got) continue; const d = Math.hypot(it.x - hh.x, it.y - hh.y);
    if (it.t === 'apple' && d < 10) { it.got = 1; apples++; PP.sfx('coin'); }
    else if (it.t === 'leaf' && d < 11) { it.got = 1; leaves++; PP.sfx('power'); PP.floatText('GOLDEN LEAF!', it.x - cam.x, it.y - cam.y - 10, '#ffd23f'); PP.burst(it.x - cam.x, it.y - cam.y, 14, ['#ffd23f', '#fff'], 50, .6, 0); }
    else if (it.t === 'spring' && Math.abs(it.x - hh.x) < 9 && hh.y > it.y - 16 && hh.vy >= 0) { hh.vy = -260; hh.ground = 0; it.sq = .2; PP.sfx('jump'); }
    else if (it.t === 'crate' && Math.abs(it.x - hh.x) < 12 && hh.y > it.y - 22) { if (hh.curl && Math.abs(hh.vx) > 40) { it.got = 1; PP.sfx('boom'); PP.burst(it.x - cam.x, it.y - 8 - cam.y, 14, ['#a8783a', '#7a4a2a'], 70, .6, 120); for (let k = 0; k < 3; k++) items.push({ t: 'apple', x: it.x - 10 + k * 10, y: it.y - 30 }); } else if (hh.y > it.y - 18) { hh.x = it.x + (hh.x < it.x ? -12 : 12); hh.vx *= -.3; } else if (hh.vy > 0) { hh.y = it.y - 16 - RAD; hh.vy = 0; hh.ground = 1; hh.onCrate = it; } }
    if (it.sq) it.sq -= dt;
  }
  // brambles
  for (const [a, b] of brambles) if (hh.x > a - 2 && hh.x < b + 2 && hh.ground) hurt(hh.vx > 0 ? -1 : 1, true);
  for (const c of cks) if (!c.on && hh.x > c.x) { c.on = 1; cp = { x: c.x }; PP.sfx('coin'); PP.floatText('CHECKPOINT', c.x - cam.x, c.y - cam.y - 24, '#7aff8a'); }
  if (hh.y > 400) { hurt(0, false, true); }
  if (hh.x >= den) { ended = 'win'; PP.sfx('win'); const st = Math.max(1, leaves); S.stars[L] = Math.max(S.stars[L] || 0, leaves); S.apples[L] = Math.max(S.apples[L] || 0, apples); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); }
}
function phys(dt, inp, first) {
  const h = hh; h.curl = inp.c ? 1 : 0;
  if (inp.j && first && (h.ground || h.coyote > 0)) { h.vy = h.curl ? -150 : -175; h.ground = 0; h.coyote = 0; PP.sfx('jump'); }
  const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); if (dir) h.face = dir;
  if (!h.ground || h.curl) h.vy += G * dt; else h.vy += 40 * dt;
  if (h.ground) {
    if (!h.curl) { const s0 = (gh(h.x + 2) - gh(h.x - 2)) / 4, tl0 = Math.hypot(1, s0); let vt = h.vx * (1 / tl0) + h.vy * (s0 / tl0); const tv = dir * 54; vt += (tv - vt) * Math.min(1, dt * (dir ? 6 : 8)); h.vx = vt / tl0; h.vy = vt * s0 / tl0; h.walk += Math.abs(vt) * dt; }
    else { if (h.vx * dir < 170) h.vx += dir * 70 * dt; h.vx *= 1 - .12 * dt; h.vx = Math.max(-260, Math.min(260, h.vx)); }
  } else { h.vx += dir * (h.curl ? 20 : 70) * dt; h.vx = Math.max(-200, Math.min(200, h.vx)); }
  let nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
  // wall check: steep rise ahead
  const gNew = gh(nx), gOld = gh(h.x);
  if (gNew < 5000 && gNew < h.y + RAD - 7 && gNew < gOld - 3) { if (gNew > h.y + RAD - 16 && (h.vy > -40)) { h.y = gNew - RAD; h.vy = Math.min(h.vy, 0); } else { nx = h.x; h.vx *= -.25; } }
  h.x = Math.max(4, nx); h.y = ny;
  const gy = gh(h.x);
  if (h.onCrate && (h.onCrate.got || Math.abs(h.onCrate.x - h.x) > 12)) h.onCrate = null;
  if (h.onCrate) { h.y = h.onCrate.y - 16 - RAD; h.vy = Math.min(0, h.vy); h.ground = 1; }
  else if (gy < 5000 && h.y + RAD >= gy - (h.ground && h.vy >= -20 ? 3 : 0)) {
    const s = (gh(h.x + 2) - gh(h.x - 2)) / 4, tl = Math.hypot(1, s), tx = 1 / tl, ty = s / tl;
    if (!h.ground && h.vy > 160) { PP.sfx('tick'); }
    h.y = gy - RAD; const vt = h.vx * tx + h.vy * ty; h.vx = vt * tx; h.vy = vt * ty; h.ground = 1; h.coyote = .1;
    if (h.curl) { h.vx += G * ty * tx * dt * 0; }
  } else { if (h.ground) h.coyote = .1; h.ground = 0; h.coyote -= dt; }
  h.ang += h.vx * dt / RAD;
}
function hurt(dir, bramble, pit) {
  if (inv > 0 && !pit) return;
  hearts--; inv = 1.6; PP.sfx('hit'); PP.shake(3);
  if (pit || hearts <= 0) {
    if (hearts <= 0) { ended = 'lose'; PP.sfx('lose'); return; }
    hh.x = cp.x; hh.y = gh(cp.x) - RAD - 10; hh.vx = hh.vy = 0; msgT = 0; PP.floatText('SPLASH!', W / 2, 60, '#8ad8ff'); return;
  }
  hh.vx = dir * 90; hh.vy = -120; hh.ground = 0;
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  ART.pace(); const cx = cam.x, cy = cam.y; land(LV[L].pal, cx, cy);
  // checkpoints & den
  for (const c of cks) { const sx = c.x - cx, y = c.y - cy; ART.base(mushA[c.on ? 1 : 0], sx, y + 1, .33); if (c.on) ART.glow(sx, y - 14, 16, '#ff9a6a', .4); }
  { const sx = den - cx + 30, y = gh(den + 30) - cy; ART.base(denA, sx, y + 3, .4); PP.text('HOME', sx, y - 46, { a: 'c', c: '#fff', sh: K }); }
  // items
  for (const it of items) { if (it.got) continue; const sx = it.x - cx, y = it.y - cy; if (sx < -20 || sx > W + 20) continue;
    if (it.t === 'apple') ART.put(appleA, sx, y - 1 + Math.sin(PP.time * 3 + it.x) * .8, .33); else if (it.t === 'leaf') { const b = Math.sin(PP.time * 3 + it.x) * 2; ART.glow(sx, y + b, 14, '#ffe27a', .6); ART.put(leafA, sx, y + b, .4, { rot: Math.sin(PP.time * 2 + it.x) * .25 }); if (Math.sin(PP.time * 6 + it.x) > .8) ART.twinkle(sx + 5, y - 5 + b, 1, PP.time); }
    else if (it.t === 'spring') ART.base(sprA, sx, y + 1, .33, { sy: it.sq > 0 ? .7 : 1 }); else if (it.t === 'crate') ART.base(crateA, sx, y + 1, .33); }
  // foes
  for (const f of foes) { const sx = f.x - cx, y = f.y - cy; if (sx < -20 || sx > W + 20) continue; g.globalAlpha = f.dead ? 1 - f.dead * 3 : 1;
    if (f.t === 'beetle') ART.put(beeA[2 + (PP.time * 10 | 0) % 2], sx, y - 3, .33, { flip: f.d < 0 }); else ART.put(beeA[(PP.time * 18 | 0) % 2], sx, y - 1, .33, { flip: (f.d || -1) < 0 });
    g.globalAlpha = 1; }
  drawHog(hh.x - cx, hh.y - cy);
  PP.drawParts();
  hud();
  if (msgT > 0) PP.text(LV[L].n, W / 2, 46, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && L === 0) PP.text('HOLD CURL TO ROLL FAST DOWNHILL', W / 2, 64, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > .5) endPanel();
  else PP.drawV();
}
const HP = [['#4aa8f0', '#d4f4ff', '#8accb0', '#5ab88a', '#6ac84a', '#8a5a3a'], ['#5ab8f4', '#fff0e8', '#b0d8a0', '#8ac870', '#7ad05a', '#a06a44'], ['#f0a050', '#fff0c8', '#e0a870', '#c8804a', '#e0a03a', '#8a4e34'], ['#1a1c4a', '#4a4a9a', '#3a4488', '#2c3a6a', '#3f8a6a', '#4a3a5a'], ['#7ab8ec', '#f0f8ff', '#c0d8f0', '#a0c0e4', '#f0f8ff', '#7a86ac'], ['#4aa8f0', '#d4f4ff', '#8accb0', '#5ab88a', '#6ac84a', '#8a5a3a']];
const HT = ['tree', 'tree', 'tree', 'pine', 'fir', 'tree'];
function land(p, cx, cy) { const Z = HP[p] || HP[0], tk = HT[p] || 'tree'; ART.bg('hgs' + p, c => { ART.sky(c, 0, 0, W, H, Z[0], Z[1], 14); if (p === 3) { const r = ART.rnd(5); for (let i = 0; i < 70; i++) Q(c, r() * W, r() * 110, 1, 1, i % 3 ? '#a8b0ff' : '#ffffff'); } }); if (p === 3) { ART.glow(266, 28, 34, '#fff8c8', .5); ART.puff(266, 28, 9, '#fff8d8'); ART.puff(263, 25, 2, '#e8d8a8'); ART.puff(269, 30, 1.6, '#e8d8a8'); } else { ART.glow(268, 26, 46, '#fff6b8', .8); ART.puff(268, 26, 9, '#fff8d0'); }
  for (let i = 0; i < 4; i++) ART.stand('cloud', ((i * 103 - cx * .08 + PP.time * 2) % 400 + 400) % 400 - 40, 44 + i * 17 % 38, .8, { a: p === 3 ? .25 : .9 });
  ART.roll(ART.hills('hga' + p, Z[2], { y: 90, amp: 22 }), cx * .15, 58 - cy * .1); ART.roll(ART.hills('hgb' + p, Z[3], { y: 110, amp: 18, trees: tk, n: 24, size: 1, snow: p === 4 ? 1 : 0 }), cx * .35, 74 - cy * .22, 130);
  for (let i = 0; i < 6; i++) { const x = ((i * 137 - cx * .6) % (W + 90) + W + 90) % (W + 90) - 45; ART.stand(tk, x, 130 - cy * .5 + (i % 3) * 7, .95 + (i % 2) * .25); if (p === 1) ART.put(flA[i % 3], x + 24, 126 - cy * .5, .5); }
  const tx = tfA(p, Z); for (let sx = 0; sx < W; sx += 2) { const wx = sx + cx, y = gh(wx) - cy; if (y > 5000 - cy) continue; const u = Math.min(636, Math.floor(((wx % 320) + 320) % 320) * 2); g.drawImage(tx, u, 0, 4, 400, sx, q3(y) - 3, 2.35, 200); }
  for (let k = Math.floor(cx / 23) - 1; k * 23 < cx + W + 20; k++) { const x = k * 23 + (k * 7919 % 17 + 17) % 17, y = gh(x), n = (k * 31 % 11 + 11) % 11; if (y > 5000 || n > 5) continue; if (n < 3) ART.put(flA[n], x - cx, y - cy - 4, .33); else if (n < 5) ART.stand('bush', x - cx, y - cy + 1, .3); else ART.stand('rock', x - cx, y - cy + 1, .34); }
  for (let sx = 0; sx < W; sx += 2) { const wx = sx + cx; if (gh(wx) > 5000) { let lx = wx; while (lx > 0 && gh(lx) > 5000) lx -= 2; const wy = gh(lx) + 26 - cy + Math.sin(PP.time * 3 + wx * .12); PP.rect(sx, wy, 2, H - wy + 2, '#2a78d8'); PP.rect(sx, wy + 5, 2, 3, '#3a94ec'); PP.rect(sx, wy, 2, 1.6, '#c4f0ff'); } }
  for (const [a, b] of brambles) for (let x = a; x < b; x += 9) { const sx = x - cx, y = gh(x) - cy; if (sx < -12 || sx > W + 12) continue; ART.base(bramA, sx + 4, y + 2, .33); }
  if (p === 4) for (let i = 0; i < 50; i++) { const t = PP.time * 20 + i * 37; ART.puff((i * 53 + Math.sin(t * .05) * 10) % W, t % H, .6 + i % 3 * .3, '#ffffff'); } }
const q3 = v => Math.round(v * 3) / 3;
const tfA = (p, Z) => art('hgt' + p, 640, 400, c => { const f = Z[4], e = Z[5], r = ART.rnd(p + 5), mx = (h, t, a) => { const n = i => parseInt(h.slice(i, i + 2), 16); return 'rgb(' + [1, 3, 5].map(i => Math.round(n(i) + (t - n(i)) * a)).join() + ')'; }; Q(c, 0, 6, 640, 400, e); for (let k = 0; k < 240; k++) { const x = r() * 630, y = 22 + r() * 370; el(c, x, y, 2 + r() * 6, 1 + r() * 3, k % 3 ? mx(e, 0, .25) : mx(e, 255, .22)); } Q(c, 0, 90, 640, 60, 'rgba(20,8,40,.1)'); Q(c, 0, 150, 640, 260, 'rgba(20,8,40,.22)'); Q(c, 0, 5, 640, 12, f); Q(c, 0, 5, 640, 3, mx(f, 255, .45)); for (let x = 0; x < 640; x += 5) { const h = 2 + r() * 7; Q(c, x, 16, 5, h, f); Q(c, x + 1, 16 + h, 3, 2, mx(f, 10, .3)); if (r() < .5) Q(c, x + 2, 1 + r() * 3, 2, 6, r() < .5 ? mx(f, 255, .3) : f); } });
const flA = ['#ff8ab8', '#ffe05a', '#ffffff'].map((f, i) => art('hgf' + i, 24, 36, c => { line(c, 12, 14, 12, 34, '#2e7a3a', 3); tri(c, [[12, 28], [20, 22], [18, 30]], '#4aa84a'); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 5, 5, K)); [[-5, 0], [5, 0], [0, -5], [0, 5]].forEach(q => el(c, 12 + q[0], 11 + q[1], 3, 3, f)); el(c, 12, 11, 3, 3, '#ff9a2a'); }));
const bramA = art('hgbr', 48, 36, c => { for (const [f, w] of [[K, 7], ['#8a4a9a', 3]]) { line(c, 3, 34, 14, 12, f, w); line(c, 14, 12, 30, 20, f, w); line(c, 30, 20, 44, 32, f, w); line(c, 6, 20, 24, 30, f, w); line(c, 24, 30, 42, 14, f, w); } [[14, 10], [30, 18], [7, 19], [42, 12], [24, 30], [36, 26]].forEach(([x, y]) => { tri(c, [[x - 4, y], [x, y - 9], [x + 4, y]], K); tri(c, [[x - 2, y], [x, y - 6], [x + 2, y]], '#ffd0f0'); }); });
const mushA = [0, 1].map(k => art('hgm' + k, 48, 60, c => { const f = k ? '#f0483e' : '#a89aa8'; Q(c, 18, 28, 13, 31, K); Q(c, 20, 30, 9, 27, '#fff0dc'); Q(c, 26, 30, 3, 27, '#dcc0a8'); el(c, 24, 20, 23, 18, K); el(c, 24, 19, 21, 15, f); Q(c, 2, 26, 44, 5, K); el(c, 14, 14, 5, 4, '#ffffff'); el(c, 32, 11, 4, 3, '#ffffff'); el(c, 34, 22, 5, 3, '#ffffff'); if (k) { Q(c, 21, 36, 2, 4, K); Q(c, 27, 36, 2, 4, K); Q(c, 23, 42, 4, 1, K); } }));
const denA = art('hgden', 150, 126, c => { el(c, 75, 78, 72, 54, K); el(c, 75, 78, 69, 51, '#9a6238'); el(c, 60, 60, 46, 24, '#b87c4c'); Q(c, 0, 118, 150, 8, '#5aae3e'); for (let k = 0; k < 16; k++) { const a = 3.25 + k * .185; oe(c, 75 + Math.cos(a) * 66, 78 + Math.sin(a) * 47, 11, 8, k % 2 ? '#5ab84a' : '#7ad05a', '#1e4a28'); } el(c, 75, 100, 27, 28, K); el(c, 75, 101, 24, 25, '#e8a85a'); el(c, 75, 101, 19, 21, '#6a3c24'); Q(c, 73, 78, 3, 44, '#4a2818'); el(c, 85, 102, 2, 3, '#ffd23f'); oe(c, 33, 88, 9, 9, '#ffe49a'); Q(c, 32, 79, 2, 18, K); Q(c, 24, 87, 18, 2, K); oe(c, 116, 88, 9, 9, '#ffe49a'); Q(c, 115, 79, 2, 18, K); Q(c, 107, 87, 18, 2, K); });
const appleA = art('hgap', 30, 33, c => { oe(c, 10, 19, 8, 10, '#f0483e'); oe(c, 19, 19, 8, 10, '#f0483e'); el(c, 14, 19, 10, 9, '#f0483e'); el(c, 8, 15, 3, 4, '#ffb0a0'); line(c, 15, 11, 17, 3, K, 3); oe(c, 22, 6, 5, 2, '#6ac84a'); }), leafA = art('hglf', 42, 42, c => { tri(c, [[21, 0], [27, 10], [38, 6], [35, 18], [42, 24], [30, 28], [28, 36], [21, 32], [14, 36], [12, 28], [0, 24], [7, 18], [4, 6], [15, 10]], K); tri(c, [[21, 4], [26, 13], [34, 10], [32, 19], [37, 23], [28, 26], [26, 32], [21, 29], [16, 32], [14, 26], [5, 23], [10, 19], [8, 10], [16, 13]], '#ffc22b'); tri(c, [[21, 4], [21, 29], [16, 32], [14, 26], [5, 23], [10, 19], [8, 10], [16, 13]], '#ffe27a'); line(c, 21, 10, 21, 41, '#c8801a', 2); }), sprA = art('hgsp', 54, 42, c => { Q(c, 20, 20, 15, 22, K); Q(c, 22, 20, 11, 20, '#fff0dc'); el(c, 27, 14, 26, 13, K); el(c, 27, 13, 24, 11, '#ff6a9a'); el(c, 20, 8, 12, 4, '#ffb0cc'); [[12, 14], [27, 17], [42, 13]].forEach(([x, y]) => el(c, x, y, 4, 3, '#ffffff')); }), crateA = art('hgcr', 51, 51, c => { Q(c, 0, 0, 51, 51, K); Q(c, 3, 3, 45, 45, '#c88a4a'); line(c, 8, 8, 43, 43, '#8a5428', 7); line(c, 43, 8, 8, 43, '#8a5428', 7); line(c, 8, 8, 43, 43, '#e0a868', 3); line(c, 43, 8, 8, 43, '#e0a868', 3); [[3, 3, 45, 7], [3, 41, 45, 7], [3, 3, 7, 45], [41, 3, 7, 45]].forEach(a => { Q(c, ...a, '#e0a868'); }); Q(c, 3, 9, 45, 1, '#8a5428'); [[5, 5], [44, 5], [5, 44], [44, 44]].forEach(([x, y]) => Q(c, x, y, 2, 2, K)); });
const beeA = [0, 1, 2, 3].map(k => art('hgb' + k, 48, 42, c => { if (k < 2) { [[18, 10], [27, 10]].forEach(([x, y]) => el(c, x, k ? y + 2 : y, 7, k ? 5 : 9, K)); [[18, 10], [27, 10]].forEach(([x, y]) => el(c, x, k ? y + 2 : y, 5, k ? 3 : 7, '#e0f8ff')); tri(c, [[2, 24], [10, 20], [10, 28]], K); oe(c, 23, 24, 14, 10, '#ffd23f'); [16, 24].forEach(x => Q(c, x, 15, 4, 19, K)); oe(c, 36, 22, 7, 7, '#ffe27a'); Q(c, 37, 19, 3, 5, K); Q(c, 37, 19, 1, 2, '#fff'); } else { for (let i = 0; i < 3; i++) line(c, 12 + i * 10, 28, 10 + i * 10 + ((i + k) % 2 ? 4 : -2), 38, K, 4); el(c, 23, 22, 19, 14, K); el(c, 23, 22, 17, 12, '#4a9a5a'); el(c, 17, 15, 8, 4, '#9ae0a0'); line(c, 23, 11, 23, 33, K, 2); el(c, 15, 24, 3, 3, '#2a6a4a'); el(c, 31, 24, 3, 3, '#2a6a4a'); oe(c, 41, 25, 6, 7, '#4a4a6a'); Q(c, 42, 22, 3, 4, '#ffffff'); Q(c, 43, 23, 2, 2, K); } }));
const ballA = art('hgball', 66, 66, c => { for (let i = 0; i < 18; i++) { const a = i * .349; tri(c, [[33 + Math.cos(a - .2) * 20, 33 + Math.sin(a - .2) * 20], [33 + Math.cos(a) * 33, 33 + Math.sin(a) * 33], [33 + Math.cos(a + .2) * 20, 33 + Math.sin(a + .2) * 20]], K); } for (let i = 0; i < 18; i++) { const a = i * .349; tri(c, [[33 + Math.cos(a - .13) * 20, 33 + Math.sin(a - .13) * 20], [33 + Math.cos(a) * 29, 33 + Math.sin(a) * 29], [33 + Math.cos(a + .13) * 20, 33 + Math.sin(a + .13) * 20]], i % 2 ? '#e0b080' : '#9a6a44'); } el(c, 33, 33, 23, 23, '#7a4e30'); el(c, 28, 26, 14, 11, '#9a6a44'); for (let i = 0; i < 9; i++) { const a = i * .698; tri(c, [[33 + Math.cos(a) * 10, 33 + Math.sin(a) * 10], [33 + Math.cos(a + .2) * 20, 33 + Math.sin(a + .2) * 20], [33 + Math.cos(a + .5) * 11, 33 + Math.sin(a + .5) * 11]], '#5a3420'); } oe(c, 46, 33, 9, 8, '#f4d0a0'); el(c, 53, 33, 3, 3, K); Q(c, 46, 28, 3, 4, K); Q(c, 46, 38, 3, 2, K); });
const hogA = [0, 1, 2].map(k => art('hgw' + k, 78, 60, c => { const s = [[0, 4], [4, 0], [0, 0]][k]; [[24, s[0]], [46, s[1]]].forEach(([x, u]) => { Q(c, x - 5, 46, 11, 13 - u, K); Q(c, x - 3, 46, 7, 10 - u, '#c89060'); }); for (let i = 0; i < 9; i++) { const a = 2.75 + i * .36, x = 32 + Math.cos(a) * 24, y = 34 + Math.sin(a) * 20; tri(c, [[32 + Math.cos(a - .24) * 20, 34 + Math.sin(a - .24) * 17], [32 + Math.cos(a) * 33, 34 + Math.sin(a) * 31], [32 + Math.cos(a + .24) * 20, 34 + Math.sin(a + .24) * 17]], K); } el(c, 32, 34, 25, 18, K); el(c, 32, 34, 23, 16, '#7a4e30'); for (let i = 0; i < 12; i++) { const x = 14 + (i % 6) * 7, y = 24 + (i / 6 | 0) * 9; tri(c, [[x, y + 6], [x - 4, y - 3], [x + 6, y + 3]], i % 2 ? '#b8865a' : '#5a3420'); } el(c, 34, 47, 20, 5, '#f4d0a0'); el(c, 55, 37, 16, 13, K); el(c, 54, 37, 14, 11, '#f4d0a0'); tri(c, [[62, 30], [77, 39], [62, 46]], K); tri(c, [[61, 33], [73, 39], [61, 44]], '#f4d0a0'); el(c, 74, 39, 3, 3, K); oe(c, 46, 25, 5, 5, '#e0a878'); Q(c, 59, 31, 4, 6, K); Q(c, 59, 31, 2, 2, '#fff'); el(c, 55, 43, 3, 2, '#ff9a8a'); }));
function drawHog(x, y) { g.save(); if (inv > 0) g.globalAlpha = .55 + Math.sin(PP.time * 14) * .25; if (hh.curl) { if (Math.abs(hh.vx) > 60) for (let i = 1; i < 5; i++) { ART.puff(x - Math.sign(hh.vx) * (RAD + i * 5), y + 4 - i * .6, 2.6 - i * .45, 'rgba(255,255,255,' + (.7 - i * .13) + ')'); } ART.put(ballA, x, y, .33, { rot: hh.ang }); } else ART.put(hogA[Math.abs(hh.vx) > 8 ? (hh.walk * .3 | 0) % 2 : 2], x, y - 3, .33, { flip: hh.face < 0 }); g.restore(); }
function hud() {
  ART.hud(12);
  for (let i = 0; i < 3; i++) ART.heart(8 + i * 11, 6, i < hearts, .45);
  PP.text('APPLES ' + apples, 44, 3, { c: '#ff9a9a' });
  for (let i = 0; i < 3; i++) ART.star(120 + i * 9 + 3, 3 + 3.4, i < leaves, 0.44);
  PP.text(PP.fmtTime(tm), 160, 3, { c: '#fff' });
  const p = Math.min(1, hh.x / den); ART.bar(200, 3, 88, 6, p, '#8ae06a'); ART.face('hedgehog', 200 + 86 * p, 6, .5);
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#c4cce8' })) state = 'menu';
}
function endPanel() {
  const w = ended === 'win';
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(70, 34, 180, 110, '#24285c'); PP.rect(71, 35, 178, 21, w ? '#8ae06a' : '#ffb0a0');
  PP.text(w ? 'HOME SAFE!' : 'OUT OF HEARTS', 160, 39, { a: 'c', s: 1.8, c: K });
  if (w) { for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 60 + 6.8, i < leaves, 0.88); PP.text(leaves + ' OF 3 GOLDEN LEAVES', 160, 80, { a: 'c', c: '#fff' }); PP.text(apples + ' APPLES   ' + PP.fmtTime(tm), 160, 90, { a: 'c', c: '#ff9a9a' }); }
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('LEVELS', 110, 124, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); const hz = PP.time * 26; ART.bg('hgs0', c => ART.sky(c, 0, 0, W, H, HP[0][0], HP[0][1], 14)); ART.glow(268, 26, 46, '#fff6b8', .8); for (let i = 0; i < 4; i++) ART.stand('cloud', ((i * 103 - hz * .1) % 400 + 400) % 400 - 40, 40 + i * 17 % 38, .8); ART.roll(ART.hills('hga0', HP[0][2], { y: 90, amp: 22 }), hz * .2, 60); ART.roll(ART.hills('hgb0', HP[0][3], { y: 110, amp: 18, trees: 'tree', n: 24, size: 1 }), hz * .4, 84); for (let x = 0; x < W; x += 2) g.drawImage(tfA(0, HP[0]), x * 2, 0, 4, 400, x, 137 + Math.sin(x * .03) * 10, 2.35, 200);
  const bx = (PP.time * 50) % (W + 40) - 20; hh = { curl: 1, ang: PP.time * 8, vx: 50, face: 1, walk: 0 }; inv = 0; drawHog(bx, 140 + Math.sin(bx * .03) * 10 - 7);
  ART.title(['HEDGEHOG ROLL'], 6, ['#ffd23f'], PP.time, 2.5);
  PP.text('CURL UP, ROLL FAST, FIND THE GOLDEN LEAVES', 160, 32, { a: 'c', c: '#ffffff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 26 + c * 68, y = 44 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 64, 46, { fill: op ? '#8ae06a' : '#c4cce8', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 32, y + 4, { a: 'c', s: 1.5, c: K }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 32, y + 16 + k * 8, { a: 'c', c: K }));
      for (let k = 0; k < 3; k++) ART.star(x + 22 + k * 10, y + 36 + 3.4, k < st, 0.44); }
    else PP.text('LOCKED', x + 32, y + 18, { a: 'c', c: '#6a7a6a' });
  }
}

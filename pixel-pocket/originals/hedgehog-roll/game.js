/* Hedgehog Roll - an original Pixel Pocket game */
const W = 320, H = 180, G = 330, RAD = 7;
PP.screen(W, H, '#9ad8f0');
const g = PP.x, K = '#000';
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
  const P = PAL[LV[L].pal], cx = cam.x, cy = cam.y;
  for (let y = 0; y < H; y += 4) PP.rect(0, y, W, 4, y < 80 ? P.sky[0] : P.sky[1]);
  if (LV[L].pal === 3) { for (let i = 0; i < 40; i++) PP.rect((i * 71) % W, (i * 37) % 80, 1, 1, '#fff'); PP.rect(260, 20, 14, 14, '#f8f0c8'); PP.rect(264, 20, 10, 10, P.sky[0]); }
  else { PP.rect(262, 16, 16, 16, '#fff6c0'); for (let i = 0; i < 5; i++) { const x = ((i * 97 - cx * .1) % (W + 50) + W + 50) % (W + 50) - 25; PP.rect(x, 22 + (i * 23) % 40, 26, 6, '#fff'); PP.rect(x + 6, 18 + (i * 23) % 40, 12, 4, '#fff'); } }
  if (LV[L].pal === 4) for (let i = 0; i < 40; i++) { const t = PP.time * 20 + i * 37; PP.rect((i * 53 + Math.sin(t * .05) * 10) % W, t % H, 1, 1, '#fff'); }
  for (let x = 0; x < W; x += 4) { const hy = 110 + Math.sin((x + cx * .3) * .015) * 16 + Math.sin((x + cx * .3) * .041) * 6 - cy * .2; PP.rect(x, hy, 4, H - hy, P.hill); }
  // trees
  for (let i = 0; i < 9; i++) { const x = ((i * 137 - cx * .6) % (W + 90) + W + 90) % (W + 90) - 45, ty = 118 - cy * .5 + (i % 3) * 6; if (LV[L].pal === 1 && i % 2) { PP.rect(x - 1, ty - 14, 2, 14, '#4a8a3a'); PP.rect(x - 4, ty - 20, 8, 6, ['#ff6a8a', '#ffd23f', '#fff'][i % 3]); PP.rect(x - 1, ty - 18, 2, 2, '#ffd23f'); continue; } PP.rect(x - 2, ty - 18, 5, 18, LV[L].pal === 3 ? '#2a2a3a' : '#6a4a2a'); g.fillStyle = LV[L].pal === 4 ? '#e8eef8' : LV[L].pal === 3 ? '#1a3a3a' : P.g2; g.beginPath(); g.arc(x, ty - 26, 13, 0, 7); g.fill(); g.beginPath(); g.arc(x - 7, ty - 20, 9, 0, 7); g.fill(); g.beginPath(); g.arc(x + 8, ty - 20, 9, 0, 7); g.fill(); }
  // ground
  for (let sx = 0; sx < W; sx += 2) { const wx = sx + cx, y = gh(wx) - cy; if (y > 5000 - cy) { // pit with water
      PP.rect(sx, gh(wx - 200 > 0 ? wx : wx) > 5000 ? 150 - cy + 10 : 0, 2, 0, '#000'); continue; }
    PP.rect(sx, y, 2, H - y + 2, P.dirt); PP.rect(sx, y + 14, 2, H - y, 'rgba(0,0,0,.12)'); PP.rect(sx, y + 34, 2, H - y, 'rgba(0,0,0,.1)'); PP.rect(sx, y, 2, 3, P.g1); { const r = ((wx | 0) >> 1) * 2654435761 % 97; if (r < 3) PP.rect(sx, y + 8 + r * 7, 3, 2, 'rgba(255,255,255,.18)'); if (r > 93) { PP.rect(sx, y - 4, 1, 4, P.g2); PP.rect(sx - 1, y - 6, 3, 2, ['#ff6a8a', '#ffd23f', '#fff', '#b07aff'][r % 4]); } } if (((wx | 0) >> 1) % 5 === 0) PP.rect(sx, y - 2, 1, 2, P.g2); if (((wx | 0) * 7) % 23 < 2) PP.rect(sx, y + 6, 2, 2, 'rgba(0,0,0,.15)'); }
  // water in gaps
  for (let sx = 0; sx < W; sx += 2) { const wx = sx + cx; if (gh(wx) > 5000) { let lx = wx; while (lx > 0 && gh(lx) > 5000) lx -= 2; const wy = gh(lx) + 26 - cy; PP.rect(sx, wy, 2, H - wy + 2, '#3a8ad8'); PP.rect(sx, wy + (Math.sin(PP.time * 3 + wx * .2) > 0 ? 0 : 1), 2, 1, '#9ad8ff'); } }
  for (const [a, b] of brambles) for (let x = a; x < b; x += 6) { const sx = x - cx, y = gh(x) - cy; if (sx < -8 || sx > W + 8) continue; PP.rect(sx, y - 6, 7, 6, '#5a3a5a'); PP.rect(sx + 1, y - 8, 1, 2, '#8a5a7a'); PP.rect(sx + 4, y - 7, 1, 2, '#8a5a7a'); PP.rect(sx + 2, y - 5, 2, 2, '#3a1a4a'); }
  // checkpoints & den
  for (const c of cks) { const sx = c.x - cx, y = c.y - cy; PP.rect(sx - 1, y - 16, 2, 16, '#c8b8a0'); PP.rect(sx - 6, y - 20, 12, 6, c.on ? '#ff5a4a' : '#8a6a5a'); PP.rect(sx - 4, y - 19, 2, 2, '#fff'); PP.rect(sx + 2, y - 18, 2, 2, '#fff'); }
  { const sx = den - cx + 30, y = gh(den + 30) - cy; PP.rect(sx - 24, y - 22, 48, 22, '#7a4a2a'); PP.rect(sx - 26, y - 26, 52, 6, '#5a3a1a'); g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(sx, y, 10, Math.PI, 0); g.fill(); PP.rect(sx - 20, y - 18, 6, 3, '#8a5a3a'); PP.text('HOME', sx, y - 36, { a: 'c', c: '#fff', sh: K }); }
  // items
  for (const it of items) { if (it.got) continue; const sx = it.x - cx, y = it.y - cy; if (sx < -20 || sx > W + 20) continue;
    if (it.t === 'apple') { PP.rect(sx - 3, y - 3, 6, 6, '#e83a3a'); PP.rect(sx - 2, y - 4, 4, 1, '#e83a3a'); PP.rect(sx - 2, y - 2, 1, 2, '#ff9a9a'); PP.rect(sx, y - 6, 1, 2, '#5a3a1a'); PP.rect(sx + 1, y - 6, 2, 1, '#4aa84a'); }
    else if (it.t === 'leaf') { const b = Math.sin(PP.time * 3 + it.x) * 2; PP.rect(sx - 4, y - 3 + b, 8, 6, '#ffd23f'); PP.rect(sx - 2, y - 5 + b, 4, 2, '#ffd23f'); PP.rect(sx - 2, y + 3 + b, 4, 1, '#ffd23f'); PP.rect(sx, y - 4 + b, 1, 8, '#c89a1a'); if (Math.sin(PP.time * 6 + it.x) > .8) PP.rect(sx + 3, y - 5 + b, 1, 1, '#fff'); }
    else if (it.t === 'spring') { const sq = it.sq > 0 ? 3 : 0; PP.rect(sx - 2, y - 6 + sq, 4, 6 - sq, '#f4f0e8'); PP.rect(sx - 8, y - 10 + sq, 16, 5, '#e84a6a'); PP.rect(sx - 5, y - 9 + sq, 2, 2, '#fff'); PP.rect(sx + 3, y - 9 + sq, 2, 2, '#fff'); }
    else if (it.t === 'crate') { PP.rect(sx - 8, y - 16, 16, 16, '#a8783a'); PP.rect(sx - 8, y - 16, 16, 2, '#c8985a'); PP.rect(sx - 8, y - 9, 16, 2, '#7a4a2a'); PP.rect(sx - 8, y - 16, 2, 16, '#7a4a2a'); PP.rect(sx + 6, y - 16, 2, 16, '#7a4a2a'); } }
  // foes
  for (const f of foes) { const sx = f.x - cx, y = f.y - cy; if (sx < -20 || sx > W + 20) continue; g.globalAlpha = f.dead ? 1 - f.dead * 3 : 1;
    if (f.t === 'beetle') { PP.rect(sx - 5, y - 5, 10, 6, '#3a6a3a'); PP.rect(sx - 4, y - 6, 8, 1, '#5a9a4a'); PP.rect(sx, y - 5, 1, 6, '#2a4a2a'); PP.rect(sx + f.d * 5 - (f.d < 0 ? 2 : 0), y - 4, 3, 3, '#2a2a2a'); const l = (PP.time * 10 | 0) % 2; for (let i = 0; i < 3; i++) PP.rect(sx - 4 + i * 4, y + 1, 1, 1 + ((i + l) % 2), '#2a2a2a'); }
    else { const fl = Math.sin(PP.time * 30) > 0; PP.rect(sx - 4, y - 3, 8, 6, '#ffd23f'); PP.rect(sx - 2, y - 3, 2, 6, '#2a2a2a'); PP.rect(sx + 2, y - 3, 1, 6, '#2a2a2a'); PP.rect(sx - 2, y - 6 - (fl ? 1 : 0), 4, 3, 'rgba(255,255,255,.8)'); PP.rect(sx + 4, y - 1, 1, 1, '#000'); }
    g.globalAlpha = 1; }
  drawHog(hh.x - cx, hh.y - cy);
  PP.drawParts();
  hud();
  if (msgT > 0) PP.text(LV[L].n, W / 2, 46, { a: 'c', s: 2, c: '#fff', sh: K });
  if (msgT > 0 && L === 0) PP.text('HOLD CURL TO ROLL FAST DOWNHILL', W / 2, 64, { a: 'c', c: '#fff', sh: K });
  if (ended && endT > .5) endPanel();
  else PP.drawV();
}
function drawHog(x, y) {
  if (inv > 0 && Math.sin(PP.time * 30) > 0) return;
  x = Math.round(x); y = Math.round(y);
  if (!hh.curl) { g.save(); g.translate(x, y + 1); g.scale(1.35, 1.35); drawHogU(0, 0); g.restore(); return; }
  if (hh.curl) {
    g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x, y, RAD + 1, 0, 7); g.fill();
    for (let i = 0; i < 14; i++) { const a = hh.ang + i * .449; PP.rect(x + Math.cos(a) * (RAD + 1) - 1, y + Math.sin(a) * (RAD + 1) - 1, 3, 3, i % 2 ? '#3a2a1a' : '#9a7a5a'); }
    g.fillStyle = '#c89a6a'; g.beginPath(); g.arc(x + Math.cos(hh.ang) * 3, y + Math.sin(hh.ang) * 3, 3, 0, 7); g.fill(); PP.rect(x + Math.cos(hh.ang) * 5 - 1, y + Math.sin(hh.ang) * 5 - 1, 2, 2, '#2a1a1a');
    if (Math.abs(hh.vx) > 60) for (let i = 1; i < 4; i++) PP.rect(x - Math.sign(hh.vx) * (RAD + i * 4), y - 2 + i, 3, 1, 'rgba(255,255,255,.6)');
    return;
  }
}
function drawHogU(x, y) {
  const f = hh.face, l = (hh.walk * .3 | 0) % 2;
  PP.rect(x - 7, y - 4, 12, 8, '#6a4a2a');
  for (let i = 0; i < 6; i++) PP.rect(x - 8 + i * 2 - (f < 0 ? -2 : 0), y - 6 - (i % 2), 2, 3, i % 2 ? '#3a2a1a' : '#8a6a4a');
  PP.rect(x - 9 + (f < 0 ? 14 : 0), y - 2, 2, 3, '#3a2a1a');
  const hx = f > 0 ? x + 4 : x - 9; PP.rect(hx, y - 2, 6, 5, '#e0b888'); PP.rect(f > 0 ? hx + 5 : hx - 1, y, 2, 2, '#2a1a1a'); PP.rect(f > 0 ? hx + 2 : hx + 3, y - 1, 1, 1, '#000');
  PP.rect(x - 5, y + 4, 2, 2 - l, '#3a2a1a'); PP.rect(x + 2, y + 4, 2, 1 + l, '#3a2a1a');
}
function hud() {
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.35)');
  for (let i = 0; i < 3; i++) { const c = i < hearts ? '#ff5a7a' : '#4a3a4a', x = 4 + i * 11; PP.rect(x, 3, 3, 3, c); PP.rect(x + 4, 3, 3, 3, c); PP.rect(x + 1, 5, 5, 3, c); PP.rect(x + 2, 8, 3, 1, c); }
  PP.text('APPLES ' + apples, 44, 3, { c: '#ff9a9a' });
  for (let i = 0; i < 3; i++) PP.text('★', 120 + i * 9, 3, { c: i < leaves ? '#ffd23f' : '#4a4a5a' });
  PP.text(PP.fmtTime(tm), 160, 3, { c: '#fff' });
  const p = Math.min(1, hh.x / den); PP.rect(196, 5, 90, 3, 'rgba(255,255,255,.3)'); PP.rect(196 + 88 * p, 3, 3, 7, '#c89a6a');
  if (!ended && PP.button('II', W - 16, 0, 16, 12, { fill: '#445' })) state = 'menu';
}
function endPanel() {
  const w = ended === 'win';
  PP.box(70, 34, 180, 110, '#2a3a2a', '#ffd23f');
  PP.text(w ? 'HOME SAFE!' : 'OUT OF HEARTS', 160, 42, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 60, { a: 'c', s: 2, c: i < leaves ? '#ffd23f' : '#3a4a3a' }); PP.text(leaves + ' OF 3 GOLDEN LEAVES', 160, 80, { a: 'c', c: '#fff' }); PP.text(apples + ' APPLES   ' + PP.fmtTime(tm), 160, 90, { a: 'c', c: '#ff9a9a' }); }
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('LEVELS', 110, 124, 100, 14, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  for (let y = 0; y < H; y += 4) PP.rect(0, y, W, 4, y < 80 ? '#8ad0f4' : '#d8f4ff');
  for (let x = 0; x < W; x += 4) { const hy = 140 + Math.sin(x * .03) * 10; PP.rect(x, hy, 4, H - hy, '#5ab84a'); }
  const bx = (PP.time * 50) % (W + 40) - 20; hh = { curl: 1, ang: PP.time * 8, vx: 50, face: 1, walk: 0 }; inv = 0; drawHog(bx, 140 + Math.sin(bx * .03) * 10 - 7);
  PP.text('HEDGEHOG ROLL', 160, 6, { a: 'c', s: 3, c: '#fff', sh: '#6a4a2a' });
  PP.text('CURL UP, ROLL FAST, FIND THE GOLDEN LEAVES', 160, 30, { a: 'c', c: '#3a5a7a' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 26 + c * 68, y = 44 + r * 50, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 64, 46, { fill: op ? '#4a6a3a' : '#3a4a3a', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 32, y + 4, { a: 'c', s: 1.5, c: '#ffd23f' }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 32, y + 16 + k * 8, { a: 'c', c: '#e8f4d8' }));
      for (let k = 0; k < 3; k++) PP.text('★', x + 22 + k * 10, y + 36, { a: 'c', c: k < st ? '#ffd23f' : '#2a3a2a' }); }
    else PP.text('LOCKED', x + 32, y + 18, { a: 'c', c: '#6a7a6a' });
  }
}

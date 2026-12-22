/* Orbit Hopper - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#0a0a1e'); PP.wide = 'in';
const g = PP.x, K = '#0c0c18', NL = 30, SPD = 165, LIN = 78;
let S = PP.load('orbit-hopper', { open: 1, stars: {}, best: 0 });
const save = () => PP.save('orbit-hopper', S);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const PAL = [['#2a1a4a', '#4a2a7a', '#7a4ab8', '#a88aef'], ['#4a1a1a', '#8a2a2a', '#d04a3a', '#ff8a6a'], ['#123a2a', '#1a6a3a', '#3aa84a', '#8ae07a'], ['#0e2a4a', '#1a4a8a', '#2a8ad0', '#7ad0ff'], ['#4a2a0a', '#8a4a1a', '#d08a2a', '#ffd06a'], ['#2a3a4a', '#5a7a8a', '#a8c8d8', '#f0f8ff']];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cache = {};
function planetImg(r, pi, seed) { const key = r + ':' + pi + ':' + seed; if (cache[key]) return cache[key]; const c = document.createElement('canvas'), s = r * 2 + 2; c.width = c.height = s; const x = c.getContext('2d'), p = PAL[pi], R = rng(seed);
  const cr = []; for (let i = 0; i < 2 + r / 5; i++) cr.push([(R() - .5) * r * 1.3, (R() - .5) * r * 1.3, 1.5 + R() * r / 4]); const band = R() < .4;
  for (let py = 0; py < s; py++) for (let px = 0; px < s; px++) { const dx = px - r - .5 + .5, dy = py - r - .5 + .5, d = Math.hypot(dx, dy); if (d > r) continue; const nz = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)); let l = (-dx / r * .55 - dy / r * .55 + nz * .6); if (band && Math.floor((dy / r + 1) * 3.5) % 2) l -= .18; for (const [cx, cy, cs] of cr) { const e = Math.hypot(dx - cx, dy - cy); if (e < cs) l -= .22; else if (e < cs + 1 && dx - cx < 0) l += .1; } const v = l * 3.2 + 1.1 + BAY[(py % 4) * 4 + (px % 4)] / 16 - .5; x.fillStyle = p[Math.max(0, Math.min(3, Math.floor(v)))]; x.fillRect(px, py, 1, 1); }
  return cache[key] = c; }
let nebImg = null;
function neb() { if (nebImg) return nebImg; const c = document.createElement('canvas'); c.width = W; c.height = 400; const x = c.getContext('2d'), R = rng(31), bl = []; for (let i = 0; i < 7; i++) bl.push([R() * W, R() * 400, 40 + R() * 60, ['#2a1a4a', '#122a4a', '#3a1a3a', '#1a2a3a'][i % 4]]); for (let py = 0; py < 400; py += 2) for (let px = 0; px < W; px += 2) { let best = null, bv = 0; for (const [bx, by, br, col] of bl) for (const oy of [-400, 0, 400]) { const v = 1 - Math.hypot(px - bx, py - by - oy) / br; if (v > bv) { bv = v; best = col; } } if (best && bv * 16 > BAY[((py / 2) % 4) * 4 + ((px / 2) % 4)] * .9) { x.fillStyle = best; x.fillRect(px, py, 2, 2); } } return nebImg = c; }
let rockImg = null;
function rock() { if (rockImg) return rockImg; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), R = rng(77), rr = []; for (let i = 0; i < 9; i++) rr.push(5.5 + R() * 2); for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) { const dx = px - 7.5, dy = py - 7.5, a = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * 9, i = Math.floor(a) % 9, lim = rr[i] + (rr[(i + 1) % 9] - rr[i]) * (a % 1); if (Math.hypot(dx, dy) > lim) continue; const l = (-dx - dy) / 10 + BAY[(py % 4) * 4 + (px % 4)] / 20; x.fillStyle = l > .5 ? '#b8a898' : l > -.1 ? '#8a7a6a' : l > -.6 ? '#5a4a42' : '#3a2e2a'; x.fillRect(px, py, 1, 1); } return rockImg = c; }
function ideal(A, B) { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), phi = Math.atan2(dy, dx), al = Math.acos(Math.min(1, A.R / d)); for (const th of [phi - al, phi + al]) { const px = A.x + Math.cos(th) * A.R, py = A.y + Math.sin(th) * A.R, vx = -Math.sin(th) * A.s, vy = Math.cos(th) * A.s; if (vx * (B.x - px) + vy * (B.y - py) > 0) return { th, px, py, vx, vy }; } }
function segHits(ax, ay, bx, by, cx, cy, rad) { const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((cx - ax) * vx + (cy - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(ax + vx * t - cx, ay + vy * t - cy) < rad; }
function makeLevel(L, endless) {
  for (let tries = 0; tries < 500; tries++) {
    const r = rng((endless ? Date.now() : L * 7919) + tries * 104729), n = endless ? 300 : Math.min(11, 4 + Math.floor(L / 3)), P = [];
    let x = 160, y = 0, ok = true;
    for (let i = 0; i < n && ok; i++) { const D = endless ? Math.min(30, 6 + i / 3) : L, rad = !endless && i === n - 1 ? 15 : 10 + Math.floor(r() * 10), ring = Math.max(10, 19 - D * .3);
      if (i > 0) { let placed = false; for (let k = 0; k < 40 && !placed; k++) { const ang = -Math.PI / 2 + (r() - .5) * 2.3, dist = 92 + r() * 46 + Math.min(D, 30) * .8; const nx = x + Math.cos(ang) * dist, ny = y + Math.sin(ang) * dist; if (nx < rad + ring + 6 || nx > W - rad - ring - 6) continue; const prev = P[i - 1]; if (Math.hypot(nx - prev.x, ny - prev.y) < prev.R + rad + ring + 34) continue; if (P.slice(Math.max(0, i - 6), i - 1).some(q => Math.hypot(nx - q.x, ny - q.y) < q.R + rad + ring + 40)) continue; x = nx; y = ny; placed = true; } if (!placed) { ok = false; break; } }
      P.push({ x, y, r: rad, R: rad + ring, s: r() < .5 ? 1 : -1, pal: Math.floor(r() * PAL.length), seed: Math.floor(r() * 1e6), goal: !endless && i === n - 1 }); }
    if (!ok) continue;
    const paths = []; for (let i = 0; i < n - 1; i++) { const A = P[i], B = P[i + 1], id = ideal(A, B); if (!id) { ok = false; break; } paths.push(id); for (let j = Math.max(0, i - 6); j < Math.min(n, i + 7); j++) if (j !== i && j !== i + 1 && segHits(id.px, id.py, B.x, B.y, P[j].x, P[j].y, P[j].R + 8)) ok = false; }
    if (!ok) continue;
    const stars = [], rocks = [], segs = n - 1; let starSeg = [];
    if (endless) starSeg = [...Array(segs).keys()].filter(i => i % 2 === 1); else { const k = Math.min(3, segs); for (let i = 0; i < k; i++) starSeg.push(Math.min(segs - 1, Math.floor((i + .5) * segs / k))); }
    for (const i of starSeg) { const p = paths[i], B = P[i + 1]; stars.push({ x: p.px + (B.x - p.px) * .5, y: p.py + (B.y - p.py) * .5, got: false }); }
    const nr = endless ? 999 : Math.max(0, Math.floor((L - 2) / 2)); let placed = 0;
    for (let i = 0; i < segs && placed < nr; i++) { const D = endless ? 6 + i / 3 : L; if (endless && (i < 2 || r() > Math.min(.85, .3 + i / 40))) continue; if (!endless && (r() > Math.min(.9, nr / segs + .25) && segs - i > nr - placed)) continue; const p = paths[i], B = P[i + 1], hasStar = starSeg.includes(i), t = hasStar ? (r() < .5 ? .27 : .73) : .35 + r() * .3, bx = p.px + (B.x - p.px) * t, by = p.py + (B.y - p.py) * t, len = Math.hypot(B.x - p.px, B.y - p.py); rocks.push({ bx, by, px: -(B.y - p.py) / len, py: (B.x - p.px) / len, amp: 22 + r() * 14, w: 1.4 + r() * (.8 + Math.min(D, 30) / 30), ph: r() * 7 }); placed++; }
    return { P, stars, rocks, n, paths };
  }
}
const rockPos = (k, t) => { const s = Math.sin(t * k.w + k.ph) * k.amp; return [k.bx + k.px * s, k.by + k.py * s]; };
function flyStep(o, dt) { o.x += o.vx * dt; o.y += o.vy * dt; o.t += dt; const ev = { star: -1, hit: false, cap: -1 };
  lv.stars.forEach((s, i) => { if (!s.got && Math.hypot(o.x - s.x, o.y - s.y) < 11 && !(o.got && o.got.has(i))) ev.star = i; });
  for (const k of lv.rocks) { const [ax, ay] = rockPos(k, o.t); if (Math.hypot(o.x - ax, o.y - ay) < 9) ev.hit = true; }
  const lo = Math.max(0, o.from - 7), hi = Math.min(lv.n, o.from + 8); for (let j = lo; j < hi; j++) if (j !== o.from && Math.hypot(o.x - lv.P[j].x, o.y - lv.P[j].y) < lv.P[j].R) { ev.cap = j; break; } return ev; }
let state = 'menu', L = 1, endless = false, lv = null, pl = null, T = 0, camY = 0, lives = 3, got = 0, won = null, oops = null, best = 0, score = 0, page = 0, trail = [];
const SKY = Array.from({ length: 90 }, (_, i) => ({ x: (i * 97.3) % W, y: (i * 53.7) % H, d: [.15, .3, .5][i % 3], c: ['#5a5a8a', '#8a8ac8', '#ffffff', '#ffe88a'][i % 4] }));
function start(n, e) { PP.parts.length = 0; endless = !!e; L = n; lv = makeLevel(n, endless); lives = 3; got = 0; score = 0; won = null; oops = null; T = 0; trail = []; pl = { mode: 'orbit', on: 0, th: Math.PI / 2, x: 0, y: 0 }; camY = lv.P[0].y - 150; state = 'play'; }
function launch() { const A = lv.P[pl.on]; pl.mode = 'fly'; pl.vx = -Math.sin(pl.th) * A.s * SPD; pl.vy = Math.cos(pl.th) * A.s * SPD; pl.from = pl.on; pl.t = T; PP.sfx('jump'); }
function lose(msg) { lives--; PP.sfx('hit'); PP.shake(4); PP.burst(pl.x, pl.y - camY, 16, ['#fff', '#ffb43a', '#8ac8ff'], 50, .5, 0); oops = { msg, t: 0 }; }
const MUS_G = PP.genSong('orbit-hopper', false);
function update(dt) { PP.playSong(MUS_G);
  T += dt;
  if (state === 'menu') { if (PP.tapped(110, 112, 100, 22) || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 15); } if (PP.tapped(110, 140, 100, 22)) { PP.sfx('click'); start(1, true); } return; }
  if (state === 'levels') { for (let i = 0; i < 15; i++) { const n = page * 15 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 42; if (PP.tapped(x, y, 46, 34) && n <= S.open) { PP.sfx('click'); start(n); } } if (PP.tapped(10, 176, 40, 16) && page > 0) page--; if (PP.tapped(270, 176, 40, 16) && page < 1) page++; if (PP.tapped(130, 176, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) start(S.open); return; }
  if (won) { won.t += dt; if (won.t > .7) { if (PP.tapped(70, 150, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (won.over) start(L, endless); else if (L < NL) start(L + 1); else state = 'levels'; } else if (PP.tapped(170, 150, 80, 20)) { PP.sfx('click'); if (won.over) state = 'menu'; else start(L); } } return; }
  if (PP.tapped(272, 2, 44, 14) || PP.hit('Escape')) { state = endless ? 'menu' : 'levels'; return; }
  const tap = (PP.ptr.hit && PP.ptr.y > 18) || PP.hit(' ', 'ArrowUp', 'w', 'Enter');
  if (oops) { oops.t += dt; if (oops.t > 1) { oops = null; if (lives <= 0) { won = { over: true, t: 0 }; if (endless) { S.best = Math.max(S.best || 0, score); save(); } PP.sfx('lose'); return; } pl = { mode: 'orbit', on: pl.from, th: Math.atan2(pl.y - lv.P[pl.from].y, pl.x - lv.P[pl.from].x), x: 0, y: 0 }; } }
  else if (pl.mode === 'orbit') { const A = lv.P[pl.on]; pl.th += A.s * LIN / A.R * dt; pl.x = A.x + Math.cos(pl.th) * A.R; pl.y = A.y + Math.sin(pl.th) * A.R; if (tap) launch(); }
  else { pl.got = null; for (let k = 0; k < 4; k++) { const ev = flyStep(pl, dt / 4); if (ev.star >= 0) { lv.stars[ev.star].got = true; got++; if (endless) score += 2; PP.sfx('coin'); PP.floatText('+★', pl.x, pl.y - camY - 6, '#ffd23f'); PP.burst(pl.x, pl.y - camY, 10, ['#ffd23f', '#fff'], 40, .4, 0); }
      if (ev.hit) { lose('BONK!'); break; }
      if (ev.cap >= 0) { const B = lv.P[ev.cap]; pl.mode = 'orbit'; pl.on = ev.cap; pl.th = Math.atan2(pl.y - B.y, pl.x - B.x); PP.tone({ f: 520, d: .06, w: 'triangle', v: .2 }); PP.tone({ f: 780, d: .08, w: 'triangle', v: .15, at: .05 }); if (endless && ev.cap > pl.from) { score += ev.cap - pl.from; if (ev.cap >= lv.n - 4) { won = { over: true, t: 0 }; } }
        if (B.goal) { const st = got; won = { st, t: 0 }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); PP.burst(B.x, B.y - camY, 30, ['#ffd23f', '#fff', '#8ae07a'], 70, .8, 20); } break; } }
    if (pl.mode === 'fly' && !oops) { trail.push([pl.x, pl.y, T]); if (pl.x < -20 || pl.x > W + 20 || pl.y - camY > H + 20 || T - pl.t > 2.6) lose('LOST IN SPACE!'); } }
  trail = trail.filter(p => T - p[2] < .35);
  const ty = pl.mode === 'orbit' ? lv.P[pl.on].y - 150 : pl.y - 130; camY += (ty - camY) * Math.min(1, dt * (pl.mode === 'orbit' ? 2.5 : 1.2));
}
function star(x, y, s, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2 + T, rr = i % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
function astro(x, y, flying) { x = Math.round(x); y = Math.round(y); PP.rect(x - 4, y - 2, 2, 5, '#8a8aa8'); PP.rect(x - 2, y - 4, 5, 8, '#f0f0f8'); PP.rect(x - 1, y - 3, 4, 3, '#3ad0ff'); PP.rect(x, y - 3, 1, 1, '#c8f4ff'); PP.rect(x - 2, y + 4, 2, 1, '#8a8aa8'); PP.rect(x + 1, y + 4, 2, 1, '#8a8aa8'); if (flying) { PP.rect(x - 4, y + 3, 2, 1 + Math.floor(T * 30) % 3, '#ffb43a'); } }
function render() {
  g.fillStyle = '#0a0a1e'; g.fillRect(0, 0, W, H); const cy = state === 'play' ? camY : -T * 20;
  g.drawImage(neb(), 0, Math.round((((-cy * .08) % 400) + 400) % 400) - 400); g.drawImage(neb(), 0, Math.round((((-cy * .08) % 400) + 400) % 400));
  for (const s of SKY) { const y = ((s.y - cy * s.d) % H + H) % H; PP.rect(s.x, y, 1, 1, s.c); }
  if (state === 'menu') { PP.text('ORBIT', W / 2, 20, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('HOPPER', W / 2, 46, { a: 'c', s: 3, c: '#8ac8ff', sh: K }); g.drawImage(planetImg(14, 3, 5), 120 - 15, 92 - 15); g.drawImage(planetImg(10, 1, 9), 210 - 11, 86 - 11); const a = T * 2.4; astro(120 + Math.cos(a) * 28, 92 + Math.sin(a) * 28, false);
    PP.button('PLAY', 110, 112, 100, 22); PP.button('ENDLESS', 110, 140, 100, 22, { fill: '#8ac8ff', hover: '#aad8ff' }); const tot = Object.values(S.stars).reduce((x, y) => x + y, 0); PP.text('★ ' + tot + ' / ' + NL * 3 + '     BEST HOPS ' + (S.best || 0), W / 2, 176, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A STAR SYSTEM', W / 2, 12, { a: 'c', s: 1.5, c: '#ffd23f', sh: K }); for (let i = 0; i < 15; i++) { const n = page * 15 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 42, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 46, 34, op ? '#1e2050' : '#0a0a1e', op ? '#8ac8ff' : '#2a2a4a'); PP.text(op ? String(n) : '-', x + 23, y + 7, { a: 'c', c: op ? '#fff' : '#3a3a5a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 9 + k * 10, y + 20, { c: k < st ? '#ffd23f' : '#2a2a44' }); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  const lo = Math.max(0, pl.on - 8), hi = Math.min(lv.n, pl.on + 9);
  for (let i = lo; i < hi; i++) { const p = lv.P[i], y = p.y - camY; if (y < -60 || y > H + 60) continue; const N = Math.floor(p.R / 3); for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2 + T * p.s * .6; if (k % 2) continue; g.strokeStyle = i === pl.on ? '#8ac8ffcc' : '#6a6aa888'; g.beginPath(); g.arc(p.x, y, p.R, a, a + Math.PI * 2 / N); g.stroke(); }
    g.drawImage(planetImg(p.r, p.pal, p.seed), Math.round(p.x - p.r - 1), Math.round(y - p.r - 1));
    if (p.goal) { PP.rect(p.x - 1, y - p.r - 12, 1, 12, '#e0e0f0'); PP.rect(p.x, y - p.r - 12, 8, 5, '#8ae07a'); PP.text('HOME', p.x, y + p.r + 3, { a: 'c', c: '#8ae07a', sh: K }); g.strokeStyle = `rgba(138,224,122,${.3 + Math.sin(T * 4) * .2})`; g.beginPath(); g.arc(p.x, y, p.R + 2, 0, 7); g.stroke(); } }
  lv.stars.forEach(s => { if (!s.got && Math.abs(s.y - camY - 100) < 140) star(s.x, s.y - camY, 6, '#ffd23f'); });
  const ri = rock(); lv.rocks.forEach(k => { const [x, y] = rockPos(k, T); if (Math.abs(y - camY - 100) < 140) g.drawImage(ri, Math.round(x - 8), Math.round(y - camY - 8)); });
  if (pl.mode === 'orbit' && !oops) { const A = lv.P[pl.on], vx = -Math.sin(pl.th) * A.s, vy = Math.cos(pl.th) * A.s, len = endless ? 22 : L <= 3 ? 110 : L <= 10 ? 40 : 22; for (let d = 6; d < len; d += 5) PP.rect(Math.round(pl.x + vx * d), Math.round(pl.y - camY + vy * d), 1, 1, '#ffffff88'); }
  trail.forEach(p => PP.rect(p[0] - 1, p[1] - camY, 2, 2, `rgba(255,180,58,${1 - (T - p[2]) / .35})`));
  if (!oops) astro(pl.x, pl.y - camY, pl.mode === 'fly'); PP.drawParts();
  PP.button(endless ? 'MENU' : 'LEVELS', 272, 2, 44, 14, { fill: '#8a7aa8', hover: '#aa9ac8' }); for (let i = 0; i < 3; i++) PP.text('♥', 6 + i * 11, 5, { c: i < lives ? '#ff5a7a' : '#3a2a4a' });
  if (endless) PP.text('HOPS ' + score, 160, 5, { a: 'c', c: '#fff' }); else { PP.text('SYSTEM ' + L, 130, 5, { a: 'c', c: '#fff' }); PP.text('★ ' + got + '/' + lv.stars.length, 210, 5, { a: 'c', c: '#ffd23f' }); }
  const tip = endless ? (score < 2 ? 'TAP TO LAUNCH. HOP AS FAR AS YOU CAN!' : '') : L === 1 ? (PP.isTouch ? 'TAP TO LAUNCH WHEN THE LINE POINTS AT A PLANET' : 'TAP OR PRESS SPACE WHEN THE LINE POINTS AT A PLANET') : L === 2 ? 'GRAB THE STARS ON THE WAY' : L === 4 ? 'WATCH OUT FOR ASTEROIDS!' : ''; if (tip && pl.on < 2) PP.text(tip, W / 2, 189, { a: 'c', c: '#fff', sh: K });
  if (oops) PP.text(oops.msg, W / 2, 90, { a: 'c', s: 2, c: '#ff8a8a', sh: K });
  if (won && won.t > .3) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); if (won.over) { PP.text(endless ? 'GAME OVER' : 'OUT OF HEARTS', W / 2, 50, { a: 'c', s: 2, c: '#ff8a8a', sh: K }); if (endless) { PP.text('HOPS ' + score, W / 2, 84, { a: 'c', s: 2, c: '#fff' }); PP.text('BEST ' + S.best, W / 2, 112, { a: 'c', c: '#ffd23f' }); } else PP.text('TRY THIS SYSTEM AGAIN', W / 2, 90, { a: 'c', c: '#fff' }); PP.button('RETRY', 70, 150, 80, 20); PP.button(endless ? 'MENU' : 'BACK', 170, 150, 80, 20, { fill: '#8ac8ff', hover: '#aad8ff' }); }
    else { PP.text('HOME SWEET HOME!', W / 2, 46, { a: 'c', s: 2, c: '#8ae07a', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 80, { a: 'c', s: 3, c: k < won.st && won.t > .4 + k * .15 ? '#ffd23f' : '#2a2a44' }); PP.text(won.st < 3 ? 'GRAB ALL THREE STARS FOR A PERFECT RUN' : 'PERFECT HOP!', W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 150, 80, 20); PP.button('RETRY', 170, 150, 80, 20, { fill: '#8ac8ff', hover: '#aad8ff' }); } }
}
PP.loop(update, render);

/* Pogo Peak - an original Pixel Pocket platformer */
const W = 320, H = 200, T = 16, COLS = 20;
const g = ART.start(W, H, '#7ac8f0'), K = '#1a1a2a';
const GRAV = 600, SMALL = 150, BIG = 265, PERF = 310, SPRING = 390, MAXV = 90, ACC = 620;
const THEMES = [
  { n: 'MEADOW', sky: ['#7ac8f0', '#c8ecff'], hill: '#6aa86a', hill2: '#4a8a5a', top: '#7ad85a', dirt: '#8a5a3a', rock: '#6a6a7a' },
  { n: 'CANYON', sky: ['#f0a868', '#ffe0b0'], hill: '#c8784a', hill2: '#a0583a', top: '#e8c060', dirt: '#a0603a', rock: '#8a5a4a' },
  { n: 'GLACIER', sky: ['#8ab0e0', '#e8f4ff'], hill: '#c8d8f0', hill2: '#9ab0d0', top: '#ffffff', dirt: '#7a8aa8', rock: '#5a6a88' },
  { n: 'NIGHT PEAK', sky: ['#1a1a4a', '#4a3a7a'], hill: '#3a3a6a', hill2: '#2a2a50', top: '#a8e0ff', dirt: '#4a4a7a', rock: '#3a3a5a' }
];
let S = PP.load('pogo-peak', { stars: [], best: [] });
const save = () => PP.save('pogo-peak', S);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ---------- level generator: every step is within a bounce of the last ----------
function gen(L) {
  const r = rng(L * 7919 + 101), R = 46 + L * 8, m = [], plats = [], movers = [], birds = [];
  for (let y = 0; y < R; y++) m.push(('#' + ' '.repeat(18) + '#').split(''));
  m[R - 1] = '#'.repeat(20).split('');
  let prev = { r: R - 1, x0: 1, x1: 18, ground: 1 }; plats.push(prev); let since = 0;
  for (;;) {
    let gap = r() < .55 ? 2 : 3, kind = ''; const shaky = prev.mover || prev.crumble;
    if (shaky) gap = 2;
    else if (L >= 1 && r() < .06 + L * .025) { gap = 4; kind = 'perf'; }
    else if (r() < .1) { gap = 6; kind = 'spring'; }
    const nr = prev.r - gap; if (nr < 6) break;
    let w = Math.max(2, 5 - Math.floor(L / 3) - (r() < .3 ? 1 : 0)), mover = L >= 2 && kind === '' && r() < .1 + L * .02 && !shaky;
    if (mover) w = 3;
    const maxEdge = gap === 2 ? 2 : gap === 3 ? 1 : gap === 4 ? 0 : 1;
    let x0 = 1, tries = 0;
    const pc = prev.mover ? (prev.x0 + prev.x1 + 1) / 2 : null;
    do { x0 = 1 + Math.floor(r() * (19 - w)); tries++; } while (tries < 80 && (shaky ? (prev.mover ? !(x0 <= pc && x0 + w >= pc) : (x0 > prev.x1 - 1 || x0 + w - 1 < prev.x0 + 1)) : (Math.max(0, x0 - prev.x1 - 1, prev.x0 - (x0 + w - 1) - 1) > maxEdge || (tries < 30 && Math.abs((x0 + w / 2) - (prev.x0 + prev.x1) / 2) < 2))));
    if (kind === 'spring') { const lo = prev.sx0 ?? prev.x0, hi = prev.sx1 ?? prev.x1, sc = Math.max(lo, Math.min(hi, Math.round(x0 + w / 2 - .5))); m[prev.r][sc] = 'S'; prev.spring = sc; }
    const p = { r: nr, x0, x1: x0 + w - 1, sx0: x0, sx1: x0 + w - 1, kind };
    if (mover) { const a = Math.max(1, x0 - 3), b = Math.min(18 - w + 1, x0 + 3); const mv = { x: x0 * T, y: nr * T, w: w * T, a: a * T, b: b * T, v: (24 + L * 4) * (r() < .5 ? 1 : -1) }; movers.push(mv); p.mover = mv; p.x0 = a; p.x1 = b + w - 1; p.sx0 = p.x0; p.sx1 = p.x1; }
    else {
      const crumble = L >= 1 && r() < .05 + L * .04; p.crumble = crumble;
      for (let c = x0; c <= p.x1; c++) m[nr][c] = crumble ? 'C' : '=';
      if (!crumble && w >= 4 && L >= 1 && r() < .2 + L * .04) { if (r() < .5) { m[nr][x0] = '^'; p.sx0 = x0 + 1; } else { m[nr][p.x1] = '^'; p.sx1 = p.x1 - 1; } }
    }
    if (r() < .4) { const gc = p.x0 + Math.floor(r() * (p.x1 - p.x0 + 1)); m[nr - 2][gc] = '*'; }
    since += gap; if (since >= 16 && !p.mover && !p.crumble) { m[nr - 1][p.sx0] = 'K'; since = 0; }
    if (L >= 3 && r() < .05 + L * .015 && gap >= 3) birds.push({ y: (nr + 1) * T + 4, x: r() * 280 + 20, v: (30 + L * 5) * (r() < .5 ? 1 : -1) });
    plats.push(p); prev = p;
  }
  const top = prev.r - 3; for (let c = 1; c <= 18; c++) m[top][c] = '='; m[top - 1][9] = 'F'; plats.push({ r: top, x0: 1, x1: 18, sx0: 7, sx1: 12, summit: 1 });
  m[R - 2][3] = 'P';
  return { m, R, plats, movers, birds };
}
const LV = []; for (let i = 0; i < 8; i++) LV.push(gen(i));
let state = 'menu', li = 0, map, me, cam, clock = 0, t = 0, deaths = 0, gems, got, cp, ended = false, endT = 0, crumbles, movers, birds, perfT = 0, jp = -9, theme, msgT = 0;
let bot = null;
function load(i) {
  li = i; const L = LV[i]; map = L.m.map(r => r.slice()); theme = THEMES[Math.floor(i / 2)];
  movers = L.movers.map(o => ({ ...o })); birds = L.birds.map(o => ({ ...o })); crumbles = {};
  gems = 0; got = 0; map.forEach((row, y) => row.forEach((c, x) => { if (c === '*') gems++; if (c === 'P') { cp = { x: x * T + 4, y: y * T + 2 }; map[y][x] = ' '; } }));
  me = { x: cp.x, y: cp.y, vx: 0, vy: 0, sq: 0, face: 1, dead: 0 }; cam = me.y - 110; t = 0; deaths = 0; ended = false; endT = 0; state = 'play'; msgT = i === 0 ? 5 : 0; jp = -9;
}
const tile = (c, r) => (r < 0 || r >= map.length || c < 0 || c >= COLS) ? '#' : map[r][c];
function die() { if (me.dead) return; me.dead = .8; deaths++; PP.sfx('hit'); PP.shake(4); PP.burst(me.x + 4, me.y + 8, 16, ['#ff5a5a', '#ffd23f', '#fff'], 70, .6, 120); }
function bounce(v, x) { me.vy = -v; me.sq = .12; PP.sfx(v >= PERF ? 'power' : v >= BIG ? 'jump' : 'tick');
  if (v === PERF) { perfT = .5; PP.burst(me.x + 4, me.y + 14, 8, ['#fff', '#ffd23f'], 50, .4, 0); } }
const MUS_G = PP.genSong('pogo-peak', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (perfT > 0) perfT -= dt;
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  t += dt;
  movers.forEach(o => { o.x += o.v * dt; if (o.x < o.a) { o.x = o.a; o.v = Math.abs(o.v); } if (o.x > o.b) { o.x = o.b; o.v = -Math.abs(o.v); } });
  birds.forEach(b => { b.x += b.v * dt; if (b.x < 18) b.v = Math.abs(b.v); if (b.x > W - 30) b.v = -Math.abs(b.v); });
  for (const k in crumbles) { const c = crumbles[k]; c.t -= dt; if (c.t <= 0) { if (c.st === 'shake') { c.st = 'gone'; c.t = 3; map[c.r][c.c] = ' '; } else { map[c.r][c.c] = 'C'; delete crumbles[k]; } } }
  if (me.dead) { me.dead -= dt; if (me.dead <= 0) { me.dead = 0; me.x = cp.x; me.y = cp.y; me.vx = 0; me.vy = 0; } return; }
  let L_, R_, J, JP;
  if (bot) ({ l: L_, r: R_, j: J, jp: JP } = bot());
  else { L_ = PP.down('ArrowLeft', 'KeyA', 'VL'); R_ = PP.down('ArrowRight', 'KeyD', 'VR'); J = PP.down('ArrowUp', 'KeyW', 'Space', 'VJ'); JP = PP.hit('ArrowUp', 'KeyW', 'Space', 'VJ'); }
  if (JP) jp = clock;
  const ax = (R_ ? 1 : 0) - (L_ ? 1 : 0);
  if (ax) { me.vx += ax * ACC * dt; me.face = ax; } else me.vx *= Math.pow(.02, dt);
  me.vx = Math.max(-MAXV, Math.min(MAXV, me.vx));
  const oy = me.y; me.vy = Math.min(420, me.vy + GRAV * dt); me.x += me.vx * dt; me.y += me.vy * dt;
  if (me.x < T) { me.x = T; me.vx = 0; } if (me.x > W - T - 8) { me.x = W - T - 8; me.vx = 0; }
  if (me.sq > 0) me.sq -= dt;
  if (me.vy > 0) {
    const of = oy + 14, nf = me.y + 14;
    // moving platforms
    for (const o of movers) if (of <= o.y && nf >= o.y && me.x + 7 > o.x && me.x + 1 < o.x + o.w) { me.y = o.y - 14; land(' ', Math.floor((me.x + 4) / T), Math.round(o.y / T)); return; }
    const r0 = Math.floor(of / T), r1 = Math.floor(nf / T);
    for (let r = Math.max(r0, 0); r <= r1; r++) { const top = r * T; if (of > top + .01 || nf < top) continue;
      let hitC = -1, hitCh = ''; for (let c = Math.floor((me.x + 1) / T); c <= Math.floor((me.x + 7) / T); c++) { const ch = tile(c, r); if ('=CS^#'.includes(ch) && !(ch === '#' && (c === 0 || c === 19) && r < map.length - 1) && (hitC < 0 || hitCh === '^')) { hitC = c; hitCh = ch; } }
      if (hitC >= 0) { me.y = top - 14; land(hitCh, hitC, r); return; } }
  }
  // pickups and triggers
  for (let r = Math.floor(me.y / T); r <= Math.floor((me.y + 13) / T); r++) for (let c = Math.floor(me.x / T); c <= Math.floor((me.x + 7) / T); c++) {
    const ch = tile(c, r);
    if (ch === '*') { map[r][c] = ' '; got++; PP.sfx('coin'); PP.burst(c * T + 8, r * T + 8, 10, ['#5af0ff', '#fff'], 50, .5, 0); PP.floatText('+GEM', c * T + 8, r * T, '#5af0ff'); }
    if (ch === 'K' && (cp.r !== r || cp.c !== c)) { cp = { x: c * T + 4, y: r * T - 2, r, c }; map[r][c] = 'k'; PP.sfx('power'); PP.floatText('CHECKPOINT', c * T + 8, r * T - 4, '#7af07a'); }
    if (ch === 'F') { ended = true; PP.sfx('win'); const st = 1 + (got === gems ? 1 : 0) + (deaths === 0 ? 1 : 0); S.stars[li] = Math.max(S.stars[li] || 0, st); if (S.best[li] == null || t < S.best[li]) S.best[li] = +t.toFixed(1); save(); PP.burst(me.x, me.y, 40, ['#ff5a5a', '#ffd23f', '#5af0ff', '#7af07a'], 100, 1.2, 80); return; }
  }
  for (const b of birds) if (Math.abs(me.x + 4 - (b.x + 6)) < 9 && Math.abs(me.y + 7 - b.y) < 10) return die();
  if (me.y > map.length * T) { me.y = (map.length - 2) * T; }
  const ty = me.y - 110; cam += (ty - cam) * Math.min(1, dt * 5); cam = Math.max(0, Math.min(map.length * T - H, cam));
}
function land(ch, c, r) {
  me.lr = r; me.lc = c; me.lch = ch;
  if (ch === '^') return die();
  if (ch === 'S') { bounce(SPRING); PP.burst(c * T + 8, r * T, 6, ['#ff5a5a', '#fff'], 40, .3, 0); return; }
  if (ch === 'C') { const k = r + ',' + c; if (!crumbles[k]) { for (let cc = c - 4; cc <= c + 4; cc++) if (tile(cc, r) === 'C') crumbles[r + ',' + cc] = { r, c: cc, st: 'shake', t: .45 }; } }
  const held = bot ? bot().j : PP.down('ArrowUp', 'KeyW', 'Space', 'VJ');
  if (clock - jp < .16) { jp = -9; bounce(PERF); } else bounce(held ? BIG : SMALL);
}
// ---------- drawing ----------
const { R: Q, el, oe, tri, line, art } = EDU;
const LK = [{ s: ['#4aa8f0', '#d4f2ff'], p: '#7aa8d8', a: '#84ccb4', b: '#5cb870', t: '#58b848', l: '#a8f070', d: '#2f8038', e: ['#a4683e', '#c88a58', '#744228'], r: ['#7a7a98', '#a0a0c0', '#565678'] }, { s: ['#f0844a', '#ffe8b8'], p: '#d87a58', a: '#d88a60', b: '#b05c40', t: '#f0a848', l: '#ffe08a', d: '#b86a30', e: ['#c86a40', '#e89060', '#8a4030'], r: ['#a86048', '#d08a68', '#784034'] }, { s: ['#5a8cd0', '#e8f6ff'], p: '#8aa8d8', a: '#b0c8e8', b: '#cce0f4', t: '#ffffff', l: '#ffffff', d: '#b0ccec', e: ['#7a90bc', '#a4b8dc', '#56689a'], r: ['#6a84b8', '#98b4e0', '#4a6090'] }, { s: ['#141040', '#5a3a90'], p: '#4a3a88', a: '#3a3070', b: '#2c2458', t: '#7ad4f4', l: '#e0fcff', d: '#3a8ab8', e: ['#544c90', '#786eb8', '#38306a'], r: ['#443c78', '#645aa4', '#2e2858'] }];
const th_ = () => theme ? THEMES.indexOf(theme) : 0;
function scene(camY) { const n = th_(), Z = LK[n]; ART.bg('pgs' + n, c => { ART.sky(c, 0, 0, W, H, Z.s[0], Z.s[1], 16); const a = n === 3 ? '#f0ecff' : '#fff2a8'; el(c, 258, 46, 21, 21, ART.mix(Z.s[0], a, .3)); el(c, 258, 46, 14, 14, a); if (n === 3) { el(c, 253, 42, 3, 3, '#c8c0e8'); el(c, 263, 50, 4, 3, '#c8c0e8'); } else el(c, 256, 44, 10, 10, '#ffffff'); });
  if (n === 3) for (let i = 0; i < 60; i++) { const z = i % 6 ? .8 : 1.5; g.globalAlpha = .5 + .5 * Math.sin(clock * 2 + i); PP.rect((i * 71) % W, ((i * 37 - camY * .04) % H + H) % H, z, z, i % 5 ? '#fff' : '#ffe08a'); } g.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { const x = ((i * 67 + clock * (4 + i % 3 * 2)) % 430) - 60, y = (((i * 43 - camY * (.08 + (i % 3) * .05)) % 240) + 240) % 240 - 20; ART.put(n === 3 ? ART.tinted('cloud', '#3a2a78', .72) : n === 1 ? ART.tinted('cloud', '#ffa078', .35) : ART.deco('cloud'), x, y, .55 + (i % 3) * .25, { a: .9, flip: i % 2 }); }
  const f = map ? camY / Math.max(1, map.length * T - H) : 1, d = (1 - f) * 90; ART.put(art('pgmt' + n, 320, 200, c => { [[60, 70, 92], [262, 84, 80], [160, 14, 120]].forEach(([x, y, w], i) => { const m = ART.mix(Z.p, n === 3 ? '#1a1448' : '#4a5a98', i === 2 ? 0 : .12); tri(c, [[x, y], [x - w, 200], [x + w, 200]], m); tri(c, [[x, y], [x + 10, 200], [x + w, 200]], ART.mix(m, '#1a1a50', .16)); const q = i === 2 ? 34 : 24; tri(c, [[x, y], [x - q * .75, y + q], [x - q * .4, y + q - 5], [x - q * .12, y + q + 6], [x + q * .2, y + q - 3], [x + q * .45, y + q + 5], [x + q * .75, y + q]], n === 1 ? '#ffe8c0' : '#ffffff'); }); }), 160, 112 + d * .5, 1); PP.rect(0, 206 + d * .5, W, 0, Z.p);
  ART.roll(ART.hills('pga' + n, Z.a, n === 1 ? { y: 120, peaks: 5, amp: 6 } : { y: 120, trees: n ? 'fir' : 'round', size: 7 }), 60, 100 + d * .8); ART.roll(ART.hills('pgb' + n, Z.b, n === 1 ? { y: 156, peaks: 3, amp: 6 } : { y: 150, trees: n ? 'fir' : 'round', size: 11, n: 16 }), 200, 100 + d * 1.3); }
const wallA = (n, side, v) => art('pgw' + n + side + v, 32, 32, c => { const [f, l, d] = LK[n].r; Q(c, 0, 0, 32, 32, f); const r = ART.rnd(n * 17 + v * 7 + 3); [[0, 0, 18, 15], [19, 0, 13, 13], [0, 16, 12, 16], [13, 14, 19, 18]].forEach(([x, y, w, h], i) => { Q(c, x, y, w, h, d); Q(c, x + 1, y + 1, w - 2, h - 2, ART.mix(f, i % 2 ? l : d, .16 * ((i + v) % 3))); Q(c, x + 1, y + 1, w - 2, 2, l); if (r() < .5) Q(c, x + 4, y + h - 5, 3, 1, d); }); if (side) { const x = side === 1 ? 28 : 0; Q(c, x, 0, 4, 32, K); Q(c, side === 1 ? 26 : 4, 0, 2, 32, l); for (let y = v * 5; y < 32; y += 12) { Q(c, side === 1 ? 24 : 4, y, 5, 5, LK[n].t); Q(c, side === 1 ? 24 : 4, y, 5, 1, LK[n].l); } } });
const slabA = (n, v, L, R_) => art('pgp' + n + v + L + R_, 32, 30, c => { const Z = LK[n], [f, l, d] = Z.e; Q(c, 0, 0, 32, 20, K); for (let x = 0; x < 32; x++) { const h = 20 + Math.round(Math.sin((x + v * 11) * .5) * 2) + ((x + v * 5) % 13 < 4 ? 4 : 0) - (L && x < 5 ? 5 - x : 0) - (R_ && x > 26 ? x - 26 : 0); Q(c, x, 2, 1, h, K); Q(c, x, 2, 1, h - 2, f); Q(c, x, h - 4, 1, 3, d); const t = 7 + (x * 3 + v * 5) % 4; Q(c, x, 2, 1, t, Z.t); Q(c, x, 2, 1, 2, Z.l); Q(c, x, 2 + t, 1, 1, Z.d); } Q(c, 0, 0, 32, 2, K); el(c, 8 + v * 5, 15, 2, 1, l); if (n > 1) [6 + v * 4, 20].forEach(x => { tri(c, [[x, 21], [x + 5, 21], [x + 2.5, 29]], n === 3 ? '#8ae0ff' : '#dcf4ff'); }); if (L) Q(c, 0, 0, 2, 18, K); if (R_) Q(c, 30, 0, 2, 18, K); });
const flower = (n, v) => art('pgf' + n + v, 20, 18, c => { const Z = LK[n]; if (v < 2) { [[4, 7], [8, 3], [12, 6], [16, 9]].forEach(([x, y], i) => line(c, 10, 17, x, y, i % 2 ? Z.l : Z.t, 2)); return; } Q(c, 9, 8, 2, 10, Z.d); [[10, 3], [6, 6], [14, 6], [8, 10], [12, 10]].forEach(p => el(c, p[0], p[1], 3, 3, K)); [[10, 3], [6, 6], [14, 6], [8, 10], [12, 10]].forEach(p => el(c, p[0], p[1], 2, 2, ['#ff7ab0', '#ff8a3a', '#a8c8ff', '#6ae8ff'][n])); el(c, 10, 7, 2, 2, '#ffe066'); });
function drawTiles() { const n = th_(), r0 = Math.floor(cam / T), r1 = Math.min(map.length - 1, Math.floor((cam + H) / T)), sol = ch => '=^S'.includes(ch);
  for (let r = r0; r <= r1; r++) for (let c = 0; c < COLS; c++) { const ch = map[r][c], x = c * T, y = r * T - cam, hs = (c * 7 + r * 13) % 9;
    if (ch === '#') { const fl = r === map.length - 1; if (fl && c > 0 && c < 19) { ART.put(slabA(n, hs % 3, 0, 0), x + 8, y + 7.5, .5); PP.rect(x, y + 8, T, 9, LK[n].e[0]); } else ART.put(wallA(n, c === 0 ? 1 : 2, hs % 3), x + 8, y + 8, .5); }
    else if (sol(ch)) { ART.put(slabA(n, hs % 3, sol(map[r][c - 1]) || c === 1 ? 0 : 1, sol(map[r][c + 1]) || c === 18 ? 0 : 1), x + 8, y + 7, .5); if (ch === '=' && hs < 6) ART.put(flower(n, hs === 5 ? 2 : hs % 2), x + 4 + hs * 1.6, y - 3.5, .5);
      if (ch === '^') ART.put(art('pgspk', 32, 18, k => { for (let q = 0; q < 4; q++) { const X = q * 8; tri(k, [[X + 4, 0], [X + 8, 18], [X, 18]], K); tri(k, [[X + 4, 4], [X + 6.8, 17], [X + 1.4, 17]], '#c4d0ec'); tri(k, [[X + 4, 4], [X + 4, 17], [X + 1.4, 17]], '#ffffff'); } }), x + 8, y - 4, .5);
      if (ch === 'S') { const hit = me.lr === r && me.lc === c && me.vy < -200 ? 3 : 0; ART.put(art('pgspr', 32, 24, k => { for (let q = 0; q < 3; q++) { line(k, 8, 10 + q * 5, 23, 8 + q * 5, K, 4); line(k, 8, 10 + q * 5, 23, 8 + q * 5, '#c4d0ec', 2); } Q(k, 2, 0, 28, 8, K); Q(k, 4, 2, 24, 4, '#f0403a'); Q(k, 4, 2, 24, 1, '#ffb0a0'); }), x + 8, y - 5 - hit, .5, { sy: 1 + hit * .12 }); } }
    else if (ch === 'C') { const cr = crumbles[r + ',' + c], sh = cr && cr.st === 'shake' ? Math.sin(clock * 60) * 1.2 : 0; ART.put(art('pgcr' + hs % 2, 32, 18, k => { Q(k, 0, 0, 32, 16, K); Q(k, 1, 2, 30, 11, '#c88a4a'); Q(k, 1, 2, 30, 3, '#f0bc7c'); Q(k, 1, 11, 30, 2, '#8a5428'); line(k, 10, 2, 13, 8, K); line(k, 13, 8, 10, 13, K); line(k, 22, 2, 20, 6, K); line(k, 20, 6, 24, 13, K); [4, 27].forEach(q => Q(k, q, 7, 2, 2, '#5a3a20')); }), x + 8 + sh, y + 4.5, .5, { rot: sh * .03 }); if (sh && Math.random() < .2) PP.parts.push({ x: x + 8, y: r * T + 8, vx: PP.rnd(-10, 10), vy: 10, t: .5, c: '#c88a4a', g: 200, sz: 2 }); }
    else if (ch === '*') { const b = Math.sin(clock * 4 + c) * 2, q = Math.cos(clock * 2.4 + c); ART.glow(x + 8, y + 8 + b, 15, '#5ae8ff', .5); ART.put(art('pggem', 28, 32, k => { tri(k, [[8, 1], [20, 1], [27, 10], [14, 31], [1, 10]], K); tri(k, [[9, 3], [19, 3], [24, 10], [14, 28], [4, 10]], '#3ac0f0'); tri(k, [[9, 3], [14, 3], [10, 10], [4, 10]], '#e0fcff'); tri(k, [[14, 3], [19, 3], [18, 10], [10, 10]], '#9af0ff'); tri(k, [[10, 10], [18, 10], [14, 28]], '#6ad8ff'); tri(k, [[18, 10], [24, 10], [14, 28]], '#2a8ad0'); }), x + 8, y + 8 + b, .5, { sx: .75 + Math.abs(q) * .25 }); }
    else if (ch === 'K' || ch === 'k') { const f = ch === 'k'; if (f) ART.glow(x + 8, y + 2, 16, '#5aff8a', .4); PP.rect(x + 3, y - 7, 3, T + 7, K); PP.rect(x + 3.7, y - 6, 1.5, T + 6, '#e8c890'); el(g, x + 4.4, y - 8, 1.7, 1.7, '#ffd23f'); for (let k = 0; k < 13; k++) { const w = Math.sin(clock * 7 - k * .5) * k * .09; PP.rect(x + 6 + k, y - 6 + w, 1.4, 10.4 - k * .3, K); PP.rect(x + 6 + k, y - 5.2 + w, 1.4, 8.8 - k * .3, f ? '#4ac85a' : '#c4ccdc'); } }
    else if (ch === 'F') { ART.glow(x + 8, y - 10, 34, '#ffe88a', .5); PP.rect(x + 6, y - 24, 4, 41, K); PP.rect(x + 7, y - 23, 2, 40, '#f4f6ff'); el(g, x + 8, y - 26, 3.2, 3.2, K); el(g, x + 8, y - 26, 2.3, 2.3, '#ffd23f'); for (let k = 0; k < 24; k++) { const w = Math.sin(clock * 6 - k * .4) * (.4 + k * .07); PP.rect(x + 10 + k, y - 23 + w, 1.4, 16, K); PP.rect(x + 10 + k, y - 22 + w, 1.4, 14, k > 22 ? K : k % 8 < 4 ? '#f0403a' : '#ffffff'); } } }
  movers.forEach(o => { const y = o.y - cam, m = o.x + o.w / 2; for (const X of [o.x + 6, o.x + o.w - 6]) { const h = 4 + Math.random() * 3; tri(g, [[X - 2.4, y + 8], [X + 2.4, y + 8], [X, y + 9 + h]], '#ff8a2a'); tri(g, [[X - 1.2, y + 8], [X + 1.2, y + 8], [X, y + 8 + h * .6]], '#fff0a0'); } PP.rect(o.x, y, o.w, 9, K); PP.rect(o.x + .7, y + .7, o.w - 1.4, 7, '#8a96c4'); PP.rect(o.x + .7, y + .7, o.w - 1.4, 2, '#e4ecff'); PP.rect(o.x + .7, y + 6.4, o.w - 1.4, 1.4, '#5a6494'); for (let k = 5; k < o.w - 3; k += 9) PP.rect(o.x + k, y + 3.6, 2, 2, '#ffc22b'); tri(g, o.v > 0 ? [[m - 2, y + 2.6], [m + 3, y + 4.6], [m - 2, y + 6.6]] : [[m + 2, y + 2.6], [m - 3, y + 4.6], [m + 2, y + 6.6]], '#24305c'); });
  birds.forEach(b => ART.put(ART.fowl(n === 3 ? 2 : 1, ART.flap(clock * 9 + b.y)), b.x + 6, b.y - cam - 1, .5, { flip: b.v > 0 })); }
/* kid on a pogo stick at double size; q 0 up, 1 squashed */
const kidA = q => art('pgkid' + q, 48, 64, c => { const s = q ? 5 : 0; /* stick */ Q(c, 21, 30 + s, 7, 26 - s, K); Q(c, 23, 30 + s, 3, 24 - s, '#dce6ff'); for (let k = 0; k < (q ? 3 : 4); k++) { Q(c, 19, 44 + k * (q ? 3 : 4), 11, 3, K); Q(c, 20, 45 + k * (q ? 3 : 4), 9, 1, '#ffc22b'); } Q(c, 18, 57, 13, 7, K); Q(c, 20, 58, 9, 4, '#4a4a6a'); Q(c, 12, 40 + s, 25, 5, K); Q(c, 13, 41 + s, 23, 3, '#8a96c4');
  /* legs, body, arms */ [[19, 14], [29, 34]].forEach(([a, b]) => { line(c, a, 33 + s, b, 38 + s, K, 7); line(c, a, 33 + s, b, 38 + s, '#3a4a9a', 4); oe(c, b, 40 + s, 4, 2, '#ffffff'); }); oe(c, 24, 28 + s, 8, 8, '#3a8af0'); el(c, 21, 25 + s, 4, 4, '#8ac0ff'); Q(c, 17, 28 + s, 15, 3, '#ffffff'); line(c, 18, 25 + s, 15, 32 + s, K, 6); line(c, 18, 25 + s, 15, 32 + s, '#3a8af0', 4); line(c, 30, 25 + s, 33, 32 + s, K, 6); line(c, 30, 25 + s, 33, 32 + s, '#3a8af0', 4); Q(c, 11, 32 + s, 27, 4, K); Q(c, 12, 33 + s, 25, 2, '#f0403a'); oe(c, 15, 33 + s, 2, 2, '#ffd4a8'); oe(c, 33, 33 + s, 2, 2, '#ffd4a8');
  /* head and cap */ oe(c, 25, 14 + s, 10, 9, '#ffd4a8'); Q(c, 27, 13 + s, 2, 4, K); Q(c, 32, 13 + s, 2, 4, K); el(c, 30, 19 + s, 2, 1, '#c8483a'); el(c, 24, 18 + s, 2, 1, '#ff9a8a'); el(c, 24, 8 + s, 11, 6, K); el(c, 24, 7 + s, 10, 5, '#f0403a'); el(c, 21, 4 + s, 5, 2, '#ff9a8a'); Q(c, 14, 9 + s, 24, 4, K); Q(c, 27, 9 + s, 12, 3, '#b82a34'); Q(c, 15, 9 + s, 13, 2, '#f0403a'); oe(c, 24, 2 + s, 2, 1, '#ffd23f'); });
function drawMe() { if (me.dead && Math.floor(clock * 12) % 2) return; const x = me.x + 4, y = me.y - cam, q = me.sq > 0 ? 1 : 0, v = PP.clamp((me.vy || 0) / 900, -.18, .1); if ((me.vy || 0) < -280) { ART.glow(x, y + 6, 18, '#ffe88a', .5); if (Math.random() < .5) PP.parts.push({ x: x + PP.rnd(-4, 4), y: me.y + 14, vx: 0, vy: 20, t: .35, c: '#ffe88a', g: 0, sz: 1.5 }); } ART.put(kidA(q), x, y - 1.6, .5, { flip: me.face < 0, rot: (me.vx || 0) * .0018, sy: 1 - v * .5, sx: 1 + v * .4 }); if (perfT > 0) PP.text('PERFECT!', x, y - 28, { a: 'c', c: '#ffd23f', sh: K }); }
function render() {
  ART.pace(); if (state !== 'play') return menu();
  scene(cam); g.save(); PP.x.translate(0, 0); drawTiles(); drawMe(); g.save(); g.translate(0, -cam); PP.drawParts(); g.restore(); g.restore();
  ART.hud(12);
  PP.text((li + 1) + '. ' + theme.n, 3, 3, { c: '#ffd23f' });
  PP.text('GEMS ' + got + '/' + gems, 118, 3, { c: '#5af0ff' }); PP.text(t.toFixed(0), 190, 3, { c: '#fff' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#3a3a5a' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#3a3a5a' })) { state = 'levels'; return; }
  // height meter
  const hp = 1 - (me.y / (map.length * T)); PP.rect(W - 8, 20, 5, 122, K); PP.rect(W - 7, 21, 3, 120, '#4a5484'); PP.rect(W - 7, 21 + 120 * (1 - hp), 3, 120 * hp, '#ffc22b'); el(g, W - 5.6, 21 + 120 * (1 - hp), 3.4, 3.4, K); el(g, W - 5.6, 21 + 120 * (1 - hp), 2.4, 2.4, '#f0403a');
  if (msgT > 0) { ART.panel(30, 18, 260, 24); PP.text('HOLD JUMP FOR BIG BOUNCES', 160, 22, { a: 'c', c: K }); PP.text('TAP JUST BEFORE LANDING = PERFECT!', 160, 32, { a: 'c', c: '#c8501a' }); }
  PP.drawV();
  if (ended && endT > .6) {
    PP.rect(0, 0, W, H, 'rgba(20,20,60,.45)'); ART.panel(66, 32, 188, 108); PP.rect(68, 34, 184, 22, '#ffd23f');
    PP.text('SUMMIT!', 160, 38, { a: 'c', s: 2, c: K });
    const st = 1 + (got === gems ? 1 : 0) + (deaths === 0 ? 1 : 0); for (let i = 0; i < 3; i++) ART.star(134 + i * 26, 72, i < st, .95);
    PP.text('GEMS ' + got + '/' + gems + '   FALLS ' + deaths, 160, 89, { a: 'c', c: K }); PP.text('TIME ' + t.toFixed(1), 160, 100, { a: 'c', c: '#5a5a8a' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 115, 70, 18, { fill: '#8ae06a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 115, 70, 18, { fill: '#8ad4ff' })) load(li);
  }
}
function menu() {
  theme = THEMES[0]; scene(0);
  const by = 150 + Math.abs(Math.sin(clock * 4)) * -30; me = me || { x: 0, y: 0, sq: 0, face: 1 };
  const sv = { ...me }; Object.assign(me, { x: 56, y: by, sq: 0, face: 1, dead: 0 }); const sc = cam; cam = 0; drawMe(); cam = sc; Object.assign(me, sv);
  ART.put(slabA(0, 0, 1, 0), 52, 173, .5); ART.put(slabA(0, 1, 0, 1), 68, 173, .5);
  ART.title(['POGO PEAK'], 8, ['#ff8a6a'], clock, 3.6);
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 160, 42, { a: 'c', c: '#fff', sh: K });
  if (state === 'menu') { if (PP.button('PLAY', 120, 62, 80, 24, { fill: '#8ae06a', s: 1.5 }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  PP.rect(0, 56, W, 120, 'rgba(24,28,70,.88)'); PP.rect(0, 56, W, 1, '#8a9af0'); PP.rect(0, 175, W, 1, '#8a9af0');
  LV.forEach((l, i) => { const x = 22 + (i % 4) * 72, y = 62 + Math.floor(i / 4) * 56, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 60, 28, { fill: ['#a4ec8a', '#ffb88a', '#c8e4ff', '#b8a8ff'][Math.floor(i / 2)], disabled: !open, s: 1.5 }) && open) load(i);
    PP.text(THEMES[Math.floor(i / 2)].n, x + 30, y + 31, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' });
    for (let k = 0; k < 3; k++) ART.star(x + 17 + k * 13, y + 44, k < (S.stars[i] || 0), .45); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 156, w: 34, h: 34, label: '<' }, { k: 'VR', x: 42, y: 156, w: 34, h: 34, label: '>' }, { k: 'VJ', x: W - 46, y: 156, w: 42, h: 34, label: 'JUMP' }]);
PP.loop(update, render);

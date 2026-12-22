/* Pogo Peak - an original Pixel Pocket platformer */
const W = 320, H = 200, T = 16, COLS = 20;
PP.screen(W, H, '#7ac8f0');
const g = PP.x, K = '#1a1a2a';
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
function scene(camY) {
  const th = theme || THEMES[0], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (th.n === 'NIGHT PEAK') for (let i = 0; i < 40; i++) PP.rect((i * 71) % W, (i * 37 + camY * .05) % H, 1, 1, i % 3 ? '#fff' : '#ffd23f');
  else for (let i = 0; i < 4; i++) { const x = ((i * 97 + clock * 6) % (W + 60)) - 40, y = 20 + i * 30 - (camY * .1) % 40; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y, 30, 6); g.fillRect(x + 6, y - 4, 16, 4); }
  const py = 60 + (camY * .03) % 30; for (let i = 0; i < 5; i++) { const cx = i * 80 + 20, h = 60 + (i * 37) % 40; g.fillStyle = th.hill2; g.globalAlpha = .55; g.beginPath(); g.moveTo(cx - 70, H); g.lineTo(cx, py + 100 - h); g.lineTo(cx + 70, H); g.fill();
    g.globalAlpha = .8; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, py + 100 - h); g.lineTo(cx - 12, py + 100 - h + 17); g.lineTo(cx - 4, py + 100 - h + 13); g.lineTo(cx + 3, py + 100 - h + 18); g.lineTo(cx + 12, py + 100 - h + 17); g.fill(); g.globalAlpha = 1; }
  const off = (camY * .2) % 200; g.fillStyle = th.hill2; for (let x = 0; x < W; x += 4) { const h = 40 + Math.sin(x * .02 + 1) * 20 + Math.sin(x * .07) * 8; g.fillRect(x, H - h - 20 + (off > 100 ? 0 : 0), 4, h + 20); }
  g.fillStyle = th.hill; for (let x = 0; x < W; x += 4) { const h = 22 + Math.sin(x * .03 + 3) * 12 + Math.sin(x * .11) * 5; g.fillRect(x, H - h, 4, h); }
  g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, 0, W, H);
}
function drawTiles() {
  const th = theme, r0 = Math.floor(cam / T), r1 = Math.min(map.length - 1, Math.floor((cam + H) / T));
  for (let r = r0; r <= r1; r++) for (let c = 0; c < COLS; c++) {
    const ch = map[r][c], x = c * T, y = Math.round(r * T - cam);
    if (ch === '#') { PP.rect(x, y, T, T, th.rock); PP.rect(x + 2, y + 3, 5, 3, 'rgba(255,255,255,.12)'); PP.rect(x + 8, y + 10, 6, 3, 'rgba(0,0,0,.15)'); if (r === map.length - 1) PP.rect(x, y, T, 3, th.top); }
    else if (ch === '=' || ch === '^' || ch === 'S') { PP.rect(x, y, T, 8, th.dirt); PP.rect(x, y, T, 3, th.top); PP.rect(x + 3, y + 8, 2, 2, th.dirt); PP.rect(x + 11, y + 8, 2, 3, th.dirt); PP.rect(x, y + 7, T, 1, 'rgba(0,0,0,.25)');
      const hs = (c * 7 + r * 13) % 9; if (ch === '=' && hs < 3) { PP.rect(x + 2 + hs * 3, y - 2, 1, 2, th.top); PP.rect(x + 4 + hs * 3, y - 3, 1, 3, th.top); PP.rect(x + 6 + hs * 3, y - 2, 1, 2, th.top); }
      if (ch === '=' && hs === 5) { PP.rect(x + 9, y - 3, 1, 3, '#3a8a3a'); PP.rect(x + 8, y - 5, 3, 2, theme.n === 'NIGHT PEAK' ? '#5af0ff' : theme.n === 'CANYON' ? '#ff8a3a' : '#ff6a9a'); PP.rect(x + 9, y - 4, 1, 1, '#ffe066'); }
      if ((theme.n === 'GLACIER' || theme.n === 'NIGHT PEAK') && hs % 2) { PP.rect(x + 3 + hs, y + 8, 2, 3, '#e8f8ff'); PP.rect(x + 4 + hs, y + 11, 1, 2, '#e8f8ff'); }
      if (ch === '^') for (let k = 0; k < 4; k++) { g.fillStyle = '#d8d8e8'; g.beginPath(); g.moveTo(x + k * 4, y); g.lineTo(x + k * 4 + 2, y - 6); g.lineTo(x + k * 4 + 4, y); g.fill(); PP.rect(x + k * 4 + 2, y - 5, 1, 4, '#8a8a9a'); }
      if (ch === 'S') { PP.rect(x + 3, y - 5, 10, 2, '#e03030'); PP.rect(x + 4, y - 3, 8, 1, '#888'); PP.rect(x + 5, y - 2, 6, 1, '#aaa'); PP.rect(x + 4, y - 1, 8, 1, '#888'); } }
    else if (ch === 'C') { const cr = crumbles[r + ',' + c], sh = cr && cr.st === 'shake' ? Math.round(Math.sin(clock * 60)) : 0; PP.rect(x + sh, y, T, 6, '#b07a40'); PP.rect(x + sh, y, T, 2, '#d8a060'); PP.rect(x + 5 + sh, y + 1, 1, 5, '#6a4020'); PP.rect(x + 11 + sh, y + 2, 1, 4, '#6a4020'); PP.rect(x + sh, y + 5, T, 1, '#6a4020'); }
    else if (ch === '*') { const b = Math.sin(clock * 4 + c) * 2; g.fillStyle = '#1a6a8a'; g.beginPath(); g.moveTo(x + 8, y + 2 + b); g.lineTo(x + 14, y + 8 + b); g.lineTo(x + 8, y + 14 + b); g.lineTo(x + 2, y + 8 + b); g.fill(); g.fillStyle = '#5af0ff'; g.beginPath(); g.moveTo(x + 8, y + 4 + b); g.lineTo(x + 12, y + 8 + b); g.lineTo(x + 8, y + 12 + b); g.lineTo(x + 4, y + 8 + b); g.fill(); PP.rect(x + 6, y + 6 + b, 2, 2, '#fff'); }
    else if (ch === 'K' || ch === 'k') { PP.rect(x + 3, y, 2, T, '#5a4a3a'); const f = ch === 'k' ? '#5ad85a' : '#c8c8c8', wv = Math.round(Math.sin(clock * 6) * 1); PP.rect(x + 5, y + 1, 8, 5 + wv, f); PP.rect(x + 5, y + 1, 8, 1, '#fff'); }
    else if (ch === 'F') { PP.rect(x + 7, y - 16, 2, 32, '#e8e8e8'); PP.rect(x + 6, y - 18, 4, 3, '#ffd23f'); for (let k = 0; k < 14; k++) PP.rect(x + 9 + k, y - 14 + Math.round(Math.sin(clock * 6 + k * .5) * 1.5), 1, 10, k % 6 < 3 ? '#ff5a5a' : '#ffffff'); }
  }
  movers.forEach(o => { const y = Math.round(o.y - cam); PP.rect(o.x, y, o.w, 6, '#8a8aa8'); PP.rect(o.x, y, o.w, 2, '#c8c8e0'); for (let k = 4; k < o.w; k += 8) PP.rect(o.x + k, y + 2, 2, 2, '#5a5a7a'); PP.rect(o.x, y + 5, o.w, 1, '#3a3a5a'); });
  birds.forEach(b => { const x = Math.round(b.x), y = Math.round(b.y - cam), f = Math.floor(clock * 8) % 2, d = b.v > 0 ? 1 : -1, hx = d > 0 ? x + 9 : x - 1;
    PP.rect(x + 1, y - 2, 10, 5, '#2a2a3a'); PP.rect(x, y - 1, 12, 3, '#2a2a3a'); PP.rect(x + 2, y - 1, 8, 3, '#e8e8f0'); PP.rect(x + 2, y + 1, 8, 1, '#c8c8d8');
    PP.rect(hx, y - 4, 4, 4, '#2a2a3a'); PP.rect(hx + 1, y - 3, 2, 2, '#e8e8f0'); PP.rect(d > 0 ? hx + 2 : hx + 1, y - 3, 1, 1, K); PP.rect(d > 0 ? hx + 4 : hx - 2, y - 2, 2, 1, '#f0a030');
    PP.rect(d > 0 ? x - 2 : x + 12, y - 2, 2, 2, '#2a2a3a');
    if (f) { PP.rect(x + 3, y - 7, 5, 5, '#2a2a3a'); PP.rect(x + 4, y - 6, 3, 4, '#a8a8b8'); } else { PP.rect(x + 3, y + 2, 5, 4, '#2a2a3a'); PP.rect(x + 4, y + 2, 3, 3, '#a8a8b8'); } });
}
function drawMe() {
  if (me.dead && Math.floor(clock * 12) % 2) return;
  const x = Math.round(me.x), y = Math.round(me.y - cam), s = me.sq > 0 ? 2 : 0, f = me.face;
  // pogo stick
  PP.rect(x + 3, y + 6 + s, 2, 8 - s, '#9a9aaa'); PP.rect(x + 2, y + 12, 4, 2, '#3a3a4a'); PP.rect(x, y + 7 + s, 8, 1, '#5a5a6a');
  // kid
  PP.rect(x + 1, y + s, 6, 5, '#ffcf9a'); PP.rect(x + 1, y - 2 + s, 6, 3, '#e03030'); PP.rect(f > 0 ? x + 5 : x + 1, y - 1 + s, 3, 1, '#b02020');
  PP.rect(f > 0 ? x + 4 : x + 2, y + 2 + s, 1, 1, K); PP.rect(x + 1, y + 5 + s, 6, 3, '#3a7ae0'); PP.rect(x, y + 6 + s, 1, 2, '#ffcf9a'); PP.rect(x + 7, y + 6 + s, 1, 2, '#ffcf9a');
  PP.rect(x + 2, y + 8 + s, 1, 3 - s, '#2a3a6a'); PP.rect(x + 5, y + 8 + s, 1, 3 - s, '#2a3a6a');
  if (perfT > 0) PP.text('PERFECT!', x + 4, y - 12, { a: 'c', c: '#ffd23f', sh: K });
}
function render() {
  if (state !== 'play') return menu();
  scene(cam); g.save(); PP.x.translate(0, 0); drawTiles(); drawMe(); g.save(); g.translate(0, -cam); PP.drawParts(); g.restore(); g.restore();
  PP.rect(0, 0, W, 12, 'rgba(20,20,40,.75)');
  PP.text((li + 1) + '. ' + theme.n, 3, 3, { c: '#ffd23f' });
  PP.text('GEMS ' + got + '/' + gems, 118, 3, { c: '#5af0ff' }); PP.text(t.toFixed(0) + 'S', 190, 3, { c: '#fff' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#3a3a5a' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#3a3a5a' })) { state = 'levels'; return; }
  // height meter
  const hp = 1 - (me.y / (map.length * T)); PP.rect(W - 6, 20, 3, 120, 'rgba(0,0,0,.4)'); PP.rect(W - 6, 20 + 120 * (1 - hp), 3, 3, '#ffd23f');
  if (msgT > 0) { PP.box(30, 18, 260, 24, 'rgba(20,20,40,.9)', '#ffd23f'); PP.text('HOLD JUMP FOR BIG BOUNCES', 160, 22, { a: 'c', c: '#fff' }); PP.text('TAP JUST BEFORE LANDING = PERFECT!', 160, 32, { a: 'c', c: '#ffd23f' }); }
  PP.drawV();
  if (ended && endT > .6) {
    PP.box(70, 40, 180, 96, 'rgba(20,20,40,.95)', '#ffd23f');
    PP.text('SUMMIT!', 160, 50, { a: 'c', s: 2, c: '#fff', sh: '#a05a20' });
    const st = 1 + (got === gems ? 1 : 0) + (deaths === 0 ? 1 : 0); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 70, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#4a4a6a' });
    PP.text('GEMS ' + got + '/' + gems + '   FALLS ' + deaths, 160, 90, { a: 'c', c: '#c8d8ff' }); PP.text('TIME ' + t.toFixed(1) + 'S', 160, 100, { a: 'c', c: '#c8d8ff' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 112, 70, 18, { fill: '#3a9a4a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 112, 70, 18, { fill: '#4a5a7a' })) load(li);
  }
}
function menu() {
  theme = THEMES[0]; scene(0);
  const by = 150 + Math.abs(Math.sin(clock * 4)) * -30; me = me || { x: 0, y: 0, sq: 0, face: 1 };
  const sv = { ...me }; Object.assign(me, { x: 56, y: by, sq: 0, face: 1, dead: 0 }); const sc = cam; cam = 0; drawMe(); cam = sc; Object.assign(me, sv);
  PP.rect(40, 166, 40, 8, '#8a5a3a'); PP.rect(40, 166, 40, 3, '#7ad85a');
  PP.box(80, 10, 160, 38, 'rgba(20,20,40,.88)', '#ffd23f');
  PP.text('POGO PEAK', 160, 16, { a: 'c', s: 2, c: '#fff', sh: '#e03030' });
  const tot = S.stars.reduce((a, b) => a + (b || 0), 0); PP.text('★ ' + tot + '/' + LV.length * 3, 160, 35, { a: 'c', c: '#ffd23f' });
  if (state === 'menu') { if (PP.button('PLAY', 124, 62, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  g.fillStyle = 'rgba(20,20,40,.9)'; g.fillRect(0, 56, W, 120);
  LV.forEach((l, i) => { const x = 22 + (i % 4) * 72, y = 62 + Math.floor(i / 4) * 56, open = i === 0 || S.stars[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 60, 28, { fill: open ? (S.stars[i] ? '#3a8a5a' : '#2a6aa8') : '#3a4a5a', disabled: !open }) && open) load(i);
    PP.text(THEMES[Math.floor(i / 2)].n, x + 30, y + 31, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' });
    for (let k = 0; k < 3; k++) PP.text('★', x + 18 + k * 12, y + 41, { a: 'c', c: k < (S.stars[i] || 0) ? '#ffd23f' : '#3a4a5a' }); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 156, w: 34, h: 34, label: '<' }, { k: 'VR', x: 42, y: 156, w: 34, h: 34, label: '>' }, { k: 'VJ', x: W - 46, y: 156, w: 42, h: 34, label: 'JUMP' }]);
PP.loop(update, render);

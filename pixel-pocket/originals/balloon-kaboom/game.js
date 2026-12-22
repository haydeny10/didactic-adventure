/* Balloon Kaboom - an original Pixel Pocket game */
const W = 240, H = 280, K = '#1a1a2a', R = 11.4, D = R * 2, RH = 20, COLS = 10, ROWS = 8, BY = 34, DX = 120, DY = 240, NL = 36;
PP.screen(W, H, '#1c2440'); PP.wide = 'free';
const g = PP.x;
/* base, light, dark, name, symbol */
const COL = [['#3fc65a', '#a8f59a', '#1f8a42', 'GREEN'], ['#3f8cf0', '#a8d8ff', '#2458b8', 'BLUE'], ['#ff74b4', '#ffd0e8', '#cc3f86', 'PINK'], ['#ffd83a', '#fff6b0', '#d09a14', 'YELLOW'], ['#ff8a2a', '#ffcf8a', '#c4530e', 'ORANGE'], ['#9a5af0', '#d8b8ff', '#6430b4', 'PURPLE'], ['#f4f4fa', '#ffffff', '#a4a8c4', 'WHITE']];
const BOMB = -1, RAIN = -2;
const WORLDS = [{ n: 'FUNFAIR', song: PP.genSong('kaboom-fair-3', false) }, { n: 'SEASIDE', song: PP.genSong('kaboom-sea-1', false) }, { n: 'STARLIGHT', song: PP.genSong('kaboom-star-2', false) }];
const MUS_M = PP.genSong('balloon-kaboom', false);
let S = PP.load('balloon-kaboom', { open: 1, stars: {}, rush: 0, sym: 0 });
const save = () => PP.save('balloon-kaboom', S);
let state = 'menu', page = 0, L = 1, wi = 0, rush = false, clock = 0, bs = [], cur = 0, nxt = 1, ang = 0, dart = null, junk = [], hearts = 3, score = 0, shown = 0, streak = 0, best = 0, T = 0, won = null, lost = null, grab = null, bird = null, flash = 0, banner = 0, msg = '', msgT = 0, throwT = 0, sway = 0, ox = 0, recol = 0, board = 0, total = 0, bomT = 0;
/* ---------- board ---------- */
const ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)];
const SHAPES = [
  () => true,                                                                      // wall to wall
  (x, y) => Math.abs(x) + Math.abs(y) < 1.12,                                       // diamond
  (x, y) => { const v = -y * 1.15 + .12, u = x * 1.15; return Math.pow(u * u + v * v - .62, 3) - u * u * v * v * v < .02; }, // heart
  (x, y) => { const d = Math.hypot(x, y); return d < 1.08 && d > .38; },            // ring
  (x, y) => Math.abs(x) < 1.08 - (y + 1) * .42,                                    // cone
  (x, y) => Math.abs(x) > .16,                                                     // two towers
  (x, y) => Math.abs(x) < .3 + Math.abs(y) * .85,                                  // hourglass
  (x, y) => Math.abs(x) < .42 || Math.abs(y) < .36,                                // plus
  (x, y) => Math.abs(y - Math.abs(x) * .9 + .45) < .62                             // big V
];
const near = (a, b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) < D * 1.08;
function comps(list, same) { const seen = new Set(), out = []; for (const b of list) { if (seen.has(b)) continue; const c = [b]; seen.add(b); for (let i = 0; i < c.length; i++) for (const n of c[i].nb) if (!seen.has(n) && list.includes(n) && same(c[i], n)) { seen.add(n); c.push(n); } out.push(c); } return out; }
/* Cut the board into touching bunches of 3 or more, then colour them so no two neighbours match. Every balloon can always be popped as part of a bunch. */
function makeBoard(o) {
  for (let tries = 0; tries < 60; tries++) {
    let all = [];
    for (let r = 0; r < o.rows; r++) for (let c = 0; c < COLS; c++) { const x = R + c * D + (r % 2) * R + .3, y = BY + r * RH; if (SHAPES[o.shape]((x - W / 2) / (W / 2), (r - (o.rows - 1) / 2) / (o.rows / 2))) all.push({ x, y, r, c: null, ph: Math.random() * 6.28, nb: [] }); }
    for (const b of all) b.nb = all.filter(n => near(b, n));
    for (let i = 0; i < o.bombs; i++) { const c = all.filter(b => b.c === null && b.nb.length >= 4 && b.r > 0 && b.r < o.rows - 1 && !b.nb.some(n => n.c === BOMB)); if (c.length) pick(c).c = BOMB; }
    let free = all.filter(b => b.c === null); const bad = comps(free, () => true).filter(c => c.length < 3).flat(); all = all.filter(b => !bad.includes(b)); for (const b of all) b.nb = b.nb.filter(n => all.includes(n));
    free = all.filter(b => b.c === null); let groups = []; const left = new Set(free);
    while (left.size) { const arr = [...left], s = arr.reduce((a, b) => { const k = b.nb.filter(n => left.has(n)).length + Math.random() * 2; return k < a[0] ? [k, b] : a; }, [99, null])[1], n = 3 + ri(o.size - 2), gr = [s]; left.delete(s);
      while (gr.length < n) { const c = [...new Set(gr.flatMap(b => b.nb))].filter(b => left.has(b)); if (!c.length) break; const q = pick(c); gr.push(q); left.delete(q); } groups.push(gr); }
    for (let i = 0; i < groups.length; i++) if (groups[i].length < 3) { const t = groups.findIndex((h, j) => j !== i && h.some(b => b.nb.some(n => groups[i].includes(n)))); if (t >= 0) { groups[t].push(...groups[i]); groups.splice(i, 1); i = -1; } }
    const gid = new Map(); groups.forEach((h, i) => h.forEach(b => gid.set(b, i)));
    const adj = groups.map((h, i) => [...new Set(h.flatMap(b => b.nb.map(n => gid.get(n))).filter(j => j !== undefined && j !== i))]);
    const col = groups.map(() => -9), use = Array(o.cols).fill(0); let ok = true;
    for (const i of groups.map((_, i) => i).sort((a, b) => adj[b].length - adj[a].length)) { const c = [...Array(o.cols).keys()].filter(k => !adj[i].some(j => col[j] === k)); if (!c.length) { ok = false; break; } const m = Math.min(...c.map(k => use[k])); col[i] = pick(c.filter(k => use[k] <= m + 1)); use[col[i]]++; }
    if (!ok || use.some(u => !u)) continue;
    groups.forEach((h, i) => h.forEach(b => b.c = col[i]));
    if (comps(all.filter(b => b.c >= 0), (a, b) => a.c === b.c).some(c => c.length < 3)) continue;
    all.forEach(b => { b.on = true; b.pop = 0; b.in = b.r * .05 + Math.random() * .15; }); return all;
  }
  return makeBoard({ ...o, bombs: 0, shape: 0 });
}
function levelOpts(n) {
  const w = Math.floor((n - 1) / 12), i = (n - 1) % 12;
  const shape = n < 4 ? 0 : [0, 1, 2, 3, 4, 5, 6, 7, 8][(n * 5 + w) % 9];
  return { rows: n === 1 ? 5 : n === 2 ? 6 : n < 6 ? 7 : 8, cols: n < 9 ? 5 : n < 21 ? 6 : 7, shape, size: n < 4 ? 8 : n < 13 ? 7 : n < 25 ? 6 : 5, bombs: n < 4 ? 0 : 1 + (n % 3 === 0 ? 1 : 0) + (w > 1 ? 1 : 0), sway: w > 0 && i % 2 === 1 ? 7 + w * 3 : 0, bird: n > 5 && i % 3 === 2, aim: [400, 170, 105][w] };
}
let O = levelOpts(1);
function load(n) { L = n; rush = false; wi = Math.floor((n - 1) / 12); O = levelOpts(n); begin(); hearts = 3; score = shown = 0; streak = best = 0; banner = 1.6; msg = n === 1 ? 'HIT BALLOONS THAT MATCH YOUR DART' : n === 2 ? 'BOUNCE DARTS OFF THE SIDE WALLS' : n === 3 ? 'TAP NEXT TO SWAP DARTS' : n === 4 ? 'ANY DART SETS OFF A KABOOM BALLOON' : n === 6 ? 'WATCH OUT FOR THE CHEEKY GULL' : n === 14 ? 'THE BALLOONS ARE SWAYING NOW' : ''; msgT = msg ? 6 : 0; }
function startRush() { rush = true; clock = 90; board = 0; score = shown = 0; streak = best = 0; hearts = 3; rushBoard(); banner = 1.6; msg = 'CLEAR BOARDS FOR MORE TIME'; msgT = 4; }
function rushBoard() { wi = board % 3; const n = Math.min(30, 3 + board * 3); O = { ...levelOpts(n), rows: Math.min(8, 5 + board), sway: 0, bird: board % 3 === 2, aim: 300 }; board++; begin(); }
function begin() { bs = makeBoard(O); total = bs.length; ang = 0; dart = null; junk = []; won = lost = null; bird = O.bird ? { x: -20, v: 38, y: 206, t: 0, hit: 0 } : null; ox = 0; sway = O.sway; grab = null; PP.parts.length = 0; state = 'play'; T = 0; throwT = 0; cur = choose(-9); nxt = choose(cur); back(wi); }
/* ---------- aiming ---------- */
const alive = () => bs.filter(b => b.on);
function step1(p) { p.x += p.vx * 2; p.y += p.vy * 2; if (p.x < 4) { p.x = 8 - p.x; p.vx = -p.vx; p.b++; } else if (p.x > W - 4) { p.x = 2 * (W - 4) - p.x; p.vx = -p.vx; p.b++; } }
function touchAt(x, y, l) { for (const b of l) { const dx = b.x + ox - x, dy = b.y - y; if (dx * dx + dy * dy < R * R) return b; } return null; }
function cast(a, l = alive(), path) { const p = { x: DX, y: DY - 8, vx: Math.sin(a), vy: -Math.cos(a), b: 0 }; for (let i = 0; i < 420 && p.y > 20; i++) { step1(p); if (path && i % 4 === 0) path.push([p.x, p.y]); const h = touchAt(p.x, p.y, l); if (h) { if (path) path.push([p.x, p.y]); return h; } } return null; }
const LIM = 1.36;
function reach() { const l = alive(), n = {}; for (let a = -LIM; a <= LIM; a += .026) { const h = cast(a, l); if (h) n[h.c] = (n[h.c] || 0) + 1; } return n; }
/* the next dart always matches a bunch you can really reach */
function choose(not) { const n = reach(); let c = Object.keys(n).map(Number).filter(k => k >= 0), e = c.filter(k => n[k] >= 3); if (e.length) c = e; const d = c.filter(k => k !== not); if (d.length) c = d; return c.length ? pick(c) : ri(O.cols); }
function recheck() { const n = reach(), any = Object.keys(n).some(k => k >= 0); if (!any) return; const good = Object.keys(n).some(k => k >= 0 && n[k] >= 3), bad = c => c !== RAIN && (n[c] || 0) < (good ? 3 : 1); if (bad(cur)) { cur = choose(nxt); recol = .4; } if (bad(nxt)) nxt = choose(cur); }
/* ---------- popping ---------- */
function bunch(b) { const q = [[b, 0]], seen = new Set([b]); for (let i = 0; i < q.length; i++) for (const n of q[i][0].nb) if (n.on && n.c === b.c && !seen.has(n)) { seen.add(n); q.push([n, q[i][1] + 1]); } return q; }
let popN = 0;
function popAll(q, d0 = 0) { q.sort((a, b) => a[1] - b[1]).forEach(([b, d], i) => { if (!b.on) return; b.on = false; b.pop = d0 + .001 + d * .05 + i * .012; b.k = popN++; }); }
function gain(n, x, y) { const m = 1 + Math.min(10, Math.max(0, streak - 1)) * .1, s = Math.round(n * (8 + n * 2) * m / 5) * 5; score += s; best = Math.max(best, n); PP.floatText('+' + s, x, Math.max(40, y - 6), '#fff'); }
function kaboom(b) { const wave = [[b, 0]], hit = new Map([[b, 0]]); for (let i = 0; i < wave.length; i++) { const [c, d] = wave[i]; if (c.c === BOMB) for (const n of c.nb) { if (!n.on || hit.has(n)) continue; if (n.c === BOMB) { hit.set(n, d + 2); wave.push([n, d + 2]); } else for (const [m, e] of bunch(n)) if (!hit.has(m)) { hit.set(m, d + 1 + e); wave.push([m, d + 1 + e]); } } }
  popAll([...hit.entries()]); flash = .25; bomT = .9; PP.shake(9); PP.sfx('boom'); PP.burst(b.x + ox, b.y, 34, ['#fff', '#ffd23f', '#ff8a2a', '#ff5a5a'], 130, .8, 40); return hit.size; }
function strike(b) {
  const x = b.x + ox, y = b.y; popN = 0;
  if (b.c === BOMB) { streak++; const n = kaboom(b); gain(n, x, y); after(); return true; }
  if (dart.c === RAIN || dart.c === b.c) { const q = bunch(b); streak++; popAll(q); gain(q.length, x, y); if (q.length >= 7) { PP.shake(4); msg = q.length >= 10 ? 'GIANT BUNCH!' : 'BIG BUNCH!'; msgT = 1; } after(); return true; }
  miss('BOING!', x, y); b.wob = .5; return false;
}
function after() { if (streak > 0 && streak % 6 === 0 && alive().length) { cur = RAIN; PP.sfx('power'); msg = 'RAINBOW DART!'; msgT = 1.4; } if (!alive().length) { if (rush) { clock += 12; PP.floatText('+12 SECONDS', W / 2, 130, '#a8f59a'); } won = { t: 0, st: hearts >= 3 ? 3 : hearts }; if (!rush) { score += hearts * 250; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, won.st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); } } }
function miss(t, x, y) { streak = 0; PP.tone({ f: 300, e: 120, d: .18, w: 'square', v: .1 }); PP.shake(2); PP.floatText(t, PP.clamp(x, 34, W - 34), y, '#ff8a8a'); if (rush) { clock -= 4; PP.floatText('-4', 214, 236, '#ff8a8a'); } else if (--hearts <= 0) { lost = { t: 0 }; PP.sfx('lose'); } }
function toss() { if (dart || won || lost || throwT > 0) return; dart = { x: DX, y: DY - 8, vx: Math.sin(ang), vy: -Math.cos(ang), b: 0, c: cur, tr: [] }; cur = nxt; nxt = choose(cur); throwT = .16; PP.tone({ f: 500, e: 1100, d: .09, w: 'triangle', v: .13 }); PP.tone({ n: 1, f: 3000, d: .06, v: .05 }); }
function swap() { if (won || lost) return; const c = cur; cur = nxt; nxt = c; recol = .25; PP.sfx('tick'); }
/* ---------- update ---------- */
function update(dt) {
  PP.playSong(state === 'play' ? WORLDS[wi].song : MUS_M); T += dt; flash = Math.max(0, flash - dt); bomT = Math.max(0, bomT - dt);
  if (state === 'menu') { if (PP.tapped(60, 164, 120, 24) || PP.hit('Enter', ' ')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 12); } else if (PP.tapped(60, 194, 120, 24)) { PP.sfx('click'); startRush(); } else if (PP.tapped(60, 224, 120, 18)) { PP.sfx('tick'); S.sym = S.sym ? 0 : 1; save(); } return; }
  if (state === 'levels') { for (let i = 0; i < 12; i++) { const n = page * 12 + i + 1; if (PP.tapped(18 + (i % 3) * 70, 44 + Math.floor(i / 3) * 46, 64, 40) && n <= S.open) { PP.sfx('click'); load(n); return; } } if (PP.tapped(18, 242, 46, 22) && page > 0) { page--; PP.sfx('tick'); } if (PP.tapped(176, 242, 46, 22) && page < 2) { page++; PP.sfx('tick'); } if (PP.tapped(80, 242, 80, 22) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (state === 'rushEnd') { won.t += dt; if (won.t > .8) { if (PP.tapped(30, 200, 84, 24) || PP.hit('Enter', ' ')) { PP.sfx('click'); startRush(); } else if (PP.tapped(126, 200, 84, 24) || PP.hit('Escape')) { PP.sfx('click'); state = 'menu'; } } return; }
  /* play */
  shown += (score - shown) * Math.min(1, dt * 9); if (score - shown < 1) shown = score; msgT = Math.max(0, msgT - dt); banner = Math.max(0, banner - dt); recol = Math.max(0, recol - dt); throwT = Math.max(0, throwT - dt);
  ox = sway ? Math.sin(T * .9) * sway : 0;
  for (const b of bs) { if (b.in > 0) b.in -= dt; if (b.wob > 0) b.wob -= dt; if (b.pop > 0) { b.pop -= dt; if (b.pop <= 0) { b.pop = 0; b.gone = true; const c = b.c === BOMB ? ['#fff', '#ffd23f'] : [COL[b.c][0], COL[b.c][1], COL[b.c][2]]; PP.burst(b.x + ox, b.y, 9, c, 75, .55, 170); b.ring = .22; const s = [0, 2, 4, 7, 9][b.k % 5] + 12 * Math.min(2, Math.floor(b.k / 5)); PP.tone({ f: 420 * Math.pow(2, s / 12), e: 700 * Math.pow(2, s / 12), d: .06, w: 'square', v: .07 }); PP.tone({ n: 1, f: 2600, d: .035, v: .11 }); } } if (b.ring > 0) b.ring -= dt; }
  bs = bs.filter(b => !b.gone || b.ring > 0);
  for (const j of junk) { j.x += j.vx * dt; j.y += j.vy * dt; j.vy += 420 * dt; j.a += j.va * dt; } junk = junk.filter(j => j.y < H + 20);
  if (bird) { bird.t += dt; bird.x += bird.v * dt * (bird.hit > 0 ? 3 : 1); bird.hit = Math.max(0, bird.hit - dt); if (bird.x > W + 40 || bird.x < -40) { bird.v = -bird.v; bird.x = PP.clamp(bird.x, -39, W + 39); bird.y = 200 + ri(14); bird.c = undefined; bird.hit = 0; } }
  if (dart) for (let k = Math.max(1, Math.round(430 * dt / 2)); k > 0 && dart; k--) {
    const b0 = dart.b; step1(dart); if (dart.b !== b0) { PP.tone({ f: 800, d: .03, w: 'square', v: .06 }); PP.burst(dart.x, dart.y, 3, ['#fff', '#ddd'], 30, .25, 0); } if (k % 3 === 0) { dart.tr.push([dart.x, dart.y]); if (dart.tr.length > 9) dart.tr.shift(); }
    if (bird && bird.c === undefined && Math.abs(dart.x - bird.x) < 9 && Math.abs(dart.y - bird.y) < 6) { bird.c = dart.c; bird.hit = 9; PP.floatText('YOINK!', PP.clamp(bird.x, 30, W - 30), bird.y - 10, '#fff'); PP.tone({ f: 900, e: 500, d: .16, w: 'sawtooth', v: .08 }); streak = 0; dart = null; break; }
    const h = touchAt(dart.x, dart.y, alive()); if (h) { const d = dart; if (!strike(h)) junk.push({ x: d.x, y: d.y, vx: -d.vx * 60 + (Math.random() - .5) * 40, vy: 30, a: Math.atan2(d.vx, -d.vy), va: 9, c: d.c }); dart = null; break; }
    if (dart.y < 20) { miss('WHOOSH!', dart.x, 40); dart = null; }
  }
  if (dart) flew = true; else if (flew) { flew = false; if (!won && !lost) recheck(); } else if (sway && !grab && !won && !lost && (chkT -= dt) < 0) { chkT = 1.5; recheck(); }
  if (rush && !won) { clock -= dt; if (clock <= 0) { clock = 0; const nb = score > S.rush; if (nb) { S.rush = score; save(); } won = { t: 0, nb }; state = 'rushEnd'; PP.sfx('win'); return; } }
  if (won) { won.t += dt; if (won.t < 1.4 && Math.random() < dt * 14) PP.burst(ri(W), 40 + ri(120), 10, COL.map(c => c[0]), 80, .9, 90); if (won.p === undefined && won.t > .7) { won.p = 1; PP.sfx('win'); }
    if (rush) { if (won.t > 1.1) rushBoard(); return; }
    if (won.t > 1.3) { if (PP.tapped(30, 200, 84, 24) || PP.hit('Enter', ' ')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(126, 200, 84, 24)) { PP.sfx('click'); load(L); } else if (PP.tapped(78, 230, 84, 18) || PP.hit('Escape')) { PP.sfx('click'); page = wi; state = 'levels'; } } return; }
  if (lost) { lost.t += dt; if (lost.t > 1) { if (PP.tapped(30, 200, 84, 24) || PP.hit('Enter', ' ')) { PP.sfx('click'); load(L); } else if (PP.tapped(126, 200, 84, 24) || PP.hit('Escape')) { PP.sfx('click'); page = wi; state = 'levels'; } } return; }
  if (PP.tapped(196, 1, 43, 16) || PP.hit('Escape')) { PP.sfx('click'); if (rush) state = 'menu'; else { page = wi; state = 'levels'; } return; }
  /* aim: point at a balloon and let go. Below the dart, slide left and right to turn it instead */
  const p = PP.ptr;
  if (p.hit) { if (PP.tapped(6, 240, 66, 40)) { swap(); grab = null; } else if (p.y > 18 || p.out) grab = { x: p.x, a: ang, rel: p.y > DY - 14 }; }
  if (grab && p.down) ang = grab.rel ? grab.a + (p.x - grab.x) * .011 : p.y < DY - 14 ? Math.atan2(p.x - DX, DY - 8 - p.y) : ang;
  else if (!PP.isTouch && p.y > 18 && p.y < DY - 14 && !p.down && (p.x !== lastX || p.y !== lastY)) ang = Math.atan2(p.x - DX, DY - 8 - p.y);
  lastX = p.x; lastY = p.y;
  if (p.up && grab) { grab = null; toss(); }
  if (PP.left()) ang -= dt * 1.1; if (PP.right()) ang += dt * 1.1; if (PP.hit(' ', 'Enter')) toss(); if (PP.hit('ArrowUp', 'ArrowDown', 'x', 'w', 's')) swap();
  ang = PP.clamp(ang, -LIM, LIM);
}
let lastX = 0, lastY = 0, flew = false, chkT = 1.5;
/* ---------- sprites ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { a = hex(a); b = hex(b); return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)) + ')'; };
const SYM = ['0010001110111110111000100', '0111010001100011000101110', '0101011111111110111000100', '0010001110111110101010001', '1000101010001000101010001', '0010001110001000111000100', '1111110001100011000111111'];
const spr = {};
function balloon(c) { const id = c + '' + S.sym; if (spr[id]) return spr[id]; const cv = document.createElement('canvas'); cv.width = 25; cv.height = 28; const x = cv.getContext('2d'), C = c === BOMB ? ['#3a3a4e', '#8a8aa8', '#1e1e2c'] : COL[c], px = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  for (let j = 0; j < 25; j++) for (let i = 0; i < 25; i++) { const u = (i - 12) / 11.6, v = (j - 11.5) / (j > 11 ? 12.4 : 11.6), d = u * u + v * v; if (d > 1) continue; const l = (u + .4) ** 2 + (v + .45) ** 2, dith = (i + j) % 2 * .1; let f = C[0]; if (d > .86) f = mix(C[2], '#1a1a2a', .35); else if (l > 1.45 - dith) f = C[2]; else if (l > .95 - dith) f = mix(C[0], C[2], .4); else if (l < .3 + dith) f = mix(C[0], C[1], .5); px(i, j, 1, 1, f); }
  px(6, 5, 4, 2, '#fff'); px(5, 7, 2, 3, '#fff'); px(9, 4, 2, 1, C[1]); px(17, 17, 2, 2, mix(C[2], C[1], .35)); px(11, 24, 3, 1, C[2]); px(10, 25, 5, 2, C[2]); px(12, 25, 1, 1, C[1]);
  if (c === BOMB) { const s = '00010000001100000111110011111110011111000110110010000010'; for (let i = 0; i < 56; i++) if (s[i] === '1') px(9 + i % 8, 9 + Math.floor(i / 8), 1, 1, '#ffd23f'); }
  else if (S.sym) for (let i = 0; i < 25; i++) if (SYM[c][i] === '1') px(8 + i % 5 * 2, 8 + Math.floor(i / 5) * 2, 2, 2, c === 3 || c === 6 ? 'rgba(60,50,90,.65)' : 'rgba(20,20,50,.5)');
  return spr[id] = cv; }
const dspr = {};
function dartImg(c) { if (dspr[c]) return dspr[c]; const cv = document.createElement('canvas'); cv.width = 13; cv.height = 32; const x = cv.getContext('2d'), px = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); }; const C = c === RAIN ? ['#ff5a7a', '#ffd83a', '#3f8cf0'] : COL[c];
  px(6, 0, 1, 8, '#e8ecf4'); px(5, 7, 3, 1, K); px(4, 8, 5, 9, K); px(5, 8, 3, 8, C[0]); px(5, 8, 1, 8, C[1]); px(5, 10, 3, 1, C[2]); px(5, 13, 3, 1, C[2]); px(6, 17, 1, 4, '#8a90a4');
  for (let i = 0; i < 5; i++) { const w = Math.min(i + 2, 6); px(6 - w, 20 + i, w * 2 + 1, 1, K); } px(0, 24, 13, 6, K); px(0, 30, 4, 1, K); px(9, 30, 4, 1, K); for (let i = 0; i < 9; i++) { const w = Math.min(i + 1, 5); px(6 - w, 21 + i, w, 1, c === RAIN ? ['#ff5a7a', '#ff8a2a', '#ffd83a'][Math.floor(i / 3)] : C[0]); px(7, 21 + i, w, 1, c === RAIN ? ['#3fc65a', '#3f8cf0', '#9a5af0'][Math.floor(i / 3)] : C[2]); } px(6, 20, 1, 10, C[1]); return dspr[c] = cv; }
function dartAt(x, y, a, c, s = 1) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.imageSmoothingEnabled = false; g.drawImage(dartImg(c), -6.5 * s, 0, 13 * s, 32 * s); g.restore(); }
/* ---------- scenery ---------- */
const bk = {}; let bkc = null;
function back(w) { if (bk[w]) return bkc = bk[w]; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), px = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), Math.round(c), Math.round(d)); }; let sd = 7 + w * 31; const rr = n => { sd = (sd * 16807) % 2147483647; return sd % n; };
  const sky = [['#6fc6f4', '#8fd6f8', '#b4e6fa', '#d8f2fa'], ['#e8708a', '#f4947e', '#fcbc80', '#ffe0a0'], ['#141a3e', '#1e2654', '#2c346c', '#3e4484']][w];
  for (let y = 0; y < H; y++) { const f = y / 215 * 3, i = Math.min(2, Math.floor(f)), k = f - i; for (let q = 0; q < W; q += 2) px(q, y, 2, 1, sky[Math.min(3, i + (k > ((q / 2 + y) % 2 ? .35 : .7) ? 1 : 0))]); }
  const cloud = (a, b, s, f) => { px(a, b, 26 * s, 5 * s, f); px(a + 4 * s, b - 4 * s, 10 * s, 5 * s, f); px(a + 12 * s, b - 6 * s, 9 * s, 7 * s, f); px(a - 3 * s, b + 2 * s, 32 * s, 3 * s, f); };
  if (w === 0) { cloud(16, 60, 1, '#fff'); cloud(170, 46, 1.4, '#fff'); cloud(96, 110, 1, '#f4fbff'); cloud(196, 140, 1, '#f4fbff'); cloud(8, 150, 1.3, '#f4fbff');
    x.strokeStyle = '#e8f4ff'; for (const [r, c] of [[36, '#d86a8a'], [30, '#fff']]) { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.arc(188, 184, r, 0, 7); x.stroke(); } x.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.strokeStyle = '#ffffffcc'; x.beginPath(); x.moveTo(188, 184); x.lineTo(188 + Math.cos(a) * 36, 184 + Math.sin(a) * 36); x.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; px(184 + Math.cos(a) * 36, 182 + Math.sin(a) * 36, 8, 6, COL[i % 5][0]); px(184 + Math.cos(a) * 36, 182 + Math.sin(a) * 36, 8, 2, COL[i % 5][1]); }
    px(170, 218, 4, 10, '#c0c8d8'); x.strokeStyle = '#c0c8d8'; x.lineWidth = 3; x.beginPath(); x.moveTo(188, 184); x.lineTo(172, 228); x.moveTo(188, 184); x.lineTo(204, 228); x.stroke();
    for (const [a, c, h] of [[26, '#e04a5a', 40], [74, '#3f8cf0', 30], [120, '#ff8a2a', 26]]) { for (let j = 0; j < h; j++) { const ww = 4 + j * .8; for (let k = 0; k < 6; k++) px(a - ww + k * ww / 3, 218 - h + j, Math.ceil(ww / 3), 1, k % 2 ? '#fff' : c); } px(a - 1, 210 - h, 1, 9, K); px(a, 210 - h, 6, 4, '#ffd83a'); }
    px(0, 218, W, 62, '#6ac05a'); for (let i = 0; i < 90; i++) px(rr(W), 219 + rr(16), 2, 1, i % 3 ? '#58ac4a' : '#8ad878'); }
  if (w === 1) { x.fillStyle = '#fff2c0'; x.beginPath(); x.arc(120, 184, 26, 0, 7); x.fill(); x.fillStyle = '#ffffff33'; x.beginPath(); x.arc(120, 184, 36, 0, 7); x.fill(); cloud(20, 70, 1, '#ffd0b8'); cloud(160, 52, 1.5, '#ffd8c0'); cloud(186, 126, 1, '#ffe4c4'); cloud(4, 134, 1.3, '#ffe4c4');
    px(0, 184, W, 40, '#3f7ab8'); for (let i = 0; i < 80; i++) px(rr(W), 186 + rr(36), 4 + rr(8), 1, i % 3 ? '#5a98d0' : '#8ac0e8'); for (let j = 0; j < 34; j += 2) px(120 - 18 + j / 3 + rr(5), 186 + j, 34 - j * .6, 1, '#ffe8a8');
    px(0, 188, 74, 4, '#7a4a34'); px(0, 186, 74, 2, '#a86a48'); for (let i = 6; i < 74; i += 14) px(i, 192, 3, 26, '#5a3426'); px(14, 164, 34, 22, '#f4e4c8'); for (let i = 0; i < 6; i++) px(12 + i * 6.4, 158, 6, 8, i % 2 ? '#fff' : '#e04a5a'); px(26, 172, 10, 14, '#7a4a34'); px(56, 174, 1, 12, K); px(52, 170, 9, 5, '#ffd83a');
    px(206, 160, 12, 26, '#fff'); px(206, 166, 12, 5, '#e04a5a'); px(206, 176, 12, 5, '#e04a5a'); px(208, 152, 8, 8, '#ffe07a'); px(207, 149, 10, 3, '#e04a5a'); px(194, 184, 46, 6, '#6a5a6a');
    px(0, 222, W, 58, '#f0cf90'); for (let i = 0; i < 90; i++) px(rr(W), 224 + rr(20), 2, 1, i % 3 ? '#dab872' : '#fff0c0'); px(0, 221, W, 2, '#fff4dc'); }
  if (w === 2) { for (let i = 0; i < 90; i++) px(rr(W), 18 + rr(170), 1, 1, i % 4 ? '#c8d0ff' : '#fff'); x.fillStyle = '#fff4d0'; x.beginPath(); x.arc(200, 54, 15, 0, 7); x.fill(); x.fillStyle = sky[0]; x.beginPath(); x.arc(206, 50, 13, 0, 7); x.fill();
    for (const [a, b, c] of [[44, 142, '#ff74b4'], [150, 160, '#ffd83a'], [96, 182, '#3fc6d8']]) for (let i = 0; i < 14; i++) for (let j = 2; j < 6; j++) { const q = i / 14 * 6.283; px(a + Math.cos(q) * j * 4.4, b + Math.sin(q) * j * 4.4, j > 4 ? 2 : 1, j > 4 ? 2 : 1, j > 4 ? '#fff' : c); }
    for (let i = 0; i < 16; i++) { const h = 14 + rr(34); px(i * 15, 220 - h, 15, h, i % 2 ? '#1c2248' : '#232a56'); for (let a = 2; a < 12; a += 4) for (let b = 4; b < h - 3; b += 5) if (rr(3)) px(i * 15 + a, 220 - h + b, 2, 2, rr(3) ? '#ffd87a' : '#ff9ac0'); }
    px(0, 220, W, 60, '#2e2a5a'); for (let i = 0; i < 80; i++) px(rr(W), 222 + rr(16), 3, 1, i % 3 ? '#3a366c' : '#4e4884'); for (let i = 0; i < 24; i++) px(i * 10 + 2, 219 + Math.sin(i * .9) * 3, 3, 3, COL[i % 6][0]); }
  /* booth counter */
  px(0, 246, W, 34, '#7a3f2a'); for (let i = 0; i < 12; i++) { px(i * 20, 250, 20, 30, i % 2 ? '#f4ead8' : ['#e04a5a', '#3a9ab8', '#7a4ac8'][w]); px(i * 20, 278, 20, 2, i % 2 ? '#d0c0a8' : '#00000044'); } px(0, 244, W, 5, '#c07a48'); px(0, 244, W, 1, '#e8a870'); px(0, 249, W, 2, '#00000055');
  return bkc = bk[w] = cv; }
/* ---------- render ---------- */
function drawBalloon(b) { if (b.gone) return; const e = b.in > 0 ? Math.max(0, 1 - b.in * 5) : 1; if (e <= 0) return; let w = 25, h = 28; const bob = Math.sin(T * 2 + b.ph) * .6; let x = b.x + ox, y = b.y + bob; if (b.wob > 0) x += Math.sin(b.wob * 60) * b.wob * 5; if (b.pop > 0 && b.pop < .06) { w *= 1.18; h *= 1.18; } w *= e; h *= e; g.drawImage(balloon(b.c), Math.round(x - w / 2), Math.round(y - h / 2 + 1), Math.round(w), Math.round(h));
  if (b.c === BOMB && Math.floor(T * 6 + b.ph) % 2) { PP.rect(x + 1, y + 13, 2, 2, '#ffd23f'); PP.rect(x + 2, y + 15, 1, 1, '#ff5a3a'); } }
function star(x, y, on, s) { PP.text('★', x, y, { a: 'c', s, c: on ? '#ffd23f' : '#4a4a66', sh: K }); }
function panel(x, y, w, h) { PP.box(x, y, w, h, '#2a2f58', K, '#5a64a8'); PP.rect(x + 3, y + h - 4, w - 6, 1, '#1c2044'); }
function render() {
  if (state === 'menu') return menu(); if (state === 'levels') return levels();
  g.drawImage(bkc, 0, 0); if (sway) { PP.rect(0, 19, W, 2, '#00000022'); }
  if (!won && !lost && !dart && banner < 1.2) { const path = []; cast(ang, alive(), path); let len = 0, ci = cur === RAIN ? COL[Math.floor(T * 8) % 6][1] : COL[cur][1]; for (let i = 1; i < path.length; i++) { len += 8; if (len > O.aim) break; const k = (i + Math.floor(T * 10)) % 3; if (k) { PP.rect(path[i][0] - 2, path[i][1] - 2, 4, 4, 'rgba(20,20,40,.75)'); PP.rect(path[i][0] - 1, path[i][1] - 1, 2, 2, len > O.aim - 40 ? '#ffffffbb' : ci); } } }
  for (const b of bs) drawBalloon(b);
  for (const b of bs) if (b.ring > 0) { const k = 1 - b.ring / .22; g.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + b.ph; g.moveTo(b.x + ox + Math.cos(a) * (6 + k * 6), b.y + Math.sin(a) * (6 + k * 6)); g.lineTo(b.x + ox + Math.cos(a) * (9 + k * 9), b.y + Math.sin(a) * (9 + k * 9)); } g.stroke(); }
  if (bird) gull();
  if (dart) { dart.tr.forEach((q, i) => { g.globalAlpha = i / 12; PP.rect(q[0] - 1.5, q[1] - 1.5, 3, 3, dart.c === RAIN ? COL[i % 6][0] : COL[dart.c][1]); }); g.globalAlpha = 1; dartAt(dart.x, dart.y, Math.atan2(dart.vx, -dart.vy), dart.c, 1.25); }
  for (const j of junk) dartAt(j.x, j.y, j.a, j.c);
  /* the dart in hand */
  const rise = throwT > 0 ? throwT * 90 : 0; if (!won && !lost) { g.fillStyle = 'rgba(20,20,40,.3)'; g.beginPath(); g.ellipse(DX, 247, 15, 3, 0, 0, 7); g.fill(); const a = ang; dartAt(DX - Math.sin(a) * rise, DY - 8 + rise, a, cur, 1.5); if (cur === RAIN || recol > 0) for (let i = 0; i < 5; i++) { const q = T * 5 + i * 1.256; PP.rect(DX + Math.cos(q) * 20, DY + 12 + Math.sin(q) * 20, 2, 2, COL[i][1]); } }
  /* next dart */
  PP.box(8, 251, 62, 26, '#2a2f58', K, '#5a64a8'); PP.text('NEXT', 13, 255, { c: '#fff' }); PP.text('SWAP', 13, 266, { c: '#ffd23f' }); dartAt(66, 258, .75, nxt);
  PP.box(170, 251, 62, 26, '#2a2f58', K, '#5a64a8'); if (rush) { PP.text('TIME', 201, 254, { a: 'c', c: '#fff' }); PP.text(String(Math.ceil(clock)), 201, 265, { a: 'c', c: clock < 10 && Math.floor(T * 4) % 2 ? '#ff5a5a' : '#ffd23f' }); } else { PP.text('LIVES', 201, 254, { a: 'c', c: '#fff' }); for (let i = 0; i < 3; i++) PP.text('♥', 186 + i * 15, 265, { a: 'c', c: i < hearts ? '#ff5a7a' : '#4a4a66' }); }
  if (streak > 1) PP.text('STREAK ×' + streak, 236, 234, { a: 'r', c: '#fff', sh: K });
  PP.drawParts();
  if (flash > 0) { g.fillStyle = 'rgba(255,244,200,' + flash * 2.4 + ')'; g.fillRect(0, 0, W, H); }
  if (bomT > 0) { const k = Math.min(1, (0.9 - bomT) * 8); PP.text('KABOOM!', W / 2 + (Math.random() - .5) * bomT * 3, 112 - k * 6, { a: 'c', s: 3 + (1 - k) * 2 | 0 || 3, c: Math.floor(T * 12) % 2 ? '#ffd23f' : '#ff5a3a', sh: K }); }
  PP.rect(0, 0, W, 18, '#1c2044'); PP.rect(0, 17, W, 1, '#5a64a8'); PP.text(rush ? 'BOARD ' + board : 'LEVEL ' + L, 5, 5, { c: '#ffd23f' }); PP.text(String(Math.round(shown)), W / 2, 5, { a: 'c', c: '#fff' }); PP.button(rush ? 'MENU' : 'LEVELS', 196, 1, 43, 15, { fill: '#8a7ad8', hover: '#aa9af0' });
  if (banner > 0 && !won) { g.globalAlpha = Math.min(1, banner * 3); PP.rect(0, 196, W, 32, '#000000aa'); PP.text(rush ? 'KABOOM RUSH' : 'LEVEL ' + L, W / 2, 201, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text(rush ? 'GO GO GO!' : WORLDS[wi].n, W / 2, 218, { a: 'c', c: '#fff' }); g.globalAlpha = 1; }
  else if (msgT > 0 && msg && !won && !lost) { const w = PP.tw(msg) + 10; g.globalAlpha = Math.min(1, msgT * 3); PP.rect(W / 2 - w / 2, 214, w, 12, '#000000aa'); PP.text(msg, W / 2, 217, { a: 'c', c: '#fff' }); g.globalAlpha = 1; }
  if (won && !rush && won.t > 1.1) { g.fillStyle = 'rgba(10,12,34,.62)'; g.fillRect(0, 0, W, H); panel(20, 54, 200, 204); PP.text('ALL POPPED!', W / 2, 66, { a: 'c', s: 2, c: '#ffd23f', sh: K }); for (let i = 0; i < 3; i++) star(W / 2 - 42 + i * 42, 92, i < won.st && won.t > 1.3 + i * .2, 4); PP.text('SCORE ' + score, W / 2, 136, { a: 'c', c: '#fff' }); PP.text('BIGGEST BUNCH ' + best, W / 2, 150, { a: 'c', c: '#a8d8ff' }); PP.text(won.st === 3 ? 'PERFECT THROWING!' : 'NO MISSES = 3 STARS', W / 2, 170, { a: 'c', c: won.st === 3 ? '#a8f59a' : '#c8c8e8' }); PP.button(L < NL ? 'NEXT' : 'DONE', 30, 200, 84, 24); PP.button('RETRY', 126, 200, 84, 24, { fill: '#8ac8ff', hover: '#aad8ff' }); PP.button('LEVELS', 78, 230, 84, 18, { fill: '#8a7ad8', hover: '#aa9af0' }); }
  if (lost && lost.t > .8) { g.fillStyle = 'rgba(10,12,34,.62)'; g.fillRect(0, 0, W, H); panel(20, 84, 200, 150); PP.text('OUT OF LIVES', W / 2, 98, { a: 'c', s: 2, c: '#ff8a8a', sh: K }); const n = alive().length; PP.text(n + (n === 1 ? ' BALLOON LEFT' : ' BALLOONS LEFT'), W / 2, 128, { a: 'c', c: '#fff' }); PP.text('CHECK THE DOTTED LINE', W / 2, 150, { a: 'c', c: '#c8c8e8' }); PP.text('BEFORE YOU LET GO', W / 2, 162, { a: 'c', c: '#c8c8e8' }); PP.button('RETRY', 30, 200, 84, 24); PP.button('LEVELS', 126, 200, 84, 24, { fill: '#8ac8ff', hover: '#aad8ff' }); }
  if (state === 'rushEnd') { g.fillStyle = 'rgba(10,12,34,.62)'; g.fillRect(0, 0, W, H); panel(20, 70, 200, 164); PP.text('TIME IS UP!', W / 2, 84, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text(String(score), W / 2, 112, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text(won.nb ? 'NEW BEST!' : 'BEST ' + S.rush, W / 2, 144, { a: 'c', c: won.nb ? '#a8f59a' : '#ffd23f' }); PP.text('BOARDS CLEARED ' + (board - 1), W / 2, 160, { a: 'c', c: '#a8d8ff' }); PP.text('BIGGEST BUNCH ' + best, W / 2, 174, { a: 'c', c: '#a8d8ff' }); PP.button('AGAIN', 30, 200, 84, 24); PP.button('MENU', 126, 200, 84, 24, { fill: '#8ac8ff', hover: '#aad8ff' }); }
}
function gull() { const b = bird, f = b.v > 0 ? 1 : -1, x = Math.round(b.x), y = Math.round(b.y + Math.sin(b.t * 4) * 2), w = Math.floor(b.t * 8) % 2; const r = (a, c, ww, h, col) => PP.rect(f > 0 ? x + a : x - a - ww, y + c, ww, h, col); r(-9, -3, 15, 7, K); r(-8, -2, 13, 5, '#fff'); r(4, -7, 8, 8, K); r(5, -6, 6, 6, '#fff'); r(8, -5, 1, 2, K); r(11, -4, 5, 3, '#ff8a2a'); r(-12, -2, 4, 3, '#a4a8c4'); if (w) { r(-5, -11, 7, 9, K); r(-4, -10, 5, 8, '#c8ccdc'); } else { r(-5, 1, 7, 8, K); r(-4, 1, 5, 7, '#c8ccdc'); } if (b.c !== undefined) dartAt(x + f * 14, y - 14, .2 * f, b.c, .8); }
let demo = null;
function menu() {
  g.drawImage(back(Math.floor(T / 8) % 3), 0, 0); if (!demo) demo = [...Array(16)].map((_, i) => ({ x: 8 + i * 15, y: ri(H), v: 12 + ri(16), c: i % 7, p: ri(6) }));
  for (const d of demo) { const y = ((d.y - T * d.v) % (H + 40) + H + 40) % (H + 40) - 20, x = d.x + Math.sin(T + d.p) * 6; g.strokeStyle = '#ffffff88'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 14); g.quadraticCurveTo(x + 3, y + 22, x - 1, y + 30); g.stroke(); g.drawImage(balloon(d.c), Math.round(x - 12), Math.round(y - 13)); }
  g.fillStyle = 'rgba(16,20,50,.35)'; g.fillRect(0, 26, W, 124);
  'BALLOON'.split('').forEach((c, i) => PP.text(c, 21 + i * 33, 40 + Math.round(Math.sin(T * 3 + i * .6) * 3), { a: 'c', s: 4, c: COL[i % 5][0], sh: K })); const k = T % 2.4 < .18 ? 5 : 4; PP.text('KABOOM!', W / 2, 78, { a: 'c', s: k, c: '#fff', sh: '#e04a3a' });
  PP.text('ONE DART - ONE COLOUR - POP THE BUNCH', W / 2, 124, { a: 'c', c: '#fff', sh: K }); const t = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + t + ' / ' + NL * 3, W / 2, 137, { a: 'c', c: '#ffd23f', sh: K });
  PP.button('PLAY', 60, 164, 120, 24); PP.button(S.rush ? 'RUSH - BEST ' + S.rush : '90 SECOND RUSH', 60, 194, 120, 24, { fill: '#ff8a5a', hover: '#ffaa7a' }); PP.button('SYMBOLS ' + (S.sym ? 'ON' : 'OFF'), 60, 224, 120, 18, { fill: '#8ac8ff', hover: '#aad8ff' });
}
function levels() { g.drawImage(back(page), 0, 0); g.fillStyle = 'rgba(16,20,50,.5)'; g.fillRect(0, 0, W, H); PP.text(WORLDS[page].n, W / 2, 14, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  for (let i = 0; i < 12; i++) { const n = page * 12 + i + 1, x = 18 + (i % 3) * 70, y = 44 + Math.floor(i / 3) * 46, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 64, 40, op ? '#3a4488' : '#23284a', op ? COL[i % 5][0] : '#3a4068', op ? '#6a74c0' : null); PP.text(op ? String(n) : 'LOCKED', x + 32, y + (op ? 7 : 16), { a: 'c', s: op ? 2 : 1, c: op ? '#fff' : '#5a6090' }); if (op) for (let k = 0; k < 3; k++) PP.text('★', x + 20 + k * 12, y + 28, { a: 'c', c: k < st ? '#ffd23f' : '#23284a' }); }
  PP.button('←', 18, 242, 46, 22, { disabled: page === 0 }); PP.button('MENU', 80, 242, 80, 22, { fill: '#8a7ad8', hover: '#aa9af0' }); PP.button('→', 176, 242, 46, 22, { disabled: page === 2 }); }
PP.loop(update, render);

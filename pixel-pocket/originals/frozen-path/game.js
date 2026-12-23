/* Frozen Path - an original Pixel Pocket game */
const W = 320, H = 200;
const g = ART.start(W, H, '#2a3a8a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
 PP.wide = 'in';
const NL = 50;
let S = PP.load('frozen-path', { open: 1, stars: {} });
const save = () => PP.save('frozen-path', S);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], ARW = { '>': 0, '<': 1, 'v': 2, '^': 3 };
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
/* slide simulation shared by game + solver. returns {x,y,fish,cracks,fell,win,path} */
function slide(lv, x, y, d, fish, cracks) {
  const path = [[x, y]]; let [dx, dy] = D4[d]; let leftCrack = -1; const ci = (cx, cy) => lv.crackIdx[cy * lv.w + cx];
  const startCrack = ci(x, y); if (startCrack >= 0) cracks |= 1 << startCrack;
  for (let k = 0; k < 200; k++) {
    const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= lv.w || ny >= lv.h) break; const c = lv.grid[ny][nx]; if (c === '#') break;
    const cIdx = ci(nx, ny); if (c === 'o' || (cIdx >= 0 && (cracks >> cIdx) & 1)) { path.push([nx, ny]); return { x: nx, y: ny, fish, cracks, fell: true, path }; }
    const cur = ci(x, y); if (cur >= 0 && k > 0) cracks |= 1 << cur;
    x = nx; y = ny; path.push([x, y]); const fi = lv.fishIdx[y * lv.w + x]; if (fi >= 0) fish |= 1 << fi;
    if (c === 'E') return { x, y, fish, cracks, win: true, path };
    if (c === '*') break;
    if (ARW[c] !== undefined) { [dx, dy] = D4[ARW[c]]; }
  }
  return { x, y, fish, cracks, path };
}
function solve(lv, needAll) { const all = (1 << lv.fish.length) - 1, key = (x, y, f, c) => ((c * 16 + f) * lv.h + y) * lv.w + x, seen = new Map(), q = [[lv.sx, lv.sy, 0, 0, 0]]; seen.set(key(lv.sx, lv.sy, 0, 0), 0);
  while (q.length) { const [x, y, f, c, m] = q.shift(); for (let d = 0; d < 4; d++) { const r = slide(lv, x, y, d, f, c); if (r.fell || (r.x === x && r.y === y && !r.win)) continue; if (r.win) { if (!needAll || r.fish === all) return m + 1; continue; } const k = key(r.x, r.y, r.fish, r.cracks); if (!seen.has(k)) { seen.set(k, m + 1); q.push([r.x, r.y, r.fish, r.cracks, m + 1]); } } } return -1; }
function makeLevel(L) {
  for (let tries = 0; tries < 2000; tries++) {
    const r = rng(L * 92821 + tries * 7177), ri = n => Math.floor(r() * n);
    const w = Math.min(15, 7 + Math.floor(L / 5)), h = Math.min(10, 5 + Math.floor(L / 7)), grid = Array.from({ length: h }, () => new Array(w).fill('.'));
    const put = (ch, n) => { for (let i = 0; i < n; i++) { for (let k = 0; k < 50; k++) { const x = ri(w), y = ri(h); if (grid[y][x] === '.') { grid[y][x] = ch; break; } } } };
    put('#', Math.floor(w * h * (.1 + r() * .06))); put('*', L > 2 ? 1 + ri(3) : 0); put('o', L > 6 ? Math.min(6, 1 + Math.floor(L / 8) + ri(2)) : 0);
    const ncr = L > 12 ? Math.min(4, 1 + Math.floor((L - 12) / 9)) : 0; put('x', ncr); if (L > 20) for (let i = 0; i < Math.min(3, 1 + Math.floor((L - 21) / 10)); i++) put('>v<^'[ri(4)], 1);
    let sx, sy, ex, ey; do { sx = ri(w); sy = ri(h); } while (grid[sy][sx] !== '.'); do { ex = ri(w); ey = ri(h); } while (grid[ey][ex] !== '.' || Math.abs(ex - sx) + Math.abs(ey - sy) < 4); grid[ey][ex] = 'E';
    const lv = { w, h, grid, sx, sy, fish: [], crackIdx: new Int8Array(w * h).fill(-1), fishIdx: new Int8Array(w * h).fill(-1) };
    let ci = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (grid[y][x] === 'x') lv.crackIdx[y * w + x] = ci++;
    const base = solve(lv, false); const want = 3 + Math.floor(L / 3.2); if (base < Math.min(want, 4 + L / 5) || base > want + 8) continue;
    /* fish: put on cells the player visits on some reachable path */ const nf = L > 1 ? Math.min(3, 1 + Math.floor(L / 10) + (L > 4 ? 1 : 0)) : 0; let tries2 = 0;
    while (lv.fish.length < nf && tries2++ < 60) { const x = ri(w), y = ri(h); if (grid[y][x] !== '.' || (x === sx && y === sy) || lv.fishIdx[y * w + x] >= 0) continue; lv.fishIdx[y * w + x] = lv.fish.length; lv.fish.push([x, y]); if (solve(lv, true) < 0) { lv.fishIdx[y * w + x] = -1; lv.fish.pop(); } }
    if (lv.fish.length < nf) continue; const par = solve(lv, true); if (par < 0 || par > 30) continue; lv.par = par; lv.base = base; return lv;
  }
  return null;
}
/* ---------- state ---------- */
let state = 'menu', L = 1, lv = null, P = null, moves = 0, hist = [], anim = null, won = null, fell = 0, page = 0, cs = 16, ox = 0, oy = 0, swipe = null, face = 1;
function load(n) { PP.parts.length = 0; L = n; lv = makeLevel(n); P = { x: lv.sx, y: lv.sy, fish: 0, cracks: 0 }; moves = 0; hist = []; anim = null; won = null; fell = 0; cs = Math.min(18, Math.floor(296 / lv.w), Math.floor(170 / lv.h)); ox = Math.floor((W - lv.w * cs) / 2); oy = 22 + Math.floor((174 - lv.h * cs) / 2); state = 'play'; }
function move(d) { if (anim || won || fell) return; const r = slide(lv, P.x, P.y, d, P.fish, P.cracks); if (r.path.length < 2) { PP.sfx('tick'); return; } hist.push({ ...P, moves }); moves++; if (D4[d][0]) face = D4[d][0]; anim = { path: r.path, t: 0, r }; PP.tone({ f: 300, e: 500, d: .1, w: 'triangle', v: .15 }); }
function finish(r) { const gotFish = r.fish & ~P.fish; P = { x: r.x, y: r.y, fish: r.fish, cracks: r.cracks }; if (gotFish) PP.sfx('coin');
  if (r.fell) { fell = 1; PP.tone({ n: 1, f: 1200, e: 200, d: .4, v: .3 }); PP.burst(ox + r.x * cs + cs / 2, oy + r.y * cs + cs / 2, 16, ['#aee0ff', '#fff', '#4a8ad0'], 50, .6, 90); return; }
  if (r.win) { const all = r.fish === (1 << lv.fish.length) - 1; let st = 1 + (all ? 1 : 0) + (all && moves <= lv.par ? 1 : 0); won = { st, t: 0, all }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); return; }
  PP.tone({ f: 160, d: .05, w: 'square', v: .15 }); }
function undo() { const h = hist.pop(); if (!h) return; P = { x: h.x, y: h.y, fish: h.fish, cracks: h.cracks }; moves = h.moves; fell = 0; anim = null; PP.sfx('click'); }
function restart() { P = { x: lv.sx, y: lv.sy, fish: 0, cracks: 0 }; moves = 0; hist = []; fell = 0; anim = null; won = null; }
const MUS_G = PP.genSong('frozen-path', true);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 25); } return; }
  if (state === 'levels') { for (let i = 0; i < 25; i++) { const n = page * 25 + i + 1, x = 22 + (i % 5) * 56, y = 30 + Math.floor(i / 5) * 28; if (PP.tapped(x, y, 50, 24) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(10, 178, 40, 16) && page > 0) page--; if (PP.tapped(270, 178, 40, 16) && page < 1) page++; if (PP.tapped(130, 178, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (won) { won.t += dt; if (won.t > .6) { if (PP.tapped(70, 146, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 146, 80, 20)) { PP.sfx('click'); restart(); } } return; }
  if (PP.hit('Escape')) { state = 'levels'; return; }
  if (anim) { anim.t += dt * 14; if (anim.t >= anim.path.length - 1) { const r = anim.r; anim = null; finish(r); } else if (Math.random() < .5) { const i = Math.floor(anim.t), p = anim.path[i]; PP.parts.push({ x: ox + p[0] * cs + cs / 2 + PP.rnd(-3, 3), y: oy + p[1] * cs + cs - 2, vx: PP.rnd(-10, 10), vy: -8, t: .3, c: '#ffffff', g: 30, sz: 1 }); } return; }
  if (PP.hit('ArrowRight', 'd')) move(0); if (PP.hit('ArrowLeft', 'a')) move(1); if (PP.hit('ArrowDown', 's')) move(2); if (PP.hit('ArrowUp', 'w')) move(3); if (PP.hit('z', 'u', 'Backspace')) undo(); if (PP.hit('r')) restart();
  if (PP.tapped(4, 2, 44, 14)) { undo(); return; } if (PP.tapped(52, 2, 50, 14)) { PP.sfx('click'); restart(); return; } if (PP.tapped(272, 2, 44, 14)) { state = 'levels'; return; }
  if (PP.ptr.hit && PP.ptr.y > 18) swipe = { x: PP.ptr.x, y: PP.ptr.y };
  if (swipe && PP.ptr.up) { const dx = PP.ptr.x - swipe.x, dy = PP.ptr.y - swipe.y; if (Math.hypot(dx, dy) > 10) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3)); else { const px = ox + P.x * cs + cs / 2, py = oy + P.y * cs + cs / 2, ex = PP.ptr.x - px, ey = PP.ptr.y - py; if (Math.hypot(ex, ey) > cs * .6) move(Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 0 : 1) : (ey > 0 ? 2 : 3)); } swipe = null; }
}
/* ---------- drawing ---------- */
const tlA = (c, v) => art('ft' + c + v, 96, 96, z => { if (c === 'o') { Q(z, 0, 0, 96, 96, '#1a4ab8'); ART.sky(z, 0, 10, 96, 86, '#1a48b0', '#2a78e0', 4); Q(z, 0, 0, 96, 12, '#7ab8e8'); Q(z, 0, 11, 96, 4, K); Q(z, 0, 0, 5, 96, 'rgba(20,20,80,.5)'); return; }
  if (c === '*') { Q(z, 0, 0, 96, 96, '#f4faff'); for (const [x, y, r] of [[22, 30, 14], [66, 22, 18], [40, 66, 20], [78, 72, 13]]) { el(z, x, y + 4, r, r * .6, '#c8dcf8'); el(z, x, y, r, r * .6, '#ffffff'); } return; }
  const q = v & 1 ? '#a8e4ff' : '#b8ecff'; Q(z, 0, 0, 96, 96, q); Q(z, 0, 0, 96, 3, 'rgba(255,255,255,.6)'); Q(z, 0, 0, 3, 96, 'rgba(255,255,255,.4)'); Q(z, 0, 93, 96, 3, 'rgba(60,130,210,.25)'); if (v > 1) { line(z, 16, 40, 40, 16, '#ffffff', 6); line(z, 26, 46, 38, 34, '#ffffff', 4); } else line(z, 62, 78, 78, 62, 'rgba(255,255,255,.7)', 4);
  if (c === 'x') for (const [k, w] of [['#ffffff', 9], ['#3a78c0', 4]]) for (const [a, b, e, f9] of [[16, 22, 48, 48], [48, 48, 82, 26], [48, 48, 38, 84], [48, 48, 78, 76], [34, 37, 20, 58], [64, 37, 66, 14]]) line(z, a, b, e, f9, k, w);
  if (ARW[c] !== undefined) { z.save(); z.translate(48, 48); z.rotate([0, Math.PI, 1.5708, -1.5708][ARW[c]]); el(z, 0, 0, 42, 42, 'rgba(255,255,255,.5)'); tri(z, [[34, 0], [2, -32], [2, -14], [-32, -14], [-32, 14], [2, 14], [2, 32]], K); tri(z, [[27, 0], [7, -20], [7, -9], [-27, -9], [-27, 9], [7, 9], [7, 20]], '#3a8aff'); tri(z, [[27, 0], [7, -20], [7, -9], [-27, -9], [-27, -4], [14, -4]], '#a8d8ff'); z.restore(); } });
const iglA = () => art('igl', 108, 108, z => { el(z, 54, 98, 50, 9, 'rgba(30,60,140,.3)'); el(z, 54, 58, 50, 46, K); Q(z, 4, 58, 100, 40, K); el(z, 54, 58, 45, 41, '#e4f2ff'); Q(z, 9, 58, 90, 36, '#e4f2ff'); el(z, 38, 36, 22, 12, '#ffffff'); for (const y of [38, 58, 78]) Q(z, 11, y, 86, 3, '#8ab8f0'); for (const [x, y] of [[40, 20], [68, 20], [24, 41], [54, 41], [84, 41], [18, 61], [90, 61], [22, 81], [86, 81]]) Q(z, x, y, 3, 17, '#8ab8f0'); el(z, 54, 74, 25, 25, K); Q(z, 29, 74, 50, 24, K); el(z, 54, 75, 20, 20, '#ff9a4a'); Q(z, 34, 75, 40, 20, '#ff9a4a'); el(z, 54, 84, 13, 13, '#ffe27a'); Q(z, 52, 2, 4, 16, K); tri(z, [[56, 0], [78, 7], [56, 14]], K); tri(z, [[57, 3], [71, 7], [57, 11]], '#ff5a6a'); });
function tile(x, y, c) { const X = ox + x * cs, Y = oy + y * cs, s = cs, broken = lv.crackIdx[y * lv.w + x] >= 0 && (P.cracks >> lv.crackIdx[y * lv.w + x]) & 1;
  if (c === 'o' || broken) { g.drawImage(tlA('o', 0), X, Y, s + .3, s + .3); const u = Math.sin(PP.time * 2 + x + y); PP.rect(X + s * .25 + u * 1.5, Y + s * .45, s * .4, 1, '#a8e0ff'); PP.rect(X + s * .4 - u * 1.5, Y + s * .72, s * .3, 1, '#7ac0ff'); return; }
  g.drawImage(tlA(c === 'E' || c === '#' ? '.' : c, (x + y) % 2 + ((x * 7 + y * 3) % 5 === 0 ? 2 : 0)), X, Y, s + .3, s + .3);
  if (c === 'E') { ART.glow(X + s / 2, Y + s * .6, s * .9, '#ffe27a', .6); g.drawImage(iglA(), X - s * .06, Y - s * .14, s * 1.12, s * 1.12); } }
const rokA = v => art('frk' + v, 96, 102, z => { el(z, 48, 90, 44, 9, 'rgba(30,60,140,.35)'); const p = v ? [[4, 84], [8, 44], [26, 20], [62, 14], [88, 40], [92, 84], [74, 94], [20, 94]] : [[4, 82], [14, 32], [42, 12], [76, 22], [92, 56], [90, 86], [68, 94], [16, 92]], m = (k, dy) => p.map(([x, y]) => [48 + (x - 48) * k, 54 + (y - 54) * k + dy]); tri(z, m(1, 0), K); tri(z, m(.88, 0), '#7a88c0'); tri(z, [m(.88, 0)[0], m(.88, 0)[1], m(.88, 0)[2], [44, 50], [28, 86]], '#a8b4e4'); tri(z, [m(.88, 0)[4], m(.88, 0)[5], m(.88, 0)[6], [62, 62]], '#5a66a0'); const t = m(.88, 0); tri(z, [t[1], t[2], t[3], t[4], [80, 46], [66, 38], [54, 50], [40, 38], [28, 52]], '#ffffff'); });
function rock(x, y) { g.drawImage(rokA((x * 5 + y * 3) % 2), ox + x * cs, oy + y * cs - cs * .1, cs, cs * 1.08); }
function drawFish(x, y) { const X = ox + x * cs + cs / 2, Y = oy + y * cs + cs / 2 + Math.sin(PP.time * 4 + x) * 1; ART.shade(X, oy + (y + .86) * cs, cs * .28, cs * .07, .25); ART.put(art('ffs', 90, 66, z => { tri(z, [[56, 33], [86, 8], [80, 33], [86, 58]], K); tri(z, [[60, 33], [80, 16], [75, 33], [80, 50]], '#ff7a2a'); el(z, 38, 33, 34, 23, K); el(z, 38, 33, 30, 19, '#ff9a3a'); el(z, 36, 42, 22, 8, '#ffe0a0'); el(z, 36, 22, 15, 5, '#ffd08a'); for (const x9 of [44, 54]) { z.strokeStyle = '#e0601a'; z.lineWidth = 3; z.beginPath(); z.arc(x9 - 8, 33, 9, -.9, .9); z.stroke(); } el(z, 20, 29, 6, 7, '#ffffff'); el(z, 19, 29, 4, 5, K); }), X, Y, cs * .8 / 90, { rot: Math.sin(PP.time * 4 + x) * .1 }); }
const yetA = () => art('yet', 108, 120, z => { el(z, 36, 108, 14, 9, K); el(z, 74, 108, 14, 9, K); el(z, 36, 107, 10, 6, '#ff7ab0'); el(z, 74, 107, 10, 6, '#ff7ab0'); const fur = (o, q) => { el(z, 54, 48, 36 + o, 38 + o, q); el(z, 54, 80, 34 + o, 28 + o, q); el(z, 14, 76, 9 + o, 18 + o, q); el(z, 94, 76, 9 + o, 18 + o, q); for (const [x, y, r] of [[26, 18, 10], [82, 18, 10], [54, 9, 8], [40, 11, 7], [68, 11, 7]]) el(z, x, y, r + o, r + o, q); }; fur(4, K); fur(0, '#ffffff'); el(z, 54, 98, 28, 9, '#cfe0fa'); el(z, 86, 68, 8, 28, '#cfe0fa'); el(z, 58, 46, 28, 23, K); el(z, 58, 46, 24, 19, '#6ac8ff'); el(z, 50, 34, 12, 4, '#b8ecff'); for (const x of [48, 70]) { el(z, x, 43, 6, 8, '#ffffff'); el(z, x + 1, 44, 4, 6, K); el(z, x, 41, 1.6, 2, '#ffffff'); } z.strokeStyle = K; z.lineWidth = 3; z.beginPath(); z.arc(59, 53, 7, .2, 2.9); z.stroke(); Q(z, 55, 56, 5, 5, '#ffffff'); el(z, 40, 54, 5, 3, '#ff9ac0'); el(z, 78, 54, 5, 3, '#ff9ac0'); Q(z, 24, 70, 62, 13, K); Q(z, 27, 73, 56, 7, '#ff4a5a'); Q(z, 70, 78, 13, 24, K); Q(z, 73, 78, 7, 20, '#ff4a5a'); Q(z, 73, 86, 7, 4, '#ffffff'); });
function yeti(px, py, sq) { const s = cs / 16, mv = !!anim; ART.shade(px, py + 7 * s, 6 * s, 1.8 * s, .3); if (mv) for (let k = 0; k < 3; k++) ART.puff(px + (k - 1) * 3 * s, py + 7 * s, 1.4 * s, 'rgba(255,255,255,.6)'); ART.put(yetA(), px, py - 1.5 * s + (mv ? 0 : Math.sin(PP.time * 3) * .3), s * .155, { flip: face < 0, sy: 1 + (mv ? 0 : Math.sin(PP.time * 3) * .02), rot: mv ? .1 * face : 0 }); }
function bg() { still('fbg', c => { ART.sky(c, 0, 0, 960, 600, '#2a2e90', '#5a9ae8', 14); for (const [q, y, a] of [['#6a9aec', 420, 80], ['#8ab8f8', 500, 60]]) for (let x = -60; x < 960; x += 170) { const h = a + (x * 7 + y) % 70; tri(c, [[x, 600], [x + 110, y - h], [x + 240, 600]], q); tri(c, [[x + 82, y - h + 46], [x + 110, y - h], [x + 142, y - h + 46], [x + 122, y - h + 38], [x + 106, y - h + 52]], '#ffffff'); } for (const [k, q] of [['#5affc8', 60], ['#c88aff', 96]]) { c.globalAlpha = .22; for (let x = 0; x < 960; x += 6) Q(c, x, q + Math.sin(x * .011 + q) * 26, 6, 60, k); c.globalAlpha = 1; } }); for (let i = 0; i < 40; i++) { const x = (i * 83 + PP.time * (4 + i % 3 * 3)) % W, y = (i * 47 + PP.time * (10 + i % 4 * 4)) % H; ART.puff(x, y, .6 + i % 3 * .4, '#ffffff'); } }
function render() { PP.pad(state === 'play' && !won && { grid: 2, b: [['UNDO', 'KeyZ']] });
  ART.pace(); bg();
  if (state === 'menu') { ART.title(['FROZEN', 'PATH'], 18, ['#8af0ff', '#ffffff'], PP.time, 3); cs = 32; ox = W / 2 - 16; oy = 90; face = 1; const t = PP.time % 3, x = t < 1.5 ? -40 + t * 80 : 80 - (t - 1.5) * 80; PP.rect(39, 125, 242, 11, K); PP.rect(40, 126, 240, 9, '#8ad4ff'); PP.rect(40, 126, 240, 2.6, '#ffffff'); g.drawImage(iglA(), 236, 92, 38, 38); face = t < 1.5 ? 1 : -1; ART.shade(W / 2 + x * .6, 126, 11, 2, .3); yeti(W / 2 + x * .6, 112, 0); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 152, { a: 'c', c: '#fff', sh: K }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); ART.star(130, 174, 1, .6); PP.text(tot + ' / ' + NL * 3, W / 2 + 5, 170, { a: 'c', c: '#ffffff', sh: K }); return; }
  if (state === 'levels') { PP.text('CHOOSE A LEVEL', W / 2, 10, { a: 'c', s: 1.5, c: '#b4e4f8', sh: K }); for (let i = 0; i < 25; i++) { const n = page * 25 + i + 1, x = 22 + (i % 5) * 56, y = 30 + Math.floor(i / 5) * 28, op = n <= S.open, st = S.stars['l' + n] || 0; if (!op) { PP.button('LOCKED', x, y, 50, 24, { disabled: true }); continue; } PP.box(x, y, 50, 24, '#c8f0ff', K, '#ffffff'); PP.text(String(n), x + 25, y + 3, { a: 'c', c: K }); for (let k = 0; k < 3; k++) ART.star(x + 14 + k * 11, y + 17, k < st, .44); }
    PP.button('<', 10, 178, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 178, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 178, 60, 16); return; }
  PP.rect(ox - 5, oy - 5, lv.w * cs + 10, lv.h * cs + 13, K); PP.rect(ox - 4, oy - 4, lv.w * cs + 8, lv.h * cs + 11, '#7ab4f0'); PP.rect(ox - 4, oy - 4, lv.w * cs + 8, lv.h * cs + 7, '#ffffff'); PP.rect(ox - 1, oy - 1, lv.w * cs + 2, lv.h * cs + 2, K);
  for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) tile(x, y, lv.grid[y][x]);
  lv.fish.forEach(([x, y], i) => { if (!((P.fish >> i) & 1) && !(anim && passed(x, y))) drawFish(x, y); });
  for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) if (lv.grid[y][x] === '#') rock(x, y);
  let px = ox + P.x * cs + cs / 2, py = oy + P.y * cs + cs / 2; if (anim) { const i = Math.floor(anim.t), f = anim.t - i, a = anim.path[i], b = anim.path[Math.min(i + 1, anim.path.length - 1)]; px = ox + (a[0] + (b[0] - a[0]) * f) * cs + cs / 2; py = oy + (a[1] + (b[1] - a[1]) * f) * cs + cs / 2; }
  if (!fell) yeti(px, py - 1, 0); PP.drawParts();
  /* HUD */ PP.button('UNDO', 4, 2, 44, 14, { fill: '#b4e4f8' }); PP.button('RESET', 52, 2, 50, 14, { fill: '#b4e4f8' }); PP.button('LEVELS', 272, 2, 44, 14, { fill: '#8aa8d0' });
  PP.text('LV ' + L, 108, 5, { c: '#fff', sh: K }); PP.text('MOVES ' + moves + '/' + lv.par, 268, 5, { a: 'r', c: moves <= lv.par ? '#ffd23f' : '#ffb0a0', sh: K }); const fc = lv.fish.filter((_, i) => (P.fish >> i) & 1).length; if (lv.fish.length) PP.text('FISH ' + fc + '/' + lv.fish.length, 148, 5, { c: '#ffb05a', sh: K });
  if (L === 1 && moves === 0) PP.text(PP.isTouch ? 'SWIPE TO SLIDE TO THE IGLOO' : 'ARROW KEYS OR SWIPE TO SLIDE', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 2 && moves === 0) PP.text('COLLECT THE FISH FOR MORE STARS', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 3 && moves === 0) PP.text('SNOW PATCHES STOP YOUR SLIDE', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 7 && moves === 0) PP.text('DON\'T SLIDE INTO HOLES!', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 13 && moves === 0) PP.text('CRACKED ICE BREAKS AFTER YOU CROSS IT', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 21 && moves === 0) PP.text('ARROWS TURN YOU AROUND', W / 2, 190, { a: 'c', c: '#fff', sh: K });
  if (fell) { ART.panel(60, 80, 200, 40, '#24285c'); PP.text('SPLASH!', W / 2, 86, { a: 'c', s: 2, c: '#aee0ff' }); PP.text(PP.isTouch ? 'TAP UNDO OR RESET' : 'PRESS Z TO UNDO OR R TO RESET', W / 2, 106, { a: 'c', c: '#fff' }); }
  if (won) { PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(54, 40, 212, 134, '#24285c'); PP.rect(55, 41, 210, 24, '#8ae06a'); PP.text('HOME SAFE!', W / 2, 46, { a: 'c', s: 2, c: K }); for (let k = 0; k < 3; k++) ART.star(W / 2 - 32 + k * 32, 90, k < won.st && won.t > .15 + k * .15, 1.4); PP.text(!won.all ? 'GET ALL THE FISH FOR MORE STARS' : won.st < 3 ? 'NOW TRY IT IN ' + lv.par + ' MOVES' : 'PERFECT!', W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 146, 80, 20); PP.button('RETRY', 170, 146, 80, 20, { fill: '#b4e4f8' }); }
}
function passed(x, y) { const i = Math.floor(anim.t); return anim.path.slice(0, i + 1).some(p => p[0] === x && p[1] === y); }
PP.loop(update, render);

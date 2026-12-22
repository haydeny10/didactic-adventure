/* Gem Heist - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1a1626'); PP.wide = 'in';
const g = PP.x, K = '#0c0a14', NL = 40, VIS = 4;
let S = PP.load('gem-heist', { open: 1, stars: {} });
const save = () => PP.save('gem-heist', S);
const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
/* guard: path = list of [x,y]; position at time t = path[t % len]; facing = direction to next cell */
function gPos(gd, t) { const p = gd.path, n = p.length; return p[((t % n) + n) % n]; }
function gFace(gd, t) { if (gd.cam) return gd.dirs[Math.floor(t / gd.every) % gd.dirs.length]; const a = gPos(gd, t), b = gPos(gd, t + 1); if (a[0] === b[0] && a[1] === b[1]) return gd.d0; return D4.findIndex(([dx, dy]) => dx === b[0] - a[0] && dy === b[1] - a[1]); }
function sees(lv, gd, t, x, y) { const [gx, gy] = gPos(gd, t); if (gx === x && gy === y) return true; if (lv.grid[y][x] === 'p') return false; const [dx, dy] = D4[gFace(gd, t)]; for (let i = 1; i <= VIS; i++) { const cx = gx + dx * i, cy = gy + dy * i; if (cx < 0 || cy < 0 || cx >= lv.w || cy >= lv.h || lv.grid[cy][cx] === '#' || lv.grid[cy][cx] === 'c' || lv.grid[cy][cx] === 'b') return false; if (cx === x && cy === y) return true; } return false; }
function beam(lv, gd, t) { const [gx, gy] = gPos(gd, t), [dx, dy] = D4[gFace(gd, t)], out = []; for (let i = 1; i <= VIS; i++) { const cx = gx + dx * i, cy = gy + dy * i; if (cx < 0 || cy < 0 || cx >= lv.w || cy >= lv.h || lv.grid[cy][cx] === '#' || lv.grid[cy][cx] === 'c' || lv.grid[cy][cx] === 'b') break; out.push([cx, cy]); } return out; }
function caught(lv, t, x, y, px, py) { for (const gd of lv.guards) { if (sees(lv, gd, t, x, y)) return true; if (px !== undefined && !gd.cam) { const a = gPos(gd, t - 1), b = gPos(gd, t); if (a[0] === x && a[1] === y && b[0] === px && b[1] === py) return true; } } return false; }
const walkable = c => c !== '#' && c !== 'c' && c !== 'b';
function solve(lv, guards) { const P = lv.period, all = (1 << lv.gems.length) - 1, key = (x, y, t, m) => ((m * P + t) * lv.h + y) * lv.w + x, seen = new Set(), q = [[lv.sx, lv.sy, 0, 0, 0]]; seen.add(key(lv.sx, lv.sy, 0, 0)); const save = lv.guards; if (!guards) lv.guards = [];
  try { while (q.length) { const [x, y, t, m, d] = q.shift(); for (let a = 0; a < 5; a++) { const nx = a < 4 ? x + D4[a][0] : x, ny = a < 4 ? y + D4[a][1] : y; if (nx < 0 || ny < 0 || nx >= lv.w || ny >= lv.h || !walkable(lv.grid[ny][nx])) continue; const nt = (t + 1) % P; if (caught(lv, t, nx, ny) || caught(lv, t + 1, nx, ny, x, y)) continue; let nm = m; const gi = lv.gemIdx[ny * lv.w + nx]; if (gi >= 0) nm |= 1 << gi; if (lv.grid[ny][nx] === 'E' && nm === all) return d + 1; const k = key(nx, ny, nt, nm); if (!seen.has(k)) { seen.add(k); q.push([nx, ny, nt, nm, d + 1]); } } } return -1; } finally { lv.guards = save; } }
function makeLevel(L) {
  for (let tries = 0; tries < 3000; tries++) {
    const r = rng(L * 31337 + tries * 911), ri = n => Math.floor(r() * n);
    const w = Math.min(17, 9 + Math.floor(L / 4)), h = Math.min(11, 7 + Math.floor(L / 8)), grid = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.'));
    const nseg = 2 + Math.floor(w * h / 22); for (let i = 0; i < nseg; i++) { const x = 2 + ri(w - 4), y = 2 + ri(h - 4), hz = r() < .5, len = 2 + ri(4); for (let k = 0; k < len; k++) { const cx = hz ? x + k : x, cy = hz ? y : y + k; if (cx > 0 && cy > 0 && cx < w - 1 && cy < h - 1) grid[cy][cx] = r() < .2 ? 'b' : '#'; } }
    const floor = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (grid[y][x] === '.') floor.push([x, y]);
    /* connectivity */ const [sx, sy] = floor[ri(floor.length)]; const seen = new Set([sx + ',' + sy]), st = [[sx, sy]]; while (st.length) { const [x, y] = st.pop(); for (const [dx, dy] of D4) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && grid[y + dy][x + dx] === '.') { seen.add(k); st.push([x + dx, y + dy]); } } } if (seen.size < floor.length * .92) continue;
    const reach = floor.filter(([x, y]) => seen.has(x + ',' + y));
    /* exit on border wall next to a floor cell far from start */ const cand = []; for (let y = 1; y < h - 1; y++) { if (seen.has('1,' + y)) cand.push([0, y]); if (seen.has((w - 2) + ',' + y)) cand.push([w - 1, y]); } for (let x = 1; x < w - 1; x++) { if (seen.has(x + ',1')) cand.push([x, 0]); if (seen.has(x + ',' + (h - 2))) cand.push([x, h - 1]); }
    cand.sort((a, b) => Math.hypot(b[0] - sx, b[1] - sy) - Math.hypot(a[0] - sx, a[1] - sy)); const [ex, ey] = cand[ri(Math.min(4, cand.length))]; grid[ey][ex] = 'E';
    const lv = { w, h, grid, sx, sy, gems: [], gemIdx: new Int8Array(w * h).fill(-1), guards: [], period: 1 };
    const ng = Math.min(3, 1 + Math.floor(L / 12)); for (let i = 0; i < ng; i++) { for (let k = 0; k < 40; k++) { const [x, y] = reach[ri(reach.length)]; if (Math.abs(x - sx) + Math.abs(y - sy) < 4 || lv.gemIdx[y * w + x] >= 0) continue; lv.gemIdx[y * w + x] = lv.gems.length; lv.gems.push([x, y]); break; } }
    if (lv.gems.length < ng) continue;
    const nplants = L > 6 ? Math.min(4, 1 + Math.floor((L - 6) / 9)) : 0; for (let i = 0; i < nplants; i++) { const [x, y] = reach[ri(reach.length)]; if (grid[y][x] === '.' && lv.gemIdx[y * w + x] < 0 && !(x === sx && y === sy)) grid[y][x] = 'p'; }
    /* guards */ const nguard = Math.min(6, 1 + Math.floor(L / 6)), ncam = L > 14 ? Math.min(3, 1 + Math.floor((L - 15) / 10)) : 0; let fail = false;
    for (let i = 0; i < nguard && !fail; i++) { let made = false; for (let k = 0; k < 60 && !made; k++) { const [x, y] = reach[ri(reach.length)]; if (Math.abs(x - sx) + Math.abs(y - sy) < 4) continue; const loop = L > 10 && r() < .35;
        if (loop) { const w2 = 2 + ri(3), h2 = 2 + ri(2); const path = []; for (let a = 0; a < w2; a++) path.push([x + a, y]); for (let b = 1; b < h2; b++) path.push([x + w2 - 1, y + b]); for (let a = w2 - 2; a >= 0; a--) path.push([x + a, y + h2 - 1]); for (let b = h2 - 2; b > 0; b--) path.push([x, y + b]); if (path.every(([px, py]) => px > 0 && py > 0 && px < w - 1 && py < h - 1 && walkable(grid[py][px]) && grid[py][px] !== 'E')) { lv.guards.push({ path, d0: 0 }); made = true; } }
        else { const [dx, dy] = D4[ri(4)]; const run = [[x, y]]; while (run.length < 3 + ri(5)) { const [lx, ly] = run[run.length - 1], nx = lx + dx, ny = ly + dy; if (!walkable(grid[ny][nx]) || grid[ny][nx] === 'E' || grid[ny][nx] === 'p') break; run.push([nx, ny]); } if (run.length >= 3) { const path = run.concat(run.slice(1, -1).reverse()); lv.guards.push({ path, d0: D4.findIndex(d => d[0] === dx && d[1] === dy) }); made = true; } } } if (!made) fail = true; }
    for (let i = 0; i < ncam && !fail; i++) { for (let k = 0; k < 40; k++) { const [x, y] = reach[ri(reach.length)]; if (Math.abs(x - sx) + Math.abs(y - sy) < 4 || grid[y][x] !== '.') continue; const dirs = r() < .5 ? [0, 1, 2, 3] : (r() < .5 ? [0, 2] : [1, 3]); lv.guards.push({ cam: true, path: [[x, y]], dirs, every: 2, d0: dirs[0] }); grid[y][x] = 'c'; break; } }
    if (fail) continue;
    let P = 1; lv.guards.forEach(gd => P = lcm(P, gd.cam ? gd.dirs.length * gd.every : gd.path.length)); if (P > 48) continue; lv.period = P;
    if (caught(lv, 0, sx, sy)) continue;
    const m0 = solve(lv, false), m = solve(lv, true); if (m < 0 || m0 < 0) continue; const want = 6 + Math.floor(L * .6); if (m < Math.min(want, 8 + L / 3) || m > want + 16) continue; if (L > 2 && m < m0 + 1 + Math.floor(L / 10)) continue;
    lv.par = m; return lv;
  }
  return null;
}
/* ---------- state ---------- */
let state = 'menu', L = 1, lv = null, P = null, t = 0, moves = 0, hist = [], won = null, busted = null, page = 0, cs = 14, ox = 0, oy = 0, anim = 0, swipe = null, face = 1;
function load(n) { PP.parts.length = 0; L = n; lv = makeLevel(n); P = { x: lv.sx, y: lv.sy, gems: 0 }; t = 0; moves = 0; hist = []; won = null; busted = null; cs = Math.min(16, Math.floor(300 / lv.w), Math.floor(172 / lv.h)); ox = Math.floor((W - lv.w * cs) / 2); oy = 20 + Math.floor((178 - lv.h * cs) / 2); anim = 1; state = 'play'; }
function act(a) { if (won || busted) return; const nx = a < 4 ? P.x + D4[a][0] : P.x, ny = a < 4 ? P.y + D4[a][1] : P.y; if (nx < 0 || ny < 0 || nx >= lv.w || ny >= lv.h || !walkable(lv.grid[ny][nx])) { PP.sfx('tick'); return; } if (lv.grid[ny][nx] === 'E' && P.gems !== (1 << lv.gems.length) - 1) { PP.sfx('tick'); msg('GRAB ALL THE GEMS FIRST'); return; }
  hist.push({ ...P, t, moves }); if (a === 0) face = 1; if (a === 2) face = -1; const ox2 = P.x, oy2 = P.y; P.x = nx; P.y = ny; moves++; anim = 0; PP.tone({ f: a === 4 ? 200 : 260, d: .03, w: 'triangle', v: .12 });
  if (caught(lv, t, nx, ny)) return bust(); t++; if (caught(lv, t, nx, ny, ox2, oy2)) return bust();
  const gi = lv.gemIdx[ny * lv.w + nx]; if (gi >= 0 && !((P.gems >> gi) & 1)) { P.gems |= 1 << gi; PP.sfx('coin'); PP.burst(ox + nx * cs + cs / 2, oy + ny * cs + cs / 2, 14, ['#5af0ff', '#ff5ad0', '#fff'], 50, .6, 40); }
  if (lv.grid[ny][nx] === 'E') { const st = moves <= lv.par ? 3 : moves <= lv.par + 5 ? 2 : 1; won = { st, t: 0 }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); } }
let msgS = '', msgT = 0; function msg(s) { msgS = s; msgT = 1.4; }
function bust() { busted = { t: 0 }; PP.sfx('lose'); PP.shake(3); }
function undo() { const h = hist.pop(); if (!h) return; P = { x: h.x, y: h.y, gems: h.gems }; t = h.t; moves = h.moves; busted = null; PP.sfx('click'); }
function restart() { P = { x: lv.sx, y: lv.sy, gems: 0 }; t = 0; moves = 0; hist = []; busted = null; won = null; }
const MUS_G = PP.genSong('gem-heist', true);
function update(dt) { PP.playSong(MUS_G); anim = Math.min(1, anim + dt * 10); msgT -= dt;
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 20); } return; }
  if (state === 'levels') { for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 34; if (PP.tapped(x, y, 46, 28) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(10, 176, 40, 16) && page > 0) page--; if (PP.tapped(270, 176, 40, 16) && page < 1) page++; if (PP.tapped(130, 176, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (won) { won.t += dt; if (won.t > .6) { if (PP.tapped(70, 146, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 146, 80, 20)) { PP.sfx('click'); restart(); } } return; }
  if (PP.hit('Escape')) { state = 'levels'; return; }
  if (PP.hit('ArrowRight', 'd')) act(0); if (PP.hit('ArrowDown', 's')) act(1); if (PP.hit('ArrowLeft', 'a')) act(2); if (PP.hit('ArrowUp', 'w')) act(3); if (PP.hit(' ', '.')) act(4); if (PP.hit('z', 'u', 'Backspace')) undo(); if (PP.hit('r')) restart();
  if (PP.tapped(4, 2, 40, 14)) { undo(); return; } if (PP.tapped(48, 2, 44, 14)) { PP.sfx('click'); restart(); return; } if (PP.tapped(96, 2, 40, 14)) { act(4); return; } if (PP.tapped(272, 2, 44, 14)) { state = 'levels'; return; }
  if (PP.ptr.hit && PP.ptr.y > 18) swipe = { x: PP.ptr.x, y: PP.ptr.y };
  if (swipe && PP.ptr.up) { const dx = PP.ptr.x - swipe.x, dy = PP.ptr.y - swipe.y; if (Math.hypot(dx, dy) > 10) act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3)); else { const px = ox + P.x * cs + cs / 2, py = oy + P.y * cs + cs / 2, ex = PP.ptr.x - px, ey = PP.ptr.y - py; if (Math.hypot(ex, ey) < cs * .7) act(4); else act(Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 0 : 2) : (ey > 0 ? 1 : 3)); } swipe = null; }
}
/* ---------- drawing ---------- */
function drawTile(x, y) { const c = lv.grid[y][x], X = ox + x * cs, Y = oy + y * cs, s = cs;
  if (c === '#') { PP.rect(X, Y, s, s, '#3a2e4a'); PP.rect(X, Y, s, 3, '#5a4a6a'); PP.rect(X, Y + s - 1, s, 1, '#2a2036'); return; }
  PP.rect(X, Y, s, s, (x + y) % 2 ? '#4a4258' : '#544a62'); PP.rect(X, Y, s, 1, '#5e5470');
  if (c === 'b') { PP.rect(X + 1, Y + s * .55, s - 2, s * .45, '#6a5a4a'); PP.rect(X + 1, Y + 1, s - 2, s * .55, 'rgba(160,220,255,.35)'); PP.rect(X + 2, Y + 2, 1, s * .4, '#e8f8ff'); g.fillStyle = PP.pick ? ['#ff8ad8', '#ffd23f', '#8affa8'][(x * 3 + y) % 3] : '#fff'; g.fillRect(X + s / 2 - 1, Y + s * .3, 3, 3); return; }
  if (c === 'E') { PP.rect(X + 1, Y + 1, s - 2, s - 2, '#2a8a4a'); PP.rect(X + 3, Y + 3, s - 6, s - 4, '#3ab85a'); PP.text('EXIT', X + s / 2, Y - 8 + (y === 0 ? s + 10 : 0), { a: 'c', c: '#8affa8' }); }
  if (c === 'p') { PP.rect(X + s * .3, Y + s * .6, s * .4, s * .38, '#a85a3a'); g.fillStyle = '#3aa85a'; g.beginPath(); g.arc(X + s / 2, Y + s * .42, s * .38, 0, 7); g.fill(); g.fillStyle = '#5ac87a'; g.beginPath(); g.arc(X + s * .4, Y + s * .35, s * .16, 0, 7); g.fill(); }
  if (c === 'c') { PP.rect(X + 2, Y + 2, s - 4, s - 4, '#4a4a5a'); PP.rect(X + 4, Y + 4, s - 8, s - 8, '#8a8a9a'); PP.rect(X + s / 2 - 1, Y + s / 2 - 1, 2, 2, PP.time % 1 < .5 ? '#ff3a3a' : '#5a1a1a'); } }
function drawGuard(gd, i) { if (gd.cam) return; const [x, y] = gPos(gd, t), [px, py] = gPos(gd, t - 1), e = anim, X = ox + (px + (x - px) * e) * cs + cs / 2, Y = oy + (py + (y - py) * e) * cs + cs / 2, s = cs / 14, f = gFace(gd, t);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X, Y + 5 * s, 4 * s, 1.5 * s, 0, 0, 7); g.fill(); PP.rect(X - 4 * s, Y - 3 * s, 8 * s, 8 * s, '#2a4a9a'); PP.rect(X - 3 * s, Y - 7 * s, 6 * s, 5 * s, '#e8b890'); PP.rect(X - 4 * s, Y - 8 * s, 8 * s, 2 * s, '#1a2a6a'); PP.rect(X - 1 * s, Y - 1 * s, 2 * s, 2 * s, '#ffd23f');
  const [dx, dy] = D4[f]; PP.rect(X + dx * 3 * s - 1, Y + dy * 3 * s - 2, 2, 2, '#ffd23f'); if (dx) { PP.rect(X + dx * 1 * s, Y - 5 * s, s, s, K); } else if (dy > 0) { PP.rect(X - 2 * s, Y - 5 * s, s, s, K); PP.rect(X + 1 * s, Y - 5 * s, s, s, K); } }
function drawThief(X, Y) { const s = cs / 14; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X, Y + 5 * s, 4 * s, 1.5 * s, 0, 0, 7); g.fill(); PP.rect(X - 4 * s, Y - 3 * s, 8 * s, 8 * s, '#7a7a8a'); PP.rect(X - 3 * s, Y + 1 * s, 6 * s, 3 * s, '#c8c8d0'); PP.rect(X - 4 * s, Y - 8 * s, 8 * s, 6 * s, '#8a8a9a'); PP.rect(X - 4 * s, Y - 6 * s, 8 * s, 2 * s, K); PP.rect(X + (face > 0 ? 0 : -2) * s, Y - 6 * s, s, s, '#fff'); PP.rect(X + (face > 0 ? 2 : -1) * s, Y - 6 * s, s, s, '#fff'); PP.rect(X - 4 * s, Y - 10 * s, 2 * s, 2 * s, '#5a5a6a'); PP.rect(X + 2 * s, Y - 10 * s, 2 * s, 2 * s, '#5a5a6a');
  for (let k = 0; k < 3; k++) PP.rect(X - face * (5 + k) * s, Y + (1 - k) * s, 2 * s, 2 * s, k % 2 ? K : '#8a8a9a'); if (P.gems) PP.rect(X + face * 4 * s, Y - 2 * s, 3 * s, 4 * s, '#a87a4a'); }
function drawGem(x, y) { const X = ox + x * cs + cs / 2, Y = oy + y * cs + cs / 2, s = cs / 14; PP.rect(X - 5 * s, Y + 1 * s, 10 * s, 5 * s, '#6a5a4a'); g.fillStyle = 'rgba(180,240,255,.35)'; g.fillRect(X - 5 * s, Y - 6 * s, 10 * s, 7 * s); const b = Math.sin(PP.time * 3 + x) * s; g.fillStyle = '#5af0ff'; g.beginPath(); g.moveTo(X, Y - 5 * s + b); g.lineTo(X + 3 * s, Y - 2 * s + b); g.lineTo(X, Y + 1 * s + b); g.lineTo(X - 3 * s, Y - 2 * s + b); g.fill(); PP.rect(X - 1 * s, Y - 3 * s + b, s, s, '#fff'); }
function render() { PP.pad(state === 'play' && !won && { grid: 2, b: [['WAIT', 'Space'], ['UNDO', 'KeyZ']] });
  g.fillStyle = '#1a1626'; g.fillRect(0, 0, W, H);
  if (state === 'menu') { PP.text('GEM', W / 2, 22, { a: 'c', s: 3, c: '#5af0ff', sh: K }); PP.text('HEIST', W / 2, 48, { a: 'c', s: 3, c: '#fff', sh: K }); cs = 32; P = P || { gems: 1 }; face = 1; g.fillStyle = 'rgba(255,230,120,.18)'; g.beginPath(); g.moveTo(230, 112); g.lineTo(150, 96); g.lineTo(150, 136); g.fill(); drawThief(120 + Math.sin(PP.time * 2) * 6, 118); PP.rect(222, 102, 16, 20, '#2a4a9a'); PP.rect(224, 92, 12, 10, '#e8b890'); PP.rect(222, 90, 16, 4, '#1a2a6a');
    PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 156, { a: 'c', c: '#fff' }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 172, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A HEIST', W / 2, 12, { a: 'c', s: 1.5, c: '#5af0ff', sh: K }); for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 34, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 46, 28, op ? '#3a2e4a' : '#1a1626', op ? '#5af0ff' : '#3a2e4a'); PP.text(op ? String(n) : '-', x + 23, y + 5, { a: 'c', c: op ? '#fff' : '#4a3a5a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 9 + k * 10, y + 16, { c: k < st ? '#ffd23f' : '#2a2036' }); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) drawTile(x, y);
  /* beams: now (solid) and next turn (dashed outline) */ lv.guards.forEach(gd => { beam(lv, gd, t).forEach(([x, y]) => { g.fillStyle = 'rgba(255,224,90,.55)'; g.fillRect(ox + x * cs, oy + y * cs, cs, cs); }); beam(lv, gd, t + 1).forEach(([x, y]) => { g.strokeStyle = 'rgba(255,130,60,.9)'; g.strokeRect(ox + x * cs + 1.5, oy + y * cs + 1.5, cs - 3, cs - 3); }); });
  lv.gems.forEach(([x, y], i) => { if (!((P.gems >> i) & 1)) drawGem(x, y); });
  lv.guards.forEach(gd => { if (gd.cam) { const [x, y] = gd.path[0], [dx, dy] = D4[gFace(gd, t)]; PP.rect(ox + x * cs + cs / 2 + dx * 4 - 1, oy + y * cs + cs / 2 + dy * 4 - 1, 3, 3, '#ffd23f'); } });
  lv.guards.forEach(drawGuard);
  const h0 = hist[hist.length - 1], fx = h0 && anim < 1 ? h0.x + (P.x - h0.x) * anim : P.x, fy = h0 && anim < 1 ? h0.y + (P.y - h0.y) * anim : P.y; drawThief(ox + fx * cs + cs / 2, oy + fy * cs + cs / 2 + 1);
  PP.drawParts();
  PP.button('UNDO', 4, 2, 40, 14, { fill: '#5af0ff', hover: '#9af8ff' }); PP.button('RESET', 48, 2, 44, 14, { fill: '#5af0ff', hover: '#9af8ff' }); PP.button('WAIT', 96, 2, 40, 14, { fill: '#ffd23f' }); PP.button('LEVELS', 272, 2, 44, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  PP.text('LV ' + L, 142, 5, { c: '#fff' }); const gc = lv.gems.filter((_, i) => (P.gems >> i) & 1).length; PP.text('GEMS ' + gc + '/' + lv.gems.length, 176, 5, { c: '#5af0ff' }); PP.text(moves + '/' + lv.par, 268, 5, { a: 'r', c: moves <= lv.par ? '#ffd23f' : '#ff8a8a' });
  const tip = L === 1 ? (PP.isTouch ? 'SWIPE TO SNEAK. GRAB THE GEM, THEN EXIT' : 'ARROWS TO SNEAK. GRAB THE GEM, THEN EXIT') : L === 2 ? 'YELLOW = SEEN NOW. ORANGE = SEEN NEXT TURN' : L === 3 ? 'TAP WAIT OR SPACE TO STAND STILL' : L === 7 ? 'PLANTS HIDE YOU FROM TORCH BEAMS' : L === 15 ? 'CAMERAS TURN EVERY TWO MOVES' : ''; if (tip && moves < 3) PP.text(tip, W / 2, 191, { a: 'c', c: '#fff', sh: K }); if (msgT > 0) PP.text(msgS, W / 2, 100, { a: 'c', c: '#ff8a8a', sh: K, s: 1.5 });
  if (busted) { PP.rect(50, 76, 220, 46, '#000d'); PP.text('CAUGHT!', W / 2, 82, { a: 'c', s: 2.5, c: '#ff5a5a' }); PP.text(PP.isTouch ? 'TAP UNDO OR RESET' : 'Z = UNDO   R = RESET', W / 2, 108, { a: 'c', c: '#fff' }); }
  if (won) { g.fillStyle = '#000b'; g.fillRect(0, 0, W, H); PP.text('CLEAN GETAWAY!', W / 2, 50, { a: 'c', s: 2, c: '#5af0ff', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 82, { a: 'c', s: 3, c: k < won.st && won.t > .15 + k * .15 ? '#ffd23f' : '#2a2036' }); PP.text(won.st < 3 ? 'MOVES ' + moves + '  (3★ = ' + lv.par + ')' : 'PERFECT HEIST IN ' + moves + ' MOVES!', W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 146, 80, 20); PP.button('RETRY', 170, 146, 80, 20, { fill: '#5af0ff', hover: '#9af8ff' }); }
}
PP.loop(update, render);

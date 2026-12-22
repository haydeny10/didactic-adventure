/* Frozen Path - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1e2a4a'); PP.wide = 'in';
const g = PP.x, K = '#10162a', NL = 50;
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
function tile(x, y, c) { const X = ox + x * cs, Y = oy + y * cs, s = cs, broken = lv.crackIdx[y * lv.w + x] >= 0 && (P.cracks >> lv.crackIdx[y * lv.w + x]) & 1;
  if (c === 'o' || broken) { PP.rect(X, Y, s, s, '#1a3a7a'); PP.rect(X + 2, Y + 2 + Math.sin(PP.time * 2 + x) , s - 4, 1, '#3a6ab0'); PP.rect(X, Y, s, 2, '#0e2250'); return; }
  if (c === '*') { PP.rect(X, Y, s, s, '#f4f8ff'); PP.rect(X + 2, Y + 3, 3, 2, '#dce6f8'); PP.rect(X + s - 6, Y + s - 6, 3, 2, '#dce6f8'); return; }
  PP.rect(X, Y, s, s, (x + y) % 2 ? '#a8dcf4' : '#b4e4f8'); if ((x * 7 + y * 3) % 5 === 0) { PP.rect(X + 3, Y + 3, 4, 1, '#e4f6ff'); PP.rect(X + 3, Y + 4, 1, 2, '#e4f6ff'); }
  if (c === 'x') { g.strokeStyle = '#5a8ab0'; g.beginPath(); g.moveTo(X + 3, Y + 4); g.lineTo(X + s / 2, Y + s / 2); g.lineTo(X + s - 3, Y + 5); g.moveTo(X + s / 2, Y + s / 2); g.lineTo(X + s / 2 - 2, Y + s - 3); g.moveTo(X + s / 2, Y + s / 2); g.lineTo(X + s - 4, Y + s - 4); g.stroke(); }
  if (ARW[c] !== undefined) { const [dx, dy] = D4[ARW[c]], cx = X + s / 2, cy = Y + s / 2, b = s * .32; g.fillStyle = '#3a8aff'; g.beginPath(); g.moveTo(cx + dx * b, cy + dy * b); g.lineTo(cx - dx * b + dy * b, cy - dy * b + dx * b); g.lineTo(cx - dx * b - dy * b, cy - dy * b - dx * b); g.fill(); }
  if (c === 'E') { PP.rect(X + 1, Y + s * .35, s - 2, s * .65, '#f4f8ff'); g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(X + s / 2, Y + s * .55, s * .45, Math.PI, 0); g.fill(); PP.rect(X + s * .35, Y + s * .55, s * .3, s * .45, '#2a3a5a'); PP.rect(X + 2, Y + s * .5, s - 4, 1, '#c8d8f0'); PP.rect(X + 3, Y + s * .72, s - 6, 1, '#c8d8f0'); } }
function rock(x, y) { const X = ox + x * cs, Y = oy + y * cs, s = cs; PP.rect(X + 1, Y + 3, s - 2, s - 3, K); PP.rect(X + 2, Y + 3, s - 4, s - 5, '#7a849a'); PP.rect(X + 3, Y + 5, s / 2 - 2, s / 3, '#9aa4ba'); PP.rect(X + 2, Y + 2, s - 4, 3, '#f4f8ff'); PP.rect(X + 4, Y + 5, 2, 1, '#f4f8ff'); }
function drawFish(x, y) { const X = ox + x * cs + cs / 2, Y = oy + y * cs + cs / 2 + Math.sin(PP.time * 4 + x) * 1, u = cs / 16; g.fillStyle = '#ff8a3a'; g.beginPath(); g.ellipse(X, Y, 4 * u, 2.5 * u, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(X + 3 * u, Y); g.lineTo(X + 6.5 * u, Y - 3 * u); g.lineTo(X + 6.5 * u, Y + 3 * u); g.fill(); PP.rect(X - 2.5 * u, Y - 1 * u, Math.max(1, u), Math.max(1, u), K); }
function yeti(px, py, sq) { const s = cs / 16, X = px, Y = py; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X, Y + 7 * s, 5 * s, 1.5 * s, 0, 0, 7); g.fill();
  PP.rect(X - 5 * s, Y - 5 * s + sq, 10 * s, 12 * s - sq, K); PP.rect(X - 4 * s, Y - 6 * s + sq, 8 * s, 13 * s - sq, '#f4f8ff'); PP.rect(X - 3 * s, Y - 3 * s + sq, 6 * s, 4 * s, '#8ac8e8'); PP.rect(X + (face > 0 ? 0 : -2) * s, Y - 2 * s + sq, s, s, K); PP.rect(X + (face > 0 ? 2 : -1) * s, Y - 2 * s + sq, s, s, K); PP.rect(X - 3 * s, Y - 8 * s + sq, 2 * s, 3 * s, '#f4f8ff'); PP.rect(X + 1 * s, Y - 8 * s + sq, 2 * s, 3 * s, '#f4f8ff'); PP.rect(X - 5 * s, Y + 1 * s, 2 * s, 4 * s, '#dce6f8'); PP.rect(X + 3 * s, Y + 1 * s, 2 * s, 4 * s, '#dce6f8'); PP.rect(X - 4 * s, Y + 5 * s, 3 * s, 2 * s, '#ff5a8a'); PP.rect(X + 1 * s, Y + 5 * s, 3 * s, 2 * s, '#ff5a8a'); }
function bg() { g.fillStyle = '#1e2a4a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const x = (i * 83 + PP.time * (4 + i % 3 * 3)) % W, y = (i * 47 + PP.time * (10 + i % 4 * 4)) % H; PP.rect(x, y, 1, 1, '#c8d8f0'); } }
function render() { PP.pad(state === 'play' && !won && { grid: 2, b: [['UNDO', 'KeyZ']] });
  bg();
  if (state === 'menu') { PP.text('FROZEN', W / 2, 24, { a: 'c', s: 3, c: '#b4e4f8', sh: K }); PP.text('PATH', W / 2, 50, { a: 'c', s: 3, c: '#fff', sh: K }); cs = 32; ox = W / 2 - 16; oy = 90; face = 1; const t = PP.time % 3, x = t < 1.5 ? -40 + t * 80 : 80 - (t - 1.5) * 80; yeti(W / 2 + x * .6, 112, 0); PP.rect(40, 130, 240, 3, '#a8dcf4'); PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 152, { a: 'c', c: '#fff' }); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 170, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A LEVEL', W / 2, 10, { a: 'c', s: 1.5, c: '#b4e4f8', sh: K }); for (let i = 0; i < 25; i++) { const n = page * 25 + i + 1, x = 22 + (i % 5) * 56, y = 30 + Math.floor(i / 5) * 28, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 50, 24, op ? '#3a5a8a' : '#1e2a4a', op ? '#b4e4f8' : '#3a4a6a'); PP.text(op ? String(n) : '-', x + 25, y + 4, { a: 'c', c: op ? '#fff' : '#4a5a7a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 10 + k * 11, y + 14, { c: k < st ? '#ffd23f' : '#2a3a5a' }); }
    PP.button('<', 10, 178, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 178, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 178, 60, 16); return; }
  PP.rect(ox - 3, oy - 3, lv.w * cs + 6, lv.h * cs + 6, '#f4f8ff'); PP.rect(ox - 2, oy - 2, lv.w * cs + 4, lv.h * cs + 4, '#6a8ab0');
  for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) tile(x, y, lv.grid[y][x]);
  lv.fish.forEach(([x, y], i) => { if (!((P.fish >> i) & 1) && !(anim && passed(x, y))) drawFish(x, y); });
  for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) if (lv.grid[y][x] === '#') rock(x, y);
  let px = ox + P.x * cs + cs / 2, py = oy + P.y * cs + cs / 2; if (anim) { const i = Math.floor(anim.t), f = anim.t - i, a = anim.path[i], b = anim.path[Math.min(i + 1, anim.path.length - 1)]; px = ox + (a[0] + (b[0] - a[0]) * f) * cs + cs / 2; py = oy + (a[1] + (b[1] - a[1]) * f) * cs + cs / 2; }
  if (!fell) yeti(px, py - 1, 0); PP.drawParts();
  /* HUD */ PP.button('UNDO', 4, 2, 44, 14, { fill: '#b4e4f8', hover: '#d4f0ff' }); PP.button('RESET', 52, 2, 50, 14, { fill: '#b4e4f8', hover: '#d4f0ff' }); PP.button('LEVELS', 272, 2, 44, 14, { fill: '#8aa8d0', hover: '#aac8f0' });
  PP.text('LV ' + L, 108, 5, { c: '#fff' }); PP.text('MOVES ' + moves + '/' + lv.par, 268, 5, { a: 'r', c: moves <= lv.par ? '#ffd23f' : '#ff8a8a' }); const fc = lv.fish.filter((_, i) => (P.fish >> i) & 1).length; if (lv.fish.length) PP.text('FISH ' + fc + '/' + lv.fish.length, 148, 5, { c: '#ff8a3a' });
  if (L === 1 && moves === 0) PP.text(PP.isTouch ? 'SWIPE TO SLIDE TO THE IGLOO' : 'ARROW KEYS OR SWIPE TO SLIDE', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 2 && moves === 0) PP.text('COLLECT THE FISH FOR MORE STARS', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 3 && moves === 0) PP.text('SNOW PATCHES STOP YOUR SLIDE', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 7 && moves === 0) PP.text('DON\'T SLIDE INTO HOLES!', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 13 && moves === 0) PP.text('CRACKED ICE BREAKS AFTER YOU CROSS IT', W / 2, 190, { a: 'c', c: '#fff', sh: K }); if (L === 21 && moves === 0) PP.text('ARROWS TURN YOU AROUND', W / 2, 190, { a: 'c', c: '#fff', sh: K });
  if (fell) { PP.rect(60, 80, 200, 40, '#000c'); PP.text('SPLASH!', W / 2, 86, { a: 'c', s: 2, c: '#aee0ff' }); PP.text(PP.isTouch ? 'TAP UNDO OR RESET' : 'PRESS Z TO UNDO OR R TO RESET', W / 2, 106, { a: 'c', c: '#fff' }); }
  if (won) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('HOME SAFE!', W / 2, 50, { a: 'c', s: 2.5, c: '#b4e4f8', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 84, { a: 'c', s: 3, c: k < won.st && won.t > .15 + k * .15 ? '#ffd23f' : '#2a3a5a' }); PP.text(!won.all ? 'GET ALL THE FISH FOR MORE STARS' : won.st < 3 ? 'NOW TRY IT IN ' + lv.par + ' MOVES' : 'PERFECT!', W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 146, 80, 20); PP.button('RETRY', 170, 146, 80, 20, { fill: '#b4e4f8', hover: '#d4f0ff' }); }
}
function passed(x, y) { const i = Math.floor(anim.t); return anim.path.slice(0, i + 1).some(p => p[0] === x && p[1] === y); }
PP.loop(update, render);

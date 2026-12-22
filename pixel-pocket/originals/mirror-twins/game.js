/* Mirror Twins - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1a1a2e'); PP.wide = 'in';
const g = PP.x, K = '#0c0c18', NL = 40;
let S = PP.load('mirror-twins', { open: 1, stars: {} });
const save = () => PP.save('mirror-twins', S);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function stepOne(room, n, x, y, dx, dy) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= n || ny >= n || room[ny][nx] === '#') return [x, y]; return [nx, ny]; }
function stepBoth(lv, a, b, d) { const [dx, dy] = D4[d]; const na = stepOne(lv.A, lv.n, a[0], a[1], dx, dy), nb = stepOne(lv.B, lv.n, b[0], b[1], -dx, dy); return [na, nb]; }
const deadly = (room, p) => room[p[1]][p[0]] === '^';
function solve(lv) { const n = lv.n, key = (a, b) => ((a[1] * n + a[0]) * n + b[1]) * n + b[0], seen = new Map([[key(lv.sa, lv.sb), 0]]), q = [[lv.sa, lv.sb, 0]];
  while (q.length) { const [a, b, m] = q.shift(); for (let d = 0; d < 4; d++) { const [na, nb] = stepBoth(lv, a, b, d); if (deadly(lv.A, na) || deadly(lv.B, nb)) continue; if (na[0] === lv.ga[0] && na[1] === lv.ga[1] && nb[0] === lv.gb[0] && nb[1] === lv.gb[1]) return m + 1; const k = key(na, nb); if (!seen.has(k)) { seen.set(k, m + 1); q.push([na, nb, m + 1]); } } } return -1; }
function single(room, n, s, gl) { const seen = new Set([s.join()]), q = [[s, 0]]; while (q.length) { const [p, m] = q.shift(); if (p[0] === gl[0] && p[1] === gl[1]) return m; for (const [dx, dy] of D4) { const np = stepOne(room, n, p[0], p[1], dx, dy); if (deadly(room, np) || seen.has(np.join())) continue; seen.add(np.join()); q.push([np, m + 1]); } } return -1; }
function makeLevel(L) {
  for (let tries = 0; tries < 4000; tries++) {
    const r = rng(L * 6151 + tries * 3571), ri = n => Math.floor(r() * n), n = Math.min(9, 5 + Math.floor(L / 6));
    const room = () => { const m = Array.from({ length: n }, () => new Array(n).fill('.')); const nw = Math.floor(n * n * (.14 + r() * .1)); for (let i = 0; i < nw; i++) m[ri(n)][ri(n)] = '#'; if (L > 4) { const ns = Math.min(8, 1 + Math.floor((L - 4) / 4)); for (let i = 0; i < ns; i++) { const x = ri(n), y = ri(n); if (m[y][x] === '.') m[y][x] = '^'; } } return m; };
    const A = room(), B = room(); const free = (m) => { for (let k = 0; k < 100; k++) { const x = ri(n), y = ri(n); if (m[y][x] === '.') return [x, y]; } return null; };
    const sa = free(A), ga = free(A), sb = free(B), gb = free(B); if (!sa || !ga || !sb || !gb || (sa[0] === ga[0] && sa[1] === ga[1]) || (sb[0] === gb[0] && sb[1] === gb[1])) continue;
    const lv = { n, A, B, sa, ga, sb, gb }; const m = solve(lv); if (m < 0) continue; const da = single(A, n, sa, ga), db = single(B, n, sb, gb); if (da < 0 || db < 0) continue;
    const want = 4 + Math.floor(L * .55); if (m < Math.min(want, 5 + L / 4) || m > want + 10) continue; if (L > 2 && m < Math.max(da, db) + 1 + Math.floor(L / 12)) continue;
    lv.par = m; return lv;
  }
  return null;
}
let state = 'menu', L = 1, lv = null, a = null, b = null, moves = 0, hist = [], won = null, dead = null, page = 0, cs = 16, oxA = 0, oxB = 0, oy = 0, anim = 1, prevA = null, prevB = null, swipe = null, bumpA = 0, bumpB = 0;
function load(n) { PP.parts.length = 0; L = n; lv = makeLevel(n); restart(); cs = Math.min(17, Math.floor(150 / lv.n), Math.floor(166 / lv.n)); const rw = lv.n * cs; oxA = Math.floor(W / 2 - 8 - rw); oxB = Math.floor(W / 2 + 8); oy = 24 + Math.floor((168 - rw) / 2); state = 'play'; }
function restart() { a = lv.sa.slice(); b = lv.sb.slice(); moves = 0; hist = []; won = null; dead = null; prevA = a; prevB = b; anim = 1; }
function move(d) { if (won || dead) return; const [na, nb] = stepBoth(lv, a, b, d); if (na[0] === a[0] && na[1] === a[1] && nb[0] === b[0] && nb[1] === b[1]) { bumpA = bumpB = .15; PP.sfx('tick'); return; } hist.push([a, b, moves]); bumpA = na[0] === a[0] && na[1] === a[1] ? .15 : 0; bumpB = nb[0] === b[0] && nb[1] === b[1] ? .15 : 0; prevA = a; prevB = b; a = na; b = nb; moves++; anim = 0; PP.tone({ f: 330, d: .04, w: 'triangle', v: .15 }); PP.tone({ f: 494, d: .04, w: 'triangle', v: .1, at: .02 });
  if (deadly(lv.A, a) || deadly(lv.B, b)) { dead = { t: 0 }; PP.sfx('hit'); PP.shake(3); return; }
  if (a[0] === lv.ga[0] && a[1] === lv.ga[1] && b[0] === lv.gb[0] && b[1] === lv.gb[1]) { const st = moves <= lv.par ? 3 : moves <= lv.par + 4 ? 2 : 1; won = { st, t: 0 }; S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx('win'); [[oxA, a, '#ffb43a'], [oxB, b, '#8ac8ff']].forEach(([ox, p, c]) => PP.burst(ox + p[0] * cs + cs / 2, oy + p[1] * cs + cs / 2, 20, [c, '#fff'], 60, .7, 30)); } }
function undo() { const h = hist.pop(); if (!h) return; [a, b, moves] = h; prevA = a; prevB = b; dead = null; anim = 1; PP.sfx('click'); }
const MUS_G = PP.genSong('mirror-twins', true);
function update(dt) { PP.playSong(MUS_G); anim = Math.min(1, anim + dt * 10); bumpA = Math.max(0, bumpA - dt); bumpB = Math.max(0, bumpB - dt);
  if (state === 'menu') { if (PP.ptr.hit || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; page = Math.floor((S.open - 1) / 20); } return; }
  if (state === 'levels') { for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 34; if (PP.tapped(x, y, 46, 28) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(10, 176, 40, 16) && page > 0) page--; if (PP.tapped(270, 176, 40, 16) && page < 1) page++; if (PP.tapped(130, 176, 60, 16) || PP.hit('Escape')) state = 'menu'; if (PP.hit('Enter', ' ')) load(S.open); return; }
  if (won) { won.t += dt; if (won.t > .6) { if (PP.tapped(70, 146, 80, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); if (L < NL) load(L + 1); else state = 'levels'; } else if (PP.tapped(170, 146, 80, 20)) { PP.sfx('click'); restart(); } } return; }
  if (PP.hit('Escape')) { state = 'levels'; return; }
  if (PP.hit('ArrowRight', 'd')) move(0); if (PP.hit('ArrowLeft', 'a')) move(1); if (PP.hit('ArrowDown', 's')) move(2); if (PP.hit('ArrowUp', 'w')) move(3); if (PP.hit('z', 'u', 'Backspace')) undo(); if (PP.hit('r')) restart();
  if (PP.tapped(4, 2, 44, 14)) { undo(); return; } if (PP.tapped(52, 2, 50, 14)) { PP.sfx('click'); restart(); return; } if (PP.tapped(272, 2, 44, 14)) { state = 'levels'; return; }
  if (PP.ptr.hit && PP.ptr.y > 18) swipe = { x: PP.ptr.x, y: PP.ptr.y };
  if (swipe && PP.ptr.up) { const dx = PP.ptr.x - swipe.x, dy = PP.ptr.y - swipe.y; if (Math.hypot(dx, dy) > 10) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3)); else { const px = oxA + a[0] * cs + cs / 2, py = oy + a[1] * cs + cs / 2, ex = PP.ptr.x - px, ey = PP.ptr.y - py; if (PP.ptr.x < W / 2) move(Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 0 : 1) : (ey > 0 ? 2 : 3)); else { const qx = oxB + b[0] * cs + cs / 2, qy = oy + b[1] * cs + cs / 2, fx = PP.ptr.x - qx, fy = PP.ptr.y - qy; move(Math.abs(fx) > Math.abs(fy) ? (fx > 0 ? 1 : 0) : (fy > 0 ? 2 : 3)); } } swipe = null; }
}
function drawRoom(room, ox, gl, warm) { const n = lv.n; PP.rect(ox - 3, oy - 3, n * cs + 6, n * cs + 6, warm ? '#ffb43a' : '#8ac8ff'); PP.rect(ox - 2, oy - 2, n * cs + 4, n * cs + 4, K);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = ox + x * cs, Y = oy + y * cs, c = room[y][x]; PP.rect(X, Y, cs, cs, warm ? ((x + y) % 2 ? '#3a2a3a' : '#42303e') : ((x + y) % 2 ? '#232a44' : '#28304c'));
    if (c === '#') { PP.rect(X, Y, cs, cs, warm ? '#7a4a3a' : '#3a4a7a'); PP.rect(X, Y, cs, 2, warm ? '#a86a4a' : '#5a6aa8'); PP.rect(X + 2, Y + cs / 2, cs - 4, 1, warm ? '#6a3a2a' : '#2a3a6a'); }
    if (c === '^') { g.fillStyle = '#c8c8d8'; for (let k = 0; k < 3; k++) { const sx = X + 2 + k * (cs - 4) / 3; g.beginPath(); g.moveTo(sx, Y + cs - 3); g.lineTo(sx + (cs - 4) / 6, Y + 4); g.lineTo(sx + (cs - 4) / 3, Y + cs - 3); g.fill(); } } }
  const X = ox + gl[0] * cs + cs / 2, Y = oy + gl[1] * cs + cs / 2, t = PP.time; for (let i = 0; i < 3; i++) { g.strokeStyle = warm ? ['#ffb43a', '#ffd23f', '#fff'][i] : ['#8ac8ff', '#c8e0ff', '#fff'][i]; g.beginPath(); g.arc(X, Y, 2 + ((t * 5 + i * 2) % 6) * cs / 16, 0, 7); g.stroke(); } }
function drawTwin(ox, p, q, warm, bump) { const e = anim, x = ox + (q[0] + (p[0] - q[0]) * e) * cs + cs / 2 + (bump > 0 ? Math.sin(bump * 60) * 1.5 : 0), y = oy + (q[1] + (p[1] - q[1]) * e) * cs + cs / 2 - Math.sin(e * Math.PI) * 2, s = cs / 16;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 6 * s, 4 * s, 1.4 * s, 0, 0, 7); g.fill(); const c1 = warm ? '#ffb43a' : '#8ac8ff', c2 = warm ? '#ff7a3a' : '#5a8ae8';
  PP.rect(x - 4 * s, y - 2 * s, 8 * s, 8 * s, c2); PP.rect(x - 4 * s, y - 7 * s, 8 * s, 6 * s, '#f8e0c8'); PP.rect(x - 2 * s, y - 5 * s, s, s, K); PP.rect(x + 1 * s, y - 5 * s, s, s, K);
  if (warm) { for (let i = 0; i < 6; i++) { const aa = i / 6 * Math.PI - Math.PI, rx = x + Math.cos(aa) * 5 * s, ry = y - 7 * s + Math.sin(aa) * 3 * s; PP.rect(rx - s, ry - s, 2 * s, 2 * s, c1); } } else { PP.rect(x - 5 * s, y - 9 * s, 10 * s, 3 * s, '#c8d8ff'); PP.rect(x + 2 * s, y - 11 * s, 3 * s, 3 * s, '#ffe88a'); } }
function render() { PP.pad(state === 'play' && !won && { grid: 2, b: [['UNDO', 'KeyZ']] });
  g.fillStyle = '#1a1a2e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) PP.rect((i * 71) % W, (i * 37) % H, 1, 1, i % 2 ? '#ffe88a55' : '#8ac8ff55');
  if (state === 'menu') { PP.text('MIRROR', W / 2, 24, { a: 'c', s: 3, c: '#ffb43a', sh: K }); PP.text('TWINS', W / 2, 50, { a: 'c', s: 3, c: '#8ac8ff', sh: K }); cs = 32; oy = 100; anim = 1; const off = Math.sin(PP.time * 2) * 30; PP.rect(W / 2, 90, 1, 50, '#ffffff44'); drawTwin(W / 2 - 60 + off - 16, [0, 0], [0, 0], true, 0); drawTwin(W / 2 + 60 - off - 16, [0, 0], [0, 0], false, 0);
    PP.text(PP.isTouch ? 'TAP TO PLAY' : 'CLICK OR PRESS SPACE', W / 2, 158, { a: 'c', c: '#fff' }); const tot = Object.values(S.stars).reduce((x, y) => x + y, 0); PP.text('★ ' + tot + ' / ' + NL * 3, W / 2, 174, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'levels') { PP.text('CHOOSE A LEVEL', W / 2, 12, { a: 'c', s: 1.5, c: '#ffb43a', sh: K }); for (let i = 0; i < 20; i++) { const n = page * 20 + i + 1, x = 30 + (i % 5) * 54, y = 34 + Math.floor(i / 5) * 34, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 46, 28, op ? '#2a2a4a' : '#1a1a2e', op ? (i % 2 ? '#8ac8ff' : '#ffb43a') : '#2a2a4a'); PP.text(op ? String(n) : '-', x + 23, y + 5, { a: 'c', c: op ? '#fff' : '#3a3a5a' }); for (let k = 0; k < 3; k++) PP.text('★', x + 9 + k * 10, y + 16, { c: k < st ? '#ffd23f' : '#2a2a44' }); }
    PP.button('<', 10, 176, 40, 16, { disabled: page === 0 }); PP.button('>', 270, 176, 40, 16, { disabled: page === 1 }); PP.button('BACK', 130, 176, 60, 16); return; }
  drawRoom(lv.A, oxA, lv.ga, true); drawRoom(lv.B, oxB, lv.gb, false); PP.rect(W / 2 - 1, oy - 6, 2, lv.n * cs + 12, '#ffffff33');
  if (!(dead && deadly(lv.A, a))) drawTwin(oxA, a, prevA, true, bumpA); if (!(dead && deadly(lv.B, b))) drawTwin(oxB, b, prevB, false, bumpB); PP.drawParts();
  PP.button('UNDO', 4, 2, 44, 14, { fill: '#ffb43a', hover: '#ffd06a' }); PP.button('RESET', 52, 2, 50, 14, { fill: '#8ac8ff', hover: '#aad8ff' }); PP.button('LEVELS', 272, 2, 44, 14, { fill: '#8a7aa8', hover: '#aa9ac8' }); PP.text('LEVEL ' + L, 160, 5, { a: 'c', c: '#fff' }); PP.text(moves + '/' + lv.par, 266, 5, { a: 'r', c: moves <= lv.par ? '#ffd23f' : '#ff8a8a' });
  const tip = L === 1 ? 'SOL MOVES YOUR WAY. LUNA MIRRORS HER!' : L === 2 ? 'BOTH TWINS MUST REACH THEIR PORTALS TOGETHER' : L === 3 ? 'BUMP A TWIN INTO A WALL TO GET THEM OUT OF STEP' : L === 5 ? 'NEVER STEP ON THE SPIKES' : ''; if (tip && moves < 4) PP.text(tip, W / 2, 191, { a: 'c', c: '#fff', sh: K });
  if (dead) { PP.rect(60, 80, 200, 40, '#000d'); PP.text('OUCH!', W / 2, 86, { a: 'c', s: 2, c: '#ff8a8a' }); PP.text(PP.isTouch ? 'TAP UNDO OR RESET' : 'Z = UNDO   R = RESET', W / 2, 106, { a: 'c', c: '#fff' }); }
  if (won) { g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('TWINS REUNITED!', W / 2, 50, { a: 'c', s: 2, c: '#ffd23f', sh: K }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 30 + k * 30, 82, { a: 'c', s: 3, c: k < won.st && won.t > .15 + k * .15 ? '#ffd23f' : '#2a2a44' }); PP.text(won.st < 3 ? 'MOVES ' + moves + '  (3★ = ' + lv.par + ')' : 'PERFECT IN ' + moves + ' MOVES!', W / 2, 118, { a: 'c', c: '#fff' }); PP.button(L < NL ? 'NEXT' : 'DONE', 70, 146, 80, 20); PP.button('RETRY', 170, 146, 80, 20, { fill: '#8ac8ff', hover: '#aad8ff' }); }
}
PP.loop(update, render);

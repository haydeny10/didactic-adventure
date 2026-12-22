/* Peg Solitaire - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#2a1a12');
const g = PP.x, K = '#120a06';
const LV = [{"n": "CROSS", "rows": ["  ...  ", "  .o.  ", "..ooo..", "...o...", "...o...", "  ...  ", "  ...  "], "hex": false, "t": [3, 3]}, {"n": "PLUS", "rows": ["  ...  ", "  .o.  ", "...o...", ".ooooo.", "...o...", "  .o.  ", "  ...  "], "hex": false, "t": [3, 3]}, {"n": "FIREPLACE", "rows": ["  ooo  ", "  ooo  ", "..ooo..", "..o.o..", ".......", "  ...  ", "  ...  "], "hex": false, "t": [3, 3]}, {"n": "PYRAMID", "rows": ["  ...  ", "  .o.  ", "..ooo..", ".ooooo.", "ooooooo", "  ...  ", "  ...  "], "hex": false, "t": [3, 3]}, {"n": "ARROW", "rows": ["  .o.  ", "  ooo  ", ".ooooo.", "...o...", "...o...", "  ooo  ", "  ooo  "], "hex": false, "t": [3, 3]}, {"n": "DIAMOND", "rows": ["  .o.  ", "  ooo  ", ".ooooo.", "ooo.ooo", ".ooooo.", "  ooo  ", "  .o.  "], "hex": false, "t": [3, 3]}, {"n": "TRIANGLE", "rows": [".    ", "oo   ", "ooo  ", "oooo ", "ooooo"], "hex": true, "t": null}, {"n": "WINDMILL", "rows": ["  ooo  ", "  o.o  ", ".o.o.oo", ".oooooo", ".o.....", "  oo.  ", "  oo.  "], "hex": false, "t": [3, 3]}, {"n": "OFF CENTRE", "rows": ["  .o.  ", "  ooo  ", "ooooo.o", ".ooooo.", "o.o.oo.", "  ooo  ", "  .oo  "], "hex": false, "t": [2, 3]}, {"n": "BIG TRIANGLE", "rows": [".     ", "oo    ", "ooo   ", "oooo  ", "ooooo ", "oooooo"], "hex": true, "t": null}, {"n": "CLASSIC", "rows": ["  ooo  ", "  ooo  ", "ooooooo", "ooo.ooo", "ooooooo", "  ooo  ", "  ooo  "], "hex": false, "t": [3, 3]}, {"n": "GRAND BOARD", "rows": ["  oo.  ", " .ooo. ", "oooo.o.", "ooooooo", "ooooooo", " ooo.o ", "  .oo  "], "hex": false, "t": [3, 3]}];
const NL = LV.length;
let S = PP.load('peg-solitaire', { open: 1, stars: {} });
const save = () => PP.save('peg-solitaire', S);
const COLS = [['#ff5a5a', '#a02a2a'], ['#5ab4ff', '#2a5aa0'], ['#7ae07a', '#2a8a3a'], ['#ffd23f', '#b07a10'], ['#c98cff', '#6a3aa0'], ['#ff9a3a', '#a04a10']];
const marbles = COLS.map(([a, b]) => { const c = document.createElement('canvas'); c.width = c.height = 14; const x = c.getContext('2d'); x.fillStyle = '#00000055'; x.beginPath(); x.arc(7.5, 8.5, 6, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(7, 7, 6, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(6.5, 6.5, 4.6, 0, 7); x.fill(); x.fillStyle = '#ffffffcc'; x.fillRect(4, 3, 3, 2); x.fillRect(3, 4, 2, 2); return c; });
let state = 'menu', L = 1, cells = [], dirs, sel = -1, hist = [], anim = null, ended = null, tt = 0, tray = 0, cs = 22, ox = 0, oy = 0, hexa = false, target = null;
function load(n) { L = n; const lv = LV[n - 1]; hexa = lv.hex; target = lv.t; cells = []; const rows = lv.rows, R = rows.length, C = Math.max(...rows.map(r => r.length));
  cs = hexa ? Math.min(26, 160 / R) : Math.min(24, 168 / Math.max(R, C)); const bw = hexa ? R * cs : C * cs, bh = R * cs * (hexa ? .88 : 1); ox = 160 - bw / 2; oy = 22 + (170 - bh) / 2;
  rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === ' ') return; const x = hexa ? 160 + (c - r / 2) * cs : ox + c * cs + cs / 2, y = hexa ? oy + r * cs * .88 + cs / 2 : oy + r * cs + cs / 2; cells.push({ r, c, x, y, peg: ch === 'o', col: (r * 3 + c * 5 + n) % COLS.length }); }));
  dirs = hexa ? [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]] : [[0, 1], [0, -1], [1, 0], [-1, 0]]; sel = -1; hist = []; anim = null; ended = null; tray = 0; PP.parts.length = 0; state = 'play'; }
const find = (r, c) => cells.findIndex(k => k.r === r && k.c === c);
function jumps(i) { const k = cells[i], out = []; if (!k.peg) return out; for (const [dr, dc] of dirs) { const m = find(k.r + dr, k.c + dc), t = find(k.r + 2 * dr, k.c + 2 * dc); if (m >= 0 && t >= 0 && cells[m].peg && !cells[t].peg) out.push({ m, t }); } return out; }
const pegs = () => cells.filter(k => k.peg).length;
const anyMove = () => cells.some((k, i) => jumps(i).length);
function starsNow() { const n = pegs(); if (n === 1) { const k = cells.find(k => k.peg); return !target || (k.r === target[0] && k.c === target[1]) ? 3 : 2; } return n <= 3 ? 1 : 0; }
function doJump(i, j) { hist.push(cells.map(k => k.peg)); const a = cells[i], m = cells[j.m], t = cells[j.t]; a.peg = false; anim = { from: a, to: t, mid: m, col: a.col, t: 0 }; sel = -1; }
function land() { const { to, mid, col } = anim; to.peg = true; to.col = col; mid.peg = false; tray++; PP.tone({ f: 700 + tray * 12, d: .05, w: 'square', v: .06 }); setTimeout(() => PP.tone({ f: 420, d: .08, w: 'triangle', v: .08 }), 40); PP.burst(mid.x, mid.y, 6, [COLS[mid.col][0], '#fff'], 40, .5, 80); anim = null;
  if (!anyMove()) { const st = starsNow(); ended = { st, t: 0, n: pegs() }; if (st) { S.stars['l' + L] = Math.max(S.stars['l' + L] || 0, st); S.open = Math.max(S.open, Math.min(NL, L + 1)); save(); PP.sfx(st === 3 ? 'win' : 'power'); } else PP.sfx('lose'); } }
const MUS_G = PP.genSong('peg-solitaire', true);
function update(dt) { PP.playSong(MUS_G); tt += dt;
  if (state === 'menu') { if (PP.tapped(110, 130, 100, 22) || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'levels'; } return; }
  if (state === 'levels') { for (let i = 0; i < NL; i++) { const x = 16 + (i % 4) * 74, y = 34 + Math.floor(i / 4) * 44, n = i + 1; if (PP.tapped(x, y, 66, 38) && n <= S.open) { PP.sfx('click'); load(n); } } if (PP.tapped(130, 178, 60, 16) || PP.hit('Escape')) state = 'menu'; return; }
  if (anim) { anim.t += dt / .22; if (anim.t >= 1) land(); return; }
  if (ended) { ended.t += dt; if (ended.t > .8) { if (ended.st && PP.tapped(60, 170, 64, 20) && L < NL) { PP.sfx('click'); load(L + 1); } else if (PP.tapped(128, 170, 64, 20) || PP.hit('r')) { PP.sfx('click'); load(L); } else if (PP.tapped(196, 170, 64, 20) || PP.hit('Escape')) { PP.sfx('click'); state = 'levels'; } else if (PP.tapped(4, 178, 50, 16) && hist.length) { ended = null; undo(); } } return; }
  if (PP.tapped(266, 178, 50, 16) || PP.hit('Escape')) { state = 'levels'; return; }
  if ((PP.tapped(4, 178, 50, 16) || PP.hit('z', 'u')) && hist.length) { undo(); return; }
  if (PP.tapped(4, 158, 50, 16) || PP.hit('r')) { load(L); PP.sfx('click'); return; }
  if (PP.ptr.hit) { let best = -1, bd = cs * .55; cells.forEach((k, i) => { const d = Math.hypot(k.x - PP.ptr.x, k.y - PP.ptr.y); if (d < bd) { bd = d; best = i; } }); if (best < 0) { sel = -1; return; }
    if (cells[best].peg) { const js = jumps(best); if (js.length === 1 && sel === best) { doJump(best, js[0]); return; } sel = js.length ? best : -1; if (js.length) PP.sfx('tick'); else PP.tone({ f: 160, d: .08, w: 'triangle', v: .05 }); return; }
    if (sel >= 0) { const j = jumps(sel).find(j => j.t === best); if (j) doJump(sel, j); else sel = -1; } }
}
function undo() { const h = hist.pop(); cells.forEach((k, i) => k.peg = h[i]); tray--; sel = -1; PP.sfx('click'); }
function wood() { g.fillStyle = '#3a2416'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 5) { g.fillStyle = y % 10 ? '#3e2818' : '#36210f'; g.fillRect(0, y, W, 2); } }
function boardBg() { g.fillStyle = '#00000050'; g.beginPath(); g.ellipse(162, 110, 92, 88, 0, 0, 7); g.fill(); g.fillStyle = '#a8703c'; g.beginPath(); g.ellipse(160, 107, 90, 86, 0, 0, 7); g.fill(); g.fillStyle = '#c08448'; g.beginPath(); g.ellipse(160, 106, 86, 82, 0, 0, 7); g.fill(); g.strokeStyle = '#b07840'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(160, 106, 20 + k * 11, 18 + k * 10, 0, 0, 7); g.stroke(); } }
function hole(k, isT) { g.fillStyle = '#6a4220'; g.beginPath(); g.arc(k.x, k.y, 5, 0, 7); g.fill(); g.fillStyle = '#4a2c14'; g.beginPath(); g.arc(k.x - .5, k.y - .5, 4, 0, 7); g.fill(); if (isT) { g.strokeStyle = `rgba(255,210,63,${.5 + Math.sin(tt * 3) * .3})`; g.beginPath(); g.arc(k.x, k.y, 7.5, 0, 7); g.stroke(); } }
function render() { wood();
  if (state === 'menu') { boardBg(); const demo = [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [0, 2]]; demo.forEach(([a, b], i) => { const x = 160 + a * 22, y = 96 + b * 22 - 20; g.drawImage(marbles[i % 6], x - 7, y - 7 + Math.sin(tt * 2 + i) * 1.5); }); PP.text('PEG', 160, 14, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('SOLITAIRE', 160, 40, { a: 'c', s: 2, c: '#fff3e0', sh: K }); PP.button('PLAY', 110, 130, 100, 22); const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); PP.text('★ ' + tot + ' / ' + NL * 3, 160, 162, { a: 'c', c: '#ffd23f', sh: K }); PP.text('JUMP MARBLES. LEAVE JUST ONE.', 160, 180, { a: 'c', c: '#e8d0b0', sh: K }); return; }
  if (state === 'levels') { PP.text('CHOOSE A BOARD', W / 2, 10, { a: 'c', s: 1.5, c: '#ffd23f', sh: K }); for (let i = 0; i < NL; i++) { const x = 16 + (i % 4) * 74, y = 34 + Math.floor(i / 4) * 44, n = i + 1, op = n <= S.open, st = S.stars['l' + n] || 0; PP.box(x, y, 66, 38, op ? '#6a4220' : '#2a1a10', op ? '#ffd23f' : '#4a3a2a'); PP.text(op ? LV[i].n : '-', x + 33, y + 6, { a: 'c', c: op ? '#fff3e0' : '#5a4a3a' }); PP.text(op ? LV[i].rows.join('').split('o').length - 1 + ' MARBLES' : '', x + 33, y + 16, { a: 'c', c: '#c8a878' }); for (let k = 0; k < 3; k++) PP.text('★', x + 23 + k * 8, y + 27, { c: k < st ? '#ffd23f' : '#3a2a1a' }); } PP.button('BACK', 130, 178, 60, 16); return; }
  boardBg();
  cells.forEach(k => hole(k, target && k.r === target[0] && k.c === target[1]));
  const js = sel >= 0 ? jumps(sel) : [];
  js.forEach(j => { const k = cells[j.t]; g.fillStyle = `rgba(255,210,63,${.55 + Math.sin(tt * 7) * .3})`; g.beginPath(); g.arc(k.x, k.y, 3.5, 0, 7); g.fill(); });
  cells.forEach((k, i) => { if (!k.peg) return; if (i === sel) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(k.x, k.y, 8.5, 0, 7); g.fill(); } g.drawImage(marbles[k.col], Math.round(k.x - 7), Math.round(k.y - 7 - (i === sel ? 1 : 0))); });
  if (anim) { const { from, to, col, t } = anim, e = t * t * (3 - 2 * t); g.drawImage(marbles[col], Math.round(from.x + (to.x - from.x) * e - 7), Math.round(from.y + (to.y - from.y) * e - 7 - Math.sin(t * Math.PI) * 10)); }
  PP.drawParts();
  PP.rect(0, 0, W, 16, '#0008'); PP.text(L + '. ' + LV[L - 1].n, 6, 4, { c: '#ffd23f' }); PP.text('MARBLES LEFT ' + pegs(), W - 6, 4, { a: 'r', c: '#fff3e0' });
  PP.button('RESET', 4, 158, 50, 16, { fill: '#c8a878', hover: '#e0c090' }); PP.button('UNDO', 4, 178, 50, 16, { fill: '#9ab8ff', hover: '#bacfff', disabled: !hist.length }); PP.button('BOARDS', 266, 178, 50, 16, { fill: '#8a7aa8', hover: '#aa9ac8' });
  (target ? ['FINISH ON', 'THE GOLD', 'RING'] : ['LEAVE ONE', 'MARBLE']).forEach((l, i) => PP.text(l, 290, 24 + i * 10, { a: 'c', c: '#e8d0b0' }));
  if (L === 1 && !hist.length) PP.text(sel < 0 ? 'TAP A MARBLE' : 'TAP A GOLD SPOT', 32, 30, { a: 'c', c: '#fff', sh: K }), PP.text(sel < 0 ? '' : 'TO JUMP THERE', 32, 40, { a: 'c', c: '#fff', sh: K });
  // tray
  for (let k = 0; k < Math.min(tray, 24); k++) g.drawImage(marbles[k % 6], 270 + (k % 3) * 14, 64 + Math.floor(k / 3) * 12);
  if (ended && ended.t > .5) { g.fillStyle = '#000c'; g.fillRect(40, 96, 240, 100); const st = ended.st; PP.text(st === 3 ? 'PERFECT!' : st === 2 ? 'ONE LEFT!' : st === 1 ? 'NICE TRY' : 'NO MOVES LEFT', W / 2, 104, { a: 'c', s: 2, c: st ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text(ended.n + (ended.n === 1 ? ' MARBLE' : ' MARBLES') + ' LEFT' + (st === 2 && target ? ' (NOT ON THE RING)' : ''), W / 2, 126, { a: 'c', c: '#fff3e0' }); for (let k = 0; k < 3; k++) PP.text('★', W / 2 - 16 + k * 16, 140, { a: 'c', s: 1.5, c: k < st ? '#ffd23f' : '#4a3a2a' }); PP.text(st ? '' : 'GET 3 OR FEWER TO PASS', W / 2, 156, { a: 'c', c: '#c8a878' }); if (st && L < NL) PP.button('NEXT', 60, 170, 64, 20); PP.button('RETRY', 128, 170, 64, 20, { fill: '#c8a878', hover: '#e0c090' }); PP.button('BOARDS', 196, 170, 64, 20, { fill: '#9ab8ff', hover: '#bacfff' }); }
}
PP.loop(update, render);

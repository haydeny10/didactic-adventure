/* Fox and Geese - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#101a34');
const g = PP.x, K = '#0a0a18';
let S = PP.load('fox-and-geese', { diff: 1, wins: { g: [0, 0, 0], f: [0, 0, 0] } });
const save = () => PP.save('fox-and-geese', S);
// board: 33 points on a cross
const P = [], IDX = {};
for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if ((c >= 2 && c <= 4) || (r >= 2 && r <= 4)) { IDX[c + ',' + r] = P.length; P.push({ c, r }); }
const at = (c, r) => IDX[c + ',' + r] ?? -1;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
const NB = P.map(({ c, r }) => DIRS.map(([dx, dy]) => { if (dx && dy && (c + r) % 2) return -1; return at(c + dx, r + dy); }));
const JP = P.map((p, i) => DIRS.map((d, k) => { const q = NB[i][k]; return q < 0 ? -1 : NB[q][k]; }));
const NEED = 6, DAWN = 130;
const SP = 24, BX = 160 - 3 * SP, BY = 26;
const px = i => BX + P[i].c * SP, py = i => BY + P[i].r * SP;
const goose = PP.sprite(['..ww....', '.okw....', 'oow.....', '..ww....', '..wwwww.', '.wwwwwwg', '.wwwwggg', '..wwwgg.', '...o.o..'], { w: '#f6f6f6', g: '#bfc4d8', o: '#ff9a2a', k: '#1e1e2e' }, 2);
const gooseR = PP.flip(goose);
const fox = PP.sprite(['o......o', 'oo....oo', 'oooooooo', 'okooooko', 'wwooooww', '.wwkkww.', '..wwww..', '.oooooo.', 'oooooooo', '.oo..oo.'], { o: '#ff7a2a', w: '#fff3e0', k: '#1e1e2e' }, 2);
let state = 'menu', mode = 'g', B, turn, caps, gm, hist, sel = -1, chain = false, aiT = 0, ended = null, tt = 0, show = [], msg = '', msgT = 0;
const snow = []; for (let i = 0; i < 70; i++) snow.push({ x: Math.random() * W, y: Math.random() * H, s: .3 + Math.random() });
function newGame(m) { mode = m; B = new Array(33).fill(0); for (let i = 0; i < 33; i++) if (P[i].r < 2 || (P[i].r === 2)) B[i] = 1; B[at(3, 5)] = 2; turn = 'g'; caps = 0; gm = 0; hist = []; sel = -1; chain = false; ended = null; aiT = .6; show = P.map((p, i) => ({ x: px(i), y: py(i) })); state = 'play'; }
const foxAt = b => b.indexOf(2);
function gooseMoves(b) { const m = []; for (let i = 0; i < 33; i++) if (b[i] === 1) for (let k = 0; k < 8; k++) { if (DIRS[k][1] < 0) continue; const q = NB[i][k]; if (q >= 0 && !b[q]) m.push([i, q]); } return m; }
function foxSteps(b, f) { const m = []; for (let k = 0; k < 8; k++) { const q = NB[f][k]; if (q >= 0 && !b[q]) m.push([f, q]); } return m; }
function foxJumps(b, f) { const m = []; for (let k = 0; k < 8; k++) { const q = NB[f][k], j = JP[f][k]; if (q >= 0 && j >= 0 && b[q] === 1 && !b[j]) m.push([f, j, q]); } return m; }
function foxSeqs(b, f, path, caps, out) { const js = foxJumps(b, f); let any = false; for (const [, j, q] of js) { any = true; b[q] = 0; b[f] = 0; b[j] = 2; foxSeqs(b, j, path.concat(j), caps.concat(q), out); b[j] = 0; b[f] = 2; b[q] = 1; } if (!any && caps.length) out.push({ path, caps }); }
function foxMoves(b) { const f = foxAt(b), out = []; foxSeqs(b, f, [f], [], out); foxSteps(b, f).forEach(([a, q]) => out.push({ path: [a, q], caps: [] })); return out; }
function evalB(b, c, gmv) { const f = foxAt(b); let mob = foxSteps(b, f).length + foxJumps(b, f).length * 3; if (c >= NEED) return 9999; if (!foxSteps(b, f).length && !foxJumps(b, f).length) return -9999; if (gmv >= DAWN) return 9000; let adv = 0, lone = 0; for (let i = 0; i < 33; i++) if (b[i] === 1) { adv += P[i].r; let nb = 0; for (let k = 0; k < 4; k++) { const q = NB[i][k]; if (q < 0 || b[q] === 1) nb++; } if (nb === 0) lone++; } const seen = new Uint8Array(33), st = [f]; seen[f] = 1; let area = 0; while (st.length) { const x = st.pop(); area++; for (let k = 0; k < 8; k++) { const q = NB[x][k]; if (q >= 0 && !seen[q] && !b[q]) { seen[q] = 1; st.push(q); } } } return c * 150 + mob * 6 + area * 5 - adv * 1 + lone * 6 + gmv * .3; }
function search(b, c, gmv, side, d, a, be) { const f = foxAt(b); if (c >= NEED || gmv >= DAWN) return evalB(b, c, gmv); if (d === 0) return evalB(b, c, gmv);
  if (side === 'f') { const ms = foxMoves(b); if (!ms.length) return -9999 - d; let best = -1e9; for (const m of ms) { const e = m.path[m.path.length - 1]; b[f] = 0; m.caps.forEach(q => b[q] = 0); b[e] = 2; const v = search(b, c + m.caps.length, gmv, 'g', d - 1, a, be); b[e] = 0; m.caps.forEach(q => b[q] = 1); b[f] = 2; if (v > best) best = v; if (best > a) a = best; if (a >= be) break; } return best; }
  const ms = gooseMoves(b); if (!ms.length) return 9999 + d; let best = 1e9; for (const [i, q] of ms) { b[i] = 0; b[q] = 1; const v = search(b, c, gmv + 1, 'f', d - 1, a, be); b[q] = 0; b[i] = 1; if (v < best) best = v; if (best < be) be = best; if (a >= be) break; } return best; }
const DEPTH = [2, 4, 6];
function aiMove() { const d = DEPTH[S.diff], b = B.slice(), noise = [40, 8, 0][S.diff];
  if (turn === 'f') { const ms = foxMoves(b), f = foxAt(b); let best = null, bv = -1e9; for (const m of ms) { const e = m.path[m.path.length - 1]; b[f] = 0; m.caps.forEach(q => b[q] = 0); b[e] = 2; const v = search(b, caps + m.caps.length, gm, 'g', d - 1, -1e9, 1e9) + Math.random() * noise; b[e] = 0; m.caps.forEach(q => b[q] = 1); b[f] = 2; if (v > bv) { bv = v; best = m; } } return best; }
  const ms = gooseMoves(b); let best = null, bv = 1e9; for (const [i, q] of ms) { b[i] = 0; b[q] = 1; const v = search(b, caps, gm + 1, 'f', d - 1, -1e9, 1e9) - Math.random() * noise; b[q] = 0; b[i] = 1; if (v < bv) { bv = v; best = [i, q]; } } return best; }
let anim = null; // {pieces:[{from,to,t}], queue}
function moveShow(i, q) { show[q] = { x: px(i), y: py(i) }; }
function pushHist() { hist.push({ B: B.slice(), turn, caps, gm }); }
function doGoose(i, q) { B[i] = 0; B[q] = 1; moveShow(i, q); gm++; PP.tone({ f: 520, e: 620, d: .06, w: 'square', v: .06 }); endTurn(); }
function foxStep(f, q, capq) { B[f] = 0; B[q] = 2; moveShow(f, q); if (capq >= 0) { B[capq] = 0; caps++; PP.sfx('hit'); PP.burst(px(capq), py(capq), 12, ['#fff', '#e8e8f0', '#ff9a2a'], 50, .6, 60); PP.floatText('HONK!', px(capq), py(capq) - 8, '#fff'); } else PP.tone({ f: 300, e: 220, d: .07, w: 'triangle', v: .08 }); }
function endTurn() { chain = false; sel = -1; turn = turn === 'g' ? 'f' : 'g'; aiT = .5; checkEnd(); }
function checkEnd() { const f = foxAt(B); let w = null, why = '';
  if (caps >= NEED) { w = 'f'; why = 'THE FOX CAUGHT ' + NEED + ' GEESE'; }
  else if (gm >= DAWN && turn === 'f') { w = 'f'; why = 'DAWN BROKE AND THE FOX SLIPPED AWAY'; }
  else if (turn === 'f' && !foxMoves(B).length) { w = 'g'; why = 'THE GEESE TRAPPED THE FOX'; }
  else if (turn === 'g' && !gooseMoves(B).length) { w = 'f'; why = 'THE GEESE HAVE NO MOVES LEFT'; }
  if (!w) return; ended = { w, why, t: 0 }; const human = mode === '2' ? null : mode; if (human) { if (w === human) { S.wins[human][S.diff]++; save(); PP.sfx('win'); } else PP.sfx('lose'); } else PP.sfx('win'); }
const humanTurn = () => !ended && (mode === '2' || turn === mode);
function targets(i) { if (B[i] === 1) return gooseMoves(B).filter(m => m[0] === i).map(m => ({ to: m[1], cap: -1 })); const js = foxJumps(B, i).map(m => ({ to: m[1], cap: m[2] })); if (chain) return js; return js.concat(foxSteps(B, i).map(m => ({ to: m[1], cap: -1 }))); }
function nearest(x, y) { let b = -1, bd = 11; for (let i = 0; i < 33; i++) { const d = Math.hypot(px(i) - x, py(i) - y); if (d < bd) { bd = d; b = i; } } return b; }
const MUS_G = PP.genSong('fox-and-geese', true);
function update(dt) { PP.playSong(MUS_G); tt += dt; msgT = Math.max(0, msgT - dt); snow.forEach(s => { s.y += s.s * 8 * dt; s.x += Math.sin(tt + s.y * .05) * 3 * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } });
  if (state === 'menu') { if (PP.tapped(18, 92, 120, 20)) { PP.sfx('click'); newGame('g'); } else if (PP.tapped(18, 118, 120, 20)) { PP.sfx('click'); newGame('f'); } else if (PP.tapped(18, 144, 120, 20)) { PP.sfx('click'); newGame('2'); } for (let k = 0; k < 3; k++) if (PP.tapped(18 + k * 41, 176, 38, 14)) { S.diff = k; save(); PP.sfx('click'); } return; }
  if (state === 'rules') { if (PP.ptr.hit || PP.hit(' ', 'Escape')) state = 'play'; return; }
  for (let i = 0; i < 33; i++) { const s = show[i]; s.x += (px(i) - s.x) * Math.min(1, dt * 12); s.y += (py(i) - s.y) * Math.min(1, dt * 12); }
  if (ended) { ended.t += dt; if (ended.t > 1 && (PP.tapped(90, 160, 66, 20) || PP.hit(' ', 'Enter'))) { PP.sfx('click'); newGame(mode); } else if (ended.t > 1 && PP.tapped(164, 160, 66, 20)) { PP.sfx('click'); state = 'menu'; } return; }
  if (PP.tapped(274, 178, 42, 16) || PP.hit('Escape')) { state = 'menu'; return; }
  if (PP.tapped(274, 158, 42, 16)) { state = 'rules'; return; }
  if (mode !== '2' && PP.tapped(4, 178, 42, 16) && hist.length) { let h; do { h = hist.pop(); } while (hist.length && h.turn !== mode); if (h.turn === mode) { B = h.B; turn = h.turn; caps = h.caps; gm = h.gm; sel = -1; chain = false; show = P.map((p, i) => ({ x: px(i), y: py(i) })); PP.sfx('click'); } return; }
  if (!humanTurn()) { aiT -= dt; if (aiT <= 0) { pushHist(); const m = aiMove(); if (!m) { checkEnd(); return; } if (turn === 'g') doGoose(m[0], m[1]); else { const run = (k) => { if (ended) return; foxStep(m.path[k - 1], m.path[k], m.caps[k - 1] ?? -1); if (k + 1 < m.path.length) { setTimeout(() => run(k + 1), 300); } else endTurn(); }; turn = 'x'; run(1); } } return; }
  if (chain && PP.tapped(122, 182, 76, 14)) { endTurn(); return; }
  if (PP.ptr.hit) { const i = nearest(PP.ptr.x, PP.ptr.y); if (i < 0) { if (!chain) sel = -1; return; }
    const piece = turn === 'g' ? 1 : 2;
    if (B[i] === piece && !chain) { sel = targets(i).length ? i : -1; if (sel < 0) { msg = 'THAT ONE CANNOT MOVE'; msgT = 1.2; } else PP.sfx('tick'); return; }
    if (sel >= 0) { const t = targets(sel).find(t => t.to === i); if (t) { if (!chain) pushHist(); if (turn === 'g') doGoose(sel, i); else { foxStep(sel, i, t.cap); if (t.cap >= 0 && foxJumps(B, i).length && caps < NEED) { chain = true; sel = i; } else endTurn(); } } else if (!chain) sel = -1; } }
}
function bg() { const k = Math.min(1, gm / DAWN || 0), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgb(${16 + k * 40},${26 + k * 30},${52 + k * 40})`); gr.addColorStop(1, `rgb(${40 + k * 140},${46 + k * 70},${90 + k * 20})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = `rgba(255,250,220,${.8 - k * .6})`; g.beginPath(); g.arc(34, 30, 9, 0, 7); g.fill(); g.fillStyle = `rgb(${16 + k * 40},${26 + k * 30},${52 + k * 40})`; g.beginPath(); g.arc(38, 27, 8, 0, 7); g.fill();
  g.fillStyle = '#dfe6f4'; g.fillRect(0, 176, W, 24); g.fillStyle = '#c4cde4'; for (let x = 0; x < W; x += 16) g.fillRect(x, 176 + (x * 7 % 5), 10, 2);
  // fence and barn
  PP.rect(250, 120, 56, 56, '#8a2a2a'); g.fillStyle = '#5a1a1a'; g.beginPath(); g.moveTo(244, 122); g.lineTo(278, 96); g.lineTo(312, 122); g.fill(); PP.rect(270, 148, 16, 28, '#4a1414'); PP.rect(266, 128, 24, 2, '#fff'); PP.rect(277, 120, 2, 18, '#fff'); g.fillStyle = '#f4f6ff'; g.beginPath(); g.moveTo(244, 122); g.lineTo(278, 96); g.lineTo(312, 122); g.lineTo(308, 122); g.lineTo(278, 100); g.lineTo(248, 122); g.fill();
  for (let x = 4; x < 72; x += 12) { PP.rect(x, 160, 3, 18, '#6a4a2a'); } PP.rect(0, 164, 74, 2, '#6a4a2a'); PP.rect(0, 171, 74, 2, '#6a4a2a');
  snow.forEach(s => PP.rect(s.x, s.y, s.s > .8 ? 2 : 1, s.s > .8 ? 2 : 1, '#ffffffcc')); }
function board() { g.fillStyle = '#00000044'; g.fillRect(BX - 13, BY + 2 * SP - 11, 6 * SP + 26, 2 * SP + 26); g.fillRect(BX + 2 * SP - 11, BY - 11, 2 * SP + 26, 6 * SP + 26);
  g.fillStyle = '#b07a44'; PP.rrect(BX - 14, BY + 2 * SP - 13, 6 * SP + 28, 2 * SP + 26); PP.rrect(BX + 2 * SP - 13, BY - 14, 2 * SP + 26, 6 * SP + 28);
  g.fillStyle = '#c48a50'; g.fillRect(BX - 12, BY + 2 * SP - 11, 6 * SP + 24, 2 * SP + 22); g.fillRect(BX + 2 * SP - 11, BY - 12, 2 * SP + 22, 6 * SP + 24);
  g.fillStyle = '#b8804a'; for (let y = BY - 10; y < BY + 6 * SP + 10; y += 6) g.fillRect(BX + 2 * SP - 11, y, 2 * SP + 22, 1); for (let y = BY + 2 * SP - 9; y < BY + 4 * SP + 10; y += 6) g.fillRect(BX - 12, y, 6 * SP + 24, 1);
  g.strokeStyle = '#6a4424'; g.lineWidth = 1; for (let i = 0; i < 33; i++) for (let k = 0; k < 8; k++) { const q = NB[i][k]; if (q > i) { g.beginPath(); g.moveTo(px(i) + .5, py(i) + .5); g.lineTo(px(q) + .5, py(q) + .5); g.stroke(); } }
  for (let i = 0; i < 33; i++) { g.fillStyle = '#5a3a1c'; g.beginPath(); g.arc(px(i) + .5, py(i) + .5, 3, 0, 7); g.fill(); } }
function render() { bg();
  if (state === 'menu') { board(); g.drawImage(fox, px(at(3, 5)) - 8, py(at(3, 5)) - 12); for (const i of [at(2, 0), at(4, 1), at(3, 2), at(0, 2), at(6, 2)]) g.drawImage(goose, px(i) - 8, py(i) - 12); g.fillStyle = '#0a0a18cc'; g.fillRect(8, 8, 140, 186); PP.text('FOX &', 78, 18, { a: 'c', s: 3, c: '#ff9a3a', sh: K }); PP.text('GEESE', 78, 46, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text('A FARMYARD BOARD GAME', 78, 76, { a: 'c', c: '#c8d0e8' }); PP.button('PLAY AS GEESE', 18, 92, 120, 20); PP.button('PLAY AS FOX', 18, 118, 120, 20, { fill: '#ff9a3a', hover: '#ffb46a' }); PP.button('2 PLAYERS', 18, 144, 120, 20, { fill: '#9ab8ff', hover: '#bacfff' }); ['EASY', 'NORMAL', 'HARD'].forEach((l, k) => PP.button(l, 18 + k * 41, 176, 38, 14, { fill: S.diff === k ? '#7ae07a' : '#556', hover: S.diff === k ? '#9af09a' : '#778' })); PP.text('WINS  G ' + S.wins.g[S.diff] + '  F ' + S.wins.f[S.diff], 78, 166, { a: 'c', c: '#ffd23f' }); return; }
  board();
  if (sel >= 0 && humanTurn()) { const ts = targets(sel); g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(px(sel) + .5, py(sel) + .5, 10, 0, 7); g.stroke(); ts.forEach(t => { g.fillStyle = t.cap >= 0 ? `rgba(255,90,90,${.6 + Math.sin(tt * 8) * .3})` : `rgba(255,210,63,${.6 + Math.sin(tt * 6) * .3})`; g.beginPath(); g.arc(px(t.to) + .5, py(t.to) + .5, 4, 0, 7); g.fill(); }); }
  for (let i = 0; i < 33; i++) { const s = show[i]; if (B[i] === 1) { g.fillStyle = '#00000044'; g.fillRect(s.x - 7, s.y + 4, 14, 3); const bob = Math.sin(tt * 2 + i) > .9 ? -1 : 0; g.drawImage(s.x > 160 ? goose : gooseR, Math.round(s.x - 8), Math.round(s.y - 13 + bob)); } else if (B[i] === 2) { g.fillStyle = '#00000044'; g.fillRect(s.x - 7, s.y + 6, 14, 3); g.drawImage(fox, Math.round(s.x - 8), Math.round(s.y - 13 + Math.sin(tt * 3) * .8)); } }
  PP.drawParts();
  // panels
  PP.box(4, 4, 70, 58, '#0a0a18cc', '#3a4a7a'); PP.text('CAUGHT', 39, 8, { a: 'c', c: '#ff9a3a' }); for (let k = 0; k < NEED; k++) { const x = 10 + (k % 3) * 20, y = 20 + Math.floor(k / 3) * 20; if (k < caps) g.drawImage(goose, x, y); else { g.globalAlpha = .2; g.drawImage(goose, x, y); g.globalAlpha = 1; } }
  PP.box(246, 4, 70, 58, '#0a0a18cc', '#3a4a7a'); PP.text('DAWN', 281, 8, { a: 'c', c: '#ffd27a' }); PP.rect(254, 20, 54, 6, '#22223a'); PP.rect(254, 20, 54 * Math.min(1, gm / DAWN), 6, '#ffb46a'); PP.text((DAWN - gm) + ' GOOSE', 281, 32, { a: 'c', c: '#c8d0e8' }); PP.text('MOVES LEFT', 281, 42, { a: 'c', c: '#c8d0e8' });
  const tn = turn === 'x' ? 'f' : turn; (ended ? [] : humanTurn() ? [tn === 'g' ? 'GEESE' : 'FOX', 'TO MOVE'] : ['THINKING...']).forEach((l, i) => PP.text(l, 4, 68 + i * 10, { c: tn === 'g' ? '#fff' : '#ff9a3a', sh: K }));
  if (mode !== '2') PP.button('UNDO', 4, 178, 42, 16, { fill: '#9ab8ff', hover: '#bacfff', disabled: !hist.length || !humanTurn() });
  PP.button('RULES', 274, 158, 42, 16, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('MENU', 274, 178, 42, 16, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (chain) PP.button('END JUMPS', 122, 182, 76, 14, { fill: '#ff9a3a', hover: '#ffb46a' });
  if (msgT > 0) PP.text(msg, W / 2, 4, { a: 'c', c: '#ff8a8a', sh: K });
  if (state === 'rules') { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); PP.text('HOW TO PLAY', W / 2, 12, { a: 'c', s: 2, c: '#ffd23f' }); ['GEESE MOVE ONE STEP ALONG A LINE: DOWN OR', 'SIDEWAYS, NEVER BACK UP THE BOARD.', '', 'THE FOX MOVES ONE STEP ANY WAY, OR JUMPS', 'OVER A GOOSE TO AN EMPTY POINT TO CATCH IT.', 'HE CAN CHAIN SEVERAL JUMPS IN ONE TURN.', '', 'GEESE WIN BY BOXING THE FOX IN SO HE', 'CANNOT MOVE. THE FOX WINS BY CATCHING ' + NEED, 'GEESE, OR IF THE GEESE RUN OUT OF TIME', 'BEFORE DAWN (' + DAWN + ' GOOSE MOVES).', '', 'TAP TO CONTINUE'].forEach((l, i) => PP.text(l, W / 2, 38 + i * 11, { a: 'c', c: i === 12 ? '#9ab8ff' : '#fff' })); }
  if (ended && ended.t > .6) { g.fillStyle = '#000b'; g.fillRect(60, 100, 200, 88); const human = mode === '2' ? null : mode, win = !human || ended.w === human; PP.text(human ? (win ? 'YOU WIN!' : 'YOU LOSE') : (ended.w === 'g' ? 'GEESE WIN!' : 'FOX WINS!'), W / 2, 110, { a: 'c', s: 2, c: win ? '#ffd23f' : '#ff8a8a', sh: K }); PP.wrap(ended.why, 190).forEach((l, i) => PP.text(l, W / 2, 132 + i * 10, { a: 'c', c: '#e8e8ff' })); PP.button('AGAIN', 90, 160, 66, 20); PP.button('MENU', 164, 160, 66, 20, { fill: '#9ab8ff', hover: '#bacfff' }); }
}
PP.loop(update, render);

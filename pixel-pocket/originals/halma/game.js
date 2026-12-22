/* Halma - an original Pixel Pocket game */
const W = 320, H = 200, N = 10, CS = 17, BX = 75, BY = 14;
PP.screen(W, H, '#1a4a5a');
const g = PP.x, K = '#0a1418';
let S = PP.load('halma', { diff: 1, wins: [0, 0, 0], best: [0, 0, 0] });
const save = () => PP.save('halma', S);
const dA = (x, y) => x + y, dB = (x, y) => (N - 1 - x) + (N - 1 - y);
// green (1) starts top-left (dA<=4), goal bottom-right (dB<=4); pink (2) the reverse
const inStart = (p, x, y) => p === 1 ? dA(x, y) <= 4 : dB(x, y) <= 4;
const inGoal = (p, x, y) => inStart(3 - p, x, y);
const dist = (p, i) => { const x = i % N, y = (i / N) | 0; return p === 1 ? dB(x, y) : dA(x, y); };
const frogPal = c => ({ g: c[0], d: c[1], w: '#fff', k: '#1e1e2e', y: '#ffd23f' });
const FR = ['.ww..ww.', 'wkwggwkw', 'gggggggg', 'gyyyyyyg', '.gggggg.', 'dg.dd.gd', 'd......d'];
const frog = [null, PP.sprite(FR, frogPal(['#5ad04a', '#2a8a2a']), 1), PP.sprite(FR, frogPal(['#ff7aa8', '#c0407a']), 1)];
const frogBig = [null, PP.sprite(FR, frogPal(['#5ad04a', '#2a8a2a']), 3), PP.sprite(FR, frogPal(['#ff7aa8', '#c0407a']), 3)];
const NAME = ['', 'GREEN', 'PINK'];
let state = 'menu', mode = 'cpu', B, turn, sel = -1, hops = null, moves = 0, hist = [], anim = null, ended = null, aiT = 0, tt = 0, last = null, pads = [];
for (let i = 0; i < N * N; i++) pads.push({ r: Math.random() * 6, s: .85 + Math.random() * .15 });
function newGame(m) { mode = m; B = new Array(N * N).fill(0); for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; if (inStart(1, x, y)) B[i] = 1; else if (inStart(2, x, y)) B[i] = 2; } turn = 1; sel = -1; hops = null; moves = 0; hist = []; anim = null; ended = null; last = null; aiT = .5; state = 'play'; }
const XY = i => [i % N, (i / N) | 0], ID = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? -1 : y * N + x;
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
// all destinations of a piece: map dest -> path
function dests(b, i) { const out = new Map(), [x, y] = XY(i);
  for (const [dx, dy] of D8) { const q = ID(x + dx, y + dy); if (q >= 0 && !b[q]) out.set(q, [i, q]); }
  const seen = new Set([i]), st = [[i, [i]]]; while (st.length) { const [c, path] = st.pop(); const [cx, cy] = XY(c); for (const [dx, dy] of D8) { const m = ID(cx + dx, cy + dy), j = ID(cx + 2 * dx, cy + 2 * dy); if (m >= 0 && j >= 0 && b[m] && !b[j] && j !== i && !seen.has(j)) { seen.add(j); const p = path.concat(j); if (!out.has(j)) out.set(j, p); st.push([j, p]); } } }
  // once in the goal a frog may not leave it
  const [sx, sy] = XY(i); if (inGoal(b[i], sx, sy)) for (const [q] of out) { const [qx, qy] = XY(q); if (!inGoal(b[i], qx, qy)) out.delete(q); }
  return out; }
function allMoves(b, p) { const ms = []; for (let i = 0; i < N * N; i++) if (b[i] === p) for (const [q, path] of dests(b, i)) ms.push({ from: i, to: q, path }); return ms; }
const GOAL = [0, [], []]; for (let i = 0; i < N * N; i++) { const [x, y] = XY(i); if (inGoal(1, x, y)) GOAL[1].push(i); if (inGoal(2, x, y)) GOAL[2].push(i); }
function score(b, p) { let s = 0, mx = 0, home = 0; const free = GOAL[p].filter(q => b[q] !== p); for (let i = 0; i < N * N; i++) if (b[i] === p) { const [x, y] = XY(i); if (inGoal(p, x, y)) { s += dist(p, i) * .3; continue; } let near = 99; for (const q of free) { const [qx, qy] = XY(q), c = Math.max(Math.abs(qx - x), Math.abs(qy - y)); if (c < near) near = c; } const d = dist(p, i) * .6 + near * 1.4 + 3; s += d; if (d > mx) mx = d; if (inStart(p, x, y)) home++; } return s + mx * mx * .05 + home * 1.5; }
function won(b, p) { let any = false; for (let i = 0; i < N * N; i++) { const [x, y] = XY(i); if (inGoal(p, x, y)) { if (!b[i]) return false; if (b[i] === p) any = true; } } return any; }
function evalFor(b, p) { if (won(b, p)) return 1e5; if (won(b, 3 - p)) return -1e5; return score(b, 3 - p) - score(b, p); }
function aiMove() { const p = turn, ms = allMoves(B, p), b = B.slice(), noise = [5, 1.2, 0][S.diff]; let best = null, bv = -1e9;
  for (const m of ms) { b[m.from] = 0; b[m.to] = p; let v; if (won(b, p)) v = 1e6; else if (S.diff === 2) { const om = allMoves(b, 3 - p); let worst = 1e9; for (const o of om) { b[o.from] = 0; b[o.to] = 3 - p; const e = evalFor(b, p); b[o.to] = 0; b[o.from] = 3 - p; if (e < worst) worst = e; } v = worst; } else v = evalFor(b, p); v += Math.random() * noise; b[m.to] = 0; b[m.from] = p; if (v > bv) { bv = v; best = m; } }
  return best; }
function apply(m) { hist.push({ B: B.slice(), turn, moves, last }); B[m.from] = 0; anim = { p: turn, path: m.path, k: 0, t: 0, to: m.to }; last = m; sel = -1; hops = null; }
function finish() { const p = anim.p; B[anim.to] = p; anim = null; moves++; if (won(B, p)) { const human = mode === 'cpu' ? 1 : 0; ended = { w: p, t: 0 }; if (!human || p === 1) PP.sfx('win'); else PP.sfx('lose'); if (human && p === 1) { S.wins[S.diff]++; const mv = Math.ceil(moves / 2); if (!S.best[S.diff] || mv < S.best[S.diff]) S.best[S.diff] = mv; save(); } return; } turn = 3 - p; aiT = .35; if (moves >= 400) ended = { w: 0, t: 0 }; }
const cx = i => BX + (i % N) * CS + CS / 2, cy = i => BY + ((i / N) | 0) * CS + CS / 2;
const humanTurn = () => !ended && !anim && (mode === '2p' || turn === 1);
const MUS_G = PP.genSong('halma', true);
function update(dt) { PP.playSong(MUS_G); tt += dt;
  if (state === 'menu') { if (PP.tapped(20, 104, 110, 20) || PP.hit(' ', 'Enter')) { PP.sfx('click'); newGame('cpu'); } else if (PP.tapped(20, 130, 110, 20)) { PP.sfx('click'); newGame('2p'); } for (let k = 0; k < 3; k++) if (PP.tapped(20 + k * 38, 160, 34, 14)) { S.diff = k; save(); PP.sfx('click'); } return; }
  if (state === 'rules') { if (PP.ptr.hit || PP.hit(' ', 'Escape')) state = 'play'; return; }
  if (anim) { anim.t += dt / .16; if (anim.t >= 1) { anim.t = 0; anim.k++; PP.tone({ f: 500 + anim.k * 90, e: 800 + anim.k * 90, d: .06, w: 'square', v: .05 }); const q = anim.path[anim.k]; PP.burst(cx(q), cy(q) + 3, 4, ['#a8e8ff', '#ffffff'], 20, .4, 0); if (anim.k >= anim.path.length - 1) finish(); } return; }
  if (ended) { ended.t += dt; if (ended.t > .8 && (PP.tapped(100, 150, 56, 20) || PP.hit(' ', 'Enter'))) { PP.sfx('click'); newGame(mode); } else if (ended.t > .8 && PP.tapped(164, 150, 56, 20)) { PP.sfx('click'); state = 'menu'; } return; }
  if (PP.tapped(260, 176, 54, 16) || PP.hit('Escape')) { state = 'menu'; return; }
  if (PP.tapped(260, 156, 54, 16)) { state = 'rules'; return; }
  if (PP.tapped(260, 136, 54, 16) && hist.length && humanTurn()) { let h; do { h = hist.pop(); } while (hist.length && mode === 'cpu' && h.turn !== 1); B = h.B; turn = h.turn; moves = h.moves; last = h.last; sel = -1; hops = null; PP.sfx('click'); return; }
  if (!humanTurn()) { aiT -= dt; if (aiT <= 0 && !anim) { const m = aiMove(); if (m) apply(m); else { turn = 3 - turn; } } return; }
  if (PP.ptr.hit) { const x = Math.floor((PP.ptr.x - BX) / CS), y = Math.floor((PP.ptr.y - BY) / CS), i = ID(x, y); if (i < 0) { sel = -1; hops = null; return; }
    if (B[i] === turn) { const d = dests(B, i); if (d.size) { sel = i; hops = d; PP.sfx('tick'); } else { sel = -1; hops = null; PP.tone({ f: 160, d: .1, w: 'triangle', v: .06 }); } return; }
    if (sel >= 0 && hops && hops.has(i)) { apply({ from: sel, to: i, path: hops.get(i) }); return; }
    sel = -1; hops = null; }
}
function pond() { g.fillStyle = '#1a5a6a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const x = (i * 53 + tt * 4) % (W + 20) - 10, y = (i * 37) % H; g.fillStyle = '#2a6a7a'; g.fillRect(x, y, 6 + (i % 3) * 3, 1); }
  g.fillStyle = '#3a8a3a'; for (const [x, y, r] of [[20, 190, 18], [300, 10, 20], [8, 20, 10], [310, 196, 14]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const [x, y] of [[30, 172], [36, 168], [300, 30], [294, 26]]) { PP.rect(x, y - 14, 1, 14, '#2a6a2a'); PP.rect(x - 1, y - 18, 3, 6, '#6a4a2a'); } }
function board() { g.fillStyle = '#123e4a'; g.fillRect(BX - 3, BY - 3, N * CS + 6, N * CS + 6);
  for (let i = 0; i < N * N; i++) { const [x, y] = XY(i), px = BX + x * CS, py = BY + y * CS, p = pads[i];
    const tint = inStart(1, x, y) ? '#2a7a5a' : inStart(2, x, y) ? '#6a4a6a' : '#1a5a6a'; PP.rect(px, py, CS, CS, tint); if ((x + y) % 2) PP.rect(px, py, CS, CS, '#ffffff08');
    const r = 7 * p.s; g.fillStyle = '#2a8a3a'; g.beginPath(); g.arc(px + 8.5, py + 8.5, r, p.r + .4, p.r + 6.1); g.lineTo(px + 8.5, py + 8.5); g.fill(); g.fillStyle = '#4aaa4a'; g.beginPath(); g.arc(px + 8, py + 8, r - 1.5, p.r + .4, p.r + 6.1); g.lineTo(px + 8, py + 8); g.fill(); } }
function frogAt(p, x, y, hi) { if (hi) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y + 1, 8, 0, 7); g.fill(); } g.fillStyle = '#00000040'; g.fillRect(x - 4, y + 3, 8, 2); g.drawImage(frog[p], Math.round(x - 4), Math.round(y - 4)); }
function render() { pond();
  if (state === 'menu') { board(); for (let i = 0; i < N * N; i++) if (inStart(1, i % N, (i / N) | 0)) frogAt(1, cx(i), cy(i)); else if (inStart(2, i % N, (i / N) | 0)) frogAt(2, cx(i), cy(i)); g.fillStyle = '#0a1418d8'; g.fillRect(10, 14, 130, 172); PP.text('HALMA', 75, 26, { a: 'c', s: 3, c: '#7ae07a', sh: K }); g.drawImage(frogBig[1], 30, 56); g.drawImage(frogBig[2], 96, 60); PP.text('HOP YOUR FROGS', 75, 84, { a: 'c', c: '#c8e8e8' }); PP.text('ACROSS THE POND', 75, 93, { a: 'c', c: '#c8e8e8' }); PP.button('VS COMPUTER', 20, 104, 110, 20); PP.button('2 PLAYERS', 20, 130, 110, 20, { fill: '#ff9ac0', hover: '#ffb8d4' }); ['EASY', 'NORMAL', 'HARD'].forEach((l, k) => PP.button(l, 20 + k * 38, 160, 34, 14, { fill: S.diff === k ? '#7ae07a' : '#455', hover: S.diff === k ? '#9af09a' : '#677' })); PP.text('WINS ' + S.wins[S.diff] + (S.best[S.diff] ? '  BEST ' + S.best[S.diff] + ' MOVES' : ''), 75, 178, { a: 'c', c: '#ffd23f' }); return; }
  board();
  if (last) { g.strokeStyle = '#ffffff55'; g.setLineDash([2, 2]); g.beginPath(); last.path.forEach((q, k) => k ? g.lineTo(cx(q), cy(q)) : g.moveTo(cx(q), cy(q))); g.stroke(); g.setLineDash([]); }
  if (hops) for (const [q, path] of hops) { const j = path.length > 2 || Math.abs(XY(q)[0] - XY(sel)[0]) > 1 || Math.abs(XY(q)[1] - XY(sel)[1]) > 1; g.fillStyle = j ? `rgba(255,210,63,${.6 + Math.sin(tt * 7) * .3})` : `rgba(255,255,255,${.5 + Math.sin(tt * 7) * .2})`; g.beginPath(); g.arc(cx(q), cy(q), 3, 0, 7); g.fill(); }
  for (let i = 0; i < N * N; i++) if (B[i]) frogAt(B[i], cx(i), cy(i) + (Math.sin(tt * 3 + i) > .97 ? -1 : 0), i === sel);
  if (anim) { const a = anim.path[anim.k], b = anim.path[anim.k + 1], t = anim.t; frogAt(anim.p, cx(a) + (cx(b) - cx(a)) * t, cy(a) + (cy(b) - cy(a)) * t - Math.sin(t * Math.PI) * 8); }
  PP.drawParts();
  // panels
  PP.box(4, 14, 66, 74, '#0a1418cc', '#2a6a7a'); PP.text('TURN', 37, 18, { a: 'c', c: '#c8e8e8' }); g.drawImage(frogBig[turn], 25, 30); PP.text(mode === 'cpu' ? (turn === 1 ? 'YOU' : 'COMPUTER') : NAME[turn], 37, 56, { a: 'c', c: turn === 1 ? '#7ae07a' : '#ff9ac0' }); PP.text('MOVE ' + (Math.floor(moves / 2) + 1), 37, 70, { a: 'c', c: '#ffd23f' });
  PP.box(4, 94, 66, 50, '#0a1418cc', '#2a6a7a'); PP.text('HOME', 37, 98, { a: 'c', c: '#c8e8e8' }); for (const p of [1, 2]) { let n = 0; for (let i = 0; i < N * N; i++) if (B[i] === p && inGoal(p, i % N, (i / N) | 0)) n++; g.drawImage(frog[p], 10, 110 + (p - 1) * 14); PP.text(n + '/15', 24, 110 + (p - 1) * 14, { c: '#fff' }); }
  PP.button('UNDO', 260, 136, 54, 16, { fill: '#9ab8ff', hover: '#bacfff', disabled: !hist.length || !humanTurn() }); PP.button('RULES', 260, 156, 54, 16, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('MENU', 260, 176, 54, 16, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (moves < 2 && !sel && mode === 'cpu') {} 
  if (moves === 0 && sel < 0) PP.text('TAP A GREEN FROG', 287, 20, { a: 'c', c: '#fff', sh: K }), PP.text('TO SEE ITS HOPS', 287, 30, { a: 'c', c: '#fff', sh: K });
  if (state === 'rules') { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); PP.text('HOW TO PLAY', W / 2, 12, { a: 'c', s: 2, c: '#ffd23f' }); ['MOVE ALL 15 OF YOUR FROGS INTO THE', 'CORNER ON THE FAR SIDE OF THE POND.', '', 'EACH TURN, MOVE ONE FROG ONE PAD IN ANY', 'DIRECTION, OR JUMP OVER A FROG NEXT TO IT', 'ONTO AN EMPTY PAD. YOU CAN CHAIN JUMPS', 'TO HOP A LONG WAY IN ONE TURN.', '', 'A FROG THAT REACHES THE GOAL STAYS THERE.', 'FILL THE GOAL CORNER TO WIN.', '', 'TAP TO CONTINUE'].forEach((l, i) => PP.text(l, W / 2, 38 + i * 11, { a: 'c', c: i === 11 ? '#9ab8ff' : '#fff' })); }
  if (ended && ended.t > .4) { g.fillStyle = '#000b'; g.fillRect(80, 90, 160, 86); const t = !ended.w ? 'DRAW' : mode === 'cpu' ? (ended.w === 1 ? 'YOU WIN!' : 'COMPUTER WINS') : NAME[ended.w] + ' WINS!'; PP.text(t, W / 2, 100, { a: 'c', s: 2, c: ended.w === 1 || mode !== 'cpu' ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text('IN ' + Math.ceil(moves / 2) + ' MOVES', W / 2, 126, { a: 'c', c: '#e8e8ff' }); PP.button('AGAIN', 100, 150, 56, 20); PP.button('MENU', 164, 150, 56, 20, { fill: '#9ab8ff', hover: '#bacfff' }); }
}
PP.loop(update, render);

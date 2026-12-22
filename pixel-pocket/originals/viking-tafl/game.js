/* Viking Tafl - an original Pixel Pocket game based on the traditional board game */
const W = 320, H = 180, N = 9, CS = 18, BX = 79, BY = 9, MID = 4;
PP.screen(W, H, '#3a2a1a');
const g = PP.x, K = '#000';
let S = PP.load('viking-tafl', { wins: [0, 0], played: 0 });
const save = () => PP.save('viking-tafl', S);
// 0 empty, 1 attacker, 2 defender, 3 king
const START = [
  '...AAA...',
  '....A....',
  '....D....',
  'A...D...A',
  'AADDKDDAA',
  'A...D...A',
  '....D....',
  '....A....',
  '...AAA...'];
let pick = 0, state = 'menu', B, turn, me, hard, sel, legal, last, ended, endT, msg, thinkT, clock = 0, moveN, caps = [], flash = [], BOT = null;
function newGame(side, h) {
  B = START.map(r => r.split('').map(c => c === 'A' ? 1 : c === 'D' ? 2 : c === 'K' ? 3 : 0)); turn = 1; me = side; hard = h;
  sel = null; legal = []; last = null; ended = 0; endT = 0; msg = ''; thinkT = .6; moveN = 0; caps = [0, 0]; flash = []; state = 'play'; S.played++; save(); PP.sfx('click');
}
const side = p => p === 1 ? 1 : p >= 2 ? 2 : 0;
const inB = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const throne = (x, y) => x === MID && y === MID;
function movesFrom(b, x, y) {
  const p = b[y][x], out = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let nx = x + dx, ny = y + dy;
    while (inB(nx, ny) && !b[ny][nx]) { if (!throne(nx, ny) || p === 3) out.push([nx, ny]); nx += dx; ny += dy; } }
  return out;
}
function allMoves(b, s) { const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (side(b[y][x]) === s) for (const [nx, ny] of movesFrom(b, x, y)) out.push([x, y, nx, ny]); return out; }
function hostile(b, x, y, s) { // is (x,y) hostile to a piece of side s
  if (!inB(x, y)) return false; const p = b[y][x];
  if (throne(x, y) && !p) return true;
  if (s === 1) return p === 2 || p === 3; return p === 1;
}
function kingPos(b) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (b[y][x] === 3) return [x, y]; return null; }
function apply(b, m) { // returns {b, cap:n, kingTaken}
  const nb = b.map(r => r.slice()), [x, y, nx, ny] = m, p = nb[y][x]; nb[y][x] = 0; nb[ny][nx] = p; let cap = 0, kingTaken = 0, capd = [];
  const s = side(p);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const ax = nx + dx, ay = ny + dy; if (!inB(ax, ay)) continue; const q = nb[ay][ax]; if (!q || side(q) === s) continue;
    if (q === 3) { // king: needs 4 sides near the throne, else 2
      const near = Math.abs(ax - MID) + Math.abs(ay - MID) <= 1;
      if (near) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([ex, ey]) => { const zx = ax + ex, zy = ay + ey; return inB(zx, zy) && (nb[zy][zx] === 1 || throne(zx, zy)); })) { nb[ay][ax] = 0; kingTaken = 1; } }
      else if (s === 1 && hostile(nb, ax + dx, ay + dy, 2)) { nb[ay][ax] = 0; kingTaken = 1; }
      continue;
    }
    if (hostile(nb, ax + dx, ay + dy, side(q))) { nb[ay][ax] = 0; cap++; capd.push([ax, ay]); }
  }
  return { b: nb, cap, kingTaken, capd };
}
function winner(b, toMove) {
  const k = kingPos(b); if (!k) return 1; if (k[0] === 0 || k[1] === 0 || k[0] === N - 1 || k[1] === N - 1) return 2;
  if (!allMoves(b, toMove).length) return 3 - toMove; return 0;
}
function evalB(b) { // positive = good for defenders
  const k = kingPos(b); if (!k) return -1e4; if (k[0] === 0 || k[1] === 0 || k[0] === N - 1 || k[1] === N - 1) return 1e4;
  let a = 0, d = 0; for (const r of b) for (const p of r) { if (p === 1) a++; else if (p === 2) d++; }
  let v = d * 14 - a * 9;
  // open lines from king to an edge are very dangerous
  let open = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let x = k[0] + dx, y = k[1] + dy, ok = 1; while (inB(x, y)) { if (b[y][x]) { ok = 0; break; } x += dx; y += dy; } open += ok; }
  v += open * 60 + (open >= 2 ? 400 : 0);
  let ring = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = k[0] + dx, y = k[1] + dy; if (inB(x, y) && b[y][x] === 1) ring++; }
  v -= ring * 22; v -= Math.min(k[0], k[1], N - 1 - k[0], N - 1 - k[1]) * 6;
  return v;
}
function search(b, s, depth, alpha, beta) {
  const w = winner(b, s); if (w === 2) return 1e4 + depth; if (w === 1) return -1e4 - depth;
  if (depth === 0) return evalB(b);
  const ms = allMoves(b, s); let best = s === 2 ? -1e9 : 1e9;
  for (const m of ms) { const r = apply(b, m); const v = search(r.b, 3 - s, depth - 1, alpha, beta);
    if (s === 2) { if (v > best) best = v; if (best > alpha) alpha = best; } else { if (v < best) best = v; if (best < beta) beta = best; } if (alpha >= beta) break; }
  return best;
}
function aiMove(s, deep) {
  const ms = allMoves(B, s); let best = null, bv = s === 2 ? -1e9 : 1e9;
  // order: captures and king moves first
  for (const m of PP.shuffle(ms.slice())) { const r = apply(B, m);
    let v = deep ? search(r.b, 3 - s, 1, -1e9, 1e9) : evalB(r.b) + (Math.random() - .5) * 60;
    if ((s === 2 && v > bv) || (s === 1 && v < bv)) { bv = v; best = m; } }
  return best;
}
function doMove(m) {
  const r = apply(B, m); B = r.b; last = m; moveN++; sel = null; legal = [];
  if (r.cap) { caps[turn - 1] += r.cap; PP.sfx('hit'); PP.shake(2); for (const [x, y] of r.capd) { flash.push({ x, y, t: 0 }); PP.burst(BX + x * CS + 9, BY + y * CS + 9, 10, ['#e8d8b0', '#8a6a4a', '#fff'], 40, .5); } } else PP.sfx('click');
  turn = 3 - turn;
  const w = winner(B, turn) || (moveN >= 200 ? -1 : 0);
  if (w) { ended = w; endT = 0; if (w === me) { S.wins[hard ? 1 : 0]++; save(); PP.sfx('win'); } else PP.sfx('lose');
    msg = w === -1 ? 'A DRAW' : w === 2 ? (kingPos(B) ? 'THE KING ESCAPED!' : 'RAIDERS STUCK') : 'THE KING IS CAUGHT!'; }
  thinkT = .5;
}
const MUS_G = PP.genSong('viking-tafl', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; for (const f of flash) f.t += dt; flash = flash.filter(f => f.t < .6);
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  if (turn !== me || BOT) { thinkT -= dt; if (thinkT <= 0) { const m = turn !== me ? aiMove(turn, hard) : BOT(); if (m) doMove(m); } return; }
  const p = PP.ptr; if (!p.hit) return;
  const cx = Math.floor((p.x - BX) / CS), cy = Math.floor((p.y - BY) / CS);
  if (!inB(cx, cy)) { sel = null; legal = []; return; }
  if (sel && legal.some(([x, y]) => x === cx && y === cy)) return doMove([sel[0], sel[1], cx, cy]);
  if (side(B[cy][cx]) === me) { sel = [cx, cy]; legal = movesFrom(B, cx, cy); PP.sfx('tick'); } else { sel = null; legal = []; }
}
// ---------- drawing ----------
function board() {
  PP.rect(0, 0, W, H, '#3a2a1a'); for (let i = 0; i < 30; i++) PP.rect(0, i * 6, W, 1, '#34251a');
  PP.rect(BX - 5, BY - 5, N * CS + 10, N * CS + 10, '#5a3a22'); PP.rect(BX - 3, BY - 3, N * CS + 6, N * CS + 6, '#8a5a32');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const edge = x === 0 || y === 0 || x === N - 1 || y === N - 1;
    PP.rect(BX + x * CS, BY + y * CS, CS, CS, (x + y) % 2 ? '#d8b880' : '#e4c690');
    if (edge) PP.rect(BX + x * CS, BY + y * CS, CS, CS, (x + y) % 2 ? '#c8d0a0' : '#d4dcac');
    if (throne(x, y)) { PP.rect(BX + x * CS + 1, BY + y * CS + 1, CS - 2, CS - 2, '#a85a3a'); PP.rect(BX + x * CS + 4, BY + y * CS + 4, CS - 8, CS - 8, '#c87a4a'); }
  }
  // rune knots in the corners
  for (const [x, y] of [[BX - 4, BY - 4], [BX + N * CS, BY - 4], [BX - 4, BY + N * CS], [BX + N * CS, BY + N * CS]]) PP.rect(x, y, 4, 4, '#ffd23f');
}
function piece(p, x, y, hi) {
  const px = BX + x * CS + 9, py = BY + y * CS + 9;
  PP.rect(px - 6, py + 4, 12, 3, 'rgba(0,0,0,.25)');
  if (p === 1) { PP.rect(px - 6, py - 6, 12, 11, '#1a1a22'); PP.rect(px - 5, py - 5, 10, 9, '#5a2a2a'); PP.rect(px - 5, py - 1, 10, 2, '#8a3a3a'); PP.rect(px - 1, py - 5, 2, 9, '#8a3a3a'); PP.rect(px - 1, py - 1, 2, 2, '#c8a050'); }
  else if (p === 2) { PP.rect(px - 6, py - 6, 12, 11, '#1a1a22'); PP.rect(px - 5, py - 5, 10, 9, '#e8e0d0'); PP.rect(px - 5, py - 5, 10, 2, '#ffffff'); PP.rect(px - 3, py - 3, 6, 5, '#3a6ac8'); PP.rect(px - 1, py - 1, 2, 2, '#ffd23f'); }
  else if (p === 3) { PP.rect(px - 6, py - 7, 12, 13, '#1a1a22'); PP.rect(px - 5, py - 6, 10, 11, '#f4ecd8'); PP.rect(px - 5, py - 6, 2, 3, '#ffd23f'); PP.rect(px - 1, py - 7, 2, 4, '#ffd23f'); PP.rect(px + 3, py - 6, 2, 3, '#ffd23f'); PP.rect(px - 5, py - 3, 10, 2, '#ffd23f'); PP.rect(px - 2, py, 4, 4, '#c83a3a'); }
  if (hi) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(BX + x * CS + .5, BY + y * CS + .5, CS - 1, CS - 1); }
}
function render() {
  if (state === 'menu') return menu();
  board();
  if (last) { const [x, y, nx, ny] = last; g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(BX + x * CS, BY + y * CS, CS, CS); g.fillRect(BX + nx * CS, BY + ny * CS, CS, CS); }
  for (const f of flash) { g.fillStyle = 'rgba(255,90,60,' + (1 - f.t / .6) + ')'; g.fillRect(BX + f.x * CS, BY + f.y * CS, CS, CS); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (B[y][x]) piece(B[y][x], x, y, sel && sel[0] === x && sel[1] === y);
  for (const [x, y] of legal) PP.rect(BX + x * CS + 7, BY + y * CS + 7, 4, 4, 'rgba(40,120,40,.7)');
  PP.drawParts();
  // side panels
  const meName = me === 2 ? 'DEFENDERS' : 'RAIDERS';
  PP.text('YOU', 38, 12, { a: 'c', c: '#ffe066' }); PP.text(meName, 38, 22, { a: 'c', c: '#fff' });
  piece(me === 2 ? 3 : 1, -3.3, 2.2); 
  PP.text(hard ? 'HARD' : 'EASY', 38, 70, { a: 'c', c: '#c8a070' });
  PP.text('TAKEN', 38, 92, { a: 'c', c: '#c8a070' }); PP.text(String(caps[me - 1]), 38, 102, { a: 'c', c: '#fff' });
  PP.text('LOST', 38, 116, { a: 'c', c: '#c8a070' }); PP.text(String(caps[2 - me]), 38, 126, { a: 'c', c: '#fff' });
  PP.text(ended ? '' : turn === me ? 'YOUR MOVE' : 'THINKING', 281, 12, { a: 'c', c: turn === me ? '#7ad05a' : '#c8a070' });
  PP.text(me === 2 ? 'GET THE KING' : 'TRAP THE KING', 281, 40, { a: 'c', c: '#e8d8b0' }); PP.text(me === 2 ? 'TO ANY EDGE' : 'ON ALL SIDES', 281, 50, { a: 'c', c: '#e8d8b0' });
  PP.text('SANDWICH TO', 281, 74, { a: 'c', c: '#c8a070' }); PP.text('CAPTURE', 281, 84, { a: 'c', c: '#c8a070' });
  if (PP.button('MENU', 258, 156, 46, 16, { fill: '#5a3a22' })) { state = 'menu'; return; }
  if (ended && endT > .6) {
    PP.box(84, 54, 152, 72, 'rgba(30,20,10,.95)', ended === me ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === -1 ? 'DRAW' : ended === me ? 'VICTORY!' : 'DEFEAT', 160, 62, { a: 'c', s: 2, c: '#fff', sh: K });
    PP.text(msg, 160, 82, { a: 'c', c: '#ffe066' });
    if (PP.button('AGAIN', 96, 100, 60, 18, { fill: '#3a9a4a' })) newGame(me, hard);
    if (PP.button('MENU', 164, 100, 60, 18, { fill: '#5a3a22' })) state = 'menu';
  }
}
function menu() {
  B = B || START.map(r => r.split('').map(c => c === 'A' ? 1 : c === 'D' ? 2 : c === 'K' ? 3 : 0)); board();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (B[y][x]) piece(B[y][x], x, y);
  g.fillStyle = 'rgba(30,20,10,.72)'; g.fillRect(0, 0, W, H);
  PP.box(70, 10, 180, 36, 'rgba(30,20,10,.9)', '#ffd23f');
  PP.text('VIKING TAFL', 160, 16, { a: 'c', s: 2, c: '#fff', sh: '#a85a3a' });
  PP.text('WINS  EASY ' + S.wins[0] + '   HARD ' + S.wins[1], 160, 34, { a: 'c', c: '#ffd23f' });
  PP.text('PLAY AS', 160, 58, { a: 'c', c: '#e8d8b0' });
  if (PP.button('DEFENDERS', 40, 70, 110, 20, { fill: pick === 2 ? '#5a8ae8' : '#3a6ac8' })) { pick = 2; PP.sfx('tick'); }
  if (PP.button('RAIDERS', 170, 70, 110, 20, { fill: pick === 1 ? '#b85a5a' : '#8a3a3a' })) { pick = 1; PP.sfx('tick'); }
  PP.text('PROTECT THE KING', 95, 94, { a: 'c', c: '#c8d8ff' }); PP.text('TRAP THE KING', 225, 94, { a: 'c', c: '#ffb8a8' });
  if (pick) {
    g.fillStyle = 'rgba(30,20,10,.9)'; g.fillRect(60, 108, 200, 46);
    PP.text('CHOOSE A RIVAL', 160, 114, { a: 'c', c: '#e8d8b0' });
    if (PP.button('EASY', 90, 126, 64, 20, { fill: '#3a9a4a' })) newGame(pick, 0);
    if (PP.button('HARD', 166, 126, 64, 20, { fill: '#a85a3a' })) newGame(pick, 1);
  }
}
PP.loop(update, render);
/* Senet - Pixel Pocket version of the ancient Egyptian race game */
const W = 320, H = 200, CS = 28, BX = 20, BY = 44;
PP.screen(W, H, '#3a2a14');
const g = PP.x, K = '#1a1008';
// squares 1..30 snake: row 0 left->right (1-10), row 1 right->left (11-20), row 2 left->right (21-30)
function sq(n) { const r = Math.floor((n - 1) / 10), k = (n - 1) % 10; return [BX + (r === 1 ? 9 - k : k) * CS, BY + r * CS]; }
const REBIRTH = 15, BEAUTY = 26, WATER = 27;
let S = PP.load('senet', { won: 0, played: 0 });
let pos, turn, roll, sticks = [0, 0, 0, 0], state = 'menu', moves, msg = '', msgT = 0, clock = 0, wait = 0, bot = null, diff = 1, rollT = 0, anim = null;
function newGame() { pos = [[], []]; for (let i = 0; i < 10; i++) pos[i % 2].push(i + 1); turn = 1; roll = null; state = 'play'; wait = .8; msg = 'CPU THROWS FIRST'; msgT = 1.4; PP.sfx('click'); }
const at = n => { for (let s = 0; s < 2; s++) { const i = pos[s].indexOf(n); if (i >= 0) return [s, i]; } return null; };
function guarded(n, owner) { const o = at(n); if (!o || o[0] !== owner) return false; const a = at(n - 1), b = at(n + 1); return (a && a[0] === owner) || (b && b[0] === owner); }
function blocked(side, from, to) { const opp = 1 - side; for (let n = from + 1; n <= to - 2; n++) { const a = at(n), b = at(n + 1), c = at(n + 2); if (a && b && c && a[0] === opp && b[0] === opp && c[0] === opp) return true; } return false; }
function legalMoves(side, n) { const out = [];
  pos[side].forEach((q, i) => { if (q > 30) return; let to = q + n;
    if (q === 28 && n === 3 || q === 29 && n === 2 || q === 30 && n === 1 || q === BEAUTY && n === 5) { out.push({ i, from: q, to: 31 }); return; }
    if (q >= 28) return; if (q < BEAUTY && to > BEAUTY) return; // everyone must stop on the House of Beauty
    if (to > 30) return; const o = at(to); if (o && o[0] === side) return;
    if (o && (guarded(to, 1 - side) || to === REBIRTH && false)) return; if (blocked(side, q, to)) return;
    out.push({ i, from: q, to, swap: o ? o[1] : null }); });
  return out; }
function throwSticks() { sticks = [0, 1, 2, 3].map(() => Math.random() < .5 ? 1 : 0); const l = sticks.reduce((a, b) => a + b, 0); roll = l || 5; rollT = bot ? 0 : .5; PP.sfx('tick');
  moves = legalMoves(turn, roll); if (!moves.length) { msg = 'NO MOVE FOR ' + roll; msgT = 1.2; state = 'pass'; wait = bot ? 0 : 1.1; } else state = 'move'; }
function apply(m) { const side = turn, again = roll === 1 || roll === 4 || roll === 5;
  if (m.to === 31) { pos[side][m.i] = 99; PP.sfx('coin'); msg = side ? 'CPU BORE A PIECE OFF' : 'PIECE BORNE OFF!'; msgT = 1.2; }
  else { if (m.swap != null) { pos[1 - side][m.swap] = m.from; PP.sfx('hit'); msg = 'SWAPPED PLACES!'; msgT = 1.2; const [x, y] = sq(m.to); PP.burst(x + 14, y + 14, 12, ['#ffd23f', '#fff'], 50, .4, 40); } else PP.sfx('click'); pos[side][m.i] = m.to;
    if (m.to === WATER) { const back = at(REBIRTH) ? [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].find(n => !at(n)) : REBIRTH; pos[side][m.i] = back; msg = 'HOUSE OF WATER - WASHED BACK!'; msgT = 1.5; PP.sfx('lose'); const [x, y] = sq(WATER); PP.burst(x + 14, y + 14, 14, ['#5ab0ff', '#fff'], 50, .5, 30); } }
  if (pos[side].every(q => q > 30)) { state = 'over'; S.played++; if (side === 0) S.won++; PP.save('senet', S); PP.sfx(side === 0 ? 'win' : 'lose'); return; }
  if (again) { msg = msgT > 0 ? msg : 'THROW AGAIN'; msgT = Math.max(msgT, .9); } else turn = 1 - side;
  roll = null; state = 'play'; wait = bot ? 0 : (turn ? .7 : .1); }
function scoreMove(side, m) { let s = (m.to === 31 ? 12 : m.to - m.from); if (m.swap != null) s += 6 + m.to * .15; if (m.to === WATER) s -= 30; if (m.to === BEAUTY) s += 4;
  const opp = 1 - side; for (const q of pos[opp]) { const d = m.to - q; if (m.to <= 30 && d >= 1 && d <= 5 && m.to !== WATER) s -= 2.5; }
  const a = at(m.to - 1), b = at(m.to + 1); if ((a && a[0] === side && a[1] !== m.i) || (b && b[0] === side && b[1] !== m.i)) s += 3; if (m.from === Math.min(...pos[side].filter(q => q <= 30))) s += 1.5;
  return s + Math.random() * (diff ? .4 : 4); }
function choose(side) { if (!diff && side === 1 && Math.random() < .45) return PP.pick(moves); return moves.slice().sort((a, b) => scoreMove(side, b) - scoreMove(side, a))[0]; }
const MUS_G = PP.genSong('senet', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (rollT > 0) { rollT -= dt; return; }
  if (state === 'menu' || state === 'over') return;
  if (state === 'pass') { wait -= dt; if (wait <= 0) { turn = 1 - turn; roll = null; state = 'play'; wait = bot ? 0 : (turn ? .7 : .1); } return; }
  const auto = turn === 1 || bot;
  if (state === 'play') { if (auto) { wait -= dt; if (wait <= 0) throwSticks(); } else if (PP.hit('Space', 'Enter')) throwSticks(); return; }
  if (state === 'move') { if (auto) { wait -= dt; if (wait <= 0) apply(turn === 1 ? choose(1) : bot(moves)); return; }
    if (PP.ptr.hit) { for (const m of moves) { const [x, y] = sq(m.from); const [tx, ty] = m.to <= 30 ? sq(m.to) : [BX + 10 * CS + 2, BY + 2 * CS]; if (PP.inRect(PP.ptr, x, y, CS, CS) || PP.inRect(PP.ptr, tx, ty, CS, CS)) return apply(m); } } }
}
// ---------- drawing ----------
function glyph(n, x, y) { const c = '#5a3a1a';
  if (n === REBIRTH) { PP.rect(x + 12, y + 6, 4, 16, c); PP.rect(x + 7, y + 11, 14, 3, c); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x + 14, y + 6, 4, 4, 0, 0, 7); g.stroke(); g.lineWidth = 1; }
  else if (n === BEAUTY) { for (let i = 0; i < 3; i++) PP.rect(x + 6 + i * 6, y + 8, 4, 12, '#c84a3a'); PP.rect(x + 6, y + 6, 16, 2, '#c84a3a'); }
  else if (n === WATER) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) PP.rect(x + 4 + i * 5, y + 7 + r * 6 + (i % 2), 4, 2, '#3a7ad8'); }
  else if (n >= 28) { for (let i = 0; i < 31 - n; i++) PP.rect(x + 6 + i * 6, y + 10, 3, 8, c); PP.rect(x + 4, y + 21, 20, 1, c); } }
function piece(x, y, side, hl) { x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 7, y + 6, 15, 4);
  if (side === 0) { g.fillStyle = K; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y + 8); g.lineTo(x - 8, y + 8); g.fill(); g.fillStyle = '#f0e8d0'; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 6.5, y + 7); g.lineTo(x - 6.5, y + 7); g.fill(); PP.rect(x - 1, y - 6, 2, 12, '#fff'); }
  else { PP.rect(x - 7, y - 8, 14, 16, K); PP.rect(x - 6, y - 7, 12, 4, '#3a5ab8'); PP.rect(x - 4, y - 3, 8, 6, '#2a3a88'); PP.rect(x - 6, y + 3, 12, 4, '#3a5ab8'); PP.rect(x - 5, y - 6, 4, 1, '#7a9af8'); }
  if (hl) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.strokeRect(x - 12.5, y - 12.5, 25, 25); g.lineWidth = 1; } }
function stick(x, y, light) { PP.rect(x, y, 8, 34, K); PP.rect(x + 1, y + 1, 6, 32, light ? '#f0dca8' : '#5a3a1a'); if (light) { PP.rect(x + 2, y + 4, 4, 2, '#c8a868'); PP.rect(x + 2, y + 28, 4, 2, '#c8a868'); } else PP.rect(x + 2, y + 2, 1, 30, '#7a5a2a'); }
function render() {
  g.fillStyle = '#3a2a14'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) PP.rect((i * 59) % W, (i * 37) % H, 2, 1, '#44321a');
  if (state === 'menu') return menu();
  PP.rect(BX - 5, BY - 5, 10 * CS + 10, 3 * CS + 10, '#6a4a22'); PP.rect(BX - 4, BY - 4, 10 * CS + 8, 3 * CS + 8, '#8a6a32');
  for (let n = 1; n <= 30; n++) { const [x, y] = sq(n); PP.rect(x, y, CS, CS, K); PP.rect(x + 1, y + 1, CS - 2, CS - 2, (n % 2) ? '#e8d4a0' : '#dcc690'); PP.rect(x + 1, y + CS - 3, CS - 2, 2, '#c8b078'); glyph(n, x, y); PP.text(String(n), x + 2, y + 2, { c: '#bea878' }); }
  // path arrows
  g.fillStyle = 'rgba(90,58,26,.6)'; [[10, 11], [20, 21]].forEach(([a]) => { const [x, y] = sq(a); g.beginPath(); const xx = a === 10 ? x + CS + 2 : x - 2, dir = a === 10 ? 1 : -1; g.moveTo(xx, y + 18); g.lineTo(xx + dir * 4, y + 26); g.lineTo(xx, y + 34); g.fill(); });
  const show = state === 'move' && turn === 0 && !bot ? moves : [];
  for (const side of [0, 1]) pos[side].forEach((q, i) => { if (q > 30) return; const [x, y] = sq(q); piece(x + 14, y + 14, side, side === 0 && show.some(m => m.i === i)); });
  show.forEach(m => { if (m.to === 31) { PP.text('OFF', BX + 10 * CS - 8, BY + 3 * CS + 8, { c: '#ffd23f' }); return; } const [x, y] = sq(m.to); g.strokeStyle = '#ffd23f'; g.setLineDash([2, 2]); g.strokeRect(x + 2.5, y + 2.5, CS - 5, CS - 5); g.setLineDash([]); });
  // borne off
  for (const side of [0, 1]) { const off = pos[side].filter(q => q > 30).length, y = side ? 6 : BY + 3 * CS + 12; PP.text(side ? 'CPU' : 'YOU', BX, y, { c: side ? '#8aa8ff' : '#fff' }); PP.text('OFF ' + off + '/5', BX + 30, y, { c: '#c8a868' }); }
  // sticks
  const sx = 186, sy = 150; for (let k = 0; k < 4; k++) { const up = rollT > 0 ? Math.random() < .5 : sticks[k]; stick(sx + k * 12, sy + (rollT > 0 ? Math.sin(clock * 30 + k) * 2 : 0), roll != null && up); }
  PP.text(roll == null ? '' : String(roll), sx + 64, sy + 10, { s: 2, c: '#ffd23f' }); if (roll != null && (roll === 1 || roll === 4 || roll === 5)) PP.text('+ THROW', sx + 58, sy + 28, { c: '#c8a868' });
  const myThrow = state === 'play' && turn === 0 && !bot;
  if (PP.button('THROW', 20, 172, 64, 20, { fill: '#ffd23f', disabled: !myThrow })) if (myThrow) throwSticks();
  PP.text(turn === 0 ? (state === 'move' ? 'PICK A PIECE' : 'YOUR THROW') : 'CPU TURN', 92, 178, { c: turn === 0 ? '#ffd23f' : '#8aa8ff' });
  if (msgT > 0) PP.text(msg, W / 2 + 30, 6, { a: 'c', c: '#fff' });
  PP.drawParts();
  if (state === 'over') { g.fillStyle = 'rgba(26,16,8,.85)'; g.fillRect(0, 0, W, H); const won = pos[0].every(q => q > 30); PP.text(won ? 'YOU WIN!' : 'CPU WINS', W / 2, 60, { a: 'c', s: 3, c: won ? '#ffd23f' : '#8aa8ff', sh: K }); PP.text('GAMES WON ' + S.won + ' OF ' + S.played, W / 2, 96, { a: 'c', c: '#e8d4a0' }); if (PP.button('PLAY AGAIN', 110, 118, 100, 22, { fill: '#ffd23f' })) newGame(); if (PP.button('MENU', 130, 146, 60, 16)) state = 'menu'; }
}
function menu() {
  PP.text('SENET', W / 2, 16, { a: 'c', s: 4, c: '#ffd23f', sh: K });
  for (let k = 0; k < 4; k++) stick(128 + k * 16, 54 + Math.sin(clock * 3 + k) * 2, k % 2 === 0); piece(100, 70, 0); piece(220, 70, 1);
  PP.text('SQUARE 26 MUST BE LANDED ON - AVOID 27, THE WATER', W / 2, 98, { a: 'c', c: '#c8a868' });
  PP.text('THROWS OF 1, 4 AND 5 THROW AGAIN', W / 2, 110, { a: 'c', c: '#c8a868' });
  if (PP.button('EASY', 90, 124, 64, 18, { fill: diff === 0 ? '#ffd23f' : '#8a6a32' })) diff = 0; if (PP.button('HARD', 166, 124, 64, 18, { fill: diff === 1 ? '#ffd23f' : '#8a6a32' })) diff = 1;
  if (PP.button('PLAY', 120, 150, 80, 22, { fill: '#5af07a' }) || PP.hit('Enter', 'Space')) newGame();
  PP.text('WON ' + S.won + ' OF ' + S.played, W / 2, 182, { a: 'c', c: '#8a6a32' });
}
PP.loop(update, render);

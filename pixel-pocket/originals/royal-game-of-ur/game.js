/* Royal Game of Ur - Pixel Pocket version of the ancient race game */
const W = 320, H = 200, CS = 28, BX = 10, BY = 58;
PP.screen(W, H, '#3a2618');
const g = PP.x, K = '#1a0e08';
// path square -> board cell for each side (side 0 = you, bottom row 2; side 1 = cpu, top row 0)
function cell(side, p) { const row = side ? 0 : 2; if (p <= 4) return [4 - p, row]; if (p <= 12) return [p - 5, 1]; return [20 - p, row]; }
const ROSE = [4, 8, 14];
let S = PP.load('royal-game-of-ur', { won: 0, played: 0 });
let pos, turn, roll, dice, state = 'menu', moves, sel = null, anim = null, wait = 0, msg = '', msgT = 0, clock = 0, diff = 1, bot = null, rollT = 0;
function newGame() { pos = [Array(7).fill(0), Array(7).fill(0)]; turn = Math.random() < .5 ? 0 : 1; roll = null; dice = [0, 0, 0, 0]; state = 'play'; wait = .8; msg = turn ? 'CPU GOES FIRST' : 'YOU GO FIRST'; msgT = 1.5; PP.sfx('click'); }
function occupant(p, side) { // who is on side's path square p (shared middle squares 5-12)
  for (let s = 0; s < 2; s++) for (let i = 0; i < 7; i++) { const q = pos[s][i]; if (q < 1 || q > 14) continue; if (s === side && q === p) return [s, i]; if (s !== side && q === p && p >= 5 && p <= 12) return [s, i]; } return null; }
function legalMoves(side, n) { if (!n) return []; const out = [], seen = new Set();
  pos[side].forEach((q, i) => { if (q === 15) return; const t = q + n; if (t > 15) return; if (q === 0 && seen.has(0)) return; if (q === 0) seen.add(0);
    if (t < 15) { const o = occupant(t, side); if (o && o[0] === side) return; if (o && t === 8) return; out.push({ i, from: q, to: t, cap: o ? o[1] : null }); } else out.push({ i, from: q, to: 15, cap: null }); });
  return out; }
function doRoll() { dice = [0, 1, 2, 3].map(() => Math.random() < .5 ? 1 : 0); roll = dice.reduce((a, b) => a + b, 0); rollT = bot ? 0 : .5; PP.sfx('tick');
  moves = legalMoves(turn, roll); if (!moves.length) { msg = roll ? 'NO MOVES' : 'ROLLED 0 - NO MOVE'; msgT = 1.2; wait = bot ? 0 : 1.2; state = 'pass'; } else state = 'move'; }
function apply(m) { const side = turn; pos[side][m.i] = m.to; let extra = false;
  if (m.cap != null) { pos[1 - side][m.cap] = 0; PP.sfx('hit'); PP.shake(3); msg = side ? 'CPU KNOCKED YOU BACK!' : 'KNOCKED BACK!'; msgT = 1.3; const [cx, cy] = cell(side, m.to); PP.burst(BX + cx * CS + 14, BY + cy * CS + 14, 16, ['#ffd23f', '#fff', side ? '#5ab0ff' : '#ff6a5a'], 60, .5, 60); }
  else if (m.to === 15) { PP.sfx('coin'); msg = side ? 'CPU BORE OFF A PIECE' : 'PIECE HOME!'; msgT = 1.1; } else PP.sfx('click');
  if (ROSE.includes(m.to)) { extra = true; msg = 'ROSETTE - ROLL AGAIN!'; msgT = 1.3; PP.sfx('power'); }
  if (pos[side].every(q => q === 15)) { state = 'over'; S.played++; if (side === 0) S.won++; PP.save('royal-game-of-ur', S); PP.sfx(side === 0 ? 'win' : 'lose'); return; }
  if (!extra) turn = 1 - side; roll = null; state = 'play'; wait = bot ? 0 : (turn ? .7 : .2); sel = null; }
// computer choice
function danger(side, p) { if (p < 5 || p > 12 || p === 8) return 0; let d = 0; for (const q of pos[1 - side]) { if (q > 12) continue; const gap = p - q; if (gap >= 1 && gap <= 4) d += [0, .25, .375, .25, .0625][gap]; } return Math.min(1, d); }
function scoreMove(side, m) { let s = m.to - m.from; if (m.cap != null) s += 8 + pos[1 - side][m.cap] * .5; if (ROSE.includes(m.to)) s += 6; if (m.to === 8) s += 3; if (m.to === 15) s += 5;
  if (m.from === 8) s -= 4; s -= danger(side, m.to) * 10; s += danger(side, m.from) * (diff ? 8 : 0); return s + Math.random() * (diff ? .5 : 3); }
function choose(side) { if (!diff && side === 1 && Math.random() < .25) return PP.pick(moves); return moves.slice().sort((a, b) => scoreMove(side, b) - scoreMove(side, a))[0]; }
const MUS_G = PP.genSong('royal-game-of-ur', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (rollT > 0) { rollT -= dt; return; }
  if (state === 'menu' || state === 'over') return;
  if (state === 'pass') { wait -= dt; if (wait <= 0) { turn = 1 - turn; state = 'play'; roll = null; wait = bot ? 0 : (turn ? .7 : .2); } return; }
  const auto = turn === 1 || bot;
  if (state === 'play') { if (auto) { wait -= dt; if (wait <= 0) doRoll(); } else if (PP.hit('Space', 'Enter')) doRoll(); return; }
  if (state === 'move') { if (auto) { wait -= dt; if (wait <= 0) { apply(turn === 1 ? choose(1) : bot(moves)); } return; }
    if (moves.length === 1 && PP.hit('Space', 'Enter')) return apply(moves[0]);
    if (PP.ptr.hit) { const m = pick(PP.ptr); if (m) apply(m); } }
}
function pieceXY(side, q, i) { if (q === 0) return [BX + (side ? 4 : 4) * CS + 4 + idxOf(side, 0, i) * 7, side ? BY - 24 : BY + 3 * CS + 10]; if (q === 15) return [BX + 6 * CS + 2 + idxOf(side, 15, i) * 7, side ? BY - 24 : BY + 3 * CS + 10]; const [cx, cy] = cell(side, q); return [BX + cx * CS + 14, BY + cy * CS + 14]; }
function idxOf(side, q, i) { let n = 0; for (let k = 0; k < i; k++) if (pos[side][k] === q) n++; return n; }
function pick(p) { for (const m of moves) { const [x, y] = pieceXY(0, m.from, m.i); if (Math.hypot(p.x - x, p.y - y) < 12) return m; const [tx, ty] = m.to === 15 ? [BX + 7 * CS + 14, BY + 2 * CS + 14] : pieceXY(0, m.to, 0); if (Math.abs(p.x - tx) < 14 && Math.abs(p.y - ty) < 14) return m; } return null; }
// ---------- drawing ----------
function tile(cx, cy) { const x = BX + cx * CS, y = BY + cy * CS; PP.rect(x, y, CS, CS, K); PP.rect(x + 1, y + 1, CS - 2, CS - 2, '#e8d8b0'); PP.rect(x + 1, y + CS - 3, CS - 2, 2, '#c8b088');
  const rose = (cx === 0 && cy !== 1) || (cx === 6 && cy !== 1) || (cx === 3 && cy === 1);
  if (rose) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; PP.rect(x + 13 + Math.cos(a) * 7 - 2, y + 13 + Math.sin(a) * 7 - 2, 4, 4, '#c83a3a'); } PP.rect(x + 10, y + 10, 8, 8, '#2a6ac8'); PP.rect(x + 12, y + 12, 4, 4, '#ffd23f'); return; }
  const pat = (cx * 7 + cy * 3) % 4; if (cy === 1 && cx % 2 === 0) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) PP.rect(x + 6 + i * 7, y + 6 + j * 7, 3, 3, '#3a7a8a'); } else if (pat === 0) { PP.rect(x + 6, y + 6, 16, 16, '#8a5a3a'); PP.rect(x + 9, y + 9, 10, 10, '#e8d8b0'); PP.rect(x + 12, y + 12, 4, 4, '#3a7a8a'); } else if (pat === 1) { for (let i = 0; i < 4; i++) PP.rect(x + 5 + i * 5, y + 5 + i * 5, 4, 4, '#8a5a3a'); } else { PP.rect(x + 5, y + 12, 18, 4, '#3a7a8a'); PP.rect(x + 12, y + 5, 4, 18, '#3a7a8a'); } }
function piece(x, y, side, hl) { x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 1, y + 2, 9, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = side ? '#3a6ad8' : '#f0e8d8'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = side ? '#5a8af8' : '#fff'; g.beginPath(); g.arc(x - 1, y - 1, 5, 0, 7); g.fill();
  for (let k = 0; k < 5; k++) PP.rect(x - 1 + Math.cos(k * 1.256) * 4, y - 1 + Math.sin(k * 1.256) * 4, 2, 2, side ? '#1a3a8a' : '#2a2a2a'); if (hl) { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11 + Math.sin(clock * 8), 0, 7); g.stroke(); g.lineWidth = 1; } }
function smallPiece(x, y, side) { PP.rect(x - 3, y - 3, 7, 7, K); PP.rect(x - 2, y - 2, 5, 5, side ? '#3a6ad8' : '#f0e8d8'); }
function tetra(x, y, up) { g.fillStyle = K; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y + 6); g.lineTo(x - 9, y + 6); g.closePath(); g.fill(); g.fillStyle = '#d8b888'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y + 5); g.lineTo(x - 7, y + 5); g.closePath(); g.fill(); g.fillStyle = '#a88858'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 7, y + 5); g.lineTo(x, y + 5); g.closePath(); g.fill(); if (up) PP.rect(x - 2, y - 6, 4, 4, '#fff'); }
function render() {
  g.fillStyle = '#3a2618'; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) PP.rect((i * 53) % W, (i * 31) % H, 2, 1, '#44301f');
  if (state === 'menu') return menu();
  PP.rect(BX - 4, BY - 4, 8 * CS + 8, 3 * CS + 8, '#6a4228'); PP.rect(BX - 3, BY - 3, 8 * CS + 6, 3 * CS + 6, '#8a5a38');
  for (let cy = 0; cy < 3; cy++) for (let cx = 0; cx < 8; cx++) { if (cy !== 1 && (cx === 4 || cx === 5)) { PP.rect(BX + cx * CS, BY + cy * CS, CS, CS, '#3a2618'); continue; } tile(cx, cy); }
  // start and finish trays
  for (const side of [0, 1]) { const y = side ? BY - 24 : BY + 3 * CS + 10; PP.text(side ? 'CPU' : 'YOU', BX - 2, y - 3, { c: side ? '#8ab0ff' : '#fff' }); PP.text('START', BX + 4 * CS + 4, y + (side ? -17 : 11), { c: '#a88a68' }); PP.text('HOME ' + pos[side].filter(q => q === 15).length + '/7', BX + 6 * CS + 2, y + (side ? -17 : 11), { c: '#a88a68' }); }
  // arrows of travel for you
  const show = state === 'move' && turn === 0 && !bot ? moves : [];
  for (const side of [1, 0]) pos[side].forEach((q, i) => { if (q === 0 && idxOf(side, 0, i) > 0 && false) return; const [x, y] = pieceXY(side, q, i); if (q === 15) smallPiece(x, y, side); else piece(x, y, side, side === 0 && show.some(m => m.i === i)); });
  // destination hints
  show.forEach(m => { if (m.to === 15) { PP.text('OFF', BX + 7 * CS + 8, BY + 2 * CS + 32, { c: '#ffd23f' }); return; } const [x, y] = pieceXY(0, m.to, 0); g.strokeStyle = '#ffd23f'; g.setLineDash([2, 2]); g.strokeRect(x - 12.5, y - 12.5, 25, 25); g.setLineDash([]); });
  // dice
  const dx = 279, dy = 100; PP.box(dx - 37, dy - 24, 74, 60, '#2a1a10', '#1a0e08');
  for (let k = 0; k < 4; k++) { const up = rollT > 0 ? Math.random() < .5 : dice[k]; tetra(dx - 25 + k * 16.5, dy - 8, roll != null && up); }
  PP.text(roll == null ? '-' : String(roll), dx + 2, dy + 6, { a: 'c', s: 2, c: '#ffd23f' });
  const myRoll = state === 'play' && turn === 0 && !bot;
  if (PP.button('ROLL', 6, 168, 60, 22, { fill: '#ffd23f', disabled: !myRoll })) if (myRoll) doRoll();
  PP.text(turn === 0 ? (state === 'move' ? 'PICK A PIECE TO MOVE' : 'YOUR TURN - ROLL') : 'CPU TURN', 74, 176, { c: turn === 0 ? '#ffd23f' : '#8ab0ff' });
  if (msgT > 0) { PP.rect(0, 2, W, 12, 'rgba(0,0,0,.5)'); PP.text(msg, W / 2, 5, { a: 'c', c: '#fff' }); }
  PP.drawParts();
  if (state === 'over') { g.fillStyle = 'rgba(20,10,4,.82)'; g.fillRect(0, 0, W, H); const won = pos[0].every(q => q === 15); PP.text(won ? 'YOU WIN!' : 'CPU WINS', W / 2, 60, { a: 'c', s: 3, c: won ? '#ffd23f' : '#8ab0ff', sh: K }); PP.text('GAMES WON ' + S.won + ' OF ' + S.played, W / 2, 96, { a: 'c', c: '#e8d8b0' }); if (PP.button('PLAY AGAIN', 110, 118, 100, 22, { fill: '#ffd23f' })) newGame(); if (PP.button('MENU', 130, 146, 60, 16)) state = 'menu'; }
}
function menu() {
  PP.text('ROYAL GAME', W / 2, 18, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('OF UR', W / 2, 44, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  for (let i = 0; i < 4; i++) tetra(124 + i * 24, 84 + Math.sin(clock * 3 + i) * 2, i % 2 === 0);
  piece(96, 84, 0); piece(224, 84, 1);
  PP.text('CPU', W / 2, 106, { a: 'c', c: '#a88a68' });
  if (PP.button('EASY', 90, 114, 64, 18, { fill: diff === 0 ? '#ffd23f' : '#8a6a4a' })) diff = 0; if (PP.button('HARD', 166, 114, 64, 18, { fill: diff === 1 ? '#ffd23f' : '#8a6a4a' })) diff = 1;
  if (PP.button('PLAY', 120, 140, 80, 22, { fill: '#5af07a' }) || PP.hit('Enter', 'Space')) newGame();
  PP.text('WON ' + S.won + ' OF ' + S.played + ' - ROSETTES GIVE AN EXTRA ROLL', W / 2, 176, { a: 'c', c: '#a88a68' });
}
PP.loop(update, render);

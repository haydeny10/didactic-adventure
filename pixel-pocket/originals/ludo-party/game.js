/* Ludo Party - an original Pixel Pocket version of the classic race board game */
const W = 320, H = 200;
PP.screen(W, H, '#2a3a5a');
const g = PP.x;
const CS = 12, BX = 70, BY = 10;
const TRACK = [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [14, 7], [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8], [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14], [7, 14], [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8], [0, 7], [0, 6]];
const START = [0, 13, 26, 39], SAFE = new Set([0, 13, 26, 39, 8, 21, 34, 47]);
const HOMECOL = [i => [1 + i, 7], i => [7, 1 + i], i => [13 - i, 7], i => [7, 13 - i]];
const BASE = [[1.5, 1.5], [10.5, 1.5], [10.5, 10.5], [1.5, 10.5]];
const COL = [['#e0503a', '#ff9f80', '#7a2016'], ['#3fbf5a', '#9fffb0', '#1a6a2a'], ['#ffc22b', '#fff0a0', '#9a6a10'], ['#3f7ad9', '#8fb8ff', '#1e3a7a']];
const CNAME = ['RED', 'GREEN', 'YELLOW', 'BLUE'];
const mkPawn = c => PP.sprite(['...kkk...', '..kblk..'.padEnd(9, '.'), '..kbbbk..', '...kbk...', '..kbbbk..', '.kbbbbbk.', '.kdbbbdk.', 'kkkkkkkkk'].map(r => r.replace('l', 'l')), { k: '#1e1e2e', b: c[0], l: c[1], d: c[2] }, 1);
const PAWN = COL.map(mkPawn);
let toks, players, turn, die, rolling, state = 'menu', mode = 0, sixes, movable, wait, anim = null, msg = '', msgT = 0, winners;
let stats = PP.load('ludo-party', { wins: 0, games: 0 });
function start(m) {
  mode = m; toks = [0, 1, 2, 3].map(() => [-1, -1, -1, -1]);
  const humans = m === 0 ? [0] : m === 1 ? [0, 2] : [0, 1, 2, 3];
  players = [0, 1, 2, 3].map(p => ({ cpu: !humans.includes(p) }));
  turn = 0; die = 0; state = 'roll'; sixes = 0; movable = []; wait = .5; winners = []; PP.sfx('click');
}
const abs = (p, rel) => (START[p] + rel) % 52;
function cellOf(p, k) { const r = toks[p][k]; if (r < 0) { const [bx, by] = BASE[p]; return [bx + (k % 2) * 2 + .5, by + (k >> 1) * 2 + .5]; } if (r <= 50) return TRACK[abs(p, r)].map(v => v + .5); if (r <= 55) return HOMECOL[p](r - 51).map(v => v + .5); return [7.5 + [-1, 0, 1, 0][p] * .7, 7.5 + [0, -1, 0, 1][p] * .7]; }
const px = c => [BX + c[0] * CS, BY + c[1] * CS];
function canMove(p, k, d) { const r = toks[p][k]; if (r >= 56) return false; if (r < 0) return d === 6; return r + d <= 56; }
function roll() { die = PP.ri(1, 6); rolling = .45; PP.sfx('click'); state = 'rolling'; }
function afterRoll() {
  if (die === 6) sixes++; else sixes = 0;
  if (sixes === 3) { msg = 'THREE SIXES - TURN LOST'; msgT = 1.3; sixes = 0; return endTurn(false); }
  movable = [0, 1, 2, 3].filter(k => canMove(turn, k, die));
  if (!movable.length) { msg = 'NO MOVE'; msgT = .9; wait = .9; state = 'pass'; return; }
  state = 'pick'; wait = players[turn].cpu ? .5 : (movable.length === 1 || new Set(movable.map(k => toks[turn][k])).size === 1 ? .45 : 99);
}
function move(k) {
  const p = turn, r = toks[p][k]; movable = [];
  const path = []; if (r < 0) path.push(0); else for (let i = 1; i <= die; i++) path.push(r + i);
  anim = { p, k, path, i: 0, t: 0 }; state = 'anim';
}
function land() {
  const { p, k } = anim; anim = null; const r = toks[p][k]; let bonus = false;
  if (r >= 0 && r <= 50) { const a = abs(p, r); if (!SAFE.has(a)) for (let q = 0; q < 4; q++) if (q !== p) for (let j = 0; j < 4; j++) { const rq = toks[q][j]; if (rq >= 0 && rq <= 50 && abs(q, rq) === a) { toks[q][j] = -1; bonus = true; msg = CNAME[p] + ' KNOCKS ' + CNAME[q] + ' HOME!'; msgT = 1.3; PP.sfx('hit'); PP.shake(3); const [x, y] = px(TRACK[a]); PP.burst(x + 6, y + 6, 16, [COL[q][0], '#fff'], 60); } } }
  if (r === 56) { bonus = true; PP.sfx('coin'); const [x, y] = px([7.5, 7.5]); PP.burst(x, y, 20, [COL[p][0], COL[p][1], '#ffd23f'], 70); msg = CNAME[p] + ' PAWN HOME!'; msgT = 1; }
  if (toks[p].every(v => v === 56)) { winners.push(p); if (winners.length === 1) { stats.games++; if (!players[p].cpu && mode === 0) stats.wins++; PP.save('ludo-party', stats); PP.sfx(players[p].cpu && mode === 0 ? 'lose' : 'win'); } const left = [0, 1, 2, 3].filter(q => !winners.includes(q) && toks[q].some(v => v >= 0 || true)); if (winners.length >= 1 && (mode === 0 ? winners.includes(0) || winners.length >= 3 : winners.length >= 1)) { state = 'over'; return; } }
  endTurn(die === 6 || bonus);
}
function endTurn(again) {
  if (!again) { sixes = 0; do { turn = (turn + 1) % 4; } while (winners.includes(turn)); }
  state = 'roll'; wait = players[turn].cpu ? .6 : 0; die = again ? die : 0;
}
function cpuPick() {
  const p = turn; let best = movable[0], bv = -1e9;
  for (const k of movable) { const r = toks[p][k], nr = r < 0 ? 0 : r + die; let v = nr * .5;
    if (nr === 56) v += 50; if (r < 0) v += 30;
    if (nr <= 50) { const a = abs(p, nr); if (SAFE.has(a)) v += 8; for (let q = 0; q < 4; q++) if (q !== p) for (const rq of toks[q]) { if (rq < 0 || rq > 50) continue; const aq = abs(q, rq); if (aq === a && !SAFE.has(a)) v += 40; const behind = (a - aq + 52) % 52; if (!SAFE.has(a) && behind >= 1 && behind <= 6) v -= 12; } } else v += 10;
    if (r >= 0 && r <= 50) { const a = abs(p, r); for (let q = 0; q < 4; q++) if (q !== p) for (const rq of toks[q]) { if (rq < 0 || rq > 50) continue; const behind = (a - abs(q, rq) + 52) % 52; if (!SAFE.has(a) && behind >= 1 && behind <= 6) v += 10; } }
    v += Math.random(); if (v > bv) { bv = v; best = k; } }
  move(best);
}
function tokAt(pt) { const p = turn; for (const k of movable) { const [x, y] = px(cellOf(p, k)); if (Math.hypot(pt.x - x, pt.y - y) < 9) return k; } return -1; }
const MUS_G = PP.genSong('ludo-party', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  if (state === 'menu') { ['VS 3 CPUS', '2 PLAYERS + 2 CPUS', '4 PLAYERS'].forEach((t, m) => { if (PP.tapped(98, 88 + m * 24, 124, 18)) start(m); }); return; }
  if (state === 'over') { if (PP.tapped(110, 130, 100, 18) || PP.hit('Enter')) state = 'menu'; return; }
  const cpu = players[turn].cpu;
  if (state === 'roll') { if (cpu) { wait -= dt; if (wait <= 0) roll(); } else if (PP.ptr.hit || PP.hit('Space', 'Enter')) roll(); return; }
  if (state === 'rolling') { rolling -= dt; if (rolling <= 0) afterRoll(); return; }
  if (state === 'pass') { wait -= dt; if (wait <= 0) endTurn(false); return; }
  if (state === 'pick') { if (cpu) { wait -= dt; if (wait <= 0) cpuPick(); return; } wait -= dt; if (wait <= 0) return move(movable[0]);
    for (let i = 0; i < movable.length; i++) if (PP.hit('Digit' + (i + 1))) return move(movable[i]);
    if (PP.ptr.hit) { const k = tokAt(PP.ptr); if (k >= 0) move(k); } return; }
  if (state === 'anim') { anim.t += dt; if (anim.t > .12) { anim.t = 0; toks[anim.p][anim.k] = anim.path[anim.i++]; PP.sfx('tick'); if (anim.i >= anim.path.length) land(); } }
}
function drawBoard() {
  PP.rect(BX - 3, BY - 3, CS * 15 + 6, CS * 15 + 6, '#1e1e2e'); PP.rect(BX, BY, CS * 15, CS * 15, '#fffdf6');
  for (let p = 0; p < 4; p++) { const [bx, by] = [[0, 0], [9, 0], [9, 9], [0, 9]][p]; PP.rect(BX + bx * CS, BY + by * CS, CS * 6, CS * 6, COL[p][0]); PP.rect(BX + (bx + 1) * CS, BY + (by + 1) * CS, CS * 4, CS * 4, '#fffdf6');
    for (let k = 0; k < 4; k++) { const [cx, cy] = px([BASE[p][0] + (k % 2) * 2 + .5, BASE[p][1] + (k >> 1) * 2 + .5]); g.fillStyle = COL[p][1]; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { const [x, y] = HOMECOL[p](i); PP.rect(BX + x * CS, BY + y * CS, CS, CS, COL[p][0]); }
    const [sx, sy] = TRACK[START[p]]; PP.rect(BX + sx * CS, BY + sy * CS, CS, CS, COL[p][1]); }
  g.strokeStyle = '#1e1e2e55'; g.lineWidth = 1;
  for (const [x, y] of TRACK) g.strokeRect(BX + x * CS + .5, BY + y * CS + .5, CS - 1, CS - 1);
  for (let p = 0; p < 4; p++) for (let i = 0; i < 5; i++) { const [x, y] = HOMECOL[p](i); g.strokeRect(BX + x * CS + .5, BY + y * CS + .5, CS - 1, CS - 1); }
  for (const a of [8, 21, 34, 47]) { const [x, y] = TRACK[a]; PP.text('*', BX + x * CS + 6, BY + y * CS + 3, { a: 'c', c: '#9a8a70' }); }
  /* centre triangles */
  const cx = BX + 7.5 * CS, cy = BY + 7.5 * CS, h = 1.5 * CS; const tri = [[[-h, -h], [-h, h]], [[-h, -h], [h, -h]], [[h, -h], [h, h]], [[-h, h], [h, h]]];
  tri.forEach(([a, b], p) => { g.fillStyle = COL[p][0]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + a[0], cy + a[1]); g.lineTo(cx + b[0], cy + b[1]); g.fill(); });
}
function drawDie(x, y, v) { PP.box(x, y, 26, 26, '#fffdf6', '#1e1e2e'); if (!v) { PP.text('?', x + 13, y + 9, { a: 'c', c: '#1e1e2e' }); return; } const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[v]; for (const [a, b] of P) PP.rect(x + 5 + a * 6, y + 5 + b * 6, 4, 4, '#1e1e2e'); }
function draw() {
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, W, H);
  drawBoard();
  if (state === 'menu') {
    g.fillStyle = '#000000bb'; g.fillRect(84, 30, 152, 140); PP.text('LUDO PARTY', W / 2, 40, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('ROLL, RACE AND KNOCK', W / 2, 62, { a: 'c', c: '#fff' }); PP.text('RIVALS BACK HOME', W / 2, 72, { a: 'c', c: '#fff' });
    ['VS 3 CPUS', '2 PLAYERS + 2 CPUS', '4 PLAYERS'].forEach((t, m) => PP.button(t, 98, 88 + m * 24, 124, 18)); if (stats.games) PP.text('WON ' + stats.wins + ' OF ' + stats.games, W / 2, 162, { a: 'c', c: '#9fe0b0' }); return;
  }
  /* pawns */
  const list = []; for (let p = 0; p < 4; p++) for (let k = 0; k < 4; k++) list.push([p, k]);
  const stackN = {};
  for (const [p, k] of list) { const c = cellOf(p, k); let [x, y] = px(c); const key = Math.round(x) + ',' + Math.round(y); const n = stackN[key] = (stackN[key] || 0) + 1; x += (n - 1) * 3; y -= (n - 1) * 2;
    const can = state === 'pick' && p === turn && movable.includes(k) && !players[turn].cpu; const hop = anim && anim.p === p && anim.k === k ? -Math.sin(anim.t / .12 * Math.PI) * 4 : 0;
    if (can) { g.strokeStyle = Math.sin(PP.time * 8) > 0 ? '#fff' : '#ffd23f'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); }
    g.drawImage(PAWN[p], Math.round(x) - 4, Math.round(y - 6 + hop) - (can ? Math.abs(Math.sin(PP.time * 6)) * 2 : 0)); }
  /* side panel */
  const sideX = turn === 0 || turn === 3 ? 8 : 258;
  PP.box(sideX, 70, 54, 64, COL[turn][2], '#1e1e2e'); PP.text(CNAME[turn], sideX + 27, 74, { a: 'c', c: COL[turn][1] });
  drawDie(sideX + 14, 86, state === 'rolling' ? PP.ri(1, 6) : die);
  PP.text(players[turn].cpu ? 'CPU' : state === 'roll' ? 'TAP TO ROLL' : state === 'pick' ? 'PICK PAWN' : '', sideX + 27, 118, { a: 'c', c: '#fff' });
  for (let p = 0; p < 4; p++) { const hm = toks[p].filter(v => v === 56).length; const x = p === 0 || p === 3 ? 8 : 258, y = p < 2 ? 10 : 150; PP.text((players[p].cpu ? 'CPU ' : 'YOU ') + hm + '/4', x + 27, y + 14, { a: 'c', c: COL[p][1] }); g.drawImage(PAWN[p], x + 23, y); }
  if (msgT > 0) { const mw = PP.tw(msg) + 10; PP.box(W / 2 - mw / 2, 186, mw, 13, '#1e1e2e', '#000'); PP.text(msg, W / 2, 189, { a: 'c', c: '#ffd23f' }); }
  PP.drawParts();
  if (state === 'over') { const w = winners[0]; g.fillStyle = '#000000bb'; g.fillRect(70, 60, 180, 96); PP.text(players[w].cpu ? CNAME[w] + ' WINS' : mode === 0 ? 'YOU WIN!' : CNAME[w] + ' WINS!', W / 2, 74, { a: 'c', s: 2, c: COL[w][1] }); PP.text('ALL FOUR PAWNS HOME', W / 2, 102, { a: 'c', c: '#fff' }); PP.button('MENU', 110, 130, 100, 18); }
}
PP.loop(update, draw);

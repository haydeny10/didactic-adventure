/* Snakes and Ladders - an original Pixel Pocket board game */
const W = 320, H = 200, CS = 18, BX = 6, BY = 10;
PP.screen(W, H, '#2d4a3a');
const g = PP.x;
const BOARDS = [
  { name: 'MEADOW', a: '#bfe3a0', b: '#9fd08a', edge: '#4d7a3a', bg: '#2d4a3a',
    lad: { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 }, sn: { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 } },
  { name: 'JUNGLE', a: '#d8c890', b: '#a9c27a', edge: '#5a6a2a', bg: '#26402a',
    lad: { 2: 23, 8: 34, 20: 77, 32: 68, 41: 79, 74: 88, 85: 95 }, sn: { 29: 9, 38: 15, 47: 5, 53: 33, 62: 37, 86: 54, 92: 70, 97: 25 } },
  { name: 'VOLCANO', a: '#f0c8a0', b: '#d89a78', edge: '#7a3a2a', bg: '#3a2428',
    lad: { 3: 21, 11: 30, 28: 55, 46: 67, 58: 77, 71: 91 }, sn: { 17: 7, 36: 6, 49: 26, 56: 34, 64: 42, 79: 60, 87: 24, 93: 73, 98: 78 } }
];
const SNC = [['#4caf50', '#2e7d32', '#ffeb3b'], ['#e05050', '#9a2a2a', '#ffd23f'], ['#5a8ae0', '#2a4a9a', '#ffffff'], ['#b070e0', '#6a3a9a', '#ffd23f'], ['#f0a030', '#a06010', '#3a2a1a']];
const COLS = ['#ff5a5a', '#4aa8ff', '#ffd23f', '#5ad87a'];
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
let stats = PP.load('snakes-and-ladders', { wins: 0, games: 0, board: 0, seats: ['you', 'cpu', 'cpu', 'off'] });
const save = () => PP.save('snakes-and-ladders', stats);
let state = 'menu', B, players, turn, phase, die = 1, dieT = 0, timer = 0, path = [], pathT = 0, msg = '', msgT = 0, winner = -1, snakeGeo = {};
function cellXY(n) { const r = Math.floor((n - 1) / 10), c = r % 2 === 0 ? (n - 1) % 10 : 9 - (n - 1) % 10; return { x: BX + c * CS + CS / 2, y: BY + (9 - r) * CS + CS / 2 }; }
function snakePts(h, t, k) {
  const A = cellXY(h), Z = cellXY(t), dx = Z.x - A.x, dy = Z.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
  const wig = Math.min(10, L / 6) * (k % 2 ? 1 : -1);
  for (let i = 0; i <= 40; i++) { const u = i / 40, s = Math.sin(u * Math.PI * 2.5) * wig * Math.sin(u * Math.PI); pts.push({ x: A.x + dx * u + nx * s, y: A.y + dy * u + ny * s }); }
  return pts;
}
function start() {
  B = BOARDS[stats.board]; snakeGeo = {}; Object.keys(B.sn).forEach((h, k) => snakeGeo[h] = snakePts(+h, B.sn[h], k));
  const humans = stats.seats.filter(s => s === 'you').length; let cpuN = 0, hN = 0;
  players = []; stats.seats.forEach((s, i) => { if (s === 'off') return; const name = s === 'cpu' ? 'CPU ' + (++cpuN) : humans > 1 ? 'P' + (++hN) : 'YOU';
    players.push({ col: COLS[i], cpu: s === 'cpu', name, pos: 0, x: BX - 0, y: BY + 9 * CS + CS / 2, re: 1, hop: 0 }); });
  place(); players.forEach(p => { p.x = p.tx; p.y = p.ty; });
  turn = 0; phase = 'wait'; timer = .6; winner = -1; state = 'play'; stats.games++; save(); PP.sfx('click');
}
const cur = () => players[turn];
function roll() { die = 1 + Math.floor(Math.random() * 6); phase = 'rolling'; dieT = .45; PP.sfx('tick'); }
function walk() {
  const p = cur(); path = []; let pos = p.pos, dir = 1;
  for (let i = 0; i < die; i++) { if (pos === 100) dir = -1; pos += dir; path.push(pos); }
  phase = 'move'; pathT = 0;
}
function landing(p) {
  if (B.lad[p.pos]) { p.slide = { kind: 'lad', from: p.pos, to: B.lad[p.pos], u: 0 }; phase = 'slide'; PP.sfx('power'); msg = p.name + ' CLIMBS A LADDER!'; msgT = 1.4; return; }
  if (B.sn[p.pos]) { p.slide = { kind: 'sn', from: p.pos, to: B.sn[p.pos], u: 0 }; phase = 'slide'; PP.sfx('lose'); msg = 'SSSS! ' + p.name + ' SLIDES DOWN'; msgT = 1.4; return; }
  endMove();
}
function endMove() {
  const p = cur();
  if (p.pos === 100) { winner = turn; state = 'won'; if (!p.cpu) stats.wins++; save(); PP.sfx('win'); PP.burst(p.x, p.y, 40, COLS, 90, 1.2, 60); return; }
  if (die === 6) { msg = p.name + ' ROLLED A 6 - GO AGAIN'; msgT = 1.2; } else turn = (turn + 1) % players.length;
  phase = 'wait'; timer = cur().cpu ? .45 : 0;
}
// where would this roll end? used by the reroll choice
function wouldLand(pos, d) { for (let i = 0, dir = 1; i < d; i++) { if (pos === 100) dir = -1; pos += dir; } return pos; }
function useReroll() { const p = cur(); if (phase !== 'decide' || p.re < 1) return; p.re--; msg = p.name + ' USES THE LUCKY REROLL'; msgT = 1.2; roll(); }
const MUS_G = PP.genSong('snakes-and-ladders', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  if (state === 'menu') return;
  players.forEach(p => { if (phase !== 'slide' || p !== cur()) { const tx = p.tx ?? p.x, ty = p.ty ?? p.y; p.x += (tx - p.x) * Math.min(1, dt * 14); p.y += (ty - p.y) * Math.min(1, dt * 14); } if (p.hop > 0) p.hop -= dt; });
  if (state === 'won') { if (Math.random() < .1) PP.burst(BX + Math.random() * 180, BY + Math.random() * 60, 8, COLS, 60, .9, 40); return; }
  if (PP.hit('Escape')) { state = 'menu'; return; }
  const p = cur();
  if (phase === 'wait') { timer -= dt; if (p.cpu && timer <= 0) roll(); else if (!p.cpu && PP.hit('Space', 'Enter')) roll(); }
  else if (phase === 'rolling') { dieT -= dt; if (Math.random() < .5) die = 1 + Math.floor(Math.random() * 6); if (dieT <= 0) { die = 1 + Math.floor(Math.random() * 6); afterRoll(); } }
  else if (phase === 'decide') { timer -= dt; if (!p.cpu && PP.hit('Space', 'Enter')) walk(); if (!p.cpu && PP.hit('KeyR')) useReroll(); if (p.cpu && timer <= 0) { const end = wouldLand(p.pos, die); if (p.re > 0 && B.sn[end] && B.sn[end] < end - 12) useReroll(); else walk(); } }
  else if (phase === 'move') { pathT -= dt; if (pathT <= 0) { if (!path.length) return landing(p); p.pos = path.shift(); place(p); p.hop = .12; PP.sfx('click'); pathT = .11; } }
  else if (phase === 'slide') {
    const s = p.slide; s.u += dt * (s.kind === 'lad' ? 1.2 : .9); const u = Math.min(1, s.u);
    let q; if (s.kind === 'lad') { const A = cellXY(s.from), Z = cellXY(s.to); q = { x: A.x + (Z.x - A.x) * u, y: A.y + (Z.y - A.y) * u }; } else { const pts = snakeGeo[s.from]; q = pts[Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)))]; }
    p.x = q.x; p.y = q.y; if (u >= 1) { p.pos = s.to; p.slide = null; place(p); p.x = p.tx; p.y = p.ty; endMove(); }
  }
}
function afterRoll() {
  const p = cur(), end = wouldLand(p.pos, die); msg = p.name + ' ROLLED ' + die; msgT = 1;
  // a reroll is only worth offering if this roll is bad
  if (p.re > 0 && (B.sn[end] || end < p.pos)) { phase = 'decide'; timer = .8; if (!p.cpu) { msg = B.sn[end] ? 'UH OH - A SNAKE! REROLL?' : 'BOUNCED BACK! REROLL?'; msgT = 99; } }
  else walk();
}
function place() {
  players.forEach(o => { const same = players.filter(q => q.pos === o.pos), k = same.indexOf(o), n = same.length, c = cellXY(Math.max(1, o.pos));
    o.tx = c.x + (n > 1 ? (k % 2 ? 4 : -4) : 0); o.ty = c.y + (n > 2 ? (k < 2 ? -4 : 4) : 0); });
}
function digits(n, x, y, col) { g.fillStyle = col; String(n).split('').forEach((d, i) => { const m = DIG[d]; for (let k = 0; k < 15; k++) if (m[k] === '1') g.fillRect(x + i * 4 + k % 3, y + Math.floor(k / 3), 1, 1); }); }
function drawBoard() {
  PP.rect(BX - 3, BY - 3, CS * 10 + 6, CS * 10 + 6, B.edge);
  for (let n = 1; n <= 100; n++) { const c = cellXY(n), x = c.x - CS / 2, y = c.y - CS / 2; PP.rect(x, y, CS, CS, (n + Math.floor((n - 1) / 10)) % 2 ? B.a : B.b);
    if (n === 100) { PP.rect(x + 1, y + 1, CS - 2, CS - 2, '#ffd23f'); PP.text('★', x + 6, y + 6, { c: '#a06010' }); }
    digits(n, x + 1, y + 1, 'rgba(40,40,30,.55)'); }
  // ladders
  Object.keys(B.lad).forEach(a => { const A = cellXY(+a), Z = cellXY(B.lad[a]), dx = Z.x - A.x, dy = Z.y - A.y, L = Math.hypot(dx, dy), nx = -dy / L * 3.5, ny = dx / L * 3.5;
    g.lineCap = 'round'; g.strokeStyle = '#5a3a1a'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(A.x + nx * s, A.y + ny * s); g.lineTo(Z.x + nx * s, Z.y + ny * s); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = '#a0703a'; for (let u = .08; u < 1; u += 7 / L) { const x = A.x + dx * u, y = A.y + dy * u; g.beginPath(); g.moveTo(x - nx, y - ny); g.lineTo(x + nx, y + ny); g.stroke(); }
    g.lineWidth = 1.5; g.strokeStyle = '#c8904a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(A.x + nx * s, A.y + ny * s); g.lineTo(Z.x + nx * s, Z.y + ny * s); g.stroke(); } });
  // snakes
  Object.keys(B.sn).forEach((h, k) => { const pts = snakeGeo[h], col = SNC[k % SNC.length]; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = pts.length - 1; i > 0; i--) { const w = 2 + 4 * (1 - i / pts.length); g.strokeStyle = '#1a1a1a'; g.lineWidth = w + 2; g.beginPath(); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[i - 1].x, pts[i - 1].y); g.stroke(); }
    for (let i = pts.length - 1; i > 0; i--) { const w = 2 + 4 * (1 - i / pts.length); g.strokeStyle = i % 6 < 3 ? col[0] : col[1]; g.lineWidth = w; g.beginPath(); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[i - 1].x, pts[i - 1].y); g.stroke(); }
    const hd = pts[0], nx = pts[2].x - hd.x, ny = pts[2].y - hd.y, L = Math.hypot(nx, ny) || 1, ux = -nx / L, uy = -ny / L;
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(hd.x, hd.y, 5, 0, 7); g.fill(); g.fillStyle = col[0]; g.beginPath(); g.arc(hd.x, hd.y, 4, 0, 7); g.fill();
    g.fillStyle = '#e03030'; g.fillRect(Math.round(hd.x + ux * 5), Math.round(hd.y + uy * 5), 2, 2);
    g.fillStyle = col[2]; g.fillRect(Math.round(hd.x - uy * 2 + ux) - 1, Math.round(hd.y + ux * 2 + uy) - 1, 2, 2); g.fillRect(Math.round(hd.x + uy * 2 + ux) - 1, Math.round(hd.y - ux * 2 + uy) - 1, 2, 2); });
}
function token(p, big) { const y = p.y - (p.hop > 0 ? Math.sin(p.hop / .12 * Math.PI) * 4 : 0), r = big ? 6 : 5;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(p.x, p.y + 4, r - 1, 2, 0, 0, 7); g.fill();
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(p.x, y, r + 1, 0, 7); g.fill(); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(Math.round(p.x - 2), Math.round(y - 3), 2, 2); }
function drawDie(x, y, n, s) { PP.box(x, y, s, s, '#fffaf0', '#1a1a1a', '#ffffff'); const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  const st = (s - 8) / 3; P.forEach(([a, b]) => PP.rect(x + 4 + a * st + st / 2 - 2, y + 4 + b * st + st / 2 - 2, 4, 4, n === 1 ? '#e03030' : '#1a1a1a')); }
function render() {
  if (state === 'menu') return menu();
  g.fillStyle = B.bg; g.fillRect(0, 0, W, H);
  drawBoard();
  players.forEach(p => { if (p !== cur()) token(p); }); token(cur(), true);
  PP.drawParts();
  // side panel
  const px = 196; PP.box(px, 6, 118, 188, 'rgba(0,0,0,.35)', 'rgba(0,0,0,.5)');
  PP.text(B.name, px + 59, 11, { a: 'c', c: '#ffd23f' });
  players.forEach((p, i) => { const y = 24 + i * 13; if (i === turn && state === 'play') PP.rect(px + 3, y - 2, 112, 11, 'rgba(255,255,255,.15)');
    g.fillStyle = p.col; g.fillRect(px + 7, y, 7, 7); PP.text(p.name, px + 18, y, { c: '#fff' }); PP.text(p.re ? '♥' : '', px + 70, y, { c: '#ff8aa0' }); PP.text(p.pos ? p.pos : 'START', px + 112, y, { a: 'r', c: '#e8e8d0' }); });
  const p = cur(); drawDie(px + 44, 84 + (phase === 'rolling' ? Math.round(Math.sin(dieT * 40) * 2) : 0), die, 30);
  if (state === 'play') {
    if (phase === 'wait' && !p.cpu) { if (PP.button('ROLL', px + 19, 122, 80, 18) || (PP.ptr.hit && PP.inRect(PP.ptr, px + 44, 84, 30, 30))) roll(); PP.text(p.name === 'YOU' ? 'YOUR TURN' : p.name + "'S TURN", px + 59, 146, { a: 'c', c: p.col }); }
    else if (phase === 'decide' && !p.cpu) { if (PP.button('REROLL ♥', px + 6, 122, 52, 18)) useReroll(); if (PP.button('KEEP', px + 62, 122, 50, 18)) { msgT = 0; walk(); } PP.text('ONE REROLL A GAME', px + 59, 146, { a: 'c', c: '#ff8aa0' }); }
    else PP.text(p.cpu && phase === 'wait' ? p.name + ' IS ROLLING' : '...', px + 59, 128, { a: 'c', c: p.col });
  }
  PP.text('♥ = LUCKY REROLL', px + 59, 162, { a: 'c', c: '#a8b8a0' });
  if (PP.button('MENU', px + 34, 174, 50, 14)) state = 'menu';
  if (msgT > 0 && state === 'play') { const w = PP.tw(msg) + 10; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(BX + 90 - w / 2, BY + 84, w, 13); PP.text(msg, BX + 90, BY + 87, { a: 'c', c: '#fff' }); }
  if (state === 'won') { const w = players[winner]; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 70, 192, 56); PP.text(w.name === 'YOU' ? 'YOU WIN!' : w.name + ' WINS!', 96, 80, { a: 'c', s: 2, c: w.col, sh: '#000' });
    if (PP.button('PLAY AGAIN', 46, 102, 100, 16)) start(); }
}
function menu() {
  g.fillStyle = '#2d4a3a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) PP.rect((i * 37) % W, (i * 53) % H, 2, 2, '#3a5a48');
  PP.text('SNAKES', W / 2, 10, { a: 'c', s: 3, c: '#7ad85a', sh: '#1a2a1a' }); PP.text('AND LADDERS', W / 2, 36, { a: 'c', s: 2, c: '#ffd23f', sh: '#1a2a1a' });
  PP.text('BOARD', W / 2, 60, { a: 'c', c: '#c8e0c0' });
  BOARDS.forEach((b, i) => { const x = 40 + i * 82; if (PP.button(b.name, x, 70, 76, 18, { fill: stats.board === i ? '#ffd23f' : '#6a8a70' })) { stats.board = i; save(); PP.sfx('click'); } });
  PP.text('PLAYERS - TAP TO CHANGE', W / 2, 98, { a: 'c', c: '#c8e0c0' });
  const nxt = { you: 'cpu', cpu: 'off', off: 'you' };
  stats.seats.forEach((s, i) => { const x = 24 + i * 70; g.fillStyle = COLS[i]; g.fillRect(x, 112, 64, 4);
    if (PP.button(s === 'you' ? 'PLAYER' : s.toUpperCase(), x, 118, 64, 18, { fill: s === 'off' ? '#4a5a50' : s === 'you' ? '#ffd23f' : '#8ab0ff' })) { stats.seats[i] = nxt[s]; save(); PP.sfx('click'); } });
  const n = stats.seats.filter(s => s !== 'off').length;
  if (n < 2) PP.text('PICK AT LEAST 2 PLAYERS', W / 2, 146, { a: 'c', c: '#ff8a8a' });
  if (PP.button('START', W / 2 - 50, 158, 100, 22, { disabled: n < 2 }) && n >= 2) start();
  PP.text('WINS ' + stats.wins, W / 2, 188, { a: 'c', c: '#a8c0a0' });
}
PP.loop(update, render);

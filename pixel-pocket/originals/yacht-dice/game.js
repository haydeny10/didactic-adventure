/* Yacht Dice - an original Pixel Pocket dice game */
const W = 320, H = 200;
PP.screen(W, H, '#2a1f4a');
const g = PP.x, K = '#140e24';
const CATS = ['ONES', 'TWOS', 'THREES', 'FOURS', 'FIVES', 'SIXES', '3 OF A KIND', '4 OF A KIND', 'FULL HOUSE', 'SMALL STRAIGHT', 'LARGE STRAIGHT', 'YACHT', 'CHANCE'];
const PAR = [2, 5, 8, 11, 14, 17, 15, 9, 18, 22, 18, 12, 22];
let S = PP.load('yacht-dice', { best: 0, games: 0, wins: 0, played: 0 });
const save = () => PP.save('yacht-dice', S);
let state = 'menu', mode = 'solo', cards, cur, dice, held, rollsLeft, rollT = 0, turnNo, cpuT = 0, cpuPlan = null, msg = '', msgT = 0, flash = null, botMe = null, clock = 0;
function newCard() { return { s: Array(13).fill(null), bonusY: 0 }; }
function newGame(m) { mode = m; cards = [newCard(), newCard()]; cur = 0; turnNo = 1; startTurn(); state = 'play'; PP.sfx('click'); }
function startTurn() { dice = [1, 2, 3, 4, 5]; held = [0, 0, 0, 0, 0]; rollsLeft = 3; cpuT = .8; cpuPlan = null; }
function counts(d) { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach(v => c[v]++); return c; }
function scoreOf(cat, d) { const c = counts(d), sum = d.reduce((a, b) => a + b, 0);
  if (cat < 6) return c[cat + 1] * (cat + 1);
  if (cat === 6) return c.some(n => n >= 3) ? sum : 0; if (cat === 7) return c.some(n => n >= 4) ? sum : 0;
  if (cat === 8) return (c.includes(3) && c.includes(2)) || c.includes(5) ? 25 : 0;
  const has = r => r.every(v => c[v]); if (cat === 9) return has([1, 2, 3, 4]) || has([2, 3, 4, 5]) || has([3, 4, 5, 6]) ? 30 : 0;
  if (cat === 10) return has([1, 2, 3, 4, 5]) || has([2, 3, 4, 5, 6]) ? 40 : 0; if (cat === 11) return c.includes(5) ? 50 : 0; return sum; }
const upper = cd => cd.s.slice(0, 6).reduce((a, b) => a + (b || 0), 0);
const total = cd => cd.s.reduce((a, b) => a + (b || 0), 0) + (upper(cd) >= 63 ? 35 : 0) + cd.bonusY;
function roll() { if (rollsLeft <= 0 || rollT > 0) return; for (let i = 0; i < 5; i++) if (!held[i]) dice[i] = 1 + Math.floor(Math.random() * 6); rollsLeft--; rollT = botMe ? 0 : .45; PP.sfx('tick'); }
function take(cat) { const cd = cards[cur]; if (cd.s[cat] != null || rollsLeft === 3) return; const v = scoreOf(cat, dice);
  if (counts(dice).includes(5) && cd.s[11] === 50) { cd.bonusY += 100; msg = 'YACHT BONUS +100!'; msgT = 1.6; PP.sfx('win'); }
  cd.s[cat] = v; flash = { p: cur, c: cat, t: .8 }; PP.sfx(v ? 'coin' : 'click');
  if (cat === 11 && v) { msg = 'YACHT!'; msgT = 1.6; PP.sfx('win'); PP.burst(248, 70, 30, ['#ffd23f', '#fff', '#ff8aa8'], 90, .8, 60); }
  const players = mode === 'vs' ? 2 : 1;
  if (cards.slice(0, players).every(c => c.s.every(x => x != null))) return endGame();
  cur = (cur + 1) % players; if (cur === 0) turnNo++; startTurn(); }
function endGame() { state = 'over'; S.played++; const me = total(cards[0]); if (me > S.best) S.best = me; if (mode === 'vs') { S.games++; if (me > total(cards[1])) S.wins++; } save(); PP.sfx(mode === 'solo' || me > total(cards[1]) ? 'win' : 'lose'); }
// computer player: one-roll lookahead with simulation
function bestCat(cd, d) { let b = -1, bv = -1e9; for (let c = 0; c < 13; c++) if (cd.s[c] == null) { let v = scoreOf(c, d) - PAR[c]; if (c < 6) { const need = 63 - upper(cd); if (scoreOf(c, d) >= (c + 1) * 3) v += 4; } if (c === 11 && scoreOf(11, d)) v += 20; if (c === 12) v -= 4; if (v > bv) { bv = v; b = c; } } return [b, bv]; }
function planHold(cd, d, rl) { let best = null, bv = -1e9; for (let m = 0; m < 32; m++) { let tot = 0; const N = 50; for (let k = 0; k < N; k++) { let dd = d.map((v, i) => (m >> i) & 1 ? v : 1 + Math.floor(Math.random() * 6)); if (rl > 1) { const c = counts(dd); let mx = 1; for (let v = 1; v <= 6; v++) if (c[v] > c[mx] || (c[v] === c[mx] && v > mx)) mx = v; dd = dd.map(v => v === mx ? v : 1 + Math.floor(Math.random() * 6)); } tot += bestCat(cd, dd)[1]; } if (tot / N > bv) { bv = tot / N; best = m; } }
  return [best, bv]; }
function cpuStep() { const cd = cards[cur];
  if (rollsLeft === 3) return roll();
  const [c0, v0] = bestCat(cd, dice);
  if (rollsLeft > 0) { const [m, mv] = planHold(cd, dice, rollsLeft); if (mv > v0 + .5 && m !== 31) { held = [0, 1, 2, 3, 4].map(i => (m >> i) & 1); return roll(); } }
  take(c0); }
const MUS_G = PP.genSong('yacht-dice', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
  if (rollT > 0) { rollT -= dt; return; }
  if (state !== 'play') return;
  if ((mode === 'vs' && cur === 1) || botMe) { cpuT -= dt; if (cpuT <= 0) { cpuT = botMe ? 0 : .7; cpuStep(); } return; }
  if (PP.hit('Space', 'Enter', 'KeyR')) roll();
  for (let i = 0; i < 5; i++) if (PP.hit('Digit' + (i + 1))) toggle(i);
}
function toggle(i) { if (rollsLeft === 3 || rollsLeft === 0 && false) return; held[i] = held[i] ? 0 : 1; PP.sfx('click'); }
// ---------- drawing ----------
const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
function die(x, y, v, s, hl, tilt) { x = Math.round(x); y = Math.round(y);
  PP.rect(x + 1, y + 2, s, s, 'rgba(0,0,0,.4)'); PP.rect(x, y, s, s, K); PP.rect(x + 1, y + 1, s - 2, s - 2, hl ? '#ffe8a0' : '#fffaf0'); PP.rect(x + 1, y + s - 4, s - 2, 3, hl ? '#e8c870' : '#d8d0e0'); PP.rect(x + 2, y + 2, s - 6, 1, '#fff');
  const p = Math.max(2, Math.round(s / 8)), m = Math.round(s * .22), step = (s - 2 * m - p) / 2; PIPS[v].forEach(([a, b]) => PP.rect(x + m + a * step, y + m + b * step - 1, p, p, v === 1 ? '#d8323c' : K)); }
const CX = 4, CY = 20, RH = 10.2;
function card() {
  const two = mode === 'vs', cw = 172; PP.box(CX, CY - 4, cw, 182, '#3a2e64', '#1e1636');
  PP.text('YOU', CX + (two ? 124 : 150), CY, { a: 'c', c: cur === 0 && state === 'play' ? '#ffd23f' : '#c8b8f0' }); if (two) PP.text('CPU', CX + 154, CY, { a: 'c', c: cur === 1 && state === 'play' ? '#ffd23f' : '#c8b8f0' });
  const players = two ? 2 : 1; let y = CY + 11;
  const row = (label, vals, opts = {}) => { if (opts.line) PP.rect(CX + 4, y - 2, cw - 8, 1, '#5a4a8a'); PP.text(label, CX + 6, y, { c: opts.c || '#e8e0ff' }); vals.forEach((v, p) => { if (v.t != null) PP.text(String(v.t), CX + (two ? 124 + p * 30 : 150), y, { a: 'c', c: v.c || '#fff' }); }); y += RH; };
  for (let c = 0; c < 13; c++) { if (c === 6) { row('BONUS AT 63', [0, 1].slice(0, players).map(p => ({ t: upper(cards[p]) >= 63 ? '+35' : upper(cards[p]), c: upper(cards[p]) >= 63 ? '#5af07a' : '#8a7ab8' })), { c: '#a898d8' }); }
    const ry = y; const myOpen = state === 'play' && cur === 0 && !botMe && rollsLeft < 3 && cards[0].s[c] == null;
    if (myOpen && PP.ptr.y >= ry - 2 && PP.ptr.y < ry + RH - 2 && PP.ptr.x > CX && PP.ptr.x < CX + cw) { g.fillStyle = 'rgba(255,210,63,.18)'; g.fillRect(CX + 3, ry - 2, cw - 6, RH); }
    if (flash && flash.c === c) { g.fillStyle = 'rgba(90,240,122,' + flash.t * .5 + ')'; g.fillRect(CX + 3, ry - 2, cw - 6, RH); }
    row(CATS[c], [0, 1].slice(0, players).map(p => { const v = cards[p].s[c]; if (v != null) return { t: v, c: '#fff' }; if (p === cur && state === 'play' && rollsLeft < 3 && rollT <= 0) { const sv = scoreOf(c, dice); return { t: sv, c: sv ? '#ffd23f' : '#6a5a9a' }; } return { t: '' }; }), { line: c === 0 || c === 6 });
    if (myOpen && PP.ptr.hit && PP.ptr.y >= ry - 2 && PP.ptr.y < ry + RH - 2 && PP.ptr.x > CX && PP.ptr.x < CX + cw) take(c); }
  row('TOTAL', [0, 1].slice(0, players).map(p => ({ t: total(cards[p]), c: '#ffd23f' })), { line: true, c: '#ffd23f' });
}
function render() {
  g.fillStyle = '#2a1f4a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) PP.rect((i * 71) % W, (i * 43) % H, 1, 1, '#3a2e5e');
  if (state === 'menu') return menu();
  // tray
  PP.box(182, 16, 134, 150, '#2a6a4a', '#14361f'); for (let i = 0; i < 40; i++) PP.rect(184 + (i * 37) % 130, 18 + (i * 23) % 146, 1, 1, '#2e7a52');
  card();
  const who = mode === 'vs' ? (cur === 0 ? 'YOUR TURN' : 'CPU IS ROLLING') : 'TURN ' + Math.min(13, turnNo) + ' OF 13';
  PP.text(who, 249, 4, { a: 'c', c: '#ffd23f' }); PP.text(mode === 'vs' ? 'ROUND ' + Math.min(13, turnNo) : 'BEST ' + S.best, 4, 4, { c: '#c8b8f0' });
  for (let i = 0; i < 5; i++) { const x = 190 + (i % 3) * 42 + (i >= 3 ? 21 : 0), y = 28 + (i >= 3 ? 42 : 0) - (held[i] ? 3 : 0); let v = dice[i], tilt = 0;
    if (rollT > 0 && !held[i]) { v = 1 + Math.floor(Math.random() * 6); } const jig = rollT > 0 && !held[i] ? Math.sin(clock * 40 + i) * 3 : 0;
    if (rollsLeft < 3 || rollT > 0) { die(x + jig, y - Math.abs(jig), v, 30, held[i]); if (held[i]) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(x - 1.5, y - 1.5, 33, 33); } }
    else { g.strokeStyle = 'rgba(255,255,255,.18)'; g.strokeRect(x + .5, y + .5, 29, 29); }
    if (state === 'play' && cur === 0 && !botMe && rollsLeft < 3 && rollsLeft >= 0 && rollT <= 0 && PP.ptr.hit && PP.inRect(PP.ptr, x, y, 30, 30)) toggle(i); }
  const myTurn = state === 'play' && (cur === 0 || mode === 'solo') && !botMe;
  if (state === 'play') { for (let r = 0; r < 3; r++) PP.rect(214 + r * 10, 128, 6, 6, r < rollsLeft ? '#ffd23f' : '#14361f'); PP.text(rollsLeft === 3 ? 'ROLL TO START' : rollsLeft ? 'TAP DICE TO HOLD' : 'PICK A BOX TO SCORE', 249, 116, { a: 'c', c: '#c8f0d8' });
    if (PP.button(rollsLeft ? 'ROLL' : 'NO ROLLS', 246, 124, 62, 16, { fill: '#ffd23f', disabled: !myTurn || !rollsLeft || rollT > 0 })) if (myTurn) roll(); }
  if (msgT > 0) PP.text(msg, 249, 150, { a: 'c', s: 1, c: '#ffd23f', sh: K });
  PP.drawParts();
  if (PP.button('MENU', 262, 172, 54, 14)) state = 'menu';
  if (state === 'over') { g.fillStyle = 'rgba(20,14,36,.82)'; g.fillRect(182, 16, 134, 150); const me = total(cards[0]);
    if (mode === 'vs') { const op = total(cards[1]); PP.text(me > op ? 'YOU WIN!' : me === op ? 'A DRAW!' : 'CPU WINS', 249, 40, { a: 'c', s: 2, c: me >= op ? '#5af07a' : '#ff8a8a' }); PP.text(me + ' - ' + op, 249, 64, { a: 'c', s: 2, c: '#fff' }); PP.text('WINS ' + S.wins + ' OF ' + S.games, 249, 86, { a: 'c', c: '#c8b8f0' }); }
    else { PP.text('FINAL SCORE', 249, 40, { a: 'c', c: '#c8b8f0' }); PP.text(String(me), 249, 54, { a: 'c', s: 3, c: '#ffd23f' }); PP.text(me >= S.best ? 'NEW BEST!' : 'BEST ' + S.best, 249, 86, { a: 'c', c: me >= S.best ? '#5af07a' : '#c8b8f0' }); }
    if (PP.button('PLAY AGAIN', 204, 104, 90, 18, { fill: '#5af07a' })) newGame(mode); }
}
function menu() {
  for (let i = 0; i < 5; i++) die(58 + i * 44, 34 + Math.sin(clock * 2 + i) * 4, [6, 2, 5, 3, 1][i], 30, false);
  PP.text('YACHT DICE', W / 2, 78, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  if (PP.button('SOLO', 70, 112, 80, 22, { fill: '#5af07a' })) newGame('solo'); if (PP.button('VS CPU', 170, 112, 80, 22, { fill: '#ffd23f' })) newGame('vs');
  PP.text('BEST SCORE ' + S.best + '   WINS VS CPU ' + S.wins + '/' + S.games, W / 2, 146, { a: 'c', c: '#c8b8f0' });
  PP.text('3 ROLLS A TURN - HOLD DICE - FILL ALL 13 BOXES', W / 2, 166, { a: 'c', c: '#8a7ab8' });
}
PP.loop(update, render);

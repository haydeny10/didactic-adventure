/* Bingo Night - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#2a1a5a');
const g = PP.x, K = '#1a0a2a', LET = 'BINGO', LC = ['#ff5a7a', '#ffd23f', '#5ad87a', '#5ac8ff', '#c87aff'];
const HALLS = [
  { n: 'COSY CLUB', cards: 1, pat: 'LINE', call: 3.0, react: [2.5, 5], lag: 10 },
  { n: 'SEASIDE HALL', cards: 1, pat: 'CORNERS', call: 2.8, react: [2.2, 4.4], lag: 9 },
  { n: 'TOWN HALL', cards: 1, pat: 'X', call: 2.6, react: [2, 4], lag: 8 },
  { n: 'STAR LOUNGE', cards: 2, pat: 'LINE', call: 2.7, react: [1.8, 3.6], lag: 7 },
  { n: 'GRAND BALLROOM', cards: 2, pat: 'FRAME', call: 2.5, react: [1.6, 3.2], lag: 6 },
  { n: 'PALACE OF BINGO', cards: 2, pat: 'TWO LINES', call: 2.3, react: [1.4, 2.8], lag: 5 },
];
const PATNAME = { LINE: 'ANY LINE', CORNERS: 'FOUR CORNERS', X: 'BIG X', FRAME: 'PICTURE FRAME', 'TWO LINES': 'TWO LINES' };
const RIV = [['DOT', '#ff8ab8'], ['GUS', '#8ad8ff'], ['MAE', '#b8f08a']];
let S = PP.load('bingo-night', { open: 1, stars: [] });
let lucky = 0, aimStar = false;
let state = 'menu', hi = 0, Hl, cards, rivals, bag, called, callT, ball, lock, wrong, doneAt, clock = 0, result, msg = '', msgT = 0, ctl = null, ballAnim = 0;
function makeCard() { const c = []; for (let col = 0; col < 5; col++) { const nums = PP.shuffle(Array.from({ length: 15 }, (_, k) => col * 15 + k + 1)).slice(0, 5); for (let r = 0; r < 5; r++) c.push({ n: nums[r], d: col === 2 && r === 2, free: col === 2 && r === 2 }); } return c; }
const cell = (c, col, r) => c[col * 5 + r];
function lines(c) { let n = 0; for (let i = 0; i < 5; i++) { let a = true, b = true; for (let j = 0; j < 5; j++) { if (!cell(c, i, j).d) a = false; if (!cell(c, j, i).d) b = false; } n += a + b; }
  let d1 = true, d2 = true; for (let i = 0; i < 5; i++) { if (!cell(c, i, i).d) d1 = false; if (!cell(c, i, 4 - i).d) d2 = false; } return n + d1 + d2; }
function won(c, pat) { const D = (a, b) => cell(c, a, b).d;
  if (pat === 'LINE') return lines(c) >= 1; if (pat === 'TWO LINES') return lines(c) >= 2;
  if (pat === 'CORNERS') return D(0, 0) && D(4, 0) && D(0, 4) && D(4, 4);
  if (pat === 'X') { for (let i = 0; i < 5; i++) if (!D(i, i) || !D(i, 4 - i)) return false; return true; }
  if (pat === 'FRAME') { for (let i = 0; i < 5; i++) if (!D(i, 0) || !D(i, 4) || !D(0, i) || !D(4, i)) return false; return true; } }
function inPat(col, r, pat) { if (pat === 'CORNERS') return (col === 0 || col === 4) && (r === 0 || r === 4); if (pat === 'X') return col === r || col === 4 - r; if (pat === 'FRAME') return col === 0 || col === 4 || r === 0 || r === 4; return false; }
function start(i) { hi = i; Hl = HALLS[i]; cards = []; for (let k = 0; k < Hl.cards; k++) cards.push(makeCard());
  rivals = RIV.map(([n, c]) => ({ n, c, cards: Array.from({ length: Hl.cards }, makeCard), t: null, near: 0, pend: [] }));
  bag = PP.shuffle(Array.from({ length: 75 }, (_, k) => k + 1)); called = []; callT = 1.5; ball = null; lock = 0; wrong = 0; lucky = 0; aimStar = false; doneAt = null; result = null; state = 'play'; msg = PATNAME[Hl.pat]; msgT = 2; PP.sfx('click'); }
function callBall() { if (!bag.length) return; ball = bag.pop(); called.push(ball); if (called.length % 14 === 0) { lucky++; msg = 'LUCKY STAR - DAUB ANY SQUARE'; msgT = 2; PP.sfx('power'); } ballAnim = 0; PP.sfx('pop');
  rivals.forEach(rv => { rv.pend.push({ n: ball, k: Math.random() < .35 ? 0 : 1 + Math.floor(Math.random() * Hl.lag) }); rv.pend.forEach(p => { if (p.k-- <= 0) rv.cards.forEach(c => c.forEach(x => { if (x.n === p.n) x.d = true; })); }); rv.pend = rv.pend.filter(p => p.k >= 0); if (rv.t == null && rv.cards.some(c => won(c, Hl.pat))) rv.t = Hl.react[0] + Math.random() * (Hl.react[1] - Hl.react[0]); }); }
function daub(ci, idx) { const x = cards[ci][idx]; if (x.d) return; if (aimStar && lucky > 0) { lucky--; aimStar = false; x.star = true; }
  if (called.includes(x.n) || x.star) { x.d = true; PP.sfx('coin'); const col = Math.floor(idx / 5), r = idx % 5; PP.burst(cardX(ci) + col * 20 + 10, CY + 14 + r * 19 + 9, 6, [LC[col], '#fff'], 40, .3, 10);
    if (doneAt == null && cards.some(c => won(c, Hl.pat))) doneAt = clock; } else { wrong++; PP.sfx('hit'); msg = 'NOT CALLED YET'; msgT = 1; } }
function bingo() { if (lock > 0) return; if (cards.some(c => won(c, Hl.pat))) { const fast = doneAt != null && clock - doneAt < 2; const st = 1 + (wrong === 0 ? 1 : 0) + (fast ? 1 : 0); finish(true, st); }
  else { lock = 3; PP.sfx('lose'); PP.shake(3); msg = 'FALSE BINGO - WAIT 3 SECONDS'; msgT = 2; } }
function finish(win, st, who) { result = { win, st: win ? st : 0, who }; state = 'done'; if (win) { S.open = Math.max(S.open, hi + 2); S.stars[hi] = Math.max(S.stars[hi] || 0, st); PP.save('bingo-night', S); PP.sfx('win'); PP.burst(160, 60, 40, LC, 100, .9, 30); } else PP.sfx('lose'); }
function starBtn() { if (lucky > 0) aimStar = !aimStar; PP.sfx('tick'); }
const CY = 44, cardX = ci => Hl.cards === 1 ? 140 : 100 + ci * 108;
const MUS_G = PP.genSong('bingo-night', true);
function update(dt) { PP.playSong(MUS_G); clock += dt; if (msgT > 0) msgT -= dt; ballAnim += dt; if (state !== 'play') return;
  if (lock > 0) lock -= dt; callT -= dt; if (callT <= 0) { callBall(); callT = Hl.call; }
  for (const rv of rivals) if (rv.t != null) { rv.t -= dt; if (rv.t <= 0) return finish(false, 0, rv.n); }
  if (ctl) return ctl(dt);
  if (PP.hit('Space', 'Enter', 'KeyB')) bingo(); if (PP.hit('KeyS')) starBtn();
  if (PP.ptr.hit) { const p = PP.ptr; if (PP.inRect(p, 8, 160, 80, 32)) return bingo(); if (lucky > 0 && PP.inRect(p, 96, 160, 40, 32)) return starBtn();
    for (let ci = 0; ci < cards.length; ci++) { const x0 = cardX(ci); if (PP.inRect(p, x0, CY + 14, 100, 95)) { const col = Math.floor((p.x - x0) / 20), r = Math.floor((p.y - CY - 14) / 19); if (col >= 0 && col < 5 && r >= 0 && r < 5) daub(ci, col * 5 + r); } } } }
function bingoBall(x, y, n, rad) { const col = Math.floor((n - 1) / 15); g.fillStyle = LC[col]; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, rad * .62, 0, 7); g.fill();
  g.fillStyle = '#ffffff88'; g.beginPath(); g.arc(x - rad * .4, y - rad * .45, rad * .18, 0, 7); g.fill(); if (rad > 12) { PP.text(LET[col], x, y - 8, { a: 'c', c: LC[col] }); PP.text(String(n), x, y, { a: 'c', c: K }); } else PP.text(String(n), x, y - 3, { a: 'c', c: K }); }
function star(x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * .45 : r; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); }
function hall() { g.fillStyle = '#2a1a5a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) PP.rect(i * 16 + 4, 2, 6, 6, (Math.floor(clock * 3) + i) % 4 ? '#ffd23f55' : '#ffd23f');
  for (let y = 12; y < H; y += 16) for (let x = ((y / 16) % 2) * 8; x < W; x += 16) PP.rect(x, y, 1, 1, '#ffffff18'); }
function render() { hall(); if (state === 'menu') return menu();
  // caller panel
  PP.box(6, 12, 84, 68, '#3a2a6a', '#ffd23f55'); PP.text('CALLER', 48, 15, { a: 'c', c: '#ffd23f' }); if (ball) { const k = Math.min(1, ballAnim * 4); bingoBall(48, 46, ball, 16 * (k < 1 ? .6 + k * .4 : 1)); } else PP.text('READY', 48, 42, { a: 'c', c: '#fff' });
  PP.text('BALL ' + called.length, 48, 68, { a: 'c', c: '#c8b8ff' });
  called.slice(-5, -1).reverse().forEach((n, k) => bingoBall(16 + k * 21, 92, n, 9));
  // rivals
  rivals.forEach((rv, k) => { const y = 108 + k * 16; PP.rect(8, y, 10, 10, rv.c); PP.rect(10, y + 3, 2, 2, K); PP.rect(14, y + 3, 2, 2, K); PP.text(rv.n, 22, y + 2, { c: '#fff' });
    const best = Math.max(...rv.cards.map(c => c.filter(x => x.d).length)); PP.rect(46, y + 3, 40, 4, '#1a0a3a'); PP.rect(46, y + 3, Math.min(40, best * 1.6), 4, rv.t != null ? '#ff5a5a' : rv.c); if (rv.t != null && Math.floor(clock * 6) % 2) PP.text('!', 90, y + 1, { c: '#ff5a5a' }); });
  // bingo button
  const ready = cards.some(c => won(c, Hl.pat)); if (PP.button(lock > 0 ? 'WAIT ' + Math.ceil(lock) : 'BINGO!', 8, 160, 80, 32, { fill: lock > 0 ? '#8a7aa8' : ready ? (Math.floor(clock * 4) % 2 ? '#ffd23f' : '#ff9a3a') : '#ffd23f', disabled: state !== 'play' }) && !ctl) {}
  // cards
  cards.forEach((c, ci) => { const x0 = cardX(ci); PP.box(x0 - 3, CY - 2, 106, 114, '#fff', '#ffd23f'); for (let col = 0; col < 5; col++) { PP.rect(x0 + col * 20, CY, 20, 13, LC[col]); PP.text(LET[col], x0 + col * 20 + 10, CY + 3, { a: 'c', c: K }); }
    for (let col = 0; col < 5; col++) for (let r = 0; r < 5; r++) { const x = cell(c, col, r), cx = x0 + col * 20, cy = CY + 14 + r * 19; PP.rect(cx, cy, 20, 19, inPat(col, r, Hl.pat) ? '#fff4d0' : '#f4f0ff'); PP.rect(cx, cy, 20, 1, '#d8d0f0'); PP.rect(cx, cy, 1, 19, '#d8d0f0');
      if (x.free) { star(cx + 10, cy + 9.5, 7, '#ff5a8a'); } else PP.text(String(x.n), cx + 10, cy + 6, { a: 'c', c: K });
      if (x.d && !x.free) { g.fillStyle = x.star ? '#ffd23fcc' : LC[col] + 'bb'; g.beginPath(); g.arc(cx + 10, cy + 9.5, 8, 0, 7); g.fill(); if (x.star) star(cx + 10, cy + 9.5, 4, '#fff'); }
      if (aimStar && !x.d && Math.floor(clock * 4) % 2) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(cx + 1.5, cy + 1.5, 17, 16); } } });
  if (lucky > 0 && state === 'play') { PP.box(96, 160, 40, 32, aimStar ? '#ffd23f' : '#4a3a8a', '#ffd23f'); star(116, 172, 7, aimStar ? '#fff' : '#ffd23f'); PP.text('X' + lucky, 116, 182, { a: 'c', c: aimStar ? K : '#fff' }); }
  PP.text(Hl.n, 316, 14, { a: 'r', c: '#ffd23f' }); PP.text('PATTERN ' + PATNAME[Hl.pat], 316, 26, { a: 'r', c: '#fff' });
  if (msgT > 0) { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(140, 166, 176, 14); PP.text(msg, 228, 170, { a: 'c', c: '#fff' }); }
  else if (state === 'play') PP.text(called.length < 3 ? 'TAP CALLED NUMBERS TO DAUB THEM' : ready ? 'PRESS BINGO NOW!' : aimStar ? 'TAP A SQUARE FOR YOUR STAR' : '', 228, 170, { a: 'c', c: ready ? '#ffd23f' : '#c8b8ff' });
  PP.drawParts();
  if (state === 'done') { g.fillStyle = 'rgba(26,10,42,.82)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.win ? 'BINGO!' : r.who + ' CALLED BINGO', W / 2, 30, { a: 'c', s: 2, c: r.win ? '#ffd23f' : '#ff8ab8', sh: K });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#4a3a6a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 66 + Math.sin(an) * rr); } g.fill(); }
    PP.text(r.win ? 'STARS FOR A WIN, NO WRONG DAUBS AND A QUICK CALL' : 'DAUB FASTER AND SHOUT FIRST', W / 2, 84, { a: 'c', c: '#c8b8ff' }); const nx = r.win && hi < HALLS.length - 1;
    if (nx && PP.button('NEXT HALL', 40, 108, 76, 22, { fill: '#ffd23f' })) start(hi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 108, 76, 22, { fill: r.win ? '#f4f4f4' : '#ffd23f' })) start(hi); if (PP.button('HALLS', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; PP.drawParts(); } }
function menu() { PP.text('BINGO NIGHT', W / 2, 18, { a: 'c', s: 3, c: '#ffd23f', sh: '#c84a7a' }); [12, 27, 44, 61, 70].forEach((n, k) => bingoBall(96 + k * 32, 58 + Math.sin(clock * 3 + k) * 3, n, 12));
  HALLS.forEach((h, i) => { const x = 14 + (i % 3) * 100, y = 80 + Math.floor(i / 3) * 54, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#f4f0ff' })) start(i);
    if (open) { PP.text(h.n, x + 46, y + 6, { a: 'c', c: '#6a3ab8' }); PP.text(PATNAME[h.pat], x + 46, y + 16, { a: 'c', c: K }); PP.text(h.cards + (h.cards > 1 ? ' CARDS' : ' CARD'), x + 46, y + 26, { a: 'c', c: '#8a7aa8' }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 36, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000022'); } }); }
PP.loop(update, render);

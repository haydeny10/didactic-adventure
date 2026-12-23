/* Bingo Night - an original Pixel Pocket game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a2a8a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);

const LET = 'BINGO', LC = ['#ff5a7a', '#ffd23f', '#5ad87a', '#5ac8ff', '#c87aff'];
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
const LD = ['#ff5a7a', '#ffc92a', '#4ad86a', '#4ab8ff', '#c07aff'];
const ballA = q => art('bb' + q, 108, 108, c => { el(c, 54, 54, 52, 52, K); el(c, 54, 54, 48, 48, ART.mix(LD[q], '#201050', .28)); el(c, 53, 50, 46, 45, LD[q]); el(c, 54, 54, 33, 33, K); el(c, 54, 54, 30, 30, '#ffffff'); el(c, 28, 24, 12, 8, 'rgba(255,255,255,.8)'); el(c, 78, 86, 9, 5, 'rgba(255,255,255,.3)'); });
function bingoBall(x, y, n, rad) { const col = Math.floor((n - 1) / 15); ART.put(ballA(col), x, y, rad / 52); if (rad > 12) { PP.text(LET[col], x, y - 8, { a: 'c', c: ART.mix(LD[col], '#201050', .3) }); PP.text(String(n), x, y, { a: 'c', c: K }); } else PP.text(String(n), x, y - 3, { a: 'c', c: K, s: rad < 10 ? .9 : 1 }); }
const star = (x, y, r) => ART.star(x, y, 1, r / 9.4);
const RF = ['bunny', 'dog', 'bear'];
function hall() { still('bn' + (state === 'menu' ? 1 : 0), c => { ART.sky(c, 0, 0, 960, 600, '#5a3ab0', '#3a2a8a', 12); for (let y = 60; y < 600; y += 72) for (let x = (y / 72 | 0) % 2 * 48; x < 960; x += 96) { tri(c, [[x, y - 20], [x + 14, y], [x, y + 20], [x - 14, y]], 'rgba(255,255,255,.06)'); el(c, x, y, 3, 3, 'rgba(255,230,140,.35)'); }
    for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const x = s ? 960 - 26 - k * 26 : k * 26; Q(c, x, 0, 26, 600, '#c82a5a'); Q(c, x, 0, 7, 600, '#ff6a90'); Q(c, x + 20, 0, 6, 600, '#8a1a48'); } for (const x of [78, 879]) Q(c, x, 0, 4, 600, K);
    for (let x = 0; x < 960; x += 120) { el(c, x + 60, 0, 62, 34, K); el(c, x + 60, 0, 58, 30, '#e83a6a'); el(c, x + 60, 0, 40, 20, '#ff7a9a'); } Q(c, 0, 26, 960, 5, K); }); for (let i = 0; i < 20; i++) { const on = (Math.floor(clock * 3) + i) % 4, x = i * 16 + 8; if (!on) ART.glow(x, 10, 9, '#ffe95a', .8); ART.puff(x, 10, 3.2, K); ART.puff(x, 10, 2.4, on ? '#e8a02a' : '#fff4a0'); } }
function render() { hall(); if (state === 'menu') return menu();
  // caller panel
  ART.panel(6, 16, 84, 64, '#24285c', '#ffd23f'); PP.text('CALLER', 48, 19, { a: 'c', c: '#ffd23f' }); if (ball) { const k = Math.min(1, ballAnim * 4); ART.glow(48, 47, 32, LD[Math.floor((ball - 1) / 15)], .5); bingoBall(48, 47 - Math.sin(k * 3.14) * 5, ball, 17 * (k < 1 ? .6 + k * .4 : 1)); } else PP.text('READY', 48, 42, { a: 'c', c: '#fff' });
  PP.text('BALL ' + called.length, 48, 69, { a: 'c', c: '#c8d0ff' });
  called.slice(-5, -1).reverse().forEach((n, k) => bingoBall(16 + k * 21, 92, n, 9.4));
  // rivals
  rivals.forEach((rv, k) => { const y = 106 + k * 17, hot = rv.t != null; ART.face(RF[k], 14, y + 6 - (hot ? Math.abs(Math.sin(clock * 10)) * 2 : 0), .62); PP.text(rv.n, 25, y + 3, { c: '#fff', sh: K });
    const best = Math.max(...rv.cards.map(c => c.filter(x => x.d).length)); ART.bar(46, y + 3, 40, 7, Math.min(1, best * 1.6 / 40), hot ? '#ff5a5a' : rv.c); if (hot) PP.text('!', 90, y + 2 + Math.sin(clock * 9), { c: '#ff9a9a', sh: K }); });
  // bingo button
  const ready = cards.some(c => won(c, Hl.pat)); if (PP.button(lock > 0 ? 'WAIT ' + Math.ceil(lock) : 'BINGO!', 8, 160, 80, 32, { fill: lock > 0 ? '#8a7aa8' : ready ? '#ffe95a' : '#ffc03a', disabled: state !== 'play' }) && !ctl) {}
  if (ready && lock <= 0) for (let k = 0; k < 4; k++) ART.star(8 + (k * 27 + clock * 30) % 80, 160 + (k % 2) * 32, 1, .45);
  // cards
  cards.forEach((c, ci) => { const x0 = cardX(ci); ART.panel(x0 - 4, CY - 3, 108, 116, '#ffffff', K); for (let col = 0; col < 5; col++) { PP.rect(x0 + col * 20, CY, 20, 13, LD[col]); PP.rect(x0 + col * 20, CY, 20, 2, 'rgba(255,255,255,.6)'); PP.text(LET[col], x0 + col * 20 + 10, CY + 3.4, { a: 'c', c: '#ffffff', sh: K }); }
    for (let col = 0; col < 5; col++) for (let r = 0; r < 5; r++) { const x = cell(c, col, r), cx = x0 + col * 20, cy = CY + 14 + r * 19, pt = inPat(col, r, Hl.pat); PP.rect(cx, cy, 20, 19, pt ? '#fff0b0' : (col + r) % 2 ? '#eceaff' : '#f8f6ff'); PP.rect(cx, cy, 20, .8, '#b8b0e0'); PP.rect(cx, cy, .8, 19, '#b8b0e0');
      if (x.d && !x.free) { const q = x.star ? '#ffd23f' : LD[col]; ART.puff(cx + 10, cy + 9.8, 8.4, ART.mix(q, '#201050', .3)); ART.puff(cx + 10, cy + 9.2, 8, q); ART.puff(cx + 7, cy + 5.6, 1.8, 'rgba(255,255,255,.7)'); if (x.star) star(cx + 10, cy + 9.5, 6); }
      if (x.free) star(cx + 10, cy + 9.6, 7 + Math.sin(clock * 3) * .5); else if (!x.star) PP.text(String(x.n), cx + 10, cy + 6, { a: 'c', c: x.d ? '#ffffff' : K, sh: x.d ? K : null });
      if (aimStar && !x.d) { g.strokeStyle = 'rgba(255,176,42,' + (.5 + Math.sin(clock * 6) * .4) + ')'; g.lineWidth = 1.6; g.strokeRect(cx + 1.8, cy + 1.8, 16.4, 15.4); } } });
  if (lucky > 0 && state === 'play') { ART.panel(96, 160, 40, 32, aimStar ? '#ffd23f' : '#5a4ac0'); star(116, 172, 7); PP.text('X' + lucky, 116, 182, { a: 'c', c: aimStar ? K : '#fff' }); }
  PP.text(Hl.n, 292, 18, { a: 'r', c: '#ffe95a', sh: K }); PP.text('PATTERN ' + PATNAME[Hl.pat], 292, 29, { a: 'r', c: '#fff', sh: K });
  if (msgT > 0) { ART.panel(140, 165, 176, 14, '#24285c', '#ffd23f'); PP.text(msg, 228, 170, { a: 'c', c: '#fff' }); }
  else if (state === 'play' && (called.length < 3 || ready || aimStar)) { ART.panel(136, 165, 182, 14, '#24285c'); PP.text(called.length < 3 ? 'TAP CALLED NUMBERS TO DAUB THEM' : ready ? 'PRESS BINGO NOW!' : aimStar ? 'TAP A SQUARE FOR YOUR STAR' : '', 227, 169, { a: 'c', c: ready ? '#ffd23f' : '#d8e0ff' }); }
  PP.drawParts();
  if (state === 'done') { const r = result; PP.rect(0, 0, W, H, 'rgba(40,20,90,.5)'); ART.panel(6, 22, 308, 116, '#24285c'); PP.rect(7, 23, 306, 20, r.win ? '#8ae06a' : '#ffb0a0');
    PP.text(r.win ? 'BINGO!' : r.who + ' CALLED BINGO', W / 2, 26, { a: 'c', s: 2, c: K });
    for (let k = 0; k < 3; k++) { ART.star(136 + k * 24, 64, k < r.st, .85); }
    PP.text(r.win ? 'STARS FOR A WIN, NO WRONG DAUBS AND A QUICK CALL' : 'DAUB FASTER AND SHOUT FIRST', W / 2, 84, { a: 'c', c: '#c8b8ff' }); const nx = r.win && hi < HALLS.length - 1;
    if (nx && PP.button('NEXT HALL', 40, 108, 76, 22, { fill: '#ffd23f' })) start(hi + 1);
    if (PP.button('AGAIN', nx ? 122 : 82, 108, 76, 22, { fill: r.win ? '#f4f4f4' : '#ffd23f' })) start(hi); if (PP.button('HALLS', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; PP.drawParts(); } }
function menu() { ART.title(['BINGO NIGHT'], 19, ['#ffe95a'], clock, 3); [12, 27, 44, 61, 70].forEach((n, k) => bingoBall(96 + k * 32, 59 + Math.sin(clock * 3 + k) * 2, n, 12));
  HALLS.forEach((h, i) => { const x = 14 + (i % 3) * 100, y = 80 + Math.floor(i / 3) * 54, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#f4f0ff' })) start(i);
    if (open) { PP.text(h.n, x + 46, y + 6, { a: 'c', c: '#6a3ab8' }); PP.text(PATNAME[h.pat], x + 46, y + 16, { a: 'c', c: K }); PP.text(h.cards + (h.cards > 1 ? ' CARDS' : ' CARD'), x + 46, y + 26, { a: 'c', c: '#8a7aa8' }); for (let k = 0; k < 3; k++) ART.star(x + 32 + k * 14, y + 39, k < (S.stars[i] || 0), .5); } }); }
PP.loop(update, render);

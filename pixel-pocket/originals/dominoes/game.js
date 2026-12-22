/* Dominoes - an original Pixel Pocket game */
const W = 320, H = 200, TW = 28, TH = 14;
PP.screen(W, H, '#1e5a3a');
const g = PP.x, K = '#000';
let S = PP.load('dominoes', { wins: 0, games: 0, best: 0, foes: 1, lvl: 1 });
const save = () => PP.save('dominoes', S);
const FOES = [{ n: 'NANA JO', c: '#e86aa0' }, { n: 'CAPTAIN BO', c: '#4a8ae8' }, { n: 'LITTLE TAM', c: '#f2c03a' }];
const LVN = ['EASY', 'NORMAL', 'TRICKY'], TARGET = 100;
let state = 'menu', players, boneyard, chain, ends, turn, sel = null, msg = '', msgT = 0, think = 0, roundOver = null, rT = 0, scores, passes = 0, lastPlay = null, anim = [], BOTP = null, firstRound = true;

function deal() {
  const set = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) set.push([a, b]);
  PP.shuffle(set);
  const n = players.length, hand = n === 2 ? 7 : 5;
  players.forEach(p => { p.hand = set.splice(0, hand); });
  boneyard = set; chain = []; ends = null; passes = 0; roundOver = null; lastPlay = null; sel = null; anim = [];
  // highest double starts (else heaviest tile)
  let best = -1, who = 0, tile = null;
  players.forEach((p, i) => p.hand.forEach(t => { const v = (t[0] === t[1] ? 100 : 0) + t[0] + t[1]; if (v > best) { best = v; who = i; tile = t; } }));
  turn = who; play(who, tile, 'r'); msg = players[who].name + ' STARTS WITH ' + tile[0] + '|' + tile[1]; msgT = 2;
}
function newGame() {
  players = [{ name: 'YOU', hand: [], cpu: false, c: '#ffffff' }];
  for (let i = 0; i < S.foes; i++) players.push({ name: FOES[i].n, hand: [], cpu: true, c: FOES[i].c });
  scores = players.map(() => 0); state = 'play'; deal();
}
const pips = p => p.hand.reduce((a, t) => a + t[0] + t[1], 0);
function canPlay(t) { if (!ends) return ['r']; const o = []; if (t[0] === ends[0] || t[1] === ends[0]) o.push('l'); if (t[0] === ends[1] || t[1] === ends[1]) o.push('r'); return o; }
function playable(p) { return p.hand.filter(t => canPlay(t).length); }
function play(i, t, side) {
  const p = players[i]; p.hand.splice(p.hand.indexOf(t), 1);
  if (!ends) { chain.push({ a: t[0], b: t[1], who: i }); ends = [t[0], t[1]]; }
  else if (side === 'l') { const a = t[1] === ends[0] ? t[0] : t[1], b = t[1] === ends[0] ? t[1] : t[0]; chain.unshift({ a, b, who: i }); ends[0] = a; }
  else { const a = t[0] === ends[1] ? t[0] : t[1], b = t[0] === ends[1] ? t[1] : t[0]; chain.push({ a, b, who: i }); ends[1] = b; }
  lastPlay = side === 'l' ? chain[0] : chain[chain.length - 1]; passes = 0; PP.sfx('click');
  if (!p.hand.length) return endRound(i, false);
  nextTurn();
}
function nextTurn() { turn = (turn + 1) % players.length; think = .7 + Math.random() * .4; sel = null; }
function drawOrPass(i) {
  const p = players[i];
  if (boneyard.length) { p.hand.push(boneyard.pop()); PP.sfx('tick'); return true; }
  passes++; msg = p.name + ' PASSES'; msgT = 1.2; PP.sfx('pop');
  if (passes >= players.length) return endRound(-1, true), false;
  nextTurn(); return false;
}
function endRound(w, blocked) {
  if (blocked) { let lo = 1e9; players.forEach((p, i) => { const v = pips(p); if (v < lo) { lo = v; w = i; } }); }
  let pts = 0; players.forEach((p, i) => { if (i !== w) pts += pips(p); }); if (blocked) pts -= pips(players[w]);
  pts = Math.max(0, pts); scores[w] += pts;
  roundOver = { w, pts, blocked }; rT = 0; PP.sfx(w === 0 ? 'win' : 'lose');
  if (scores[w] >= TARGET) { roundOver.game = true; S.games++; if (w === 0) { S.wins++; C_party(); } save(); }
}
function C_party() { PP.burst(W / 2, 80, 50, ['#ffd23f', '#ffffff', '#5ae8ff', '#ff6ad5'], 130, 1.4, 90); }
// AI
function aiMove(i) {
  const p = players[i], opts = [];
  for (const t of p.hand) for (const s of canPlay(t)) opts.push([t, s]);
  if (!opts.length) return null;
  if (S.lvl === 0) return PP.pick(opts);
  const unseen = {}; for (let v = 0; v <= 6; v++) unseen[v] = 0;
  // count how many of each number the cpu cannot see (rough "hand strength")
  for (let v = 0; v <= 6; v++) { let seen = 0; for (const c of chain) { if (c.a === v) seen++; if (c.b === v && c.a !== c.b) seen++; } for (const t of p.hand) { if (t[0] === v) seen++; if (t[1] === v && t[0] !== t[1]) seen++; } unseen[v] = 7 - seen; }
  let best = null, bs = -1e9;
  for (const [t, s] of opts) {
    const other = s === 'l' ? (t[0] === ends[0] ? t[1] : t[0]) : (t[0] === ends[1] ? t[1] : t[0]);
    let sc = (t[0] + t[1]) * 1.2 + (t[0] === t[1] ? 4 : 0);
    if (S.lvl === 2) {
      const mine = p.hand.filter(h => h !== t && (h[0] === other || h[1] === other)).length;
      sc += mine * 5 - unseen[other] * 1.5;
      const ne = s === 'l' ? [other, ends[1]] : [ends[0], other]; if (ne[0] === ne[1]) sc += unseen[ne[0]] <= 1 ? 8 : 0;
    }
    sc += Math.random() * (S.lvl === 1 ? 3 : .5);
    if (sc > bs) { bs = sc; best = [t, s]; }
  }
  return best;
}
PP.loop(update, render);
const MUS_G = PP.genSong('dominoes', true);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  if (state !== 'play') return;
  if (roundOver) { rT += dt; return; }
  const p = players[turn];
  if (p.cpu || BOTP) {
    think -= dt; if (think > 0) return;
    const mv = p.cpu ? aiMove(turn) : BOTP();
    if (mv) play(turn, mv[0], mv[1]); else { if (drawOrPass(turn)) think = .25; }
    return;
  }
  // human
  if (!playable(p).length) { think -= dt; if (think <= 0) { if (drawOrPass(0)) think = .35; } return; }
}
// layout of the chain: centre tile, then grows right then down/left, and left then up/right
function layoutChain() {
  const cIdx = chain.indexOf(chain.find(c => c === firstTile())), out = [];
  const X0 = 160, Y0 = 86, minX = 18, maxX = 302;
  const walk = (dir) => { let x = X0 + dir * TW / 2, y = Y0, dx = dir, row = 0; const res = []; const seq = dir > 0 ? chain.slice(cIdx + 1) : chain.slice(0, cIdx).reverse();
    for (const c of seq) { if ((dx > 0 && x + TW > maxX) || (dx < 0 && x - TW < minX)) { row++; y += dir * (TH + 3); dx = -dx; x += dx * 0; } const px = dx > 0 ? x : x - TW; res.push({ c, x: px, y: y - TH / 2, flip: dx < 0 }); x += dx * TW; } return res; };
  out.push({ c: chain[cIdx], x: X0 - TW / 2, y: Y0 - TH / 2, flip: false });
  for (const r of walk(1)) out.push(r);
  for (const r of walk(-1)) { r.flip = !r.flip; out.push(r); }
  return out;
}
let first = null;
function firstTile() { if (!first || !chain.includes(first)) first = chain[0]; return first; }
function pipDot(x, y, n, s, col) {
  const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n] || [];
  for (const [a, b] of P) PP.rect(x + a * s, y + b * s, s - (s > 2 ? 1 : 0), s - (s > 2 ? 1 : 0), col);
}
function tileH(x, y, a, b, hl, last) {
  PP.box(x, y, TW, TH, last ? '#fff6d0' : '#f4f0e4', hl ? '#ffd23f' : '#2a2a2a', '#ffffff');
  PP.rect(x + 14, y + 2, 1, 10, '#9a9488');
  pipDot(x + 3, y + 3, a, 3, '#222'); pipDot(x + 17, y + 3, b, 3, '#222');
}
function tileV(x, y, a, b, o = {}) {
  const w = o.w || 16, h = w * 2;
  if (o.back) { PP.box(x, y, w, h, '#2a6ad8', '#0e2a5a', '#5a9af8'); PP.rect(x + w / 2 - 2, y + h / 2 - 2, 4, 4, '#ffd23f'); return; }
  PP.box(x, y, w, h, o.dim ? '#c8c4b8' : '#f4f0e4', o.hl ? '#ffd23f' : '#2a2a2a', o.dim ? null : '#ffffff');
  PP.rect(x + 2, y + w, w - 4, 1, '#9a9488');
  const s = w / 4.2; pipDot(x + (w - s * 3) / 2 + .5, y + (w - s * 3) / 2 + .5, a, s, '#222'); pipDot(x + (w - s * 3) / 2 + .5, y + w + (w - s * 3) / 2, b, s, '#222');
}
function handLayout() { const h = players[0].hand, w = Math.min(20, Math.floor(290 / Math.max(1, h.length))); const tw = Math.min(16, w - 2); const x0 = 160 - (h.length * w) / 2; return h.map((t, i) => ({ t, x: x0 + i * w, y: H - 38, w: tw })); }
function render() {
  if (state === 'menu') return renderMenu();
  // table
  PP.rect(0, 0, W, H, '#1e5a3a');
  for (let y = 0; y < H; y += 4) for (let x = (y / 4 % 2) * 2; x < W; x += 4) PP.rect(x, y, 1, 1, '#1a5234');
  PP.rect(0, H - 44, W, 44, '#5a3a22'); PP.rect(0, H - 44, W, 2, '#7a5232');
  // opponents
  players.forEach((p, i) => { if (!i) return; const x = 8 + (i - 1) * 104, y = 3;
    PP.box(x, y, 98, 22, turn === i && !roundOver ? '#2e7a50' : '#164a2e', turn === i && !roundOver ? '#ffd23f' : '#0e3a22');
    PP.rect(x + 4, y + 4, 8, 8, p.c); PP.rect(x + 5, y + 5, 2, 2, '#222'); PP.rect(x + 9, y + 5, 2, 2, '#222');
    PP.text(p.name, x + 16, y + 4, { c: '#fff' }); PP.text(scores[i] + ' PTS', x + 16, y + 13, { c: '#bfe' });
    for (let k = 0; k < Math.min(12, p.hand.length); k++) PP.rect(x + 54 + k * 3.5, y + 13, 3, 6, roundOver ? '#f4f0e4' : '#2a6ad8'); if (p.hand.length > 12) PP.text('+', x + 96, y + 13, { a: 'r', c: '#fff' });
  });
  PP.text('BONEYARD ' + boneyard.length, 312, 30, { a: 'r', c: '#9fd8b0' });
  PP.text('YOU ' + scores[0] + ' PTS', 8, 30, { c: '#fff' });
  // chain
  const lay = layoutChain(), h = handLayout(), human = turn === 0 && !roundOver && !players[0].cpu;
  const selT = sel !== null ? players[0].hand[sel] : null, sides = selT ? canPlay(selT) : [];
  for (const L of lay) { const c = L.c, a = L.flip ? c.b : c.a, b = L.flip ? c.a : c.b; tileH(L.x, L.y, a, b, false, c === lastPlay); }
  // end targets
  if (selT && sides.length) { const lft = lay.reduce((m, q) => q.c === chain[0] ? q : m, null), rgt = lay.reduce((m, q) => q.c === chain[chain.length - 1] ? q : m, null);
    if (sides.includes('l')) endBtn(lft, 'l'); if (sides.includes('r')) endBtn(rgt, 'r'); }
  // hand
  h.forEach((o, i) => { const ok = human && canPlay(o.t).length; const up = sel === i ? 6 : 0; tileV(o.x, o.y - up, o.t[0], o.t[1], { w: o.w, hl: sel === i, dim: human && !ok });
    if (human && PP.tapped(o.x, o.y - up, o.w, o.w * 2)) { if (!ok) { msg = 'THAT ONE WILL NOT FIT'; msgT = 1; PP.sfx('tick'); } else { const s = canPlay(o.t); if (s.length === 1 || (ends && ends[0] === ends[1])) play(0, o.t, s[0]); else { sel = sel === i ? null : i; PP.sfx('tick'); } } } });
  if (human) PP.text(playable(players[0]).length ? (sel !== null ? 'TAP AN END TO PLAY' : 'YOUR TURN - TAP A TILE') : boneyard.length ? 'DRAWING...' : 'NO MOVE - PASSING', 160, H - 50, { a: 'c', c: '#ffd23f', sh: K });
  else if (!roundOver) PP.text(players[turn].name + ' IS THINKING...', 160, H - 50, { a: 'c', c: '#cfe', sh: K });
  if (PP.button('MENU', 268, H - 12, 48, 11, { fill: '#5a3a3a' })) state = 'menu';
  if (msgT > 0 && !roundOver) PP.text(msg, 160, 44, { a: 'c', c: '#fff', sh: K });
  PP.drawParts();
  if (roundOver && rT > .8) roundPanel();
}
function endBtn(L, s) {
  if (!L) return; const x = s === 'l' ? (L.flip ? L.x + TW + 1 : L.x - 14) : (L.flip ? L.x - 14 : L.x + TW + 1), y = L.y;
  const on = Math.sin(PP.time * 8) > 0; PP.box(x, y, 13, 13, on ? '#ffd23f' : '#e8a020', '#000'); PP.text(s === 'l' ? '<' : '>', x + 7, y + 3, { a: 'c', c: '#000' });
  if (PP.tapped(x - 3, y - 3, 19, 19)) play(0, players[0].hand[sel], s);
}
function roundPanel() {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, W, H);
  PP.box(60, 30, 200, 140, '#164a2e', '#000', '#2e7a50');
  const r = roundOver, wn = players[r.w].name;
  PP.text(r.game ? (r.w === 0 ? 'YOU WIN THE GAME!' : wn + ' WINS THE GAME') : (r.w === 0 ? 'YOU WIN THE ROUND!' : wn + ' WINS THE ROUND'), 160, 38, { a: 'c', s: 1.5, c: r.w === 0 ? '#ffd23f' : '#fff', sh: K });
  PP.text(r.blocked ? 'BLOCKED! LOWEST HAND WINS' : 'DOMINO! HAND EMPTIED', 160, 54, { a: 'c', c: '#cfe' });
  PP.text('+' + r.pts + ' POINTS', 160, 64, { a: 'c', c: '#ffd23f' });
  players.forEach((p, i) => { PP.text(p.name, 80, 80 + i * 11, { c: i === r.w ? '#ffd23f' : '#fff' }); PP.text(String(scores[i]), 240, 80 + i * 11, { a: 'r', c: '#fff' }); PP.rect(150, 82 + i * 11, 60 * Math.min(1, scores[i] / TARGET), 4, i ? players[i].c : '#ffd23f'); PP.rect(150, 86 + i * 11, 60, 1, '#2e6a4a'); });
  PP.text('FIRST TO ' + TARGET + ' WINS', 160, 128, { a: 'c', c: '#9fd8b0' });
  if (r.game) { if (PP.button('NEW GAME', 80, 142, 76, 16, { fill: '#3a8a4a' })) newGame(); if (PP.button('MENU', 164, 142, 76, 16, { fill: '#5a3a3a' })) state = 'menu'; }
  else if (PP.button('NEXT ROUND', 100, 142, 120, 16, { fill: '#3a8a4a' }) || PP.hit('Enter', 'Space')) deal();
}
function renderMenu() {
  PP.rect(0, 0, W, H, '#1e5a3a');
  for (let i = 0; i < 9; i++) { const x = 20 + i * 32, y = 34 + Math.sin(PP.time * 2 + i * .7) * 4; tileV(x, y, (i * 3) % 7, (i * 5 + 2) % 7, { w: 14 }); }
  PP.text('DOMINOES', 160, 8, { a: 'c', s: 2.5, c: '#fff', sh: '#0e3a22' });
  PP.text('OPPONENTS', 160, 76, { a: 'c', c: '#9fd8b0' });
  for (let n = 1; n <= 3; n++) if (PP.button(String(n), 106 + (n - 1) * 38, 86, 32, 16, { fill: S.foes === n ? '#e8a020' : '#2e6a4a' })) { S.foes = n; save(); }
  PP.text('SKILL', 160, 108, { a: 'c', c: '#9fd8b0' });
  LVN.forEach((l, i) => { if (PP.button(l, 70 + i * 62, 118, 58, 16, { fill: S.lvl === i ? '#e8a020' : '#2e6a4a' })) { S.lvl = i; save(); } });
  if (PP.button('PLAY', 110, 144, 100, 20, { fill: '#3a8a4a' })) newGame();
  PP.text('GAMES WON ' + S.wins + ' OF ' + S.games, 160, 172, { a: 'c', c: '#cfe' });
  PP.text('MATCH THE ENDS. FIRST TO ' + TARGET + ' POINTS WINS.', 160, 186, { a: 'c', c: '#9fd8b0' });
}

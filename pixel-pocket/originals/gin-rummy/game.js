/* Gin Rummy - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1f5a3a');
const g = PP.x, C = CARDS, K = '#0a1a10', GOAL = 100;
let S = PP.load('gin-rummy', { open: 1, wins: [0, 0, 0], gins: 0 });
const save = () => PP.save('gin-rummy', S);
const FOES = [
  { n: 'BARNABY', d: 'FRIENDLY BEAR', sk: 0, art: ['o.oooo.o', 'oooooooo', 'oowoowoo', 'okooookoo'.slice(0, 8), 'ooonnooo', 'oookkooo', '.oooooo.', '..oooo..'], pal: { o: '#a0643a', w: '#fff', k: '#1e1e2e', n: '#e8b888' } },
  { n: 'MARGO', d: 'CLEVER OWL', sk: 1, art: ['o......o', 'oo.oo.oo', 'oooooooo', 'wwoooowo'.slice(0, 8), 'wkwooowk'.slice(0, 8), 'oooyyooo', '.oonnoo.', '..oooo..'], pal: { o: '#8a7ab0', w: '#fff', k: '#1e1e2e', y: '#ffb02a', n: '#c8b8e8' } },
  { n: 'SILAS', d: 'CUNNING FOX', sk: 2, art: ['o......o', 'oo....oo', 'oooooooo', 'okooooko', 'wwooooww', '.wwkkww.', '..wwww..', '...ww...'], pal: { o: '#ff7a2a', w: '#fff3e0', k: '#1e1e2e' } }];
FOES[0].art[3] = 'okookoo'.padEnd(8, 'o'); FOES[1].art[3] = 'wwoowwoo'; FOES[1].art[4] = 'wkoowkoo';
FOES.forEach(f => f.img = PP.sprite(f.art, f.pal, 3));
const val = c => Math.min(10, c.r);
let state = 'menu', foe = 0, hands, stock, disc, phase, turn, dealer = 1, scores, raised = null, took = null, cpuT = 0, msg = '', msgT = 0, show = null, all = [], seenOpp = [], hint = true, tt = 0;
// ---- melds ----
function allMelds(h) { const out = [], n = h.length;
  for (let r = 1; r <= 13; r++) { const idx = []; h.forEach((c, i) => { if (c.r === r) idx.push(i); }); if (idx.length >= 3) { if (idx.length === 4) { out.push(idx.slice()); for (let k = 0; k < 4; k++) out.push(idx.filter((_, j) => j !== k)); } else out.push(idx); } }
  for (let s = 0; s < 4; s++) { const by = {}; h.forEach((c, i) => { if (c.s === s) by[c.r] = i; }); for (let a = 1; a <= 11; a++) { if (by[a] === undefined) continue; const run = [by[a]]; for (let b = a + 1; b <= 13 && by[b] !== undefined; b++) { run.push(by[b]); if (run.length >= 3) out.push(run.slice()); } } }
  return out.map(m => ({ idx: m, mask: m.reduce((a, i) => a | (1 << i), 0) })); }
function best(h) { const ms = allMelds(h); let bd = 1e9, bm = []; const tot = h.reduce((a, c) => a + val(c), 0);
  const rec = (k, used, saved, chosen) => { const dw = tot - saved; if (dw < bd) { bd = dw; bm = chosen.slice(); } for (let i = k; i < ms.length; i++) if (!(ms[i].mask & used)) { chosen.push(ms[i]); rec(i + 1, used | ms[i].mask, saved + ms[i].idx.reduce((a, j) => a + val(h[j]), 0), chosen); chosen.pop(); } };
  rec(0, 0, 0, []); return { dw: bd, melds: bm.map(m => m.idx.map(i => h[i])) }; }
const dwOf = h => best(h).dw;
function bestDiscard(h, avoid) { let bc = null, bv = 1e9; for (const c of h) { if (c === avoid) continue; const rest = h.filter(x => x !== c), v = dwOf(rest) * 10 - val(c) + (foeSafe(c) ? 0 : 0); if (v < bv) { bv = v; bc = c; } } return { c: bc, dw: dwOf(h.filter(x => x !== bc)) }; }
function foeSafe() { return true; }
// would discarding c likely help the player? (hard AI tracks cards the player picked up)
function danger(c) { let d = 0; for (const p of seenOpp) { if (p.r === c.r) d += 3; if (p.s === c.s && Math.abs(p.r - c.r) <= 2) d += 2; } return d; }
// ---- flow ----
function newMatch(f) { foe = f; scores = [0, 0]; dealer = 1; deal(); state = 'play'; }
function deal() { const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 110, 70, true); }); hands = [[], []]; for (let i = 0; i < 20; i++) hands[i % 2].push(d.pop()); stock = d; disc = [stock.pop()]; disc[0].up = true; hands[0].forEach(c => c.up = true); turn = 1 - dealer; phase = 'draw'; raised = null; took = null; show = null; seenOpp = []; cpuT = .9; layout(); PP.sfx('click'); }
function myOrder() { const h = hands[0], b = best(h), inM = new Set(b.melds.flat()); const groups = b.melds.map(m => m.slice().sort((a, c) => a.s - c.s || a.r - c.r)); const rest = h.filter(c => !inM.has(c)).sort((a, c) => a.s - c.s || a.r - c.r); return { groups, rest, dw: b.dw }; }
function layout() { const o = myOrder(), seq = []; o.groups.forEach(gp => { gp.forEach(c => seq.push(c)); seq.push(null); }); o.rest.forEach(c => seq.push(c)); if (seq[seq.length - 1] === null) seq.pop();
  const n = hands[0].length, gaps = seq.filter(x => !x).length, sp = Math.min(25, (296 - C.CW - gaps * 5) / Math.max(1, n - 1)); let x = 160 - (sp * (n - 1) + gaps * 5 + C.CW) / 2;
  layout.melded = new Set(o.groups.flat()); layout.dw = o.dw;
  seq.forEach(c => { if (!c) { x += 5; return; } C.place(c, x, 154 - (c === raised ? 8 : 0)); x += sp; });
  hands[1].forEach((c, i) => C.place(c, 160 - (hands[1].length * 9 + 19) / 2 + i * 9, show ? 44 : 6));
  stock.forEach((c, i) => C.place(c, 114 - Math.min(i, 10) * .3, 70 - Math.min(i, 10) * .3)); disc.forEach((c, i) => C.place(c, 178, 70)); }
function draw1(p, fromDisc) { const c = fromDisc ? disc.pop() : stock.pop(); c.up = p === 0 || (fromDisc && false); if (p === 0) c.up = true; hands[p].push(c); took = fromDisc ? c : null; if (p === 1 && fromDisc) seenOpp.length; if (p === 0 && fromDisc) seenOpp.push(c); phase = 'discard'; PP.tone({ f: 500, d: .04, w: 'triangle', v: .08 }); if (p === 0) raised = null; layout(); }
function discard1(p, c) { hands[p].splice(hands[p].indexOf(c), 1); c.up = true; disc.push(c); raised = null; took = null; PP.tone({ f: 380, d: .05, w: 'triangle', v: .08 }); layout(); }
function endTurn() { if (stock.length <= 2) { show = { kind: 'void' }; finishHand(); return; } turn = 1 - turn; phase = 'draw'; cpuT = .8; }
function knock(p, bigGin) { // p has 10 cards (or 11 for big gin)
  const kb = best(hands[p]), dfn = 1 - p, db = best(hands[dfn]); let ddw = db.dw, lay = [];
  if (kb.dw > 0) { // layoffs
    const melds = kb.melds.map(m => m.slice()); let dead = hands[dfn].filter(c => !db.melds.flat().includes(c)); let changed = true;
    while (changed) { changed = false; for (const c of dead.slice()) for (const m of melds) { const isSet = m.every(x => x.r === m[0].r); const fits = isSet ? (c.r === m[0].r && m.length < 4) : (c.s === m[0].s && (c.r === Math.min(...m.map(x => x.r)) - 1 || c.r === Math.max(...m.map(x => x.r)) + 1)); if (fits) { m.push(c); dead.splice(dead.indexOf(c), 1); lay.push(c); changed = true; break; } } }
    ddw = dead.reduce((a, c) => a + val(c), 0); }
  let pts, who, kind;
  if (kb.dw === 0) { pts = ddw + (bigGin ? 31 : 25); who = p; kind = bigGin ? 'BIG GIN' : 'GIN'; if (p === 0) { S.gins++; save(); } }
  else if (ddw <= kb.dw) { pts = kb.dw - ddw + 25; who = dfn; kind = 'UNDERCUT'; } else { pts = ddw - kb.dw; who = p; kind = 'KNOCK'; }
  scores[who] += pts; show = { kind, who, pts, knocker: p, kdw: kb.dw, ddw, lay, km: kb.melds, dm: db.melds }; finishHand(); }
function finishHand() { hands[1].forEach(c => c.up = true); state = 'show'; show.t = 0; dealer = 1 - dealer; layout(); if (show.kind === 'void') PP.sfx('click'); else if (show.who === 0) PP.sfx(show.kind.includes('GIN') ? 'win' : 'power'); else PP.sfx('lose');
  if (scores[0] >= GOAL || scores[1] >= GOAL) { show.match = scores[0] >= GOAL ? 0 : 1; if (show.match === 0) { S.wins[foe]++; S.open = Math.max(S.open, Math.min(3, foe + 2)); save(); C.celebrate(); } } }
// ---- cpu ----
function cpuDraw() { const h = hands[1], top = disc[disc.length - 1], sk = FOES[foe].sk; const now = bestDiscard(h).dw; const withTop = bestDiscard(h.concat(top), top).dw; const take = withTop < now - (sk === 0 ? 4 : sk === 1 ? 2 : 0) || (sk > 0 && withTop + 0 < now && allMelds(h.concat(top)).some(m => m.idx.includes(h.length))); draw1(1, take); }
function cpuDiscard() { const h = hands[1], sk = FOES[foe].sk; if (h.length === 11 && dwOf(h) === 0) { knock(1, true); return; }
  let bc = null, bv = 1e9; for (const c of h) { if (c === took) continue; const rest = h.filter(x => x !== c); const v = dwOf(rest) * 10 - val(c) + (sk === 2 ? danger(c) * 4 : 0) + (sk === 0 ? Math.random() * 70 : sk === 1 ? Math.random() * 12 : 0); if (v < bv) { bv = v; bc = c; } }
  discard1(1, bc); const dw = dwOf(h); const lim = sk === 0 ? 10 : sk === 1 ? 5 : (stock.length > 12 ? 10 : 5);
  if (dw <= lim || dw === 0) { msg = FOES[foe].n + (dw === 0 ? ' GOES GIN!' : ' KNOCKS!'); msgT = 2; knock(1, false); return; } endTurn(); }
// ---- input ----
const MUS_G = PP.genSong('gin-rummy', true);
function update(dt) { PP.playSong(MUS_G); tt += dt; msgT = Math.max(0, msgT - dt);
  if (state === 'menu') { for (let i = 0; i < 3; i++) if (PP.tapped(16 + i * 100, 64, 88, 104) && i < S.open) { PP.sfx('click'); newMatch(i); } return; }
  if (all.length) C.step(all, dt);
  if (state === 'show') { show.t += dt; if (show.t > .8) { if (show.match !== undefined) { if (PP.tapped(110, 178, 100, 18) || PP.hit(' ', 'Enter')) { PP.sfx('click'); state = 'menu'; C.party = []; } } else if (PP.tapped(110, 178, 100, 18) || PP.hit(' ', 'Enter')) { deal(); state = 'play'; } } return; }
  if (state === 'rules') { if (PP.ptr.hit || PP.hit(' ', 'Escape')) state = 'play'; return; }
  if (PP.tapped(276, 4, 40, 14) || PP.hit('Escape')) { state = 'menu'; return; }
  if (PP.tapped(232, 4, 40, 14)) { state = 'rules'; return; }
  if (turn === 1) { cpuT -= dt; if (cpuT <= 0) { if (phase === 'draw') { cpuDraw(); cpuT = .7; } else { cpuDiscard(); } } return; }
  const h = hands[0];
  if (phase === 'draw') { if (PP.tapped(110, 66, 36, 46) && stock.length) { draw1(0, false); hint = false; } else if (PP.tapped(176, 66, 32, 42) && disc.length) { draw1(0, true); hint = false; } return; }
  // discard phase
  if (h.length === 11 && dwOf(h) === 0 && PP.tapped(236, 116, 80, 18)) { knock(0, true); return; }
  if (raised && PP.tapped(236, 116, 80, 18)) { const rest = h.filter(c => c !== raised); const dw = dwOf(rest); if (dw <= 10) { discard1(0, raised); knock(0, false); } return; }
  if (PP.ptr.hit) { for (let i = h.length - 1; i >= 0; i--) { const c = h[i]; if (C.hit(c, PP.ptr)) { if (c === took) { msg = 'YOU JUST PICKED THAT ONE UP'; msgT = 1.5; return; } if (raised === c) { discard1(0, c); endTurn(); } else { raised = c; PP.sfx('tick'); layout(); } return; } } const ordered = h.slice().sort((a, b) => b.x - a.x); for (const c of ordered) if (C.hit(c, PP.ptr)) return; if (raised) { raised = null; layout(); } }
}
function render() { C.table('#1f5a3a', '#1a5032');
  if (state === 'menu') { PP.text('GIN RUMMY', W / 2, 12, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('CHOOSE YOUR OPPONENT', W / 2, 44, { a: 'c', c: '#c8e8d0' }); FOES.forEach((f, i) => { const x = 16 + i * 100, op = i < S.open; PP.box(x, 64, 88, 104, op ? '#123a24' : '#0e2a1a', op ? '#ffd23f' : '#2a4a3a'); if (op) g.drawImage(f.img, x + 32, 74); else PP.text('?', x + 44, 90, { a: 'c', s: 3, c: '#2a4a3a' }); PP.text(op ? f.n : 'LOCKED', x + 44, 106, { a: 'c', c: op ? '#fff' : '#4a6a5a' }); PP.text(op ? f.d : 'BEAT ' + FOES[i - 1].n, x + 44, 118, { a: 'c', c: '#a8c8b0' }); PP.text(['EASY', 'MEDIUM', 'HARD'][i], x + 44, 134, { a: 'c', c: ['#7ae07a', '#ffd23f', '#ff8a5a'][i] }); if (op) PP.text('WINS ' + S.wins[i], x + 44, 150, { a: 'c', c: '#ffd23f' }); }); PP.text('FIRST TO ' + GOAL + ' POINTS WINS THE MATCH', W / 2, 180, { a: 'c', c: '#c8e8d0' }); return; }
  // table
  const f = FOES[foe]; g.drawImage(f.img, 8, 4); PP.text(f.n, 8, 30, { c: '#fff', sh: K }); PP.box(4, 44, 64, 40, '#0a1a10aa', '#2a5a3a'); PP.text('SCORE', 36, 48, { a: 'c', c: '#a8c8b0' }); PP.text('YOU ' + scores[0], 10, 60, { c: '#ffd23f' }); PP.text(f.n.slice(0, 5) + ' ' + scores[1], 10, 71, { c: '#fff' });
  C.slot(178, 70); if (!stock.length) C.slot(114, 70);
  PP.text('STOCK ' + stock.length, 128, 113, { a: 'c', c: '#a8c8b0' }); PP.text('DISCARD', 192, 113, { a: 'c', c: '#a8c8b0' });
  const order = all.filter(c => !hands[0].includes(c) && !hands[1].includes(c)); const sd = stock.slice(-11); sd.forEach(c => C.draw(c, c.x, c.y)); disc.slice(-2).forEach(c => C.draw(c, c.x, c.y));
  hands[1].forEach(c => C.draw(c, c.x, c.y, { hi: state === 'show' && show.lay && show.lay.includes(c) }));
  const hand = hands[0].slice().sort((a, b) => a.x - b.x); hand.forEach(c => C.draw(c, c.x, c.y, { hi: c === raised, dim: layout.melded && !layout.melded.has(c) && state !== 'show' ? false : false }));
  if (layout.melded) hand.forEach(c => { if (layout.melded.has(c)) PP.rect(c.x + 2, c.y + C.CH - 4, C.CW - 4, 2, '#5ad04a'); });
  PP.box(236, 140 - 4 - 28, 80, 0, '#0000', '#0000');
  PP.text('DEADWOOD ' + (layout.dw ?? 0), 276, 100, { a: 'c', c: (layout.dw ?? 99) <= 10 ? '#7ae07a' : '#fff', sh: K });
  if (state === 'play' && turn === 0) {
    if (phase === 'draw') { PP.text('DRAW A CARD', W / 2, 134, { a: 'c', c: '#ffd23f', sh: K }); if (hint) { const p = .5 + Math.sin(tt * 6) * .5; g.strokeStyle = `rgba(255,210,63,${p})`; g.strokeRect(111.5, 67.5, 31, 41); g.strokeRect(176.5, 67.5, 31, 41); } }
    else { const h = hands[0]; if (h.length === 11 && dwOf(h) === 0) PP.button('BIG GIN!', 236, 116, 80, 18, { fill: '#7ae07a' }); else if (raised) { const dw = dwOf(h.filter(c => c !== raised)); PP.button(dw === 0 ? 'GIN!' : 'KNOCK (' + dw + ')', 236, 116, 80, 18, { disabled: dw > 10, fill: dw === 0 ? '#7ae07a' : '#ffc22b' }); }
      PP.text(raised ? 'TAP AGAIN TO DISCARD' : 'PICK A CARD TO DISCARD', W / 2, 134, { a: 'c', c: '#ffd23f', sh: K }); } }
  else if (state === 'play') PP.text(f.n + ' IS THINKING...', W / 2, 134, { a: 'c', c: '#c8e8d0', sh: K });
  PP.button('RULES', 232, 4, 40, 14, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('MENU', 276, 4, 40, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (msgT > 0) PP.text(msg, W / 2, 34, { a: 'c', c: '#ffd23f', sh: K });
  if (state === 'show' && show.t > .4) { g.fillStyle = '#000a'; g.fillRect(70, 86, 180, 44); let t1, t2; if (show.kind === 'void') { t1 = 'NO WINNER'; t2 = 'THE STOCK RAN OUT'; } else { const wn = show.who === 0 ? 'YOU' : f.n; t1 = show.kind === 'UNDERCUT' ? 'UNDERCUT!' : show.kind + '!'; t2 = wn + ' SCORE' + (show.who === 0 ? '' : 'S') + ' ' + show.pts + ' (' + show.kdw + ' V ' + show.ddw + ')'; } PP.text(t1, W / 2, 92, { a: 'c', s: 2, c: show.who === 0 ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text(t2, W / 2, 114, { a: 'c', c: '#fff' });
    if (show.match !== undefined) { g.fillStyle = '#000c'; g.fillRect(40, 130, 240, 44); PP.text(show.match === 0 ? 'YOU WIN THE MATCH!' : f.n + ' WINS THE MATCH', W / 2, 136, { a: 'c', s: 1.5, c: show.match === 0 ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text(scores[0] + ' - ' + scores[1], W / 2, 156, { a: 'c', c: '#fff' }); PP.button('MENU', 110, 178, 100, 18); }
    else PP.button('NEXT HAND', 110, 178, 100, 18); }
  if (state === 'rules') { g.fillStyle = '#000d'; g.fillRect(0, 0, W, H); PP.text('HOW TO PLAY', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f' }); ['EACH TURN, DRAW FROM THE STOCK OR THE DISCARD', 'PILE, THEN DISCARD ONE CARD.', 'MAKE MELDS: SETS OF 3 OR 4 OF A KIND, OR RUNS', 'OF 3 OR MORE IN ONE SUIT (ACE IS LOW).', 'YOUR HAND SORTS ITSELF. GREEN BARS SHOW MELDS.', 'DEADWOOD IS THE VALUE OF CARDS NOT IN A MELD', '(PICTURES 10, ACE 1).', 'WITH 10 OR LESS, RAISE A CARD AND KNOCK.', 'WITH NONE, YOU GO GIN FOR A 25 POINT BONUS.', 'YOU SCORE THE DIFFERENCE IN DEADWOOD. IF THE', 'OTHER PLAYER HAS LESS OR EQUAL, THEY UNDERCUT', 'YOU AND SCORE 25 EXTRA. FIRST TO 100 WINS.', 'TAP TO CONTINUE'].forEach((l, i) => PP.text(l, W / 2, 30 + i * 12, { a: 'c', c: i === 12 ? '#9ab8ff' : '#fff' })); }
  if (C.party.length) C.drawParty(1 / 60);
}
PP.loop(update, render);

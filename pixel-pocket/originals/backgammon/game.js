/* Backgammon - an original Pixel Pocket version of the classic board game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2418');
const g = PP.x;
const mkDisc = (c1, c2, c3) => { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d');
  for (let y = 0; y < 16; y++) for (let i = 0; i < 16; i++) { const dx = i - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy); if (d > 7.9) continue; x.fillStyle = d > 7 ? '#1e1e2e' : d > 5.2 && d < 6.2 ? c3 : (dx + dy < -6 ? c2 : c1); x.fillRect(i, y, 1, 1); } return cv; };
const DISC = [mkDisc('#f4ead0', '#ffffff', '#c8b890'), mkDisc('#7a2a2a', '#a04040', '#4a1818')];
const NAMES = () => mode === 1 ? ['WHITE', 'RED'] : ['YOU', 'CPU'];
let B, bar, off, turn, dice, seqs, done, state = 'menu', mode = 0, sel = null, wait = 0, hist, msg = '', msgT = 0, anim = [], rollT = 0, winner = -1;
let stats = PP.load('backgammon', { wins: 0, games: 0 });
function start(m) {
  mode = m; B = new Array(24).fill(0); [[23, 2], [12, 5], [7, 3], [5, 5]].forEach(([i, n]) => { B[i] = n; B[23 - i] = -n; });
  bar = [0, 0]; off = [0, 0]; turn = 0; dice = []; state = 'roll'; sel = null; hist = []; winner = -1; PP.sfx('click');
  // opening roll decides who starts
  let a, b; do { a = PP.ri(1, 6); b = PP.ri(1, 6); } while (a === b); turn = a > b ? 0 : 1; msg = (turn ? NAMES()[1] + ' GOES' : NAMES()[0] + (mode ? ' GOES' : ' GO')) + ' FIRST'; msgT = 1.6; wait = 1;
}
const own = (s, p, i) => p === 0 ? s.B[i] > 0 : s.B[i] < 0;
const cnt = (s, i) => Math.abs(s.B[i]);
const clone = s => ({ B: s.B.slice(), bar: s.bar.slice(), off: s.off.slice() });
function allHome(s, p) { if (s.bar[p]) return false; for (let i = 0; i < 24; i++) if (own(s, p, i) && (p === 0 ? i > 5 : i < 18)) return false; return true; }
function stepsFor(s, p, d) {
  const out = [], sg = p ? -1 : 1, dir = p ? 1 : -1;
  const ok = t => !(s.B[t] * sg < -1);
  if (s.bar[p]) { const t = p ? d - 1 : 24 - d; if (ok(t)) out.push({ from: 'bar', to: t, d }); return out; }
  const home = allHome(s, p);
  for (let i = 0; i < 24; i++) { if (!own(s, p, i)) continue; const t = i + dir * d;
    if (t >= 0 && t < 24) { if (ok(t)) out.push({ from: i, to: t, d }); }
    else if (home) { const exact = p ? t === 24 : t === -1; let further = false; for (let j = 0; j < 24; j++) if (own(s, p, j) && (p ? j < i : j > i)) further = true; if (exact || !further) out.push({ from: i, to: 'off', d }); } }
  return out;
}
function apply(s, p, m) {
  const n = clone(s), sg = p ? -1 : 1; if (m.from === 'bar') n.bar[p]--; else n.B[m.from] -= sg;
  if (m.to === 'off') n.off[p]++; else { if (n.B[m.to] === -sg) { n.B[m.to] = 0; n.bar[1 - p]++; m.hit = true; } n.B[m.to] += sg; }
  return n;
}
function genSeqs(s, p, ds) {
  const res = []; const seen = new Set();
  const rec = (st, left, path) => {
    let any = false; const tried = new Set();
    for (let k = 0; k < left.length; k++) { const d = left[k]; if (tried.has(d)) continue; tried.add(d);
      for (const m of stepsFor(st, p, d)) { any = true; const mm = Object.assign({}, m); const ns = apply(st, p, mm); rec(ns, left.slice(0, k).concat(left.slice(k + 1)), path.concat([mm])); } }
    if (!any) { const key = path.map(m => m.from + '>' + m.to).join('|') + '#' + st.B.join(',') + st.bar + st.off; if (!seen.has(key)) { seen.add(key); res.push({ path, st }); } }
  };
  rec(s, ds, []);
  const mx = Math.max(0, ...res.map(r => r.path.length)); let best = res.filter(r => r.path.length === mx);
  if (mx === 1 && ds.length === 2 && ds[0] !== ds[1]) { const hi = Math.max(...ds); if (best.some(r => r.path[0].d === hi)) best = best.filter(r => r.path[0].d === hi); }
  return best;
}
const cur = () => ({ B, bar, off });
function roll() { dice = [PP.ri(1, 6), PP.ri(1, 6)]; rollT = .5; PP.sfx('click'); const ds = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : dice.slice(); seqs = genSeqs(cur(), turn, ds); done = []; hist = [];
  state = 'move'; if (!seqs.length || !seqs[0].path.length) { msg = NAMES()[turn] + ' CANNOT MOVE'; msgT = 1.4; wait = 1.4; state = 'nomove'; } else if (turn === 1 && mode === 0) wait = .8; }
function legalNow() { const k = done.length; const r = []; for (const s of seqs) { if (s.path.length <= k) continue; if (done.every((m, i) => s.path[i].from === m.from && s.path[i].to === m.to)) r.push(s.path[k]); } return r; }
function makeStep(m) {
  hist.push({ B: B.slice(), bar: bar.slice(), off: off.slice(), done: done.slice() });
  const mm = Object.assign({}, m), ns = apply(cur(), turn, mm); B = ns.B; bar = ns.bar; off = ns.off; done.push(m);
  PP.sfx(mm.hit ? 'hit' : mm.to === 'off' ? 'coin' : 'tick'); if (mm.hit) { msg = 'HIT!'; msgT = .8; PP.shake(2); }
  const fx = mm.to === 'off' ? [292, turn ? 40 : 160] : pointXY(mm.to, cnt(cur(), mm.to) - 1); anim.push({ x: fx[0], y: fx[1], t: .25 });
  if (off[turn] >= 15) { winner = turn; state = 'over'; stats.games++; if (mode === 0 && turn === 0) stats.wins++; PP.save('backgammon', stats); PP.sfx(mode === 0 && turn ? 'lose' : 'win'); return; }
  sel = null; if (!legalNow().length) { state = 'endturn'; wait = turn === 1 && mode === 0 ? .6 : .5; }
}
function undo() { const h = hist.pop(); if (!h) return; B = h.B; bar = h.bar; off = h.off; done = h.done; state = 'move'; sel = null; PP.sfx('tick'); }
function nextTurn() { turn = 1 - turn; state = 'roll'; dice = []; sel = null; wait = turn === 1 && mode === 0 ? .6 : 0; }
/* CPU evaluation (from p's view) */
function evalS(s, p) {
  const q = 1 - p, dirIdx = i => p ? 23 - i : i; let pip = 0, opip = 0, v = 0;
  for (let i = 0; i < 24; i++) { if (own(s, p, i)) pip += cnt(s, i) * (dirIdx(i) + 1); else if (own(s, q, i)) opip += cnt(s, i) * (24 - dirIdx(i)); }
  pip += s.bar[p] * 25; opip += s.bar[q] * 25; v += (opip - pip) * 1.0;
  for (let i = 0; i < 24; i++) { if (!own(s, p, i)) continue; const n = cnt(s, i), di = dirIdx(i);
    if (n >= 2) v += di < 6 ? 6 : di < 12 ? 3 : 1;
    if (n === 1) { let threat = 0; for (let j = 0; j < 24; j++) if (own(s, q, j)) { const dist = p ? j - i : i - j; const dd = p ? i - j : j - i; if (dd > 0 && dd <= 11) threat += dd <= 6 ? 3 : 1; } if (s.bar[q]) threat += di < 6 ? 4 : 0; v -= threat * (2 + (24 - di) * .15); } }
  v += s.bar[q] * 12 + s.off[p] * 6;
  return v;
}
function cpuPlay() { let best = seqs[0], bv = -1e9; for (const s of seqs) { const v = evalS(s.st, turn) + Math.random() * .5; if (v > bv) { bv = v; best = s; } } cpuQueue = best.path.slice(); wait = .45; }
let cpuQueue = [];
/* geometry */
const X0 = 14, PW = 20, BARW = 16;
function colX(col) { return X0 + col * PW + PW / 2 + (col >= 6 ? BARW : 0); }
function pointCol(i) { return i >= 12 ? i - 12 : 11 - i; }
function pointXY(i, k) { const top = i >= 12, n = Math.max(5, cnt(cur(), i)), step = Math.min(14, 72 / n); return [colX(pointCol(i)), top ? 18 + k * step : 182 - k * step]; }
function hitPoint(p) { if (p.x < X0 || p.x > X0 + 12 * PW + BARW) return null; if (p.x >= X0 + 6 * PW && p.x < X0 + 6 * PW + BARW) return 'bar'; let col = Math.floor((p.x - X0 - (p.x >= X0 + 6 * PW + BARW ? BARW : 0)) / PW); col = PP.clamp(col, 0, 11); return p.y < 100 ? 12 + col : 11 - col; }
const MUS_G = PP.genSong('backgammon', true);
function update(dt) { PP.playSong(MUS_G);
  for (const a of anim) a.t -= dt; anim = anim.filter(a => a.t > 0); if (msgT > 0) msgT -= dt; if (rollT > 0) rollT -= dt;
  if (state === 'menu') { if (PP.tapped(96, 96, 128, 18)) start(0); if (PP.tapped(96, 120, 128, 18)) start(1); return; }
  if (state === 'over') { if (PP.tapped(110, 120, 100, 18) || PP.hit('Enter')) state = 'menu'; return; }
  const cpu = mode === 0 && turn === 1;
  if (state === 'roll') { if (cpu) { wait -= dt; if (wait <= 0) { roll(); if (state === 'move') cpuPlay(); } } else if (PP.ptr.hit || PP.hit('Space', 'Enter')) { wait -= 1; roll(); } return; }
  if (state === 'nomove') { wait -= dt; if (wait <= 0) nextTurn(); return; }
  if (state === 'endturn') { if (cpu) { wait -= dt; if (wait <= 0) nextTurn(); return; } if (PP.tapped(292 - 26, 92, 52, 16) || PP.hit('Space', 'Enter')) return nextTurn(); if (PP.tapped(4, 184, 40, 14) || PP.hit('KeyZ')) undo(); return; }
  if (cpu) { wait -= dt; if (wait <= 0 && cpuQueue.length) { makeStep(cpuQueue.shift()); wait = .45; } return; }
  if (PP.tapped(4, 184, 40, 14) || PP.hit('KeyZ')) return undo();
  if (!PP.ptr.hit) return; const L = legalNow();
  if (sel !== null) { const tgt = PP.ptr.x > X0 + 12 * PW + BARW ? 'off' : hitPoint(PP.ptr); const m = L.filter(m => m.from === sel && m.to === tgt); if (m.length) { m.sort((a, b) => a.d - b.d); return makeStep(m[0]); } }
  const hp = hitPoint(PP.ptr); const from = bar[turn] ? 'bar' : hp;
  if (L.some(m => m.from === from)) { sel = from; PP.sfx('click'); } else { sel = null; if (hp !== null) { msg = bar[turn] ? 'ENTER FROM THE BAR FIRST' : 'NO MOVE FROM THERE'; msgT = .9; } }
}
function drawDie(x, y, v, c) { PP.box(x, y, 16, 16, c ? '#7a2a2a' : '#fffdf6', '#1e1e2e'); const pc = c ? '#fff' : '#1e1e2e'; const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[v]; for (const [a, b] of P) PP.rect(x + 3 + a * 4, y + 3 + b * 4, 2, 2, pc); }
function draw() {
  g.fillStyle = '#3a2418'; g.fillRect(0, 0, W, H);
  /* board */
  PP.rect(X0 - 4, 4, 12 * PW + BARW + 8, 192, '#5a3a20'); PP.rect(X0, 8, 6 * PW, 184, '#2a6a4a'); PP.rect(X0 + 6 * PW + BARW, 8, 6 * PW, 184, '#2a6a4a'); PP.rect(X0 + 6 * PW, 8, BARW, 184, '#4a2e18');
  const L = state === 'move' && !(mode === 0 && turn === 1) ? legalNow() : [];
  const tg = sel !== null ? L.filter(m => m.from === sel).map(m => m.to) : [];
  for (let i = 0; i < 24; i++) { const col = pointCol(i), x = colX(col), top = i >= 12; g.fillStyle = (col % 2) ? '#e8d8b0' : '#b04a3a'; if (tg.includes(i)) g.fillStyle = Math.sin(PP.time * 8) > 0 ? '#ffd23f' : '#fff0a0';
    g.beginPath(); if (top) { g.moveTo(x - 9, 8); g.lineTo(x + 9, 8); g.lineTo(x, 84); } else { g.moveTo(x - 9, 192); g.lineTo(x + 9, 192); g.lineTo(x, 116); } g.fill();
    const n = cnt(cur(), i); for (let k = 0; k < n; k++) { const [cx, cy] = pointXY(i, k); g.drawImage(DISC[B[i] > 0 ? 0 : 1], cx - 8, cy - 8 + (sel === i && k === n - 1 ? (top ? 3 : -3) : 0)); }
    if (n > 5) PP.text('' + n, x, top ? 84 : 110, { a: 'c', c: '#fff', sh: '#000' });
  }
  /* bar */
  for (let p = 0; p < 2; p++) for (let k = 0; k < bar[p]; k++) g.drawImage(DISC[p], X0 + 6 * PW, (p ? 70 - k * 10 : 114 + k * 10) - 8 + (sel === 'bar' && p === turn ? -2 : 0));
  /* off tray */
  const TX = X0 + 12 * PW + BARW + 8; PP.rect(TX, 8, 30, 184, '#2a1a10'); if (tg.includes('off')) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(TX + .5, 8.5, 29, 183); }
  for (let p = 0; p < 2; p++) for (let k = 0; k < off[p]; k++) { PP.rect(TX + 4, p ? 12 + k * 5 : 186 - k * 5, 22, 4, p ? '#7a2a2a' : '#f4ead0'); }
  PP.text(off[1] + '/15', TX + 15, 92 - 8, { a: 'c', c: '#ffa0a0' }); PP.text(off[0] + '/15', TX + 15, 108, { a: 'c', c: '#fff' });
  /* dice */
  const dx = turn ? X0 + 30 : X0 + 6 * PW + BARW + 30, used = done ? done.map(m => m.d) : [];
  if (dice.length && state !== 'roll') { const ds = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : dice; const u = used.slice(); ds.forEach((v, i) => { const k = u.indexOf(v); const spent = k >= 0; if (spent) u.splice(k, 1); g.globalAlpha = spent ? .35 : 1; drawDie(dx + i * 20 - (ds.length - 2) * 10, 92 + (rollT > 0 ? Math.sin(rollT * 30) * 3 : 0), rollT > 0 ? PP.ri(1, 6) : v, turn); g.globalAlpha = 1; }); }
  for (const a of anim) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.beginPath(); g.arc(a.x, a.y, 10 - a.t * 20, 0, 7); g.stroke(); }
  if (state === 'menu') {
    g.fillStyle = '#000000aa'; g.fillRect(70, 30, 180, 120); PP.text('BACKGAMMON', W / 2, 40, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('RACE ALL 15 CHECKERS HOME', W / 2, 66, { a: 'c', c: '#fff' }); PP.text('AND BEAR THEM OFF FIRST', W / 2, 76, { a: 'c', c: '#fff' });
    PP.button('VS CPU', 96, 96, 128, 18); PP.button('2 PLAYERS', 96, 120, 128, 18); if (stats.games) PP.text('WON ' + stats.wins + ' OF ' + stats.games, W / 2, 142, { a: 'c', c: '#9fe0b0' }); return;
  }
  const N = NAMES(), myTurn = !(mode === 0 && turn === 1);
  if (state === 'roll' && myTurn) { const bx = turn ? X0 + 20 : X0 + 6 * PW + BARW + 20; PP.button('ROLL', bx, 92, 80, 16); PP.text((mode ? N[turn] + ': ' : '') + 'TAP TO ROLL', bx + 40, 80, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  if (state === 'endturn' && myTurn) { PP.button('DONE', 292 - 26, 92, 52, 16); }
  if ((state === 'move' || state === 'endturn') && myTurn && hist.length) PP.button('UNDO', 4, 184, 40, 14);
  if (state === 'move' && myTurn && sel === null) PP.text(bar[turn] ? 'TAP THE BAR TO ENTER' : 'TAP A CHECKER', X0 + 3 * PW, 98, { a: 'c', c: '#ffd23f', sh: '#000' });
  if (!myTurn && state !== 'over') PP.text('CPU', X0 + 3 * PW, 80, { a: 'c', c: '#ffa0a0', sh: '#000' });
  if (msgT > 0) { const mw = PP.tw(msg) + 10, mx = (turn ? X0 + 6 * PW + BARW + 60 : X0 + 60) - mw / 2; PP.box(mx, 112, mw, 13, '#1e1e2e', '#000'); PP.text(msg, mx + mw / 2, 115, { a: 'c', c: '#ffd23f' }); }
  if (state === 'over') { g.fillStyle = '#000000bb'; g.fillRect(60, 60, 200, 84); PP.text(mode ? N[winner] + ' WINS!' : winner ? 'CPU WINS' : 'YOU WIN!', W / 2, 72, { a: 'c', s: 2, c: '#ffd23f' }); PP.text(off[1 - winner] ? 'A SINGLE GAME' : 'A GAMMON! NOT ONE CHECKER OFF', W / 2, 100, { a: 'c', c: '#fff' }); PP.button('MENU', 110, 120, 100, 18); }
}
start(0); state = 'menu'; msgT = 0;
PP.loop(update, draw);

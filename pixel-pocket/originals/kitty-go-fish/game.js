/* Kitty Go Fish - an original Pixel Pocket card game */
const W = 320, H = 200;
PP.screen(W, H, '#2a6a8a');
const g = PP.x, C = CARDS;
const CAT = ['..k......k..', '.kok....kok.', '.kook..kook.', '.kooooooook.', 'kooooooooook', 'koowooowoook', 'kookooookook', 'koooopooooo k'.replace(' ', ''), '.koowwwwook.', '..kkkkkkkk..'];
const mkCat = (o, w) => PP.sprite(CAT, { k: '#1e1e2e', o, w: '#fffdf6', p: '#ff8fb1' }, 3);
const CATS = [null, { name: 'MOCHI', img: mkCat('#f0a040'), x: 70, y: 24 }, { name: 'BISCUIT', img: mkCat('#9aa0b4'), x: 250, y: 24 }];
const NAMES = ['YOU', 'MOCHI', 'BISCUIT'];
let hands, pond, books, turn, state, all, sel, wait, bubble, memory, log = '';
let stats = PP.load('kitty-go-fish', { games: 0, wins: 0 });
const R = r => ({ 1: 'ACES', 11: 'JACKS', 12: 'QUEENS', 13: 'KINGS', 6: 'SIXES' })[r] || C.RN[r] + 'S';
function newGame() {
  const d = C.deck(); all = d.slice(); d.forEach(c => { c.up = false; C.place(c, 160, 96, true); });
  hands = [[], [], []]; books = [[], [], []]; memory = [new Set(), new Set(), new Set()];
  for (let k = 0; k < 7; k++) for (let p = 0; p < 3; p++) hands[p].push(d.pop());
  pond = d; pond.forEach((c, i) => { c.px = 118 + (i * 37) % 70; c.py = 82 + (i * 23) % 22; c.rot = ((i * 7) % 5 - 2) * .12; });
  hands[0].forEach(c => c.up = true); turn = 0; state = 'play'; sel = null; wait = 0; bubble = null;
  for (let p = 0; p < 3; p++) checkBooks(p, true); layout(); PP.sfx('click');
}
function layout() {
  hands[0].sort((a, b) => a.r - b.r || a.s - b.s);
  const n = hands[0].length, sp = Math.min(24, (296 - C.CW) / Math.max(1, n - 1)), w = sp * (n - 1) + C.CW;
  hands[0].forEach((c, i) => C.place(c, W / 2 - w / 2 + i * sp, 158));
  for (let p = 1; p < 3; p++) { const h = hands[p], cx = CATS[p].x, sp2 = Math.min(6, 50 / Math.max(1, h.length - 1)); h.forEach((c, i) => C.place(c, cx - (sp2 * (h.length - 1) + C.CW) / 2 + i * sp2, 78)); }
  pond.forEach(c => C.place(c, c.px, c.py));
}
function bookPos(p, j) { if (p === 0) return [4 + (j % 7) * 14, 128 + Math.floor(j / 7) * 13]; const st = Math.min(14, 84 / Math.max(1, books[p].length)); return [CATS[p].x - (Math.min(books[p].length, 7) * st) / 2 + j * st, 59]; }
function mini(r, x, y) { g.fillStyle = '#1e1e2e'; PP.rrect(x, y, 13, 12); g.fillStyle = '#fffdf6'; PP.rrect(x + 1, y + 1, 11, 10); PP.text(C.RN[r], x + 7, y + 3, { a: 'c', c: '#d8323c' }); }
function checkBooks(p, quiet) {
  const h = hands[p];
  for (let r = 1; r <= 13; r++) { const set = h.filter(c => c.r === r); if (set.length === 4) { set.forEach(c => { h.splice(h.indexOf(c), 1); c.up = true; }); books[p].push(set); set.forEach(c => C.place(c, -60, -60)); memory.forEach(m => m.delete(r)); if (!quiet) { say(p, 'A SET OF ' + R(r) + '!'); PP.sfx('win'); const [bx, by] = bookPos(p, books[p].length - 1); PP.burst(bx + 14, by + 10, 18, ['#ffd23f', '#fff', '#ff8fb1'], 70); } } }
}
function say(p, t) { bubble = { p, t, life: 1.8 }; }
function bubblePos(p) { return p === 0 ? [W / 2, 140] : [p === 1 ? 160 : 160, 8]; }
function fish(p, want) {
  if (!pond.length) return false;
  const c = pond.pop(); c.up = p === 0; hands[p].push(c); PP.sfx('tick');
  const lucky = want && c.r === want; checkBooks(p); layout(); return lucky;
}
function ask(p, q, r) {
  memory[p].add(r); // everyone learns p holds r
  const got = hands[q].filter(c => c.r === r);
  say(p, (p === 0 ? '' : '') + 'GOT ANY ' + R(r) + ', ' + (q === 0 ? 'YOU' : NAMES[q]) + '?');
  wait = 1;
  setTimeout0(() => {
    if (got.length) {
      got.forEach(c => { hands[q].splice(hands[q].indexOf(c), 1); c.up = p === 0; hands[p].push(c); });
      memory[q].delete(r); say(q, got.length === 1 ? 'HERE YOU GO...' : 'TAKE ' + got.length + '...'); PP.sfx('coin');
      checkBooks(p); layout(); after(p, true);
    } else {
      say(q, 'GO FISH!'); PP.sfx('click');
      setTimeout0(() => { const lucky = fish(p, r); if (lucky) say(p, 'LUCKY CATCH!'); after(p, lucky); }, .7);
    }
  }, .9);
}
let timers = [];
function setTimeout0(f, t) { timers.push({ f, t }); }
function after(p, again) {
  if (gameOver()) return;
  if (again && (hands[p].length || pond.length)) { turn = p; wait = p ? .9 : 0; refillEmpty(p); return; }
  nextTurn();
}
function refillEmpty(p) { if (!hands[p].length && pond.length) { fish(p); } }
function nextTurn() {
  if (gameOver()) return;
  for (let k = 0; k < 3; k++) { turn = (turn + 1) % 3; refillEmpty(turn); if (hands[turn].length) break; }
  wait = turn ? 1 : 0; sel = null;
}
function gameOver() {
  const done = books.reduce((a, b) => a + b.length, 0) >= 13 || (!pond.length && hands.every(h => !h.length));
  if (!done) return false;
  state = 'over'; stats.games++; const n = books.map(b => b.length), best = Math.max(...n);
  if (n[0] === best) { stats.wins++; C.celebrate(); PP.sfx('win'); } else PP.sfx('lose');
  PP.save('kitty-go-fish', stats); return true;
}
function cpu(p) {
  const h = hands[p]; if (!h.length) { nextTurn(); return; }
  const others = [0, 1, 2].filter(q => q !== p);
  // ask for a rank someone is known to hold
  for (const c of h) for (const q of others) if (memory[q].has(c.r) && hands[q].length) return ask(p, q, c.r);
  const cnt = {}; h.forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1);
  const r = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || Math.random() - .5)[0];
  const tq = others.filter(q => hands[q].length); if (!tq.length) { fish(p); nextTurn(); return; }
  ask(p, PP.pick(tq), r);
}
const MUS_G = PP.genSong('kitty-go-fish', true);
function update(dt) { PP.playSong(MUS_G);
  C.step(all, dt); if (bubble && (bubble.life -= dt) < 0) bubble = null;
  for (const t of timers.slice()) if ((t.t -= dt) <= 0) { timers.splice(timers.indexOf(t), 1); t.f(); }
  if (state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) newGame(); return; }
  if (timers.length) return;
  if (turn) { wait -= dt; if (wait <= 0) { wait = 99; cpu(turn); } return; }
  if (!hands[0].length) { if (pond.length) { fish(0); } else nextTurn(); return; }
  if (!PP.ptr.hit) { for (let p = 1; p < 3; p++) if (sel && PP.hit('Digit' + p)) ask(0, p, sel); return; }
  const pt = PP.ptr;
  for (let i = hands[0].length - 1; i >= 0; i--) { const c = hands[0][i]; if (C.hit(c, { x: pt.x, y: pt.y + (sel === c.r ? 6 : 0) })) { sel = sel === c.r ? null : c.r; PP.sfx('click'); return; } }
  if (sel) for (let p = 1; p < 3; p++) if (hands[p].length && PP.inRect(pt, CATS[p].x - 40, 0, 80, 110)) return ask(0, p, sel);
}
function drawBubble() {
  if (!bubble) return; const [x, y] = bubblePos(bubble.p), w = PP.tw(bubble.t) + 10;
  const bx = PP.clamp(x - w / 2, 2, W - w - 2), by = bubble.p === 0 ? y - 10 : y + 18;
  PP.box(bx, by, w, 13, '#fffdf6', '#1e1e2e'); PP.text(bubble.t, bx + w / 2, by + 3, { a: 'c', c: '#1e1e2e' });
}
function draw() {
  C.table('#2a6a8a', '#256080');
  /* pond */
  g.fillStyle = '#1d4f70'; g.beginPath(); g.ellipse(160, 104, 64, 30, 0, 0, 7); g.fill();
  g.fillStyle = '#3b8fb8'; g.beginPath(); g.ellipse(160, 102, 60, 26, 0, 0, 7); g.fill();
  g.fillStyle = '#7cc8e8'; for (let i = 0; i < 5; i++) { const t = PP.time * .7 + i * 1.3; g.fillRect(120 + (i * 19) % 80 + Math.sin(t) * 3, 88 + (i * 11) % 26, 6, 1); }
  pond.forEach(c => { g.save(); g.translate(c.x + 14, c.y + 19); g.rotate(c.rot); C.draw(c, -14, -19, { shadow: false }); g.restore(); });
  PP.text('POND ' + pond.length, 160, 132, { a: 'c', c: '#ffffffaa' });
  /* cats */
  for (let p = 1; p < 3; p++) {
    const k = CATS[p], bob = turn === p ? Math.sin(PP.time * 8) * 1.5 : 0;
    g.drawImage(k.img, k.x - 18, k.y - 8 + bob);
    PP.text(k.name + '  ' + books[p].length + (books[p].length === 1 ? ' SET' : ' SETS'), k.x, k.y + 24, { a: 'c', c: turn === p ? '#ffd23f' : '#fff', sh: '#000' });
    hands[p].forEach(c => C.draw(c, c.x, c.y, { shadow: false }));
    if (!turn && sel && state === 'play' && !timers.length && hands[p].length) { const pulse = Math.sin(PP.time * 6) > 0; if (pulse) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.strokeRect(k.x - 38.5, 0.5, 77, 108); } PP.text('TAP TO ASK', k.x, 100, { a: 'c', c: '#ffd23f', sh: '#000' }); }
  }
  /* books */
  books.forEach((b, p) => b.forEach((set, j) => { const [x, y] = bookPos(p, j); mini(set[0].r, x, y); }));
  /* your hand */
  hands[0].forEach(c => C.draw(c, c.x, c.y - (sel === c.r ? 6 : 0), { hi: sel === c.r }));
  PP.text('YOUR SETS ' + books[0].length, 4, 118, { c: '#ffd23f', sh: '#000' });
  if (!turn && state === 'play' && !timers.length) PP.text(sel ? 'NOW TAP A CAT TO ASK FOR ' + R(sel) : 'YOUR TURN - TAP A CARD TO PICK WHAT TO ASK FOR', W / 2, 146, { a: 'c', c: '#ffd23f', sh: '#000' });
  drawBubble(); PP.drawParts();
  if (state === 'over') {
    const n = books.map(b => b.length), best = Math.max(...n); if (n[0] === best) C.drawParty(1 / 60);
    g.fillStyle = '#000000bb'; g.fillRect(50, 50, 220, 90);
    PP.text(n[0] === best ? (n.filter(x => x === best).length > 1 ? 'A TIE - NICE!' : 'YOU WIN!') : NAMES[n.indexOf(best)] + ' WINS!', W / 2, 58, { a: 'c', c: '#ffd23f', s: 2 });
    PP.text('YOU ' + n[0] + '   MOCHI ' + n[1] + '   BISCUIT ' + n[2], W / 2, 86, { a: 'c', c: '#fff' });
    PP.text('GAMES WON ' + stats.wins + ' OF ' + stats.games, W / 2, 100, { a: 'c', c: '#9fe0b0' });
    PP.text('TAP TO PLAY AGAIN', W / 2, 122, { a: 'c', c: '#fff' });
  }
}
newGame();
PP.loop(update, draw);

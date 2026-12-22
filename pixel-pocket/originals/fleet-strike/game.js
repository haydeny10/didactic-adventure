/* Fleet Strike - an original Pixel Pocket naval strategy game */
const W = 320, H = 200, N = 10;
PP.screen(W, H, '#1a3a6a');
const g = PP.x, K = '#0a1a2a';
const SHIPS = [{ n: 'FLAGSHIP', l: 5 }, { n: 'CRUISER', l: 4 }, { n: 'DESTROYER', l: 3 }, { n: 'SUBMARINE', l: 3 }, { n: 'PATROL BOAT', l: 2 }];
const LV = ['ROOKIE', 'CAPTAIN', 'COMMODORE'];
let S = PP.load('fleet-strike', { w: [0, 0, 0], p: [0, 0, 0], lv: 1 });
const save = () => PP.save('fleet-strike', S);
let state = 'menu', me, foe, turn, placeI = 0, horiz = true, msg = '', msgT = 0, cpuT = 0, mode = null, fx = [], over = 0, cpuMem, clock = 0, pv = null;
// board: cells[y][x] = {ship: index|-1, shot: 0|1, ping: 0}
function board() { const b = { c: [], ships: [], pw: { radar: 1, barrage: 1 } }; for (let y = 0; y < N; y++) { const r = []; for (let x = 0; x < N; x++) r.push({ ship: -1, shot: 0, ping: 0 }); b.c.push(r); } return b; }
function canPlace(b, l, x, y, h) { for (let i = 0; i < l; i++) { const cx = x + (h ? i : 0), cy = y + (h ? 0 : i); if (cx >= N || cy >= N || b.c[cy][cx].ship >= 0) return false; } return true; }
function place(b, si, x, y, h) { const s = { si, cells: [], sunk: false, h }; for (let i = 0; i < SHIPS[si].l; i++) { const cx = x + (h ? i : 0), cy = y + (h ? 0 : i); b.c[cy][cx].ship = b.ships.length; s.cells.push([cx, cy]); } b.ships.push(s); }
function randomFleet(b) { for (let si = b.ships.length; si < SHIPS.length; si++) { for (let k = 0; k < 500; k++) { const h = Math.random() < .5, x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N); if (canPlace(b, SHIPS[si].l, x, y, h)) { place(b, si, x, y, h); break; } } } }
function newGame() { me = board(); foe = board(); randomFleet(foe); placeI = 0; horiz = true; state = 'place'; fx = []; over = 0; cpuMem = { turn: 0, radarCells: [] }; msg = 'PLACE YOUR FLEET'; msgT = 2; }
// fire at board b, returns 'miss' | 'hit' | 'sunk' | null if already shot
function shoot(b, x, y, gx, gy, cs) {
  const c = b.c[y][x]; if (c.shot) return null; c.shot = 1; const px = gx + x * cs + cs / 2, py = gy + y * cs + cs / 2;
  if (c.ship < 0) { fx.push({ k: 'splash', x: px, y: py, t: 0 }); PP.sfx('tick'); return 'miss'; }
  const s = b.ships[c.ship]; fx.push({ k: 'boom', x: px, y: py, t: 0 }); PP.burst(px, py, 10, ['#ff6a3a', '#ffd23f', '#fff'], 50, .5, 0); PP.shake(2);
  if (s.cells.every(([cx, cy]) => b.c[cy][cx].shot)) { s.sunk = true; PP.sfx('boom'); return 'sunk'; }
  PP.sfx('hit'); return 'hit';
}
const allSunk = b => b.ships.every(s => s.sunk);
// layout
const MY = { x: 8, y: 44, cs: 11 }, EN = { x: 168, y: 30, cs: 14 }, PL = { x: 70, y: 36, cs: 14 };
function playerFire(x, y) {
  let res;
  if (mode === 'radar') { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const cx = x + dx, cy = y + dy; if (cx < 0 || cy < 0 || cx >= N || cy >= N) continue; const c = foe.c[cy][cx]; if (c.ship >= 0 && !c.shot) c.ping = 1; } foe.pw.radar = 0; mode = null; PP.sfx('power'); fx.push({ k: 'radar', x: EN.x + x * EN.cs + 7, y: EN.y + y * EN.cs + 7, t: 0 }); msg = 'RADAR SWEEP DONE'; msgT = 1.5; endTurn(false); return; }
  if (mode === 'barrage') { foe.pw.barrage = 0; mode = null; const out = []; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const cx = x + dx, cy = y + dy; if (cx >= 0 && cy >= 0 && cx < N && cy < N) { const r = shoot(foe, cx, cy, EN.x, EN.y, EN.cs); if (r) out.push(r); } }); res = out.includes('sunk') ? 'sunk' : out.includes('hit') ? 'hit' : 'miss'; }
  else res = shoot(foe, x, y, EN.x, EN.y, EN.cs);
  if (!res) return;
  report(res, foe, 'YOU');
  if (allSunk(foe)) { over = 1; S.w[S.lv]++; S.p[S.lv]++; save(); PP.sfx('win'); state = 'over'; return; }
  endTurn(true);
}
function report(res, b, who) { if (res === 'sunk') { const s = [...b.ships].reverse().find(s => s.sunk && !s.told); if (s) { s.told = 1; msg = who === 'YOU' ? 'YOU SANK THE ' + SHIPS[s.si].n + '!' : 'THEY SANK YOUR ' + SHIPS[s.si].n + '!'; msgT = 2; } } else { msg = (who === 'YOU' ? '' : 'ENEMY ') + (res === 'hit' ? 'HIT!' : 'MISS'); msgT = .9; } }
function endTurn(fromPlayer) { turn = 'cpu'; cpuT = .9; }
// ---------- computer admiral ----------
function unknown(b, x, y) { return x >= 0 && y >= 0 && x < N && y < N && !b.c[y][x].shot; }
function openHits(b) { const o = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = b.c[y][x]; if (c.shot && c.ship >= 0 && !b.ships[c.ship].sunk) o.push([x, y]); } return o; }
function density(b) {
  const d = []; for (let y = 0; y < N; y++) d.push(new Array(N).fill(0)); const hits = openHits(b), hs = new Set(hits.map(h => h.join()));
  b.ships.forEach(s => { if (s.sunk) return; const l = SHIPS[s.si].l;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const h of [true, false]) { let ok = true, cover = 0; const cells = [];
      for (let i = 0; i < l; i++) { const cx = x + (h ? i : 0), cy = y + (h ? 0 : i); if (cx >= N || cy >= N) { ok = false; break; } const c = b.c[cy][cx]; if (c.shot && (c.ship < 0 || b.ships[c.ship].sunk)) { ok = false; break; } if (c.shot) cover++; cells.push([cx, cy]); }
      if (!ok) continue; const wgt = cover ? 30 * cover : 1; cells.forEach(([cx, cy]) => { if (!b.c[cy][cx].shot) d[cy][cx] += wgt; }); } });
  return d;
}
function cpuPick() {
  const b = me, lv = S.lv, hits = openHits(b);
  if (cpuMem.radarCells.length) { const c = cpuMem.radarCells.find(([x, y]) => unknown(b, x, y)); if (c) return c; }
  if (lv === 2) { const d = density(b); let best = -1, bc = null; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!b.c[y][x].shot && d[y][x] > best) { best = d[y][x]; bc = [x, y]; } return bc; }
  if (hits.length) {
    // extend a line of hits, else try neighbours
    if (hits.length >= 2) for (const [x, y] of hits) for (const [dx, dy] of [[1, 0], [0, 1]]) { if (hits.some(h => h[0] === x + dx && h[1] === y + dy)) { let ex = x, ey = y; while (hits.some(h => h[0] === ex + dx && h[1] === ey + dy)) { ex += dx; ey += dy; } const opts = [[ex + dx, ey + dy], [x - dx, y - dy]].filter(([a, c]) => unknown(b, a, c)); if (opts.length) return PP.pick(opts); } }
    const nb = []; hits.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (unknown(b, x + dx, y + dy)) nb.push([x + dx, y + dy]); })); if (nb.length && (lv > 0 || Math.random() < .75)) return PP.pick(nb);
  }
  const cand = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!b.c[y][x].shot && (lv === 0 || (x + y) % 2 === 0)) cand.push([x, y]);
  if (!cand.length) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!b.c[y][x].shot) cand.push([x, y]);
  return PP.pick(cand);
}
function cpuTurn() {
  const b = me; cpuMem.turn++;
  // powers: radar early, barrage mid game
  if (b.pw.radar && S.lv > 0 && cpuMem.turn === 5 && !openHits(b).length) { const d = density(b); let best = -1, bc = [4, 4]; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += d[y + dy][x + dx]; if (s > best) { best = s; bc = [x, y]; } }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = b.c[bc[1] + dy][bc[0] + dx]; if (c.ship >= 0 && !c.shot) cpuMem.radarCells.push([bc[0] + dx, bc[1] + dy]); }
    b.pw.radar = 0; fx.push({ k: 'radar', x: MY.x + bc[0] * MY.cs + 5, y: MY.y + bc[1] * MY.cs + 5, t: 0 }); msg = 'ENEMY RADAR SWEEP!'; msgT = 1.4; PP.sfx('power'); turn = 'me'; return; }
  let [x, y] = cpuPick(), res;
  if (b.pw.barrage && cpuMem.turn >= 9 && !openHits(b).length && S.lv > 0) { b.pw.barrage = 0; const out = []; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const cx = x + dx, cy = y + dy; if (cx >= 0 && cy >= 0 && cx < N && cy < N) { const r = shoot(b, cx, cy, MY.x, MY.y, MY.cs); if (r) out.push(r); } }); res = out.includes('sunk') ? 'sunk' : out.includes('hit') ? 'hit' : 'miss'; msg = 'ENEMY BARRAGE!'; msgT = 1; }
  else res = shoot(b, x, y, MY.x, MY.y, MY.cs);
  report(res, b, 'CPU');
  if (allSunk(b)) { over = 2; S.p[S.lv]++; save(); PP.sfx('lose'); state = 'over'; return; }
  turn = 'me';
}
const MUS_G = PP.genSong('fleet-strike', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; fx.forEach(f => f.t += dt); fx = fx.filter(f => f.t < 1);
  if (state === 'place') {
    if (PP.hit('KeyR')) horiz = !horiz;
    const p = PP.ptr, gx = Math.floor((p.x - PL.x) / PL.cs), gy = Math.floor((p.y - PL.y) / PL.cs);
    pv = placeI < SHIPS.length && gx >= 0 && gy >= 0 && gx < N && gy < N ? { x: Math.min(gx, horiz ? N - SHIPS[placeI].l : gx), y: Math.min(gy, horiz ? gy : N - SHIPS[placeI].l) } : null;
    if (p.hit && pv && placeI < SHIPS.length && canPlace(me, SHIPS[placeI].l, pv.x, pv.y, horiz)) { place(me, placeI, pv.x, pv.y, horiz); placeI++; PP.sfx('click'); }
    return;
  }
  if (state !== 'play') return;
  if (turn === 'cpu') { cpuT -= dt; if (cpuT <= 0) cpuTurn(); return; }
  if (PP.ptr.hit) { const p = PP.ptr, x = Math.floor((p.x - EN.x) / EN.cs), y = Math.floor((p.y - EN.y) / EN.cs); if (x >= 0 && y >= 0 && x < N && y < N) { if (mode === 'radar' || !foe.c[y][x].shot) playerFire(x, y); else { msg = 'ALREADY FIRED THERE'; msgT = .8; } } }
}
// ---------- drawing ----------
function sea(x0, y0, cs, w) { PP.rect(x0 - 2, y0 - 2, cs * N + 4, cs * N + 4, '#0a2a4a'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { PP.rect(x0 + x * cs, y0 + y * cs, cs - 1, cs - 1, (x + y) % 2 ? '#2a6ab0' : '#2a64a8'); const wv = Math.floor(clock * 2 + x * .7 + y * 1.3) % 4; if (wv === 0) PP.rect(x0 + x * cs + 2, y0 + y * cs + cs / 2, Math.min(4, cs - 5), 1, '#5a9ae0'); } }
function shipDraw(b, s, x0, y0, cs, show) { if (!show && !s.sunk) return; const [sx, sy] = s.cells[0], l = s.cells.length, w = s.h ? l * cs - 3 : cs - 5, h = s.h ? cs - 5 : l * cs - 3, X = x0 + sx * cs + (s.h ? 1 : 2), Y = y0 + sy * cs + (s.h ? 2 : 1);
  const hull = s.sunk ? '#4a4a52' : '#8a96a8', deck = s.sunk ? '#3a3a40' : '#b8c4d4';
  PP.rect(X + 1, Y, w - 2, h, K); PP.rect(X, Y + 1, w, h - 2, K); PP.rect(X + 1, Y + 1, w - 2, h - 2, hull); PP.rect(X + 2, Y + 2, w - 4, h - 4, deck);
  for (let i = 0; i < l; i++) { const cx = s.h ? X + i * cs + cs / 2 - 2 : X + w / 2 - 2, cy = s.h ? Y + h / 2 - 2 : Y + i * cs + cs / 2 - 2; if (i % 2 === 0) PP.rect(cx, cy, 3, 3, s.sunk ? '#2a2a2a' : '#5a6678'); } }
function marks(b, x0, y0, cs, own) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = b.c[y][x], X = x0 + x * cs, Y = y0 + y * cs;
    if (c.ping && !c.shot) { const p = Math.floor(clock * 4) % 2; PP.rect(X + 2, Y + 2, cs - 5, cs - 5, p ? 'rgba(255,210,63,.6)' : 'rgba(255,210,63,.3)'); }
    if (!c.shot) continue;
    if (c.ship < 0) { PP.rect(X + cs / 2 - 2, Y + cs / 2 - 2, 3, 3, '#e8f4ff'); PP.rect(X + cs / 2 - 1, Y + cs / 2 - 1, 1, 1, '#5a9ae0'); }
    else { const f = Math.floor(clock * 8 + x + y) % 3; PP.rect(X + 2, Y + 2, cs - 5, cs - 5, b.ships[c.ship].sunk ? '#6a2a1a' : '#e03a1a'); PP.rect(X + cs / 2 - 2, Y + 2 - f, 3, 4, '#ffd23f'); PP.rect(X + cs / 2 - 1, Y + 1 - f, 1, 2, '#fff'); } }
}
function fxDraw() { fx.forEach(f => { if (f.k === 'splash' && f.t < .5) { g.strokeStyle = 'rgba(232,244,255,' + (1 - f.t * 2) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(f.x, f.y, 2 + f.t * 14, 0, 7); g.stroke(); }
  if (f.k === 'radar' && f.t < .8) { g.strokeStyle = 'rgba(120,255,140,' + (1 - f.t / .8) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, f.t * 40, 0, 7); g.stroke(); } }); }
function bg() { g.fillStyle = '#1a3a6a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 18; i++) { const x = (i * 71 + clock * 8) % (W + 20) - 10, y = (i * 47) % H; PP.rect(x, y, 6, 1, '#24487a'); } }
function render() {
  bg();
  if (state === 'menu') return menu();
  if (state === 'place') {
    PP.text('PLACE YOUR FLEET', W / 2, 6, { a: 'c', s: 2, c: '#ffd23f', sh: K });
    sea(PL.x, PL.y, PL.cs); me.ships.forEach(s => shipDraw(me, s, PL.x, PL.y, PL.cs, true));
    if (pv && placeI < SHIPS.length) { const ok = canPlace(me, SHIPS[placeI].l, pv.x, pv.y, horiz); for (let i = 0; i < SHIPS[placeI].l; i++) PP.rect(PL.x + (pv.x + (horiz ? i : 0)) * PL.cs + 1, PL.y + (pv.y + (horiz ? 0 : i)) * PL.cs + 1, PL.cs - 3, PL.cs - 3, ok ? 'rgba(255,255,255,.5)' : 'rgba(255,80,80,.5)'); }
    SHIPS.forEach((s, i) => { const y = 40 + i * 14; PP.text(s.n, 8, y, { c: i < placeI ? '#5a7a9a' : i === placeI ? '#ffd23f' : '#c8d8f0' }); for (let k = 0; k < s.l; k++) PP.rect(8 + k * 6, y + 8, 5, 3, i < placeI ? '#3a5a7a' : '#8a96a8'); });
    if (placeI < SHIPS.length) { if (PP.button(horiz ? 'TURN: ACROSS' : 'TURN: DOWN', 222, 40, 92, 18)) horiz = !horiz; PP.text('TAP THE SEA TO', 268, 66, { a: 'c', c: '#c8d8f0' }); PP.text('PLACE ' + SHIPS[placeI].n, 268, 76, { a: 'c', c: '#ffd23f' }); }
    if (PP.button('RANDOM', 222, 100, 92, 18)) { randomFleet(me); placeI = SHIPS.length; PP.sfx('click'); }
    if (PP.button('CLEAR', 222, 122, 92, 18)) { me = board(); placeI = 0; }
    if (PP.button('BATTLE!', 222, 160, 92, 24, { fill: '#5ad87a', disabled: placeI < SHIPS.length }) && placeI >= SHIPS.length) { state = 'play'; turn = 'me'; msg = 'YOUR TURN - FIRE!'; msgT = 2; PP.sfx('power'); }
    return;
  }
  PP.text('YOUR FLEET', MY.x + 55, 33, { a: 'c', c: '#c8d8f0' }); PP.text('ENEMY WATERS', EN.x + 70, 20, { a: 'c', c: '#ffd23f' });
  sea(MY.x, MY.y, MY.cs); me.ships.forEach(s => shipDraw(me, s, MY.x, MY.y, MY.cs, true)); marks(me, MY.x, MY.y, MY.cs, true);
  sea(EN.x, EN.y, EN.cs); foe.ships.forEach(s => shipDraw(foe, s, EN.x, EN.y, EN.cs, state === 'over')); marks(foe, EN.x, EN.y, EN.cs, false);
  if (turn === 'me' && state === 'play') { const p = PP.ptr, x = Math.floor((p.x - EN.x) / EN.cs), y = Math.floor((p.y - EN.y) / EN.cs); if (x >= 0 && y >= 0 && x < N && y < N) { g.strokeStyle = mode ? '#5af07a' : '#ffd23f'; g.lineWidth = 1; const r = mode === 'radar' || mode === 'barrage' ? 1 : 0; g.strokeRect(EN.x + (x - r) * EN.cs + .5, EN.y + (y - r) * EN.cs + .5, EN.cs * (1 + 2 * r) - 1, EN.cs * (1 + 2 * r) - 1); } }
  fxDraw(); PP.drawParts();
  // fleet status
  PP.text(LV[S.lv], 8, 6, { c: '#ff9a7a' }); PP.text('ENEMY SHIPS LEFT ' + foe.ships.filter(s => !s.sunk).length, 8, 16, { c: '#c8d8f0' });
  me.ships.forEach((s, i) => { for (let k = 0; k < SHIPS[s.si].l; k++) PP.rect(8 + k * 5, 170 + i * 5, 4, 3, s.sunk ? '#6a2a1a' : '#8a96a8'); });
  foe.ships.forEach((s, i) => { for (let k = 0; k < SHIPS[s.si].l; k++) PP.rect(60 + k * 5, 170 + i * 5, 4, 3, s.sunk ? '#6a2a1a' : '#e8c060'); });
  if (state === 'play') {
    if (PP.button('RADAR', 168, 176, 64, 18, { fill: mode === 'radar' ? '#5af07a' : '#ffd23f', disabled: !foe.pw.radar || turn !== 'me' }) && foe.pw.radar && turn === 'me') mode = mode === 'radar' ? null : 'radar';
    if (PP.button('BARRAGE', 240, 176, 72, 18, { fill: mode === 'barrage' ? '#5af07a' : '#ff8a5a', disabled: !foe.pw.barrage || turn !== 'me' }) && foe.pw.barrage && turn === 'me') mode = mode === 'barrage' ? null : 'barrage';
    PP.text(turn === 'me' ? (mode === 'radar' ? 'TAP TO SCAN 3X3' : mode === 'barrage' ? 'TAP TO FIRE 5 SHOTS' : 'YOUR TURN') : 'ENEMY TURN...', MY.x + 55, 159, { a: 'c', c: turn === 'me' ? '#5af07a' : '#ff9a7a' });
  }
  if (msgT > 0) { const w = PP.tw(msg) + 12; PP.box(160 - w / 2, 2, w, 13, 'rgba(10,20,40,.95)', '#ffd23f'); PP.text(msg, 160, 5, { a: 'c', c: '#fff' }); }
  if (state === 'over') { PP.box(60, 70, 200, 66, 'rgba(10,20,40,.95)', over === 1 ? '#5af07a' : '#ff6a5a'); PP.text(over === 1 ? 'VICTORY!' : 'FLEET LOST', 160, 80, { a: 'c', s: 2, c: over === 1 ? '#5af07a' : '#ff6a5a', sh: K });
    PP.text('WINS VS ' + LV[S.lv] + ': ' + S.w[S.lv] + '/' + S.p[S.lv], 160, 100, { a: 'c', c: '#c8d8f0' });
    if (PP.button('AGAIN', 76, 112, 80, 18, { fill: '#5ad87a' })) newGame(); if (PP.button('MENU', 164, 112, 80, 18)) state = 'menu'; }
}
function menu() {
  PP.text('FLEET STRIKE', W / 2, 16, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  // a little ship
  const bx = 120, by = 60 + Math.sin(clock * 2) * 2; PP.rect(bx, by + 8, 80, 8, '#8a96a8'); PP.rect(bx + 4, by + 16, 72, 3, '#5a6678'); PP.rect(bx + 24, by, 30, 8, '#b8c4d4'); PP.rect(bx + 34, by - 8, 6, 8, '#5a6678'); PP.rect(bx + 8, by + 4, 12, 4, '#5a6678'); PP.rect(bx + 60, by + 4, 12, 4, '#5a6678'); PP.rect(bx + 20, by + 6, 2, 2, K);
  for (let x = 0; x < W; x += 8) PP.rect(x, 82 + Math.round(Math.sin(clock * 3 + x * .1) * 1.5), 6, 2, '#5a9ae0');
  PP.text('CHOOSE YOUR RIVAL', W / 2, 96, { a: 'c', c: '#c8d8f0' });
  LV.forEach((l, i) => { if (PP.button(l, 22 + i * 96, 108, 88, 20, { fill: S.lv === i ? '#ffd23f' : '#5a7aa8' })) { S.lv = i; save(); PP.sfx('click'); } PP.text('WINS ' + S.w[i] + '/' + S.p[i], 66 + i * 96, 132, { a: 'c', c: '#a8b8d8' }); });
  if (PP.button('START', 120, 150, 80, 24, { fill: '#5ad87a' }) || PP.hit('Enter', 'Space')) newGame();
  PP.text('SINK ALL FIVE ENEMY SHIPS FIRST', W / 2, 184, { a: 'c', c: '#a8b8d8' });
}
PP.loop(update, render);

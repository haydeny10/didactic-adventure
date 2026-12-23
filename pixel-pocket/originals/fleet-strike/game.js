/* Fleet Strike - an original Pixel Pocket naval strategy game */
const W = 320, H = 200, N = 10;
const g = ART.start(W, H, '#2a6ac8'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
function sea(x0, y0, cs, w) { const z = cs * N; g.drawImage(art('sea' + cs, z * 3 + 24, z * 3 + 27, c => { const w9 = z * 3; Q(c, 6, 9, w9 + 18, w9 + 18, 'rgba(10,20,70,.4)'); Q(c, 0, 0, w9 + 24, w9 + 24, K); Q(c, 3, 3, w9 + 18, w9 + 18, '#c8d4f0'); Q(c, 3, 3, w9 + 18, 3, '#ffffff'); Q(c, 9, 9, w9 + 6, w9 + 6, K); ART.sky(c, 12, 12, w9, w9, '#4ab8f0', '#2a6ad8', 10); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) Q(c, 12 + x * cs * 3, 12 + y * cs * 3, cs * 3, cs * 3, 'rgba(255,255,255,.08)'); for (let k = 1; k < N; k++) { Q(c, 12 + k * cs * 3, 12, 1, w9, 'rgba(255,255,255,.28)'); Q(c, 12, 12 + k * cs * 3, w9, 1, 'rgba(255,255,255,.28)'); } }), x0 - 4, y0 - 4, z + 8, z + 9); for (let k = 0; k < 16; k++) { const x = (k * 37 + clock * (3 + k % 3)) % (z - 8), y = (k * 23 + 5) % (z - 4), a = .5 + Math.sin(clock * 2 + k) * .4; PP.rect(x0 + x, y0 + y, 5, .8, 'rgba(255,255,255,' + a * .6 + ')'); PP.rect(x0 + x + 3, y0 + y + 1.4, 4, .8, 'rgba(255,255,255,' + a * .35 + ')'); } }
/* ships from above, painted 42 to a square, bow to the right */
const shipA = (si, bad) => { const l = SHIPS[si].l, w = l * 42; return art('sh' + si + (bad ? 1 : 0), w, 42, c => { const F = bad ? '#6a5a6a' : ['#a8b8d8', '#8ab0e0', '#9ac0c8', '#5a6a98', '#ffb06a'][si], l9 = ART.mix(F, '#ffffff', .45), d = ART.mix(F, '#201050', .35), hull = (o, q) => { const b = si === 3 ? 13 : 16, y = 21; c.fillStyle = q; c.beginPath(); c.moveTo(3 + o, y - b + 5 + o); c.lineTo(8 + o, y - b + o); c.lineTo(w - 30, y - b + o); c.quadraticCurveTo(w - 10, y - b + 2 + o, w - 2 - o * 1.4, y); c.quadraticCurveTo(w - 10, y + b - 2 - o, w - 30, y + b - o); c.lineTo(8 + o, y + b - o); c.lineTo(3 + o, y + b - 5 - o); c.closePath(); c.fill(); }; hull(0, K); hull(3, d); c.save(); c.translate(0, -1.5); hull(5, F); c.restore(); Q(c, 12, 10, w - 46, 2, l9);
    const gun = (x, a = 1) => { Q(c, x, 19 - 3, a * 16, 3, K); Q(c, x, 19 + 3, a * 16, 3, K); el(c, x, 21, 8, 8, K); el(c, x, 21, 6, 6, bad ? '#4a4050' : '#7a88b8'); el(c, x - 2, 19, 2, 2, '#ffffff'); }, tow = (x, w9) => { Q(c, x, 11, w9, 20, K); Q(c, x + 2, 13, w9 - 4, 16, bad ? '#584a58' : '#e8f0ff'); Q(c, x + 2, 13, w9 - 4, 4, bad ? '#8a7a88' : '#ffffff'); Q(c, x + w9 - 8, 15, 4, 12, bad ? '#2a2030' : '#4a9aff'); };
    if (si === 0) { gun(26, 1); gun(58, 1); tow(80, 34); el(c, 97, 21, 6, 6, K); el(c, 97, 21, 4, 4, '#ff5a5a'); gun(136, 1); gun(164, 1); } else if (si === 1) { gun(24, 1); tow(52, 34); gun(108, 1); Q(c, 94, 17, 6, 8, '#ffd23f'); } else if (si === 2) { el(c, 24, 21, 11, 11, K); el(c, 24, 21, 9, 9, '#ffe95a'); Q(c, 20, 16, 3, 10, K); Q(c, 26, 16, 3, 10, K); Q(c, 20, 20, 9, 3, K); tow(46, 24); gun(86, 1); } else if (si === 3) { el(c, 58, 21, 18, 9, K); el(c, 58, 21, 15, 6, bad ? '#584a58' : '#8a9ad0'); el(c, 52, 19, 5, 2, '#ffffff'); Q(c, 12, 5, 6, 32, K); Q(c, 14, 7, 2, 28, d); } else { tow(24, 18); gun(56, 1); } if (bad) { for (const x of [18, w * .5, w - 40]) { el(c, x, 16, 7, 5, '#2a1a2a'); el(c, x + 6, 26, 5, 4, '#2a1a2a'); } } }); };
function shipDraw(b, s, x0, y0, cs, show) { if (!show && !s.sunk) return; const [sx, sy] = s.cells[0], l = s.cells.length, cx = x0 + (sx + (s.h ? l / 2 : .5)) * cs, cy = y0 + (sy + (s.h ? .5 : l / 2)) * cs; if (!s.sunk) { const u = Math.sin(clock * 2 + s.si) * .3; g.save(); g.translate(cx, cy + 1.6); if (!s.h) g.rotate(Math.PI / 2); g.fillStyle = 'rgba(10,30,90,.35)'; g.beginPath(); g.ellipse(0, 0, l * cs * .47, cs * .42, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-l * cs * .5 - 2 + u, -cs * .2, 3, .9); g.fillRect(-l * cs * .5 - 2 - u, cs * .16, 3, .9); g.restore(); } ART.put(shipA(s.si, s.sunk), cx, cy, cs / 42, { rot: s.h ? 0 : Math.PI / 2, a: s.sunk ? .85 : 1 }); }
function marks(b, x0, y0, cs, own) {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = b.c[y][x], X = x0 + (x + .5) * cs, Y = y0 + (y + .5) * cs, z = cs / 14;
    if (c.ping && !c.shot) { const p = .5 + Math.sin(clock * 6) * .3; PP.rect(X - cs * .42, Y - cs * .42, cs * .84, cs * .84, 'rgba(255,230,90,' + p + ')'); ART.puff(X, Y, 2 * z, '#ffffff'); }
    if (!c.shot) continue;
    if (c.ship < 0) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .9; g.beginPath(); g.arc(X, Y, 4.4 * z + Math.sin(clock * 3 + x + y) * .5, 0, 7); g.stroke(); ART.puff(X, Y, 2.8 * z, '#2a5ab8'); ART.puff(X, Y - .3, 2.2 * z, '#ffffff'); }
    else if (b.ships[c.ship].sunk) { const u = (clock * .4 + (x * 3 + y) * .17) % 1; ART.puff(X + u * 3, Y - u * 9 * z, (1.6 + u * 3) * z, 'rgba(60,50,80,' + (.6 - u * .6) + ')'); ART.puff(X, Y, 2 * z, '#1a1a2a'); ART.puff(X, Y, 1.2 * z, '#ff7a3a'); }
    else { ART.puff(X, Y + 1.4 * z, 4 * z, 'rgba(30,16,40,.7)'); ART.flame(X, Y + 3.4 * z, .55 * z, clock * .7 + x + y); } }
}
function fxDraw() { fx.forEach(f => { if (f.k === 'splash' && f.t < .6) { const u = f.t / .6; g.globalAlpha = 1 - u; for (const r of [1, .6]) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(f.x, f.y, (2 + u * 11) * r, (1.4 + u * 8) * r, 0, 0, 7); g.stroke(); } for (let k = 0; k < 7; k++) { const a = -2.9 + k * .43; ART.puff(f.x + Math.cos(a) * u * 10, f.y + Math.sin(a) * u * 16 + u * u * 12, 1.8 * (1 - u) + .4, k % 2 ? '#ffffff' : '#a8e8ff'); } g.globalAlpha = 1; }
  if (f.k === 'boom' && f.t < .5) { const u = f.t * 2; ART.glow(f.x, f.y, 26 * (1 - u * .5), '#ffa03a', 1 - u); for (let k = 0; k < 7; k++) { const a = k * .9; ART.puff(f.x + Math.cos(a) * u * 9, f.y + Math.sin(a) * u * 9, (1 - u) * 4.6 + .5, k % 3 ? (k % 2 ? '#ff7a2a' : '#ffd23f') : '#ffffff'); } }
  if (f.k === 'radar' && f.t < .8) { const u = f.t / .8; g.globalAlpha = 1 - u; ART.puff(f.x, f.y, u * 40, 'rgba(90,255,140,.25)'); g.strokeStyle = '#8affa0'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, u * 40, 0, 7); g.stroke(); line(g, f.x, f.y, f.x + Math.cos(f.t * 9) * u * 40, f.y + Math.sin(f.t * 9) * u * 40, '#d0ffd8', 1.4); g.globalAlpha = 1; } }); }
function bg() { still('fb' + (state === 'menu' ? 1 : 0), c => { if (state === 'menu') { ART.sky(c, 0, 0, 960, 250, '#5ab8ff', '#ffe8c0', 14); el(c, 780, 110, 46, 46, '#fff4a8'); for (let x = 0; x < 960; x += 3) { const h = 210 + Math.sin(x * .012) * 14 + Math.max(0, Math.sin(x * .007 + 1)) * -34; Q(c, x, h, 3, 50, '#7ab8a8'); Q(c, x, h, 3, 4, '#b8e8c0'); } ART.sky(c, 0, 246, 960, 354, '#3aa0e8', '#1c4cb0', 12); Q(c, 0, 244, 960, 4, '#ffffff'); } else ART.sky(c, 0, 0, 960, 600, '#3f8ae0', '#24489a', 14); }); for (let i = 0; i < 26; i++) { const x = (i * 71 + clock * 8) % (W + 20) - 10, y = (state === 'menu' ? 90 : 0) + (i * 47) % (state === 'menu' ? 110 : H); PP.rect(x, y, 8, 1, 'rgba(255,255,255,.28)'); PP.rect(x + 4, y + 2, 7, 1, 'rgba(255,255,255,.16)'); } }
function render() {
  ART.pace(); bg();
  if (state === 'menu') return menu();
  if (state === 'place') {
    PP.text('PLACE YOUR FLEET', W / 2, 8, { a: 'c', s: 2, c: '#ffe95a', sh: K }); ART.panel(3, 34, 60, 76, '#24285c'); ART.panel(219, 34, 98, 88 + 22, '#24285c');
    sea(PL.x, PL.y, PL.cs); me.ships.forEach(s => shipDraw(me, s, PL.x, PL.y, PL.cs, true));
    if (pv && placeI < SHIPS.length) { const ok = canPlace(me, SHIPS[placeI].l, pv.x, pv.y, horiz); for (let i = 0; i < SHIPS[placeI].l; i++) PP.rect(PL.x + (pv.x + (horiz ? i : 0)) * PL.cs + 1, PL.y + (pv.y + (horiz ? 0 : i)) * PL.cs + 1, PL.cs - 3, PL.cs - 3, ok ? 'rgba(140,255,150,.55)' : 'rgba(255,80,80,.6)'); if (ok) { const l9 = SHIPS[placeI].l; ART.put(shipA(placeI, 0), PL.x + (pv.x + (horiz ? l9 / 2 : .5)) * PL.cs, PL.y + (pv.y + (horiz ? .5 : l9 / 2)) * PL.cs, PL.cs / 42, { rot: horiz ? 0 : Math.PI / 2, a: .75 }); } }
    SHIPS.forEach((s, i) => { const y = 40 + i * 14; PP.text(s.n.replace('PATROL BOAT', 'PATROL'), 6, y - 2, { c: i < placeI ? '#7a88c8' : i === placeI ? '#ffd23f' : '#ffffff' }); g.drawImage(shipA(i, 0), 6, y + 5, s.l * 7, 7); if (i < placeI) PP.rect(6, y + 5, s.l * 7, 7, 'rgba(36,40,92,.6)'); });
    if (placeI < SHIPS.length) { if (PP.button(horiz ? 'TURN: ACROSS' : 'TURN: DOWN', 222, 40, 92, 18)) horiz = !horiz; PP.text('TAP THE SEA TO', 268, 66, { a: 'c', c: '#c8d8f0' }); PP.text('PLACE ' + SHIPS[placeI].n, 268, 76, { a: 'c', c: '#ffd23f' }); }
    if (PP.button('RANDOM', 222, 100, 92, 18)) { randomFleet(me); placeI = SHIPS.length; PP.sfx('click'); }
    if (PP.button('CLEAR', 222, 122, 92, 18)) { me = board(); placeI = 0; }
    if (PP.button('BATTLE!', 222, 160, 92, 24, { fill: '#5ad87a', disabled: placeI < SHIPS.length }) && placeI >= SHIPS.length) { state = 'play'; turn = 'me'; msg = 'YOUR TURN - FIRE!'; msgT = 2; PP.sfx('power'); }
    return;
  }
  PP.text('YOUR FLEET', MY.x + 55, 31, { a: 'c', c: '#fff', sh: K }); PP.text('ENEMY WATERS', EN.x + 70, 17, { a: 'c', c: '#ffe95a', sh: K });
  sea(MY.x, MY.y, MY.cs); me.ships.forEach(s => shipDraw(me, s, MY.x, MY.y, MY.cs, true)); marks(me, MY.x, MY.y, MY.cs, true);
  sea(EN.x, EN.y, EN.cs); foe.ships.forEach(s => shipDraw(foe, s, EN.x, EN.y, EN.cs, state === 'over')); marks(foe, EN.x, EN.y, EN.cs, false);
  if (turn === 'me' && state === 'play') { const p = PP.ptr, x = Math.floor((p.x - EN.x) / EN.cs), y = Math.floor((p.y - EN.y) / EN.cs); if (x >= 0 && y >= 0 && x < N && y < N) { g.strokeStyle = mode ? '#5af07a' : '#ffd23f'; g.lineWidth = 1.8; const r = mode === 'radar' || mode === 'barrage' ? 1 : 0; g.strokeRect(EN.x + (x - r) * EN.cs + .5, EN.y + (y - r) * EN.cs + .5, EN.cs * (1 + 2 * r) - 1, EN.cs * (1 + 2 * r) - 1); } }
  fxDraw(); PP.drawParts();
  // fleet status
  ART.panel(3, 2, 122, 25, '#24285c'); PP.text(LV[S.lv], 8, 6, { c: '#ffb09a' }); PP.text('ENEMY SHIPS LEFT ' + foe.ships.filter(s => !s.sunk).length, 8, 16, { c: '#fff' }); ART.panel(3, 166, 122, 31, '#24285c');
  me.ships.forEach((s, i) => { for (let k = 0; k < SHIPS[s.si].l; k++) PP.rect(9 + k * 6, 169.6 + i * 5.2, 5, 3.6, s.sunk ? '#ff5a4a' : '#8ad4ff'); });
  foe.ships.forEach((s, i) => { for (let k = 0; k < SHIPS[s.si].l; k++) PP.rect(74 + k * 6, 169.6 + i * 5.2, 5, 3.6, s.sunk ? '#ff5a4a' : '#ffd23f'); });
  if (state === 'play') {
    if (PP.button('RADAR', 168, 176, 64, 18, { fill: mode === 'radar' ? '#5af07a' : '#ffd23f', disabled: !foe.pw.radar || turn !== 'me' }) && foe.pw.radar && turn === 'me') mode = mode === 'radar' ? null : 'radar';
    if (PP.button('BARRAGE', 240, 176, 72, 18, { fill: mode === 'barrage' ? '#5af07a' : '#ff8a5a', disabled: !foe.pw.barrage || turn !== 'me' }) && foe.pw.barrage && turn === 'me') mode = mode === 'barrage' ? null : 'barrage';
    PP.text(turn === 'me' ? (mode === 'radar' ? 'TAP TO SCAN 3X3' : mode === 'barrage' ? 'TAP TO FIRE 5 SHOTS' : 'YOUR TURN') : 'ENEMY TURN...', MY.x + 55, 158.6, { a: 'c', c: turn === 'me' ? '#a0ffb0' : '#ffc0a8', sh: K });
  }
  if (msgT > 0) { const w = PP.tw(msg) + 12; ART.panel(160 - w / 2, 2, w, 13, '#24285c', '#ffd23f'); PP.text(msg, 160, 5, { a: 'c', c: '#fff' }); }
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(60, 68, 200, 68, '#24285c'); PP.rect(61, 69, 198, 20, over === 1 ? '#8ae06a' : '#ffb0a0'); PP.text(over === 1 ? 'VICTORY!' : 'FLEET LOST', 160, 72, { a: 'c', s: 2, c: K });
    PP.text('WINS VS ' + LV[S.lv] + ': ' + S.w[S.lv] + '/' + S.p[S.lv], 160, 100, { a: 'c', c: '#c8d8f0' });
    if (PP.button('AGAIN', 76, 112, 80, 18, { fill: '#5ad87a' })) newGame(); if (PP.button('MENU', 164, 112, 80, 18)) state = 'menu'; }
}
const warA = () => art('war', 330, 138, c => { const L = (x, y, X, Y, w) => { line(c, x, y, X, Y, K, w + 6); line(c, x, y, X, Y, '#8a98c8', w); }; L(166, 60, 166, 8, 4); L(150, 24, 184, 24, 3); tri(c, [[168, 6], [196, 13], [168, 20]], '#ff5a5a'); L(62, 74, 24, 62, 6); L(250, 74, 292, 60, 6); L(96, 62, 62, 48, 6); for (const [x, y, w, h, q] of [[120, 48, 92, 46, '#e8f0ff'], [140, 30, 50, 24, '#ffffff'], [66, 64, 44, 30, '#a8b8e0'], [222, 64, 42, 30, '#a8b8e0'], [122, 26, 16, 34, '#ffb02a']]) { Q(c, x, y, w, h, K); Q(c, x + 3, y + 3, w - 6, h - 3, q); Q(c, x + 3, y + 3, w - 6, 5, '#ffffff'); } for (let k = 0; k < 5; k++) { Q(c, 128 + k * 16, 64, 11, 10, K); Q(c, 130 + k * 16, 66, 7, 6, '#7ff0ff'); } for (let k = 0; k < 3; k++) { Q(c, 146 + k * 14, 38, 9, 9, K); Q(c, 148 + k * 14, 40, 5, 5, '#7ff0ff'); } tri(c, [[4, 86], [326, 80], [292, 136], [28, 136]], K); tri(c, [[11, 90], [317, 85], [288, 132], [32, 132]], '#6a7ac0'); tri(c, [[11, 90], [317, 85], [312, 95], [15, 99]], '#c0ccf8'); tri(c, [[25, 118], [299, 116], [289, 132], [32, 132]], '#e8485a'); for (let k = 0; k < 9; k++) { el(c, 50 + k * 26, 107, 5, 5, K); el(c, 50 + k * 26, 107, 3, 3, '#ffe95a'); } });
function menu() {
  ART.title(['FLEET STRIKE'], 16, ['#ffe95a'], clock, 3);
  const by = 82 + Math.sin(clock * 2) * 1.6; for (const [x, k, o] of [[62, .55, 1], [262, .5, 2]]) ART.put(warA(), x, 72 + Math.sin(clock * 1.7 + o) * 1.2, k / 3, { rot: Math.sin(clock * 1.4 + o) * .03, flip: o === 2 }); ART.put(warA(), 160, by - 17, .3334, { rot: Math.sin(clock * 1.5) * .025 }); for (let k = 0; k < 9; k++) ART.puff(104 + k * 14 + Math.sin(clock * 3 + k) * 2, 85 + Math.sin(clock * 4 + k) * .8, 4, 'rgba(255,255,255,.85)'); for (let k = 0; k < 3; k++) { const u = (clock * .4 + k / 3) % 1; ART.puff(146 - u * 16, by - 36 - u * 12, 2 + u * 5, 'rgba(120,120,160,' + (.6 - u * .6) + ')'); }
  PP.text('CHOOSE YOUR RIVAL', W / 2, 97, { a: 'c', c: '#fff', sh: K });
  LV.forEach((l, i) => { if (PP.button(l, 22 + i * 96, 108, 88, 20, { fill: S.lv === i ? '#ffd23f' : '#a8d0ff' })) { S.lv = i; save(); PP.sfx('click'); } PP.text('WINS ' + S.w[i] + '/' + S.p[i], 66 + i * 96, 132, { a: 'c', c: '#e0ecff', sh: K }); });
  if (PP.button('START', 120, 150, 80, 24, { fill: '#5ad87a' }) || PP.hit('Enter', 'Space')) newGame();
  PP.text('SINK ALL FIVE ENEMY SHIPS FIRST', W / 2, 184, { a: 'c', c: '#ffe95a', sh: K });
}
PP.loop(update, render);

/* Carrom - an original Pixel Pocket version of the classic flicking board game */
const W = 320, H = 200;
const g = ART.start(W, H, '#5a3a6a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


const X0 = 76, Y0 = 16, SZ = 168, X1 = X0 + SZ, Y1 = Y0 + SZ, CX = X0 + SZ / 2, CY = Y0 + SZ / 2;
const RC = 4.5, RS = 6, PR = 7.5, MAXV = 560, FR = 150;
const POCKETS = [[X0 + 6, Y0 + 6], [X1 - 6, Y0 + 6], [X0 + 6, Y1 - 6], [X1 - 6, Y1 - 6]];
const BASE = [Y1 - 24, Y0 + 24], BMIN = X0 + 30, BMAX = X1 - 30;
let S = PP.load('carrom', { games: 0, wins: 0 }), hard = S.hard || 0;
let coins, striker, turn, state = 'menu', got, potted, aim = null, drag = null, wait = 0, msg = '', msgT = 0, queenBy = null, queenOwner = null, prevDown = false, shotPots = [], clock = 0, cpuPlan = null, shots = 0;
function newGame() {
  coins = [{ k: 'q', x: CX, y: CY }];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; coins.push({ k: i % 2 ? 'b' : 'w', x: CX + Math.cos(a) * 9.4, y: CY + Math.sin(a) * 9.4 }); }
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; coins.push({ k: [0, 1, 4, 5, 8, 9].includes(i) ? 'w' : 'b', x: CX + Math.cos(a) * 18.6, y: CY + Math.sin(a) * 18.6 }); }
  coins.forEach(c => { c.vx = 0; c.vy = 0; c.r = RC; c.m = 1; });
  got = [[], []]; queenOwner = null; queenBy = null; turn = 0; shots = 0; startTurn(); state = 'aim'; PP.sfx('click'); }
const mine = p => p === 0 ? 'w' : 'b';
function startTurn() { striker = { k: 's', x: CX, y: BASE[turn], vx: 0, vy: 0, r: RS, m: 2.2 }; aim = null; drag = null; shotPots = [];
  if (turn === 1) { state = 'cpu'; wait = .9; cpuPlan = null; } else state = 'aim'; fixStriker(); }
function overlaps(b, list) { return list.some(c => c !== b && Math.hypot(c.x - b.x, c.y - b.y) < c.r + b.r); }
function fixStriker() { if (!overlaps(striker, coins)) return; for (let d = 2; d < 120; d += 2) for (const sg of [1, -1]) { const x = striker.x + d * sg; if (x < BMIN || x > BMAX) continue; const t = { ...striker, x }; if (!overlaps(t, coins)) { striker.x = x; return; } } }
// ---------- physics ----------
function step(bodies, dt, onPot) {
  for (const b of bodies) { if (b.gone) continue; const sp = Math.hypot(b.vx, b.vy); if (sp > 0) { const ns = Math.max(0, sp - FR * dt); b.vx *= ns / sp; b.vy *= ns / sp; } b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < X0 + b.r) { b.x = X0 + b.r; b.vx = Math.abs(b.vx) * .78; } if (b.x > X1 - b.r) { b.x = X1 - b.r; b.vx = -Math.abs(b.vx) * .78; }
    if (b.y < Y0 + b.r) { b.y = Y0 + b.r; b.vy = Math.abs(b.vy) * .78; } if (b.y > Y1 - b.r) { b.y = Y1 - b.r; b.vy = -Math.abs(b.vy) * .78; }
    for (const p of POCKETS) if (Math.hypot(b.x - p[0], b.y - p[1]) < PR - b.r * .35) { b.gone = true; b.vx = b.vy = 0; if (onPot) onPot(b, p); break; } }
  for (let i = 0; i < bodies.length; i++) { const a = bodies[i]; if (a.gone) continue;
    for (let j = i + 1; j < bodies.length; j++) { const b = bodies[j]; if (b.gone) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), md = a.r + b.r;
      if (d < md && d > 0) { const nx = dx / d, ny = dy / d, ov = md - d, ta = a.m + b.m; a.x -= nx * ov * b.m / ta; a.y -= ny * ov * b.m / ta; b.x += nx * ov * a.m / ta; b.y += ny * ov * a.m / ta;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -(1 + .9) * rv / (1 / a.m + 1 / b.m); a.vx -= imp * nx / a.m; a.vy -= imp * ny / a.m; b.vx += imp * nx / b.m; b.vy += imp * ny / b.m; if (onPot && Math.abs(rv) > 40) PP.sfx('tick'); } } } } }
const moving = bodies => bodies.some(b => !b.gone && Math.hypot(b.vx, b.vy) > 3);
// ---------- turns ----------
function shoot(vx, vy) { striker.vx = vx; striker.vy = vy; state = 'roll'; shots++; PP.sfx('hit'); }
function settle() {
  const p = turn, own = shotPots.filter(c => c.k === mine(p)), opp = shotPots.filter(c => c.k === mine(1 - p)), q = shotPots.some(c => c.k === 'q'), foul = striker.gone;
  coins = coins.filter(c => !c.gone); let again = false; const notes = [];
  own.forEach(c => got[p].push(c)); opp.forEach(c => got[1 - p].push(c));
  if (q) { if (own.length) { queenOwner = p; notes.push('QUEEN COVERED!'); PP.sfx('win'); } else { queenBy = p; notes.push('COVER THE QUEEN'); } again = true; }
  else if (queenBy === p) { if (own.length) { queenOwner = p; queenBy = null; notes.push('QUEEN COVERED!'); PP.sfx('win'); } else { queenBy = null; coins.push(reset({ k: 'q' })); notes.push('QUEEN GOES BACK'); } }
  if (own.length) again = true;
  if (foul) { notes.push('FOUL - STRIKER POCKETED'); again = false; const back = got[p].pop(); if (back) coins.push(reset(back)); if (queenBy === p) { queenBy = null; coins.push(reset({ k: 'q' })); } PP.sfx('lose'); }
  // last coin before the queen is a foul
  const left = k => coins.filter(c => c.k === k).length;
  if (queenOwner == null && queenBy == null && left(mine(p)) === 0 && own.length) { const back = got[p].pop(); coins.push(reset(back)); notes.push('POCKET THE QUEEN FIRST'); again = false; }
  if (notes.length) { msg = notes[0]; msgT = 1.6; } else if (own.length) { msg = 'NICE SHOT'; msgT = 1; }
  if (own.length && !foul) PP.sfx('coin');
  if (left('w') === 0 && queenOwner != null) return end(0); if (left('b') === 0 && queenOwner != null) return end(1);
  if (!again) turn = 1 - turn; startTurn(); }
function reset(c) { const n = { k: c.k, x: CX, y: CY, vx: 0, vy: 0, r: RC, m: 1 }; for (let d = 0; d < 60 && overlaps(n, coins); d += 1) { const a = d * 2.4; n.x = CX + Math.cos(a) * d * .8; n.y = CY + Math.sin(a) * d * .8; } return n; }
function end(w) { state = 'over'; S.games++; if (w === 0) { S.wins++; PP.sfx('win'); PP.burst(160, 80, 40, ['#ffd23f', '#fff', '#e83a3a'], 120, 1, 100); } else PP.sfx('lose'); PP.save('carrom', S); }
// ---------- computer ----------
function simShot(sx, vx, vy, me) { const bs = coins.map(c => ({ ...c, gone: false })), st = { ...striker, x: sx, vx, vy, gone: false }; bs.push(st); const pots = [];
  for (let t = 0; t < 900 && (t < 2 || moving(bs)); t++) step(bs, 1 / 150, b => pots.push(b));
  let sc = 0; pots.forEach(b => { sc += b === st ? -14 : b.k === me ? 10 : b.k === 'q' ? 7 : -7; });
  if (pots.some(b => b.k === 'q') && !pots.some(b => b.k === me)) sc -= 2;
  return sc; }
function cpuThink(pl = 1, errA) { const cands = [], y = BASE[pl], me = mine(pl), fw = pl ? 1 : -1;
  coins.filter(c => c.k === me || (c.k === 'q' && queenOwner == null)).forEach(c => POCKETS.forEach(p => {
    const dx = p[0] - c.x, dy = p[1] - c.y, d = Math.hypot(dx, dy), gx = c.x - dx / d * (RC + RS), gy = c.y - dy / d * (RC + RS);
    for (let i = 0; i < 7; i++) { const sx = BMIN + (BMAX - BMIN) * i / 6; const t = { ...striker, x: sx, y }; if (overlaps(t, coins)) continue;
      const ax = gx - sx, ay = gy - y, al = Math.hypot(ax, ay); if (ay * fw < al * .1) continue;
      const cut = (ax * dx + ay * dy) / (al * d); if (cut < .25) continue;
      cands.push({ sx, ax: ax / al, ay: ay / al, cut, d: al + d }); } }));
  cands.sort((a, b) => (b.cut - b.d / 600) - (a.cut - a.d / 600));
  let best = null, bs = -1e9;
  for (const c of cands.slice(0, 26)) for (const pw of [.5, .72, .95]) { const v = MAXV * pw, s = simShot(c.sx, c.ax * v, c.ay * v, me) + c.cut; if (s > bs) { bs = s; best = { sx: c.sx, vx: c.ax * v, vy: c.ay * v }; } }
  if (!best || bs < 0) { for (let k = 0; k < 24; k++) { const sx = BMIN + Math.random() * (BMAX - BMIN); const t = { ...striker, x: sx, y }; if (overlaps(t, coins)) continue; const a = fw * Math.PI / 2 + (Math.random() - .5) * 1.8, v = MAXV * (.5 + Math.random() * .45); const s = simShot(sx, Math.cos(a) * v, Math.sin(a) * v, me); if (s > bs) { bs = s; best = { sx, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; } } }
  const err = errA != null ? errA : hard ? .012 : .045, a = Math.atan2(best.vy, best.vx) + (Math.random() - .5) * 2 * err, v = Math.hypot(best.vx, best.vy) * (1 + (Math.random() - .5) * (hard ? .05 : .15));
  return { sx: best.sx, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }
// ---------- update ----------
let botPlay = null;
const MUS_G = PP.genSong('carrom', true);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state === 'menu') return;
  if (state === 'over') { if (PP.ptr.hit || PP.hit('Enter', 'Space')) state = 'menu'; return; }
  if (state === 'roll') { const all = coins.concat([striker]); for (let i = 0; i < 4; i++) step(all, dt / 4, b => { b.gone = true; shotPots.push(b); if (b !== striker) PP.burst(b.x, b.y, 8, b.k === 'q' ? ['#e83a3a'] : b.k === 'w' ? ['#f4ecd8'] : ['#5a3a2a'], 30, .4, 0); PP.sfx(b === striker ? 'boom' : 'pop'); });
    if (!moving(all)) { wait += dt; if (wait > .3) { wait = 0; settle(); } } else wait = 0; return; }
  if (state === 'cpu' || (state === 'aim' && botPlay)) { wait -= dt; if (wait > 0) return;
    if (!cpuPlan) { cpuPlan = turn === 1 ? cpuThink() : botPlay(); cpuPlan.t = 0; }
    cpuPlan.t += dt; striker.x += Math.max(-150 * dt, Math.min(150 * dt, cpuPlan.sx - striker.x));
    aim = { vx: cpuPlan.vx, vy: cpuPlan.vy }; if (Math.abs(striker.x - cpuPlan.sx) < .5 && cpuPlan.t > .8) { striker.x = cpuPlan.sx; shoot(cpuPlan.vx, cpuPlan.vy); aim = null; cpuPlan = null; } return; }
  // player aiming
  const p = PP.ptr, down = p.down;
  if (down && !prevDown) { if (Math.hypot(p.x - striker.x, p.y - striker.y) < 12) drag = 'aim'; else if (Math.abs(p.y - striker.y) < 16 && p.x > X0 && p.x < X1) drag = 'move'; else drag = null; }
  if (down && drag === 'move') { striker.x = Math.max(BMIN, Math.min(BMAX, p.x)); aim = null; }
  if (down && drag === 'aim') { const dx = striker.x - p.x, dy = striker.y - p.y, l = Math.hypot(dx, dy); aim = l > 4 && dy < -l * .05 ? { vx: dx / l * MAXV * Math.min(1, l / 56), vy: dy / l * MAXV * Math.min(1, l / 56) } : null; }
  if (!down && prevDown) { if (drag === 'aim' && aim && !overlaps(striker, coins)) shoot(aim.vx, aim.vy); else if (drag === 'aim' && aim) { msg = 'MOVE THE STRIKER OFF THE COINS'; msgT = 1.3; } aim = null; drag = null; }
  if (PP.down('ArrowLeft')) striker.x = Math.max(BMIN, striker.x - 60 * dt); if (PP.down('ArrowRight')) striker.x = Math.min(BMAX, striker.x + 60 * dt);
  prevDown = down; }
// ---------- drawing ----------
const COIN = { w: ['#fff4dc', '#e0c090', '#c89a5a'], b: ['#6a4a5a', '#4a2e40', '#a07a88'], q: ['#ff5a6a', '#c82a4a', '#ffc0c0'], s: ['#f0f4ff', '#a8b4e0', '#4a8aff'] };
const coinA = k => art('cc' + k, 72, 72, c => { const [f, d, r] = COIN[k]; el(c, 36, 37, 34, 34, K); el(c, 36, 37, 30, 30, d); el(c, 36, 35, 30, 29, f); el(c, 36, 35, 22, 21, d); el(c, 36, 35, 19, 18, f); if (k === 's') { el(c, 36, 35, 15, 14, r); el(c, 36, 35, 10, 9, f); tri(c, [...Array(10)].map((_, i) => { const a = -1.57 + i * .628, q = i % 2 ? 4 : 9; return [36 + Math.cos(a) * q, 35 + Math.sin(a) * q]; }), '#ffc92a'); } else { for (let i = 0; i < 6; i++) el(c, 36 + Math.cos(i * 1.047) * 11, 35 + Math.sin(i * 1.047) * 10, 3, 3, r); el(c, 36, 35, 4, 4, r); } el(c, 24, 18, 9, 5, 'rgba(255,255,255,.75)'); });
function coin(c, x, y) { ART.shade(x + .8, y + 1.8, c.r, c.r * .95, .32); ART.put(coinA(c.k), x, y, c.r / 33); }
function board() { still('cm', c => { ART.sky(c, 0, 0, 960, 600, '#7a4ab8', '#4a2e88', 12); for (let y = 0; y < 640; y += 60) for (let x = (y / 60 % 2) * 40; x < 980; x += 80) { tri(c, [[x - 14, y], [x, y - 18], [x + 14, y], [x, y + 18]], 'rgba(255,200,120,.16)'); el(c, x, y, 4, 4, 'rgba(255,220,140,.4)'); }
    const x0 = X0 * 3, y0 = Y0 * 3, z = SZ * 3, cx = CX * 3, cy = CY * 3; Q(c, x0 - 30, y0 - 24, z + 60, z + 60, 'rgba(20,8,50,.4)'); Q(c, x0 - 32, y0 - 32, z + 64, z + 64, K); Q(c, x0 - 29, y0 - 29, z + 58, z + 58, '#b8683a'); Q(c, x0 - 29, y0 - 29, z + 58, 6, '#ffb880'); Q(c, x0 - 29, y0 - 29, 6, z + 58, '#e09058'); Q(c, x0 - 29, y0 + z + 20, z + 58, 9, '#7a3e28'); for (let k = 0; k < 26; k++) { Q(c, x0 - 20 + (k * 97) % (z + 20), y0 - 18 + (k % 3) * 4, 30, 2, '#8a4e30'); Q(c, x0 - 20 + (k * 71) % (z + 20), y0 + z + 8 + (k % 3) * 4, 30, 2, '#8a4e30'); } Q(c, x0 - 9, y0 - 9, z + 18, z + 18, K); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = cx + a * (z / 2 + 18), Y = cy + b * (z / 2 + 18); el(c, X, Y, 9, 9, K); el(c, X, Y, 7, 7, '#ffd23f'); el(c, X - 2, Y - 2, 2, 2, '#ffffff'); }
    ART.sky(c, x0, y0, z, z, '#ffe0a8', '#f0c078', 10); for (let k = 0; k < 60; k++) Q(c, x0 + (k * 137) % (z - 70), y0 + (k * 89) % z, 40 + (k * 13) % 40, 2, 'rgba(180,110,50,.22)'); Q(c, x0, y0, z, 9, 'rgba(90,40,30,.25)');
    c.lineWidth = 4; const R9 = '#a83a3a'; for (let s = 0; s < 4; s++) { c.save(); c.translate(cx, cy); c.rotate(s * Math.PI / 2); const o = z / 2 - 72; c.strokeStyle = '#7a3a2a'; c.strokeRect(-z / 2 + 90, o - 14, z - 180, 28); line(c, -z / 2 + 90, o - 8, z / 2 - 90, o - 8, '#7a3a2a', 2); for (const ex of [-z / 2 + 90, z / 2 - 90]) { el(c, ex, o, 16, 16, K); el(c, ex, o, 13, 13, '#ff5a4a'); el(c, ex - 3, o - 4, 5, 3, '#ffb0a0'); el(c, ex, o, 4, 4, '#ffe0a8'); } line(c, z / 2 - 52, z / 2 - 52, z / 2 - 138, z / 2 - 138, '#7a3a2a', 4); c.beginPath(); c.strokeStyle = '#7a3a2a'; c.arc(z / 2 - 146, z / 2 - 146, 14, -2.2, 3.7); c.stroke(); c.restore(); }
    el(c, cx, cy, 75, 75, '#7a3a2a'); el(c, cx, cy, 71, 71, '#ffd898'); el(c, cx, cy, 66, 66, '#7a3a2a'); el(c, cx, cy, 63, 63, '#ffe8c0'); const st = (n, a9, r1, r2, q) => tri(c, [...Array(n * 2)].map((_, i) => { const a = i / n * Math.PI + a9, r = i % 2 ? r2 : r1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), q); st(8, .39, 62, 24, '#ffb02a'); st(8, 0, 58, 22, '#e8483a'); el(c, cx, cy, 20, 20, '#7a3a2a'); el(c, cx, cy, 17, 17, '#ffe8c0');
    for (const p of POCKETS) { const X = p[0] * 3, Y = p[1] * 3, r = PR * 3; el(c, X, Y, r + 8, r + 8, K); el(c, X, Y, r + 5, r + 5, '#c87a48'); el(c, X, Y - 1, r + 4, r + 2, '#ffb880'); el(c, X, Y, r, r, '#1a1030'); el(c, X, Y + 5, r - 5, r - 7, '#3a2458'); } }); }
function side(p) { const x = p ? 260 : 4, w = 56, c = p ? '#ffb86a' : '#9fe0ff', act = turn === p && state !== 'over';
  ART.panel(x, 16, w, 168, act ? '#3a3a90' : '#24285c', act ? '#ffd23f' : K);
  PP.text(p ? 'CPU' : 'YOU', x + w / 2, 22, { a: 'c', c }); ART.puff(x + w / 2, 38, 8, K); ART.puff(x + w / 2, 38, 7, '#8a94e0'); PP.rect(x + 3, 57, w - 6, 28, K); PP.rect(x + 4, 58, w - 8, 26, '#ffdca0'); PP.rect(x + 4, 58, w - 8, 2, '#d8a060'); coin({ k: mine(p), r: 4.5 }, x + w / 2, 38);
  const left = coins ? coins.filter(c2 => c2.k === mine(p)).length : 9; PP.text(left + ' LEFT', x + w / 2, 48, { a: 'c', c: '#fff' });
  PP.text('POCKETED', x + w / 2, 87, { a: 'c', c: '#c8a878' }); if (got) got[p].forEach((c2, i) => coin({ k: c2.k, r: 3.5 }, x + 10 + (i % 5) * 9, 64 + Math.floor(i / 5) * 9));
  if (queenOwner === p) { coin({ k: 'q', r: 4 }, x + w / 2, 104); PP.text('QUEEN', x + w / 2, 112, { a: 'c', c: '#ff8a8a' }); }
  else if (queenBy === p) PP.text('COVER IT', x + w / 2, 104, { a: 'c', c: '#ff8a8a' });
  if (act && state !== 'menu') PP.text(p ? 'THINKING' : 'YOUR SHOT', x + w / 2, 170, { a: 'c', c: '#ffd23f' }); }
function render() {
  board(); side(0); side(1);
  if (state === 'menu') return menu();
  coins.forEach(c => !c.gone && coin(c, c.x, c.y));
  if (!striker.gone && state !== 'over') { const bad = state === 'aim' && overlaps(striker, coins); coin(striker, striker.x, striker.y); if (bad) { g.strokeStyle = '#ff3a3a'; g.lineWidth = 1.6; g.beginPath(); g.arc(striker.x, striker.y, RS + 2, 0, 7); g.stroke(); } }
  if (aim && (state === 'aim' || state === 'cpu')) { const sp = Math.hypot(aim.vx, aim.vy), ux = aim.vx / sp, uy = aim.vy / sp, L = 20 + sp / MAXV * 90;
    for (let d = RS + 4; d < L; d += 5) { const e = d + (clock * 14) % 5, X = striker.x + ux * e, Y = striker.y + uy * e, r = 1.9 - d / L * .8; ART.puff(X, Y, r + .7, K); ART.puff(X, Y, r, '#ffffff'); } { const X = striker.x + ux * (L + 5), Y = striker.y + uy * (L + 5); for (const [q, z] of [[K, 1], ['#ffe95a', .62]]) { g.fillStyle = q; g.beginPath(); g.moveTo(X + ux * (1 + 8 * z), Y + uy * (1 + 8 * z)); g.lineTo(X - uy * 7 * z - ux * 2 * z, Y + ux * 7 * z - uy * 2 * z); g.lineTo(X + uy * 7 * z - ux * 2 * z, Y - ux * 7 * z - uy * 2 * z); g.fill(); } }
    if (state === 'aim') { ART.bar(X0, Y1 + 5, SZ, 6, sp / MAXV, sp > MAXV * .8 ? '#ff6a3a' : '#5ad87a'); } }
  if (state === 'aim' && !aim && shots < 2 && msgT <= 0) { PP.text('DRAG ALONG THE LINE TO MOVE', CX, Y1 - 12, { a: 'c', c: '#7a3a20' }); }
  if (state === 'aim' && !aim && shots < 2 && msgT <= 0) PP.text('PULL BACK FROM THE STRIKER', CX, Y1 - 46, { a: 'c', c: '#7a3a20' });
  if (msgT > 0) { const w = PP.tw(msg) + 14; ART.panel(CX - w / 2, CY + 32, w, 14, '#24285c', '#ffd23f'); PP.text(msg, CX, CY + 36, { a: 'c', c: '#ffe95a' }); }
  PP.drawParts();
  if (state === 'over') { const won = !coins.some(c => c.k === 'w'); PP.rect(0, 0, W, H, 'rgba(40,20,90,.45)'); ART.panel(60, 48, 200, 90, '#24285c'); PP.rect(61, 49, 198, 30, won ? '#8ae06a' : '#ffb0a0');
    PP.text(won ? 'YOU WIN!' : 'CPU WINS', W / 2, 54, { a: 'c', s: 3, c: K }); PP.text('WINS ' + S.wins + ' OF ' + S.games, W / 2, 96, { a: 'c', c: '#fff' }); PP.text('TAP TO CONTINUE', W / 2, 120, { a: 'c', c: '#c8a878' }); }
}
function menu() {
  PP.rect(X0, Y0, SZ, SZ, 'rgba(50,24,90,.4)'); ART.title(['CARROM'], 28, ['#ffe95a'], clock, 3); ART.panel(X0 + 1, 56, SZ - 2, 25, '#24285c');
  PP.text('POCKET YOUR WHITE COINS', CX, 60, { a: 'c', c: '#fff' }); PP.text('THEN THE QUEEN AND COVER IT', CX, 70, { a: 'c', c: '#fff' });
  if (PP.button(hard ? 'CPU  HARD' : 'CPU  EASY', CX - 44, 90, 88, 20, { fill: hard ? '#ff9a7a' : '#8ad4ff' })) { hard = 1 - hard; S.hard = hard; PP.save('carrom', S); }
  if (PP.button('PLAY', CX - 36, 118, 72, 22, { fill: '#5ad87a' }) || PP.hit('Enter')) newGame();
  PP.text('WINS ' + S.wins + ' OF ' + S.games, CX, 150, { a: 'c', c: '#ffffff', sh: K });
}
coins = null;
PP.loop(update, render);

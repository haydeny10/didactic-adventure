/* Carrom - an original Pixel Pocket version of the classic flicking board game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2418');
const g = PP.x, K = '#1a0e08';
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
function coin(c, x, y) { const r = c.r; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 1, y + 1.5, r, 0, 7); g.fill();
  const col = { w: ['#f4ecd8', '#c8b898', '#fff'], b: ['#4a2e22', '#2a1810', '#7a5040'], q: ['#e83a3a', '#9a1a1a', '#ff8a8a'], s: ['#e8e0f0', '#8a80a8', '#fff'] }[c.k];
  g.fillStyle = col[1]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = col[0]; g.beginPath(); g.arc(x - .3, y - .3, r - 1, 0, 7); g.fill();
  g.strokeStyle = col[1]; g.lineWidth = 1; g.beginPath(); g.arc(x - .3, y - .3, r * .55, 0, 7); g.stroke(); g.fillStyle = col[2]; g.fillRect(Math.round(x - r * .5), Math.round(y - r * .6), 2, 1);
  if (c.k === 's') { g.strokeStyle = '#3f7ad9'; g.beginPath(); g.arc(x, y, r - 2.2, 0, 7); g.stroke(); } }
function board() {
  PP.rect(X0 - 10, Y0 - 10, SZ + 20, SZ + 20, '#5a3020'); PP.rect(X0 - 9, Y0 - 9, SZ + 18, 1, '#7a4a30'); PP.rect(X0 - 4, Y0 - 4, SZ + 8, SZ + 8, '#2a160c');
  PP.rect(X0, Y0, SZ, SZ, '#e8c890'); for (let i = 0; i < SZ; i += 6) PP.rect(X0, Y0 + i, SZ, 1, i % 12 ? '#e2c088' : '#ecd09a');
  g.strokeStyle = '#7a3a20'; g.lineWidth = 1;
  // baselines on all four sides
  for (let s = 0; s < 4; s++) { g.save(); g.translate(CX, CY); g.rotate(s * Math.PI / 2); const o = SZ / 2 - 24;
    g.strokeRect(-SZ / 2 + 30 - .5, o - 4.5, SZ - 60, 9); g.strokeRect(-SZ / 2 + 30 - .5, o - 4.5, SZ - 60, 1);
    for (const ex of [-SZ / 2 + 30, SZ / 2 - 30]) { g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(ex, o, 4.5, 0, 7); g.fill(); g.strokeStyle = '#7a3a20'; g.stroke(); }
    g.beginPath(); g.moveTo(SZ / 2 - 16, SZ / 2 - 16); g.lineTo(SZ / 2 - 44, SZ / 2 - 44); g.stroke(); g.restore(); }
  g.strokeStyle = '#7a3a20'; g.beginPath(); g.arc(CX, CY, 24, 0, 7); g.stroke(); g.beginPath(); g.arc(CX, CY, 22, 0, 7); g.stroke();
  g.fillStyle = '#c83a2a'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 6 : 15; g.lineTo(CX + Math.cos(a) * r, CY + Math.sin(a) * r); } g.fill();
  g.fillStyle = '#e8c890'; g.beginPath(); g.arc(CX, CY, 5, 0, 7); g.fill(); g.strokeStyle = '#7a3a20'; g.stroke();
  for (const p of POCKETS) { g.fillStyle = '#7a4a30'; g.beginPath(); g.arc(p[0], p[1], PR + 1.5, 0, 7); g.fill(); g.fillStyle = '#100804'; g.beginPath(); g.arc(p[0], p[1], PR, 0, 7); g.fill(); } }
function side(p) { const x = p ? 260 : 4, w = 56, c = p ? '#ffb86a' : '#9fe0ff', act = turn === p && state !== 'over';
  PP.box(x, 16, w, 168, act ? '#4a2e1e' : '#2a1810', act ? '#ffd23f' : '#1a0e08');
  PP.text(p ? 'CPU' : 'YOU', x + w / 2, 22, { a: 'c', c }); g.fillStyle = '#e8c890'; g.beginPath(); g.arc(x + w / 2, 38, 7, 0, 7); g.fill(); PP.rect(x + 4, 58, w - 8, 26, '#e8c890'); PP.rect(x + 4, 58, w - 8, 1, '#c8a070'); coin({ k: mine(p), r: 4.5 }, x + w / 2, 38);
  const left = coins ? coins.filter(c2 => c2.k === mine(p)).length : 9; PP.text(left + ' LEFT', x + w / 2, 48, { a: 'c', c: '#fff' });
  PP.text('POCKETED', x + w / 2, 87, { a: 'c', c: '#c8a878' }); if (got) got[p].forEach((c2, i) => coin({ k: c2.k, r: 3.5 }, x + 10 + (i % 5) * 9, 64 + Math.floor(i / 5) * 9));
  if (queenOwner === p) { coin({ k: 'q', r: 4 }, x + w / 2, 104); PP.text('QUEEN', x + w / 2, 112, { a: 'c', c: '#ff8a8a' }); }
  else if (queenBy === p) PP.text('COVER IT', x + w / 2, 104, { a: 'c', c: '#ff8a8a' });
  if (act && state !== 'menu') PP.text(p ? 'THINKING' : 'YOUR SHOT', x + w / 2, 170, { a: 'c', c: '#ffd23f' }); }
function render() {
  board(); side(0); side(1);
  if (state === 'menu') return menu();
  coins.forEach(c => !c.gone && coin(c, c.x, c.y));
  if (!striker.gone && state !== 'over') { const bad = state === 'aim' && overlaps(striker, coins); coin(striker, striker.x, striker.y); if (bad) { g.strokeStyle = '#ff3a3a'; g.beginPath(); g.arc(striker.x, striker.y, RS + 2, 0, 7); g.stroke(); } }
  if (aim && (state === 'aim' || state === 'cpu')) { const sp = Math.hypot(aim.vx, aim.vy), ux = aim.vx / sp, uy = aim.vy / sp, L = 20 + sp / MAXV * 90;
    for (let d = RS + 4; d < L; d += 5) PP.rect(Math.round(striker.x + ux * d) - 1, Math.round(striker.y + uy * d) - 1, 2, 2, d % 10 < 5 ? '#fff' : '#3f7ad9');
    if (state === 'aim') { PP.rect(X0, Y1 + 6, SZ * sp / MAXV, 3, sp > MAXV * .8 ? '#ff6a3a' : '#5ad87a'); } }
  if (state === 'aim' && !aim && shots < 2 && msgT <= 0) { PP.text('DRAG ALONG THE LINE TO MOVE', CX, Y1 - 12, { a: 'c', c: '#7a3a20' }); }
  if (state === 'aim' && !aim && shots < 2 && msgT <= 0) PP.text('PULL BACK FROM THE STRIKER', CX, Y1 - 46, { a: 'c', c: '#7a3a20' });
  if (msgT > 0) PP.text(msg, CX, CY + 36, { a: 'c', c: '#fff', sh: K });
  PP.drawParts();
  if (state === 'over') { const won = !coins.some(c => c.k === 'w'); g.fillStyle = 'rgba(26,14,8,.7)'; g.fillRect(0, 0, W, H);
    PP.text(won ? 'YOU WIN!' : 'CPU WINS', W / 2, 60, { a: 'c', s: 3, c: won ? '#ffd23f' : '#ffb86a', sh: K }); PP.text('WINS ' + S.wins + ' OF ' + S.games, W / 2, 96, { a: 'c', c: '#fff' }); PP.text('TAP TO CONTINUE', W / 2, 120, { a: 'c', c: '#c8a878' }); }
}
function menu() {
  g.fillStyle = 'rgba(26,14,8,.55)'; g.fillRect(X0, Y0, SZ, SZ);
  PP.text('CARROM', CX, 30, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  PP.text('POCKET YOUR WHITE COINS', CX, 60, { a: 'c', c: '#fff' }); PP.text('THEN THE QUEEN AND COVER IT', CX, 70, { a: 'c', c: '#fff' });
  if (PP.button(hard ? 'CPU  HARD' : 'CPU  EASY', CX - 44, 90, 88, 20)) { hard = 1 - hard; S.hard = hard; PP.save('carrom', S); }
  if (PP.button('PLAY', CX - 36, 118, 72, 22, { fill: '#5ad87a' }) || PP.hit('Enter')) newGame();
  PP.text('WINS ' + S.wins + ' OF ' + S.games, CX, 152, { a: 'c', c: '#c8a878' });
}
coins = null;
PP.loop(update, render);

/* Neon Hockey - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#0a0a1a'); PP.wide = 'free';
const g = PP.x, K = '#05050c';
const TX0 = 12, TX1 = 308, TY0 = 22, TY1 = 192, GY0 = 82, GY1 = 132, CX = 160, CY = 107, PR = 5.5;
const CPUS = [{ n: 'ROBO ROOKIE', sp: 150, re: .35, err: 30, atk: .5 }, { n: 'ZIPPY ZED', sp: 210, re: .22, err: 18, atk: .7 }, { n: 'NEON NOVA', sp: 270, re: .14, err: 10, atk: .85 }, { n: 'THE WALL', sp: 340, re: .08, err: 5, atk: 1 }];
const COL = ['#3ae8ff', '#ff4ab8'], PW = { big: ['BIG', '#ffd23f'], multi: ['+1', '#8aff8a'], shield: ['WALL', '#aee0ff'], freeze: ['ICE', '#c8f0ff'] };
let S = PP.load('neon-hockey', { beat: 0, wins: 0, goals: 0 });
const save = () => PP.save('neon-hockey', S);
let state = 'menu', mode = 'cpu', arcade = false, cpuLevel = 0, pads = [], pucks = [], score = [0, 0], msg = '', msgT = 0, serveT = 0, pw = null, pwT = 6, over = null, trail = [], stuckT = 0, cpuThink = 0;
function newPad(side) { return { side, x: side ? TX1 - 30 : TX0 + 30, y: CY, vx: 0, vy: 0, r: 10, big: 0, freeze: 0, shield: 0, tx: side ? TX1 - 30 : TX0 + 30, ty: CY }; }
function start(m, lvl, arc) { mode = m; cpuLevel = lvl || 0; arcade = !!arc; pads = [newPad(0), newPad(1)]; score = [0, 0]; over = null; pw = null; pwT = 6; PP.parts.length = 0; serve(Math.random() < .5 ? 0 : 1); state = 'play'; }
function serve(side) { pucks = [{ x: side ? CX + 40 : CX - 40, y: CY, vx: 0, vy: 0, last: -1 }]; serveT = .8; pads.forEach(p => { p.x = p.side ? TX1 - 30 : TX0 + 30; p.y = CY; }); trail = []; stuckT = 0; }
function say(t) { msg = t; msgT = 1.6; }
function movePad(p, dt) {
  const lo = p.side ? CX + p.r : TX0 + p.r, hi = p.side ? TX1 - p.r : CX - p.r, tx = PP.clamp(p.tx, lo, hi), ty = PP.clamp(p.ty, TY0 + p.r, TY1 - p.r);
  const max = (p.freeze > 0 ? 260 : 900) * dt, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), m = d > max ? max / d : 1, ox = p.x, oy = p.y;
  p.x += dx * m; p.y += dy * m; p.vx = (p.x - ox) / Math.max(dt, 1e-4); p.vy = (p.y - oy) / Math.max(dt, 1e-4);
}
function hitPad(pk, p) { const r = p.r + PR, dx = pk.x - p.x, dy = pk.y - p.y, d = Math.hypot(dx, dy); if (d >= r || d === 0) return; const nx = dx / d, ny = dy / d; pk.x = p.x + nx * r; pk.y = p.y + ny * r;
  const rvx = pk.vx - p.vx, rvy = pk.vy - p.vy, vn = rvx * nx + rvy * ny; if (vn < 0) { pk.vx -= 1.85 * vn * nx; pk.vy -= 1.85 * vn * ny; const s = Math.hypot(pk.vx, pk.vy); if (s > 470) { pk.vx *= 470 / s; pk.vy *= 470 / s; } pk.last = p.side; PP.tone({ f: 500 + Math.min(500, -vn), e: 200, d: .05, w: 'square', v: .25 }); if (-vn > 250) PP.shake(2); } }
function physics(dt) {
  for (const pk of pucks) {
    pk.x += pk.vx * dt; pk.y += pk.vy * dt; const f = Math.exp(-.25 * dt); pk.vx *= f; pk.vy *= f;
    if (pk.y < TY0 + PR) { pk.y = TY0 + PR; pk.vy = Math.abs(pk.vy) * .92; wallSnd(pk); } if (pk.y > TY1 - PR) { pk.y = TY1 - PR; pk.vy = -Math.abs(pk.vy) * .92; wallSnd(pk); }
    const inGoal = pk.y > GY0 && pk.y < GY1;
    pads.forEach(p => { if (p.shield > 0) { const sx = p.side ? TX1 - 4 : TX0 + 4; if (Math.abs(pk.x - sx) < PR + 2 && inGoal) { pk.x = sx + (p.side ? -1 : 1) * (PR + 2); pk.vx = (p.side ? -1 : 1) * Math.abs(pk.vx); wallSnd(pk); } } });
    if (!inGoal) { if (pk.x < TX0 + PR) { pk.x = TX0 + PR; pk.vx = Math.abs(pk.vx) * .92; wallSnd(pk); } if (pk.x > TX1 - PR) { pk.x = TX1 - PR; pk.vx = -Math.abs(pk.vx) * .92; wallSnd(pk); } }
    else { /* goal posts */ [[TX0, GY0], [TX0, GY1], [TX1, GY0], [TX1, GY1]].forEach(([x, y]) => { const dx = pk.x - x, dy = pk.y - y, d = Math.hypot(dx, dy); if (d < PR && d > 0) { const nx = dx / d, ny = dy / d, vn = pk.vx * nx + pk.vy * ny; pk.x = x + nx * PR; pk.y = y + ny * PR; if (vn < 0) { pk.vx -= 1.8 * vn * nx; pk.vy -= 1.8 * vn * ny; } } }); }
    pads.forEach(p => hitPad(pk, p));
    pk.y = PP.clamp(pk.y, TY0 + PR, TY1 - PR); if (!inGoal) pk.x = PP.clamp(pk.x, TX0 + PR, TX1 - PR);
    pads.forEach(p => { const r = p.r + PR, dx = p.x - pk.x, dy = p.y - pk.y, d = Math.hypot(dx, dy); if (d < r && d > 0) { p.x = pk.x + dx / d * r; p.y = pk.y + dy / d * r; } });
    if (pw && Math.hypot(pk.x - pw.x, pk.y - pw.y) < PR + 6 && pk.last >= 0) grabPower(pk.last);
    if (pk.x < TX0 - PR * 2) goal(1, pk); else if (pk.x > TX1 + PR * 2) goal(0, pk);
  }
}
function wallSnd(pk) { const s = Math.hypot(pk.vx, pk.vy); if (s > 40) PP.tone({ f: 260, d: .03, w: 'square', v: Math.min(.2, s / 1500) }); }
function goal(side, pk) { pucks = pucks.filter(q => q !== pk); score[side]++; PP.sfx(side === 0 || mode === '2p' ? 'coin' : 'lose'); PP.shake(5); PP.burst(side ? TX0 : TX1, CY, 30, [COL[side], '#fff'], 90, .8, 0); say(mode === '2p' ? (side ? 'PINK SCORES!' : 'BLUE SCORES!') : side ? 'CPU SCORES' : 'GOAL!'); if (side === 0 && mode === 'cpu') { S.goals++; save(); }
  if (score[side] >= 7) { over = side; if (mode === 'cpu' && side === 0) { S.wins++; S.beat = Math.max(S.beat, cpuLevel + 1); save(); } PP.sfx(side === 0 || mode === '2p' ? 'win' : 'lose'); return; }
  if (!pucks.length) serve(1 - side); }
function grabPower(side) { const p = pads[side], o = pads[1 - side], k = pw.k; PP.sfx('power'); PP.burst(pw.x, pw.y, 16, [PW[k][1], '#fff'], 60, .5, 0);
  if (k === 'big') { p.big = 8; } else if (k === 'multi') { pucks.push({ x: CX, y: pw.y, vx: (side ? -1 : 1) * 160, vy: PP.rnd(-80, 80), last: side }); } else if (k === 'shield') p.shield = 6; else if (k === 'freeze') o.freeze = 4;
  say((mode === '2p' ? (side ? 'PINK ' : 'BLUE ') : side ? 'CPU ' : '') + { big: 'BIG PADDLE!', multi: 'EXTRA PUCK!', shield: 'GOAL WALL!', freeze: 'FREEZE!' }[k]); pw = null; pwT = 7; }
function cpu(p, dt) {
  const c = CPUS[cpuLevel]; cpuThink -= dt; if (cpuThink > 0) return; cpuThink = c.re * PP.rnd(.6, 1.2);
  const home = { x: TX1 - 26, y: CY }; let tgt = pucks[0]; pucks.forEach(q => { if (q.x > (tgt ? tgt.x : 0)) tgt = q; }); if (!tgt) { p.tx = home.x; p.ty = home.y; return; }
  const comingAt = tgt.vx > 30, inHalf = tgt.x > CX - 10, e = PP.rnd(-c.err, c.err);
  if (inHalf && (!comingAt || tgt.x > p.x - 10) && Math.random() < c.atk) { /* attack: get behind puck aiming at left goal */ const gx = TX0, gy = CY + PP.rnd(-20, 20), ax = tgt.x - gx, ay = tgt.y - gy, d = Math.hypot(ax, ay) || 1; const bx = tgt.x + ax / d * 14, by = tgt.y + ay / d * 14;
    if (p.x < tgt.x + 4) { p.tx = tgt.x + 20; p.ty = tgt.y + (p.y < tgt.y ? -18 : 18); } else { p.tx = tgt.x - ax / d * 20; p.ty = tgt.y - ay / d * 20 + e * .3; } if (Math.hypot(p.x - bx, p.y - by) > 30) { p.tx = bx; p.ty = by; } }
  else if (comingAt) { const t = (home.x - tgt.x) / tgt.vx; let py = tgt.y + tgt.vy * t; const span = TY1 - TY0 - PR * 2; py -= TY0 + PR; py = ((py % (2 * span)) + 2 * span) % (2 * span); if (py > span) py = 2 * span - py; py += TY0 + PR; p.tx = home.x - 8; p.ty = PP.clamp(py + e, GY0 - 6, GY1 + 6); }
  else { p.tx = home.x; p.ty = PP.lerp(CY, tgt.y, .4) + e * .3; }
}
const MUS_G = PP.genSong('neon-hockey', false);
function update(dt) { PP.playSong(MUS_G);
  msgT -= dt;
  if (state === 'menu') { const B = [['cpu', 'CLASSIC', false], ['cpu', 'ARCADE', true], ['2p', '2P CLASSIC', false], ['2p', '2P ARCADE', true]]; B.forEach((b, i) => { if (PP.tapped(110, 70 + i * 22, 100, 18)) { PP.sfx('click'); if (b[0] === 'cpu') { arcade = b[2]; state = 'cpusel'; } else start('2p', 0, b[2]); } }); return; }
  if (state === 'cpusel') { CPUS.forEach((c, i) => { if (PP.tapped(70, 48 + i * 26, 180, 22) && i <= S.beat) { PP.sfx('click'); start('cpu', i, arcade); } }); if (PP.tapped(120, 166, 80, 18) || PP.hit('Escape')) state = 'menu'; return; }
  if (over !== null) { if (PP.tapped(110, 150, 100, 20) || PP.hit('Enter')) state = 'menu'; return; }
  if (PP.hit('Escape')) { state = 'menu'; return; }
  /* input */ const L = pads[0], R2 = pads[1];
  const kx = (PP.down('d') ? 1 : 0) - (PP.down('a') ? 1 : 0), ky = (PP.down('s') ? 1 : 0) - (PP.down('w') ? 1 : 0); const ax = (PP.down('ArrowRight') ? 1 : 0) - (PP.down('ArrowLeft') ? 1 : 0), ay = (PP.down('ArrowDown') ? 1 : 0) - (PP.down('ArrowUp') ? 1 : 0);
  if (mode === 'cpu') { const mx = kx || ax, my = ky || ay; if (mx || my) { L.tx = L.x + mx * 40; L.ty = L.y + my * 40; L.kb = true; } else if (L.kb) { L.tx = L.x; L.ty = L.y; } if (PP.ptr.down || (!PP.isTouch && PP.ptr.x > 0 && !L.kb)) { L.tx = PP.ptr.x; L.ty = PP.ptr.y - (PP.ptr.touch ? 6 : 0); L.kb = false; } if (PP.ptr.hit) L.kb = false; cpu(R2, dt); }
  else { const pts = PP.pointers(); let lp = null, rp = null; pts.forEach(q => { if (q.x < CX) lp = q; else rp = q; });
    if (kx || ky) { L.tx = L.x + kx * 40; L.ty = L.y + ky * 40; } else if (lp) { L.tx = lp.x; L.ty = lp.y; } else { L.tx = L.x; L.ty = L.y; }
    if (ax || ay) { R2.tx = R2.x + ax * 40; R2.ty = R2.y + ay * 40; } else if (rp) { R2.tx = rp.x; R2.ty = rp.y; } else { R2.tx = R2.x; R2.ty = R2.y; } }
  pads.forEach(p => { p.big -= dt; p.freeze -= dt; p.shield -= dt; p.r = p.big > 0 ? 15 : 10; });
  if (serveT > 0) { serveT -= dt; pads.forEach(p => movePad(p, dt)); return; }
  const n = 6; for (let i = 0; i < n; i++) { pads.forEach(p => movePad(p, dt / n)); physics(dt / n); if (over !== null) return; }
  if (arcade) { pwT -= dt; if (!pw && pwT <= 0) { pw = { x: CX, y: PP.rnd(TY0 + 20, TY1 - 20), k: PP.pick(Object.keys(PW)), t: 0 }; } if (pw) pw.t += dt; }
  pucks.forEach(pk => { if (PP.time % .02 < dt) trail.push({ x: pk.x, y: pk.y, t: .2 }); }); trail.forEach(t => t.t -= dt); trail = trail.filter(t => t.t > 0);
  const pk0 = pucks[0]; if (pk0) { if (!pk0.ax || Math.hypot(pk0.x - pk0.ax, pk0.y - pk0.ay) > 14) { pk0.ax = pk0.x; pk0.ay = pk0.y; stuckT = 0; } else stuckT += dt; } if (stuckT > 3.5 && pucks.length) { const pk = pucks[0]; pk.x = CX + (pk.x < CX ? 30 : -30); pk.y = CY; pk.vx = pk.vy = 0; stuckT = 0; pk.ax = 0; say('PUCK RESET'); }
}
function glowCircle(x, y, r, c) { g.fillStyle = c; g.globalAlpha = .18; g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); g.globalAlpha = .35; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fill(); g.globalAlpha = 1; }
function drawTable() {
  g.fillStyle = '#0a0a1a'; g.fillRect(0, 0, W, H); PP.rect(TX0 - 4, TY0 - 4, TX1 - TX0 + 8, TY1 - TY0 + 8, '#2a2a4a'); PP.rect(TX0, TY0, TX1 - TX0, TY1 - TY0, '#10183a');
  for (let y = TY0 + 6; y < TY1; y += 8) for (let x = TX0 + 6 + ((y / 8 | 0) % 2) * 4; x < TX1; x += 8) PP.rect(x, y, 1, 1, '#1e2a5a');
  g.strokeStyle = '#ff4ab855'; g.lineWidth = 1; g.beginPath(); g.arc(CX, CY, 24, 0, 7); g.stroke(); PP.rect(CX, TY0, 1, TY1 - TY0, '#ff4ab855'); PP.rect(CX - 2, CY - 2, 4, 4, '#ff4ab855');
  g.strokeStyle = COL[0] + '55'; g.beginPath(); g.arc(TX0, CY, 34, -Math.PI / 2, Math.PI / 2); g.stroke(); g.strokeStyle = COL[1] + '55'; g.beginPath(); g.arc(TX1, CY, 34, Math.PI / 2, Math.PI * 1.5); g.stroke();
  PP.rect(TX0 - 4, GY0, 4, GY1 - GY0, '#000'); PP.rect(TX1, GY0, 4, GY1 - GY0, '#000'); PP.rect(TX0 - 1, GY0 - 1, 2, GY1 - GY0 + 2, COL[0]); PP.rect(TX1 - 1, GY0 - 1, 2, GY1 - GY0 + 2, COL[1]);
  g.strokeStyle = '#4a4a8a'; g.strokeRect(TX0 - .5, TY0 - .5, TX1 - TX0 + 1, TY1 - TY0 + 1);
}
function drawPad(p) { const c = COL[p.side]; glowCircle(p.x, p.y, p.r, c); g.fillStyle = K; g.beginPath(); g.arc(p.x, p.y + 1, p.r + 1, 0, 7); g.fill(); g.fillStyle = p.freeze > 0 ? '#c8f0ff' : c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(p.x, p.y, p.r * .6, 0, 7); g.fill(); g.fillStyle = p.freeze > 0 ? '#fff' : c; g.beginPath(); g.arc(p.x, p.y, p.r * .45, 0, 7); g.fill(); PP.rect(p.x - p.r * .3, p.y - p.r * .55, 2, 1, '#fff');
  if (p.shield > 0) { const sx = p.side ? TX1 - 4 : TX0 + 4; g.globalAlpha = .5 + Math.sin(PP.time * 12) * .2; PP.rect(sx - 1, GY0, 3, GY1 - GY0, '#aee0ff'); g.globalAlpha = 1; } }
function render() {
  drawTable();
  if (state === 'menu' || state === 'cpusel') { g.fillStyle = '#000b'; g.fillRect(0, 0, W, H);
    if (state === 'menu') { PP.text('NEON HOCKEY', W / 2, 18, { a: 'c', s: 3, c: COL[0], sh: COL[1] }); PP.text('AIR HOCKEY', W / 2, 46, { a: 'c', c: '#ff4ab8' }); ['CLASSIC', 'ARCADE', '2P CLASSIC', '2P ARCADE'].forEach((l, i) => PP.button(l, 110, 70 + i * 22, 100, 18, i > 1 ? { fill: '#ff8ad0', hover: '#ffaae0' } : { fill: '#3ae8ff', hover: '#8af0ff' })); PP.text('WINS ' + S.wins + '   GOALS ' + S.goals, W / 2, 170, { a: 'c', c: '#aee0ff' }); PP.text(PP.isTouch ? 'DRAG YOUR PADDLE. FIRST TO 7 WINS' : 'MOUSE OR WASD / ARROWS. FIRST TO 7', W / 2, 184, { a: 'c', c: '#fff8' }); }
    else { PP.text('CHOOSE YOUR RIVAL', W / 2, 24, { a: 'c', s: 1.5, c: '#ffd23f' }); CPUS.forEach((c, i) => { const ok = i <= S.beat; PP.button(ok ? c.n : 'BEAT ' + CPUS[i - 1].n, 70, 48 + i * 26, 180, 22, { disabled: !ok }); }); PP.button('BACK', 120, 166, 80, 18); } return; }
  trail.forEach(t => { g.globalAlpha = t.t * 3; PP.rect(t.x - 2, t.y - 2, 4, 4, '#ffffff'); }); g.globalAlpha = 1;
  if (pw) { const s = 1 + Math.sin(pw.t * 6) * .15; glowCircle(pw.x, pw.y, 6 * s, PW[pw.k][1]); g.fillStyle = PW[pw.k][1]; g.beginPath(); g.arc(pw.x, pw.y, 6 * s, 0, 7); g.fill(); PP.text(PW[pw.k][0], pw.x, pw.y - 3, { a: 'c', c: K }); }
  pucks.forEach(pk => { glowCircle(pk.x, pk.y, PR, '#fff'); g.fillStyle = K; g.beginPath(); g.arc(pk.x, pk.y + 1, PR + 1, 0, 7); g.fill(); g.fillStyle = '#e8e8f0'; g.beginPath(); g.arc(pk.x, pk.y, PR, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(pk.x, pk.y, PR - 2.5, 0, 7); g.fill(); });
  pads.forEach(drawPad); PP.drawParts();
  /* HUD */ PP.text(String(score[0]), CX - 20, 4, { a: 'r', s: 2, c: COL[0] }); PP.text(String(score[1]), CX + 20, 4, { s: 2, c: COL[1] }); PP.text('-', CX, 6, { a: 'c', c: '#fff' });
  PP.text(mode === 'cpu' ? 'YOU' : 'BLUE', 14, 6, { c: COL[0] }); PP.text(mode === 'cpu' ? CPUS[cpuLevel].n : 'PINK', 306, 6, { a: 'r', c: COL[1] });
  if (msgT > 0) PP.text(msg, CX, 60, { a: 'c', s: 2, c: '#fff', sh: K }); if (serveT > 0 && msgT <= 0) PP.text('READY', CX, 60, { a: 'c', s: 2, c: '#ffd23f', sh: K });
  if (over !== null) { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); PP.text(mode === '2p' ? (over ? 'PINK WINS!' : 'BLUE WINS!') : over ? 'CPU WINS' : 'YOU WIN!', W / 2, 60, { a: 'c', s: 3, c: COL[over], sh: K }); PP.text(score[0] + ' - ' + score[1], W / 2, 100, { a: 'c', s: 2, c: '#fff' }); if (mode === 'cpu' && over === 0 && cpuLevel < 3) PP.text('NEW RIVAL UNLOCKED!', W / 2, 126, { a: 'c', c: '#ffd23f' }); PP.button('MENU', 110, 150, 100, 20); }
}
PP.loop(update, render);

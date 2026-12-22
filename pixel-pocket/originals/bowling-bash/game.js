/* Bowling Bash - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1a1430'); PP.wide = 'in';
const g = PP.x, K = '#120c20';
const LW = 1.05, LANE_END = 19.2, HEAD = 18.29, BR = .108, PR = .06, BM = 7, PM = 1.6;
const CPUS = [{ n: 'BOWLING BEA', e: .09, a: .02 }, { n: 'LUCKY LOU', e: .06, a: .012 }, { n: 'HOOK HANNAH', e: .035, a: .007 }, { n: 'KING PIN', e: .018, a: .004 }];
const BALLS = ['#ff5a5a', '#3a8aff', '#5ad06a', '#c88aff', '#ffd23f', '#ff8ad8'];
let S = PP.load('bowling-bash', { best: 0, strikes: 0, beat: 0, games: 0 });
const save = () => PP.save('bowling-bash', S);
let state = 'menu', mode = '', players = [], cur = 0, pins = [], ball = null, cz = 0, phase = 'pos', posX = 0, aim = 0, spin = 0, settleT = 0, msg = '', msgT = 0, cpuT = 0, cpuLevel = 0, over = false, flash = 0;
function rackPins(up) { pins = []; let i = 0; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { if (!up || up[i]) pins.push({ id: i, x: (k - r / 2) * .305, y: HEAD + r * .264, vx: 0, vy: 0, z: 0, vz: 0, down: false, ang: 0, gone: false }); i++; } }
function newPlayer(n, cpu, col) { return { n, cpu, col, rolls: [], f: 0, b: 0, up: null, done: false }; }
function start(m, lvl) { mode = m; cpuLevel = lvl || 0; players = [newPlayer(m === '2p' ? 'P1' : 'YOU', false, BALLS[S.ball || 0])]; if (m === 'cpu') players.push(newPlayer(CPUS[cpuLevel].n, true, '#888')); if (m === '2p') players.push(newPlayer('P2', false, BALLS[1])); cur = 0; over = false; PP.parts.length = 0; setupRoll(); state = 'play'; }
function setupRoll() { const p = players[cur]; rackPins(p.up); ball = null; cz = 0; phase = p.cpu ? 'cpu' : 'pos'; aim = 0; spin = 0; cpuT = 1; if (!p.cpu) say(p.n + ' - FRAME ' + (p.f + 1) + (p.b ? ' BALL ' + (p.b + 1) : '')); }
function say(t) { msg = t; msgT = 2; }
function release(x, a, h) { ball = { x, y: .3, vx: Math.sin(a) * 8.2, vy: Math.cos(a) * 8.2, hook: h, rot: 0, gutter: false }; phase = 'roll'; PP.tone({ f: 90, d: .3, w: 'triangle', v: .3 }); }
/* ---------- physics ---------- */
function collide(a, b, ra, rb, ma, mb) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), rr = ra + rb; if (d >= rr || d === 0) return 0; const nx = dx / d, ny = dy / d, ov = rr - d, tm = ma + mb; a.x -= nx * ov * mb / tm; a.y -= ny * ov * mb / tm; b.x += nx * ov * ma / tm; b.y += ny * ov * ma / tm;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv >= 0) return 0; const j = -(1 + .8) * rv / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vy -= j * ny / ma; b.vx += j * nx / mb; b.vy += j * ny / mb; return j; }
function knock(p, j) { if (!p.down && j > .55) { p.down = true; p.vz = Math.min(3, j * .35); p.ang = Math.atan2(p.vy, p.vx); PP.tone({ f: 300 + Math.random() * 400, e: 150, d: .07, w: 'square', v: .18 }); } }
function step(dt) {
  if (ball) { const b = ball; if (!b.gutter) { if (b.y > 11 && b.y < HEAD) b.vx += b.hook * 1.5 * dt; } b.x += b.vx * dt; b.y += b.vy * dt; b.rot += Math.hypot(b.vx, b.vy) * dt * 9;
    if (!b.gutter && Math.abs(b.x) > LW / 2 + .02 && b.y < HEAD - .3) { b.gutter = true; b.vx = 0; b.x = Math.sign(b.x) * (LW / 2 + .1); PP.tone({ f: 70, d: .5, w: 'sawtooth', v: .15 }); say('GUTTER!'); }
    if (!b.gutter || b.y > HEAD - .3) pins.forEach(p => { if (!p.gone) { const j = collide(b, p, BR, PR, BM, PM); if (j) knock(p, j); } });
    if (b.y > LANE_END + .3) ball = null; }
  for (let i = 0; i < pins.length; i++) for (let k = i + 1; k < pins.length; k++) { const a = pins[i], c = pins[k]; if (a.gone || c.gone) continue; const j = collide(a, c, a.down ? .1 : PR, c.down ? .1 : PR, PM, PM); if (j) { knock(a, j); knock(c, j); } }
  pins.forEach(p => { if (p.gone) return; const s = Math.hypot(p.vx, p.vy), fr = p.down ? 1.2 : 5; if (s > 0) { const ns = Math.max(0, s - fr * dt); p.vx *= ns / s; p.vy *= ns / s; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.down) { p.z += p.vz * dt; p.vz -= 9.8 * dt; if (p.z < 0) { p.z = 0; p.vz = -p.vz * .3; } p.ang += s * dt * 3; }
    if (!p.down && s > 1.1) knock(p, 2); if (Math.abs(p.x) > LW / 2 + .03 || p.y > LANE_END) { p.down = true; if (Math.abs(p.x) > LW / 2 + .15 || p.y > LANE_END + .2) p.gone = true; } });
}
function physicsBusy() { return ball || pins.some(p => !p.gone && Math.hypot(p.vx, p.vy) > .05); }
/* ---------- scoring ---------- */
function frameScores(r) { const out = []; let i = 0; for (let f = 0; f < 10; f++) { if (r[i] === undefined) break; if (r[i] === 10) { if (r[i + 2] === undefined) break; out.push(10 + r[i + 1] + r[i + 2]); i++; } else { if (r[i + 1] === undefined) break; if (r[i] + r[i + 1] === 10) { if (r[i + 2] === undefined) break; out.push(10 + r[i + 2]); } else out.push(r[i] + r[i + 1]); i += 2; } } let t = 0; return out.map(v => t += v); }
function total(p) { const f = frameScores(p.rolls); return f.length ? f[f.length - 1] : 0; }
function marks(p) { /* per frame list of symbols */ const r = p.rolls, out = []; let i = 0; for (let f = 0; f < 10 && i < r.length; f++) { const m = []; if (f < 9) { if (r[i] === 10) { m.push('X'); i++; } else { m.push(r[i] ? String(r[i]) : '-'); if (r[i + 1] !== undefined) m.push(r[i] + r[i + 1] === 10 ? '/' : r[i + 1] ? String(r[i + 1]) : '-'); i += 2; } } else { let prev = null; for (let k = 0; k < 3 && i < r.length; k++, i++) { const v = r[i]; if (v === 10 && (prev === null || prev === 10 || m[m.length - 1] === '/')) m.push('X'); else if (prev !== null && prev !== 10 && m[m.length - 1] !== '/' && prev + v === 10) m.push('/'); else m.push(v ? String(v) : '-'); prev = (m[m.length - 1] === '/' || m[m.length - 1] === 'X') ? 10 : v; if (m[m.length - 1] === '/') prev = 10; } } out.push(m); } return out; }
function endRoll() {
  const p = players[cur], standing = pins.filter(q => !q.down && !q.gone), before = p.up ? p.up.filter(Boolean).length : 10, kn = before - standing.length; p.rolls.push(kn);
  const up = new Array(10).fill(false); standing.forEach(q => up[q.id] = true); const all = standing.length === 0;
  const isStrike = all && before === 10, isSpare = all && before < 10;
  if (isStrike) { say('STRIKE!'); flash = 1; PP.sfx('win'); if (!p.cpu) { S.strikes++; save(); } PP.burst(160, 60, 30, ['#ffd23f', '#ff5a5a', '#fff', '#3a8aff'], 90, .9, 60); } else if (isSpare) { say('SPARE!'); PP.sfx('power'); PP.burst(160, 60, 16, ['#8ae08a', '#fff'], 70, .7, 60); } else if (kn === 0) say(p.b === 0 ? 'MISSED!' : 'NO PINS'); else say(kn + (kn === 1 ? ' PIN' : ' PINS'));
  let frameOver = false;
  if (p.f < 9) { if (p.b === 0 && !all) { p.b = 1; p.up = up; } else frameOver = true; }
  else { const r = p.rolls.slice(-(p.b + 1)); if (p.b === 0) { p.b = 1; p.up = all ? null : up; } else if (p.b === 1) { if (r[0] === 10 || r[0] + r[1] === 10) { p.b = 2; p.up = all ? null : up; } else frameOver = true; } else frameOver = true; }
  if (frameOver) { p.f++; p.b = 0; p.up = null; if (p.f >= 10) p.done = true; if (players.every(q => q.done)) { finish(); return; } do { cur = (cur + 1) % players.length; } while (players[cur].done); }
  setTimeout(() => { if (state === 'play' && !over) setupRoll(); }, 300);
}
function finish() { over = true; const me = total(players[0]); if (me > S.best) S.best = me; S.games++; if (mode === 'cpu' && me > total(players[1])) S.beat = Math.max(S.beat, cpuLevel + 1); save(); PP.sfx('win'); }
/* ---------- update ---------- */
const MUS_G = PP.genSong('bowling-bash', false);
function update(dt) { PP.playSong(MUS_G); msgT -= dt; flash = Math.max(0, flash - dt);
  if (state === 'menu') { [['solo', 'SOLO GAME'], ['cpu', 'VS COMPUTER'], ['2p', '2 PLAYERS']].forEach((b, i) => { if (PP.tapped(110, 80 + i * 24, 100, 20)) { PP.sfx('click'); if (b[0] === 'cpu') state = 'cpusel'; else start(b[0]); } }); if (PP.tapped(110, 158, 100, 16)) { S.ball = ((S.ball || 0) + 1) % BALLS.length; save(); PP.sfx('click'); } return; }
  if (state === 'cpusel') { CPUS.forEach((c, i) => { if (PP.tapped(70, 48 + i * 26, 180, 22) && i <= S.beat) { PP.sfx('click'); start('cpu', i); } }); if (PP.tapped(120, 166, 80, 18) || PP.hit('Escape')) state = 'menu'; return; }
  if (over) { if (PP.tapped(110, 160, 100, 20) || PP.hit('Enter')) { state = 'menu'; } return; }
  if (PP.hit('Escape')) { state = 'menu'; return; }
  const p = players[cur], t = PP.time, act = PP.ptr.hit || PP.hit(' ', 'Enter');
  if (phase === 'roll') { const n = 10; for (let i = 0; i < n; i++) step(dt / n); const tz = ball ? Math.min(14.8, ball.y - .3) : 14.8; cz += (tz - cz) * Math.min(1, dt * 5); if (!physicsBusy()) { settleT += dt; if (settleT > .9) { settleT = 0; phase = 'wait'; endRoll(); } } else settleT = 0; return; }
  if (phase === 'cpu') { cpuT -= dt; if (cpuT <= 0) { const c = CPUS[cpuLevel], g2 = () => (Math.random() + Math.random() + Math.random() - 1.5) / .5; const st = pins.filter(q => !q.down); let tx = .06, h = -.45; if (st.length < 10 && st.length) { const cxp = st.reduce((a, q) => a + q.x, 0) / st.length; tx = cxp; h = 0; } const x0 = PP.clamp(tx + .18 + g2() * c.e, -.45, .45); const a = Math.atan2(tx - x0 - (h ? -.12 : 0), HEAD) + g2() * c.a; release(x0, a, h + g2() * c.e * 2); } return; }
  if (phase === 'pos') { if (PP.left()) posX -= dt * .5; if (PP.right()) posX += dt * .5; if (PP.ptr.down && PP.ptr.y > 120) posX = (PP.ptr.x - 160) / 140; posX = PP.clamp(posX, -.42, .42); if (PP.hit(' ', 'Enter') || (PP.ptr.up && PP.ptr.y > 120) || (PP.ptr.hit && PP.ptr.y <= 120)) { phase = 'aim'; PP.sfx('click'); } return; }
  if (phase === 'aim') { aim = Math.sin(t * 2.2) * .055; if (act) { phase = 'spin'; PP.sfx('click'); } return; }
  if (phase === 'spin') { spin = Math.sin(t * 2.8); if (act) { PP.sfx('click'); release(posX, aim, spin); } return; }
}
/* ---------- render ---------- */
const HY = 58, CH = .9, F = 286;
function proj(x, y, z = 0) { const dz = Math.max(.3, y - cz + 2), s = F / dz; return { x: 160 + x * s, y: HY + (CH - z) * s, s }; }
function quad(x0, y0, x1, y1, c) { const a = proj(x0, y0), b = proj(x1, y0), cc = proj(x1, y1), d = proj(x0, y1); g.fillStyle = c; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(cc.x, cc.y); g.lineTo(d.x, d.y); g.fill(); }
function drawLane() {
  g.fillStyle = '#1a1430'; g.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { g.fillStyle = ['#ff5a8a', '#3a8aff', '#ffd23f'][i % 3]; g.globalAlpha = .25; g.fillRect(i * 28 + 4, 10, 18, 3); } g.globalAlpha = 1;
  const y0 = Math.max(0, cz - 1.6); quad(-LW / 2 - .9, y0, LW / 2 + .9, LANE_END + 1, '#2a2040'); quad(-LW / 2 - .5, y0, -LW / 2 - .25, LANE_END, '#3a2e5a'); quad(LW / 2 + .25, y0, LW / 2 + .5, LANE_END, '#3a2e5a');
  quad(-LW / 2 - .25, y0, -LW / 2, LANE_END, '#14101e'); quad(LW / 2, y0, LW / 2 + .25, LANE_END, '#14101e');
  quad(-LW / 2, y0, LW / 2, HEAD - .6, '#d8a868'); quad(-LW / 2, HEAD - .6, LW / 2, LANE_END, '#e8c088'); quad(-LW / 2 - .25, LANE_END, LW / 2 + .25, LANE_END + 1, '#0a0810');
  { const a = proj(-1.6, LANE_END + 1, 1.5), b = proj(1.6, LANE_END + 1, .62); g.fillStyle = '#2a1e50'; g.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); g.fillStyle = '#ff5a8a'; g.fillRect(a.x, b.y - 2, b.x - a.x, 1); g.fillStyle = '#3ae8ff'; g.fillRect(a.x, a.y + 1, b.x - a.x, 1); const sc = (b.x - a.x) / 60; if (sc > .9) PP.text('PIXEL LANES', (a.x + b.x) / 2, (a.y + b.y) / 2 - 3 * Math.max(1, Math.floor(sc)), { a: 'c', c: '#ffd23f', s: Math.max(1, Math.floor(sc)) }); }
  for (let i = 1; i < 13; i++) { const x = -LW / 2 + i * LW / 13, a = proj(x, y0), b = proj(x, LANE_END); g.strokeStyle = i % 2 ? '#c89858' : '#e0b478'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  for (let yy = Math.ceil(y0 / 2.5) * 2.5; yy < HEAD; yy += 2.5) { const a = proj(-LW / 2, yy), b = proj(LW / 2, yy); g.fillStyle = '#c0905088'; g.fillRect(a.x, a.y, b.x - a.x, 1); }
  /* arrows at 4.6m */ for (let i = -3; i <= 3; i++) { const x = i * .12, p = proj(x, 4.6 + Math.abs(i) * .15), sz = Math.max(1, p.s * .03); g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(p.x, p.y - sz * 2); g.lineTo(p.x - sz, p.y + sz); g.lineTo(p.x + sz, p.y + sz); g.fill(); }
  const fl = proj(0, 0); if (fl.y < H) { const a = proj(-LW / 2, 0), b = proj(LW / 2, 0); g.fillStyle = '#a02a2a'; g.fillRect(a.x, a.y, b.x - a.x, 2); }
}
function drawPin(p) { const q = proj(p.x, p.y, p.z), w = Math.max(2, PR * 2 * q.s), h = Math.max(4, .38 * q.s); g.save(); g.translate(q.x, q.y);
  if (p.down) { g.rotate(p.ang); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-h / 2, -w / 2 + 1, h, w); g.fillStyle = '#f4f0e8'; g.fillRect(-h / 2, -w / 2, h, w); g.fillStyle = '#d83a3a'; g.fillRect(h * .1, -w / 2, Math.max(1, h * .08), w); g.fillRect(h * .22, -w / 2, Math.max(1, h * .08), w); }
  else { const ws = Math.sin(PP.time * 30 + p.id) * Math.min(.3, Math.hypot(p.vx, p.vy)); g.rotate(ws); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w / 2, -1, w + 2, 2); g.fillStyle = K; g.fillRect(-w / 2 - 1, -h - 1, w + 2, h + 1); g.fillStyle = '#f4f0e8'; g.fillRect(-w / 2, -h * .62, w, h * .62); g.fillRect(-w * .3, -h, w * .6, h * .4); g.fillStyle = '#d83a3a'; g.fillRect(-w * .3, -h * .78, w * .6, Math.max(1, h * .06)); g.fillRect(-w * .3, -h * .7, w * .6, Math.max(1, h * .06)); g.fillStyle = '#fff'; g.fillRect(-w / 2 + 1, -h * .55, 1, h * .4); }
  g.restore(); }
function drawBall(b, col) { const q = proj(b.x, b.y, 0), r = Math.max(2, BR * q.s); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(q.x, q.y, r, r * .35, 0, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(q.x, q.y - r, r + 1, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(q.x, q.y - r, r, 0, 7); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(q.x - r * .35, q.y - r * 1.35, r * .35, 0, 7); g.fill();
  const ph = (b.rot || 0) % 6.283; if (Math.cos(ph) > 0) { g.fillStyle = K; [[-.25, -.2], [.25, -.2], [0, .25]].forEach(([dx, dy]) => { g.fillRect(q.x + dx * r - 1, q.y - r + (dy + Math.sin(ph) * .4) * r - 1, Math.max(1, r * .18), Math.max(1, r * .18)); }); } }
function drawSheet(p, y, active) { const m = marks(p), fs = frameScores(p.rolls); PP.rect(4, y, 312, 22, active ? '#2a2050ee' : '#14101ecc'); PP.text(p.n.length > 6 ? p.n.split(' ')[0] : p.n, 8, y + 8, { c: active ? '#ffd23f' : '#aaa' });
  for (let f = 0; f < 10; f++) { const x = 52 + f * 24, w = f === 9 ? 32 : 24; g.strokeStyle = '#5a4a8a'; g.strokeRect(x + .5, y + .5, w, 21); const mm = m[f] || []; mm.forEach((s, k) => PP.text(s, x + 4 + k * 9, y + 3, { c: s === 'X' ? '#ffd23f' : s === '/' ? '#8ae08a' : '#fff' })); if (fs[f] !== undefined) PP.text(String(fs[f]), x + w / 2, y + 13, { a: 'c', c: '#fff' }); if (active && f === p.f && !p.done) PP.rect(x + 1, y + 20, w - 1, 1, '#ffd23f'); }
  PP.text(String(total(p)), 312, y + 8, { a: 'r', c: '#ffd23f' }); }
function render() {
  if (state === 'menu' || state === 'cpusel') { cz = 9; drawLane(); rackPins(); pins.forEach(drawPin); g.fillStyle = '#000a'; g.fillRect(0, 0, W, H);
    if (state === 'menu') { PP.text('BOWLING', W / 2, 16, { a: 'c', s: 3, c: '#ff5a8a', sh: K }); PP.text('BASH', W / 2, 42, { a: 'c', s: 2.5, c: '#ffd23f', sh: K }); ['SOLO GAME', 'VS COMPUTER', '2 PLAYERS'].forEach((l, i) => PP.button(l, 110, 80 + i * 24, 100, 20)); PP.button('BALL', 110, 158, 100, 16, { fill: '#8ad0ff', hover: '#aee0ff' }); g.fillStyle = BALLS[S.ball || 0]; g.beginPath(); g.arc(196, 166, 5, 0, 7); g.fill(); PP.text('BEST ' + S.best + '   STRIKES ' + S.strikes, W / 2, 184, { a: 'c', c: '#aee0ff' }); }
    else { PP.text('CHOOSE YOUR OPPONENT', W / 2, 24, { a: 'c', s: 1.5, c: '#ffd23f' }); CPUS.forEach((c, i) => { const ok = i <= S.beat; PP.button(ok ? c.n : 'BEAT ' + CPUS[i - 1].n, 70, 48 + i * 26, 180, 22, { disabled: !ok }); }); PP.button('BACK', 120, 166, 80, 18); } return; }
  drawLane(); const p = players[cur];
  const list = pins.filter(q => !q.gone).slice().sort((a, b) => b.y - a.y); const bl = ball; let drawn = false; list.forEach(q => { if (bl && !drawn && bl.y > q.y) { drawBall(bl, p.col); drawn = true; } drawPin(q); }); if (bl && !drawn) drawBall(bl, p.col);
  if (phase === 'pos' || phase === 'aim' || phase === 'spin' || phase === 'cpu') { const b = { x: phase === 'cpu' ? .1 : posX, y: .3, rot: 0 }; drawBall(b, p.col);
    if (phase !== 'cpu') { const q = proj(b.x, .3); for (let d = 1; d < 9; d += .8) { const pp = proj(b.x + Math.sin(aim) * d, .3 + d); PP.rect(pp.x, pp.y, 2, 1, phase === 'pos' ? '#fff6' : '#fff'); }
      if (phase === 'pos') { PP.text('←  MOVE  →', q.x, 176, { a: 'c', c: '#fff', sh: K }); PP.text(PP.isTouch ? 'DRAG TO MOVE, TAP LANE WHEN READY' : 'ARROWS TO MOVE, SPACE WHEN READY', W / 2, 188, { a: 'c', c: '#fff8' }); }
      if (phase === 'aim') PP.text('TAP TO LOCK AIM', W / 2, 188, { a: 'c', c: '#ffd23f', sh: K });
      if (phase === 'spin') { PP.text('TAP TO SET HOOK', W / 2, 188, { a: 'c', c: '#ffd23f', sh: K }); PP.rect(100, 174, 120, 8, K); PP.rect(101, 175, 118, 6, '#3a2e5a'); PP.rect(159, 174, 2, 8, '#fff'); PP.rect(160 + spin * 58 - 2, 172, 4, 12, '#ffd23f'); PP.text('L', 92, 175, { c: '#fff' }); PP.text('R', 224, 175, { c: '#fff' }); } } }
  PP.drawParts();
  drawSheet(p, 26 - 24, true); if (players.length > 1) { const o = players[(cur + 1) % players.length]; PP.text(o.n + ' ' + total(o), 316, 28, { a: 'r', c: '#aaa' }); }
  if (msgT > 0) PP.text(msg, W / 2, 112, { a: 'c', s: msg.length > 10 ? 1.5 : 3, c: flash > 0 ? (PP.time * 10 % 2 < 1 ? '#ffd23f' : '#ff5a8a') : '#fff', sh: K });
  if (over) { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); PP.text('GAME OVER', W / 2, 30, { a: 'c', s: 2.5, c: '#ffd23f', sh: K }); players.forEach((q, i) => drawSheet(q, 70 + i * 28, i === 0)); const me = total(players[0]);
    PP.text(players.length > 1 ? (me === total(players[1]) ? 'A TIE!' : me > total(players[1]) ? players[0].n + ' WINS!' : players[1].n + ' WINS!') : me >= S.best ? 'NEW BEST ' + me + '!' : 'BEST ' + S.best, W / 2, 136, { a: 'c', s: 1.5, c: '#fff' }); PP.button('MENU', 110, 160, 100, 20); }
}
PP.loop(update, render);

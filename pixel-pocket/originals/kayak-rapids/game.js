/* Kayak Rapids - an original Pixel Pocket river racing game */
const W = 320, H = 200;
PP.screen(W, H, '#2a6a3a');
const g = PP.x, K = '#10202a', PY = 140;
const RIVERS = [
  { n: 'MEADOW BROOK', len: 2600, w: 170, curve: 40, rocks: .5, logs: 0, pools: 0, rapids: 0, gates: 6, bank: ['#4aa84a', '#3a8a3a', '#e8d890'], water: ['#3a9ad8', '#4aaae8'], },
  { n: 'PINE CREEK', len: 3000, w: 160, curve: 55, rocks: .7, logs: .25, pools: 0, rapids: .1, gates: 7, bank: ['#2a7a3a', '#1e5a2a', '#c8b880'], water: ['#2a8ac8', '#3a9ad8'], },
  { n: 'CANYON RUN', len: 3400, w: 145, curve: 60, rocks: .9, logs: .2, pools: .2, rapids: .2, gates: 8, bank: ['#c8703a', '#a8582a', '#e8b878'], water: ['#3a8ab8', '#4a9ac8'], },
  { n: 'JUNGLE RIVER', len: 3800, w: 140, curve: 70, rocks: .8, logs: .4, pools: .3, rapids: .25, gates: 9, bank: ['#2a8a3a', '#1a6a2a', '#a89860'], water: ['#2a9a8a', '#3aaa9a'], },
  { n: 'GLACIER FLOW', len: 4100, w: 130, curve: 65, rocks: 1, logs: .3, pools: .35, rapids: .3, gates: 10, bank: ['#e8f0f8', '#c8d8e8', '#a8b8c8'], water: ['#3a7ac8', '#5a9ad8'], },
  { n: 'THUNDER FALLS', len: 4500, w: 125, curve: 75, rocks: 1.2, logs: .45, pools: .4, rapids: .4, gates: 11, bank: ['#5a7a4a', '#3a5a3a', '#8a8a7a'], water: ['#2a6aa8', '#3a7ab8'], },
];
RIVERS.forEach(r => r.med = [Math.round(r.len / 100), Math.round(r.len / 86), Math.round(r.len / 72)]);
let S = PP.load('kayak-rapids', { open: 1, best: [], med: [] });
let state = 'menu', lv = 0, R, obs, gates, coins, foam, p, t, hp, missed, got, clock = 0, msg = '', msgT = 0, result = null, ctl = null, seed = 1, inv = 0, splash = [];
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let ph = [0, 0, 0];
const cx = d => W / 2 + Math.sin(d * .0021 + ph[0]) * R.curve + Math.sin(d * .0053 + ph[1]) * R.curve * .45;
const rw = d => R.w + Math.sin(d * .0031 + ph[2]) * 18 - Math.min(20, d / R.len * 20);
function build(i) { lv = i; R = RIVERS[i]; seed = 1234 + i * 777; ph = [rnd() * 6, rnd() * 6, rnd() * 6]; obs = []; gates = []; coins = []; foam = [];
  for (let d = 260; d < R.len - 120; d += 26) { const c = cx(d), w = rw(d);
    if (rnd() < R.rocks * .3) obs.push({ k: 'rock', x: c + (rnd() - .5) * (w - 30), d, r: 5 + rnd() * 5 });
    if (rnd() < R.logs * .18) obs.push({ k: 'log', x: c + (rnd() - .5) * (w - 60), d, len: 26 + rnd() * 16, vx: (rnd() < .5 ? -1 : 1) * (10 + rnd() * 14) });
    if (rnd() < R.pools * .12) obs.push({ k: 'pool', x: c + (rnd() - .5) * (w - 50), d, r: 16 });
    if (rnd() < R.rapids * .12) obs.push({ k: 'rapid', x: c, d, h: 60 }); }
  for (let k = 0; k < R.gates; k++) { const d = 400 + (R.len - 600) * (k + .5) / R.gates, c = cx(d), w = rw(d), gx = c + (rnd() - .5) * (w - 70); gates.push({ x: gx, d, gap: 34, done: 0 });
    obs = obs.filter(o => !(Math.abs(o.d - d) < 30 && o.k !== 'rapid')); }
  for (let d = 300; d < R.len - 200; d += 160) { const c = cx(d) + (rnd() - .5) * (rw(d) - 50); for (let k = 0; k < 5; k++) { const dd = d + k * 14; coins.push({ x: c + Math.sin(k) * 6, d: dd, got: 0 }); } }
  coins = coins.filter(c => !obs.some(o => o.k === 'rock' && Math.hypot(o.x - c.x, o.d - c.d) < o.r + 8));
  for (let k = 0; k < Math.floor(R.len / 9); k++) foam.push({ x: rnd() * W, d: rnd() * R.len, l: 3 + rnd() * 6 }); }
function start(i) { build(i); p = { x: cx(0), d: 0, vx: 0, v: 60, ang: 0 }; t = 0; hp = 4; missed = 0; got = 0; inv = 0; splash = []; state = 'race'; msg = R.n; msgT = 2; PP.sfx('click'); }
const sy = d => PY - (d - p.d);
function hurt() { if (inv > 0) return; hp--; inv = 1.2; PP.sfx('hit'); PP.shake(4); p.v = 25; if (hp <= 0) { state = 'crash'; result = null; PP.sfx('lose'); msg = 'CAPSIZED!'; msgT = 9; } }
const MUS_G = PP.genSong('kayak-rapids', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'race') { if ((state === 'crash' || state === 'done') && PP.hit('Space', 'Enter')) start(lv); return; }
  t += dt; if (inv > 0) inv -= dt;
  const c = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), f: PP.down('ArrowUp', 'KeyW', 'Space', 'go'), b: PP.down('ArrowDown', 'KeyS') };
  const ax = (c.r ? 1 : 0) - (c.l ? 1 : 0); p.vx += ax * 320 * dt; p.vx *= Math.pow(.12, dt); p.vx = Math.max(-95, Math.min(95, p.vx));
  let tv = c.f ? 108 : c.b ? 38 : 70; let inRapid = false;
  obs.forEach(o => { if (o.k === 'rapid' && p.d > o.d && p.d < o.d + o.h) inRapid = true; });
  if (inRapid) { tv += 40; p.vx += (Math.random() - .5) * 400 * dt; }
  p.v += (tv - p.v) * Math.min(1, dt * 2.2); p.d += p.v * dt; p.x += p.vx * dt; p.ang = p.vx / 95 * .45;
  // banks
  const c0 = cx(p.d), hw = rw(p.d) / 2 - 7; if (Math.abs(p.x - c0) > hw) { p.x = c0 + Math.sign(p.x - c0) * hw; p.vx *= -.4; p.v *= .9; if (Math.random() < .3) PP.sfx('tick'); }
  // obstacles
  obs.forEach(o => {
    if (o.k === 'log') { o.x += o.vx * dt; const oc = cx(o.d), ow = rw(o.d) / 2 - o.len / 2 - 4; if (Math.abs(o.x - oc) > ow) { o.x = oc + Math.sign(o.x - oc) * ow; o.vx *= -1; } }
    if (Math.abs(o.d - p.d) > 40) return;
    if (o.k === 'rock') { for (const k of [-7, 0, 7]) { const px = p.x - Math.sin(p.ang) * k, pd = p.d + Math.cos(p.ang) * k; if (Math.hypot(px - o.x, pd - o.d) < o.r + 3.5) { p.vx += Math.sign(p.x - o.x || 1) * 80; hurt(); break; } } }
    else if (o.k === 'log') { if (Math.abs(p.d - o.d) < 10 && Math.abs(p.x - o.x) < o.len / 2 + 3) { p.vx += Math.sign(p.x - o.x || 1) * 60; hurt(); } }
    else if (o.k === 'pool') { const dx = o.x - p.x, dd = o.d - p.d, dist = Math.hypot(dx, dd); if (dist < o.r + 10) { p.vx += dx / (dist + 1) * 220 * dt; p.v *= Math.pow(.6, dt); if (dist < 7 && inv <= 0) { hurt(); p.d += 22; } } }
  });
  coins.forEach(cn => { if (!cn.got && Math.abs(cn.d - p.d) < 9 && Math.abs(cn.x - p.x) < 8) { cn.got = 1; got++; PP.sfx('coin'); } });
  gates.forEach(gt => { if (!gt.done && p.d > gt.d) { if (Math.abs(p.x - gt.x) < gt.gap / 2) { gt.done = 1; PP.sfx('power'); PP.floatText('GATE', p.x, PY - 22, '#5ad87a'); } else { gt.done = -1; missed++; PP.sfx('hit'); PP.floatText('+5S', p.x, PY - 22, '#ff5a5a'); } } });
  if (Math.random() < p.v / 300) splash.push({ x: p.x + (Math.random() - .5) * 8, d: p.d - 8, t: .6 }); splash = splash.filter(s => (s.t -= dt) > 0);
  if (p.d >= R.len) finish();
}
function finish() { const total = t + missed * 5 - got * .1, m = total <= R.med[0] ? 3 : total <= R.med[1] ? 2 : total <= R.med[2] ? 1 : 0; result = { t, total, m };
  S.open = Math.max(S.open, lv + 2); if (!S.best[lv] || total < S.best[lv]) S.best[lv] = +total.toFixed(1); S.med[lv] = Math.max(S.med[lv] || 0, m); PP.save('kayak-rapids', S);
  state = 'done'; PP.sfx(m ? 'win' : 'coin'); if (m === 3) PP.burst(160, 80, 40, ['#ffd23f', '#fff'], 120, 1, 60); }
// ---------- drawing ----------
function kayak(x, y, a, flash) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = '#00000033'; g.beginPath(); g.ellipse(1, 2, 5, 13, 0, 0, 7); g.fill();
  g.fillStyle = flash ? '#fff' : '#ff6a2a'; g.beginPath(); g.ellipse(0, 0, 5, 13, 0, 0, 7); g.fill(); g.fillStyle = '#ffaa5a'; g.fillRect(-1, -11, 2, 22);
  g.fillStyle = '#2a2a3a'; g.beginPath(); g.ellipse(0, 1, 3, 4, 0, 0, 7); g.fill();
  g.fillStyle = '#ffd23f'; g.fillRect(-3, -3, 6, 4); g.fillStyle = '#f0c8a0'; g.fillRect(-2, -6, 4, 4); g.fillStyle = '#e83a3a'; g.fillRect(-2, -7, 4, 2);
  const pa = Math.sin(clock * 9) * .6; g.rotate(pa); g.fillStyle = '#8a5a2a'; g.fillRect(-12, -1, 24, 2); g.fillStyle = '#ffd23f'; g.fillRect(-14, -2, 4, 4); g.fillRect(10, -2, 4, 4);
  g.restore(); }
function render() {
  if (!R) build(0);
  const pd = p ? p.d : (clock * 60) % (R.len - 300);
  const syy = d => PY - (d - pd);
  // banks and water by rows
  g.fillStyle = R.bank[0]; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) { const d = pd + (PY - y), c = cx(d), w = rw(d);
    g.fillStyle = R.bank[2]; g.fillRect(c - w / 2 - 4, y, w + 8, 2); g.fillStyle = R.water[0]; g.fillRect(c - w / 2, y, w, 2); g.fillStyle = R.water[1]; g.fillRect(c - w / 2 + 3, y, w - 6, 2);
    if ((Math.floor(d / 2) % 23) === 0) { g.fillStyle = R.bank[1]; g.fillRect(c - w / 2 - 40 - (d % 30), y, 6, 2); g.fillRect(c + w / 2 + 30 + (d % 20), y, 6, 2); } }
  // trees on banks
  for (let k = Math.floor((pd - 80) / 46); k < (pd + 220) / 46; k++) { const d = k * 46, y = syy(d); if (y < -20 || y > H + 20) continue; const c = cx(d), w = rw(d);
    for (const sd of [-1, 1]) { const x = c + sd * (w / 2 + 20 + ((k * 37) % 40)); if (lv === 4) { PP.rect(x - 6, y - 2, 12, 6, '#fff'); PP.rect(x - 4, y - 5, 8, 3, '#f4f8ff'); continue; } if (lv === 2) { PP.rect(x - 7, y - 4, 14, 10, '#a8582a'); PP.rect(x - 5, y - 6, 10, 3, '#c8703a'); continue; }
      const tr = 6 + (k * 13 + (sd > 0 ? 5 : 0)) % 5; if ((k + (sd > 0 ? 1 : 0)) % 3 === 0) { for (let f = 0; f < 4; f++) PP.rect(x - 6 + f * 4, y + (f % 2) * 3, 2, 2, ['#ffd23f', '#ff7a9a', '#fff', '#c87aff'][(k + f) % 4]); continue; }
      g.fillStyle = '#00000033'; g.beginPath(); g.arc(x + 2, y + 3, tr, 0, 7); g.fill(); g.fillStyle = R.bank[1]; g.beginPath(); g.arc(x, y, tr, 0, 7); g.fill(); g.fillStyle = '#ffffff22'; g.beginPath(); g.arc(x - 2, y - 2, tr / 2, 0, 7); g.fill(); } }
  foam.forEach(f => { const fd = (f.d + clock * 20) % R.len, y = syy(fd); if (y < 0 || y > H) return; const c = cx(fd), w = rw(fd), x = c - w / 2 + 4 + (f.x / W) * (w - 8 - f.l); PP.rect(x, y, f.l, 1, '#ffffff44'); PP.rect(x + 1, y - 1, f.l - 2, 1, '#ffffff22'); });
  obs.forEach(o => { const y = syy(o.d); if (y < -70 || y > H + 30) return;
    if (o.k === 'rapid') { const c = cx(o.d), w = rw(o.d); for (let k = 0; k < 16; k++) { const yy = syy(o.d + (k * 13 + clock * 90) % o.h), xx = c - w / 2 + ((k * 53) % (w - 10)) + 5; PP.rect(xx, yy, 8, 2, '#ffffffbb'); PP.rect(xx + 2, yy - 2, 4, 2, '#ffffff88'); } }
    else if (o.k === 'pool') { for (let r = 4; r <= o.r; r += 4) { g.strokeStyle = 'rgba(255,255,255,' + (.5 - r / 50) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, y, r, clock * 3 + r, clock * 3 + r + 4); g.stroke(); } PP.rect(o.x - 2, y - 2, 4, 4, '#1a3a6a'); }
    else if (o.k === 'rock') { g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(o.x, y + 2, o.r + 3, o.r + 1, 0, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(o.x, y, o.r, 0, 7); g.fill(); g.fillStyle = '#8a8a96'; g.beginPath(); g.arc(o.x - o.r * .3, y - o.r * .3, o.r * .55, 0, 7); g.fill(); }
    else if (o.k === 'log') { PP.rect(o.x - o.len / 2, y - 4, o.len, 8, '#7a4a2a'); PP.rect(o.x - o.len / 2, y - 4, o.len, 2, '#9a6a3a'); PP.rect(o.x - o.len / 2 - 2, y - 3, 3, 6, '#c8a070'); PP.rect(o.x + o.len / 2 - 1, y - 3, 3, 6, '#c8a070'); for (let k = 4; k < o.len - 2; k += 7) PP.rect(o.x - o.len / 2 + k, y, 3, 1, '#5a3a1a'); } });
  gates.forEach((gt, i) => { const y = syy(gt.d); if (y < -20 || y > H + 20) return; const col = gt.done === 1 ? '#5ad87a' : gt.done === -1 ? '#ff5a5a' : i % 2 ? '#e83a3a' : '#ffd23f';
    PP.rect(gt.x - gt.gap / 2, y - 14, 1, 14, '#2a2a2a'); PP.rect(gt.x + gt.gap / 2, y - 14, 1, 14, '#2a2a2a'); for (let k = 0; k < 4; k++) { PP.rect(gt.x - gt.gap / 2 - 2, y - 14 + k * 4, 5, 2, k % 2 ? K : col); PP.rect(gt.x + gt.gap / 2 - 2, y - 14 + k * 4, 5, 2, k % 2 ? K : col); }
    PP.rect(gt.x - gt.gap / 2, y - 15, gt.gap + 1, 1, '#2a2a2a'); PP.text(String(i + 1), gt.x, y - 24, { a: 'c', c: '#fff', sh: K }); });
  coins.forEach(cn => { if (cn.got) return; const y = syy(cn.d); if (y < -5 || y > H + 5) return; PP.rect(cn.x - 3, y - 3, 6, 6, '#ffd23f'); PP.rect(cn.x - 2, y - 2, 2, 2, '#fff8c0'); PP.rect(cn.x - 3, y + 2, 6, 1, '#c89020'); });
  // finish
  { const y = syy(R.len); if (y > -10 && y < H + 10) { const c = cx(R.len), w = rw(R.len); for (let x = c - w / 2; x < c + w / 2; x += 6) for (let r = 0; r < 2; r++) PP.rect(x + r * 3, y + r * 3, 3, 3, (Math.floor(x / 3) + r) % 2 ? '#fff' : K); } }
  if (p) { splash.forEach(s => PP.rect(s.x - 1 + (W / 2 - W / 2), syy(s.d), 2, 2, '#ffffffaa')); kayak(p.x, PY, p.ang, inv > 0 && Math.floor(clock * 12) % 2); }
  PP.drawParts();
  if (state === 'menu') return menu();
  // HUD
  PP.rect(0, 0, W, 14, 'rgba(16,32,42,.75)');
  for (let i = 0; i < 4; i++) PP.rect(6 + i * 8, 4, 6, 6, i < hp ? '#ff5a6a' : '#3a3a4a');
  PP.text(R.n, 40, 4, { c: '#fff' }); PP.text('TIME ' + (t + missed * 5).toFixed(1), 160, 4, { c: '#fff' });
  PP.text('GATES ' + gates.filter(g2 => g2.done === 1).length + '/' + gates.length, 230, 4, { c: '#9fe0b0' });
  const prog = Math.min(1, p.d / R.len); PP.rect(310, 20, 4, 170, '#ffffff33'); PP.rect(310, 20 + 170 * (1 - prog) - 2, 4, 4, '#ff6a2a');
  if (msgT > 0 && state === 'race') PP.text(msg, W / 2, 30, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'crash') { g.fillStyle = 'rgba(16,32,42,.7)'; g.fillRect(0, 0, W, H); PP.text('CAPSIZED!', W / 2, 60, { a: 'c', s: 3, c: '#ff8a6a', sh: K }); PP.text('WATCH OUT FOR ROCKS, LOGS AND WHIRLPOOLS', W / 2, 92, { a: 'c', c: '#fff' });
    if (PP.button('TRY AGAIN', 70, 112, 84, 22, { fill: '#ffd23f' })) start(lv); if (PP.button('RIVERS', 166, 112, 84, 22)) state = 'menu'; }
  if (state === 'done') { g.fillStyle = 'rgba(16,32,42,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(['FINISHED', 'BRONZE!', 'SILVER!', 'GOLD!'][r.m], W / 2, 30, { a: 'c', s: 3, c: ['#fff', '#d8945a', '#d8e0e8', '#ffd23f'][r.m], sh: K });
    PP.text('TIME ' + r.t.toFixed(1) + '   MISSED GATES ' + missed + ' (+' + missed * 5 + 'S)', W / 2, 62, { a: 'c', c: '#fff' }); PP.text('COINS ' + got + ' (-' + (got * .1).toFixed(1) + 'S)', W / 2, 74, { a: 'c', c: '#ffd23f' });
    PP.text('TOTAL ' + r.total.toFixed(1) + 'S', W / 2, 88, { a: 'c', s: 1, c: '#9fe0b0' }); PP.text('GOLD ' + R.med[0] + '  SILVER ' + R.med[1] + '  BRONZE ' + R.med[2], W / 2, 100, { a: 'c', c: '#c8c8c8' });
    if (lv < RIVERS.length - 1 && PP.button('NEXT RIVER', 40, 120, 76, 22, { fill: '#ffd23f' })) start(lv + 1);
    if (PP.button('AGAIN', lv < RIVERS.length - 1 ? 122 : 82, 120, 76, 22)) start(lv); if (PP.button('RIVERS', lv < RIVERS.length - 1 ? 204 : 164, 120, 76, 22)) state = 'menu'; PP.drawParts(); }
  if (state === 'race' && PP.isTouch) PP.drawV();
}
function menu() {
  g.fillStyle = 'rgba(16,32,42,.55)'; g.fillRect(0, 0, W, H);
  PP.text('KAYAK RAPIDS', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K }); kayak(W / 2, 46, Math.sin(clock * 2) * .2, false);
  PP.text(PP.isTouch ? 'STEER WITH THE ARROWS - HOLD GO TO PADDLE HARD' : 'ARROWS TO STEER - HOLD UP OR SPACE TO PADDLE HARD', W / 2, 64, { a: 'c', c: '#fff', sh: K });
  RIVERS.forEach((Rv, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 58, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 50, { disabled: !open, fill: Rv.water[1] })) { start(i); }
    if (open) { PP.text(Rv.n, x + 46, y + 10, { a: 'c', c: '#fff', sh: K }); const m = S.med[i] || 0; for (let k = 0; k < 3; k++) { g.fillStyle = k < m ? ['#d8945a', '#d8e0e8', '#ffd23f'][k] : '#00000044'; g.beginPath(); g.arc(x + 34 + k * 12, y + 28, 4, 0, 7); g.fill(); }
      PP.text(S.best[i] ? S.best[i] + 'S' : 'NEW', x + 46, y + 38, { a: 'c', c: '#fff' }); } });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 150, w: 44, h: 46, label: '←' }, { k: 'rt', x: 52, y: 150, w: 44, h: 46, label: '→' }, { k: 'go', x: 264, y: 150, w: 52, h: 46, label: 'GO' }]);
PP.loop(update, render);

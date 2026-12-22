/* Lava Leap - an original Pixel Pocket climbing platformer */
const W = 320, H = 200, L = 70, R = 250;
PP.screen(W, H, '#2a1020');
const g = PP.x, K = '#120610';
let S = PP.load('lava-leap', { best: 0, gems: 0 });
let state = 'menu', pl, plats, items, lava, camY, topGen, height, gems, clock = 0, msg = '', msgT = 0, ctl = null, sparks = [];
function newRun() { pl = { x: 156, y: 160, vx: 0, vy: 0, w: 8, h: 10, on: null, wall: 0, coyote: 0, jbuf: 0, face: 1, dj: 0, feather: 0, shield: 0, anim: 0, wallT: 0 };
  plats = [{ x: L, y: 172, w: R - L, k: 'ground' }]; items = []; topGen = 172; lava = 290; camY = 0; height = 0; gems = 0; state = 'play'; gen(); PP.sfx('click'); }
function gen() { while (topGen > camY - 120) { const hgt = -topGen; const gap = 24 + Math.min(6, hgt / 500) + Math.random() * 7; topGen -= gap; const y = topGen;
  const n = Math.random() < .35 ? 2 : 1; for (let i = 0; i < n; i++) { const w = Math.max(24, 64 - hgt / 150 + Math.random() * 20 - (n - 1) * 12), x = L + 4 + Math.random() * (R - L - 8 - w);
    let k = 'stone'; const r = Math.random(); if (hgt > 300 && r < .2) k = 'crumble'; else if (hgt > 600 && r < .34) k = 'move'; else if (r > .93) k = 'spring';
    const p = { x, y, w, k, t: 0, vx: k === 'move' ? (Math.random() < .5 ? 30 : -30) * (1 + hgt / 4000) : 0, x0: x }; plats.push(p);
    if (Math.random() < .35) items.push({ x: x + w / 2, y: y - 10, k: 'gem' }); else if (Math.random() < .04) items.push({ x: x + w / 2, y: y - 12, k: PP.pick(['feather', 'shield', 'clock']) }); } } }
function solidTop(p) { return p.k !== 'gone'; }
const MUS_G = PP.genSong('lava-leap', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (state !== 'play') return;
  const I = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), jh: PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp'), j: PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp') };
  const p = pl, want = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (want) p.face = want;
  if (p.wallT > 0) p.wallT -= dt; else p.vx += (want * 105 - p.vx) * Math.min(1, dt * (p.on ? 14 : 7));
  p.vy += 820 * dt; if (!I.j && p.vy < -60) p.vy += 1100 * dt;
  // walls
  p.wall = 0; if (p.x <= L + .5 && want < 0) p.wall = -1; if (p.x + p.w >= R - .5 && want > 0) p.wall = 1; if (p.wall && p.vy > 45) p.vy = 45;
  if (I.jh) p.jbuf = .12; else p.jbuf -= dt; p.coyote -= dt;
  if (p.jbuf > 0) { if (p.on || p.coyote > 0) { p.vy = -268; p.jbuf = 0; p.coyote = 0; p.on = null; PP.sfx('jump'); }
    else if (p.wall) { p.vy = -250; p.vx = -p.wall * 150; p.wallT = .16; p.jbuf = 0; p.face = -p.wall; PP.sfx('jump'); PP.burst(p.wall < 0 ? L : R, p.y + 5, 5, ['#a89aa8'], 30, .3, 0); }
    else if (p.dj > 0) { p.dj--; p.vy = -240; p.jbuf = 0; PP.sfx('jump'); PP.burst(p.x + 4, p.y + 10, 8, ['#fff', '#bfeaff'], 40, .4, 0); } }
  const oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < L) { p.x = L; p.vx = 0; } if (p.x + p.w > R) { p.x = R - p.w; p.vx = 0; }
  const was = p.on; p.on = null;
  plats.forEach(q => { if (q.k === 'move') { q.x += q.vx * dt; if (q.x < L + 2 || q.x + q.w > R - 2) q.vx = -q.vx; } if (q.k === 'crumble' && q.t > 0) { q.t += dt; if (q.t > .45) q.k = 'gone'; }
    if (q.k === 'gone' || p.vy < 0) return; if (p.x + p.w > q.x + 1 && p.x < q.x + q.w - 1 && oy + p.h <= q.y + .5 && p.y + p.h >= q.y) { p.y = q.y - p.h; p.vy = 0; p.on = q;
      if (q.k === 'spring') { p.vy = -420; p.on = null; PP.sfx('power'); q.t = .2; } if (q.k === 'crumble' && !q.t) { q.t = .01; PP.sfx('tick'); } } });
  if (p.on) { p.coyote = .09; p.dj = p.feather > 0 ? 1 : 0; if (p.on.k === 'move') p.x += p.on.vx * dt; if (!was) PP.burst(p.x + 4, p.y + p.h, 3, ['#8a6a7a'], 20, .2, 0); }
  if (p.feather > 0) p.feather -= dt; if (p.shield > 0) p.shield -= dt; p.anim += Math.abs(p.vx) * dt;
  // items
  items = items.filter(it => { if (Math.abs(it.x - p.x - 4) < 9 && Math.abs(it.y - p.y - 5) < 10) { if (it.k === 'gem') { gems++; PP.sfx('coin'); PP.burst(it.x, it.y, 6, ['#5af0ff', '#fff'], 40, .3, 0); }
    else { PP.sfx('power'); if (it.k === 'feather') { p.feather = 12; p.dj = 1; msg = 'DOUBLE JUMP!'; } else if (it.k === 'shield') { p.shield = 1; msg = 'LAVA SHIELD!'; } else { lava += 60; msg = 'LAVA COOLS DOWN!'; } msgT = 1.3; } return false; } return it.y < lava + 40; });
  // height, camera, lava
  height = Math.max(height, Math.round((160 - p.y) / 10)); const target = p.y - 110; camY += (target - camY) * Math.min(1, dt * 4); camY = Math.min(camY, 0);
  const climb = -camY, base = 9 + Math.min(34, climb / 120); let sp = base; const gapL = lava - p.y; if (gapL > 200) sp += (gapL - 200) * .25; lava -= sp * dt;
  if (Math.random() < dt * 12) sparks.push({ x: L + Math.random() * (R - L), y: lava, vy: -40 - Math.random() * 50, l: .8 });
  sparks.forEach(s => { s.y += s.vy * dt; s.vy += 60 * dt; s.l -= dt; }); sparks = sparks.filter(s => s.l > 0);
  if (p.y + p.h > lava + 2) { if (p.shield > 0) { p.vy = -430; p.shield = 0; lava += 30; PP.sfx('power'); msg = 'SHIELD SAVED YOU!'; msgT = 1.2; } else return gameOver(); }
  if (p.y > camY + H + 30) return gameOver();
  gen(); plats = plats.filter(q => q.y < lava + 60);
}
function gameOver() { state = 'over'; PP.sfx('lose'); PP.shake(5); PP.burst(pl.x + 4, pl.y + 5, 24, ['#ff6a2a', '#ffd23f'], 80, .7, 80); const sc = height + gems * 5; if (sc > S.best) S.best = sc; S.gems += gems; PP.save('lava-leap', S); }
// ---------- drawing ----------
function bg() { const t = Math.max(0, Math.min(1, -camY / 4000)); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, t > .5 ? '#140a24' : '#2a1030'); gr.addColorStop(1, '#5a1a1a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) { const y = ((i * 47 - camY * .2) % (H + 20) + H + 20) % (H + 20) - 10; PP.rect((i * 71) % W, y, 1, 1, '#c8a0c8'); }
  // side rocks
  for (let side = 0; side < 2; side++) for (let y = -((Math.floor(-camY * .6) % 24) + 24) % 24 - 24; y < H; y += 24) { const x = side ? R + 6 : 0, w = side ? W - R - 6 : L - 6; PP.rect(x, y, w, 24, side ? '#2a1424' : '#2a1424'); PP.rect(x + (y % 48 ? 6 : 14), y + 4, 18, 9, '#341a2c'); PP.rect(x + (y % 48 ? 30 : 4), y + 14, 22, 8, '#341a2c'); } }
function render() {
  bg(); if (state === 'menu') return menu();
  // inside of the tower: stone back wall, torches and lava glow
  const by = -camY * .8;
  PP.rect(L, 0, R - L, H, '#24141f');
  for (let r = Math.floor(by / 10) - 1, y0; (y0 = r * 10 - by) < H; r++) { const off = r % 2 ? 0 : 12;
    for (let x0 = L - 12 + off; x0 < R; x0 += 24) { const sh = ((x0 * 7 + r * 13) & 7); PP.rect(Math.max(L, x0 + 1), y0 + 1, Math.min(22, R - Math.max(L, x0 + 1)), 8, sh < 2 ? '#2e1a28' : sh < 5 ? '#2a1824' : '#301c2a'); PP.rect(Math.max(L, x0 + 1), y0 + 1, Math.min(22, R - Math.max(L, x0 + 1)), 1, '#3a2433'); } }
  for (let r = Math.floor(by / 90) - 1, y0; (y0 = r * 90 - by) < H + 30; r++) {   // torches and banners
    const tx = r % 2 ? L + 22 : R - 26, fl = Math.sin(clock * 14 + r) > .2 ? 1 : 0;
    const gl = g.createRadialGradient(tx + 2, y0 + 2, 1, tx + 2, y0 + 2, 26); gl.addColorStop(0, 'rgba(255,170,60,.28)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(tx - 26, y0 - 24, 56, 52);
    PP.rect(tx, y0 + 4, 4, 2, '#6a5a6a'); PP.rect(tx + 1, y0 + 6, 2, 4, '#4a3a4a'); PP.rect(tx, y0 - 1 - fl, 4, 5 + fl, '#ff8a3a'); PP.rect(tx + 1, y0 + 1 - fl, 2, 3, '#ffe08a');
    const bx = r % 2 ? R - 40 : L + 30, bh = 18; PP.rect(bx - 1, y0 + 20, 14, 2, '#6a5a6a'); PP.rect(bx, y0 + 22, 12, bh, r % 3 ? '#7a2a3a' : '#2a4a7a'); PP.rect(bx, y0 + 22 + bh, 6, 3, r % 3 ? '#7a2a3a' : '#2a4a7a'); PP.rect(bx + 6, y0 + 22 + bh, 6, 2, r % 3 ? '#7a2a3a' : '#2a4a7a'); PP.rect(bx + 4, y0 + 27, 4, 4, '#ffd23f'); }
  { const ly0 = lava - camY, k = Math.max(0, Math.min(1, 1 - (ly0 - H) / 160)); if (k > 0) { const lg = g.createLinearGradient(0, H - 120, 0, H); lg.addColorStop(0, 'rgba(255,80,20,0)'); lg.addColorStop(1, 'rgba(255,80,20,' + (.35 * k).toFixed(3) + ')'); g.fillStyle = lg; g.fillRect(L, H - 120, R - L, 120); } }
  // tower walls
  for (let y = -((Math.floor(-camY) % 12) + 12) % 12 - 12; y < H; y += 12) { for (const x0 of [L - 8, R]) { const odd = Math.floor((y + camY) / 12) % 2; PP.rect(x0, y, 8, 12, '#4a3a4a'); PP.rect(x0, y, 8, 1, '#5e4e5e'); PP.rect(x0 + (odd ? 3 : 5), y, 1, 12, '#3a2a3a'); PP.rect(x0 + (x0 < L ? 7 : 0), y, 1, 12, '#7a6a7a'); PP.rect(x0 + (x0 < L ? 0 : 7), y, 1, 12, '#2a1a2a'); } }
  plats.forEach(q => { if (q.k === 'gone') return; const x = Math.round(q.x), y = Math.round(q.y - camY); if (y < -10 || y > H + 10) return;
    if (q.k === 'ground') { PP.rect(x, y, q.w, 30, '#4a3a4a'); PP.rect(x, y, q.w, 2, '#7a6a7a'); return; }
    const shake = q.k === 'crumble' && q.t > 0 ? (Math.random() - .5) * 2 : 0;
    const base = q.k === 'crumble' ? '#7a5a4a' : q.k === 'move' ? '#5a6a8a' : '#6a5a6a', dark = q.k === 'crumble' ? '#5a3a2e' : q.k === 'move' ? '#3e4a66' : '#4a3e4a';
    PP.rect(x + shake + 2, y + 8, q.w - 2, 2, 'rgba(0,0,0,.35)'); PP.rect(x + shake, y + 1, q.w, 7, K); PP.rect(x + shake, y, q.w, 6, base); PP.rect(x + shake, y + 4, q.w, 2, dark); PP.rect(x + shake, y, q.w, 1, q.k === 'move' ? '#8a9aba' : '#9a8a9a');
    if (q.k !== 'crumble') for (let i = 10; i < q.w - 2; i += 12) PP.rect(x + shake + i, y + 1, 1, 5, dark);
    if (q.k === 'stone') for (let i = 4; i < q.w - 4; i += 11) { PP.rect(x + i, y, 5, 1, '#6aa04a'); if ((i + x) % 3 === 0) PP.rect(x + i + 2, y + 6, 1, 2 + (i % 2), '#4a7a3a'); }
    if (q.k === 'crumble') for (let i = 5; i < q.w; i += 9) PP.rect(x + i + shake, y + 1, 1, 4, K);
    if (q.k === 'move') { PP.rect(x + 2, y + 2, 2, 2, '#ffd23f'); PP.rect(x + q.w - 4, y + 2, 2, 2, '#ffd23f'); }
    if (q.k === 'spring') { const c = q.t > 0 ? (q.t -= 1 / 60, 2) : 5; PP.rect(x + q.w / 2 - 6, y - c, 12, c, '#c8c8d8'); PP.rect(x + q.w / 2 - 7, y - c - 2, 14, 2, '#e83a3a'); } });
  items.forEach(it => { const x = Math.round(it.x), y = Math.round(it.y - camY + Math.sin(clock * 4 + it.x) * 1.5);
    if (it.k === 'gem') { PP.rect(x - 3, y - 2, 6, 4, '#2a9ac8'); PP.rect(x - 2, y - 3, 4, 6, '#5af0ff'); PP.rect(x - 1, y - 2, 1, 2, '#fff'); }
    else { const c = { feather: '#fff', shield: '#5ad8ff', clock: '#ffd23f' }[it.k]; g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); PP.rect(x - 4, y - 4, 8, 8, K); PP.rect(x - 3, y - 3, 6, 6, c); PP.text(it.k === 'feather' ? 'F' : it.k === 'shield' ? 'S' : 'C', x - 2, y - 3, { c: K }); } });
  // player
  const p = pl, x = Math.round(p.x), y = Math.round(p.y - camY), step = p.on && Math.abs(p.vx) > 10 ? Math.floor(p.anim / 5) % 2 : 0;
  if (state === 'play') { if (p.shield > 0) { g.strokeStyle = 'rgba(90,216,255,.8)'; g.beginPath(); g.arc(x + 4, y + 5, 9, 0, 7); g.stroke(); }
    PP.rect(x - (p.face > 0 ? 3 : -8), y + 5 + (Math.floor(clock * 10) % 2), 3, 2, '#e83a3a'); PP.rect(x, y + 2, 8, 8, K); PP.rect(x + 1, y + 3, 6, 6, '#ff8a3a'); PP.rect(x + 1, y + 1, 6, 3, '#5a3a2a'); PP.rect(x + (p.face > 0 ? 4 : 2), y + 4, 2, 2, '#fff'); PP.rect(x + (p.face > 0 ? 5 : 2), y + 4, 1, 1, K); PP.rect(x + 1, y + 9, 2, 1 + step, '#3a2a3a'); PP.rect(x + 5, y + 9, 2, 2 - step, '#3a2a3a'); if (p.feather > 0) PP.rect(x + (p.face > 0 ? -1 : 8), y + 3, 2, 4, '#fff'); if (p.wall) PP.rect(p.wall < 0 ? x - 1 : x + 8, y + 5, 1, 4, '#ffd23f'); }
  // lava
  const ly = Math.round(lava - camY); if (ly < H + 10) { g.fillStyle = 'rgba(255,90,30,.18)'; g.fillRect(0, ly - 30, W, 30); g.fillStyle = 'rgba(255,90,30,.18)'; g.fillRect(0, ly - 14, W, 14);
    for (let x0 = 0; x0 < W; x0 += 4) { const wv = Math.sin(clock * 3 + x0 * .15) * 2 + Math.sin(clock * 5 + x0 * .07) * 1.5; PP.rect(x0, ly + wv, 4, H, '#e8501a'); PP.rect(x0, ly + wv, 4, 2, '#ffb84a'); }
    PP.rect(0, ly + 8, W, H, '#c83a1a'); for (let i = 0; i < 10; i++) { const bx = (i * 37 + clock * 9) % W, by = ly + 10 + (i * 13) % 30; PP.rect(bx, by, 3, 2, '#ff8a3a'); } }
  sparks.forEach(s => PP.rect(s.x, s.y - camY, 1, 2, '#ffd23f'));
  PP.drawParts();
  PP.rect(0, 0, W, 13, 'rgba(18,6,16,.7)'); PP.text(height + 'M', 4, 3, { c: '#fff' }); PP.rect(52, 4, 5, 5, '#5af0ff'); PP.text(String(gems), 60, 3, { c: '#5af0ff' }); PP.text('BEST ' + S.best, W - 4, 3, { a: 'r', c: '#ffd23f' });
  const danger = Math.max(0, Math.min(1, 1 - (lava - p.y - p.h) / 120)); if (danger > .4 && state === 'play') PP.text('HOT!', W / 2, 3, { a: 'c', c: Math.floor(clock * 6) % 2 ? '#ff6a2a' : '#ffd23f' });
  if (pl.feather > 0) { PP.text('DOUBLE JUMP', 4, 16, { c: '#fff' }); PP.rect(4, 25, pl.feather * 4, 2, '#fff'); }
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 1, c: '#fff', sh: K });
  if (state === 'play') PP.drawV();
  if (state === 'over') { g.fillStyle = 'rgba(18,6,16,.75)'; g.fillRect(0, 0, W, H); PP.text('TOO HOT!', W / 2, 46, { a: 'c', s: 3, c: '#ff6a2a', sh: K }); PP.text('HEIGHT ' + height + 'M   GEMS ' + gems, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('SCORE ' + (height + gems * 5) + '   BEST ' + S.best, W / 2, 94, { a: 'c', c: '#ffd23f' }); if (PP.button('CLIMB AGAIN', 104, 112, 112, 22, { fill: '#ff8a3a' }) || PP.hit('Enter')) newRun(); }
}
function menu() {
  g.fillStyle = '#e8501a'; for (let x0 = 0; x0 < W; x0 += 4) PP.rect(x0, 170 + Math.sin(clock * 3 + x0 * .15) * 2, 4, 40, '#e8501a'); PP.rect(0, 178, W, 30, '#c83a1a');
  for (const [px, py, pw] of [[10, 150, 46], [24, 120, 34], [8, 92, 30], [262, 144, 46], [274, 112, 36]]) { PP.rect(px, py + 1, pw, 6, K); PP.rect(px, py, pw, 5, '#6a5a6a'); PP.rect(px, py, pw, 1, '#9a8a9a'); PP.rect(px + 3, py, 5, 1, '#6aa04a'); }
  { const hx = 288, hy = 102 + Math.round(Math.abs(Math.sin(clock * 3)) * -8); PP.rect(hx - 3, hy + 5, 3, 2, '#e83a3a'); PP.rect(hx, hy + 2, 8, 8, K); PP.rect(hx + 1, hy + 3, 6, 6, '#ff8a3a'); PP.rect(hx + 1, hy + 1, 6, 3, '#5a3a2a'); PP.rect(hx + 4, hy + 4, 2, 2, '#fff'); PP.rect(hx + 5, hy + 4, 1, 1, K); }
  PP.rect(19, 83, 5, 4, '#2a9ac8'); PP.rect(20, 82, 3, 6, '#5af0ff');
  for (let i = 0; i < 8; i++) { const ex = (i * 43 + 10) % W, ey = 172 - ((clock * 18 + i * 29) % 110); PP.rect(ex, ey, 1, 2, ey < 100 ? '#ff8a3a' : '#ffd23f'); }
  PP.text('LAVA LEAP', W / 2, 30, { a: 'c', s: 4, c: '#ffb84a', sh: K });
  PP.text(PP.isTouch ? 'ARROWS TO MOVE - JUMP OFF WALLS TO CLIMB' : 'ARROWS MOVE - SPACE JUMPS - JUMP OFF THE WALLS', W / 2, 70, { a: 'c', c: '#e8c8d8' });
  if (PP.button('CLIMB', 120, 90, 80, 24, { fill: '#ff8a3a' }) || PP.hit('Enter', 'Space')) newRun();
  PP.text('BEST ' + S.best + '   GEMS FOUND ' + S.gems, W / 2, 126, { a: 'c', c: '#ffd23f' });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 154, w: 40, h: 40, label: '←' }, { k: 'rt', x: 48, y: 154, w: 40, h: 40, label: '→' }, { k: 'jmp', x: 272, y: 154, w: 44, h: 40, label: '↑' }]);
PP.loop(update, render);

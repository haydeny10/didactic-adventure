/* Ninja Rope - an original Pixel Pocket swinging game */
const W = 320, H = 200;
PP.screen(W, H, '#1e1a3a'); PP.wide = 'in';
const g = PP.x, K = '#1e1e2e', GRAV = 560;
const SKINS = [{ n: 'SHADOW', c: '#2a2a3e', b: '#ff4a5a', cost: 0 }, { n: 'OCEAN', c: '#2a5ab0', b: '#ffd23f', cost: 60 }, { n: 'FOREST', c: '#2a7a3a', b: '#ff9a3a', cost: 120 }, { n: 'BLOSSOM', c: '#e07aa8', b: '#ffffff', cost: 200 }, { n: 'SUN', c: '#ffb02a', b: '#c03a2a', cost: 320 }, { n: 'GHOST', c: '#e8e8f0', b: '#8ae0ff', cost: 500 }];
let save = PP.load('ninja-rope', { best: 0, bank: 0, skin: 0, owned: [1, 0, 0, 0, 0, 0] });
let state = 'menu', p, rope, anchors, roofs, coins, hazards, rings, camX, genX, dist, got, dead, deadT, onRoof, holdPrev = false, stars = [], bgB = [];
for (let i = 0; i < 60; i++) stars.push({ x: Math.random() * W, y: Math.random() * 120, s: Math.random() < .2 ? 2 : 1 });
for (let i = 0; i < 30; i++) bgB.push({ x: i * 24, w: 18 + Math.random() * 10, h: 40 + Math.random() * 70 });
function start() { p = { x: 40, y: 120, px: 40 - 1.6, py: 120 }; rope = null; anchors = []; roofs = [{ x: -40, w: 220, y: 150 }]; coins = []; hazards = []; rings = []; camX = 0; genX = 180; dist = 0; got = 0; dead = false; deadT = 0; onRoof = null; gen(); state = 'play'; PP.sfx('click'); }
function diff() { return Math.min(1, dist / 3000); }
function gen() { while (genX < camX + W * 2) { const d = diff(); const gap = PP.rnd(60, 95 + d * 55); const ax = genX + gap, ay = PP.rnd(18, 70);
    const kind = Math.random(); anchors.push({ x: ax, y: ay, move: d > .3 && kind < .25 ? { a: PP.rnd(15, 30), s: PP.rnd(1, 2), y0: ay, o: Math.random() * 6 } : null });
    if (Math.random() < .55) { for (let i = 0; i < 5; i++) { const t = i / 4; coins.push({ x: ax - 40 + t * 80, y: ay + 70 - Math.sin(t * Math.PI) * 30, got: 0 }); } }
    if (Math.random() < (dist < 600 ? .6 : .35)) { const rx = ax + PP.rnd(10, 40), rw = PP.rnd(50, 120); const roof = { x: rx, w: rw, y: PP.rnd(130, 165) }; roofs.push(roof); if (d > .1 && Math.random() < .45) hazards.push({ t: 'spike', x: rx + rw * PP.rnd(.3, .6), y: roof.y, w: 18 }); }
    if (d > .15 && Math.random() < .25 + d * .2) hazards.push({ t: 'drone', x: ax + gap * .5, y: PP.rnd(80, 140), y0: 0, a: PP.rnd(10, 30), s: PP.rnd(1.5, 3), o: Math.random() * 6 });
    if (Math.random() < .12) rings.push({ x: ax + 30, y: ay + 50, used: 0 });
    genX = ax; }
  anchors = anchors.filter(a => a.x > camX - 60); coins = coins.filter(c => c.x > camX - 20); roofs = roofs.filter(r => r.x + r.w > camX - 20); hazards = hazards.filter(h => h.x > camX - 30); rings = rings.filter(r => r.x > camX - 30); }
function target() { let best = null, bd = 1e9; for (const a of anchors) { const ay = ancY(a); if (a.x < p.x - 10 || ay > p.y + 15) continue; const d = Math.hypot(a.x - p.x, ay - p.y); if (d > 190) continue; const score = d - (a.x - p.x) * .4; if (score < bd) { bd = score; best = a; } } return best; }
const ancY = a => a.move ? a.move.y0 + Math.sin(PP.time * a.move.s + a.move.o) * a.move.a : a.y;
function die() { if (dead) return; dead = true; deadT = 0; rope = null; PP.sfx('boom'); PP.shake(6); PP.burst(p.x - camX, p.y, 20, [SKINS[save.skin].c, SKINS[save.skin].b, '#fff'], 80, .6, 120); }
const MUS_G = PP.genSong('ninja-rope', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { if (PP.tapped(110, 100, 100, 22) || PP.hit('Space', 'Enter')) start(); if (PP.tapped(110, 128, 100, 16)) state = 'shop'; return; }
  if (state === 'shop') { SKINS.forEach((s, i) => { if (PP.tapped(16 + (i % 3) * 100, 40 + Math.floor(i / 3) * 62, 90, 56)) { if (save.owned[i]) save.skin = i; else if (save.bank >= s.cost) { save.bank -= s.cost; save.owned[i] = 1; save.skin = i; PP.sfx('coin'); } PP.save('ninja-rope', save); } }); if (PP.tapped(130, 172, 60, 18)) state = 'menu'; return; }
  if (state === 'over') { if (PP.tapped(110, 140, 100, 18) || PP.hit('Space', 'Enter')) start(); if (PP.tapped(110, 162, 100, 16)) state = 'menu'; return; }
  if (dead) { deadT += dt; p.vy = (p.vy || 0) + GRAV * dt; p.y += p.vy * dt; if (deadT > 1.2) { state = 'over'; save.bank += got; if (Math.floor(dist / 10) > save.best) { save.best = Math.floor(dist / 10); newBest = true; } else newBest = false; PP.save('ninja-rope', save); } return; }
  const hold = PP.ptr.down || PP.down('Space', 'ArrowUp', 'KeyW');
  if (hold && !holdPrev) { const a = target(); if (a) { rope = { a, len: Math.hypot(a.x - p.x, ancY(a) - p.y) }; PP.sfx('shoot'); onRoof = null; } }
  if (!hold && holdPrev && rope) { rope = null; PP.sfx('jump'); }
  holdPrev = hold;
  const steps = 4, d = dt / steps; for (let s = 0; s < steps; s++) { let vx = (p.x - p.px), vy = (p.y - p.py); p.px = p.x; p.py = p.y;
    if (onRoof) { vx = Math.max(vx, 95 * d); vy = 0; p.x += vx; p.y = onRoof.y; if (p.x > onRoof.x + onRoof.w) { onRoof = null; } }
    else { vy += GRAV * d * d; vx *= .9995; p.x += vx; p.y += vy; }
    if (rope) { rope.len = Math.max(28, rope.len - 14 * d); const ax = rope.a.x, ay = ancY(rope.a); const dx = p.x - ax, dy = p.y - ay, L = Math.hypot(dx, dy); if (L > rope.len) { p.x = ax + dx / L * rope.len; p.y = ay + dy / L * rope.len; } }
    if (!onRoof && !rope) for (const r of roofs) { if (p.x > r.x && p.x < r.x + r.w && p.y >= r.y && p.py <= r.y + 1) { p.y = r.y; p.py = r.y; onRoof = r; PP.sfx('tick'); break; } }
    if (!onRoof) for (const r of roofs) { if (p.x > r.x - 3 && p.x < r.x + 4 && p.y > r.y + 4) { p.x = r.x - 3; p.px = p.x + 1; } } }
  const sp = (p.x - p.px) / d; dist = Math.max(dist, p.x - 40);
  for (const c of coins) if (!c.got && Math.hypot(c.x - p.x, c.y - p.y + 6) < 10) { c.got = 1; got++; PP.sfx('coin'); }
  for (const r of rings) if (!r.used && Math.hypot(r.x - p.x, r.y - p.y + 6) < 14) { r.used = 1; p.px -= 2.4 * d * 60; p.py += .8; PP.sfx('power'); PP.floatText('BOOST!', r.x - camX, r.y - 14, '#8ae0ff'); }
  for (const h of hazards) { if (h.t === 'spike' && onRoof && Math.abs(p.x - (h.x + h.w / 2)) < h.w / 2 + 2 && Math.abs(p.y - h.y) < 3) die(); if (h.t === 'drone') { const hy = h.y + Math.sin(PP.time * h.s + h.o) * h.a; if (Math.hypot(h.x - p.x, hy - (p.y - 6)) < 10) die(); } }
  if (p.y > H + 30) die();
  camX += (Math.max(camX, p.x - 100) - camX) * Math.min(1, dt * 6); gen(); }
let newBest = false;
function drawNinja(x, y, ang, sk, swing) { const S = SKINS[sk]; g.save(); g.translate(x, y); g.rotate(ang); g.scale(1.5, 1.5); g.fillStyle = K; g.fillRect(-4, -13, 9, 13); g.fillStyle = S.c; g.fillRect(-3, -12, 7, 11); g.fillStyle = '#f4c8a0'; g.fillRect(-1, -10, 4, 2); g.fillStyle = K; g.fillRect(1, -10, 1, 1); g.fillStyle = S.b; g.fillRect(-3, -9, 7, 1); const fl = Math.sin(PP.time * 20) * 2; g.fillRect(-7, -9 + fl * .3, 4, 1); g.fillRect(-9, -8 + fl * .5, 3, 1); g.fillStyle = K; g.fillRect(-3, -1, 2, 2 + (swing ? 1 : 0)); g.fillRect(2, -1, 2, 2); g.restore(); }
function draw() { g.fillStyle = '#1e1a3a'; g.fillRect(0, 0, W, H); const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1a1438'); grd.addColorStop(1, '#4a2a5a'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const cx = camX || 0; stars.forEach(s => { g.fillStyle = '#fff'; g.fillRect((s.x - cx * .05 + W * 10) % W, s.y, s.s, s.s); }); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(250, 40, 16, 0, 7); g.fill(); g.fillStyle = '#e8dcb0'; g.fillRect(244, 34, 4, 3); g.fillRect(254, 44, 3, 3);
  bgB.forEach(b => { const x = ((b.x - cx * .25) % 720 + 720) % 720 - 40; g.fillStyle = '#2a2048'; g.fillRect(x, H - b.h, b.w, b.h); g.fillStyle = '#ffd23f44'; for (let wy = H - b.h + 6; wy < H - 6; wy += 10) for (let wx = x + 3; wx < x + b.w - 3; wx += 6) if ((wx * 7 + wy * 3) % 5 === 0) g.fillRect(wx, wy, 2, 3); });
  if (state === 'menu' || state === 'shop') { PP.text('NINJA', W / 2, 26, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text('ROPE', W / 2, 52, { a: 'c', s: 3, c: '#ff4a5a', sh: K }); const sw = Math.sin(PP.time * 2) * .8; g.strokeStyle = '#d0c0a0'; g.beginPath(); g.moveTo(W / 2 + 90, 10); g.lineTo(W / 2 + 90 + Math.sin(sw) * 50, 10 + Math.cos(sw) * 50); g.stroke(); drawNinja(W / 2 + 90 + Math.sin(sw) * 50, 22 + Math.cos(sw) * 50, -sw, save.skin, 1);
    if (state === 'menu') { PP.button('PLAY', 110, 100, 100, 22); PP.button('NINJAS', 110, 128, 100, 16, { fill: '#8ac8ff' }); PP.text('BEST ' + save.best + 'M   COINS ' + save.bank, W / 2, 154, { a: 'c', c: '#ffd23f', sh: K }); PP.text('HOLD TO GRAB A LANTERN, LET GO TO FLY', W / 2, 176, { a: 'c', c: '#c8b8e8' }); return; }
    g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('PICK A NINJA   COINS ' + save.bank, W / 2, 20, { a: 'c', c: '#ffd23f' }); SKINS.forEach((s, i) => { const x = 16 + (i % 3) * 100, y = 40 + Math.floor(i / 3) * 62; PP.box(x, y, 90, 56, save.skin === i ? '#5a4a8a' : '#2a2448', save.skin === i ? '#ffd23f' : K); drawNinja(x + 45, y + 30, 0, i, 0); PP.text(s.n, x + 45, y + 36, { a: 'c', c: '#fff' }); PP.text(save.owned[i] ? (save.skin === i ? 'WEARING' : 'TAP TO WEAR') : s.cost + ' COINS', x + 45, y + 46, { a: 'c', c: save.owned[i] ? '#8ad06a' : save.bank >= s.cost ? '#ffd23f' : '#8a8098' }); }); PP.button('BACK', 130, 172, 60, 18); return; }
  /* roofs */ for (const r of roofs) { const x = r.x - cx; g.fillStyle = K; g.fillRect(x - 1, r.y - 1, r.w + 2, H - r.y + 1); g.fillStyle = '#3a2e5a'; g.fillRect(x, r.y, r.w, H - r.y); g.fillStyle = '#5a4a7a'; g.fillRect(x, r.y, r.w, 3); g.fillStyle = '#ffd23f55'; for (let wy = r.y + 10; wy < H; wy += 12) for (let wx = x + 6; wx < x + r.w - 6; wx += 12) if (((wx + cx) * 3 + wy) % 7 < 3) g.fillRect(wx, wy, 4, 5); }
  for (const h of hazards) { if (h.t === 'spike') { const x = h.x - cx; for (let i = 0; i < h.w; i += 6) { g.fillStyle = K; g.beginPath(); g.moveTo(x + i, h.y); g.lineTo(x + i + 3, h.y - 7); g.lineTo(x + i + 6, h.y); g.fill(); g.fillStyle = '#c0c0d0'; g.beginPath(); g.moveTo(x + i + 1, h.y); g.lineTo(x + i + 3, h.y - 5); g.lineTo(x + i + 5, h.y); g.fill(); } } else { const x = h.x - cx, y = h.y + Math.sin(PP.time * h.s + h.o) * h.a; g.fillStyle = K; g.fillRect(x - 7, y - 4, 14, 8); g.fillStyle = '#ff5a5a'; g.fillRect(x - 6, y - 3, 12, 6); g.fillStyle = '#ffd23f'; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = '#c0c0d0'; const pr = Math.sin(PP.time * 40) * 6; g.fillRect(x - 9 - pr / 2, y - 6, 6 + pr, 1); g.fillRect(x + 3 - pr / 2, y - 6, 6 + pr, 1); } }
  const tg = !rope && !dead ? target() : null;
  for (const a of anchors) { const x = a.x - cx, y = ancY(a); g.strokeStyle = '#ffffff22'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - 6); g.stroke(); g.fillStyle = K; g.fillRect(x - 5, y - 6, 10, 12); g.fillStyle = a === tg ? '#ffe680' : '#ff7a3a'; g.fillRect(x - 4, y - 5, 8, 10); g.fillStyle = '#c03a2a'; g.fillRect(x - 4, y - 5, 8, 2); g.fillRect(x - 4, y + 3, 8, 2); g.fillStyle = `rgba(255,200,100,${a === tg ? .35 : .15})`; g.beginPath(); g.arc(x, y, a === tg ? 14 : 10, 0, 7); g.fill(); }
  for (const c of coins) if (!c.got) { const x = c.x - cx, w = Math.abs(Math.cos(PP.time * 4 + c.x)) * 3 + 1; g.fillStyle = K; g.fillRect(x - w - 1, c.y - 5, w * 2 + 2, 10); g.fillStyle = '#ffd23f'; g.fillRect(x - w, c.y - 4, w * 2, 8); }
  for (const r of rings) if (!r.used) { const x = r.x - cx; g.strokeStyle = '#8ae0ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, r.y, 6, 11, 0, 0, 7); g.stroke(); g.lineWidth = 1; }
  if (rope) { const ax = rope.a.x - cx, ay = ancY(rope.a); g.strokeStyle = '#e8dcc0'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(p.x - cx, p.y - 13); g.stroke(); }
  const vx = p.x - p.px, vy = p.y - p.py; const ang = rope ? Math.atan2(p.x - rope.a.x, -(p.y - ancY(rope.a))) * 0 + Math.atan2(rope.a.x - p.x, p.y - ancY(rope.a)) * .6 : onRoof ? 0 : PP.clamp(vy * .3, -.6, .6); drawNinja(p.x - cx, p.y, dead ? deadT * 10 : ang, save.skin, !!rope);
  if (tg && !onRoof) { g.strokeStyle = '#ffffff33'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(p.x - cx, p.y - 8); g.lineTo(tg.x - cx, ancY(tg)); g.stroke(); g.setLineDash([]); }
  PP.drawParts();
  PP.text(Math.floor(dist / 10) + 'M', 6, 5, { s: 2, c: '#fff', sh: K }); PP.text('COINS ' + got, W - 6, 6, { a: 'r', c: '#ffd23f', sh: K }); if (dist < 60) PP.text('HOLD TO SWING - LET GO TO FLY', W / 2, 186, { a: 'c', c: '#fff', sh: K });
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(70, 40, 180, 140, '#2a2448', '#ff4a5a'); PP.text('OUCH!', W / 2, 52, { a: 'c', s: 2, c: '#ff4a5a' }); PP.text(Math.floor(dist / 10) + 'M', W / 2, 76, { a: 'c', s: 3, c: '#fff' }); PP.text(newBest ? 'NEW BEST!' : 'BEST ' + save.best + 'M', W / 2, 104, { a: 'c', c: newBest ? '#5ad06a' : '#a098c0' }); PP.text('+' + got + ' COINS  (' + save.bank + ')', W / 2, 118, { a: 'c', c: '#ffd23f' }); PP.button('AGAIN', 110, 140, 100, 18); PP.button('MENU', 110, 162, 100, 16, { fill: '#8ac8ff' }); } }
PP.loop(update, draw);

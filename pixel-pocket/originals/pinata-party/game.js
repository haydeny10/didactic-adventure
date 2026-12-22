/* Pinata Party - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#ffd8a8'); PP.wide = 'in';
const g = PP.x, K = '#2a1a1a', GY = 172, KX = 150, HZ = { x: 176, y: 112 };
const PARTIES = [
  { n: 'STAR', hp: 6, A: .5, w: 1.6, bob: 0, drift: 0, yank: 0, swings: 12, c: ['#ffd23f', '#ff8a3a'] },
  { n: 'FISH', hp: 6, A: .6, w: 1.9, bob: 8, drift: 0, yank: 0, swings: 14, c: ['#5ac8ff', '#ff5a8a'] },
  { n: 'LLAMA', hp: 7, A: .65, w: 2.1, bob: 10, drift: 20, yank: 0, swings: 15, c: ['#f4f4f4', '#c87aff'] },
  { n: 'CACTUS', hp: 7, A: .7, w: 2.3, bob: 12, drift: 30, yank: .08, swings: 16, c: ['#5ad87a', '#ffd23f'] },
  { n: 'ROCKET', hp: 8, A: .75, w: 2.6, bob: 14, drift: 40, yank: .12, swings: 17, c: ['#ff5a5a', '#f4f4f4'] },
  { n: 'DRAGON', hp: 8, A: .8, w: 2.8, bob: 16, drift: 50, yank: .18, swings: 18, c: ['#3ab85a', '#ffd23f'] }];
const CANDY = ['#ff5a8a', '#5ac8ff', '#ffd23f', '#5ad87a', '#c87aff', '#ff9a3a'];
let S = PP.load('pinata-party', { open: 1, stars: [], best: [] });
let endT = 0;
let state = 'menu', pi = 0, P, t, hp, swings, swingT, candies, score, caught, total, px, py, ang, yankV, yankY, catchT, bagX, clock = 0, result, pops = [], hitFlash = 0, ctl = null, wob = 0;
function start(i) { pi = i; P = PARTIES[i]; t = Math.random() * 3; hp = P.hp; swings = P.swings; swingT = -1; endT = 0; candies = []; score = 0; caught = 0; total = 0; yankV = 0; yankY = 0; catchT = 0; bagX = 160; pops = []; wob = 0; state = 'play'; pos(); PP.sfx('click'); }
function pos() { ang = P.A * Math.sin(t * P.w) + .15 * Math.sin(t * P.w * 2.3); const pivot = 176 + P.drift * Math.sin(t * .7); const L = 100 + P.bob * Math.sin(t * 1.7) + yankY; px = pivot + Math.sin(ang) * L; py = 8 + Math.cos(ang) * L; }
function drop(n, x, y, burst) { for (let k = 0; k < n; k++) { candies.push({ x, y, vx: (Math.random() - .5) * (burst ? 160 : 60), vy: -Math.random() * (burst ? 120 : 50), c: CANDY[k % 6], s: Math.random() < .15 ? 2 : 1, rest: 0 }); total++; } }
function swing() { if (swingT >= 0 || swings <= 0 || state !== 'play') return; swingT = 0; swings--; PP.sfx('jump'); }
function contact() { const dx = (px - HZ.x) / 25, dy = (py - HZ.y) / 18, d = Math.hypot(dx, dy);
  if (d < 1) { const dmg = d < .45 ? 2 : 1; hp -= dmg; wob = 1.2; hitFlash = .15; PP.sfx(dmg > 1 ? 'boom' : 'hit'); PP.shake(dmg * 2); pops.push({ s: dmg > 1 ? 'SMASH!' : 'HIT', x: px, y: py - 20, t: 1, c: dmg > 1 ? '#ff5a2a' : '#fff' });
    PP.burst(px, py, 10, P.c.concat(['#fff']), 70, .4, 10); drop(dmg + 1, px, py);
    if (hp <= 0) { state = 'catch'; catchT = 6; drop(28, px, py, true); PP.sfx('win'); PP.burst(px, py, 40, P.c.concat(CANDY), 140, .9, 30); pops.push({ s: 'IT BURST!', x: 160, y: 50, t: 1.5, c: '#ffd23f' }); } }
  else { pops.push({ s: 'MISS', x: HZ.x, y: HZ.y - 22, t: .8, c: '#8a6a5a' }); } }
function end() { const burst = hp <= 0; const pct = total ? caught / total : 0; const st = !burst ? 0 : 1 + (swings >= 3 ? 1 : 0) + (pct >= .55 ? 1 : 0); S.stars[pi] = Math.max(S.stars[pi] || 0, st); if (!S.best[pi] || score > S.best[pi]) S.best[pi] = score; if (burst) S.open = Math.max(S.open, pi + 2); PP.save('pinata-party', S); result = { burst, st, pct }; state = 'done'; PP.sfx(st ? 'win' : 'lose'); }
const MUS_G = PP.genSong('pinata-party', false);
function update(dt) { PP.playSong(MUS_G); clock += dt; pops.forEach(p => p.t -= dt); pops = pops.filter(p => p.t > 0); if (hitFlash > 0) hitFlash -= dt; if (state !== 'play' && state !== 'catch') return;
  if (state === 'play') { t += dt; if (P.yank && Math.random() < P.yank * dt) yankV = -110; yankY += yankV * dt; yankV += 400 * dt; if (yankY > 0) { yankY = 0; yankV = 0; } if (yankY < -40) { yankY = -40; yankV = Math.max(yankV, 0); } pos(); if (wob > 0) wob -= dt;
    if (ctl) { if (ctl()) swing(); } else if (PP.hit('Space', 'ArrowUp', 'Enter') || (PP.ptr.hit && PP.ptr.y < 180)) swing();
    if (swingT >= 0) { const o = swingT; swingT += dt; if (o < .12 && swingT >= .12) contact(); if (swingT > .35) swingT = -1; } if (swings <= 0 && swingT < 0 && state === 'play') { endT += dt; if (endT > .9) end(); } }
  else { catchT -= dt; let tx = null; if (ctl) tx = ctl(); else { const ax = (PP.down('ArrowRight', 'KeyD') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA') ? 1 : 0); if (ax) tx = bagX + ax * 200 * dt; if (PP.ptr.down || !PP.isTouch) tx = PP.ptr.x; }
    if (tx != null) bagX += Math.max(-230 * dt, Math.min(230 * dt, tx - bagX)); bagX = Math.max(16, Math.min(304, bagX)); if (catchT <= 0) end(); }
  for (const c of candies) { if (c.rest) { c.rest += dt; continue; } c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.x < 4 || c.x > 316) c.vx *= -1;
    if (state === 'catch' && c.vy > 0 && c.y > GY - 26 && c.y < GY - 14 && Math.abs(c.x - bagX) < 19) { c.got = true; caught++; score += c.s > 1 ? 5 : 1; PP.sfx('coin'); }
    else if (c.y > GY) { c.y = GY; if (state === 'play') { c.got = true; caught++; score += c.s > 1 ? 5 : 1; PP.sfx('tick'); } else c.rest = .01; } }
  candies = candies.filter(c => !c.got && (!c.rest || c.rest < 2)); }
// drawing
function room() { g.fillStyle = '#ffd8a8'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 20) PP.rect(x, 0, 10, GY, '#ffcf98');
  for (let k = 0; k < 2; k++) { g.strokeStyle = '#c87a5a'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, 18 + k * 10 + Math.sin(x / 30 + k) * 5); g.stroke(); for (let x = 8 + k * 10; x < W; x += 22) { const y = 18 + k * 10 + Math.sin(x / 30 + k) * 5; g.fillStyle = CANDY[(x / 22 + k * 3 | 0) % 6]; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x, y + 8); g.fill(); } }
  PP.rect(0, GY, W, H - GY, '#b8784a'); for (let x = 0; x < W; x += 24) PP.rect(x, GY, 1, H - GY, '#9a5a3a'); PP.rect(0, GY, W, 2, '#d89a6a');
  // watching friends
  [[24, '#5ac8ff'], [52, '#c87aff'], [272, '#5ad87a'], [298, '#ff8a3a']].forEach(([x, c], k) => { const jy = state === 'catch' ? Math.abs(Math.sin(clock * 8 + k)) * 4 : 0; PP.rect(x - 5, GY - 16 - jy, 10, 12, c); PP.rect(x - 4, GY - 26 - jy, 8, 9, '#f0c8a0'); PP.rect(x - 4, GY - 27 - jy, 8, 3, ['#5a3a1a', '#2a1a0a', '#ffd23f', '#c84a2a'][k]); PP.rect(x - 2, GY - 23 - jy, 1, 1, K); PP.rect(x + 1, GY - 23 - jy, 1, 1, K); PP.rect(x - 4, GY - 4, 3, 4, '#3a3a5a'); PP.rect(x + 1, GY - 4, 3, 4, '#3a3a5a');
    g.fillStyle = CANDY[k + 1]; g.beginPath(); g.moveTo(x - 3, GY - 27 - jy); g.lineTo(x + 3, GY - 27 - jy); g.lineTo(x, GY - 36 - jy); g.fill(); }); }
function pinata(x, y, a) { const c = P.c, sh = wob > 0 ? Math.sin(wob * 30) * wob * .3 : 0; g.save(); g.translate(x, y); g.rotate(a * .5 + sh); const crack = 1 - hp / P.hp;
  const stripe = (w, h) => { for (let k = -h; k < h; k += 4) PP.rect(-w, k, w * 2, 2, (k / 4 & 1) ? c[0] : c[1]); };
  if (P.n === 'STAR') { g.fillStyle = c[0]; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 7 : 16; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.fill(); for (let q = 0; q < 5; q++) { const an = -Math.PI / 2 + q * Math.PI * 2 / 5; PP.rect(Math.cos(an) * 16 - 1, Math.sin(an) * 16, 2, 6, CANDY[q]); } }
  else if (P.n === 'FISH') { stripe(14, 8); g.fillStyle = c[1]; g.beginPath(); g.moveTo(12, 0); g.lineTo(22, -8); g.lineTo(22, 8); g.fill(); PP.rect(-10, -3, 3, 3, K); }
  else if (P.n === 'LLAMA') { stripe(12, 6); PP.rect(6, -20, 6, 16, c[0]); PP.rect(6, -22, 9, 6, c[0]); PP.rect(12, -20, 1, 1, K); PP.rect(6, -25, 2, 3, c[1]); for (const lx of [-10, -4, 4, 9]) PP.rect(lx, 6, 3, 8, c[1]); }
  else if (P.n === 'CACTUS') { PP.rect(-6, -18, 12, 34, c[0]); PP.rect(-14, -6, 8, 5, c[0]); PP.rect(-14, -14, 5, 10, c[0]); PP.rect(6, -2, 8, 5, c[0]); PP.rect(10, -12, 5, 12, c[0]); for (let k = -16; k < 14; k += 6) PP.rect(-1, k, 2, 2, '#2a8a4a'); PP.rect(-4, -22, 8, 4, '#ff5a8a'); }
  else if (P.n === 'ROCKET') { stripe(8, 14); g.fillStyle = c[0]; g.beginPath(); g.moveTo(-8, -14); g.lineTo(8, -14); g.lineTo(0, -26); g.fill(); PP.rect(-14, 6, 6, 8, c[0]); PP.rect(8, 6, 6, 8, c[0]); PP.rect(-3, -6, 6, 6, '#5ac8ff'); PP.rect(-4, 14, 8, 3 + Math.floor(clock * 10) % 3, '#ffd23f'); }
  else { stripe(16, 8); PP.rect(12, -14, 10, 9, c[0]); PP.rect(20, -11, 3, 2, K); PP.rect(14, -18, 3, 4, c[1]); g.fillStyle = c[1]; g.beginPath(); g.moveTo(-4, -8); g.lineTo(4, -20); g.lineTo(8, -8); g.fill(); PP.rect(-22, 0, 8, 4, c[0]); for (const lx of [-12, -4, 6, 12]) PP.rect(lx, 8, 3, 6, c[0]); }
  if (crack > .2) { g.strokeStyle = K; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -4); g.lineTo(-2, 0); g.lineTo(-5, 4); if (crack > .5) { g.moveTo(4, -6); g.lineTo(1, -1); g.lineTo(5, 3); } if (crack > .75) { g.moveTo(-1, 6); g.lineTo(2, 10); } g.stroke(); }
  g.restore(); }
function kid() { const x = KX, y = GY; PP.rect(x - 6, y - 8, 4, 8, '#3a3a6a'); PP.rect(x + 2, y - 8, 4, 8, '#3a3a6a'); PP.rect(x - 7, y - 24, 14, 16, '#ff5a8a'); PP.rect(x - 6, y - 36, 12, 12, '#f0c8a0'); PP.rect(x - 6, y - 38, 12, 4, '#5a3a1a'); PP.rect(x - 6, y - 32, 12, 3, '#3a5ac8'); // blindfold
  g.fillStyle = '#5ac8ff'; g.beginPath(); g.moveTo(x - 6, y - 38); g.lineTo(x + 6, y - 38); g.lineTo(x, y - 50); g.fill(); PP.rect(x - 1, y - 52, 2, 2, '#ffd23f');
  const a = swingT < 0 ? -2.6 : -2.6 + Math.min(1, swingT / .14) * 2.0; g.save(); g.translate(x + 4, y - 20); g.rotate(a); PP.rect(0, -2, 6, 4, '#f0c8a0'); PP.rect(5, -2, 34, 4, '#c8884a'); PP.rect(30, -3, 10, 6, '#b8783a'); g.restore(); }
function bag() { const x = bagX; PP.rect(x - 14, GY - 18, 28, 18, '#c84a3a'); PP.rect(x - 16, GY - 20, 32, 4, '#a83a2a'); PP.rect(x - 4, GY - 12, 8, 6, '#ffd23f'); }
function render() { if (!P) P = PARTIES[0]; room(); if (state === 'menu') return menu();
  if (state === 'play' || (state === 'done' && hp > 0)) { const pivot = 176 + P.drift * Math.sin(t * .7); g.strokeStyle = '#6a4a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(pivot, 0); g.lineTo(px, py - 14); g.stroke(); pinata(px, py, ang); }
  if (state === 'play') { g.strokeStyle = '#ffffffaa'; g.setLineDash([2, 3]); g.beginPath(); g.ellipse(HZ.x, HZ.y, 25, 18, 0, 0, 7); g.stroke(); g.setLineDash([]); kid(); }
  candies.forEach(c => { PP.rect(c.x - 2 * c.s, c.y - 2 * c.s, 4 * c.s, 3 * c.s, c.c); PP.rect(c.x - 3 * c.s, c.y - 1.5 * c.s, 1 * c.s, 2 * c.s, c.c); PP.rect(c.x + 2 * c.s, c.y - 1.5 * c.s, 1 * c.s, 2 * c.s, c.c); });
  if (state === 'catch' || (state === 'done' && hp <= 0)) bag();
  PP.drawParts(); if (hitFlash > 0) { g.fillStyle = `rgba(255,255,255,${hitFlash * 3})`; g.fillRect(0, 0, W, H); }
  pops.forEach(p => PP.text(p.s, p.x, p.y - (1.5 - p.t) * 8, { a: 'c', c: p.c, sh: K }));
  PP.text(P.n + ' PINATA', 8, 40, { c: '#8a3a2a' }); PP.rect(8, 50, 60, 6, '#00000033'); PP.rect(8, 50, 60 * Math.max(0, hp) / P.hp, 6, '#ff5a5a'); PP.text('SWINGS ' + swings, 8, 60, { c: K });
  PP.text('CANDY ' + score, 312, 40, { a: 'r', c: '#8a3a2a' }); if (state === 'catch') PP.text('CATCH THE CANDY ' + Math.ceil(catchT), W / 2, 60, { a: 'c', c: '#c84a3a', sh: '#fff' });
  if (state === 'play' && swings === P.swings) PP.text(PP.isTouch ? 'TAP TO SWING WHEN IT CROSSES THE RING' : 'SPACE OR CLICK TO SWING WHEN IT CROSSES THE RING', W / 2, 190, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(42,26,26,.8)'; g.fillRect(0, 0, W, H); const r = result; PP.text(r.burst ? 'PARTY TIME!' : 'OUT OF SWINGS', W / 2, 30, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('CANDY ' + score + (r.burst ? '   CAUGHT ' + Math.round(r.pct * 100) + ' PERCENT' : ''), W / 2, 52, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#5a4a4a'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 74 + Math.sin(an) * rr); } g.fill(); }
    PP.text('BURST IT, KEEP 3 SWINGS, CATCH MOST CANDY', W / 2, 90, { a: 'c', c: '#ffd8a8' }); const nx = r.burst && pi < PARTIES.length - 1;
    if (nx && PP.button('NEXT', 40, 108, 76, 22, { fill: '#ffd23f' })) start(pi + 1); if (PP.button('AGAIN', nx ? 122 : 82, 108, 76, 22, { fill: r.burst ? '#f4f4f4' : '#ffd23f' })) start(pi); if (PP.button('MENU', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; } }
function menu() { PP.text('PINATA PARTY', W / 2, 40, { a: 'c', s: 3, c: '#ff5a8a', sh: '#fff' });
  PARTIES.forEach((pp, i) => { const x = 14 + (i % 3) * 100, y = 70 + Math.floor(i / 3) * 54, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#fff4e8' })) start(i);
    if (open) { PP.text(pp.n, x + 46, y + 7, { a: 'c', c: '#c84a3a' }); for (let k = 0; k < 3; k++) PP.rect(x + 34 + k * 9, y + 19, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000022'); PP.text(S.best[i] ? 'BEST ' + S.best[i] : pp.swings + ' SWINGS', x + 46, y + 32, { a: 'c', c: K }); } }); }
PP.loop(update, render);

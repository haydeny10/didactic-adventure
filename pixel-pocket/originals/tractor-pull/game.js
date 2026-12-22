/* Tractor Pull - an original Pixel Pocket pulling contest game */
const W = 320, H = 200;
PP.screen(W, H, '#6a8ac8');
const g = PP.x, K = '#1a1410', GY = 160, PXM = 6, FULL = 100;
const EVENTS = [
  { n: 'COUNTY FAIR', wt: 1, grip: 1, riv: [62, 72, 80], sky: ['#6a9ae8', '#b8d8f8'] },
  { n: 'FARM SHOW', wt: 1.12, grip: 1, riv: [70, 79, 86], sky: ['#5a8ad8', '#a8c8f0'] },
  { n: 'MUD BOWL', wt: 1.15, grip: .8, riv: [66, 76, 84], sky: ['#7a8aa8', '#c8c8c8'] },
  { n: 'STATE PULL', wt: 1.3, grip: 1, riv: [70, 78, 85], sky: ['#e89a5a', '#f8d8a0'] },
  { n: 'NIGHT PULL', wt: 1.42, grip: 1, riv: [72, 80, 87], sky: ['#1a2a5a', '#3a4a8a'] },
  { n: 'CHAMPIONSHIP', wt: 1.55, grip: .95, riv: [75, 83, 90], sky: ['#4a7ad8', '#98c8f8'] },
];
const GEARS = [3.2, 5.8, 8.6, 11.5], RIVALS = ['BIG RED', 'OLD BLUE', 'GOLDIE'], RCOL = ['#d83a3a', '#3a6ad8', '#e8b83a'];
const UPG = [{ n: 'ENGINE', c: [40, 90, 160] }, { n: 'TYRES', c: [30, 70, 130] }, { n: 'FRONT WEIGHTS', c: [30, 70, 130] }];
let S = PP.load('tractor-pull', { open: 1, coins: 0, up: [0, 0, 0], best: [] });
let chkX = 0, state = 'menu', ev = 0, x, v, gear, rpm, lift, liftV, spin, t, clock = 0, msg = '', msgT = 0, result = null, ctl = null, rivals, smoke = [], dust = [], stopT, tipped, shiftCD = 0, shiftMsg = '';
function start(i) { ev = i; x = 0; v = 0; gear = 0; rpm = 0; lift = 0; liftV = 0; spin = 0; t = 0; stopT = 0; chkX = 0; tipped = false; smoke = []; dust = []; shiftCD = 0;
  const E = EVENTS[i]; rivals = E.riv.map((d, k) => ({ n: RIVALS[k], d: Math.min(FULL, d + (Math.random() - .5) * 8) })); state = 'count'; stopT = 2.4; PP.sfx('click'); }
const power = () => 1 + S.up[0] * .13, grip = () => (1 + S.up[1] * .14) * EVENTS[ev].grip, ballast = () => 1 + S.up[2] * .2;
const torque = r => r < .2 ? .55 + r : r < .9 ? .75 + (r - .2) * .35 : r < 1.02 ? 1 - (r - .9) * 3 : .1;
function shift() { if (gear >= GEARS.length - 1 || shiftCD > 0) return; const r = rpm; gear++; shiftCD = .35;
  if (r > .82 && r < 1.0) { shiftMsg = 'PERFECT SHIFT'; v += .35; PP.sfx('power'); } else if (r < .6) { shiftMsg = 'TOO EARLY'; PP.sfx('hit'); } else { shiftMsg = 'GOOD SHIFT'; PP.sfx('click'); } msgT = 1; msg = shiftMsg; }
function downshift() { if (gear <= 0 || shiftCD > 0) return; gear--; shiftCD = .35; msg = 'DOWN TO GEAR ' + (gear + 1); msgT = .8; PP.sfx('click'); }
const MUS_G = PP.genSong('tractor-pull', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state === 'count') { stopT -= dt; if (Math.ceil(stopT) !== Math.ceil(stopT + dt) && stopT > 0) PP.sfx('tick'); if (stopT <= 0) { state = 'pull'; PP.sfx('power'); msg = 'GO!'; msgT = .8; } return; }
  if (state !== 'pull') return;
  t += dt; if (shiftCD > 0) shiftCD -= dt;
  const c = ctl ? ctl() : { gas: PP.down('Space', 'ArrowRight', 'KeyD', 'gas') || (PP.ptr.down && !PP.isTouch && PP.ptr.y < 140), sh: PP.hit('ArrowUp', 'KeyW', 'ShiftLeft', 'ShiftRight', 'shift'), dn: PP.hit('ArrowDown', 'KeyS', 'down') };
  if (c.sh) shift(); if (c.dn) downshift();
  const E = EVENTS[ev], gv = GEARS[gear];
  const targetRpm = Math.min(1.08, v / gv + (spin > 0 ? .3 : 0) + (c.gas ? .03 : 0)); rpm += (targetRpm - rpm) * Math.min(1, dt * 8);
  let F = c.gas ? torque(rpm) * power() * 9 * (GEARS[0] / gv) ** .55 : 0;
  const G = 7.2 * grip(); if (F > G) { spin = Math.min(1, spin + dt * 3); F = G * .75; } else spin = Math.max(0, spin - dt * 4);
  const drag = E.wt * (2 + 3.5 * Math.min(1, x / FULL) ** 1.4) + v * .25;
  v += (F - drag) * dt * .9; if (v < 0) v = 0; x += v * dt;
  // front end lift from traction force
  const lt = Math.max(0, (F + drag * .55 - 6.2 * ballast()) * .16); liftV += ((lt - lift) * 9 - liftV * 4) * dt; lift += liftV * dt; if (lift < 0) { lift = 0; if (liftV < -.3) PP.sfx('tick'); liftV = 0; }
  if (lift > .5) { tipped = true; msg = 'TOO MUCH LIFT - PULL OVER'; msgT = 3; PP.sfx('boom'); PP.shake(5); return end(); }
  if (c.gas && Math.random() < dt * (8 + rpm * 20)) smoke.push({ x: x * PXM + 30, y: GY - 40 - lift * 30, t: 1.2, s: 2 + rpm * 2 });
  if ((spin > .1 || v > 1) && Math.random() < dt * (spin * 40 + v * 2)) dust.push({ x: x * PXM - 6, y: GY - 2, vx: -20 - Math.random() * 30, vy: -10 - Math.random() * 25, t: .8 });
  smoke.forEach(s => { s.t -= dt; s.y -= 18 * dt; s.x -= 8 * dt; s.s += dt * 4; }); smoke = smoke.filter(s => s.t > 0);
  dust.forEach(d => { d.t -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 60 * dt; }); dust = dust.filter(d => d.t > 0);
  if (x >= FULL) { x = FULL; msg = 'FULL PULL!'; msgT = 3; return end(); }
  if (x > 2) { if (x - chkX > .6) { chkX = x; stopT = 0; } else { stopT += dt; if (stopT > 2.5 || v < .05 && stopT > .8) { msg = 'THE SLED STOPPED'; msgT = 2; return end(); } } }
}
function end() { const d = Math.round(x * 100) / 100, full = d >= FULL; const all = rivals.map(r => ({ n: r.n, d: r.d, me: false })).concat([{ n: 'YOU', d, me: true, full, tt: t }]);
  all.sort((a, b) => b.d - a.d || (a.me ? -1 : 1)); const place = all.findIndex(a => a.me) + 1; const earned = [0, 80, 50, 30, 15][place] + (full ? 40 : 0);
  S.coins += earned; if (place === 1) S.open = Math.max(S.open, ev + 2); if (!S.best[ev] || d > S.best[ev]) S.best[ev] = d; PP.save('tractor-pull', S);
  result = { d, full, place, all, earned }; state = 'done'; PP.sfx(place === 1 ? 'win' : place <= 2 ? 'coin' : 'lose'); if (place === 1) PP.burst(160, 80, 40, ['#ffd23f', '#fff', '#5ad87a'], 120, 1, 60); }
// ---------- drawing ----------
function tractor(px, py, ang, col, wheelA) { g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(-ang);   // pivot on the back wheel
  // body
  PP.rect(-4, -22, 34, 10, col); PP.rect(-4, -22, 34, 2, '#ffffff44'); PP.rect(14, -30, 18, 10, col); PP.rect(26, -26, 6, 4, '#ffd23f');
  PP.rect(-6, -36, 16, 16, '#2a2a2a'); PP.rect(-4, -34, 12, 10, '#8ac8e8'); PP.rect(-4, -34, 12, 2, '#c8e8f8'); PP.rect(-7, -38, 18, 3, col);
  PP.rect(18, -42, 3, 12, '#3a3a3a'); PP.rect(17, -43, 5, 2, '#5a5a5a');
  PP.rect(-12, -14, 8, 3, '#5a5a5a'); // hitch
  // wheels
  const wheel = (wx, wy, r) => { g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(wx, wy, r, 0, 7); g.fill(); g.fillStyle = '#e8c83a'; g.beginPath(); g.arc(wx, wy, r * .45, 0, 7); g.fill(); g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = wheelA + k * Math.PI / 4; g.beginPath(); g.moveTo(wx + Math.cos(a) * r * .7, wy + Math.sin(a) * r * .7); g.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); g.stroke(); } };
  wheel(0, -11, 11); wheel(28, -6, 6);
  g.restore(); }
function sled(px) { px = Math.round(px); PP.rect(px - 60, GY - 10, 56, 6, '#8a8a96'); PP.rect(px - 62, GY - 6, 60, 4, '#5a5a66'); PP.rect(px - 64, GY - 4, 8, 4, '#3a3a46');
  const bx = px - 52 + Math.min(1, x / FULL) * 34; PP.rect(bx, GY - 24, 16, 14, '#c8c8d0'); PP.rect(bx + 2, GY - 22, 12, 3, '#e8e8f0'); PP.text('T', bx + 6, GY - 18, { c: '#5a5a66' });
  PP.rect(px - 6, GY - 12, 10, 2, '#3a3a3a'); }
function render() {
  const E = EVENTS[ev], cam = (x || 0) * PXM - 110;
  const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, E.sky[0]); sky.addColorStop(1, E.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, GY);
  if (ev === 4) for (let i = 0; i < 40; i++) PP.rect((i * 71) % W, (i * 37) % 80, 1, 1, '#fff');
  // stands with crowd
  const so = -(cam * .5) % 64; for (let sx = so - 64; sx < W + 64; sx += 64) { PP.rect(sx, 92, 60, 40, '#5a5a6a'); for (let r = 0; r < 4; r++) { PP.rect(sx, 96 + r * 9, 60, 2, '#3a3a4a'); for (let k = 0; k < 10; k++) { const ci = (k * 7 + r * 3 + Math.floor((sx - so) / 64) * 5) & 7, hop = Math.sin(clock * 8 + k + r) > .7 && state === 'pull' ? 1 : 0; PP.rect(sx + 3 + k * 6, 90 + r * 9 - hop, 4, 5, ['#e85a5a', '#5a8ae8', '#ffd23f', '#5ad87a', '#fff', '#e89a5a', '#c87ad8', '#3a3a3a'][ci]); PP.rect(sx + 4 + k * 6, 87 + r * 9 - hop, 2, 2, '#f0c8a0'); } } }
  for (let sx = (-(cam * .5) % 40) - 40; sx < W + 40; sx += 40) { PP.rect(sx + 18, 70, 2, 22, '#3a3a3a'); PP.rect(sx + 10, 66, 18, 5, '#f8f8f8'); }
  // track
  PP.rect(0, 132, W, GY - 132, '#3a7a3a'); PP.rect(0, 136, W, 2, '#f8f8f8'); PP.rect(0, GY - 8, W, H - GY + 8, '#8a5a32'); PP.rect(0, GY - 8, W, 2, '#a8703a');
  for (let i = 0; i < 60; i++) PP.rect(((i * 53 - cam) % W + W) % W, GY - 4 + (i * 7) % 40, 2, 1, '#6a4422');
  for (let m = 0; m <= FULL; m += 10) { const sx = m * PXM - cam; if (sx < -20 || sx > W + 20) continue; PP.rect(sx, GY - 30, 2, 22, m === FULL ? '#e83a3a' : '#fff'); PP.text(String(m), sx + 1, GY - 40, { a: 'c', c: m === FULL ? '#e83a3a' : '#fff', sh: K }); }
  { const fx = FULL * PXM - cam + 40; if (fx < W + 40) for (let yy = 0; yy < 4; yy++) for (let k = 0; k < 3; k++) PP.rect(fx - 30 + k * 4 + (yy % 2) * 2, GY - 52 + yy * 3, 3, 3, (k + yy) % 2 ? '#fff' : K); }
  rivals && result && result.all && 0;
  if (state === 'menu') return menu(); if (state === 'shop') return shop();
  const tx = x * PXM - cam; sled(tx - 8); dust.forEach(d => PP.rect(d.x - cam, d.y, 3, 3, 'rgba(160,110,60,' + d.t + ')'));
  tractor(tx, GY - 2, lift, '#3aa84a', -x * 1.4 - spin * clock * 10);
  smoke.forEach(s => { g.fillStyle = 'rgba(40,40,40,' + Math.min(.6, s.t * .5) + ')'; g.beginPath(); g.arc(s.x - cam, s.y, s.s, 0, 7); g.fill(); });
  PP.drawParts();
  // HUD
  PP.rect(0, 0, W, 34, 'rgba(26,20,16,.75)');
  PP.text(E.n, 6, 4, { c: '#ffd23f' }); PP.text((x || 0).toFixed(1) + ' M', 6, 16, { c: '#fff', s: 1 });
  PP.text('GEAR ' + (gear + 1), 90, 4, { c: '#fff' }); PP.text('RPM', 90, 16, { c: '#c8c8c8' }); PP.rect(112, 16, 80, 7, '#2a2a2a'); PP.rect(112 + 80 * .82, 16, 80 * .18, 7, '#2a6a2a'); PP.rect(112, 16, 80 * Math.min(1, rpm), 7, rpm > 1 ? '#ff3a3a' : rpm > .82 ? '#5ad87a' : '#ffd23f');
  PP.text('LIFT', 200, 4, { c: '#c8c8c8' }); PP.rect(200, 16, 54, 7, '#2a2a2a'); PP.rect(200, 16, 54 * Math.min(1, lift / .5), 7, lift > .35 ? '#ff3a3a' : lift > .2 ? '#ffd23f' : '#5ad87a');
  PP.text('GRIP', 262, 4, { c: '#c8c8c8' }); PP.rect(262, 16, 52, 7, '#2a2a2a'); PP.rect(262, 16, 52 * (1 - spin), 7, spin > .4 ? '#ff9a3a' : '#5ad87a');
  // rival marks along the track
  if (rivals) rivals.forEach((r, k) => { const sx = r.d * PXM - cam; if (sx > -10 && sx < W + 10) { PP.rect(sx, GY - 6, 2, 8, RCOL[k]); PP.text(r.n, sx, GY + 6 + k * 9, { a: 'c', c: RCOL[k], sh: K }); } });
  if (state === 'count') PP.text(stopT > .5 ? String(Math.ceil(stopT - .4)) : 'GO!', W / 2, 60, { a: 'c', s: 3, c: '#fff', sh: K });
  if (msgT > 0 && state !== 'count') PP.text(msg, W / 2, 46, { a: 'c', s: 1, c: msg.includes('PERFECT') || msg.includes('FULL') ? '#5ad87a' : msg.includes('EARLY') || msg.includes('LIFT') ? '#ff9a6a' : '#fff', sh: K });
  if (state === 'pull' && t < 4) PP.text(PP.isTouch ? 'HOLD GAS - SHIFT UP IN THE GREEN' : 'HOLD SPACE FOR GAS - UP AND DOWN TO SHIFT GEARS', W / 2, 58, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(26,20,16,.8)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.full ? 'FULL PULL!' : r.d.toFixed(2) + ' M', W / 2, 18, { a: 'c', s: 2, c: r.full ? '#5ad87a' : '#fff', sh: K });
    r.all.forEach((a, k) => PP.text((k + 1) + '. ' + a.n + '   ' + (a.d >= FULL ? 'FULL PULL' : a.d.toFixed(2) + ' M'), W / 2, 46 + k * 11, { a: 'c', c: a.me ? '#ffd23f' : '#c8c8c8' }));
    PP.text('+' + r.earned + ' COINS', W / 2, 94, { a: 'c', c: '#ffd23f' }); PP.text(r.place === 1 ? (ev < EVENTS.length - 1 ? 'YOU WIN - NEXT EVENT UNLOCKED' : 'YOU ARE THE CHAMPION!') : 'WIN TO UNLOCK THE NEXT EVENT - TRY AN UPGRADE', W / 2, 106, { a: 'c', c: r.place === 1 ? '#5ad87a' : '#ffb86a' });
    if (PP.button('UPGRADES', 34, 122, 76, 22, { fill: '#9fe0ff' })) state = 'shop';
    if (PP.button(r.place === 1 && ev < EVENTS.length - 1 ? 'NEXT EVENT' : 'PULL AGAIN', 122, 122, 76, 22, { fill: '#ffd23f' })) start(r.place === 1 && ev < EVENTS.length - 1 ? ev + 1 : ev);
    if (PP.button('EVENTS', 210, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'pull' || state === 'count') && PP.isTouch) PP.drawV();
}
function shop() { g.fillStyle = 'rgba(26,20,16,.8)'; g.fillRect(0, 0, W, H);
  PP.text('GARAGE', W / 2, 10, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('COINS ' + S.coins, W / 2, 32, { a: 'c', c: '#ffd23f' });
  UPG.forEach((u, i) => { const y = 46 + i * 36, lv = S.up[i], cost = u.c[lv]; PP.text(u.n, 40, y + 6, { c: '#fff' }); for (let k = 0; k < 3; k++) PP.rect(40 + k * 12, y + 18, 10, 6, k < lv ? '#5ad87a' : '#3a3a3a');
    if (lv < 3) { if (PP.button('BUY ' + cost, 200, y + 2, 80, 22, { disabled: S.coins < cost, fill: '#ffd23f' })) { S.coins -= cost; S.up[i]++; PP.save('tractor-pull', S); PP.sfx('coin'); } } else PP.text('MAX', 240, y + 8, { a: 'c', c: '#5ad87a' }); });
  PP.text('ENGINE PULLS HARDER - TYRES GRIP BETTER - WEIGHTS KEEP THE FRONT DOWN', W / 2, 158, { a: 'c', c: '#c8c8c8' });
  if (PP.button('BACK', 120, 172, 80, 22)) state = result ? 'done' : 'menu'; }
function menu() { g.fillStyle = 'rgba(26,20,16,.45)'; g.fillRect(0, 0, W, H);
  PP.text('TRACTOR PULL', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K }); x = 0; tractor(146, 77, Math.max(0, Math.sin(clock * 2)) * .15, '#3aa84a', clock * 3);
  EVENTS.forEach((E, i) => { const bx = 14 + (i % 3) * 100, by = 82 + Math.floor(i / 3) * 42, open = i < S.open;
    if (PP.button(open ? E.n : 'LOCKED', bx, by, 92, 38, { disabled: !open, fill: '#ffd23f' })) { result = null; start(i); }
    if (open) PP.text(S.best[i] ? (S.best[i] >= FULL ? 'FULL PULL' : 'BEST ' + S.best[i].toFixed(1)) : 'NEW', bx + 46, by + 26, { a: 'c', c: '#7a4a1a' }); });
  if (PP.button('GARAGE ' + S.coins, 110, 168, 100, 24, { fill: '#9fe0ff' })) { result = null; state = 'shop'; } }
PP.vbuttons([{ k: 'shift', x: 4, y: 150, w: 44, h: 46, label: 'UP' }, { k: 'down', x: 52, y: 150, w: 44, h: 46, label: 'DOWN' }, { k: 'gas', x: 256, y: 150, w: 60, h: 46, label: 'GAS' }]);
PP.loop(update, render);

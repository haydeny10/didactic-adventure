/* Tractor Pull - an original Pixel Pocket pulling contest game */
const W = 320, H = 200;
const g = ART.start(W, H, '#6a8ac8'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const GY = 160, PXM = 6, FULL = 100;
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
/* the tractor is painted at triple size; 48,138 on the picture is the ground under the back wheel */
const bodyA = f => art('tpb' + f, 168, 150, c => { const l = ART.mix(f, '#ffffff', .5), d = ART.mix(f, '#102040', .38), X = u => 48 + u * 3, Y = v => 138 + v * 3, B = (u, v, w, h, q) => Q(c, X(u), Y(v), w * 3, h * 3, q);
  /* driver and cab */ B(-7, -28, 17, 14, K); B(-6, -27, 15, 12, d); B(-9, -45, 20, 5, K); B(-8, -44, 18, 3, f); B(-8, -44, 18, 1, l); [-6, 7].forEach(u => { B(u - .4, -41, 2.8, 14, K); B(u + .3, -41, 1.4, 14, l); }); B(-4, -41, 11, 13, '#8ad8f8'); tri(c, [[X(-4), Y(-28)], [X(-1), Y(-41)], [X(2), Y(-41)], [X(-1), Y(-28)]], '#d8f6ff'); oe(c, X(1), Y(-33), 8, 8, '#f8d0a8'); Q(c, X(1) + 4, Y(-34), 2, 4, K); el(c, X(1), Y(-36), 14, 3, K); el(c, X(1), Y(-36.6), 12, 2, '#f8dc88'); Q(c, X(1) - 7, Y(-39), 15, 8, '#f8dc88'); Q(c, X(1) - 7, Y(-37), 15, 3, '#f0483e'); B(-3, -30, 8, 4, '#3f6ad0');
  /* chimney */ B(22.4, -47, 4.2, 18, K); B(23, -46, 3, 16, '#8a94b8'); B(23, -46, 1, 16, '#dce6ff'); B(21.4, -42, 6, 6, K); B(22, -41, 5, 4, '#5a6494');
  /* bonnet */ tri(c, [[X(8), Y(-32)], [X(31), Y(-30)], [X(35), Y(-27)], [X(35), Y(-14)], [X(8), Y(-14)]], K); tri(c, [[X(8), Y(-31)], [X(30.6), Y(-29.2)], [X(34), Y(-26.6)], [X(34), Y(-15)], [X(8), Y(-15)]], f); tri(c, [[X(8), Y(-31)], [X(30.6), Y(-29.2)], [X(34), Y(-26.6)], [X(8), Y(-28.6)]], l); B(9, -23, 20, 2, '#ffd23f'); [11, 14, 17, 20].forEach(u => B(u, -20, 1.6, 4, d)); B(30, -26, 5.4, 11, K); [-25, -22.6, -20.2, -17.8].forEach(v => B(31, v, 3.4, 1.2, '#8a94b8')); oe(c, X(32), Y(-28), 5, 4, '#fff4b0');
  /* frame, weights, hitch */ B(-6, -15, 38, 5, K); B(-5, -14, 36, 3, '#5a5f84'); B(33, -17, 7, 9, K); [34, 36, 38].forEach(u => { B(u, -16, 1.4, 7, '#f0483e'); B(u, -16, 1.4, 1, '#ff9a88'); }); B(-15, -14, 12, 4, K); B(-14, -13, 10, 2, '#8a94b8');
  /* back mudguard */ for (let a = 3.3; a < 5.75; a += .03) { el(c, X(0) + Math.cos(a) * 45, Y(-13) + Math.sin(a) * 45, 5, 5, K); } for (let a = 3.33; a < 5.72; a += .03) { el(c, X(0) + Math.cos(a) * 45, Y(-13) + Math.sin(a) * 45, 3, 3, f); el(c, X(0) + Math.cos(a) * 46.5, Y(-13) + Math.sin(a) * 46.5, 1, 1, l); } });
const wheelA2 = r => art('tpw' + r, r * 6 + 12, r * 6 + 12, c => { const M = r * 3 + 6, R2 = r * 3, n = r > 9 ? 16 : 10; for (let k = 0; k < n; k++) { const a = k / n * 6.2832; line(c, M + Math.cos(a) * R2 * .8, M + Math.sin(a) * R2 * .8, M + Math.cos(a + .1) * (R2 + 1), M + Math.sin(a + .1) * (R2 + 1), K, r > 9 ? 8 : 6); } el(c, M, M, R2 - 1, R2 - 1, K); el(c, M, M, R2 - 3, R2 - 3, '#46425e'); for (let k = 0; k < n; k++) { const a = k / n * 6.2832; line(c, M + Math.cos(a) * R2 * .66, M + Math.sin(a) * R2 * .66, M + Math.cos(a + .1) * (R2 - 2), M + Math.sin(a + .1) * (R2 - 2), '#6e6a8c', 3); } el(c, M, M, R2 * .56, R2 * .56, K); el(c, M, M, R2 * .5, R2 * .5, '#ffc22b'); el(c, M - R2 * .1, M - R2 * .14, R2 * .3, R2 * .24, '#fff0a0'); for (let k = 0; k < 5; k++) { const a = k * 1.2566; el(c, M + Math.cos(a) * R2 * .33, M + Math.sin(a) * R2 * .33, r > 9 ? 3 : 2, r > 9 ? 3 : 2, '#a8641a'); } el(c, M, M, R2 * .13, R2 * .13, K); });
function tractor(px, py, ang, col, wa) { ART.shade(px + 12, GY > py ? py + 1.6 : py, 30, 2.6, .35); g.save(); g.translate(px, py); g.rotate(-ang); g.imageSmoothingEnabled = false; ART.put(wheelA2(7), 28, -7, 1 / 3, { rot: wa * 1.8 }); g.drawImage(bodyA(col), -16, -46 + (state === 'pull' ? Math.sin(clock * 50) * .25 : 0), 56, 50); ART.put(wheelA2(13), 0, -13, 1 / 3, { rot: wa }); g.restore(); }
const sledA = art('tpsled', 204, 90, c => { /* rails */ Q(c, 6, 54, 192, 18, K); Q(c, 9, 57, 186, 12, '#f0483e'); Q(c, 9, 57, 186, 4, '#ff9a88'); for (let x = 16; x < 190; x += 22) tri(c, [[x, 69], [x + 8, 61], [x + 16, 61], [x + 8, 69]], '#ffffff'); /* pan */ tri(c, [[128, 72], [200, 72], [190, 88], [122, 88]], K); tri(c, [[131, 74], [196, 74], [188, 85], [126, 85]], '#8a94b8'); Q(c, 131, 74, 64, 3, '#dce6ff'); [24, 58].forEach(x => { el(c, x, 74, 14, 14, K); el(c, x, 74, 11, 11, '#46425e'); el(c, x, 74, 6, 6, '#ffc22b'); el(c, x, 74, 2, 2, K); }); /* tower */ Q(c, 176, 8, 10, 48, K); Q(c, 178, 10, 6, 46, '#8a94b8'); Q(c, 150, 6, 40, 20, K); Q(c, 152, 8, 36, 16, '#ffc22b'); Q(c, 152, 8, 36, 4, '#fff0a0'); });
const loadA = art('tpload', 60, 54, c => { Q(c, 0, 0, 60, 54, K); Q(c, 3, 3, 54, 48, '#7480ac'); Q(c, 3, 3, 54, 6, '#c4d0f4'); Q(c, 3, 42, 54, 9, '#525c88'); [[8, 14], [48, 14], [8, 36], [48, 36]].forEach(p => el(c, p[0], p[1], 2, 2, '#c4d0f4')); });
function sled(px) { ART.shade(px - 34, GY + .6, 36, 2.4, .35); const bx = px - 58 + Math.min(1, x / FULL) * 32; g.drawImage(loadA, bx, GY - 25, 20, 18); PP.text('T', bx + 10, GY - 20, { a: 'c', c: '#fff', sh: K }); g.drawImage(sledA, px - 67, GY - 29, 68, 30); for (let q = 0; q < 3; q++) { PP.rect(px - 1 + q * 3, GY - 12.6, 2.6, 2.4, K); PP.rect(px - .4 + q * 3, GY - 12, 1.4, 1.2, '#c4ccec'); } }
const dirtA = m => art('tpdirt' + m, 640, 144, c => { const f = m ? '#7a5638' : '#b07848', l = m ? '#94704c' : '#cc9660', d = m ? '#5c3e2c' : '#8c5a38', r = ART.rnd(8); Q(c, 0, 0, 640, 144, f); Q(c, 0, 0, 640, 3, K); Q(c, 0, 3, 640, 4, l); for (let y = 18; y < 144; y += 15) for (let x = 0; x < 640; x += 2) { const q = Math.round(Math.sin(x * Math.PI / 80 + y) * 1.4); Q(c, x, y + q, 2, 3, d); Q(c, x, y + 3 + q, 2, 2, l); } for (let k = 0; k < 420; k++) Q(c, r() * 640, 8 + r() * 134, 3, 2, k % 2 ? l : d); for (let k = 0; k < 30; k++) { const x = r() * 640, y = 14 + r() * 124; el(c, x, y, 4, 3, d); el(c, x, y - 1, 3, 2, l); } if (m) for (let k = 0; k < 9; k++) { const x = 30 + r() * 580, y = 40 + r() * 90; el(c, x, y, 34, 8, d); el(c, x, y, 30, 6, '#8aa0b8'); el(c, x - 8, y - 2, 12, 1, '#dcecf8'); } });
const fieldA = n => art('tpfield' + n, 640, 48, c => { const r = ART.rnd(4), f = n ? '#2c6a5a' : '#5cb450', l = n ? '#4a9474' : '#8ae06a'; Q(c, 0, 0, 640, 48, f); Q(c, 0, 0, 640, 2, l); for (let k = 0; k < 300; k++) { const x = r() * 640, y = 6 + r() * 40; line(c, x, y, x + 1, y - 4, k % 2 ? l : ART.mix(f, '#103040', .3)); } for (let x = 0; x < 640; x += 64) { Q(c, x, 4, 5, 26, K); Q(c, x + 1, 5, 3, 24, '#ffffff'); } [10, 20].forEach(y => { Q(c, 0, y - 1, 640, 5, K); Q(c, 0, y, 640, 3, '#ffffff'); }); });
function render() { ART.pace();
  const E = EVENTS[ev], cam = (x || 0) * PXM - 110, nt = ev === 4, dk = ev === 3, mud = ev === 2;
  ART.bg('tpsky' + ev, c => { ART.sky(c, 0, 0, W, 120, nt ? '#14184a' : dk ? '#f08a5a' : mud ? '#7a94bc' : ART.mix(E.sky[0], '#2a7af0', .25), nt ? '#4a4a9a' : dk ? '#ffe0a0' : mud ? '#d8e0ea' : '#d4f2ff', 16); const r = ART.rnd(6); if (nt) for (let k = 0; k < 90; k++) Q(c, r() * W, r() * 80, 1, 1, k % 4 ? '#a8a8f0' : '#ffffff'); if (!mud) { el(c, 262, 58, 15, 15, nt ? '#8a8ac8' : '#ffeeb0'); el(c, 262, 58, 12, 12, nt ? '#fff4d0' : '#fffbe4'); } });
  for (let i = 0; i < 4; i++) ART.put(ART.deco('cloud'), ((i * 113 - cam * .05 + clock * 3) % 420 + 420) % 420 - 50, 46 + (i * 23) % 30, .7 + i % 2 * .3, { a: nt ? .25 : .9 }); ART.roll(ART.hills('tpa' + (nt ? 1 : 0), nt ? '#2c3a7a' : '#8accb0', { y: 90, trees: 'round', size: 7 }), cam * .12 + 400, 48); ART.roll(ART.hills('tpb' + (nt ? 1 : 0), nt ? '#243068' : '#6abc78', { y: 110, trees: 'round', size: 9, n: 26 }), cam * .22 + 500, 52);
  // light towers, crowd, fence
  for (let sx = -(((cam * .5) % 160) + 160) % 160 + 20; sx < W + 40; sx += 160) { PP.rect(sx - 1.6, 62, 3.2, 40, K); PP.rect(sx - .9, 62, 1.8, 40, '#a4b0dc'); PP.rect(sx - 12, 55, 24, 10, K); [-8, 0, 8].forEach(q => { el(g, sx + q, 60, 3, 3, '#fffbe0'); if (nt) ART.glow(sx + q, 60, 14, '#fff4b0', .6); }); }
  ART.roll(ART.crowd(), cam * .5 + 960, 98 + (state === 'pull' ? -Math.abs(Math.sin(clock * 7)) * 1.2 : 0)); ART.roll(fieldA(nt ? 1 : 0), cam * .8 + 960, 134); ART.roll(dirtA(mud ? 1 : 0), cam + 960, GY - 9, 50);
  for (let m = 0; m <= FULL; m += 10) { const sx = m * PXM - cam; if (sx < -20 || sx > W + 20) continue; const f = m === FULL; PP.rect(sx - 1.4, GY - 32, 2.8, 26, K); PP.rect(sx - .7, GY - 32, 1.4, 25, '#ffffff'); PP.rect(sx - 10, GY - 43, 20, 12, K); PP.rect(sx - 9, GY - 42, 18, 10, f ? '#f0483e' : '#ffffff'); PP.text(String(m), sx, GY - 40, { a: 'c', c: f ? '#fff' : K }); }
  { const fx = FULL * PXM - cam + 14; if (fx < W + 40) { for (let yy = 0; yy < 12; yy++) for (let k = 0; k < 2; k++) PP.rect(fx + k * 4, GY - 8 + yy * 4, 4, 4, (k + yy) % 2 ? '#fff' : K); } }
  rivals && result && result.all && 0;
  if (state === 'menu') return menu(); if (state === 'shop') return shop();
  const tx = x * PXM - cam; sled(tx - 8); tractor(tx, GY - 1, lift, '#3fb850', x * 1.4 + spin * clock * 10);
  dust.forEach(d => { g.fillStyle = (mud ? 'rgba(92,62,44,' : 'rgba(214,166,112,') + Math.min(.85, d.t) + ')'; g.beginPath(); g.arc(d.x - cam, d.y, 1.4 + (.8 - d.t) * 4, 0, 7); g.fill(); });
  smoke.forEach(s => { g.fillStyle = 'rgba(50,44,70,' + Math.min(.6, s.t * .5) + ')'; g.beginPath(); g.arc(s.x - cam - 5, s.y - 6, s.s, 0, 7); g.fill(); g.fillStyle = 'rgba(150,144,176,' + Math.min(.4, s.t * .35) + ')'; g.beginPath(); g.arc(s.x - cam - 6, s.y - 7, s.s * .55, 0, 7); g.fill(); });
  PP.drawParts();
  // HUD
  ART.hud(30, 'rgba(26,32,72,.86)');
  PP.text(E.n, 6, 4, { c: '#ffd23f' }); PP.text((x || 0).toFixed(1) + ' M', 6, 16, { c: '#fff', s: 1 });
  PP.text('GEAR ' + (gear + 1), 90, 4, { c: '#fff' }); PP.text('RPM', 90, 16, { c: '#c8c8c8' }); ART.bar(111, 15, 82, 9, 0, '#fff'); PP.rect(112 + 80 * .82, 16, 80 * .18, 7, '#2f8a4a'); ART.bar(111, 15, 82 * Math.max(.03, Math.min(1, rpm)), 9, 1, rpm > 1 ? '#ff3a3a' : rpm > .82 ? '#5ad87a' : '#ffd23f');
  PP.text('LIFT', 200, 4, { c: '#c8c8c8' }); ART.bar(200, 15, 54, 9, lift / .5, lift > .35 ? '#ff3a3a' : lift > .2 ? '#ffd23f' : '#5ad87a');
  PP.text('GRIP', 262, 4, { c: '#c8c8c8' }); ART.bar(262, 15, 52, 9, 1 - spin, spin > .4 ? '#ff9a3a' : '#5ad87a');
  // rival marks along the track
  if (rivals) rivals.forEach((r, k) => { const sx = r.d * PXM - cam; if (sx > -10 && sx < W + 10) { PP.rect(sx - 1, GY - 8, 3, 14, K); PP.rect(sx - .2, GY - 8, 1.4, 13, '#fff'); tri(g, [[sx + 1, GY - 9], [sx + 12, GY - 5], [sx + 1, GY - 1]], K); tri(g, [[sx + 1.4, GY - 7.6], [sx + 9.4, GY - 5], [sx + 1.4, GY - 2.4]], RCOL[k]); PP.text(r.n, sx, GY + 8 + k * 9, { a: 'c', c: ART.mix(RCOL[k], '#ffffff', .45), sh: K }); } });
  if (state === 'count') PP.text(stopT > .5 ? String(Math.ceil(stopT - .4)) : 'GO!', W / 2, 60, { a: 'c', s: 3, c: '#fff', sh: K });
  if (msgT > 0 && state !== 'count') PP.text(msg, W / 2, 46, { a: 'c', s: 1, c: msg.includes('PERFECT') || msg.includes('FULL') ? '#5ad87a' : msg.includes('EARLY') || msg.includes('LIFT') ? '#ff9a6a' : '#fff', sh: K });
  if (state === 'pull' && t < 4) PP.text(PP.isTouch ? 'HOLD GAS - SHIFT UP IN THE GREEN' : 'HOLD SPACE FOR GAS - UP AND DOWN TO SHIFT GEARS', W / 2, 58, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(26,28,70,.5)'); const r = result; ART.panel(24, 8, 272, 142); PP.rect(26, 10, 268, 24, r.place === 1 || r.full ? '#8ae06a' : '#ffd88a');
    PP.text(r.full ? 'FULL PULL!' : r.d.toFixed(2) + ' M', W / 2, 15, { a: 'c', s: 2, c: K });
    r.all.forEach((a, k) => PP.text((k + 1) + '. ' + a.n + '   ' + (a.d >= FULL ? 'FULL PULL' : a.d.toFixed(2) + ' M'), W / 2, 42 + k * 12, { a: 'c', c: a.me ? '#c8501a' : K }));
    PP.text('+' + r.earned + ' COINS', W / 2, 94, { a: 'c', c: '#a86a00' }); PP.text(r.place === 1 ? (ev < EVENTS.length - 1 ? 'YOU WIN - NEXT EVENT UNLOCKED' : 'YOU ARE THE CHAMPION!') : 'WIN TO GO ON - TRY AN UPGRADE', W / 2, 106, { a: 'c', c: r.place === 1 ? '#1f8a42' : '#5a5a8a' });
    if (PP.button('UPGRADES', 34, 122, 76, 22, { fill: '#9fe0ff' })) state = 'shop';
    if (PP.button(r.place === 1 && ev < EVENTS.length - 1 ? 'NEXT EVENT' : 'PULL AGAIN', 122, 122, 76, 22, { fill: '#8ae06a' })) start(r.place === 1 && ev < EVENTS.length - 1 ? ev + 1 : ev);
    if (PP.button('EVENTS', 210, 122, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'pull' || state === 'count') && PP.isTouch) PP.drawV();
}
function shop() { PP.rect(0, 0, W, H, 'rgba(26,28,70,.6)');
  PP.text('GARAGE', W / 2, 10, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('COINS ' + S.coins, W / 2, 32, { a: 'c', c: '#ffd23f' });
  UPG.forEach((u, i) => { const y = 46 + i * 36, lv = S.up[i], cost = u.c[lv]; ART.panel(30, y - 3, 260, 32); PP.text(u.n, 40, y + 4, { c: K }); for (let k = 0; k < 3; k++) { PP.rect(40 + k * 15, y + 15, 13, 9, K); PP.rect(41 + k * 15, y + 16, 11, 7, k < lv ? '#5ad87a' : '#d0c8b8'); }
    if (lv < 3) { if (PP.button('BUY ' + cost, 200, y + 2, 80, 22, { disabled: S.coins < cost, fill: '#ffd23f' })) { S.coins -= cost; S.up[i]++; PP.save('tractor-pull', S); PP.sfx('coin'); } } else PP.text('MAX', 240, y + 9, { a: 'c', c: '#1f8a42' }); });
  PP.text('WEIGHTS KEEP THE FRONT WHEELS DOWN', W / 2, 158, { a: 'c', c: '#fff', sh: K });
  if (PP.button('BACK', 120, 172, 80, 22)) state = result ? 'done' : 'menu'; }
function menu() { PP.rect(0, 78, W, H, 'rgba(26,28,70,.35)');
  ART.title(['TRACTOR PULL'], 4, ['#ffd23f'], clock, 3.1); x = 0; for (let k = 0; k < 5; k++) { const q = (clock * .8 + k * .2) % 1; g.fillStyle = `rgba(60,54,80,${.5 - q * .5})`; g.beginPath(); g.arc(162 - q * 10, 34 - q * 14, 1.6 + q * 4, 0, 7); g.fill(); } tractor(140, 79, Math.max(0, Math.sin(clock * 2)) * .12, '#3fb850', clock * 3);
  EVENTS.forEach((E, i) => { const bx = 14 + (i % 3) * 100, by = 82 + Math.floor(i / 3) * 42, open = i < S.open;
    if (PP.button(open ? E.n : 'LOCKED', bx, by, 92, 38, { disabled: !open, fill: ['#8ae06a', '#8ad4ff', '#d8b088', '#ffa07a', '#b8a4ff', '#ffd23f'][i] })) { result = null; start(i); }
    if (open) PP.text(S.best[i] ? (S.best[i] >= FULL ? 'FULL PULL' : 'BEST ' + S.best[i].toFixed(1)) : 'NEW', bx + 46, by + 26, { a: 'c', c: '#4a3010' }); });
  if (PP.button('GARAGE ' + S.coins, 110, 168, 100, 24, { fill: '#9fe0ff' })) { result = null; state = 'shop'; } }
PP.vbuttons([{ k: 'shift', x: 4, y: 150, w: 44, h: 46, label: 'UP' }, { k: 'down', x: 52, y: 150, w: 44, h: 46, label: 'DOWN' }, { k: 'gas', x: 256, y: 150, w: 60, h: 46, label: 'GAS' }]);
PP.loop(update, render);

/* Drag Strip - an original Pixel Pocket drag racer */
const W = 320, H = 180;
const g = ART.start(W, H, '#1c1a44'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* cars from the side, nose right: a coupe, a muscle car with a scoop and a low wedge with a wing */
const mkCar = (B, d, k = 1) => ({ B, d, k });
const RIVALS = [
  { n: 'ROOKIE RAY', col: '#3f7ad9', d: '#22488a', pw: .8, sk: .5 }, { n: 'DUSTY DEE', col: '#c9925a', d: '#8a5a2e', pw: .95, sk: .6 },
  { n: 'MINT MAX', col: '#5fd35f', d: '#2e8a3a', pw: 1.05, sk: .7 }, { n: 'VIOLET VI', col: '#c98cff', d: '#7a4aa0', pw: 1.18, sk: .75 },
  { n: 'BLAZE', col: '#ff9a3c', d: '#c46a1c', pw: 1.3, sk: .8 }, { n: 'FROSTBITE', col: '#cfe3f3', d: '#7f9ab0', pw: 1.45, sk: .85 },
  { n: 'NIGHTSHADE', col: '#3a3a4a', d: '#1a1a2a', pw: 1.6, sk: .9 }, { n: 'THE LEGEND', col: '#ffd23f', d: '#c99a1e', pw: 1.78, sk: .95 },
].map((r, i) => Object.assign(r, { img: mkCar(r.col, r.d, [0, 1, 2][i % 3]) }));
const ME = mkCar('#e0503a', '#a02a2a'), P2 = mkCar('#3f7ad9', '#22488a');
const UPG = [{ id: 'eng', n: 'ENGINE', d: 'More power' }, { id: 'box', n: 'GEARBOX', d: 'Faster shifts' }, { id: 'tyre', n: 'TYRES', d: 'Better launch' }, { id: 'nos', n: 'NITRO', d: 'Bigger boost' }];
let S = PP.load('drag-strip', { cash: 100, lv: { eng: 0, box: 0, tyre: 0, nos: 0 }, beat: 0 });
const ucost = id => Math.round(120 * Math.pow(2.1, S.lv[id]));
const LEN = 400, GEARS = [14, 26, 38, 50, 62];
let state = 'menu', mode = 1, cars = [], lightT = 0, rt = 0, result = null, msg = [], rival = 0;
function mk(o) { return Object.assign({ x: 0, v: 0, gear: 0, rpm: 0, gas: false, launched: false, done: false, t: 0, fault: false, nos: 1, nosT: 0, msg: '', msgT: 0, shiftT: 0 }, o); }
function start(m) { mode = m; rival = Math.min(S.beat, 7); const R = RIVALS[rival];
  cars = [mk({ img: ME, name: mode === 2 ? 'P1' : 'YOU', pw: 1 + S.lv.eng * .16, grip: 1 + S.lv.tyre * .15, shift: .3 - S.lv.box * .05, nosP: 1 + S.lv.nos * .3, human: 1 }),
    mode === 2 ? mk({ img: P2, name: 'P2', pw: 1 + S.lv.eng * .16, grip: 1 + S.lv.tyre * .15, shift: .3 - S.lv.box * .05, nosP: 1 + S.lv.nos * .3, human: 2 }) : mk({ img: R.img, name: R.n, pw: R.pw, grip: 1 + R.pw * .1, shift: .25, nosP: 1 + R.pw * .2, ai: R, react: PP.rnd(.18, .4) / R.sk * .6 })];
  state = 'lights'; lightT = 0; rt = 0; result = null; PP.sfx('click'); }
const KEYS = { 1: { gas: ['Space', 'KeyW', 'ArrowUp'], shift: ['ArrowRight', 'KeyD', 'Enter', 'ShiftLeft'], nos: ['KeyN', 'KeyS', 'ArrowDown'] }, 2: { gas: ['ArrowUp'], shift: ['ArrowRight', 'Enter'], nos: ['ArrowDown'] } };
const KEYS1of2 = { gas: ['KeyW'], shift: ['KeyD'], nos: ['KeyS'] };
function ctl(c) { const k = mode === 2 ? (c.human === 1 ? KEYS1of2 : KEYS[2]) : KEYS[1], p = 'P' + c.human; return { gas: PP.down(...k.gas, p + 'G'), shift: PP.hit(...k.shift, p + 'S'), nos: PP.hit(...k.nos, p + 'N') }; }
function say(c, m) { c.msg = m; c.msgT = 1; }
function upd(c, dt, green) {
  let gas, shift, nos;
  if (c.human) { const k = ctl(c); gas = k.gas; shift = k.shift; nos = k.nos; }
  else { gas = rt > c.react || !green ? green && rt > c.react : false; shift = c.rpm > .86 + PP.rnd(-.15, .08) * (1 - c.ai.sk) && c.gear < 4 && c.shiftT <= 0; nos = c.gear === 3 && c.nos > 0; }
  if (!green) { if (gas && !c.fault) { c.fault = true; say(c, 'FALSE START!'); PP.sfx('lose'); } return; }
  if (c.done) { c.v *= Math.pow(.3, dt); c.x += c.v * dt; return; }
  if (c.fault && rt < 1) return; /* penalty */
  if (gas && !c.launched) { c.launched = true; const r = rt - (c.fault ? 1 : 0); if (c.human) { if (r < .2) { say(c, 'PERFECT LAUNCH!'); c.v = 4 * c.grip; PP.sfx('coin'); } else if (r < .45) say(c, 'GOOD LAUNCH'); else say(c, 'SLOW LAUNCH'); } }
  if (c.shiftT > 0) c.shiftT -= dt;
  if (shift && c.gear < 4 && c.launched && c.shiftT <= 0) {
    const r = c.rpm; c.gear++; c.shiftT = c.shift;
    if (c.human) { if (r > .86 && r <= 1) { say(c, 'PERFECT SHIFT!'); c.v += 1.5; PP.sfx('coin'); } else if (r > .7) { say(c, 'GOOD SHIFT'); PP.sfx('click'); } else { say(c, 'TOO EARLY'); PP.sfx('tick'); } }
  }
  if (nos && c.nos > 0 && c.launched) { c.nos = 0; c.nosT = 2.2; if (c.human) { say(c, 'NITRO!'); PP.sfx('boom'); PP.shake(4); } }
  if (c.nosT > 0) c.nosT -= dt;
  const top = GEARS[c.gear] * (1 + (c.pw - 1) * .5); c.rpm = c.v / top;
  let a = 0; if (gas && c.launched && c.shiftT <= 0) { a = (c.rpm < 1 ? 12 * c.pw * (1.15 - c.rpm * .5) * (c.gear === 0 ? c.grip : 1) : 0) * (1 - c.gear * .1); if (c.rpm >= 1) { c.v = top; if (c.human && Math.random() < .2) PP.sfx('tick'); } }
  if (c.nosT > 0) a += 8 * c.nosP;
  if (!gas || c.shiftT > 0) a -= 2;
  c.v = Math.max(0, c.v + a * dt); if (c.nosT > 0) c.v = Math.min(c.v, top * 1.25); else c.v = Math.min(c.v, top);
  c.x += c.v * dt; if (c.msgT > 0) c.msgT -= dt;
  if (c.x >= LEN) { c.done = true; c.t = rt; }
}
const MUS_G = PP.genSong('drag-strip', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu' || state === 'garage') return;
  const two = mode === 2;
  PP.vbuttons(two ? [{ k: 'P1G', x: 2, y: 100, w: 50, h: 38, label: 'GAS' }, { k: 'P1S', x: 2, y: 140, w: 50, h: 38, label: 'SHIFT' }, { k: 'P1N', x: 54, y: 140, w: 40, h: 38, label: 'NOS' }, { k: 'P2G', x: W - 52, y: 100, w: 50, h: 38, label: 'GAS' }, { k: 'P2S', x: W - 52, y: 140, w: 50, h: 38, label: 'SHIFT' }, { k: 'P2N', x: W - 94, y: 140, w: 40, h: 38, label: 'NOS' }]
    : [{ k: 'P1G', x: W - 66, y: 92, w: 62, h: 42, label: 'GAS' }, { k: 'P1S', x: W - 66, y: 136, w: 62, h: 42, label: 'SHIFT' }, { k: 'P1N', x: W - 112, y: 136, w: 44, h: 42, label: 'NOS' }]);
  if (state === 'done') { if (PP.hit('Space', 'Enter') || PP.ptr.hit && resT > 1) { state = 'menu'; PP.sfx('click'); } resT += dt; return; }
  lightT += dt; const green = lightT > 3; if (green) rt += dt;
  if (lightT > 1 && lightT - dt <= 1 || lightT > 2 && lightT - dt <= 2) PP.sfx('tick'); if (green && lightT - dt <= 3) PP.tone({ f: 880, d: .3, w: 'square', v: .08 });
  cars.forEach(c => upd(c, dt, green));
  if (cars.every(c => c.done) || (cars[0].done && rt - cars[0].t > 5) || (mode === 2 && cars.some(c => c.done) && rt - Math.min(...cars.filter(c => c.done).map(c => c.t)) > 5)) finish();
  for (const c of cars) if (c.human && c.launched && !c.done && Math.random() < dt * 12) PP.tone({ f: 50 + c.rpm * 140 + c.gear * 10, d: .06, w: 'sawtooth', v: .025 });
}
let resT = 0;
function finish() {
  const [a, b] = cars, ta = a.done ? a.t : 99, tb = b.done ? b.t : 99; result = { win: ta <= tb, ta, tb }; state = 'done'; resT = 0;
  if (mode === 1) { if (result.win) { const prize = 150 + rival * 120; S.cash += prize; result.prize = prize; if (S.beat === rival) S.beat++; PP.sfx('win'); } else { S.cash += 40; result.prize = 40; PP.sfx('lose'); } PP.save('drag-strip', S); } else PP.sfx('win');
}
const SHP = [[[4, 38], [8, 28], [34, 25], [52, 10], [92, 9], [116, 25], [150, 29], [163, 36], [164, 48], [4, 50]], [[3, 36], [6, 24], [40, 24], [58, 11], [92, 11], [108, 24], [156, 26], [164, 34], [164, 48], [4, 50]], [[4, 36], [14, 23], [46, 18], [72, 10], [98, 13], [126, 26], [160, 38], [165, 48], [4, 50]]];
const WIN = [[[41, 25], [55, 13], [70, 12], [70, 25]], [[46, 24], [60, 14], [74, 14], [74, 24]], [[52, 24], [74, 13], [84, 13], [84, 24]]], WIN2 = [[[75, 25], [75, 12], [90, 12], [108, 25]], [[79, 24], [79, 14], [90, 14], [101, 24]], [[89, 24], [89, 14], [97, 15], [116, 25]]];
const grow = (P, o) => { const cx = 84, cy = 32; return P.map(([x, y]) => [x + Math.sign(x - cx) * o, y + Math.sign(y - cy) * o]); };
const carA = m => art('dc' + m.B + m.k, 168, 66, c => { const { B, d, k } = m, l = ART.mix(B, '#ffffff', .5), dk = B === '#3a3a4a'; if (k) { Q(c, 0, 8, 30, 7, K); Q(c, 2, 10, 26, 3, B); Q(c, 8, 13, 4, 12, K); Q(c, 20, 13, 4, 12, K); } if (k === 1) { Q(c, 116, 15, 26, 13, K); Q(c, 118, 17, 22, 9, '#c4ccec'); Q(c, 134, 18, 6, 7, K); Q(c, 118, 17, 22, 3, '#ffffff'); }
  tri(c, grow(SHP[k], 2), K); tri(c, SHP[k], B); c.save(); c.beginPath(); SHP[k].forEach(p => c.lineTo(p[0], p[1])); c.clip(); Q(c, 0, 40, 168, 12, d); Q(c, 0, k === 2 ? 27 : 28, 168, 3, l); Q(c, 0, 33, 168, 5, dk ? '#c87aff' : '#ffffff'); c.restore(); [WIN[k], WIN2[k]].forEach(w => { tri(c, w, K); const a = w.map(p => [84 + (p[0] - 84) * .97, p[1] + (p[1] < 20 ? 2 : -2)]); tri(c, a, '#5ab8ec'); const [p, q] = [a[0], a[1]]; tri(c, [[p[0] + 5, 22], [Math.max(p[0], q[0]) + 2, 15], [Math.max(p[0], q[0]) + 6, 15], [p[0] + 11, 22]], '#d8f6ff'); });
  /* driver, lights, arches */ el(c, 82, 20, 0, 0, K); Q(c, 158, 36, 7, 7, K); Q(c, 158, 37, 5, 5, '#fff4b0'); Q(c, 3, 34, 6, 6, K); Q(c, 4, 35, 4, 4, '#ff4a4a'); Q(c, 0, 46, 8, 5, K); Q(c, 1, 47, 6, 3, '#a8b0cc'); [34, 132].forEach(x => { el(c, x, 50, 17, 16, K); }); Q(c, 52, 47, 62, 5, K); Q(c, 54, 48, 58, 2, '#8a94b8'); oe(c, 76, 36, 8, 8, '#ffffff'); Q(c, 75, 32, 3, 9, K); });
const whA = art('dcwh', 45, 45, c => { el(c, 22, 22, 21, 21, K); el(c, 22, 22, 18, 18, '#3e3a58'); el(c, 22, 22, 11, 11, K); el(c, 22, 22, 10, 10, '#dfe6fa'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; line(c, 22 + Math.cos(a) * 3, 22 + Math.sin(a) * 3, 22 + Math.cos(a) * 9, 22 + Math.sin(a) * 9, '#6a7494', 4); } el(c, 22, 22, 3, 3, '#ffc22b'); });
function bigCar(m, x, y, k, spin, tilt = 0) { ART.shade(x, y + 11.4 * k, 27 * k, 2.6 * k, .4); g.save(); g.translate(x, y); g.rotate(tilt); ART.put(carA(m), 0, 0, k / 3); g.restore(); [-16.7, 16].forEach(q => ART.put(whA, x + q * k, y + 6 * k, k * .3, { rot: spin })); }
function drawCarLane(c, i, camX) {
  const y = 92 + i * 36, x = 30 + c.x * 6 - camX;
  if (x < -50 || x > W) { const ax = x < 0 ? 4 : W - 4, gap = Math.abs(c.x - (cars[1 - i] || c).x).toFixed(0); PP.text((x < 0 ? '← ' : '') + c.name + ' ' + gap + 'M' + (x < 0 ? '' : ' →'), ax, y + 6, { a: x < 0 ? 'l' : 'r', c: '#fff', sh: K }); return; }
  if (c.done && c.v > 4) { const X = x - 26, Y = y + 5 + Math.sin(PP.time * 9 + i) * 1.4; line(g, x, y + 8, X + 6, Y - 6, '#ffffff', .6); line(g, x, y + 8, X + 6, Y + 6, '#ffffff', .6); g.fillStyle = K; g.beginPath(); g.ellipse(X, Y, 9, 11, 0, 0, 7); g.fill(); [['#ffffff', 10], ['#f0483e', 6.4], ['#ffffff', 2.6]].forEach(([q, r]) => { g.fillStyle = q; g.beginPath(); g.ellipse(X, Y, 8, r, 0, 0, 7); g.fill(); }); }
  if (c.nosT > 0) { ART.glow(x - 6, y + 13, 20, '#4ab4ff', .85); const h = 16 + Math.random() * 12; tri(g, [[x + 2, y + 10], [x + 2, y + 16], [x - h, y + 13]], '#3a8aff'); tri(g, [[x + 2, y + 11.4], [x + 2, y + 14.8], [x - h * .6, y + 13]], '#e8fbff'); }
  if (c.launched && c.x < 14 && c.v > 1) for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? 'rgba(236,236,255,.6)' : 'rgba(190,190,220,.5)'; g.beginPath(); g.arc(x + 6 - k * 5 + PP.rnd(-2, 2), y + 17 - k * .8 + PP.rnd(-2, 2), 2.4 + k * .8, 0, 7); g.fill(); }
  const go = c.launched && !c.done && c.v > 0; bigCar(c.img, x + 26, y + 8 + (go ? Math.sin(PP.time * 40) * .3 : 0), 1, c.x * 1.5, go && c.gear === 0 && c.v < 9 ? -.05 : 0);
  if (c.v > 34 && !c.done) for (let k = 0; k < 4; k++) PP.rect(x - 14 - (k * 17 + PP.time * 200) % 46, y + 1 + k * 5, 16, .8, 'rgba(255,255,255,.4)');
  if (c.msgT > 0) PP.text(c.msg, x + 26, y - 9, { a: 'c', c: c.msg[0] === 'P' || c.msg === 'NITRO!' ? '#ffd23f' : '#fff', sh: K });
}
function gauge(c, x, y, label) {
  PP.box(x, y, 96, 34, '#24285c', K, '#7a8ad8');
  for (let i = 0; i < 20; i++) { const f = i / 20, col = f > .86 && f <= 1 ? '#5af07a' : f > .7 ? '#ffd23f' : '#4aa4ff', on = c.rpm >= f, h = 5 + i * .3; PP.rect(x + 3.4 + i * 4.4, y + 26 - h, 3.8, h, K); PP.rect(x + 4 + i * 4.4, y + 26.4 - h, 2.8, h - 1, on ? col : '#3a3e70'); if (on) PP.rect(x + 4 + i * 4.4, y + 26.4 - h, 2.8, 1.4, '#ffffff'); }
  PP.rect(x + 4 + .86 * 88, y + 13, 1, 14, '#5af07a');
  PP.text(label + '  GEAR ' + (c.gear + 1), x + 4, y + 4, { c: '#fff' }); PP.text(Math.round(c.v * 3.6 * 2.2) + '', x + 92, y + 4, { a: 'r', c: '#8ae8ff' });
  ART.bar(x + 3, y + 27.4, 44, 5, c.nos > 0 ? 1 : c.nosT / 2.2, '#5ad8ff');
}
const standA = art('dcst', 640, 72, c => { Q(c, 0, 6, 640, 66, '#2c2860'); const r = ART.rnd(5), SK = ['#f8d0a8', '#c88c5c', '#ffe0c0', '#8a5a3c'], SH = ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a', '#f4f0ff', '#c87aff']; for (let w = 0; w < 3; w++) { Q(c, 0, 22 + w * 14, 640, 3, '#4a4690'); for (let i = 0; i < 53; i++) { const x = 6 + i * 12 + (w % 2) * 6, y = 12 + w * 14, f = SH[Math.floor(r() * 6)], s = SK[Math.floor(r() * 4)]; Q(c, x - 4, y + 5, 9, 8, K); Q(c, x - 3, y + 6, 7, 7, f); if (r() < .28) { Q(c, x - 5, y - 3, 2, 8, s); Q(c, x + 4, y - 3, 2, 8, s); } oe(c, x, y + 1, 3, 3, s); Q(c, x - 3, y - 3, 7, 2, ['#5a3420', '#2a2030', '#e8b040'][Math.floor(r() * 3)]); } } Q(c, 0, 54, 640, 18, K); for (let x = 0; x < 640; x += 80) { Q(c, x + 1, 56, 78, 14, ['#f0483e', '#ffffff', '#3f8af0', '#ffc22b'][x / 80 % 4]); Q(c, x + 1, 56, 78, 3, 'rgba(255,255,255,.45)'); for (let q = 0; q < 4; q++) tri(c, [[x + 12 + q * 16, 68], [x + 18 + q * 16, 59], [x + 24 + q * 16, 59], [x + 18 + q * 16, 68]], x / 80 % 4 === 1 ? '#f0483e' : '#ffffff'); } });
const roadA = art('dcrd', 640, 160, c => { Q(c, 0, 0, 640, 160, '#4c4e74'); const r = ART.rnd(9); for (const y of [26, 48, 98, 120]) for (let k = 0; k < 120; k++) { c.globalAlpha = .25; Q(c, r() * 640, y + r() * 8, 20 + r() * 40, 1, '#1e1c38'); } c.globalAlpha = 1; for (let k = 0; k < 900; k++) Q(c, r() * 640, r() * 160, 2, 1, k % 2 ? '#5a5d88' : '#404264'); Q(c, 0, 0, 640, 3, K); Q(c, 0, 5, 640, 3, '#ffffff'); Q(c, 0, 152, 640, 3, '#ffffff'); Q(c, 0, 157, 640, 3, K); for (let x = 10; x < 640; x += 40) { Q(c, x, 77, 22, 4, '#ffc22b'); Q(c, x, 77, 22, 1, '#fff0a0'); } });
function draw() { ART.pace();
  const me = cars[0] || { x: 0 }, lead = state === 'menu' || state === 'garage' ? 0 : Math.max(...cars.map(c => c.x));
  const camX = state === 'menu' || state === 'garage' ? PP.time * 40 : Math.max(0, (mode === 2 ? lead : me.x) * 6 - 80);
  ART.bg('dcsky', c => { ART.sky(c, 0, 0, W, 90, '#1a1850', '#c85a9a', 14); const r = ART.rnd(3); for (let k = 0; k < 60; k++) Q(c, r() * W, r() * 46, 1, 1, k % 4 ? '#a8a8f0' : '#ffffff'); el(c, 206, 20, 12, 12, '#fff0c8'); el(c, 203, 17, 3, 2, '#e8d0a0'); el(c, 209, 24, 2, 2, '#e8d0a0'); });
  ART.roll(ART.hills('dca', '#5a3a8a', { y: 96, town: 20, min: 20, max: 60, lights: .5 }), camX * .1, 2); ART.roll(ART.hills('dcb', '#38286a', { y: 128, town: 16, min: 24, max: 54, lights: .6 }), camX * .22, -6);
  for (let x = -(camX * .6 % 160) + 40; x < W + 40; x += 160) { PP.rect(x - 1.4, 24, 2.8, 32, K); PP.rect(x - .8, 24, 1.6, 32, '#8a94c8'); PP.rect(x - 11, 18, 22, 9, K); [-7, 0, 7].forEach(q => { el(g, x + q, 22.4, 2.8, 2.8, '#fffbe0'); ART.glow(x + q, 22.4, 11, '#fff4b0', .5); }); }
  ART.roll(standA, camX * .6, 52, 36); ART.roll(roadA, camX, 86); PP.rect(0, 166, W, 20, '#2a5a4c'); PP.rect(0, 166, W, 1.4, '#5ac87a');
  /* start / finish lines */
  const sx = 30 + 26 - camX, fx = 30 + LEN * 6 + 26 - camX; PP.rect(sx, 90, 3, 72, '#fff'); if (fx < W + 20) { for (let y = 0; y < 18; y++) for (let i = 0; i < 3; i++) PP.rect(fx + i * 4, 90 + y * 4, 4, 4, ((y + i) % 2) ? '#fff' : K); PP.rect(fx + 2, 40, 5, 48, K); PP.rect(fx + 3, 40, 3, 48, '#c4ccec'); PP.rect(fx - 26, 30, 62, 17, K); PP.rect(fx - 25, 31, 60, 15, '#f0483e'); PP.rect(fx - 25, 31, 60, 2, '#ffa898'); PP.text('FINISH', fx + 5, 35, { a: 'c', c: '#fff', sh: K }); }
  for (let m = 100; m < LEN; m += 100) { const x = 30 + m * 6 + 26 - camX; if (x < -40 || x > W + 40) continue; PP.rect(x - 1.5, 74, 3, 16, K); PP.rect(x - 17, 60, 34, 15, K); PP.rect(x - 16, 61, 32, 13, '#2f9a5a'); PP.rect(x - 16, 61, 32, 1.4, '#a0f0b8'); PP.text(m + 'M', x, 64, { a: 'c', c: '#fff' }); }
  if (state === 'menu') return drawMenu(); if (state === 'garage') return drawGarage();
  cars.forEach((c, i) => drawCarLane(c, i, camX));
  /* lights tree */
  if (rt < 1.5) { PP.box(W / 2 - 18, 4, 36, 64, '#2c3068', K, '#7a8ad8'); for (let i = 0; i < 4; i++) { const gr = i === 3, on = gr ? lightT > 3 : lightT > i && lightT < 3; [-7, 7].forEach(q => { const X = W / 2 + q, Y = 12.5 + i * 15.4, c = gr ? '#5af07a' : '#ffc22b'; el(g, X, Y, 6.2, 6.2, K); el(g, X, Y, 5, 5, on ? c : gr ? '#1e5a44' : '#5a4a4a'); if (on) { el(g, X - 1.6, Y - 1.6, 1.6, 1.2, '#ffffff'); ART.glow(X, Y, 13, c, .7); } }); } }
  if (mode === 2) { gauge(cars[0], 4, 4, 'P1'); gauge(cars[1], W - 100, 4, 'P2'); } else { gauge(cars[0], 4, 4, 'YOU'); PP.box(W - 100, 4, 96, 34, '#24285c', K, '#7a8ad8'); PP.text('VS ' + cars[1].name, W - 52, 9, { a: 'c', c: rival === 6 ? '#c8b8ff' : RIVALS[rival].col }); PP.text('RIVAL ' + (rival + 1) + '/8', W - 52, 22, { a: 'c', c: '#c8d0ff' }); }
  PP.text(rt.toFixed(2), W / 2, 169, { a: 'c', c: '#fff', sh: K });
  if (lightT < 3 && !PP.isTouch) PP.rect(0, 71, W, 14, 'rgba(20,16,60,.85)'); if (lightT < 3 && !PP.isTouch) PP.text(mode === 2 ? 'P1: W GAS  D SHIFT  S NITRO    P2: ↑ GAS  → SHIFT  ↓ NITRO' : 'HOLD SPACE ON GREEN, → TO SHIFT, N FOR NITRO', W / 2, 74, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(24,18,70,.55)'); const r = result, ok = r.win || mode === 2; ART.panel(62, 18, 196, 146); PP.rect(64, 20, 192, 34, ok ? '#8ae06a' : '#ffb0a0');
    PP.text(mode === 2 ? (r.win ? 'P1 WINS!' : 'P2 WINS!') : r.win ? 'YOU WIN!' : 'YOU LOSE', W / 2, 27, { a: 'c', c: K, s: 3 });
    PP.text(cars[0].name + '  ' + (r.ta < 99 ? r.ta.toFixed(2) : 'DNF'), W / 2, 66, { a: 'c', c: K }); PP.text(cars[1].name + '  ' + (r.tb < 99 ? r.tb.toFixed(2) : 'DNF'), W / 2, 80, { a: 'c', c: K });
    if (mode === 1) PP.text('+$' + r.prize, W / 2, 98, { a: 'c', c: '#1f8a42', s: 2 });
    if (mode === 1 && r.win && rival === 7) PP.text('YOU BEAT THE LEGEND!', W / 2, 126, { a: 'c', c: '#c8501a' });
    if (resT > 1 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 148, { a: 'c', c: '#6a5a7a' }); }
  PP.drawParts(); PP.drawV();
}
function drawMenu() {
  PP.rect(0, 0, W, H, 'rgba(24,18,70,.3)'); bigCar(ME, 36 + Math.sin(PP.time) * 3, 108, 1.15, PP.time * 9); bigCar(RIVALS[Math.min(S.beat, 7)].img, W - 35 + Math.sin(PP.time + 2) * 3, 142, 1.15, PP.time * 9); PP.rect(70, 52, 180, 15, 'rgba(20,16,60,.8)');
  ART.title(['DRAG STRIP'], 8, ['#ff9a3c'], PP.time, 4.6);
  PP.text('$' + S.cash + '   RIVAL ' + (Math.min(S.beat, 7) + 1) + '/8' + (S.beat >= 8 ? '  CHAMPION!' : ''), W / 2, 56, { a: 'c', c: '#8affa0', sh: K });
  if (PP.button('RACE ' + RIVALS[Math.min(S.beat, 7)].n, 70, 72, 180, 22, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) start(1);
  if (PP.button('GARAGE', 70, 100, 180, 22) || PP.hit('KeyG')) { state = 'garage'; }
  if (PP.button('2 PLAYERS', 70, 128, 180, 22, { fill: '#8ad4ff' }) || PP.hit('Digit2')) start(2);
  if (!PP.isTouch) PP.text('SPACE RACE   G GARAGE   2 TWO PLAYERS', W / 2, 160, { a: 'c', c: '#fff', sh: K });
}
function drawGarage() {
  PP.rect(0, 0, W, H, 'rgba(24,18,70,.55)');
  PP.text('GARAGE', W / 2, 8, { a: 'c', c: '#ffd23f', s: 2, sh: K }); PP.text('$' + S.cash, W / 2, 28, { a: 'c', c: '#5fd35f' });
  UPG.forEach((u, i) => { const y = 42 + i * 26, c = ucost(u.id), max = S.lv[u.id] >= 5; ART.panel(20, y, 280, 22); PP.text(u.n + '  LV ' + S.lv[u.id], 28, y + 4, { c: K }); PP.text(u.d, 28, y + 13, { c: '#6a6a8a' });
    for (let k = 0; k < 5; k++) { PP.rect(142 + k * 13, y + 7, 11, 9, K); PP.rect(143 + k * 13, y + 8, 9, 7, k < S.lv[u.id] ? '#ffb02a' : '#d0c8b8'); }
    if (PP.button(max ? 'MAX' : '$' + c, 216, y + 2, 78, 18, { disabled: max || S.cash < c }) || PP.hit('Digit' + (i + 1)) && !max && S.cash >= c) { S.cash -= c; S.lv[u.id]++; PP.save('drag-strip', S); PP.sfx('power'); } });
  if (PP.button('BACK', 120, 150, 80, 20) || PP.hit('Escape', 'Backspace', 'Space')) state = 'menu';
}
PP.loop(update, draw);

/* Drag Strip - an original Pixel Pocket drag racer */
const W = 320, H = 180;
PP.screen(W, H, '#151520');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#111', w: '#fff', g: '#9e9e9e', G: '#555', c: '#7fe3ff', y: '#ffd23f', o: '#ff9a3c' };
const carRows = ['.........BBBBBBB..........', '.......BBccccccBB.........', '......BBcccccccBBBB.......', '..BBBBBBBBBBBBBBBBBBBBBB..', '.BBBBBBBBBBBBBBBBBBBBBBBBy', 'BBdddBBBBBBBBBBBBBBdddBBBB', 'dkkkkkdBBBBBBBBBBBdkkkkkd.', '.kgGgk.............kgGgk..', '..kkk...............kkk...'];
const mkCar = (B, d) => PP.sprite(carRows.map(r => r.replace(/B/g, 'B').replace(/d/g, 'd')), Object.assign({}, pal, { B, d }), 2);
const RIVALS = [
  { n: 'ROOKIE RAY', col: '#3f7ad9', d: '#22488a', pw: .8, sk: .5 }, { n: 'DUSTY DEE', col: '#c9925a', d: '#8a5a2e', pw: .95, sk: .6 },
  { n: 'MINT MAX', col: '#5fd35f', d: '#2e8a3a', pw: 1.05, sk: .7 }, { n: 'VIOLET VI', col: '#c98cff', d: '#7a4aa0', pw: 1.18, sk: .75 },
  { n: 'BLAZE', col: '#ff9a3c', d: '#c46a1c', pw: 1.3, sk: .8 }, { n: 'FROSTBITE', col: '#cfe3f3', d: '#7f9ab0', pw: 1.45, sk: .85 },
  { n: 'NIGHTSHADE', col: '#3a3a4a', d: '#1a1a2a', pw: 1.6, sk: .9 }, { n: 'THE LEGEND', col: '#ffd23f', d: '#c99a1e', pw: 1.78, sk: .95 },
].map(r => Object.assign(r, { img: mkCar(r.col, r.d) }));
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
function drawCarLane(c, i, camX) {
  const y = 92 + i * 36, x = Math.round(30 + c.x * 6 - camX);
  if (x < -50 || x > W) { const ax = x < 0 ? 4 : W - 4, gap = Math.abs(c.x - (cars[1 - i] || c).x).toFixed(0); PP.text((x < 0 ? '← ' : '') + c.name + ' ' + gap + 'M' + (x < 0 ? '' : ' →'), ax, y + 6, { a: x < 0 ? 'l' : 'r', c: '#fff', sh: '#000' }); return; }
  if (c.nosT > 0) for (let k = 0; k < 4; k++) PP.rect(x - 2 - k * 4 + PP.rnd(-1, 1), y + 3 + PP.rnd(0, 2), 4, 2, PP.pick(['#7fe3ff', '#fff', '#3f7ad9']));
  if (c.launched && c.x < 8 && c.v > 1) for (let k = 0; k < 3; k++) PP.rect(x - 4 - k * 6 + PP.rnd(-2, 2), y + 12 + PP.rnd(-3, 1), 6, 4, '#cfcfcf88');
  g.drawImage(c.img, x, y - 1 + (c.launched && !c.done && c.v > 0 ? Math.round(Math.sin(PP.time * 40) * .5) : 0));
  if (c.msgT > 0) PP.text(c.msg, x + 26, y - 10, { a: 'c', c: c.msg[0] === 'P' || c.msg === 'NITRO!' ? '#ffd23f' : '#fff', sh: '#000' });
}
function gauge(c, x, y, label) {
  PP.box(x, y, 96, 34, '#0b0b14', '#333');
  for (let i = 0; i < 20; i++) { const f = i / 20, col = f > .86 && f <= 1 ? '#5fd35f' : f > .7 ? '#ffd23f' : '#3f7ad9'; PP.rect(x + 4 + i * 4.4, y + 18, 3, 8, c.rpm >= f ? col : '#222'); }
  PP.rect(x + 4 + .86 * 88, y + 14, 1, 14, '#5fd35f');
  PP.text(label + '  GEAR ' + (c.gear + 1), x + 4, y + 4, { c: '#fff' }); PP.text(Math.round(c.v * 3.6 * 2.2) + '', x + 92, y + 4, { a: 'r', c: '#7fe3ff' });
  PP.rect(x + 4, y + 29, 30, 2, '#222'); PP.rect(x + 4, y + 29, c.nos > 0 ? 30 : 30 * (c.nosT / 2.2), 2, '#7fe3ff');
}
function draw() {
  g.fillStyle = '#151520'; g.fillRect(0, 0, W, H);
  /* stands and skyline */
  const me = cars[0] || { x: 0 }, lead = state === 'menu' || state === 'garage' ? 0 : Math.max(...cars.map(c => c.x));
  const camX = state === 'menu' || state === 'garage' ? PP.time * 40 : Math.max(0, (mode === 2 ? lead : me.x) * 6 - 80);
  for (let i = 0; i < 30; i++) { const x = ((i * 47 - camX * .2) % 400 + 400) % 400 - 40; PP.rect(x, 30 + (i * 13) % 20, 30, 60, '#1e1e2e'); for (let j = 0; j < 4; j++) PP.rect(x + 4 + j * 6, 36 + (i * 13) % 20, 2, 2, '#ffd23f55'); }
  for (let x = -(camX * .6 % 20); x < W; x += 20) { PP.rect(x, 70, 18, 16, '#2a2a3a'); PP.rect(x + 2, 72, 3, 3, PP.pick ? ['#e0503a', '#3f7ad9', '#ffd23f', '#fff'][((x + camX * .6) / 20 | 0) % 4 + 0 < 0 ? 0 : ((x + camX * .6) / 20 | 0) % 4] : '#fff'); }
  PP.rect(0, 86, W, 80, '#2b2b33'); PP.rect(0, 88, W, 2, '#fff'); PP.rect(0, 162, W, 2, '#fff');
  for (let x = -(camX % 24); x < W; x += 24) PP.rect(x, 125, 12, 2, '#ffd23f');
  /* start / finish lines */
  const sx = 30 + 26 - camX, fx = 30 + LEN * 6 + 26 - camX; PP.rect(sx, 90, 2, 72, '#fff'); for (let y = 90; y < 162; y += 4) for (let i = 0; i < 2; i++) PP.rect(fx + i * 4, y, 4, 4, ((y / 4 + i) % 2) ? '#fff' : '#111');
  for (let m = 100; m < LEN; m += 100) { const x = 30 + m * 6 + 26 - camX; PP.rect(x, 86, 2, 4, '#7fe3ff'); PP.text(m + 'M', x, 78, { a: 'c', c: '#7fe3ff' }); }
  if (state === 'menu') return drawMenu(); if (state === 'garage') return drawGarage();
  cars.forEach((c, i) => drawCarLane(c, i, camX));
  /* lights tree */
  if (rt < 1.5) { PP.box(W / 2 - 18, 6, 36, 60, '#111', '#333'); for (let i = 0; i < 3; i++) { const on = lightT > i + 0 && lightT < 3; PP.rect(W / 2 - 8, 10 + i * 14, 16, 10, on ? '#ffd23f' : '#3a3010'); } PP.rect(W / 2 - 8, 52, 16, 10, lightT > 3 ? '#5fd35f' : '#103a10'); }
  if (mode === 2) { gauge(cars[0], 4, 4, 'P1'); gauge(cars[1], W - 100, 4, 'P2'); } else { gauge(cars[0], 4, 4, 'YOU'); PP.text('VS ' + cars[1].name, W - 6, 6, { a: 'r', c: RIVALS[rival].col, sh: '#000' }); PP.text('RIVAL ' + (rival + 1) + '/8', W - 6, 16, { a: 'r', c: '#9e9e9e' }); }
  PP.text(rt.toFixed(2) + 'S', W / 2, 168, { a: 'c', c: '#fff' });
  if (lightT < 3 && !PP.isTouch) PP.text(mode === 2 ? 'P1: W GAS  D SHIFT  S NITRO    P2: ↑ GAS  → SHIFT  ↓ NITRO' : 'HOLD SPACE ON GREEN, → TO SHIFT IN THE GREEN, N FOR NITRO', W / 2, 74, { a: 'c', c: '#fff', sh: '#000' });
  if (state === 'done') { g.fillStyle = '#000000b0'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(mode === 2 ? (r.win ? 'P1 WINS!' : 'P2 WINS!') : r.win ? 'YOU WIN!' : 'YOU LOSE', W / 2, 30, { a: 'c', c: r.win || mode === 2 ? '#ffd23f' : '#e0503a', s: 3, sh: '#000' });
    PP.text(cars[0].name + '  ' + (r.ta < 99 ? r.ta.toFixed(2) + 'S' : 'DNF'), W / 2, 76, { a: 'c', c: '#fff' }); PP.text(cars[1].name + '  ' + (r.tb < 99 ? r.tb.toFixed(2) + 'S' : 'DNF'), W / 2, 90, { a: 'c', c: '#fff' });
    if (mode === 1) PP.text('+$' + r.prize, W / 2, 112, { a: 'c', c: '#5fd35f', s: 2 });
    if (mode === 1 && r.win && rival === 7) PP.text('YOU BEAT THE LEGEND!', W / 2, 134, { a: 'c', c: '#ffd23f' });
    if (resT > 1 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 156, { a: 'c', c: '#fff' }); }
  PP.drawParts(); PP.drawV();
}
function drawMenu() {
  g.fillStyle = '#00000088'; g.fillRect(0, 0, W, H);
  PP.text('DRAG STRIP', W / 2, 12, { a: 'c', c: '#ff9a3c', s: 3, sh: '#000' }); g.drawImage(ME, W / 2 - 26, 38);
  PP.text('$' + S.cash + '   RIVAL ' + (Math.min(S.beat, 7) + 1) + '/8' + (S.beat >= 8 ? '  CHAMPION!' : ''), W / 2, 58, { a: 'c', c: '#5fd35f' });
  if (PP.button('RACE ' + RIVALS[Math.min(S.beat, 7)].n, 70, 72, 180, 22) || PP.hit('Space', 'Enter')) start(1);
  if (PP.button('GARAGE', 70, 100, 180, 22) || PP.hit('KeyG')) { state = 'garage'; }
  if (PP.button('2 PLAYERS', 70, 128, 180, 22) || PP.hit('Digit2')) start(2);
  if (!PP.isTouch) PP.text('SPACE RACE   G GARAGE   2 TWO PLAYERS', W / 2, 160, { a: 'c', c: '#fff' });
}
function drawGarage() {
  g.fillStyle = '#000000c0'; g.fillRect(0, 0, W, H);
  PP.text('GARAGE', W / 2, 8, { a: 'c', c: '#ffd23f', s: 2, sh: '#000' }); PP.text('$' + S.cash, W / 2, 28, { a: 'c', c: '#5fd35f' });
  UPG.forEach((u, i) => { const y = 42 + i * 26, c = ucost(u.id), max = S.lv[u.id] >= 5; PP.box(20, y, 280, 22, '#2a2a3a', '#000'); PP.text(u.n + '  LV ' + S.lv[u.id], 28, y + 4, { c: '#fff' }); PP.text(u.d, 28, y + 13, { c: '#9e9e9e' });
    for (let k = 0; k < 5; k++) PP.rect(150 + k * 8, y + 8, 6, 6, k < S.lv[u.id] ? '#ffd23f' : '#444');
    if (PP.button(max ? 'MAX' : '$' + c, 216, y + 2, 78, 18, { disabled: max || S.cash < c }) || PP.hit('Digit' + (i + 1)) && !max && S.cash >= c) { S.cash -= c; S.lv[u.id]++; PP.save('drag-strip', S); PP.sfx('power'); } });
  if (PP.button('BACK', 120, 150, 80, 20) || PP.hit('Escape', 'Backspace', 'Space')) state = 'menu';
}
PP.loop(update, draw);

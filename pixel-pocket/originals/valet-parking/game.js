/* Valet Parking - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#4a4a52');
const g = PP.x, K = '#1a1a1e', CL = 25, CWD = 12, WB = 17;
const PAL = ['#e84a4a', '#4a8ae8', '#f4f4f4', '#3ab85a', '#ffd23f', '#c87aff', '#2a2a3a', '#ff9a3a'];
// car: [x,y,dir('h'|'v'),colour]; rects: [x,y,w,h,type]; spot: {x,y,dir,face}
const pc = (x, y, d, c) => ({ x, y, d, c });
const LOTS = [
  { n: 'FRONT ROW', start: [160, 170, -Math.PI / 2], spot: { x: 160, y: 50, d: 'v' }, cars: [pc(130, 50, 'v', 1), pc(190, 50, 'v', 2), pc(100, 50, 'v', 3)], rects: [], par: 8 },
  { n: 'TIGHT GAP', start: [60, 170, -Math.PI / 2], spot: { x: 190, y: 44, d: 'v' }, cars: [70, 100, 130, 160, 220, 250, 280].map((x, k) => pc(x, 44, 'v', k)), rects: [], par: 11 },
  { n: 'ROUND THE BEND', start: [40, 170, -Math.PI / 2], spot: { x: 286, y: 110, d: 'h' }, cars: [pc(286, 90, 'h', 4), pc(286, 130, 'h', 5), pc(286, 150, 'h', 1)], rects: [[0, 16, 320, 6, 'wall'], [120, 70, 110, 60, 'island']], par: 14 },
  { n: 'BACK IN', start: [160, 120, Math.PI], spot: { x: 220, y: 46, d: 'v', face: 1 }, cars: [pc(190, 46, 'v', 2), pc(250, 46, 'v', 6), pc(130, 46, 'v', 0)], rects: [[0, 16, 320, 8, 'wall']], par: 12 },
  { n: 'CONE ALLEY', start: [30, 100, 0], spot: { x: 290, y: 100, d: 'h' }, cars: [pc(290, 78, 'h', 3), pc(290, 122, 'h', 7)], rects: [[90, 16, 8, 64, 'wall'], [90, 124, 8, 60, 'wall'], [180, 60, 8, 70, 'wall'], [130, 84, 6, 6, 'cone'], [230, 112, 6, 6, 'cone'], [230, 66, 6, 6, 'cone']], par: 14 },
  { n: 'PARALLEL PARK', start: [40, 150, 0], spot: { x: 170, y: 176, d: 'h' }, cars: [pc(140, 176, 'h', 1), pc(204, 176, 'h', 4), pc(250, 176, 'h', 0), pc(100, 176, 'h', 2)], rects: [[0, 186, 320, 14, 'kerb']], par: 14, gap: 40 },
  { n: 'PILLAR GARAGE', start: [30, 170, -Math.PI / 2], spot: { x: 250, y: 44, d: 'v' }, cars: [pc(220, 44, 'v', 5), pc(280, 44, 'v', 2), pc(190, 44, 'v', 7), pc(160, 44, 'v', 3)], rects: [[80, 60, 14, 14, 'pillar'], [150, 100, 14, 14, 'pillar'], [220, 100, 14, 14, 'pillar'], [80, 130, 14, 14, 'pillar'], [0, 16, 320, 8, 'wall']], par: 14 },
  { n: 'NARROW LANE', start: [20, 110, 0], spot: { x: 300, y: 50, d: 'v', face: 0 }, cars: [pc(270, 50, 'v', 6), pc(240, 50, 'v', 1)], rects: [[0, 16, 220, 64, 'wall'], [0, 140, 320, 60, 'wall'], [60, 80, 10, 22, 'cone'], [140, 118, 10, 22, 'cone'], [220, 80, 6, 6, 'cone']], par: 17 },
  { n: 'GRAND HOTEL', start: [160, 176, -Math.PI / 2], spot: { x: 60, y: 46, d: 'v', face: 1 }, cars: [pc(30, 46, 'v', 4), pc(90, 46, 'v', 0), pc(120, 46, 'v', 3), pc(200, 46, 'v', 5), pc(230, 46, 'v', 7)], rects: [[0, 16, 320, 8, 'wall'], [120, 96, 80, 36, 'island'], [40, 110, 6, 6, 'cone'], [270, 110, 6, 6, 'cone']], par: 17 },
];
let S = PP.load('valet-parking', { open: 1, stars: [] });
let state = 'menu', li = 0, L, car, obs, bumps, t, holdT, clock = 0, result, ctl = null, msg = '', msgT = 0, bumpT = 0, skids = [];
function carRect(c) { return c.d === 'v' ? [c.x - CWD / 2 - .5, c.y - CL / 2, CWD + 1, CL] : [c.x - CL / 2, c.y - CWD / 2 - .5, CL, CWD + 1]; }
function start(i) { li = i; L = LOTS[i]; car = { x: L.start[0], y: L.start[1], h: L.start[2], v: 0, st: 0 }; obs = L.cars.map(carRect).concat(L.rects.map(r => r.slice(0, 4))); obs.push([-10, 0, 10, H], [W, 0, 10, H], [0, H, W, 10], [0, 6, W, 10]); bumps = 0; t = 0; holdT = 0; skids = []; state = 'play'; msg = L.n; msgT = 1.5; PP.sfx('click'); }
function corners(x, y, h, l = CL, w = CWD) { const c = Math.cos(h), s = Math.sin(h), pts = []; for (const [a, b] of [[l / 2, w / 2], [l / 2, -w / 2], [-l / 2, -w / 2], [-l / 2, w / 2], [l / 2, 0], [-l / 2, 0], [0, w / 2], [0, -w / 2]]) pts.push([x + a * c - b * s, y + a * s + b * c]); return pts; }
function hits(x, y, h) { const P = corners(x, y, h); for (const r of obs) { for (const [px, py] of P) if (px > r[0] && px < r[0] + r[2] && py > r[1] && py < r[1] + r[3]) return true;
    // rect corners inside car
    const c = Math.cos(-h), s = Math.sin(-h); for (const [qx, qy] of [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]]) { const dx = qx - x, dy = qy - y, lx = dx * c - dy * s, ly = dx * s + dy * c; if (Math.abs(lx) < CL / 2 && Math.abs(ly) < CWD / 2) return true; } } return false; }
function inSpot() { const sp = L.spot, R = sp.d === 'v' ? [sp.x - 9, sp.y - 16, 18, 32] : [sp.x - 16, sp.y - 9, 32, 18];
  if (!corners(car.x, car.y, car.h).slice(0, 4).every(([x, y]) => x >= R[0] && x <= R[0] + R[2] && y >= R[1] && y <= R[1] + R[3])) return false;
  const want = sp.d === 'v' ? -Math.PI / 2 : 0; let d = ((car.h - want) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; // d in [-pi,pi]
  if (sp.face === undefined) return Math.abs(d) < .25 || Math.abs(Math.abs(d) - Math.PI) < .25;
  if (sp.face === 0) return Math.abs(d) < .25; return Math.abs(Math.abs(d) - Math.PI) < .25; }
const MUS_G = PP.genSong('valet-parking', false);
function update(dt) { PP.playSong(MUS_G); clock += dt; if (msgT > 0) msgT -= dt; if (bumpT > 0) bumpT -= dt; if (state !== 'play') return; t += dt;
  let gas = 0, steer = 0; if (ctl) { const c = ctl(); gas = c.g; steer = c.s; } else { gas = (PP.down('ArrowUp', 'KeyW', 'gas') ? 1 : 0) - (PP.down('ArrowDown', 'KeyS', 'rev') ? 1 : 0); steer = (PP.down('ArrowRight', 'KeyD', 'right') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA', 'left') ? 1 : 0); }
  car.st += (steer * .6 - car.st) * Math.min(1, dt * 8);
  if (gas) car.v += gas * (Math.sign(car.v) === -gas ? 140 : 60) * dt; else car.v -= Math.sign(car.v) * Math.min(Math.abs(car.v), 70 * dt);
  car.v = Math.max(-30, Math.min(55, car.v));
  const nh = car.h + car.v / WB * Math.tan(car.st) * dt, nx = car.x + Math.cos(nh) * car.v * dt, ny = car.y + Math.sin(nh) * car.v * dt;
  if (hits(nx, ny, nh)) { if (Math.abs(car.v) > 6 && bumpT <= 0) { bumps++; bumpT = .6; PP.sfx('hit'); PP.shake(3); msg = bumps >= 3 ? 'TOO MANY BUMPS' : 'BUMP!'; msgT = 1; PP.burst(nx + Math.cos(nh) * Math.sign(car.v) * 11, ny + Math.sin(nh) * Math.sign(car.v) * 11, 6, ['#fff', '#ffd23f'], 40, .3, 8); } car.v *= -.25; if (bumps >= 3) return end(false); }
  else { car.x = nx; car.y = ny; car.h = nh; }
  if (Math.abs(car.st) > .4 && Math.abs(car.v) > 30 && Math.random() < .3) skids.push({ x: car.x - Math.cos(car.h) * 8, y: car.y - Math.sin(car.h) * 8, t: 2 }); skids.forEach(s => s.t -= dt); skids = skids.filter(s => s.t > 0);
  if (inSpot() && Math.abs(car.v) < 4) { holdT += dt; if (holdT > .8) end(true); } else holdT = 0; }
function end(ok) { const st = ok ? 1 + (bumps === 0 ? 1 : 0) + (t <= L.par ? 1 : 0) : 0; if (ok) { S.stars[li] = Math.max(S.stars[li] || 0, st); S.open = Math.max(S.open, li + 2); PP.save('valet-parking', S); PP.sfx('win'); PP.burst(car.x, car.y, 24, ['#ffd23f', '#5ad87a', '#fff'], 80, .7, 16); } else PP.sfx('lose'); result = { ok, st }; state = 'done'; }
// drawing
function drawCar(x, y, h, c, me) { g.save(); g.translate(x, y); g.rotate(h); PP.rect(-CL / 2 + 1, -CWD / 2 + 1, CL, CWD, '#00000044'); PP.rect(-CL / 2, -CWD / 2, CL, CWD, c);
  PP.rect(-CL / 2 + 3, -CWD / 2 - 1, 4, 1, K); PP.rect(CL / 2 - 7, -CWD / 2 - 1, 4, 1, K); PP.rect(-CL / 2 + 3, CWD / 2, 4, 1, K); PP.rect(CL / 2 - 7, CWD / 2, 4, 1, K);
  PP.rect(2, -CWD / 2 + 1, 5, CWD - 2, '#9ad8ff'); PP.rect(-8, -CWD / 2 + 1, 3, CWD - 2, '#7ab8e0'); PP.rect(-4, -CWD / 2 + 1, 6, CWD - 2, '#ffffff22');
  PP.rect(CL / 2 - 1, -CWD / 2 + 1, 1, 2, '#fff8c0'); PP.rect(CL / 2 - 1, CWD / 2 - 3, 1, 2, '#fff8c0'); PP.rect(-CL / 2, -CWD / 2 + 1, 1, 2, '#ff3a3a'); PP.rect(-CL / 2, CWD / 2 - 3, 1, 2, '#ff3a3a');
  if (me && car.v < -1) { PP.rect(-CL / 2 - 1, -CWD / 2 + 1, 1, 2, '#fff'); PP.rect(-CL / 2 - 1, CWD / 2 - 3, 1, 2, '#fff'); } g.restore(); }
function lot() { g.fillStyle = '#55555e'; g.fillRect(0, 0, W, H); for (let y = 16; y < H; y += 6) for (let x = (y * 7) % 11; x < W; x += 13) PP.rect(x, y, 1, 1, '#ffffff10');
  // bay lines for parked rows
  const bays = L.cars.concat([{ x: L.spot.x, y: L.spot.y, d: L.spot.d }]); bays.forEach(c => { if (c.d === 'v') { PP.rect(c.x - 15, c.y - 17, 1, 34, '#e8e8e8aa'); PP.rect(c.x + 15, c.y - 17, 1, 34, '#e8e8e8aa'); } else if (!L.gap) { PP.rect(c.x - 17, c.y - 11, 34, 1, '#e8e8e8aa'); PP.rect(c.x - 17, c.y + 11, 34, 1, '#e8e8e8aa'); } });
  if (L.gap) for (let x = 0; x < W; x += 20) PP.rect(x, 140, 10, 1, '#ffd23f88');
  L.rects.forEach(([x, y, w, h, tp]) => { if (tp === 'wall') { PP.rect(x, y, w, h, '#3a3a42'); PP.rect(x, y, w, 1, '#6a6a72'); for (let k = x; k < x + w; k += 8) PP.rect(k, y + h - 2, 4, 2, '#ffd23f'); }
    else if (tp === 'island') { PP.rect(x, y, w, h, '#7a7a80'); PP.rect(x + 2, y + 2, w - 4, h - 4, '#4a9a4a'); for (let k = 0; k < w * h / 300; k++) { const tx = x + 6 + (k * 37) % (w - 12), ty = y + 6 + (k * 23) % (h - 12); PP.rect(tx - 3, ty - 3, 6, 6, '#3a7a3a'); PP.rect(tx - 2, ty - 2, 2, 2, '#5ab85a'); } }
    else if (tp === 'kerb') { PP.rect(x, y, w, h, '#8a8a90'); for (let k = x; k < x + w; k += 16) PP.rect(k, y, 8, 3, '#e84a4a'); PP.rect(x, y + 4, w, h - 4, '#6a9a5a'); }
    else if (tp === 'pillar') { PP.rect(x, y, w, h, '#8a8a92'); PP.rect(x + 2, y + 2, w - 4, h - 4, '#a8a8b0'); for (let k = 0; k < 2; k++) PP.rect(x + 2, y + 3 + k * 5, w - 4, 2, '#ffd23f'); }
    else { g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); PP.rect(x + 1, y + h * .55, w - 2, 1.5, '#fff'); } }); }
function spotDraw() { const sp = L.spot, R = sp.d === 'v' ? [sp.x - 9, sp.y - 16, 18, 32] : [sp.x - 16, sp.y - 9, 32, 18]; const on = state === 'play' && holdT > 0, p = .5 + .5 * Math.sin(clock * 5);
  g.fillStyle = on ? `rgba(90,216,122,${.3 + holdT * .5})` : `rgba(255,210,63,${.15 + p * .2})`; g.fillRect(R[0], R[1], R[2], R[3]); g.strokeStyle = on ? '#5ad87a' : '#ffd23f'; g.lineWidth = 1; g.strokeRect(R[0] + .5, R[1] + .5, R[2] - 1, R[3] - 1);
  PP.text('P', sp.x, sp.y - 3, { a: 'c', c: on ? '#5ad87a' : '#ffd23f' });
  if (sp.face !== undefined) { const want = (sp.d === 'v' ? -Math.PI / 2 : 0) + (sp.face ? Math.PI : 0), ax = sp.x + Math.cos(want) * 10, ay = sp.y + Math.sin(want) * 10; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(ax + Math.cos(want) * 3, ay + Math.sin(want) * 3); g.lineTo(ax + Math.cos(want + 2.3) * 4, ay + Math.sin(want + 2.3) * 4); g.lineTo(ax + Math.cos(want - 2.3) * 4, ay + Math.sin(want - 2.3) * 4); g.fill(); } }
function render() { if (!L) L = LOTS[0]; if (state === 'menu') return menu(); lot(); spotDraw();
  skids.forEach(s => { g.globalAlpha = s.t / 2 * .4; PP.rect(s.x - 1, s.y - 1, 2, 2, K); g.globalAlpha = 1; });
  L.cars.forEach(c => drawCar(c.x, c.y, c.d === 'v' ? (c.c % 2 ? -Math.PI / 2 : Math.PI / 2) : (c.c % 2 ? 0 : Math.PI), PAL[c.c % PAL.length]));
  drawCar(car.x, car.y, car.h, '#ff5aa8', true); if (state === 'play') { PP.rect(car.x - 1, car.y - 1, 2, 2, '#fff'); }
  PP.drawParts(); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 14); PP.text(L.n, 4, 4, { c: '#ffd23f' }); PP.text('TIME ' + t.toFixed(1), 160, 4, { a: 'c', c: t > L.par ? '#ff8a8a' : '#fff' }); PP.text('PAR ' + L.par, 214, 4, { c: '#aaa' });
  for (let k = 0; k < 3; k++) PP.rect(290 + k * 9, 4, 7, 6, k < 3 - bumps ? '#5ad87a' : '#e84a4a');
  if (msgT > 0) PP.text(msg, W / 2, 26, { a: 'c', c: '#fff', sh: K }); if (state === 'play' && t < 3 && li === 0) PP.text(PP.isTouch ? 'USE THE PEDALS AND STEERING BUTTONS' : 'ARROW KEYS OR WASD TO DRIVE', W / 2, 120, { a: 'c', c: '#fff', sh: K });
  if (state === 'play' && PP.isTouch) PP.drawV();
  if (state === 'done') { g.fillStyle = 'rgba(26,26,30,.8)'; g.fillRect(0, 0, W, H); const r = result; PP.text(r.ok ? 'PARKED!' : 'CAR DENTED', W / 2, 30, { a: 'c', s: 2, c: r.ok ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text('TIME ' + t.toFixed(1) + '   BUMPS ' + bumps, W / 2, 52, { a: 'c', c: '#fff' });
    for (let k = 0; k < 3; k++) { const sx = 136 + k * 24; g.fillStyle = k < r.st ? '#ffd23f' : '#4a4a52'; g.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 4 : 9; g.lineTo(sx + Math.cos(an) * rr, 74 + Math.sin(an) * rr); } g.fill(); }
    PP.text('PARK IT, NO BUMPS, BEAT PAR ' + L.par, W / 2, 90, { a: 'c', c: '#ccc' }); const nx = r.ok && li < LOTS.length - 1;
    if (nx && PP.button('NEXT', 40, 108, 76, 22, { fill: '#ffd23f' })) start(li + 1); if (PP.button('AGAIN', nx ? 122 : 82, 108, 76, 22, { fill: r.ok ? '#f4f4f4' : '#ffd23f' })) start(li); if (PP.button('MENU', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; } }
function menu() { g.fillStyle = '#55555e'; g.fillRect(0, 0, W, H); for (let x = 10; x < W; x += 30) PP.rect(x, 0, 1, 40, '#e8e8e8aa'); PP.text('VALET PARKING', W / 2, 46, { a: 'c', s: 3, c: '#ffd23f', sh: K }); drawCar(40 + (clock * 40) % 260, 20, 0, '#ff5aa8');
  LOTS.forEach((l, i) => { const x = 12 + (i % 3) * 100, y = 74 + Math.floor(i / 3) * 40, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 96, 34, { disabled: !open, fill: '#e8e8f0' })) start(i);
    if (open) { PP.text(l.n, x + 48, y + 6, { a: 'c', c: '#3a3a52' }); for (let k = 0; k < 3; k++) PP.rect(x + 36 + k * 9, y + 19, 7, 7, k < (S.stars[i] || 0) ? '#ffd23f' : '#00000022'); } }); }
PP.vbuttons([{ k: 'left', x: 4, y: 156, w: 34, h: 40, label: '<' }, { k: 'right', x: 42, y: 156, w: 34, h: 40, label: '>' }, { k: 'rev', x: 244, y: 156, w: 34, h: 40, label: 'REV' }, { k: 'gas', x: 282, y: 156, w: 34, h: 40, label: 'GO' }]);
PP.loop(update, render);

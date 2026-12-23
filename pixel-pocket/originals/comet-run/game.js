/* Comet Run - an original Pixel Pocket 3D space survival game (low-poly renderer) */
const W = 240, H = 150;
const g = ART.start(W, H, '#08081a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
const F = 120; // focal length
/* meshes */
function rockMesh(r) {
  const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  V = V.map(v => { const l = Math.hypot(...v), k = r * PP.rnd(.75, 1.15) / l; return v.map(c => c * k); });
  const Fc = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  return { V, F: Fc };
}
const SHIP = { V: [[0, 0, 2.2], [-1.6, -.2, -1], [1.6, -.2, -1], [0, .7, -.8], [0, -.5, -1], [-.5, .1, -1.1], [.5, .1, -1.1]], F: [[0, 1, 3], [0, 3, 2], [0, 4, 1], [0, 2, 4], [1, 4, 3], [2, 3, 4]] };
const CUBE = { V: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], F: [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [3, 2, 6], [3, 6, 7], [1, 5, 6], [1, 6, 2], [0, 3, 7], [0, 7, 4]] };
const ROCKS = Array.from({ length: 8 }, () => rockMesh(1));
const LIGHT = (() => { const l = [-.4, .7, -.6], n = Math.hypot(...l); return l.map(c => c / n); })();
const rot = (v, a, b) => { let [x, y, z] = v; let c = Math.cos(a), s = Math.sin(a); [x, z] = [x * c - z * s, x * s + z * c]; c = Math.cos(b); s = Math.sin(b); [y, z] = [y * c - z * s, y * s + z * c]; return [x, y, z]; };
let ship, objs, stars, speed, dist, fuel, shield, state = 'title', t, spawnZ, hurtT, msg = '', msgT = 0, camX = 0, camY = 0, pattern = 0;
let best = PP.load('comet-run', { dist: 0 });
const BX = 9, BY = 5.5;
function reset() { ship = { x: 0, y: 0, vx: 0, vy: 0, roll: 0, pitch: 0 }; objs = []; speed = 22; dist = 0; fuel = 100; shield = 3; t = 0; spawnZ = 30; hurtT = 0; state = 'play'; PP.sfx('click'); }
function initStars() { stars = []; for (let i = 0; i < 120; i++) stars.push({ x: PP.rnd(-60, 60), y: PP.rnd(-40, 40), z: PP.rnd(1, 90) }); }
function addRock(x, y, z, s) { objs.push({ k: 'rock', m: PP.pick(ROCKS), x, y, z, s: s || PP.rnd(1, 2.4), a: Math.random() * 6, b: Math.random() * 6, va: PP.rnd(-2, 2), vb: PP.rnd(-2, 2), col: PP.pick([[140, 110, 90], [120, 110, 120], [150, 120, 80], [110, 100, 95]]) }); }
function spawnRow(z) {
  const lvl = dist / 600; const r = Math.random();
  if (r < .18 && lvl > .5) { // ring with a gap
    const gx = PP.rnd(-BX + 3, BX - 3), gy = PP.rnd(-BY + 2, BY - 2); for (let a = 0; a < 6.28; a += .45) { const x = gx + Math.cos(a) * 5.5, y = gy + Math.sin(a) * 4.2; if (Math.abs(x) < BX + 3 && Math.abs(y) < BY + 3) addRock(x, y, z, 1.3); }
    objs.push({ k: 'fuel', x: gx, y: gy, z, a: 0 });
  } else if (r < .3 && lvl > 1) { // wall with hole
    const hx = PP.rnd(-BX + 3, BX - 3); for (let x = -BX - 2; x <= BX + 2; x += 2.6) if (Math.abs(x - hx) > 3.2) for (let y = -BY; y <= BY; y += 3.4) addRock(x, y + PP.rnd(-.4, .4), z, 1.5);
  } else { const n = 2 + Math.floor(Math.min(5, lvl * 1.4)); for (let i = 0; i < n; i++) addRock(PP.rnd(-BX - 1, BX + 1), PP.rnd(-BY - 1, BY + 1), z + PP.rnd(-3, 3)); if (Math.random() < .35) objs.push({ k: 'fuel', x: PP.rnd(-BX + 1, BX - 1), y: PP.rnd(-BY + 1, BY - 1), z, a: 0 }); }
  if (lvl > 1.5 && Math.random() < .12) objs.push({ k: 'comet', x: PP.pick([-1, 1]) * 22, y: PP.rnd(-BY, BY), z: z * .6, vx: 0, a: 0, m: PP.pick(ROCKS), s: 1.2, b: 0, va: 4, vb: 3, col: [255, 140, 60] });
}
function step(dt) {
  t += dt; if (msgT > 0) msgT -= dt; hurtT -= dt;
  let ix = (PP.right() || PP.down('VR') ? 1 : 0) - (PP.left() || PP.down('VL') ? 1 : 0), iy = (PP.up() || PP.down('VU') ? 1 : 0) - (PP.dn() || PP.down('VD') ? 1 : 0);
  if (PP.ptr.down && PP.isTouch) { if (!drag) drag = { x: PP.ptr.x, y: PP.ptr.y, sx: ship.x, sy: ship.y }; ship.x = PP.clamp(drag.sx + (PP.ptr.x - drag.x) * .12, -BX, BX); ship.y = PP.clamp(drag.sy - (PP.ptr.y - drag.y) * .12, -BY, BY); ix = (PP.ptr.x - drag.x) / 30; } else drag = null;
  ship.vx += (ix * 26 - ship.vx * 6) * dt; ship.vy += (iy * 22 - ship.vy * 6) * dt; ship.x = PP.clamp(ship.x + ship.vx * dt, -BX, BX); ship.y = PP.clamp(ship.y + ship.vy * dt, -BY, BY);
  ship.roll += (-PP.clamp(ix, -1, 1) * .6 - ship.roll) * dt * 6; ship.pitch += (iy * .25 - ship.pitch) * dt * 6;
  speed = 22 + dist / 90; const dz = speed * dt; dist += dz;
  fuel -= dt * 3.2; if (fuel <= 0) return lose('OUT OF FUEL');
  for (const o of objs) { o.z -= dz; if (o.va) { o.a += o.va * dt; o.b += o.vb * dt; } if (o.k === 'fuel') o.a += dt * 2; if (o.k === 'comet') { o.x += (o.x > 0 ? -1 : 1) * 0 - Math.sign(o.x0 === undefined ? (o.x0 = o.x) : o.x0) * 14 * dt; }
    if (!o.done && o.z < 1.2 && o.z > -1.2) { const dx = o.x - ship.x, dy = o.y - ship.y;
      if (o.k === 'fuel') { if (Math.hypot(dx, dy) < 1.6) { o.done = true; fuel = Math.min(100, fuel + 30); PP.sfx('coin'); msg = '+FUEL'; msgT = .7; } }
      else if (Math.hypot(dx, dy * 1.2) < (o.s || 1) * .85 + .7 && hurtT <= 0) { o.done = true; shield--; hurtT = 1; PP.sfx('boom'); PP.shake(8); if (shield <= 0) return lose('SHIP DESTROYED'); msg = shield === 1 ? 'SHIELD LOW!' : 'HIT!'; msgT = 1; } } }
  objs = objs.filter(o => o.z > -4 && !(o.k === 'fuel' && o.done));
  spawnZ -= dz; while (spawnZ < 70) { spawnRow(spawnZ + 10); spawnZ += Math.max(5, 12 - dist / 300); }
  for (const s of stars) { s.z -= dz * 1.5; if (s.z < 1) { s.z += 90; s.x = PP.rnd(-60, 60); s.y = PP.rnd(-40, 40); } }
  camX += (ship.x * .55 - camX) * dt * 5; camY += (ship.y * .55 + 1.2 - camY) * dt * 5;
}
let drag = null;
function lose(why) { state = 'over'; msg = why; PP.sfx('lose'); if (dist > best.dist) best.dist = dist; PP.save('comet-run', best); }
const CAMZ = -7;
function proj(x, y, z) { const zz = z - CAMZ; return [W / 2 + (x - camX) * F / zz, H / 2 - (y - camY) * F / zz, zz]; }
function pushMesh(list, m, px, py, pz, sc, a, b, col, rollZ, glow) {
  const P = m.V.map(v => { let w = v.map(c => c * sc); if (rollZ !== undefined) { const c = Math.cos(rollZ), s = Math.sin(rollZ); w = [w[0] * c - w[1] * s, w[0] * s + w[1] * c, w[2]]; } w = rot(w, a, b); return [w[0] + px, w[1] + py, w[2] + pz]; });
  for (const f of m.F) { const [A, B, C] = f.map(i => P[i]); const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(c => c / nl);
    const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, cz = (A[2] + B[2] + C[2]) / 3; const view = [cx - camX, cy - camY, cz - CAMZ];
    if (n[0] * view[0] + n[1] * view[1] + n[2] * view[2] > 0) continue;
    if (cz - CAMZ < .5) continue;
    let l = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]); l = glow ? 1 : l > .72 ? 1.12 : l > .42 ? .86 : l > .16 ? .62 : .4; const fog = Math.min(1, Math.max(0, (cz - 30) / 45));
    const r = col[0] * l * (1 - fog) + 8 * fog, gg = col[1] * l * (1 - fog) + 8 * fog, bb = col[2] * l * (1 - fog) + 26 * fog;
    list.push({ z: cz, e: fog < .5 && cz < 26, p: [A, B, C].map(q => proj(...q)), c: 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (bb | 0) + ')' }); }
}
const q3 = v => Math.round(v * 3) / 3;
function render() { PP.pad(state === 'play' && { move: 'STEER' });
  ART.pace(); ART.space('cmr', '#5a2a9a', '#2a5ab8'); ART.put(ART.planet(26, '#f08a5a', 1), W * .78 - camX * 1.4, H * .3 + camY * 1.4, .34); ART.put(ART.planet(9, '#8ac8f0', 0), W * .16 - camX * 1.1, H * .22 + camY, .34);
  for (const s of stars) { const [x, y, z] = proj(s.x, s.y, s.z); if (x < 0 || x > W || y < 0 || y > H) continue; const b = Math.min(255, 400 / z * 10) | 0; g.fillStyle = 'rgb(' + b + ',' + b + ',' + Math.min(255, b + 40) + ')'; const len = Math.max(1, speed / z * .4); { const a = Math.atan2(y - H / 2, x - W / 2), l9 = Math.min(9, len * 1.6), w9 = Math.min(1.6, 26 / z); g.fillRect(q3(x), q3(y), w9, w9); if (l9 > 1.5) { g.strokeStyle = g.fillStyle; g.lineWidth = w9 * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * l9, y - Math.sin(a) * l9); g.stroke(); } } }
  const list = [];
  for (const o of objs) { if (o.z > 75 || o.done && o.k !== 'rock') continue;
    if (o.k === 'rock' || o.k === 'comet') pushMesh(list, o.m, o.x, o.y, o.z, o.s, o.a, o.b, o.col, undefined, o.k === 'comet');
    if (o.k === 'fuel') { const [gx9, gy9, gz9] = proj(o.x, o.y + Math.sin(t * 3 + o.z) * .2, o.z); if (gz9 > 1) ART.glow(gx9, gy9, Math.min(60, 260 / gz9), '#5affa0', .6); }
    if (o.k === 'fuel') pushMesh(list, CUBE, o.x, o.y + Math.sin(t * 3 + o.z) * .2, o.z, .45, o.a, .6, [90, 255, 160], undefined, false); }
  if (state !== 'title' && !(hurtT > 0 && Math.floor(hurtT * 6) % 2)) pushMesh(list, SHIP, ship.x, ship.y, 0, .8, 0, ship.pitch, [150, 200, 255], ship.roll);
  list.sort((a, b) => b.z - a.z);
  for (const tri of list) { g.fillStyle = tri.c; g.beginPath(); g.moveTo(tri.p[0][0], tri.p[0][1]); g.lineTo(tri.p[1][0], tri.p[1][1]); g.lineTo(tri.p[2][0], tri.p[2][1]); g.closePath(); g.fill(); g.strokeStyle = tri.e ? 'rgba(20,14,44,.55)' : tri.c; g.lineWidth = .6; g.stroke(); }
  /* engine glow and comet tails */
  if (state !== 'title') { const [ex, ey] = proj(ship.x, ship.y - .05, -1.1); ART.glow(ex, ey, 16 + Math.sin(PP.time * 30) * 2, '#5ac8ff', .8); ART.puff(ex, ey, 3 + Math.sin(PP.time * 40) * .6, '#7fe3ff'); ART.puff(ex, ey, 1.6, '#ffffff'); }
  for (const o of objs) if (o.k === 'comet') { const [x, y] = proj(o.x, o.y, o.z), [x2, y2] = proj(o.x - Math.sign(o.x0) * 6, o.y, o.z + 2); for (const [w9, c9] of [[9, 'rgba(255,120,40,.3)'], [5, 'rgba(255,176,64,.6)'], [2, '#fff0b0']]) { g.strokeStyle = c9; g.lineWidth = w9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x2 - x) * (2 - w9 * .1), y + (y2 - y) * (2 - w9 * .1)); g.stroke(); } g.lineCap = 'butt'; }
}
const MUS_G = PP.genSong('comet-run', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state === 'title') { if (!stars) initStars(); t += dt; for (const s of stars) { s.z -= dt * 20; if (s.z < 1) s.z += 90; } for (const o of objs || []) { o.z -= dt * 10; o.a += dt * o.va; if (o.z < 14) o.z += 50; } if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); return; }
  if (state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); return; }
  if (state === 'pause') { if (PP.hit('KeyP', 'Escape') || PP.ptr.hit) state = 'play'; return; } if (PP.hit('KeyP', 'Escape')) { state = 'pause'; return; }
  step(dt);
}
function draw() {
  if (!stars) initStars();
  if (state === 'title' && !objs) { objs = []; for (let i = 0; i < 14; i++) addRock(PP.rnd(-14, 14), PP.rnd(-7, 7), PP.rnd(18, 60)); }
  render();
  if (state === 'title') { PP.rect(0, 0, W, H, 'rgba(16,10,56,.3)'); ART.title(['COMET RUN'], 20, ['#ffb040'], PP.time, 3.4); PP.text('DODGE THE ROCKS, GRAB FUEL, SURVIVE', W / 2, 58, { a: 'c', c: '#fff', sh: K });
    PP.text(PP.isTouch ? 'DRAG TO STEER' : 'ARROWS OR WASD TO STEER', W / 2, 74, { a: 'c', c: '#c8d8ff', sh: K }); PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 100, { a: 'c', c: Math.sin(PP.time * 5) > 0 ? '#fff' : '#ffd23f' });
    if (best.dist) PP.text('BEST ' + Math.floor(best.dist) + ' KM', W / 2, 120, { a: 'c', c: '#9fe0b0' }); return; }
  if (hurtT > .7) { g.fillStyle = '#ff303040'; g.fillRect(0, 0, W, H); }
  /* HUD */
  PP.text(Math.floor(dist) + ' KM', 6, 5, { c: '#fff', sh: K }); PP.text('BEST ' + Math.floor(best.dist), 6, 14, { c: '#ffffff88' });
  PP.text('FUEL', W - 54, 5, { a: 'r', c: fuel < 25 && Math.sin(PP.time * 10) > 0 ? '#ff5a5a' : '#9fffb0' }); if (0) PP.text('', 0, 0, { c: fuel < 25 && Math.sin(PP.time * 10) > 0 ? '#ff5a5a' : '#9fffb0' }); ART.bar(W - 51, 4, 46, 8, Math.max(0, fuel) / 100, fuel < 25 ? '#ff5a5a' : '#5ae090');
  for (let i = 0; i < 3; i++) ART.bar(W - 51 + i * 16, 13, 14, 6, i < shield ? 1 : 0, '#7fe3ff'); PP.text('SHIELD', W - 54, 14, { a: 'r', c: '#7fe3ff' });
  PP.text(Math.round(speed * 10) + ' SPD', W / 2, H - 9, { a: 'c', c: '#ffffff66' });
  if (msgT > 0) PP.text(msg, W / 2, 30, { a: 'c', c: msg.startsWith('+') ? '#9fffb0' : '#ff8f8f', sh: K });
  if (state === 'pause') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); PP.text('PAUSED', W / 2, 64, { a: 'c', s: 2, c: '#fff' }); }
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(16,10,56,.55)'); ART.panel(30, 30, 180, 68, '#24285c'); PP.rect(31, 31, 178, 22, '#ffb0a0'); PP.text(msg, W / 2, 35, { a: 'c', s: 2, c: K }); PP.text('YOU FLEW ' + Math.floor(dist) + ' KM', W / 2, 70, { a: 'c', c: '#fff' }); PP.text('BEST ' + Math.floor(best.dist) + ' KM', W / 2, 82, { a: 'c', c: '#9fe0b0' }); PP.text('TAP TO FLY AGAIN', W / 2, 110, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

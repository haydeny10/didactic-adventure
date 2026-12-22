/* Rooftop Cats - an original Pixel Pocket platform racer */
const W = 320, H = 180;
PP.screen(W, H, '#141a36');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#1a1410', w: '#fff', o: '#ff9a3c', O: '#c46a1c', g: '#9e9e9e', G: '#616161', s: '#f2e6d0', S: '#c9b48a', B: '#2a2a3a', b: '#4a4a5e', p: '#ff9eb5', y: '#ffd23f', e: '#5fd35f', c: '#7fe3ff' };
const catFrames = (F, f, E) => [
  ['..........F..F', '.........FFFFF', 'F........FEFEF', '.F.......FFpFF', '.FFFFFFFFFFFF.', '..FfFFFFFfFF..', '..FFFFFFFFFF..', '..F.F....F.F..', '..F..F..F..F..'],
  ['..........F..F', 'F........FFFFF', '.F.......FEFEF', '..F......FFpFF', '..FFFFFFFFFFF.', '..FfFFFFFfFF..', '..FFFFFFFFFF..', '...FF....FF...', '...F......F...'],
  ['F.........F..F', '.F.......FFFFF', '..F......FEFEF', '..FFFFFFFFFpFF', '.FFFFFFFFFFFF.', 'F.FfFFFFFfF...', '..F.......F...', '.F.........F..', '..............'],
].map(r => PP.sprite(r.map(x => x.replace(/F/g, F).replace(/f/g, f).replace(/E/g, E)), pal, 2));
const CATS = [
  { n: 'YOU', fr: catFrames('o', 'O', 'e'), col: '#ff9a3c' },
  { n: 'SOOT', fr: catFrames('B', 'b', 'y'), col: '#9e9e9e' },
  { n: 'PEARL', fr: catFrames('s', 'S', 'c'), col: '#f2e6d0' },
  { n: 'ASH', fr: catFrames('g', 'G', 'y'), col: '#c9c9c9' },
];
const FISH = PP.sprite(['...ccc.c', '.cccccccc', 'ckcccccc.', '.cccccccc', '...ccc.c'], pal, 1);
const COURSES = [
  { n: 'DOWNTOWN', sky: ['#0b1030', '#2a2a6a'], b: ['#2a3050', '#323a5e', '#252b48'], win: '#ffd23f', len: 260 },
  { n: 'HARBOUR', sky: ['#1a0a2a', '#7a3a5a'], b: ['#3a2a3a', '#4a3040', '#30242f'], win: '#ff9a3c', len: 300 },
  { n: 'SNOWY TOWN', sky: ['#081a2a', '#2a5a7a'], b: ['#30404e', '#3a4a5a', '#28343f'], win: '#7fe3ff', len: 340, snow: 1 },
];
const T = 16, GRAV = 900, JUMP = -330, RUN = 120, ACC = 700;
let solids = [], awn = [], fish = [], finishX = 0, C, ci = 0, cats = [], state = 'menu', cd = 0, rt = 0, order = [], camX = 0, save = PP.load('rooftop-cats', { best: {}, won: {} }), stars = [], flakes = [];
for (let i = 0; i < 50; i++) stars.push([PP.rnd(W * 2), PP.rnd(90)]);
for (let i = 0; i < 60; i++) flakes.push({ x: PP.rnd(W), y: PP.rnd(H), s: PP.rnd(10, 30) });
function buildCourse(c) {
  C = c; solids = []; awn = []; fish = []; let x = -40, y = 120, n = 0;
  solids.push({ x: -200, y: 120, w: 360, h: 200, kind: 0 }); x = 160;
  while (x < c.len * T) {
    const dy = PP.pick([-32, -16, 0, 0, 16, 32, 48]), ny = PP.clamp(y + dy, 70, 140), up = ny < y, gap = PP.ri(2, up ? 3 : 4) * T, w = PP.ri(6, 14) * T; x += gap; y = ny;
    const b = { x, y, w, h: 300, kind: n % 3 }; solids.push(b);
    if (w > 7 * T && Math.random() < .7) { const cx = x + PP.ri(3, w / T - 5) * T; solids.push({ x: cx, y: y - PP.pick([16, 24, 32]), w: 12, h: 60, kind: 'chim' }); }
    if (Math.random() < .3 && n > 2) awn.push({ x: x + w - 26, y: y - 4, w: 22 });
    if (Math.random() < .5) fish.push({ x: x + PP.ri(1, w / T - 1) * T + 4, y: y - 40, t: 0 });
    x += w; n++;
  }
  finishX = x - 40;
}
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function start() {
  buildCourse(COURSES[ci]); cats = CATS.map((c, i) => ({ c, x: 40 - i * 18, y: 100, w: 16, h: 14, vx: 0, vy: 0, ground: false, boost: 0, fr: 0, face: 1, done: false, t: 0, lastSafe: { x: 40, y: 100 }, ai: i > 0, skill: [1, .93, .97, .9][i], fall: 0, coyote: 0, jumpBuf: 0 }));
  order = []; state = 'count'; cd = 3.4; rt = 0; camX = 0; PP.sfx('click');
}
function physics(k, dt, left, right, jumpHit, jumpHeld) {
  if (k.fall > 0) { k.fall -= dt; if (k.fall <= 0) { k.x = k.lastSafe.x; k.y = k.lastSafe.y - 20; k.vx = 0; k.vy = 0; } return; }
  const top = RUN * (k.boost > 0 ? 1.45 : 1) * (k.ai ? k.skill : 1);
  const dir = (right ? 1 : 0) - (left ? 1 : 0);
  if (dir) { k.vx += dir * ACC * dt; k.face = dir; } else k.vx *= Math.pow(.001, dt);
  k.vx = PP.clamp(k.vx, -top, top);
  if (jumpHit) k.jumpBuf = .12; else k.jumpBuf -= dt;
  k.coyote -= dt; if (k.ground) k.coyote = .1;
  if (k.jumpBuf > 0 && k.coyote > 0) { k.vy = JUMP; k.ground = false; k.coyote = 0; k.jumpBuf = 0; if (!k.ai) PP.sfx('jump'); }
  if (!jumpHeld && k.vy < -120) k.vy = -120;
  k.vy = Math.min(500, k.vy + GRAV * dt);
  k.x += k.vx * dt; for (const s of solids) if (overlaps(k, s)) { if (k.vx > 0) k.x = s.x - k.w; else if (k.vx < 0) k.x = s.x + s.w; k.vx = 0; }
  k.y += k.vy * dt; k.ground = false;
  for (const s of solids) if (overlaps(k, s)) { if (k.vy > 0) { k.y = s.y - k.h; k.vy = 0; k.ground = true; if (s.kind !== 'chim') k.lastSafe = { x: PP.clamp(k.x, s.x + 4, s.x + s.w - 20), y: s.y }; } else if (k.vy < 0) { k.y = s.y + s.h; k.vy = 0; } }
  for (const a of awn) if (k.vy > 0 && k.x + k.w > a.x && k.x < a.x + a.w && k.y + k.h > a.y && k.y + k.h < a.y + 8) { k.vy = JUMP * 1.35; if (!k.ai) PP.sfx('power'); }
  for (const f of fish) if (f.t <= 0 && Math.abs(k.x + 8 - f.x) < 12 && Math.abs(k.y + 7 - f.y) < 12) { f.t = 5; k.boost = 2.5; if (!k.ai) PP.sfx('coin'); }
  if (k.boost > 0) k.boost -= dt;
  if (k.y > H + 40) { k.fall = .8; if (!k.ai) { PP.sfx('lose'); PP.floatText('OOPS! -1 SEC', W / 2, 60, '#ff9eb5'); } }
  k.fr += Math.abs(k.vx) * dt * .08;
}
function aiInput(k) {
  /* look ahead for gaps and walls */
  const ahead = k.x + k.w + 8, footY = k.y + k.h + 2;
  const groundAhead = solids.some(s => ahead > s.x && ahead < s.x + s.w && s.y >= footY - 40 && s.y < footY + 60);
  const wall = solids.some(s => k.x + k.w + 14 > s.x && k.x < s.x && s.y < k.y + k.h - 2 && s.y + s.h > k.y);
  return { right: true, jump: k.ground && (!groundAhead || wall) };
}
const MUS_G = PP.genSong('rooftop-cats', false);
function update(dt) { PP.playSong(MUS_G);
  for (const f of flakes) { f.y += f.s * dt; f.x -= 10 * dt; if (f.y > H) { f.y = 0; f.x = PP.rnd(W); } if (f.x < 0) f.x = W; }
  if (state === 'menu') {
    if (PP.hit(...PP.K.L)) { ci = (ci + 2) % 3; PP.sfx('click'); } if (PP.hit(...PP.K.R)) { ci = (ci + 1) % 3; PP.sfx('click'); }
    if (PP.hit(...PP.K.A, 'ArrowUp')) start(); return;
  }
  PP.vbuttons(state === 'race' || state === 'count' ? [{ k: 'ArrowLeft', x: 4, y: H - 48, w: 44, h: 44, label: '←' }, { k: 'ArrowRight', x: 52, y: H - 48, w: 44, h: 44, label: '→' }, { k: 'Space', x: W - 52, y: H - 48, w: 48, h: 44, label: 'JUMP' }] : []);
  if (state === 'results') { if (PP.hit(...PP.K.A) || PP.ptr.hit) { state = 'menu'; PP.sfx('click'); } return; }
  if (state === 'count') { const b = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== b && cd > 0) PP.sfx('tick'); if (cd <= 0) { state = 'race'; PP.sfx('power'); } }
  if (state === 'race') { rt += dt;
    for (const f of fish) f.t -= dt;
    cats.forEach(k => { if (k.done) { k.vx *= .9; k.x += k.vx * dt; return; }
      if (k.ai) { const a = aiInput(k); physics(k, dt, false, a.right, a.jump, true); } else physics(k, dt, PP.left(), PP.right(), PP.hit(...PP.K.A, 'ArrowUp', 'KeyW'), PP.down(...PP.K.A, 'ArrowUp', 'KeyW'));
      if (k.x >= finishX && !k.done) { k.done = true; k.t = rt; order.push(k); if (!k.ai) PP.sfx(order.length === 1 ? 'win' : 'coin'); } });
    const me = cats[0];
    if (me.done && (order.length === 4 || rt - me.t > 3)) { cats.filter(k => !k.done).sort((a, b) => b.x - a.x).forEach(k => { k.done = true; order.push(k); }); const place = order.indexOf(me) + 1, key = C.n; if (!save.best[key] || me.t < save.best[key]) save.best[key] = me.t; if (place === 1) save.won[key] = 1; PP.save('rooftop-cats', save); state = 'results'; }
  }
  const me = cats[0]; camX += (PP.clamp(me.x - W * .35, -60, finishX) - camX) * Math.min(1, dt * 6);
}
function draw() {
  if (!C) buildCourse(COURSES[ci]);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, C.sky[0]); gr.addColorStop(1, C.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (const s of stars) PP.rect(((s[0] - camX * .1) % (W * 2) + W * 2) % (W * 2) - 20, s[1], 1, 1, '#ffffffaa');
  g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(250 - camX * .05, 34, 14, 0, 7); g.fill(); g.fillStyle = C.sky[0]; g.beginPath(); g.arc(244 - camX * .05, 30, 12, 0, 7); g.fill();
  /* far skyline */
  for (let i = -1; i < 14; i++) { const bx = i * 30 - ((camX * .3) % 30), bh = 40 + ((i + Math.floor(camX * .3 / 30)) * 37 % 50); PP.rect(bx, H - bh - 10, 26, bh + 10, '#ffffff10'); }
  g.save(); g.translate(-Math.round(camX), 0);
  for (const s of solids) { if (s.x > camX + W + 20 || s.x + s.w < camX - 20) continue;
    if (s.kind === 'chim') { PP.rect(s.x, s.y, s.w, s.h, '#7a3a2a'); PP.rect(s.x - 2, s.y, s.w + 4, 4, '#5a2a1e'); for (let yy = s.y + 6; yy < s.y + s.h; yy += 6) PP.rect(s.x, yy, s.w, 1, '#5a2a1e'); continue; }
    const col = C.b[s.kind % 3]; PP.rect(s.x, s.y, s.w, H - s.y + 10, col); PP.rect(s.x - 2, s.y - 3, s.w + 4, 4, '#1a1a2a'); if (C.snow) PP.rect(s.x - 2, s.y - 5, s.w + 4, 3, '#fff');
    for (let wx = s.x + 6; wx < s.x + s.w - 8; wx += 14) for (let wy = s.y + 10; wy < H; wy += 16) PP.rect(wx, wy, 6, 8, ((wx * 7 + wy * 3) % 5) < 2 ? C.win : '#ffffff18'); }
  for (const a of awn) { for (let i = 0; i < a.w; i += 4) PP.rect(a.x + i, a.y, 4, 5, (i / 4) % 2 ? '#e0503a' : '#fff'); }
  for (const f of fish) if (f.t <= 0) g.drawImage(FISH, Math.round(f.x - 4), Math.round(f.y - 2 + Math.sin(PP.time * 4 + f.x) * 2));
  /* finish */
  for (let y = 0; y < H; y += 8) for (let i = 0; i < 2; i++) PP.rect(finishX + i * 4, y, 4, 4, ((y / 8 + i) % 2) ? '#fff' : '#111');
  PP.rect(finishX + 8, 20, 30, 12, '#e0503a'); PP.text('GOAL', finishX + 23, 23, { a: 'c', c: '#fff' });
  /* cats */
  cats.slice().reverse().forEach(k => { if (k.fall > 0) return; const fr = !k.ground ? k.c.fr[2] : Math.abs(k.vx) > 10 ? k.c.fr[Math.floor(k.fr) % 2] : k.c.fr[0]; const x = Math.round(k.x - 6), y = Math.round(k.y - 4);
    if (k.face < 0) { g.save(); g.translate(x + 28, y); g.scale(-1, 1); g.drawImage(fr, 0, 0); g.restore(); } else g.drawImage(fr, x, y);
    if (k.boost > 0 && Math.random() < .5) PP.rect(k.x - 4, k.y + PP.rnd(0, 12), 2, 2, '#7fe3ff');
    if (!k.ai) PP.text('YOU', k.x + 8, k.y - 12, { a: 'c', c: '#ffd23f', sh: '#000' }); });
  g.restore();
  if (C.snow) for (const f of flakes) PP.rect(f.x, f.y, 1, 1, '#fff');
  PP.drawParts();
  if (state === 'menu') return drawMenu();
  /* hud: progress bar */
  PP.rect(60, 6, 200, 4, '#00000088'); cats.forEach(k => PP.rect(60 + 196 * PP.clamp(k.x / finishX, 0, 1), 4, 4, 8, k.c.col)); PP.rect(258, 3, 2, 10, '#fff');
  const place = cats.slice().sort((a, b) => (b.done ? 1e6 - order.indexOf(b) : b.x) - (a.done ? 1e6 - order.indexOf(a) : a.x)).indexOf(cats[0]) + 1;
  PP.text(['1ST', '2ND', '3RD', '4TH'][place - 1], 6, 5, { c: '#ffd23f', sh: '#000' }); PP.text(rt.toFixed(1) + 'S', W - 6, 5, { a: 'r', c: '#fff', sh: '#000' });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? C.n : '' + n, W / 2, 60, { a: 'c', c: '#ffd23f', s: n > 3 ? 2 : 4, sh: '#000' }); if (!PP.isTouch) PP.text('←→ RUN   SPACE JUMP (HOLD = HIGHER)', W / 2, 100, { a: 'c', c: '#fff', sh: '#000' }); }
  if (state === 'race' && rt < .8) PP.text('GO!', W / 2, 60, { a: 'c', c: '#5fd35f', s: 4, sh: '#000' });
  if (state === 'results') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text(order[0] === cats[0] ? 'YOU WIN!' : 'RACE OVER', W / 2, 18, { a: 'c', c: '#ffd23f', s: 3, sh: '#000' });
    order.forEach((k, i) => { const y = 56 + i * 20; PP.box(80, y - 4, 160, 16, i === 0 ? '#ffd23f' : '#2a2a3a', '#000'); PP.text(['1ST', '2ND', '3RD', '4TH'][i] + '  ' + k.c.n + (k.done && k.t ? '  ' + k.t.toFixed(1) + 'S' : ''), 90, y, { c: i === 0 ? '#2a1a00' : k.c.col }); });
    if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 150, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
function drawMenu() {
  g.fillStyle = '#00000077'; g.fillRect(0, 0, W, H);
  PP.text('ROOFTOP', W / 2, 16, { a: 'c', c: '#ff9a3c', s: 3, sh: '#000' }); PP.text('CATS', W / 2, 42, { a: 'c', c: '#fff', s: 3, sh: '#000' });
  CATS.forEach((c, i) => g.drawImage(c.fr[Math.floor(PP.time * 6 + i) % 2], 100 + i * 32, 72));
  PP.box(70, 100, 180, 22, '#ffd23f', '#000'); PP.text('← ' + COURSES[ci].n + ' →', W / 2, 108, { a: 'c', c: '#2a1a00' });
  if (PP.tapped(70, 100, 60, 22)) { ci = (ci + 2) % 3; PP.sfx('click'); } else if (PP.tapped(190, 100, 60, 22)) { ci = (ci + 1) % 3; PP.sfx('click'); }
  const k = COURSES[ci].n; PP.text((save.won[k] ? '★ WON  ' : '') + (save.best[k] ? 'BEST ' + save.best[k].toFixed(1) + 'S' : 'NOT RACED YET'), W / 2, 128, { a: 'c', c: '#7fe3ff', sh: '#000' });
  if (PP.button('RACE!', 120, 140, 80, 22)) start();
  PP.text(PP.isTouch ? '' : '←→ CHOOSE   SPACE TO RACE', W / 2, 168, { a: 'c', c: '#fff', sh: '#000' });
  if (C !== COURSES[ci]) buildCourse(COURSES[ci]);
}
PP.loop(update, draw);

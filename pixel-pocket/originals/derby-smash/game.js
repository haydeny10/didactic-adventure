/* Derby Smash - an original Pixel Pocket demolition derby */
const W = 320, H = 200;
PP.screen(W, H, '#3a2a1e');
const g = PP.x; g.imageSmoothingEnabled = false;
const pal = { k: '#111', w: '#fff', c: '#7fe3ff', y: '#ffd23f', g: '#555', s: '#9e9e9e' };
const carImg = (B, D) => PP.sprite(['.kk......kk.', 'kBBBBBBBBBBk', 'kBDcccBBDBBy', 'kBDcccBBDBsk', 'kBDcccBBDBsk', 'kBDcccBBDBBy', 'kBBBBBBBBBBk', '.kk......kk.'], Object.assign({}, pal, { B, D }), 2);
const COLS = [['#e0503a', '#a02a2a'], ['#3f7ad9', '#22488a'], ['#5fd35f', '#2e8a3a'], ['#ffd23f', '#c99a1e'], ['#c98cff', '#7a4aa0'], ['#ff9a3c', '#c46a1c'], ['#cfd8dc', '#7f8a90'], ['#ff9eb5', '#c46a80']];
const IMGS = COLS.map(c => carImg(c[0], c[1]));
const AR = { x: 14, y: 22, w: W - 28, h: H - 30 };
let best = PP.load('derby-smash', { best: 0, round: 0 });
let state = 'title', cars = [], items = [], round = 0, score = 0, debris = [], marks, mc, cd = 0, msg = '', msgT = 0, itemT = 0;
function mkCar(i, x, y, a, me) { return { i, img: IMGS[i % IMGS.length], x, y, a, vx: 0, vy: 0, hp: 100, me, dead: false, boost: 0, hitT: 0, target: null, think: 0, agg: me ? 0 : Math.min(.9, .3 + round * .08), smoke: 0 }; }
function newRound() {
  round++; const n = Math.min(7, 2 + round); cars = cars.filter(c => c.me && !c.dead);
  if (!cars.length) cars = [mkCar(0, W / 2, H / 2 + 10, -Math.PI / 2, true)];
  const me = cars[0]; me.x = W / 2; me.y = H / 2 + 10; me.vx = me.vy = 0; me.hp = Math.min(100, me.hp + 40);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; cars.push(mkCar(i + 1, W / 2 + Math.cos(a) * 120, H / 2 + 6 + Math.sin(a) * 70, a + Math.PI, false)); }
  items = []; cd = 2.4; state = 'count'; msg = 'ROUND ' + round; msgT = 2.4; PP.sfx('power');
}
function reset() { round = 0; score = 0; cars = []; marks = document.createElement('canvas'); marks.width = W; marks.height = H; mc = marks.getContext('2d'); newRound(); }
function control(c) {
  if (c.me) { const t = PP.isTouch; return { l: PP.left() || PP.down('VL'), r: PP.right() || PP.down('VR'), u: PP.up() || t && !PP.down('VB'), d: PP.dn() || PP.down('VB'), b: PP.hit(...PP.K.A, 'VN') }; }
  c.think -= 1 / 60; if (c.think <= 0 || !c.target || c.target.dead) { const alive = cars.filter(o => o !== c && !o.dead); const me = cars.find(o => o.me && !o.dead); c.target = me && Math.random() < c.agg ? me : PP.pick(alive); c.think = PP.rnd(1, 3); }
  if (!c.target) return { u: false };
  const tx = c.target.x + c.target.vx * .3, ty = c.target.y + c.target.vy * .3; let d = Math.atan2(ty - c.y, tx - c.x) - c.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  const rev = c.stuck > .8; return { l: rev ? d > 0 : d < -.1, r: rev ? d < 0 : d > .1, u: !rev, d: rev, b: Math.abs(d) < .2 && Math.random() < .01 };
}
const MUS_G = PP.genSong('derby-smash', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' || state === 'count' ? [{ k: 'VL', x: 4, y: H - 46, w: 42, h: 42, label: '←' }, { k: 'VR', x: 50, y: H - 46, w: 42, h: 42, label: '→' }, { k: 'VB', x: W - 92, y: H - 46, w: 42, h: 42, label: 'BACK' }, { k: 'VN', x: W - 46, y: H - 46, w: 42, h: 42, label: 'BOOST' }] : []);
  if (msgT > 0) msgT -= dt;
  for (const d of debris) { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .9; d.vy *= .9; d.t -= dt; } debris = debris.filter(d => d.t > 0);
  if (state === 'title' || state === 'over') { cd -= dt; if ((PP.hit(...PP.K.A) || PP.ptr.hit) && cd <= 0) reset(); return; }
  if (state === 'count') { cd -= dt; if (cd <= 0) state = 'play'; else return; }
  itemT -= dt; if (itemT <= 0) { itemT = PP.rnd(5, 9); items.push({ k: Math.random() < .55 ? 'fix' : 'nos', x: PP.rnd(AR.x + 20, AR.x + AR.w - 20), y: PP.rnd(AR.y + 20, AR.y + AR.h - 20), t: 12 }); }
  for (const it of items) it.t -= dt; items = items.filter(it => it.t > 0);
  for (const c of cars) {
    if (c.dead) { c.vx *= .95; c.vy *= .95; c.x += c.vx * dt; c.y += c.vy * dt; continue; }
    const k = control(c), fx = Math.cos(c.a), fy = Math.sin(c.a), sp = c.vx * fx + c.vy * fy, side = -c.vx * fy + c.vy * fx;
    const steer = (k.r ? 1 : 0) - (k.l ? 1 : 0); c.a += steer * dt * 3 * PP.clamp(Math.abs(sp) / 30, .2, 1) * Math.sign(sp || 1);
    if (k.b && c.boost <= 0 && (c.me ? c.nos > 0 : true)) { c.boost = .8; if (c.me) { c.nos--; PP.sfx('boom'); } }
    if (c.boost > 0) c.boost -= dt;
    const top = (c.me ? 95 : 70 + round * 3) * (c.boost > 0 ? 1.6 : 1) * (c.hp < 30 ? .75 : 1); let acc = k.u ? 120 : k.d ? -100 : 0; if (c.boost > 0) acc = 300;
    let nsp = PP.clamp(sp + acc * dt - sp * .8 * dt, -50, top), nside = side * Math.exp(-5 * dt);
    c.vx = fx * nsp - fy * nside; c.vy = fy * nsp + fx * nside;
    const ox = c.x, oy = c.y; c.x += c.vx * dt; c.y += c.vy * dt;
    if (c.x < AR.x + 8 || c.x > AR.x + AR.w - 8) { c.x = PP.clamp(c.x, AR.x + 8, AR.x + AR.w - 8); c.vx *= -.5; if (Math.abs(c.vx) > 20) dmg(c, 3, null); }
    if (c.y < AR.y + 8 || c.y > AR.y + AR.h - 8) { c.y = PP.clamp(c.y, AR.y + 8, AR.y + AR.h - 8); c.vy *= -.5; if (Math.abs(c.vy) > 20) dmg(c, 3, null); }
    c.stuck = Math.hypot(c.x - ox, c.y - oy) < dt * 5 ? (c.stuck || 0) + dt : 0; if (c.stuck > 1.6) c.stuck = 0;
    if (Math.abs(side) > 25) { mc.fillStyle = '#00000022'; mc.fillRect(c.x - fy * 5, c.y + fx * 5, 2, 2); mc.fillRect(c.x + fy * 5, c.y - fx * 5, 2, 2); }
    c.hitT -= dt;
    if (c.me) for (const it of items) if (!it.dead && Math.hypot(it.x - c.x, it.y - c.y) < 12) { it.dead = it.t = 0; if (it.k === 'fix') { c.hp = Math.min(100, c.hp + 35); PP.sfx('power'); msg = 'REPAIRED!'; msgT = 1; } else { c.nos = Math.min(3, (c.nos || 0) + 1); PP.sfx('coin'); msg = '+1 BOOST'; msgT = 1; } }
  }
  /* car vs car */
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 18 || d === 0) continue;
    const nx = dx / d, ny = dy / d, p = (18 - d) / 2; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
    const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv >= 0) continue; const j2 = -rv * 1.1; a.vx -= nx * j2 * .5; a.vy -= ny * j2 * .5; b.vx += nx * j2 * .5; b.vy += ny * j2 * .5;
    const force = -rv; if (force < 20) continue;
    /* whoever hits with the nose does less damage to itself */
    const aNose = Math.cos(a.a) * nx + Math.sin(a.a) * ny, bNose = -(Math.cos(b.a) * nx + Math.sin(b.a) * ny);
    const base = force * .075; dmg(b, base * (1 + Math.max(0, aNose)) * (a.dead ? .3 : 1), a); dmg(a, base * (1 + Math.max(0, bNose)) * (b.dead ? .3 : 1), b);
    PP.burst((a.x + b.x) / 2, (a.y + b.y) / 2, 6, ['#ffd23f', '#fff', '#9e9e9e'], 50, .4, 0); if (a.me || b.me) { PP.sfx('hit'); PP.shake(Math.min(8, force / 15)); } }
  const me = cars.find(c => c.me);
  if (me.dead) { state = 'over'; cd = 1.2; if (score > best.best) best.best = score; if (round > best.round) best.round = round; PP.save('derby-smash', best); PP.sfx('lose'); }
  else if (cars.every(c => c.me || c.dead)) { score += 200 * round; msg = 'ROUND CLEAR! +' + 200 * round; msgT = 2; PP.sfx('win'); state = 'next'; cd = 2; }
  if (state === 'next') { cd -= dt; if (cd <= 0) newRound(); }
}
function dmg(c, v, by) { if (c.dead || v <= 0) return; c.hp -= c.me ? v * .7 : v; c.hitT = .2; if (by && by.me && !c.me) score += Math.round(v * 2); for (let i = 0; i < 2; i++) debris.push({ x: c.x, y: c.y, vx: PP.rnd(-60, 60), vy: PP.rnd(-60, 60), t: PP.rnd(.5, 1.2), c: PP.pick([COLS[c.i % 8][0], '#555', '#9e9e9e']) });
  if (c.hp <= 0) { c.dead = true; c.hp = 0; PP.burst(c.x, c.y, 20, ['#ff9a3c', '#ffd23f', '#555'], 80, .8, 0); if (!c.me) { if (by && by.me) { score += 150; msg = 'WRECKED! +150'; msgT = 1; } PP.sfx('boom'); } } }
function drawArena() {
  g.fillStyle = '#2a1e14'; g.fillRect(0, 0, W, H);
  PP.rect(AR.x, AR.y, AR.w, AR.h, '#6b4a2e'); for (let i = 0; i < 160; i++) PP.rect(AR.x + (i * 97) % AR.w, AR.y + (i * 53) % AR.h, 3, 2, '#5f4027');
  if (marks) g.drawImage(marks, 0, 0);
  /* tyre wall */
  for (let x = AR.x - 6; x < AR.x + AR.w + 6; x += 8) { tyre(x, AR.y - 6); tyre(x, AR.y + AR.h + 2); } for (let y = AR.y; y < AR.y + AR.h; y += 8) { tyre(AR.x - 8, y); tyre(AR.x + AR.w + 2, y); }
  /* crowd */
  for (let x = 0; x < W; x += 6) PP.rect(x + 1, 6 + ((x / 6) % 2) * 3 + (state === 'play' ? Math.round(Math.sin(PP.time * 9 + x) * .8) : 0), 3, 3, ['#e0503a', '#3f7ad9', '#ffd23f', '#5fd35f', '#fff'][(x / 6) % 5]);
}
const tyre = (x, y) => { PP.rect(x, y, 7, 6, '#1a1a1a'); PP.rect(x + 2, y + 2, 3, 2, '#3a3a3a'); };
function draw() {
  drawArena();
  if (state === 'title') { PP.text('DERBY', W / 2, 50, { a: 'c', c: '#ff9a3c', s: 4, sh: '#000' }); PP.text('SMASH', W / 2, 84, { a: 'c', c: '#ffd23f', s: 4, sh: '#000' }); if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO START YOUR ENGINE' : 'PRESS SPACE TO START YOUR ENGINE', W / 2, 130, { a: 'c', c: '#fff', sh: '#000' }); if (best.best) PP.text('BEST ' + best.best + '  (ROUND ' + best.round + ')', W / 2, 144, { a: 'c', c: '#7fe3ff', sh: '#000' }); PP.text(PP.isTouch ? '' : 'ARROWS DRIVE  SPACE BOOST', W / 2, 170, { a: 'c', c: '#fff', sh: '#000' }); return; }
  for (const it of items) { if (it.dead || (it.t < 3 && Math.sin(PP.time * 20) > 0)) continue; PP.box(it.x - 6, it.y - 6, 12, 12, it.k === 'fix' ? '#fff' : '#7fe3ff', '#000'); if (it.k === 'fix') { PP.rect(it.x - 1, it.y - 4, 2, 8, '#e0503a'); PP.rect(it.x - 4, it.y - 1, 8, 2, '#e0503a'); } else PP.text('N', it.x, it.y - 3, { a: 'c', c: '#22488a' }); }
  for (const d of debris) PP.rect(d.x, d.y, 2, 2, d.c);
  cars.filter(c => c.dead).concat(cars.filter(c => !c.dead)).forEach(c => {
    g.save(); g.translate(Math.round(c.x), Math.round(c.y)); g.rotate(c.a); if (c.dead) g.globalAlpha = .55; g.drawImage(c.img, -12, -8); if (c.hitT > 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(c.img, -12, -8); } g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (!c.dead && c.hp < 40 && Math.random() < .3) debris.push({ x: c.x, y: c.y, vx: PP.rnd(-10, 10), vy: -20, t: .6, c: '#55555599' });
    if (c.dead && Math.random() < .2) debris.push({ x: c.x + PP.rnd(-4, 4), y: c.y, vx: 0, vy: -15, t: .8, c: '#33333399' });
    if (!c.dead && !c.me) { PP.rect(c.x - 8, c.y - 15, 16, 2, '#000'); PP.rect(c.x - 8, c.y - 15, 16 * c.hp / 100, 2, c.hp > 50 ? '#5fd35f' : c.hp > 25 ? '#ffd23f' : '#e0503a'); }
    if (c.me && !c.dead) PP.text('YOU', c.x, c.y - 18, { a: 'c', c: '#ffd23f', sh: '#000' });
    if (c.boost > 0) PP.rect(c.x - Math.cos(c.a) * 13 + PP.rnd(-1, 1), c.y - Math.sin(c.a) * 13 + PP.rnd(-1, 1), 3, 3, PP.pick(['#7fe3ff', '#fff']));
  });
  PP.drawParts();
  const me = cars.find(c => c.me);
  PP.box(4, 2, 92, 16, '#000000aa', '#000'); PP.rect(8, 6, 64, 8, '#333'); PP.rect(8, 6, 64 * me.hp / 100, 8, me.hp > 50 ? '#5fd35f' : me.hp > 25 ? '#ffd23f' : '#e0503a'); PP.text('HP', 76, 6, { c: '#fff' });
  PP.box(W / 2 - 34, 2, 68, 16, '#000000aa', '#000'); PP.text('' + score, W / 2, 6, { a: 'c', c: '#fff' }); PP.box(W - 96, 2, 92, 16, '#000000aa', '#000'); PP.text('R' + round + '  CARS ' + cars.filter(c => !c.me && !c.dead).length, W - 8, 6, { a: 'r', c: '#ffd23f' }); PP.box(100, 2, 50, 16, '#000000aa', '#000'); PP.text('NOS ' + (me.nos || 0), 125, 6, { a: 'c', c: '#7fe3ff' });
  if (msgT > 0) PP.text(msg, W / 2, 60, { a: 'c', c: '#ffd23f', s: msg.startsWith('ROUND ') && !msg.includes('CLEAR') ? 3 : 1, sh: '#000' });
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('WRECKED!', W / 2, 50, { a: 'c', c: '#e0503a', s: 3, sh: '#000' }); PP.text('SCORE ' + score, W / 2, 90, { a: 'c', c: '#ffd23f', s: 2 }); PP.text('YOU REACHED ROUND ' + round, W / 2, 112, { a: 'c', c: '#fff' }); PP.text('BEST ' + best.best, W / 2, 126, { a: 'c', c: '#7fe3ff' }); if (cd <= 0 && Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO PLAY AGAIN' : 'PRESS SPACE TO PLAY AGAIN', W / 2, 160, { a: 'c', c: '#fff' }); }
  PP.drawV();
}
PP.loop(update, draw);

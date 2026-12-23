/* Rooftop Cats - an original Pixel Pocket platform racer */
const W = 320, H = 180;
const g = ART.start(W, H, '#16184a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
const CATS = [
  { n: 'YOU', col: '#ff9a3c' },
  { n: 'SOOT', col: '#9e9e9e' },
  { n: 'PEARL', col: '#f2e6d0' },
  { n: 'ASH', col: '#c9c9c9' },
];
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
/* cats from the side, nose right: 0-3 running, 4 leaping, 5 sitting pretty; paws at y 63 */
const FURC = [['#ff9a3c', '#d8661c', '#fff0d0', '#5af07a'], ['#5a5888', '#3a3664', '#a8a4d4', '#ffd23f'], ['#fff0dc', '#dcc094', '#ffffff', '#5ac8ff'], ['#acb4d0', '#747ea4', '#eef2ff', '#ffb02a']];
const CLEG = [[[24, 46, 14, 58], [30, 48, 38, 61], [52, 48, 46, 61], [58, 46, 68, 56]], [[24, 46, 28, 61], [30, 48, 22, 58], [52, 48, 60, 60], [58, 46, 52, 61]], [[24, 46, 36, 58], [30, 48, 26, 62], [52, 48, 56, 62], [58, 46, 46, 58]], [[24, 46, 20, 61], [30, 48, 32, 61], [52, 48, 50, 60], [58, 46, 62, 61]], [[22, 44, 6, 54], [27, 48, 12, 60], [54, 46, 70, 52], [58, 42, 76, 44]]];
const catA = (i, p) => art('rcc' + i + p, 96, 72, c => { const [f, d, l, e] = FURC[i], leg = ([a, b, x, y], q) => { for (const [z, w] of [[K, 10], [q, 6]]) line(c, a, b, x, y, z, w); el(c, x + 2, y + 1, 4, 3, K); el(c, x + 2, y, 3, 2, l); }, L = CLEG[p], tl = p === 4 ? [[18, 38], [6, 34], [-4, 40]] : [[18, 38], [7, 28 + p % 2 * 3], [9, 13 + p % 2 * 4]]; for (const [z, w] of [[K, 10], [f, 6]]) { line(c, ...tl[0], ...tl[1], z, w); line(c, ...tl[1], ...tl[2], z, w); } el(c, tl[2][0], tl[2][1], 3, 3, d);
  leg(L[1], d); leg(L[2], d); el(c, 40, 41, 26, 13, K); el(c, 40, 41, 24, 11, f); el(c, 42, 48, 18, 4, l); [[26, 33], [36, 31], [46, 32]].forEach(q => { Q(c, q[0], q[1], 4, 7, d); }); el(c, 34, 33, 14, 2, ART.mix(f, '#ffffff', .4)); leg(L[0], f); leg(L[3], f);
  /* collar and head */ line(c, 58, 33, 62, 46, K, 8); line(c, 58, 34, 62, 45, '#f0483e', 4); el(c, 62, 47, 3, 3, K); el(c, 62, 47, 2, 2, '#ffd23f'); const X = 70, Y = 28; [[X - 11, -1], [X + 9, 1]].forEach(([x, s]) => { tri(c, [[x - 7, Y - 6], [x + s * 2, Y - 24], [x + 7, Y - 6]], K); tri(c, [[x - 4, Y - 6], [x + s * 2, Y - 19], [x + 4, Y - 6]], f); tri(c, [[x - 2, Y - 7], [x + s, Y - 14], [x + 2, Y - 7]], '#ff9ab4'); }); el(c, X, Y, 18, 15, K); el(c, X, Y, 16, 13, f); el(c, X + 3, Y + 6, 10, 6, l); [X - 5, X, X + 5].forEach(x => Q(c, x - 1, Y - 13, 3, 6, d)); [X - 5, X + 8].forEach(x => { el(c, x, Y - 1, 4, 5, K); el(c, x, Y - 1, 3, 4, e); Q(c, x, Y - 4, 2, 7, K); Q(c, x - 2, Y - 3, 2, 2, '#ffffff'); }); tri(c, [[X + 1, Y + 4], [X + 6, Y + 4], [X + 3, Y + 7]], '#ff7a94'); line(c, X + 3, Y + 7, X, Y + 9, K); line(c, X + 3, Y + 7, X + 6, Y + 9, K); });
const drawCat = (i, p, x, y, k = 1, flip = false, rot = 0) => ART.put(catA(i, p), x, y - 11 * k, k / 3, { flip, rot });
const fishA = art('rcfish', 54, 33, c => { tri(c, [[16, 16], [0, 2], [0, 30]], K); tri(c, [[15, 16], [3, 7], [3, 25]], '#3aa0f0'); oe(c, 31, 16, 19, 12, '#5ac8ff'); el(c, 31, 21, 15, 6, '#d8f6ff'); el(c, 27, 9, 10, 3, '#b0ecff'); line(c, 36, 7, 36, 25, '#2a7ac8', 2); el(c, 42, 13, 3, 4, '#ffffff'); el(c, 43, 13, 1, 2, K); });
const awnA = art('rcawn', 78, 42, c => { [8, 66].forEach(x => { Q(c, x, 18, 5, 24, K); Q(c, x + 1, 18, 3, 23, '#c4ccec'); }); Q(c, 0, 4, 78, 18, K); for (let i = 0; i < 8; i++) { const f = i % 2 ? '#ffffff' : '#f0483e'; Q(c, 3 + i * 9, 6, 9, 11, f); el(c, 7 + i * 9, 18, 4, 4, K); el(c, 7 + i * 9, 17, 3, 3, f); } Q(c, 3, 6, 72, 3, 'rgba(255,255,255,.5)'); Q(c, 0, 3, 78, 2, K); });
/* walls: brick, plaster and timber, in the colours of each town */
const WC = [[['#5a4a9a', '#7262b8', '#40327a'], ['#46549c', '#5e70bc', '#323c78'], ['#6a4890', '#8460ac', '#4c3070']], [['#9a4a5c', '#b8647a', '#702f48'], ['#a8604c', '#c87c62', '#7c4038'], ['#7a4a80', '#98649c', '#583060']], [['#5a7ab4', '#7a9ad0', '#40588c'], ['#8a6a84', '#a888a0', '#644a64'], ['#4c8a9c', '#68a8b8', '#346878']]];
const wallA = (t, k) => art('rcw' + t + k, 168, 192, c => { const [f, l, d] = WC[t][k]; Q(c, 0, 0, 168, 192, f); if (k === 0) for (let y = 0; y < 192; y += 9) { Q(c, 0, y, 168, 1, d); for (let x = (y / 9 % 2) * 11; x < 168; x += 21) { Q(c, x, y, 1, 9, d); if ((x * 7 + y * 3) % 5 === 0) Q(c, x + 2, y + 2, 17, 5, l); } } else if (k === 1) { const r = ART.rnd(t + 5); for (let i = 0; i < 90; i++) Q(c, r() * 168, r() * 192, 5, 1, i % 2 ? l : d); } else { for (let x = 0; x < 168; x += 14) { Q(c, x, 0, 1, 192, d); Q(c, x + 1, 0, 2, 192, l); } } for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 4; wx++) { const x = 9 + wx * 42, y = 12 + wy * 96, on = (wx * 3 + wy * 2 + k + t) % 5 < 3, L = [['#ffd86a', '#fff4b8'], ['#ffb85a', '#ffe4a0'], ['#ffe08a', '#fff8d0']][t]; Q(c, x - 2, y - 2, 28, 40, K); Q(c, x, y, 24, 36, on ? L[0] : '#2c3468'); if (on) Q(c, x, y, 24, 12, L[1]); else tri(c, [[x + 3, y + 14], [x + 13, y + 2], [x + 18, y + 2], [x + 3, y + 20]], '#4c5a9c'); Q(c, x + 11, y, 2, 36, K); Q(c, x, y + 17, 24, 2, K); Q(c, x - 5, y + 36, 34, 6, K); Q(c, x - 3, y + 37, 30, 3, l); if (on && (wx + k) % 3 === 0) { Q(c, x, y + 26, 24, 10, '#5a3a6a'); el(c, x + 12, y + 25, 5, 5, '#3a2450'); } if (t === 2) { Q(c, x - 4, y + 34, 32, 3, '#ffffff'); } } Q(c, 0, 186, 168, 3, d); });
const capA = t => art('rccap' + t, 96, 42, c => { const [f, l, d] = [['#8a78d0', '#c4b4ff', '#5c4a9c'], ['#d8705a', '#ffa88c', '#9c4040'], ['#7a94c8', '#b8d0f4', '#546c9c']][t]; Q(c, 0, 6, 96, 24, K); Q(c, 0, 9, 96, 9, f); Q(c, 0, 9, 96, 3, l); for (let x = 0; x < 96; x += 16) { Q(c, x + 2, 20, 10, 8, d); Q(c, x + 2, 20, 10, 2, f); } if (t === 2) { Q(c, 0, 0, 96, 12, K); Q(c, 0, 2, 96, 9, '#ffffff'); for (let x = 0; x < 96; x += 12) { const h = 4 + x * 7 % 9; Q(c, x, 10, 9, h + 2, K); Q(c, x + 1, 10, 7, h, '#ffffff'); } Q(c, 0, 9, 96, 2, '#dce8fa'); } });
function house(s, t) { const y = s.y; g.save(); g.beginPath(); g.rect(s.x, y, s.w, H - y + 4); g.clip(); const w = wallA(t, s.kind % 3); for (let q = 0; q < s.w; q += 56) for (let v = y + 8; v < H; v += 64) g.drawImage(w, s.x + q, v, 56.2, 64.2); PP.rect(s.x, y, 1.6, H, K); PP.rect(s.x + s.w - 1.6, y, 1.6, H, K); PP.rect(s.x + s.w - 6, y, 4.4, H, 'rgba(20,14,60,.22)'); g.restore(); g.save(); g.beginPath(); g.rect(s.x - 3, y - 4, s.w + 6, 18); g.clip(); const c = capA(t), o = t === 2 ? 3 : 2.4; for (let q = -3; q < s.w + 3; q += 32) g.drawImage(c, s.x + q, y - o, 32.2, 14); PP.rect(s.x - 3, y - o + (t === 2 ? 0 : 2), 1, t === 2 ? 10 : 8, K); PP.rect(s.x + s.w + 2, y - o + (t === 2 ? 0 : 2), 1, t === 2 ? 10 : 8, K); g.restore(); }
function chimney(s, t) { const h = Math.min(s.h, 60); PP.rect(s.x - 1, s.y, s.w + 2, h - 24, K); g.drawImage(art('rcch' + t, 42, 108, c => { Q(c, 0, 0, 42, 108, K); Q(c, 3, 0, 36, 108, '#c8604c'); for (let y = 12; y < 108; y += 9) { Q(c, 3, y, 36, 1, '#8c3a38'); for (let x = 3 + (y / 3 % 2) * 6; x < 39; x += 12) { Q(c, x, y, 1, 9, '#8c3a38'); } Q(c, 5, y + 3, 7, 4, '#e88468'); } Q(c, 30, 0, 9, 108, 'rgba(50,10,50,.25)'); }), s.x - 1, s.y, 14, Math.min(36, h)); PP.rect(s.x - 3, s.y - 1, s.w + 6, 6, K); PP.rect(s.x - 2, s.y, s.w + 4, 4, '#a04a48'); PP.rect(s.x - 2, s.y, s.w + 4, 1, '#ff9a80'); if (t === 2) { PP.rect(s.x - 3, s.y - 3, s.w + 6, 4, K); PP.rect(s.x - 2, s.y - 2, s.w + 4, 2.4, '#ffffff'); } for (let q = 0; q < 3; q++) { const z = (PP.time * .4 + q * .33 + s.x * .01) % 1; g.fillStyle = `rgba(230,226,255,${.4 - z * .4})`; g.beginPath(); g.arc(s.x + 6 - z * 10, s.y - 4 - z * 20, 2 + z * 4, 0, 7); g.fill(); } }
function draw() {
  if (!C) buildCourse(COURSES[ci]);
  ART.pace(); const ti = COURSES.indexOf(C); ART.bg('rcsky' + ti, c => { ART.sky(c, 0, 0, W, H, ['#14164e', '#2a1a5c', '#123a72'][ti], ['#7a4a9e', '#f07a6a', '#8ad0e8'][ti], 16); const r = ART.rnd(6 + ti); for (let k = 0; k < 500; k++) { c.globalAlpha = .3; Q(c, r() * W, 70 + (r() - .5) * (r() + r()) * 70, 1, 1, '#ffffff'); c.globalAlpha = 1; } });
  stars.forEach((s, i) => { const x = ((s[0] - camX * .1) % (W * 2) + W * 2) % (W * 2) - 20, big = i % 7 === 0; g.globalAlpha = .4 + .6 * Math.abs(Math.sin(PP.time * 1.5 + i)); const z = big ? 1.4 : .8; PP.rect(x, s[1], z, z, '#fff'); if (big) { PP.rect(x - 1.6, s[1] + .4, 4.6, .5, '#cfe0ff'); PP.rect(x + .4, s[1] - 1.6, .5, 4.6, '#cfe0ff'); } }); g.globalAlpha = 1;
  { const X = 250 - camX * .02; ART.glow(X, 38, 40, '#fff4cc', .35); el(g, X, 38, 17, 17, '#fff4cc'); [[-6, -5, 4, 3], [5, 4, 5, 3], [4, -7, 2, 2], [-5, 7, 3, 2]].forEach(p => el(g, X + p[0], 38 + p[1], p[2], p[3], '#e8d49c')); }
  const FC = [['#4a3a86', '#38297a'], ['#8a4478', '#6a3070'], ['#5a94bc', '#3f76a8']][ti]; ART.roll(ART.hills('rca' + ti, FC[0], { y: 100, town: 16, roofs: 1, min: 30, max: 50, lights: .3 }), camX * .15 + 90, 62); ART.roll(ART.hills('rcb' + ti, FC[1], { y: 130, town: 12, min: 40, max: 60, lights: .45 }), camX * .3 + 90, 84); PP.rect(0, 183, W, 1, FC[1]);
  g.save(); g.translate(-Math.round(camX * 3) / 3, 0);
  for (const s of solids) if (s.kind !== 'chim' && s.x < camX + W + 20 && s.x + s.w > camX - 20) house(s, ti); for (const s of solids) if (s.kind === 'chim' && s.x < camX + W + 20 && s.x + s.w > camX - 20) chimney(s, ti);
  for (const a of awn) { if (a.x > camX + W + 20 || a.x < camX - 40) continue; g.drawImage(awnA, a.x - 2, a.y - 5, 26, 14); }
  for (const f of fish) if (f.t <= 0 && f.x > camX - 20 && f.x < camX + W + 20) { const y = f.y + Math.sin(PP.time * 4 + f.x) * 2; ART.glow(f.x, y, 14, '#5ae0ff', .55); ART.put(fishA, f.x, y, .32, { rot: Math.sin(PP.time * 3 + f.x) * .15 }); }
  /* finish */
  if (finishX < camX + W + 30) { for (let y = 0; y < 46; y++) for (let i = 0; i < 2; i++) PP.rect(finishX + i * 4, y * 4, 4, 4, (y + i) % 2 ? '#fff' : K); PP.rect(finishX - 1, 0, 1, H, K); PP.rect(finishX + 8, 0, 1, H, K); PP.rect(finishX + 9, 18, 36, 16, K); PP.rect(finishX + 9, 19, 35, 14, '#f0483e'); PP.rect(finishX + 9, 19, 35, 2, '#ff9a88'); PP.text('GOAL', finishX + 27, 23, { a: 'c', c: '#fff', sh: K }); }
  /* cats */
  cats.slice().reverse().forEach(k => { if (k.fall > 0) return; const i = CATS.indexOf(k.c), run = Math.abs(k.vx) > 10, p = !k.ground ? 4 : run ? Math.floor(k.fr * 1.4) % 4 : 3, x = k.x + 8, y = k.y + 14; if (k.ground) ART.shade(x, y - .4, 9, 1.6, .3);
    if (k.boost > 0) { ART.glow(x - k.face * 8, y - 7, 14, '#5ae0ff', .6); for (let q = 0; q < 3; q++) PP.rect(x - k.face * (14 + (q * 9 + PP.time * 120) % 16) - 5, y - 12 + q * 4, 10, .9, '#c8f8ff'); } drawCat(i, p, x, y + .8, .9, k.face < 0, k.ground ? 0 : PP.clamp(k.vy / 900, -.3, .3) * k.face);
    if (!k.ai) { const q = k.y - 14 + Math.sin(PP.time * 6); tri(g, [[x - 5, q - 1], [x + 5, q - 1], [x, q + 6]], K); tri(g, [[x - 3.2, q], [x + 3.2, q], [x, q + 4.4]], '#ffd23f'); } });
  g.restore();
  if (C.snow) for (const f of flakes) { const z = f.s > 20 ? 1.8 : 1.1; PP.rect(f.x, f.y, z, z, '#fff'); }
  PP.drawParts();
  if (state === 'menu') return drawMenu();
  /* hud: progress bar */
  ART.hud(15); ART.bar(58, 5, 204, 6, 0, '#fff'); cats.slice().reverse().forEach(k => { const X = 62 + 196 * PP.clamp(k.x / finishX, 0, 1), z = k.ai ? 3.4 : 4.4; el(g, X, 7.6, z, z, K); el(g, X, 7.6, z - 1, z - 1, FURC[CATS.indexOf(k.c)][0]); });
  const place = cats.slice().sort((a, b) => (b.done ? 1e6 - order.indexOf(b) : b.x) - (a.done ? 1e6 - order.indexOf(a) : a.x)).indexOf(cats[0]) + 1;
  PP.text(['1ST', '2ND', '3RD', '4TH'][place - 1], 6, 5, { c: '#ffd23f', sh: K }); PP.text(rt.toFixed(1), W - 6, 5, { a: 'r', c: '#fff', sh: K });
  if (state === 'count') { const n = Math.ceil(cd); PP.text(n > 3 ? C.n : '' + n, W / 2, 60, { a: 'c', c: '#ffd23f', s: n > 3 ? 2 : 4, sh: K }); if (!PP.isTouch) PP.text('←→ RUN   SPACE JUMP (HOLD = HIGHER)', W / 2, 100, { a: 'c', c: '#fff', sh: K }); }
  if (state === 'race' && rt < .8) PP.text('GO!', W / 2, 60, { a: 'c', c: '#5fd35f', s: 4, sh: K });
  if (state === 'results') { PP.rect(0, 0, W, H, 'rgba(26,20,80,.5)'); ART.panel(58, 10, 204, 160); PP.rect(60, 12, 200, 32, order[0] === cats[0] ? '#8ae06a' : '#ffd88a'); PP.text(order[0] === cats[0] ? 'YOU WIN!' : 'RACE OVER', W / 2, 17, { a: 'c', c: K, s: 3 });
    order.forEach((k, i) => { const y = 56 + i * 20; PP.box(74, y - 5, 172, 18, i === 0 ? '#ffe27a' : '#f0e4cc', K); drawCat(CATS.indexOf(k.c), 3, 90, y + 11, .62); PP.text(['1ST', '2ND', '3RD', '4TH'][i] + '  ' + k.c.n + (k.done && k.t ? '  ' + k.t.toFixed(1) : ''), 106, y, { c: k.ai ? K : '#c8402a' }); });
    if (Math.sin(PP.time * 5) > -.3) PP.text(PP.isTouch ? 'TAP TO CONTINUE' : 'PRESS SPACE', W / 2, 148, { a: 'c', c: '#6a5a7a' }); }
  PP.drawV();
}
function drawMenu() {
  PP.rect(0, 0, W, H, 'rgba(26,20,80,.35)');
  ART.title(['ROOFTOP', 'CATS'], 5, ['#ffb04c', '#ffffff'], PP.time, 3.4);
  CATS.forEach((c, i) => { const x = 94 + i * 44; ART.shade(x, 96, 13, 2, .35); drawCat(i, Math.floor(PP.time * 10 + i) % 4, x, 96, 1.2); });
  PP.rect(72, 103, 180, 22, 'rgba(10,8,40,.4)'); PP.box(70, 100, 180, 22, '#ffd23f', K, '#fff4b0'); PP.text('← ' + COURSES[ci].n + ' →', W / 2, 108, { a: 'c', c: '#2a1a00' });
  if (PP.tapped(70, 100, 60, 22)) { ci = (ci + 2) % 3; PP.sfx('click'); } else if (PP.tapped(190, 100, 60, 22)) { ci = (ci + 1) % 3; PP.sfx('click'); }
  const k = COURSES[ci].n; PP.text((save.won[k] ? '★ WON  ' : '') + (save.best[k] ? 'BEST ' + save.best[k].toFixed(1) : 'NOT RACED YET'), W / 2, 128, { a: 'c', c: '#fff', sh: K });
  if (PP.button('RACE!', 120, 140, 80, 22, { fill: '#8ae06a', s: 1.5 })) start();
  PP.text(PP.isTouch ? '' : '←→ CHOOSE   SPACE TO RACE', W / 2, 168, { a: 'c', c: '#fff', sh: K });
  if (C !== COURSES[ci]) buildCourse(COURSES[ci]);
}
PP.loop(update, draw);

/* Lava Leap - an original Pixel Pocket climbing platformer */
const W = 320, H = 200, L = 70, R = 250;
const g = ART.start(W, H, '#2a1020'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
let S = PP.load('lava-leap', { best: 0, gems: 0 });
let state = 'menu', pl, plats, items, lava, camY, topGen, height, gems, clock = 0, msg = '', msgT = 0, ctl = null, sparks = [];
function newRun() { pl = { x: 156, y: 160, vx: 0, vy: 0, w: 8, h: 10, on: null, wall: 0, coyote: 0, jbuf: 0, face: 1, dj: 0, feather: 0, shield: 0, anim: 0, wallT: 0 };
  plats = [{ x: L, y: 172, w: R - L, k: 'ground' }]; items = []; topGen = 172; lava = 290; camY = 0; height = 0; gems = 0; state = 'play'; gen(); PP.sfx('click'); }
function gen() { while (topGen > camY - 120) { const hgt = -topGen; const gap = 24 + Math.min(6, hgt / 500) + Math.random() * 7; topGen -= gap; const y = topGen;
  const n = Math.random() < .35 ? 2 : 1; for (let i = 0; i < n; i++) { const w = Math.max(24, 64 - hgt / 150 + Math.random() * 20 - (n - 1) * 12), x = L + 4 + Math.random() * (R - L - 8 - w);
    let k = 'stone'; const r = Math.random(); if (hgt > 300 && r < .2) k = 'crumble'; else if (hgt > 600 && r < .34) k = 'move'; else if (r > .93) k = 'spring';
    const p = { x, y, w, k, t: 0, vx: k === 'move' ? (Math.random() < .5 ? 30 : -30) * (1 + hgt / 4000) : 0, x0: x }; plats.push(p);
    if (Math.random() < .35) items.push({ x: x + w / 2, y: y - 10, k: 'gem' }); else if (Math.random() < .04) items.push({ x: x + w / 2, y: y - 12, k: PP.pick(['feather', 'shield', 'clock']) }); } } }
function solidTop(p) { return p.k !== 'gone'; }
const MUS_G = PP.genSong('lava-leap', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt; if (state !== 'play') return;
  const I = ctl ? ctl() : { l: PP.down('ArrowLeft', 'KeyA', 'lt'), r: PP.down('ArrowRight', 'KeyD', 'rt'), jh: PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp'), j: PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'jmp') };
  const p = pl, want = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (want) p.face = want;
  if (p.wallT > 0) p.wallT -= dt; else p.vx += (want * 105 - p.vx) * Math.min(1, dt * (p.on ? 14 : 7));
  p.vy += 820 * dt; if (!I.j && p.vy < -60) p.vy += 1100 * dt;
  // walls
  p.wall = 0; if (p.x <= L + .5 && want < 0) p.wall = -1; if (p.x + p.w >= R - .5 && want > 0) p.wall = 1; if (p.wall && p.vy > 45) p.vy = 45;
  if (I.jh) p.jbuf = .12; else p.jbuf -= dt; p.coyote -= dt;
  if (p.jbuf > 0) { if (p.on || p.coyote > 0) { p.vy = -268; p.jbuf = 0; p.coyote = 0; p.on = null; PP.sfx('jump'); }
    else if (p.wall) { p.vy = -250; p.vx = -p.wall * 150; p.wallT = .16; p.jbuf = 0; p.face = -p.wall; PP.sfx('jump'); PP.burst(p.wall < 0 ? L : R, p.y + 5, 5, ['#a89aa8'], 30, .3, 0); }
    else if (p.dj > 0) { p.dj--; p.vy = -240; p.jbuf = 0; PP.sfx('jump'); PP.burst(p.x + 4, p.y + 10, 8, ['#fff', '#bfeaff'], 40, .4, 0); } }
  const oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < L) { p.x = L; p.vx = 0; } if (p.x + p.w > R) { p.x = R - p.w; p.vx = 0; }
  const was = p.on; p.on = null;
  plats.forEach(q => { if (q.k === 'move') { q.x += q.vx * dt; if (q.x < L + 2 || q.x + q.w > R - 2) q.vx = -q.vx; } if (q.k === 'crumble' && q.t > 0) { q.t += dt; if (q.t > .45) q.k = 'gone'; }
    if (q.k === 'gone' || p.vy < 0) return; if (p.x + p.w > q.x + 1 && p.x < q.x + q.w - 1 && oy + p.h <= q.y + .5 && p.y + p.h >= q.y) { p.y = q.y - p.h; p.vy = 0; p.on = q;
      if (q.k === 'spring') { p.vy = -420; p.on = null; PP.sfx('power'); q.t = .2; } if (q.k === 'crumble' && !q.t) { q.t = .01; PP.sfx('tick'); } } });
  if (p.on) { p.coyote = .09; p.dj = p.feather > 0 ? 1 : 0; if (p.on.k === 'move') p.x += p.on.vx * dt; if (!was) PP.burst(p.x + 4, p.y + p.h, 3, ['#8a6a7a'], 20, .2, 0); }
  if (p.feather > 0) p.feather -= dt; if (p.shield > 0) p.shield -= dt; p.anim += Math.abs(p.vx) * dt;
  // items
  items = items.filter(it => { if (Math.abs(it.x - p.x - 4) < 9 && Math.abs(it.y - p.y - 5) < 10) { if (it.k === 'gem') { gems++; PP.sfx('coin'); PP.burst(it.x, it.y, 6, ['#5af0ff', '#fff'], 40, .3, 0); }
    else { PP.sfx('power'); if (it.k === 'feather') { p.feather = 12; p.dj = 1; msg = 'DOUBLE JUMP!'; } else if (it.k === 'shield') { p.shield = 1; msg = 'LAVA SHIELD!'; } else { lava += 60; msg = 'LAVA COOLS DOWN!'; } msgT = 1.3; } return false; } return it.y < lava + 40; });
  // height, camera, lava
  height = Math.max(height, Math.round((160 - p.y) / 10)); const target = p.y - 110; camY += (target - camY) * Math.min(1, dt * 4); camY = Math.min(camY, 0);
  const climb = -camY, base = 9 + Math.min(34, climb / 120); let sp = base; const gapL = lava - p.y; if (gapL > 200) sp += (gapL - 200) * .25; lava -= sp * dt;
  if (Math.random() < dt * 12) sparks.push({ x: L + Math.random() * (R - L), y: lava, vy: -40 - Math.random() * 50, l: .8 });
  sparks.forEach(s => { s.y += s.vy * dt; s.vy += 60 * dt; s.l -= dt; }); sparks = sparks.filter(s => s.l > 0);
  if (p.y + p.h > lava + 2) { if (p.shield > 0) { p.vy = -430; p.shield = 0; lava += 30; PP.sfx('power'); msg = 'SHIELD SAVED YOU!'; msgT = 1.2; } else return gameOver(); }
  if (p.y > camY + H + 30) return gameOver();
  gen(); plats = plats.filter(q => q.y < lava + 60);
}
function gameOver() { state = 'over'; PP.sfx('lose'); PP.shake(5); PP.burst(pl.x + 4, pl.y + 5, 24, ['#ff6a2a', '#ffd23f'], 80, .7, 80); const sc = height + gems * 5; if (sc > S.best) S.best = sc; S.gems += gems; PP.save('lava-leap', S); }
// ---------- drawing ----------
const LVI = { c: '#ff8a3a', s: '#f8d0a8', h: '#5a3420', p: '#3f5aa8', t: 'band', hc: '#f0483e', b: '#5a3a3a' };
const platA = (w, k) => { w = Math.round(w); return art('llp' + w + k, w * 3 + 6, 42, c => { const [f, l, d] = { stone: ['#8a7a9a', '#c0b0d0', '#5a4a72'], crumble: ['#b88058', '#e8b48a', '#7a4a38'], move: ['#5a8ae0', '#a8ccff', '#34549c'], spring: ['#8a7a9a', '#c0b0d0', '#5a4a72'], ground: ['#8a7a9a', '#c0b0d0', '#5a4a72'] }[k], W3 = w * 3, r = ART.rnd(w + 7); Q(c, 0, 3, W3 + 6, 25, K); Q(c, 3, 6, W3, 19, f); Q(c, 3, 6, W3, 4, l); Q(c, 3, 20, W3, 5, d); for (let x = 30; x < W3 - 6; x += 34) { Q(c, x, 7, 2, 17, d); Q(c, x + 2, 7, 1, 13, l); } if (k === 'stone' || k === 'ground' || k === 'spring') { for (let x = 3; x < W3; x += 7) { if (r() < .8) { oe(c, x + 3, 5, 5, 3, r() < .5 ? '#6ac84a' : '#8ae06a', '#1e5a34'); } if (r() < .3) { const h = 5 + r() * 12; line(c, x, 26, x, 26 + h, '#1e5a34', 4); line(c, x, 25, x, 25 + h, '#6ac84a', 2); } } } if (k === 'crumble') for (let x = 14; x < W3 - 8; x += 26) { line(c, x, 7, x + 6, 14, K, 2); line(c, x + 6, 14, x + 2, 24, K, 2); } if (k === 'move') { [12, W3 - 8].forEach(x => { oe(c, x, 15, 5, 5, '#ffd23f'); el(c, x - 1, 13, 1, 1, '#fff'); }); tri(c, [[W3 / 2 - 14, 15], [W3 / 2 - 5, 9], [W3 / 2 - 5, 21]], '#ffffff'); tri(c, [[W3 / 2 + 18, 15], [W3 / 2 + 9, 9], [W3 / 2 + 9, 21]], '#ffffff'); } }); };
const springA = art('llsp', 48, 30, c => { for (let i = 0; i < 3; i++) { el(c, 24, 14 + i * 6, 13, 4, K); el(c, 24, 13 + i * 6, 11, 2, '#dce4f8'); } Q(c, 1, 1, 46, 10, K); Q(c, 3, 3, 42, 6, '#f0483e'); Q(c, 3, 3, 42, 2, '#ff9a8a'); });
const powA = { feather: ['#ffffff', c => { tri(c, [[30, 8], [36, 14], [18, 36], [13, 33]], '#8ad4ff'); line(c, 32, 11, 12, 38, '#ffffff', 2); }], shield: ['#5ad8ff', c => { tri(c, [[12, 11], [33, 11], [33, 24], [22, 36], [12, 24]], '#ffffff'); tri(c, [[15, 14], [22, 14], [22, 32], [15, 23]], '#3f8af0'); }], clock: ['#ffd23f', c => { oe(c, 22, 23, 11, 11, '#ffffff'); line(c, 22, 23, 22, 15, K, 2); line(c, 22, 23, 27, 25, K, 2); }] };
const orbA = k => art('llo' + k, 45, 45, c => { el(c, 22, 22, 21, 21, K); el(c, 22, 22, 19, 19, { feather: '#c8a4ff', shield: '#2a7ac8', clock: '#f0803a' }[k]); el(c, 15, 12, 7, 4, 'rgba(255,255,255,.7)'); powA[k][1](c); });
const lavA = art('lllv', 640, 300, c => { ART.sky(c, 0, 0, 640, 300, '#ff8a2a', '#c8241a', 14); const r = ART.rnd(9); for (let k = 0; k < 90; k++) { const x = r() * 630, y = 8 + r() * 280, w = 6 + r() * 26; el(c, x, y, w, 3 + r() * 4, k % 3 ? 'rgba(160,20,20,.45)' : 'rgba(255,210,80,.55)'); } });
function lavaTop(ly) { ART.glow(W / 2, ly, 190, '#ff6a2a', .35); g.save(); g.beginPath(); g.moveTo(0, H + 40); for (let x0 = 0; x0 <= W + 4; x0 += 4) g.lineTo(x0, ly + Math.sin(clock * 3 + x0 * .15) * 2 + Math.sin(clock * 5 + x0 * .07) * 1.5); g.lineTo(W, H + 40); g.fill(); g.clip(); ART.roll(lavA, clock * 9, ly - 4); g.restore(); for (let x0 = 0; x0 < W; x0 += 3) { const y = ly + Math.sin(clock * 3 + x0 * .15) * 2 + Math.sin(clock * 5 + x0 * .07) * 1.5; PP.rect(x0, y - .6, 3.2, 1.2, K); PP.rect(x0, y + .5, 3.2, 2.2, '#fff0a0'); PP.rect(x0, y + 2.6, 3.2, 1.6, '#ffc040'); }
  for (let i = 0; i < 8; i++) { const u = (clock * .5 + i * .37) % 1, bx = (i * 47 + Math.floor(clock * .5 + i * .37) * 31) % W; if (u < .8) { ART.puff(bx, ly + 9 - u * 7, 1 + u * 3, '#ffd23f'); ART.puff(bx - 1, ly + 8 - u * 7, .5 + u, '#fff8d0'); } } }
function bg() { const t = Math.max(0, Math.min(1, -camY / 4000)); ART.bg('llb', c => { ART.sky(c, 0, 0, W, H, '#2a1450', '#a8303a', 16); const r = ART.rnd(4); for (let i = 0; i < 50; i++) Q(c, r() * W, r() * 120, 1, 1, '#ffc8f0'); }); if (t > 0) PP.rect(0, 0, W, H, 'rgba(18,10,50,' + t * .6 + ')'); ART.roll(ART.hills('llv', '#6a2a4a', { y: 120, amp: 10, peaks: 5, min: 50, max: 96, lit: '#c84a4a' }), 30, 92 + Math.min(60, -camY * .05));
  ART.tile(ART.wallA('stone', '#4a2c50'), 0, 0, L - 7, H, 0, camY * .6); ART.tile(ART.wallA('stone', '#4a2c50'), R + 7, 0, W - R, H, 8, camY * .6); PP.rect(L - 14, 0, 7, H, 'rgba(10,4,30,.35)'); PP.rect(R + 7, 0, 7, H, 'rgba(10,4,30,.35)'); }
const banA = [0, 1].map(k => art('llbn' + k, 42, 78, c => { const f = k ? '#d8384e' : '#3a6ad8'; Q(c, 0, 0, 42, 7, K); Q(c, 2, 2, 38, 3, '#ffd23f'); tri(c, [[4, 6], [38, 6], [38, 74], [21, 62], [4, 74]], K); tri(c, [[7, 8], [35, 8], [35, 67], [21, 57], [7, 67]], f); Q(c, 7, 8, 7, 52, 'rgba(255,255,255,.25)'); tri(c, [[21, 20], [30, 31], [21, 46], [12, 31]], '#ffd23f'); tri(c, [[21, 25], [26, 31], [21, 40], [16, 31]], f); }));
const powWing = art('llwg', 42, 30, c => { tri(c, [[40, 20], [2, 0], [8, 14], [4, 16], [14, 22], [12, 25], [30, 28]], K); tri(c, [[37, 20], [8, 4], [12, 14], [10, 16], [18, 20], [17, 23], [30, 25]], '#ffffff'); });
function render() { ART.pace();
  bg(); if (state === 'menu') return menu();
  // inside of the tower: stone back wall, torches and lava glow
  const by = -camY * .8;
  ART.tile(ART.wallA('brick', '#4a3058'), L, 0, R - L, H, 0, by, .4); PP.rect(L, 0, R - L, H, 'rgba(20,8,44,.3)');
  for (let r = Math.floor(by / 90) - 1, y0; (y0 = r * 90 - by) < H + 30; r++) { const tx = r % 2 ? L + 24 : R - 24; PP.rect(tx - 3, y0 + 3, 7, 3, K); PP.rect(tx - 2, y0 + 5, 5, 8, K); PP.rect(tx - 1, y0 + 4, 3, 7, '#a8784a'); ART.flame(tx + .5, y0 + 3, .9, clock + r); ART.put(banA[Math.abs(r % 2)], r % 2 ? R - 34 : L + 34, y0 + 32, .36); }
  { const ly0 = lava - camY, k = Math.max(0, Math.min(1, 1 - (ly0 - H) / 160)); if (k > 0) { const lg = g.createLinearGradient(0, H - 120, 0, H); lg.addColorStop(0, 'rgba(255,80,20,0)'); lg.addColorStop(1, 'rgba(255,80,20,' + (.35 * k).toFixed(3) + ')'); g.fillStyle = lg; g.fillRect(L, H - 120, R - L, 120); } }
  // tower walls
  for (const x0 of [L - 8, R]) { PP.rect(x0 - 1, 0, 10, H, K); ART.tile(ART.wallA('brick', '#8a6a9a'), x0, 0, 8, H, 4, camY, .5); PP.rect(x0 < L ? L - 1 : R, 0, 1, H, '#d8c0ec'); }
  plats.forEach(q => { if (q.k === 'gone') return; const x = Math.round(q.x), y = Math.round(q.y - camY); if (y < -10 || y > H + 10) return;
    if (q.k === 'ground') { ART.tile(ART.wallA('brick', '#6a5478'), x, y + 4, q.w, 40, 0, 0, .5); }
    const sh = q.k === 'crumble' && q.t > 0 ? Math.sin(clock * 50 + q.x) : 0; ART.put(platA(q.w, q.k), x + q.w / 2 + sh, y + 5.6, 1 / 3);
    if (q.k === 'spring') { const c = q.t > 0 ? (q.t -= 1 / 60, .6) : 1; ART.base(springA, x + q.w / 2, y + 1, .33, { sy: c }); } });
  items.forEach(it => { const x = Math.round(it.x), y = Math.round(it.y - camY + Math.sin(clock * 4 + it.x) * 1.5);
    if (it.k === 'gem') ART.gem(x, y, '#5af0ff', .75); else { ART.glow(x, y, 15, '#ffffff', .5); ART.put(orbA(it.k), x, y, .33); } });
  // player
  const p = pl, x = Math.round(p.x), y = Math.round(p.y - camY), step = p.on && Math.abs(p.vx) > 10 ? Math.floor(p.anim / 5) % 2 : 0;
  if (state === 'play') { if (p.shield > 0) { g.strokeStyle = 'rgba(160,236,255,.9)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x + 4, y + 2, 13, 0, 7); g.stroke(); }
    if (p.feather > 0) { const w9 = Math.sin(clock * 16) * .4; [-1, 1].forEach(s9 => ART.put(powWing, x + 4 - p.face * 4, y + 3, .3, { flip: p.face < 0, rot: s9 * .3 + w9 * p.face })); } ART.man(LVI, p.wall && !p.on ? 10 : p.on ? Math.abs(p.vx) > 10 ? Math.floor(p.anim / 5) % 4 : 5 : p.vy < 0 ? 4 : 9, x + 4, y + 10.5, .98, { flip: p.wall && !p.on ? p.wall < 0 : p.face < 0 }); if (p.shield > 0) ART.glow(x + 4, y + 3, 16, '#5ad8ff', .7); }
  // lava
  const ly = lava - camY; if (ly < H + 10) lavaTop(ly);
  sparks.forEach(s => { ART.puff(s.x, s.y - camY, 1.4, '#ff8a2a'); ART.puff(s.x, s.y - camY, .8, '#fff0a0'); });
  PP.drawParts();
  ART.hud(13); PP.text(height + 'M', 4, 3, { c: '#fff' }); ART.put(ART.gemA('#5af0ff'), 54, 6.5, .22); PP.text(String(gems), 60, 3, { c: '#5af0ff' }); PP.text('BEST ' + S.best, W - 4, 3, { a: 'r', c: '#ffd23f' });
  const danger = Math.max(0, Math.min(1, 1 - (lava - p.y - p.h) / 120)); if (danger > .4 && state === 'play') PP.text('HOT!', W / 2, 3, { a: 'c', c: Math.floor(clock * 6) % 2 ? '#ff6a2a' : '#ffd23f' });
  if (pl.feather > 0) { PP.text('DOUBLE JUMP', 4, 16, { c: '#fff' }); ART.bar(4, 25, 52, 5, pl.feather / 12, '#c8a4ff'); }
  if (msgT > 0) PP.text(msg, W / 2, 40, { a: 'c', s: 1, c: '#fff', sh: K });
  if (state === 'play') PP.drawV();
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(60, 36, 200, 106, '#24285c'); PP.rect(61, 37, 198, 26, '#ffb0a0'); PP.text('TOO HOT!', W / 2, 42, { a: 'c', s: 2, c: K }); PP.text('HEIGHT ' + height + 'M   GEMS ' + gems, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('SCORE ' + (height + gems * 5) + '   BEST ' + S.best, W / 2, 94, { a: 'c', c: '#ffd23f' }); if (PP.button('CLIMB AGAIN', 104, 112, 112, 22, { fill: '#ff8a3a' }) || PP.hit('Enter')) newRun(); }
}
function menu() {
  ART.roll(ART.hills('llv2', '#8a3448', { y: 110, amp: 10, peaks: 4, min: 60, max: 110, lit: '#ff7a4a' }), 0, 84); [[10, 150, 46], [24, 120, 34], [8, 92, 30], [262, 144, 46], [274, 112, 36]].forEach(([px, py, pw]) => ART.put(platA(pw, 'stone'), px + pw / 2, py + 5, 1 / 3)); lavaTop(172); { const jy = Math.abs(Math.sin(clock * 3)) * 9; ART.man(LVI, jy > 2 ? 4 : 5, 291, 112 - jy, 1); } ART.gem(22, 80 + Math.sin(clock * 3) * 2, '#5af0ff', 1); ART.flame(24, 148, 1.1, clock); ART.flame(284, 143, 1.1, clock + 2);
  for (let i = 0; i < 10; i++) { const ex = (i * 43 + 10) % W, ey = 172 - ((clock * 18 + i * 29) % 110); ART.puff(ex, ey, 1.2, ey < 100 ? '#ff8a3a' : '#ffd23f'); }
  ART.title(['LAVA LEAP'], 26, ['#ffb02a'], clock, 4);
  PP.text(PP.isTouch ? 'ARROWS TO MOVE - JUMP OFF WALLS TO CLIMB' : 'ARROWS MOVE - SPACE JUMPS - JUMP OFF THE WALLS', W / 2, 70, { a: 'c', c: '#ffffff', sh: K });
  if (PP.button('CLIMB', 120, 90, 80, 24, { fill: '#ff8a3a' }) || PP.hit('Enter', 'Space')) newRun();
  PP.text('BEST ' + S.best + '   GEMS FOUND ' + S.gems, W / 2, 126, { a: 'c', c: '#ffd23f' });
}
PP.vbuttons([{ k: 'lt', x: 4, y: 154, w: 40, h: 40, label: '←' }, { k: 'rt', x: 48, y: 154, w: 40, h: 40, label: '→' }, { k: 'jmp', x: 272, y: 154, w: 44, h: 40, label: '↑' }]);
PP.loop(update, render);

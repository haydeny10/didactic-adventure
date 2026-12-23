/* Rising Tide - an original Pixel Pocket survival platformer */
const W = 192, H = 128;
const g = ART.start(W, H, '#1c3a6a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* the frog, facing right: idle, jump and wall; feet at y 45 of 54x51 */
const frogA = p => art('rtfr' + p, 54, 51, c => { const G2 = '#5cd860', l = '#b0f88a', d = '#2f9a4a', w = p === 'wall', j = p === 'jump', oy = j ? -4 : 0, leg = (P, q, z) => { for (const [e, t] of [[K, z + 4], [q, z]]) for (let k = 0; k + 1 < P.length; k++) line(c, ...P[k], ...P[k + 1], e, t); }; if (j) { leg([[17, 32], [9, 38], [6, 46]], d, 5); leg([[37, 32], [45, 38], [48, 46]], d, 5); leg([[16, 26], [6, 20]], G2, 4); leg([[38, 26], [48, 18]], G2, 4); } else if (w) { leg([[18, 34], [26, 41], [44, 44]], d, 5); leg([[34, 24], [48, 18]], G2, 4); leg([[34, 32], [48, 32]], G2, 4); } else { [[12, 37], [42, 37]].forEach(([x, y]) => { oe(c, x, y, 8, 6, d); }); [[9, 44], [45, 44], [20, 45], [34, 45]].forEach(([x, y]) => { oe(c, x, y, 5, 2, l); }); }
  el(c, 27, 31 + oy, 17, 14, K); el(c, 27, 31 + oy, 15, 12, G2); el(c, 27, 37 + oy, 11, 6, '#f4ffd8'); el(c, 27, 22 + oy, 20, 12, K); el(c, 27, 22 + oy, 18, 10, G2); el(c, 22, 16 + oy, 9, 3, l); [15, 39].forEach(x => { el(c, x, 11 + oy, 9, 9, K); el(c, x, 11 + oy, 7, 7, G2); el(c, x + 1, 11 + oy, 5, 5, '#ffffff'); el(c, x + 2, 12 + oy, 3, 3, K); Q(c, x, 9 + oy, 2, 2, '#ffffff'); }); if (j) { el(c, 28, 27 + oy, 6, 4, K); el(c, 28, 28 + oy, 4, 2, '#ff7a94'); } else { line(c, 18, 25, 24, 28, K, 2); line(c, 24, 28, 32, 28, K, 2); line(c, 32, 28, 38, 25, K, 2); } [11, 43].forEach(x => el(c, x, 24 + oy, 3, 2, '#ff9ab0')); });
const urchinA = art('rturch', 36, 36, c => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; line(c, 18, 18, 18 + Math.cos(a) * 16, 18 + Math.sin(a) * 16, K, 4); line(c, 18, 18, 18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14, '#b070f0', 2); } oe(c, 18, 18, 9, 9, '#8a4ad0'); el(c, 15, 14, 4, 3, '#d8b0ff'); [14, 22].forEach(x => { el(c, x, 19, 2, 3, '#ffffff'); Q(c, x, 19, 1, 2, K); }); });
const pearlA = art('rtpearl', 24, 24, c => { oe(c, 12, 12, 9, 9, '#f0ecff'); el(c, 14, 15, 6, 5, '#c0c8f4'); el(c, 11, 11, 7, 6, '#f8f4ff'); el(c, 8, 8, 3, 2, '#ffffff'); }), bubA = art('rtbub', 36, 36, c => { c.globalAlpha = .45; el(c, 18, 18, 14, 14, '#8ae0ff'); c.globalAlpha = 1; c.strokeStyle = K; c.lineWidth = 2; c.beginPath(); c.arc(18, 18, 15.5, 0, 7); c.stroke(); c.strokeStyle = '#c8f4ff'; c.beginPath(); c.arc(18, 18, 13.5, 0, 7); c.stroke(); el(c, 12, 11, 4, 3, '#ffffff'); el(c, 24, 25, 2, 1, '#ffffff'); }), featA = art('rtfeat', 36, 42, c => { tri(c, [[8, 40], [6, 20], [20, 2], [33, 1], [32, 16], [18, 31]], K); tri(c, [[10, 32], [9, 21], [21, 5], [30, 4], [29, 15], [17, 28]], '#ffc22b'); tri(c, [[9, 21], [21, 5], [30, 4], [12, 28]], '#fff0a0'); line(c, 6, 40, 27, 8, '#c8701a', 2); [[15, 18], [20, 12]].forEach(([x, y]) => line(c, x, y + 6, x - 5, y + 4, '#e8961a', 1)); });
const WALL = 8;
let pl, plats, items, foes, cam, tide, tideSp, state = 'title', height, pearls, best, msg = '', msgT = 0, bubbleT, featherN, lastRow, t, splash;
best = PP.load('rising-tide', { m: 0, pearls: 0 });
function reset() {
  pl = { x: W / 2, y: -12, vx: 0, vy: 0, on: null, jumps: 0, face: 1, wall: 0, coyote: 0, buf: 0 };
  plats = [{ x: WALL, y: 0, w: W - WALL * 2, type: 'floor' }]; items = []; foes = []; cam = -H + 40; tide = 40; tideSp = 6; height = 0; pearls = 0; bubbleT = 0; featherN = 0; lastRow = 0; t = 0; splash = [];
  while (lastRow > cam - 60) addRow(); state = 'play'; PP.sfx('click');
}
function addRow() {
  const lvl = -lastRow / 300; const gap = PP.clamp(22 + lvl * 2 + PP.rnd(0, 7), 22, 34); lastRow -= gap; const y = lastRow;
  const n = Math.random() < .25 ? 2 : 1; const used = [];
  for (let i = 0; i < n; i++) {
    const w = PP.clamp(PP.rnd(30, 52) - lvl * 3, 20, 52); let x = PP.rnd(WALL, W - WALL - w); if (used.some(u => Math.abs(u - x) < 56)) continue; used.push(x);
    const r = Math.random(); let type = 'stone'; if (lvl > .5 && r < .18) type = 'crumble'; else if (lvl > 1 && r < .32) type = 'move'; else if (r > .93) type = 'spring';
    const p = { x, y, w, type, vx: type === 'move' ? PP.pick([-1, 1]) * PP.rnd(20, 30 + lvl * 4) : 0, crumbleT: -1, gone: false }; plats.push(p);
    if (Math.random() < .35) items.push({ x: x + w / 2, y: y - 8, k: 'pearl' });
    else if (Math.random() < .04) items.push({ x: x + w / 2, y: y - 9, k: PP.pick(['bubble', 'feather']) });
    if (lvl > .7 && type !== 'spring' && w > 30 && Math.random() < .12 + lvl * .02) foes.push({ k: 'urchin', p, off: PP.rnd(4, w - 10) });
  }
  if (lvl > 1.2 && Math.random() < .08) foes.push({ k: 'gull', x: Math.random() < .5 ? -20 : W + 20, y: y - 14, vx: 0 });
}
function solidUnder(px, py, prevY) { for (const p of plats) { if (p.gone) continue; if (px + 4 > p.x && px - 4 < p.x + p.w && prevY <= p.y && py >= p.y) return p; } return null; }
function step(dt) {
  t += dt; if (msgT > 0) msgT -= dt;
  const L = PP.left() || PP.down('VL'), R = PP.right() || PP.down('VR'), J = PP.hit('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'VJ');
  if (J) pl.buf = .12; else pl.buf -= dt;
  const acc = pl.on ? 700 : 500, max = 82;
  if (L) { pl.vx -= acc * dt; pl.face = -1; } if (R) { pl.vx += acc * dt; pl.face = 1; }
  if (!L && !R) pl.vx *= pl.on ? Math.pow(.0005, dt) : Math.pow(.2, dt);
  pl.vx = PP.clamp(pl.vx, -max, max);
  /* moving platforms carry the frog */
  if (pl.on && pl.on.type === 'move') pl.x += pl.on.vx * dt;
  pl.x += pl.vx * dt;
  pl.wall = 0; if (pl.x < WALL + 5) { pl.x = WALL + 5; pl.vx = 0; if (!pl.on && L) pl.wall = -1; } if (pl.x > W - WALL - 5) { pl.x = W - WALL - 5; pl.vx = 0; if (!pl.on && R) pl.wall = 1; }
  const grav = pl.vy < 0 && (PP.down('Space', 'ArrowUp', 'KeyW', 'KeyZ', 'VJ')) ? 420 : 760;
  pl.vy += grav * dt; if (pl.wall && pl.vy > 40) pl.vy = 40;
  const prevY = pl.y; pl.y += pl.vy * dt; pl.on = null;
  if (pl.vy >= 0) { const p = solidUnder(pl.x, pl.y, prevY); if (p) { pl.y = p.y; pl.vy = 0; pl.on = p; pl.jumps = 0; pl.coyote = .08;
    if (p.type === 'spring') { pl.vy = -340; pl.on = null; PP.sfx('jump'); p.boing = .2; }
    if (p.type === 'crumble' && p.crumbleT < 0) p.crumbleT = .45; } }
  if (!pl.on) pl.coyote -= dt;
  if (pl.buf > 0) {
    if (pl.on || pl.coyote > 0) { pl.vy = -215; pl.on = null; pl.coyote = 0; pl.buf = 0; pl.jumps = 1; PP.sfx('jump'); }
    else if (pl.wall) { pl.vy = -205; pl.vx = -pl.wall * 120; pl.face = -pl.wall; pl.buf = 0; pl.jumps = 1; PP.sfx('jump'); PP.burst(pl.x + pl.wall * 4, pl.y - cam - 4, 5, ['#fff'], 30, .3, 0); }
    else if (pl.jumps < 2 + (featherN > 0 ? 1 : 0)) { pl.vy = -190; pl.jumps++; pl.buf = 0; if (pl.jumps === 3) featherN--; PP.sfx('pop'); PP.burst(pl.x, pl.y - cam, 6, ['#9fe0ff', '#fff'], 40, .3, 0); }
  }
  /* platforms */
  for (const p of plats) { if (p.type === 'move') { p.x += p.vx * dt; if (p.x < WALL || p.x + p.w > W - WALL) { p.vx *= -1; p.x = PP.clamp(p.x, WALL, W - WALL - p.w); } }
    if (p.crumbleT >= 0 && !p.gone) { p.crumbleT -= dt; if (p.crumbleT < 0) { p.gone = true; PP.sfx('tick'); PP.burst(p.x + p.w / 2, p.y - cam, 10, ['#9a8a70', '#6a5a48'], 40, .5, 200); } }
    if (p.boing > 0) p.boing -= dt; }
  /* items */
  for (const it of items) if (!it.got && Math.abs(it.x - pl.x) < 8 && Math.abs(it.y - (pl.y - 5)) < 10) { it.got = true;
    if (it.k === 'pearl') { pearls++; PP.sfx('coin'); PP.floatText('+1', it.x, it.y - cam - 6, '#fff'); }
    if (it.k === 'bubble') { bubbleT = 6; msg = 'BUBBLE! THE TIDE SLOWS'; msgT = 1.6; PP.sfx('power'); }
    if (it.k === 'feather') { featherN += 3; msg = 'FEATHER! 3 TRIPLE JUMPS'; msgT = 1.6; PP.sfx('power'); } }
  /* foes */
  for (const f of foes) {
    let fx, fy; if (f.k === 'urchin') { if (f.p.gone) { f.dead = true; continue; } fx = f.p.x + f.off + 3; fy = f.p.y - 3; f.x = fx; f.y = fy; }
    else { if (!f.vx && Math.abs(f.y - pl.y) < 90) f.vx = f.x < 0 ? 55 : -55; f.x += f.vx * dt; f.y += Math.sin(t * 4 + f.x * .05) * .3; fx = f.x; fy = f.y; }
    if (Math.abs(fx - pl.x) < 7 && Math.abs(fy - (pl.y - 5)) < 7) return lose('OUCH!');
  }
  /* tide */
  bubbleT -= dt; const climb = -cam / 100; tideSp = 7 + climb * .45; let sp = tideSp * (bubbleT > 0 ? .35 : 1);
  const tideY = tideLevel(); if (tideY - pl.y > 140) sp *= 3;
  tide += sp * dt;
  if (pl.y > tideLevel() + 4) return lose('SPLASH!');
  /* camera and generation */
  const want = pl.y - H * .55; cam += (Math.min(want, cam + 40) - cam) * Math.min(1, dt * 5); if (want < cam) cam = Math.min(cam, want + 20);
  while (lastRow > cam - 40) addRow();
  plats = plats.filter(p => p.y < tideLevel() + 40); items = items.filter(i => !i.got && i.y < tideLevel() + 20); foes = foes.filter(f => !f.dead && (f.k !== 'gull' || (f.x > -40 && f.x < W + 40)));
  height = Math.max(height, Math.floor(-pl.y / 10));
}
const tideLevel = () => -tide + 40 + 40;
function lose(why) { state = 'over'; msg = why; PP.sfx('lose'); PP.shake(4); if (height > best.m) best.m = height; best.pearls = Math.max(best.pearls, pearls); PP.save('rising-tide', best); }
const MUS_G = PP.genSong('rising-tide', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons(state === 'play' ? [{ k: 'VL', x: 2, y: H - 30, w: 28, h: 28, label: '<' }, { k: 'VR', x: 33, y: H - 30, w: 28, h: 28, label: '>' }, { k: 'VJ', x: W - 38, y: H - 32, w: 36, h: 30, label: 'JUMP' }] : []);
  if (state !== 'play') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) reset(); if (state === 'title') { tide += dt * 6; } return; }
  if (PP.hit('KeyP', 'Escape')) { state = 'pause'; return; }
  step(dt);
}
const brickA = art('rtwall', 27, 72, c => { Q(c, 0, 0, 27, 72, '#6a5a8c'); for (let y = 0; y < 72; y += 18) { const o = y / 18 % 2 ? 12 : 0; Q(c, 0, y, 27, 2, '#3c3260'); Q(c, 0, y + 2, 27, 3, '#9084b4'); Q(c, (o + 8) % 27, y, 2, 18, '#3c3260'); if (y === 18) { el(c, 14, y + 4, 8, 3, '#4ab85a'); el(c, 12, y + 3, 5, 2, '#94e874'); } } Q(c, 24, 0, 3, 72, K); Q(c, 21, 0, 3, 72, '#4a3e70'); });
const towerA = k => art('rttow' + k, 96, 240, c => { const f = k ? '#4a4690' : '#5a94c8', l = k ? '#6a64b4' : '#84b8e0', d = k ? '#343070' : '#4078b0'; tri(c, [[4, 60], [48, 4], [92, 60]], d); tri(c, [[4, 60], [48, 4], [48, 14], [16, 60]], l); Q(c, 14, 58, 68, 182, f); Q(c, 14, 58, 8, 182, l); Q(c, 8, 58, 80, 8, d); for (let y = 84; y < 230; y += 42) { Q(c, 40, y, 16, 22, d); el(c, 48, y, 8, 7, d); Q(c, 43, y + 2, 10, 18, k ? '#ffd86a' : '#c8ecff'); } });
function drawBG() { ART.pace(); const c = cam || 0, sky = PP.clamp(-c / 3000, 0, 1); ART.bg('rts0', q => { ART.sky(q, 0, 0, W, H, '#3a90e8', '#c8f0ff', 14); el(q, 150, 26, 12, 12, '#ffeeb0'); el(q, 150, 26, 9, 9, '#fffbe4'); }); if (sky > .3) { g.globalAlpha = PP.clamp((sky - .3) * 3, 0, 1); ART.bg('rts1', q => { ART.sky(q, 0, 0, W, H, '#16184a', '#7a4a9a', 14); el(q, 150, 26, 11, 11, '#fff4d0'); [[146, 22, 3, 2], [153, 30, 3, 2]].forEach(p => el(q, ...p, '#e4d4a4')); }); g.globalAlpha = 1; for (let i = 0; i < 26; i++) ART.twinkle((i * 37) % W, ((i * 61 - c * .05) % H + H) % H, i % 9 / 9, t); }
  for (let i = 0; i < 4; i++) { const y = ((i * 97 - c * .3) % 260 + 260) % 260 - 100; ART.put(towerA(sky > .5 ? 1 : 0), 30 + (i * 47) % 140, y + 40, 1 / 3, { a: .75 }); } for (let i = 0; i < 6; i++) { const y = ((i * 53 - c * .2) % (H + 40) + H + 40) % (H + 40) - 20; ART.put(ART.deco('cloud'), ((i * 71 + t * 3) % (W + 60)) - 30, y, .5 + i % 3 * .12, { a: sky > .5 ? .3 : .9 }); }
  for (let y = -(((c % 24) + 24) % 24); y < H; y += 24) { g.drawImage(brickA, -1, y, 9, 24.2); g.save(); g.translate(W + 1, y); g.scale(-1, 1); g.drawImage(brickA, 0, 0, 9, 24.2); g.restore(); }
}
const platA = (k, w) => art('rtp' + k + w, w * 3 + 6, 36, c => { const N = w * 3, C = { stone: ['#8478a8', '#b4a8d4', '#544878'], floor: ['#8478a8', '#b4a8d4', '#544878'], crumble: ['#c89058', '#f0c890', '#8c5a34'], move: ['#4a9ae0', '#a0d8ff', '#2a62a8'], spring: ['#e85a80', '#ffa0b8', '#a03058'] }[k]; Q(c, 0, 8, N + 6, 20, K); Q(c, 3, 11, N, 14, C[0]); Q(c, 3, 11, N, 4, C[1]); Q(c, 3, 22, N, 3, C[2]); for (let x = 18; x < N - 4; x += 21) { Q(c, x, 13, 2, 11, C[2]); Q(c, x + 5, 17, 7, 2, C[1]); }
  if (k === 'stone' || k === 'floor') { Q(c, 0, 5, N + 6, 8, K); Q(c, 2, 7, N + 2, 5, '#5cc850'); Q(c, 2, 7, N + 2, 2, '#b0f47c'); for (let x = 3; x < N; x += 9) { const h = 3 + x * 7 % 6; Q(c, x, 11, 6, h + 2, K); Q(c, x, 11, 5, h, x % 2 ? '#5cc850' : '#3a9a48'); if (x % 4 === 3) line(c, x, 7, x - 1, 2, '#3a9a48', 2); } } if (k === 'crumble') for (let x = 14; x < N; x += 26) { line(c, x, 10, x + 5, 17, K, 2); line(c, x + 5, 17, x + 1, 25, K, 2); } if (k === 'move') { [10, N - 5].forEach(x => { el(c, x, 28, 6, 6, K); el(c, x, 28, 4, 4, '#ffd23f'); el(c, x, 28, 1, 1, K); }); } });
const springA = art('rtspr', 42, 24, c => { [6, 12, 18].forEach(y => { Q(c, 11, y, 20, 5, K); Q(c, 12, y + 1, 18, 2, '#c4ccec'); }); Q(c, 2, 0, 38, 9, K); Q(c, 4, 2, 34, 5, '#ffd23f'); Q(c, 4, 2, 34, 2, '#fff4b0'); });
function drawWorld() {
  const c = Math.round(cam * 3) / 3;
  for (const p of plats) { if (p.gone) continue; const y = p.y - c; if (y < -14 || y > H + 10) continue; const w = Math.round(p.w), sh = p.crumbleT >= 0 ? Math.sin(t * 60) : 0, a = platA(p.type, w); g.drawImage(a, p.x - 1 + sh, y - 2.4, w + 2, 12); if (p.type === 'spring') g.drawImage(springA, p.x + p.w / 2 - 7, y - 5.4 + (p.boing > 0 ? 2.4 : 0), 14, 8); }
  for (const it of items) { if (it.got) continue; const y = it.y - c + Math.sin(t * 4 + it.x) * 1.5; ART.glow(it.x, y, 11, it.k === 'pearl' ? '#e0d8ff' : it.k === 'bubble' ? '#5ae0ff' : '#ffd23f', .6); ART.put(it.k === 'pearl' ? pearlA : it.k === 'bubble' ? bubA : featA, it.x, y, .33); }
  for (const f of foes) { if (f.x === undefined) continue; if (f.k === 'urchin') ART.put(urchinA, f.x, f.y - c - 1, .33, { rot: Math.sin(t * 2 + f.x) * .15 }); else ART.put(ART.fowl(1, ART.flap(t * 11)), f.x, f.y - c, .42, { flip: f.vx > 0 }); }
  /* frog */
  if (state !== 'title') { const k = pl.wall ? 'wall' : pl.on ? 'idle' : 'jump', x = pl.x, y = pl.y - c; if (pl.on) ART.shade(x, y - .4, 7, 1.4, .3); if (featherN > 0) ART.glow(x, y - 6, 14, '#ffd23f', .6); ART.put(frogA(k), x, y - 6.4, .32, { flip: pl.wall ? pl.wall < 0 : pl.face < 0, sy: pl.on ? 1 + Math.sin(t * 6) * .03 : 1 }); if (bubbleT > 0) { ART.glow(x, y - 6, 17, '#5ae0ff', .4); ART.put(bubA, x, y - 6, .62, { a: bubbleT < 1.5 && Math.sin(t * 14) > 0 ? .35 : .8 }); } }
  /* water */
  const wy = Math.round(tideLevel() - c);
  if (wy < H + 6) { const wv = (o, a, sp, q) => { g.fillStyle = q; g.beginPath(); g.moveTo(0, H + 4); for (let x = 0; x <= W; x += 3) g.lineTo(x, wy + o + Math.sin(x * .07 + t * sp) * a + Math.sin(x * .19 - t * sp * 1.4) * a * .4); g.lineTo(W, H + 4); g.fill(); }; wv(-3, 2, 2.4, 'rgba(120,214,255,.55)'); wv(-1.4, 1.8, 3.4, '#e8fbff'); wv(.4, 1.8, 3.4, 'rgba(42,140,224,.88)'); wv(7, 1.6, 2.2, 'rgba(26,104,196,.75)'); wv(18, 1.4, 1.6, 'rgba(18,72,160,.7)'); for (let i = 0; i < 9; i++) { const q = (t * .5 + i * .23) % 1, y = H - q * (H - wy); if (y > wy + 5) { g.strokeStyle = `rgba(220,246,255,${.8 - q * .5})`; g.lineWidth = .8; g.beginPath(); g.arc((i * 47 + Math.sin(t * 2 + i) * 4) % W, y, 1 + i % 3 * .6, 0, 7); g.stroke(); } } }
  else { const d = Math.floor((tideLevel() - pl.y) / 10); PP.text('TIDE ' + d + 'M BELOW', W / 2, H - 9, { a: 'c', c: d < 6 ? '#ffb0a0' : '#ffffff', sh: K }); }
}
function draw() {
  if (state === 'title' && !pl) { cam = -H + 40; tide = 30; plats = [{ x: WALL, y: 0, w: W - WALL * 2, type: 'floor' }]; items = []; foes = []; t = 0; pl = { x: W / 2, y: 0 }; lastRow = 0; while (lastRow > cam - 60) addRow(); }
  t += 1 / 60; drawBG(); drawWorld();
  if (state === 'title') {
    ART.title(['RISING TIDE'], 8, ['#5ae0ff'], PP.time, 2.4);
    { const h = Math.abs(Math.sin(PP.time * 3)); ART.shade(W / 2, 57, 9 - h * 3, 1.8, .3); ART.put(frogA(h > .25 ? 'jump' : 'idle'), W / 2, 49 - h * 9, .42); } PP.rect(12, 60, W - 24, 34, 'rgba(26,32,90,.72)');
    PP.text('CLIMB BEFORE THE SEA RISES', W / 2, 64, { a: 'c', c: '#ffe27a' });
    PP.text('ARROWS MOVE, SPACE JUMPS', W / 2, 74, { a: 'c', c: '#ffffff' }); PP.text('DOUBLE JUMP AND WALL JUMP', W / 2, 83, { a: 'c', c: '#ffffff' });
    PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 100, { a: 'c', c: Math.sin(PP.time * 5) > 0 ? '#fff' : '#ffd23f', sh: K });
    if (best.m) PP.text('BEST ' + best.m + 'M', W / 2, 112, { a: 'c', c: '#fff', sh: K });
    return;
  }
  PP.drawParts();
  PP.box(10, 4, 48, 24, '#24285c', K, '#7a8ad8'); PP.text(height + 'M', 14, 7, { c: '#ffd23f' }); ART.put(pearlA, 17, 20, .3); PP.text('' + pearls, 23, 17, { c: '#fff' });
  if (featherN) { ART.put(featA, 41, 20, .22); PP.text('' + featherN, 47, 17, { c: '#ffd23f' }); }
  PP.text('BEST ' + best.m + 'M', W - 12, 8, { a: 'r', c: '#ffffff', sh: K });
  if (msgT > 0 && state === 'play') PP.text(msg, W / 2, 30, { a: 'c', c: '#ffd23f', sh: K });
  PP.drawV();
  if (state === 'pause') { PP.rect(0, 0, W, H, 'rgba(20,26,80,.4)'); ART.panel(24, 34, W - 48, 54); PP.text('PAUSED', W / 2, 44, { a: 'c', s: 2, c: K }); PP.text('TAP TO KEEP CLIMBING', W / 2, 70, { a: 'c', c: '#2f5ad0' }); }
  if (state === 'over') { PP.rect(0, 0, W, H, 'rgba(20,26,80,.4)'); ART.panel(24, 14, W - 48, 100); PP.rect(26, 16, W - 52, 22, '#8ad4ff'); PP.text(msg, W / 2, 20, { a: 'c', s: 2, c: K }); PP.text('YOU CLIMBED ' + height + 'M', W / 2, 48, { a: 'c', c: K }); PP.text(pearls + ' PEARLS', W / 2, 60, { a: 'c', c: '#6a4ab0' }); PP.text('BEST ' + best.m + 'M', W / 2, 74, { a: 'c', c: '#1f8a42' }); PP.text('TAP TO TRY AGAIN', W / 2, 96, { a: 'c', c: '#6a5a7a' }); }
}
PP.loop(update, draw);

/* Rising Tide - an original Pixel Pocket survival platformer */
const W = 192, H = 128;
PP.screen(W, H, '#1a3050');
const g = PP.x;
const FP = { k: '#1e1e2e', g: '#5ad06a', d: '#2a8a3a', w: '#fffdf6', y: '#ffd23f', p: '#ff8fb1' };
const FROG = {
  idle: PP.sprite(['..kkk..kkk..', '.kwwkkkwwk..', '.kwkgggkwk..', 'kgggggggggk.', 'kgggggggggk.', 'kgkpppppkgk.', 'kgggkkkgggk.', '.kddgggddk..', 'kdgkkkkkgdk.', 'kkk.....kkk.'], FP),
  jump: PP.sprite(['..kkk..kkk..', '.kwwkkkwwk..', '.kwkgggkwk..', 'kgggggggggk.', 'kggkkkkkggk.', 'kgggggggggk.', '.kddgggddk..', 'kdgk...kgdk.', 'kgk.....kgk.', 'kk.......kk.'], FP),
  wall: PP.sprite(['.kkk.kkk....', 'kwwkkwwk....', 'kwkgggwk....', 'kgggggggk...', 'kggkkkggk...', 'kgggggggk...', 'kddgggddk...', 'kgk...kgk...', 'kgk...kgk...', 'kk.....kk...'], FP),
};
const FL = {}; for (const k in FROG) FL[k] = PP.flip(FROG[k]);
const URCHIN = PP.sprite(['k.k.k.k', '.kpppk.', 'kpppppk', '.kpppk.', 'k.k.k.k'], { k: '#1e1e2e', p: '#8a4ac0' });
const GULL = [PP.sprite(['k.......k', 'kk.....kk', '.kkwwwkk.', '...kwwyy.', '....kk...'], { k: '#4a4a5a', w: '#fffdf6', y: '#ffb03f' }), PP.sprite(['.........', '...www...', 'kkkwwwkkk', '...kwwyy.', '....kk...'], { k: '#4a4a5a', w: '#fffdf6', y: '#ffb03f' })];
const PEARL = PP.sprite(['.kk.', 'kwwk', 'kwbk', '.kk.'], { k: '#1e1e2e', w: '#fffdf6', b: '#c8d8ff' });
const POW = { bubble: PP.sprite(['.kkkk.', 'kb..bk', 'k.w..k', 'k....k', 'kb..bk', '.kkkk.'], { k: '#7fd0ff', b: '#7fd0ff', w: '#fff' }), feather: PP.sprite(['....kk', '...kwk', '..kwwk', '.kwwk.', 'kwwk..', 'kk....'], { k: '#1e1e2e', w: '#ffd23f' }) };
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
function drawBG() {
  const c = cam || 0; const sky = PP.clamp(-c / 3000, 0, 1);
  const top = sky < .5 ? '#2a5a8a' : '#1a2048', bot = sky < .5 ? '#6ab0d8' : '#3a3a7a';
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff22'; for (let i = 0; i < 6; i++) { const y = ((i * 53 - c * .2) % (H + 40) + H + 40) % (H + 40) - 20; g.fillRect((i * 71) % W, y, 26, 6); g.fillRect((i * 71) % W + 6, y - 3, 14, 4); }
  g.fillStyle = sky < .5 ? '#3a6a9a' : '#2a2a5a'; for (let i = 0; i < 5; i++) { const bx = (i * 47) % W, y0 = ((i * 97 - c * .35) % 240 + 240) % 240 - 60; g.fillRect(bx, y0, 18, 60); g.fillRect(bx + 4, y0 - 6, 10, 6); }
  if (sky > .3) { g.fillStyle = '#ffffff88'; for (let i = 0; i < 20; i++) g.fillRect((i * 37) % W, ((i * 61 - c * .05) % H + H) % H, 1, 1); }
  /* tower walls */
  g.fillStyle = '#4a3a30'; g.fillRect(0, 0, WALL, H); g.fillRect(W - WALL, 0, WALL, H); g.fillStyle = '#6a5a48';
  for (let y = -((Math.floor(-c)) % 12); y < H; y += 12) { g.fillRect(0, y, WALL - 1, 1); g.fillRect(W - WALL + 1, y, WALL - 1, 1); g.fillRect(3, y + 6, 1, 6); g.fillRect(W - 4, y, 1, 6); }
}
function drawWorld() {
  const c = Math.round(cam);
  for (const p of plats) { if (p.gone) continue; const x = Math.round(p.x), y = p.y - c + (p.boing > 0 ? 2 : 0); if (y < -10 || y > H + 10) continue;
    const col = p.type === 'floor' ? ['#6a5a48', '#8a7a60'] : p.type === 'crumble' ? ['#8a6a48', '#b08a60'] : p.type === 'move' ? ['#3a6a8a', '#6aa0c0'] : p.type === 'spring' ? ['#b04a6a', '#ff7a9a'] : ['#5a6a5a', '#8a9a80'];
    const sh = p.crumbleT >= 0 ? Math.round(Math.sin(t * 60)) : 0;
    PP.rect(x + sh, y, Math.round(p.w), 5, '#1e1e2e'); PP.rect(x + 1 + sh, y + 1, Math.round(p.w) - 2, 3, col[0]); PP.rect(x + 1 + sh, y + 1, Math.round(p.w) - 2, 1, col[1]);
    if (p.type === 'stone' || p.type === 'floor') { g.fillStyle = '#3fbf5a'; for (let i = 2; i < p.w - 2; i += 5) g.fillRect(x + i, y - 1, 2, 1); }
    if (p.type === 'spring') { PP.rect(x + p.w / 2 - 4, y - 3, 8, 3, '#ffd23f'); }
    if (p.type === 'crumble') { g.fillStyle = '#4a3a28'; for (let i = 6; i < p.w; i += 9) g.fillRect(x + i + sh, y + 1, 1, 3); }
  }
  for (const it of items) { if (it.got) continue; const y = Math.round(it.y - c + Math.sin(t * 4 + it.x) * 1.5); if (it.k === 'pearl') g.drawImage(PEARL, Math.round(it.x) - 2, y - 2); else g.drawImage(POW[it.k], Math.round(it.x) - 3, y - 3); }
  for (const f of foes) { if (f.k === 'urchin') g.drawImage(URCHIN, Math.round(f.x) - 3, Math.round(f.y - c) - 3); else { const im = GULL[Math.floor(t * 8) % 2]; g.drawImage(f.vx < 0 ? PP.flip(im) : im, Math.round(f.x) - 4, Math.round(f.y - c) - 3); } }
  /* frog */
  if (state !== 'title') { const k = pl.wall ? 'wall' : pl.on ? 'idle' : 'jump'; const im = (pl.face > 0 ? FROG : FL)[k]; g.drawImage(im, Math.round(pl.x) - 6, Math.round(pl.y - c) - 10);
    if (featherN > 0) { g.fillStyle = '#ffd23f'; g.fillRect(Math.round(pl.x) - 1, Math.round(pl.y - c) - 10, 2, 2); }
    if (bubbleT > 0) { g.strokeStyle = '#7fd0ff88'; g.lineWidth = 1; g.beginPath(); g.arc(pl.x, pl.y - c - 4, 9, 0, 7); g.stroke(); } }
  /* water */
  const wy = Math.round(tideLevel() - c);
  if (wy < H) { g.fillStyle = '#1a6ab0cc'; g.fillRect(0, wy, W, H - wy); g.fillStyle = '#3a9ae0'; for (let x = 0; x < W; x += 2) g.fillRect(x, wy + Math.round(Math.sin(x * .12 + t * 4) * 1.5), 2, 2); g.fillStyle = '#ffffff88'; for (let x = 0; x < W; x += 16) g.fillRect((x + t * 20) % W, wy + 5 + (x % 3), 6, 1); }
  else { const d = Math.floor((tideLevel() - pl.y) / 10); PP.text('TIDE ' + d + 'M BELOW', W / 2, H - 9, { a: 'c', c: d < 6 ? '#ff8f8f' : '#9fd0ff', sh: '#000' }); }
}
function draw() {
  if (state === 'title' && !pl) { cam = -H + 40; tide = 30; plats = [{ x: WALL, y: 0, w: W - WALL * 2, type: 'floor' }]; items = []; foes = []; t = 0; pl = { x: W / 2, y: 0 }; lastRow = 0; while (lastRow > cam - 60) addRow(); }
  t += 1 / 60; drawBG(); drawWorld();
  if (state === 'title') {
    g.fillStyle = '#00000055'; g.fillRect(0, 0, W, H);
    PP.text('RISING TIDE', W / 2, 14, { a: 'c', s: 2, c: '#7fe3ff', sh: '#1e1e2e' });
    g.drawImage(FROG.idle, W / 2 - 6, 40);
    PP.text('CLIMB BEFORE THE SEA GETS YOU', W / 2, 60, { a: 'c', c: '#fff' });
    PP.text('ARROWS MOVE, SPACE JUMPS', W / 2, 72, { a: 'c', c: '#ffffffaa' }); PP.text('DOUBLE JUMP AND WALL JUMP', W / 2, 81, { a: 'c', c: '#ffffffaa' });
    PP.text(PP.isTouch ? 'TAP TO START' : 'PRESS SPACE TO START', W / 2, 98, { a: 'c', c: Math.sin(PP.time * 5) > 0 ? '#fff' : '#ffd23f' });
    if (best.m) PP.text('BEST ' + best.m + 'M', W / 2, 112, { a: 'c', c: '#9fe0b0' });
    return;
  }
  PP.drawParts();
  PP.box(4, 4, 58, 22, '#00000066', '#000'); PP.text(height + 'M', 10, 8, { c: '#fff' }); g.drawImage(PEARL, 10, 17); PP.text('' + pearls, 18, 17, { c: '#fff' });
  if (featherN) PP.text('x' + featherN, 40, 17, { c: '#ffd23f' });
  PP.text('BEST ' + best.m + 'M', W - 12, 8, { a: 'r', c: '#ffffffaa', sh: '#000' });
  if (msgT > 0 && state === 'play') PP.text(msg, W / 2, 30, { a: 'c', c: '#ffd23f', sh: '#000' });
  PP.drawV();
  if (state === 'pause') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text('PAUSED', W / 2, 44, { a: 'c', s: 2, c: '#fff' }); PP.text('TAP TO KEEP CLIMBING', W / 2, 70, { a: 'c', c: '#ffffffaa' }); }
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.text(msg, W / 2, 24, { a: 'c', s: 2, c: '#7fe3ff', sh: '#000' }); PP.text('YOU CLIMBED ' + height + 'M', W / 2, 52, { a: 'c', c: '#fff' }); PP.text(pearls + ' PEARLS', W / 2, 62, { a: 'c', c: '#fff' }); PP.text('BEST ' + best.m + 'M', W / 2, 76, { a: 'c', c: '#9fe0b0' }); PP.text('TAP TO TRY AGAIN', W / 2, 98, { a: 'c', c: '#fff' }); }
}
PP.loop(update, draw);

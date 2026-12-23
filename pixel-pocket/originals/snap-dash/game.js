/* Snap Dash - an original Pixel Pocket reaction card game for 1 or 2 players */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a2a6a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in'; const C = CARDS;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const COL = ['#3f7ad9', '#e0503a'], LITE = ['#8fb8ff', '#ffa08f'];
const LEVELS = [{ n: 'EASY', react: [.75, 1.1], fake: .04 }, { n: 'NORMAL', react: [.5, .8], fake: .02 }, { n: 'HARD', react: [.32, .52], fake: 0 }];
let state = 'menu', mode = 0, lvl = 1, piles, center, all, turn, flipT, gap, clock, flash, flashT, cpuT, lockT, lastWin = -1, rule = '';
let stats = PP.load('snap-dash', { cpuWins: [0, 0, 0], games: 0, best: 0 });
const NAME = p => mode === 1 ? 'PLAYER ' + (p + 1) : p ? 'CPU' : 'YOU';
function start(m, l) {
  mode = m; lvl = l; const d = C.deck(); all = d.slice(); piles = [d.slice(0, 26), d.slice(26)]; center = [];
  piles.forEach((pl, p) => pl.forEach(c => { c.up = false; C.place(c, pileX(p), 80, true); }));
  turn = 0; flipT = 1.2; gap = 1.05; clock = 90; flash = ''; flashT = 0; cpuT = -1; lockT = 0; state = 'play'; PP.sfx('click');
}
const pileX = p => p ? 252 : 40;
function flip() {
  let p = turn; if (!piles[p].length) p = 1 - p; if (!piles[p].length) { const back = PP.shuffle(center.splice(0)); back.forEach((c, i) => { c.up = false; piles[i % 2].push(c); C.place(c, pileX(i % 2), 80); }); flash = 'NO SNAP - CARDS SHARED BACK'; flashT = 1.2; flipT = 1; return; }
  const c = piles[p].pop(); c.up = true; c.rot = PP.rnd(-.25, .25); c.ox = PP.rnd(-6, 6); c.oy = PP.rnd(-4, 4); C.place(c, 146 + c.ox, 78 + c.oy); center.push(c);
  turn = 1 - p; PP.sfx('tick'); gap = Math.max(.5, gap - .012); flipT = gap;
  const m = match(); if (mode === 0 && m) cpuT = PP.rnd(...LEVELS[lvl].react); else if (mode === 0 && Math.random() < LEVELS[lvl].fake) cpuT = PP.rnd(.3, .6); else cpuT = -1;
}
function match() { const n = center.length; if (n >= 2 && center[n - 1].r === center[n - 2].r) return 'SNAP!'; if (n >= 3 && center[n - 1].r === center[n - 3].r) return 'SANDWICH!'; return ''; }
function snap(p) {
  if (state !== 'play' || lockT > 0) return;
  const m = match();
  if (m && center.length) {
    rule = m; flash = NAME(p) + ' ' + m; flashT = 1.1; lastWin = p; PP.sfx('win'); PP.shake(4);
    PP.burst(160, 98, 30, [COL[p], LITE[p], '#ffd23f', '#fff'], 120);
    const got = center.splice(0); got.forEach(c => { c.up = false; C.place(c, pileX(p), 80); }); piles[p].unshift(...PP.shuffle(got));
    lockT = .7; flipT = 1; turn = 1 - p; cpuT = -1;
  } else {
    flash = 'FALSE SNAP! ' + NAME(p) + ' PAYS A CARD'; flashT = 1; PP.sfx('lose'); lastWin = 1 - p;
    if (piles[p].length) { const c = piles[p].pop(); c.up = true; c.rot = PP.rnd(-.3, .3); c.ox = PP.rnd(-8, 8); c.oy = PP.rnd(-5, 5); C.place(c, 146 + c.ox, 78 + c.oy); center.splice(Math.max(0, center.length - 3), 0, c); }
    lockT = .35;
  }
  if (!piles[0].length && !center.length || !piles[1].length && !center.length) end();
}
function end() {
  state = 'over'; const a = piles[0].length, b = piles[1].length; stats.games++;
  if (mode === 0 && a > b) { stats.cpuWins[lvl]++; PP.sfx('win'); C.celebrate(); } else if (mode === 1) { PP.sfx('win'); C.celebrate(); } else PP.sfx('lose');
  PP.save('snap-dash', stats);
}
const MUS_G = PP.genSong('snap-dash', true);
function update(dt) { PP.playSong(MUS_G);
  if (all) C.step(all, dt); if (flashT > 0) flashT -= dt; if (lockT > 0) lockT -= dt;
  if (state === 'menu') {
    for (let l = 0; l < 3; l++) if (PP.tapped(96, 72 + l * 22, 128, 18)) start(0, l);
    if (PP.tapped(96, 142, 128, 18)) start(1, 1);
    if (PP.hit('Digit1')) start(0, 0); if (PP.hit('Digit2')) start(0, 1); if (PP.hit('Digit3')) start(0, 2); if (PP.hit('Digit4')) start(1, 1);
    return;
  }
  if (state === 'over') { if (PP.ptr.hit || PP.hit('Space', 'Enter')) state = 'menu'; return; }
  clock -= dt; if (clock <= 0) { clock = 0; return end(); }
  if (lockT <= 0) { flipT -= dt; if (flipT <= 0) flip(); }
  if (mode === 0) {
    if (PP.hit('Space', 'KeyA', 'KeyS', 'Enter', 'KeyL') || PP.ptr.hit) snap(0);
    if (cpuT > 0) { cpuT -= dt; if (cpuT <= 0) { if (match() || Math.random() < .5) snap(1); } }
  } else {
    if (PP.hit('KeyA', 'KeyS', 'Space')) snap(0); if (PP.hit('KeyL', 'KeyK', 'Enter')) snap(1);
    for (const pt of PP.taps) snap(pt.x < W / 2 ? 0 : 1);
  }
}
function pad(p) { const x = p ? 222 : 10, on = flashT > 0 && lastWin === p, d = on ? 3 : 0, f = on ? LITE[p] : ['#3f8af0', '#f0584a'][p]; if (on) ART.glow(x + 44, 160, 60, LITE[p], .8); PP.rect(x, 131, 88, 62, K); PP.rect(x + 1, 132, 86, 60, ART.mix(f, '#201050', .45)); PP.rect(x + 1, 131 + d, 86, 55, K); PP.rect(x + 2, 132 + d, 84, 53, f); PP.rect(x + 2, 132 + d, 84, 5, ART.mix(f, '#ffffff', .5)); for (let k = 0; k < 4; k++) tri(g, [[x + 6 + k * 22, 185 + d], [x + 14 + k * 22, 185 + d], [x + 26 + k * 22 > x + 86 ? x + 86 : x + 26 + k * 22, 137 + d], [x + 18 + k * 22, 137 + d]], 'rgba(255,255,255,.07)'); PP.text('SNAP!', x + 44, 146 + d, { a: 'c', s: 2.5, c: '#fff', sh: K }); PP.text(mode === 0 ? (p ? 'CPU ' + LEVELS[lvl].n : 'TAP OR SPACE') : p ? 'TAP HERE OR L' : 'TAP HERE OR A', x + 44, 171 + d, { a: 'c', c: '#fff', sh: K }); }
function draw() {
  ART.pace(); still('sdt', c => { Q(c, 0, 0, 960, 600, '#5a3ab8'); for (let k = 0; k < 24; k++) { const a = k * .2618, b = a + .1309; tri(c, [[480, 290], [480 + Math.cos(a) * 900, 290 + Math.sin(a) * 900], [480 + Math.cos(b) * 900, 290 + Math.sin(b) * 900]], '#6a48cc'); } el(c, 480, 290, 230, 170, 'rgba(255,255,255,.08)'); for (let k = 0; k < 60; k++) { const x = (k * 167) % 950, y = (k * 101) % 590; tri(c, [[x, y - 8], [x + 6, y], [x, y + 8], [x - 6, y]], 'rgba(255,255,255,.1)'); } Q(c, 0, 0, 960, 9, K); Q(c, 0, 0, 960, 6, '#ffb84a'); Q(c, 0, 591, 960, 9, K); Q(c, 0, 594, 960, 6, '#ffb84a'); });
  if (state === 'menu') {
    ART.title(['SNAP DASH'], 14, ['#ffd23f'], PP.time, 3.6);
    PP.text('HIT SNAP WHEN TWO CARDS MATCH OR MAKE A SANDWICH', W / 2, 52, { a: 'c', c: '#fff', sh: K });
    for (let l = 0; l < 3; l++) { if (PP.button('VS CPU - ' + LEVELS[l].n, 96, 72 + l * 22, 128, 18)) {} PP.text(stats.cpuWins[l] ? 'WON ' + stats.cpuWins[l] : '', 232, 78 + l * 22, { c: '#9fe0b0' }); }
    PP.button('2 PLAYERS', 96, 142, 128, 18);
    PP.text('2 PLAYERS: LEFT SIDE OR A  -  RIGHT SIDE OR L', W / 2, 172, { a: 'c', c: '#e0d8ff' });
    const t = PP.time; [3, 7, 7].forEach((r, i) => C.draw({ up: true, s: i % 4, r: i === 1 ? 9 : 7 }, 18 + i * 8 + Math.sin(t + i) * 2, 70 + i * 6));
    [5, 5].forEach((r, i) => C.draw({ up: true, s: 1 + i * 2, r: 5 }, 262 + i * 10, 76 + i * 6 + Math.cos(t + i) * 2));
    PP.text('SANDWICH', 34, 122, { a: 'c', c: '#ffd23f' }); PP.text('SNAP', 284, 122, { a: 'c', c: '#ffd23f' });
    return;
  }
  /* piles */
  for (let p = 0; p < 2; p++) {
    const n = piles[p].length, x = pileX(p);
    for (let i = Math.min(4, n - 1); i >= 0; i--) C.draw({ up: false }, x - i, 80 - i, { shadow: i === 0 });
    if (!n) C.slot(x, 80);
    PP.text(NAME(p), x + 14, 58, { a: 'c', c: LITE[p], sh: K }); PP.text(n + ' CARDS', x + 14, 68, { a: 'c', c: '#fff' });
    if (state === 'play' && turn === p && lockT <= 0) { { const y9 = 121 + Math.sin(PP.time * 8) * 1.4; tri(g, [[x + 7, y9 + 6], [x + 14, y9 - 2], [x + 21, y9 + 6]], K); tri(g, [[x + 9.4, y9 + 4.8], [x + 14, y9 - .4], [x + 18.6, y9 + 4.8]], '#ffd23f'); } }
    pad(p);
  }
  /* flying cards from piles */
  for (const c of all) if (!c.up && (Math.abs(c.x - c.tx) > 1 || Math.abs(c.y - c.ty) > 1)) C.draw(c, c.x, c.y);
  /* center */
  g.fillStyle = 'rgba(30,14,90,.4)'; g.beginPath(); g.ellipse(160, 98, 46, 34, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,210,63,.8)'; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.lineDashOffset = -PP.time * 10; g.beginPath(); g.ellipse(160, 98, 46, 34, 0, 0, 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
  center.slice(-6).forEach(c => { g.save(); g.translate(c.x + 14, c.y + 19); g.rotate(c.rot || 0); C.draw(c, -14, -19, { hi: match() && (c === center[center.length - 1]) && false }); g.restore(); });
  /* clock */
  PP.text(PP.fmtTime(clock), W / 2, 6, { a: 'c', s: 2, c: clock < 10 ? '#ff8f8f' : '#fff', sh: K });
  PP.text('MOST CARDS WHEN TIME RUNS OUT WINS', W / 2, 26, { a: 'c', c: '#e0d8ff' });
  if (flashT > 0) PP.text(flash, W / 2, 140, { a: 'c', c: flash.startsWith('FALSE') ? '#ff8f8f' : '#ffd23f', sh: K });
  PP.drawParts();
  if (state === 'over') {
    C.drawParty(1 / 60);
    const a = piles[0].length, b = piles[1].length; ART.panel(50, 48, 220, 88, '#24285c'); PP.rect(51, 49, 218, 26, a >= b || mode === 1 ? '#8ae06a' : '#ffb0a0');
    const title = a === b ? 'A DRAW!' : mode === 0 ? (a > b ? 'YOU WIN!' : 'CPU WINS') : (a > b ? 'PLAYER 1 WINS!' : 'PLAYER 2 WINS!');
    PP.text(title, W / 2, 54, { a: 'c', s: 2, c: K }); PP.text(NAME(0) + ' ' + a + '   ' + NAME(1) + ' ' + b, W / 2, 88, { a: 'c', c: '#fff' });
    PP.text('TAP FOR THE MENU', W / 2, 114, { a: 'c', c: '#9fe0b0' });
  }
}
PP.loop(update, draw);

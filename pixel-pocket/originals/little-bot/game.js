/* Little Bot - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#1e2438'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
const lbBg = () => still('lbbg', c => { ART.sky(c, 0, 0, 960, 540, '#2c3c9a', '#5a3a9c', 14); const r = ART.rnd(8); for (let k = 0; k < 26; k++) { let x = Math.floor(r() * 32) * 30, y = Math.floor(r() * 18) * 30; el(c, x, y, 6, 6, 'rgba(140,190,255,.35)'); for (let q = 0; q < 3; q++) { const n = 30 * (1 + Math.floor(r() * 4)), h = (q + k) % 2, X = x + (h ? n : 0), Y = y + (h ? 0 : n); line(c, x, y, X, Y, 'rgba(140,190,255,.18)', 4); x = X; y = Y; } el(c, x, y, 6, 6, 'rgba(255,210,120,.4)'); } });
const LT = { floor: c => { Q(c, 0, 0, 78, 78, '#5a6aa8'); Q(c, 2, 2, 74, 74, '#a8bcec'); Q(c, 2, 2, 74, 5, '#dce8ff'); Q(c, 2, 2, 5, 74, '#dce8ff'); Q(c, 2, 71, 74, 5, '#8098d0'); [[13, 13], [65, 13], [13, 65], [65, 65]].forEach(([x, y]) => { el(c, x, y, 4, 4, '#6a80bc'); el(c, x - 1, y - 1, 2, 2, '#ffffff'); }); }, floor2: c => { LT.floor(c); c.globalAlpha = .28; Q(c, 0, 0, 78, 78, '#5a78c8'); }, crate: c => { Q(c, 0, 0, 78, 78, K); Q(c, 3, 3, 72, 72, '#d08a4c'); Q(c, 3, 3, 72, 12, '#ffc88a'); Q(c, 3, 63, 72, 12, '#a4602c'); Q(c, 3, 3, 12, 72, '#e8a868'); Q(c, 63, 3, 12, 72, '#b8743c'); line(c, 16, 16, 62, 62, K, 12); line(c, 16, 16, 62, 62, '#ffc88a', 8); Q(c, 15, 15, 48, 2, K); Q(c, 15, 61, 48, 2, K); Q(c, 15, 15, 2, 48, K); Q(c, 61, 15, 2, 48, K); [[8, 8], [70, 8], [8, 70], [70, 70]].forEach(([x, y]) => el(c, x, y, 3, 3, '#6a3a20')); }, water: c => { Q(c, 0, 0, 78, 78, '#2f7ae8'); [[10, 14], [44, 30], [18, 50], [50, 66]].forEach(([x, y]) => { Q(c, x, y, 20, 3, '#8ad4ff'); Q(c, x + 5, y + 5, 12, 2, '#5aa8ff'); }); }, goal: c => { LT.floor(c); el(c, 39, 39, 34, 34, K); el(c, 39, 39, 31, 31, '#3ac86a'); el(c, 39, 39, 24, 24, '#b8ffb0'); el(c, 39, 39, 18, 18, '#3ac86a'); tri(c, [[44, 20], [26, 43], [38, 43], [33, 60], [53, 35], [41, 35]], K); tri(c, [[42, 25], [30, 41], [41, 41], [37, 54], [49, 37], [38, 37]], '#ffe95a'); }, goal0: c => { LT.floor(c); el(c, 39, 39, 34, 34, K); el(c, 39, 39, 31, 31, '#7a80a4'); el(c, 39, 39, 24, 24, '#a8b0d0'); Q(c, 27, 36, 24, 20, K); el(c, 39, 35, 10, 11, K); el(c, 39, 35, 6, 7, '#a8b0d0'); Q(c, 29, 38, 20, 16, '#ffd23f'); Q(c, 37, 43, 4, 7, K); } };
const lbT = (k, px, py, o) => ART.put(art('lb' + k, 78, 78, LT[k]), px + T / 2, py + T / 2, T / 78 + .004, o);
const batA = art('lbbat', 36, 60, c => { Q(c, 11, 0, 14, 10, K); Q(c, 13, 2, 10, 7, '#d8e0f4'); Q(c, 3, 7, 30, 50, K); Q(c, 6, 10, 24, 44, '#3ac86a'); Q(c, 6, 10, 24, 10, '#ffd23f'); Q(c, 6, 10, 7, 44, 'rgba(255,255,255,.4)'); tri(c, [[21, 22], [10, 38], [17, 38], [14, 50], [26, 34], [19, 34]], '#ffffff'); });
const btA = l => art('lbbot' + l, 72, 84, c => { Q(c, 34, 8, 5, 14, K); el(c, 36, 7, 7, 7, K); el(c, 36, 7, 5, 5, l ? '#ff5a5a' : '#ffb02a'); el(c, 34, 5, 2, 2, '#fff'); for (const x of [10, 48]) { Q(c, x, 62, 15, 18, K); Q(c, x + 2, 64, 11, 13, '#5a6490'); for (let k = 0; k < 3; k++) Q(c, x + 2, 66 + k * 5, 11, 2, K); } el(c, 7, 48, 7, 10, K); el(c, 7, 48, 4, 7, '#ffb02a'); el(c, 65, 48, 7, 10, K); el(c, 65, 48, 4, 7, '#ffb02a'); Q(c, 10, 22, 52, 46, K); Q(c, 7, 26, 58, 38, K); Q(c, 13, 25, 46, 40, '#e8f0ff'); Q(c, 10, 29, 52, 32, '#e8f0ff'); Q(c, 13, 25, 46, 5, '#ffffff'); Q(c, 10, 55, 52, 6, '#b0c0e8'); Q(c, 15, 31, 42, 23, K); Q(c, 17, 33, 38, 19, '#24407a'); Q(c, 17, 33, 38, 4, '#3a62b0'); Q(c, 26, 58, 20, 4, '#ff8a7a'); });
const chA = k => art('lbc' + k, 48, 48, c => { const f = { F: '#3fa0ff', L: '#b07aff', R: '#ff7ab0', 1: '#ffb02a' }[k]; Q(c, 2, 0, 44, 48, K); Q(c, 0, 2, 48, 44, K); Q(c, 3, 3, 42, 42, f); Q(c, 3, 3, 42, 6, ART.mix(f, '#ffffff', .5)); Q(c, 3, 40, 42, 5, ART.mix(f, '#201050', .3)); if (k === 'F') { tri(c, [[24, 6], [41, 26], [7, 26]], K); Q(c, 17, 22, 14, 20, K); tri(c, [[24, 11], [35, 23], [13, 23]], '#fff'); Q(c, 20, 22, 8, 17, '#fff'); } else if (k !== '1') { const m = x => k === 'L' ? x : 48 - x; for (const [q, w] of [[K, 12], ['#ffffff', 6]]) { line(c, m(35), 38, m(35), 20, q, w); line(c, m(35), 20, m(22), 20, q, w); } tri(c, [[m(5), 20], [m(24), 5], [m(24), 35]], K); tri(c, [[m(10), 20], [m(21), 11], [m(21), 29]], '#ffffff'); } });
let S = PP.load('little-bot', { open: 1, stars: {} });
const save = () => PP.save('little-bot', S);
const LV = [
  { n: 'FIRST STEPS', m: 6, p: 0, map: ['>..G'], sol: 'FFF|' },
  { n: 'TURN AROUND', m: 8, p: 0, map: ['>..#', '#..#', '##.G'], sol: 'FFRFFLF|' },
  { n: 'BATTERY', m: 10, p: 0, map: ['>.B.', '###.', 'G...'], sol: 'FFFRFFRFFF|' },
  { n: 'WATER WAYS', m: 16, p: 0, map: ['>.~~~~', '~.~...', '~...~.', '~~~~~G'], sol: 'FRFFLFFLFRFFRFF|' },
  { n: 'REPEAT IT', m: 4, p: 4, map: ['>........G'], sol: '11F|FFFF' },
  { n: 'STAIRS', m: 5, p: 4, map: ['>.####', '#..###', '##..##', '###..#', '####.G'], sol: '1111F|FRFL' },
  { n: 'THE RING', m: 6, p: 4, map: ['>.B.', 'G##.', 'B##B', '..B.'], sol: '111FF|FFFR' },
  { n: 'FOREVER', m: 2, p: 2, map: ['>.B.B.B.G'], sol: '1|F1' },
  { n: 'BIG STAIRS', m: 2, p: 5, map: ['>B####', '#.B###', '##.B##', '###.B#', '####.G'], sol: '1|FRFL1' },
  { n: 'GO ROUND', m: 2, p: 5, map: ['>G.B', 'B##.', '.##.', '.B..'], sol: '1|FFFR1' },
  { n: 'THE SNAKE', m: 6, p: 7, map: ['>..B....', '#######.', 'G.B.....'], sol: '1RFFR1|FFFFFFF' },
  { n: 'THE CIRCUIT', m: 9, p: 4, map: ['>.##', '#.B#', '##..', '###.', 'G..B'], sol: '111RFRFFF|FRFL' },
];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
let state = 'menu', L = 0, lv, map, cols, rows, T, GX, GY, bot, bats, prog, sel, run, stack, tick, steps, anim, fail, won, endT, fast = 0, msgT, BOT = null, trail = [];
function load(i) {
  L = i; lv = LV[i]; map = lv.map.map(r => r.split('')); rows = map.length; cols = Math.max(...lv.map.map(r => r.length));
  T = Math.min(26, Math.floor(178 / cols), Math.floor(150 / rows)); GX = 6 + Math.floor((182 - cols * T) / 2); GY = 16 + Math.floor((160 - rows * T) / 2);
  prog = { M: [], P: [] }; sel = 'M'; reset(); state = 'play'; msgT = 3; PP.sfx('click');
}
function reset() {
  bats = []; bot = null;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const c = map[y][x] || '#'; if ('>v<^'.includes(c)) bot = { x, y, d: '>v<^'.indexOf(c), px: x, py: y, pd: '>v<^'.indexOf(c) }; if (c === 'B') bats.push({ x, y, got: 0 }); }
  run = 0; stack = []; tick = 0; steps = 0; anim = 1; fail = ''; won = 0; endT = 0; trail = [];
}
function tile(x, y) { if (x < 0 || y < 0 || y >= rows || x >= cols) return 'X'; const c = map[y][x] || '#'; return '>v<^'.includes(c) ? '.' : c; }
function used() { return prog.M.length + prog.P.length; }
function go() { if (!prog.M.length) { PP.sfx('tick'); return; } reset(); run = 1; stack = [{ p: 'M', i: 0 }]; tick = .2; PP.sfx('power'); }
function stepExec() {
  // find next command
  let cmd = null, guard = 0;
  while (stack.length && guard++ < 50) { const f = stack[stack.length - 1], list = prog[f.p]; if (f.i >= list.length) { stack.pop(); continue; } cmd = list[f.i]; f.active = f.i; f.i++; break; }
  if (!cmd) { end('OUT OF COMMANDS'); return; }
  steps++; if (steps > 200) { end('STUCK IN A LOOP'); return; }
  bot.px = bot.x; bot.py = bot.y; bot.pd = bot.d; anim = 0;
  if (cmd === '1') { if (stack.length > 60) { end('STUCK IN A LOOP'); return; } stack.push({ p: 'P', i: 0 }); anim = 1; tick = .05; return; }
  if (cmd === 'L') { bot.d = (bot.d + 3) % 4; PP.sfx('tick'); }
  if (cmd === 'R') { bot.d = (bot.d + 1) % 4; PP.sfx('tick'); }
  if (cmd === 'F') {
    const nx = bot.x + DIRS[bot.d][0], ny = bot.y + DIRS[bot.d][1], t = tile(nx, ny);
    if (t === '#' || t === 'X' && false) { bot.bump = 1; PP.sfx('hit'); PP.shake(3); end('BUMPED A CRATE'); return; }
    bot.x = nx; bot.y = ny; PP.sfx('click'); trail.push({ x: bot.px, y: bot.py });
    if (t === 'X') { end('FELL OFF THE EDGE'); return; }
    if (t === '~') { end('SPLASH! ROBOTS HATE WATER'); return; }
    for (const b of bats) if (!b.got && b.x === nx && b.y === ny) { b.got = 1; PP.sfx('coin'); PP.burst(GX + nx * T + T / 2, GY + ny * T + T / 2, 8, ['#7aff8a', '#ffd23f', '#fff'], 40, .5, 0); }
    if (t === 'G' && bats.every(b => b.got)) { win(); return; }
  }
  tick = fast ? .14 : .38;
}
function end(m) { fail = m; run = 0; PP.sfx('lose'); }
function win() {
  won = 1; run = 0; const par = lv.sol.replace('|', '').length, u = used(), st = u <= par ? 3 : u <= par + 3 ? 2 : 1;
  S.stars[L] = Math.max(S.stars[L] || 0, st); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); PP.sfx('win');
  PP.burst(GX + bot.x * T + T / 2, GY + bot.y * T + T / 2, 20, ['#7aff8a', '#5ab0ff', '#ffd23f', '#fff'], 60, .9, 20);
}
PP.loop(update, render);
const MUS_G = PP.genSong('little-bot', true);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  if (msgT > 0) msgT -= dt;
  anim = Math.min(1, anim + dt / (fast ? .12 : .3));
  if (won || fail) endT += dt;
  if (run) { tick -= dt; if (tick <= 0) stepExec(); }
  if (BOT) BOT();
}
// ---------- render ----------
function render() {
  if (state === 'menu') return menu();
  ART.pace(); lbBg();
  // board
  ART.panel(GX - 4, GY - 4, cols * T + 8, rows * T + 8, '#24285c');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = tile(x, y), px = GX + x * T, py = GY + y * T;
    if (t === '#') { lbT('crate', px, py); continue; } if (t === '~') { lbT('water', px, py); PP.rect(px + T * .3 + Math.sin(PP.time * 2 + x + y) * 3, py + T * .45, 5, 1, '#d8f6ff'); continue; }
    lbT(t === 'G' ? (bats.every(b => b.got) ? 'goal' : 'goal0') : (x + y) % 2 ? 'floor2' : 'floor', px, py); if (t === 'G' && bats.every(b => b.got)) ART.glow(px + T / 2, py + T / 2, T * .9, '#8aff9a', .45 + Math.sin(PP.time * 5) * .2); }
  for (const p of trail) { ART.puff(GX + p.x * T + T / 2, GY + p.y * T + T / 2, 2, '#3f5ab0'); ART.puff(GX + p.x * T + T / 2, GY + p.y * T + T / 2, 1.2, '#ffffff'); }
  for (const b of bats) if (!b.got) { const px = GX + b.x * T + T / 2, py = GY + b.y * T + T / 2 + Math.sin(PP.time * 3 + b.x) * 1.5; ART.shade(px, GY + b.y * T + T * .85, 5, 1.6, .3); ART.glow(px, py, 13, '#fff08a', .5); ART.put(batA, px, py, .3 * T / 26); }
  drawBot();
  PP.drawParts();
  panel();
  // hud
  ART.hud(12);
  PP.text((L + 1) + '. ' + lv.n, 4, 3, { c: '#ffd23f' });
  PP.text('BEST ' + lv.sol.replace('|', '').length + ' CMDS', 190, 3, { c: '#a8b8e0' });
  if (PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) state = 'menu';
  if (fail && endT > .4) { ART.panel(GX + cols * T / 2 - 92, 68, 184, 50, '#24285c'); PP.rect(GX + cols * T / 2 - 91, 69, 182, 21, '#ffb0a0'); PP.text('OOPS!', GX + cols * T / 2, 73, { a: 'c', s: 2, c: K }); PP.text(fail, GX + cols * T / 2, 94, { a: 'c', c: '#fff' }); PP.text('EDIT YOUR PROGRAM AND RUN AGAIN', GX + cols * T / 2, 104, { a: 'c', c: '#a8b8e0' }); }
  if (won && endT > .7) endPanel();
  if (msgT > 0 && L < 2 && !run && !won) { const t = L === 0 ? 'TAP F TO ADD MOVES, THEN RUN' : 'L AND R TURN THE ROBOT'; ART.panel(GX + cols * T / 2 - 88, H - 20, 176, 16, '#24285c', '#ffd23f'); PP.text(t, GX + cols * T / 2, H - 14, { a: 'c', c: '#fff' }); }
  if (L === 4 && !run && !won && !fail && msgT > 0) { ART.panel(6, H - 27, 182, 24, '#24285c', '#ffd23f'); PP.text('PUT MOVES IN P1, THEN USE THE', 96, H - 23, { a: 'c', c: '#fff' }); PP.text('1 COMMAND TO RUN ALL OF P1', 96, H - 14, { a: 'c', c: '#fff' }); }
  if (L === 7 && !run && !won && !fail && msgT > 0) { ART.panel(6, H - 27, 182, 24, '#24285c', '#ffd23f'); PP.text('P1 CAN USE 1 TOO, SO IT', 96, H - 23, { a: 'c', c: '#fff' }); PP.text('REPEATS UNTIL YOU ARRIVE!', 96, H - 14, { a: 'c', c: '#fff' }); }
}
function drawBot() {
  const e = anim < 1 ? (1 - Math.cos(anim * Math.PI)) / 2 : 1;
  let x = bot.px + (bot.x - bot.px) * e, y = bot.py + (bot.y - bot.py) * e;
  let a0 = bot.pd * Math.PI / 2, a1 = bot.d * Math.PI / 2; if (a1 - a0 > Math.PI) a0 += Math.PI * 2; if (a0 - a1 > Math.PI) a1 += Math.PI * 2;
  const ang = a0 + (a1 - a0) * e;
  if (fail.startsWith('SPLASH') || fail.startsWith('FELL')) { const s = Math.max(0, 1 - endT * 1.5); if (s <= 0) return; g.save(); g.translate(GX + x * T + T / 2, GY + y * T + T / 2); g.scale(s, s); g.rotate(endT * 6); x = 0; y = 0; }
  else { g.save(); g.translate(GX + x * T + T / 2, GY + y * T + T / 2); }
  if (bot.bump && fail) g.translate(DIRS[bot.d][0] * Math.sin(endT * 30) * 2 * Math.max(0, 1 - endT * 2), 0);
  const sc = T / 22; g.scale(sc, sc);
  g.save(); g.rotate(ang); tri(g, [[9.4, -5.4], [15, 0], [9.4, 5.4]], K); tri(g, [[10.4, -3.4], [13.6, 0], [10.4, 3.4]], '#ffd23f'); g.restore();
  ART.shade(0, 8.6, 8, 2, .3); ART.put(btA(run && Math.sin(PP.time * 12) > 0 ? 1 : 0), 0, -3.4 - (anim < 1 ? Math.abs(Math.sin(anim * Math.PI * 2)) * 1.4 : 0), .29); const ex = Math.cos(ang) * 2, ey = Math.sin(ang) * 1, bl = Math.sin(PP.time * 3) > .95; for (const q of [-1, 1]) { if (fail) { PP.rect(q * 3 - 1.2 + ex, -3 + ey, 2.4, .9, '#ff8a7a'); } else PP.rect(q * 3 - 1.1 + ex, (bl ? -2.8 : -4) + ey, 2.2, bl ? .8 : 3, '#8af8ff'); }
  g.restore();
}
function panel() {
  const X = 192;
  ART.panel(X, 14, 125, 162, '#24285c');
  const showP = lv.p > 0;
  // MAIN
  const slot = 14, perRow = 8;
  const drawProg = (key, label, max, y0) => {
    const on = sel === key;
    if (PP.button(label, X + 4, y0, 30, 11, { fill: on ? '#8ad4ff' : '#8ad4ff' })) { sel = key; PP.sfx('click'); }
    PP.text(prog[key].length + '/' + max, X + 120, y0 + 2, { a: 'r', c: prog[key].length >= max ? '#ff8a7a' : '#8a98c0' });
    const rowsN = Math.ceil(max / perRow);
    for (let i = 0; i < max; i++) {
      const sx = X + 4 + (i % perRow) * (slot + 1), sy = y0 + 13 + Math.floor(i / perRow) * (slot + 1), c = prog[key][i];
      const act = run && stack.some(f => f.p === key && f.active === i && f === stack[stack.length - 1]);
      PP.rect(sx, sy, slot, slot, act ? '#ffe95a' : K); if (!act) PP.rect(sx + 1, sy + 1, slot - 2, slot - 2, on ? '#5a68b0' : '#3c4480');
      if (c) { if (PP.inRect(PP.ptr, sx, sy, slot, slot) && PP.ptr.hit && !run) { prog[key].splice(i, 1); PP.sfx('pop'); reset(); } else cmdIcon(c, sx + 1, sy + 1, slot - 2, act); }
    }
    return y0 + 13 + rowsN * (slot + 1);
  };
  let y = drawProg('M', 'MAIN', lv.m, 18);
  if (showP) y = drawProg('P', 'P1', lv.p, y + 3);
  // palette
  const cmds = ['F', 'L', 'R'].concat(showP ? ['1'] : []);
  const py = 120;
  PP.text('COMMANDS', X + 63, py - 9, { a: 'c', c: '#8a98c0' });
  cmds.forEach((c, i) => { const bx = X + 6 + i * 29, can = !run && prog[sel].length < (sel === 'M' ? lv.m : lv.p);
    if (PP.button('', bx, py, 26, 22, { fill: can ? '#8ad4ff' : '#8ad4ff', disabled: !can }) && can) { prog[sel].push(c); PP.sfx('tick'); reset(); }
    cmdIcon(c, bx + 5, py + 3, 16, 0); });
  if (!run) { if (PP.button('RUN', X + 6, 148, 56, 24, { fill: '#8ae06a' })) go(); }
  else if (PP.button('STOP', X + 6, 148, 56, 24, { fill: '#ff9a7a' })) { reset(); }
  if (PP.button(fast ? 'FAST' : 'SLOW', X + 66, 148, 26, 11, { fill: '#8ad4ff' })) fast = !fast;
  if (PP.button('CLR', X + 66, 161, 26, 11, { fill: '#ff9a7a' }) && !run) { prog[sel] = []; reset(); PP.sfx('pop'); }
  if (PP.button('?', X + 96, 148, 24, 24, { fill: '#c8a4ff' }) && !run) msgT = 4;
}
function cmdIcon(c, x, y, s, act) {
  ART.put(chA(c), x + s / 2, y + s / 2, s / 48 * (act ? .8 : 1)); if (c === '1') PP.text('P1', x + s / 2 + .5, y + s / 2 - 3, { a: 'c', c: K });
}
function endPanel() {
  const par = lv.sol.replace('|', '').length, u = used(), st = u <= par ? 3 : u <= par + 3 ? 2 : 1, cx = GX + cols * T / 2;
  ART.panel(cx - 84, 44, 168, 95, '#24285c'); PP.rect(cx - 83, 45, 166, 20, '#8ae06a');
  PP.text('CHARGED UP!', cx, 48, { a: 'c', s: 2, c: K });
  for (let i = 0; i < 3; i++) ART.star(cx - 20 + i * 20, 70 + 6.8, i < st, 0.88);
  PP.text('YOU USED ' + u + ' COMMANDS', cx, 88, { a: 'c', c: '#fff' }); PP.text(st < 3 ? 'CAN YOU DO IT IN ' + par + '?' : 'PERFECT PROGRAM!', cx, 97, { a: 'c', c: st < 3 ? '#a8b8e0' : '#ffd23f' });
  const nx = L + 1 < LV.length;
  if (nx && PP.button('NEXT', cx - 76, 108, 74, 14, { fill: '#8ae06a' })) load(L + 1);
  if (PP.button('IMPROVE', nx ? cx + 2 : cx - 76, 108, nx ? 74 : 152, 14, { fill: '#c8a4ff' })) reset();
  if (PP.button('LEVELS', cx - 40, 124, 80, 11, { fill: '#8ad4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); lbBg(); ART.title(['LITTLE BOT'], 5, ['#8af0ff'], PP.time, 3); for (const s of [-1, 1]) { ART.put(btA(Math.floor(PP.time * 2) % 2), 160 + s * 128, 20 + Math.sin(PP.time * 4 + s) * 1.5, .4); for (const q of [-1, 1]) PP.rect(160 + s * 128 + q * 4 - 1, 19 + Math.sin(PP.time * 4 + s) * 1.5, 3, 4, '#8af8ff'); }
  PP.text('PROGRAM THE ROBOT TO THE CHARGING PAD', 160, 30, { a: 'c', c: '#a8b8e0' });
  for (let i = 0; i < LV.length; i++) { const c = i % 4, r = Math.floor(i / 4), x = 12 + c * 76, y = 42 + r * 42, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 70, 38, { fill: op ? '#a8c8ff' : '#8ad4ff', disabled: !op }) && op) load(i);
    if (op) { PP.text(String(i + 1), x + 35, y + 3, { a: 'c', s: 1.5, c: K }); PP.text(LV[i].n.length > 11 ? LV[i].n.slice(0, 11) : LV[i].n, x + 35, y + 17, { a: 'c', c: K }); for (let j = 0; j < 3; j++) ART.star(x + 25 + j * 10, y + 27 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 35, y + 15, { a: 'c', c: '#4a5470' }); }
}

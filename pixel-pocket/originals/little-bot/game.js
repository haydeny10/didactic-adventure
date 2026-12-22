/* Little Bot - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#1e2438');
const g = PP.x, K = '#000';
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
  g.fillStyle = '#1e2438'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 16) PP.rect(x, 12, 1, H, '#232a40');
  for (let y = 12; y < H; y += 16) PP.rect(0, y, W, 1, '#232a40');
  // board
  PP.box(GX - 4, GY - 4, cols * T + 8, rows * T + 8, '#141828', '#3a4468');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const t = tile(x, y), px = GX + x * T, py = GY + y * T;
    if (t === '#') { PP.rect(px, py, T, T, '#8a5a32'); PP.rect(px + 1, py + 1, T - 2, T - 2, '#b07a44'); PP.rect(px + 2, py + 2, T - 4, 2, '#c8945a'); g.strokeStyle = '#8a5a32'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px + 3, py + 3); g.lineTo(px + T - 3, py + T - 3); g.moveTo(px + T - 3, py + 3); g.lineTo(px + 3, py + T - 3); g.stroke(); continue; }
    if (t === '~') { PP.rect(px, py, T, T, '#2a5ab8'); for (let k = 0; k < 2; k++) { const wx = px + ((PP.time * 8 + k * T / 2 + y * 5) % T); PP.rect(wx - 2, py + 5 + k * T / 2, 4, 1, '#8ac8ff'); } continue; }
    PP.rect(px, py, T, T, (x + y) % 2 ? '#4a5470' : '#525d7a'); PP.rect(px, py, T, 1, '#6a7698'); PP.rect(px, py, 1, T, '#6a7698');
    PP.rect(px + 2, py + 2, 1, 1, '#3a4258'); PP.rect(px + T - 3, py + T - 3, 1, 1, '#3a4258');
    if (t === 'G') { const on = bats.every(b => b.got); PP.rect(px + 3, py + 3, T - 6, T - 6, on ? '#3a8a4a' : '#3a3a4a'); PP.rect(px + 5, py + 5, T - 10, T - 10, on ? (Math.sin(PP.time * 6) > 0 ? '#7aff8a' : '#5ad86a') : '#5a5a6a'); PP.text('GO', px + T / 2, py + T / 2 - 3, { a: 'c', c: on ? '#1a4a2a' : '#3a3a4a' }); }
  }
  for (const p of trail) PP.rect(GX + p.x * T + T / 2 - 1, GY + p.y * T + T / 2 - 1, 2, 2, '#7a88b0');
  for (const b of bats) if (!b.got) { const px = GX + b.x * T + T / 2, py = GY + b.y * T + T / 2 + Math.sin(PP.time * 3 + b.x) * 1.5; PP.rect(px - 4, py - 6, 8, 12, '#2a2a2a'); PP.rect(px - 3, py - 5, 6, 10, '#7aff8a'); PP.rect(px - 3, py - 5, 6, 4, '#c8ffc8'); PP.rect(px - 2, py - 8, 4, 2, '#888'); PP.rect(px - 1, py - 2, 2, 4, '#1a5a2a'); }
  drawBot();
  PP.drawParts();
  panel();
  // hud
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.45)');
  PP.text((L + 1) + '. ' + lv.n, 4, 3, { c: '#ffd23f' });
  PP.text('BEST ' + lv.sol.replace('|', '').length + ' CMDS', 190, 3, { c: '#a8b8e0' });
  if (PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) state = 'menu';
  if (fail && endT > .4) { PP.box(GX + cols * T / 2 - 80, 70, 160, 46, 'rgba(30,10,20,.92)', '#ff6a5a'); PP.text('OOPS!', GX + cols * T / 2, 76, { a: 'c', s: 2, c: '#ff8a7a', sh: K }); PP.text(fail, GX + cols * T / 2, 94, { a: 'c', c: '#fff' }); PP.text('EDIT YOUR PROGRAM AND RUN AGAIN', GX + cols * T / 2, 104, { a: 'c', c: '#a8b8e0' }); }
  if (won && endT > .7) endPanel();
  if (msgT > 0 && L < 2 && !run && !won) { const t = L === 0 ? 'TAP F TO ADD MOVES, THEN RUN' : 'L AND R TURN THE ROBOT'; PP.box(GX + cols * T / 2 - 84, H - 18, 168, 14, 'rgba(0,0,0,.6)', '#ffd23f'); PP.text(t, GX + cols * T / 2, H - 14, { a: 'c', c: '#fff' }); }
  if (L === 4 && !run && !won && !fail && msgT > 0) { PP.box(8, H - 26, 176, 22, 'rgba(0,0,0,.7)', '#ffd23f'); PP.text('PUT MOVES IN P1, THEN USE THE', 96, H - 23, { a: 'c', c: '#fff' }); PP.text('1 COMMAND TO RUN ALL OF P1', 96, H - 14, { a: 'c', c: '#fff' }); }
  if (L === 7 && !run && !won && !fail && msgT > 0) { PP.box(8, H - 26, 176, 22, 'rgba(0,0,0,.7)', '#ffd23f'); PP.text('P1 CAN USE 1 TOO, SO IT', 96, H - 23, { a: 'c', c: '#fff' }); PP.text('REPEATS UNTIL YOU ARRIVE!', 96, H - 14, { a: 'c', c: '#fff' }); }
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
  // body (top-down-ish, front view facing direction indicator)
  PP.rect(-8, -7, 16, 14, '#2a2e3a'); PP.rect(-7, -6, 14, 12, '#c8d0e0'); PP.rect(-7, -6, 14, 3, '#e8eef8');
  PP.rect(-5, -3, 10, 5, '#2a3a5a'); const bl = Math.sin(PP.time * 3) > .95 ? 1 : 2; PP.rect(-4, -2, 3, bl, '#7ae8ff'); PP.rect(1, -2, 3, bl, '#7ae8ff');
  PP.rect(-1, -11, 2, 4, '#8a8a9a'); PP.rect(-2, -13, 4, 3, run ? (Math.sin(PP.time * 12) > 0 ? '#ff5a5a' : '#ffd23f') : '#ff8a5a');
  PP.rect(-9, 3, 3, 5, '#5a6278'); PP.rect(6, 3, 3, 5, '#5a6278');
  g.rotate(ang);
  // direction arrow ring
  PP.rect(9, -2, 3, 4, '#ffd23f'); PP.rect(12, -1, 1, 2, '#ffd23f');
  g.restore();
}
function panel() {
  const X = 192;
  PP.box(X, 14, 126, 164, '#141828', '#3a4468');
  const showP = lv.p > 0;
  // MAIN
  const slot = 14, perRow = 8;
  const drawProg = (key, label, max, y0) => {
    const on = sel === key;
    if (PP.button(label, X + 4, y0, 30, 11, { fill: on ? '#4a5ad8' : '#2a3050' })) { sel = key; PP.sfx('click'); }
    PP.text(prog[key].length + '/' + max, X + 120, y0 + 2, { a: 'r', c: prog[key].length >= max ? '#ff8a7a' : '#8a98c0' });
    const rowsN = Math.ceil(max / perRow);
    for (let i = 0; i < max; i++) {
      const sx = X + 4 + (i % perRow) * (slot + 1), sy = y0 + 13 + Math.floor(i / perRow) * (slot + 1), c = prog[key][i];
      const act = run && stack.some(f => f.p === key && f.active === i && f === stack[stack.length - 1]);
      PP.rect(sx, sy, slot, slot, act ? '#ffd23f' : on ? '#3a4470' : '#262c48');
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
    if (PP.button('', bx, py, 26, 22, { fill: can ? '#3a4a8a' : '#2a2e44', disabled: !can }) && can) { prog[sel].push(c); PP.sfx('tick'); reset(); }
    cmdIcon(c, bx + 5, py + 3, 16, 0); });
  if (!run) { if (PP.button('RUN', X + 6, 148, 56, 24, { fill: '#3a9a4a' })) go(); }
  else if (PP.button('STOP', X + 6, 148, 56, 24, { fill: '#a84a3a' })) { reset(); }
  if (PP.button(fast ? 'FAST' : 'SLOW', X + 66, 148, 26, 11, { fill: '#3a4060' })) fast = !fast;
  if (PP.button('CLR', X + 66, 161, 26, 11, { fill: '#6a3a3a' }) && !run) { prog[sel] = []; reset(); PP.sfx('pop'); }
  if (PP.button('?', X + 96, 148, 24, 24, { fill: '#5a3a7a' }) && !run) msgT = 4;
}
function cmdIcon(c, x, y, s, act) {
  const k = s / 12, col = act ? '#1a1a2a' : '#fff';
  g.save(); g.translate(x, y); g.scale(k, k);
  if (c === 'F') { PP.rect(5, 3, 2, 8, col); PP.rect(3, 4, 6, 2, col); PP.rect(4, 2, 4, 2, col); PP.rect(5, 1, 2, 1, col); }
  else if (c === 'L' || c === 'R') { g.strokeStyle = act ? '#1a1a2a' : '#7ae8ff'; g.lineWidth = 2; g.beginPath(); if (c === 'L') { g.arc(7, 8, 4, Math.PI * 1.9, Math.PI * 1.0, true); } else { g.arc(5, 8, 4, Math.PI * 1.1, Math.PI * 0.0); } g.stroke(); g.fillStyle = act ? '#1a1a2a' : '#7ae8ff'; g.beginPath(); if (c === 'L') { g.moveTo(1, 8); g.lineTo(5, 8); g.lineTo(3, 11); } else { g.moveTo(11, 8); g.lineTo(7, 8); g.lineTo(9, 11); } g.fill(); }
  else if (c === '1') { PP.rect(1, 1, 10, 10, act ? '#1a1a2a' : '#ffb02a'); PP.text('P1', 6, 3, { a: 'c', c: act ? '#ffd23f' : '#3a2a0a' }); }
  g.restore();
}
function endPanel() {
  const par = lv.sol.replace('|', '').length, u = used(), st = u <= par ? 3 : u <= par + 3 ? 2 : 1, cx = GX + cols * T / 2;
  PP.box(cx - 84, 46, 168, 92, '#1a2240', '#7aff8a');
  PP.text('CHARGED UP!', cx, 52, { a: 'c', s: 2, c: '#7aff8a', sh: K });
  for (let i = 0; i < 3; i++) PP.text('★', cx - 20 + i * 20, 70, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4468' });
  PP.text('YOU USED ' + u + ' COMMANDS', cx, 88, { a: 'c', c: '#fff' }); PP.text(st < 3 ? 'CAN YOU DO IT IN ' + par + '?' : 'PERFECT PROGRAM!', cx, 97, { a: 'c', c: st < 3 ? '#a8b8e0' : '#ffd23f' });
  const nx = L + 1 < LV.length;
  if (nx && PP.button('NEXT', cx - 76, 108, 74, 14, { fill: '#3a8a4a' })) load(L + 1);
  if (PP.button('IMPROVE', nx ? cx + 2 : cx - 76, 108, nx ? 74 : 152, 14, { fill: '#5a4a8a' })) reset();
  if (PP.button('LEVELS', cx - 40, 124, 80, 11, { fill: '#2a3a6a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#1e2438'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 16) PP.rect(x, 0, 1, H, '#232a40');
  for (let y = 0; y < H; y += 16) PP.rect(0, y, W, 1, '#232a40');
  PP.text('LITTLE BOT', 160, 6, { a: 'c', s: 3, c: '#7ae8ff', sh: '#1a3a5a' });
  PP.text('PROGRAM THE ROBOT TO THE CHARGING PAD', 160, 30, { a: 'c', c: '#a8b8e0' });
  for (let i = 0; i < LV.length; i++) { const c = i % 4, r = Math.floor(i / 4), x = 12 + c * 76, y = 42 + r * 42, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 70, 38, { fill: op ? '#2a3a6a' : '#22283a', disabled: !op }) && op) load(i);
    if (op) { PP.text(String(i + 1), x + 35, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.text(LV[i].n.length > 11 ? LV[i].n.slice(0, 11) : LV[i].n, x + 35, y + 17, { a: 'c', c: '#8a98c0' }); for (let j = 0; j < 3; j++) PP.text('★', x + 25 + j * 10, y + 27, { a: 'c', c: j < st ? '#ffd23f' : '#1a2238' }); }
    else PP.text('LOCKED', x + 35, y + 15, { a: 'c', c: '#4a5470' }); }
}

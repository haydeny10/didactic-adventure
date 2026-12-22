/* Bubble Hop - an original Pixel Pocket game */
const W = 320, H = 180, T = 16, OY = 2, COLS = 20, ROWS = 11, GRAV = 540, JUMP = 218, SPEED = 72;
PP.screen(W, H, '#8ad8f0');
const g = PP.x, K = '#000';
let S = PP.load('bubble-hop', { shells: [], done: [] });
const save = () => PP.save('bubble-hop', S);
// # rock  = plank (stand on top)  ^ spikes  ~ water  v air vent  S start  D door  * shell  c crab
const LV = [
  { n: 'FIRST BUBBLE', m: [
'####################',
'#..................#',
'#..................#',
'#..................#',
'#..............*.D.#',
'#.............######',
'#..................#',
'#........*.........#',
'#.....#####........#',
'#S.*...............#',
'####################'] },
  { n: 'BUBBLE STAIRS', m: [
'####################',
'#................*D#',
'#...............####',
'#..................#',
'#..................#',
'#..........*.......#',
'#.........===......#',
'#..................#',
'#..*...............#',
'#S.................#',
'####################'] },
  { n: 'CRAB BEACH', m: [
'####################',
'#..................#',
'#..................#',
'#.............*..D.#',
'#............######.#',
'#..................#',
'#.....*............#',
'#....====..........#',
'#..........c....*..#',
'#S.................#',
'####################'] },
  { n: 'SPIKY GAP', m: [
'####################',
'#..................#',
'#..................#',
'#.........*........#',
'#..................#',
'#..................#',
'#..*...........*.D.#',
'#####..........#####',
'#####..........#####',
'#S...^^^^^^^^^^....#',
'####################'] },
  { n: 'WARM VENTS', m: [
'####################',
'#.......*.......D..#',
'#.............####.#',
'#..................#',
'#..................#',
'#..................#',
'#.....======.......#',
'#..............*...#',
'#...*..............#',
'#S.....vv...........',
'####################'] },
  { n: 'TIDE POOL', m: [
'####################',
'#..................#',
'#..................#',
'#..*...........*..D#',
'#=====.......=======',
'#..................#',
'#.........*........#',
'#..................#',
'#S.................#',
'###~~~~~~~~~~~~~~###',
'####################'] },
  { n: 'CRAB CASTLE', m: [
'####################',
'#.................D#',
'#.......*.....######',
'#......====........#',
'#..................#',
'#...c........*.....#',
'#=======....=======#',
'#..................#',
'#.*.......c........#',
'#S.................#',
'####################'] },
  { n: 'THE CHIMNEY', m: [
'####################',
'#........D.........#',
'#......######......#',
'#......#....#......#',
'#......#.*..#......#',
'#......#....#.===..#',
'#......#....#....*.#',
'#..*...#....#......#',
'#......#....#......#',
'#S.......vv.#......#',
'####################'] },
  { n: 'SPIKE CEILING', m: [
'####################',
'#^^^^^^^^^^^^^^^^^^#',
'#..................#',
'#..................#',
'#......*......*....#',
'#..................#',
'#.....====..====...#',
'#..................#',
'#..*.....c.....c..D#',
'#S..............####',
'####################'] },
  { n: 'GRAND REEF', m: [
'####################',
'#D.....*...........#',
'####..........c....#',
'#....=============.#',
'#..................#',
'#..^^^.......*.....#',
'#.#####............#',
'#.............vv...#',
'#....*......######.#',
'#S.~~~#~~~.........#',
'####################'] },
];
// fix any short rows (pad with rock) so every map is 20 wide
for (const l of LV) l.m = l.m.map(r => (r + '####################').slice(0, COLS));
let up = new Set(), state = 'menu', li = 0, L, tiles, P, bubbles, crabs, shells, door, got, t, ended, endT, deaths, clock = 0, BOT = null, start, cool = 0, msgT = 0, coyote = 0;
function load(i) {
  li = i; L = LV[i]; tiles = L.m.map(r => r.split('')); bubbles = []; crabs = []; shells = []; got = 0; t = 0; ended = 0; endT = 0; deaths = 0;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const c = tiles[y][x], cx = x * T + 8, cy = OY + y * T + 8;
    if (c === 'S') { start = { x: cx, y: cy + 2 }; tiles[y][x] = '.'; } if (c === 'D') { door = { x: cx, y: cy }; tiles[y][x] = '.'; }
    if (c === '*') { shells.push({ x: cx, y: cy, got: 0 }); tiles[y][x] = '.'; } if (c === 'c') { crabs.push({ x: cx, y: cy + 2, vx: 22, dead: 0, bub: null }); tiles[y][x] = '.'; } }
  up = new Set(); for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (tiles[y][x] === 'v') for (let k = y; k >= 0 && tiles[k][x] !== '#' && tiles[k][x] !== '='; k--) up.add(x + ',' + k);
  spawn(); state = 'play'; msgT = 3; PP.parts.length = 0; PP.sfx('click');
}
function spawn() { P = { x: start.x, y: start.y, vx: 0, vy: 0, face: 1, ground: 0, ride: null, walk: 0, dead: 0 }; cool = 0; }
const tileAt = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor((y - OY) / T); if (tx < 0 || tx >= COLS) return '#'; if (ty < 0) return '.'; if (ty >= ROWS) return '#'; return tiles[ty][tx]; };
const solidT = c => c === '#';
const inUp = (x, y) => up.has(Math.floor(x / T) + ',' + Math.floor((y - OY) / T));
function hitsSolid(x, y, w, h) { for (const [px, py] of [[x - w / 2, y - h / 2], [x + w / 2 - .01, y - h / 2], [x - w / 2, y + h / 2 - .01], [x + w / 2 - .01, y + h / 2 - .01], [x, y - h / 2], [x, y + h / 2 - .01]]) if (solidT(tileAt(px, py))) return true; return false; }
function blow() {
  if (cool > 0 || bubbles.length >= 3 || P.dead) return;
  bubbles.push({ x: P.x + P.face * 10, y: P.y - 2, vx: P.face * 70, vy: -6, r: 2, life: 4.5, stood: 0, wob: 0 }); cool = .32; PP.sfx('pop');
}
function die() { if (P.dead) return; P.dead = .9; deaths++; PP.sfx('hit'); PP.shake(4); PP.burst(P.x, P.y, 14, ['#ffd23f', '#ff8ac8', '#fff'], 60, .6); }
const MUS_G = PP.genSong('bubble-hop', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  dt = Math.min(dt, 1 / 30); t += dt; msgT -= dt; cool -= dt;
  let L_ = 0, R_ = 0, J = 0, B_ = 0;
  if (BOT) ({ L: L_, R: R_, J, B: B_ } = BOT());
  else { L_ = PP.down('ArrowLeft', 'KeyA', 'VL'); R_ = PP.down('ArrowRight', 'KeyD', 'VR'); J = PP.hit('ArrowUp', 'KeyW', 'Space', 'VJ'); B_ = PP.hit('KeyX', 'KeyJ', 'ShiftLeft', 'VB'); }
  if (P.dead) { P.dead -= dt; if (P.dead <= 0) spawn(); }
  else {
    const want = (R_ ? 1 : 0) - (L_ ? 1 : 0); if (want) P.face = want;
    P.vx += (want * SPEED - P.vx) * Math.min(1, dt * (P.ground ? 14 : 6));
    if (J && (P.ground || P.ride || coyote > 0)) { P.vy = -JUMP; P.ground = 0; if (P.ride) { P.ride.stood += .4; } P.ride = null; coyote = 0; PP.sfx('jump'); }
    if (B_) blow();
    P.vy = Math.min(300, P.vy + GRAV * dt);
    if (inUp(P.x, P.y) && !P.ride) P.vy = Math.max(-80, P.vy - 980 * dt);
    // horizontal
    let nx = P.x + P.vx * dt; if (!hitsSolid(nx, P.y, 9, 12)) P.x = nx; else P.vx = 0;
    // riding a bubble
    if (P.ride && (!bubbles.includes(P.ride) || Math.abs(P.x - P.ride.x) > P.ride.r + 4)) P.ride = null;
    if (P.ride) { P.y = P.ride.y - P.ride.r - 6; P.vy = Math.min(P.vy, 0); P.x += P.ride.vx * dt; }
    let ny = P.y + P.vy * dt; const wasGround = P.ground; P.ground = 0;
    if (!hitsSolid(P.x, ny, 9, 12)) {
      // planks: land from above only
      const footOld = P.y + 6, footNew = ny + 6;
      const r = Math.floor((footNew - OY) / T), topY = OY + r * T;
      if (P.vy > 0 && footOld <= topY + 1 && footNew >= topY && (tileAt(P.x - 4, footNew) === '=' || tileAt(P.x + 4, footNew) === '=')) { P.y = topY - 6; P.vy = 0; P.ground = 1; }
      else P.y = ny;
    } else { if (P.vy > 0) { P.y = OY + Math.floor((ny + 6 - OY) / T) * T - 6; P.ground = 1; } else P.y = OY + Math.floor((ny - 6 - OY) / T) * T + T + 6; P.vy = 0; }
    if (wasGround && !P.ground && P.vy >= 0) coyote = .08; else coyote -= dt;
    // land on bubbles
    if (!P.ride && P.vy >= 0) for (const b of bubbles) { if (b.r < 6) continue; const top = b.y - b.r; if (Math.abs(P.x - b.x) < b.r + 2 && P.y + 6 >= top - 2 && P.y + 6 <= top + 6) { P.ride = b; P.vy = 0; PP.sfx('tick'); break; } }
    if (P.ride) P.ride.stood += dt;
    if (Math.abs(P.vx) > 5 && P.ground) P.walk += dt * 10;
    // hazards
    const under = [tileAt(P.x - 3, P.y + 5), tileAt(P.x + 3, P.y + 5), tileAt(P.x, P.y - 5)];
    if (under.includes('^') || under.includes('~')) die();
    if (P.y > OY + ROWS * T + 20) die();
    for (const c of crabs) if (!c.dead && !c.bub && Math.abs(c.x - P.x) < 10 && Math.abs(c.y - P.y) < 11) die();
    for (const s of shells) if (!s.got && Math.abs(s.x - P.x) < 9 && Math.abs(s.y - P.y) < 10) { s.got = 1; got++; PP.sfx('coin'); PP.floatText('+SHELL', s.x, s.y - 10, '#ffe066'); PP.burst(s.x, s.y, 10, ['#ffb8d8', '#fff', '#ffe066'], 40, .5); }
    if (Math.abs(door.x - P.x) < 8 && Math.abs(door.y - P.y) < 10) win();
  }
  // bubbles
  for (const b of bubbles) {
    b.r = Math.min(8, b.r + dt * 30); b.life -= dt; b.wob += dt;
    b.vx *= Math.exp(-3 * dt); b.vy += (-16 - b.vy) * Math.min(1, dt * 2);
    if (inUp(b.x, b.y)) b.vy = Math.max(-60, b.vy - 220 * dt);
    if (P.ride === b) b.vy = Math.max(b.vy, -12);
    const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    if (solidT(tileAt(nx + Math.sign(b.vx) * b.r, b.y))) b.vx = -b.vx * .3; else b.x = nx;
    if (solidT(tileAt(b.x, ny - b.r)) || tileAt(b.x, ny - b.r) === '=') { b.vy = 0; b.stood += dt * 1.5; } else b.y = ny;
    if (tileAt(b.x, b.y - b.r) === '^' || b.life <= 0 || b.stood > 1.6) b.pop = 1;
    for (const c of crabs) if (!c.dead && !c.bub && Math.hypot(c.x - b.x, c.y - b.y) < b.r + 6 && b.r > 5 && P.ride !== b) { c.bub = b; b.crab = c; b.life = Math.max(b.life, 3); PP.sfx('power'); PP.floatText('TRAPPED!', c.x, c.y - 12, '#8ad8ff'); }
  }
  for (const b of bubbles) if (b.pop) { PP.burst(b.x, b.y, 8, ['#e0f8ff', '#8ad8ff'], 40, .4); PP.sfx('pop'); if (b.crab) { b.crab.dead = 1; PP.floatText('BYE CRAB!', b.x, b.y - 10, '#ffe066'); } if (P.ride === b) P.ride = null; }
  bubbles = bubbles.filter(b => !b.pop);
  // crabs walk and turn at walls or edges
  for (const c of crabs) { if (c.dead) continue; if (c.bub) { c.x = c.bub.x; c.y = c.bub.y; continue; }
    const nx = c.x + c.vx * dt, ahead = nx + Math.sign(c.vx) * 7;
    if (solidT(tileAt(ahead, c.y)) || !(['#', '='].includes(tileAt(ahead, c.y + 10))) ) c.vx = -c.vx; else c.x = nx; }
}
function win() { ended = 1; endT = 0; S.shells[li] = Math.max(S.shells[li] || 0, got); S.done[li] = 1; save(); PP.sfx('win'); PP.burst(door.x, door.y, 20, ['#ffe066', '#fff', '#8ad8ff'], 70, .8); }
// ---------- drawing ----------
function scene() {
  const bands = ['#8ad8f0', '#9adff2', '#aae6f4', '#bdeef6']; for (let i = 0; i < 4; i++) PP.rect(0, i * 45, W, 45, bands[i]);
  PP.rect(250, 20, 18, 18, '#fff2a0'); PP.rect(248, 22, 22, 14, '#fff2a0');
  for (let i = 0; i < 5; i++) { const x = ((i * 77 + clock * 4) % (W + 40)) - 20, y = 18 + (i * 23) % 50; PP.rect(x, y, 26, 6, '#fff'); PP.rect(x + 5, y - 3, 12, 4, '#fff'); }
  PP.rect(0, 120, W, 60, '#6ac8e8'); for (let i = 0; i < 18; i++) PP.rect((i * 23 + clock * 6) % W, 124 + (i * 7) % 40, 6, 1, 'rgba(255,255,255,.4)');
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = tiles[y][x], px = x * T, py = OY + y * T;
    if (c === '#') { const top = y === 0 || tiles[y - 1][x] !== '#'; PP.rect(px, py, T, T, '#c8a068'); PP.rect(px + ((x * 7 + y * 3) % 10), py + 6, 3, 2, '#b08850'); PP.rect(px + ((x * 3 + y * 5) % 12), py + 12, 2, 2, '#d8b880');
      if (top) { PP.rect(px, py, T, 4, '#5ac85a'); PP.rect(px, py + 4, T, 1, '#3a9a3a'); PP.rect(px + 3, py - 1, 2, 1, '#5ac85a'); PP.rect(px + 11, py - 1, 1, 1, '#5ac85a'); } }
    else if (c === '=') { PP.rect(px, py, T, 4, '#a8704a'); PP.rect(px, py, T, 1, '#c88a5a'); PP.rect(px + 2, py + 4, 2, 3, '#7a5032'); PP.rect(px + 12, py + 4, 2, 3, '#7a5032'); }
    else if (c === '^') { const up = y + 1 < ROWS && tiles[y + 1][x] === '#' || y === ROWS - 1; for (let k = 0; k < 4; k++) { if (up || y > 0 && tiles[y - 1][x] !== '#') { PP.rect(px + k * 4 + 1, py + 10, 2, 6, '#e0e0e8'); PP.rect(px + k * 4 + 1.5, py + 7, 1, 3, '#fff'); } else { PP.rect(px + k * 4 + 1, py, 2, 6, '#e0e0e8'); PP.rect(px + k * 4 + 1.5, py + 6, 1, 3, '#fff'); } } }
    else if (c === '~') { PP.rect(px, py + 3, T, T - 3, '#2a8ad0'); PP.rect(px, py + 3 + Math.sin(clock * 3 + x) * 1, T, 2, '#8ad8ff'); }
    else if (c === 'v') { PP.rect(px + 1, py + 12, 14, 4, '#7a7a82'); for (let k = 0; k < 3; k++) PP.rect(px + 3 + k * 4, py + 12, 2, 4, '#4a4a52'); for (let k = 0; k < 4; k++) { const yy = py + 10 - ((clock * 40 + k * 12) % 44); PP.rect(px + 4 + (k % 3) * 4, yy, 1, 4, 'rgba(255,255,255,.55)'); } }
  }
}
function diver(x, y, face, walk, dead) {
  x = Math.round(x); y = Math.round(y); const f = face, leg = Math.floor(walk) % 2;
  if (dead) g.globalAlpha = .5;
  PP.rect(x - 4, y - 7, 9, 8, '#ffb03a'); PP.rect(x - 4, y - 7, 9, 2, '#ffc85a');
  PP.rect(x - 3 + (f > 0 ? 1 : 0), y - 5, 6, 3, '#bfe8ff'); PP.rect(x - 2 + (f > 0 ? 2 : 0), y - 5, 2, 2, '#1a1a2a');
  PP.rect(x - 4, y + 1, 9, 2, '#3a6ac8'); PP.rect(x - 3 + (leg ? 1 : 0), y + 3, 3, 3, '#3a6ac8'); PP.rect(x + 1 - (leg ? 1 : 0), y + 3, 3, 3, '#3a6ac8');
  PP.rect(x + f * 5, y - 2, 4 * f, 1, '#c8a070'); PP.rect(x + f * 9 - (f < 0 ? 2 : 0), y - 4, 3, 4, '#ff8ac8');
  PP.rect(x - f * 6 - (f > 0 ? 1 : 0), y - 6, 2, 6, '#5ac8a0');
  g.globalAlpha = 1;
}
function bubbleDraw(b) {
  const r = b.r * (1 + Math.sin(b.wob * 8) * .04 * (b.stood > .8 ? 3 : 1));
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(b.x), Math.round(b.y), r, 0, 6.29); g.stroke();
  g.fillStyle = b.stood > 1 ? 'rgba(255,180,200,.28)' : 'rgba(200,240,255,.3)'; g.fill();
  PP.rect(b.x - r * .5, b.y - r * .6, 2, 2, '#fff');
}
function crabDraw(c) { const x = Math.round(c.x), y = Math.round(c.y), s = Math.floor(clock * 6) % 2;
  PP.rect(x - 6, y - 4, 12, 7, '#e8503a'); PP.rect(x - 5, y - 5, 10, 2, '#ff7a5a'); PP.rect(x - 3, y - 8, 2, 3, '#e8503a'); PP.rect(x + 1, y - 8, 2, 3, '#e8503a'); PP.rect(x - 3, y - 9, 2, 2, '#fff'); PP.rect(x + 1, y - 9, 2, 2, '#fff');
  PP.rect(x - 9, y - 6 + s, 3, 4, '#ff7a5a'); PP.rect(x + 6, y - 6 + s, 3, 4, '#ff7a5a'); for (let k = 0; k < 3; k++) { PP.rect(x - 6 + k * 2, y + 3, 1, 2 + s, '#c83a2a'); PP.rect(x + 2 + k * 2, y + 3, 1, 3 - s, '#c83a2a'); } }
function shellDraw(s) { const y = s.y + Math.sin(clock * 3 + s.x) * 1.5; PP.rect(s.x - 5, y - 2, 10, 6, '#ffb8d8'); PP.rect(s.x - 4, y - 4, 8, 2, '#ffb8d8'); PP.rect(s.x - 2, y - 5, 4, 1, '#ffb8d8'); for (let k = -3; k <= 3; k += 2) PP.rect(s.x + k, y - 3, 1, 6, '#e07aa8'); PP.rect(s.x - 2, y + 4, 4, 2, '#e07aa8'); }
function doorDraw() { const x = door.x, y = door.y; PP.rect(x - 7, y - 10, 14, 18, '#7a4a2a'); PP.rect(x - 6, y - 9, 12, 17, '#a86a3a'); PP.rect(x - 6, y - 9, 12, 3, '#ffd23f'); PP.rect(x + 3, y, 2, 2, '#ffd23f'); PP.rect(x - 3, y - 5, 6, 4, '#8ad8ff'); }
function render() {
  if (state !== 'play') return menu();
  scene(); doorDraw();
  for (const s of shells) if (!s.got) shellDraw(s);
  for (const c of crabs) if (!c.dead) crabDraw(c);
  for (const b of bubbles) bubbleDraw(b);
  if (!P.dead || Math.floor(clock * 10) % 2) diver(P.x, P.y, P.face, P.walk, P.dead);
  PP.drawParts();
  PP.rect(0, 0, W, 12, 'rgba(10,40,70,.8)');
  PP.text((li + 1) + '. ' + L.n, 3, 3, { c: '#ffe066' });
  PP.text('SHELLS ' + got + '/' + shells.length, 170, 3, { c: '#ffb8d8' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#2a4a6a' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#2a4a6a' })) { state = 'levels'; return; }
  if (li === 0 && msgT > 0) { PP.box(40, 20, 240, 22, 'rgba(10,40,70,.9)', '#ffe066'); PP.text('X OR BUBBLE BUTTON: BLOW A BUBBLE', 160, 24, { a: 'c', c: '#fff' }); PP.text('JUMP ON IT AND RIDE IT UP!', 160, 33, { a: 'c', c: '#8ad8ff' }); }
  PP.drawV();
  if (ended && endT > .5) {
    PP.box(70, 40, 180, 90, 'rgba(10,40,70,.95)', '#7ad05a');
    PP.text('LEVEL CLEAR!', 160, 50, { a: 'c', s: 2, c: '#fff', sh: K });
    for (let i = 0; i < 3; i++) { const x = 136 + i * 24; if (i < got) shellDraw({ x, y: 76 }); else PP.rect(x - 5, 72, 10, 6, '#3a4a5a'); }
    PP.text('TIME ' + t.toFixed(1) + 's', 160, 90, { a: 'c', c: '#c8e8ff' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 104, 70, 18, { fill: '#3a9a4a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 104, 70, 18, { fill: '#4a5a7a' })) load(li);
  }
}
function menu() {
  if (!tiles) { L = LV[0]; tiles = LV[1].m.map(r => r.split('')); }
  scene();
  diver(80, 120 + Math.sin(clock * 2) * 6 - 14, 1, 0); bubbleDraw({ x: 80, y: 120 + Math.sin(clock * 2) * 6, r: 8, wob: clock, stood: 0 });
  bubbleDraw({ x: 112, y: 100 - (clock * 10) % 40, r: 6, wob: clock, stood: 0 }); crabDraw({ x: 240, y: 148 }); shellDraw({ x: 200, y: 60 });
  g.fillStyle = 'rgba(10,40,70,.35)'; g.fillRect(0, 0, W, H);
  PP.box(80, 12, 160, 36, 'rgba(10,40,70,.9)', '#ffe066');
  PP.text('BUBBLE HOP', 160, 18, { a: 'c', s: 2, c: '#fff', sh: '#3a8ad0' });
  const tot = S.shells.reduce((a, b) => a + (b || 0), 0); PP.text('SHELLS ' + tot + '/' + LV.length * 3, 160, 36, { a: 'c', c: '#ffb8d8' });
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#3a9a4a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  g.fillStyle = 'rgba(10,40,70,.92)'; g.fillRect(0, 54, W, 126);
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 60 + Math.floor(i / 5) * 56, open = i === 0 || S.done[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 30, { fill: open ? (S.done[i] ? '#3a8a5a' : '#2a6aa8') : '#3a4a5a', disabled: !open }) && open) load(i);
    PP.text(l.n.split(' ').pop(), x + 25, y + 33, { a: 'c', c: open ? '#c8e8ff' : '#6a7a8a' });
    for (let k = 0; k < 3; k++) PP.text('★', x + 13 + k * 12, y + 43, { a: 'c', c: k < (S.shells[i] || 0) ? '#ffb8d8' : '#3a4a5a' }); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 146, w: 30, h: 30, label: '<' }, { k: 'VR', x: 38, y: 146, w: 30, h: 30, label: '>' }, { k: 'VB', x: W - 72, y: 146, w: 32, h: 30, label: 'BUB' }, { k: 'VJ', x: W - 36, y: 146, w: 32, h: 30, label: 'JUMP' }]);
PP.loop(update, render);

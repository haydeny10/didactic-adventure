/* Bubble Hop - an original Pixel Pocket game */
const W = 320, H = 180, T = 16, OY = 2, COLS = 20, ROWS = 11, GRAV = 540, JUMP = 218, SPEED = 72;
const g = ART.start(W, H, '#8ad8f0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
const bhR = art('bhr', 96, 96, c => { const r = ART.rnd(6); Q(c, 0, 0, 96, 96, '#d8a86a'); for (let k = 0; k < 22; k++) { const x = r() * 90, y = r() * 90; el(c, x, y, 3 + r() * 7, 2 + r() * 3, k % 3 ? 'rgba(130,70,50,.28)' : 'rgba(255,240,200,.4)'); } [[20, 30], [70, 66]].forEach(([x, y]) => { el(c, x, y, 5, 4, '#fff0dc'); el(c, x, y, 2, 2, '#e0a0a0'); }); });
const bhP = art('bhp', 48, 27, c => { Q(c, 0, 0, 48, 16, K); Q(c, 0, 2, 48, 11, '#c8804a'); Q(c, 0, 2, 48, 4, '#f0b07a'); Q(c, 15, 2, 2, 11, '#8a4e2c'); Q(c, 33, 2, 2, 11, '#8a4e2c'); Q(c, 5, 15, 8, 12, K); Q(c, 7, 15, 4, 10, '#8a4e2c'); Q(c, 35, 15, 8, 12, K); Q(c, 37, 15, 4, 10, '#8a4e2c'); });
const bhS = art('bhs', 48, 30, c => { for (let k = 0; k < 4; k++) { const x = k * 12; tri(c, [[x, 30], [x + 6, 3], [x + 12, 30]], K); tri(c, [[x + 2, 30], [x + 6, 9], [x + 10, 30]], '#f0f4ff'); tri(c, [[x + 6, 9], [x + 10, 30], [x + 6, 30]], '#98a8d0'); } });
const bhV = art('bhv', 48, 18, c => { Q(c, 1, 0, 46, 18, K); Q(c, 4, 3, 40, 12, '#8a94b8'); Q(c, 4, 3, 40, 3, '#d0d8f0'); for (let k = 0; k < 4; k++) Q(c, 8 + k * 9, 6, 5, 9, K); });
function scene() { ART.pace(); ART.bg('bhsky', c => ART.sky(c, 0, 0, W, 130, '#3aa0f4', '#d0f6ff', 12)); ART.glow(264, 34, 50, '#fff4a8', .9); ART.puff(264, 34, 11, '#fffbd8'); for (let i = 0; i < 4; i++) ART.stand('cloud', (i * 103 + clock * 4) % 400 - 40, 46 + (i * 19) % 40, .8, { a: .95 }); ART.roll(ART.hills('bhh', '#8adcc0', { y: 90, amp: 12, trees: 'palm', n: 12, size: .8 }), 30, 62, 80); PP.rect(0, 118, W, 62, '#3ab0e8'); PP.rect(0, 118, W, 1.4, '#d8f8ff'); for (let i = 0; i < 26; i++) PP.rect((i * 23 + clock * 6) % (W + 16) - 12, 123 + (i * 7) % 52, 9, 1, i % 2 ? 'rgba(255,255,255,.45)' : 'rgba(20,90,180,.25)');
  PP.rect(0, 0, W, 2, '#d8a86a'); PP.rect(0, 178, W, 2, '#d8a86a'); const T9 = ART.turf('bh', '#6ad05a', '#d8a86a'); for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const c = tiles[y][x], px = x * T, py = OY + y * T;
    if (c === '#') { g.drawImage(bhR, (x % 2) * 48, (y % 2) * 48, 48, 48, px, py, T + .34, T + .34); if (x > 0 && tiles[y][x - 1] !== '#') PP.rect(px, py, 1, T, K); if (x < COLS - 1 && tiles[y][x + 1] !== '#') PP.rect(px + T - 1, py, 1, T, K); if (y < ROWS - 1 && tiles[y + 1][x] !== '#') PP.rect(px, py + T - 1, T, 1, K); if (y > 0 && tiles[y - 1][x] !== '#') g.drawImage(T9, (x * 32) % 600, 0, 32, 28, px, py - 2, T + .34, 14); }
    else if (c === '=') ART.put(bhP, px + 8, py + 4.5, .3334); else if (c === '^') { const dn = !(y + 1 < ROWS && tiles[y + 1][x] === '#' || y === ROWS - 1) && y > 0 && tiles[y - 1][x] === '#'; g.save(); g.translate(px + 8, dn ? py + 5 : py + 11); if (dn) g.scale(1, -1); g.drawImage(bhS, -8, -5, 16, 10); g.restore(); }
    else if (c === '~') { const w9 = Math.sin(clock * 3 + x); PP.rect(px, py + 3 + w9, T + .34, T - 3 - w9, '#2874dc'); PP.rect(px, py + 3 + w9, T + .34, 1.6, '#d0f6ff'); PP.rect(px + 4, py + 9 + w9, 6, 1, '#6ab4ff'); }
    else if (c === 'v') { ART.put(bhV, px + 8, py + 13, .3334); for (let k = 0; k < 6; k++) { const u = ((clock * .9 + k * .17) % 1), yy = py + 10 - u * 46; ART.puff(px + 4 + (k % 3) * 4 + Math.sin(clock * 4 + k) * 1.4, yy, 1.4 + u, 'rgba(255,255,255,' + (.75 - u * .7) + ')'); } } } }
const dvA = [0, 1].map(k => art('bhd' + k, 60, 60, c => { const s = k ? [4, 0] : [0, 4]; [[20, s[0]], [34, s[1]]].forEach(([x, u]) => { Q(c, x - 6, 44, 13, 15 - u, K); Q(c, x - 4, 44, 9, 11 - u, '#3f6ae0'); Q(c, x - 6, 53 - u, 14, 6, K); Q(c, x - 4, 54 - u, 11, 3, '#ffd23f'); }); Q(c, 8, 24, 10, 22, K); Q(c, 10, 26, 6, 18, '#5ad0a0'); Q(c, 14, 28, 28, 20, K); Q(c, 16, 30, 24, 16, '#3f8af0'); Q(c, 16, 30, 24, 4, '#8ac0ff'); el(c, 28, 18, 18, 17, K); el(c, 28, 18, 16, 15, '#ffb03a'); el(c, 24, 8, 8, 3, '#ffe0a0'); el(c, 33, 19, 11, 9, K); el(c, 33, 19, 9, 7, '#c8f4ff'); el(c, 30, 20, 2, 3, K); el(c, 37, 20, 2, 3, K); el(c, 30, 15, 3, 1, '#ffffff'); line(c, 38, 36, 52, 34, K, 6); line(c, 38, 36, 51, 34, '#ffd0a0', 3); el(c, 54, 31, 5, 6, K); el(c, 54, 31, 3, 4, '#ff7ab8'); }));
function diver(x, y, face, walk, dead) { ART.put(dvA[Math.floor(walk) % 2], x + face, y - 3.4, .335, { flip: face < 0, a: dead ? .5 : 1 }); }
const bbA = p => art('bhb' + p, 60, 60, c => { el(c, 30, 30, 29, 29, p ? 'rgba(255,120,170,.95)' : 'rgba(255,255,255,.95)'); c.globalCompositeOperation = 'destination-out'; el(c, 30, 30, 26, 26, '#000'); c.globalCompositeOperation = 'source-over'; el(c, 30, 30, 26, 26, p ? 'rgba(255,170,200,.35)' : 'rgba(170,230,255,.35)'); el(c, 30, 48, 14, 4, 'rgba(255,180,240,.55)'); el(c, 19, 17, 7, 5, 'rgba(255,255,255,.95)'); el(c, 14, 26, 2, 4, 'rgba(255,255,255,.9)'); });
function bubbleDraw(b) { const r = b.r * (1 + Math.sin(b.wob * 8) * .04 * (b.stood > .8 ? 3 : 1)); ART.put(bbA(b.stood > 1 ? 1 : 0), b.x, b.y, r / 29); }
const cbA = [0, 1].map(s => art('bhc' + s, 66, 48, c => { for (const q of [-1, 1]) { for (let k = 0; k < 3; k++) line(c, 33 + q * 14, 32, 33 + q * (22 + k * 4), 44 - (k + s) % 2 * 3, K, 4); line(c, 33 + q * 16, 26, 33 + q * 25, 14 + s * 2, K, 6); el(c, 33 + q * 25, 12 + s * 2, 8, 8, K); el(c, 33 + q * 25, 12 + s * 2, 6, 6, '#ff7a5a'); tri(c, [[33 + q * 25, 12 + s * 2], [33 + q * 22, 2 + s * 2], [33 + q * 30, 2 + s * 2]], K); } el(c, 33, 30, 20, 14, K); el(c, 33, 30, 17, 11, '#f0483e'); el(c, 28, 24, 9, 3, '#ff9a8a'); [26, 40].forEach(x => { Q(c, x - 2, 10, 5, 12, K); el(c, x, 10, 6, 6, K); el(c, x, 10, 4, 4, '#ffffff'); el(c, x, 11, 2, 2, K); }); line(c, 28, 34, 33, 36, K, 2); line(c, 33, 36, 38, 34, K, 2); }));
function crabDraw(c) { ART.put(cbA[Math.floor(clock * 6) % 2], c.x, c.y - 2.4, .335); }
const slA = art('bhsh', 48, 45, c => { el(c, 24, 22, 22, 18, K); el(c, 24, 22, 19, 15, '#ffb0d8'); for (let k = -2; k < 3; k++) line(c, 24, 38, 24 + k * 8, 10, '#e8609a', 2); el(c, 17, 13, 6, 3, '#ffffff'); oe(c, 24, 38, 7, 4, '#ff8ac0'); });
function shellDraw(s) { const y = s.y + Math.sin(clock * 3 + s.x) * 1.5; ART.glow(s.x, y, 13, '#ffd0ec', .5); ART.put(slA, s.x, y, .3); }
const drA = art('bhdoor', 66, 78, c => { Q(c, 4, 14, 58, 64, K); el(c, 33, 18, 29, 18, K); Q(c, 8, 18, 50, 58, '#f0c060'); el(c, 33, 19, 25, 14, '#f0c060'); Q(c, 13, 20, 40, 56, K); el(c, 33, 21, 20, 12, K); Q(c, 16, 22, 34, 54, '#b8683a'); el(c, 33, 22, 17, 10, '#b8683a'); Q(c, 32, 14, 2, 62, '#7a4024'); el(c, 33, 30, 11, 10, K); el(c, 33, 30, 8, 7, '#8ae4ff'); el(c, 30, 27, 3, 2, '#ffffff'); el(c, 44, 52, 3, 3, '#ffd23f'); });
function doorDraw() { const x = door.x, y = door.y; ART.glow(x, y - 2, 22, '#ffe27a', .5 + Math.sin(clock * 3) * .15); ART.base(drA, x, y + 9, .335); }
function render() {
  if (state !== 'play') return menu();
  scene(); doorDraw();
  for (const s of shells) if (!s.got) shellDraw(s);
  for (const c of crabs) if (!c.dead) crabDraw(c);
  for (const b of bubbles) bubbleDraw(b);
  diver(P.x, P.y, P.face, P.walk, P.dead);
  PP.drawParts();
  ART.hud(12);
  PP.text((li + 1) + '. ' + L.n, 3, 3, { c: '#ffe066' });
  PP.text('SHELLS ' + got + '/' + shells.length, 170, 3, { c: '#ffb8d8' });
  if (PP.button('R', W - 42, 0, 20, 12, { fill: '#8ad4ff' })) { load(li); return; }
  if (PP.button('II', W - 20, 0, 20, 12, { fill: '#8ad4ff' })) { state = 'levels'; return; }
  if (li === 0 && msgT > 0) { ART.panel(40, 18, 240, 25, '#24285c'); PP.text('X OR BUBBLE BUTTON: BLOW A BUBBLE', 160, 24, { a: 'c', c: '#fff' }); PP.text('JUMP ON IT AND RIDE IT UP!', 160, 33, { a: 'c', c: '#8ad8ff' }); }
  PP.drawV();
  if (ended && endT > .5) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(70, 38, 180, 92, '#24285c'); PP.rect(71, 39, 178, 24, '#8ae06a');
    PP.text('LEVEL CLEAR!', 160, 44, { a: 'c', s: 2, c: K });
    for (let i = 0; i < 3; i++) { const x = 136 + i * 24; if (i < got) shellDraw({ x, y: 76 }); else ART.put(slA, x, 76, .3, { a: .25 }); }
    PP.text('TIME ' + t.toFixed(1), 160, 90, { a: 'c', c: '#c8e8ff' });
    const nx = li < LV.length - 1;
    if (PP.button(nx ? 'NEXT' : 'LEVELS', 84, 104, 70, 18, { fill: '#8ae06a' }) || PP.hit('Enter')) nx ? load(li + 1) : (state = 'levels');
    if (PP.button('RETRY', 166, 104, 70, 18, { fill: '#8ad4ff' })) load(li);
  }
}
function menu() {
  if (!tiles) { L = LV[0]; tiles = LV[1].m.map(r => r.split('')); }
  scene();
  diver(80, 120 + Math.sin(clock * 2) * 6 - 14, 1, 0); bubbleDraw({ x: 80, y: 120 + Math.sin(clock * 2) * 6, r: 8, wob: clock, stood: 0 });
  bubbleDraw({ x: 112, y: 100 - (clock * 10) % 40, r: 6, wob: clock, stood: 0 }); crabDraw({ x: 240, y: 148 }); shellDraw({ x: 200, y: 60 });
  ART.title(['BUBBLE HOP'], state === 'menu' ? 20 : 12, ['#ffd23f'], clock, 3);
  const tot = S.shells.reduce((a, b) => a + (b || 0), 0); PP.text('SHELLS ' + tot + '/' + LV.length * 3, 160, state === 'menu' ? 52 : 40, { a: 'c', c: '#ffffff', sh: K });
  if (state === 'menu') { if (PP.button('PLAY', 124, 60, 72, 22, { fill: '#8ae06a' }) || PP.hit('Space', 'Enter')) state = 'levels'; return; }
  ART.panel(8, 53, 304, 122, '#24285c');
  LV.forEach((l, i) => { const x = 20 + (i % 5) * 58, y = 60 + Math.floor(i / 5) * 56, open = i === 0 || S.done[i - 1];
    if (PP.button(open ? String(i + 1) : '-', x, y, 50, 30, { fill: open ? (S.done[i] ? '#8ae06a' : '#8ad4ff') : '#3a4a5a', disabled: !open }) && open) load(i);
    PP.text(l.n.split(' ').pop(), x + 25, y + 33, { a: 'c', c: open ? '#ffffff' : '#a8b0d8' });
    for (let k = 0; k < 3; k++) ART.put(slA, x + 13 + k * 12, y + 46, .16, { a: k < (S.shells[i] || 0) ? 1 : .22 }); });
}
PP.vbuttons([{ k: 'VL', x: 4, y: 146, w: 30, h: 30, label: '<' }, { k: 'VR', x: 38, y: 146, w: 30, h: 30, label: '>' }, { k: 'VB', x: W - 72, y: 146, w: 32, h: 30, label: 'BUB' }, { k: 'VJ', x: W - 36, y: 146, w: 32, h: 30, label: 'JUMP' }]);
PP.loop(update, render);

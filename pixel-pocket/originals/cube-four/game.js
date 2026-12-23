/* Cube Four - an original Pixel Pocket 3D four-in-a-row board game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a3a7a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


const COLS = [['#e0503a', '#ff8f6f', '#8a2a1e'], ['#ffd23f', '#fff0a0', '#a07a10']];
const beadA = i => art('bd' + i, 54, 54, c => { const [f, l, d] = [['#ff5a4a', '#ffb0a0', '#a82a3a'], ['#ffc92a', '#fff4b0', '#c87a1a']][i]; el(c, 27, 27, 25, 22, K); el(c, 27, 27, 22, 19, d); el(c, 27, 24, 21, 16, f); el(c, 27, 14, 9, 4, K); el(c, 27, 15, 7, 3, d); el(c, 15, 20, 5, 6, l); el(c, 13, 17, 2, 2, '#ffffff'); el(c, 34, 33, 9, 3, ART.mix(f, '#ffffff', .25)); });
const bead = (i, x, y, k = 1, a = 1) => ART.put(beadA(i), x, y, k / 3, { a });
/* 76 winning lines on a 4x4x4 cube */
const idx = (x, y, z) => x + y * 4 + z * 16;
const LINES = [];
(function () { const dirs = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { if (!dx && !dy && !dz) continue; const k = [dx, dy, dz]; const first = k.find(v => v); if (first > 0) dirs.push(k); }
  for (const [dx, dy, dz] of dirs) for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { const ex = x + dx * 3, ey = y + dy * 3, ez = z + dz * 3; if (ex < 0 || ex > 3 || ey < 0 || ey > 3 || ez < 0 || ez > 3) continue; const px = x - dx, py = y - dy, pz = z - dz; if (px >= 0 && px <= 3 && py >= 0 && py <= 3 && pz >= 0 && pz <= 3) continue; LINES.push([0, 1, 2, 3].map(t => idx(x + dx * t, y + dy * t, z + dz * t))); } })();
const LINES_AT = Array.from({ length: 64 }, () => []); LINES.forEach((l, i) => l.forEach(c => LINES_AT[c].push(i)));
const LEVELS = [{ n: 'EASY', d: 1, r: .35 }, { n: 'NORMAL', d: 3, r: .05 }, { n: 'HARD', d: 4, r: 0 }];
let cells, hgt, turn, state = 'menu', mode = 0, lvl = 1, rot = .6, rotT = .6, winLine = null, drops = [], hover = -1, thinkT = 0, moves = 0, lastMove = -1, msg = '';
let stats = PP.load('cube-four', { wins: [0, 0, 0], played: 0 });
function start(m, l) { mode = m; lvl = l; cells = new Array(64).fill(-1); hgt = new Array(16).fill(0); turn = 0; state = 'play'; winLine = null; drops = []; moves = 0; lastMove = -1; thinkT = 0; PP.sfx('click'); }
function winner(c, at) { for (const li of LINES_AT[at]) { const l = LINES[li]; if (l.every(k => c[k] === c[at])) return l; } return null; }
function drop(col) {
  if (hgt[col] >= 4 || state !== 'play') return false;
  const z = hgt[col]++, at = col + z * 16; cells[at] = turn; moves++; lastMove = at;
  drops.push({ at, y: 70, v: 0 }); PP.sfx('tick');
  const w = winner(cells, at);
  if (w) { winLine = w; state = 'over'; stats.played++; if (mode === 0 && turn === 0) stats.wins[lvl]++; PP.save('cube-four', stats); setTimeout(() => PP.sfx(mode === 0 && turn === 1 ? 'lose' : 'win'), 250); msg = mode === 0 ? (turn === 0 ? 'YOU WIN!' : 'CPU WINS') : (turn === 0 ? 'RED WINS!' : 'YELLOW WINS!'); return true; }
  if (moves === 64) { state = 'over'; msg = 'A DRAW!'; stats.played++; PP.save('cube-four', stats); return true; }
  turn = 1 - turn; thinkT = .45; return true;
}
/* AI */
function evalBoard(c, me) {
  let s = 0;
  for (const l of LINES) { let a = 0, b = 0; for (const k of l) { if (c[k] === me) a++; else if (c[k] === 1 - me) b++; } if (a && b) continue; if (a) s += a === 3 ? 60 : a === 2 ? 8 : 1; else if (b) s -= b === 3 ? 70 : b === 2 ? 9 : 1; }
  return s;
}
function search(c, h, d, alpha, beta, me, cur) {
  let best = -1e9, bestCol = -1; const order = [5, 6, 9, 10, 0, 3, 12, 15, 1, 2, 4, 7, 8, 11, 13, 14];
  for (const col of order) {
    if (h[col] >= 4) continue; const at = col + h[col] * 16; c[at] = cur; h[col]++;
    let v; if (winner(c, at)) v = 100000 + d; else if (d <= 1) v = (cur === me ? 1 : -1) * evalBoard(c, me); else v = -search(c, h, d - 1, -beta, -alpha, me, 1 - cur).v;
    if (d <= 1 && !winner(c, at)) v = cur === me ? evalBoard(c, me) : -evalBoard(c, me);
    h[col]--; c[at] = -1;
    if (v > best) { best = v; bestCol = col; } if (best > alpha) alpha = best; if (alpha >= beta) break;
  }
  return { v: bestCol < 0 ? 0 : best, col: bestCol };
}
function cpuMove() {
  const L = LEVELS[lvl]; let col;
  if (Math.random() < L.r) { const ok = []; for (let i = 0; i < 16; i++) if (hgt[i] < 4) ok.push(i); col = PP.pick(ok); }
  else col = search(cells.slice(), hgt.slice(), L.d, -1e9, 1e9, 1, 1).col;
  drop(col);
}
/* projection */
const S = 30, ZH = 19;
function proj(x, y, z) { const px = (x - 1.5) * S, py = (y - 1.5) * S, c = Math.cos(rot), s = Math.sin(rot); const rx = px * c - py * s, ry = px * s + py * c; return [W / 2 + rx * 1.15, 122 + ry * .55 - z * ZH, ry]; }
function colAt(p) { let best = -1, bd = 14; for (let i = 0; i < 16; i++) { const x = i % 4, y = i >> 2; for (let z = 0; z <= 4; z++) { const [sx, sy] = proj(x, y, Math.min(z, 3.6)); const d = Math.hypot(p.x - sx, p.y - sy + 4); if (d < bd) { bd = d; best = i; } } } return best; }
const MUS_G = PP.genSong('cube-four', true);
function update(dt) { PP.playSong(MUS_G);
  rot += (rotT - rot) * Math.min(1, dt * 8);
  if (PP.hit('ArrowLeft', 'KeyQ')) rotT -= Math.PI / 4; if (PP.hit('ArrowRight', 'KeyE')) rotT += Math.PI / 4;
  for (const d of drops) { d.v += 600 * dt; d.y -= d.v * dt; if (d.y < 0) d.y = 0; }
  if (state === 'menu') { for (let l = 0; l < 3; l++) if (PP.tapped(96, 70 + l * 22, 128, 18)) start(0, l); if (PP.tapped(96, 140, 128, 18)) start(1, 1); return; }
  if (PP.tapped(4, 180, 24, 16)) { rotT -= Math.PI / 4; return; } if (PP.tapped(292, 180, 24, 16)) { rotT += Math.PI / 4; return; }
  if (state === 'over') { if (PP.tapped(110, 178, 100, 16) || PP.hit('Enter')) state = 'menu'; return; }
  hover = PP.isTouch && !PP.ptr.down ? -1 : colAt(PP.ptr);
  if (mode === 0 && turn === 1) { thinkT -= dt; if (thinkT <= 0) cpuMove(); return; }
  if (PP.ptr.hit && PP.ptr.y < 176) { const c = colAt(PP.ptr); if (c >= 0) drop(c); }
}
function backdrop() {
  still('cf', c => { ART.sky(c, 0, 0, 960, 330, '#5a5ab8', '#8a7ad8', 10); for (let y = 20; y < 320; y += 60) for (let x = (y / 60 | 0) % 2 * 40; x < 960; x += 80) { el(c, x, y, 3, 3, 'rgba(255,255,255,.22)'); tri(c, [[x - 9, y], [x, y - 12], [x + 9, y], [x, y + 12]], 'rgba(255,255,255,.07)'); }
    for (const x of [60, 730]) { Q(c, x - 8, 60, 186, 176, K); Q(c, x - 4, 64, 178, 168, '#d8904a'); Q(c, x + 8, 76, 154, 144, '#1e2464'); el(c, x + 116, 112, 20, 20, '#fff4c0'); el(c, x + 107, 106, 17, 17, '#1e2464'); for (let k = 0; k < 9; k++) Q(c, x + 18 + (k * 47) % 136, 86 + (k * 31) % 90, 3, 3, '#ffffff'); tri(c, [[x + 8, 220], [x + 50, 160], [x + 92, 220]], '#3a4a9a'); tri(c, [[x + 60, 220], [x + 116, 176], [x + 162, 220]], '#32408a'); Q(c, x + 82, 76, 6, 144, '#d8904a'); Q(c, x + 8, 146, 154, 6, '#d8904a'); Q(c, x - 16, 228, 202, 14, K); Q(c, x - 13, 231, 196, 7, '#ffc88a'); }
    Q(c, 0, 318, 960, 282, K); ART.sky(c, 0, 324, 960, 276, '#e8a060', '#b86a3a', 8); Q(c, 0, 324, 960, 8, '#ffd8a0'); for (let y = 356, r = 0; y < 600; r++) { const h = 26 + r * 10; Q(c, 0, y, 960, 3, '#9a5430'); for (let k = 0; k < 9; k++) Q(c, (k * 173 + r * 90) % 960, y + h * .45, 60 + (k * 37) % 60, 3, 'rgba(120,60,30,.25)'); for (let x = (r % 2) * 160 + 60; x < 960; x += 320) Q(c, x, y, 3, h, '#9a5430'); y += h; }
    el(c, 480, 452, 330, 118, 'rgba(60,20,40,.28)'); el(c, 480, 440, 320, 112, K); el(c, 480, 438, 314, 107, '#4a6ad8'); el(c, 480, 438, 290, 96, '#7a9aff'); el(c, 480, 438, 282, 92, '#4a6ad8'); });
}
function drawScene() {
  const P = d => { g.beginPath(); [[-.6, -.6], [3.6, -.6], [3.6, 3.6], [-.6, 3.6]].map(([x, y]) => proj(x, y, 0)).forEach(([x, y], i) => i ? g.lineTo(x, y + d) : g.moveTo(x, y + d)); g.closePath(); }; g.lineJoin = 'round';
  g.save(); g.globalAlpha = .3; g.fillStyle = '#1a1040'; P(11); g.fill(); g.restore(); g.strokeStyle = K; g.lineWidth = 3; for (let d = 7; d >= 0; d--) { P(d); g.stroke(); } for (let d = 7; d > 0; d--) { g.fillStyle = d > 3 ? '#8a4a2c' : '#a8602c'; P(d); g.fill(); } g.fillStyle = '#e8a868'; P(0); g.fill(); g.strokeStyle = '#ffd8a0'; g.lineWidth = 1; g.stroke(); g.lineJoin = 'miter';
  for (let i = 0; i < 4; i++) for (const q of [0, 1]) { const a = q ? proj(i, -.3, 0) : proj(-.3, i, 0), b = q ? proj(i, 3.3, 0) : proj(3.3, i, 0); line(g, a[0], a[1], b[0], b[1], 'rgba(150,80,40,.45)', 1); }
  /* rods and beads sorted back to front */
  const items = [];
  for (let i = 0; i < 16; i++) { const x = i % 4, y = i >> 2; const [, , d] = proj(x, y, 0); items.push({ d, i, x, y }); }
  items.sort((a, b) => a.d - b.d);
  for (const it of items) {
    const [bx, by] = proj(it.x, it.y, 0), [tx, ty] = proj(it.x, it.y, 4.2);
    ART.shade(bx, by, 7, 2.8, .32);
    const hov = it.i === hover && state === 'play' && !(mode === 0 && turn === 1); if (hov) ART.glow(bx, by - 30, 26, COLS[turn][1], .5);
    PP.rect(bx - 2, ty - 1, 4, by - ty + 1, K); PP.rect(bx - 1, ty, 2, by - ty, hov ? '#ffffff' : '#ffe0b0'); PP.rect(bx + .3, ty, .8, by - ty, '#c88a5a'); ART.puff(bx, ty, 2.4, K); ART.puff(bx, ty, 1.6, hov ? '#ffffff' : '#ffc92a');
    for (let z = 0; z < 4; z++) { const at = it.i + z * 16; if (cells[at] < 0) continue; const dr = drops.find(d => d.at === at); const [sx, sy] = proj(it.x, it.y, z + .5); const yy = sy - (dr ? dr.y : 0);
      const on = winLine && winLine.includes(at); if (on) ART.glow(sx, yy, 19 + Math.sin(PP.time * 6) * 2, '#fff4a0', 1);
      bead(cells[at], sx, yy, on ? 1.08 + Math.sin(PP.time * 6) * .06 : 1); if (at === lastMove && !winLine) { const b = Math.sin(PP.time * 5); tri(g, [[sx - 4, yy - 15 + b], [sx + 4, yy - 15 + b], [sx, yy - 9 + b]], K); tri(g, [[sx - 2.6, yy - 14.3 + b], [sx + 2.6, yy - 14.3 + b], [sx, yy - 10.4 + b]], '#ffffff'); } }
    if (hov && hgt[it.i] < 4) { const [sx, sy] = proj(it.x, it.y, hgt[it.i] + .5); bead(turn, sx, sy, 1, .5 + Math.sin(PP.time * 8) * .15); }
  }
}
function drawWinLine() {
  if (!winLine) return; const pt = at => { const z = at >> 4, i = at & 15; return proj(i % 4, i >> 2, z + .5); };
  const a = pt(winLine[0]), b = pt(winLine[3]), u = (PP.time * .8) % 1; line(g, a[0], a[1], b[0], b[1], 'rgba(255,255,255,.8)', 2.4); ART.star(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1, .6);
}
function draw() {
  ART.pace(); backdrop();
  if (state === 'menu') {
    rotT += .004; drawScene();
    PP.rect(0, 0, W, H, 'rgba(30,24,90,.45)');
    ART.title(['CUBE FOUR'], 14, ['#ffd23f'], PP.time, 3);
    ART.panel(30, 44, 260, 13, '#24285c'); PP.text('LINE UP FOUR BEADS IN ANY DIRECTION IN 3D', W / 2, 47.4, { a: 'c', c: '#fff' });
    for (let l = 0; l < 3; l++) { PP.button('VS CPU - ' + LEVELS[l].n, 96, 70 + l * 22, 128, 18, { fill: ['#8ae06a', '#ffd23f', '#ff9a7a'][l] }); if (stats.wins[l]) PP.text('WON ' + stats.wins[l], 232, 76 + l * 22, { c: '#c0ffb0', sh: K }); }
    PP.button('2 PLAYERS', 96, 140, 128, 18, { fill: '#8ad4ff' });
    ART.panel(14, 170, 292, 13, '#24285c'); PP.text('TAP A ROD TO DROP A BEAD - SPIN WITH THE ARROWS', W / 2, 173.4, { a: 'c', c: '#c8d4ff' });
    return;
  }
  drawScene(); drawWinLine();
  const who = mode === 0 ? (turn ? 'CPU IS THINKING...' : 'YOUR TURN') : (turn ? 'YELLOW TO PLAY' : 'RED TO PLAY');
  if (state === 'play') { ART.panel(3, 3, PP.tw(who) + 28, 18, '#24285c'); bead(turn, 13.5, 12, .85); PP.text(who, 24, 8.6, { c: COLS[turn][1] }); }
  else { const w = PP.tw(msg, 2) + 20; ART.panel(W / 2 - w / 2, 2, w, 20, '#24285c', '#ffd23f'); PP.text(msg, W / 2, 6, { a: 'c', s: 2, c: '#ffd23f' }); PP.drawParts(); if (PP.button('MENU', 110, 178, 100, 16)) {} }
  if (state === 'play') { ART.panel(W - 63, 3, 60, 14, '#24285c'); PP.text('MOVES ' + moves, W - 33, 6.6, { a: 'c', c: '#c8d4ff' }); }
  PP.button('<', 4, 180, 24, 16); PP.button('>', 292, 180, 24, 16);
  if (state === 'play') PP.text('SPIN', 34, 185, { c: '#ffffff', sh: K });
}
cells = new Array(64).fill(-1); hgt = new Array(16).fill(0); [5, 6, 9, 10, 21, 0, 15, 22, 37].forEach((a, i) => { cells[a] = i % 2; hgt[a % 16]++; });
PP.loop(update, draw);

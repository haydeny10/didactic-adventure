/* Cube Four - an original Pixel Pocket 3D four-in-a-row board game */
const W = 320, H = 200;
PP.screen(W, H, '#20203a');
const g = PP.x;
const COLS = [['#e0503a', '#ff8f6f', '#8a2a1e'], ['#ffd23f', '#fff0a0', '#a07a10']];
const mkBead = c => { const cv = document.createElement('canvas'); cv.width = cv.height = 14; const x = cv.getContext('2d');
  for (let y = 0; y < 14; y++) for (let i = 0; i < 14; i++) { const dx = i - 6.5, dy = (y - 6.5) * 1.25; const d = Math.hypot(dx, dy); if (d > 6.6) continue; const l = (-dx - dy) / 7; x.fillStyle = d > 5.6 ? '#1e1e2e' : l > .55 ? c[1] : l < -.35 ? c[2] : c[0]; x.fillRect(i, y, 1, 1); }
  x.fillStyle = '#fff'; x.fillRect(4, 3, 2, 1); return cv; };
const BEAD = COLS.map(mkBead);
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
function drawScene() {
  /* base plate */
  const corners = [[-.6, -.6], [3.6, -.6], [3.6, 3.6], [-.6, 3.6]].map(([x, y]) => proj(x, y, 0));
  g.fillStyle = '#5a3a24'; g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y + 5) : g.moveTo(x, y + 5)); g.fill();
  g.fillStyle = '#8a5a34'; g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
  g.strokeStyle = '#b07a48'; g.lineWidth = 1; g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke();
  /* rods and beads sorted back to front */
  const items = [];
  for (let i = 0; i < 16; i++) { const x = i % 4, y = i >> 2; const [, , d] = proj(x, y, 0); items.push({ d, i, x, y }); }
  items.sort((a, b) => a.d - b.d);
  for (const it of items) {
    const [bx, by] = proj(it.x, it.y, 0), [tx, ty] = proj(it.x, it.y, 4.2);
    g.fillStyle = '#00000044'; g.beginPath(); g.ellipse(bx, by, 6, 2.5, 0, 0, 7); g.fill();
    const hov = it.i === hover && state === 'play' && !(mode === 0 && turn === 1);
    g.fillStyle = hov ? '#fff' : '#d8c8b0'; g.fillRect(Math.round(bx) - 1, Math.round(ty), 2, Math.round(by - ty)); g.fillStyle = '#8a7a64'; g.fillRect(Math.round(bx), Math.round(ty), 1, Math.round(by - ty));
    for (let z = 0; z < 4; z++) { const at = it.i + z * 16; if (cells[at] < 0) continue; const dr = drops.find(d => d.at === at); const [sx, sy] = proj(it.x, it.y, z + .5); const yy = sy - (dr ? dr.y : 0);
      const on = winLine && winLine.includes(at); if (on) { g.fillStyle = Math.sin(PP.time * 10) > 0 ? '#ffffff' : '#9fe0b0'; g.beginPath(); g.arc(sx, yy, 9, 0, 7); g.fill(); }
      g.drawImage(BEAD[cells[at]], Math.round(sx) - 7, Math.round(yy) - 7); if (at === lastMove && !winLine) { g.fillStyle = '#fff'; g.fillRect(Math.round(sx) - 1, Math.round(yy) - 11, 2, 2); } }
    if (false) {}
    if (hov && hgt[it.i] < 4) { const [sx, sy] = proj(it.x, it.y, hgt[it.i] + .5); g.globalAlpha = .45 + Math.sin(PP.time * 8) * .15; g.drawImage(BEAD[turn], Math.round(sx) - 7, Math.round(sy) - 7); g.globalAlpha = 1; }
  }
}
function drawWinLine() {
  if (!winLine) return; const pt = at => { const z = at >> 4, i = at & 15; return proj(i % 4, i >> 2, z + .5); };
  const a = pt(winLine[0]), b = pt(winLine[3]); g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
}
function draw() {
  g.fillStyle = '#20203a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2a4a'; for (let i = 0; i < 60; i++) g.fillRect((i * 83) % W, (i * 47) % 120, 1, 1);
  if (state === 'menu') {
    rotT += .004; drawScene();
    g.fillStyle = '#20203acc'; g.fillRect(0, 0, W, H);
    PP.text('CUBE FOUR', W / 2, 14, { a: 'c', s: 3, c: '#ffd23f', sh: '#1e1e2e' });
    PP.text('LINE UP FOUR BEADS IN ANY DIRECTION IN 3D', W / 2, 46, { a: 'c', c: '#fff' });
    for (let l = 0; l < 3; l++) { PP.button('VS CPU - ' + LEVELS[l].n, 96, 70 + l * 22, 128, 18); if (stats.wins[l]) PP.text('WON ' + stats.wins[l], 232, 76 + l * 22, { c: '#9fe0b0' }); }
    PP.button('2 PLAYERS', 96, 140, 128, 18);
    PP.text('TAP A ROD TO DROP A BEAD - SPIN WITH THE ARROWS', W / 2, 172, { a: 'c', c: '#ffffffaa' });
    return;
  }
  drawScene(); drawWinLine();
  const who = mode === 0 ? (turn ? 'CPU IS THINKING...' : 'YOUR TURN') : (turn ? 'YELLOW TO PLAY' : 'RED TO PLAY');
  if (state === 'play') { g.drawImage(BEAD[turn], 6, 6); PP.text(who, 24, 9, { c: COLS[turn][1], sh: '#000' }); }
  else { PP.text(msg, W / 2, 6, { a: 'c', s: 2, c: '#ffd23f', sh: '#000' }); PP.drawParts(); if (PP.button('MENU', 110, 178, 100, 16)) {} }
  PP.text('MOVES ' + moves, W - 6, 9, { a: 'r', c: '#ffffff88' });
  PP.button('<', 4, 180, 24, 16); PP.button('>', 292, 180, 24, 16);
  if (state === 'play') PP.text('SPIN', 34, 185, { c: '#ffffff66' });
}
cells = new Array(64).fill(-1); hgt = new Array(16).fill(0); [5, 6, 9, 10, 21, 0, 15, 22, 37].forEach((a, i) => { cells[a] = i % 2; hgt[a % 16]++; });
PP.loop(update, draw);

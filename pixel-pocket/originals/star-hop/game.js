/* Star Hop - an original Pixel Pocket Chinese checkers game */
const W = 320, H = 200;
PP.screen(W, H, '#2a2050');
const g = PP.x;
const LENS = [1, 2, 3, 4, 13, 12, 11, 10, 9, 10, 11, 12, 13, 4, 3, 2, 1];
const holes = [], at = {};
LENS.forEach((L, r) => { for (let k = 0; k < L; k++) { const x = -(L - 1) + 2 * k; let corner = '';
  if (r <= 3) corner = 'T'; else if (r >= 13) corner = 'B';
  else if (r <= 7) { const n = 8 - r; if (k < n) corner = 'UL'; else if (k >= L - n) corner = 'UR'; }
  else if (r >= 9) { const n = r - 8; if (k < n) corner = 'LL'; else if (k >= L - n) corner = 'LR'; }
  const h = { r, x, corner, id: holes.length }; holes.push(h); at[r + ',' + x] = h; } });
const OPP = { T: 'B', B: 'T', UL: 'LR', LR: 'UL', UR: 'LL', LL: 'UR' };
const APEX = { T: [0, 0], B: [16, 0], UL: [4, -12], UR: [4, 12], LL: [12, -12], LR: [12, 12] };
const DIRS = [[0, 2], [0, -2], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const nb = (h, d, m = 1) => at[(h.r + d[0] * m) + ',' + (h.x + d[1] * m)];
const dist = (a, r, x) => { const dr = Math.abs(a.r - r), dx = Math.abs(a.x - x); return dr + Math.max(0, (dx - dr) / 2); };
const COL = [['#3f7ad9', '#8fb8ff', '#1e3a7a'], ['#e0503a', '#ff9f80', '#7a2016'], ['#3fbf5a', '#9fffb0', '#1a6a2a']];
const mk = c => { const cv = document.createElement('canvas'); cv.width = cv.height = 10; const x = cv.getContext('2d');
  for (let y = 0; y < 10; y++) for (let i = 0; i < 10; i++) { const dx = i - 4.5, dy = y - 4.5, d = Math.hypot(dx, dy); if (d > 4.8) continue; const l = (-dx - dy) / 6; x.fillStyle = d > 4 ? '#1e1e2e' : l > .45 ? c[1] : l < -.3 ? c[2] : c[0]; x.fillRect(i, y, 1, 1); }
  x.fillStyle = '#fff'; x.fillRect(3, 2, 2, 1); return cv; };
const MARB = COL.map(mk);
const SX = h => W / 2 + h.x * 6.4 + 40, SY = h => 10 + h.r * 10.8;
let occ, players, turn, state = 'menu', mode = 0, sel = null, targets = {}, anim = null, wait = 0, moves, winner = -1, lastPath = null;
let stats = PP.load('star-hop', { wins: [0, 0], best: 0 });
const NAMES = () => mode === 2 ? ['BLUE', 'RED'] : mode === 1 ? ['YOU', 'RED', 'GREEN'] : ['YOU', 'CPU'];
function start(m) {
  mode = m; occ = new Array(holes.length).fill(-1);
  players = m === 1 ? [{ home: 'B', cpu: false }, { home: 'UL', cpu: true }, { home: 'UR', cpu: true }] : [{ home: 'B', cpu: false }, { home: 'T', cpu: m === 0 }];
  players.forEach((p, i) => { p.goal = OPP[p.home]; holes.forEach(h => { if (h.corner === p.home) occ[h.id] = i; }); });
  turn = 0; sel = null; targets = {}; anim = null; moves = 0; winner = -1; state = 'play'; lastPath = null; PP.sfx('click');
}
function reach(h) {
  const res = {};
  for (const d of DIRS) { const n = nb(h, d); if (n && occ[n.id] < 0) res[n.id] = [h, n]; }
  const seen = new Set([h.id]), q = [[h, [h]]];
  while (q.length) { const [c, path] = q.shift(); for (const d of DIRS) { const o = nb(c, d), t = nb(c, d, 2); if (o && t && occ[o.id] >= 0 && occ[t.id] < 0 && !seen.has(t.id)) { seen.add(t.id); const p = path.concat([t]); if (!res[t.id]) res[t.id] = p; q.push([t, p]); } } }
  delete res[h.id];
  // cannot leave the goal triangle once inside it
  const pl = players[turn]; if (h.corner === pl.goal) for (const k in res) if (holes[k].corner !== pl.goal) delete res[k];
  return res;
}
function doMove(path) {
  const from = path[0], to = path[path.length - 1], p = occ[from.id]; occ[from.id] = -1;
  anim = { p, path, t: 0 }; lastPath = path; sel = null; targets = {}; moves++;
}
function finishMove() {
  const { p, path } = anim; const to = path[path.length - 1]; occ[to.id] = p; anim = null; PP.sfx(path.length > 2 && path.some((h, i) => i && Math.abs(h.r - path[i - 1].r) === 2 || i && Math.abs(h.x - path[i - 1].x) === 4) ? 'coin' : 'tick');
  const pl = players[p]; if (holes.every(h => h.corner !== pl.goal || occ[h.id] === p)) { winner = p; state = 'over'; if (!pl.cpu) { if (mode !== 2) stats.wins[mode]++; PP.sfx('win'); } else PP.sfx('lose'); PP.save('star-hop', stats); return; }
  turn = (turn + 1) % players.length; wait = .35;
}
function score(p) { const a = APEX[players[p].goal]; let s = 0; holes.forEach(h => { if (occ[h.id] === p) s += dist(h, a[0], a[1]); }); return s; }
function cpuMove() {
  const p = turn, a = APEX[players[p].goal]; let best = null, bv = -1e9;
  const mine = holes.filter(h => occ[h.id] === p);
  const far = Math.max(...mine.map(h => dist(h, a[0], a[1])));
  for (const h of mine) { const r = reach(h); for (const k in r) { const t = holes[k]; const gain = dist(h, a[0], a[1]) - dist(t, a[0], a[1]); let v = gain * 10 + (dist(h, a[0], a[1]) === far ? 4 : 0) + Math.random(); if (players[p].home === h.corner) v += 3; if (t.corner === players[p].goal) v += 2; if (v > bv) { bv = v; best = r[k]; } } }
  if (best) doMove(best); else { turn = (turn + 1) % players.length; }
}
function holeAt(pt) { let b = null, bd = 6; for (const h of holes) { const d = Math.hypot(pt.x - SX(h), pt.y - SY(h)); if (d < bd) { bd = d; b = h; } } return b; }
const MUS_G = PP.genSong('star-hop', true);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'menu') { for (let m = 0; m < 3; m++) if (PP.tapped(16, 76 + m * 24, 112, 18)) start(m); return; }
  if (anim) { anim.t += dt * 7; if (anim.t >= anim.path.length - 1) finishMove(); return; }
  if (state === 'over') { if (PP.tapped(16, 150, 100, 18) || PP.hit('Enter')) state = 'menu'; return; }
  if (PP.tapped(4, 180, 50, 16)) { state = 'menu'; return; }
  if (players[turn].cpu) { wait -= dt; if (wait <= 0) cpuMove(); return; }
  if (!PP.ptr.hit) return; const h = holeAt(PP.ptr); if (!h) { sel = null; targets = {}; return; }
  if (sel && targets[h.id]) return doMove(targets[h.id]);
  if (occ[h.id] === turn) { sel = h; targets = reach(h); PP.sfx('click'); if (!Object.keys(targets).length) PP.sfx('tick'); } else { sel = null; targets = {}; }
}
const TRI = { T: '#3a3070', B: '#2c3a80', UL: '#3a2a60', UR: '#3a2a60', LL: '#3a2a60', LR: '#3a2a60' };
function drawBoard() {
  /* star shape */
  g.fillStyle = '#4a3a8a'; for (const h of holes) { g.beginPath(); g.arc(SX(h), SY(h), 8, 0, 7); g.fill(); }
  for (const h of holes) { let c = '#5a4aa0'; if (h.corner) { const ow = players ? players.findIndex(p => p.home === h.corner || p.goal === h.corner) : -1; c = ow >= 0 ? ['#4a6ac0', '#b05a6a', '#4a9a6a'][ow] : '#6a5ab0'; if (!players && (h.corner === 'B' || h.corner === 'T')) c = h.corner === 'B' ? '#4a6ac0' : '#b05a6a'; } g.fillStyle = c; g.beginPath(); g.arc(SX(h), SY(h) - 1, 6.5, 0, 7); g.fill(); }
  for (const h of holes) {
    let c = '#2a2050'; if (players && h.corner) { const owner = players.findIndex(p => p.goal === h.corner); if (owner >= 0) c = ['#24306a', '#5a2440', '#205040'][owner]; }
    g.fillStyle = c; g.fillRect(SX(h) - 2, SY(h) - 2, 4, 4); g.fillRect(SX(h) - 3, SY(h) - 1, 6, 2); g.fillRect(SX(h) - 1, SY(h) - 3, 2, 6);
  }
}
function draw() {
  g.fillStyle = '#2a2050'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a2a6a'; for (let i = 0; i < 50; i++) g.fillRect((i * 83) % W, (i * 47) % H, 1, 1);
  drawBoard();
  if (state === 'menu') {
    PP.text('STAR HOP', 72, 16, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('CHINESE CHECKERS', 72, 38, { a: 'c', c: '#fff' });
    PP.text('HOP YOUR MARBLES', 72, 52, { a: 'c', c: '#ffffffaa' }); PP.text('TO THE FAR POINT', 72, 61, { a: 'c', c: '#ffffffaa' });
    ['VS 1 CPU', 'VS 2 CPUS', '2 PLAYERS'].forEach((t, m) => { PP.button(t, 16, 76 + m * 24, 112, 18); });
    if (stats.wins[0] + stats.wins[1]) PP.text('WINS ' + (stats.wins[0] + stats.wins[1]), 72, 152, { a: 'c', c: '#9fe0b0' });
    holes.forEach(h => { if (h.corner === 'B' || h.corner === 'T') g.drawImage(MARB[h.corner === 'B' ? 0 : 1], SX(h) - 5, SY(h) - 6); });
    return;
  }
  if (lastPath && !anim) { g.strokeStyle = '#ffffff33'; g.lineWidth = 1; g.beginPath(); lastPath.forEach((h, i) => i ? g.lineTo(SX(h), SY(h)) : g.moveTo(SX(h), SY(h))); g.stroke(); }
  for (const k in targets) { const h = holes[k]; g.fillStyle = Math.sin(PP.time * 8) > 0 ? '#ffd23f' : '#fff0a0'; g.fillRect(SX(h) - 2, SY(h) - 2, 4, 4); }
  for (const h of holes) if (occ[h.id] >= 0) { const lift = sel === h ? 3 : 0; g.drawImage(MARB[occ[h.id]], SX(h) - 5, SY(h) - 6 - lift); }
  if (anim) { const i = Math.floor(anim.t), f = anim.t - i, a = anim.path[i], b = anim.path[Math.min(i + 1, anim.path.length - 1)]; const x = SX(a) + (SX(b) - SX(a)) * f, y = SY(a) + (SY(b) - SY(a)) * f - Math.sin(f * Math.PI) * 8; g.drawImage(MARB[anim.p], x - 5, y - 6); }
  /* side panel */
  const N = NAMES();
  PP.box(6, 6, 104, 20 + players.length * 12, '#00000055', '#00000088');
  PP.text('MOVE ' + (Math.floor(moves / players.length) + 1), 12, 10, { c: '#ffffffaa' });
  players.forEach((p, i) => { g.drawImage(MARB[i], 12, 22 + i * 12); PP.text(N[i] + '  ' + holes.filter(h => h.corner === p.goal && occ[h.id] === i).length + '/10', 26, 23 + i * 12, { c: turn === i && state === 'play' ? '#ffd23f' : '#fff' }); });
  if (state === 'play') { const p = players[turn]; PP.text(p.cpu ? N[turn] + ' IS MOVING...' : sel ? 'TAP A GLOWING SPOT' : (mode === 2 ? N[turn] + ': ' : '') + 'TAP A MARBLE', 8, 70, { c: COL[turn][1] }); PP.button('MENU', 4, 180, 50, 16); }
  else { PP.text(players[winner].cpu ? N[winner] + ' WINS' : mode === 2 ? N[winner] + ' WINS!' : 'YOU WIN!', 60, 110, { a: 'c', s: 2, c: '#ffd23f', sh: '#000' }); PP.text('IN ' + Math.ceil(moves / players.length) + ' MOVES', 60, 134, { a: 'c', c: '#fff' }); PP.button('MENU', 16, 150, 100, 18); }
}
PP.loop(update, draw);

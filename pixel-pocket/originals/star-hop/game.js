/* Star Hop - an original Pixel Pocket Chinese checkers game */
const W = 320, H = 200;
const g = ART.start(W, H, '#2a2050'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
const marbA = i => art('mb' + i, 42, 42, c => { const [f, l, d] = [['#4a8aff', '#c0e0ff', '#2444b0'], ['#ff5a5a', '#ffc8b8', '#b0283a'], ['#4ad86a', '#d0ffc8', '#1a8a4a']][i]; el(c, 21, 21, 19, 19, K); el(c, 21, 21, 16, 16, d); el(c, 21, 19, 15, 14, f); el(c, 25, 27, 8, 4, ART.mix(f, '#ffffff', .35)); c.strokeStyle = ART.mix(f, '#ffffff', .5); c.lineWidth = 2; c.beginPath(); c.arc(28, 14, 15, 1.9, 3.3); c.stroke(); el(c, 15, 13, 5, 4, l); el(c, 14, 12, 2, 2, '#ffffff'); });
const marb = (i, x, y, k = 1) => ART.put(marbA(i), x, y, k / 3);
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
function drawBoard() {
  still('sh' + (players ? players.length : 0), c => { ART.sky(c, 0, 0, 960, 600, '#2a2470', '#6a4ab0', 14); for (let k = 0; k < 70; k++) { const x = (k * 137) % 960, y = (k * 83) % 600; Q(c, x, y, k % 5 ? 2 : 4, k % 5 ? 2 : 4, 'rgba(255,255,255,.6)'); } for (const [x, y, r] of [[90, 470, 70], [900, 90, 60]]) { el(c, x, y, r, r, 'rgba(160,120,255,.16)'); el(c, x, y, r * .6, r * .6, 'rgba(200,160,255,.16)'); }
    const each = (r, q, dy = 0) => { for (const h of holes) el(c, SX(h) * 3, SY(h) * 3 + dy, r, r, q); }; each(29, 'rgba(10,6,40,.35)', 12); each(28, K, 4); each(28, K); each(25, '#a8602c', 5); each(25, '#e8a868'); each(20, '#f4bc80');
    const own = h => { if (!h.corner) return -1; if (players) return players.findIndex(p => p.home === h.corner || p.goal === h.corner); return h.corner === 'B' ? 0 : h.corner === 'T' ? 1 : -1; };
    for (const h of holes) { const o = own(h); if (o >= 0) el(c, SX(h) * 3, SY(h) * 3, 18, 18, ['#8ab8ff', '#ff9a8a', '#8aec9a'][o]); else if (h.corner) el(c, SX(h) * 3, SY(h) * 3, 18, 18, '#d8b0ff'); }
    for (const h of holes) { const o = own(h), x = SX(h) * 3, y = SY(h) * 3; el(c, x, y, 11, 11, ['#3a5ac8', '#c84a4a', '#3a9a5a'][o] || (h.corner ? '#8a5ac0' : '#a8602c')); el(c, x, y + 2, 9, 8, ['#2a3a90', '#90303a', '#286a40'][o] || (h.corner ? '#5a3a90' : '#7a4028')); el(c, x, y + 8, 6, 2, 'rgba(255,255,255,.4)'); } });
}
function draw() {
  ART.pace(); drawBoard();
  if (state === 'menu') {
    PP.text('STAR HOP', 64, 16, { a: 'c', s: 2.4, c: '#ffd23f', sh: K }); PP.text('CHINESE CHECKERS', 62, 40, { a: 'c', c: '#fff', sh: K });
    PP.text('HOP YOUR MARBLES', 60, 53, { a: 'c', c: '#d8d0ff' }); PP.text('TO THE FAR POINT', 60, 62, { a: 'c', c: '#d8d0ff' });
    ['VS 1 CPU', 'VS 2 CPUS', '2 PLAYERS'].forEach((t, m) => { PP.button(t, 16, 76 + m * 24, 112, 18, { fill: ['#8ae06a', '#ffd23f', '#8ad4ff'][m] }); });
    if (stats.wins[0] + stats.wins[1]) PP.text('WINS ' + (stats.wins[0] + stats.wins[1]), 72, 152, { a: 'c', c: '#c0ffb0', sh: K });
    holes.forEach((h, i) => { if (h.corner === 'B' || h.corner === 'T') marb(h.corner === 'B' ? 0 : 1, SX(h), SY(h) - 1.4 - Math.max(0, Math.sin(PP.time * 3 - i * .12)) * 1.6); });
    return;
  }
  if (lastPath && !anim) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.setLineDash([3, 2]); g.beginPath(); lastPath.forEach((h, i) => i ? g.lineTo(SX(h), SY(h)) : g.moveTo(SX(h), SY(h))); g.stroke(); g.setLineDash([]); }
  for (const k in targets) { const h = holes[k], p = Math.sin(PP.time * 5 + h.r) * .5; ART.glow(SX(h), SY(h), 10, '#ffe95a', .9); ART.puff(SX(h), SY(h), 4 + p, K); ART.puff(SX(h), SY(h), 3 + p, '#ffe95a'); }
  for (const h of holes) if (occ[h.id] >= 0) { const lift = sel === h ? 3 + Math.sin(PP.time * 7) : 0; if (lift) ART.shade(SX(h), SY(h) + 2, 6, 3, .35); marb(occ[h.id], SX(h), SY(h) - 1.4 - lift, lift ? 1.1 : 1); }
  if (anim) { const i = Math.floor(anim.t), f = anim.t - i, a = anim.path[i], b = anim.path[Math.min(i + 1, anim.path.length - 1)]; const x = SX(a) + (SX(b) - SX(a)) * f, y = SY(a) + (SY(b) - SY(a)) * f, z = Math.sin(f * Math.PI) * 8; ART.shade(x, y + 2, 6, 3, .35); marb(anim.p, x, y - 1.4 - z, 1.1); }
  /* side panel */
  const N = NAMES();
  ART.panel(6, 6, 104, 20 + players.length * 12, '#24285c');
  PP.text('MOVE ' + (Math.floor(moves / players.length) + 1), 12, 10, { c: '#c8d0ff' });
  players.forEach((p, i) => { if (turn === i && state === 'play') PP.rect(8, 20.4 + i * 12, 100, 12, 'rgba(255,255,255,.14)'); marb(i, 17, 26.6 + i * 12, .8); PP.text(N[i] + '  ' + holes.filter(h => h.corner === p.goal && occ[h.id] === i).length + '/10', 26, 23 + i * 12, { c: turn === i && state === 'play' ? '#ffd23f' : '#fff' }); });
  if (state === 'play') { const p = players[turn], tx = p.cpu ? N[turn] + ' IS MOVING...' : sel ? 'TAP A GLOWING SPOT' : (mode === 2 ? N[turn] + ': ' : '') + 'TAP A MARBLE'; PP.text(tx, 8, 70, { c: COL[turn][1], sh: K }); PP.button('MENU', 4, 180, 50, 16); }
  else { ART.panel(4, 104, 118, 40, '#24285c', '#ffd23f'); PP.text(players[winner].cpu ? N[winner] + ' WINS' : mode === 2 ? N[winner] + ' WINS!' : 'YOU WIN!', 63, 110, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('IN ' + Math.ceil(moves / players.length) + ' MOVES', 63, 131, { a: 'c', c: '#fff' }); PP.button('MENU', 16, 150, 100, 18); }
}
PP.loop(update, draw);

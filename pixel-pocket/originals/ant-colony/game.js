/* Ant Colony - an original Pixel Pocket game */
const W = 320, H = 180, TS = 6, GW = 54, GH = 30, SR = 5, ER = 6;
PP.screen(W, H, '#3a2414');
const g = PP.x, K = '#000';
let S = PP.load('ant-colony', { open: 1, stars: {}, best: {} });
const save = () => PP.save('ant-colony', S);
// n, goal, rocks, clay, sugar, beetle gap (0=none), beetle hp, food rate, roots, par secs, seed
const LV = [
  { n: 'BACK GARDEN', goal: 10, rk: 6, cl: 0, su: 3, bg: 0, bh: 3, fr: 3.5, rt: 0, par: 150, seed: 5 },
  { n: 'FLOWER BED', goal: 14, rk: 10, cl: 4, su: 5, bg: 0, bh: 3, fr: 3.8, rt: 0, par: 200, seed: 17 },
  { n: 'VEGETABLE PATCH', goal: 16, rk: 10, cl: 6, su: 4, bg: 40, bh: 3, fr: 3.6, rt: 0, par: 230, seed: 29 },
  { n: 'PICNIC LAWN', goal: 20, rk: 8, cl: 6, su: 3, bg: 32, bh: 3, fr: 2.4, rt: 0, par: 250, seed: 31 },
  { n: 'ROCKERY', goal: 18, rk: 22, cl: 12, su: 7, bg: 36, bh: 4, fr: 4, rt: 0, par: 270, seed: 43 },
  { n: 'OLD OAK', goal: 22, rk: 8, cl: 8, su: 5, bg: 30, bh: 4, fr: 3.4, rt: 1, par: 290, seed: 59 },
  { n: 'BEETLE HILL', goal: 22, rk: 12, cl: 8, su: 4, bg: 26, bh: 5, fr: 3.2, rt: 0, par: 360, seed: 61 },
  { n: 'GRAND COLONY', goal: 30, rk: 14, cl: 12, su: 6, bg: 24, bh: 5, fr: 3, rt: 1, par: 440, seed: 79 },
];
const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let state = 'menu', L = 0, G, mark, tre, seed, ants = [], eggs = [], foods = [], beetles = [], piles = [];
let food = 0, dug = 0, tm = 0, ended = 0, endT = 0, qx, qy, qhp = 6, ec, nextSoldier = false, fast = false, foodT = 0, beetT = 0, msgT = 0, rnd = Math.random, BOT = null;
let paint = -1, born = 0, lastP = null;
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const id = (c, r) => r * GW + c, inG = (c, r) => c >= 0 && c < GW && r >= 0 && r < GH;
const walk = (c, r) => inG(c, r) && (r === SR || (r >= ER && G[id(c, r)] === 0));
const cx = c => c * TS + TS / 2, cy = r => r * TS + TS / 2;
function cap() { return 4 + Math.floor(dug / 7); }
function pop() { return ants.length; }
function start(i) {
  L = i; const lv = LV[i]; rnd = rng(lv.seed * 4813 + 7);
  G = new Uint8Array(GW * GH); mark = new Uint8Array(GW * GH); tre = new Uint8Array(GW * GH); seed = new Float32Array(GW * GH);
  for (let r = ER; r < GH; r++) for (let c = 0; c < GW; c++) { G[id(c, r)] = 1; seed[id(c, r)] = rnd(); }
  ec = 18 + Math.floor(rnd() * 18);
  const blob = (t, n, sz) => { for (let k = 0; k < n; k++) { const c0 = Math.floor(rnd() * GW), r0 = ER + 3 + Math.floor(rnd() * (GH - ER - 3)); if (Math.abs(c0 - ec) < 5 && r0 < ER + 9) continue; for (let j = 0; j < sz; j++) { const c = c0 + Math.floor(rnd() * 3) - 1, r = r0 + Math.floor(rnd() * 3) - 1; if (inG(c, r) && r > ER + 1) G[id(c, r)] = t; } } };
  blob(3, lv.cl, 5); blob(2, lv.rk, 4);
  if (lv.rt) for (let k = 0; k < 3; k++) { let c = 6 + k * 18 + Math.floor(rnd() * 6), r = ER + 2; while (r < GH - 2) { if (Math.abs(c - ec) > 3 || r > ER + 8) G[id(c, r)] = 4; r++; c += Math.floor(rnd() * 3) - 1; c = Math.max(1, Math.min(GW - 2, c)); } }
  // start nest
  for (let r = ER; r < ER + 6; r++) G[id(ec, r)] = 0;
  for (let c = ec - 2; c <= ec + 2; c++) for (let r = ER + 6; r < ER + 8; r++) G[id(c, r)] = 0;
  qx = ec; qy = ER + 7;
  let k = 0; while (k < lv.su) { const c = Math.floor(rnd() * GW), r = ER + 3 + Math.floor(rnd() * (GH - ER - 4)); if (G[id(c, r)] === 1 && Math.abs(c - ec) + Math.abs(r - qy) > 6) { tre[id(c, r)] = 4 + Math.floor(rnd() * 4); k++; } }
  dug = 0; for (let i2 = 0; i2 < G.length; i2++) if (Math.floor(i2 / GW) >= ER && G[i2] === 0) dug++;
  ants = []; eggs = []; foods = []; beetles = []; piles = []; PP.parts.length = 0;
  for (let j = 0; j < 4; j++) addAnt(0);
  food = 3; tm = 0; ended = 0; endT = 0; qhp = 6; foodT = 1; beetT = lv.bg ? lv.bg + 30 : 0; msgT = 3; nextSoldier = false; born = 0;
  for (let j = 0; j < 2; j++) spawnFood();
  state = 'play'; PP.sfx('click');
}
function addAnt(type) { const a = { x: cx(qx + (Math.random() * 4 - 2 | 0)), y: cy(qy), path: [], st: 'idle', type, hp: type ? 5 : 2, t: 0, task: null, carry: 0, face: 1, step: 0, hitT: 0 }; ants.push(a); return a; }
function spawnFood() {
  if (foods.length >= 6) return; const c = 2 + Math.floor(rnd() * (GW - 4));
  if (foods.some(f => Math.abs(f.c - c) < 3)) return;
  const k = rnd(); foods.push({ c, amt: k < .5 ? 2 : k < .8 ? 4 : 6, kind: k < .5 ? 0 : k < .8 ? 1 : 2 });
}
function bfs(c0, r0, goal, lim = 9999) {
  const prev = new Int32Array(GW * GH).fill(-2), q = [id(c0, r0)]; prev[q[0]] = -1;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h], c = cur % GW, r = cur / GW | 0;
    if (goal(c, r)) { const p = []; let k = cur; while (k !== -1) { p.push(k); k = prev[k]; } p.reverse(); p.shift(); return p.map(v => [v % GW, v / GW | 0]); }
    if (h > lim) break;
    for (const [dx, dy] of D) { const nc = c + dx, nr = r + dy; if (walk(nc, nr) && prev[id(nc, nr)] === -2) { prev[id(nc, nr)] = cur; q.push(id(nc, nr)); } }
  }
  return null;
}
const cellOf = o => [Math.max(0, Math.min(GW - 1, Math.floor(o.x / TS))), Math.max(0, Math.min(GH - 1, Math.floor(o.y / TS)))];
const claimed = () => { const s = new Set(); for (const a of ants) if (a.st === 'dig' && a.task) s.add(a.task); return s; };
function reachMark(c, r, cl) { for (const [dx, dy] of D) { const k = id(c + dx, r + dy); if (inG(c + dx, r + dy) && mark[k] && G[k] && G[k] !== 2 && G[k] !== 4 && !cl.has(k)) return k; } return -1; }
function assign(a) {
  const [c, r] = cellOf(a);
  if (a.carry) { a.st = 'home'; a.path = bfs(c, r, (x, y) => x === qx && y === qy) || []; return; }
  if (a.type === 1) { // soldier
    const bs = beetles.filter(b => b.hp > 0);
    if (bs.length) { const p = bfs(c, r, (x, y) => bs.some(b => { const [bc, br] = cellOf(b); return bc === x && br === y; }), 2000); if (p) { a.st = 'hunt'; a.path = p.slice(0, 4); return; } }
    a.st = 'guard'; const gc = ec + (Math.random() * 6 - 3 | 0); a.path = (bfs(c, r, (x, y) => (x === gc || x === ec) && y === ER + 1) || []).slice(0, 8); a.t = 1 + Math.random() * 2; return;
  }
  const diggers = ants.filter(o => o.st === 'dig').length, workers = ants.filter(o => !o.type).length;
  const cl = claimed(); let anyMark = false; for (let i = 0; i < mark.length; i++) if (mark[i] && !cl.has(i)) { anyMark = true; break; }
  const wantDig = anyMark && (diggers < Math.ceil(workers * .6) || !foods.length);
  if (wantDig) { let tk = -1; const p = bfs(c, r, (x, y) => (tk = reachMark(x, y, cl)) >= 0); if (p) { a.st = 'dig'; a.task = tk; a.path = p; a.t = 0; return; } }
  if (foods.length) {
    const tgt = foods.filter(f => f.amt - ants.filter(o => o.task === f).length > 0);
    if (tgt.length) { let fd = null; const p = bfs(c, r, (x, y) => y === SR && (fd = tgt.find(f => f.c === x))); if (p) { a.st = 'forage'; a.task = fd; a.path = p; return; } }
  }
  // wander in nest
  a.st = 'idle'; a.task = null; a.t = .8 + Math.random(); const p = bfs(c, r, (x, y) => y >= ER && Math.abs(x - qx) <= 3 && Math.abs(y - qy) <= 2 && Math.random() < .2, 400); a.path = (p || []).slice(0, 5);
}
function moveAlong(o, sp, dt) {
  if (!o.path.length) return true;
  const [c, r] = o.path[0], tx = cx(c), ty = cy(r), dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
  if (dx) o.face = Math.sign(dx);
  const m = sp * dt; o.step += m;
  if (d <= m) { o.x = tx; o.y = ty; o.path.shift(); } else { o.x += dx / d * m; o.y += dy / d * m; }
  return !o.path.length;
}
PP.loop(update, render);
const MUS_G = PP.genSong('ant-colony', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  dt = Math.min(dt, .04); if (msgT > 0) msgT -= dt;
  if (!ended && !BOT) input();
  const n = fast ? 3 : 1; for (let k = 0; k < n; k++) step(dt);
}
function input() {
  const p = PP.ptr;
  if (p.hit && p.y >= ER * TS) { const c = Math.floor(p.x / TS), r = Math.floor(p.y / TS); if (inG(c, r) && G[id(c, r)]) paint = mark[id(c, r)] ? 0 : 1; else paint = -1; }
  if (p.down && paint >= 0) {
    const lp = lastP || p, n = Math.ceil(Math.hypot(p.x - lp.x, p.y - lp.y) / 2) + 1;
    for (let i = 0; i <= n; i++) { const x = lp.x + (p.x - lp.x) * i / n, y = lp.y + (p.y - lp.y) * i / n, c = Math.floor(x / TS), r = Math.floor(y / TS);
      if (r >= ER && inG(c, r) && G[id(c, r)] && G[id(c, r)] !== 2 && G[id(c, r)] !== 4 && mark[id(c, r)] !== paint) { mark[id(c, r)] = paint; if (paint) PP.sfx('tick'); } }
    lastP = { x: p.x, y: p.y };
  }
  if (!p.down) { paint = -1; lastP = null; }
}
function step(dt) {
  if (ended) { endT += dt; return; }
  const lv = LV[L]; tm += dt;
  foodT -= dt; if (foodT <= 0) { spawnFood(); foodT = lv.fr * (.7 + rnd() * .6); }
  if (lv.bg) { beetT -= dt; if (beetT <= 0) { const side = rnd() < .5; beetles.push({ x: side ? -4 : W + 4, y: cy(SR), path: [], hp: lv.bh + Math.floor(tm / 120), mx: lv.bh + Math.floor(tm / 120), t: 0, face: side ? 1 : -1, step: 0, hitT: 0 }); beetT = lv.bg * (.7 + rnd() * .6); PP.sfx('tick'); } }
  // eggs
  const cost = nextSoldier ? 6 : 3;
  if (food >= cost && pop() + eggs.length < cap() && eggs.length < 3) { food -= cost; const sl = [[-1, 0], [1, 0], [-2, 0], [2, 0], [0, 0]].find(s => !eggs.some(e => e.dx === s[0])) || [0, 0]; eggs.push({ t: 5, type: nextSoldier ? 1 : 0, dx: sl[0] }); }
  for (const e of eggs) { e.t -= dt; if (e.t <= 0) { const a = addAnt(e.type); a.x = cx(qx + e.dx); born++; PP.sfx('pop'); PP.floatText(e.type ? 'SOLDIER!' : 'NEW ANT!', cx(qx), cy(qy) - 8, e.type ? '#ff9a6a' : '#fff'); } }
  eggs = eggs.filter(e => e.t > 0);
  // ants
  for (const a of ants) {
    a.hitT -= dt;
    if (a.type === 1) { // fight
      const b = beetles.find(b => b.hp > 0 && Math.hypot(b.x - a.x, b.y - a.y) < 6);
      if (b) { if (a.hitT <= 0) { b.hp--; a.hitT = .6; PP.burst(b.x, b.y, 3, ['#fff', '#6a4a8a'], 30, .3, 0); PP.sfx('hit'); if (b.hp <= 0) { PP.burst(b.x, b.y, 10, ['#3a2a5a', '#6a4a8a', '#fff'], 50, .6, 60); PP.sfx('boom'); food += 2; PP.floatText('+2', b.x, b.y - 6, '#ffd23f'); } } continue; }
    }
    const spd = (a.type ? 17 : 15) * (a.carry ? .85 : 1);
    if (a.path.length) { moveAlong(a, spd, dt); if (a.type === 1 && a.st === 'hunt' && !a.path.length) a.st = 'idle'; continue; }
    if (a.st === 'dig') {
      const k = a.task, c = k % GW, r = k / GW | 0;
      if (!mark[k] || !G[k]) { a.st = 'idle'; a.task = null; assign(a); continue; }
      a.t += dt; a.face = Math.sign(cx(c) - a.x) || a.face;
      if (Math.random() < dt * 6) PP.burst(cx(c), cy(r), 1, [dirtCol(c, r)], 20, .3, 60);
      if (a.t >= (G[k] === 3 ? 3.2 : 1.1)) {
        G[k] = 0; mark[k] = 0; dug++; a.task = null; a.st = 'idle';
        if (tre[k]) { a.carry = tre[k]; tre[k] = 0; PP.sfx('coin'); PP.floatText('SUGAR!', cx(c), cy(r) - 6, '#fff'); }
        else PP.sfx('tick');
        assign(a);
      }
      continue;
    }
    if (a.st === 'forage') { const f = a.task; if (f && f.amt > 0) { f.amt--; a.carry = 1; if (f.amt <= 0) foods = foods.filter(o => o !== f); } a.task = null; assign(a); continue; }
    if (a.st === 'home') { const [c, r] = cellOf(a); if (c === qx && r === qy) { food += a.carry; PP.floatText('+' + a.carry, a.x, a.y - 6, '#ffd23f'); a.carry = 0; } assign(a); continue; }
    if (a.st === 'idle' || a.st === 'guard') { a.t -= dt; if (a.t <= 0) assign(a); else continue; }
    if (a.st === 'hunt') assign(a);
  }
  // beetles
  for (const b of beetles) {
    if (b.hp <= 0) continue; b.hitT -= dt; b.t -= dt;
    const vic = ants.find(a => Math.hypot(a.x - b.x, a.y - b.y) < 6);
    if (vic) { if (b.hitT <= 0) { vic.hp--; b.hitT = .9; PP.sfx('hit'); PP.burst(vic.x, vic.y, 4, ['#ff5a3a', '#fff'], 30, .3, 0); } continue; }
    if (Math.hypot(cx(qx) - b.x, cy(qy) - b.y) < 7) { if (b.hitT <= 0) { qhp--; b.hitT = 1.2; PP.sfx('hit'); PP.shake(3); if (qhp <= 0) { ended = 'fail'; PP.sfx('lose'); } } continue; }
    if (b.t <= 0 || !b.path.length) {
      b.t = 1; const [c, r] = cellOf(b);
      const p = bfs(c, r, (x, y) => ants.some(a => { const [ac, ar] = cellOf(a); return ac === x && ar === y; }), 260) || bfs(c, r, (x, y) => x === qx && y === qy);
      b.path = (p || []).slice(0, 6);
      if (b.x < 0) b.path = [[0, SR]]; if (b.x > W) b.path = [[GW - 1, SR]];
    }
    moveAlong(b, 9, dt);
  }
  beetles = beetles.filter(b => b.hp > 0);
  for (const a of ants) if (a.hp <= 0) { PP.burst(a.x, a.y, 6, ['#2a1a10', '#ff5a3a'], 40, .5, 60); PP.floatText('OH NO', a.x, a.y - 6, '#ff9a8a'); }
  ants = ants.filter(a => a.hp > 0);
  if (!ended && pop() >= lv.goal) { ended = 'win'; PP.sfx('win'); const st = 1 + (tm <= lv.par ? 1 : 0) + (tm <= lv.par * .75 ? 1 : 0); S.stars[L] = Math.max(S.stars[L] || 0, st); S.best[L] = Math.min(S.best[L] || 1e9, Math.round(tm)); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); }
  if (!ended && pop() === 0 && eggs.length === 0 && food < 3) { ended = 'fail'; PP.sfx('lose'); }
}
// ---------- render ----------
function dirtCol(c, r) { const d = (r - ER) / (GH - ER), v = seed[id(c, r)]; const b = [[150, 98, 58], [122, 78, 46], [96, 62, 38], [76, 48, 30]][Math.min(3, Math.floor(d * 4))]; const j = v < .15 ? -12 : v > .85 ? 10 : 0; return `rgb(${b[0] + j},${b[1] + j},${b[2] + j})`; }
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L];
  // sky
  for (let y = 0; y < ER * TS; y += 3) { const t = y / (ER * TS); PP.rect(0, y, W, 3, `rgb(${120 + t * 60 | 0},${190 + t * 30 | 0},${240})`); }
  PP.rect(40, 6, 22, 5, '#fff'); PP.rect(44, 3, 12, 4, '#fff'); PP.rect(200, 9, 28, 5, '#fff'); PP.rect(206, 5, 14, 5, '#fff');
  // grass line
  for (let c = 0; c < W; c += 2) { const h = 2 + ((c * 7) % 5 === 0 ? 2 : 0); PP.rect(c, ER * TS - h, 2, h, (c / 2) % 3 ? '#4aa83a' : '#3a8a2a'); }
  for (let k = 0; k < 6; k++) { const x = 14 + k * 53 + (k * 17) % 11; if (Math.abs(x - cx(ec)) < 10) continue; PP.rect(x, ER * TS - 9, 1, 7, '#3a8a2a'); PP.rect(x - 2, ER * TS - 12, 5, 3, ['#ff6a8a', '#ffd23f', '#fff', '#b07aff'][k % 4]); PP.rect(x, ER * TS - 11, 1, 1, '#ffd23f'); }
  // anthill mound
  PP.rect(cx(ec) - 9, ER * TS - 3, 18, 3, '#9a6a3a'); PP.rect(cx(ec) - 6, ER * TS - 5, 12, 2, '#9a6a3a'); PP.rect(cx(ec) - 2, ER * TS - 4, 4, 4, '#2a1a10');
  // soil
  for (let r = ER; r < GH; r++) for (let c = 0; c < GW; c++) {
    const k = id(c, r), t = G[k], x = c * TS, y = r * TS;
    if (t === 0) { PP.rect(x, y, TS, TS, '#4e321e'); continue; }
    if (t === 2) { PP.rect(x, y, TS, TS, dirtCol(c, r)); PP.rect(x, y, TS, TS, '#7a7a80'); PP.rect(x + 1, y + 1, 3, 2, '#9a9aa2'); PP.rect(x, y + 5, 6, 1, '#5a5a62'); continue; }
    if (t === 4) { PP.rect(x, y, TS, TS, dirtCol(c, r)); PP.rect(x + 1, y, 4, TS, '#6a4a2a'); PP.rect(x + 2, y, 1, TS, '#8a6a3a'); continue; }
    PP.rect(x, y, TS, TS, t === 3 ? '#a85a3a' : dirtCol(c, r));
    if (seed[k] > .7) PP.rect(x + (seed[k] * 40 % 4 | 0), y + (seed[k] * 90 % 4 | 0), 1, 1, t === 3 ? '#c87a5a' : '#b88a5a');
    if (t === 3) PP.rect(x, y + 2, 6, 1, '#8a4a2a');
    if (tre[k]) { PP.rect(x + 1, y + 1, 4, 4, 'rgba(255,255,255,.5)'); PP.rect(x + 2, y + 2, 2, 2, 'rgba(255,255,255,.8)'); }
    if (mark[k]) { const on = Math.sin(PP.time * 5 + c + r) > 0; g.strokeStyle = on ? '#ffe680' : '#c8a040'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, TS - 1, TS - 1); }
  }
  // tunnel edges
  for (let r = ER; r < GH; r++) for (let c = 0; c < GW; c++) if (G[id(c, r)] === 0) { if (r > ER && G[id(c, r - 1)]) PP.rect(c * TS, r * TS, TS, 1, '#2a180c'); if (r + 1 < GH && G[id(c, r + 1)]) PP.rect(c * TS, r * TS + TS - 1, TS, 1, '#6a4a2e'); }
  // nest
  g.globalAlpha = .25; g.fillStyle = '#ffb060'; g.beginPath(); g.arc(cx(qx), cy(qy), 14, 0, 7); g.fill(); g.globalAlpha = 1;
  for (const e of eggs) { const x = cx(qx + e.dx), y = cy(qy) + 2; PP.rect(x - 1, y - 1, 3, 2, e.type ? '#ffd0b0' : '#fff8e8'); if (e.t < 1.5 && Math.sin(PP.time * 20) > 0) PP.rect(x, y - 2, 1, 1, '#fff'); }
  drawQueen();
  // food
  for (const f of foods) { const x = cx(f.c), y = SR * TS + 4; if (f.kind === 0) { PP.rect(x - 2, y - 1, 4, 3, '#e8c87a'); PP.rect(x - 1, y - 2, 2, 1, '#f8e0a0'); } else if (f.kind === 1) { PP.rect(x - 2, y - 3, 5, 5, '#c82a4a'); PP.rect(x - 1, y - 2, 1, 1, '#ff8aa0'); PP.rect(x, y - 4, 1, 1, '#3a8a2a'); } else { PP.rect(x - 4, y - 2, 8, 4, '#f4f0e8'); PP.rect(x - 3, y - 3, 6, 1, '#fff'); PP.rect(x - 4, y + 1, 8, 1, '#c8c0b0'); } PP.text(String(f.amt), x, y - 12, { a: 'c', c: '#fff', sh: K }); }
  for (const a of ants) drawAnt(a);
  for (const b of beetles) drawBeetle(b);
  PP.drawParts();
  hud();
  if (msgT > 0) { PP.box(60, 70, 200, 40, 'rgba(20,12,6,.85)', '#c8a85a'); PP.text(lv.n, 160, 76, { a: 'c', s: 2, c: '#ffe680', sh: K }); PP.text('DRAG ON THE SOIL TO PLAN TUNNELS', 160, 92, { a: 'c', c: '#fff' }); PP.text('GROW TO ' + lv.goal + ' ANTS', 160, 101, { a: 'c', c: '#c8f0a0' }); }
  if (ended && endT > .6) endPanel();
}
function drawQueen() {
  const x = Math.round(cx(qx)), y = Math.round(cy(qy)) + 1, b = Math.sin(PP.time * 2) > 0 ? 1 : 0;
  PP.rect(x - 7, y - 2, 6, 4, '#6a3a1a'); PP.rect(x - 6, y - 3, 4, 1, '#8a5a2a');
  PP.rect(x - 1, y - 2, 3, 3, '#4a2a14'); PP.rect(x + 2, y - 3, 3, 3, '#4a2a14');
  PP.rect(x + 5, y - 5, 1, 2, '#4a2a14'); PP.rect(x + 3, y - 5 - b, 1, 2, '#4a2a14');
  PP.rect(x + 3, y - 2, 1, 1, '#fff'); PP.rect(x + 3, y - 6, 3, 1, '#ffd23f'); PP.rect(x + 3, y - 7, 1, 1, '#ffd23f'); PP.rect(x + 5, y - 7, 1, 1, '#ffd23f');
  for (let i = 0; i < 3; i++) PP.rect(x - 4 + i * 3, y + 1, 1, 2, '#2a1a10');
  if (qhp < 6) for (let i = 0; i < 6; i++) PP.rect(x - 6 + i * 2, y - 10, 1, 2, i < qhp ? '#ff5a4a' : '#3a2a2a');
}
function drawAnt(a) {
  const x = Math.round(a.x), y = Math.round(a.y) + 1, f = a.face, s = a.type === 1, leg = (a.step * .6 | 0) % 2;
  const col = s ? '#b8301a' : '#0a0604';
  PP.rect(x - 3 * f - (f < 0 ? 1 : 0), y - 2, 2, 2, col); PP.rect(x - 1, y - 2, 2, 2, col); PP.rect(x + f * 2 - (f < 0 ? 1 : 0), y - 3, 2, 2, col);
  if (s) PP.rect(x + f * 3 - (f < 0 ? 0 : 0), y - 3, 1, 1, '#ffd23f');
  PP.rect(x + f * 3, y - 5, 1, 2, col);
  PP.rect(x - 2, y, 1, 1, col); PP.rect(x + leg, y, 1, 1, col); PP.rect(x + 2 - leg, y, 1, 1, col);
  if (a.carry) PP.rect(x + f * 3 - 1, y - 5, 3, 2, a.carry > 1 ? '#fff' : '#e8c87a');
}
function drawBeetle(b) {
  const x = Math.round(b.x), y = Math.round(b.y) + 1, f = b.face, leg = (b.step * .5 | 0) % 2;
  PP.rect(x - 4, y - 5, 8, 5, '#3a2a5a'); PP.rect(x - 3, y - 6, 6, 1, '#4a3a7a'); PP.rect(x, y - 5, 1, 5, '#2a1a3a'); PP.rect(x - 2, y - 5, 2, 1, '#8a7ac0');
  PP.rect(x + f * 4 - (f < 0 ? 2 : 0), y - 4, 2, 3, '#2a1a3a'); PP.rect(x + f * 5 - (f < 0 ? 0 : -1) , y - 4, 1, 1, '#ff4a4a');
  for (let i = 0; i < 3; i++) PP.rect(x - 3 + i * 3, y, 1, 1 + ((i + leg) % 2), '#2a1a3a');
  if (b.hp < b.mx) { PP.rect(x - 4, y - 9, 8, 1, '#3a2a2a'); PP.rect(x - 4, y - 9, 8 * b.hp / b.mx, 1, '#ff5a4a'); }
}
function hud() {
  const lv = LV[L];
  PP.rect(0, 0, W, 11, 'rgba(0,0,0,.45)');
  PP.text('ANTS ' + pop() + '/' + lv.goal, 3, 3, { c: pop() >= lv.goal ? '#7aff8a' : '#fff' });
  PP.text('FOOD ' + food, 70, 3, { c: '#ffd23f' });
  PP.text('ROOM ' + cap(), 118, 3, { c: pop() + eggs.length >= cap() ? '#ff9a6a' : '#c8e8ff' });
  PP.text(PP.fmtTime(tm), 166, 3, { c: tm <= lv.par ? '#fff' : '#fcc' });
  if (!ended) {
    if (PP.button(nextSoldier ? 'SOLDIER 6' : 'WORKER 3', 200, 0, 58, 11, { fill: nextSoldier ? '#8a3a2a' : '#4a5a3a' })) { nextSoldier = !nextSoldier; PP.sfx('click'); }
    if (PP.button(fast ? '>>>' : '>', 260, 0, 26, 11, { fill: fast ? '#a07a1a' : '#445' })) fast = !fast;
    if (PP.button('II', W - 32, 0, 30, 11, { fill: '#445' })) state = 'menu';
  }
  if (pop() + eggs.length >= cap() && food >= 3 && !ended && Math.sin(PP.time * 4) > -.3) PP.text('NEED MORE ROOM - DIG MORE TUNNELS', 160, 14, { a: 'c', c: '#ffb06a', sh: K });
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.box(70, 40, 180, 104, '#2a1a10', '#c8a85a');
  PP.text(w ? 'COLONY GROWN!' : 'COLONY LOST', 160, 48, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { const st = 1 + (tm <= lv.par ? 1 : 0) + (tm <= lv.par * .75 ? 1 : 0); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#4a3a2a' }); PP.text('TIME ' + PP.fmtTime(tm), 160, 86, { a: 'c', c: '#fff' }); PP.text('3★ UNDER ' + PP.fmtTime(lv.par * .75), 160, 96, { a: 'c', c: '#c8b090' }); }
  else PP.text(qhp <= 0 ? 'THE BEETLES REACHED THE QUEEN' : 'NO ANTS LEFT', 160, 76, { a: 'c', c: '#fff' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 106, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 106, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('GARDENS', 110, 126, 100, 14, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  for (let y = 0; y < 60; y += 3) PP.rect(0, y, W, 3, `rgb(${120 + y},${190 + y / 3 | 0},240)`);
  for (let c = 0; c < W; c += 2) PP.rect(c, 56, 2, 4, (c / 2) % 3 ? '#4aa83a' : '#3a8a2a');
  for (let y = 60; y < H; y += 6) for (let x = 0; x < W; x += 6) PP.rect(x, y, 6, 6, ((x * 7 + y * 13) % 23) < 3 ? '#7a4e2e' : y > 120 ? '#6a4228' : '#8a5a36');
  // decorative tunnel with marching ants
  PP.rect(0, 160, W, 6, '#4e321e'); for (let i = 0; i < 9; i++) { const ax = (PP.time * 18 + i * 37) % (W + 20) - 10; drawAnt({ x: ax, y: 162, face: 1, type: i % 4 === 3 ? 1 : 0, step: PP.time * 30, carry: i % 3 === 0 ? 1 : 0 }); }
  PP.text('ANT COLONY', 160, 10, { a: 'c', s: 3, c: '#fff', sh: '#5a3a1a' });
  PP.text('DIG TUNNELS. GATHER FOOD. GROW YOUR COLONY.', 160, 36, { a: 'c', c: '#2a3a5a' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 30 + c * 66, y = 64 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 62, 42, { fill: op ? '#4a2e18' : '#2a1a10', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 31, y + 4, { a: 'c', s: 1.5, c: '#ffe680' }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 31, y + 16 + k * 8, { a: 'c', c: '#f0dcc0' }));
      for (let k = 0; k < 3; k++) PP.text('★', x + 21 + k * 10, y + 32, { a: 'c', c: k < st ? '#ffd23f' : '#5a4030' }); }
    else PP.text('LOCKED', x + 31, y + 18, { a: 'c', c: '#7a6050' });
  }
}

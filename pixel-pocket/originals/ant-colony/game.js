/* Ant Colony - an original Pixel Pocket game */
const W = 320, H = 180, TS = 6, GW = 54, GH = 30, SR = 5, ER = 6;
const g = ART.start(W, H, '#a8643f'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
const DRT = ['#d8905c', '#c47c4e', '#aa6644', '#8c523e'];
const lay = r => Math.min(3, Math.max(0, Math.floor((r - ER) / (GH - ER) * 4)));
function dirtCol(c, r) { return DRT[lay(r)]; }
/* the soil is one big picture; only squares that changed are painted again */
const soilC = document.createElement('canvas'); soilC.width = 972; soilC.height = 540; const sx9 = soilC.getContext('2d'); let soilG = null, soilK = null;
function soilCell(c, r) { const c9 = sx9, k = id(c, r), t = G[k], x = c * 18, y = r * 18, v = seed[k], at = (a, b) => inG(a, b) && b >= ER ? G[id(a, b)] : b < ER ? -1 : 1, same = (a, b) => at(a, b) === t || !inG(a, b); const q = DRT[Math.min(3, lay(r) + (v > .55 && lay(r) !== lay(r + 1) ? 1 : 0))];
  if (t === 0) { Q(c9, x, y, 18, 18, '#5a3450'); if (v > .5) Q(c9, x + 5, y + 7, 6, 3, '#6a4060'); const u = r > ER && at(c, r - 1) > 0, d = at(c, r + 1) > 0, l = at(c - 1, r) > 0, R9 = at(c + 1, r) > 0; if (u) { Q(c9, x, y, 18, 4, K); Q(c9, x, y + 4, 18, 3, '#48284a'); } if (l) { Q(c9, x, y, 4, 18, K); } if (R9) { Q(c9, x + 14, y, 4, 18, K); } if (d) { Q(c9, x, y + 14, 18, 4, K); Q(c9, x, y + 11, 18, 3, '#7a4a62'); } return; }
  Q(c9, x, y, 18, 18, t === 3 ? '#e87450' : q); if (t === 2) { Q(c9, x, y, 18, 18, '#98a0cc'); if (v > .5) Q(c9, x + 4, y + 6, 7, 4, '#b8c0e8'); if (!same(c, r - 1)) { Q(c9, x, y, 18, 4, K); Q(c9, x, y + 4, 18, 4, '#e8ecff'); } if (!same(c, r + 1)) { Q(c9, x, y + 14, 18, 4, K); Q(c9, x, y + 10, 18, 4, '#6a70a0'); } if (!same(c - 1, r)) Q(c9, x, y, 4, 18, K); if (!same(c + 1, r)) Q(c9, x + 14, y, 4, 18, K); return; }
  if (t === 4) { Q(c9, x, y, 18, 18, q); Q(c9, x + 1, y, 16, 18, K); Q(c9, x + 4, y, 10, 18, '#c88a52'); Q(c9, x + 4, y, 4, 18, '#f0be84'); if (v > .6) Q(c9, x + 6, y + 8, 6, 3, '#a0683a'); return; }
  const hi = ART.mix(t === 3 ? '#e87450' : q, '#ffffff', .22), lo = ART.mix(t === 3 ? '#e87450' : q, '#401040', .2); if (t === 3) { Q(c9, x, y + 5, 18, 3, lo); Q(c9, x, y + 13, 18, 2, hi); } if (v > .55) { const a = (v * 97 % 1) * 11, b = (v * 53 % 1) * 11; el(c9, x + 3 + a, y + 4 + b, 2.6, 2, v > .8 ? hi : lo); } if (v < .1) { el(c9, x + 9, y + 9, 5, 4, lo); el(c9, x + 8, y + 8, 4, 3, hi); }
  if (r === ER) { Q(c9, x, y, 18, 7, '#4ab84a'); Q(c9, x + 3, y + 7, 4, 4, '#4ab84a'); Q(c9, x + 12, y + 7, 3, 3, '#4ab84a'); }
  if (tre[k]) { tri(c9, [[x + 9, y + 1], [x + 17, y + 9], [x + 9, y + 17], [x + 1, y + 9]], K); tri(c9, [[x + 9, y + 4], [x + 14, y + 9], [x + 9, y + 14], [x + 4, y + 9]], '#ffffff'); tri(c9, [[x + 9, y + 9], [x + 14, y + 9], [x + 9, y + 14]], '#b8dcff'); } }
function soil() { const all = soilG !== G; if (all) { soilG = G; soilK = new Int8Array(GW * GH).fill(-1); } const ch = new Set(); for (let r = ER; r < GH; r++) for (let c = 0; c < GW; c++) { const k = id(c, r), v = G[k] * 2 + (tre[k] ? 1 : 0); if (soilK[k] !== v) { soilK[k] = v; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (inG(c + a, r + b) && r + b >= ER) ch.add(id(c + a, r + b)); } } for (const k of ch) soilCell(k % GW, k / GW | 0); g.drawImage(soilC, 0, 0, 324, 180); }
const aSky = () => still('asky', c => { ART.sky(c, 0, 0, 960, 540, '#4ab0ff', '#4ab0ff', 1); ART.sky(c, 0, 0, 960, 108, '#4ab0ff', '#d0f6ff', 7); for (const [x, y, k] of [[160, 34, 1], [660, 42, 1.1], [420, 24, .7], [880, 30, .8]]) for (const [a, b, r] of [[-24, 4, 13], [0, -4, 18], [24, 4, 14]]) el(c, x + a * k, y + b * k, r * 1.3 * k, r * .8 * k, '#ffffff'); for (let x = -20; x < 960; x += 74) { el(c, x, 112, 60, 34 + (x * 7) % 18, '#8ae0a0'); } for (let x = 0; x < 960; x += 6) { const h = 10 + ((x * 7) % 13); line(c, x + 3, 110, x + ((x * 5) % 9 - 4) + 3, 108 - h, x % 4 ? '#3aa84a' : '#6ad85a', 4); } });
const flwA = i => art('afl' + i, 42, 60, c => { const q = ['#ff6a9a', '#ffd23f', '#ffffff', '#b88aff'][i]; line(c, 21, 60, 21, 24, K, 8); line(c, 21, 60, 21, 24, '#3aa84a', 4); el(c, 30, 46, 9, 5, K); el(c, 30, 46, 6, 3, '#6ad85a'); for (const [o, z] of [[3, K], [0, q]]) for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; el(c, 21 + Math.cos(a) * 9, 18 + Math.sin(a) * 9, 7 + o, 7 + o, z); } el(c, 21, 18, 6, 6, K); el(c, 21, 18, 4, 4, i === 1 ? '#ff8a3a' : '#ffd23f'); });
const antA = (s, leg, cr) => art('ant' + s + leg + cr, 96, 78, c => { const q = s ? '#ff4a52' : '#ffb04a', l = ART.mix(q, '#ffffff', .45); for (const [x, d] of [[34, -1], [46, 1], [56, -1]]) for (const z of [[K, 8], [q, 4]]) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(x, 52); c.lineTo(x + d * leg * 5 - 4, 62); c.lineTo(x + d * leg * 9, 73); c.stroke(); } el(c, 21, 48, 19, 15, K); el(c, 21, 48, 15, 11, q); el(c, 17, 43, 8, 4, l); el(c, 45, 50, 12, 10, K); el(c, 45, 50, 8, 6, q); for (const x of [66, 78]) for (const z of [[K, 7], [q, 3]]) { c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(x, 26); c.quadraticCurveTo(x, 10, x + 10, 8); c.stroke(); } el(c, 69, 40, 21, 19, K); el(c, 69, 40, 17, 15, q); el(c, 63, 32, 8, 4, l); for (const x of [68, 81]) { el(c, x, 40, 5, 7, '#ffffff'); el(c, x + 1, 41, 3, 5, K); } if (s) { tri(c, [[86, 48], [96, 52], [86, 58]], K); Q(c, 52, 19, 34, 8, K); Q(c, 55, 21, 28, 4, '#ffd23f'); } else el(c, 62, 49, 4, 2.6, '#ff9ab0'); if (cr) { Q(c, 74, 2, 22, 20, K); Q(c, 77, 5, 16, 14, cr > 1 ? '#ffffff' : '#ffc860'); Q(c, 77, 5, 16, 4, cr > 1 ? '#d8f0ff' : '#fff0b0'); } });
const quA = () => art('aqu', 156, 108, c => { for (const x of [62, 78, 92]) { line(c, x, 78, x - 6, 102, K, 9); line(c, x, 78, x - 6, 100, '#a85a8a', 4); } el(c, 38, 66, 37, 27, K); el(c, 38, 66, 33, 23, '#c86aa0'); for (const x of [24, 40, 56]) { c.strokeStyle = '#8a3a70'; c.lineWidth = 4; c.beginPath(); c.ellipse(x - 8, 66, 8, 21, 0, -1.4, 1.4); c.stroke(); } el(c, 30, 52, 16, 6, '#ffb0d8'); el(c, 82, 68, 18, 16, K); el(c, 82, 68, 14, 12, '#c86aa0'); el(c, 116, 56, 29, 26, K); el(c, 116, 56, 25, 22, '#c86aa0'); el(c, 107, 44, 12, 5, '#ffb0d8'); for (const x of [112, 130]) { el(c, x, 56, 7, 9, '#ffffff'); el(c, x + 1, 58, 4, 6, K); el(c, x, 54, 1.6, 1.6, '#fff'); } el(c, 106, 68, 6, 4, '#ff8ab0'); c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.arc(122, 67, 5, .3, 2.8); c.stroke(); tri(c, [[92, 36], [88, 8], [103, 20], [116, 2], [129, 20], [144, 8], [140, 36]], K); tri(c, [[97, 32], [95, 17], [105, 26], [116, 10], [127, 26], [137, 17], [135, 32]], '#ffd23f'); el(c, 116, 27, 4, 4, '#ff4a5a'); });
const btlA = leg => art('btl' + leg, 108, 84, c => { for (const x of [30, 48, 66]) { const d = (x / 18 % 2 < 1 ? 1 : -1) * leg * 5; line(c, x, 60, x + d, 80, K, 9); line(c, x, 60, x + d, 78, '#8a5ad8', 4); } el(c, 48, 46, 43, 33, K); el(c, 48, 46, 39, 29, '#7a4ae0'); el(c, 38, 30, 20, 8, '#c0a0ff'); line(c, 50, 18, 44, 74, K, 3); for (const [x, y] of [[28, 50], [66, 44], [60, 60]]) el(c, x, y, 6, 5, '#5a2ab0'); el(c, 88, 52, 19, 17, K); el(c, 88, 52, 15, 13, '#5a3a9a'); el(c, 92, 48, 6, 6, '#ffffff'); el(c, 94, 49, 3, 4, '#ff3a3a'); line(c, 82, 38, 98, 43, K, 4); tri(c, [[98, 58], [108, 62], [97, 67]], '#ffffff'); });
const fdA = k => art('afd' + k, 60, 60, c => { if (k === 0) { tri(c, [[8, 44], [14, 24], [34, 16], [52, 28], [52, 46], [34, 54], [16, 54]], K); tri(c, [[13, 43], [18, 27], [34, 21], [47, 31], [47, 43], [33, 49], [18, 49]], '#ffc868'); tri(c, [[13, 43], [18, 27], [34, 21], [30, 32]], '#fff0b0'); } if (k === 1) { el(c, 30, 36, 22, 21, K); el(c, 30, 36, 18, 17, '#ff4a6a'); el(c, 23, 29, 6, 5, '#ffc0c8'); for (const [x, y] of [[34, 34], [26, 42], [38, 44]]) el(c, x, y, 2, 2.6, '#ffe27a'); tri(c, [[14, 18], [30, 8], [46, 18], [30, 26]], K); tri(c, [[20, 18], [30, 12], [40, 18], [30, 22]], '#5ad05a'); } if (k === 2) { tri(c, [[2, 28], [30, 14], [58, 28], [58, 48], [2, 48]], K); Q(c, 5, 36, 50, 9, '#ffe0a0'); Q(c, 5, 32, 50, 4, '#ff6a8a'); tri(c, [[6, 29], [30, 18], [54, 29], [54, 33], [6, 33]], '#ffffff'); el(c, 30, 15, 6, 6, K); el(c, 30, 15, 4, 4, '#ff3a5a'); } });
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L];
  ART.pace(); aSky();
  for (let k = 0; k < 6; k++) { const x = 14 + k * 53 + (k * 17) % 11; if (Math.abs(x - cx(ec)) < 14) continue; g.save(); g.translate(x, ER * TS + 1); g.rotate(Math.sin(PP.time * 1.5 + k) * .06); g.drawImage(flwA(k % 4), -5, -15, 10.5, 15); g.restore(); }
  soil(); g.drawImage(art('mnd', 120, 42, c => { tri(c, [[2, 42], [24, 16], [48, 6], [72, 6], [96, 16], [118, 42]], K); tri(c, [[9, 42], [28, 19], [49, 10], [71, 10], [92, 19], [111, 42]], '#d8905c'); tri(c, [[9, 42], [28, 19], [49, 10], [52, 20], [34, 42]], '#f4be8a'); el(c, 60, 12, 13, 5, K); Q(c, 48, 13, 24, 30, K); }), cx(ec) - 20, ER * TS - 9, 40, 14);
  g.lineWidth = 1; for (let k = 0; k < mark.length; k++) if (mark[k] && G[k]) { const x = k % GW * TS, y = (k / GW | 0) * TS; PP.rect(x, y, TS, TS, 'rgba(255,224,90,' + (.38 + Math.sin(PP.time * 5 + x + y) * .12) + ')'); PP.rect(x + 2, y + 2, 2, 2, '#fff8c0'); }
  // nest
  ART.glow(cx(qx), cy(qy), 26, '#ffc86a', .6);
  for (const e of eggs) { const x = cx(qx + e.dx), y = cy(qy) + 2; ART.put(art('aeg' + (e.type ? 1 : 0), 30, 36, c => { el(c, 15, 19, 14, 16, K); el(c, 15, 19, 10, 12, e.type ? '#ffb0a0' : '#fff8e8'); el(c, 11, 14, 3, 4, '#ffffff'); }), x, y - 1, .16, { rot: e.t < 1.5 ? Math.sin(PP.time * 20) * .25 : .15 }); }
  drawQueen();
  // food
  for (const f of foods) { const x = cx(f.c), y = SR * TS + 4; ART.put(fdA(f.kind), x, y - [1, 1.6, 1.2][f.kind], [.15, .16, .2][f.kind], {}); PP.text(String(f.amt), x, y - 14, { a: 'c', c: '#fff', sh: K }); }
  for (const a of ants) drawAnt(a);
  for (const b of beetles) drawBeetle(b);
  LIVE.air('dust'); PP.drawParts();
  hud();
  if (msgT > 0) { ART.panel(60, 68, 200, 44, '#24285c', '#ffd23f'); PP.text(lv.n, 160, 76, { a: 'c', s: 2, c: '#ffe680', sh: K }); PP.text('DRAG ON THE SOIL TO PLAN TUNNELS', 160, 92, { a: 'c', c: '#fff' }); PP.text('GROW TO ' + lv.goal + ' ANTS', 160, 101, { a: 'c', c: '#c8f0a0' }); }
  if (ended && endT > .6) endPanel();
}
function drawQueen() {
  const x = cx(qx), y = cy(qy) + 1, b = Math.sin(PP.time * 2.4); ART.put(quA(), x, y - 3.4, .125, { sy: 1 + b * .03, sx: 1 - b * .02 });
  if (qhp < 6) for (let i = 0; i < 6; i++) ART.heart(x - 12 + i * 5, y - 13, i < qhp, .4);
}
function drawAnt(a) { const s = a.type === 1, mv = (a.path && a.path.length) || !a.path; ART.put(antA(s ? 1 : 0, mv && (a.step * .6 | 0) % 2 ? 1 : -1, a.carry ? (a.carry > 1 ? 2 : 1) : 0), a.x, a.y - .6 - (mv ? Math.abs(Math.sin(a.step * .9)) * .4 : 0), s ? .125 : .112, { flip: a.face < 0 }); }
function drawBeetle(b) { ART.put(btlA((b.step * .5 | 0) % 2 ? 1 : -1), b.x, b.y - 1.6, .125, { flip: b.face < 0 }); if (b.hp < b.mx) { PP.rect(b.x - 6, b.y - 11, 12, 3, K); PP.rect(b.x - 5.2, b.y - 10.2, 10.4 * b.hp / b.mx, 1.4, '#ff5a4a'); } }
function hud() {
  const lv = LV[L];
  PP.rect(0, 0, W, 13, K); PP.rect(0, 0, W, 12, '#24285c'); PP.rect(0, 0, W, 1.2, '#7a8ad8');
  PP.text('ANTS ' + pop() + '/' + lv.goal, 3, 3, { c: pop() >= lv.goal ? '#7aff8a' : '#fff' });
  PP.text('FOOD ' + food, 70, 3, { c: '#ffd23f' });
  PP.text('ROOM ' + cap(), 118, 3, { c: pop() + eggs.length >= cap() ? '#ff9a6a' : '#c8e8ff' });
  PP.text(PP.fmtTime(tm), 166, 3, { c: tm <= lv.par ? '#fff' : '#fcc' });
  if (!ended) {
    if (PP.button(nextSoldier ? 'SOLDIER 6' : 'WORKER 3', 200, 0, 58, 11, { fill: nextSoldier ? '#ff9a7a' : '#8ae06a' })) { nextSoldier = !nextSoldier; PP.sfx('click'); }
    if (PP.button(fast ? '>>>' : '>', 260, 0, 26, 11, { fill: fast ? '#ffc27a' : '#c4cce8' })) fast = !fast;
    if (PP.button('II', W - 32, 0, 30, 11, { fill: '#c4cce8' })) state = 'menu';
  }
  if (pop() + eggs.length >= cap() && food >= 3 && !ended && Math.sin(PP.time * 4) > -.3) PP.text('NEED MORE ROOM - DIG MORE TUNNELS', 160, 14, { a: 'c', c: '#ffb06a', sh: K });
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.4)'); ART.panel(70, 38, 180, 106, '#24285c'); PP.rect(71, 39, 178, 21, w ? '#8ae06a' : '#ffb0a0'); PP.text(w ? 'COLONY GROWN!' : 'COLONY LOST', 160, 42.6, { a: 'c', s: 2, c: K });
  if (w) { const st = 1 + (tm <= lv.par ? 1 : 0) + (tm <= lv.par * .75 ? 1 : 0); for (let i = 0; i < 3; i++) ART.star(136 + i * 24, 73, i < st, .95); PP.text('TIME ' + PP.fmtTime(tm), 160, 86, { a: 'c', c: '#fff' }); PP.text('THREE STARS UNDER ' + PP.fmtTime(lv.par * .75), 160, 96, { a: 'c', c: '#c8d0ff' }); }
  else PP.text(qhp <= 0 ? 'THE BEETLES REACHED THE QUEEN' : 'NO ANTS LEFT', 160, 76, { a: 'c', c: '#fff' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 106, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 106, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('GARDENS', 110, 126, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); still('amn', c => { ART.sky(c, 0, 0, 960, 180, '#4ab0ff', '#d0f6ff', 8); for (const [x, y, k] of [[110, 60, 1.3], [840, 70, 1.4]]) for (const [a, b, r] of [[-24, 4, 13], [0, -4, 18], [24, 4, 14]]) el(c, x + a * k, y + b * k, r * 1.3 * k, r * .8 * k, '#ffffff'); for (let x = 0; x < 960; x += 6) { const h = 12 + ((x * 7) % 15); line(c, x + 3, 178, x + ((x * 5) % 9 - 4) + 3, 172 - h, x % 4 ? '#3aa84a' : '#6ad85a', 4); } for (let k = 0; k < 4; k++) { Q(c, 0, 174 + k * 92, 960, 100, DRT[k]); if (k) for (let x = 0; x < 960; x += 26) el(c, x, 176 + k * 92, 20, 7, DRT[k]); } Q(c, 0, 172, 960, 9, '#4ab84a'); for (let x = 0; x < 960; x += 34) Q(c, x, 180, 14, 6, '#4ab84a'); for (let k = 0; k < 90; k++) { const x = (k * 197) % 960, y = 196 + (k * 67) % 260, q = DRT[Math.min(3, Math.floor((y - 174) / 92))]; el(c, x, y, 6, 4, ART.mix(q, k % 2 ? '#ffffff' : '#401040', .2)); } Q(c, 0, 468, 960, 48, K); Q(c, 0, 473, 960, 38, '#5a3450'); Q(c, 0, 503, 960, 8, '#7a4a62'); });
  for (let i = 0; i < 9; i++) { const ax = (PP.time * 18 + i * 37) % (W + 20) - 10; drawAnt({ x: ax, y: 164.4, face: 1, type: i % 4 === 3 ? 1 : 0, step: PP.time * 30, carry: i % 3 === 0 ? 1 : 0 }); }
  ART.title(['ANT COLONY'], 8, ['#ffe95a'], PP.time, 3);
  PP.text('DIG TUNNELS. GATHER FOOD. GROW YOUR COLONY.', 160, 37, { a: 'c', c: '#ffffff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 4, r = Math.floor(i / 4), x = 30 + c * 66, y = 64 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 62, 42, { fill: '#ffe8c0', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 31, y + 4, { a: 'c', s: 1.5, c: K }); PP.wrap(LV[i].n, 60).forEach((s, k) => PP.text(s, x + 31, y + 16 + k * 8, { a: 'c', c: '#6a3a2a' }));
      for (let k = 0; k < 3; k++) ART.star(x + 21 + k * 10, y + 35.4, k < st, .42); }
    else PP.button('LOCKED', x, y, 62, 42, { disabled: true });
  }
}

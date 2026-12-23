/* Plank Bridge - an original Pixel Pocket game */
const W = 320, H = 180, GS = 12, DECK = 96;
const g = ART.start(W, H, '#7ac8f0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('plank-bridge', { open: 1, stars: {}, best: {} });
const save = () => PP.save('plank-bridge', S);
// levels: left edge col, right edge col (grid units from x=0), extra anchors [col,row], vehicle, budget, par
const LV = [
  { n: 'LITTLE CREEK', L: 10, R: 16, an: [], veh: 'cart', budget: 1700, par: 1300 },
  { n: 'FOX GULLY', L: 9, R: 17, an: [[9, 10], [17, 10]], veh: 'cart', budget: 2500, par: 1950 },
  { n: 'MILL STREAM', L: 8, R: 18, an: [[8, 10], [18, 10]], veh: 'truck', budget: 3100, par: 2400 },
  { n: 'ROCKY PASS', L: 7, R: 19, an: [[13, 12], [7, 10], [19, 10]], veh: 'truck', budget: 4000, par: 3100 },
  { n: 'DEEP RAVINE', L: 7, R: 19, an: [[7, 11], [19, 11]], veh: 'truck', budget: 3900, par: 3000 },
  { n: 'TWIN ROCKS', L: 5, R: 21, an: [[10, 12], [16, 12], [5, 10], [21, 10]], veh: 'bus', budget: 5400, par: 4200 },
  { n: 'WIDE RIVER', L: 5, R: 21, an: [[13, 13], [5, 11], [21, 11]], veh: 'bus', budget: 5400, par: 4200 },
  { n: 'GRAND CANYON', L: 4, R: 22, an: [[4, 11], [22, 11]], veh: 'bus', budget: 5700, par: 4400 },
];
const MAT = { road: { c: '#b07a44', c2: '#7a5028', cost: 9, lim: 12000, w: 3 }, beam: { c: '#d8a060', c2: '#8a5a30', cost: 6, lim: 12000, w: 2 } };
const VEH = { cart: { m: 2.2, w: 16, sp: 26 }, truck: { m: 3.6, w: 22, sp: 24 }, bus: { m: 5, w: 28, sp: 22 } };
const MAXL = 4.3 * GS;
let state = 'menu', L, lv, nodes, mems, tool = 'road', pick = null, mode = 'edit', sim, veh, t, ended, endT, hist = [], BOT = null, msgT, hover = null;
function anchorsOf(l) { const a = [[l.L, DECK / GS], [l.R, DECK / GS]].concat(l.an); return a.map(([c, r]) => ({ x: c * GS, y: r * GS, fix: 1 })); }
function load(i) { L = i; lv = LV[i]; nodes = anchorsOf(lv); mems = []; hist = []; pick = null; mode = 'edit'; ended = 0; state = 'play'; msgT = 4; PP.sfx('click'); }
function cost() { let c = 0; for (const m of mems) c += Math.round(len(m) / GS * MAT[m.t].cost * 10); return c; }
function len(m) { return Math.hypot(nodes[m.b].x - nodes[m.a].x, nodes[m.b].y - nodes[m.a].y); }
function nodeAt(x, y) { return nodes.findIndex(n => Math.hypot(n.x - x, n.y - y) < 5); }
function snap(x, y) { return { x: Math.round(x / GS) * GS, y: Math.round(y / GS) * GS }; }
function solid(x, y) { return (x <= lv.L * GS && y >= DECK) || (x >= lv.R * GS && y >= DECK) || lv.an.some(([c, r]) => false); }
function addMember(a, b, tp) {
  if (a === b) return false; if (mems.some(m => (m.a === a && m.b === b) || (m.a === b && m.b === a))) return false;
  if (Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y) > MAXL + .1) return false;
  mems.push({ a, b, t: tp }); return true;
}
function tapEdit(px, py) {
  if (py < 14 || py > 152) return;
  const p = snap(px, py); let i = nodeAt(p.x, p.y);
  if (tool === 'erase') { // remove member nearest tap
    let best = -1, bd = 6; mems.forEach((m, k) => { const d = segDist(px, py, nodes[m.a], nodes[m.b]); if (d < bd) { bd = d; best = k; } });
    if (best >= 0) { hist.push(JSON.stringify({ nodes, mems })); mems.splice(best, 1); cleanup(); PP.sfx('pop'); } return;
  }
  if (pick === null) { if (i >= 0) { pick = i; PP.sfx('tick'); } return; }
  const a = nodes[pick];
  if (Math.hypot(p.x - a.x, p.y - a.y) > MAXL + .1) { // too far: clamp toward
    PP.sfx('tick'); PP.floatText('TOO LONG', px, py - 8, '#ff8a6a'); return; }
  if (p.y >= DECK && (p.x <= lv.L * GS || p.x >= lv.R * GS) && i < 0) { PP.floatText('ROCK', px, py - 8, '#ccc'); return; }
  hist.push(JSON.stringify({ nodes, mems }));
  if (i < 0) { nodes.push({ x: p.x, y: p.y }); i = nodes.length - 1; }
  if (i === pick) { pick = null; return; }
  if (addMember(pick, i, tool)) { PP.sfx('click'); if (cost() > lv.budget) PP.floatText('OVER BUDGET', px, py - 10, '#ff6a6a'); }
  pick = i;
}
function cleanup() { // drop orphan free nodes
  const used = new Set(); mems.forEach(m => { used.add(m.a); used.add(m.b); });
  const keep = nodes.map((n, k) => n.fix || used.has(k)); const map = []; let j = 0; const nn = [];
  nodes.forEach((n, k) => { if (keep[k]) { map[k] = j++; nn.push(n); } });
  mems = mems.map(m => ({ ...m, a: map[m.a], b: map[m.b] })); nodes = nn; pick = null;
}
function segDist(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; let u = ((px - a.x) * dx + (py - a.y) * dy) / l2; u = Math.max(0, Math.min(1, u)); return Math.hypot(a.x + dx * u - px, a.y + dy * u - py); }
function undo() { if (!hist.length) return; const h = JSON.parse(hist.pop()); nodes = h.nodes; mems = h.mems; pick = null; PP.sfx('pop'); }
// ---------- simulation ----------
function test() {
  if (cost() > lv.budget) { PP.floatText('OVER BUDGET!', 160, 80, '#ff6a6a'); PP.sfx('hit'); return; }
  sim = { p: nodes.map(n => ({ x: n.x, y: n.y, ox: n.x, oy: n.y, fix: n.fix, fx: 0, fy: 0 })), m: mems.map(m => ({ a: m.a, b: m.b, t: m.t, r: len(m), s: 0, broke: 0 })) };
  const V = VEH[lv.veh]; veh = { x: lv.L * GS - 40, y: DECK, vy: 0, fall: 0, ang: 0, m: V.m, w: V.w, sp: V.sp, done: 0, wait: .6 };
  mode = 'test'; t = 0; ended = 0; endT = 0; pick = null; PP.sfx('power');
}
function roadUnder(x) {
  let best = null;
  for (const m of sim.m) { if (m.broke || m.t !== 'road') continue; const a = sim.p[m.a], b = sim.p[m.b]; const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x); if (x < x0 - .5 || x > x1 + .5 || x1 - x0 < 1) continue;
    const u = (x - a.x) / (b.x - a.x), y = a.y + (b.y - a.y) * u; if (!best || y < best.y) if (Math.abs(y - veh.y) < 10 || !best) best = { m, u, y, a, b }; }
  return best;
}
function step(dt) {
  const P = sim.p, M = sim.m, GR = 160;
  // vehicle
  if (veh.wait > 0) veh.wait -= dt;
  else if (!veh.fall && !veh.done) veh.x += veh.sp * dt;
  let load = null;
  if (!veh.fall) {
    if (veh.x <= lv.L * GS) { veh.y = DECK; veh.ang = 0; }
    else if (veh.x >= lv.R * GS) { veh.y = DECK; veh.ang = 0; if (veh.x > lv.R * GS + 30) { veh.done = 1; } }
    else { const r = roadUnder(veh.x); if (!r) { veh.fall = 1; veh.vy = 0; PP.sfx('lose'); } else { veh.y = r.y; veh.ang = Math.atan2(r.b.y - r.a.y, r.b.x - r.a.x); if (r.b.x < r.a.x) veh.ang += Math.PI; load = r; } }
  } else { veh.vy += 300 * dt; veh.y += veh.vy * dt; veh.x += veh.sp * .5 * dt; veh.ang += dt * 2; }
  // verlet
  for (const p of P) { if (p.fix) continue; const vx = (p.x - p.ox) * .995, vy = (p.y - p.oy) * .995; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + GR * dt * dt; }
  if (load) { const f = veh.m * GR * dt * dt; const a = P[load.m.a], b = P[load.m.b], u = (veh.x - a.x) / (b.x - a.x); if (!a.fix) a.y += f * (1 - u); if (!b.fix) b.y += f * u; }
  for (const m of M) m.acc = 0;
  for (let it = 0; it < 24; it++) for (const m of M) { if (m.broke) continue; const a = P[m.a], b = P[m.b]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, diff = (d - m.r) / d; m.acc += Math.abs(d - m.r);
    const wa = a.fix ? 0 : b.fix ? 1 : .5, wb = b.fix ? 0 : a.fix ? 1 : .5; a.x += dx * diff * wa; a.y += dy * diff * wa; b.x -= dx * diff * wb; b.y -= dy * diff * wb; }
  for (const m of M) { if (m.broke) continue; const a = P[m.a], b = P[m.b]; m.sf = (m.sf || 0) * .85 + m.acc / (dt * dt) * .15; m.s = m.sf / MAT[m.t].lim;
    if (m.s > 1) { m.broke = 1; PP.sfx('boom'); PP.shake(3); PP.burst((a.x + b.x) / 2, (a.y + b.y) / 2, 8, ['#b07a44', '#7a5028', '#d8a060'], 40, .7, 120); } }
  // ground floor for loose nodes
  for (const p of P) if (p.y > 172) { p.y = 172; }
}
PP.loop(update, render);
const MUS_G = PP.genSong('plank-bridge', true);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  if (msgT > 0) msgT -= dt;
  if (mode === 'test') {
    const n = 3; for (let k = 0; k < n; k++) step(dt / n);
    t += dt;
    if (!ended) {
      if (veh.done) { ended = 'win'; win(); }
      else if (veh.fall && veh.y > 190) { ended = 'fail'; }
      else if (t > 30) ended = 'fail';
    } else endT += dt;
    if (BOT) BOT();
    return;
  }
  if (BOT) { BOT(); return; }
  const p = PP.ptr; hover = p.y > 14 && p.y < 152 ? snap(p.x, p.y) : null;
  if (p.hit && p.y > 14 && p.y < 152) tapEdit(p.x, p.y);
}
function win() {
  const c = cost(), st = c <= lv.par ? 3 : c <= (lv.par + lv.budget) / 2 ? 2 : 1;
  S.stars[L] = Math.max(S.stars[L] || 0, st); if (!S.best[L] || c < S.best[L]) S.best[L] = c; if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); PP.sfx('win');
}
// ---------- render ----------
const clfA = art('pbc', 288, 252, c => { const r = ART.rnd(12); Q(c, 0, 0, 288, 252, '#b0744c'); for (let y = 0; y < 252; y += 28) for (let x = -20 + (y / 28 % 2) * 24; x < 288; x += 48) { const w = 42 + r() * 4, q = r(); tri(c, [[x + 4, y + 2], [x + w - 4, y + 3], [x + w, y + 14], [x + w - 6, y + 25], [x + 6, y + 26], [x, y + 13]], q > .5 ? '#c88a5c' : '#bc7e52'); tri(c, [[x + 4, y + 2], [x + w - 4, y + 3], [x + w - 8, y + 8], [x + 8, y + 9]], '#e4ac7c'); line(c, x + 6, y + 26, x + w - 6, y + 25, '#7a4a3c', 2); } });
const pilA = art('pbp', 72, 240, c => { tri(c, [[14, 0], [58, 0], [72, 240], [0, 240]], K); tri(c, [[17, 3], [55, 3], [68, 240], [4, 240]], '#a8a0c0'); tri(c, [[17, 3], [30, 3], [22, 240], [4, 240]], '#d0c8e4'); tri(c, [[46, 3], [55, 3], [68, 240], [52, 240]], '#7c7298'); for (let y = 20; y < 240; y += 24) line(c, 10, y, 64, y + 3, '#7c7298', 2); Q(c, 10, 0, 52, 9, K); Q(c, 12, 2, 48, 5, '#ece4fa'); });
function scenery() { ART.pace(); ART.bg('pbsky', c => ART.sky(c, 0, 0, W, H, '#3a9ef4', '#d8f8ff', 16)); ART.glow(262, 34, 56, '#fff4b0', .85); ART.puff(262, 34, 11, '#fffbdc'); for (let i = 0; i < 4; i++) ART.stand('cloud', (i * 97 + PP.time * 3) % 400 - 40, 40 + (i % 3) * 12, .8, { a: .95 }); ART.roll(ART.hills('pbh1', '#98c8e8', { y: 80, amp: 14, peaks: 4, snow: 1 }), 30, 38, 140); ART.roll(ART.hills('pbh2', '#6ac48a', { y: 90, amp: 14, trees: 'fir', n: 30 }), 80, 72, 110);
  PP.rect(0, 156, W, 24, '#2f86e4'); PP.rect(0, 156, W, 1.4, '#d8f8ff'); for (let k = 0; k < 14; k++) PP.rect((k * 31 + PP.time * 12) % (W + 14) - 12, 160 + (k % 4) * 5, 10, 1, k % 2 ? '#a8e4ff' : '#1a62c0');
  const lx = lv.L * GS, rx = lv.R * GS; for (const [x0, x1] of [[0, lx], [rx, W]]) { g.save(); g.beginPath(); g.rect(x0, DECK, x1 - x0, 84); g.clip(); for (let x = x0; x < x1; x += 96) g.drawImage(clfA, x, DECK, 96, 84); g.restore(); PP.rect(x0 ? x0 : x1 - 1, DECK, 1, 84, K); g.save(); g.beginPath(); g.rect(x0, DECK - 10, x1 - x0, 60); g.clip(); ART.roll(ART.turf('pbt', '#6ad04a', '#b0744c'), 30, DECK - 3, 14); g.restore(); }
  for (const [c, r] of lv.an) { const x = c * GS, y = r * GS; if (x <= lx || x >= rx) continue; g.drawImage(pilA, x - 12, y - 1, 24, 164 - y); ART.puff(x - 9, 162, 3, '#e8fbff'); ART.puff(x, 163, 3.4, '#e8fbff'); ART.puff(x + 9, 162, 3, '#e8fbff'); }
  ART.stand('tree', 12, DECK + 1, .8); if (lx > 60) ART.stand('bush', 38, DECK + 1, .7); ART.stand('pine', W - 12, DECK + 1, .8); if (W - rx > 80) ART.stand('bush', W - 34, DECK + 1, .7);
  PP.rect(0, DECK - 2, lx, 3, K); PP.rect(0, DECK - 1.4, lx, 1.6, '#c0c4dc'); PP.rect(rx, DECK - 2, W - rx, 3, K); PP.rect(rx, DECK - 1.4, W - rx, 1.6, '#c0c4dc'); PP.rect(rx + 39, DECK - 18, 4, 17, K); PP.rect(rx + 40, DECK - 18, 2, 16, '#a86a3c'); PP.box(rx + 28, DECK - 27, 26, 13, '#3ac86a', K); PP.text('GO', rx + 41.5, DECK - 24, { a: 'c', c: '#fff' }); }
function drawMember(a, b, t, s, broke) {
  if (broke) return; const m = MAT[t]; let col = m.c;
  if (s !== undefined) { const k = Math.min(1, s); col = k < .5 ? m.c : `rgb(${Math.round(180 + 75 * k)},${Math.round(160 - 140 * (k - .5) * 2)},${Math.round(80 - 60 * k)})`; }
  { const L9 = Math.hypot(b.x - a.x, b.y - a.y); g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x)); const w = m.w + .6; PP.rect(-1, -w / 2 - 1, L9 + 2, w + 2, K); PP.rect(0, -w / 2, L9, w, col); PP.rect(0, -w / 2, L9, w * .34, 'rgba(255,240,200,.65)'); PP.rect(0, w / 2 - w * .24, L9, w * .24, 'rgba(90,30,30,.35)'); g.restore(); }
  if (t === 'road') { g.strokeStyle = 'rgba(60,20,30,.6)'; g.lineWidth = 1; const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 4); for (let k = 1; k < n; k++) { const u = k / n, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; g.beginPath(); g.moveTo(x, y - 1.5); g.lineTo(x, y + 1.5); g.stroke(); } }
}
function drawVehicle() {
  const v = veh, k = v.w / 16;
  g.save(); g.translate(v.x, v.y); g.rotate(v.ang);
  const wob = Math.sin(t * 20) * .4; ART.base(vhA(lv.veh), 0, -1 + wob, .3334); const wx = v.w / 2 - 3; for (const x of [-wx, wx]) ART.put(whlA, x, -3.2, .3, { rot: v.x * .3 }); g.restore(); }
const whlA = art('pbw', 24, 24, c => { el(c, 12, 12, 12, 12, K); el(c, 12, 12, 9, 9, '#3a3e5c'); el(c, 12, 12, 5, 5, '#d8e0f8'); Q(c, 11, 5, 3, 15, '#8a92b8'); Q(c, 5, 11, 15, 3, '#8a92b8'); });
const VA = { cart: [66, 66, c => { Q(c, 4, 36, 58, 24, K); Q(c, 7, 39, 52, 17, '#ff7a4a'); Q(c, 7, 39, 52, 5, '#ffc0a0'); Q(c, 50, 30, 5, 10, K); Q(c, 14, 20, 26, 20, K); Q(c, 17, 24, 20, 14, '#3f8af0'); el(c, 27, 14, 13, 12, K); el(c, 27, 14, 10, 9, '#f8d0a8'); el(c, 26, 7, 12, 7, K); el(c, 26, 7, 10, 5, '#ffd23f'); Q(c, 27, 7, 16, 4, K); Q(c, 30, 13, 3, 4, K); line(c, 34, 30, 50, 32, K, 6); line(c, 34, 30, 50, 32, '#f8d0a8', 3); el(c, 60, 44, 4, 4, '#fff4b0'); }], truck: [78, 72, c => { [[8, 12, '#ffb02a'], [22, 8, '#e08a4a'], [32, 16, '#ffd23f']].forEach(([x, y, f]) => { Q(c, x - 2, y - 2, 18, 22, K); Q(c, x, y, 14, 18, f); Q(c, x, y, 14, 4, 'rgba(255,255,255,.5)'); }); Q(c, 1, 26, 50, 38, K); Q(c, 4, 29, 44, 30, '#4a9af8'); Q(c, 4, 29, 44, 6, '#b0dcff'); for (const x of [14, 26, 38]) Q(c, x, 36, 2, 22, '#2a6ac8'); Q(c, 48, 18, 24, 46, K); Q(c, 66, 36, 12, 28, K); Q(c, 51, 21, 18, 38, '#ffd23f'); Q(c, 69, 39, 6, 20, '#ffd23f'); Q(c, 51, 21, 18, 4, '#fff4a8'); Q(c, 54, 26, 15, 13, K); Q(c, 56, 28, 11, 9, '#a8f0ff'); el(c, 74, 46, 3, 3, '#ffffff'); }], bus: [96, 72, c => { Q(c, 3, 6, 90, 58, K); Q(c, 0, 12, 96, 50, K); Q(c, 4, 10, 88, 49, '#ffb02a'); Q(c, 4, 10, 88, 6, '#fff0a8'); for (let k = 0; k < 5; k++) { Q(c, 7 + k * 16, 19, 14, 17, K); Q(c, 9 + k * 16, 21, 10, 13, '#a8f0ff'); if (k < 4) { el(c, 14 + k * 16, 30, 4, 5, ['#f8d0a8', '#c88c5c', '#ffe0c0', '#8a5a3c'][k]); el(c, 14 + k * 16, 26, 4, 3, ['#5a3420', '#1a1a2a', '#e8a83a', '#1a1a2a'][k]); } } Q(c, 4, 42, 88, 5, '#ff6a4a'); Q(c, 4, 54, 88, 5, '#d8801a'); el(c, 90, 50, 3, 4, '#ffffff'); }] };
const vhA = k => art('pbv' + k, VA[k][0], VA[k][1], VA[k][2]);
function render() {
  if (state === 'menu') return menu();
  scenery();
  // grid
  if (mode === 'edit') { for (let x = GS; x < W; x += GS) for (let y = 24; y < 156; y += GS) PP.rect(x - .5, y - .5, 1.4, 1.4, 'rgba(20,40,110,.4)'); }
  if (mode === 'edit') {
    // reach circle
    if (pick !== null) { const a = nodes[pick]; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([2, 3]); g.beginPath(); g.arc(a.x, a.y, MAXL, 0, 7); g.stroke(); g.setLineDash([]);
      if (hover && Math.hypot(hover.x - a.x, hover.y - a.y) <= MAXL + .1) { g.globalAlpha = .5; drawMember(a, hover, tool === 'erase' ? 'beam' : tool); g.globalAlpha = 1; } }
    for (const m of mems) drawMember(nodes[m.a], nodes[m.b], m.t);
    nodes.forEach((n, k) => { if (k === pick) ART.glow(n.x, n.y, 12, '#ffe95a', .9); ART.puff(n.x, n.y, n.fix ? 4 : 3.2, K); ART.puff(n.x, n.y, n.fix ? 3 : 2.3, k === pick ? '#ffe95a' : n.fix ? '#ff5a4a' : '#ffffff'); ART.puff(n.x - .8, n.y - .8, .9, '#ffffff'); });
    if (hover && tool !== 'erase') PP.rect(hover.x - 1, hover.y - 1, 3, 3, 'rgba(255,255,255,.6)');
  } else {
    for (const m of sim.m) drawMember(sim.p[m.a], sim.p[m.b], m.t, m.s, m.broke);
    for (const p of sim.p) { ART.puff(p.x, p.y, 2.8, K); ART.puff(p.x, p.y, 1.9, p.fix ? '#ff5a4a' : '#e8ecff'); }
    drawVehicle();
  }
  PP.drawParts();
  // ui
  ART.hud(12);
  PP.text((L + 1) + '. ' + lv.n, 4, 3, { c: '#ffd23f' });
  const c = cost(); PP.text('$' + c + ' / ' + lv.budget, 170, 3, { a: 'c', c: c > lv.budget ? '#ff6a6a' : '#fff' });
  PP.text(lv.veh.toUpperCase(), W - 24, 3, { a: 'r', c: '#a8d8ff' });
  if (PP.button('II', W - 18, 0, 18, 12, { fill: '#c4cce8' })) { state = 'menu'; return; }
  PP.rect(0, 154, W, 26, '#24285c'); PP.rect(0, 154, W, 1, '#8a9af0');
  if (mode === 'edit') {
    const tb = [['road', 'ROAD'], ['beam', 'BEAM'], ['erase', 'ERASE']];
    tb.forEach(([k, n], i) => { if (PP.button(n, 4 + i * 50, 158, 46, 18, { fill: tool === k ? '#8ad4ff' : '#8ad4ff' })) { tool = k; pick = null; PP.sfx('click'); } if (k !== 'erase') { g.strokeStyle = MAT[k].c; g.lineWidth = MAT[k].w; g.beginPath(); g.moveTo(10 + i * 50, 173); g.lineTo(44 + i * 50, 173); g.stroke(); } });
    if (PP.button('UNDO', 156, 158, 40, 18, { fill: '#c4cce8' })) undo();
    if (PP.button('CLEAR', 200, 158, 44, 18, { fill: '#ff9a7a' })) { hist.push(JSON.stringify({ nodes, mems })); nodes = anchorsOf(lv); mems = []; pick = null; }
    if (PP.button('TEST!', 248, 158, 68, 18, { fill: '#8ae06a' })) test();
    if (msgT > 0 && L < 2) { ART.panel(22, 18, 276, 28, '#24285c', '#ffd23f'); PP.text(L === 0 ? 'TAP A RED ANCHOR, THEN TAP GRID POINTS' : 'ADD BEAMS UNDER THE ROAD TO MAKE TRIANGLES', 160, 24, { a: 'c', c: '#fff' }); PP.text(L === 0 ? 'TO LAY ROAD ACROSS. THEN PRESS TEST!' : 'TRIANGLES MAKE STRONG BRIDGES', 160, 34, { a: 'c', c: '#c8d8ff' }); }
  } else {
    PP.text(ended === 'fail' ? 'CRASH! EDIT AND TRY AGAIN' : ended === 'win' ? 'MADE IT ACROSS!' : 'TESTING...', 8, 163, { c: ended === 'fail' ? '#ff8a7a' : ended === 'win' ? '#7aff8a' : '#fff' });
    if (PP.button('EDIT', 200, 158, 54, 18, { fill: '#c4cce8' })) { mode = 'edit'; ended = 0; }
    if (ended === 'win' && PP.button(L + 1 < LV.length ? 'NEXT' : 'LEVELS', 258, 158, 58, 18, { fill: '#8ae06a' })) { if (L + 1 < LV.length) load(L + 1); else state = 'menu'; }
    if (ended === 'win' && endT > .3) { const st = S.stars[L] ? (cost() <= lv.par ? 3 : cost() <= (lv.par + lv.budget) / 2 ? 2 : 1) : 0; for (let i = 0; i < 3; i++) ART.star(132 + i * 28, 34, i < st, 1); PP.text(st < 3 ? 'BUILD FOR $' + lv.par + ' OR LESS FOR 3 STARS' : 'BRILLIANT ENGINEERING!', 160, 50, { a: 'c', c: '#fff', sh: K }); }
  }
}
function menu() {
  lv = lv || LV[4]; scenery(); for (let x = lv.L; x < lv.R; x += 2) { const y = 96, a = { x: x * GS, y }, b = { x: x * GS + 24, y }, m = { x: x * GS + 12, y: y + 12 }; drawMember(a, m, 'beam'); drawMember(m, b, 'beam'); drawMember(a, b, 'road'); }
  ART.title(['PLANK BRIDGE'], 7, ['#ffd23f'], PP.time, 3);
  for (let i = 0; i < LV.length; i++) { const c = i % 4, r = Math.floor(i / 4), x = 12 + c * 76, y = 40 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 70, 42, { fill: op ? '#a8dcff' : '#8ad4ff', disabled: !op }) && op) load(i);
    if (op) { PP.text(String(i + 1), x + 35, y + 3, { a: 'c', c: K }); LV[i].n.split(' ').forEach((w, k) => PP.text(w, x + 35, y + 12 + k * 8, { a: 'c', c: '#24407a' })); for (let j = 0; j < 3; j++) ART.star(x + 25 + j * 10, y + 30 + 3.4, j < st, 0.44); }
    else PP.text('LOCKED', x + 35, y + 16, { a: 'c', c: '#6a7a8a' }); }
}

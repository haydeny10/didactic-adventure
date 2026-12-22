/* Plank Bridge - an original Pixel Pocket game */
const W = 320, H = 180, GS = 12, DECK = 96;
PP.screen(W, H, '#7ac8f0');
const g = PP.x, K = '#000';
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
function scenery() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6ab8f0'); gr.addColorStop(1, '#c8ecff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const cx = (i * 77 + PP.time * 3) % 380 - 30; PP.rect(cx, 20 + (i % 3) * 10, 24, 5, '#fff'); PP.rect(cx + 5, 16 + (i % 3) * 10, 12, 5, '#fff'); }
  g.fillStyle = '#9ac0d8'; g.beginPath(); g.moveTo(0, 120); for (let x = 0; x <= W; x += 16) g.lineTo(x, 80 + 18 * Math.sin(x * .02) + 8 * Math.sin(x * .07)); g.lineTo(W, 120); g.fill();
  // river
  PP.rect(0, 160, W, 20, '#3a8ad8'); for (let k = 0; k < 10; k++) PP.rect((k * 41 + PP.time * 12) % W, 164 + (k % 3) * 5, 8, 1, '#8ac8ff');
  // cliffs
  const lx = lv.L * GS, rx = lv.R * GS;
  for (const [x0, x1] of [[0, lx], [rx, W]]) { PP.rect(x0, DECK, x1 - x0, H - DECK, '#8a6a4a'); PP.rect(x0, DECK, x1 - x0, 4, '#5ab048'); PP.rect(x0, DECK + 4, x1 - x0, 2, '#4a8a3a');
    for (let y = DECK + 10; y < H; y += 9) for (let x = x0 + ((y / 9) % 2) * 6; x < x1 - 3; x += 14) PP.rect(x, y, 8, 3, '#7a5a3c'); }
  // rock pillars for mid anchors
  for (const [c, r] of lv.an) { const x = c * GS, y = r * GS; if (x <= lx || x >= rx) continue; g.fillStyle = '#8a7a6a'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x + 12, 162); g.lineTo(x - 12, 162); g.fill(); PP.rect(x - 6, y, 12, 2, '#a89a88'); }
  // road beyond
  PP.rect(0, DECK - 2, lx, 2, '#6a6a72'); PP.rect(rx, DECK - 2, W - rx, 2, '#6a6a72');
  PP.rect(rx + 40, DECK - 18, 2, 16, '#6a4a2a'); PP.rect(rx + 30, DECK - 22, 22, 8, '#3a8a4a'); PP.text('GO', rx + 41, DECK - 21, { a: 'c', c: '#fff' });
}
function drawMember(a, b, t, s, broke) {
  if (broke) return; const m = MAT[t]; let col = m.c;
  if (s !== undefined) { const k = Math.min(1, s); col = k < .5 ? m.c : `rgb(${Math.round(180 + 75 * k)},${Math.round(160 - 140 * (k - .5) * 2)},${Math.round(80 - 60 * k)})`; }
  g.strokeStyle = m.c2; g.lineWidth = m.w + 1.5; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  g.strokeStyle = col; g.lineWidth = m.w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  if (t === 'road') { g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = 1; const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 4); for (let k = 1; k < n; k++) { const u = k / n, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; g.beginPath(); g.moveTo(x, y - 1.5); g.lineTo(x, y + 1.5); g.stroke(); } }
}
function drawVehicle() {
  const v = veh, k = v.w / 16;
  g.save(); g.translate(v.x, v.y); g.rotate(v.ang);
  const wob = Math.sin(t * 20) * .3;
  if (lv.veh === 'cart') { PP.rect(-8, -10, 16, 7, '#e85a3a'); PP.rect(-8, -10, 16, 2, '#ff8a5a'); PP.rect(-4, -15, 5, 5, '#f0c090'); PP.rect(-4, -16, 5, 2, '#3a6ad8'); }
  else if (lv.veh === 'truck') { PP.rect(-11, -14, 14, 10, '#5a8ad8'); PP.rect(3, -11, 8, 7, '#ffd23f'); PP.rect(5, -10, 4, 3, '#c8ecff'); PP.rect(-11, -14, 14, 2, '#8ab0f0'); PP.rect(-9, -18, 4, 4, '#a87a4a'); PP.rect(-4, -17, 4, 3, '#a87a4a'); }
  else { PP.rect(-14, -17, 28, 13, '#ffb02a'); PP.rect(-14, -17, 28, 2, '#ffd27a'); for (let i = 0; i < 5; i++) PP.rect(-12 + i * 5, -14, 4, 4, '#c8ecff'); PP.rect(-14, -8, 28, 1, '#c87a1a'); }
  const wx = v.w / 2 - 3; for (const x of [-wx, wx]) { PP.rect(x - 2.5, -5 + wob, 5, 5, '#2a2a2a'); PP.rect(x - .5, -3 + wob, 1, 1, '#aaa'); }
  g.restore();
}
function render() {
  if (state === 'menu') return menu();
  scenery();
  // grid
  if (mode === 'edit') { for (let x = GS; x < W; x += GS) for (let y = 24; y < 156; y += GS) PP.rect(x, y, 1, 1, 'rgba(20,40,80,.25)'); }
  if (mode === 'edit') {
    // reach circle
    if (pick !== null) { const a = nodes[pick]; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([2, 3]); g.beginPath(); g.arc(a.x, a.y, MAXL, 0, 7); g.stroke(); g.setLineDash([]);
      if (hover && Math.hypot(hover.x - a.x, hover.y - a.y) <= MAXL + .1) { g.globalAlpha = .5; drawMember(a, hover, tool === 'erase' ? 'beam' : tool); g.globalAlpha = 1; } }
    for (const m of mems) drawMember(nodes[m.a], nodes[m.b], m.t);
    nodes.forEach((n, k) => { PP.rect(n.x - 2, n.y - 2, 4, 4, n.fix ? '#e85a3a' : k === pick ? '#ffd23f' : '#fff'); PP.rect(n.x - 1, n.y - 1, 2, 2, n.fix ? '#ff9a7a' : '#3a3a3a'); });
    if (hover && tool !== 'erase') PP.rect(hover.x - 1, hover.y - 1, 3, 3, 'rgba(255,255,255,.6)');
  } else {
    for (const m of sim.m) drawMember(sim.p[m.a], sim.p[m.b], m.t, m.s, m.broke);
    for (const p of sim.p) PP.rect(p.x - 1.5, p.y - 1.5, 3, 3, p.fix ? '#e85a3a' : '#ddd');
    drawVehicle();
  }
  PP.drawParts();
  // ui
  PP.rect(0, 0, W, 12, 'rgba(0,0,0,.45)');
  PP.text((L + 1) + '. ' + lv.n, 4, 3, { c: '#ffd23f' });
  const c = cost(); PP.text('$' + c + ' / ' + lv.budget, 170, 3, { a: 'c', c: c > lv.budget ? '#ff6a6a' : '#fff' });
  PP.text(lv.veh.toUpperCase(), W - 24, 3, { a: 'r', c: '#a8d8ff' });
  if (PP.button('II', W - 18, 0, 18, 12, { fill: '#445' })) { state = 'menu'; return; }
  PP.rect(0, 154, W, 26, 'rgba(20,30,50,.75)');
  if (mode === 'edit') {
    const tb = [['road', 'ROAD'], ['beam', 'BEAM'], ['erase', 'ERASE']];
    tb.forEach(([k, n], i) => { if (PP.button(n, 4 + i * 50, 158, 46, 18, { fill: tool === k ? '#3a7ad8' : '#3a4460' })) { tool = k; pick = null; PP.sfx('click'); } if (k !== 'erase') { g.strokeStyle = MAT[k].c; g.lineWidth = MAT[k].w; g.beginPath(); g.moveTo(10 + i * 50, 173); g.lineTo(44 + i * 50, 173); g.stroke(); } });
    if (PP.button('UNDO', 156, 158, 40, 18, { fill: '#5a4a6a' })) undo();
    if (PP.button('CLEAR', 200, 158, 44, 18, { fill: '#7a3a3a' })) { hist.push(JSON.stringify({ nodes, mems })); nodes = anchorsOf(lv); mems = []; pick = null; }
    if (PP.button('TEST!', 248, 158, 68, 18, { fill: '#3a9a4a' })) test();
    if (msgT > 0 && L < 2) { PP.box(30, 20, 260, 26, 'rgba(0,0,0,.55)', '#ffd23f'); PP.text(L === 0 ? 'TAP A RED ANCHOR, THEN TAP GRID POINTS' : 'ADD BEAMS UNDER THE ROAD TO MAKE TRIANGLES', 160, 24, { a: 'c', c: '#fff' }); PP.text(L === 0 ? 'TO LAY ROAD ACROSS. THEN PRESS TEST!' : 'TRIANGLES MAKE STRONG BRIDGES', 160, 34, { a: 'c', c: '#c8d8ff' }); }
  } else {
    PP.text(ended === 'fail' ? 'CRASH! EDIT AND TRY AGAIN' : ended === 'win' ? 'MADE IT ACROSS!' : 'TESTING...', 8, 163, { c: ended === 'fail' ? '#ff8a7a' : ended === 'win' ? '#7aff8a' : '#fff' });
    if (PP.button('EDIT', 200, 158, 54, 18, { fill: '#5a4a6a' })) { mode = 'edit'; ended = 0; }
    if (ended === 'win' && PP.button(L + 1 < LV.length ? 'NEXT' : 'LEVELS', 258, 158, 58, 18, { fill: '#3a9a4a' })) { if (L + 1 < LV.length) load(L + 1); else state = 'menu'; }
    if (ended === 'win' && endT > .3) { const st = S.stars[L] ? (cost() <= lv.par ? 3 : cost() <= (lv.par + lv.budget) / 2 ? 2 : 1) : 0; for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 30, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a', sh: K }); PP.text(st < 3 ? 'BUILD FOR $' + lv.par + ' OR LESS FOR 3 STARS' : 'BRILLIANT ENGINEERING!', 160, 50, { a: 'c', c: '#fff', sh: K }); }
  }
}
function menu() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6ab8f0'); gr.addColorStop(1, '#c8ecff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  PP.rect(0, 150, W, 30, '#3a8ad8'); PP.rect(0, 140, 70, 40, '#8a6a4a'); PP.rect(250, 140, 70, 40, '#8a6a4a'); PP.rect(0, 140, 70, 3, '#5ab048'); PP.rect(250, 140, 70, 3, '#5ab048');
  for (let k = 0; k < 15; k++) { const x0 = 70 + k * 12; drawMember({ x: x0, y: 140 }, { x: x0 + 12, y: 140 }, 'road'); drawMember({ x: x0, y: 140 }, { x: x0 + 6, y: 148 }, 'beam'); drawMember({ x: x0 + 6, y: 148 }, { x: x0 + 12, y: 140 }, 'beam'); if (k < 14) drawMember({ x: x0 + 6, y: 148 }, { x: x0 + 18, y: 148 }, 'beam'); }
  PP.text('PLANK BRIDGE', 160, 8, { a: 'c', s: 3, c: '#fff', sh: '#2a4a7a' });
  for (let i = 0; i < LV.length; i++) { const c = i % 4, r = Math.floor(i / 4), x = 12 + c * 76, y = 40 + r * 46, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 70, 42, { fill: op ? '#2a5a9a' : '#3a4a5a', disabled: !op }) && op) load(i);
    if (op) { PP.text(String(i + 1), x + 35, y + 3, { a: 'c', c: '#fff' }); LV[i].n.split(' ').forEach((w, k) => PP.text(w, x + 35, y + 12 + k * 8, { a: 'c', c: '#c8d8f0' })); for (let j = 0; j < 3; j++) PP.text('★', x + 25 + j * 10, y + 30, { a: 'c', c: j < st ? '#ffd23f' : '#1a3a5a' }); }
    else PP.text('LOCKED', x + 35, y + 16, { a: 'c', c: '#6a7a8a' }); }
}

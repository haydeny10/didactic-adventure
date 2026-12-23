/* Beach Cricket - an original Pixel Pocket game */
const W = 320, H = 180;
const g = ART.start(W, H, '#f4dca0'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
let S = PP.load('beach-cricket', { open: 1, stars: {} });
const save = () => PP.save('beach-cricket', S);
const CX = 160, CY = 96, RX = 150, RY = 80, BAT = { x: 160, y: 130 }, BOWL = { x: 160, y: 64 }, KEEP = { x: 160, y: 150 };
const LV = [
  { n: 'FAMILY PICNIC', tg: 12, b: 12, f: 4, bw: ['slow'], wind: 0, dog: 0 },
  { n: 'ROCK POOLS', tg: 16, b: 12, f: 5, bw: ['slow', 'med'], wind: 0, dog: 0 },
  { n: 'SURF CLUB', tg: 20, b: 15, f: 6, bw: ['med'], wind: 0, dog: 0 },
  { n: 'PIER END', tg: 22, b: 15, f: 6, bw: ['med', 'spin'], wind: 0, dog: 1 },
  { n: 'WINDY POINT', tg: 24, b: 18, f: 7, bw: ['med', 'slow'], wind: 1, dog: 0 },
  { n: 'LIFEGUARD CLUB', tg: 28, b: 18, f: 7, bw: ['fast', 'med'], wind: 0, dog: 0 },
  { n: 'SUNSET CUP', tg: 32, b: 24, f: 8, bw: ['spin', 'slow', 'med'], wind: 0, dog: 1 },
  { n: 'HARBOUR HEROES', tg: 34, b: 24, f: 8, bw: ['fast', 'spin'], wind: 0, dog: 0 },
  { n: 'STORM BEACH', tg: 38, b: 24, f: 9, bw: ['fast', 'med', 'spin'], wind: 2, dog: 0 },
  { n: 'GRAND FINAL', tg: 46, b: 30, f: 9, bw: ['fast', 'slow', 'spin', 'med'], wind: 1, dog: 1 },
];
const BW = { slow: { T: 1.45, c: '#7ad0ff', n: 'SLOW' }, med: { T: 1.15, c: '#ffd23f', n: 'MEDIUM' }, fast: { T: .9, c: '#ff6a4a', n: 'FAST' }, spin: { T: 1.3, c: '#c88aff', n: 'SPIN' } };
const FP = [[160, 26], [86, 48], [234, 48], [40, 100], [280, 100], [118, 84], [202, 84], [62, 150], [258, 150]];
const SHIRT = ['#ff5a7a', '#3aa0ff', '#ffb02a', '#5ac85a', '#b07aff', '#ff7a3a', '#2ac8c8', '#e84a4a', '#8a8aff'];
const WK = 3, RUNT = 1.35, CATCH_R = 7;
let state = 'menu', L = 0, fld = [], runs = 0, balls = 0, wk = 0, ph = 'ready', pt = 0, del = null, sw = null, res = null, msg = '', msgC = '#fff', last = [], wind = 0, ended = 0, endT = 0, runners = 0, lastDt = null, BOT = null;
let ball = { x: 0, y: 0, z: 0, vis: 0 }, swingA = 0, best = 0;
function inside(x, y) { return ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 < 1; }
function start(i) {
  L = i; const lv = LV[i]; fld = [];
  for (let k = 0; k < lv.f; k++) fld.push({ hx: FP[k][0], hy: FP[k][1], x: FP[k][0], y: FP[k][1], sp: 30 + i * 1.6, c: SHIRT[k], dog: 0, tx: null, ty: null });
  if (lv.dog) fld.push({ hx: 200, hy: 120, x: 200, y: 120, sp: 72, c: '#a86a3a', dog: 1, tx: null, ty: null });
  fld.push({ hx: KEEP.x, hy: KEEP.y, x: KEEP.x, y: KEEP.y, sp: 30, c: '#2a2a2a', keep: 1 });
  runs = balls = wk = 0; ph = 'ready'; pt = 0; last = []; ended = 0; endT = 0; msg = ''; lastDt = null; newWind();
  PP.parts.length = 0; state = 'play'; PP.sfx('click');
}
function newWind() { const lv = LV[L]; wind = lv.wind ? (Math.random() * 2 - 1) * lv.wind * 14 : 0; }
function nextBall() {
  const lv = LV[L], kind = PP.pick(lv.bw), b = BW[kind];
  const line = (Math.random() * 2 - 1) * 9;
  del = { kind, T: b.T * (.94 + Math.random() * .12), line, x0: BOWL.x + (Math.random() * 2 - 1) * 3, spin: kind === 'spin' ? (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 6) : 0 };
  ph = 'runup'; pt = 0; sw = null; res = null; runners = 0;
  for (const f of fld) { f.tx = null; }
}
function ballAt(u) { // bowled ball position, u 0..1 at batter
  const ub = .68, x1 = BAT.x + del.line;
  let x = del.x0 + (x1 - del.x0) * u; if (u > ub) x += del.spin * (u - ub) / (1 - ub) * (1 - Math.min(1, Math.abs(del.line) / 30));
  const y = BOWL.y + (BAT.y - 2 - BOWL.y) * u;
  const z = u < ub ? 12 * (1 - u / ub) + 2 : Math.sin((u - ub) / (1 - ub + .3) * Math.PI) * 7;
  return { x, y, z };
}
function swing(type) {
  if (ph !== 'bowl' || sw) return;
  sw = { type, t: pt }; swingA = .25; PP.sfx('shoot');
  const dt = pt - del.T;
  if (dt < -.3) return; // way early -> resolves later as miss
  contact(dt);
}
function contact(dt) {
  lastDt = dt;
  const lv = LV[L], q = 1 - Math.abs(dt) / .16, bp = ballAt(Math.min(1, pt / del.T));
  if (Math.abs(dt) > .25) return miss();
  if (q < 0) { // edge
    PP.sfx('tick'); const ang = Math.PI / 2 + (dt < 0 ? -.7 : .7) + (Math.random() - .5) * .4;
    if (Math.random() < .2) { balls++; out('CAUGHT BEHIND!'); ph = 'dead'; pt = 0; ball.vis = 1; ball.x = KEEP.x; ball.y = KEEP.y - 4; return; }
    return ground(bp.x, bp.y, ang, 45, 0);
  }
  const perfect = Math.abs(dt) < .035;
  const ang = -Math.PI / 2 + (dt / .16) * 1.25 + (Math.random() - .5) * .08;
  PP.sfx(perfect ? 'power' : 'hit'); if (perfect) { PP.floatText('PERFECT!', BAT.x, BAT.y - 22, '#ffd23f'); PP.burst(bp.x, bp.y, 10, ['#fff', '#ffd23f'], 50, .4, 0); }
  if (sw.type === 'loft') loft(bp.x, bp.y, ang, 40 + q * 95 + (perfect ? 16 : 0));
  else ground(bp.x, bp.y, ang, 85 + q * 105 + (perfect ? 20 : 0), 0);
}
function miss() {
  ph = 'missed'; pt = 0;
  if (Math.abs(del.line + (del.spin || 0) * .5) < 4.5) { out('BOWLED!'); PP.sfx('boom'); PP.burst(BAT.x, BAT.y + 2, 8, ['#f4e0b0', '#fff'], 50, .5, 80); stumpsDown = 1; }
  else { msg = sw ? 'SWING AND A MISS' : 'LEFT ALONE'; msgC = '#fff'; last.push('.'); PP.sfx('tick'); }
  balls++; ph = 'dead';
}
let stumpsDown = 0;
function out(t) { wk++; msg = t; msgC = '#ff7a6a'; last.push('W'); PP.sfx('lose'); PP.shake(3); }
// ---- ball in play ----
function ground(x, y, ang, v, t0) {
  const a = 50, dx = Math.cos(ang), dy = Math.sin(ang), tStop = v / a;
  const pos = t => { const tt = Math.min(Math.max(0, t), tStop), s = v * tt - .5 * a * tt * tt; return { x: x + dx * s, y: y + dy * s }; };
  let tb = Infinity; for (let t = 0; t <= tStop; t += .02) { const p = pos(t); if (!inside(p.x, p.y)) { tb = t; break; } }
  let bestF = null, bestT = Infinity, bestP = null;
  for (const f of fld) { const re = f.keep ? .15 : f.dog ? .5 : .25; for (let t = 0; t <= Math.min(tStop + 1, tb, bestT); t += .03) { const p = pos(t); if (Math.hypot(f.x - p.x, f.y - p.y) <= f.sp * Math.max(0, t + t0 - re) + 4) { if (t < bestT) { bestT = t; bestF = f; bestP = p; } break; } } }
  if (!bestF && tb === Infinity) { bestT = tStop + 99; }
  res = { kind: 'ground', pos, t0, tb, f: bestF, tc: bestT, pc: bestP, tStop };
  if (tb < bestT) { res.kind = 'four'; }
  else if (bestF) { bestF.tx = bestP.x; bestF.ty = bestP.y; }
  ph = 'live'; pt = 0; balls++;
  if (res.kind !== 'four' && bestF) { // compute return
    const end = Math.hypot(bestP.x - BAT.x, bestP.y - BAT.y) < Math.hypot(bestP.x - BOWL.x, bestP.y - BOWL.y) ? BAT : BOWL;
    res.dog = bestF.dog && Math.random() < .45; res.thr = (bestF.keep ? .1 : .35) + (res.dog ? 1.6 : 0) + Math.hypot(bestP.x - end.x, bestP.y - end.y) / 150; res.end = end;
    const tr = t0 + bestT + res.thr; res.runs = Math.max(0, Math.min(3, Math.floor((tr - .35) / RUNT)));
  }
  for (const f of fld) if (res.kind === 'ground' && f !== bestF) { f.tx = null; }
  if (res.kind === 'four') { const p = pos(tb); for (const f of fld) if (!f.keep && Math.hypot(f.x - p.x, f.y - p.y) < 90) { f.tx = p.x; f.ty = p.y; } }
}
function loft(x, y, ang, dist) {
  const lv = LV[L]; let px = x + Math.cos(ang) * dist + wind * (dist / 120), py = y + Math.sin(ang) * dist * .92;
  const tf = .8 + dist / 130;
  balls++;
  res = { kind: 'loft', x0: x, y0: y, px, py, tf, h: 20 + dist * .35 };
  const edgeD = ((px - CX) / (RX + 12)) ** 2 + ((py - CY) / (RY + 12)) ** 2 < 1;
  let bc = null; if (!inside(px, py) && edgeD) for (const f of fld) if (!f.keep && !f.dog && Math.hypot(f.x - px, f.y - py) / f.sp + .25 <= tf - .05) bc = f;
  if (bc) { res.kind = 'catch'; res.f = bc; bc.tx = px; bc.ty = py; res.edge = 1; }
  else if (!inside(px, py)) { res.kind = 'six'; let cf = null; for (const f of fld) if (!f.keep && Math.hypot(f.x - px, f.y - py) < f.sp * (tf - .25) && Math.hypot(f.x - px, f.y - py) < 40) cf = f; if (cf) { cf.tx = px; cf.ty = py; } }
  else {
    let cf = null, ct = Infinity; for (const f of fld) { if (f.dog) continue; const t = Math.hypot(f.x - px, f.y - py) / f.sp + (f.keep ? .15 : .25); if (t < ct) { ct = t; cf = f; } }
    if (ct <= tf - .05) { res.kind = 'catch'; cf.tx = px; cf.ty = py; res.f = cf; }
    else { res.after = 1; if (cf) { const ex = Math.max(0, ct - tf); cf.tx = px; cf.ty = py; } }
  }
  ph = 'live'; pt = 0;
}
PP.loop(update, render);
const MUS_G = PP.genSong('beach-cricket', false);
function update(dt) { PP.playSong(MUS_G);
  PP.vbuttons([]);
  if (state !== 'play') return;
  dt = Math.min(dt, .04);
  if (ended) { endT += dt; return; }
  pt += dt; swingA = Math.max(0, swingA - dt);
  if (!BOT) {
    if (PP.hit(' ', 'z', 'ArrowDown')) swing('ground');
    if (PP.hit('x', 'ArrowUp')) swing('loft');
    const p = PP.ptr; if (p.hit && p.y > 14) swing(p.x < W / 2 ? 'ground' : 'loft');
  } else { const b = BOT(); if (b) swing(b); }
  if (ph === 'ready') { if (pt > .9) nextBall(); }
  else if (ph === 'runup') { if (pt > .9) { ph = 'bowl'; pt = 0; PP.sfx('click'); } }
  else if (ph === 'bowl') {
    const u = pt / del.T; const b = ballAt(Math.min(u, 1.2)); ball.x = b.x; ball.y = b.y + (u > 1 ? (u - 1) * 60 : 0); ball.z = b.z; ball.vis = 1;
    if (sw && pt - del.T > -.3 && !res && ph === 'bowl' && sw.t - del.T < -.3) { lastDt = sw.t - del.T; miss(); }
    else if (pt > del.T + .3 && ph === 'bowl') { lastDt = sw ? sw.t - del.T : null; miss(); }
  }
  else if (ph === 'live') live(dt);
  else if (ph === 'dead') { if (pt > 1.6) finishBall(); }
  // fielders move
  for (const f of fld) {
    let tx = f.tx, ty = f.ty; if (tx === null || tx === undefined) { tx = f.hx; ty = f.hy; }
    if (f.hold) { tx = f.x; ty = f.y; }
    const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy), m = f.sp * dt * (ph === 'live' ? 1 : .6);
    if (d > .5) { f.x += dx / d * Math.min(d, m); f.y += dy / d * Math.min(d, m); f.step = (f.step || 0) + m; f.face = Math.sign(dx) || f.face; }
  }
}
function live(dt) {
  const r = res, t = pt;
  if (r.kind === 'four') { const p = r.pos(Math.min(t, r.tb)); ball.x = p.x; ball.y = p.y; ball.z = 0; if (t >= r.tb + .2) { scoreRuns(4, 'FOUR!'); } runners = t / RUNT; return; }
  if (r.kind === 'ground') {
    runners = Math.min(t / RUNT, r.runs + .99);
    if (!r.f) { const p = r.pos(t); ball.x = p.x; ball.y = p.y; if (t > r.tStop + 1) scoreRuns(2, '2 RUNS'); return; }
    if (t < r.tc) { const p = r.pos(t); ball.x = p.x; ball.y = p.y; ball.z = 0; }
    else if (t < r.tc + r.thr) {
      const k = (t - r.tc) / r.thr, f = r.f;
      if (r.dog && t - r.tc < 1.6) { f.hold = 0; f.tx = f.hx + Math.sin(t * 3) * 30; f.ty = f.hy - 10; ball.x = f.x + 3; ball.y = f.y - 1; if (!r.barked) { r.barked = 1; PP.floatText('WOOF!', f.x, f.y - 10, '#fff'); PP.sfx('pop'); } }
      else { const tt = (t - r.tc - (r.dog ? 1.6 : 0)) / (r.thr - (r.dog ? 1.6 : 0)); ball.x = r.pc.x + (r.end.x - r.pc.x) * Math.max(0, tt); ball.y = r.pc.y + (r.end.y - r.pc.y) * Math.max(0, tt); ball.z = Math.sin(Math.max(0, tt) * Math.PI) * 8; if (r.dog) { r.f.tx = null; } }
    } else { ball.x = r.end.x; ball.y = r.end.y; ball.z = 0; scoreRuns(r.runs, r.runs ? r.runs + (r.runs > 1 ? ' RUNS' : ' RUN') : 'NO RUN'); }
    return;
  }
  // loft / six / catch
  const k = Math.min(1, t / r.tf);
  ball.x = r.x0 + (r.px - r.x0) * k; ball.y = r.y0 + (r.py - r.y0) * k; ball.z = Math.sin(k * Math.PI) * r.h;
  runners = t / RUNT;
  if (k >= 1) {
    if (r.kind === 'six') { scoreRuns(6, 'SIX!'); PP.burst(ball.x, ball.y, 14, ['#fff', '#7ad0ff'], 60, .7, 60); }
    else if (r.kind === 'catch') { out(r.edge ? 'CAUGHT ON THE ROPE!' : 'CAUGHT!'); ph = 'dead'; pt = 0; }
    else { // lands safe -> roll
      const ang = Math.atan2(r.py - r.y0, r.px - r.x0); PP.sfx('tick'); balls--; ground(r.px, r.py, ang, 38, r.tf); }
  }
}
function scoreRuns(n, t) {
  runs += n; msg = t; msgC = n >= 4 ? '#ffd23f' : '#fff'; last.push(String(n)); ph = 'dead'; pt = 0;
  if (n >= 4) { PP.sfx('win'); PP.shake(2); } else if (n) PP.sfx('coin');
}
function finishBall() {
  const lv = LV[L]; stumpsDown = 0; ball.vis = 0; for (const f of fld) { f.tx = null; f.hold = 0; }
  if (last.length > 6) last.shift();
  if (runs >= lv.tg) { ended = 'win'; PP.sfx('win'); const st = 1 + (lv.b - balls >= 3 ? 1 : 0) + (wk === 0 ? 1 : 0); S.stars[L] = Math.max(S.stars[L] || 0, st); if (L + 2 > S.open) S.open = Math.min(LV.length, L + 2); save(); return; }
  if (wk >= WK || balls >= lv.b) { ended = 'lose'; PP.sfx('lose'); return; }
  if (LV[L].wind && Math.random() < .3) newWind();
  ph = 'ready'; pt = 0; msg = '';
}
// ---------- render ----------
const umbA = (c1, i) => art('bcu' + i, 78, 84, c => { Q(c, 36, 20, 6, 62, K); Q(c, 38, 22, 2, 58, '#ffffff'); el(c, 39, 24, 38, 22, K); for (let y = 0; y < 21; y++) { const w = 35 * Math.sqrt(1 - ((21 - y) / 21) ** 2); for (let k = 0; k < 6; k++) { const x0 = 39 - w + k * w / 3; Q(c, x0, 4 + y, w / 3 + 1, 1, k % 2 ? '#ffffff' : c1); } } Q(c, 1, 25, 77, 22, 'rgba(0,0,0,0)'); c.clearRect(0, 26, 36, 22); c.clearRect(42, 26, 36, 22); Q(c, 2, 24, 75, 3, K); Q(c, 36, 24, 6, 58, K); Q(c, 38, 26, 2, 54, '#ffffff'); });
const towA = (c1, i) => art('bct' + i, 66, 42, c => { Q(c, 0, 0, 66, 42, K); Q(c, 3, 3, 60, 36, c1); for (let k = 0; k < 4; k++) Q(c, 3, 7 + k * 9, 60, 4, '#ffffff'); Q(c, 6, 8, 14, 26, '#ffe8a0'); });
const PLT = ['#ff5a7a', '#3aa0ff', '#ffb02a', '#5ac85a', '#b07aff'], bcks = ['cap', 'straw', 'pony', 'curly', 'band', 'short'], HRS = ['#5a3420', '#e8a840', '#2a2030', '#a04a2a'];
function beach(m) { still('bcsand' + m, c => { const r = ART.rnd(12), Y0 = m ? 132 : 48; if (m) { ART.sky(c, 0, 0, 960, 62, '#4ab0f4', '#c8f0ff', 8); } ART.sky(c, 0, m ? 60 : 0, 960, Y0 - (m ? 60 : 0), '#2a8ae0', '#5ad4ec', 8); Q(c, 0, Y0 - 9, 960, 600, '#e4c47c'); Q(c, 0, Y0, 960, 600, '#f8e0a4');
    if (!m) { el(c, CX * 3, CY * 3, RX * 3, RY * 3, '#fce8b4'); for (let k = 0; k < 5; k++) { c.globalAlpha = .3; el(c, CX * 3, CY * 3, (RX - k * 30) * 3, (RY - k * 16) * 3, k % 2 ? '#fce8b4' : '#f4d894'); c.globalAlpha = 1; } }
    for (let k = 0; k < 420; k++) { const x = r() * 960, y = Y0 + 4 + r() * 540; Q(c, x, y, 3 + r() * 5, 2, k % 3 ? '#e0be78' : '#fff6d4'); } for (let k = 0; k < 26; k++) { const x = r() * 940, y = Y0 + 20 + r() * 480; el(c, x, y + 1, 5, 4, K); el(c, x, y, 4, 3, ['#ffb8c0', '#ffffff', '#ffc88a'][k % 3]); } });
  const Y = m ? 44 : 16; for (let x = -8; x < W; x += 12) { const o = Math.sin(PP.time * 1.6 + x * .1) * 2.4; ART.puff(x + 6, Y - 1 + o, 5, 'rgba(255,255,255,.9)'); } for (let k = 0; k < 9; k++) PP.rect((k * 43 + PP.time * 5) % (W + 20) - 14, (m ? 22 : 1) + (k * 5) % 10, 12, 1, 'rgba(255,255,255,.6)');
  if (m) return; for (let k = 0; k < 80; k++) { const a = k / 80 * Math.PI * 2, x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY; ART.puff(x, y, 2.6, K); ART.puff(x, y - .3, 1.8, k % 4 < 2 ? '#f0483e' : '#ffffff'); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + .13, x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY, w = Math.sin(PP.time * 4 + k) * 1; if (y < 18) continue; PP.rect(x - .5, y - 13, 2, 14, K); tri(g, [[x + 1, y - 13], [x + 10, y - 9.5 + w], [x + 1, y - 6]], K); tri(g, [[x + 1.4, y - 11.8], [x + 7.6, y - 9.4 + w], [x + 1.4, y - 7.2]], PLT[k % 4]); }
  [[14, 40, 0], [304, 42, 1], [10, 176, 2]].forEach(([x, y, i]) => { ART.shade(x + 3, y, 11, 3, .2); ART.base(umbA(PLT[i], i), x, y, .36); }); ART.put(towA('#5ac85a', 1), 306, 60, .33); ART.put(towA('#ff8ab8', 2), 14, 56, .33); [[24, 56, '#ffb02a', 0], [294, 58, '#b07aff', 1], [306, 146, '#3aa0ff', 2], [22, 146, '#5ac85a', 3]].forEach(([x, y, c, i]) => ART.kid({ c, t: bcks[i + 1], h: HRS[i], hc: '#f0483e' }, ph === 'dead' && msgC === '#ffd23f' ? 2 : 0, x, y, .62)); }
const stA = [0, 1].map(d => art('bcst' + d, 42, 48, c => { if (d) { [[4, 40, 20, 36], [18, 44, 28, 26], [26, 42, 38, 38]].forEach(a => { line(c, ...a, K, 7); line(c, ...a, '#ffd890', 3); }); line(c, 6, 24, 16, 18, K, 6); line(c, 7, 24, 15, 19, '#d8883a', 2); return; } [9, 18, 27].forEach(x => { Q(c, x - 1, 8, 7, 40, K); Q(c, x + 1, 10, 3, 36, '#ffd890'); Q(c, x + 1, 10, 1, 36, '#ffffff'); }); Q(c, 5, 4, 32, 7, K); Q(c, 7, 6, 28, 3, '#d8883a'); }));
const batA = art('bcbat', 60, 18, c => { Q(c, 0, 5, 20, 8, K); Q(c, 1, 7, 18, 4, '#f0483e'); Q(c, 16, 1, 44, 16, K); Q(c, 18, 3, 40, 12, '#e8b468'); Q(c, 18, 3, 40, 4, '#ffdc9a'); Q(c, 50, 3, 3, 12, '#3f8af0'); });
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L];
  ART.pace(); beach(0);
  // pitch
  PP.rect(149, BOWL.y - 8, 22, BAT.y - BOWL.y + 18, 'rgba(170,120,50,.25)'); PP.rect(150, BOWL.y - 8, 20, BAT.y - BOWL.y + 17, '#fff2cc'); PP.rect(148, BAT.y - 5, 24, 1.6, '#ffffff'); PP.rect(148, BOWL.y + 2, 24, 1.6, '#ffffff');
  stumps(BAT.x, BAT.y + 3, stumpsDown); stumps(BOWL.x, BOWL.y - 2, 0);
  // fielders
  const all = fld.slice().sort((a, b) => a.y - b.y);
  for (const f of all) drawFielder(f);
  // runners / batters
  const rr = ph === 'live' || (ph === 'dead' && res) ? runners : 0, frac = rr % 1, nr = Math.floor(rr), goingUp = nr % 2 === 0;
  const yA = rr ? (goingUp ? BAT.y - (BAT.y - BOWL.y) * Math.min(1, frac * 1.15) : BOWL.y + (BAT.y - BOWL.y) * Math.min(1, frac * 1.15)) : BAT.y;
  const yB = rr ? BOWL.y + BAT.y - yA : BOWL.y + 4;
  drawBatter(rr ? 150 : BAT.x - 7, yA + 2, true); drawKid(rr ? 170 : 172, yB, '#f4f0e8', '#6a4a2a', 1, rr ? PP.time * 30 : 0);
  // bowler
  if (ph === 'runup' || ph === 'ready') { const k = ph === 'runup' ? pt / .9 : 0; drawKid(BOWL.x + 4, BOWL.y - 34 + k * 30, BW[del && ph === 'runup' ? del.kind : 'med'].c, '#3a2a1a', 1, ph === 'runup' ? PP.time * 40 : 0); if (ph === 'runup') PP.text(BW[del.kind].n, BOWL.x + 4, BOWL.y - 48 + k * 30, { a: 'c', c: BW[del.kind].c, sh: K }); }
  else drawKid(BOWL.x + 6, BOWL.y - 4, del ? BW[del.kind].c : '#fff', '#3a2a1a', 1, 0);
  // ball
  if (ball.vis && ph !== 'ready' && ph !== 'runup') { ART.shade(ball.x, ball.y + .6, 3, 1.4, .3); ART.puff(ball.x, ball.y - 1.5 - ball.z, 3, K); ART.puff(ball.x, ball.y - 1.5 - ball.z, 2.2, '#e8f04a'); ART.puff(ball.x - .7, ball.y - 2.2 - ball.z, .8, '#ffffff'); }
  if (res && res.kind !== 'four' && res.kind !== 'ground' && ph === 'live') { g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.ellipse(res.px, res.py, 6 + Math.sin(PP.time * 6), 3, 0, 0, 7); g.stroke(); }
  PP.drawParts();
  hud();
  if (msg && ph === 'dead') PP.text(msg, CX, 70, { a: 'c', s: 2, c: msgC, sh: K });
  if (ended && endT > .5) endPanel();
}
function umbrella(x, y, c) { const i = Math.max(0, PLT.indexOf(c)); ART.shade(x + 3, y, 11, 3, .2); ART.base(umbA(c, i), x, y, .36); }
function stumps(x, y, down) { ART.shade(x + 1, y, 5, 1.4, .25); ART.base(stA[down ? 1 : 0], x, y + 1, .28); }
function drawKid(x, y, shirt, hair, face, step, hat) { const L9 = { c: shirt, h: hair, t: hat ? 'cap' : 'short', hc: hat || shirt, p: '#3f5aa8' }; ART.shade(x, y, 5, 1.6, .22); if (step) ART.man(L9, Math.floor((step | 0) / 4) % 4, x, y, .82, { flip: face < 0 }); else ART.kid(L9, 0, x, y, .72); }
const DG = { c: '#c8783a', c2: '#fff0d8', ear: 'down', tail: 'thin', col: '#f0483e' };
function drawFielder(f) { if (f.dog) { ART.shade(f.x, f.y, 8, 2, .22); ART.beast(DG, f.tx !== null && f.tx !== undefined ? Math.floor((f.step || 0) / 5) % 4 : Math.hypot(f.x - f.hx, f.y - f.hy) > 1 ? Math.floor((f.step || 0) / 5) % 4 : 6, f.x, f.y, .95, { flip: (f.face || 1) < 0 }); return; }
  if (f.keep) { ART.shade(f.x, f.y, 6, 1.6, .22); ART.kid({ c: '#4a4a7a', t: 'cap', hc: '#4a4a7a', h: '#2a1a0a', p: '#ffffff' }, 0, f.x, f.y, .78); [-5.4, 5.4].forEach(q => { ART.puff(f.x + q, f.y - 5, 2.6, K); ART.puff(f.x + q, f.y - 5, 1.8, '#ffd23f'); }); return; }
  const i = SHIRT.indexOf(f.c), L9 = { c: f.c, t: bcks[i % 6], h: HRS[i % 4], hc: PLT[(i + 2) % 5] }, mv = f.tx !== null && f.tx !== undefined ? Math.hypot(f.tx - f.x, f.ty - f.y) > 1 : Math.hypot(f.x - f.hx, f.y - f.hy) > 1; ART.shade(f.x, f.y, 5, 1.6, .22); if (mv) ART.man(L9, Math.floor((f.step || 0) / 4) % 4, f.x, f.y, .82, { flip: (f.face || 1) < 0 }); else ART.kid(L9, ph === 'dead' && msgC === '#ff7a6a' ? 2 : 0, f.x, f.y, .72); }
function drawBatter(x, y, bat) { const run9 = ph === 'live', L9 = { c: '#3f8af0', t: 'helmet', hc: '#2a5ad0', p: '#ffffff' }; ART.shade(x, y, 6, 1.8, .24); ART.man(L9, run9 && runners > .02 ? Math.floor(PP.time * 10) % 4 : swingA > 0 ? 6 : 5, x, y, .95);
  const a = swingA > 0 ? Math.PI * .6 - (1 - swingA / .25) * Math.PI * 1.3 : Math.PI * .6, bx = x + 4, by = y - 9; ART.put(batA, bx + Math.cos(a) * 7, by + Math.sin(a) * 7, .27, { rot: a }); }
function hud() {
  const lv = LV[L], need = lv.tg - runs, left = lv.b - balls;
  ART.hud(11);
  PP.text(need > 0 ? 'NEED ' + need + ' OFF ' + left : 'TARGET REACHED', 4, 3, { c: '#fff' });
  PP.text('RUNS ' + runs + '/' + lv.tg, 118, 3, { c: '#ffd23f' });
  for (let i = 0; i < WK; i++) { const x = 186 + i * 9; g.globalAlpha = i < WK - wk ? 1 : .25; ART.put(stA[0], x + 3, 5.4, .18); g.globalAlpha = 1; }
  last.forEach((s, i) => { const x = 220 + i * 11; PP.rect(x, 1, 10, 9, K); PP.rect(x + .7, 1.7, 8.6, 7.6, s === 'W' ? '#f0584a' : s === '6' || s === '4' ? '#ffd23f' : '#8ad4ff'); PP.text(s, x + 5, 3, { a: 'c', c: K }); });
  if (PP.button('II', W - 16, 0, 16, 11, { fill: '#c4cce8' })) state = 'menu';
  if (lv.wind && Math.abs(wind) > 2) PP.text('WIND ' + (wind < 0 ? '<' : '') + Math.round(Math.abs(wind)) + (wind > 0 ? '>' : ''), 4, 15, { c: '#fff', sh: K });
  // controls hint
  if (!ended) { PP.box(2, 156, 74, 22, 'rgba(255,255,255,.82)', K); PP.text('GROUND', 39, 159, { a: 'c', c: '#2a3a5a' }); PP.text('TAP LEFT', 39, 168, { a: 'c', c: '#4a5a7a' });
    PP.box(244, 156, 74, 22, 'rgba(255,255,255,.82)', K); PP.text('LOFT', 281, 159, { a: 'c', c: '#2a3a5a' }); PP.text('TAP RIGHT', 281, 168, { a: 'c', c: '#4a5a7a' }); }
  // timing meter
  if (lastDt !== null && (ph === 'dead' || ph === 'live')) { const x = 112, y = 166; PP.rect(x - 1, y - 1, 98, 8, K); PP.rect(x, y, 96, 6, '#f0584a'); PP.rect(x + 30, y, 36, 6, '#ffd23f'); PP.rect(x + 40, y, 16, 6, '#5ae06a'); PP.rect(x, y, 96, 1.4, 'rgba(255,255,255,.45)');
    const m = Math.max(-1, Math.min(1, lastDt / .25)); PP.rect(x + 48 + m * 46 - 2, y - 3, 4, 12, K); PP.rect(x + 48 + m * 46 - 1, y - 2, 2, 10, '#fff'); PP.text('EARLY', x - 2, y - 1, { a: 'r', c: '#fff', sh: K }); PP.text('LATE', x + 98, y - 1, { c: '#fff', sh: K }); }
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(70, 38, 180, 106, '#24285c'); PP.rect(71, 39, 178, 22, w ? '#8ae06a' : '#ffb0a0');
  PP.text(w ? 'YOU WIN!' : 'ALL OUT', 160, 43, { a: 'c', s: 2, c: K });
  if (w) { const st = 1 + (lv.b - balls >= 3 ? 1 : 0) + (wk === 0 ? 1 : 0); for (let i = 0; i < 3; i++) ART.star(140 + i * 20, 66 + 6.8, i < st, 0.88); PP.text((lv.b - balls) + ' BALLS SPARE  ' + (WK - wk) + ' WICKETS LEFT', 160, 88, { a: 'c', c: '#fff' }); }
  else PP.text(runs + ' RUNS - ' + (lv.tg - runs) + ' SHORT', 160, 74, { a: 'c', c: '#fff' });
  if (!w) PP.text(wk >= WK ? 'THREE WICKETS DOWN' : 'OUT OF BALLS', 160, 88, { a: 'c', c: '#c8d8f0' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#8ae06a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#ffc27a' })) start(L);
  if (PP.button('MATCHES', 110, 124, 100, 14, { fill: '#c8a4ff' })) state = 'menu';
}
function menu() {
  ART.pace(); beach(1); ART.stand('cloud', (PP.time * 3) % 380 - 30, 20, .6); ART.stand('cloud', (PP.time * 3 + 190) % 380 - 30, 16, .5);
  umbrella(14, 178, '#ff5a7a'); umbrella(306, 178, '#3aa0ff');
  ART.title(['BEACH CRICKET'], 6, ['#ffd23f'], PP.time, 2.5);
  PP.text('SWING EARLY TO GO LEFT, LATE TO GO RIGHT', 160, 34, { a: 'c', c: '#fff', sh: K });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 5, r = Math.floor(i / 5), x = 12 + c * 60, y = 50 + r * 62, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 56, 58, { fill: op ? '#8ad4ff' : '#c8b480', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 28, y + 4, { a: 'c', s: 1.5, c: K }); PP.wrap(LV[i].n, 54).forEach((s, k) => PP.text(s, x + 28, y + 16 + k * 8, { a: 'c', c: K }));
      PP.text(LV[i].tg + ' OFF ' + LV[i].b, x + 28, y + 36, { a: 'c', c: '#7a2a1a' });
      for (let k = 0; k < 3; k++) ART.star(x + 18 + k * 10, y + 46 + 3.4, k < st, 0.44); }
    else PP.text('LOCKED', x + 28, y + 24, { a: 'c', c: '#8a7a50' });
  }
}

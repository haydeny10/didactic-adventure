/* Beach Cricket - an original Pixel Pocket game */
const W = 320, H = 180;
PP.screen(W, H, '#e8d49a');
const g = PP.x, K = '#000';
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
const SAND = ['#ecd8a0', '#e4cf94'];
function render() {
  if (state === 'menu') return menu();
  const lv = LV[L];
  // sea + sand
  g.fillStyle = '#e8d49a'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < 14; y++) PP.rect(0, y, W, 1, y < 9 ? '#3aa0d8' : '#5ab8e8');
  for (let x = 0; x < W; x += 16) { const o = Math.sin(PP.time * 2 + x * .1) * 2; PP.rect(x + o, 12, 10, 2, '#f4f8ff'); }
  for (let i = 0; i < 160; i++) PP.rect((i * 71) % W, 16 + (i * 37) % (H - 16), i % 3 ? 1 : 2, 1, i % 5 ? '#d8c080' : '#f4e4b8');
  for (let i = 0; i < 7; i++) { const x = (i * 97 + 30) % W, y = 30 + (i * 53) % 120; if (inside(x, y)) continue; PP.rect(x, y, 3, 2, i % 2 ? '#f4c0c0' : '#fff'); }
  for (let i = 0; i < 10; i++) PP.rect(40 + i * 9, 120 + (i % 2) * 4, 2, 3, '#dcc488');
  // boundary of towels
  for (let k = 0; k < 160; k++) { const a = k / 160 * Math.PI * 2, x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY; PP.rect(x - 1, y - 1, 2, 2, (k >> 2) % 2 ? '#e84a4a' : '#fff'); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + .13, x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY; if (y < 16) continue; PP.rect(x, y - 9, 1, 9, '#8a6a4a'); PP.rect(x + 1, y - 9, 5, 3, k % 2 ? '#ffd23f' : '#3aa0ff'); }
  // decor outside
  umbrella(12, 30, '#ff5a7a'); umbrella(300, 34, '#3aa0ff'); umbrella(10, 168, '#ffb02a'); towel(292, 166, '#5ac85a');
  // pitch
  PP.rect(152, BOWL.y - 6, 16, BAT.y - BOWL.y + 14, '#f4e6be'); PP.rect(150, BAT.y - 4, 20, 1, '#fff'); PP.rect(150, BOWL.y + 2, 20, 1, '#fff');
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
  if (ball.vis && ph !== 'ready' && ph !== 'runup') { PP.rect(ball.x - 2, ball.y, 4, 2, 'rgba(0,0,0,.25)'); PP.rect(ball.x - 2, ball.y - 3 - ball.z, 4, 4, '#3a4a10'); PP.rect(ball.x - 1.5, ball.y - 2.5 - ball.z, 3, 3, '#e8f04a'); PP.rect(ball.x - 1, ball.y - 2 - ball.z, 1, 1, '#fff'); }
  if (res && res.kind !== 'four' && res.kind !== 'ground' && ph === 'live') { PP.rect(res.px - 2, res.py, 5, 1, 'rgba(255,255,255,.5)'); }
  PP.drawParts();
  hud();
  if (msg && ph === 'dead') PP.text(msg, CX, 70, { a: 'c', s: 2, c: msgC, sh: K });
  if (ended && endT > .5) endPanel();
}
function umbrella(x, y, c) { PP.rect(x, y - 8, 1, 10, '#8a6a4a'); PP.rect(x - 7, y - 10, 15, 3, c); PP.rect(x - 5, y - 12, 11, 2, c); PP.rect(x - 3, y - 10, 2, 3, '#fff'); PP.rect(x + 2, y - 10, 2, 3, '#fff'); }
function towel(x, y, c) { PP.rect(x - 8, y - 4, 16, 8, c); PP.rect(x - 8, y - 2, 16, 1, '#fff'); PP.rect(x - 8, y + 1, 16, 1, '#fff'); }
function stumps(x, y, down) { if (down) { PP.rect(x - 4, y - 1, 3, 1, '#c89a5a'); PP.rect(x + 1, y - 3, 1, 4, '#c89a5a'); PP.rect(x + 3, y, 3, 1, '#c89a5a'); return; } for (let i = -1; i <= 1; i++) PP.rect(x + i * 2, y - 6, 1, 6, '#c89a5a'); PP.rect(x - 2, y - 7, 5, 1, '#8a5a2a'); }
function drawKid(x, y, shirt, hair, face, step, hat) {
  x = Math.round(x); y = Math.round(y); const l = (step | 0) % 8 < 4 ? 0 : 1, R = (a, b, w, h, c) => PP.rect(x + a * 2, y + b * 2, w * 2, h * 2, c);
  PP.rect(x - 4, y - 1, 9, 2, 'rgba(0,0,0,.15)');
  R(-1, -1, 1, 1, l ? '#e0b080' : '#5a3a2a'); R(0, -1, 1, 1, l ? '#5a3a2a' : '#e0b080');
  R(-1, -2, 2, 1, '#2a4a8a');
  R(-1.5, -4.5, 3, 2.5, shirt); R(-2, -4, .5, 1.5, '#f0c090'); R(1.5, -4, .5, 1.5, '#f0c090');
  R(-1, -6.5, 2, 2, '#f0c090'); R(-1, -7, 2, .5, hair); R(.5, -6, .5, .5, '#2a1a0a');
  if (hat) { R(-1.5, -7.5, 3, .5, hat); R(-1, -8, 2, .5, hat); }
}
function drawFielder(f) {
  if (f.dog) { const x = Math.round(f.x), y = Math.round(f.y), d = f.face || 1, l = ((f.step || 0) | 0) % 6 < 3; PP.rect(x - 7, y - 1, 14, 2, 'rgba(0,0,0,.15)'); PP.rect(x - 6, y - 7, 12, 5, '#a86a3a'); PP.rect(x - 4, y - 7, 6, 2, '#c88a5a'); PP.rect(d > 0 ? x + 4 : x - 9, y - 11, 5, 5, '#a86a3a'); PP.rect(d > 0 ? x + 8 : x - 10, y - 9, 2, 2, '#2a1a0a'); PP.rect(d > 0 ? x + 6 : x - 7, y - 10, 1, 1, '#000'); PP.rect(d > 0 ? x + 4 : x - 5, y - 12, 2, 3, '#7a4a2a'); PP.rect(d > 0 ? x - 8 : x + 6, y - 9 + (l ? 0 : -1), 2, 2, '#a86a3a'); PP.rect(x - 5, y - 2, 2, 2 + (l ? 1 : 0), '#7a4a2a'); PP.rect(x + 3, y - 2, 2, 3 - (l ? 1 : 0), '#7a4a2a'); return; }
  if (f.keep) { drawKid(f.x, f.y, '#3a3a5a', '#2a1a0a', 1, 0, '#3a3a5a'); PP.rect(f.x - 6, f.y - 8, 3, 3, '#fff'); PP.rect(f.x + 4, f.y - 8, 3, 3, '#fff'); return; }
  drawKid(f.x, f.y, f.c, '#6a4a2a', 1, f.step || 0, '#fff');
}
function drawBatter(x, y, bat) {
  drawKid(x, y, '#2a6ad8', '#2a1a0a', 1, ph === 'live' ? PP.time * 30 : 0, '#2a6ad8');
  const a = swingA > 0 ? Math.PI * .6 - (1 - swingA / .25) * Math.PI * 1.3 : Math.PI * .6, bx = x + 4, by = y - 6;
  g.strokeStyle = '#c8a060'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * 12, by + Math.sin(a) * 12); g.stroke();
  g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * 3, by + Math.sin(a) * 3); g.stroke();
}
function hud() {
  const lv = LV[L], need = lv.tg - runs, left = lv.b - balls;
  PP.rect(0, 0, W, 11, 'rgba(0,30,60,.6)');
  PP.text(need > 0 ? 'NEED ' + need + ' OFF ' + left : 'TARGET REACHED', 4, 3, { c: '#fff' });
  PP.text('RUNS ' + runs + '/' + lv.tg, 118, 3, { c: '#ffd23f' });
  for (let i = 0; i < WK; i++) { const x = 186 + i * 9; for (let s = 0; s < 3; s++) PP.rect(x + s * 2, 3, 1, 6, i < WK - wk ? '#f4e0b0' : '#5a4a3a'); }
  last.forEach((s, i) => { const x = 220 + i * 11; PP.rect(x, 2, 9, 8, s === 'W' ? '#c83a2a' : s === '6' || s === '4' ? '#c89a1a' : '#2a4a6a'); PP.text(s, x + 5, 3, { a: 'c', c: '#fff' }); });
  if (PP.button('II', W - 16, 0, 16, 11, { fill: '#445' })) state = 'menu';
  if (lv.wind && Math.abs(wind) > 2) PP.text('WIND ' + (wind < 0 ? '<' : '') + Math.round(Math.abs(wind)) + (wind > 0 ? '>' : ''), 4, 15, { c: '#fff', sh: K });
  // controls hint
  if (!ended) { PP.box(2, 156, 74, 22, 'rgba(255,255,255,.6)', 'rgba(0,0,0,.3)'); PP.text('GROUND', 39, 159, { a: 'c', c: '#2a3a5a' }); PP.text('TAP LEFT', 39, 168, { a: 'c', c: '#4a5a7a' });
    PP.box(244, 156, 74, 22, 'rgba(255,255,255,.6)', 'rgba(0,0,0,.3)'); PP.text('LOFT', 281, 159, { a: 'c', c: '#2a3a5a' }); PP.text('TAP RIGHT', 281, 168, { a: 'c', c: '#4a5a7a' }); }
  // timing meter
  if (lastDt !== null && (ph === 'dead' || ph === 'live')) { const x = 112, y = 166; PP.rect(x, y, 96, 6, '#2a3a5a'); PP.rect(x + 40, y, 16, 6, '#5ac85a'); PP.rect(x + 30, y, 10, 6, '#c8a83a'); PP.rect(x + 56, y, 10, 6, '#c8a83a');
    const m = Math.max(-1, Math.min(1, lastDt / .25)); PP.rect(x + 48 + m * 46 - 1, y - 2, 2, 10, '#fff'); PP.text('EARLY', x - 2, y - 1, { a: 'r', c: '#2a3a5a' }); PP.text('LATE', x + 98, y - 1, { c: '#2a3a5a' }); }
}
function endPanel() {
  const w = ended === 'win', lv = LV[L];
  PP.box(70, 40, 180, 104, '#1a3a5a', '#f4e0b0');
  PP.text(w ? 'YOU WIN!' : 'ALL OUT', 160, 48, { a: 'c', s: 2, c: w ? '#ffd23f' : '#ff9a8a', sh: K });
  if (w) { const st = 1 + (lv.b - balls >= 3 ? 1 : 0) + (wk === 0 ? 1 : 0); for (let i = 0; i < 3; i++) PP.text('★', 140 + i * 20, 66, { a: 'c', s: 2, c: i < st ? '#ffd23f' : '#3a4a6a' }); PP.text((lv.b - balls) + ' BALLS SPARE  ' + (WK - wk) + ' WICKETS LEFT', 160, 88, { a: 'c', c: '#fff' }); }
  else PP.text(runs + ' RUNS - ' + (lv.tg - runs) + ' SHORT', 160, 74, { a: 'c', c: '#fff' });
  if (!w) PP.text(wk >= WK ? 'THREE WICKETS DOWN' : 'OUT OF BALLS', 160, 88, { a: 'c', c: '#c8d8f0' });
  const nx = w && L + 1 < LV.length;
  if (nx && PP.button('NEXT', 92, 104, 66, 16, { fill: '#3a8a4a' })) start(L + 1);
  if (PP.button('RETRY', nx ? 162 : 92, 104, nx ? 66 : 136, 16, { fill: '#8a6a3a' })) start(L);
  if (PP.button('MATCHES', 110, 124, 100, 14, { fill: '#5a3a5a' })) state = 'menu';
}
function menu() {
  g.fillStyle = '#e8d49a'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < 40; y++) PP.rect(0, y, W, 1, y < 30 ? (y < 16 ? '#8ad0f8' : '#3aa0d8') : '#5ab8e8');
  PP.rect(292, 2, 12, 10, '#ffe680');
  for (let x = 0; x < W; x += 16) { const o = Math.sin(PP.time * 2 + x * .1) * 2; PP.rect(x + o, 38, 10, 2, '#f4f8ff'); }
  umbrella(20, 60, '#ff5a7a'); umbrella(300, 62, '#3aa0ff');
  PP.text('BEACH CRICKET', 160, 6, { a: 'c', s: 3, c: '#fff', sh: '#1a5a8a' });
  PP.text('SWING EARLY TO GO LEFT, LATE TO GO RIGHT', 160, 30, { a: 'c', c: '#fff', sh: '#1a5a8a' });
  for (let i = 0; i < LV.length; i++) {
    const c = i % 5, r = Math.floor(i / 5), x = 12 + c * 60, y = 50 + r * 62, op = i < S.open, st = S.stars[i] || 0;
    if (PP.button('', x, y, 56, 58, { fill: op ? '#2a6a9a' : '#c8b480', disabled: !op }) && op) start(i);
    if (op) { PP.text(String(i + 1), x + 28, y + 4, { a: 'c', s: 1.5, c: '#fff' }); PP.wrap(LV[i].n, 54).forEach((s, k) => PP.text(s, x + 28, y + 16 + k * 8, { a: 'c', c: '#e0f0ff' }));
      PP.text(LV[i].tg + ' OFF ' + LV[i].b, x + 28, y + 36, { a: 'c', c: '#ffe680' });
      for (let k = 0; k < 3; k++) PP.text('★', x + 18 + k * 10, y + 46, { a: 'c', c: k < st ? '#ffd23f' : '#1a3a5a' }); }
    else PP.text('LOCKED', x + 28, y + 24, { a: 'c', c: '#8a7a50' });
  }
}

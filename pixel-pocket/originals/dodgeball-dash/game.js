/* Dodgeball Dash - an original Pixel Pocket sports game */
const W = 320, H = 200;
const g = ART.start(W, H, '#4a3a78'); PP.wide = 'free';
const { R: Q, el, oe, tri, line, art } = EDU;
const K = '#1a1a2a', CL = 12, CT = 24, CR = 308, CB = 188, MID = 160, PR = 7;
const TEAMS = [
  { n: 'SANDBOX SQUAD', c: ['#ffd23f', '#a8801a'], skill: 0.3, sp: 62 },
  { n: 'PUDDLE JUMPERS', c: ['#5ac8ff', '#2a78a8'], skill: 0.38, sp: 64 },
  { n: 'GREEN GECKOS', c: ['#5ad87a', '#2a8a3a'], skill: 0.46, sp: 67 },
  { n: 'PURPLE PANTHERS', c: ['#c87aff', '#7a3aa8'], skill: 0.54, sp: 70 },
  { n: 'ROCKET ROBINS', c: ['#ff9a5a', '#b85a2a'], skill: .58, sp: 72 },
  { n: 'THUNDER BOLTS', c: ['#f4f4f4', '#8a8a9a'], skill: .64, sp: 75 },
];
const MY = ['#ff5a6a', '#a82a3a'];
let S = PP.load('dodgeball-dash', { open: 1, wins: [] });
let rt = 60, state = 'menu', ti = 0, T, pl, balls, wins, round, msg = '', msgT = 0, clock = 0, ctl = null, result = null, cur = 0, endT = 0;
function start(i) { ti = i; T = TEAMS[i]; wins = [0, 0]; round = 0; newRound(); PP.sfx('click'); }
function newRound() { pl = []; for (let tm = 0; tm < 2; tm++) for (let k = 0; k < 3; k++) pl.push({ tm, x: tm ? 250 : 70, y: 56 + k * 52, vx: 0, vy: 0, out: false, ball: null, catchT: 0, catchCD: 0, wind: 0, aim: null, think: 0, tx: 0, ty: 0, hitT: 0, face: tm ? -1 : 1, sp: tm ? T.sp : 72, skill: tm ? T.skill : .55 });
  balls = [0, 1, 2].map(k => ({ x: MID, y: 56 + k * 52, vx: 0, vy: 0, z: 0, st: 'ground', owner: null, thrower: null, dist: 0 }));
  cur = 0; rt = 60; state = 'count'; msg = 'ROUND ' + (round + 1); msgT = 1.8; endT = 0; }
const half = p => p.tm ? [MID + 4 + PR, CR - PR] : [CL + PR, MID - 4 - PR];
const alive = tm => pl.filter(p => p.tm === tm && !p.out);
function throwBall(p, tg) { const b = p.ball; if (!b) return; const T0 = Math.hypot(tg.x - p.x, tg.y - p.y) / 200; let tx = tg.x + tg.vx * T0 * (.4 + p.skill * .6), ty = tg.y + tg.vy * T0 * (.4 + p.skill * .6);
  const err = (1 - p.skill) * 26 * (p.tm || p !== pl[cur] ? 1 : .35); tx += (Math.random() - .5) * err; ty += (Math.random() - .5) * err * 1.4;
  const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, sp = p.tm ? 175 + T.skill * 50 : 205; b.st = 'fly'; b.vx = dx / d * sp; b.vy = dy / d * sp; b.x = p.x + dx / d * 7; b.y = p.y + dy / d * 7; b.thrower = p; b.owner = null; b.dist = 0; p.ball = null; p.wind = 0; p.face = Math.sign(dx) || p.face; PP.sfx('shoot'); }
function nearestFoe(p) { let best = null, bd = 1e9; alive(1 - p.tm).forEach(o => { const d = Math.hypot(o.x - p.x, o.y - p.y) + o.catchCD * 0; if (d < bd) { bd = d; best = o; } }); return best; }
function tryCatch(p) { if (p.catchCD > 0 || p.ball) return; p.catchT = .32; p.catchCD = .9; PP.sfx('tick'); }
function ai(p, dt) { const [x0, x1] = half(p); p.think -= dt; p.catchCD = Math.max(0, p.catchCD);
  // incoming danger
  let danger = null; balls.forEach(b => { if (b.st !== 'fly' || b.thrower.tm === p.tm) return; const rx = p.x - b.x, ry = p.y - b.y, vv = b.vx * b.vx + b.vy * b.vy, tt = (rx * b.vx + ry * b.vy) / vv; if (tt < 0 || tt > .45) return; const cx = b.x + b.vx * tt - p.x, cy = b.y + b.vy * tt - p.y; if (Math.hypot(cx, cy) < 11) danger = { b, tt, cx, cy }; });
  if (danger && !p.react) { p.react = Math.random() < p.skill * .9 ? (Math.random() < p.skill * .45 && !p.ball ? 'catch' : 'dodge') : 'none'; p.reactT = .12 + (1 - p.skill) * .25; }
  if (!danger) p.react = null;
  if (p.react) { p.reactT -= dt; if (p.reactT <= 0) { if (p.react === 'catch' && danger.tt < .3) { tryCatch(p); p.react = 'done'; } if (p.react === 'dodge') { const b = danger.b, l = Math.hypot(b.vx, b.vy); let px = -b.vy / l, py = b.vx / l; if (danger.cy * py + danger.cx * px > 0) { px = -px; py = -py; } return { ax: px, ay: py }; } } }
  if (p.ball) { if (p.think <= 0) { p.think = .4 + Math.random() * .6; p.tx = p.tm ? MID + 20 + Math.random() * 40 : MID - 60 + Math.random() * 40; p.ty = CT + 20 + Math.random() * (CB - CT - 40); }
    p.wind += dt; if (p.wind > 1.1 - p.skill * .5 + Math.random() * .4) { const tg = alive(1 - p.tm)[Math.floor(Math.random() * alive(1 - p.tm).length)]; if (tg) throwBall(p, tg); } }
  else { let bb = null, bd = 1e9; balls.forEach(b => { if (b.st !== 'ground' || b.x < x0 - PR - 6 || b.x > x1 + PR + 6) return; if (pl.some(o => o !== p && o.tm === p.tm && !o.out && o.goal === b && Math.hypot(o.x - b.x, o.y - b.y) < Math.hypot(p.x - b.x, p.y - b.y))) return; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; bb = b; } }); p.goal = bb;
    if (bb) { p.tx = bb.x; p.ty = bb.y; } else if (p.think <= 0) { p.think = .6 + Math.random(); p.tx = p.tm ? MID + 50 + Math.random() * 90 : MID - 140 + Math.random() * 90; p.ty = CT + 16 + Math.random() * (CB - CT - 32); } }
  const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy); if (d < 4) return { ax: 0, ay: 0 }; return { ax: dx / d, ay: dy / d }; }
const MUS_G = PP.genSong('dodgeball-dash', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state === 'count') { if (msgT <= 0) { state = 'play'; PP.sfx('power'); } return; }
  if (state !== 'play' && state !== 'roundEnd') return;
  if (state === 'roundEnd') { endT -= dt; if (endT <= 0) nextRound(); }
  if (pl[cur].out) { const n = pl.findIndex(p => p.tm === 0 && !p.out); if (n >= 0) cur = n; }
  pl.forEach((p, i) => { if (p.out) return; p.catchT = Math.max(0, p.catchT - dt); p.catchCD = Math.max(0, p.catchCD - dt); if (p.hitT > 0) p.hitT -= dt;
    let ax = 0, ay = 0, me = i === cur && state === 'play';
    if (me) { const c = ctl ? ctl(p) : null;
      if (c) { ax = c.ax; ay = c.ay; if (c.act) { if (p.ball) { const tg = nearestFoe(p); if (tg) throwBall(p, tg); } else tryCatch(p); } }
      else { ax = (PP.down('ArrowRight', 'KeyD') ? 1 : 0) - (PP.down('ArrowLeft', 'KeyA') ? 1 : 0); ay = (PP.down('ArrowDown', 'KeyS') ? 1 : 0) - (PP.down('ArrowUp', 'KeyW') ? 1 : 0);
        if (PP.ptr.down && !(PP.isTouch && PP.ptr.x > 250 && PP.ptr.y > 140)) { const dx = PP.ptr.x - p.x, dy = PP.ptr.y - p.y, d = Math.hypot(dx, dy); if (d > 4) { ax = dx / d; ay = dy / d; } }
        const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; }
        if (PP.hit('Space', 'Enter', 'act')) { if (p.ball) { const tg = nearestFoe(p); if (tg) throwBall(p, tg); } else tryCatch(p); } } }
    else if (state === 'play') { const c = ai(p, dt); ax = c.ax; ay = c.ay; }
    const sp = p.sp * (p.ball ? .9 : 1) * (p.catchT > 0 ? .4 : 1); p.vx += (ax * sp - p.vx) * Math.min(1, dt * 10); p.vy += (ay * sp - p.vy) * Math.min(1, dt * 10); p.x += p.vx * dt; p.y += p.vy * dt; if (ax) p.face = Math.sign(ax);
    const [x0, x1] = half(p); p.x = Math.max(x0, Math.min(x1, p.x)); p.y = Math.max(CT + PR, Math.min(CB - PR, p.y));
    if (p.ball) { p.ball.x = p.x + p.face * 8; p.ball.y = p.y - 2; } });
  // separation within team
  for (let a = 0; a < pl.length; a++) for (let b = a + 1; b < pl.length; b++) { const p = pl[a], q = pl[b]; if (p.out || q.out || p.tm !== q.tm) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < PR * 2 && d > 0) { const o = (PR * 2 - d) / 2; p.x -= dx / d * o; p.y -= dy / d * o; q.x += dx / d * o; q.y += dy / d * o; } }
  balls.forEach(b => {
    if (b.st === 'ground') { b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(.15, dt); b.vx *= f; b.vy *= f; wall(b);
      pl.forEach(p => { if (p.out || p.ball || b.st !== 'ground') return; if (Math.hypot(p.x - b.x, p.y - b.y) < PR + 8) { b.st = 'held'; b.owner = p; p.ball = b; p.wind = 0; p.think = 0; if (!p.tm) PP.sfx('click'); } }); }
    else if (b.st === 'fly') { const st = Math.hypot(b.vx, b.vy) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.dist += st; b.z = Math.sin(Math.min(1, b.dist / 240) * Math.PI) * 6;
      if (wall(b) || b.dist > 260) dead(b);
      for (const p of pl) { if (b.st !== 'fly' || p.out || p.tm === b.thrower.tm) continue; if (Math.hypot(p.x - b.x, p.y - b.y) < PR + 3) {
        if (p.catchT > 0 && !p.ball) { b.st = 'held'; b.owner = p; p.ball = b; p.wind = 0; knock(b.thrower, 'CAUGHT!'); PP.sfx('coin'); if (!p.tm) PP.floatText('CATCH', p.x, p.y - 12, '#ffd23f'); revive(p.tm); }
        else { knock(p, 'OUT'); b.vx *= -.3; b.vy *= -.3; dead(b); } } } } });
  if (state === 'play') { rt -= dt; const a0 = alive(0).length, a1 = alive(1).length;
    if (rt <= 0 && a0 === a1) { state = 'roundEnd'; endT = 2; round--; msg = 'TIME UP - REPLAY'; msgT = 2; PP.sfx('tick'); return; }
    if (!a0 || !a1 || rt <= 0) { const won = a1 === 0 || (a0 && a0 > a1); wins[won ? 0 : 1]++; state = 'roundEnd'; endT = 2; msg = won ? 'ROUND WON!' : 'ROUND LOST'; msgT = 2; PP.sfx(won ? 'win' : 'lose'); } }
}
function wall(b) { let hit = false; if (b.x < CL + 3) { b.x = CL + 3; b.vx = Math.abs(b.vx) * .5; hit = true; } if (b.x > CR - 3) { b.x = CR - 3; b.vx = -Math.abs(b.vx) * .5; hit = true; } if (b.y < CT + 3) { b.y = CT + 3; b.vy = Math.abs(b.vy) * .5; hit = true; } if (b.y > CB - 3) { b.y = CB - 3; b.vy = -Math.abs(b.vy) * .5; hit = true; } return hit; }
function dead(b) { b.st = 'ground'; b.z = 0; b.vx *= .5; b.vy *= .5; b.thrower = null; }
function knock(p, why) { if (p.out) return; p.out = true; if (p.ball) { const b = p.ball; b.st = 'ground'; b.owner = null; b.vx = (Math.random() - .5) * 30; b.vy = (Math.random() - .5) * 30; p.ball = null; } PP.sfx(p.tm ? 'pop' : 'hit'); PP.shake(p.tm ? 2 : 4); PP.burst(p.x, p.y, 12, ['#fff', p.tm ? T.c[0] : MY[0]], 60, .5, 14); PP.floatText(why, p.x, p.y - 10, p.tm ? '#5ad87a' : '#ff6a6a'); }
function revive(tm) { const o = pl.find(p => p.tm === tm && p.out); if (o) { o.out = false; o.x = tm ? 290 : 30; o.y = CT + 20; PP.floatText('BACK IN', o.x, o.y - 10, '#9fe0ff'); } }
function nextRound() { round++; if (wins[0] >= 2 || wins[1] >= 2) { const won = wins[0] >= 2; if (won) { S.open = Math.max(S.open, ti + 2); S.wins[ti] = 1; PP.save('dodgeball-dash', S); PP.burst(160, 90, 40, ['#ffd23f', '#fff'], 120, 1, 60); } result = { won }; state = 'done'; PP.sfx(won ? 'win' : 'lose'); return; } newRound(); }
// ---------- drawing ----------
/* kids at double size. h picks hair and skin; v: 0 stand, 1-2 run, t about to throw, c catching */
const kidA = (c0, c1, h, v) => art('dbk' + c0 + h + v, 60, 72, c => { const sk = ['#f8d0a8', '#c88c5c', '#ffe0c0', '#8a5a3c'][h % 4], hr = ['#5a3420', '#2a2030', '#e8b040', '#1e1a24', '#c8582a', '#6a3a24'][h], l = ART.mix(c0, '#ffffff', .45), run = v === 1 || v === 2, X = 28, L = (a, b, e, f, w, q) => { line(c, a, b, e, f, K, w + 3); line(c, a, b, e, f, q, w); };
  const LG = run ? (v === 1 ? [[23, 50, 14, 60], [33, 50, 42, 62]] : [[23, 50, 28, 64], [33, 50, 27, 60]]) : [[23, 50, 21, 64], [33, 50, 36, 64]]; LG.forEach((p, i) => { L(...p, 6, i ? sk : ART.mix(sk, '#5a2030', .2)); oe(c, p[2] + 2, p[3] + 2, 5, 3, '#ffffff'); Q(c, p[2] - 3, p[3] + 4, 11, 2, c1); }); const b = run && v === 2 ? 1 : 0;
  const AR = v === 'c' ? [[22, 35, 10, 24], [35, 35, 48, 24]] : v === 't' ? [[22, 35, 12, 40], [35, 35, 44, 22]] : run ? (v === 1 ? [[22, 36, 14, 44], [35, 36, 45, 40]] : [[22, 36, 17, 46], [35, 36, 38, 47]]) : [[22, 36, 16, 48], [35, 36, 41, 48]]; L(...AR[0], 5, sk);
  tri(c, [[19, 44], [38, 44], [41, 56], [30, 56], [28, 52], [26, 56], [16, 56]], K); tri(c, [[21, 45], [36, 45], [39, 54], [31, 54], [28, 49], [25, 54], [18, 54]], '#3a4478'); Q(c, 17, 29 - b, 23, 20, K); Q(c, 19, 31 - b, 19, 16, c0); Q(c, 19, 31 - b, 5, 16, l); Q(c, 33, 31 - b, 5, 16, c1); Q(c, 19, 38 - b, 19, 4, '#ffffff'); L(...AR[1], 5, sk); AR.forEach(a => { line(c, a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, K, 9); line(c, a[0], a[1], (a[0] + a[2]) / 2, (a[1] + a[3]) / 2, c0, 6); oe(c, a[2], a[3], 3, 3, sk); });
  oe(c, X, 18 - b, 12, 12, sk); el(c, X - 1, 10 - b, 13, 6, K); el(c, X - 1, 10 - b, 12, 5, hr); Q(c, 15, 10 - b, 4, 9, hr); if (h === 1 || h === 4) { oe(c, 12, 14 - b, 4, 5, hr); } if (h === 2) tri(c, [[20, 6 - b], [24, 0], [28, 5 - b], [33, 0], [36, 7 - b]], hr); Q(c, 16, 12 - b, 25, 3, c1); Q(c, 16, 12 - b, 25, 1, l); el(c, 24, 5 - b, 5, 1, ART.mix(hr, '#ffffff', .3)); [30, 37].forEach(x => { el(c, x, 20 - b, 2, 3, K); Q(c, x, 18 - b, 1, 2, '#ffffff'); }); el(c, 27, 24 - b, 2, 1, '#ff9a8a'); v === 't' || v === 'c' ? el(c, 34, 26 - b, 2, 2, '#8a2a34') : Q(c, 32, 26 - b, 5, 1, '#8a2a34'); });
const ballA = art('dbball', 30, 30, c => { el(c, 15, 15, 14, 14, K); el(c, 15, 15, 12, 12, '#d83a34'); el(c, 13, 13, 9, 9, '#ff5a4a'); el(c, 10, 9, 3, 2, '#ffd0c4'); for (let k = -11; k < 12; k++) Q(c, 15 + k, 15 + Math.sin(k * .28) * 4, 1, 1, '#8a1e2a'); for (let k = -11; k < 12; k++) Q(c, 15 - Math.sin(k * .28) * 4, 15 + k, 1, 1, '#8a1e2a'); });
const dball = (x, y, z = 0, spin = 0, fly) => { ART.shade(x, y + 4, 4.5, 1.7, .28); if (fly) { const s = Math.hypot(fly.vx, fly.vy) || 1; for (let k = 1; k < 5; k++) { g.globalAlpha = .34 - k * .065; el(g, x - fly.vx / s * k * 5, y - z - fly.vy / s * k * 5, 4.4 - k * .6, 4.4 - k * .6, '#ff9a6a'); } g.globalAlpha = 1; } ART.put(ballA, x, y - z, .36, { rot: spin }); };
function kid(p, i) { const c = p.tm ? T.c : MY, mv = Math.hypot(p.vx, p.vy) > 10, h = i < 0 ? (p.tm ? 1 : 0) : (i * 2 + (p.tm ? ti : 0)) % 6, v = p.catchT > 0 ? 'c' : p.ball && p.wind > .25 && !mv ? 't' : mv ? 1 + Math.floor(clock * 9 + i) % 2 : 0; ART.shade(p.x, p.y + 8, 9, 3, .28); if (i === cur && state !== 'menu') { g.lineWidth = 1.4; g.strokeStyle = '#ffd23f'; g.beginPath(); g.ellipse(p.x, p.y + 8, 10.5 + Math.sin(clock * 5) * .6, 3.8, 0, 0, 7); g.stroke(); }
  if (p.catchT > 0) { ART.glow(p.x, p.y - 4, 20, '#ffe08a', .6); g.lineWidth = 1.4; g.strokeStyle = '#ffd23f'; g.beginPath(); g.arc(p.x, p.y - 4, 15, 0, 7); g.stroke(); } ART.put(kidA(c[0], c[1], h, v), p.x, p.y - 8.6 + (mv ? 0 : Math.sin(clock * 3 + p.y) * .4), .5, { flip: p.face < 0 }); if (i === cur && state !== 'menu') { const y = p.y - 34 + Math.sin(clock * 6) * 1.4; tri(g, [[p.x - 5.6, y - 1], [p.x + 5.6, y - 1], [p.x, y + 6.6]], K); tri(g, [[p.x - 3.8, y], [p.x + 3.8, y], [p.x, y + 5]], '#ffd23f'); } }
function court() { const o = T.c; ART.bg('dbc' + TEAMS.indexOf(T), c => { Q(c, 0, 0, W, H, '#4a3a78'); for (let y = 0; y < H; y += 6) for (let x = (y / 6 % 2) * 7; x < W + 7; x += 14) { Q(c, x - 7, y, 13, 5, (x * 3 + y) % 5 ? '#54448a' : '#5e4e98'); } Q(c, 0, 0, W, 13, '#24285c');
    Q(c, CL - 6, CT - 6, CR - CL + 12, CB - CT + 12, K); Q(c, CL - 5, CT - 5, CR - CL + 10, CB - CT + 10, '#8a5a3a'); Q(c, CL - 5, CT - 5, CR - CL + 10, 1, '#c89058'); const r = ART.rnd(4); for (let y = CT; y < CB; y += 8) { for (let x = CL - ((y * 7) % 46); x < CR; x += 46) { const a = Math.max(CL, x), w = Math.min(CR, x + 46) - a; if (w <= 0) continue; const f = ['#e8ac68', '#dc9e5a', '#f0b878'][Math.floor(r() * 3)]; Q(c, a, y, w, Math.min(8, CB - y), f); Q(c, a, y, w, 1, ART.mix(f, '#ffffff', .3)); Q(c, a + w - 1, y, 1, 8, '#b87a40'); Q(c, a, Math.min(CB - 1, y + 7), w, 1, '#c08248'); for (let k = 0; k < 3; k++) Q(c, a + r() * w * .7, y + 2 + r() * 4, Math.min(8, w * .3), 1, ART.mix(f, '#8a5428', .22)); } }
    c.globalAlpha = .16; Q(c, CL, CT, MID - CL, CB - CT, MY[0]); Q(c, MID, CT, CR - MID, CB - CT, o[0]); c.globalAlpha = 1; const wl = '#fffdf4'; [[CL + 3, CT + 3, CR - CL - 6, 1], [CL + 3, CB - 4, CR - CL - 6, 1], [CL + 3, CT + 3, 1, CB - CT - 6], [CR - 4, CT + 3, 1, CB - CT - 6], [MID - 1, CT, 3, CB - CT], [MID - 60, CT + 4, 1, CB - CT - 8], [MID + 60, CT + 4, 1, CB - CT - 8]].forEach(p => Q(c, ...p, wl)); const cy = (CT + CB) / 2; for (let k = 0; k < 160; k++) { const a = k * .0393; Q(c, MID + Math.cos(a) * 20, cy + Math.sin(a) * 20, 2, 2, wl); } el(c, MID, cy, 12, 12, '#ffc22b'); el(c, MID, cy, 9, 9, '#fff4c8'); tri(c, [...Array(10)].map((_, i) => { const a = -1.571 + i * .6283, d = i % 2 ? 3.6 : 8; return [MID + .5 + Math.cos(a) * d, cy + .5 + Math.sin(a) * d]; }), '#f0483e'); Q(c, CL, CT, MID - CL, 2, MY[0]); Q(c, MID, CT, CR - MID, 2, o[0]); });
  for (let i = 0; i < 21; i++) { const x = i * 16 - 2, w = Math.sin(clock * 3 + i) * .6; tri(g, [[x, 13.7], [x + 11, 13.7], [x + 5.5 + w, 19.6]], ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a'][i % 4]); } }
function render() { PP.pad((state === 'play' || state === 'count') && { b: [[pl[cur] && pl[cur].ball ? 'THROW' : 'CATCH', 'Space']] }); if (!T) T = TEAMS[0]; ART.pace(); court();
  if (state === 'menu') return menu();
  const ds = [...pl.map((p, i) => ({ y: p.y, f: () => !p.out && kid(p, i) })), ...balls.map(b => ({ y: b.y, f: () => { if (b.st !== 'held') dball(b.x, b.y, b.z, (b.x + b.y) * .12, b.st === 'fly' && b); } }))].sort((a, b) => a.y - b.y);
  ds.forEach(d => d.f()); pl.forEach(p => { if (!p.out && p.ball) ART.put(ballA, p.ball.x, p.ball.y - (p.wind > .25 ? 5 : 0), .36); });
  // benches
  pl.filter(p => p.out).forEach((p, k) => { const bx = p.tm ? 300 - (pl.filter(q => q.out && q.tm === 1).indexOf(p)) * 12 : 20 + pl.filter(q => q.out && q.tm === 0).indexOf(p) * 12; const c = p.tm ? T.c : MY; g.save(); g.beginPath(); g.rect(0, 180, W, 20); g.clip(); ART.put(kidA(c[0], c[1], (pl.indexOf(p) * 2 + (p.tm ? ti : 0)) % 6, 0), bx, 199, .36, { flip: p.tm === 1 }); g.restore(); });
  PP.drawParts();
  ART.hud(13, '#24285c'); PP.text('YOU', 4, 3, { c: MY[0] }); PP.text(wins[0] + ' - ' + wins[1] + '   ' + Math.ceil(Math.max(0, rt)), W / 2, 3, { a: 'c', c: '#fff' }); PP.text(T.n, 316, 3, { a: 'r', c: T.c[0] });
  if (msgT > 0) PP.text(msg, W / 2, 86, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'count' && round === 0) PP.text(PP.isTouch ? 'HOLD TO MOVE - TAP ACTION TO THROW OR CATCH' : 'MOVE WITH ARROWS OR MOUSE - SPACE TO THROW OR CATCH', W / 2, 108, { a: 'c', c: '#fff', sh: K });
  const me = pl[cur]; if (state === 'play' && me && !me.out) PP.text(me.ball ? 'THROW' : me.catchCD > 0 ? '' : 'CATCH READY', W / 2, 176, { a: 'c', c: me.ball ? '#ffd23f' : '#ffffff', sh: K });
  if (state === 'done') { PP.rect(0, 0, W, H, 'rgba(24,20,70,.55)'); const r = result; ART.panel(28, 36, 264, 104); PP.rect(30, 38, 260, 23, r.won ? '#8ae06a' : '#ffb0a0');
    PP.text(r.won ? 'YOU WIN!' : 'KNOCKED OUT', W / 2, 43, { a: 'c', s: 2, c: K }); PP.text('ROUNDS ' + wins[0] + ' - ' + wins[1] + ' VS ' + T.n, W / 2, 72, { a: 'c', c: K });
    PP.text(r.won ? (ti < TEAMS.length - 1 ? 'NEXT TEAM UNLOCKED' : 'YOU ARE THE CHAMPIONS!') : 'WIN TWO ROUNDS TO BEAT THEM', W / 2, 86, { a: 'c', c: r.won ? '#1f8a42' : '#a86a00' }); const nx = r.won && ti < TEAMS.length - 1;
    if (nx && PP.button('NEXT TEAM', 40, 108, 76, 22, { fill: '#8ae06a' })) start(ti + 1);
    if (PP.button('REMATCH', nx ? 122 : 82, 108, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(ti); if (PP.button('TEAMS', nx ? 204 : 164, 108, 76, 22, { fill: '#8ad4ff' })) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV(); }
function menu() { ART.title(['DODGEBALL DASH'], 6, ['#ffd23f'], clock, 3.2);
  const bx = 160 + Math.sin(clock * 2.4) * 40; kid({ x: 112, y: 54, vx: 1, vy: 0, tm: 0, face: 1, catchT: 0 }, -1); kid({ x: 208, y: 54, vx: 1, vy: 0, tm: 1, face: -1, catchT: 0 }, -1); dball(bx, 56, 8 + Math.abs(Math.cos(clock * 2.4)) * 8, clock * 4);
  TEAMS.forEach((Tm, i) => { const x = 14 + (i % 3) * 100, y = 72 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#f4e8d8' })) start(i);
    if (open) { PP.rect(x + 1, y + 1, 90, 17, Tm.c[0]); PP.rect(x + 1, y + 17, 90, 1, K); ART.put(kidA(Tm.c[0], Tm.c[1], (i + 1) % 6, 0), x + 15, y + 34, .42); PP.text(Tm.n, x + 46, y + 9, { a: 'c', c: K }); PP.text('LEVEL ' + (i + 1), x + 56, y + 23, { a: 'c', c: '#5a4a3a' }); if (S.wins[i]) ART.star(x + 56, y + 39, 1, .6); } }); }
PP.vbuttons([{ k: 'act', x: 262, y: 146, w: 54, h: 50, label: 'ACTION' }]);
PP.loop(update, render);

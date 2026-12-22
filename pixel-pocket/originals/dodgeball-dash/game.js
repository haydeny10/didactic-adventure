/* Dodgeball Dash - an original Pixel Pocket sports game */
const W = 320, H = 200;
PP.screen(W, H, '#c87a4a'); PP.wide = 'free';
const g = PP.x, K = '#1a1a2a', CL = 12, CT = 24, CR = 308, CB = 188, MID = 160, PR = 7;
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
function kid(p, i) { let x = Math.round(p.x), y = Math.round(p.y); const c = p.tm ? T.c : MY; g.save(); g.translate(x, y); g.scale(1.6, 1.6); x = 0; y = 0;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 5, 5, 2, 0, 0, 7); g.fill();
  const step = Math.hypot(p.vx, p.vy) > 10 ? Math.floor(clock * 10) % 2 : 0; PP.rect(x - 3, y + 1, 2, 4 - step, K); PP.rect(x + 1, y + 1, 2, 3 + step, K);
  PP.rect(x - 4, y - 5, 8, 7, c[0]); PP.rect(x - 4, y - 5, 8, 1, c[1]); PP.rect(x - 3, y - 11, 6, 6, '#f0c8a0'); PP.rect(x - 3, y - 12, 6, 2, p.tm ? '#3a2a1a' : '#5a3a1a'); PP.rect(x + (p.face > 0 ? 1 : -2), y - 9, 1, 1, K);
  if (p.catchT > 0) { PP.rect(x - 7, y - 6, 3, 3, '#f0c8a0'); PP.rect(x + 4, y - 6, 3, 3, '#f0c8a0'); g.strokeStyle = '#ffd23f'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 3, 9, 0, 7); g.stroke(); }
  if (i === cur && state !== 'menu') { const my = y - 18 + Math.round(Math.sin(clock * 6)); PP.rect(x - 3, my, 7, 2, '#fff'); PP.rect(x - 2, my + 2, 5, 1, '#fff'); PP.rect(x - 1, my + 3, 3, 1, '#fff'); PP.rect(x, my + 4, 1, 1, '#fff'); } g.restore(); }
function court() { PP.rect(0, 0, W, H, '#5a4a6a'); for (let i = 0; i < 40; i++) PP.rect(i * 8, 14, 6, 8, ['#e85a5a', '#5a8ae8', '#ffd23f', '#5ad87a'][i % 4] + '99');
  PP.rect(CL - 3, CT - 3, CR - CL + 6, CB - CT + 6, '#f4f4f4'); PP.rect(CL, CT, CR - CL, CB - CT, '#d89a5a'); for (let x = CL; x < CR; x += 14) PP.rect(x, CT, 1, CB - CT, '#c88a4a');
  PP.rect(MID - 1, CT, 2, CB - CT, '#f4f4f4'); g.strokeStyle = '#f4f4f4'; g.lineWidth = 1.5; g.beginPath(); g.arc(MID, (CT + CB) / 2, 16, 0, 7); g.stroke();
  PP.rect(CL, CT, (MID - CL), 2, MY[0] + '88'); PP.rect(MID, CT, CR - MID, 2, T.c[0] + '88'); }
function render() { PP.pad((state === 'play' || state === 'count') && { b: [[pl[cur] && pl[cur].ball ? 'THROW' : 'CATCH', 'Space']] }); if (!T) T = TEAMS[0]; court();
  if (state === 'menu') return menu();
  const ds = [...pl.map((p, i) => ({ y: p.y, f: () => !p.out && kid(p, i) })), ...balls.map(b => ({ y: b.y, f: () => { if (b.st === 'held') return; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(b.x, b.y + 3, 3, 1.5, 0, 0, 7); g.fill(); PP.rect(b.x - 4, b.y - 4 - b.z, 8, 8, b.st === 'fly' ? '#ff4a3a' : '#e8503a'); PP.rect(b.x - 3, b.y - 3 - b.z, 3, 3, '#ff9a8a'); } }))].sort((a, b) => a.y - b.y);
  ds.forEach(d => d.f()); pl.forEach(p => { if (!p.out && p.ball) { const b = p.ball; PP.rect(b.x - 4, b.y - 4, 8, 8, '#e8503a'); PP.rect(b.x - 2, b.y - 2, 2, 2, '#ff9a8a'); } });
  // benches
  pl.filter(p => p.out).forEach((p, k) => { const bx = p.tm ? 300 - (pl.filter(q => q.out && q.tm === 1).indexOf(p)) * 12 : 20 + pl.filter(q => q.out && q.tm === 0).indexOf(p) * 12; PP.rect(bx - 3, 192, 6, 6, '#f0c8a0'); PP.rect(bx - 4, 196, 8, 4, (p.tm ? T.c : MY)[0]); });
  PP.drawParts();
  PP.rect(0, 0, W, 13, 'rgba(20,20,40,.8)'); PP.text('YOU', 4, 3, { c: MY[0] }); PP.text(wins[0] + ' - ' + wins[1] + '   ' + Math.ceil(Math.max(0, rt)) + 'S', W / 2, 3, { a: 'c', c: '#fff' }); PP.text(T.n, 316, 3, { a: 'r', c: T.c[0] });
  if (msgT > 0) PP.text(msg, W / 2, 86, { a: 'c', s: 2, c: '#fff', sh: K });
  if (state === 'count' && round === 0) PP.text(PP.isTouch ? 'HOLD TO MOVE - TAP ACTION TO THROW OR CATCH' : 'MOVE WITH ARROWS OR MOUSE - SPACE TO THROW OR CATCH', W / 2, 108, { a: 'c', c: '#fff', sh: K });
  const me = pl[cur]; if (state === 'play' && me && !me.out) PP.text(me.ball ? 'THROW' : me.catchCD > 0 ? '' : 'CATCH READY', W / 2, 176, { a: 'c', c: me.ball ? '#ffd23f' : '#ffffffaa' });
  if (state === 'done') { g.fillStyle = 'rgba(20,20,40,.75)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.won ? 'YOU WIN!' : 'KNOCKED OUT', W / 2, 46, { a: 'c', s: 2, c: r.won ? '#ffd23f' : '#ff7a6a', sh: K }); PP.text('ROUNDS ' + wins[0] + ' - ' + wins[1] + ' VS ' + T.n, W / 2, 72, { a: 'c', c: '#fff' });
    PP.text(r.won ? (ti < TEAMS.length - 1 ? 'NEXT TEAM UNLOCKED' : 'YOU ARE THE CHAMPIONS!') : 'WIN TWO ROUNDS TO BEAT THEM', W / 2, 86, { a: 'c', c: r.won ? '#5ad87a' : '#ffb86a' }); const nx = r.won && ti < TEAMS.length - 1;
    if (nx && PP.button('NEXT TEAM', 40, 108, 76, 22, { fill: '#ffd23f' })) start(ti + 1);
    if (PP.button('REMATCH', nx ? 122 : 82, 108, 76, 22, { fill: r.won ? '#f4f4f4' : '#ffd23f' })) start(ti); if (PP.button('TEAMS', nx ? 204 : 164, 108, 76, 22)) state = 'menu'; PP.drawParts(); }
  if ((state === 'play' || state === 'count') && PP.isTouch) PP.drawV(); }
function menu() { g.fillStyle = 'rgba(20,20,40,.45)'; g.fillRect(0, 0, W, H); PP.text('DODGEBALL DASH', W / 2, 8, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  const bx = 160 + Math.sin(clock * 2.4) * 40; kid({ x: 112, y: 52, vx: 1, vy: 0, tm: 0, face: 1, catchT: 0 }, -1); kid({ x: 208, y: 52, vx: 1, vy: 0, tm: 1, face: -1, catchT: 0 }, -1); PP.rect(bx - 3, 46 - Math.abs(Math.cos(clock * 2.4)) * 8, 6, 6, '#e8503a');
  TEAMS.forEach((Tm, i) => { const x = 14 + (i % 3) * 100, y = 72 + Math.floor(i / 3) * 60, open = i < S.open;
    if (PP.button(open ? '' : 'LOCKED', x, y, 92, 52, { disabled: !open, fill: '#f4e8d8' })) start(i);
    if (open) { PP.rect(x + 8, y + 7, 76, 10, Tm.c[0]); PP.text(Tm.n, x + 46, y + 9, { a: 'c', c: K }); PP.text('LEVEL ' + (i + 1), x + 46, y + 23, { a: 'c', c: '#5a4a3a' }); PP.text(S.wins[i] ? 'BEATEN' : '', x + 46, y + 36, { a: 'c', c: '#2a8a3a' }); } }); }
PP.vbuttons([{ k: 'act', x: 262, y: 146, w: 54, h: 50, label: 'ACTION' }]);
PP.loop(update, render);

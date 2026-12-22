/* Penalty Shootout - an original Pixel Pocket game */
const W = 320, H = 200;
PP.screen(W, H, '#1a3a2a');
const g = PP.x, K = '#0e1a12';
const GX0 = 84, GX1 = 236, GY0 = 52, GY1 = 104, PM = (GX1 - GX0) / 7.32, SPOT = { x: 160, y: 176 };
const TEAMS = [['RED FOXES', '#e84a3a', '#fff'], ['BLUE SHARKS', '#3a6ae8', '#fff'], ['GOLD LIONS', '#ffc82a', '#3a2a10'], ['GREEN FROGS', '#3ab84a', '#ffe'], ['PURPLE OWLS', '#8a4ad0', '#ffd23f'], ['ORANGE TIGERS', '#ff8a2a', '#222'], ['SKY EAGLES', '#6ac8f0', '#1a3a6a'], ['PINK FLAMINGOS', '#ff7ac0', '#fff']];
const ROUNDS = ['QUARTER FINAL', 'SEMI FINAL', 'FINAL'];
let S = PP.load('penalty-shootout', { team: 0, cups: 0, goals: 0, saves: 0 });
const save = () => PP.save('penalty-shootout', S);
let state = 'menu', tour = false, round = 0, opp = 1, skill = .3, kicks = [[], []], turn = 0, phase = 'aim', aim = { x: 160, y: 78 }, power = 0, charging = false, ball = null, keeper = null, kicker = null, msg = '', msgT = 0, wait = 0, result = null, dive = null, over = null, sway = 0, cpuAim = null, tell = 0, crowd = 0;
function say(t, d = 1.4) { msg = t; msgT = d; }
function team(i) { return TEAMS[i]; }
function newMatch(o) { opp = o; kicks = [[], []]; turn = 0; over = null; setupKick(); state = 'play'; }
function start(t) { tour = t; round = 0; skill = .35; const pool = TEAMS.map((_, i) => i).filter(i => i !== S.team); PP.shuffle(pool); start.pool = pool; newMatch(pool[0]); }
function setupKick() { ball = { x: SPOT.x, y: SPOT.y, s: 1, t: 0, fly: false }; keeper = { x: 160, y: 104, tx: 160, ty: 104, pose: 0, team: turn === 0 ? opp : S.team }; kicker = { x: 128, y: 196, run: 0, team: turn === 0 ? S.team : opp }; power = 0; charging = false; result = null; dive = null; aim = { x: 160, y: 78 }; cpuAim = null; tell = 0;
  phase = turn === 0 ? 'aim' : 'cpurun'; if (turn === 1) { const corner = Math.random() < .3 + skill * .5; cpuAim = { x: corner ? PP.pick([GX0 + 8, GX1 - 8]) + PP.rnd(-6, 6) : PP.rnd(GX0 + 14, GX1 - 14), y: corner ? PP.rnd(GY0 + 6, GY1 - 8) : PP.rnd(GY0 + 14, GY1 - 6) }; if (Math.random() < .09 - skill * .05) cpuAim.x += PP.pick([-1, 1]) * PP.rnd(20, 40); if (Math.random() < .05) cpuAim.y -= PP.rnd(12, 24); tell = Math.random() < .6 ? Math.sign(cpuAim.x - 160) : -Math.sign(cpuAim.x - 160); kicker.run = 0; wait = 1.2; }
  say(turn === 0 ? 'YOUR KICK' : 'SAVE IT!'); }
function kickBall(target, pw) { ball.fly = true; ball.t = 0; ball.T = .95 - pw * .45; ball.sx = SPOT.x; ball.sy = SPOT.y; ball.tx = target.x; ball.ty = target.y; ball.pw = pw; PP.tone({ n: 1, f: 900, e: 200, d: .12, v: .5 }); PP.tone({ f: 120, e: 60, d: .1, w: 'square', v: .4 }); phase = 'fly'; }
function cpuKeeperDive() { /* guess with skill */ const right = Math.random() < .25 + skill * .55; const gx = right ? ball.tx : PP.rnd(GX0 + 10, GX1 - 10), gy = right ? ball.ty : PP.rnd(GY0 + 10, GY1 - 4); const stay = Math.random() < .12; keeper.tx = stay ? 160 : gx; keeper.ty = stay ? 90 : gy; keeper.delay = .08 + (1 - skill) * .14; keeper.speed = 210 + skill * 140; }
function resolve() {
  const bx = ball.tx, by = ball.ty, inGoal = bx > GX0 + 2 && bx < GX1 - 2 && by > GY0 + 2 && by < GY1; const kx = keeper.x, ky = keeper.y - 14, reach = 15;
  let r; if (!inGoal) { const post = (Math.abs(bx - GX0) < 4 || Math.abs(bx - GX1) < 4) && by > GY0 - 4 && by < GY1 || Math.abs(by - GY0) < 4 && bx > GX0 && bx < GX1; r = post ? 'POST!' : by < GY0 ? 'OVER THE BAR!' : 'WIDE!'; }
  else if (Math.hypot(bx - kx, by - ky) < reach) r = 'SAVED!'; else r = 'GOAL!';
  result = r; const scored = r === 'GOAL!'; kicks[turn].push(scored); crowd = 1.5;
  if (turn === 0) { if (scored) { S.goals++; PP.sfx('win'); PP.shake(3); } else PP.sfx('lose'); } else { if (!scored) { if (r === 'SAVED!') S.saves++; PP.sfx('win'); } else PP.sfx('lose'); } save();
  if (r === 'SAVED!') { ball.bx = (bx - kx) * .8; ball.by = 30; } if (r === 'POST!') PP.tone({ f: 900, e: 600, d: .3, w: 'triangle', v: .4 });
  say(r, 1.6); phase = 'result'; wait = 1.8; checkEnd(); }
function checkEnd() { const a = kicks[0], b = kicks[1], ga = a.filter(Boolean).length, gb = b.filter(Boolean).length, na = a.length, nb = b.length;
  if (na <= 5 && nb <= 5 && !(na === 5 && nb === 5)) { const remA = 5 - na, remB = 5 - nb; if (ga + remA < gb || gb + remB < ga) return end(ga > gb); }
  if (na === nb && na >= 5 && ga !== gb) return end(ga > gb); }
function end(win) { over = { win }; if (win && tour) { if (round === 2) { S.cups++; save(); } } }
function nextKick() { if (over) { phase = 'over'; return; } turn = 1 - turn; setupKick(); }
const MUS_G = PP.genSong('penalty-shootout', false);
function update(dt) { PP.playSong(MUS_G);
  msgT -= dt; crowd = Math.max(0, crowd - dt);
  if (state === 'menu') { if (PP.tapped(110, 80, 100, 20)) { PP.sfx('click'); start(true); } if (PP.tapped(110, 104, 100, 20)) { PP.sfx('click'); start(false); } if (PP.tapped(110, 128, 100, 20) || PP.tapped(40, 128, 30, 20) || PP.tapped(250, 128, 30, 20)) { S.team = (S.team + (PP.ptr.x < 100 ? TEAMS.length - 1 : 1)) % TEAMS.length; save(); PP.sfx('click'); } if (PP.hit('ArrowLeft')) { S.team = (S.team + TEAMS.length - 1) % TEAMS.length; save(); } if (PP.hit('ArrowRight')) { S.team = (S.team + 1) % TEAMS.length; save(); } if (PP.hit('Enter', ' ')) start(true); return; }
  if (phase === 'over') { if (PP.ptr.hit || PP.hit('Enter', ' ')) { PP.sfx('click'); if (over.win && tour && round < 2) { round++; skill = .35 + round * .25; newMatch(start.pool[round]); } else state = 'menu'; } return; }
  if (PP.hit('Escape')) { state = 'menu'; return; }
  const p = PP.ptr;
  if (phase === 'aim') { sway += dt; const kx = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0), ky = (PP.dn() ? 1 : 0) - (PP.up() ? 1 : 0); aim.x += kx * 90 * dt; aim.y += ky * 70 * dt; if (p.down && p.y < 140) { aim.x = p.x; aim.y = p.y; } aim.x = PP.clamp(aim.x, GX0 - 30, GX1 + 30); aim.y = PP.clamp(aim.y, GY0 - 24, GY1 - 2);
    const press = PP.down(' ') || (p.down && p.y >= 140); if (press) { charging = true; power = Math.min(1, power + dt * .9); } else if (charging) { charging = false; phase = 'run'; kicker.run = 0; kicker.pw = Math.max(.15, power); } return; }
  if (phase === 'run') { kicker.run += dt * 2.5; kicker.y = 196 - kicker.run * 14; kicker.x = 128 + kicker.run * 26; if (kicker.run >= 1) { const amp = 4 + kicker.pw * kicker.pw * 18; const t = { x: aim.x + Math.sin(sway * 7.3) * amp, y: aim.y + Math.cos(sway * 5.1) * amp * .7 - (kicker.pw > .85 ? (kicker.pw - .85) * 80 : 0) }; kickBall(t, kicker.pw); cpuKeeperDive(); } return; }
  if (phase === 'cpurun') { wait -= dt; if (wait < .6) { kicker.run = Math.min(1, kicker.run + dt * 1.7); kicker.y = 196 - kicker.run * 14; kicker.x = 128 + kicker.run * 26; }
    if (p.hit && p.y < 150) { dive = { x: p.x, y: p.y }; } if (PP.hit('ArrowLeft')) dive = { x: GX0 + 20, y: 88 }; if (PP.hit('ArrowRight')) dive = { x: GX1 - 20, y: 88 }; if (PP.hit('ArrowUp')) dive = { x: 160, y: 66 }; if (PP.hit(' ')) dive = { x: 160, y: 92 };
    if (wait <= 0) { kickBall(cpuAim, .35 + skill * .45 + PP.rnd(0, .15)); keeper.delay = 0; keeper.speed = 330; if (dive) { keeper.tx = dive.x; keeper.ty = dive.y; } } return; }
  if (phase === 'fly') { ball.t += dt / ball.T; if (turn === 1) { if (p.hit && p.y < 150) dive = { x: p.x, y: p.y }; if (PP.hit('ArrowLeft')) dive = { x: GX0 + 20, y: 88 }; if (PP.hit('ArrowRight')) dive = { x: GX1 - 20, y: 88 }; if (PP.hit('ArrowUp')) dive = { x: 160, y: 66 }; if (dive) { keeper.tx = dive.x; keeper.ty = dive.y + 14; } }
    keeper.delay -= dt; if (keeper.delay <= 0) { const dx = keeper.tx - keeper.x, dy = keeper.ty - keeper.y, d = Math.hypot(dx, dy), m = keeper.speed * dt; if (d > m) { keeper.x += dx / d * m; keeper.y += dy / d * m; } else { keeper.x = keeper.tx; keeper.y = keeper.ty; } keeper.pose = keeper.x < 150 ? -1 : keeper.x > 170 ? 1 : 0; }
    const e = Math.min(1, ball.t); ball.x = PP.lerp(ball.sx, ball.tx, e); ball.y = PP.lerp(ball.sy, ball.ty, e) - Math.sin(e * Math.PI) * (6 + ball.pw * 4); ball.s = 1 - e * .55; if (ball.t >= 1) resolve(); return; }
  if (phase === 'result') { wait -= dt; if (result === 'SAVED!' || result === 'POST!') { ball.x += (ball.bx || 0) * dt * 3; ball.y += (ball.by || 20) * dt * 3; ball.by = (ball.by || 20) + 60 * dt; } else if (result === 'GOAL!') { ball.y = Math.min(ball.y + dt * 10, GY1 - 2); } if (wait <= 0) nextKick(); }
}
function person(x, y, sc, col, col2, back, pose = 0, gloves = false) { const s = sc; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 6 * s, 2 * s, 0, 0, 7); g.fill();
  if (pose && gloves) { g.save(); g.translate(x, y - 10 * s); g.rotate(pose * 1.1); PP.rect(-3 * s, -9 * s, 6 * s, 10 * s, col); PP.rect(-3 * s, 1 * s, 6 * s, 3 * s, '#222'); PP.rect(-2 * s, 4 * s, 2 * s, 6 * s, '#e8b890'); PP.rect(1 * s, 4 * s, 2 * s, 6 * s, '#e8b890'); PP.rect(-2.5 * s, -13 * s, 5 * s, 4 * s, '#e8b890'); PP.rect(-6 * s, -16 * s, 3 * s, 3 * s, '#fff'); PP.rect(3 * s, -16 * s, 3 * s, 3 * s, '#fff'); PP.rect(-5 * s, -13 * s, 2 * s, 5 * s, col); PP.rect(3 * s, -13 * s, 2 * s, 5 * s, col); g.restore(); return; }
  PP.rect(x - 3 * s, y - 8 * s, 2 * s, 8 * s, '#e8b890'); PP.rect(x + 1 * s, y - 8 * s, 2 * s, 8 * s, '#e8b890'); PP.rect(x - 3 * s, y - 3 * s, 2 * s, 3 * s, col2); PP.rect(x + 1 * s, y - 3 * s, 2 * s, 3 * s, col2); PP.rect(x - 3.5 * s, y - 11 * s, 7 * s, 4 * s, '#222'); PP.rect(x - 4 * s, y - 19 * s, 8 * s, 9 * s, col); PP.rect(x - 2.5 * s, y - 23 * s, 5 * s, 4 * s, back ? '#5a3a2a' : '#e8b890');
  if (gloves) { PP.rect(x - 7 * s, y - 20 * s, 3 * s, 7 * s, col); PP.rect(x + 4 * s, y - 20 * s, 3 * s, 7 * s, col); PP.rect(x - 7 * s, y - 22 * s, 3 * s, 3 * s, '#fff'); PP.rect(x + 4 * s, y - 22 * s, 3 * s, 3 * s, '#fff'); } else { PP.rect(x - 6 * s, y - 18 * s, 2 * s, 7 * s, col); PP.rect(x + 4 * s, y - 18 * s, 2 * s, 7 * s, col); }
  if (back) { PP.text(String(9), x, y - 18 * s, { a: 'c', c: col2, s: Math.max(1, s * .8) }); } }
function drawScene() {
  g.fillStyle = '#16203a'; g.fillRect(0, 0, W, 46); for (let r = 0; r < 4; r++) for (let i = 0; i < 64; i++) { const c = TEAMS[(i * 3 + r * 5) % 8][1], j = crowd > 0 && Math.sin(PP.time * 20 + i) > 0 ? -2 : 0; PP.rect(i * 5 + (r % 2) * 2, 4 + r * 9 + j, 3, 4, c); PP.rect(i * 5 + (r % 2) * 2 + 1, 2 + r * 9 + j, 2, 2, '#e8b890'); } PP.rect(0, 40, W, 6, '#2a3a5a'); for (let i = 0; i < 8; i++) PP.rect(i * 40 + 4, 41, 32, 4, i % 2 ? '#ffd23f' : '#fff');
  for (let y = 46; y < H; y += 8) PP.rect(0, y, W, 8, (y / 8 | 0) % 2 ? '#3a9a4a' : '#348e44');
  g.strokeStyle = '#ffffffcc'; g.beginPath(); g.moveTo(20, 104); g.lineTo(300, 104); g.moveTo(54, 104); g.lineTo(20, 150); g.moveTo(266, 104); g.lineTo(300, 150); g.moveTo(10, 200); g.lineTo(50, 150); g.lineTo(270, 150); g.lineTo(310, 200); g.stroke(); PP.rect(158, 175, 4, 2, '#fff');
  /* goal */ PP.rect(GX0 + 4, GY0 - 4, GX1 - GX0 - 8, GY1 - GY0 + 2, '#2a5a3a'); g.strokeStyle = '#ffffff44'; for (let x = GX0; x <= GX1; x += 6) { g.beginPath(); g.moveTo(x + .5, GY0); g.lineTo(x + .5 + (160 - x) * .06, GY1); g.stroke(); } for (let y = GY0; y <= GY1; y += 6) { g.beginPath(); g.moveTo(GX0, y + .5); g.lineTo(GX1, y + .5); g.stroke(); }
  PP.rect(GX0 - 3, GY0 - 3, 3, GY1 - GY0 + 3, '#fff'); PP.rect(GX1, GY0 - 3, 3, GY1 - GY0 + 3, '#fff'); PP.rect(GX0 - 3, GY0 - 3, GX1 - GX0 + 6, 3, '#fff'); PP.rect(GX0 - 3, GY0, 1, GY1 - GY0, '#bbb'); }
function drawBall() { const r = 4 * ball.s + .5; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(ball.x, ball.fly ? PP.lerp(SPOT.y, Math.min(GY1, ball.ty + 10), Math.min(1, ball.t)) + 2 : ball.y + 2, r, r * .4, 0, 0, 7); g.fill(); g.fillStyle = K; g.beginPath(); g.arc(ball.x, ball.y, r + 1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, r, 0, 7); g.fill(); const a = PP.time * (ball.fly ? 20 : 0); g.fillStyle = '#222'; g.fillRect(ball.x - 1 + Math.cos(a) * r * .4, ball.y - 1 + Math.sin(a) * r * .4, 2, 2); }
function drawTally(i, x, y) { const k = kicks[i]; for (let j = 0; j < Math.max(5, k.length + (k.length >= 5 ? 0 : 0)); j++) { const v = k[j], cx = x + j * 9; g.fillStyle = K; g.beginPath(); g.arc(cx, y, 3.5, 0, 7); g.fill(); g.fillStyle = v === undefined ? '#444' : v ? '#5ad06a' : '#e84a3a'; g.beginPath(); g.arc(cx, y, 2.5, 0, 7); g.fill(); } }
function render() {
  drawScene();
  if (state === 'menu') { person(160, 104, 1.2, TEAMS[(S.team + 3) % 8][1], '#fff', false, 0, true); g.fillStyle = '#000a'; g.fillRect(0, 0, W, H); PP.text('PENALTY', W / 2, 18, { a: 'c', s: 3, c: '#fff', sh: K }); PP.text('SHOOTOUT', W / 2, 44, { a: 'c', s: 2.5, c: '#ffd23f', sh: K }); PP.button('CUP', 110, 80, 100, 20); PP.button('QUICK MATCH', 110, 104, 100, 20, { fill: '#8ad0ff', hover: '#aee0ff' });
    const t = TEAMS[S.team]; PP.button(t[0], 110, 128, 100, 20, { fill: t[1], hover: t[1], color: t[2] }); PP.button('<', 40, 128, 30, 20); PP.button('>', 250, 128, 30, 20); PP.text('CUPS ' + S.cups + '   GOALS ' + S.goals + '   SAVES ' + S.saves, W / 2, 160, { a: 'c', c: '#aee0ff' }); PP.text(PP.isTouch ? 'DRAG TO AIM, HOLD BELOW FOR POWER' : 'ARROWS OR MOUSE AIM, HOLD SPACE FOR POWER', W / 2, 178, { a: 'c', c: '#fff8' }); return; }
  const kt = TEAMS[keeper.team], ct = TEAMS[kicker.team];
  const ballBehind = ball.fly && ball.t > .9; if (!ballBehind) person(keeper.x, keeper.y, 1.15, kt[1] === '#3ab84a' ? '#ffd23f' : '#3ab84a', '#222', false, keeper.pose * (keeper.x !== 160 ? Math.min(1, Math.abs(keeper.x - 160) / 40) : 0), true);
  if (phase !== 'fly' && phase !== 'result' || ball.t < .3) person(kicker.x, kicker.y, 1.7, ct[1], ct[2], true); drawBall(); if (ballBehind) person(keeper.x, keeper.y, 1.15, kt[1] === '#3ab84a' ? '#ffd23f' : '#3ab84a', '#222', false, keeper.pose, true);
  if (phase === 'aim') { const amp = 4 + power * power * 18, ax = aim.x + Math.sin(sway * 7.3) * amp, ay = aim.y + Math.cos(sway * 5.1) * amp * .7; g.strokeStyle = power > .85 ? '#ff5a5a' : '#ffd23f'; g.beginPath(); g.arc(ax, ay, 5, 0, 7); g.moveTo(ax - 8, ay); g.lineTo(ax + 8, ay); g.moveTo(ax, ay - 8); g.lineTo(ax, ay + 8); g.stroke();
    PP.rect(214, 184, 100, 10, K); PP.rect(215, 185, 98 * power, 8, power > .85 ? '#ff5a5a' : power > .5 ? '#ffd23f' : '#5ad06a'); PP.rect(298, 184, 1, 10, '#fff'); PP.text('POWER', 264, 174, { a: 'c', c: '#fff', sh: K }); if (!charging) PP.text(PP.isTouch ? 'AIM, THEN HOLD DOWN HERE FOR POWER' : 'AIM, THEN HOLD SPACE FOR POWER', W / 2, 124, { a: 'c', c: '#fff', sh: K }); }
  if (phase === 'cpurun' || (phase === 'fly' && turn === 1)) { if (dive) { g.strokeStyle = '#8affc8'; g.strokeRect(dive.x - 6, dive.y - 6, 12, 12); } if (phase === 'cpurun') PP.text(PP.isTouch ? 'TAP WHERE TO DIVE' : 'CLICK OR ARROWS TO DIVE', W / 2, 186, { a: 'c', c: '#fff', sh: K }); if (wait < .6 && tell) { PP.rect(kicker.x + tell * 8, kicker.y - 30, 2, 2, '#fff8'); } }
  PP.drawParts();
  /* scoreboard */ PP.rect(0, 0, W, 14, '#000c'); const me = TEAMS[S.team], op = TEAMS[opp]; PP.text(me[0], 4, 4, { c: me[1] }); drawTally(0, 4 + PP.tw(me[0]) + 8, 7); PP.text(op[0], 316, 4, { a: 'r', c: op[1] }); drawTally(1, 316 - PP.tw(op[0]) - 8 - Math.max(5, kicks[1].length) * 9 + 9, 7);
  if (tour) { PP.rect(W / 2 - PP.tw(ROUNDS[round]) / 2 - 4, 15, PP.tw(ROUNDS[round]) + 8, 11, '#000c'); PP.text(ROUNDS[round], W / 2, 17, { a: 'c', c: '#ffd23f' }); } const na = kicks[0].length, nb = kicks[1].length; if (na >= 5 && nb >= 5 && !over) { PP.rect(W / 2 - 40, 27, 80, 11, '#000c'); PP.text('SUDDEN DEATH', W / 2, 29, { a: 'c', c: '#ff8a8a' }); }
  if (msgT > 0) PP.text(msg, W / 2, 120, { a: 'c', s: 2.5, c: msg === 'GOAL!' ? (turn === 0 ? '#8aff8a' : '#ff8a8a') : msg === 'SAVED!' ? (turn === 1 ? '#8aff8a' : '#ff8a8a') : '#fff', sh: K });
  if (phase === 'over') { g.fillStyle = '#000c'; g.fillRect(0, 0, W, H); const ga = kicks[0].filter(Boolean).length, gb = kicks[1].filter(Boolean).length; const champ = over.win && tour && round === 2;
    PP.text(champ ? 'CHAMPIONS!' : over.win ? 'YOU WIN!' : 'KNOCKED OUT', W / 2, 50, { a: 'c', s: 3, c: over.win ? '#ffd23f' : '#ff8a8a', sh: K }); PP.text(ga + ' - ' + gb + ' ON PENALTIES', W / 2, 90, { a: 'c', c: '#fff' }); if (champ) { PP.rect(152, 110, 16, 14, '#ffd23f'); PP.rect(156, 124, 8, 6, '#c8a02a'); PP.rect(150, 130, 20, 3, '#8a6a1a'); PP.burst(PP.rnd(40, 280), PP.rnd(20, 60), 2, ['#ffd23f', '#fff', me[1]], 40, .8, 30); }
    PP.text(over.win && tour && round < 2 ? 'TAP FOR THE ' + ROUNDS[round + 1] : 'TAP FOR MENU', W / 2, 160, { a: 'c', c: '#fff8' }); }
}
PP.loop(update, render);

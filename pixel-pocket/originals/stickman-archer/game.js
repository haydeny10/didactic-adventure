/* Stickman Archer - an original Pixel Pocket archery duel */
const W = 320, H = 200;
PP.screen(W, H, '#8ac8f0'); PP.wide = 'in';
const g = PP.x;
const K = '#1e1e2e', WW = 640, GRAV = 190;
let terrain, archers, turn, arrow, cam = 0, camT = 0, wind, state = 'menu', mode = 1, aiming = null, aimA = -.6, aimP = .6, stuck = [], cpuLvl = 0, msg = '', msgT = 0, waitT = 0, round = 1, clouds;
let save = PP.load('stickman-archer', { beaten: 0 });
const COLS = ['#3a6ad0', '#d03a4a'];
function groundY(x) { const i = Math.floor(x / 4); return terrain[PP.clamp(i, 0, terrain.length - 1)]; }
function makeTerrain() { terrain = []; const seed = Math.random() * 100, hillH = 30 + Math.random() * 40; for (let i = 0; i <= WW / 4; i++) { const x = i * 4; let y = 160 - Math.sin(x / 90 + seed) * 8 - Math.sin(x / 37 + seed * 2) * 4; const mid = Math.exp(-((x - WW / 2) ** 2) / (2 * 70 * 70)) * hillH; y -= mid; const sm = (e0, e1, v) => { const t = PP.clamp((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }; const pl = 130, pr = 130 - (cpuLvl % 2) * 10; const kl = 1 - sm(60, 120, x), kr = sm(WW - 120, WW - 60, x); y = y * (1 - kl) + pl * kl; y = y * (1 - kr) + pr * kr; terrain.push(y); } }
function start(m) { mode = m; round = 1; archers = [{ x: 40, hp: 100, col: COLS[0], name: 'YOU', hurt: 0, dead: 0 }, { x: WW - 40, hp: 100 + (m === 1 ? cpuLvl * 15 : 0), col: COLS[1], name: m === 1 ? 'CPU ' + (cpuLvl + 1) : 'PLAYER 2', hurt: 0, dead: 0 }]; if (m === 2) archers[0].name = 'PLAYER 1'; archers[1].max = archers[1].hp; archers[0].max = 100; makeTerrain(); archers.forEach(a => a.y = groundY(a.x)); stuck = []; turn = 0; newTurn(); state = 'play'; clouds = []; for (let i = 0; i < 10; i++) clouds.push({ x: PP.rnd(0, WW), y: PP.rnd(10, 70), w: PP.rnd(20, 50) }); PP.sfx('click'); }
function newTurn() { wind = Math.round(PP.rnd(-1, 1) * (20 + cpuLvl * 6)) ; arrow = null; aiming = null; camT = PP.clamp(archers[turn].x - W / 2, 0, WW - W); if (turn === 1) { aimA = -Math.PI + .6; } else aimA = -.6; aimP = .6; if (mode === 1 && turn === 1) { waitT = 1.2; cpuPlan(); } }
function shootFrom(a, ang, pw) { const sp = 120 + pw * 230; arrow = { x: a.x + Math.cos(ang) * 8, y: a.y - 20 + Math.sin(ang) * 8, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: 0, owner: turn }; PP.sfx('shoot'); }
function simulate(ang, pw, from, target) { const sp = 120 + pw * 230; let x = from.x + Math.cos(ang) * 8, y = from.y - 20 + Math.sin(ang) * 8, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp; for (let i = 0; i < 600; i++) { const dt = 1 / 60; vx += wind * dt * .9; vy += GRAV * dt; x += vx * dt; y += vy * dt; if (Math.abs(x - target.x) < 4 && y > target.y - 26 && y < target.y) return 0; if (x < 0 || x > WW || y > groundY(x)) return x - target.x; } return 999; }
let plan = null;
function cpuPlan() { const me = archers[1], foe = archers[0]; let best = null, bd = 1e9; for (let k = 0; k < 160; k++) { const ang = -Math.PI + PP.rnd(.25, 1.3), pw = PP.rnd(.3, 1); const d = Math.abs(simulate(ang, pw, me, foe)); if (d < bd) { bd = d; best = [ang, pw]; } }
  const err = [.09, .06, .04, .025, .012][Math.min(4, cpuLvl)]; plan = [best[0] + PP.rnd(-err, err), PP.clamp(best[1] + PP.rnd(-err, err) * 1.5, .1, 1)]; }
function hitTest(a, x, y) { const hx = a.x, hy = a.y - 24; if (Math.hypot(x - hx, y - hy) < 5) return 'head'; if (Math.abs(x - a.x) < 3.5 && y > a.y - 20 && y < a.y - 2) return 'body'; return null; }
const MUS_G = PP.genSong('stickman-archer', false);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt; archers && archers.forEach(a => { a.hurt -= dt; });
  if (state === 'menu') { if (PP.tapped(50, 90, 100, 40)) { cpuLvl = Math.min(save.beaten, 4); start(1); } if (PP.tapped(170, 90, 100, 40)) { cpuLvl = 0; start(2); } return; }
  if (state === 'over') { if (PP.tapped(110, 140, 100, 18) || PP.hit('Enter', 'Space')) state = 'menu'; if (PP.tapped(110, 120, 100, 16) && winner === 0 && mode === 1 && cpuLvl < 4) { cpuLvl++; start(1); } return; }
  if (PP.tapped(W - 34, 2, 32, 12)) { state = 'menu'; return; }
  cam += (camT - cam) * Math.min(1, dt * 4);
  if (arrow) { const steps = 4; for (let s = 0; s < steps && arrow; s++) { const d = dt / steps; arrow.vx += wind * d * .9; arrow.vy += GRAV * d; arrow.x += arrow.vx * d; arrow.y += arrow.vy * d; arrow.t += d;
      for (let i = 0; i < 2; i++) { if (i === arrow.owner && arrow.t < .25) continue; const a = archers[i], h = hitTest(a, arrow.x, arrow.y); if (h) { const dmg = h === 'head' ? PP.ri(45, 55) : PP.ri(22, 30); a.hp = Math.max(0, a.hp - dmg); a.hurt = .5; stuck.push({ x: arrow.x - a.x, y: arrow.y - a.y, a: Math.atan2(arrow.vy, arrow.vx), on: i }); PP.floatText((h === 'head' ? 'HEADSHOT! -' : '-') + dmg, a.x - cam, a.y - 40, h === 'head' ? '#ffd23f' : '#ff8f8f'); PP.burst(arrow.x - cam, arrow.y, 10, ['#ff5a5a', '#fff'], 60, .4, 100); PP.sfx(h === 'head' ? 'boom' : 'hit'); PP.shake(h === 'head' ? 6 : 3); arrow = null; afterShot(); break; } }
      if (!arrow) break; if (arrow.y > groundY(arrow.x) || arrow.x < -20 || arrow.x > WW + 20 || arrow.y > H + 40) { if (arrow.x > 0 && arrow.x < WW) { stuck.push({ x: arrow.x, y: Math.min(arrow.y, groundY(arrow.x) + 2), a: Math.atan2(arrow.vy, arrow.vx), on: -1 }); PP.sfx('tick'); } arrow = null; afterShot(); break; } }
    if (arrow) camT = PP.clamp(arrow.x - W / 2, 0, WW - W); return; }
  if (waitT > 0) { waitT -= dt; if (waitT <= 0 && pendingTurn !== null) { turn = pendingTurn; pendingTurn = null; newTurn(); } else if (waitT <= 0 && mode === 1 && turn === 1 && plan) { aimA = plan[0]; aimP = plan[1]; shootFrom(archers[1], aimA, aimP); plan = null; } if (mode === 1 && turn === 1 && plan) { aimA += (plan[0] - aimA) * dt * 3; aimP += (plan[1] - aimP) * dt * 3; } return; }
  if (mode === 1 && turn === 1) return;
  /* human aiming */ const a = archers[turn], dir = turn === 0 ? 1 : -1;
  if (PP.down('ArrowUp', 'KeyW')) aimA += dir * -1.2 * dt; if (PP.down('ArrowDown', 'KeyS')) aimA += dir * 1.2 * dt; if (PP.down('ArrowRight', 'KeyD')) aimP = Math.min(1, aimP + dt * .6 * dir); if (PP.down('ArrowLeft', 'KeyA')) aimP = PP.clamp(aimP - dt * .6 * dir, .05, 1);
  if (PP.ptr.hit && PP.ptr.y > 16) aiming = { x: PP.ptr.x, y: PP.ptr.y };
  if (aiming && PP.ptr.down) { const dx = aiming.x - PP.ptr.x, dy = aiming.y - PP.ptr.y, L = Math.hypot(dx, dy); if (L > 4) { aimA = Math.atan2(dy, dx); aimP = PP.clamp(L / 70, .05, 1); } }
  if (aiming && !PP.ptr.down) { const moved = Math.hypot(aiming.x - PP.ptr.x, aiming.y - PP.ptr.y) > 6; aiming = null; if (moved) shootFrom(a, aimA, aimP); }
  if (PP.hit('Space', 'Enter')) shootFrom(a, aimA, aimP);
}
let pendingTurn = null, winner = -1;
function afterShot() { const dead = archers.findIndex(a => a.hp <= 0); if (dead >= 0) { archers[dead].dead = 1; winner = 1 - dead; setTimeout(() => { state = 'over'; if (mode === 1 && winner === 0) { save.beaten = Math.max(save.beaten, cpuLvl + 1); PP.save('stickman-archer', save); } PP.sfx(winner === 0 || mode === 2 ? 'win' : 'lose'); }, 900); return; } pendingTurn = 1 - turn; waitT = .9; round++; }
function drawArcher(a, i) { const x = Math.round(a.x - cam), y = Math.round(a.y), dir = i === 0 ? 1 : -1; g.strokeStyle = K; g.lineWidth = 2; g.lineCap = 'round';
  if (a.dead) { g.beginPath(); g.moveTo(x - 12 * dir, y - 2); g.lineTo(x + 6 * dir, y - 2); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 10 * dir, y - 3, 4, 0, 7); g.fill(); g.stroke(); return; }
  const sh = a.hurt > 0 ? Math.sin(a.hurt * 40) * 2 : 0;
  g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x, y - 9); g.lineTo(x + 4, y); g.moveTo(x, y - 9); g.lineTo(x + sh, y - 20); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x + sh, y - 24, 4.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = a.col; g.fillRect(x + sh - 5, y - 28, 10, 2);
  const ang = (i === turn && !arrow) ? aimA : (i === 0 ? -.4 : -Math.PI + .4); const hx = x + sh + Math.cos(ang) * 8, hy = y - 17 + Math.sin(ang) * 8; g.beginPath(); g.moveTo(x + sh, y - 18); g.lineTo(hx, hy); g.stroke();
  g.strokeStyle = '#8a5a3a'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, 6, ang - 1.2, ang + 1.2); g.stroke(); g.strokeStyle = '#ddd'; g.lineWidth = 1; const pull = i === turn && !arrow ? aimP * 5 : 0; const bx1 = hx + Math.cos(ang - 1.2) * 6, by1 = hy + Math.sin(ang - 1.2) * 6, bx2 = hx + Math.cos(ang + 1.2) * 6, by2 = hy + Math.sin(ang + 1.2) * 6, mx = hx - Math.cos(ang) * pull, my = hy - Math.sin(ang) * pull; g.beginPath(); g.moveTo(bx1, by1); g.lineTo(mx, my); g.lineTo(bx2, by2); g.stroke(); g.lineWidth = 1; }
function drawArrowAt(x, y, a, len = 10) { g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * len, y - Math.sin(a) * len); g.stroke(); g.fillStyle = '#c8c8d8'; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = '#ff5a5a'; g.fillRect(x - Math.cos(a) * len - 1, y - Math.sin(a) * len - 1, 3, 2); g.lineWidth = 1; }
function draw() {
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#6ab0f0'); grd.addColorStop(1, '#d8f0ff'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  if (state === 'menu') { PP.text('STICKMAN ARCHER', W / 2, 24, { a: 'c', s: 3, c: '#fff', sh: K }); PP.box(50, 90, 100, 40, '#3a6ad0', K); PP.text('1 PLAYER', 100, 100, { a: 'c', c: '#fff' }); PP.text('VS CPU ' + (Math.min(save.beaten, 4) + 1) + '/5', 100, 114, { a: 'c', c: '#ffd23f' }); PP.box(170, 90, 100, 40, '#d03a4a', K); PP.text('2 PLAYERS', 220, 100, { a: 'c', c: '#fff' }); PP.text('TAKE TURNS', 220, 114, { a: 'c', c: '#ffd23f' });
    PP.text('DRAG BACK AND LET GO TO SHOOT', W / 2, 146, { a: 'c', c: K }); PP.text('OR ARROWS TO AIM AND SPACE', W / 2, 158, { a: 'c', c: K }); PP.text('CPUS BEATEN ' + save.beaten + '/5', W / 2, 176, { a: 'c', c: '#3a6ad0' }); return; }
  g.fillStyle = '#ffffffcc'; for (const c of clouds) { const x = c.x - cam * .4; g.fillRect(x, c.y, c.w, 6); g.fillRect(x + c.w * .25, c.y - 4, c.w * .5, 5); }
  g.fillStyle = '#9ab8d8'; for (let i = 0; i < 12; i++) { const x = i * 70 - cam * .6; g.beginPath(); g.moveTo(x - 40, 160); g.lineTo(x + 20, 90 + (i * 23) % 40); g.lineTo(x + 80, 160); g.fill(); }
  for (let sx = 0; sx < W; sx += 2) { const wx = sx + cam, y = groundY(wx); g.fillStyle = '#5ab04a'; g.fillRect(sx, y, 2, 3); g.fillStyle = '#8a5a3a'; g.fillRect(sx, y + 3, 2, H - y); g.fillStyle = '#7a4a2a'; if ((Math.floor(wx / 2) * 7) % 11 === 0) g.fillRect(sx, y + 8 + (wx % 13), 2, 2); }
  for (const s of stuck) { if (s.on >= 0) { const a = archers[s.on]; if (a.dead) continue; drawArrowAt(a.x + s.x - cam, a.y + s.y, s.a, 7); } else drawArrowAt(s.x - cam, s.y, s.a, 8); }
  archers.forEach((a, i) => drawArcher(a, i));
  if (arrow) drawArrowAt(arrow.x - cam, arrow.y, Math.atan2(arrow.vy, arrow.vx));
  /* aim guide */ if (!arrow && waitT <= 0 && !(mode === 1 && turn === 1) && state === 'play') { const a = archers[turn]; const sp = 120 + aimP * 230; let x = a.x + Math.cos(aimA) * 8, y = a.y - 20 + Math.sin(aimA) * 8, vx = Math.cos(aimA) * sp, vy = Math.sin(aimA) * sp; g.fillStyle = '#ffffffcc'; for (let i = 0; i < 26; i++) { const d = 1 / 60; for (let k = 0; k < 2; k++) { vy += GRAV * d; x += vx * d; y += vy * d; } if (i % 3 === 0 && i > 2) g.fillRect(Math.round(x - cam), Math.round(y), 2, 2); } }
  /* off-screen marker */ if (state === 'play') archers.forEach((a, i) => { const sx = a.x - cam; if (sx < -4 || sx > W + 4) { const left = sx < 0, ex = left ? 6 : W - 6, ey = PP.clamp(a.y - 14, 30, H - 20); g.fillStyle = K; g.beginPath(); g.moveTo(ex + (left ? -5 : 5), ey); g.lineTo(ex + (left ? 4 : -4), ey - 6); g.lineTo(ex + (left ? 4 : -4), ey + 6); g.fill(); g.fillStyle = a.col; g.beginPath(); g.moveTo(ex + (left ? -3 : 3), ey); g.lineTo(ex + (left ? 3 : -3), ey - 4); g.lineTo(ex + (left ? 3 : -3), ey + 4); g.fill(); PP.text(Math.round(Math.abs(a.x - archers[1 - i].x) / 8) + 'M', left ? 14 : W - 14, ey - 3, { a: left ? 'l' : 'r', c: '#fff', sh: K }); } });
  PP.drawParts();
  /* hud */ archers.forEach((a, i) => { const x = i ? W - 110 : 6; PP.text(a.name, x, 4, { c: i === turn ? '#ffd23f' : '#fff', sh: K }); PP.rect(x, 14, 104, 7, K); PP.rect(x + 1, 15, 102 * a.hp / a.max, 5, a.col); });
  PP.box(W / 2 - 30, 26, 60, 16, '#ffffffcc', K); PP.text('WIND', W / 2, 29, { a: 'c', c: K }); const wl = Math.round(wind / 3); g.fillStyle = '#3a8ad0'; g.fillRect(W / 2 + (wl < 0 ? wl : 0), 37, Math.abs(wl), 3); g.fillStyle = K; g.fillRect(W / 2, 35, 1, 6);
  PP.button('MENU', W - 34, 26, 32, 12);
  if (!arrow && waitT <= 0 && state === 'play' && !(mode === 1 && turn === 1)) PP.text((mode === 2 ? archers[turn].name + ': ' : '') + 'DRAG BACK, LET GO', W / 2, 186, { a: 'c', c: '#fff', sh: K });
  if (mode === 1 && turn === 1 && !arrow && state === 'play') PP.text('CPU IS AIMING...', W / 2, 186, { a: 'c', c: '#fff', sh: K });
  if (state === 'over') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(80, 50, 160, 116, '#2a3a5a', '#ffd23f'); PP.text(mode === 1 ? (winner === 0 ? 'YOU WIN!' : 'CPU WINS') : archers[winner].name + ' WINS!', W / 2, 62, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('SHOTS ' + round, W / 2, 92, { a: 'c', c: '#fff' });
    if (mode === 1 && winner === 0 && cpuLvl < 4) PP.button('NEXT CPU', 110, 120, 100, 16); else if (mode === 1 && winner === 0) PP.text('CHAMPION ARCHER!', W / 2, 124, { a: 'c', c: '#9fffb0' }); PP.button('MENU', 110, 140, 100, 18); }
}
PP.loop(update, draw);

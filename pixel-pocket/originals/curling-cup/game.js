/* Curling Cup - an original Pixel Pocket game */
const W = 320, H = 180, HACK = 22, HX = 268, HY = 96, HR = 28, SR = 5, HOG = 214, BACK = HX + HR + 4, TOPE = 52, BOTE = 140, ENDS = 4, PER = 4;
PP.screen(W, H, '#dfeef8'); PP.wide = 'in';
const g = PP.x, K = '#000';
let S = PP.load('curling-cup', { wins: [0, 0, 0], best: 0 });
const save = () => PP.save('curling-cup', S);
const FOES = [{ n: 'ROOKIE ROSA', ai: .02, ap: .15, c: '#ffd23f' }, { n: 'CLUB CARL', ai: .008, ap: .07, c: '#5ad0a0' }, { n: 'CHAMPION CHLOE', ai: .002, ap: .022, c: '#c88aff' }];
let state = 'menu', foe, fi, stones, end, score, endPts, thrower, thrown, phase, aimY, spin, pow, powT, sweep, msg, msgT, firstT, clock = 0, ended, endT, BOT = null, active, sweepAnim = 0, thinkT = 0;
function newGame(i) { fi = i; foe = FOES[i]; end = 1; score = [0, 0]; endPts = []; firstT = 1; ended = 0; endT = 0; newEnd(); state = 'play'; PP.sfx('click'); }
function newEnd() { stones = []; thrown = [0, 0]; thrower = firstT; msg = 'END ' + end; msgT = 1.5; nextThrow(); }
function nextThrow() { phase = thrower === 0 ? 'aim' : 'cpu'; aimY = HY; spin = 1; pow = 0; powT = 0; sweep = 0; active = null; thinkT = .9; }
// ---------- physics ----------
function stepAll(list, dt, sw) {
  for (const s of list) {
    if (s.out || (!s.vx && !s.vy)) continue;
    const v = Math.hypot(s.vx, s.vy), sweeping = s === active && sw;
    const dec = sweeping ? 13 : 20, nv = Math.max(0, v - dec * dt);
    if (nv <= 0) { s.vx = s.vy = 0; continue; }
    // curl: sideways push grows as the stone slows
    const curl = s.spin * (sweeping ? 1.4 : 3) * (1.4 - Math.min(1, v / 120));
    const ux = s.vx / v, uy = s.vy / v;
    s.vx = ux * nv - uy * curl * dt; s.vy = uy * nv + ux * curl * dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.y < TOPE + SR || s.y > BOTE - SR || s.x > BACK + 10) s.out = 1;
  }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < SR * 2 && d > 0) {
      const nx = dx / d, ny = dy / d, ov = SR * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) { const imp = -rv * .95; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp; if (list === stones) { PP.sfx('hit'); PP.burst(a.x + nx * SR, a.y + ny * SR, 5, ['#fff', '#cfe8ff'], 30, .3); } }
    }
  }
}
function moving(list) { return list.some(s => !s.out && (s.vx || s.vy)); }
function launch(team, ay, sp, pw) { const v = 72 + pw * 58, a = Math.atan2(ay - HY, HX - HACK); return { x: HACK + 8, y: HY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: sp, team, out: 0 }; }
function settle(list) { for (const s of list) if (!s.out && s.x < HOG) s.out = 1; }
function counting(list) {
  const inH = list.filter(s => !s.out && Math.hypot(s.x - HX, s.y - HY) < HR + SR).map(s => ({ s, d: Math.hypot(s.x - HX, s.y - HY) })).sort((a, b) => a.d - b.d);
  if (!inH.length) return { team: -1, n: 0, list: [] };
  const t = inH[0].s.team; let n = 0; for (const o of inH) { if (o.s.team !== t) break; n++; }
  return { team: t, n, list: inH.slice(0, n).map(o => o.s) };
}
// ---------- computer ----------
function evalPos(list, team) {
  const c = counting(list); let v = c.team === team ? c.n : c.team === -1 ? 0 : -c.n;
  for (const s of list) if (!s.out) { const d = Math.hypot(s.x - HX, s.y - HY); if (s.team === team) { if (d < HR + SR) v += .25 * (1 - d / (HR + SR)); else if (s.x > HOG && s.x < HX - HR && Math.abs(s.y - HY) < 14) v += .15; } else if (d < HR + SR) v -= .2 * (1 - d / (HR + SR)); }
  return v;
}
function simulate(ay, sp, pw, team) {
  const list = stones.map(s => ({ ...s })), me = launch(team, ay, sp, pw); list.push(me);
  for (let n = 0; n < 900 && moving(list); n++) stepAll(list, 1 / 30, 0);
  settle(list); return evalPos(list, team);
}
function cpuPlan(team, ai, ap) {
  let best = null;
  for (let ay = HY - 22; ay <= HY + 22; ay += 2.75) for (const sp of [1, -1]) for (let pw = .05; pw <= 1; pw += .06) {
    const v = simulate(ay, sp, pw, team) + Math.random() * .01; if (!best || v > best.v) best = { v, ay, sp, pw }; }
  return { ay: best.ay + (Math.random() - .5) * 2 * ai * 250, sp: best.sp, pw: Math.max(0, Math.min(1, best.pw + (Math.random() - .5) * 2 * ap)) };
}
// ---------- flow ----------
function throwStone(ay, sp, pw) { active = launch(thrower, ay, sp, pw); stones.push(active); thrown[thrower]++; phase = 'slide'; PP.sfx('jump'); }
function afterSlide() {
  settle(stones); stones = stones.filter(s => !s.out || s.x > HOG && false);
  stones = stones.filter(s => !s.out);
  if (thrown[0] + thrown[1] >= PER * 2) return scoreEnd();
  thrower = 1 - thrower; nextThrow();
}
function scoreEnd() {
  const c = counting(stones); phase = 'score'; msgT = 2.4;
  endPts.push(c.team === -1 ? [0, 0] : c.team === 0 ? [c.n, 0] : [0, c.n]);
  if (c.team >= 0) { score[c.team] += c.n; firstT = c.team; msg = (c.team === 0 ? 'YOU SCORE ' : foe.n.split(' ')[1] + ' SCORES ') + c.n; PP.sfx(c.team === 0 ? 'win' : 'lose'); }
  else msg = 'BLANK END';
}
const MUS_G = PP.genSong('curling-cup', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt;
  if (state !== 'play') return;
  if (ended) { endT += dt; return; }
  msgT = Math.max(0, msgT - dt);
  if (phase === 'score') { if (msgT <= 0) { if (end >= ENDS && score[0] !== score[1]) return finish(); end++; newEnd(); } return; }
  if (BOT && (phase === 'aim' || phase === 'power')) { const p = BOT(); throwStone(p.ay, p.sp, p.pw); return; }
  if (phase === 'aim') {
    if (PP.down('ArrowUp', 'KeyW')) aimY = Math.max(HY - 26, aimY - 20 * dt);
    if (PP.down('ArrowDown', 'KeyS')) aimY = Math.min(HY + 26, aimY + 20 * dt);
    if (PP.hit('KeyC', 'ArrowLeft', 'ArrowRight')) spin = -spin;
    if (PP.hit('Space', 'Enter')) { phase = 'power'; powT = 0; }
    const p = PP.ptr; if (p.down && p.x > 120 && p.y > TOPE && p.y < BOTE) aimY = Math.max(HY - 26, Math.min(HY + 26, p.y));
  } else if (phase === 'power') {
    powT += dt; pow = (1 - Math.cos(powT * 2.6)) / 2;
    if (PP.hit('Space', 'Enter') || (PP.ptr.hit && PP.ptr.y > 14)) throwStone(aimY, spin, pow);
  } else if (phase === 'cpu') {
    thinkT -= dt; if (thinkT <= 0) { const p = cpuPlan(1, foe.ai, foe.ap); throwStone(p.ay, p.sp, p.pw); }
  } else if (phase === 'slide') {
    sweep = active && active.team === 0 && !BOT && (PP.down('Space') || PP.ptr.down) ? 1 : 0;
    if (sweep) { sweepAnim += dt * 18; if (Math.floor(sweepAnim) % 3 === 0) PP.burst(active.x + 8, active.y + (Math.random() - .5) * 8, 1, ['#fff'], 20, .3); }
    for (let k = 0; k < 2; k++) stepAll(stones, dt / 2, sweep);
    if (!moving(stones)) afterSlide();
  }
}
function finish() {
  ended = score[0] > score[1] ? 'win' : 'lose'; endT = 0;
  if (ended === 'win') { S.wins[fi]++; S.best = Math.max(S.best, fi + 1); save(); PP.sfx('win'); } else PP.sfx('lose');
}
// ---------- drawing ----------
function sheet() {
  PP.rect(0, 0, W, H, '#b8c8d8'); PP.rect(0, TOPE - 4, W, BOTE - TOPE + 8, '#7a8a9a');
  PP.rect(0, TOPE, W, BOTE - TOPE, '#eef6fc');
  for (let i = 0; i < 40; i++) PP.rect((i * 67) % W, TOPE + 3 + (i * 29) % (BOTE - TOPE - 6), 6, 1, '#e0ecf6');
  const ring = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(HX, HY, r, 0, 6.29); g.fill(); };
  ring(HR, '#2a6ad8'); ring(HR * .68, '#eef6fc'); ring(HR * .4, '#e03a3a'); ring(HR * .12, '#eef6fc');
  PP.rect(HOG, TOPE, 2, BOTE - TOPE, '#d84a4a'); PP.rect(HX, TOPE, 1, BOTE - TOPE, '#8a9aaa'); PP.rect(BACK, TOPE, 1, BOTE - TOPE, '#5a6a7a'); PP.rect(0, HY, W, 1, 'rgba(90,110,130,.25)');
  PP.rect(HACK - 2, HY - 4, 4, 8, '#3a3a42');
  // crowd boards
  for (let x = 2; x < W; x += 10) { PP.rect(x, 18, 6, 8, ['#e05a5a', '#5a8ae0', '#ffd23f', '#5ad08a'][(x / 10) % 4 | 0]); PP.rect(x + 1, 14, 4, 4, '#f0c8a0'); }
  for (let x = 6; x < W; x += 10) { PP.rect(x, 150, 6, 8, ['#8a5ae0', '#e08a3a', '#3ac0c0', '#e05ab0'][(x / 10) % 4 | 0]); PP.rect(x + 1, 146, 4, 4, '#c89a7a'); }
}
function stoneDraw(s, ghost) {
  const col = s.team === 0 ? '#e83a3a' : foe.c, x = Math.round(s.x), y = Math.round(s.y);
  if (ghost) g.globalAlpha = .4;
  PP.rect(x - 4, y - 5, 8, 10, '#5a5a62'); PP.rect(x - 5, y - 4, 10, 8, '#5a5a62');
  PP.rect(x - 3, y - 4, 6, 8, '#8a8a92'); PP.rect(x - 4, y - 3, 8, 6, '#8a8a92');
  PP.rect(x - 2, y - 2, 4, 4, col); PP.rect(x - 1, y - 3, 2, 1, col); PP.rect(x + 1, y - 1, 3, 2, col);
  g.globalAlpha = 1;
}
function render() {
  if (state === 'menu') return menu();
  sheet();
  const c = counting(stones); for (const s of c.list) { PP.rect(s.x - 1, s.y - 9, 2, 2, '#fff'); }
  for (const s of stones) if (!s.out) stoneDraw(s);
  if (phase === 'aim' || phase === 'power') {
    stoneDraw({ x: HACK + 8, y: HY, team: 0 });
    for (let i = 1; i < 14; i++) { const f = i / 14; PP.rect(HACK + 8 + (HX - HACK - 8) * f, HY + (aimY - HY) * f + spin * f * f * 12, 1, 1, 'rgba(40,60,90,.5)'); }
    PP.rect(HX - 1, aimY - 6, 2, 12, '#3a2a1a'); PP.rect(HX - 4, aimY - 8, 8, 3, '#ffd23f');
  }
  if (phase === 'slide' && sweep && active) { const sx = active.x + 10; PP.rect(sx - 1, active.y - 8 + Math.sin(sweepAnim) * 3, 2, 6, '#3a2a1a'); PP.rect(sx - 3, active.y - 3 + Math.sin(sweepAnim) * 3, 6, 2, '#ffd23f'); PP.rect(sx + 3, active.y + 2 - Math.sin(sweepAnim) * 3, 2, 6, '#3a2a1a'); PP.rect(sx + 1, active.y + 7 - Math.sin(sweepAnim) * 3, 6, 2, '#ffd23f'); }
  PP.drawParts();
  // scoreboard
  PP.rect(0, 0, W, 13, '#1a2a4a');
  PP.text('YOU ' + score[0], 4, 3, { c: '#ff8a8a' }); PP.text(score[1] + ' ' + foe.n.split(' ')[1], 140, 3, { c: foe.c });
  PP.text('END ' + Math.min(end, 99) + '/' + ENDS, 222, 3, { c: '#fff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#2a3a6a' })) { state = 'menu'; return; }
  // stones left
  for (let t = 0; t < 2; t++) for (let i = 0; i < PER - thrown[t]; i++) PP.rect(t === 0 ? 4 + i * 7 : W - 9 - i * 7, 34, 5, 5, t === 0 ? '#e83a3a' : foe.c);
  if (phase === 'aim') {
    if (PP.button(spin > 0 ? 'CURL DOWN' : 'CURL UP', 4, 162, 56, 15, { fill: '#3a5a8a' })) spin = -spin;
    if (PP.button('THROW', 256, 162, 60, 15, { fill: '#3a9a4a' })) { phase = 'power'; powT = 0; }
    PP.text('DRAG ON THE ICE TO AIM', 160, 166, { a: 'c', c: '#3a4a6a' });
  }
  if (phase === 'power') {
    PP.rect(70, 163, 180, 12, '#1a2a4a'); PP.rect(72, 165, 176 * pow, 8, pow > .75 ? '#ff6a4a' : pow > .4 ? '#ffd23f' : '#7ad05a');
    PP.rect(72 + 176 * .42, 163, 1, 12, '#fff'); PP.text('TAP TO RELEASE', 160, 154, { a: 'c', c: '#1a2a4a' });
  }
  if (phase === 'slide' && active && active.team === 0 && !ended) PP.text(sweep ? 'SWEEP! SWEEP!' : 'HOLD TO SWEEP', 160, 162, { a: 'c', c: sweep ? '#d83a3a' : '#3a4a6a', s: 1 });
  if (phase === 'cpu') PP.text(foe.n + ' IS THINKING...', 160, 162, { a: 'c', c: '#3a4a6a' });
  if (msgT > 0 && msg) { PP.box(90, 64, 140, 24, 'rgba(26,42,74,.9)', '#ffe066'); PP.text(msg, 160, 72, { a: 'c', c: '#fff' }); }
  if (ended && endT > .5) {
    PP.box(50, 34, 220, 112, 'rgba(26,42,74,.95)', ended === 'win' ? '#7ad05a' : '#ff6a6a');
    PP.text(ended === 'win' ? 'YOU WIN THE CUP!' : foe.n.split(' ')[1] + ' WINS', 160, 44, { a: 'c', s: 2, c: '#fff', sh: K });
    PP.text(score[0] + ' - ' + score[1], 160, 64, { a: 'c', s: 2, c: '#ffe066' });
    endPts.forEach((e, i) => { const x = 160 - endPts.length * 10 + i * 20 + 10; PP.text(String(i + 1), x, 84, { a: 'c', c: '#8a9aba' }); PP.text(String(e[0]), x, 94, { a: 'c', c: '#ff8a8a' }); PP.text(String(e[1]), x, 104, { a: 'c', c: foe.c }); });
    if (PP.button('REMATCH', 66, 120, 88, 18, { fill: '#3a9a4a' })) newGame(fi);
    if (PP.button('MENU', 166, 120, 88, 18, { fill: '#4a5a7a' })) state = 'menu';
  }
}
function menu() {
  foe = FOES[0]; sheet();
  stoneDraw({ x: HX - 6, y: HY - 4, team: 0 }); stoneDraw({ x: HX + 12, y: HY + 10, team: 1 }); stoneDraw({ x: 150 + Math.sin(clock * .7) * 60, y: HY + Math.sin(clock * 1.3) * 6, team: 0 });
  PP.box(60, 30, 200, 36, 'rgba(26,42,74,.9)', '#ffe066');
  PP.text('CURLING CUP', 160, 36, { a: 'c', s: 2, c: '#fff', sh: '#2a6ad8' });
  PP.text('PICK YOUR RIVAL', 160, 54, { a: 'c', c: '#ffe066' });
  FOES.forEach((f, i) => { const x = 14 + i * 100, open = i === 0 || S.wins[i - 1] > 0;
    if (PP.button(open ? f.n : 'LOCKED', x, 112, 92, 20, { fill: open ? '#2a4a8a' : '#4a5a6a', disabled: !open }) && open) newGame(i);
    PP.text(open ? 'WINS ' + S.wins[i] : 'BEAT ' + FOES[i - 1].n.split(' ')[1], x + 46, 136, { a: 'c', c: '#2a3a5a' }); });
}
PP.loop(update, render);

/* Curling Cup - an original Pixel Pocket game */
const W = 320, H = 180, HACK = 22, HX = 268, HY = 96, HR = 28, SR = 5, HOG = 214, BACK = HX + HR + 4, TOPE = 52, BOTE = 140, ENDS = 4, PER = 4;
const g = ART.start(W, H, '#dfeef8'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
PP.wide = 'in';
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);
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
const brmA = art('ccbr', 42, 78, c => { Q(c, 18, 0, 7, 62, K); Q(c, 20, 2, 3, 58, '#ffd890'); Q(c, 4, 58, 34, 18, K); Q(c, 7, 60, 28, 7, '#f0483e'); for (let k = 0; k < 7; k++) Q(c, 7 + k * 4, 67, 3, 7, k % 2 ? '#fff4d0' : '#e8d090'); });
const FAN = ['#f0483e', '#3f8af0', '#ffc22b', '#4ac85a', '#c08aff', '#ff8ab8', '#ff8a3a', '#3ac8c8'];
function sheet() { ART.pace(); still('ccs', c => { const r = ART.rnd(7); ART.sky(c, 0, 0, 960, 156, '#2a3a8a', '#4a68c8', 8); Q(c, 0, 420, 960, 180, '#3a4a9a'); for (let k = 0; k < 3; k++) { Q(c, 0, 54 + k * 34, 960, 34, k % 2 ? '#3a4a9a' : '#4a5cb0'); Q(c, 0, 54 + k * 34, 960, 3, '#7a8ce0'); Q(c, 0, 436 + k * 34, 960, 3, '#7a8ce0'); }
    for (const y of [138, 422]) { Q(c, 0, y, 960, 18, K); for (let x = 0; x < 960; x += 120) { Q(c, x + 2, y + 3, 116, 12, FAN[(x / 120 + (y > 200 ? 3 : 0)) % 8]); Q(c, x + 2, y + 3, 116, 4, 'rgba(255,255,255,.4)'); } }
    ART.sky(c, 0, TOPE * 3, 960, (BOTE - TOPE) * 3, '#f4fcff', '#d0ecfc', 8); for (let k = 0; k < 150; k++) { const x = r() * 940, y = TOPE * 3 + 6 + r() * 250; Q(c, x, y, 6 + r() * 26, 2, k % 2 ? 'rgba(255,255,255,.95)' : 'rgba(120,180,226,.3)'); }
    const X = HX * 3, Y = HY * 3; [[HR, '#1a4ab8'], [HR - .8, '#3f7af0'], [HR * .7, '#d0ecfc'], [HR * .68, '#f4fcff'], [HR * .42, '#b82a30'], [HR * .4, '#f0483e'], [HR * .13, '#ffffff']].forEach(([q, f]) => el(c, X, Y, q * 3, q * 3, f)); for (let k = 0; k < 30; k++) { const a = r() * 6.3, d = r() * HR * 2.8; Q(c, X + Math.cos(a) * d, Y + Math.sin(a) * d, 10, 2, 'rgba(255,255,255,.35)'); }
    Q(c, HOG * 3, TOPE * 3, 9, (BOTE - TOPE) * 3, '#f0483e'); Q(c, X, TOPE * 3, 3, (BOTE - TOPE) * 3, 'rgba(60,80,140,.45)'); Q(c, BACK * 3, TOPE * 3, 3, (BOTE - TOPE) * 3, 'rgba(60,80,140,.7)'); Q(c, 0, Y, 960, 2, 'rgba(60,80,140,.25)'); Q(c, HACK * 3 - 8, Y - 14, 14, 28, K); Q(c, HACK * 3 - 6, Y - 12, 10, 11, '#4a4a6a'); Q(c, HACK * 3 - 6, Y + 2, 10, 10, '#4a4a6a'); });
  const cheer = phase === 'score' && state === 'play'; for (let i = 0; i < 26; i++) { const j = cheer ? Math.abs(Math.sin(clock * 9 + i)) * 3 : 0; ART.kid({ c: FAN[(i * 5) % 8], t: ['beanie', 'short', 'pony', 'cap', 'curly'][i % 5], hc: FAN[(i * 3 + 1) % 8], h: ['#5a3420', '#e8a840', '#2a2030'][i % 3] }, cheer ? 2 : 0, 7 + i * 12.4, 47 - (i % 2) * 9 - j, .7); } for (let i = 0; i < 26; i++) ART.kid({ c: FAN[(i * 3 + 2) % 8], t: ['short', 'beanie', 'curly', 'cap', 'pony'][i % 5], hc: FAN[(i * 5 + 1) % 8], h: ['#2a2030', '#a04a2a', '#e8a840'][i % 3] }, 3, 7 + i * 12.4, 164 + (i % 2) * 9, .7); }
const stnA = col => art('ccst' + col, 48, 48, c => { el(c, 24, 25, 19, 19, K); el(c, 24, 25, 16, 16, '#6a7294'); el(c, 23, 23, 15, 14, '#a8b0d0'); el(c, 19, 18, 7, 4, '#e8eeff'); const r = ART.rnd(4); for (let k = 0; k < 14; k++) { const a = r() * 6.3, d = 9 + r() * 6; Q(c, 24 + Math.cos(a) * d, 25 + Math.sin(a) * d, 2, 2, '#5a6288'); } el(c, 24, 24, 10, 10, K); el(c, 24, 24, 8, 8, col); el(c, 21, 20, 4, 2, 'rgba(255,255,255,.6)'); line(c, 24, 24, 38, 24, K, 7); line(c, 24, 24, 37, 24, '#ffffff', 3); });
function stoneDraw(s, ghost) { const col = s.team === 0 ? '#f0483e' : foe.c; if (ghost) g.globalAlpha = .4; ART.shade(s.x + 1, s.y + 3, 6.5, 4, .25); ART.put(stnA(col), s.x, s.y - .5, .33, { rot: (s.spin || 0) * s.x * .05 }); g.globalAlpha = 1; }
function render() {
  if (state === 'menu') return menu();
  sheet();
  const c = counting(stones); for (const s of c.list) { ART.star(s.x, s.y - 10, 1, .34); }
  for (const s of stones) if (!s.out) stoneDraw(s);
  if (phase === 'aim' || phase === 'power') {
    stoneDraw({ x: HACK + 8, y: HY, team: 0 });
    for (let i = 1; i < 14; i++) { const f = i / 14; PP.rect(HACK + 8 + (HX - HACK - 8) * f, HY + (aimY - HY) * f + spin * f * f * 12, 1.6, 1.6, 'rgba(240,72,62,.75)'); }
    ART.put(brmA, HX, aimY - 8, .33); ART.man({ c: '#f0483e', t: 'beanie', hc: '#ffffff', p: '#2a3a7a' }, 7, HACK - 5, HY + 4, 1);
  }
  if (phase === 'slide' && sweep && active) { const o = Math.sin(sweepAnim) * 3; ART.put(brmA, active.x + 11, active.y - 9 + o, .3); ART.put(brmA, active.x + 15, active.y - 2 - o, .3); ART.man({ c: '#f0483e', t: 'beanie', hc: '#ffffff', p: '#2a3a7a' }, 12, active.x + 4, active.y - 8, .9); }
  PP.drawParts();
  // scoreboard
  ART.hud(13);
  PP.text('YOU ' + score[0], 4, 3, { c: '#ff8a8a' }); PP.text(score[1] + ' ' + foe.n.split(' ')[1], 140, 3, { c: foe.c });
  PP.text('END ' + Math.min(end, 99) + '/' + ENDS, 222, 3, { c: '#fff' });
  if (PP.button('II', W - 20, 0, 20, 13, { fill: '#8ad4ff' })) { state = 'menu'; return; }
  // stones left
  for (let t = 0; t < 2; t++) for (let i = 0; i < PER - thrown[t]; i++) ART.put(stnA(t === 0 ? '#f0483e' : foe.c), t === 0 ? 8 + i * 10 : W - 8 - i * 10, 20, .2);
  if (phase === 'aim') {
    if (PP.button(spin > 0 ? 'CURL DOWN' : 'CURL UP', 4, 162, 56, 15, { fill: '#8ad4ff' })) spin = -spin;
    if (PP.button('THROW', 256, 162, 60, 15, { fill: '#8ae06a' })) { phase = 'power'; powT = 0; }
    PP.text('DRAG ON THE ICE TO AIM', 160, 166, { a: 'c', c: '#ffffff', sh: K });
  }
  if (phase === 'power') {
    ART.bar(70, 163, 180, 12, pow, pow > .75 ? '#ff6a4a' : pow > .4 ? '#ffd23f' : '#7ad05a');
    PP.rect(72 + 176 * .42, 163, 1, 12, '#fff'); PP.text('TAP TO RELEASE', 160, 153, { a: 'c', c: '#ffffff', sh: K });
  }
  if (phase === 'slide' && active && active.team === 0 && !ended) PP.text(sweep ? 'SWEEP! SWEEP!' : 'HOLD TO SWEEP', 160, 162, { a: 'c', c: sweep ? '#ffd23f' : '#ffffff', sh: K });
  if (phase === 'cpu') PP.text(foe.n + ' IS THINKING...', 160, 162, { a: 'c', c: '#ffffff', sh: K });
  if (msgT > 0 && msg) { ART.panel(80, 62, 160, 26, '#24285c', '#ffd23f'); PP.text(msg, 160, 72, { a: 'c', c: '#fff' }); }
  if (ended && endT > .5) {
    PP.rect(0, 0, W, H, 'rgba(22,24,72,.45)'); ART.panel(50, 32, 220, 114, '#24285c'); PP.rect(51, 33, 218, 26, ended === 'win' ? '#8ae06a' : '#ffb0a0');
    PP.text(ended === 'win' ? 'YOU WIN THE CUP!' : foe.n.split(' ')[1] + ' WINS', 160, 39, { a: 'c', s: 2, c: K });
    PP.text(score[0] + ' - ' + score[1], 160, 64, { a: 'c', s: 2, c: '#ffe066' });
    endPts.forEach((e, i) => { const x = 160 - endPts.length * 10 + i * 20 + 10; PP.text(String(i + 1), x, 84, { a: 'c', c: '#8a9aba' }); PP.text(String(e[0]), x, 94, { a: 'c', c: '#ff8a8a' }); PP.text(String(e[1]), x, 104, { a: 'c', c: foe.c }); });
    if (PP.button('REMATCH', 66, 120, 88, 18, { fill: '#8ae06a' })) newGame(fi);
    if (PP.button('MENU', 166, 120, 88, 18, { fill: '#8ad4ff' })) state = 'menu';
  }
}
function menu() {
  foe = FOES[0]; sheet();
  stoneDraw({ x: HX - 6, y: HY - 4, team: 0 }); stoneDraw({ x: HX + 12, y: HY + 10, team: 1 }); stoneDraw({ x: 150 + Math.sin(clock * .7) * 60, y: HY + Math.sin(clock * 1.3) * 6, team: 0 });
  ART.title(['CURLING CUP'], 14, ['#ffd23f'], clock, 3.4);
  PP.text('PICK YOUR RIVAL', 160, 60, { a: 'c', c: '#24285c' });
  FOES.forEach((f, i) => { const x = 14 + i * 100, open = i === 0 || S.wins[i - 1] > 0;
    if (PP.button(open ? f.n : 'LOCKED', x, 112, 92, 20, { fill: open ? '#8ad4ff' : '#c4cce8', disabled: !open }) && open) newGame(i);
    PP.text(open ? 'WINS ' + S.wins[i] : 'BEAT ' + FOES[i - 1].n.split(' ')[1], x + 46, 135, { a: 'c', c: '#ffffff', sh: K }); });
}
PP.loop(update, render);

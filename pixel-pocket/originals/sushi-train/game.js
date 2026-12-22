/* Sushi Train - an original Pixel Pocket cooking game */
const W = 320, H = 200;
PP.screen(W, H, '#3a2a24');
const g = PP.x, K = '#1a1210';
// ingredients: rice, nori, salmon, tuna, egg, cucumber, shrimp
const ING = [{ n: 'RICE', c: '#f4f0e8' }, { n: 'NORI', c: '#1e3a26' }, { n: 'SALMON', c: '#ff8a5a' }, { n: 'TUNA', c: '#d8344a' }, { n: 'EGG', c: '#ffd23f' }, { n: 'CUCUMBER', c: '#5ac85a' }, { n: 'SHRIMP', c: '#ff9a8a' }];
const DISH = [
  { n: 'SALMON NIGIRI', k: 'nigiri', top: 2, need: [0, 2], p: 4 },
  { n: 'TUNA NIGIRI', k: 'nigiri', top: 3, need: [0, 3], p: 5 },
  { n: 'CUCUMBER ROLL', k: 'roll', top: 5, need: [0, 1, 5], p: 5 },
  { n: 'EGG NIGIRI', k: 'nigiri', top: 4, need: [0, 1, 4], p: 6 },
  { n: 'SALMON ROLL', k: 'roll', top: 2, need: [0, 1, 2], p: 6 },
  { n: 'SHRIMP NIGIRI', k: 'nigiri', top: 6, need: [0, 6], p: 7 },
  { n: 'TUNA ROLL', k: 'roll', top: 3, need: [0, 1, 3], p: 7 },
  { n: 'RAINBOW ROLL', k: 'rainbow', top: 2, need: [0, 1, 2, 3, 5], p: 12 },
];
const DAYS = [
  { dishes: 3, spawn: 3.4, pat: 26, target: 110, len: 90 },
  { dishes: 4, spawn: 3.1, pat: 25, target: 150, len: 90 },
  { dishes: 5, spawn: 2.9, pat: 24, target: 190, len: 90 },
  { dishes: 6, spawn: 2.7, pat: 23, target: 240, len: 95 },
  { dishes: 7, spawn: 2.5, pat: 22, target: 290, len: 100 },
  { dishes: 8, spawn: 2.3, pat: 21, target: 350, len: 105 },
];
const PATH = [[160, 112], [38, 112], [38, 46], [282, 46], [282, 112], [160, 112]], SEGL = [], BELT_V = 52;
let PL = 0; for (let i = 0; i < PATH.length - 1; i++) { const l = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); SEGL.push(l); PL += l; }
function at(s) { s = ((s % PL) + PL) % PL; for (let i = 0; i < SEGL.length; i++) { if (s <= SEGL[i]) { const f = s / SEGL[i], a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i]; } s -= SEGL[i]; } return [PATH[0][0], PATH[0][1], 0]; }
// seats: six along the top, one each side
const SEATS = [60, 100, 140, 180, 220, 260].map(x => ({ x, y: 24, side: 'top' })).concat([{ x: 13, y: 84, side: 'left' }, { x: 307, y: 84, side: 'right' }]);
const LOOKS = [['#f0c8a0', '#3a2a1a', '#e85a5a'], ['#c89870', '#1a1a1a', '#4a8ad8'], ['#8a5a3a', '#2a1a10', '#ffd23f'], ['#f0d0b0', '#d8a040', '#5ac87a'], ['#a87048', '#c84a3a', '#c87ad8'], ['#e8b890', '#6a6a7a', '#ff9a3a']];
let S = PP.load('sushi-train', { open: 1, best: [] });
let state = 'menu', day = 0, coins, served, angry, t, tray, plates, cust, spawnT, clock = 0, msg = '', msgT = 0, result = null, bot = null, combo = 0;
function startDay(d) { day = d; coins = 0; served = 0; angry = 0; t = DAYS[d].len; tray = []; plates = []; cust = SEATS.map(() => null); spawnT = 1; combo = 0; state = 'play'; PP.sfx('click'); msg = 'DAY ' + (d + 1) + ' - EARN ' + DAYS[d].target; msgT = 2; }
const dishes = () => DISH.slice(0, DAYS[day].dishes);
function matchTray() { const s = tray.slice().sort().join(','); return dishes().findIndex(d => d.need.slice().sort().join(',') === s); }
function addIng(i) { if (tray.length >= 5 || tray.includes(i)) { PP.sfx('tick'); return; } tray.push(i); PP.sfx('pop'); }
function serve() { const d = matchTray(); if (d < 0) { PP.sfx('hit'); msg = tray.length ? 'THAT IS NOT ON THE MENU' : 'ADD INGREDIENTS FIRST'; msgT = 1.2; return; }
  if (plates.some(p => Math.abs(((p.s % PL) + PL) % PL) < 18 || PL - (((p.s % PL) + PL) % PL) < 18)) { PP.sfx('tick'); msg = 'WAIT FOR A GAP ON THE BELT'; msgT = .8; return; }
  plates.push({ d, s: 0, age: 0 }); tray = []; PP.sfx('click'); }
function spawn() { const free = SEATS.map((_, i) => i).filter(i => !cust[i]); if (!free.length) return; const i = free[Math.floor(Math.random() * free.length)], D = DAYS[day];
  const ds = dishes(), w = ds.map((d, k) => k >= ds.length - 2 && day > 0 ? 1.5 : 1); let r = Math.random() * w.reduce((a, b) => a + b), d = 0; while (r > w[d]) { r -= w[d]; d++; }
  cust[i] = { d, pat: D.pat, max: D.pat, look: Math.floor(Math.random() * LOOKS.length), st: 'wait', t: 0, bob: Math.random() * 6 }; }
const MUS_G = PP.genSong('sushi-train', false);
function update(dt) { PP.playSong(MUS_G);
  clock += dt; if (msgT > 0) msgT -= dt;
  if (state !== 'play') { if (state === 'done' && (PP.hit('Space', 'Enter'))) state = 'menu'; return; }
  t -= dt; if (t <= 0) { t = 0; return endDay(); }
  if (bot) bot(dt);
  else { for (let i = 0; i < 7; i++) if (PP.hit('Digit' + (i + 1))) addIng(i); if (PP.hit('Enter', 'Space')) serve(); if (PP.hit('Backspace', 'KeyX')) { tray = []; PP.sfx('tick'); } }
  spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = DAYS[day].spawn * (.7 + Math.random() * .6) * (cust.filter(Boolean).length < 2 ? .5 : 1); }
  plates.forEach(p => { p.s += BELT_V * dt; p.age += dt; });
  // customers grab plates as they pass
  cust.forEach((c, i) => { if (!c) return; c.t += dt;
    if (c.st === 'wait') { c.pat -= dt; if (c.pat <= 0) { c.st = 'angry'; c.t = 0; angry++; combo = 0; PP.sfx('lose'); PP.floatText('X', SEATS[i].x, SEATS[i].y - 8, '#ff5a5a'); return; }
      const st = SEATS[i];
      for (const p of plates) { if (p.d !== c.d) continue; const [x, y, seg] = at(p.s);
        if (st.side === 'top' && seg === 2 && Math.abs(x - st.x) < 3 || st.side === 'left' && seg === 1 && Math.abs(y - st.y) < 3 || st.side === 'right' && seg === 3 && Math.abs(y - st.y) < 3) {
          plates.splice(plates.indexOf(p), 1); combo++; const tip = Math.round(DISH[c.d].p * (c.pat / c.max) * .6) + Math.min(5, combo - 1), got = DISH[c.d].p + tip;
          coins += got; served++; c.st = 'eat'; c.t = 0; PP.sfx('coin'); PP.floatText('+' + got, st.x, st.y - 10, '#ffd23f'); PP.burst(st.x, st.y + 4, 6, ['#ffd23f', '#fff'], 40, .5, 20); break; } } }
    else if (c.st === 'eat' && c.t > 1.4 || c.st === 'angry' && c.t > 1.2) cust[i] = null; });
  if (angry >= 5) endDay();
}
function endDay() { const D = DAYS[day], ok = coins >= D.target && angry < 5; result = { ok, coins, served, angry };
  if (ok) S.open = Math.max(S.open, day + 2); if (!S.best[day] || coins > S.best[day]) S.best[day] = coins; PP.save('sushi-train', S);
  state = 'done'; PP.sfx(ok ? 'win' : 'lose'); if (ok) PP.burst(160, 80, 40, ['#ffd23f', '#fff', '#ff8a5a'], 120, 1, 60); }
// ---------- drawing ----------
function ingIcon(i, x, y) { x = Math.round(x); y = Math.round(y);
  if (i === 0) { PP.rect(x - 1, y + 2, 12, 8, '#8a7a6a'); PP.rect(x, y + 3, 10, 6, '#f4f0e8'); PP.rect(x + 1, y + 2, 8, 1, '#fff'); PP.rect(x + 2, y + 4, 1, 1, '#d8d0c0'); PP.rect(x + 6, y + 6, 1, 1, '#d8d0c0'); }
  else if (i === 1) { PP.rect(x, y + 1, 10, 9, '#1e3a26'); PP.rect(x + 1, y + 2, 8, 1, '#2e5a36'); PP.rect(x + 1, y + 6, 8, 1, '#2e5a36'); }
  else if (i === 5) { PP.rect(x + 1, y + 1, 8, 8, '#2a7a2a'); PP.rect(x + 2, y + 2, 6, 6, '#a8e8a0'); PP.rect(x + 4, y + 4, 2, 2, '#e8f8d8'); }
  else if (i === 4) { PP.rect(x, y + 2, 10, 7, '#ffd23f'); PP.rect(x, y + 2, 10, 1, '#fff0a0'); PP.rect(x + 1, y + 8, 8, 1, '#d8a020'); }
  else if (i === 6) { PP.rect(x + 1, y + 2, 7, 3, '#ff9a8a'); PP.rect(x + 2, y + 5, 6, 3, '#ff9a8a'); PP.rect(x + 7, y + 6, 3, 3, '#e85a3a'); PP.rect(x + 2, y + 3, 5, 1, '#fff'); PP.rect(x + 3, y + 6, 4, 1, '#fff'); }
  else { const c = ING[i].c; PP.rect(x, y + 2, 10, 7, c); PP.rect(x + 2, y + 3, 1, 5, '#ffffff88'); PP.rect(x + 5, y + 3, 1, 5, '#ffffff88'); PP.rect(x + 8, y + 3, 1, 5, '#ffffff66'); } }
function dish(d, x, y, sc) { const D = DISH[d]; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc);
  if (D.k === 'nigiri') { PP.rect(-6, -1, 12, 5, '#f4f0e8'); PP.rect(-5, 3, 10, 1, '#d8d0c0'); PP.rect(-7, -4, 14, 4, ING[D.top].c); PP.rect(-6, -5, 12, 1, ING[D.top].c);
    if (D.top !== 4) for (let k = -5; k < 6; k += 3) PP.rect(k, -4, 1, 3, '#ffffff88'); else { PP.rect(-1, -5, 2, 9, '#1e3a26'); } if (D.top === 6) PP.rect(6, -4, 2, 3, '#e85a3a'); }
  else if (D.k === 'roll') { for (const ox of [-5, 5]) { PP.rect(ox - 4, -4, 8, 8, '#1e3a26'); PP.rect(ox - 3, -3, 6, 6, '#f4f0e8'); PP.rect(ox - 1, -1, 2, 2, ING[D.top].c); PP.rect(ox - 2, -1, 1, 2, ING[D.top].c); } }
  else { for (let k = 0; k < 3; k++) { const ox = -8 + k * 8; PP.rect(ox - 3, -4, 7, 8, '#f4f0e8'); PP.rect(ox - 3, -4, 7, 2, ['#ff8a5a', '#d8344a', '#5ac85a'][k]); PP.rect(ox - 1, 0, 2, 2, '#1e3a26'); } }
  g.restore(); }
const PLATEC = p => p <= 4 ? '#5ab8ff' : p <= 5 ? '#5ad87a' : p <= 6 ? '#ffd23f' : p <= 7 ? '#ff7a5a' : '#c87aff';
function plate(d, x, y) { g.fillStyle = '#00000044'; g.beginPath(); g.ellipse(x + 1, y + 2, 11, 7, 0, 0, 7); g.fill(); g.fillStyle = PLATEC(DISH[d].p); g.beginPath(); g.ellipse(x, y, 11, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 8, 5, 0, 0, 7); g.fill(); dish(d, x, y - 1, .8); }
function person(i, x, y, c) { const L = LOOKS[c.look], bob = c.st === 'eat' ? Math.round(Math.sin(c.t * 14)) : 0; x = Math.round(x); y = Math.round(y) + bob;
  PP.rect(x - 6, y + 6, 12, 12, L[2]); PP.rect(x - 6, y + 6, 12, 2, '#ffffff44'); PP.rect(x - 4, y - 4, 8, 9, L[0]); PP.rect(x - 5, y - 6, 10, 4, L[1]); PP.rect(x - 5, y - 3, 2, 3, L[1]);
  const mood = c.st === 'angry' ? 2 : c.st === 'eat' ? 0 : c.pat / c.max < .35 ? 1 : 0;
  PP.rect(x - 2, y, 1, 1, K); PP.rect(x + 2, y, 1, 1, K);
  if (mood === 0) { PP.rect(x - 2, y + 3, 5, 1, K); PP.rect(x - 2, y + 2, 1, 1, K); PP.rect(x + 2, y + 2, 1, 1, K); } else if (mood === 1) PP.rect(x - 1, y + 3, 3, 1, K); else { PP.rect(x - 2, y + 2, 5, 1, K); PP.rect(x - 2, y + 3, 1, 1, K); PP.rect(x + 2, y + 3, 1, 1, K); PP.rect(x - 3, y - 2, 2, 1, K); PP.rect(x + 2, y - 2, 2, 1, K); } }
function bubble(c, x, y) { if (c.st !== 'wait') return; PP.rect(x, y, 22, 16, '#fff'); PP.rect(x - 1, y + 1, 24, 14, '#fff'); PP.rect(x + 1, y + 16, 3, 2, '#fff'); dish(c.d, x + 11, y + 7, .8);
  const f = c.pat / c.max; PP.rect(x + 1, y + 13, 20, 2, '#d8d0c8'); PP.rect(x + 1, y + 13, 20 * f, 2, f > .5 ? '#5ad87a' : f > .25 ? '#ffd23f' : '#ff5a5a'); }
function scene() {
  g.fillStyle = '#4a342a'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) PP.rect(x, 0, 1, 124, '#3e2a22');
  // lanterns
  for (const lx of [30, 290]) { PP.rect(lx - 4, 2, 8, 10, '#e83a3a'); PP.rect(lx - 3, 1, 6, 1, K); PP.rect(lx - 3, 12, 6, 1, K); PP.rect(lx - 4, 5, 8, 1, '#ff7a6a'); }
  // belt
  g.strokeStyle = '#2a2a30'; g.lineWidth = 18; g.lineJoin = 'round'; g.beginPath(); PATH.forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
  g.strokeStyle = '#8a8a96'; g.lineWidth = 14; g.beginPath(); PATH.forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
  for (let s = (clock * BELT_V) % 8; s < PL; s += 8) { const [x, y, seg] = at(s); if (seg % 2) PP.rect(x - 6, y, 12, 1, '#6a6a76'); else PP.rect(x, y - 6, 1, 12, '#6a6a76'); }
  // counter inside the loop
  PP.rect(48, 56, 224, 46, '#c89a5a'); PP.rect(48, 56, 224, 2, '#e8ba7a'); PP.rect(48, 100, 224, 2, '#8a6a3a'); for (let x = 60; x < 272; x += 28) PP.rect(x, 58, 1, 42, '#b88a4a');
  // stools behind seats
  SEATS.forEach(st => { if (st.side === 'top') PP.rect(st.x - 7, 34, 14, 3, '#8a3a2a'); });
}
function render() {
  scene();
  if (state === 'menu') return menu();
  // recipe card
  PP.rect(50, 58, 142, 42, '#f8f0dc'); PP.rect(50, 58, 142, 1, '#fff');
  dishes().forEach((d, k) => { const x = 52 + (k % 2) * 70, y = 59 + Math.floor(k / 2) * 10; dish(k, x + 8, y + 5, .75); d.need.forEach((n, j) => { g.save(); g.translate(x + 19 + j * 10, y + 1); g.scale(.85, .85); ingIcon(n, 0, 0); g.restore(); }); });
  // chef
  const cx = 256, cy = 66; PP.rect(cx - 6, cy + 8, 12, 14, '#fff'); PP.rect(cx - 4, cy - 2, 8, 9, '#f0c8a0'); PP.rect(cx - 5, cy - 8, 10, 6, '#fff'); PP.rect(cx - 4, cy - 10, 8, 2, '#fff'); PP.rect(cx - 5, cy - 3, 10, 1, '#e83a3a');
  PP.rect(cx - 2, cy + 1, 1, 1, K); PP.rect(cx + 2, cy + 1, 1, 1, K); PP.rect(cx - 1, cy + 4, 3, 1, K);
  plates.slice().forEach(p => { const [x, y] = at(p.s); plate(p.d, x, y); });
  cust.forEach((c, i) => { if (!c) return; const st = SEATS[i]; person(i, st.x, st.y, c); if (st.side === 'top') bubble(c, st.x + 8, st.y - 22 < 1 ? 1 : st.y - 22); else bubble(c, st.side === 'left' ? st.x - 4 : st.x - 18, st.y - 30); });
  PP.drawParts();
  // HUD
  PP.rect(196, 58, 46, 42, '#3a2a24'); PP.text('DAY ' + (day + 1), 219, 61, { a: 'c', c: '#fff' }); PP.text(String(coins), 219, 71, { a: 'c', c: coins >= DAYS[day].target ? '#5ad87a' : '#ffd23f' });
  PP.text('/' + DAYS[day].target, 219, 80, { a: 'c', c: '#c8b8a0' }); PP.text(Math.ceil(t) + 'S', 219, 90, { a: 'c', c: t < 10 ? '#ff5a5a' : '#fff' });
  for (let i = 0; i < 5; i++) PP.rect(246 + i * 5, 94, 4, 4, i < angry ? '#ff5a5a' : '#8a6a4a');
  // tray
  PP.rect(0, 122, W, 78, '#2a1e1a'); PP.rect(0, 122, W, 2, '#5a3a2a');
  ING.forEach((ig, i) => { const x = 6 + i * 44, used = tray.includes(i); if (PP.button('', x, 128, 40, 28, { fill: used ? '#8a7a6a' : '#f4e8d0' }) && !bot) addIng(i); g.save(); g.translate(x + 11, 131); g.scale(1.8, 1.8); ingIcon(i, 0, 0); g.restore(); PP.text(String(i + 1), x + 37, 130, { a: 'r', c: '#8a6a4a' }); });
  ING.forEach((ig, i) => PP.text(ig.n.length > 6 ? ig.n.slice(0, 5) : ig.n, 26 + i * 44, 159, { a: 'c', c: '#c8b8a0' }));
  if (PP.button('BIN', 6, 170, 60, 24, { fill: '#c86a5a' }) && !bot) { tray = []; PP.sfx('tick'); }
  PP.rect(72, 168, 176, 28, '#f8f0dc'); tray.forEach((n, j) => ingIcon(n, 78 + j * 13, 171)); const m = tray.length ? matchTray() : -1;
  PP.text(m >= 0 ? DISH[m].n : tray.length ? '...' : 'PICK INGREDIENTS', 160, 185, { a: 'c', c: m >= 0 ? '#2a7a3a' : '#8a6a4a' }); if (m >= 0) dish(m, 232, 177, 1);
  if (PP.button('SERVE', 254, 170, 60, 24, { fill: m >= 0 ? '#5ad87a' : '#8a8a7a' }) && !bot) serve();
  if (msgT > 0) PP.text(msg, 160, 104, { a: 'c', c: '#fff', sh: K });
  if (state === 'done') { g.fillStyle = 'rgba(20,12,10,.8)'; g.fillRect(0, 0, W, H); const r = result;
    PP.text(r.ok ? 'DAY COMPLETE!' : 'DAY OVER', W / 2, 40, { a: 'c', s: 2, c: r.ok ? '#ffd23f' : '#ff8a6a', sh: K });
    PP.text('COINS ' + r.coins + ' OF ' + DAYS[day].target, W / 2, 66, { a: 'c', c: '#fff' }); PP.text('SERVED ' + r.served + '   WALKED OUT ' + r.angry, W / 2, 78, { a: 'c', c: '#c8b8a0' });
    PP.text(r.ok ? (day < DAYS.length - 1 ? 'NEW DISH ON THE MENU TOMORROW' : 'YOU ARE A SUSHI MASTER!') : r.angry >= 5 ? 'TOO MANY CUSTOMERS WALKED OUT' : 'EARN MORE COINS TO OPEN THE NEXT DAY', W / 2, 92, { a: 'c', c: r.ok ? '#5ad87a' : '#ffb86a' });
    if (r.ok && day < DAYS.length - 1 && PP.button('NEXT DAY', 50, 112, 70, 22, { fill: '#ffd23f' })) startDay(day + 1);
    if (PP.button('RETRY', r.ok && day < DAYS.length - 1 ? 125 : 90, 112, 70, 22, { fill: r.ok ? '#f4e8d0' : '#ffd23f' })) startDay(day);
    if (PP.button('MENU', r.ok && day < DAYS.length - 1 ? 200 : 170, 112, 70, 22)) state = 'menu'; PP.drawParts(); }
}
function menu() {
  g.fillStyle = 'rgba(20,12,10,.55)'; g.fillRect(0, 0, W, H);
  PP.text('SUSHI TRAIN', W / 2, 10, { a: 'c', s: 3, c: '#ffd23f', sh: K });
  for (let k = 0; k < 5; k++) plate(k, 92 + k * 34, 46 + Math.round(Math.sin(clock * 3 + k) * 2));
  PP.text('MAKE THE DISHES - SEND THEM ROUND THE BELT', W / 2, 62, { a: 'c', c: '#fff' });
  DAYS.forEach((D, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 56, open = i < S.open;
    if (PP.button(open ? 'DAY ' + (i + 1) : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#ffd23f' })) startDay(i);
    if (open) PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'TARGET ' + D.target, x + 46, y + 34, { a: 'c', c: '#7a4a1a' }); });
}
PP.loop(update, render);

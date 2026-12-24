/* Sushi Train - an original Pixel Pocket cooking game */
const W = 320, H = 200;
const g = ART.start(W, H, '#3a2a24'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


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
  plates.forEach(p => { p.s += BELT_V * dt; p.age += dt; }); plates = plates.filter(p => { if (p.age < 40) return true; const [x, y] = at(p.s); PP.floatText('TOO OLD', x, y - 8, '#c8d0e8'); PP.sfx('tick'); return false; });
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
const ingA = i => art('ig' + i, 60, 60, c => { const fish = (f, l, d) => { tri(c, [[4, 34], [16, 14], [56, 12], [57, 34], [44, 50], [6, 48]], K); tri(c, [[8, 35], [18, 18], [52, 16], [53, 33], [42, 46], [10, 44]], f); tri(c, [[18, 18], [52, 16], [51, 22], [16, 24]], ART.mix(f, '#ffffff', .4)); for (const x of [20, 31, 42]) line(c, x, 20, x - 8, 43, l, 4); };
  if (i === 0) { for (const [x, y] of [[20, 24], [36, 18], [46, 28], [30, 30]]) el(c, x, y, 13, 11, K); for (const [x, y] of [[20, 24], [36, 18], [46, 28], [30, 30], [38, 32]]) el(c, x, y, 10, 8, '#ffffff'); for (const [x, y] of [[18, 22], [30, 18], [40, 24], [26, 30], [48, 30], [36, 14]]) { Q(c, x, y, 5, 2, '#d0d8ec'); } tri(c, [[4, 32], [58, 32], [48, 56], [14, 56]], K); tri(c, [[8, 35], [54, 35], [46, 53], [16, 53]], '#ff6a5a'); Q(c, 9, 35, 44, 4, '#ffb8a8'); Q(c, 16, 43, 30, 3, '#ffffff'); }
  else if (i === 1) { for (const [x, y] of [[12, 16], [8, 10]]) { Q(c, x - 3, y - 3, 42, 40, K); Q(c, x, y, 36, 34, '#2a7a4a'); Q(c, x, y, 36, 3, '#6ac87a'); for (let k = 0; k < 5; k++) Q(c, x + 4 + (k * 11) % 26, y + 7 + k * 5, 7, 2, '#1c5a38'); } }
  else if (i === 2) fish('#ff8a4a', '#ffd8b8'); else if (i === 3) fish('#f0384a', '#ff9aa0');
  else if (i === 4) { Q(c, 4, 16, 52, 30, K); Q(c, 7, 19, 46, 24, '#ffd23f'); Q(c, 7, 19, 46, 6, '#fff4a0'); Q(c, 7, 37, 46, 6, '#f0a02a'); for (const y of [28, 33]) Q(c, 10, y, 40, 2, '#f0b02a'); }
  else if (i === 5) { for (const [x, y] of [[40, 38], [24, 26]]) { el(c, x, y, 19, 19, K); el(c, x, y, 16, 16, '#3aa84a'); el(c, x, y, 13, 13, '#c0f4a0'); el(c, x, y, 7, 7, '#e8ffd0'); for (let k = 0; k < 5; k++) el(c, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 2, 1, '#8ac86a'); } }
  else { c.lineCap = 'round'; for (const [q, w] of [[K, 24], ['#ff9a80', 17]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(28, 32, 15, 2.6, 6.1); c.stroke(); } for (const a of [3, 3.7, 4.4, 5.1, 5.8]) line(c, 28 + Math.cos(a) * 9, 32 + Math.sin(a) * 9, 28 + Math.cos(a) * 22, 32 + Math.sin(a) * 22, '#ffffff', 3); tri(c, [[38, 28], [58, 40], [46, 46], [52, 56], [34, 46]], K); tri(c, [[41, 33], [52, 40], [43, 43], [47, 51], [38, 44]], '#ff5a3a'); el(c, 16, 38, 2, 3, K); c.lineCap = 'butt'; } });
function ingIcon(i, x, y) { g.drawImage(ingA(i), x - .5, y - .5, 11.6, 11.6); }
const dishA = d => art('ds' + d, 84, 48, c => { const D = DISH[d], q = ING[D.top].c, l = ART.mix(q, '#ffffff', .5), rice = (x, y, w, h) => { el(c, x, y, w + 3, h + 3, K); el(c, x, y, w, h, '#ffffff'); el(c, x, y + h * .45, w * .85, h * .45, '#dce4f4'); };
  if (D.k === 'nigiri') { rice(42, 30, 27, 11); el(c, 42, 20, 35, 13, K); Q(c, 8, 20, 68, 10, K); el(c, 42, 20, 32, 10, q); Q(c, 11, 20, 62, 6, q); el(c, 36, 14, 20, 3, l); if (D.top !== 4) for (let k = 0; k < 5; k++) line(c, 22 + k * 11, 12, 15 + k * 11, 26, l, 3); else { Q(c, 34, 8, 16, 32, K); Q(c, 36, 10, 12, 29, '#2a7a4a'); Q(c, 36, 10, 4, 29, '#6ac87a'); } if (D.top === 6) { tri(c, [[70, 16], [84, 8], [82, 24]], K); tri(c, [[72, 16], [81, 12], [80, 21]], '#ff5a3a'); } }
  else if (D.k === 'roll') for (const x of [22, 60]) { el(c, x, 26, 21, 20, K); el(c, x, 26, 18, 17, '#1e5a3a'); el(c, x, 25, 15, 14, '#ffffff'); el(c, x, 25, 8, 7, K); el(c, x, 25, 6, 5, q); el(c, x - 2, 23, 2, 1, '#ffffff'); }
  else for (let k = 0; k < 3; k++) { const x = 17 + k * 25; rice(x, 28, 11, 13); el(c, x, 28, 5, 5, '#1e5a3a'); el(c, x, 28, 3, 3, '#ffd23f'); el(c, x, 16, 13, 7, K); el(c, x, 16, 10, 5, ['#ff8a4a', '#f0384a', '#5ad05a'][k]); el(c, x - 3, 14, 4, 1, '#ffffff'); } });
function dish(d, x, y, sc) { ART.put(dishA(d), x, y, sc * .22); }
const PLATEC = p => p <= 4 ? '#5ab8ff' : p <= 5 ? '#5ad87a' : p <= 6 ? '#ffd23f' : p <= 7 ? '#ff7a5a' : '#c87aff';
function plate(d, x, y) { ART.shade(x + .8, y + 3, 12, 6.4, .3); g.drawImage(art('plt' + PLATEC(DISH[d].p), 78, 54, c => { const q = PLATEC(DISH[d].p); el(c, 39, 28, 37, 25, K); el(c, 39, 29, 34, 21, ART.mix(q, '#201050', .35)); el(c, 39, 26, 34, 21, q); el(c, 30, 10, 14, 3, ART.mix(q, '#ffffff', .7)); el(c, 39, 26, 25, 15, ART.mix(q, '#201050', .2)); el(c, 39, 25, 25, 14, '#ffffff'); }), x - 13, y - 9, 26, 18); dish(d, x, y - 2.6, 1); }
const LK9 = LOOKS.map(([s, h, c], i) => ({ s: s.length === 4 ? '#f0c8a0' : s, h, c, p: '#3a3a6a', t: ['short', 'curly', 'curly', 'short', 'short', 'cap'][i], hc: '#5a9aff' }));
function person(i, x, y, c) { const mad = c.st === 'angry', eat = c.st === 'eat', low = c.st === 'wait' && c.pat / c.max < .35; ART.kid(LK9[c.look], eat ? (Math.sin(c.t * 14) > 0 ? 2 : 0) : 0, x + (mad ? Math.sin(c.t * 40) * 1.2 : low ? Math.sin(clock * 24) * .4 : 0), y + 17 - (eat ? Math.abs(Math.sin(c.t * 9)) * 2 : 0), 1.05); if (mad) { const u = (c.t * 2) % 1; for (const s of [-1, 1]) ART.puff(x + s * (7 + u * 5), y - 6 - u * 5, 2 + u * 2, 'rgba(255,255,255,' + (.8 - u * .8) + ')'); ART.puff(x, y - 10, 4.6, K); ART.puff(x, y - 10, 3.6, '#ff5a4a'); PP.text('!', x + .4, y - 13.4, { a: 'c', c: '#fff' }); } if (eat) ART.heart(x + 8, y - 6 - c.t * 7, 1, .45); }
function bubble(c, x, y) { if (c.st !== 'wait') return; g.fillStyle = K; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x + 7, y + 14); g.lineTo(x - 1, y + 21); g.fill(); PP.box(x - 2, y - 2, 27, 20, '#ffffff', K); dish(c.d, x + 11.6, y + 5.6, 1);
  const f = c.pat / c.max; ART.bar(x, y + 12, 23, 4.6, f, f > .5 ? '#5ad87a' : f > .25 ? '#ffc03f' : '#ff5a5a'); }
function scene() {
  still('stb', c => { ART.sky(c, 0, 0, 960, 372, '#ffd8a8', '#f0a878', 8); for (let x = 30; x < 960; x += 100) { Q(c, x, 0, 8, 372, K); Q(c, x + 2, 0, 4, 372, '#a8562e'); } for (let k = 0; k < 9; k++) { const x = 44 + k * 100; Q(c, x, 12, 80, 70, 'rgba(255,250,235,.75)'); Q(c, x + 25, 12, 3, 70, '#d89060'); Q(c, x + 52, 12, 3, 70, '#d89060'); Q(c, x, 45, 80, 3, '#d89060'); } Q(c, 0, 84, 960, 9, K); Q(c, 0, 86, 960, 5, '#c87a40'); Q(c, 0, 0, 960, 8, K); Q(c, 0, 0, 960, 6, '#a8562e'); ART.sky(c, 0, 93, 960, 279, '#c88a5a', '#a8643e', 6); for (let x = 0; x < 960; x += 70) Q(c, x, 93, 2, 279, '#8a4e30');
    c.lineJoin = 'round'; const P = (w, q) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); PATH.forEach(([x, y], i) => i ? c.lineTo(x * 3, y * 3) : c.moveTo(x * 3, y * 3)); c.closePath(); c.stroke(); }; c.save(); c.translate(4, 10); P(66, 'rgba(60,20,30,.3)'); c.restore(); P(68, K); P(62, '#e8485a'); P(56, '#ffa8a0'); P(52, K); P(48, '#6a72a8');
    Q(c, 150, 174, 660, 126, K); Q(c, 154, 178, 652, 118, '#e8a868'); Q(c, 154, 178, 652, 8, '#ffe0a8'); Q(c, 154, 284, 652, 12, '#a86a3a'); for (let x = 200; x < 800; x += 90) Q(c, x, 190, 2, 94, '#c88850'); });
  for (let s = (clock * BELT_V) % 9; s < PL; s += 9) { const [x, y, seg] = at(s); if (seg % 2) { PP.rect(x - 7.6, y, 15.2, 1.2, '#4a5288'); PP.rect(x - 7.6, y + 1.2, 15.2, .8, '#98a0d4'); } else { PP.rect(x, y - 7.6, 1.2, 15.2, '#4a5288'); PP.rect(x + 1.2, y - 7.6, .8, 15.2, '#98a0d4'); } }
  for (const lx of [15, 305]) { const sw = Math.sin(clock * 1.4 + lx) * .06; g.save(); g.translate(lx, 0); g.rotate(sw); PP.rect(-.6, 0, 1.2, 5, K); ART.glow(0, 13, 20, '#ff9a5a', .5); g.drawImage(art('ltn', 54, 66, c => { Q(c, 15, 0, 24, 10, K); Q(c, 15, 52, 24, 10, K); el(c, 27, 31, 26, 25, K); el(c, 27, 31, 23, 22, '#ff4a4a'); el(c, 27, 31, 13, 22, '#ff7a6a'); el(c, 27, 31, 5, 22, '#ffb8a0'); for (const y of [20, 31, 42]) Q(c, 5, y, 44, 2, '#b8283a'); Q(c, 18, 3, 18, 4, '#ffd23f'); Q(c, 18, 55, 18, 4, '#ffd23f'); }), -7.4, 3, 14.8, 18); g.restore(); }
}
const CHEF = { c: '#ffffff', s: '#f0c8a0', h: '#2a2a3a', p: '#3a4a9a', t: 'short' };
function render() {
  ART.pace(); scene();
  if (state === 'menu') return menu();
  // recipe card
  PP.box(52, 60, 140, 40, '#fff8e4', K);
  dishes().forEach((d, k) => { const x = 52 + (k % 2) * 70, y = 59 + Math.floor(k / 2) * 10; dish(k, x + 8, y + 5, .75); d.need.forEach((n, j) => { g.save(); g.translate(x + 19 + j * 10, y + 1); g.scale(.85, .85); ingIcon(n, 0, 0); g.restore(); }); });
  // chef
  { const cx = 257, cy = 92 - Math.abs(Math.sin(clock * 3)) * .8; ART.kid(CHEF, Math.sin(clock * 1.3) > .75 ? 2 : 0, cx, cy, 1.15); el(g, cx, cy - 32, 8, 5, K); for (const [x, r] of [[-6, 4], [0, 5.4], [6, 4]]) ART.puff(cx + x, cy - 35, r, K); for (const [x, r] of [[-6, 3], [0, 4.4], [6, 3]]) ART.puff(cx + x, cy - 35, r, '#ffffff'); PP.rect(cx - 8, cy - 34, 16, 5, K); PP.rect(cx - 7, cy - 33.4, 14, 3.8, '#ffffff'); PP.rect(cx - 7, cy - 30.6, 14, 1.2, '#ff5a5a'); }
  plates.slice().forEach(p => { const [x, y] = at(p.s); plate(p.d, x, y); });
  cust.forEach((c, i) => { if (!c) return; const st = SEATS[i]; person(i, st.x, st.y, c); if (st.side === 'top') bubble(c, st.x + 8, st.y - 22 < 1 ? 1 : st.y - 22); else bubble(c, st.side === 'left' ? st.x - 4 : st.x - 18, st.y - 30); });
  PP.drawParts();
  // HUD
  PP.box(196, 60, 46, 40, '#24285c', K, '#7a8ad8'); PP.text('DAY ' + (day + 1), 219, 61, { a: 'c', c: '#fff' }); PP.text(String(coins), 219, 71, { a: 'c', c: coins >= DAYS[day].target ? '#5ad87a' : '#ffd23f' });
  PP.text('/' + DAYS[day].target, 219, 80, { a: 'c', c: '#c8d0ff' }); PP.text(Math.ceil(t), 219, 90, { a: 'c', c: t < 10 ? '#ff5a5a' : '#fff' });
  for (let i = 0; i < 5; i++) { ART.puff(247.4 + i * 5, 96.4, 2.3, K); ART.puff(247.4 + i * 5, 96.4, 1.6, i < angry ? '#ff4a4a' : '#ffe8c0'); };
  // tray
  g.drawImage(art('trb', 960, 234, c => { Q(c, 0, 0, 960, 234, K); ART.sky(c, 0, 4, 960, 230, '#b8683e', '#8a4a38', 6); Q(c, 0, 4, 960, 7, '#ffb888'); for (let x = 0; x < 960; x += 90) Q(c, x, 11, 2, 223, '#7a3c2c'); }), 0, 122, W, 78);
  ING.forEach((ig, i) => { const x = 6 + i * 44, used = tray.includes(i); if (PP.button('', x, 128, 40, 28, { fill: used ? '#b8b0b8' : '#fff4dc' }) && !bot) addIng(i); g.save(); g.translate(x + 9.6, 131); g.scale(1.95, 1.95); ingIcon(i, 0, 0); g.restore(); PP.text(String(i + 1), x + 37, 130, { a: 'r', c: '#8a6a4a' }); });
  ING.forEach((ig, i) => PP.text(ig.n.length > 6 ? ig.n.slice(0, 5) : ig.n, 26 + i * 44, 160, { a: 'c', c: '#ffffff', sh: K }));
  if (PP.button('BIN', 6, 170, 60, 24, { fill: '#ff9a7a' }) && !bot) { tray = []; PP.sfx('tick'); }
  PP.box(72, 169, 176, 27, '#fff8e4', K, '#ffffff'); tray.forEach((n, j) => ingIcon(n, 78 + j * 13, 171)); const m = tray.length ? matchTray() : -1;
  PP.text(m >= 0 ? DISH[m].n : tray.length ? '...' : 'PICK INGREDIENTS', 160, 185, { a: 'c', c: m >= 0 ? '#2a7a3a' : '#8a6a4a' }); if (m >= 0) dish(m, 230, 178, 1.2);
  if (PP.button('SERVE', 254, 170, 60, 24, { fill: m >= 0 ? '#5ad87a' : '#c4cce8' }) && !bot) serve();
  if (msgT > 0) { const w = PP.tw(msg) + 14; ART.panel(160 - w / 2, 103, w, 14, '#24285c', '#ffd23f'); PP.text(msg, 160, 107, { a: 'c', c: '#fff' }); }
  if (state === 'done') { const r = result; PP.rect(0, 0, W, H, 'rgba(60,24,60,.45)'); ART.panel(30, 32, 260, 112, '#24285c'); PP.rect(31, 33, 258, 20, r.ok ? '#8ae06a' : '#ffb0a0');
    PP.text(r.ok ? 'DAY COMPLETE!' : 'DAY OVER', W / 2, 36, { a: 'c', s: 2, c: K });
    PP.text('COINS ' + r.coins + ' OF ' + DAYS[day].target, W / 2, 66, { a: 'c', c: '#fff' }); PP.text('SERVED ' + r.served + '   WALKED OUT ' + r.angry, W / 2, 78, { a: 'c', c: '#c8b8a0' });
    PP.text(r.ok ? (day < DAYS.length - 1 ? 'NEW DISH ON THE MENU TOMORROW' : 'YOU ARE A SUSHI MASTER!') : r.angry >= 5 ? 'TOO MANY CUSTOMERS WALKED OUT' : 'EARN MORE COINS TO OPEN THE NEXT DAY', W / 2, 92, { a: 'c', c: r.ok ? '#5ad87a' : '#ffb86a' });
    if (r.ok && day < DAYS.length - 1 && PP.button('NEXT DAY', 50, 112, 70, 22, { fill: '#ffd23f' })) startDay(day + 1);
    if (PP.button('RETRY', r.ok && day < DAYS.length - 1 ? 125 : 90, 112, 70, 22, { fill: r.ok ? '#f4e8d0' : '#ffd23f' })) startDay(day);
    if (PP.button('MENU', r.ok && day < DAYS.length - 1 ? 200 : 170, 112, 70, 22)) state = 'menu'; PP.drawParts(); }
}
function menu() {
  PP.rect(0, 0, W, H, 'rgba(70,24,50,.35)'); ART.title(['SUSHI TRAIN'], 11, ['#ffe95a'], clock, 3);
  for (let k = 0; k < 5; k++) plate(k, 92 + k * 34, 47 + Math.sin(clock * 3 + k) * 1.6);
  PP.text('MAKE THE DISHES - SEND THEM ROUND THE BELT', W / 2, 63, { a: 'c', c: '#fff', sh: K });
  DAYS.forEach((D, i) => { const x = 14 + (i % 3) * 100, y = 78 + Math.floor(i / 3) * 56, open = i < S.open;
    if (PP.button(open ? 'DAY ' + (i + 1) : 'LOCKED', x, y, 92, 48, { disabled: !open, fill: '#ffd23f' })) startDay(i);
    if (open) PP.text(S.best[i] ? 'BEST ' + S.best[i] : 'TARGET ' + D.target, x + 46, y + 34, { a: 'c', c: '#7a4a1a' }); });
}
PP.loop(update, render);

/* Stack Kitchen - an original Pixel Pocket cooking rush game */
const W = 320, H = 200;
PP.screen(W, H, '#7a4a3a');
const g = PP.x;
const ING = {
  bb: { name: 'BUN', h: 6 }, tb: { name: 'TOP', h: 9 }, pt: { name: 'PATTY', h: 5 }, ch: { name: 'CHEESE', h: 3 },
  le: { name: 'LEAF', h: 4 }, to: { name: 'TOMATO', h: 4 }, on: { name: 'ONION', h: 3 },
};
function layer(k, x, y, w) { /* draws with bottom at y, centred at x; returns height */
  const h = ING[k].h, l = Math.round(x - w / 2); y = Math.round(y); const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), Math.round(c), Math.round(d)); };
  if (k === 'bb') { R(l + 1, y - 6, w - 2, 6, '#1e1e2e'); R(l, y - 5, w, 4, '#1e1e2e'); R(l + 2, y - 5, w - 4, 4, '#e0a050'); R(l + 1, y - 4, w - 2, 2, '#e0a050'); R(l + 2, y - 2, w - 4, 1, '#b07830'); }
  if (k === 'tb') { R(l + 4, y - 9, w - 8, 9, '#1e1e2e'); R(l + 1, y - 6, w - 2, 6, '#1e1e2e'); R(l + 5, y - 8, w - 10, 7, '#e8a850'); R(l + 2, y - 5, w - 4, 4, '#e8a850'); R(l + 6, y - 8, w - 14, 1, '#ffd090'); R(l + 2, y - 2, w - 4, 1, '#c08030'); for (let i = 0; i < 4; i++) R(l + 7 + i * (w - 14) / 4, y - 6 + (i % 2), 2, 1, '#fff6d0'); }
  if (k === 'pt') { R(l, y - 5, w, 5, '#1e1e2e'); R(l + 1, y - 4, w - 2, 3, '#7a4020'); R(l + 2, y - 4, w - 6, 1, '#a05a30'); R(l + 4, y - 2, 2, 1, '#5a2a10'); R(l + w - 9, y - 2, 2, 1, '#5a2a10'); }
  if (k === 'ch') { R(l - 1, y - 3, w + 2, 3, '#c88a00'); R(l, y - 3, w, 2, '#ffc22b'); R(l + 3, y, 3, 2, '#ffc22b'); R(l + w - 8, y, 2, 3, '#ffc22b'); R(l + 1, y - 3, w - 2, 1, '#ffe080'); }
  if (k === 'le') { R(l - 1, y - 2, w + 2, 2, '#2a7a3a'); for (let i = -1; i < w; i += 4) R(l + i, y - 4 + ((i + 1) % 8 ? 0 : 1), 3, 2, '#3aa04a'); R(l, y - 3, w, 1, '#6ad06a'); }
  if (k === 'to') { R(l + 1, y - 4, w / 2 - 2, 4, '#1e1e2e'); R(l + w / 2 + 1, y - 4, w / 2 - 2, 4, '#1e1e2e'); R(l + 2, y - 3, w / 2 - 4, 2, '#ff5a4a'); R(l + w / 2 + 2, y - 3, w / 2 - 4, 2, '#ff5a4a'); R(l + 4, y - 3, 2, 1, '#ffb0a0'); R(l + w / 2 + 4, y - 3, 2, 1, '#ffb0a0'); }
  if (k === 'on') { R(l + 1, y - 3, w - 2, 3, '#8a4a9a'); R(l + 2, y - 2, w - 4, 1, '#f0e0f0'); R(l + 2, y - 3, w - 4, 1, '#c890d0'); }
  return h; }
function drawStack(st, x, y, w) { let yy = y; for (const k of st) yy -= layer(k, x, yy, w) - (k === 'ch' ? 0 : 0); return yy; }
function drawDrink(x, y, c) { g.fillStyle = '#1e1e2e'; g.fillRect(x - 5, y - 13, 10, 13); g.fillStyle = c; g.fillRect(x - 4, y - 10, 8, 9); g.fillStyle = '#fff'; g.fillRect(x - 4, y - 12, 8, 2); g.fillStyle = '#ff5a6a'; g.fillRect(x + 1, y - 17, 1, 5); }
const DRINKS = { cola: '#6a3a2a', lemon: '#f0e060', berry: '#d04a8a' };
/* customers */
const SKIN = ['#f4c8a0', '#d8a070', '#a86a40', '#7a4a2a'], HAIR = ['#3a2a1a', '#e0c060', '#c04a2a', '#2a2a3a', '#8a8aa0'], SHIRT = ['#4a9ae0', '#5ad06a', '#ff9a3a', '#b06ae0', '#ff5a8a', '#2ac0b0'];
function person(x, y, p, mood) { const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, c, d); };
  R(-7, 10, 14, 14, '#1e1e2e'); R(-6, 11, 12, 13, p.shirt); R(-6, 11, 12, 2, '#ffffff33');
  R(-6, -4, 12, 14, '#1e1e2e'); R(-5, -3, 10, 12, p.skin); R(-6, -5, 12, 4, p.hair); R(-6, -5, 2, 7, p.hair); if (p.hat) { R(-7, -8, 14, 4, '#ff5a6a'); R(-4, -10, 8, 3, '#ff5a6a'); }
  R(-3, 1, 2, 2, '#1e1e2e'); R(2, 1, 2, 2, '#1e1e2e');
  if (mood > .5) { R(-2, 6, 5, 1, '#1e1e2e'); R(-3, 5, 1, 1, '#1e1e2e'); R(3, 5, 1, 1, '#1e1e2e'); } else if (mood > .25) R(-2, 6, 5, 1, '#1e1e2e'); else { R(-2, 5, 5, 1, '#1e1e2e'); R(-3, 6, 1, 1, '#1e1e2e'); R(3, 6, 1, 1, '#1e1e2e'); R(-5, 3, 2, 1, '#ff8a8a'); R(4, 3, 2, 1, '#ff8a8a'); } }
let save = PP.load('stack-kitchen', { day: 1, coins: 0, up: { grill: 0, patience: 0, plates: 0, tips: 0 }, best: 0 });
let state = 'title', day, coins, earned, target, dayT, seats, plates, activeP, grill, spawnT, served, missed, combo, drinkOn;
const SEATX = [44, 112, 180, 248];
const BINS = [['bb', 6], ['tb', 50], ['ch', 94], ['le', 138], ['to', 182], ['on', 226]];
function startDay() { day = save.day; earned = 0; target = 60 + day * 30; dayT = 90; seats = [null, null, null, null]; plates = [{ st: [], drink: null }, { st: [], drink: null }]; if (save.up.plates) plates.push({ st: [], drink: null }); activeP = 0; grill = [null, null, null]; spawnT = 1; served = 0; missed = 0; combo = 0; drinkOn = day >= 3; state = 'play'; PP.sfx('click'); }
function makeOrder() { const st = ['bb']; const np = day >= 4 && PP.rnd() < .35 ? 2 : 1; const extras = ['ch', 'le', 'to'].concat(day >= 6 ? ['on'] : []);
  const nEx = PP.ri(day < 2 ? 0 : 1, Math.min(3, 1 + Math.floor(day / 3)));
  for (let i = 0; i < np; i++) { st.push('pt'); if (i === 0 && PP.rnd() < .6 && nEx > 0) st.push('ch'); }
  const pool = PP.shuffle(extras.filter(e => !st.includes(e))); for (let i = 0; i < nEx - (st.includes('ch') ? 1 : 0) && i < pool.length; i++) st.push(pool[i]);
  st.push('tb'); const drink = drinkOn && PP.rnd() < .5 ? PP.pick(Object.keys(DRINKS)) : null;
  return { st, drink }; }
function spawnCustomer() { const free = seats.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (!free.length) return; const i = PP.pick(free); const o = makeOrder();
  const pat = (30 + o.st.length * 3 + (o.drink ? 4 : 0)) * (1 + save.up.patience * .2) * (day > 8 ? .85 : 1);
  seats[i] = { o, pat, max: pat, p: { skin: PP.pick(SKIN), hair: PP.pick(HAIR), shirt: PP.pick(SHIRT), hat: PP.rnd() < .2 }, walk: 1, leave: 0 }; PP.sfx('tick'); }
function cookTime() { return 4 / (1 + save.up.grill * .35); }
function plateRect(i) { const n = plates.length, w = n > 2 ? 52 : 58, gap = 6, x0 = 172 - (n * w + (n - 1) * gap) / 2; return [x0 + i * (w + gap), 98, w, 56]; }
function serve(si) { const s = seats[si], pl = plates[activeP]; if (!s || s.leave || !pl.st.length) return;
  const ok = pl.st.join() === s.o.st.join() && pl.drink === s.o.drink;
  if (ok) { combo++; const base = 4 + s.o.st.length * 2 + (s.o.drink ? 3 : 0), tip = Math.round((s.pat / s.max) * base * (.6 + save.up.tips * .3)) + Math.min(5, combo - 1); const tot = base + tip; coins += tot; earned += tot; served++;
    PP.floatText('+$' + tot + (combo > 1 ? ' x' + combo : ''), SEATX[si], 20, '#ffd23f'); PP.sfx('coin'); PP.burst(SEATX[si], 40, 10, ['#ffd23f', '#fff'], 50, .5, 40); s.leave = 1; s.happy = 1; }
  else { combo = 0; PP.floatText('WRONG ORDER!', SEATX[si], 20, '#ff8f8f'); PP.sfx('hit'); s.pat -= s.max * .3; PP.shake(2); }
  if (ok) { pl.st = []; pl.drink = null; } }
const MUS_G = PP.genSong('stack-kitchen', false);
function update(dt) { PP.playSong(MUS_G);
  if (state === 'title') { if (PP.tapped(110, 130, 100, 20) || PP.hit('Space', 'Enter')) startDay(); return; }
  if (state === 'shop') { const ups = upList(); ups.forEach((u, i) => { const y = 60 + i * 26; if (PP.tapped(200, y, 70, 20) && save.up[u.k] < u.max && coins >= u.cost()) { coins -= u.cost(); save.up[u.k]++; PP.sfx('power'); persist(); } });
    if (PP.tapped(120, 170, 80, 18) || PP.hit('Enter')) startDay(); return; }
  if (state === 'end') { if (PP.tapped(120, 150, 80, 18) || PP.hit('Space', 'Enter')) state = 'shop'; return; }
  dayT -= dt; if (dayT <= 0 && seats.every(s => !s)) { endDay(); return; }
  spawnT -= dt; if (spawnT <= 0 && dayT > 0) { spawnCustomer(); spawnT = Math.max(2.5, 7 - day * .3) * PP.rnd(.7, 1.3); }
  seats.forEach((s, i) => { if (!s) return; if (s.walk > 0) s.walk -= dt * 3; if (s.leave) { s.leave += dt; if (s.leave > 1.6) seats[i] = null; return; } s.pat -= dt; if (s.pat <= 0) { s.leave = 1; missed++; combo = 0; PP.sfx('lose'); PP.floatText('TOO SLOW!', SEATX[i], 20, '#ff8f8f'); } });
  grill.forEach(p => { if (p) p.t += dt; });
  /* input */
  plates.forEach((pl, i) => { const [x, y, w, h] = plateRect(i); if (PP.tapped(x, y, w, h)) { activeP = i; PP.sfx('click'); } });
  if (PP.hit('Tab')) activeP = (activeP + 1) % plates.length;
  const pl = plates[activeP];
  BINS.forEach(([k, x], i) => { if ((PP.tapped(x, 158, 40, 38) || PP.hit('Digit' + (i + 1))) && !(k === 'on' && day < 6)) { if (pl.st.length < 9) { pl.st.push(k); PP.sfx('pop'); } } });
  grill.forEach((p, i) => { const gx = 8 + i * 22, gy = 104; if (PP.tapped(gx, gy, 20, 20) || PP.hit(['KeyQ', 'KeyW', 'KeyE'][i])) { if (!p) { grill[i] = { t: 0 }; PP.sfx('tick'); } else { const ct = cookTime(); if (p.t >= ct && p.t < ct * 2.2) { pl.st.push('pt'); grill[i] = null; PP.sfx('pop'); } else if (p.t >= ct * 2.2) { grill[i] = null; PP.sfx('hit'); PP.floatText('BURNT!', gx + 10, gy - 4, '#ff8f8f'); } else PP.floatText('NOT READY', gx + 10, gy - 4, '#fff'); } } });
  if (drinkOn) Object.keys(DRINKS).forEach((k, i) => { if (PP.tapped(270, 104 + i * 18, 46, 16)) { pl.drink = pl.drink === k ? null : k; PP.sfx('click'); } });
  if (PP.tapped(270, 158, 46, 18) || PP.hit('Backspace', 'KeyX')) { pl.st = []; pl.drink = null; PP.sfx('hit'); }
  seats.forEach((s, i) => { if (s && PP.tapped(SEATX[i] - 30, 6, 60, 84)) serve(i); if (s && PP.hit('Digit' + (7 + i))) serve(i); });
}
function upList() { return [
  { k: 'grill', name: 'HOT GRILL', d: 'PATTIES COOK FASTER', max: 3, cost: () => 40 + save.up.grill * 60 },
  { k: 'patience', name: 'COMFY SEATS', d: 'CUSTOMERS WAIT LONGER', max: 3, cost: () => 50 + save.up.patience * 60 },
  { k: 'tips', name: 'TIP JAR', d: 'BIGGER TIPS', max: 3, cost: () => 45 + save.up.tips * 55 },
  { k: 'plates', name: 'THIRD PLATE', d: 'BUILD 3 ORDERS AT ONCE', max: 1, cost: () => 120 } ]; }
function endDay() { const pass = earned >= target; state = 'end'; endPass = pass; if (pass) { save.day = Math.min(15, save.day + 1); PP.sfx('win'); } else PP.sfx('lose'); save.best = Math.max(save.best, earned); persist(); }
let endPass = false;
function persist() { save.coins = coins; PP.save('stack-kitchen', save); }
coins = save.coins;
function draw() {
  /* wall + counter */
  g.fillStyle = '#f0d8b0'; g.fillRect(0, 0, W, 92); g.fillStyle = '#e8c898'; for (let x = 0; x < W; x += 16) for (let y = 0; y < 92; y += 16) if ((x + y) % 32 === 0) g.fillRect(x, y, 16, 16);
  g.fillStyle = '#ff5a6a'; g.fillRect(0, 0, W, 4); g.fillStyle = '#fff'; for (let x = 0; x < W; x += 16) g.fillRect(x, 0, 8, 4);
  if (state === 'title') { g.fillStyle = '#7a4a3a'; g.fillRect(0, 92, W, 108); PP.text('STACK KITCHEN', W / 2, 20, { a: 'c', s: 3, c: '#ff5a6a', sh: '#1e1e2e' }); drawStack(['bb', 'pt', 'ch', 'le', 'to', 'pt', 'tb'], 160, 100, 44);
    person(70, 56, { skin: SKIN[0], hair: HAIR[1], shirt: SHIRT[0] }, 1); person(250, 56, { skin: SKIN[2], hair: HAIR[0], shirt: SHIRT[4], hat: 1 }, 1);
    PP.text('DAY ' + save.day + ' OF 15   COINS $' + save.coins, W / 2, 112, { a: 'c', c: '#fff' }); PP.button('OPEN DINER', 110, 130, 100, 20); PP.text('STACK EACH BURGER IN THE RIGHT ORDER!', W / 2, 162, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'shop') { g.fillStyle = '#7a4a3a'; g.fillRect(0, 0, W, H); PP.text('KITCHEN UPGRADES', W / 2, 14, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('COINS $' + coins + '   NEXT: DAY ' + save.day, W / 2, 38, { a: 'c', c: '#fff' });
    upList().forEach((u, i) => { const y = 60 + i * 26, lv = save.up[u.k]; PP.box(40, y, 236, 22, '#5a3a2a', '#1e1e2e'); PP.text(u.name, 48, y + 4, { c: '#fff' }); PP.text(u.d, 48, y + 13, { c: '#ffffffaa' }); for (let j = 0; j < u.max; j++) PP.rect(150 + j * 8, y + 5, 6, 6, j < lv ? '#ffd23f' : '#3a2a1a');
      PP.button(lv >= u.max ? 'MAX' : '$' + u.cost(), 200, y + 1, 70, 20, { disabled: lv >= u.max || coins < u.cost() }); });
    PP.button('START DAY', 120, 170, 80, 18); return; }
  /* customers */
  seats.forEach((s, i) => { const x = SEATX[i]; if (!s) return; let px = x, alpha = 1; if (s.walk > 0) px = x + s.walk * 60 * (i < 2 ? -1 : 1); if (s.leave) { px = x + s.leave * 40 * (i < 2 ? -1 : 1); }
    const mood = s.happy ? 1 : s.pat / s.max; person(px, 62, s.p, mood);
    if (!s.leave && s.walk <= 0) { PP.box(x - 32, 6, 64, 50, '#fff', '#1e1e2e'); drawStack(s.o.st, x - (s.o.drink ? 7 : 0), 51, s.o.drink ? 40 : 46); if (s.o.drink) drawDrink(x + 22, 51, DRINKS[s.o.drink]);
      PP.rect(x - 28, 52, 56, 3, '#1e1e2e'); PP.rect(x - 28, 52, 56 * mood, 3, mood > .5 ? '#5ad06a' : mood > .25 ? '#ffc22b' : '#ff5a5a'); } });
  g.fillStyle = '#c87a4a'; g.fillRect(0, 82, W, 12); g.fillStyle = '#e0985a'; g.fillRect(0, 82, W, 3); g.fillStyle = '#1e1e2e'; g.fillRect(0, 94, W, 1);
  /* kitchen */
  g.fillStyle = '#8a9aa8'; g.fillRect(0, 95, W, 105); g.fillStyle = '#9aaab8'; for (let x = 0; x < W; x += 20) g.fillRect(x, 95, 1, 105);
  /* grill */
  PP.box(4, 98, 70, 54, '#3a3a4a', '#1e1e2e'); PP.text('GRILL', 39, 140, { a: 'c', c: '#ffd23f' }); const ct = cookTime();
  grill.forEach((p, i) => { const gx = 8 + i * 22, gy = 104; g.fillStyle = '#1e1e2e'; g.fillRect(gx, gy, 20, 20); g.fillStyle = '#5a5a6a'; for (let k = 0; k < 4; k++) g.fillRect(gx + 1, gy + 3 + k * 5, 18, 1);
    if (p) { const k = p.t / ct; const col = k < 1 ? '#d07a7a' : k < 2.2 ? '#7a4020' : '#2a1a1a'; g.fillStyle = '#1e1e2e'; g.fillRect(gx + 2, gy + 6, 16, 9); g.fillStyle = col; g.fillRect(gx + 3, gy + 7, 14, 7); if (k >= 1 && k < 2.2) { g.fillStyle = '#ffffff99'; g.fillRect(gx + 5 + Math.sin(PP.time * 6) * 2, gy + 1, 1, 3); g.fillRect(gx + 13, gy + 1 + Math.sin(PP.time * 5), 1, 3); }
      PP.rect(gx, gy + 22, 20, 3, '#1e1e2e'); PP.rect(gx, gy + 22, 20 * Math.min(1, k), 3, k < 1 ? '#ffc22b' : k < 2.2 ? '#5ad06a' : '#ff5a5a'); if (k > 1.7 && k < 2.2 && Math.sin(PP.time * 16) > 0) PP.text('!', gx + 10, gy - 8, { a: 'c', c: '#ff5a5a' }); }
    else PP.text('+', gx + 10, gy + 7, { a: 'c', c: '#ffffff66' }); });
  /* plates */
  plates.forEach((pl, i) => { const [x, y, w, h] = plateRect(i), on = i === activeP; PP.box(x, y, w, h, on ? '#fff6e0' : '#d8d0c0', on ? '#ffd23f' : '#1e1e2e'); g.fillStyle = '#fff'; g.fillRect(x + 6, y + h - 8, w - 12, 3); g.fillStyle = '#c8c0b0'; g.fillRect(x + 6, y + h - 5, w - 12, 1);
    drawStack(pl.st, x + w / 2 - (pl.drink ? 6 : 0), y + h - 8, pl.drink ? 32 : 38); if (pl.drink) drawDrink(x + w - 8, y + h - 6, DRINKS[pl.drink]); if (on) PP.text('V', x + w / 2, y - 7, { a: 'c', c: '#ffd23f' }); });
  /* drinks */
  if (drinkOn) Object.keys(DRINKS).forEach((k, i) => { const on = plates[activeP].drink === k; PP.box(270, 104 + i * 18, 46, 16, on ? '#ffd23f' : '#5a5a6a', '#1e1e2e'); drawDrink(280, 118 + i * 18, DRINKS[k]); PP.text(k.toUpperCase(), 288, 109 + i * 18, { c: on ? '#1e1e2e' : '#fff' }); });
  /* bins */
  BINS.forEach(([k, x]) => { const lock = k === 'on' && day < 6; PP.box(x, 158, 40, 38, lock ? '#5a5a6a' : '#b0bcc8', '#1e1e2e'); if (!lock) { for (let j = 0; j < 3; j++) layer(k, x + 20, 182 - j * (ING[k].h + 1), 32); } PP.text(lock ? 'DAY 6' : ING[k].name, x + 20, 186, { a: 'c', c: lock ? '#ffffff88' : '#1e1e2e' }); });
  PP.button('TRASH', 270, 158, 46, 18, { fill: '#ff8f8f' });
  PP.text('$' + earned + '/' + target, 293, 180, { a: 'c', c: earned >= target ? '#9fffb0' : '#fff', sh: '#1e1e2e' }); PP.text(dayT > 0 ? PP.fmtTime(dayT) : 'CLOSING', 293, 189, { a: 'c', c: '#fff', sh: '#1e1e2e' });
  PP.text('DAY ' + day, 4, 86, { c: '#1e1e2e' }); if (combo > 1) PP.text('COMBO x' + combo, W - 4, 86, { a: 'r', c: '#1e1e2e' });
  PP.drawParts();
  if (state === 'end') { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H); PP.box(70, 40, 180, 132, '#7a4a3a', '#ffd23f'); PP.text(endPass ? 'DAY COMPLETE!' : 'TARGET MISSED', W / 2, 50, { a: 'c', s: 2, c: endPass ? '#ffd23f' : '#ff8f8f' });
    PP.text('EARNED $' + earned + ' / $' + target, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('SERVED ' + served + '   MISSED ' + missed, W / 2, 94, { a: 'c', c: '#fff' }); PP.text(endPass ? (day >= 15 ? 'YOU RUN THE BEST DINER IN TOWN!' : 'NEXT UP: DAY ' + save.day) : 'TRY DAY ' + day + ' AGAIN', W / 2, 112, { a: 'c', c: '#ffd23f' }); PP.text('COINS $' + coins, W / 2, 128, { a: 'c', c: '#fff' }); PP.button('UPGRADES', 120, 150, 80, 18); }
}
PP.loop(update, draw);

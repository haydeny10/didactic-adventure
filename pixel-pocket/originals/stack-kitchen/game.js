/* Stack Kitchen - an original Pixel Pocket cooking rush game */
const W = 320, H = 200;
const g = ART.start(W, H, '#7a4a3a'), K = '#1a1a2a';
const { R: Q, el, oe, tri, line, art } = EDU;
/* a still picture painted at full detail (3 painted pixels to a unit) */
const still = (key, f) => g.drawImage(art(key, W * 3, H * 3, f), 0, 0, W, H);


const ING = {
  bb: { name: 'BUN', h: 6 }, tb: { name: 'TOP', h: 9 }, pt: { name: 'PATTY', h: 5 }, ch: { name: 'CHEESE', h: 3 },
  le: { name: 'LEAF', h: 4 }, to: { name: 'TOMATO', h: 4 }, on: { name: 'ONION', h: 3 },
};
/* each layer is painted 156 wide with its bottom 9 px from the edge, then squeezed to the width needed */
const layA = k => art('ly' + k, 156, 48, c => { const B = 39, W9 = 156; if (k === 'bb') { Q(c, 6, B - 18, 144, 14, K); el(c, 78, B - 7, 70, 7, K); Q(c, 9, B - 15, 138, 9, '#f0a850'); el(c, 78, B - 7, 66, 4, '#c8782e'); Q(c, 9, B - 15, 138, 4, '#ffe0a8'); }
  else if (k === 'tb') { el(c, 78, B - 8, 73, 21, K); Q(c, 5, B - 11, 146, 11, K); el(c, 78, B - 9, 69, 17, '#f0a040'); Q(c, 8, B - 10, 140, 7, '#d8822e'); el(c, 78, B - 13, 62, 12, '#ffbc5a'); el(c, 56, B - 19, 26, 4, '#ffe8b8'); for (const [x, y] of [[40, 15], [62, 11], [84, 14], [106, 11], [122, 16], [74, 20], [98, 20]]) { Q(c, x, B - 27 + y - 6, 6, 3, '#fff8dc'); } }
  else if (k === 'pt') { Q(c, 4, B - 15, 148, 15, K); el(c, 6, B - 7, 5, 7, K); el(c, 150, B - 7, 5, 7, K); Q(c, 7, B - 12, 142, 9, '#8a4628'); Q(c, 7, B - 12, 142, 3, '#c8784a'); for (let x = 16; x < 144; x += 19) { Q(c, x, B - 8, 7, 3, '#5a2a1a'); Q(c, x + 9, B - 6, 4, 2, '#b86a40'); } }
  else if (k === 'ch') { Q(c, 0, B - 9, 156, 9, K); tri(c, [[14, B - 2], [52, B - 2], [33, B + 9]], K); tri(c, [[98, B - 2], [128, B - 2], [113, B + 8]], K); Q(c, 3, B - 7, 150, 5, '#ffc92a'); tri(c, [[18, B - 3], [48, B - 3], [33, B + 6]], '#ffc92a'); tri(c, [[102, B - 3], [124, B - 3], [113, B + 5]], '#ffc92a'); Q(c, 3, B - 7, 150, 2, '#fff4a0'); }
  else if (k === 'le') { for (let x = 6; x < 154; x += 13) el(c, x, B - 6, 9, 7, K); for (let x = 6; x < 154; x += 13) { el(c, x, B - 6, 7, 5, x % 26 > 12 ? '#4ac04a' : '#6ae05a'); el(c, x - 1, B - 8, 3, 1, '#c8ff9a'); } Q(c, 3, B - 5, 150, 3, '#3a9a3a'); }
  else if (k === 'to') { for (const x of [4, 79]) { Q(c, x, B - 12, 73, 12, K); Q(c, x + 3, B - 9, 67, 6, '#ff5a4a'); Q(c, x + 3, B - 9, 67, 2, '#ffb0a0'); for (let q = x + 12; q < x + 64; q += 14) Q(c, q, B - 6, 6, 3, '#ffd0a0'); } }
  else { Q(c, 4, B - 9, 148, 9, K); Q(c, 7, B - 7, 142, 5, '#f0c8ff'); Q(c, 7, B - 7, 142, 2, '#ffffff'); for (let x = 14; x < 146; x += 16) Q(c, x, B - 5, 9, 2, '#b86ad8'); } });
function layer(k, x, y, w) { g.drawImage(layA(k), x - w / 2 - .6, y - 13, w + 1.2, 16); return ING[k].h; }
function drawStack(st, x, y, w) { let yy = y; if (st.length) ART.shade(x, y + .6, w / 2, 1.8, .22); for (const k of st) yy -= layer(k, x, yy, w); return yy; }
const drkA = q => art('dk' + q, 42, 66, c => { line(c, 24, 26, 32, 3, K, 8); line(c, 24, 26, 32, 4, '#ff5a7a', 4); tri(c, [[4, 16], [38, 16], [33, 64], [9, 64]], K); tri(c, [[8, 20], [34, 20], [30, 60], [12, 60]], '#e0f4ff'); tri(c, [[9, 28], [33, 28], [30, 60], [12, 60]], q); Q(c, 9, 28, 24, 3, ART.mix(q, '#ffffff', .5)); Q(c, 14, 33, 7, 7, 'rgba(255,255,255,.65)'); Q(c, 23, 40, 6, 6, 'rgba(255,255,255,.5)'); Q(c, 12, 22, 4, 34, 'rgba(255,255,255,.5)'); Q(c, 2, 13, 38, 7, K); Q(c, 4, 15, 34, 3, '#ffffff'); });
function drawDrink(x, y, c) { g.drawImage(drkA(c), x - 6, y - 18, 12, 18.8); }
const DRINKS = { cola: '#6a3a2a', lemon: '#f0e060', berry: '#d04a8a' };
/* customers */
const SKIN = ['#f4c8a0', '#d8a070', '#a86a40', '#7a4a2a'], HAIR = ['#3a2a1a', '#e0c060', '#c04a2a', '#2a2a3a', '#8a8aa0'], SHIRT = ['#4a9ae0', '#5ad06a', '#ff9a3a', '#b06ae0', '#ff5a8a', '#2ac0b0'];
function person(x, y, p, mood) { const L = p.L || (p.L = { c: p.shirt, s: p.skin, h: p.hair, p: '#4a4a7a', t: p.hat ? 'cap' : ['short', 'curly'][(p.shirt.charCodeAt(1) + p.hair.charCodeAt(2)) % 2], hc: '#ff5a6a' }), sad = mood <= .25; ART.kid(L, mood > .75 && Math.sin(PP.time * 3 + x) > .6 ? 2 : 0, x + (sad ? Math.sin(PP.time * 30) * .5 : 0), y + 27, 1.22); if (sad) { const b = Math.sin(PP.time * 6); ART.puff(x + 13, y - 6 + b, 5, K); ART.puff(x + 13, y - 6 + b, 4, '#ff6a5a'); PP.text('!', x + 13.4, y - 9.4 + b, { a: 'c', c: '#ffffff' }); } }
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
  ART.pace(); const kit = state !== 'title' && state !== 'shop';
  still('sk' + (kit ? 1 : 0), c => { ART.sky(c, 0, 0, 960, 276, '#ffe8c0', '#ffd09a', 8); for (let y = 12; y < 276; y += 48) for (let x = 0; x < 960; x += 48) if ((x / 48 + (y - 12) / 48) % 2 === 0) Q(c, x, y, 48, 48, 'rgba(255,140,100,.2)'); Q(c, 0, 0, 960, 22, K); for (let x = 0, k = 0; x < 960; x += 48, k++) { el(c, x + 24, 24, 25, 18, K); el(c, x + 24, 22, 22, 15, k % 2 ? '#ffffff' : '#ff5a6a'); Q(c, x, 0, 48, 22, k % 2 ? '#ffffff' : '#ff5a6a'); Q(c, x, 0, 48, 5, 'rgba(255,255,255,.5)'); }
    for (const [x, q] of [[230, '#8ad8ff'], [640, '#ffb0a0']]) { Q(c, x, 84, 90, 66, K); Q(c, x + 5, 89, 80, 56, q); el(c, x + 28, 128, 16, 8, '#ffffff'); el(c, x + 58, 106, 14, 7, '#ffffff'); }
    Q(c, 0, 240, 960, 48, K); Q(c, 0, 244, 960, 38, '#e8985a'); Q(c, 0, 244, 960, 9, '#ffd8a0'); Q(c, 0, 272, 960, 10, '#a8562e'); for (let x = 30; x < 960; x += 120) Q(c, x, 258, 60, 3, '#c87a40');
    if (kit) { ART.sky(c, 0, 288, 960, 312, '#c8d4f0', '#8a98c8', 6); for (let x = 0; x < 960; x += 60) { Q(c, x, 288, 2, 312, '#7a88b8'); Q(c, x + 2, 288, 2, 312, '#e8f0ff'); } for (let y = 350; y < 600; y += 62) { Q(c, 0, y, 960, 2, '#7a88b8'); Q(c, 0, y + 2, 960, 2, '#e8f0ff'); } } else { ART.sky(c, 0, 288, 960, 312, '#a85a40', '#7a3a3a', 6); for (let x = 0; x < 960; x += 80) Q(c, x, 288, 3, 312, '#6a2e2e'); } });
  if (state === 'title') { ART.title(['STACK KITCHEN'], 18, ['#ff7a80'], PP.time, 3); g.fillStyle = K; g.beginPath(); g.ellipse(160, 89, 34, 5.4, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(160, 88, 32.6, 4, 0, 0, 7); g.fill(); drawStack(['bb', 'pt', 'ch', 'le', 'to', 'pt', 'tb'], 160, 88, 52);
    person(66, 54, { skin: SKIN[0], hair: HAIR[1], shirt: SHIRT[0] }, 1); person(254, 54, { skin: SKIN[2], hair: HAIR[0], shirt: SHIRT[4], hat: 1 }, 1);
    PP.text('DAY ' + save.day + ' OF 15   COINS $' + save.coins, W / 2, 112, { a: 'c', c: '#fff' }); PP.button('OPEN DINER', 110, 130, 100, 20); PP.text('STACK EACH BURGER IN THE RIGHT ORDER!', W / 2, 162, { a: 'c', c: '#ffd23f' }); return; }
  if (state === 'shop') { PP.text('KITCHEN UPGRADES', W / 2, 14, { a: 'c', s: 2, c: '#ffd23f', sh: '#1e1e2e' }); PP.text('COINS $' + coins + '   NEXT: DAY ' + save.day, W / 2, 38, { a: 'c', c: '#fff', sh: K });
    upList().forEach((u, i) => { const y = 60 + i * 26, lv = save.up[u.k]; PP.box(40, y, 236, 22, '#24285c', K, '#7a8ad8'); PP.text(u.name, 48, y + 4, { c: '#fff' }); PP.text(u.d, 48, y + 13, { c: '#c8d0ff' }); for (let j = 0; j < u.max; j++) ART.star(152 + j * 11, y + 7, j < lv, .42);
      PP.button(lv >= u.max ? 'MAX' : '$' + u.cost(), 200, y + 1, 70, 20, { disabled: lv >= u.max || coins < u.cost() }); });
    PP.button('START DAY', 120, 170, 80, 18); return; }
  /* customers */
  seats.forEach((s, i) => { const x = SEATX[i]; if (!s) return; let px = x, alpha = 1; if (s.walk > 0) px = x + s.walk * 60 * (i < 2 ? -1 : 1); if (s.leave) { px = x + s.leave * 40 * (i < 2 ? -1 : 1); }
    const mood = s.happy ? 1 : s.pat / s.max; person(px, 62, s.p, mood);
    if (!s.leave && s.walk <= 0) { tri(g, [[x - 5, 58], [x + 5, 58], [x, 65]], K); ART.panel(x - 32, 7, 64, 51, '#ffffff'); PP.rect(x - 26, 50.6, 52, 1.2, '#d8dcf0'); drawStack(s.o.st, x - (s.o.drink ? 7 : 0), 51, s.o.drink ? 40 : 46); if (s.o.drink) drawDrink(x + 22, 51, DRINKS[s.o.drink]);
      ART.bar(x - 29, 52, 58, 5, mood, mood > .5 ? '#5ad06a' : mood > .25 ? '#ffc22b' : '#ff5a5a'); } });
  g.drawImage(art('ctr', 960, 48, c => { Q(c, 0, 0, 960, 48, K); Q(c, 0, 4, 960, 38, '#e8985a'); Q(c, 0, 4, 960, 9, '#ffd8a0'); Q(c, 0, 32, 960, 10, '#a8562e'); for (let x = 30; x < 960; x += 120) Q(c, x, 19, 60, 3, '#c87a40'); }), 0, 80, W, 16);
  /* grill */
  ART.panel(4, 98, 70, 54, '#4a4e80'); PP.text('GRILL', 39, 141, { a: 'c', c: '#ffd23f' }); const ct = cookTime();
  grill.forEach((p, i) => { const gx = 8 + i * 22, gy = 104; PP.rect(gx, gy, 20, 20, K); PP.rect(gx + 1, gy + 1, 18, 18, '#e85a2a'); ART.glow(gx + 10, gy + 10, 12, '#ffb04a', .6 + Math.sin(PP.time * 5 + i) * .15); for (let k = 0; k < 5; k++) { PP.rect(gx + 1, gy + 1.4 + k * 4, 18, 2, K); PP.rect(gx + 1, gy + 1.4 + k * 4, 18, .7, '#8a94c4'); }
    if (p) { const k = p.t / ct; const col = k < 1 ? '#f08a8a' : k < 2.2 ? '#a05a30' : '#3a2a30'; { const jy = gy + 10 + (k >= 1 && k < 2.2 ? Math.sin(PP.time * 22 + i) * .4 : 0); g.fillStyle = K; g.beginPath(); g.ellipse(gx + 10, jy + .8, 9, 7, 0, 0, 7); g.fill(); g.fillStyle = ART.mix(col, '#201020', .35); g.beginPath(); g.ellipse(gx + 10, jy + .8, 8, 6, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(gx + 10, jy - .4, 7.8, 5.6, 0, 0, 7); g.fill(); for (let q = -1; q < 2; q++) line(g, gx + 5 + q * 1.4, jy - .4 + q * 3, gx + 14 + q * 1.4, jy - 1.6 + q * 3, ART.mix(col, '#201020', .5), 1.1); PP.rect(gx + 6, jy - 4.4, 5, 1.1, ART.mix(col, '#ffffff', .5)); } if (k >= 1) for (let q = 0; q < 3; q++) { const u = (PP.time * .8 + q / 3 + i * .2) % 1; ART.puff(gx + 5 + q * 5 + Math.sin(u * 6 + q) * 1.4, gy + 4 - u * 11, 1.4 + u * 2.4, k < 2.2 ? 'rgba(255,255,255,' + (.6 - u * .6) + ')' : 'rgba(60,50,80,' + (.75 - u * .75) + ')'); }
      ART.bar(gx, gy + 21.6, 20, 5, Math.min(1, k), k < 1 ? '#ffc22b' : k < 2.2 ? '#5ad06a' : '#ff5a5a'); if (k > 1.7 && k < 2.2 && Math.sin(PP.time * 16) > 0) PP.text('!', gx + 10, gy - 8, { a: 'c', c: '#ff5a5a' }); }
    else PP.text('+', gx + 10, gy + 7, { a: 'c', c: '#ffffff66' }); });
  /* plates */
  plates.forEach((pl, i) => { const [x, y, w, h] = plateRect(i), on = i === activeP; if (on) PP.rect(x - 2, y - 2, w + 4, h + 4, K); PP.box(x, y, w, h, on ? '#fff4d0' : '#d0d8f0', on ? '#ffb02a' : K, 'rgba(255,255,255,.7)'); for (const [o, q] of [[1, K], [0, '#ffffff']]) { g.fillStyle = q; g.beginPath(); g.ellipse(x + w / 2, y + h - 6, w / 2 - 5 + o, 3.4 + o, 0, 0, 7); g.fill(); } g.fillStyle = '#d0d8ec'; g.beginPath(); g.ellipse(x + w / 2, y + h - 6, w / 2 - 11, 1.8, 0, 0, 7); g.fill();
    drawStack(pl.st, x + w / 2 - (pl.drink ? 6 : 0), y + h - 8, pl.drink ? 32 : 38); if (pl.drink) drawDrink(x + w - 8, y + h - 6, DRINKS[pl.drink]); if (on) { const b = Math.sin(PP.time * 6), X = x + w / 2; g.fillStyle = K; g.beginPath(); g.moveTo(X - 6, y - 9 + b); g.lineTo(X + 6, y - 9 + b); g.lineTo(X, y - 1 + b); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(X - 4, y - 8 + b); g.lineTo(X + 4, y - 8 + b); g.lineTo(X, y - 2.8 + b); g.fill(); } });
  /* drinks */
  if (drinkOn) Object.keys(DRINKS).forEach((k, i) => { const on = plates[activeP].drink === k; PP.box(270, 104 + i * 18, 46, 16, on ? '#ffd23f' : '#5a66c0', K, 'rgba(255,255,255,.4)'); g.save(); g.translate(279, 119 + i * 18); g.scale(.78, .78); drawDrink(0, 0, DRINKS[k]); g.restore(); PP.text(k.toUpperCase(), 286, 109 + i * 18, { c: on ? K : '#fff' }); });
  /* bins */
  BINS.forEach(([k, x]) => { const lock = k === 'on' && day < 6; PP.box(x, 158, 40, 38, lock ? '#6a7298' : '#fff4dc', K, 'rgba(255,255,255,.8)'); PP.rect(x + 1, 184, 38, 11, lock ? '#5a6288' : '#ffd88a'); if (!lock) { for (let j = 0; j < (k === 'tb' ? 2 : 3); j++) layer(k, x + 20, 182 - j * (ING[k].h - .5), 34); } PP.text(lock ? 'DAY 6' : ING[k].name, x + 20, 186, { a: 'c', c: lock ? '#ffffff88' : '#1e1e2e' }); });
  PP.button('TRASH', 270, 158, 46, 18, { fill: '#ff8f8f' });
  PP.text('$' + earned + '/' + target, 293, 180, { a: 'c', c: earned >= target ? '#9fffb0' : '#fff', sh: '#1e1e2e' }); PP.text(dayT > 0 ? PP.fmtTime(dayT) : 'CLOSING', 293, 189, { a: 'c', c: '#fff', sh: '#1e1e2e' });
  PP.text('DAY ' + day, 4, 86.6, { c: K }); if (combo > 1) PP.text('COMBO x' + combo, W - 4, 86, { a: 'r', c: '#1e1e2e' });
  PP.drawParts();
  if (state === 'end') { PP.rect(0, 0, W, H, 'rgba(22,24,72,.6)'); ART.panel(60, 42, 200, 132, '#24285c'); PP.rect(61, 43, 198, 20, endPass ? '#8ae06a' : '#ffb0a0'); PP.text(endPass ? 'DAY COMPLETE!' : 'TARGET MISSED', W / 2, 46, { a: 'c', s: 2, c: K });
    PP.text('EARNED $' + earned + ' / $' + target, W / 2, 80, { a: 'c', c: '#fff' }); PP.text('SERVED ' + served + '   MISSED ' + missed, W / 2, 94, { a: 'c', c: '#fff' }); PP.text(endPass ? (day >= 15 ? 'YOU RUN THE BEST DINER IN TOWN!' : 'NEXT UP: DAY ' + save.day) : 'TRY DAY ' + day + ' AGAIN', W / 2, 112, { a: 'c', c: '#ffd23f' }); PP.text('COINS $' + coins, W / 2, 128, { a: 'c', c: '#fff' }); PP.button('UPGRADES', 120, 150, 80, 18); }
}
PP.loop(update, draw);

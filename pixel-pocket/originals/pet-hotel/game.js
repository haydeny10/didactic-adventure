/* Pet Hotel - an original Pixel Pocket management game */
const W = 320, H = 200;
PP.screen(W, H, '#f0c8a0');
const g = PP.x;
const SP = (rows, pal) => PP.sprite(rows, pal, 1);
const K = '#1e1e2e';
const PETS = {
  dog: { name: 'PUPPY', pay: 14, img: SP(['kk......kk..', 'kbk....kbk..', 'kbbkkkkbbk..', '.kbwbbwbbk..', '.kbkbbkbbk..', '.kbbppbbbk..', '..kbbbbbk.kk', '.kbbbbbbbkbk', '.kbkbbkbbkk.', '.kk.kk.kk...'], { k: K, b: '#d0a060', w: '#fff', p: '#ff8a9a' }) },
  cat: { name: 'KITTEN', pay: 14, img: SP(['k......k....', 'kgk..kgk....', 'kggkkggk....', 'kgwggwgk....', 'kgkggkgk..k.', 'kggppggk.kgk', '.kggggk..kgk', '.kggggggggk.', '.kgkgkkgkk..', '.kk.k..kk...'], { k: K, g: '#8a8a9a', w: '#9fffb0', p: '#ff8a9a' }) },
  bunny: { name: 'BUNNY', pay: 12, img: SP(['.kk.kk......', '.kpkkpk.....', '.kwkkwk.....', '.kwwwwk.....', 'kwkwwkwk....', 'kwwppwwk....', '.kwwwwwkkk..', '.kwwwwwwwk..', '.kwwwwwwk...', '..kk..kk....'], { k: K, w: '#f8f4f0', p: '#ffb0c0' }) },
  hamster: { name: 'HAMMY', pay: 10, img: SP(['............', '..k....k....', '.kok..kok...', '.kooookok...', 'kowkoowkok..', 'koooppoook..', 'kowwwwwwok..', '.kowwwwok...', '..kkkkkk....', '............'], { k: K, o: '#ffb060', w: '#fff4e0', p: '#ff8a9a' }) },
  parrot: { name: 'PARROT', pay: 18, img: SP(['...kkkk.....', '..krrrrk....', '.krwkrrk....', '.krkkrrkyk..', '..krrrrkyk..', '..kbbrrkk...', '.kbbbbrrk...', '.kbbbbrrk...', '..kkbbrk....', '....kyyk....'], { k: K, r: '#ff5a5a', w: '#fff', y: '#ffd23f', b: '#3a8ad0' }) },
  turtle: { name: 'TURTLE', pay: 16, img: SP(['............', '....kkkk....', '...kssssk...', '..kshsshsk..', '.kssssssskkk', '.kshsshsskgk', 'kkkkkkkkkkgk', 'kgk.kg.kgkk.', '.k...k..k...', '............'], { k: K, s: '#5a9a4a', h: '#8ac86a', g: '#9ad07a' }) },
};
const NEEDS = [{ k: 'food', name: 'FOOD', col: '#ff9a3a' }, { k: 'fun', name: 'PLAY', col: '#3ac8e0' }, { k: 'clean', name: 'BATH', col: '#b06ae0' }];
const UPS = [{ k: 'room', name: 'NEW ROOM', d: 'ROOM FOR ONE MORE GUEST', max: 3, cost: l => 80 + l * 90 }, { k: 'feeder', name: 'AUTO FEEDER', d: 'PETS GET HUNGRY SLOWER', max: 2, cost: l => 70 + l * 80 }, { k: 'toys', name: 'TOY BOX', d: 'PETS GET BORED SLOWER', max: 2, cost: l => 70 + l * 80 }, { k: 'spa', name: 'PET SPA', d: 'PETS GET MESSY SLOWER', max: 2, cost: l => 70 + l * 80 }];
let save = PP.load('pet-hotel', { coins: 30, day: 1, rating: 1, up: { room: 0, feeder: 0, toys: 0, spa: 0 }, served: 0 });
let state = 'title', rooms, queue, tool = null, sel = null, dayT, spawnT, earned, happyN, sadN, msg = '', msgT = 0;
const RX = 8, RY = 22, RW = 78, RH = 58;
function roomsOpen() { return 3 + save.up.room; }
function startDay() { rooms = []; for (let i = 0; i < 6; i++) rooms.push(null); queue = []; dayT = 100; spawnT = 1; earned = 0; happyN = 0; sadN = 0; tool = null; sel = null; state = 'play'; PP.sfx('click'); }
function spawnGuest() { if (queue.length >= 3) return; const kinds = Object.keys(PETS).slice(0, Math.min(6, 2 + save.day)); const k = PP.pick(kinds); queue.push({ k, wait: 22, stay: PP.ri(20, 34), needs: { food: PP.rnd(.5, .9), fun: PP.rnd(.5, .9), clean: PP.rnd(.6, 1) }, x: 40, dir: 1, bob: PP.rnd(0, 6), name: PP.pick(['MILO', 'LUNA', 'BEAN', 'PIP', 'COCO', 'ZIGGY', 'MOCHI', 'NOODLE', 'PEANUT', 'WAFFLE', 'SUNNY']) }); PP.sfx('tick'); }
function decayRate(k) { const u = k === 'food' ? save.up.feeder : k === 'fun' ? save.up.toys : save.up.spa; return (.022 + save.day * .0015) * (1 - u * .25); }
function happiness(p) { return (p.needs.food + p.needs.fun + p.needs.clean) / 3; }
function roomRect(i) { return [RX + (i % 3) * (RW + 2), RY + Math.floor(i / 3) * (RH + 2), RW, RH]; }
function checkout(i, angry) { const p = rooms[i]; rooms[i] = null; const [x, y] = roomRect(i); if (angry) { sadN++; PP.floatText('LEFT UPSET!', x + RW / 2, y + 10, '#ff5a5a'); PP.sfx('lose'); return; }
  const h = happiness(p), pay = Math.round(PETS[p.k].pay * (0.6 + h) * (1 + save.rating * .15)); save.coins += pay; earned += pay; if (h > .6) happyN++; PP.floatText('+$' + pay + (h > .75 ? ' <3' : ''), x + RW / 2, y + 12, '#ffd23f'); PP.sfx('coin'); PP.burst(x + RW / 2, y + RH / 2, 10, ['#ffd23f', '#ff8a9a', '#fff'], 50, .6, 20); }
function useTool(i) { const p = rooms[i]; if (!p || !tool) return; const k = tool; p.needs[k] = Math.min(1, p.needs[k] + .55); p.act = { k, t: .8 }; const [x, y] = roomRect(i); PP.sfx(k === 'food' ? 'pop' : k === 'fun' ? 'jump' : 'power'); PP.burst(x + p.x, y + 40, 8, k === 'food' ? ['#ff9a3a', '#ffd23f'] : k === 'fun' ? ['#3ac8e0', '#fff'] : ['#e0b8ff', '#fff', '#b0e8ff'], 40, .5, -20); }
const MUS_G = PP.genSong('pet-hotel', false);
function update(dt) { PP.playSong(MUS_G);
  if (msgT > 0) msgT -= dt;
  if (state === 'title') { if (PP.tapped(110, 150, 100, 20) || PP.hit('Space', 'Enter')) startDay(); return; }
  if (state === 'shop') { UPS.forEach((u, i) => { const y = 54 + i * 28, l = save.up[u.k]; if (PP.tapped(216, y + 2, 70, 20) && l < u.max && save.coins >= u.cost(l)) { save.coins -= u.cost(l); save.up[u.k]++; PP.sfx('power'); PP.save('pet-hotel', save); } }); if (PP.tapped(120, 172, 80, 18) || PP.hit('Enter')) startDay(); return; }
  if (state === 'end') { if (PP.tapped(120, 150, 80, 18) || PP.hit('Enter', 'Space')) state = 'shop'; return; }
  dayT -= dt; spawnT -= dt; if (spawnT <= 0 && dayT > 0) { spawnGuest(); spawnT = Math.max(4, 10 - save.rating * 1.1) * PP.rnd(.7, 1.2); }
  if (dayT <= 0 && rooms.every(r => !r) && true) { endDay(); return; }
  queue.forEach(q => { q.wait -= dt; q.bob += dt * 4; }); const gone = queue.filter(q => q.wait <= 0); if (gone.length) { sadN += gone.length; msg = 'A GUEST GOT TIRED OF WAITING'; msgT = 1.5; PP.sfx('lose'); } queue = queue.filter(q => q.wait > 0);
  if (dayT <= 0) { queue = []; }
  rooms.forEach((p, i) => { if (!p) return; p.bob += dt * 4; p.stay -= dt; if (p.act) { p.act.t -= dt; if (p.act.t <= 0) p.act = null; }
    for (const n of NEEDS) p.needs[n.k] = Math.max(0, p.needs[n.k] - decayRate(n.k) * dt); if (NEEDS.some(n => p.needs[n.k] <= 0)) p.zero += dt; else p.zero = 0;
    p.x += p.dir * 12 * dt; if (p.x < 14 || p.x > RW - 14) p.dir *= -1; if (Math.random() < dt * .3) p.dir *= -1; p.x = PP.clamp(p.x, 14, RW - 14);
    if (p.zero > 6) checkout(i, true); else if (p.stay <= 0) checkout(i, false); });
  /* input */
  NEEDS.forEach((n, i) => { if (PP.tapped(8 + i * 62, 172, 58, 24) || PP.hit('Digit' + (i + 1))) { tool = tool === n.k ? null : n.k; sel = null; PP.sfx('click'); } });
  queue.forEach((q, i) => { if (PP.tapped(250, 34 + i * 40, 66, 36)) { sel = sel === i ? null : i; tool = null; PP.sfx('click'); } });
  for (let i = 0; i < roomsOpen(); i++) { const [x, y, w, h] = roomRect(i); if (PP.tapped(x, y, w, h)) { if (sel !== null && !rooms[i] && queue[sel]) { const q = queue.splice(sel, 1)[0]; rooms[i] = { ...q, x: RW / 2, dir: 1, zero: 0 }; sel = null; PP.sfx('coin'); PP.floatText('WELCOME ' + q.name + '!', x + w / 2, y + 8, '#fff'); } else if (tool && rooms[i]) useTool(i); else if (rooms[i] && !tool) { const p = rooms[i]; const low = NEEDS.slice().sort((a, b) => p.needs[a.k] - p.needs[b.k])[0]; tool = low.k; useTool(i); tool = null; } } }
}
function endDay() { state = 'end'; const before = save.rating; if (happyN >= 4 + save.rating && sadN === 0) save.rating = Math.min(5, save.rating + 1); else if (sadN >= 3) save.rating = Math.max(1, save.rating - 1); ratingUp = save.rating - before; save.day++; save.served += happyN; PP.save('pet-hotel', save); PP.sfx(ratingUp > 0 ? 'win' : 'coin'); }
let ratingUp = 0;
function stars(x, y, n) { for (let i = 0; i < 5; i++) PP.text('*', x + i * 9, y, { c: i < n ? '#ffd23f' : '#c8a080', s: 1 }); }
function drawPet(p, x, y, sc = 2) { const im = PETS[p.k].img, b = Math.abs(Math.sin(p.bob)) * 2; g.save(); g.translate(Math.round(x), Math.round(y - b)); if (p.dir < 0) g.scale(-1, 1); g.drawImage(im, -im.width * sc / 2, -im.height * sc, im.width * sc, im.height * sc); g.restore();
  if (p.needs && p.needs.clean < .3) { g.fillStyle = '#7a5a3a'; g.fillRect(x - 6, y - 8, 2, 2); g.fillRect(x + 4, y - 14, 2, 2); g.fillStyle = '#5a7a3a'; g.fillRect(x - 2 + Math.sin(PP.time * 5) * 3, y - 24 - (PP.time * 10) % 6, 1, 1); } }
function draw() {
  g.fillStyle = '#f0c8a0'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8bc90'; for (let x = 0; x < W; x += 12) g.fillRect(x, 0, 6, H);
  if (state === 'title') { PP.text('PET HOTEL', W / 2, 20, { a: 'c', s: 3, c: '#ff5a8a', sh: K }); const ks = Object.keys(PETS); ks.forEach((k, i) => drawPet({ k, bob: PP.time * 4 + i, dir: 1 }, 50 + i * 44, 100)); PP.text('DAY ' + save.day + '   COINS $' + save.coins, W / 2, 112, { a: 'c', c: K }); stars(138, 124, save.rating); PP.button('OPEN HOTEL', 110, 150, 100, 20); return; }
  if (state === 'shop') { PP.text('HOTEL UPGRADES', W / 2, 12, { a: 'c', s: 2, c: '#ff5a8a', sh: K }); PP.text('COINS $' + save.coins + '   NEXT: DAY ' + save.day, W / 2, 36, { a: 'c', c: K });
    UPS.forEach((u, i) => { const y = 54 + i * 28, l = save.up[u.k]; PP.box(30, y, 260, 24, '#fff4e0', K); PP.text(u.name, 38, y + 4, { c: K }); PP.text(u.d, 38, y + 14, { c: '#8a6a4a' }); for (let j = 0; j < u.max; j++) PP.rect(150 + j * 8, y + 5, 6, 6, j < l ? '#ff5a8a' : '#d8c0a0'); PP.button(l >= u.max ? 'MAX' : '$' + u.cost(l), 216, y + 2, 70, 20, { disabled: l >= u.max || save.coins < u.cost(l) }); });
    PP.button('START DAY', 120, 172, 80, 18); return; }
  /* top bar */ g.fillStyle = '#c86a5a'; g.fillRect(0, 0, W, 18); PP.text('DAY ' + save.day, 6, 5, { c: '#fff' }); stars(54, 5, save.rating); PP.text('$' + save.coins, 140, 5, { c: '#ffd23f' }); PP.text(dayT > 0 ? PP.fmtTime(dayT) : 'CLOSING', 200, 5, { c: '#fff' }); PP.text('TODAY +$' + earned, W - 6, 5, { a: 'r', c: '#fff' });
  /* rooms */ for (let i = 0; i < 6; i++) { const [x, y, w, h] = roomRect(i), open = i < roomsOpen(), p = rooms[i];
    PP.box(x, y, w, h, open ? ['#fff0d8', '#e0f0ff', '#f0e0ff', '#e0ffe8', '#fff8d0', '#ffe0e8'][i] : '#c8a888', K); if (!open) { PP.text('LOCKED', x + w / 2, y + h / 2 - 3, { a: 'c', c: '#8a6a4a' }); continue; }
    g.fillStyle = '#00000014'; g.fillRect(x + 1, y + h - 14, w - 2, 13); g.fillStyle = '#c87a5a'; g.fillRect(x + 4, y + h - 10, 16, 6); g.fillStyle = '#ffb0c0'; g.fillRect(x + 5, y + h - 9, 14, 3); 
    if (sel !== null && !p && Math.sin(PP.time * 8) > 0) { g.strokeStyle = '#ff5a8a'; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); }
    if (p) { drawPet(p, x + p.x, y + h - 6); PP.text(p.name, x + 4, y + 3, { c: '#8a6a4a' }); const sb = Math.max(0, p.stay) / 34; PP.rect(x + 4, y + 11, 30 * sb, 2, '#9ad07a');
      if (p.act) { const k = p.act.k; if (k === 'food') { g.fillStyle = '#c86a3a'; g.fillRect(x + p.x - 5, y + h - 9, 10, 4); g.fillStyle = '#ff9a3a'; g.fillRect(x + p.x - 4, y + h - 10, 8, 2); } if (k === 'fun') { g.fillStyle = '#3ac8e0'; g.beginPath(); g.arc(x + p.x + Math.sin(p.act.t * 12) * 10, y + h - 12 - Math.abs(Math.sin(p.act.t * 10)) * 14, 3, 0, 7); g.fill(); } if (k === 'clean') { g.fillStyle = '#ffffffcc'; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + p.x - 8 + j * 4, y + h - 20 - Math.sin(PP.time * 6 + j) * 4, 2.5, 0, 7); g.fill(); } } }
      const low = NEEDS.filter(n => p.needs[n.k] < .35); if (low.length && !p.act) { const bx = x + PP.clamp(p.x, 18, w - 18) - 10 * low.length, by = y + 16; PP.box(bx - 2, by - 2, low.length * 20 + 4, 14, '#fff', K); low.forEach((n, j) => { PP.rect(bx + j * 20 + 2, by + 1, 16, 8, p.needs[n.k] < .12 && Math.sin(PP.time * 10) > 0 ? '#ff5a5a' : n.col); PP.text(n.name[0], bx + j * 20 + 10, by + 2, { a: 'c', c: '#fff' }); }); }
      NEEDS.forEach((n, j) => { PP.rect(x + w - 26, y + 3 + j * 4, 22, 3, '#00000022'); PP.rect(x + w - 26, y + 3 + j * 4, 22 * p.needs[n.k], 3, n.col); }); } }
  /* lobby */ PP.box(246, 22, 70, 146, '#fff4e0', K); PP.text('LOBBY', 281, 26, { a: 'c', c: '#c86a5a' });
  queue.forEach((q, i) => { const y = 34 + i * 40; PP.box(250, y, 66, 36, sel === i ? '#ffd8e4' : '#fff', sel === i ? '#ff5a8a' : '#c8a888'); drawPet({ ...q, dir: 1 }, 268, y + 30, 1.6); PP.text(q.name, 280, y + 6, { c: K }); PP.text(PETS[q.k].name, 280, y + 15, { c: '#8a6a4a' }); PP.rect(285, y + 27, 28 * q.wait / 22, 3, q.wait < 7 ? '#ff5a5a' : '#9ad07a'); });
  if (!queue.length) PP.text(dayT > 0 ? 'WAITING...' : 'CLOSED', 281, 90, { a: 'c', c: '#c8a888' });
  if (sel !== null) PP.text('TAP AN EMPTY ROOM', 128, 146, { a: 'c', c: '#c86a5a' }); else if (tool) PP.text('TAP A PET TO ' + (tool === 'food' ? 'FEED' : tool === 'fun' ? 'PLAY WITH' : 'BATHE'), 128, 146, { a: 'c', c: '#c86a5a' });
  /* tools */ NEEDS.forEach((n, i) => { const x = 8 + i * 62, on = tool === n.k; PP.box(x, 172, 58, 24, on ? n.col : '#fff4e0', K); PP.text(n.name, x + 29, 180, { a: 'c', c: on ? '#fff' : K, sh: on ? K : 0 }); }); PP.text('TAP A PET', 252, 176, { c: '#8a6a4a' }); PP.text('TO HELP IT', 252, 185, { c: '#8a6a4a' });
  if (msgT > 0) { const w = PP.tw(msg) + 10; PP.box(128 - w / 2, 150, w, 14, K, '#000'); PP.text(msg, 128, 154, { a: 'c', c: '#ff8f8f' }); }
  PP.drawParts();
  if (state === 'end') { g.fillStyle = '#00000088'; g.fillRect(0, 0, W, H); PP.box(70, 40, 180, 130, '#fff4e0', '#ff5a8a'); PP.text('DAY DONE!', W / 2, 50, { a: 'c', s: 2, c: '#ff5a8a' }); PP.text('EARNED $' + earned, W / 2, 76, { a: 'c', c: K }); PP.text('HAPPY GUESTS ' + happyN + '   UPSET ' + sadN, W / 2, 90, { a: 'c', c: K }); stars(138, 106, save.rating);
    PP.text(ratingUp > 0 ? 'YOUR RATING WENT UP!' : ratingUp < 0 ? 'YOUR RATING DROPPED' : 'KEEP EVERY PET HAPPY TO RANK UP', W / 2, 122, { a: 'c', c: ratingUp > 0 ? '#3a9a4a' : ratingUp < 0 ? '#c03a3a' : '#8a6a4a' }); PP.button('UPGRADES', 120, 150, 80, 18); }
}
PP.loop(update, draw);

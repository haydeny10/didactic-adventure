/* Dungeon Deck - an original Pixel Pocket game */
const W = 320, H = 200, CW = 56, CH = 76;
PP.screen(W, H, '#1a1424');
const g = PP.x, K = '#08060c';
let S = PP.load('dungeon-deck', { runs: 0, wins: 0, bestFloor: 0, best: 0 });
const save = () => PP.save('dungeon-deck', S);
const SP = (rows, pal) => PP.sprite(rows, pal, 3);
const ART = {
  slime: SP(['........', '...gg...', '..gggg..', '.gkggkg.', '.gggggg.', 'gglgglgg', 'gggggggg', '.gggggg.'], { g: '#5ad04a', k: '#1e1e2e', l: '#9af08a' }),
  bat: SP(['........', 'p......p', 'pp.pp.pp', 'pppppppp', '.prpprp.', '..pwwp..', '...pp...', '........'], { p: '#7a5aa8', r: '#ff4a4a', w: '#fff' }),
  rat: SP(['........', '........', '..bb....', '.brbbb..', 'bbbbbbb.', '.bbbbbbt', '..b.b..t', '........'], { b: '#9a8a7a', r: '#ff4a4a', t: '#d8a8a8' }),
  skel: SP(['..www...', '.wwwww..', '.wkwkw..', '..www...', '.w.w.w..', '..www...', '..w.w...', '.ww.ww..'], { w: '#e8e8d8', k: '#1e1e2e' }),
  gob: SP(['g......g', 'gg.gg.gg', '.gggggg.', '.gygygg.', '..gkkg..', '.bbbbbb.', '.b.bb.b.', '..b..b..'], { g: '#7ab83a', y: '#ffd23f', k: '#3a1a1a', b: '#8a5a3a' }),
  spider: SP(['k.k..k.k', '.k.kk.k.', '..kkkk..', 'kkkkkkkk', '..krrk..', '.k.kk.k.', 'k..kk..k', '........'], { k: '#3a2a4a', r: '#ff3a3a' }),
  ghost: SP(['..www...', '.wwwww..', 'wwkwkww.', 'wwwwwww.', 'ww.o.ww.', 'wwwwwww.', 'wwwwwww.', 'w.w.w.w.'], { w: '#d8e8ff', k: '#2a2a5a', o: '#2a2a5a' }),
  orc: SP(['........', '.gggggg.', 'gkggggkg', 'gggggggg', 'gwggggwg', '.gggggg.', 'aaaaaaaa', 'a.a..a.a'], { g: '#4a8a5a', k: '#ff3a3a', w: '#fff', a: '#6a6a7a' }),
  golem: SP(['.ssssss.', 'ssosssos', 'ssssssss', 'sss..sss', 'ssssssss', 'ss.ss.ss', 'ss.ss.ss', 'sss..sss'], { s: '#8a8a9a', o: '#4ae8ff' }),
  king: SP(['y.y.y.y.', 'yyyyyyy.', '.wwwww..', 'wkwwkww.', 'wwwwwww.', '.w.w.w..', 'rrrrrrr.', 'r.rrr.r.'], { y: '#ffd23f', w: '#e8e8d8', k: '#ff3a3a', r: '#8a2a8a' }),
  troll: SP(['.tttttt.', 'tkttttkt', 'tttttttt', 'twttttwt', 'tttttttt', '.tttttt.', 'tt.tt.tt', 'tt.tt.tt'], { t: '#6a7a4a', k: '#ffd23f', w: '#fff' }),
  dragon: SP(['.....yy.', '...rrrry', '..rrkrrr', 'rrrrrrrr', 'wwrrrrdr', '.wrrrrdd', '..orrrd.', '.oo.rr.d'], { r: '#e83a2a', y: '#ffd23f', w: '#fff3c0', k: '#1e1e2e', d: '#a8201a', o: '#ff9a2a' }),
  sword: SP(['......ww', '.....wsw', '....wsw.', '...wsw..', 'b.wsw...', '.bww....', '.yb.....', 'y..b....'], { w: '#e8e8f8', s: '#a8b8d8', b: '#8a5a2a', y: '#ffd23f' }),
  potion: SP(['...cc...', '...ww...', '..wrrw..', '.wrrrrw.', '.wrrlrw.', '.wrrrrw.', '..wwww..', '........'], { c: '#8a5a2a', w: '#d8e8ff', r: '#ff4a6a', l: '#ffb8c8' }),
  shield: SP(['.bbbbbb.', 'bsssssbb', 'bsyysssb', 'bsyysssb', 'bssssssb', '.bssssb.', '..bssb..', '...bb...'], { b: '#5a5a6a', s: '#4a7ad9', y: '#ffd23f' }),
  gold: SP(['........', '..yyyy..', '.yyoyyy.', 'yyoyyyyy', 'yyyyyyoy', '.yyyyyy.', '..yyyy..', '........'], { y: '#ffd23f', o: '#fff3a0' }),
  fire: SP(['...o....', '..oo..o.', '..oyo.o.', '.oyyoo..', '.oyywyo.', 'ooywwyo.', '.oyyyyo.', '..oooo..'], { o: '#ff7a2a', y: '#ffd23f', w: '#fff' }),
  chest: SP(['........', '.bbbbbb.', 'byyyyyyb', 'bbbbbbbb', 'bbbyybbb', 'bbbyybbb', 'bbbbbbbb', '........'], { b: '#8a5a2a', y: '#ffd23f' }) };
const FLOORS = [
  { n: 'THE CRYPT', mons: [['SLIME', 'slime', 2, 4], ['RAT', 'rat', 2, 3], ['BAT', 'bat', 3, 5], ['SKELETON', 'skel', 4, 7]], boss: ['BONE KING', 'king', 12], bg: '#2a2438' },
  { n: 'THE CAVERNS', mons: [['BAT', 'bat', 3, 5], ['SPIDER', 'spider', 4, 7], ['GOBLIN', 'gob', 5, 8], ['GHOST', 'ghost', 6, 9]], boss: ['CAVE TROLL', 'troll', 17], bg: '#1e2a2a' },
  { n: 'DRAGON DEPTHS', mons: [['GOBLIN', 'gob', 5, 8], ['ORC', 'orc', 6, 10], ['GOLEM', 'golem', 8, 11], ['GHOST', 'ghost', 6, 9]], boss: ['RED DRAGON', 'dragon', 19], bg: '#2e1a1a'}];
const TYPES = { mon: '#a83a3a', boss: '#6a1a6a', wep: '#5a6a8a', pot: '#c83a6a', shd: '#3a6aa8', gold: '#b08a10', fire: '#d8601a', chest: '#7a5a2a' };
let state = 'menu', floor = 0, deck = [], room = [], done = 0, ran = false, hp, maxHp, wep = null, shield = 0, fires = 0, gold = 0, pick = -1, tt = 0, log = '', logT = 0, ended = null, shop = null, potionUsed = false, kills = 0, shake = 0, fx = [];
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function makeDeck(f) { const F = FLOORS[f], d = []; for (let i = 0; i < 18 + f * 2; i++) { const m = PP.pick(F.mons); d.push({ t: 'mon', n: m[0], art: m[1], v: R(m[2], m[3]) }); }
  for (let i = 0; i < 4; i++) d.push({ t: 'wep', n: ['DAGGER', 'SHORT SWORD', 'AXE', 'LONGSWORD', 'WAR HAMMER'][Math.min(4, i + f)], art: 'sword', v: R(2 + f, 4 + f), dur: 3 });
  for (let i = 0; i < (f ? 3 : 4); i++) d.push({ t: 'pot', n: 'POTION', art: 'potion', v: R(3, 5 + f) });
  for (let i = 0; i < 2; i++) d.push({ t: 'shd', n: 'SHIELD', art: 'shield', v: R(3, 5 + f) });
  for (let i = 0; i < 3; i++) d.push({ t: 'gold', n: 'GOLD', art: 'gold', v: R(3, 7 + f * 2) });
  d.push({ t: 'fire', n: 'FIREBALL', art: 'fire', v: 0 }); d.push({ t: 'chest', n: 'CHEST', art: 'chest', v: 0 });
  PP.shuffle(d); d.push({ t: 'boss', n: F.boss[0], art: F.boss[1], v: F.boss[2] }); return d; }
function newRun() { floor = 0; hp = maxHp = 20; wep = null; shield = 0; fires = 0; gold = 0; kills = 0; ended = null; S.runs++; save(); startFloor(); }
function startFloor() { deck = makeDeck(floor); room = []; ran = false; fill(); state = 'play'; say(FLOORS[floor].n, 2.5); }
function fill() { while (room.filter(Boolean).length < 4 && deck.length) { const i = room.indexOf(null); const c = deck.shift(); c.a = 0; if (i >= 0) room[i] = c; else room.push(c); } room = room.filter(Boolean); done = 0; potionUsed = false; pick = -1; PP.tone({ f: 300, e: 500, d: .08, w: 'triangle', v: .06 }); }
function say(s, t = 1.8) { log = s; logT = t; }
const cardX = i => 160 - (room.length * (CW + 8) - 8) / 2 + i * (CW + 8), CY = 30;
function hurt(n, x, y) { if (n <= 0) { fx.push({ s: 'BLOCKED', x, y, t: 1, c: '#9ab8ff' }); return; } const b = Math.min(shield, n); shield -= b; n -= b; if (b) fx.push({ s: '-' + b + ' SHIELD', x, y: y - 10, t: 1, c: '#9ab8ff' }); if (n > 0) { hp -= n; shake = .3; PP.sfx('hit'); fx.push({ s: '-' + n, x, y, t: 1, c: '#ff5a5a' }); } }
function resolve(i, how) { const c = room[i], x = cardX(i) + CW / 2, y = CY + 30; let ok = true;
  if (c.t === 'mon' || c.t === 'boss') { if (how === 'fire') { fires--; PP.sfx('boom'); PP.burst(x, y, 30, ['#ff7a2a', '#ffd23f', '#fff'], 90, .8, 0); say('FIREBALL! ' + c.n + ' IS GONE'); }
    else if (how === 'wep' && wep) { const d = Math.max(0, c.v - wep.v); hurt(d, x, y); wep.dur--; PP.sfx('shoot'); PP.burst(x, y, 14, ['#e8e8f8', '#ff5a5a'], 70, .5, 60); say('YOU STRIKE WITH THE ' + wep.n + (wep.dur ? '' : '. IT BREAKS!')); if (!wep.dur) wep = null; }
    else { hurt(c.v, x, y); PP.burst(x, y, 10, ['#ff5a5a'], 60, .5, 60); say('YOU FIGHT WITH YOUR FISTS'); }
    kills++; const gp = Math.ceil(c.v / 4); gold += gp; if (c.t === 'boss') { gold += 10; } }
  else if (c.t === 'wep') { wep = { n: c.n, v: c.v, dur: c.dur }; PP.sfx('power'); say('EQUIPPED ' + c.n + ' (' + c.v + ')'); }
  else if (c.t === 'pot') { if (potionUsed) { say('ONLY ONE POTION WORKS EACH ROOM'); fx.push({ s: 'NO EFFECT', x, y, t: 1, c: '#aaa' }); } else { const h = Math.min(maxHp - hp, c.v); hp += h; potionUsed = true; PP.sfx('coin'); fx.push({ s: '+' + h, x, y, t: 1, c: '#7ae07a' }); } }
  else if (c.t === 'shd') { shield += c.v; PP.sfx('power'); fx.push({ s: '+' + c.v + ' SHIELD', x, y, t: 1, c: '#9ab8ff' }); }
  else if (c.t === 'gold') { gold += c.v; PP.sfx('coin'); fx.push({ s: '+' + c.v + ' GOLD', x, y, t: 1, c: '#ffd23f' }); }
  else if (c.t === 'fire') { fires++; PP.sfx('power'); say('FIREBALL READY'); }
  else if (c.t === 'chest') { const r = Math.random(); if (r < .45) { const n = R(6, 12); gold += n; fx.push({ s: '+' + n + ' GOLD', x, y, t: 1, c: '#ffd23f' }); PP.sfx('coin'); } else if (r < .7) { fires++; say('THE CHEST HELD A FIREBALL'); PP.sfx('power'); } else if (r < .85) { maxHp += 2; hp += 2; say('A HEART GEM: MAX HP +2'); PP.sfx('power'); } else { hurt(R(2, 4), x, y); say('IT WAS A TRAP!'); } }
  room.splice(i, 1); done++; pick = -1;
  if (hp <= 0) { hp = 0; ended = { win: false, t: 0 }; finishRun(); return; }
  if (c.t === 'boss') { setTimeout(floorDone, 700); room = []; return; }
  if (room.length <= 1 && deck.length) { ran = false; fill(); }}
function floorDone() { if (floor === 2) { ended = { win: true, t: 0 }; finishRun(); return; } PP.sfx('win'); shop = { items: [{ n: 'HEAL TO FULL', c: 6, f: () => hp = maxHp }, { n: 'MAX HP +4', c: 10, f: () => { maxHp += 4; hp += 4; } }, { n: 'FIREBALL', c: 8, f: () => fires++ }, { n: 'SHARPEN WEAPON +2', c: 7, f: () => { if (wep) { wep.v += 2; wep.dur++; } }, need: () => !!wep }, { n: 'SHIELD +5', c: 5, f: () => shield += 5 }] }; state = 'shop'; }
function finishRun() { const sc = gold + kills * 2 + (ended.win ? 100 + hp * 3 : 0) + floor * 30; ended.sc = sc; S.bestFloor = Math.max(S.bestFloor, floor + (ended.win ? 1 : 0)); if (ended.win) S.wins++; if (sc > S.best) { S.best = sc; ended.rec = true; } save(); PP.sfx(ended.win ? 'win' : 'lose'); }
function canRun() { return !ran && done === 0 && deck.length >= 1 && !room.some(c => c.t === 'boss'); }
const MUS_G = PP.genSong('dungeon-deck', true);
function update(dt) { PP.playSong(MUS_G); tt += dt; logT = Math.max(0, logT - dt); shake = Math.max(0, shake - dt); fx.forEach(f => { f.t -= dt; f.y -= 14 * dt; }); fx = fx.filter(f => f.t > 0); room.forEach(c => c.a = Math.min(1, (c.a || 0) + dt * 4));
  if (state === 'menu') { if (PP.tapped(110, 128, 100, 22) || PP.hit(' ', 'Enter')) { PP.sfx('click'); newRun(); } else if (PP.tapped(110, 156, 100, 16)) { state = 'rules'; } return; }
  if (state === 'rules') { if (PP.ptr.hit || PP.hit(' ', 'Escape')) state = room.length ? 'play' : 'menu'; return; }
  if (state === 'shop') { shop.items.forEach((it, i) => { const y = 54 + i * 22; if (PP.tapped(70, y, 180, 18) && gold >= it.c && !it.bought && (!it.need || it.need())) { gold -= it.c; it.f(); it.bought = true; PP.sfx('coin'); } }); if (PP.tapped(110, 172, 100, 20) || PP.hit(' ', 'Enter')) { floor++; PP.sfx('click'); startFloor(); } return; }
  if (ended) { ended.t += dt; if (ended.t > 1 && (PP.tapped(110, 170, 100, 20) || PP.hit(' ', 'Enter'))) { PP.sfx('click'); state = 'menu'; room = []; } return; }
  if (PP.tapped(276, 4, 40, 14) || PP.hit('Escape')) { state = 'menu'; return; }
  if (PP.tapped(232, 4, 40, 14)) { state = 'rules'; return; }
  if (canRun() && PP.tapped(262, 150, 54, 18)) { deck.push(...room); room = []; ran = true; fill(); ran = true; say('YOU SNEAK PAST THE ROOM'); PP.sfx('jump'); return; }
  if (PP.ptr.hit) {
    if (pick >= 0) { const c = room[pick], x = cardX(pick), opts = monOpts(); for (let k = 0; k < opts.length; k++) if (PP.tapped(x - 2, CY + CH + 4 + k * 16, CW + 4, 14)) { resolve(pick, opts[k][0]); return; } }
    for (let i = 0; i < room.length; i++) if (PP.tapped(cardX(i), CY, CW, CH)) { const c = room[i]; if (c.t === 'mon' || c.t === 'boss') { pick = pick === i ? -1 : i; PP.sfx('tick'); } else resolve(i); return; }
    pick = -1; }
}
function monOpts() { const c = room[pick], o = []; if (wep) o.push(['wep', 'SWORD -' + Math.max(0, c.v - wep.v)]); o.push(['fist', 'FISTS -' + c.v]); if (fires) o.push(['fire', 'FIREBALL']); return o; }
function cardArt(c, x, y, a = 1) { const col = TYPES[c.t]; g.globalAlpha = a; g.fillStyle = '#00000066'; PP.rrect(x + 2, y + 3, CW, CH); g.fillStyle = '#1e1e2e'; PP.rrect(x, y, CW, CH); g.fillStyle = '#e8dcc0'; PP.rrect(x + 1, y + 1, CW - 2, CH - 2); g.fillStyle = col; g.fillRect(x + 3, y + 3, CW - 6, 12); PP.text(c.n.length > 9 ? c.n.split(' ').pop() : c.n, x + CW / 2, y + 6, { a: 'c', c: '#fff' });
  g.fillStyle = '#00000018'; g.fillRect(x + 4, y + 17, CW - 8, 30); g.drawImage(ART[c.art], x + CW / 2 - 12, y + 20 + (c.t === 'mon' || c.t === 'boss' ? Math.sin(tt * 3 + x) * 1.2 : 0));
  const lab = c.t === 'mon' || c.t === 'boss' ? 'ATK ' + c.v : c.t === 'wep' ? 'DMG ' + c.v : c.t === 'pot' ? 'HEAL ' + c.v : c.t === 'shd' ? 'BLOCK ' + c.v : c.t === 'gold' ? c.v + ' GOLD' : c.t === 'fire' ? 'SPELL' : '???';
  PP.text(lab, x + CW / 2, y + 52, { a: 'c', c: c.t === 'mon' || c.t === 'boss' ? '#a82a2a' : '#3a2a1a' }); if (c.t === 'wep') PP.text('3 USES', x + CW / 2, y + 62, { a: 'c', c: '#6a5a4a' }); if (c.t === 'boss') PP.text('BOSS', x + CW / 2, y + 62, { a: 'c', c: '#6a1a6a' }); g.globalAlpha = 1; }
function hud() { const y = 140; g.fillStyle = '#0e0a14'; g.fillRect(0, y, W, H - y); g.fillStyle = '#3a2a4a'; g.fillRect(0, y, W, 1);
  PP.text('HP', 6, y + 6, { c: '#ff8a8a' }); PP.rect(22, y + 5, 80, 8, '#3a1a1a'); PP.rect(22, y + 5, 80 * hp / maxHp, 8, hp / maxHp < .3 ? '#ff3a3a' : '#e84a5a'); PP.text(hp + '/' + maxHp, 62, y + 6, { a: 'c', c: '#fff' });
  PP.box(6, y + 18, 96, 22, '#1e1828', '#3a2a4a'); if (wep) { g.save(); g.translate(8, y + 19); g.scale(.75, .75); g.drawImage(ART.sword, 0, 0); g.restore(); PP.text(wep.n.split(' ').pop() + ' ' + wep.v, 30, y + 21, { c: '#e8e8f8' }); PP.text('USES ' + wep.dur, 30, y + 30, { c: '#a8a8c8' }); } else PP.text('NO WEAPON', 54, y + 26, { a: 'c', c: '#6a5a7a' });
  PP.text('SHIELD ' + shield, 110, y + 6, { c: '#9ab8ff' }); PP.text('FIRE ' + fires, 110, y + 18, { c: '#ff9a4a' }); PP.text('GOLD ' + gold, 110, y + 30, { c: '#ffd23f' });
  PP.text('FLOOR ' + (floor + 1), 180, y + 6, { c: '#c8b8e8' }); PP.text('DECK ' + deck.length, 180, y + 18, { c: '#c8b8e8' }); PP.text('PICK ' + Math.max(0, 3 - done) + ' MORE', 180, y + 30, { c: '#c8b8e8' });
  PP.button('RUN', 262, 150, 54, 18, { disabled: !canRun(), fill: '#c8a878', hover: '#e0c090' }); PP.text(ran ? 'RAN LAST ROOM' : '', 289, 174, { a: 'c', c: '#6a5a7a' }); }
function render() { g.fillStyle = state === 'play' || state === 'shop' ? FLOORS[floor].bg : '#1a1424'; g.fillRect(0, 0, W, H); for (let y = 0; y < 140; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) { g.fillStyle = '#ffffff06'; g.fillRect(x, y, 19, 9); }
  for (const tx of [14, 306]) { PP.rect(tx - 1, 20, 3, 10, '#6a4a2a'); g.fillStyle = `rgba(255,${150 + Math.sin(tt * 9 + tx) * 40},40,.9)`; g.beginPath(); g.arc(tx + .5, 17 + Math.sin(tt * 13 + tx) * .6, 3, 0, 7); g.fill(); g.fillStyle = '#ffa8401a'; g.beginPath(); g.arc(tx, 18, 22, 0, 7); g.fill(); }
  if (state === 'menu') { PP.text('DUNGEON', W / 2, 18, { a: 'c', s: 3, c: '#ff9a4a', sh: K }); PP.text('DECK', W / 2, 46, { a: 'c', s: 3, c: '#e8dcc0', sh: K }); [['mon', 'skel'], ['wep', 'sword'], ['pot', 'potion'], ['gold', 'gold'], ['mon', 'dragon']].forEach(([t, art], i) => { const x = 66 + i * 40, y = 80 + Math.sin(tt * 2 + i) * 2; g.fillStyle = '#00000066'; PP.rrect(x + 2, y + 3, 34, 40); g.fillStyle = '#1e1e2e'; PP.rrect(x, y, 34, 40); g.fillStyle = '#e8dcc0'; PP.rrect(x + 1, y + 1, 32, 38); g.fillStyle = TYPES[t]; g.fillRect(x + 3, y + 3, 28, 4); g.drawImage(ART[art], x + 5, y + 11); }); PP.button('NEW RUN', 110, 128, 100, 22); PP.button('HOW TO PLAY', 110, 156, 100, 16, { fill: '#9ab8ff', hover: '#bacfff' }); PP.text('RUNS ' + S.runs + '   WINS ' + S.wins + '   BEST ' + S.best, W / 2, 184, { a: 'c', c: '#c8b8e8' }); return; }
  if (state === 'rules') { g.fillStyle = '#000d'; g.fillRect(0, 0, W, H); PP.text('HOW TO PLAY', W / 2, 8, { a: 'c', s: 2, c: '#ffd23f' }); ['EACH ROOM DEALS 4 CARDS. TAP 3 OF THEM TO USE', 'THEM, AND THE LAST CARD STAYS FOR THE NEXT ROOM.', 'MONSTERS HIT YOU FOR THEIR ATTACK. A SWORD TAKES', 'ITS DAMAGE OFF THE HIT, BUT WEARS OUT AFTER 3.', 'SHIELDS SOAK UP DAMAGE. ONE POTION WORKS PER ROOM.', 'FIREBALLS DESTROY ANY MONSTER, EVEN A BOSS.', 'GOLD BUYS UPGRADES AT THE SHOP AFTER EACH FLOOR.', 'YOU CAN RUN PAST A ROOM BEFORE TOUCHING ANY', 'CARD, BUT NOT TWO ROOMS IN A ROW.', 'BEAT THE BOSS AT THE BOTTOM OF ALL 3 FLOORS!', '', 'TAP TO CONTINUE'].forEach((l, i) => PP.text(l, W / 2, 32 + i * 13, { a: 'c', c: i === 11 ? '#9ab8ff' : '#fff' })); return; }
  if (state === 'shop') { PP.text('FLOOR ' + (floor + 1) + ' CLEARED!', W / 2, 10, { a: 'c', s: 2, c: '#ffd23f', sh: K }); PP.text('THE MERCHANT HAS WARES   GOLD ' + gold + '   HP ' + hp + '/' + maxHp, W / 2, 36, { a: 'c', c: '#e8dcc0' }); shop.items.forEach((it, i) => { const y = 54 + i * 22, can = gold >= it.c && !it.bought && (!it.need || it.need()); PP.button(it.bought ? it.n + '  SOLD' : it.n + '  ' + it.c + 'G', 70, y, 180, 18, { disabled: !can }); }); PP.button('NEXT FLOOR', 110, 172, 100, 20, { fill: '#ff9a4a', hover: '#ffb46a' }); return; }
  g.save(); if (shake) g.translate((Math.random() - .5) * 6 * shake, (Math.random() - .5) * 6 * shake);
  room.forEach((c, i) => { const x = cardX(i), y = CY - (pick === i ? 4 : 0) + (1 - c.a) * -30; if (pick === i) { g.fillStyle = '#ffd23f'; PP.rrect(x - 2, y - 2, CW + 4, CH + 4); } cardArt(c, x, y, c.a); });
  g.restore();
  if (pick >= 0) { const x = cardX(pick); monOpts().forEach(([k, l], j) => PP.button(l, x - 2, CY + CH + 4 + j * 16, CW + 4, 14, { fill: k === 'fire' ? '#ff9a4a' : k === 'wep' ? '#9ab8ff' : '#ffc22b' })); }
  PP.drawParts(); fx.forEach(f => PP.text(f.s, f.x, f.y, { a: 'c', c: f.c, sh: K }));
  PP.text(FLOORS[floor].n, 6, 6, { c: '#c8b8e8', sh: K }); PP.button('RULES', 232, 4, 40, 14, { fill: '#9ab8ff', hover: '#bacfff' }); PP.button('MENU', 276, 4, 40, 14, { fill: '#8a7aa8', hover: '#aa9ac8' });
  if (logT > 0 && pick < 0) PP.text(log, W / 2, 124, { a: 'c', c: '#ffd27a', sh: K });
  hud();
  if (ended && ended.t > .5) { g.fillStyle = '#000c'; g.fillRect(40, 40, 240, 156); PP.text(ended.win ? 'VICTORY!' : 'YOU FELL', W / 2, 52, { a: 'c', s: 2, c: ended.win ? '#ffd23f' : '#ff6a6a', sh: K }); PP.text(ended.win ? 'THE DRAGON IS BEATEN. ALL THREE FLOORS CLEAR!' : 'ON FLOOR ' + (floor + 1) + ', ' + FLOORS[floor].n, W / 2, 78, { a: 'c', c: '#e8dcc0' }); PP.text('MONSTERS BEATEN ' + kills, W / 2, 98, { a: 'c', c: '#fff' }); PP.text('GOLD ' + gold, W / 2, 110, { a: 'c', c: '#ffd23f' }); PP.text('SCORE ' + ended.sc + (ended.rec ? '  NEW BEST!' : ''), W / 2, 130, { a: 'c', s: 1.5, c: '#ffd23f' }); PP.button('MENU', 110, 170, 100, 20); }
}
PP.loop(update, render);

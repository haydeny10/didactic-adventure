/* Dungeon Dice - an original Pixel Pocket dice roguelike */
const W = 320, H = 200;
PP.screen(W, H, '#2a1e3a');
const g = PP.x;
/* faces: 1-6 numbers, 'S' star (wild), 'F' fire (6 + burn), 'H' heart (counts as 1, heals 3), 'G' shield face (counts 3, +4 block) */
const SPECIAL = { S: { name: 'STAR', d: 'WILD: COUNTS AS ANY NUMBER', col: '#ffd23f' }, F: { name: 'FIRE', d: 'COUNTS AS 6 AND BURNS FOR 2', col: '#ff6a3a' }, H: { name: 'HEART', d: 'COUNTS AS 1, HEALS 3', col: '#ff5a8a' }, G: { name: 'GUARD', d: 'COUNTS AS 3, BLOCKS 4', col: '#4a9ae0' } };
const FACEVAL = { F: 6, H: 1, G: 3 };
const SPR = (rows, pal) => PP.sprite(rows, pal, 1);
const MON = {
  slime: { name: 'SLIME', hp: 18, atk: [4, 6], spr: SPR(['....kkkk....', '..kkggggkk..', '.kgglggggk..', 'kgglggggggk.', 'kgwkggwkggk.', 'kggggggggggk', 'kggggkkggggk', '.kkkkkkkkkk.'], { k: '#1e1e2e', g: '#5ad06a', l: '#b0ffb8', w: '#fff' }) },
  bat: { name: 'BAT', hp: 14, atk: [3, 7], spr: SPR(['k..........k', 'kk..kkkk..kk', 'kpk.kppk.kpk', 'kppkpwpwkppk', '.kppppppppk.', '..kkpkkpkk..', '....k..k....'], { k: '#1e1e2e', p: '#8a5ab0', w: '#ffd23f' }) },
  rat: { name: 'BIG RAT', hp: 22, atk: [5, 7], spr: SPR(['..kk........', '.kppk.......', '.kpkkkkkk...', 'kwgggggggk..', 'kggggggggkk.', '.kgkgggkgk.k', '..k.k.k.k..k'], { k: '#1e1e2e', g: '#8a7a6a', p: '#ffa0b0', w: '#ff5a5a' }) },
  skel: { name: 'SKELETON', hp: 26, atk: [5, 9], spr: SPR(['...kkkk...', '..kwwwwk..', '..kwkwkw..', '..kwwwwk..', '...kwwk...', '.kkwwwwkk.', 'kw.kwwk.wk', '...kwwk...', '..kw..wk..', '..kk..kk..'], { k: '#1e1e2e', w: '#e8e4d8' }) },
  mimic: { name: 'MIMIC', hp: 30, atk: [6, 10], spr: SPR(['kkkkkkkkkkkk', 'kbbbbyybbbbk', 'kwkwkwkwkwkk', 'k.r.r.r.r..k', 'kwkwkwkwkwkk', 'kbbbbbbbbbbk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk'], { k: '#1e1e2e', b: '#a0703a', y: '#ffd23f', w: '#fff', r: '#c02a3a' }) },
  shaman: { name: 'SHAMAN', hp: 28, atk: [4, 8], heal: 1, spr: SPR(['....yy....', '...kyyk...', '..kggggk..', '..kgrgrk..', '..kggggk..', '.kppppppk.', 'kgkppppkgk', '..kppppk..', '..kk..kk..'], { k: '#1e1e2e', g: '#5ad06a', y: '#ffd23f', r: '#ff5a5a', p: '#b06ae0' }) },
  golem: { name: 'GOLEM', hp: 44, atk: [7, 12], armor: 1, spr: SPR(['...kkkkkk...', '..kssssssk..', '..kscssck...', '..kssssssk..', 'kkkssssssskk', 'ksskssssksk.', 'kssksssskssk', '...kss.ssk..', '..kkkk.kkkk.'], { k: '#1e1e2e', s: '#8a8a9a', c: '#3ac8e0' }) },
  king: { name: 'RAT KING', hp: 60, atk: [7, 11], boss: 1, spr: SPR(['..y.y.y.....', '..yyyyy.....', '.kkkkkkk....', 'kwgggggggk..', 'kggggggggkk.', 'kgrrrggggk.k', '.kgkgggkgk.k', '..k.k.k.k..k'], { k: '#1e1e2e', g: '#7a6a5a', y: '#ffd23f', w: '#ff5a5a', r: '#c02a3a' }) },
  knight: { name: 'BONE KNIGHT', hp: 85, atk: [9, 14], armor: 1, boss: 1, spr: SPR(['...kkkk...', '..kssssk..', '..ksksks..', '..kssssk..', '.kkwwwwkk.', 'kswkwwkwsk', 'ks.kwwk.sk', '...kwwk...', '..kw..wk..', '..kk..kk..'], { k: '#1e1e2e', w: '#e8e4d8', s: '#8a8a9a' }) },
  dragon: { name: 'DICE DRAGON', hp: 120, atk: [11, 17], boss: 1, spr: SPR(['.k........k.', 'krk..kk..krk', 'krrkkrrkkrrk', '.krrrrrrrrk.', 'krrwkrrwkrrk', 'krrrrrrrrrrk', 'kryryrryryrk', '.krrrkkrrrk.', '..kk....kk..'], { k: '#1e1e2e', r: '#d03a4a', w: '#ffd23f', y: '#fff' }) },
};
const FLOORS = [['slime', 'bat', 'rat'], ['skel', 'bat', 'shaman', 'mimic'], ['golem', 'skel', 'mimic', 'shaman']], BOSSES = ['king', 'knight', 'dragon'];
const HERO = SPR(['...kkkk...', '..kyyyyk..', '..kssssk..', '..kskssk..', '..kssssk..', '.kkbbbbkk.', 'kscbbbbcsk', '.kkbbbbkk.', '..kbkkbk..', '..kk..kk..'], { k: '#1e1e2e', y: '#a06a3a', s: '#f4c8a0', b: '#4a7ad0', c: '#c8c8d8' });
let save = PP.load('dungeon-dice', { wins: 0, bestFloor: 0 });
let state = 'title', hero, dice, rolls, held, enemy, floor, room, log = [], msgT = 0, choices = null, anim = 0, hitFx = [], intent, combo = null, rollAnim = 0, pickDie = null, forgeFace = null;
function newRun() { hero = { hp: 40, max: 40, block: 0, dice: [[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]], rerolls: 3 }; floor = 0; room = 0; nextRoom(); }
function roomType() { return room === 5 ? 'boss' : room === 2 ? 'choice' : 'fight'; }
function nextRoom() { const t = roomType(); if (t === 'choice') { state = 'camp'; return; } startFight(t === 'boss' ? BOSSES[floor] : PP.pick(FLOORS[floor])); }
function startFight(k) { const m = MON[k], sc = 1 + room * .08; enemy = { k, ...m, hp: Math.round(m.hp * sc), max: Math.round(m.hp * sc), block: 0, burn: 0, shake: 0 }; hero.block = 0; newTurn(); state = 'fight'; PP.sfx('click'); }
function rollIntent() { const m = enemy; const r = PP.rnd(); if (m.heal && r < .25 && m.hp < m.max * .7) return { t: 'heal', v: 10 }; if ((m.armor || m.boss) && r < .25) return { t: 'block', v: 8 + floor * 3 }; if (m.boss && r > .8) return { t: 'atk', v: Math.round(m.atk[1] * 1.4), big: 1 }; return { t: 'atk', v: PP.ri(m.atk[0], m.atk[1]) + floor }; }
function newTurn() { dice = [0, 0, 0, 0, 0].map((_, i) => PP.pick(hero.dice[i])); held = [false, false, false, false, false]; rolls = hero.rerolls - 1; intent = rollIntent(); rollAnim = .4; combo = evalBest(); PP.sfx('tick'); }
function reroll() { if (rolls <= 0) return; rolls--; for (let i = 0; i < 5; i++) if (!held[i]) dice[i] = PP.pick(hero.dice[i]); rollAnim = .4; combo = evalBest(); PP.sfx('tick'); }
function numOf(f) { return typeof f === 'number' ? f : FACEVAL[f]; }
function scoreNums(n) { const c = {}; n.forEach(v => c[v] = (c[v] || 0) + 1); const counts = Object.values(c).sort((a, b) => b - a); const sum = n.reduce((a, b) => a + b, 0); const u = [...new Set(n)].sort((a, b) => a - b);
  let run = 1, best = 1; for (let i = 1; i < u.length; i++) { run = u[i] === u[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); }
  const sumOf = k => Object.keys(c).filter(v => c[v] >= k).reduce((a, v) => Math.max(a, v * k), 0);
  const opts = [{ name: 'HIGH ROLL', dmg: Math.max(...n), blk: 0 }];
  if (counts[0] >= 2) opts.push({ name: 'PAIR', dmg: sumOf(2) + 2, blk: 0 });
  if (counts[0] >= 2 && counts[1] >= 2) { const pairs = Object.keys(c).filter(v => c[v] >= 2).map(Number); opts.push({ name: 'TWO PAIR', dmg: pairs.reduce((a, v) => a + v * 2, 0) + 4, blk: 0 }); }
  if (counts[0] >= 3) opts.push({ name: 'THREE OF A KIND', dmg: sumOf(3) * 2, blk: 0 });
  if (best >= 4) opts.push({ name: 'SMALL STRAIGHT', dmg: 10, blk: 10 });
  if (counts[0] === 3 && counts[1] === 2) opts.push({ name: 'FULL HOUSE', dmg: Math.round(sum * 1.3), blk: 6 });
  if (best >= 5) opts.push({ name: 'BIG STRAIGHT', dmg: 22, blk: 12 });
  if (counts[0] >= 4) opts.push({ name: 'FOUR OF A KIND', dmg: sumOf(4) * 3, blk: 0 });
  if (counts[0] >= 5) opts.push({ name: 'DICE STORM!', dmg: 45 + sum, blk: 10 });
  return opts.sort((a, b) => (b.dmg + b.blk * .8) - (a.dmg + a.blk * .8))[0]; }
function evalBest() { const stars = dice.map((f, i) => f === 'S' ? i : -1).filter(i => i >= 0); const base = dice.map(f => f === 'S' ? 1 : numOf(f)); let best = null;
  const rec = (k) => { if (k === stars.length) { const r = scoreNums(base); if (!best || r.dmg + r.blk * .8 > best.dmg + best.blk * .8) best = { ...r, nums: base.slice() }; return; } for (let v = 1; v <= 6; v++) { base[stars[k]] = v; rec(k + 1); } }; rec(0);
  best.heal = dice.filter(f => f === 'H').length * 3; best.blk += dice.filter(f => f === 'G').length * 4; best.burn = dice.filter(f => f === 'F').length * 2; return best; }
function attack() { const c = combo; let dmg = c.dmg; if (enemy.armor) dmg = Math.max(1, dmg - 2); const ab = Math.min(enemy.block, dmg); enemy.block -= ab; dmg -= ab; enemy.hp -= dmg; enemy.burn += c.burn; hero.block += c.blk; hero.hp = Math.min(hero.max, hero.hp + c.heal); enemy.shake = .4;
  hitFx.push({ s: c.name, t: 1.2 }); PP.floatText('-' + dmg, 236, 60, '#ff8f8f'); if (c.heal) PP.floatText('+' + c.heal, 70, 60, '#9fffb0'); PP.burst(236, 80, 12 + Math.min(20, dmg), ['#fff', '#ffd23f', '#ff6a3a'], 80, .5, 60); PP.sfx(dmg >= 20 ? 'boom' : 'hit'); if (dmg >= 20) PP.shake(5);
  if (enemy.hp <= 0) return win(); state = 'enemy'; anim = .7; }
function enemyTurn() { if (enemy.burn > 0) { enemy.hp -= enemy.burn; PP.floatText('BURN -' + enemy.burn, 236, 44, '#ff9a3a'); enemy.burn = Math.max(0, enemy.burn - 1); if (enemy.hp <= 0) return win(); }
  enemy.block = 0; const it = intent; if (it.t === 'atk') { let d = it.v; const b = Math.min(hero.block, d); hero.block -= b; d -= b; hero.hp -= d; PP.floatText(d ? '-' + d : 'BLOCKED', 70, 60, d ? '#ff8f8f' : '#b0d8ff'); PP.sfx(d ? 'hit' : 'tick'); if (d) PP.shake(3); heroShake = .4; }
  if (it.t === 'block') { enemy.block = it.v; PP.sfx('tick'); } if (it.t === 'heal') { enemy.hp = Math.min(enemy.max, enemy.hp + it.v); PP.floatText('+' + it.v, 236, 60, '#9fffb0'); }
  hero.block = 0; if (hero.hp <= 0) { hero.hp = 0; state = 'dead'; save.bestFloor = Math.max(save.bestFloor, floor + 1); PP.save('dungeon-dice', save); PP.sfx('lose'); return; } newTurn(); state = 'fight'; }
let heroShake = 0;
function win() { enemy.hp = 0; PP.sfx('win'); if (roomType() === 'boss') { if (floor === 2) { state = 'victory'; save.wins++; PP.save('dungeon-dice', save); return; } } makeRewards(); state = 'reward'; }
function makeRewards() { const faces = PP.shuffle(['S', 'F', 'H', 'G', 'F', 'G', 'H']); choices = [{ t: 'face', f: faces[0] }, { t: 'face', f: faces[1] }, PP.rnd() < .5 ? { t: 'hp', v: 8 } : { t: 'up', v: 1 }]; if (hero.dice.some(d => d.includes(1) || d.includes(2))) choices[2] = PP.pick([choices[2], { t: 'six' }]); }
function advance() { room++; if (room > 5) { room = 0; floor++; hero.hp = Math.min(hero.max, hero.hp + 15); } nextRoom(); }
function applyFace(di, face) { const d = hero.dice[di]; let idx = d.findIndex(f => typeof f === 'number' && f <= 2); if (idx < 0) idx = d.findIndex(f => typeof f === 'number'); if (idx < 0) idx = 0; d[idx] = face; PP.sfx('power'); }
const MUS_G = PP.genSong('dungeon-dice', false);
function update(dt) { PP.playSong(MUS_G);
  if (rollAnim > 0) rollAnim -= dt; if (enemy && enemy.shake > 0) enemy.shake -= dt; if (heroShake > 0) heroShake -= dt; hitFx.forEach(h => h.t -= dt); hitFx = hitFx.filter(h => h.t > 0);
  if (state === 'title') { if (PP.tapped(110, 140, 100, 20) || PP.hit('Space', 'Enter')) newRun(); return; }
  if (state === 'dead' || state === 'victory') { if (PP.tapped(110, 150, 100, 18) || PP.hit('Enter')) state = 'title'; return; }
  if (state === 'enemy') { anim -= dt; if (anim <= 0) enemyTurn(); return; }
  if (state === 'fight') { for (let i = 0; i < 5; i++) if ((PP.tapped(52 + i * 44, 126, 36, 36) || PP.hit('Digit' + (i + 1))) && rolls > 0) { held[i] = !held[i]; PP.sfx('click'); }
    if (PP.tapped(52, 172, 100, 22) || PP.hit('KeyR')) reroll(); if (PP.tapped(168, 172, 100, 22) || PP.hit('Space', 'Enter')) attack(); return; }
  if (state === 'reward') { choices.forEach((c, i) => { if (PP.tapped(20 + i * 98, 70, 88, 90)) { if (c.t === 'face' ) { forgeFace = c.f; state = 'forge'; } else { if (c.t === 'hp') { hero.max += c.v; hero.hp += c.v; } if (c.t === 'up') hero.rerolls = Math.min(5, hero.rerolls + 1); if (c.t === 'six') hero.dice.forEach(d => { const k = d.findIndex(f => f === 1); if (k >= 0) d[k] = 6; }); PP.sfx('power'); advance(); } } }); if (PP.tapped(130, 172, 60, 16)) advance(); return; }
  if (state === 'forge') { for (let i = 0; i < 5; i++) if (PP.tapped(20 + i * 58, 70, 52, 100)) { applyFace(i, forgeFace); forgeFace = null; advance(); return; } return; }
  if (state === 'camp') { if (PP.tapped(40, 70, 110, 90)) { hero.hp = Math.min(hero.max, hero.hp + Math.round(hero.max * .4)); PP.sfx('power'); advance(); } if (PP.tapped(170, 70, 110, 90)) { makeRewards(); choices = choices.slice(0, 2).concat([{ t: 'face', f: 'S' }]); state = 'reward'; } return; }
}
function drawDie(f, x, y, s, hl, dim) { const r = s / 6; if (hl) PP.box(x - 2, y - 2, s + 4, s + 4, '#ffd23f', '#ffd23f'); PP.box(x, y, s, s, dim ? '#a8a0b0' : hl ? '#fff4c8' : '#fff8ee', '#1e1e2e');
  g.fillStyle = '#1e1e2e'; const P = (a, b) => { g.fillRect(Math.round(x + a * s - r / 2), Math.round(y + b * s - r / 2), Math.round(r), Math.round(r)); };
  if (typeof f === 'number') { const L = .27, M = .5, R = .73; ({ 1: [[M, M]], 2: [[L, L], [R, R]], 3: [[L, L], [M, M], [R, R]], 4: [[L, L], [R, L], [L, R], [R, R]], 5: [[L, L], [R, L], [M, M], [L, R], [R, R]], 6: [[L, L], [R, L], [L, M], [R, M], [L, R], [R, R]] })[f].forEach(([a, b]) => P(a, b)); if (f === 1) { g.fillStyle = '#d03a4a'; P(.5, .5); } return; }
  const c = SPECIAL[f].col; g.fillStyle = c; const cx = x + s / 2, cy = y + s / 2, k = s / 24;
  if (f === 'S') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 4 : 9) * k; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill(); }
  if (f === 'F') { g.beginPath(); g.moveTo(cx, cy - 9 * k); g.quadraticCurveTo(cx + 8 * k, cy, cx + 5 * k, cy + 7 * k); g.lineTo(cx - 5 * k, cy + 7 * k); g.quadraticCurveTo(cx - 8 * k, cy, cx, cy - 9 * k); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(cx - 2 * k, cy, 4 * k, 6 * k); }
  if (f === 'H') { g.beginPath(); g.arc(cx - 3.5 * k, cy - 2 * k, 4 * k, 0, 7); g.arc(cx + 3.5 * k, cy - 2 * k, 4 * k, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 7.5 * k, cy - 1 * k); g.lineTo(cx, cy + 8 * k); g.lineTo(cx + 7.5 * k, cy - 1 * k); g.fill(); }
  if (f === 'G') { g.beginPath(); g.moveTo(cx - 7 * k, cy - 7 * k); g.lineTo(cx + 7 * k, cy - 7 * k); g.lineTo(cx + 7 * k, cy); g.lineTo(cx, cy + 8 * k); g.lineTo(cx - 7 * k, cy); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 1 * k, cy - 5 * k, 2 * k, 9 * k); } }
function bar(x, y, w, v, max, col, blk) { PP.rect(x, y, w, 7, '#1e1e2e'); PP.rect(x + 1, y + 1, (w - 2) * Math.max(0, v) / max, 5, col); PP.text(Math.max(0, v) + '/' + max, x + w / 2, y + 0, { a: 'c', c: '#fff', sh: '#1e1e2e' }); if (blk) { PP.box(x - 16, y - 2, 14, 11, '#4a9ae0', '#1e1e2e'); PP.text('' + blk, x - 9, y, { a: 'c', c: '#fff' }); } }
function dungeonBG() { g.fillStyle = '#2a1e3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a2a4a'; for (let y = 0; y < 110; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) g.fillRect(x, y, 18, 8); g.fillStyle = '#4a3a3a'; g.fillRect(0, 104, W, 8); g.fillStyle = '#1e1e2e'; g.fillRect(0, 112, W, 88);
  [[30, 30], [290, 30]].forEach(([x, y]) => { g.fillStyle = '#5a4a3a'; g.fillRect(x - 1, y, 3, 10); g.fillStyle = Math.sin(PP.time * 12 + x) > 0 ? '#ffd23f' : '#ff9a3a'; g.fillRect(x - 2, y - 5, 5, 5); g.fillStyle = '#ffd23f22'; g.beginPath(); g.arc(x, y - 3, 18, 0, 7); g.fill(); }); }
function draw() {
  dungeonBG();
  if (state === 'title') { PP.text('DUNGEON DICE', W / 2, 24, { a: 'c', s: 3, c: '#ffd23f', sh: '#000' }); ['S', 6, 'F', 6, 'H'].forEach((f, i) => drawDie(f, 82 + i * 32, 66 + Math.sin(PP.time * 3 + i) * 3, 26)); PP.text('ROLL, HOLD AND COMBO YOUR WAY DOWN', W / 2, 110, { a: 'c', c: '#fff' }); PP.text('WINS ' + save.wins + '   DEEPEST FLOOR ' + save.bestFloor, W / 2, 124, { a: 'c', c: '#ffffffaa' }); PP.button('NEW RUN', 110, 140, 100, 20); return; }
  PP.text('FLOOR ' + (floor + 1) + '  ROOM ' + (room + 1) + '/6', W / 2, 4, { a: 'c', c: '#ffd23f', sh: '#000' }); for (let i = 0; i < 6; i++) PP.rect(130 + i * 10, 14, 8, 3, i < room ? '#5ad06a' : i === room ? '#ffd23f' : '#4a3a5a');
  if (state === 'fight' || state === 'enemy' || state === 'dead' || (state === 'reward' && false)) {
    const hx = 54 + (heroShake > 0 ? PP.rnd(-2, 2) : 0); g.drawImage(HERO, hx - 4, 50, 40, 40);
    const s = enemy.spr, sc = enemy.boss ? 5 : 4, ew = s.width * sc, eh = s.height * sc, ex = 236 - ew / 2 + (enemy.shake > 0 ? PP.rnd(-3, 3) : 0), ey = 95 - eh; g.drawImage(s, ex, ey, ew, eh);
    bar(36, 98, 64, hero.hp, hero.max, '#5ad06a', hero.block); PP.text('HERO', 68, 22, { a: 'c', c: '#fff' });
    bar(204, 98, 64, enemy.hp, enemy.max, '#ff5a5a', enemy.block); PP.text(enemy.name, 236, 22, { a: 'c', c: enemy.boss ? '#ffd23f' : '#fff' }); if (enemy.burn) PP.text('BURN ' + enemy.burn, 236, 31, { a: 'c', c: '#ff9a3a' });
    /* intent */ const it = intent; PP.box(150, 40, 46, 22, '#1e1e2e', it.t === 'atk' ? '#ff5a5a' : it.t === 'block' ? '#4a9ae0' : '#5ad06a'); PP.text(it.t === 'atk' ? (it.big ? 'SMASH' : 'ATTACK') : it.t === 'block' ? 'GUARD' : 'HEAL', 173, 43, { a: 'c', c: '#fff' }); PP.text('' + it.v, 173, 52, { a: 'c', c: it.t === 'atk' ? '#ff8f8f' : '#b0d8ff' });
    for (const h of hitFx) PP.text(h.s, W / 2, 70 - (1.2 - h.t) * 10, { a: 'c', c: '#ffd23f', sh: '#000' });
    for (let i = 0; i < 5; i++) { const f = dice[i], j = rollAnim > 0 && !held[i] ? PP.rnd(-3, 3) : 0; drawDie(rollAnim > 0 && !held[i] ? PP.pick(hero.dice[i]) : f, 52 + i * 44 + j, 126 + (held[i] ? -4 : 0), 36, held[i]); if (held[i]) PP.text('HELD', 70 + i * 44, 164, { a: 'c', c: '#ffd23f' }); }
    if (combo) { PP.text(combo.name, W / 2, 114, { a: 'c', c: '#fff' }); }
    if (combo) { const parts = []; parts.push(combo.dmg + ' DMG'); if (combo.blk) parts.push(combo.blk + ' BLOCK'); if (combo.heal) parts.push('+' + combo.heal + ' HP'); if (combo.burn) parts.push(combo.burn + ' BURN'); PP.text(parts.join('  '), W / 2 + 0, 186 - 70, { a: 'c', c: '#ffffff00' }); }
    PP.button('ROLL (' + rolls + ')', 52, 172, 100, 22, { disabled: rolls <= 0 || state !== 'fight' });
    PP.button(combo ? 'HIT ' + combo.dmg + (combo.blk ? ' +' + combo.blk + 'B' : '') : 'ATTACK', 168, 172, 100, 22, { disabled: state !== 'fight', fill: '#ff8a5a' });
  }
  if (state === 'reward' || state === 'forge' || state === 'camp') { g.fillStyle = '#00000088'; g.fillRect(0, 20, W, H);
    if (state === 'reward') { PP.text('VICTORY! PICK A REWARD', W / 2, 40, { a: 'c', s: 1, c: '#ffd23f', sh: '#000' }); choices.forEach((c, i) => { const x = 20 + i * 98; PP.box(x, 70, 88, 90, '#3a2a4a', '#ffd23f');
      if (c.t === 'face') { drawDie(c.f, x + 30, 80, 28); PP.text(SPECIAL[c.f].name + ' FACE', x + 44, 116, { a: 'c', c: SPECIAL[c.f].col }); PP.wrap ? null : 0; const words = SPECIAL[c.f].d.split(', '); words.forEach((w, k) => PP.text(w, x + 44, 128 + k * 9, { a: 'c', c: '#fff' })); }
      if (c.t === 'hp') { PP.text('+' + c.v, x + 44, 86, { a: 'c', s: 2, c: '#5ad06a' }); PP.text('MAX HP', x + 44, 116, { a: 'c', c: '#5ad06a' }); PP.text('AND HEAL ' + c.v, x + 44, 128, { a: 'c', c: '#fff' }); }
      if (c.t === 'up') { PP.text('+1', x + 44, 86, { a: 'c', s: 2, c: '#ffd23f' }); PP.text('EXTRA ROLL', x + 44, 116, { a: 'c', c: '#ffd23f' }); PP.text('EVERY TURN', x + 44, 128, { a: 'c', c: '#fff' }); }
      if (c.t === 'six') { drawDie(6, x + 30, 80, 28); PP.text('LUCKY SIX', x + 44, 116, { a: 'c', c: '#ffd23f' }); PP.text('TURN EVERY 1', x + 44, 128, { a: 'c', c: '#fff' }); PP.text('INTO A 6', x + 44, 137, { a: 'c', c: '#fff' }); } }); PP.button('SKIP', 130, 172, 60, 16); }
    if (state === 'forge') { PP.text('PUT THE ' + SPECIAL[forgeFace].name + ' FACE ON WHICH DIE?', W / 2, 40, { a: 'c', c: '#ffd23f', sh: '#000' }); PP.text('IT REPLACES A LOW NUMBER', W / 2, 52, { a: 'c', c: '#ffffffaa' });
      for (let i = 0; i < 5; i++) { const x = 20 + i * 58; PP.box(x, 70, 52, 100, '#3a2a4a', '#ffd23f'); hero.dice[i].forEach((f, k) => drawDie(f, x + 4 + (k % 2) * 23, 76 + Math.floor(k / 2) * 30, 21)); } }
    if (state === 'camp') { PP.text('A QUIET CAMPFIRE', W / 2, 40, { a: 'c', c: '#ffd23f', sh: '#000' }); PP.box(40, 70, 110, 90, '#3a2a4a', '#5ad06a'); PP.text('REST', 95, 80, { a: 'c', s: 2, c: '#5ad06a' }); PP.text('HEAL ' + Math.round(hero.max * .4) + ' HP', 95, 110, { a: 'c', c: '#fff' }); PP.text('HP ' + hero.hp + '/' + hero.max, 95, 124, { a: 'c', c: '#ffffffaa' });
      PP.box(170, 70, 110, 90, '#3a2a4a', '#ffd23f'); PP.text('FORGE', 225, 80, { a: 'c', s: 2, c: '#ffd23f' }); drawDie('S', 213, 100, 24); PP.text('GET A MAGIC FACE', 225, 134, { a: 'c', c: '#fff' }); PP.text('(STAR INCLUDED)', 225, 144, { a: 'c', c: '#ffffffaa' }); } }
  PP.drawParts();
  if (state === 'dead' || state === 'victory') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.box(70, 50, 180, 124, '#2a1e3a', state === 'victory' ? '#ffd23f' : '#ff5a5a'); PP.text(state === 'victory' ? 'DRAGON DEFEATED!' : 'YOU FELL', W / 2, 62, { a: 'c', s: 2, c: state === 'victory' ? '#ffd23f' : '#ff8f8f' });
    PP.text('REACHED FLOOR ' + (floor + 1) + ' ROOM ' + (room + 1), W / 2, 96, { a: 'c', c: '#fff' }); PP.text('TOTAL WINS ' + save.wins, W / 2, 110, { a: 'c', c: '#ffd23f' }); PP.text('YOUR DICE GET RESET EACH RUN', W / 2, 128, { a: 'c', c: '#ffffffaa' }); PP.button('MENU', 110, 150, 100, 18); }
}
PP.loop(update, draw);

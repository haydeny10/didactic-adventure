/* Dungeon Delvers - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#15121c', w: '#fff', y: '#ffd23f', Y: '#e0a526', g: '#9e9e9e', G: '#616161', r: '#d9534f', R: '#8a2a2a', e: '#5fd35f', E: '#2e8a3a', b: '#3f7ad9', B: '#22488a', p: '#c98cff', P: '#7e57c2', o: '#ff9a3c', s: '#f2c7a1', t: '#8a5a2b', T: '#5e3a17', c: '#7fe3ff', n: '#e8e0d0' };
const S8 = rows => PP.sprite(rows, pal, 2);
const hero = (helm, body, weapon) => ['..hhhh..', '..hssh..', '..ssss.w', '.bbbbbbw', 'sbbbbb.w', '.bbbbb..', '..b..b..', '..t..t..'].map(r => r.replace(/h/g, helm).replace(/b/g, body).replace(/w/g, weapon));
const HEROES = [['t', 'e', 'g'], ['E', 'E', 't'], ['w', 'n', 'y'], ['g', 'g', 'g'], ['P', 'p', 'c'], ['E', 't', 'e'], ['y', 'w', 'y'], ['k', 'k', 'g'], ['p', 'P', 'y'], ['r', 'R', 'o']];
const HSPR = HEROES.map(h => PP.sprite(hero(...h), pal, 1));
const HICON = HEROES.map(h => S8(hero(...h)));
const ICON = {
  gold: S8(['..kkkk..', '.kyyyyk.', 'kyywyyyk', 'kyyyyyyk', 'kyyyyYyk', 'kyyyYYyk', '.kYYYYk.', '..kkkk..']),
  sword: S8(['......gw', '.....gw.', '....gw..', '.y.gw...', '..yw....', '..ty....', '.t..y...', 't.......']),
  crown: S8(['........', 'y..y..y.', 'yy.y.yy.', 'yyyyyyy.', 'yryyyry.', 'yyyyyyy.', '........', '........']),
  skull: S8(['..wwww..', '.wwwwww.', 'wwkwwkww', 'wwkwwkww', '.wwwwww.', '..wkwk..', '..wwww..', '........']),
};
const MON = [
  { n: 'SLIME', rows: ['........', '..aaaa..', '.aaaaaa.', 'aawaawaa', 'aakaakaa', 'aaaaaaaa', '.aaaaaa.', '........'] },
  { n: 'BAT', rows: ['a......a', 'aa.aa.aa', 'aaaaaaaa', '.awaawa.', '.aaaaaa.', 'a.a..a.a', '........', '........'] },
  { n: 'SKELETON', rows: ['..aaaa..', '.akaaka.', '..aaaa..', '...aa...', '.aaaaaa.', '...aa...', '..a..a..', '.a....a.'] },
  { n: 'GOBLIN', rows: ['a.aaaa.a', '.aaaaaa.', '.akaaka.', '..aaaa..', '.aaaaaa.', 'a.aaaa.a', '..a..a..', '.aa..aa.'] },
  { n: 'GHOST', rows: ['..aaaa..', '.aaaaaa.', 'aakaakaa', 'aaaaaaaa', 'aaakkaaa', 'aaaaaaaa', 'a.aa.aa.', '........'] },
  { n: 'GOLEM', rows: ['.aaaaaa.', 'aawaawaa', 'aaaaaaaa', 'aaaaaaaa', 'a.aaaa.a', 'a.aaaa.a', '.aa..aa.', '.aa..aa.'] },
  { n: 'DRAGON', rows: ['a.....a.', 'aa...aa.', '.aaaaa..', 'aawaaaa.', 'aaaaaaaa', '.aaaaaa.', '.a.aa.a.', '.a....a.'] }];
const MCOL = ['#5fd35f', '#7e57c2', '#e8e0d0', '#2e8a3a', '#cfe9ff', '#8a8a8a', '#d9534f', '#3f7ad9', '#ff9a3c', '#c98cff'];
const monSpr = {}; const getMon = (i, col) => monSpr[i + col] || (monSpr[i + col] = PP.sprite(MON[i].rows.map(r => r.replace(/a/g, 'A')), Object.assign({}, pal, { A: col }), 5));
const gens = [
  ['squire', 'Squire', 15, .3], ['archer', 'Archer', 110, 1.6], ['cleric', 'Cleric', 1200, 9], ['knight', 'Knight', 13000, 50], ['mage', 'Mage', 140000, 270],
  ['ranger', 'Ranger', 1.5e6, 1450], ['paladin', 'Paladin', 2e7, 7900], ['ninja', 'Ninja', 3.3e8, 44000], ['wizard', 'Archwizard', 5.1e9, 260000], ['rider', 'Dragon Rider', 7.5e10, 1.6e6]
].map(([id, name, cost, rate], i) => ({ id, name, cost, rate, icon: HICON[i], spr: HSPR[i] }));
const ups = [];
const UN = { squire: ['Wooden Shields', 'Iron Swords', 'Brave Hearts'], archer: ['Sharp Arrows', 'Long Bows', 'Fire Arrows'], cleric: ['Holy Water', 'Blessings', 'Divine Light'], knight: ['Plate Armour', 'War Horses', 'Royal Oath'], mage: ['Fireballs', 'Ice Storms', 'Lightning'], ranger: ['Wolf Friends', 'Twin Blades', 'Hunter Eyes'], paladin: ['Sun Hammers', 'Faith Shields', 'Holy Charge'], ninja: ['Smoke Bombs', 'Shadow Step', 'Thousand Stars'], wizard: ['Star Staff', 'Time Stop', 'Meteor Rain'], rider: ['Dragon Scales', 'Sky Dive', 'Dragon Fire'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' damage x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Leather Gloves', 50, 2], ['Steel Gauntlets', 600, 2], ['Power Strike', 8000, 2], ['Critical Eye', 120000, 3], ['Hero Fist', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Tap damage x' + x + (i === 3 ? ', some hits x5' : ''), tap: x, cost: c, icon: ICON.sword, req: S => S.taps >= [0, 50, 200, 500, 1000][i] }));
[['Battle Cry', 2e5, .01], ['Team Spirit', 5e7, .02]].forEach(([n, c, p], i) => ups.push({ id: 'tp' + i, name: n, desc: 'Taps deal +' + p * 100 + '% of party DPS', tapPct: p, cost: c, icon: ICON.sword, req: S => S.tot > c / 4 }));
[['War Banner', 5e4, 1.1], ['Guild Hall', 5e6, 1.15], ['Hero Statues', 5e8, 1.2], ['Kingdom Fame', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All damage +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.crown, req: S => S.tot > c / 5 }));
/* monsters */
const isBoss = f => f % 5 === 0;
const monHP = f => Math.ceil(8 * Math.pow(1.42, Math.min(f, 30) - 1) * Math.pow(1.3, Math.max(0, f - 30)) * (isBoss(f) ? 6 : 1));
const monGold = f => Math.ceil((1.5 + monHP(f) * .13) * (isBoss(f) ? 3 : 1));
let mon = null, hitFlash = 0, bossT = 0, dmgNums = [], swing = 0;
function newMon(S) { const f = S.x.floor, hp = monHP(f); mon = { f, hp, max: hp, kind: isBoss(f) ? 6 : (f * 7 + S.x.kills) % 6, col: MCOL[(Math.floor(f / 5) + S.x.kills) % MCOL.length], y: 0, dead: 0 }; if (isBoss(f)) { bossT = 30; IDLE.toast('BOSS! Beat it in 30 seconds', '#ff7a5a'); } }
function hit(S, dmg, x, y, show) {
  if (!mon || mon.dead) return; mon.hp -= dmg; if (show) hitFlash = .1;
  if (show) dmgNums.push({ x: x + PP.rnd(-6, 6), y, v: PP.fmt(dmg), t: .7 });
  if (mon.hp <= 0) {
    const gold = monGold(mon.f); IDLE.earn(gold, 170, 70); S.x.kills++; mon.dead = .5; PP.sfx(isBoss(mon.f) ? 'win' : 'coin'); PP.burst(170, 26 + 90, 20, [mon.col, '#ffd23f', '#fff'], 80);
    if (isBoss(mon.f)) { IDLE.toast('Boss defeated! Floor ' + (mon.f + 1), '#ffd23f'); S.x.floor++; S.x.wave = 0; }
    else { S.x.wave++; if (S.x.wave >= 10 && !S.x.farm) { S.x.floor++; S.x.wave = 0; } else if (S.x.wave >= 10) S.x.wave = 0; }
    S.x.max = Math.max(S.x.max, S.x.floor);
  }
}
const MUS_G = PP.genSong('dungeon-delvers', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (!mon) newMon(S);
  if (mon.dead) { mon.dead -= dt; if (mon.dead <= 0) newMon(S); }
  else { const d = IDLE.rate() * dt; if (d > 0) hit(S, d, 0, 0, false); if (isBoss(mon.f)) { bossT -= dt; if (bossT <= 0 && !mon.dead) { IDLE.toast('Too slow! Grow your party', '#ff7a5a'); S.x.floor = Math.max(1, S.x.floor - 1); S.x.farm = 1; S.x.wave = 0; PP.sfx('lose'); newMon(S); } } }
  if (hitFlash > 0) hitFlash -= dt; if (swing > 0) swing -= dt;
  dmgNums.forEach(n => { n.t -= dt; n.y -= 30 * dt; }); dmgNums = dmgNums.filter(n => n.t > 0);
}
function tap(x, y, S) {
  if (PP.inRect({ x, y }, 4, 128, 64, 16) && S.x.farm) { S.x.farm = 0; S.x.floor++; S.x.wave = 0; newMon(S); PP.sfx('power'); return; }
  const crit = IDLE.has('tap3') && Math.random() < .1; const dmg = IDLE.tapValue() * (crit ? 5 : 1);
  swing = .15; PP.sfx(crit ? 'boom' : 'hit'); if (crit) PP.shake(3);
  hit(S, dmg, 170, 50, true); if (crit) dmgNums.push({ x: 170, y: 30, v: 'CRIT!', t: .7 });
}
const HERO9 = [{ c: '#5ac84a', s: '#f8d0a8', h: '#a8602c', p: '#7a4a2c', t: 'short', w: 'sword', g: '#c8d0ea' }, { c: '#3a9a4a', s: '#f8d0a8', h: '#e8a03a', p: '#5a3a2a', t: 'cap', hc: '#2f7a3a', w: 'bow' }, { c: '#ffffff', s: '#d9a074', h: '#5a3420', p: '#d8d0f0', t: 'curly', w: 'staff', g: '#ffe95a' }, { c: '#a8b4dc', s: '#f8d0a8', h: '#7a8ac0', p: '#6a7aa8', t: 'cap', hc: '#c8d4f4', w: 'sword', g: '#e8f0ff' }, { c: '#b07af0', s: '#f8d0a8', h: '#7a4ac8', p: '#5a3aa0', t: 'cap', hc: '#7a4ac8', w: 'staff', g: '#7ff0ff' }, { c: '#a8602c', s: '#d9a074', h: '#2a2a3a', p: '#2f7a3a', t: 'cap', hc: '#3a9a4a', w: 'bow' }, { c: '#fff4c0', s: '#f8d0a8', h: '#ffd23f', p: '#ffffff', t: 'cap', hc: '#ffd23f', w: 'sword', g: '#ffe95a' }, { c: '#3a3a5a', s: '#f8d0a8', h: '#2a2a3a', p: '#2a2a4a', t: 'cap', hc: '#4a4a7a', w: 'sword', g: '#c8d0ea' }, { c: '#7a4ac8', s: '#f8d0a8', h: '#ffffff', p: '#5a3aa0', t: 'cap', hc: '#c98cff', w: 'staff', g: '#ffd23f' }, { c: '#c83a4a', s: '#8d5a3b', h: '#2a2a3a', p: '#7a2a3a', t: 'cap', hc: '#ff5a5a', w: 'sword', g: '#ffa03a' }];
/* seven monsters, painted 126x126 with their feet at the bottom */
const monA = (n, q0) => art('mo' + n + q0, 132, 132, c => { const q = q0.length === 4 ? '#ffffff' : q0, l = ART.mix(q, '#ffffff', .45), d = ART.mix(q, '#20104a', .35), eye = (x, y, r, a = 0) => { el(c, x, y, r + 3, r + 3, K); el(c, x, y, r, r, '#ffffff'); el(c, x + a, y + 1, r * .5, r * .65, K); el(c, x + a - 2, y - 2, r * .22, r * .22, '#ffffff'); }, fang = (x, y, w = 5, h = 9) => tri(c, [[x - w, y], [x + w, y], [x, y + h]], '#ffffff');
  if (n === 0) { tri(c, [[66, 26], [122, 92], [120, 118], [96, 126], [36, 126], [12, 118], [10, 92]], K); el(c, 66, 84, 58, 42, K); el(c, 66, 85, 53, 37, q); tri(c, [[66, 32], [106, 74], [26, 74]], q); el(c, 66, 108, 46, 13, d); el(c, 66, 100, 48, 16, q); el(c, 40, 66, 14, 9, l); el(c, 58, 48, 5, 7, l); eye(46, 86, 11, 1); eye(86, 86, 11, -1); el(c, 66, 108, 13, 8, K); el(c, 66, 111, 8, 4, '#ff7a90'); fang(60, 101, 3, 5); fang(72, 101, 3, 5); }
  else if (n === 1) { for (const s of [-1, 1]) { const X = v => 66 + s * v; tri(c, [[X(10), 62], [X(34), 20], [X(66), 34], [X(60), 82], [X(46), 72], [X(36), 90], [X(24), 76], [X(12), 86]], K); tri(c, [[X(14), 64], [X(35), 27], [X(60), 38], [X(56), 72], [X(46), 64], [X(36), 80], [X(25), 68], [X(14), 78]], d); ln(c, X(16), 66, X(36), 30, l, 3); ln(c, X(36), 32, X(46), 66, l, 2); tri(c, [[X(8), 44], [X(24), 18], [X(26), 52]], K); tri(c, [[X(12), 44], [X(22), 26], [X(23), 48]], '#ff9ab0'); } el(c, 66, 68, 32, 30, K); el(c, 66, 68, 28, 26, q); el(c, 56, 54, 12, 6, l); eye(54, 66, 9, 1); eye(78, 66, 9, -1); el(c, 66, 83, 12, 6, K); fang(60, 81, 4, 8); fang(72, 81, 4, 8); }
  else if (n === 2) { const b = '#fff8ec', s9 = '#c8c0d8'; const bn = (x, y, X, Y, w) => { ln(c, x, y, X, Y, K, w + 6); ln(c, x, y, X, Y, b, w); }; bn(50, 98, 42, 124, 7); bn(82, 98, 90, 124, 7); bn(66, 62, 66, 98, 8); for (const y of [68, 78, 88]) bn(46, y, 86, y, 5); bn(48, 98, 84, 98, 8); bn(44, 66, 24, 86, 7); bn(88, 66, 110, 80, 7); ln(c, 112, 82, 114, 34, K, 12); ln(c, 112, 80, 114, 38, '#c8d0ea', 6); ln(c, 102, 78, 124, 80, K, 8); ln(c, 104, 78, 122, 80, q, 4); el(c, 66, 34, 34, 30, K); el(c, 66, 34, 30, 26, b); Q(c, 46, 48, 40, 20, K); Q(c, 49, 48, 34, 16, b); el(c, 52, 18, 10, 5, '#ffffff'); for (const x of [53, 79]) { el(c, x, 36, 9, 10, K); el(c, x, 37, 4, 4, q); } tri(c, [[62, 50], [70, 50], [66, 43]], K); for (const x of [56, 65, 74]) Q(c, x, 56, 3, 8, s9); }
  else if (n === 3) { for (const s of [-1, 1]) { const X = v => 66 + s * v; tri(c, [[X(24), 44], [X(66), 26], [X(34), 66]], K); tri(c, [[X(28), 47], [X(57), 33], [X(34), 60]], q); tri(c, [[X(32), 50], [X(48), 41], [X(36), 58]], '#ff9ab0'); Q(c, X(17) - 11, 104, 22, 22, K); Q(c, X(17) - 8, 104, 16, 18, d); } el(c, 66, 90, 30, 26, K); el(c, 66, 90, 26, 22, '#a8602c'); Q(c, 42, 92, 48, 7, K); Q(c, 60, 90, 12, 11, '#ffd23f'); ln(c, 92, 84, 112, 70, K, 16); ln(c, 92, 84, 111, 71, q, 10); ln(c, 112, 78, 120, 22, K, 17); ln(c, 112, 74, 119, 28, '#d8904a', 11); el(c, 119, 24, 12, 14, K); el(c, 119, 24, 9, 11, '#d8904a'); el(c, 116, 19, 3, 4, '#ffd098'); ln(c, 40, 84, 24, 98, K, 16); ln(c, 40, 84, 25, 97, q, 10); el(c, 66, 50, 38, 33, K); el(c, 66, 50, 34, 29, q); el(c, 52, 32, 12, 6, l); eye(50, 48, 10, 2); eye(82, 48, 10, 2); ln(c, 38, 34, 58, 40, K, 5); ln(c, 94, 34, 74, 40, K, 5); el(c, 66, 60, 6, 5, d); el(c, 66, 70, 17, 7, K); fang(56, 66, 4, 8); fang(76, 66, 4, 8); }
  else if (n === 4) { c.beginPath(); c.fillStyle = K; c.moveTo(12, 118); c.lineTo(14, 60); c.quadraticCurveTo(18, 8, 66, 8); c.quadraticCurveTo(114, 8, 118, 60); c.lineTo(120, 118); c.lineTo(102, 104); c.lineTo(84, 124); c.lineTo(66, 106); c.lineTo(48, 124); c.lineTo(30, 104); c.fill(); c.beginPath(); c.fillStyle = q; c.moveTo(17, 108); c.lineTo(19, 60); c.quadraticCurveTo(23, 13, 66, 13); c.quadraticCurveTo(109, 13, 113, 60); c.lineTo(115, 108); c.lineTo(102, 97); c.lineTo(84, 116); c.lineTo(66, 98); c.lineTo(48, 116); c.lineTo(30, 97); c.fill(); el(c, 42, 32, 14, 9, l); Q(c, 22, 52, 7, 42, l); el(c, 48, 56, 10, 14, K); el(c, 84, 56, 10, 14, K); el(c, 45, 50, 4, 5, '#fff'); el(c, 81, 50, 4, 5, '#fff'); el(c, 66, 82, 11, 13, K); el(c, 66, 88, 7, 6, '#ff7a90'); el(c, 32, 72, 7, 4, '#ff9ab0'); el(c, 100, 72, 7, 4, '#ff9ab0'); }
  else if (n === 5) { const B9 = (x, y, w, h, z = q) => { Q(c, x, y, w, h, K); Q(c, x + 4, y + 4, w - 8, h - 8, z); Q(c, x + 4, y + 4, w - 8, 6, l); Q(c, x + 4, y + h - 9, w - 8, 5, d); }; B9(30, 92, 30, 36); B9(72, 92, 30, 36); B9(2, 44, 28, 58); B9(102, 44, 28, 58); B9(22, 30, 88, 68); B9(38, 4, 56, 42); for (const x of [54, 78]) { Q(c, x - 9, 18, 18, 13, K); Q(c, x - 6, 21, 12, 7, '#ffe95a'); } Q(c, 52, 36, 28, 4, K); el(c, 66, 66, 14, 14, K); el(c, 66, 66, 10, 10, '#ffb02a'); el(c, 63, 63, 4, 4, '#fff4c0'); ln(c, 34, 50, 42, 64, d, 4); ln(c, 96, 84, 88, 74, d, 4); el(c, 30, 34, 10, 5, '#5ac84a'); el(c, 100, 32, 12, 5, '#5ac84a'); }
  else { for (const s of [-1, 1]) { const X = v => 66 + s * v; tri(c, [[X(18), 72], [X(38), 20], [X(66), 14], [X(62), 78], [X(48), 66], [X(38), 84]], K); tri(c, [[X(22), 72], [X(40), 26], [X(60), 20], [X(57), 68], [X(48), 58], [X(38), 74]], '#ff9a4a'); ln(c, X(24), 70, X(41), 27, '#ffd08a', 3); Q(c, X(20) - 12, 106, 24, 20, K); Q(c, X(20) - 9, 106, 18, 16, d); for (const o of [-6, 0, 6]) fang(X(20) + o, 119, 3, 5); } el(c, 66, 92, 36, 30, K); el(c, 66, 92, 32, 26, q); el(c, 66, 97, 20, 21, '#ffe8a8'); for (const y of [86, 96, 106]) Q(c, 50, y, 32, 3, '#e8b870'); for (const s of [-1, 1]) { const X = v => 66 + s * v; tri(c, [[X(12), 26], [X(30), -2], [X(32), 34]], K); tri(c, [[X(17), 26], [X(28), 7], [X(28), 30]], '#fff4dc'); } el(c, 66, 46, 35, 29, K); el(c, 66, 46, 31, 25, q); el(c, 54, 28, 11, 5, l); el(c, 66, 62, 27, 16, K); el(c, 66, 61, 24, 13, l); el(c, 57, 57, 3, 3, K); el(c, 75, 57, 3, 3, K); Q(c, 50, 65, 32, 3, K); fang(54, 66, 4, 8); fang(78, 66, 4, 8); eye(50, 40, 9, 2); eye(82, 40, 9, -2); ln(c, 38, 28, 58, 35, K, 5); ln(c, 94, 28, 74, 35, K, 5); } });
function scene(g, W, H, S) {
  still('dv', c => { Q(c, 0, 0, 720, 366, '#2e2a5a'); for (let y = 0, r = 0; y < 366; y += 30, r++) for (let x = -(r % 2) * 36; x < 720; x += 72) { const v = (x * 7 + y * 3 + 9000) % 5 | 0; Q(c, x + 2, y + 2, 68, 26, ['#4a4890', '#524e9a', '#46438a', '#5854a4', '#4e4a94'][v]); Q(c, x + 2, y + 2, 68, 4, '#7a78cc'); Q(c, x + 2, y + 25, 68, 3, '#36336e'); }
    Q(c, 420, 156, 184, 208, K); el(c, 512, 160, 92, 74, K); el(c, 512, 162, 82, 64, '#2a1a4a'); Q(c, 430, 162, 164, 202, '#2a1a4a'); for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8, x = 512 + Math.cos(a) * 88, y = 162 + Math.sin(a) * 70; el(c, x, y, 17, 15, K); el(c, x, y, 14, 12, '#8a88d8'); el(c, x - 3, y - 4, 6, 4, '#c0c0ff'); } for (let y = 188; y < 350; y += 34) for (const x of [410, 588]) { Q(c, x, y, 28, 32, K); Q(c, x + 3, y + 3, 22, 26, '#8a88d8'); Q(c, x + 3, y + 3, 22, 5, '#c0c0ff'); }
    for (const x of [212, 330]) { Q(c, x - 4, 40, 62, 92, K); tri(c, [[x - 4, 130], [x + 58, 130], [x + 27, 164]], K); Q(c, x, 43, 54, 87, '#e8485a'); tri(c, [[x, 128], [x + 54, 128], [x + 27, 157]], '#e8485a'); Q(c, x, 43, 10, 87, '#ff8a90'); el(c, x + 27, 86, 15, 15, '#ffd23f'); el(c, x + 27, 86, 8, 8, '#e8485a'); Q(c, x - 10, 34, 74, 12, K); Q(c, x - 7, 37, 68, 5, '#ffc06a'); }
    Q(c, 0, 360, 720, 132, K); for (let r = 0, y = 363; r < 3; r++) { const h = [30, 42, 57][r]; for (let x = -(r % 2) * 45; x < 720; x += 90) { Q(c, x + 2, y + 1, 86, h - 3, (x / 45 + r) % 4 ? '#6a68b0' : '#7a78c4'); Q(c, x + 2, y + 1, 86, 4, '#a8a8ec'); } y += h; } });
  [[32, 34], [222, 34]].forEach(([x, y]) => { PP.rect(x - 2.4, y + 4, 5, 13, K); PP.rect(x - 1.4, y + 4, 3, 12, '#d8904a'); PP.rect(x - 4, y + 3, 8, 3, K); ART.glow(x, y - 2, 34, '#ffb04a', .55 + Math.sin(PP.time * 9 + x) * .06); ART.flame(x, y + 4, .8, PP.time * .7 + x); });
  const owned = gens.filter(gg => IDLE.owned(gg.id) > 0).slice(-6);
  if (!owned.length) { PP.text('HIRE HEROES!', 46, 100, { a: 'c', c: '#ffd23f', sh: K }); }
  owned.forEach((gg, i) => { const sp9 = owned.length > 3 ? 18.5 : 28, hx = 13 + i * sp9, hy = 124 + (owned.length > 3 && i % 2 ? 4 : 0), at = Math.sin(PP.time * 6 + i) > .8, n = gens.indexOf(gg), H9 = HERO9[n], w = H9.w, up = at ? 0 : Math.abs(Math.sin(PP.time * 4 + i)) * 1.4; ART.shade(hx, hy + 1, 8, 1.8, .4); const X = hx + (at ? 4 : 0), wy = hy - 11 - up;
    if (w === 'bow') { g.strokeStyle = K; g.lineWidth = 3.4; g.beginPath(); g.arc(X + 8, wy, 7, -1.3, 1.3); g.stroke(); g.strokeStyle = '#d8904a'; g.lineWidth = 1.6; g.beginPath(); g.arc(X + 8, wy, 7, -1.3, 1.3); g.stroke(); PP.rect(X + 9.6, wy - 6.6, .7, 13.2, '#ffffff'); if (at) { ln(g, X + 12, wy, X + 26, wy, K, 2.6); ln(g, X + 12, wy, X + 26, wy, '#ffffff', 1.2); } }
    ART.kid(H9, at ? 2 : 0, X, hy - up, 1.05);
    if (w !== 'bow') { const a = at ? .9 : -.25; g.save(); g.translate(X + 9, wy + 3); g.rotate(a); if (w === 'staff') { PP.rect(-1.5, -13, 3, 20, K); PP.rect(-.7, -13, 1.5, 19, '#d8904a'); ART.puff(0, -14, 4, K); ART.puff(0, -14, 3, H9.g); ART.puff(-1, -15, 1, '#ffffff'); if (at) ART.glow(0, -14, 14, H9.g, .9); } else { tri(g, [[-2.4, 0], [-2.4, -13], [0, -17], [2.4, -13], [2.4, 0]], K); tri(g, [[-1.4, 0], [-1.4, -12.6], [0, -15], [1.4, -12.6], [1.4, 0]], H9.g); PP.rect(-1.4, -12, 1, 11, '#ffffff'); PP.rect(-4, -1, 8, 2.6, K); PP.rect(-3.2, -.4, 6.4, 1.4, '#ffd23f'); PP.rect(-1, 1, 2, 4, K); } g.restore(); } });
  if (mon) {
    const bs = isBoss(mon.f), bob = Math.sin(PP.time * 3) * 2, al = mon.dead > 0 ? Math.min(1, mon.dead * 2) : 1, sz = bs ? 1.4 : 1, wob = hitFlash > 0 ? Math.sin(PP.time * 90) * 1.6 : 0; ART.shade(170, 120, 20 * sz, 3, .4 * al); if (bs) ART.glow(170, 92, 52, '#ff6a5a', .4);
    ART.put(monA(mon.kind, mon.col), 170 + wob, 119 - 21 * sz + (mon.kind === 1 || mon.kind === 4 ? bob * 1.5 - 5 : 0) + (1 - al) * 6, .3334 * sz, { a: al, sy: 1 + Math.sin(PP.time * 3) * .025 - (hitFlash > 0 ? .06 : 0), sx: 1 - Math.sin(PP.time * 3) * .02 + (hitFlash > 0 ? .06 : 0) });
    if (swing > 0) { const u = 1 - swing / .15; g.strokeStyle = 'rgba(255,255,255,' + (.95 - u * .6) + ')'; g.lineWidth = 5 - u * 3; g.lineCap = 'round'; g.beginPath(); g.arc(150, 90, 32, -1.1 + u * .9, -.2 + u * 1.2); g.stroke(); g.lineCap = 'butt'; ART.star(170 + u * 8, 88, 1, .5 + u * .5); }
    ART.bar(128, 121, 84, 7, Math.max(0, mon.hp / mon.max), bs ? '#ff5a5a' : '#5ae06a');
    PP.text((bs ? 'BOSS ' : '') + MON[mon.kind].n, 170, 130, { a: 'c', c: bs ? '#ffa08a' : '#fff', sh: K });
    PP.text(PP.fmt(Math.max(0, mon.hp)) + ' HP', 170, 139, { a: 'c', c: '#ffffff', sh: K });
  }
  dmgNums.forEach(n => PP.text(n.v, n.x, n.y, { a: 'c', c: n.v === 'CRIT!' ? '#ff7a5a' : '#ffd23f', sh: K }));
  /* floor info */
  PP.box(4, 4, 100, 22, '#24285c', K, '#7a8ad8'); PP.text('FLOOR ' + S.x.floor, 54, 7, { a: 'c', c: '#ffd23f' });
  if (mon && isBoss(mon.f)) { ART.bar(8, 17, 92, 6, Math.max(0, bossT) / 30, '#ff7a5a'); }
  else for (let i = 0; i < 10; i++) { PP.rect(8.4 + i * 9, 16.6, 8, 6, K); PP.rect(9 + i * 9, 17.2, 6.8, 4.8, i < S.x.wave ? '#6af07a' : '#4a4e90'); };
  if (S.x.farm) { if (PP.button('FIGHT BOSS', 4, 128, 64, 16, { fill: '#ff7a5a' })) {} }
  PP.box(150, 4, 86, 22, '#24285c', K, '#7a8ad8'); PP.text('GOLD/KILL', 193, 7, { a: 'c', c: '#c9b48a' }); PP.text(PP.fmt(mon ? monGold(mon.f) : 0), 193, 16, { a: 'c', c: '#ffd23f' });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(110, 50 + b, 120, 14, '#fff', '#2b1d14'); PP.text('TAP THE MONSTER!', 170, 54 + b, { a: 'c', c: '#2b1d14' }); }
}
const goals = [
  { t: 'Defeat 10 monsters', test: S => S.x.kills >= 10, r: 20 },
  { t: 'Hire 3 squires', test: S => IDLE.owned('squire') >= 3, r: 50 },
  { t: 'Reach floor 5', test: S => S.x.max >= 5, r: 150 },
  { t: 'Beat the first boss', test: S => S.x.max >= 6, r: 400 },
  { t: 'Hire a cleric', test: S => IDLE.owned('cleric') >= 1, r: 1000 },
  { t: 'Reach floor 15', test: S => S.x.max >= 15, r: 5000 },
  { t: 'Defeat 500 monsters', test: S => S.x.kills >= 500, r: 20000 },
  { t: 'Reach floor 25', test: S => S.x.max >= 25, r: 1e5 },
  { t: 'Hire a mage', test: S => IDLE.owned('mage') >= 1, r: 2e5 },
  { t: 'Reach floor 40', test: S => S.x.max >= 40, r: 5e6 },
  { t: 'Retire your party', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Reach floor 60', test: S => S.x.max >= 60, r: 1e9 },
  { t: 'Reach floor 80', test: S => S.x.max >= 80, r: 1e11 },
];
IDLE.start({
  key: 'dungeon-delvers', title: 'DUNGEON DELVERS', cur: 'gold', curIcon: ICON.gold, color: '#ffd23f', bg: '#15121c', barColor: '#6a58c8', panelColor: '#5a58a8', rowColor: '#ece6f2', iconBg: '#c8bfd6', goalIcon: ICON.crown, upIcon: ICON.sword,
  intro: ['Tap monsters to attack them.', 'Spend gold on heroes who', 'fight for you. Clear 10', 'monsters to go deeper, and', 'beat the boss on every 5th', 'floor before time runs out!'],
  gens, ups, goals, state: { floor: 1, wave: 0, kills: 0, max: 1, farm: 0 },
  autoEarn: false, unit: 'DPS', rateLabel: 'damage / sec', buildName: 'HEROES',
  offline: (S, secs) => { const f = Math.max(1, S.x.floor - (isBoss(S.x.floor) ? 1 : 0)), kills = IDLE.rate() * secs / monHP(f); return Math.min(kills, secs / .5) * monGold(f) * .5; },
  pres: { name: 'Retire your party', btn: 'RETIRE', cur: 'legend', icon: ICON.crown, min: 1e7, lock: 'Reach floor 30 to unlock', per: .1, gain: S => S.x.max >= 30 ? Math.floor(Math.pow(S.x.max - 25, 1.3) / 4) : 0 },
  keepX: S => ({ kills: S.x.kills, max: S.x.max }),
  onReset: S => { S.x.floor = 1; S.x.wave = 0; S.x.farm = 0; mon = null; },
  scene, tapScene: tap, update,
});

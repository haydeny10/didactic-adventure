/* Dungeon Delvers - an original Pixel Pocket idle game */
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
[['Leather Gloves', 50, 2], ['Steel Gauntlets', 600, 2], ['Power Strike', 8000, 2], ['Critical Eye', 120000, 3], ['Hero Fist', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Tap damage x' + x, tap: x, cost: c, icon: ICON.sword, req: S => S.taps >= [0, 50, 200, 500, 1000][i] }));
[['Battle Cry', 2e5, .01], ['Team Spirit', 5e7, .02]].forEach(([n, c, p], i) => ups.push({ id: 'tp' + i, name: n, desc: 'Taps deal +' + p * 100 + '% of party DPS', tapPct: p, cost: c, icon: ICON.sword, req: S => S.tot > c / 4 }));
[['War Banner', 5e4, 1.1], ['Guild Hall', 5e6, 1.15], ['Hero Statues', 5e8, 1.2], ['Kingdom Fame', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All damage +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.crown, req: S => S.tot > c / 5 }));
/* monsters */
const isBoss = f => f % 5 === 0;
const monHP = f => Math.ceil(8 * Math.pow(1.42, f - 1) * (isBoss(f) ? 6 : 1));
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
function scene(g, W, H, S) {
  /* dungeon walls */
  PP.rect(0, 0, W, H, '#2a2433'); for (let y = 0; y < 120; y += 10) for (let x = (y / 10 % 2) * 12; x < W; x += 24) { PP.rect(x, y, 23, 9, '#3a3346'); PP.rect(x, y, 23, 1, '#4a4258'); }
  [[30, 30], [210, 30]].forEach(([x, y]) => { PP.rect(x, y + 8, 4, 12, '#8a5a2b'); const f = Math.floor(PP.time * 8) % 2; PP.rect(x - 1, y + 2 - f, 6, 6, '#ff9a3c'); PP.rect(x, y - f, 4, 4, '#ffd23f'); });
  PP.rect(0, 120, W, H - 120, '#1e1a26'); for (let x = 0; x < W; x += 20) PP.rect(x, 120, 19, 1, '#2e2838');
  /* party */
  const owned = gens.filter(gg => IDLE.owned(gg.id) > 0).slice(-6);
  if (!owned.length) { PP.text('HIRE HEROES!', 46, 100, { a: 'c', c: '#ffd23f' }); }
  owned.forEach((gg, i) => { const hx = 6 + (i % 3) * 30 + (Math.floor(i / 3) ? 12 : 0), hy = 70 + Math.floor(i / 3) * 26, atk = Math.sin(PP.time * 6 + i) > .8 ? 3 : 0; g.drawImage(gg.icon, hx + atk, hy + Math.abs(Math.sin(PP.time * 4 + i)) * -2); });
  /* player sword swing */
  if (swing > 0) { PP.rect(150, 70 - swing * 60, 4, 30, '#fff'); }
  /* monster */
  if (mon) {
    const spr = getMon(mon.kind, hitFlash > 0 ? '#fff' : mon.col), bob = Math.sin(PP.time * 3) * 2, sc = mon.dead > 0 ? mon.dead * 2 : 1;
    g.save(); g.globalAlpha = mon.dead > 0 ? mon.dead * 2 : 1; const sz = isBoss(mon.f) ? 1.4 : 1; g.drawImage(spr, 170 - 20 * sz, 116 - 40 * sz + bob, 40 * sz, 40 * sz); g.restore();
    PP.rect(130, 122, 80, 4, '#000'); PP.rect(130, 122, 80 * Math.max(0, mon.hp / mon.max), 4, '#d9534f');
    PP.text((isBoss(mon.f) ? 'BOSS ' : '') + MON[mon.kind].n, 170, 128, { a: 'c', c: isBoss(mon.f) ? '#ff7a5a' : '#fff', sh: '#000' });
    PP.text(PP.fmt(Math.max(0, mon.hp)) + ' HP', 170, 138, { a: 'c', c: '#e8e0d0' });
  }
  dmgNums.forEach(n => PP.text(n.v, n.x, n.y, { a: 'c', c: n.v === 'CRIT!' ? '#ff7a5a' : '#ffd23f', sh: '#000' }));
  /* floor info */
  PP.box(4, 4, 100, 22, '#15121c', '#000'); PP.text('FLOOR ' + S.x.floor, 54, 7, { a: 'c', c: '#ffd23f' });
  if (mon && isBoss(mon.f)) { PP.rect(8, 17, 92, 5, '#333'); PP.rect(8, 17, 92 * Math.max(0, bossT) / 30, 5, '#ff7a5a'); }
  else for (let i = 0; i < 10; i++) PP.rect(9 + i * 9, 17, 7, 5, i < S.x.wave ? '#5fd35f' : '#333');
  if (S.x.farm) { if (PP.button('BOSS →', 4, 128, 64, 16, { fill: '#ff7a5a', hover: '#ff9a7a' })) {} }
  PP.box(150, 4, 86, 22, '#15121c', '#000'); PP.text('GOLD/KILL', 193, 7, { a: 'c', c: '#c9b48a' }); PP.text(PP.fmt(mon ? monGold(mon.f) : 0), 193, 16, { a: 'c', c: '#ffd23f' });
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
  key: 'dungeon-delvers', title: 'DUNGEON DELVERS', cur: 'gold', curIcon: ICON.gold, color: '#ffd23f', bg: '#15121c', barColor: '#2a2433', panelColor: '#3a3346', rowColor: '#ece6f2', iconBg: '#c8bfd6', goalIcon: ICON.crown, upIcon: ICON.sword,
  intro: ['Tap monsters to attack them.', 'Spend gold on heroes who', 'fight for you. Clear 10', 'monsters to go deeper, and', 'beat the boss on every 5th', 'floor before time runs out!'],
  gens, ups, goals, state: { floor: 1, wave: 0, kills: 0, max: 1, farm: 0 },
  autoEarn: false, unit: 'DPS', rateLabel: 'damage / sec', buildName: 'HEROES',
  offline: (S, secs) => { const f = Math.max(1, S.x.floor - (isBoss(S.x.floor) ? 1 : 0)), kills = IDLE.rate() * secs / monHP(f); return Math.min(kills, secs / .5) * monGold(f) * .5; },
  pres: { name: 'Retire your party', btn: 'RETIRE', cur: 'legend', icon: ICON.crown, min: 1e7, per: .1, gain: S => S.x.max >= 30 ? Math.floor(Math.pow(S.x.max - 25, 1.3) / 4) : 0 },
  keepX: S => ({ kills: S.x.kills, max: S.x.max }),
  onReset: S => { S.x.floor = 1; S.x.wave = 0; S.x.farm = 0; mon = null; },
  scene, tapScene: tap, update,
});

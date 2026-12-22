/* Whisker Wharf - an original Pixel Pocket idle game */
const pal = { k: '#10202c', w: '#fff', y: '#ffd23f', o: '#f29b38', O: '#c46a1c', g: '#9e9e9e', G: '#616161', b: '#8a5a2b', B: '#5e3a17', r: '#d9534f', p: '#ff9eb5', e: '#5fd35f', E: '#2e8a3a', c: '#7fe3ff', C: '#2f8fbf', v: '#9c7ad9', s: '#c9b48a', n: '#e8e0d0', a: '#3b3030' };
const S8 = rows => PP.sprite(rows, pal, 2);
const fish = (c, d) => S8(['........', '........', '..cccc.c', '.cccccc.', 'cwkcccc.', '.ccddcc.', '..cccc.d', '........'].map(r => r.replace(/c/g, c).replace(/d/g, d)));
const ICON = {
  coin: S8(['..kkkk..', '.kyyyyk.', 'kyywyyyk', 'kyyyyyyk', 'kyyyyOyk', 'kyyyOOyk', '.kOOOOk.', '..kkkk..']),
  rod: S8(['.......b', '......b.', '.....b..', '....b..w', '...b...w', '..b....w', '.b.....w', 'b.....wr']),
  bait: S8(['.bbbbbb.', 'bssssssb', 'bsrsrssb', 'bssssssb', 'bsrsssrb', 'bssssssb', '.bbbbbb.', '........']),
  boat: S8(['...w....', '...ww...', '...www..', '...w....', 'bbbbbbbb', '.bbbbbb.', '..bbbb..', '........']),
  koi: S8(['.CCCCCC.', 'CccccccC', 'CcwocccC', 'CccccocC', 'CcocccwC', 'CccccccC', '.CCCCCC.', '........']),
  net: S8(['b......b', 'bgggggg.', '.g.g.g..', '.gggggg.', '..g.g...', '..gggg..', '...gg...', '........']),
  hut: S8(['...rr...', '..rrrr..', '.rrrrrr.', 'rrrrrrrr', '.bbbbbb.', '.bwbbkb.', '.bbbbkb.', '........']),
  pier: S8(['........', '........', 'bbbbbbbb', 'BBBBBBBB', '.b..b..b', '.b..b..b', 'cbccbccb', 'cccccccc']),
  ship: S8(['....w...', '...ww...', '..www...', '.wwww...', '....b...', 'rrrrrrrr', '.rrrrrr.', 'cccccccc']),
  market: S8(['ryryryry', 'rrrrrrrr', '.n....n.', '.n.oo.n.', '.n.oo.n.', 'nnnnnnnn', 'bbbbbbbb', '........']),
  light: S8(['..yyy...', '..rrr...', '..www...', '..rrr...', '..www...', '..rrr...', '.wwwww..', 'cccccccc']),
  book: S8(['.CCCCCC.', '.CwwwwC.', '.CwccwC.', '.CwwwwC.', '.CwccwC.', '.CwwwwC.', '.CCCCCC.', '........']),
  paw: S8(['........', '.a.a.a..', '.a.a.a..', '........', '..aaa...', '.aaaaa..', '.aaaaa..', '........']),
};
const SPECIES = [
  ['Old Boot', .3, 12, 'a', 'a'], ['Minnow', 1, 30, 'g', 'G'], ['Perch', 2, 20, 'e', 'E'], ['Trout', 3, 14, 'p', 'r'], ['Carp', 5, 10, 'o', 'O'], ['Bass', 8, 8, 'E', 'k'],
  ['Catfish', 12, 6, 'b', 'B'], ['Pike', 20, 4, 'G', 'e'], ['Salmon', 35, 3, 'r', 'p'], ['Koi', 60, 2, 'w', 'o'], ['Rainbow Fish', 150, 1, 'v', 'c'], ['Golden Koi', 400, .5, 'y', 'o'], ['Pond Dragon', 1500, .15, 'C', 'y']
].map(([n, v, w, c, d], i) => ({ n, v, w, i, icon: fish(c, d) }));
const gens = [
  ['bait', 'Bait Shop', 15, .3, ICON.bait], ['boat', 'Row Boat', 110, 1.6, ICON.boat], ['net', 'Fishing Net', 1200, 9, ICON.net], ['koi', 'Koi Pond', 13000, 50, ICON.koi], ['hut', 'Fishing Hut', 140000, 270, ICON.hut],
  ['pier', 'Long Pier', 1.5e6, 1450, ICON.pier], ['market', 'Fish Market', 2e7, 7900, ICON.market], ['ship', 'Trawler', 3.3e8, 44000, ICON.ship], ['light', 'Lighthouse', 5.1e9, 260000, ICON.light], ['book', 'Aquarium', 7.5e10, 1.6e6, ICON.book]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ups = [];
const UN = { bait: ['Worm Farm', 'Shiny Lures', 'Secret Bait'], boat: ['Oars', 'Sails', 'Motor'], net: ['Strong Rope', 'Wide Nets', 'Magic Mesh'], koi: ['Lily Pads', 'Stone Lanterns', 'Koi Festival'], hut: ['Cosy Stove', 'Tackle Wall', 'Night Lamps'], pier: ['New Planks', 'Fish Benches', 'Pier Lights'], market: ['Ice Boxes', 'Fish Fries', 'Big Signs'], ship: ['Radar', 'Deep Nets', 'Fleet'], light: ['Big Lamp', 'Foghorn', 'Star Beam'], book: ['Glass Tunnels', 'Shark Tank', 'Whale Hall'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Better Hook', 50, 2], ['Fish Finder', 600, 2], ['Pro Reel', 8000, 2], ['Lucky Hat', 120000, 3], ['Legend Line', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Catch value x' + x, tap: x, cost: c, icon: ICON.rod, req: S => S.x.caught >= [0, 10, 40, 100, 250][i] }));
[['Fishing Club', 5e4, 1.1], ['Lake Fame', 5e6, 1.15], ['Fish TV Show', 5e8, 1.2], ['Ocean Legend', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All coins +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.paw, req: S => S.tot > c / 5 }));
const rodCost = S => 200 * Math.pow(7, S.x.rod);
const known = S => S.x.book.filter(n => n > 0).length;
const pick = S => { const w = SPECIES.map(s => s.w * (s.v >= 20 ? 1 + S.x.rod * .5 : 1) * (s.i === 0 ? Math.max(.2, 1 - S.x.rod * .2) : 1)); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return SPECIES[i]; } return SPECIES[1]; };
const fishTab = {
  n: 'FISH', badge: S => S.c >= rodCost(S) && S.x.rod < 10,
  f: () => {
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#0e2230'); PP.text('FISH BOOK ' + known(S) + '/13  (+5% EACH)', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = [{ icon: ICON.rod, title: 'Fishing Rod  LV ' + S.x.rod, sub: 'Rarer fish bite more,', sub2: 'bite time +' + (S.x.rod * 0.1).toFixed(1) + 's', btn: S.x.rod >= 10 ? 'MAX' : PP.fmt(rodCost(S)), dis: S.c < rodCost(S) || S.x.rod >= 10, act: () => { const c = rodCost(S); if (S.x.rod < 10 && IDLE.spend(c)) { S.x.rod++; PP.sfx('power'); } } }];
    SPECIES.forEach((s, i) => { const n = S.x.book[i] || 0; rows.push(n ? { icon: s.icon, title: s.n, sub: 'Caught ' + n + ' - worth x' + s.v, sub2: i ? '+5% all coins' : 'Not a fish...', sub2c: i ? '#3f7a35' : '#8a7a5a' } : { icon: PP.tint(s.icon, '#2a4a5a'), title: '???', sub: ['Very common', 'Common', 'Common', 'Common', 'Uncommon', 'Uncommon', 'Uncommon', 'Rare', 'Rare', 'Rare', 'Very rare', 'Legendary', 'Mythic'][i] }); });
    IDLE.list('fish', rows, 15);
  }
};
const goals = [
  { t: 'Catch 3 fish', test: S => S.x.caught >= 3, r: 30 },
  { t: 'Open 5 bait shops', test: S => IDLE.owned('bait') >= 5, r: 100 },
  { t: 'Find 4 kinds of fish', test: S => known(S) >= 4, r: 300 },
  { t: 'Upgrade your rod', test: S => S.x.rod >= 1, r: 600 },
  { t: 'Catch 25 fish', test: S => S.x.caught >= 25, r: 2000 },
  { t: 'Build a koi pond', test: S => IDLE.owned('koi') >= 1, r: 15000 },
  { t: 'Find 8 kinds of fish', test: S => known(S) >= 8, r: 50000 },
  { t: 'Catch a perfect 5 in a row', test: S => S.x.best >= 5, r: 1e5 },
  { t: 'Make 2K coins per second', test: S => IDLE.rate() >= 2000, r: 1e6 },
  { t: 'Catch the Golden Koi', test: S => (S.x.book[11] || 0) > 0, r: 1e7 },
  { t: 'Build a lighthouse', test: S => IDLE.owned('light') >= 1, r: 1e9 },
  { t: 'Sail to a new lake', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Catch the Pond Dragon', test: S => (S.x.book[12] || 0) > 0, r: 1e11 },
];
/* fishing */
let line = null, streak = 0, shown = null, ripples = [];
const WATER_Y = 70, CAT_X = 46, CAT_Y = 60;
const MUS_G = PP.genSong('whisker-wharf', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (line) {
    line.t -= dt;
    if (line.st === 'wait' && line.t <= 0) { line.st = 'bite'; line.t = .9 + S.x.rod * .1; PP.sfx('tick'); PP.tone({ f: 1400, d: .05, v: .12 }); }
    else if (line.st === 'bite' && line.t <= 0) { line = null; streak = 0; IDLE.toast('It got away...', '#fff'); }
  }
  if (shown) { shown.t -= dt; if (shown.t <= 0) shown = null; }
  ripples.forEach(r => r.t += dt); ripples = ripples.filter(r => r.t < 1);
}
function tap(x, y, S) {
  if (line && line.st === 'bite') {
    const s = pick(S); streak++; S.x.best = Math.max(S.x.best, streak); S.x.caught++; S.x.book[s.i] = (S.x.book[s.i] || 0) + 1;
    const first = S.x.book[s.i] === 1, v = IDLE.tapValue() * s.v * 5 * (1 + Math.min(streak, 20) * .05);
    IDLE.earn(v, line.x, line.y); shown = { s, t: 1.6, first }; PP.sfx(s.v >= 60 ? 'win' : 'coin'); PP.burst(line.x, line.y + 26, 14, ['#7fe3ff', '#fff'], 60);
    if (first && s.i) IDLE.toast('NEW FISH: ' + s.n + '! +5%', '#ffd23f'); line = null; return;
  }
  if (line && line.st === 'wait') { line = null; streak = 0; IDLE.toast('Too soon! You scared it off', '#ff8a7a'); PP.sfx('lose'); return; }
  if (y > WATER_Y + 4) { line = { x, y, st: 'wait', t: PP.rnd(1.2, 3.5) }; ripples.push({ x, y, t: 0 }); PP.sfx('pop'); }
  else { IDLE.earn(IDLE.tapValue() * .5, x, y + 20); PP.sfx('click'); }
}
function scene(g, W, H, S) {
  PP.rect(0, 0, W, WATER_Y, '#ffc98a'); PP.rect(0, 0, W, 30, '#ffb07a'); PP.rect(170, 20, 22, 22, '#fff0b0'); PP.rect(166, 26, 30, 10, '#fff0b0');
  PP.rect(0, 46, W, 24, '#5a8a5a'); for (let x = 0; x < W; x += 16) { PP.rect(x, 40 + Math.sin(x) * 4, 10, 14, '#3f6f45'); PP.rect(x + 4, 34 + Math.sin(x) * 4, 4, 8, '#3f6f45'); }
  PP.rect(0, WATER_Y, W, H - WATER_Y, '#2f8fbf'); for (let y = WATER_Y + 4; y < H; y += 7) for (let x = ((y * 7) % 20) + Math.sin(PP.time + y) * 4; x < W; x += 34) PP.rect(x, y, 10, 1, '#4aa8d6');
  /* dock */
  PP.rect(0, CAT_Y + 4, 70, 6, '#8a5a2b'); PP.rect(0, CAT_Y + 10, 70, 2, '#5e3a17'); [6, 30, 56].forEach(x => PP.rect(x, CAT_Y + 12, 4, 40, '#5e3a17'));
  /* buildings */
  if (IDLE.owned('hut')) { PP.rect(4, 32, 28, 20, '#8a5a2b'); PP.rect(0, 26, 36, 7, '#d9534f'); PP.rect(14, 42, 7, 10, '#3b3030'); }
  if (IDLE.owned('boat')) { const bx = 150 + Math.sin(PP.time * .5) * 20, by = 96 + Math.sin(PP.time * 2) * 1; PP.rect(bx, by, 26, 5, '#8a5a2b'); PP.rect(bx + 3, by + 5, 20, 3, '#5e3a17'); PP.rect(bx + 12, by - 12, 2, 12, '#e8e0d0'); PP.rect(bx + 14, by - 12, 8, 8, '#fff'); }
  if (IDLE.owned('light')) { PP.rect(214, 20, 10, 50, '#fff'); for (let y = 24; y < 70; y += 12) PP.rect(214, y, 10, 5, '#d9534f'); PP.rect(212, 14, 14, 6, '#ffd23f'); }
  if (IDLE.owned('koi')) for (let i = 0; i < 3; i++) { const t = PP.time * .7 + i * 2.1, kx = 120 + Math.cos(t) * 40, ky = 140 + Math.sin(t) * 10; PP.rect(kx, ky, 6, 3, ['#fff', '#f29b38', '#d9534f'][i]); }
  /* cat */
  const tail = Math.sin(PP.time * 3) * 2;
  PP.rect(CAT_X - 6, CAT_Y - 8, 12, 12, '#3b3030'); PP.rect(CAT_X - 5, CAT_Y - 16, 10, 9, '#3b3030'); PP.rect(CAT_X - 5, CAT_Y - 19, 3, 3, '#3b3030'); PP.rect(CAT_X + 2, CAT_Y - 19, 3, 3, '#3b3030');
  PP.rect(CAT_X - 3, CAT_Y - 13, 2, 2, '#ffd23f'); PP.rect(CAT_X + 1, CAT_Y - 13, 2, 2, '#ffd23f'); PP.rect(CAT_X - 9 + tail, CAT_Y - 4, 4, 2, '#3b3030'); PP.rect(CAT_X - 6, CAT_Y - 20, 12, 3, '#d9534f');
  /* rod and line */
  const tipX = CAT_X + 30, tipY = CAT_Y - 30; g.strokeStyle = '#8a5a2b'; g.lineWidth = 2; g.beginPath(); g.moveTo(CAT_X + 4, CAT_Y - 4); g.lineTo(tipX, tipY); g.stroke();
  if (line) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tipX, tipY); g.quadraticCurveTo((tipX + line.x) / 2, line.y - 10, line.x, line.y); g.stroke();
    const bob = line.st === 'bite' ? 3 + Math.sin(PP.time * 30) * 2 : Math.sin(PP.time * 3); PP.rect(line.x - 2, line.y - 3 + bob, 4, 3, '#d9534f'); PP.rect(line.x - 2, line.y + bob, 4, 2, '#fff');
    if (line.st === 'bite') { PP.box(line.x - 6, line.y - 22, 12, 13, '#fff', '#000'); PP.text('!', line.x - 2, line.y - 19, { c: '#d9534f' }); } }
  ripples.forEach(r => { g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff'; g.strokeRect(r.x - r.t * 12, r.y - r.t * 4, r.t * 24, r.t * 8); g.globalAlpha = 1; });
  if (shown) { const s = shown.s; PP.box(76, 4, 160, 30, '#fff4dc', '#000'); g.drawImage(s.icon, 82, 11); PP.text(s.n, 102, 10, { c: '#2b1d14' }); PP.text(shown.first ? 'NEW!' : 'X' + s.v + ' VALUE', 102, 20, { c: shown.first ? '#d9534f' : '#3f7a35' }); }
  if (streak > 1) { PP.box(4, 4, 60, 14, '#0e2230', '#000'); PP.text('STREAK ' + streak, 34, 7, { a: 'c', c: '#ffd23f' }); }
  if (S.x.caught < 2 && !line) { const b = Math.sin(PP.time * 5) * 2; PP.box(80, 110 + b, 150, 24, '#fff', '#2b1d14'); PP.text('TAP THE WATER TO CAST,', 155, 114 + b, { a: 'c', c: '#2b1d14' }); PP.text('THEN TAP FAST ON  ! ', 155, 123 + b, { a: 'c', c: '#d9534f' }); }
  if (line && line.st === 'wait' && S.x.caught < 2) PP.text('WAIT FOR IT...', 155, 120, { a: 'c', c: '#fff', sh: '#000' });
}
IDLE.start({
  key: 'whisker-wharf', title: 'WHISKER WHARF', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#123044', barColor: '#1b4a66', panelColor: '#2a5a76', rowColor: '#eaf3f6', iconBg: '#b8d6e2', goalIcon: ICON.paw, upIcon: ICON.rod,
  intro: ['Tap the water to cast.', 'When the bobber shows a !', 'tap again, fast, to reel', 'in a fish. Rare fish pay', 'big and fill your fish book!'],
  gens, ups, goals, tabs: [fishTab], state: { rod: 0, caught: 0, best: 0, book: [] },
  mult: S => 1 + Math.max(0, known(S) - (S.x.book[0] ? 1 : 0)) * .05,
  pres: { name: 'Sail to a new lake', btn: 'SAIL', cur: 'pearls', icon: ICON.koi, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ rod: S.x.rod, caught: S.x.caught, best: S.x.best, book: S.x.book }),
  scene, tapScene: tap, update,
});

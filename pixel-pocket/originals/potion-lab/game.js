/* Potion Lab - an original Pixel Pocket idle game */
const pal = { k: '#140f22', w: '#fff', y: '#ffd23f', g: '#5fd35f', G: '#2e8a3a', p: '#c98cff', P: '#7e57c2', b: '#8a5a2b', B: '#5e3a17', r: '#ff5a5a', R: '#a02a2a', c: '#7fe3ff', C: '#2f8fbf', o: '#ff9a3c', s: '#9e9e9e', S: '#616161', m: '#e8e0ff', n: '#c9b48a', l: '#3a2a5a' };
const S8 = rows => PP.sprite(rows, pal, 2);
const bottle = (c) => S8(['...nn...', '...ww...', '..wccw..', '.wccccw.', 'wccccccw', 'wccccccw', '.wccccw.', '..wwww..'].map(r => r.replace(/c/g, c)));
const ICON = {
  coin: S8(['..pppp..', '.pmmmmp.', 'pmyymmmp', 'pmyymmmp', 'pmmmmmPp', 'pmmmmPPp', '.pPPPPp.', '..pppp..']),
  appr: S8(['...P....', '..PPP...', '.PPPPP..', 'PPPPPPP.', '..www...', '..wkwk..', '.PPPPP..', '.P...P..']),
  herb: S8(['..g.g...', '.ggggg..', 'gGgGgGg.', '.gGgGg..', '..ggg...', '...G....', 'bbbbbbb.', '.bbbbb..']),
  shroom: S8(['..rrrr..', '.rwrrwr.', 'rrrrrrrr', '.rrwrrr.', '...ww...', '...ww...', '..wwww..', '........']),
  crystal: S8(['...c....', '..ccc...', '.cCcCc..', '.cCcCc..', 'cCcCcCc.', '.cCcCc..', '..ccc...', '...c....']),
  feather: S8(['......w.', '.....ww.', '....www.', '...www..', '..www...', '.ww.....', 'w.......', '........']),
  ember: S8(['...o....', '..oo....', '..oyo...', '.oyyo...', '.oyyyo..', 'orryyro.', '.rrrrr..', '........']),
  moon: S8(['..mmm...', '.mm.....', 'mm......', 'mm......', 'mm......', '.mm.....', '..mmm...', '........']),
  book: S8(['.PPPPPP.', '.PmmmmP.', '.PmyymP.', '.PmmmmP.', '.PmyymP.', '.PmmmmP.', '.PPPPPP.', '........']),
  owl: S8(['.b....b.', '.bbbbbb.', 'bwwbbwwb', 'bwkbbkwb', '.bbyybb.', '.bnnnnb.', '..bnnb..', '..y..y..']),
  tower: S8(['..PPP...', '.PPPPP..', '..sss...', '..sys...', '..sss...', '..sss...', '.sssss..', '.sssss..']),
  star: S8(['...y....', '..yyy...', 'yyyyyyy.', '.yyyyy..', '..yyy...', '.yy.yy..', 'y.....y.', '........']),
  orb: S8(['..cccc..', '.cwcccc.', 'cwccccCc', 'cccccCCc', 'ccccCCCc', '.cCCCCc.', '..cccc..', '.ssssss.']),
};
const INGS = [{ n: 'HERB', i: ICON.herb }, { n: 'MUSHROOM', i: ICON.shroom }, { n: 'CRYSTAL', i: ICON.crystal }, { n: 'FEATHER', i: ICON.feather }, { n: 'EMBER', i: ICON.ember }, { n: 'MOONWATER', i: ICON.moon }];
const POTIONS = [
  { a: 0, b: 0, n: 'Garden Tonic', c: 'g', h: 'Just herbs, twice' }, { a: 0, b: 1, n: 'Forest Brew', c: 'G', h: 'Leaf meets cap' }, { a: 0, b: 2, n: 'Clear Mind', c: 'c', h: 'Green and sparkly' },
  { a: 0, b: 3, n: 'Breeze Drink', c: 'm', h: 'Leaf and flight' }, { a: 1, b: 4, n: 'Fire Cap Soup', c: 'o', h: 'A warm mushroom' }, { a: 1, b: 5, n: 'Dream Draught', c: 'P', h: 'Cap under the moon' },
  { a: 2, b: 2, n: 'Pure Prism', c: 'C', h: 'Crystal, twice' }, { a: 2, b: 4, n: 'Sun Glass', c: 'y', h: 'Crystal in the fire' }, { a: 3, b: 3, n: 'Cloud Walk', c: 'w', h: 'Feathers, feathers' },
  { a: 3, b: 4, n: 'Phoenix Fizz', c: 'r', h: 'A burning feather' }, { a: 4, b: 5, n: 'Steam Spirit', c: 's', h: 'Fire meets water' }, { a: 5, b: 5, n: 'Star Sleep', c: 'p', h: 'Moonwater, twice' },
  { a: 2, b: 5, n: 'Moon Mirror', c: 'c', h: 'Moon in a gem' }, { a: 1, b: 1, n: 'Spore Cloud', c: 'R', h: 'Mushrooms, twice' }, { a: 0, b: 4, n: 'Spicy Sprig', c: 'r', h: 'A herb, toasted' }];
POTIONS.forEach(p => p.icon = bottle(p.c));
const findPotion = (a, b) => POTIONS.findIndex(p => (p.a === a && p.b === b) || (p.a === b && p.b === a));
const gens = [
  { id: 'appr', name: 'Apprentice', cost: 15, rate: .3, icon: ICON.appr },
  { id: 'herb', name: 'Herb Garden', cost: 110, rate: 1.6, icon: ICON.herb },
  { id: 'book', name: 'Spell Library', cost: 1200, rate: 9, icon: ICON.book },
  { id: 'crystal', name: 'Crystal Mine', cost: 13000, rate: 50, icon: ICON.crystal },
  { id: 'owl', name: 'Owl Post', cost: 140000, rate: 270, icon: ICON.owl },
  { id: 'ember', name: 'Ember Forge', cost: 1.5e6, rate: 1450, icon: ICON.ember },
  { id: 'orb', name: 'Moon Orb', cost: 2e7, rate: 7900, icon: ICON.orb },
  { id: 'shroom', name: 'Mushroom Grove', cost: 3.3e8, rate: 44000, icon: ICON.shroom },
  { id: 'tower', name: 'Wizard Tower', cost: 5.1e9, rate: 260000, icon: ICON.tower },
  { id: 'star', name: 'Star Observatory', cost: 7.5e10, rate: 1.6e6, icon: ICON.star },
];
const UNLOCK = ['', '', 'crystal', 'owl', 'ember', 'orb'];
const ingOpen = (S, i) => !UNLOCK[i] || IDLE.owned(UNLOCK[i]) > 0;
const ups = [];
const UN = { appr: ['Pointy Hats', 'Night Classes', 'Grand Masters'], herb: ['Rich Soil', 'Rain Charms', 'Giant Leaves'], book: ['Old Scrolls', 'Talking Books', 'Endless Shelves'], crystal: ['Glow Picks', 'Deep Veins', 'Prism Saws'], owl: ['Swift Wings', 'Night Eyes', 'Owl Council'], ember: ['Hot Coals', 'Dragon Bellows', 'Sun Anvil'], orb: ['Silver Stands', 'Tide Magic', 'Full Moon'], shroom: ['Damp Caves', 'Glow Caps', 'Fairy Rings'], tower: ['Spiral Stairs', 'Rune Walls', 'Sky Spire'], star: ['Brass Lenses', 'Comet Maps', 'Galaxy Eye'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Wooden Spoon', 50, 2], ['Silver Ladle', 600, 2], ['Magic Whisk', 8000, 2], ['Swirl Spell', 120000, 3], ['Storm Stir', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Stirring x' + x, tap: x, cost: c, icon: ICON.coin, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Lab Notes', 5e4, 1.1], ['Guild Seal', 5e6, 1.15], ['Arcane Fame', 5e8, 1.2], ['Legend Lore', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All magic +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.star, req: S => S.tot > c / 5 }));
const found = S => S.x.found.length;
const brewCost = S => 100 * Math.pow(4, found(S));
let sel = [], bubbles = [], bubT = 20, brewFx = 0, lastBrew = null;
const brewTab = {
  n: 'BREW', badge: S => S.c >= brewCost(S) && found(S) < POTIONS.length,
  f: () => {
    const S = IDLE.S(), Y = IDLE.PANEL_Y; PP.rect(0, Y, 240, 14, '#3a2a1a'); PP.text('POTIONS ' + found(S) + '/' + POTIONS.length + '  (+15% EACH)', 6, Y + 4, { c: '#ffd23f' });
    INGS.forEach((g, i) => { const x = 4 + i * 39, y = Y + 17, open = ingOpen(S, i), on = sel.includes(i);
      PP.box(x, y, 36, 30, on ? '#ffd23f' : open ? '#f4ead2' : '#8a7a9a', '#3a2a1a'); PP.x.drawImage(open ? g.i : PP.tint(g.i, '#5a4a6a'), x + 10, y + 3); PP.text(open ? g.n.slice(0, 5) : '?', x + 18, y + 21, { a: 'c', c: '#2b1d14' });
      if (PP.tapped(x, y, 36, 30)) { if (!open) IDLE.toast('Build a ' + I_name(UNLOCK[i]) + ' to unlock', '#fff'); else { PP.sfx('click'); if (sel.length >= 2) sel = []; sel.push(i); } } });
    const y2 = Y + 52; PP.box(4, y2, 22, 22, '#2e2050', '#000'); PP.box(30, y2, 22, 22, '#2e2050', '#000'); PP.text('+', 28, y2 + 8, { a: 'c', c: '#fff' });
    sel.forEach((s, i) => PP.x.drawImage(INGS[s].i, 7 + i * 26, y2 + 3));
    const c = brewCost(S); if (PP.button('BREW ' + PP.fmt(c), 58, y2, 90, 22, { disabled: sel.length < 2 || S.c < c, fill: '#c98cff', hover: '#ddb3ff', dark: '#7e57c2' })) brew(S);
    if (lastBrew) PP.text(lastBrew, 152, y2 + 8, { c: '#ffd23f' });
    const rows = POTIONS.map((p, i) => S.x.found.includes(i) ? { icon: p.icon, title: p.n, sub: INGS[p.a].n + ' + ' + INGS[p.b].n, sub2: '+15% all magic' } : { icon: PP.tint(p.icon, '#3a2a5a'), title: '???', sub: 'Hint: ' + p.h });
    IDLE.list('brew', rows, 78);
  }
};
const I_name = id => (gens.find(g => g.id === id) || {}).name || '';
function brew(S) {
  const c = brewCost(S); if (sel.length < 2 || !IDLE.spend(c)) return;
  const i = findPotion(sel[0], sel[1]); brewFx = 1.2;
  if (i >= 0 && !S.x.found.includes(i)) { S.x.found.push(i); PP.sfx('win'); IDLE.toast('NEW: ' + POTIONS[i].n + '!', '#c98cff'); PP.burst(120, 120, 30, ['#c98cff', '#7fe3ff', '#ffd23f'], 90); lastBrew = 'NEW!'; }
  else if (i >= 0) { IDLE.earn(c * .5); PP.sfx('coin'); IDLE.toast('Already known: half refund', '#fff'); lastBrew = 'KNOWN'; }
  else { IDLE.earn(c * .25); PP.sfx('lose'); IDLE.toast('Murky sludge... try again', '#9e9e9e'); lastBrew = 'SLUDGE'; }
  sel = [];
}
const goals = [
  { t: 'Stir the cauldron 15 times', test: S => S.taps >= 15, r: 30 },
  { t: 'Hire 5 apprentices', test: S => IDLE.owned('appr') >= 5, r: 100 },
  { t: 'Discover a potion', test: S => found(S) >= 1, r: 300 },
  { t: 'Pop a magic bubble', test: S => S.x.pops >= 1, r: 800 },
  { t: 'Discover 3 potions', test: S => found(S) >= 3, r: 3000 },
  { t: 'Open a crystal mine', test: S => IDLE.owned('crystal') >= 1, r: 20000 },
  { t: 'Discover 6 potions', test: S => found(S) >= 6, r: 1e5 },
  { t: 'Make 1K magic per second', test: S => IDLE.rate() >= 1000, r: 5e5 },
  { t: 'Discover 10 potions', test: S => found(S) >= 10, r: 1e7 },
  { t: 'Build a wizard tower', test: S => IDLE.owned('tower') >= 1, r: 1e9 },
  { t: 'Start a new tower', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Discover all 15 potions', test: S => found(S) >= 15, r: 1e11 },
];
const MUS_G = PP.genSong('potion-lab', true);
function update(dt, S) { PP.playSong(MUS_G);
  bubT -= dt; if (bubT <= 0) { bubT = PP.rnd(30, 60); bubbles.push({ x: 120 + PP.rnd(-20, 20), y: 100, t: 0 }); }
  bubbles.forEach(b => { b.t += dt; b.y -= 10 * dt; b.x += Math.sin(b.t * 2) * .4; }); bubbles = bubbles.filter(b => b.y > -10);
  if (brewFx > 0) brewFx -= dt;
}
function tap(x, y, S) {
  for (const b of bubbles) if (Math.hypot(x - b.x, y - b.y) < 12) { const v = Math.max(IDLE.rate() * 60, IDLE.tapValue() * 25); IDLE.earn(v, b.x, b.y + 20); S.x.pops++; PP.sfx('win'); PP.burst(b.x, b.y + 26, 20, ['#c98cff', '#fff', '#7fe3ff'], 70); IDLE.toast('Magic bubble! +' + PP.fmt(v), '#c98cff'); bubbles = bubbles.filter(o => o !== b); return; }
  IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('pop'); PP.burst(120, 26 + 108, 6, ['#5fd35f', '#c98cff', '#fff'], 50);
}
function scene(g, W, H, S) {
  PP.rect(0, 0, W, H, '#2a2040'); for (let y = 0; y < 120; y += 8) for (let x = (y / 8 % 2) * 8; x < W; x += 16) PP.rect(x, y, 15, 7, '#30264a');
  /* window with moon */
  PP.rect(14, 14, 34, 44, '#5e3a17'); PP.rect(17, 17, 28, 38, '#1a1440'); PP.rect(28, 24, 8, 8, '#fff6c8'); PP.rect(30 , 24, 6, 6, '#1a1440'); PP.rect(22, 40, 1, 1, '#fff'); PP.rect(38, 46, 1, 1, '#fff'); PP.rect(30, 17, 2, 38, '#5e3a17');
  /* shelves */
  [[180, 24], [180, 52]].forEach(([x, y], r) => { PP.rect(x, y + 14, 56, 3, '#8a5a2b'); S.x.found.filter((_, i) => i % 2 === r).slice(0, 7).forEach((pi, j) => g.drawImage(POTIONS[pi].icon, x + j * 8 - 2, y - 2)); });
  if (IDLE.owned('book')) for (let i = 0; i < 6; i++) PP.rect(60 + i * 6, 40, 5, 12, ['#d9534f', '#3f7ad9', '#ffd23f', '#4caf50', '#7e57c2', '#ff9a3c'][i]);
  if (IDLE.owned('book')) PP.rect(58, 52, 40, 3, '#8a5a2b');
  if (IDLE.owned('owl')) { g.drawImage(ICON.owl, 150, 60); PP.rect(148, 76, 22, 3, '#8a5a2b'); }
  /* floor */
  PP.rect(0, 120, W, H - 120, '#3a2a5a'); for (let x = 0; x < W; x += 20) PP.rect(x, 120, 1, H, '#2e2050');
  /* cauldron */
  const cx = 120, cy = 130, col = brewFx > 0 ? '#c98cff' : '#5fd35f';
  PP.rect(cx - 30, cy + 20, 60, 6, '#ff9a3c'); PP.rect(cx - 24, cy + 18, 48, 4, '#ffd23f');
  PP.rect(cx - 28, cy - 10, 56, 30, '#2b2b2b'); PP.rect(cx - 32, cy - 6, 64, 20, '#2b2b2b'); PP.rect(cx - 30, cy - 14, 60, 6, '#444');
  PP.rect(cx - 26, cy - 12, 52, 4, col); for (let i = 0; i < 5; i++) { const bx = cx - 22 + i * 11, by = cy - 14 - Math.abs(Math.sin(PP.time * 3 + i)) * 4; PP.rect(bx, by, 3, 3, col); }
  for (let i = 0; i < 3; i++) { g.globalAlpha = .35; const t = (PP.time * .6 + i / 3) % 1; PP.rect(cx - 10 + Math.sin(t * 6 + i) * 8, cy - 20 - t * 60, 10 - t * 6, 8 - t * 5, col); g.globalAlpha = 1; }
  /* wizard */
  const bob = Math.sin(PP.time * 2) * 1; PP.rect(cx + 40, 96 + bob, 14, 28, '#7e57c2'); PP.rect(cx + 42, 88 + bob, 10, 9, '#f2c7a1'); PP.rect(cx + 40, 80 + bob, 14, 9, '#5a3f9a'); PP.rect(cx + 44, 72 + bob, 6, 9, '#5a3f9a'); PP.rect(cx + 46, 68 + bob, 3, 5, '#5a3f9a'); PP.rect(cx + 42, 96 + bob, 10, 8, '#e8e0ff'); PP.rect(cx + 44, 91 + bob, 1, 1, '#000'); PP.rect(cx + 49, 91 + bob, 1, 1, '#000');
  PP.rect(cx + 30, 100 + bob, 12, 2, '#8a5a2b');
  bubbles.forEach(b => { PP.rect(b.x - 6, b.y - 6, 12, 12, 'rgba(201,140,255,.5)'); PP.rect(b.x - 4, b.y - 8, 8, 16, 'rgba(201,140,255,.5)'); PP.rect(b.x - 3, b.y - 4, 2, 2, '#fff'); PP.rect(b.x - 1, b.y - 1, 2, 2, '#ffd23f'); });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(16, 70 + b, 76, 14, '#fff', '#2b1d14'); PP.text('TAP TO STIR', 54, 74 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'potion-lab', title: 'POTION LAB', cur: 'magic', curIcon: ICON.coin, color: '#e8e0ff', bg: '#1d1530', barColor: '#3a2a5a', panelColor: '#4a3a6a', rowColor: '#efe8fa', iconBg: '#cfc0ea', goalIcon: ICON.star, upIcon: ICON.book,
  intro: ['Tap to stir the cauldron.', 'In the BREW tab, mix two', 'ingredients to discover', 'secret potions. Each one', 'makes your lab stronger!'],
  gens, ups, goals, tabs: [brewTab], state: { found: [], pops: 0 },
  mult: S => 1 + found(S) * .15,
  pres: { name: 'Start a new tower', btn: 'NEW TOWER', cur: 'wisdom', icon: ICON.star, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ found: S.x.found, pops: S.x.pops }),
  scene, tapScene: tap, update,
});

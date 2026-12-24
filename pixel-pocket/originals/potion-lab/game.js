/* Potion Lab - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
    const S = IDLE.S(), Y = IDLE.PANEL_Y; PP.rect(0, Y, 240, 14, '#24285c'); PP.text('POTIONS ' + found(S) + '/' + POTIONS.length + '  (+15% EACH)', 6, Y + 4, { c: '#ffd23f' });
    INGS.forEach((g, i) => { const x = 4 + i * 39, y = Y + 17, open = ingOpen(S, i), on = sel.includes(i);
      PP.box(x, y, 36, 30, on ? '#ffd23f' : open ? '#f4ead2' : '#8a7a9a', '#3a2a1a'); PP.x.drawImage(open ? g.i : PP.tint(g.i, '#5a4a6a'), x + 10, y + 3); PP.text(open ? g.n.slice(0, 5) : '?', x + 18, y + 21, { a: 'c', c: '#2b1d14' });
      if (PP.tapped(x, y, 36, 30)) { if (!open) IDLE.toast('Build a ' + I_name(UNLOCK[i]) + ' to unlock', '#fff'); else { PP.sfx('click'); if (sel.length >= 2) sel = []; sel.push(i); } } });
    const y2 = Y + 52; PP.box(4, y2, 22, 22, '#24285c', K, '#7a8ad8'); PP.box(30, y2, 22, 22, '#24285c', K, '#7a8ad8'); PP.text('+', 28, y2 + 8, { a: 'c', c: '#fff' });
    sel.forEach((s, i) => PP.x.drawImage(INGS[s].i, 7 + i * 26, y2 + 3));
    const c = brewCost(S); if (PP.button('BREW ' + PP.fmt(c), 58, y2, 90, 22, { disabled: sel.length < 2 || S.c < c, fill: '#c98cff', dark: '#7e57c2' })) brew(S);
    if (lastBrew) PP.text(lastBrew, 152, y2 + 8, { c: '#ffd23f' });
    const rows = POTIONS.map((p, i) => S.x.found.includes(i) ? { icon: p.icon, title: p.n, sub: INGS[p.a].n + ' + ' + INGS[p.b].n, sub2: '+15% all magic' } : { icon: PP.tint(p.icon, '#3a2a5a'), title: '???', sub: 'Hint: ' + p.h });
    IDLE.list('brew', rows, 78);
  }
};
const I_name = id => (gens.find(g => g.id === id) || {}).name || '';
function brew(S) {
  const c = brewCost(S); if (sel.length < 2) return; if (!sel.every(i => ingOpen(S, i))) { sel = []; return; } if (!IDLE.spend(c)) return;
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
  still('pl', c => { Q(c, 0, 0, 720, 366, '#4a3a88'); for (let y = 0, r = 0; y < 366; y += 27, r++) for (let x = -(r % 2) * 30; x < 720; x += 60) { const v = (x * 7 + y * 3 + 9000) % 5; Q(c, x + 2, y + 2, 56, 23, ['#5e4aa6', '#6650ae', '#5a46a0', '#7058ba', '#6450aa'][v | 0]); Q(c, x + 2, y + 2, 56, 4, '#8a74d4'); Q(c, x + 2, y + 22, 56, 3, '#46367e'); }
    const G = c.createRadialGradient(360, 330, 40, 360, 330, 420); G.addColorStop(0, 'rgba(120,255,160,.25)'); G.addColorStop(1, 'rgba(20,10,60,.35)'); c.fillStyle = G; c.fillRect(0, 0, 720, 366);
    Q(c, 0, 360, 720, 132, K); for (let r = 0, y = 363; r < 3; r++) { const h = [30, 42, 57][r]; for (let x = -(r % 2) * 45; x < 720; x += 90) { Q(c, x + 2, y + 1, 86, h - 3, (x / 45 + r) % 4 ? '#8a5ab8' : '#9a6ac8'); Q(c, x + 2, y + 1, 86, 4, '#c08aec'); } y += h; }
    el(c, 93, 108, 60, 76, K); Q(c, 33, 108, 120, 72, K); el(c, 93, 108, 55, 70, '#c87a40'); Q(c, 38, 108, 110, 68, '#c87a40'); el(c, 93, 108, 46, 60, '#2a2a7a'); Q(c, 47, 108, 92, 60, '#2a2a7a'); el(c, 108, 84, 22, 22, '#fff6c8'); el(c, 99, 78, 18, 18, '#2a2a7a'); for (const [x, y] of [[62, 90], [74, 140], [120, 136], [98, 154], [58, 120]]) { Q(c, x - 3, y, 7, 1, '#ffffff'); Q(c, x, y - 3, 1, 7, '#ffffff'); } Q(c, 91, 44, 5, 128, '#c87a40'); Q(c, 47, 116, 92, 5, '#c87a40'); Q(c, 28, 176, 130, 12, K); Q(c, 31, 178, 124, 7, '#ffc88a');
    for (const y of [114, 198]) { Q(c, 534, y, 186, 14, K); Q(c, 537, y + 2, 180, 8, '#d8904a'); Q(c, 537, y + 2, 180, 3, '#ffd098'); for (const x of [552, 694]) { Q(c, x, y + 12, 9, 14, K); Q(c, x + 2, y + 12, 5, 11, '#a8602c'); } } });
  [[180, 24], [180, 52]].forEach(([x, y], r) => { S.x.found.filter((_, i) => i % 2 === r).slice(0, 7).forEach((pi, j) => g.drawImage(POTIONS[pi].icon, x + j * 8 - 2, y - 2)); });
  if (IDLE.owned('book')) { for (let i = 0; i < 6; i++) { const h = 11 + (i * 5) % 4; PP.rect(60 + i * 6, 52 - h, 6, h, K); PP.rect(60.6 + i * 6, 52.6 - h, 4.8, h, ['#ff5a5a', '#5a9aff', '#ffd23f', '#5ad05a', '#a87af0', '#ff9a3c'][i]); PP.rect(60.6 + i * 6, 54.6 - h, 4.8, 1.2, '#fff0b0'); } PP.rect(57, 52, 42, 5, K); PP.rect(58, 52.7, 40, 3, '#d8904a'); }
  if (IDLE.owned('owl')) { PP.rect(147, 75, 24, 5, K); PP.rect(148, 75.7, 22, 3, '#d8904a'); g.drawImage(ICON.owl, 150, 60 + Math.sin(PP.time * 2) * .5); }
  for (const x of [68, 172]) { PP.rect(x - 2, 92, 4, 14, K); PP.rect(x - 1, 92, 2, 13, '#c87a40'); ART.glow(x, 88, 22, '#ffb04a', .45); ART.flame(x, 93, .55, PP.time * .7 + x); }
  const cx = 120, cy = 130, col = brewFx > 0 ? '#d89aff' : '#6af07a';
  ART.glow(cx, cy - 16, 60, col, .5); ART.glow(cx, cy + 18, 44, '#ff9a3a', .8); ART.shade(cx, cy + 27, 40, 4, .5); for (let i = 0; i < 6; i++) ART.flame(cx - 25 + i * 10, cy + 28, .8 + (i % 2) * .25, PP.time * .7 + i * 1.7); 
  g.drawImage(art('plc', 210, 132, c => { for (const [a, b] of [[30, 164], [180, 46]]) ln(c, a, 124, b, 112, K, 13); for (const [a, b] of [[30, 164], [180, 46]]) ln(c, a, 124, b, 112, '#a8602c', 7); for (const x of [50, 160]) { Q(c, x - 7, 96, 15, 24, K); Q(c, x - 4, 96, 8, 21, '#5a5a88'); } el(c, 105, 66, 97, 48, K); el(c, 105, 65, 92, 43, '#4a4a78'); el(c, 105, 78, 84, 28, '#3a3a64'); el(c, 60, 60, 18, 22, '#7a7ab0'); el(c, 54, 52, 8, 9, '#b8b8e8'); el(c, 105, 28, 99, 21, K); el(c, 105, 27, 94, 17, '#6a6a9c'); el(c, 105, 24, 94, 14, '#8a8abc'); el(c, 105, 27, 82, 12, K); for (const x of [6, 204]) { el(c, x, 56, 10, 14, K); el(c, x, 56, 5, 8, '#8a8abc'); } }), cx - 35, cy - 20, 70, 44);
  g.fillStyle = ART.mix(col, '#103040', .3); g.beginPath(); g.ellipse(cx, cy - 10.6, 26.4, 3.6, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy - 11.2, 25.4, 3, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy - 11.2, 15, 1.7, 0, PP.time * 3, PP.time * 3 + 3.6); g.stroke();
  for (let i = 0; i < 6; i++) { const u = (PP.time * .9 + i * .37) % 1, bx = cx - 21 + (i * 17) % 43, r = 1 + u * 2.6; if (u < .9) { ART.puff(bx, cy - 11.4 - u * 5, r + .8, K); ART.puff(bx, cy - 11.4 - u * 5, r, col); ART.puff(bx - r * .3, cy - 11.8 - u * 5 - r * .3, r * .3, '#ffffff'); } else ART.puff(bx, cy - 17, 4, 'rgba(255,255,255,.4)'); }
  for (let i = 0; i < 5; i++) { const t = (PP.time * .35 + i / 5) % 1; g.globalAlpha = .4 * (1 - t); ART.puff(cx - 8 + i * 4 + Math.sin(t * 6 + i) * 9, cy - 20 - t * 66, 4 + t * 9, ART.mix(col, '#ffffff', .4)); } g.globalAlpha = 1;
  const bob = Math.sin(PP.time * 2), sp = Math.sin(PP.time * 3) * 9; ART.shade(cx + 48, 127, 11, 2, .4); ln(g, cx + 40, 103 + bob, cx + 12 + sp, cy - 11, K, 4); ln(g, cx + 40, 103 + bob, cx + 12 + sp, cy - 11, '#d8904a', 2.2); ART.put(art('plw', 108, 192, c => { tri(c, [[54, 74], [92, 184], [16, 184]], K); Q(c, 24, 110, 60, 76, K); tri(c, [[54, 80], [86, 181], [22, 181]], '#8a5ae0'); Q(c, 28, 112, 52, 69, '#8a5ae0'); Q(c, 28, 112, 10, 69, '#b890ff'); Q(c, 25, 172, 58, 9, '#ffd23f'); for (const [x, y] of [[46, 160], [68, 148], [60, 168]]) { Q(c, x - 3, y, 7, 2, '#ffe95a'); Q(c, x - 1, y - 3, 2, 8, '#ffe95a'); } ln(c, 34, 112, 12, 100, K, 19); ln(c, 34, 112, 13, 101, '#a478f0', 12); el(c, 9, 98, 7, 7, K); el(c, 9, 98, 5, 5, '#f8d0a8'); el(c, 54, 82, 25, 22, K); el(c, 54, 82, 22, 19, '#f8d0a8'); el(c, 54, 106, 23, 27, K); el(c, 54, 105, 20, 24, '#ffffff'); el(c, 54, 91, 21, 8, '#ffffff'); el(c, 46, 108, 3, 14, '#d8d0f0'); el(c, 61, 112, 3, 12, '#d8d0f0'); el(c, 43, 78, 3, 4, K); el(c, 62, 78, 3, 4, K); el(c, 53, 86, 6, 4, '#ffa890'); el(c, 54, 62, 37, 9, K); el(c, 54, 61, 33, 6, '#8a5ae0'); tri(c, [[28, 62], [80, 62], [70, 2]], K); tri(c, [[33, 58], [75, 58], [68, 10]], '#8a5ae0'); tri(c, [[33, 58], [45, 58], [66, 14]], '#b890ff'); Q(c, 32, 50, 45, 8, '#ffd23f'); }), cx + 48, 97 + bob, .3334);
  bubbles.forEach(b => { ART.glow(b.x, b.y, 16, '#e0a0ff', .7); g.fillStyle = 'rgba(224,170,255,.6)'; g.beginPath(); g.arc(b.x, b.y, 8, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke(); ART.star(b.x, b.y, 1, .55); ART.puff(b.x - 3, b.y - 4, 1.6, '#ffffff'); });
  if (S.taps < 3) { const b = Math.sin(PP.time * 5) * 2; PP.box(16, 70 + b, 76, 14, '#fff', '#2b1d14'); PP.text('TAP TO STIR', 54, 74 + b, { a: 'c', c: '#2b1d14' }); }
}
IDLE.start({
  key: 'potion-lab', title: 'POTION LAB', cur: 'magic', curIcon: ICON.coin, color: '#e8e0ff', bg: '#1d1530', barColor: '#7a4ac8', panelColor: '#4a3a6a', rowColor: '#efe8fa', iconBg: '#cfc0ea', goalIcon: ICON.star, upIcon: ICON.book,
  intro: ['Tap to stir the cauldron.', 'In the BREW tab, mix two', 'ingredients to discover', 'secret potions. Each one', 'makes your lab stronger!'],
  gens, ups, goals, tabs: [brewTab], state: { found: [], pops: 0 },
  mult: S => 1 + found(S) * .15,
  pres: { name: 'Start a new tower', btn: 'NEW TOWER', cur: 'wisdom', icon: ICON.star, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ found: S.x.found, pops: S.x.pops }),
  onReset: () => { sel = []; },
  scene, tapScene: tap, update,
});

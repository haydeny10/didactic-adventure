/* Whisker Wharf - an original Pixel Pocket idle game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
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
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text('FISH BOOK ' + known(S) + '/13  (+5% EACH)', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = [{ icon: ICON.rod, title: 'Fishing Rod  LV ' + S.x.rod, sub: 'Rarer fish bite more,', sub2: 'bite time +' + (S.x.rod * 0.1).toFixed(1), btn: S.x.rod >= 10 ? 'MAX' : PP.fmt(rodCost(S)), dis: S.c < rodCost(S) || S.x.rod >= 10, act: () => { const c = rodCost(S); if (S.x.rod < 10 && IDLE.spend(c)) { S.x.rod++; PP.sfx('power'); } } }];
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
const ctA = k => art('wwc' + k, 66, 84, c => { const f = '#5a5a80', l = '#8a8ab8'; for (const s of [-1, 1]) { tri(c, [[33 + s * 8, 24], [33 + s * 24, 2], [33 + s * 25, 32]], K); tri(c, [[33 + s * 12, 22], [33 + s * 21, 9], [33 + s * 21, 28]], '#ff9ab0'); } el(c, 33, 62, 22, 22, K); el(c, 33, 62, 19, 19, f); el(c, 33, 66, 11, 14, '#e8e8fa'); el(c, 24, 80, 9, 5, K); el(c, 42, 80, 9, 5, K); el(c, 24, 79, 7, 3, l); el(c, 42, 79, 7, 3, l); el(c, 33, 34, 26, 21, K); el(c, 33, 34, 23, 18, f); el(c, 24, 24, 9, 4, l); el(c, 33, 42, 11, 8, '#e8e8fa'); for (const s of [-1, 1]) { el(c, 33 + s * 11, 33, 7, k ? 8 : 7, K); el(c, 33 + s * 11, 33, 5, k ? 6 : 5, '#ffe95a'); el(c, 33 + s * 11, 33, 2, k ? 4 : 4, K); el(c, 33 + s * 11 - 1, 31, 1, 1, '#fff'); } el(c, 33, 40, 3, 2, '#ff8aa0'); if (k) { el(c, 33, 46, 4, 4, K); el(c, 33, 47, 2, 2, '#ff6a8a'); } else { ln(c, 29, 45, 33, 43, K, 2); ln(c, 33, 43, 37, 45, K, 2); } Q(c, 9, 12, 48, 8, K); el(c, 33, 12, 18, 11, K); el(c, 33, 12, 15, 8, '#ff5a5a'); Q(c, 12, 14, 42, 4, '#ffd23f'); });
function scene(g, W, H, S) {
  still('ww', c => { ART.sky(c, 0, 0, 720, 216, '#ff8a8a', '#ffe8a8', 14); el(c, 540, 100, 46, 46, '#fff8d0'); const hl = (y, a, k, f, l) => { for (let x = 0; x < 720; x += 3) { const v = y + Math.sin(x * k) * a + Math.sin(x * k * 2.3 + 1) * a * .4; Q(c, x, v, 3, 220 - v, f); Q(c, x, v, 3, 4, l); } }; hl(140, 16, .014, '#c87a9a', '#e8a0b0'); hl(172, 10, .02, '#5aa87a', '#8ad89a'); for (let x = 10; x < 720; x += 38) { const h = 34 + (x * 7) % 22, y = 212; tri(c, [[x - 3, y], [x + 14, y - h - 6], [x + 31, y]], K); tri(c, [[x, y], [x + 14, y - h], [x + 28, y]], '#2f8a5a'); tri(c, [[x, y], [x + 14, y - h], [x + 14, y]], '#5ac07a'); } ART.sky(c, 0, 210, 720, 282, '#3fa8e8', '#1c4ca8', 16); Q(c, 0, 208, 720, 5, '#fff0d0'); for (let k = 0; k < 7; k++) Q(c, 500 + (k % 2) * 14, 220 + k * 13, 80 - k * 9, 4, 'rgba(255,240,180,.6)'); for (let k = 0; k < 14; k++) { const x = (k * 97) % 700, y = 400 + (k * 31) % 90; el(c, x, y, 20, 7, 'rgba(12,40,110,.3)'); } });
  for (let i = 0; i < 24; i++) PP.rect(((i * 47 + PP.time * (4 + i % 3)) % (W + 16)) - 14, WATER_Y + 6 + (i * 13) % 84, 9 + i % 3 * 3, 1, i % 3 ? 'rgba(200,240,255,.4)' : 'rgba(255,255,255,.65)');
  if (IDLE.owned('light')) { g.drawImage(art('wwl', 60, 186, c => { tri(c, [[14, 40], [46, 40], [56, 186], [4, 186]], K); tri(c, [[17, 42], [43, 42], [52, 184], [8, 184]], '#ffffff'); for (const y of [54, 102, 150]) Q(c, 14 - (y - 54) * .06, y, 32 + (y - 54) * .12, 24, '#ff5a5a'); Q(c, 8, 34, 44, 9, K); Q(c, 15, 12, 30, 24, K); Q(c, 18, 15, 24, 19, '#ffe95a'); tri(c, [[8, 14], [30, -4], [52, 14]], K); tri(c, [[14, 12], [30, 0], [46, 12]], '#ff5a5a'); }), 209, 9, 20, 62); ART.glow(219, 17, 24, '#ffe95a', .7); g.globalAlpha = .2; const a9 = Math.sin(PP.time * .6) * .5; tri(g, [[219, 17], [219 - 150, 17 + a9 * 60 - 14], [219 - 150, 17 + a9 * 60 + 14]], '#fff4b0'); g.globalAlpha = 1; }
  if (IDLE.owned('boat')) { const bx = 162 + Math.sin(PP.time * .5) * 20, by = 100 + Math.sin(PP.time * 2); ART.put(art('wwb', 108, 78, c => { Q(c, 50, 0, 6, 54, K); tri(c, [[56, 2], [92, 42], [56, 44]], K); tri(c, [[58, 8], [86, 39], [58, 41]], '#fff8ec'); tri(c, [[48, 10], [48, 44], [24, 42]], K); tri(c, [[46, 18], [46, 41], [30, 40]], '#ff8a6a'); tri(c, [[0, 48], [108, 48], [90, 76], [18, 76]], K); tri(c, [[5, 51], [103, 51], [87, 73], [21, 73]], '#d8783c'); Q(c, 8, 51, 92, 6, '#ffc08a'); }), bx, by - 8, .3334, { rot: Math.sin(PP.time * 1.6) * .05 }); for (let k = -2; k < 3; k++) ART.puff(bx + k * 6, by + 4.4, 2, 'rgba(255,255,255,.8)'); }
  if (IDLE.owned('koi')) for (let i = 0; i < 3; i++) { const t = PP.time * .7 + i * 2.1, kx = 124 + Math.cos(t) * 40, ky = 142 + Math.sin(t) * 10, a = Math.atan2(Math.cos(t) * 10, -Math.sin(t) * 40); g.save(); g.translate(kx, ky); g.rotate(a); tri(g, [[-4, 0], [-11, -4], [-11, 4]], K); g.fillStyle = K; g.beginPath(); g.ellipse(0, 0, 7.4, 3.6, 0, 0, 7); g.fill(); tri(g, [[-5, 0], [-9.6, -2.4], [-9.6, 2.4]], ['#ffffff', '#ff9a3a', '#ff6a5a'][i]); g.fillStyle = ['#ffffff', '#ff9a3a', '#ff6a5a'][i]; g.beginPath(); g.ellipse(0, 0, 6.2, 2.5, 0, 0, 7); g.fill(); ART.puff(1, -.4, 1.6, ['#ff7a3a', '#ffffff', '#ffd23f'][i]); PP.rect(3.6, -1.4, 1, 1, K); PP.rect(3.6, .6, 1, 1, K); g.restore(); }
  g.drawImage(art('wwd', 228, 180, c => { for (const x of [18, 96, 174]) { Q(c, x - 3, 24, 21, 156, K); Q(c, x, 24, 15, 153, '#a8602c'); Q(c, x, 24, 5, 153, '#d8904a'); } Q(c, -4, 0, 226, 27, K); Q(c, -4, 3, 222, 20, '#e0985a'); Q(c, -4, 3, 222, 5, '#ffd098'); for (let x = 18; x < 216; x += 30) Q(c, x, 3, 2, 20, '#a8602c'); Q(c, 200, -8, 14, 20, K); Q(c, 203, 0, 8, 10, '#a8602c'); }), 0, CAT_Y + 3, 76, 60);
  if (IDLE.owned('hut')) g.drawImage(art('wwh', 120, 132, c => { Q(c, 8, 52, 100, 80, K); Q(c, 11, 55, 94, 77, '#e8a86a'); for (let y = 68; y < 132; y += 14) Q(c, 11, y, 94, 2, '#b8743c'); tri(c, [[-4, 58], [58, 6], [120, 58]], K); tri(c, [[4, 54], [58, 11], [112, 54]], '#ff6a5a'); tri(c, [[4, 54], [58, 11], [58, 24], [20, 54]], '#ff9a8a'); Q(c, 66, 78, 28, 54, K); Q(c, 69, 81, 22, 51, '#8a4e2c'); el(c, 86, 108, 2, 2, '#ffd23f'); Q(c, 22, 76, 30, 28, K); Q(c, 25, 79, 24, 22, '#ffe27a'); Q(c, 36, 79, 2, 22, K); Q(c, 25, 89, 24, 2, K); }), -8, CAT_Y - 40, 40, 44);
  const bt = line && line.st === 'bite'; ART.shade(CAT_X, CAT_Y + 4, 11, 2, .3); g.strokeStyle = K; g.lineWidth = 6; g.lineCap = 'round'; const ty = Math.sin(PP.time * 3) * 4; const TL = () => { g.beginPath(); g.moveTo(CAT_X - 8, CAT_Y + 1); g.quadraticCurveTo(CAT_X - 17, CAT_Y, CAT_X - 16 + ty * .3, CAT_Y - 9 + ty); g.stroke(); }; TL(); g.strokeStyle = '#5a5a80'; g.lineWidth = 3.4; TL(); g.lineCap = 'butt'; ART.put(ctA(bt ? 1 : 0), CAT_X, CAT_Y - 9 - (bt ? Math.abs(Math.sin(PP.time * 20)) : 0), .3334);
  const tipX = CAT_X + 30, tipY = CAT_Y - 30 + (bt ? 5 : 0); for (const [q, w] of [[K, 4], ['#ffc06a', 2]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(CAT_X + 7, CAT_Y - 3); g.quadraticCurveTo(CAT_X + 18, CAT_Y - 19, tipX, tipY); g.stroke(); } ART.puff(CAT_X + 8, CAT_Y - 3, 3.4, K); ART.puff(CAT_X + 8, CAT_Y - 3, 2.4, '#5a5a80');
  if (line) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tipX, tipY); g.quadraticCurveTo((tipX + line.x) / 2, line.y - 10, line.x, line.y); g.stroke();
    const bob = line.st === 'bite' ? 3 + Math.sin(PP.time * 30) * 2 : Math.sin(PP.time * 3); g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(line.x, line.y + 3, 8 + Math.sin(PP.time * 4), 3, 0, 0, 7); g.stroke(); ART.puff(line.x, line.y + bob, 4.6, K); ART.puff(line.x, line.y + bob, 3.6, '#ffffff'); g.fillStyle = '#ff4a5a'; g.beginPath(); g.arc(line.x, line.y + bob, 3.6, Math.PI, 0); g.fill(); PP.rect(line.x - .8, line.y + bob - 7, 1.6, 4, K);
    if (line.st === 'bite') PP.text('!', line.x, line.y - 26 + Math.sin(PP.time * 14) * 2, { a: 'c', s: 3, c: '#ffd23f', sh: K }); }
  ripples.forEach(r => { g.globalAlpha = 1 - r.t; g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(r.x, r.y, 2 + r.t * 14, 1 + r.t * 5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; });
  if (shown) { const s = shown.s; ART.panel(76, 4, 160, 30, '#fff4dc'); g.drawImage(s.icon, 82, 11); PP.text(s.n, 102, 10, { c: '#2b1d14' }); PP.text(shown.first ? 'NEW!' : 'X' + s.v + ' VALUE', 102, 20, { c: shown.first ? '#d9534f' : '#3f7a35' }); }
  if (streak > 1) { ART.panel(4, 4, 62, 14, '#24285c'); PP.text('STREAK ' + streak, 34, 7, { a: 'c', c: '#ffd23f' }); }
  if (S.x.caught < 2 && !line) { const b = Math.sin(PP.time * 5) * 2; ART.panel(80, 110 + b, 150, 24, '#ffffff'); PP.text('TAP THE WATER TO CAST,', 155, 114 + b, { a: 'c', c: '#2b1d14' }); PP.text('THEN TAP FAST ON  ! ', 155, 123 + b, { a: 'c', c: '#d9534f' }); }
  if (line && line.st === 'wait' && S.x.caught < 2) PP.text('WAIT FOR IT...', 155, 120, { a: 'c', c: '#fff', sh: K });
}
IDLE.start({
  key: 'whisker-wharf', title: 'WHISKER WHARF', cur: 'coins', curIcon: ICON.coin, color: '#ffd23f', bg: '#123044', barColor: '#2f86c8', panelColor: '#3f9ad0', rowColor: '#eaf3f6', iconBg: '#b8d6e2', goalIcon: ICON.paw, upIcon: ICON.rod,
  intro: ['Tap the water to cast.', 'When the bobber shows a !', 'tap again, fast, to reel', 'in a fish. Rare fish pay', 'big and fill your fish book!'],
  gens, ups, goals, tabs: [fishTab], state: { rod: 0, caught: 0, best: 0, book: [] },
  mult: S => 1 + Math.max(0, known(S) - (S.x.book[0] ? 1 : 0)) * .05,
  pres: { name: 'Sail to a new lake', btn: 'SAIL', cur: 'pearls', icon: ICON.koi, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ rod: S.x.rod, caught: S.x.caught, best: S.x.best, book: S.x.book }),
  scene, tapScene: tap, update,
});

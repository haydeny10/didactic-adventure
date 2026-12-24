/* Factory Line - an original Pixel Pocket idle factory game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#1d1a26', w: '#fff', y: '#ffd23f', Y: '#c99a1e', o: '#ff9a3c', r: '#e0503a', e: '#5fd35f', E: '#2e8a3a', b: '#3f7ad9', B: '#22488a', g: '#9e9e9e', G: '#5a5a66', c: '#7fe3ff', p: '#c98cff', s: '#c9925a', S: '#8a5a2e', n: '#f2c7a1' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  gear: S8(['...yy...', '.y.yy.y.', '..yyyy..', 'yyy..yyy', 'yyy..yyy', '..yyyy..', '.y.yy.y.', '...yy...']),
  press: S8(['gggggggg', '...gg...', '...gg...', '..GGGG..', '........', '.rrrrrr.', 'GGGGGGGG', 'G......G']),
  saw: S8(['...gg...', '.g.gg.g.', '..gGGg..', 'ggG..Ggg', '..gGGg..', '.g.gg.g.', '...gg...', '........']),
  paint: S8(['..rr....', '..rr....', '.GGGG...', '.GbbGGG.', '.GbbG.G.', '.GGGG...', '..GG....', '........']),
  weld: S8(['........', '.GG.....', '.GGGg...', '..GGy...', '....yoy.', '....oyo.', '.....y..', '........']),
  arm: S8(['....GGG.', '...G..G.', '..G...y.', '.G......', 'GGG.....', 'GGG.....', 'GGGG....', '........']),
  chip: S8(['.g.g.g..', 'EEEEEEE.', 'gEcEEEEg', 'EEEcEEE.', 'gEEEcEEg', 'EEEEEEE.', '.g.g.g..', '........']),
  oven: S8(['GGGGGGGG', 'GooooooG', 'GoyyyyoG', 'GooooooG', 'GGGGGGGG', 'G.g..g.G', 'GGGGGGGG', '........']),
  robot: S8(['..cccc..', '.cwccwc.', '.cccccc.', '..gggg..', 'gggggggg', 'g.gggg.g', '..g..g..', '..g..g..']),
  rocket: S8(['...ww...', '..wwww..', '..wbbw..', '..wwww..', '.rwwwwr.', 'rr.ww.rr', '...oo...', '...y....']),
  crate: S8(['ssssssss', 'sSssssSs', 'ssSssSss', 'sssSSsss', 'sssSSsss', 'ssSssSss', 'sSssssSs', 'ssssssss']),
  clip: S8(['.GGGGG..', 'Gwwwwwg.', 'Gwbbbwg.', 'Gwwwwwg.', 'Gwbbwwg.', 'Gwwwwwg.', '.GGGGG..', '........']),
  belt: S8(['........', 'GGGGGGGG', 'gGgGgGgG', 'GGGGGGGG', '.G....G.', '.G....G.', '........', '........']),
};
const gens = [
  ['press', 'Toy Press', 15, .3, ICON.press], ['saw', 'Wood Saw', 110, 1.6, ICON.saw], ['paint', 'Paint Booth', 1200, 9, ICON.paint], ['weld', 'Welder', 13000, 50, ICON.weld], ['arm', 'Robot Arm', 140000, 270, ICON.arm],
  ['chip', 'Chip Maker', 1.5e6, 1450, ICON.chip], ['oven', 'Kiln', 2e7, 7900, ICON.oven], ['robot', 'Robot Line', 3.3e8, 44000, ICON.robot], ['rocket', 'Rocket Works', 5.1e9, 260000, ICON.rocket], ['mega', 'Mega Plant', 7.5e10, 1.6e6, ICON.gear]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ITEMS = [['press', '#e0503a'], ['saw', '#c9925a'], ['paint', '#3f7ad9'], ['weld', '#ffd23f'], ['arm', '#9e9e9e'], ['chip', '#5fd35f'], ['oven', '#ff9a3c'], ['robot', '#7fe3ff'], ['rocket', '#fff'], ['mega', '#c98cff']];
const ups = [];
const UN = { press: ['Oiled Gears', 'Steel Dies', 'Turbo Press'], saw: ['Sharp Blades', 'Laser Guides', 'Diamond Saw'], paint: ['Bright Paint', 'Spray Bots', 'Rainbow Mix'], weld: ['Hot Tips', 'Clean Seams', 'Plasma Torch'], arm: ['Grippers', 'Extra Joints', 'Arm Swarm'], chip: ['Clean Room', 'Tiny Wires', 'Quantum Chips'], oven: ['Fire Bricks', 'Hot Air', 'Star Kiln'], robot: ['Bolts', 'Smart Code', 'Robot Pals'], rocket: ['Fins', 'Big Boosters', 'Moon Fuel'], mega: ['Night Shift', 'Mega Belts', 'World Plant'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Work Gloves', 50, 2], ['Crate Hook', 600, 2], ['Magnet Hand', 8000, 2], ['Power Glove', 120000, 3], ['Golden Gloves', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Crate taps x' + x, tap: x, cost: c, icon: ICON.crate, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Belt Grease', 500, 'Faster belt, more crates'], ['Twin Belts', 50000, 'More crates on the belt'], ['Golden Crates', 5e6, 'Gold crates come more often']].forEach(([n, c, d], i) => ups.push({ id: 'belt' + i, name: n, desc: d, cost: c, icon: ICON.belt, req: S => S.tot > c / 4 }));
[['Safety Signs', 5e4, 1.1], ['Lean Lines', 5e6, 1.15], ['Smart Factory', 5e8, 1.2], ['Dream Plant', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All output +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.gear, req: S => S.tot > c / 5 }));
/* contracts: deliver N units of a product (= seconds of that machine's output) */
const unlocked = S => gens.filter(g => IDLE.owned(g.id) > 0);
function newContract(S, slot) {
  const u = unlocked(S); if (!u.length) return null; const g = PP.pick(u), need = PP.ri(30, 90) * (1 + S.x.cdone * .03);
  return { g: g.id, need: Math.round(need), got: 0, pay: 3 + PP.rnd(0, 2), slot };
}
const MUS_G = PP.genSong('factory-line', true);
function update(dt, S) { PP.playSong(MUS_G);
  const C = S.x.con; for (let i = 0; i < 3; i++) { if (!C[i]) C[i] = newContract(S, i); }
  C.forEach(c => { if (c && c.got < c.need && IDLE.owned(c.g) > 0) c.got = Math.min(c.need, c.got + dt * (1 + IDLE.owned(c.g) * .05)); });
  /* belt */
  const sp = 26 * (IDLE.has('belt0') ? 1.5 : 1); belt.off = (belt.off + sp * dt) % 12;
  belt.t -= dt; if (belt.t <= 0) { belt.t = PP.rnd(1.2, 2.4) / (IDLE.has('belt1') ? 1.8 : 1) / (IDLE.has('belt0') ? 1.7 : 1); const u = unlocked(S), it = u.length ? PP.pick(u).id : 'press', gold = Math.random() < (IDLE.has('belt2') ? .1 : .04); belt.items.push({ x: -10, it, gold }); }
  belt.items.forEach(i => i.x += sp * dt); belt.items = belt.items.filter(i => i.x < 250 && !i.dead);
  arm.t += dt; skipT = Math.max(0, skipT - dt);
}
const belt = { off: 0, t: 1, items: [] }, arm = { t: 0 }; let skipT = 0;
const BY = 112;
function tap(x, y, S) {
  const hit = belt.items.find(i => Math.abs(i.x - x) < 12 && Math.abs(BY - 8 - y) < 14);
  if (hit) { hit.dead = 1; const v = IDLE.tapValue() * (hit.gold ? 25 : 3); IDLE.earn(v, hit.x, BY - 20); PP.burst(hit.x, BY - 8 + 26, 12, hit.gold ? ['#ffd23f', '#fff'] : ['#c9925a', '#8a5a2e'], 60); PP.sfx(hit.gold ? 'win' : 'coin'); return; }
  IDLE.earn(IDLE.tapValue(), x, y); PP.sfx('click');
}
function scene(g, W, H, S) {
  still('fl', c => { ART.sky(c, 0, 0, 720, 336, '#6a88d8', '#9ab4ec', 8); for (let x = 0; x < 720; x += 72) { Q(c, x, 0, 3, 336, '#5272c0'); Q(c, x + 3, 0, 3, 336, '#b8ccf8'); for (const y of [60, 300]) { el(c, x + 36, y, 4, 4, '#4a68b4'); } } for (const x of [40, 280, 520]) { Q(c, x, 224, 160, 64, K); Q(c, x + 4, 228, 152, 56, '#c8f0ff'); Q(c, x + 4, 256, 152, 28, '#8ae08a'); tri(c, [[x + 30, 284], [x + 70, 228], [x + 96, 228], [x + 56, 284]], 'rgba(255,255,255,.5)'); Q(c, x + 78, 228, 4, 56, K); }
    Q(c, 0, 0, 720, 42, K); Q(c, 0, 0, 720, 38, '#3a4a9a'); Q(c, 0, 26, 720, 9, '#5a6ec8'); for (let x = 30; x < 720; x += 120) { Q(c, x - 3, 36, 66, 15, K); Q(c, x, 38, 60, 10, '#fff4b0'); tri(c, [[x, 50], [x + 60, 50], [x + 96, 210], [x - 36, 210]], 'rgba(255,250,190,.13)'); }
    Q(c, 0, 330, 720, 162, K); ART.sky(c, 0, 334, 720, 158, '#8a90b8', '#6a70a0', 5); for (let x = -40; x < 720; x += 80) ln(c, x + 40, 334, x, 492, '#5a6090', 3); for (let x = 0; x < 720; x += 40) { tri(c, [[x, 334], [x + 20, 334], [x + 10, 346], [x - 10, 346]], '#ffd23f'); tri(c, [[x + 20, 334], [x + 40, 334], [x + 30, 346], [x + 10, 346]], K); } });
  const show = gens.filter(g => IDLE.owned(g.id) > 0).slice(-6);
  show.forEach((gn, i) => { const x = 8 + i * 38, u = PP.time * 4 + i, bob = Math.sin(u) * 1.5, q = ITEMS.find(t => t[0] === gn.id)[1], q9 = q === '#fff' ? '#ffffff' : q; PP.rect(x + 13, 14, 8, 14, K); PP.rect(x + 14, 14, 6, 14, '#a8b4dc'); PP.rect(x + 14, 14, 2, 14, '#ffffff'); if (Math.sin(PP.time * 6 + i * 2) > 0) { const s = (PP.time * .9 + i * .3) % 1; ART.puff(x + 26 + s * 3, 27 - s * 12, 1.6 + s * 3, 'rgba(255,255,255,' + (.7 - s * .7) + ')'); }
    PP.rect(x - 1, 27, 36, 45, K); PP.rect(x, 28, 34, 43, ART.mix(q9, '#5a62b8', .35)); PP.rect(x, 28, 34, 3, ART.mix(q9, '#ffffff', .6)); PP.rect(x, 67, 34, 4, ART.mix(q9, '#201040', .45)); PP.rect(x + 4, 33, 26, 22, K); PP.rect(x + 5, 34, 24, 20, '#ffe8b8'); PP.rect(x + 5, 34, 24, 2, '#ffffff'); g.drawImage(gn.icon, x + 9, 36 + bob * .6); PP.rect(x + 4, 57, 26, 9, '#24285c'); PP.text('' + IDLE.owned(gn.id), x + 17, 58, { a: 'c', c: '#ffe95a' }); ART.puff(x + 30.4, 30.4, 1.7, K); ART.puff(x + 30.4, 30.4, 1.1, Math.sin(u) > 0 ? '#6af07a' : '#ff5a5a'); for (const o of [4, 26]) { PP.rect(x + o, 72, 4, 40, K); PP.rect(x + o + 1, 72, 2, 40, '#7a84b8'); } });
  if (!show.length) { ART.panel(34, 40, 172, 15, '#24285c'); PP.text('BUY A TOY PRESS TO START!', W / 2, 44.4, { a: 'c', c: '#ffd23f' }); }
  { const a = Math.sin(arm.t * 2) * .5; g.save(); g.translate(212, 79); PP.rect(-7, -8, 14, 10, K); PP.rect(-6, -7, 12, 8, '#7a84b8'); PP.rect(-6, -7, 12, 2, '#c0ccf0'); g.rotate(a); ln(g, 0, 0, 0, 17, K, 8); ln(g, 0, 0, 0, 16, '#ffa03a', 5.4); PP.rect(-2.4, 1, 1.4, 14, '#ffd08a'); ART.puff(0, 0, 4.6, K); ART.puff(0, 0, 3.4, '#ffd23f'); for (const s of [-1, 1]) { ln(g, 0, 16, s * 5, 19, K, 4); ln(g, s * 5, 19, s * 3, 24, K, 4); ln(g, 0, 16, s * 5, 19, '#c8d0ea', 1.8); ln(g, s * 5, 19, s * 3, 23, '#c8d0ea', 1.8); } g.restore(); }
  for (let x = 14; x < W; x += 42) { PP.rect(x, BY + 9, 8, 18, K); PP.rect(x + 1, BY + 9, 6, 17, '#7a84b8'); PP.rect(x + 1, BY + 9, 2, 17, '#b8c4ec'); }
  PP.rect(0, BY - 2, W, 15, K); PP.rect(0, BY - 1, W, 6, '#4a4e80'); for (let x = -12 + belt.off; x < W; x += 12) { tri(g, [[x, BY - 1], [x + 4, BY - 1], [x + 7, BY + 2], [x + 4, BY + 5], [x, BY + 5], [x + 3, BY + 2]], '#ffd23f'); } PP.rect(0, BY + 6, W, 6, '#8a94c4'); PP.rect(0, BY + 6, W, 1.6, '#c8d4f8'); for (let x = 6; x < W; x += 16) { ART.puff(x, BY + 9.4, 2.4, K); const a = belt.off / 6 * 3.14; PP.rect(x + Math.cos(a) * 1.2 - .5, BY + 9.4 + Math.sin(a) * 1.2 - .5, 1, 1, '#ffffff'); }
  belt.items.forEach(i => { const col = (ITEMS.find(t => t[0] === i.it) || ITEMS[0])[1], q = col === '#fff' ? '#ffffff' : col; if (i.gold) ART.glow(i.x, BY - 10, 20, '#ffe27a', .8); ART.put(art('cr' + q + (i.gold ? 1 : 0), 60, 60, c => { const f = i.gold ? '#ffd23f' : '#e0a060', l = i.gold ? '#fff4b0' : '#ffd8a0', d = i.gold ? '#d8901a' : '#a8602c'; Q(c, 2, 2, 56, 56, K); Q(c, 5, 5, 50, 50, f); Q(c, 5, 5, 50, 6, l); Q(c, 5, 49, 50, 6, d); Q(c, 5, 5, 8, 50, l); Q(c, 47, 5, 8, 50, d); el(c, 30, 30, 15, 15, K); el(c, 30, 30, 12, 12, q); el(c, 26, 26, 4, 3, '#ffffff'); }), i.x, BY - 10.6, .3334); if (i.gold) ART.star(i.x + 9, BY - 21, 1, .4 + Math.sin(PP.time * 9) * .12); });
  /* contracts summary */
  const ready = S.x.con.filter(c => c && c.got >= c.need).length;
  PP.box(4, 136, 232, 24, '#24285c', K, '#7a8ad8'); g.drawImage(ICON.clip, 8, 140);
  PP.text(ready ? ready + ' CONTRACT' + (ready > 1 ? 'S' : '') + ' READY!' : 'CONTRACTS DONE: ' + S.x.cdone, 28, 140, { c: ready ? '#5fd35f' : '#fff' }); PP.text('TAP CRATES ON THE BELT', 28, 150, { c: '#c8d0ff' });
}
const conTab = {
  n: 'ORDERS', badge: S => S.x.con.some(c => c && c.got >= c.need),
  f: () => {
    const S = IDLE.S(); const rows = S.x.con.map((c, i) => {
      if (!c) return { icon: ICON.clip, title: 'No order yet', sub: 'Buy a machine first.' };
      const g = IDLE.gen(c.g), done = c.got >= c.need, pay = Math.max(50, IDLE.rate() * 20 * c.pay) * (1 + S.x.cdone * .02);
      return { icon: g.icon, title: c.need + ' × ' + g.name, sub: done ? 'Ready to ship!' : 'Made ' + Math.floor(c.got) + '/' + c.need + '  Pays ' + PP.fmt(pay), bar: c.got / c.need, btn: done ? PP.fmt(pay) : skipT > 0 ? 'SKIP ' + Math.ceil(skipT) : 'SKIP', dis: !done && skipT > 0, btnc: done ? '#5fd35f' : '#9e9e9e',
        act: () => { if (done) { IDLE.earn(pay); S.x.cdone++; PP.sfx('win'); IDLE.toast('Order shipped! +' + PP.fmt(pay), '#5fd35f'); } else { PP.sfx('tick'); skipT = 20; } S.x.con[i] = newContract(S, i); } };
    });
    rows.push({ icon: ICON.gear, title: 'More machines = faster orders', sub: 'Every order shipped pays', sub2: '2% more than the last.' });
    IDLE.list('orders', rows, 0);
  }
};
const goals = [
  { t: 'Buy a toy press', test: S => IDLE.owned('press') >= 1, r: 20 },
  { t: 'Tap 20 times', test: S => S.taps >= 20, r: 100 },
  { t: 'Ship an order', test: S => S.x.cdone >= 1, r: 300 },
  { t: 'Own 10 toy presses', test: S => IDLE.owned('press') >= 10, r: 1000 },
  { t: 'Build a paint booth', test: S => IDLE.owned('paint') >= 1, r: 3000 },
  { t: 'Ship 10 orders', test: S => S.x.cdone >= 10, r: 30000 },
  { t: 'Build a robot arm', test: S => IDLE.owned('arm') >= 1, r: 1e5 },
  { t: 'Ship 50 orders', test: S => S.x.cdone >= 50, r: 1e6 },
  { t: 'Build a robot line', test: S => IDLE.owned('robot') >= 1, r: 1e8 },
  { t: 'Retool the factory', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Build a mega plant', test: S => IDLE.owned('mega') >= 1, r: 1e11 },
];
IDLE.start({
  key: 'factory-line', title: 'FACTORY LINE', cur: 'coins', curIcon: ICON.gear, color: '#ffd23f', bg: '#1d1a26', barColor: '#e8783a', panelColor: '#5a6ec8', rowColor: '#f1eef6', iconBg: '#cfc8dc', goalIcon: ICON.clip, upIcon: ICON.gear,
  intro: ['Tap crates on the belt for', 'coins. Gold crates pay big!', 'Build machines, then fill', 'ORDERS for huge rewards.', 'Grow a giant factory!'],
  gens, ups, goals, tabs: [conTab], state: { con: [null, null, null], cdone: 0 },
  pres: { name: 'Retool the factory', btn: 'RETOOL', cur: 'blueprints', icon: ICON.clip, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ cdone: S.x.cdone, con: [null, null, null] }),
  onReset: () => { belt.items = []; skipT = 0; },
  scene, tapScene: tap, update,
});

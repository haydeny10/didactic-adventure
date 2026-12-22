/* Factory Line - an original Pixel Pocket idle factory game */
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
[['Belt Grease', 500, 'Belt runs faster'], ['Twin Belts', 50000, 'More crates on the belt'], ['Golden Crates', 5e6, 'Gold crates come more often']].forEach(([n, c, d], i) => ups.push({ id: 'belt' + i, name: n, desc: d, cost: c, icon: ICON.belt, req: S => S.tot > c / 4 }));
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
  belt.t -= dt; if (belt.t <= 0) { belt.t = PP.rnd(1.2, 2.4) / (IDLE.has('belt1') ? 1.8 : 1); const u = unlocked(S), it = u.length ? PP.pick(u).id : 'press', gold = Math.random() < (IDLE.has('belt2') ? .1 : .04); belt.items.push({ x: -10, it, gold }); }
  belt.items.forEach(i => i.x += sp * dt); belt.items = belt.items.filter(i => i.x < 250 && !i.dead);
  arm.t += dt;
}
const belt = { off: 0, t: 1, items: [] }, arm = { t: 0 };
const BY = 112;
function tap(x, y, S) {
  const hit = belt.items.find(i => Math.abs(i.x - x) < 12 && Math.abs(BY - 8 - y) < 14);
  if (hit) { hit.dead = 1; const v = IDLE.tapValue() * (hit.gold ? 25 : 3); IDLE.earn(v, hit.x, BY - 20); PP.burst(hit.x, BY - 8 + 26, 12, hit.gold ? ['#ffd23f', '#fff'] : ['#c9925a', '#8a5a2e'], 60); PP.sfx(hit.gold ? 'win' : 'coin'); return; }
  IDLE.earn(IDLE.tapValue(), x, y); PP.sfx('click');
}
function scene(g, W, H, S) {
  PP.rect(0, 0, W, H, '#2a2636'); for (let x = 0; x < W; x += 24) PP.rect(x, 0, 1, 80, '#332e42');
  PP.rect(0, 0, W, 12, '#3a3448'); for (let i = 0; i < 6; i++) { PP.rect(10 + i * 40, 12, 20, 4, '#ffd23f55'); }
  /* machines on back wall */
  const show = gens.filter(g => IDLE.owned(g.id) > 0).slice(-6);
  show.forEach((gn, i) => { const x = 8 + i * 38, bob = Math.sin(PP.time * 4 + i) * 1.5; PP.box(x, 30, 34, 40, '#4a4458', '#1d1a26'); g.drawImage(gn.icon, x + 9, 38 + bob); PP.text('' + IDLE.owned(gn.id), x + 17, 60, { a: 'c', c: '#ffd23f' }); if (Math.sin(PP.time * 6 + i * 2) > .8) PP.rect(x + 14, 26, 3, 3, '#cfd8dc'); });
  if (!show.length) PP.text('BUY A TOY PRESS TO START!', W / 2, 46, { a: 'c', c: '#ffd23f' });
  /* robot arm */
  const ax = 200, a = Math.sin(arm.t * 2) * .5; PP.rect(ax - 4, 74, 8, 8, '#5a5a66'); g.save(); g.translate(ax, 78); g.rotate(a); PP.rect(-2, 0, 4, 18, '#ff9a3c'); PP.rect(-4, 16, 8, 3, '#9e9e9e'); g.restore();
  /* belt */
  PP.rect(0, BY, W, 10, '#5a5a66'); for (let x = -12 + belt.off; x < W; x += 12) PP.rect(Math.round(x), BY + 2, 6, 2, '#3a3448'); PP.rect(0, BY + 10, W, 3, '#1d1a26'); for (let x = 10; x < W; x += 40) { PP.rect(x, BY + 13, 4, 14, '#3a3448'); }
  belt.items.forEach(i => { const col = (ITEMS.find(t => t[0] === i.it) || ITEMS[0])[1]; const x = Math.round(i.x - 8); PP.rect(x, BY - 16, 16, 16, i.gold ? '#ffd23f' : '#c9925a'); PP.rect(x + 1, BY - 15, 14, 14, i.gold ? '#ffe680' : '#d9a56a'); PP.rect(x + 5, BY - 11, 6, 6, col); PP.rect(x, BY - 9, 16, 1, i.gold ? '#c99a1e' : '#8a5a2e'); if (i.gold && Math.sin(PP.time * 10) > 0) PP.rect(x + 13, BY - 19, 2, 2, '#fff'); });
  /* contracts summary */
  const ready = S.x.con.filter(c => c && c.got >= c.need).length;
  PP.box(4, 136, 232, 24, '#1d1a26', '#000'); g.drawImage(ICON.clip, 8, 140);
  PP.text(ready ? ready + ' CONTRACT' + (ready > 1 ? 'S' : '') + ' READY!' : 'CONTRACTS DONE: ' + S.x.cdone, 28, 140, { c: ready ? '#5fd35f' : '#fff' }); PP.text('TAP CRATES ON THE BELT', 28, 150, { c: '#9e9e9e' });
}
const conTab = {
  n: 'ORDERS', badge: S => S.x.con.some(c => c && c.got >= c.need),
  f: () => {
    const S = IDLE.S(); const rows = S.x.con.map((c, i) => {
      if (!c) return { icon: ICON.clip, title: 'No order yet', sub: 'Buy a machine first.' };
      const g = IDLE.gen(c.g), done = c.got >= c.need, pay = Math.max(50, IDLE.rate() * 20 * c.pay) * (1 + S.x.cdone * .02);
      return { icon: g.icon, title: c.need + ' × ' + g.name, sub: done ? 'Ready to ship!' : 'Made ' + Math.floor(c.got) + '/' + c.need + '  Pays ' + PP.fmt(pay), bar: c.got / c.need, btn: done ? PP.fmt(pay) : 'SKIP', btnc: done ? '#5fd35f' : '#9e9e9e',
        act: () => { if (done) { IDLE.earn(pay); S.x.cdone++; PP.sfx('win'); IDLE.toast('Order shipped! +' + PP.fmt(pay), '#5fd35f'); } else PP.sfx('tick'); S.x.con[i] = newContract(S, i); } };
    });
    rows.push({ icon: ICON.gear, title: 'More machines = faster orders', sub: 'Every order shipped pays', sub2: '2% more than the last.' });
    IDLE.list('orders', rows, 0);
  }
};
const goals = [
  { t: 'Buy a toy press', test: S => IDLE.owned('press') >= 1, r: 20 },
  { t: 'Tap 20 crates', test: S => S.taps >= 20, r: 100 },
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
  key: 'factory-line', title: 'FACTORY LINE', cur: 'coins', curIcon: ICON.gear, color: '#ffd23f', bg: '#1d1a26', barColor: '#3a3448', panelColor: '#2a2636', rowColor: '#f1eef6', iconBg: '#cfc8dc', goalIcon: ICON.clip, upIcon: ICON.gear,
  intro: ['Tap crates on the belt for', 'coins. Gold crates pay big!', 'Build machines, then fill', 'ORDERS for huge rewards.', 'Grow a giant factory!'],
  gens, ups, goals, tabs: [conTab], state: { con: [null, null, null], cdone: 0 },
  pres: { name: 'Retool the factory', btn: 'RETOOL', cur: 'blueprints', icon: ICON.clip, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ cdone: S.x.cdone, con: [null, null, null] }),
  scene, tapScene: tap, update,
});

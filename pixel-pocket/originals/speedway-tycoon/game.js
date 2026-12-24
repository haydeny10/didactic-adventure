/* Speedway Tycoon - an original Pixel Pocket idle racing game */
const { R: Q, el, oe, tri, line: ln, art } = EDU, K = '#1a1a2a';
/* a still 240x164 scene picture painted at full detail */
const still = (key, f) => PP.x.drawImage(art(key, 720, 492, f), 0, 0, 240, 164);
const pal = { k: '#151a22', w: '#fff', y: '#ffd23f', Y: '#e0a526', o: '#ff9a3c', r: '#e0503a', R: '#a02a2a', e: '#5fd35f', E: '#2e8a3a', b: '#3f7ad9', B: '#22488a', g: '#9e9e9e', G: '#616161', c: '#7fe3ff', p: '#c98cff', s: '#c9b48a', n: '#f2c7a1' };
const S8 = rows => PP.sprite(rows, pal, 2);
const ICON = {
  cash: S8(['........', 'eeeeeeee', 'eEwwwwEe', 'eEwEEwEe', 'eEwwwwEe', 'eeeeeeee', '........', '........']),
  crew: S8(['..rrr...', '.rnnnr..', '..nkn...', '.rrrrr..', 'rrwrrwr.', '.rrrrr..', '.G...G..', '........']),
  sticker: S8(['.yyyyyy.', 'yrrrrrry', 'yrwwwwry', 'yrwrrwry', 'yrrrrrry', '.yyyyyy.', '........', '........']),
  merch: S8(['.r....r.', 'rrrrrrrr', '.rwwwwr.', '.rwyywr.', '.rwwwwr.', '.rrrrrr.', '........', '........']),
  fans: S8(['.e....b.', 'eee..bbb', '.e.yy.b.', '..yyyy..', '.n.nn.n.', 'nnnnnnnn', '........', '........']),
  tv: S8(['.g...g..', '..g.g...', 'gggggggg', 'gccccccg', 'gcwcccgg', 'gccccccg', 'gggggggg', '........']),
  bus: S8(['........', 'bbbbbbbb', 'bccbccbb', 'bbbbbbbb', 'bbbbbbbb', '.kk..kk.', '.kk..kk.', '........']),
  tunnel: S8(['gggggggg', 'g......g', 'g.ccc..g', 'gccccccg', 'g.ccc..g', 'g......g', 'gggggggg', '........']),
  team: S8(['........', '..rr.bb.', '.rrrrbbb', 'krrkkbbk', '.k..k..k', '........', '........', '........']),
  track: S8(['.gggggg.', 'g......g', 'g.eeee.g', 'g.eeee.g', 'g......g', '.gggggg.', '........', '........']),
  cup: S8(['y.yyyy.y', 'y.yyyy.y', '.yyyyyy.', '..yyyy..', '...yy...', '...yy...', '..yyyy..', '.YYYYYY.']),
  car: S8(['........', '..rrrr..', '.rrccrr.', 'rrrrrrrr', 'rrrrrrrr', '.kk..kk.', '........', '........']),
  engine: S8(['.g.g.g..', 'gggggggg', 'grrrrrrg', 'grgggrrg', 'grrrrrrg', 'gggggggg', '.g....g.', '........']),
  tyre: S8(['..kkkk..', '.kkkkkk.', 'kkggggkk', 'kkg..gkk', 'kkggggkk', '.kkkkkk.', '..kkkk..', '........']),
  wing: S8(['........', 'rrrrrrrr', 'rrrrrrrr', '.g....g.', '.g....g.', '.g....g.', '........', '........']),
  helmet: S8(['..rrrr..', '.rrrrrr.', 'rrcccccr', 'rrcccccr', 'rrrrrrrr', '.rr..rr.', '........', '........']),
};
const gens = [
  ['crew', 'Pit Crew', 15, .3, ICON.crew], ['sticker', 'Sponsor Sticker', 110, 1.6, ICON.sticker], ['merch', 'Merch Stand', 1200, 9, ICON.merch], ['fans', 'Fan Club', 13000, 50, ICON.fans], ['tv', 'TV Deal', 140000, 270, ICON.tv],
  ['bus', 'Team Bus', 1.5e6, 1450, ICON.bus], ['tunnel', 'Wind Tunnel', 2e7, 7900, ICON.tunnel], ['team', 'Second Team', 3.3e8, 44000, ICON.team], ['track', 'Own Racetrack', 5.1e9, 260000, ICON.track], ['cup', 'Racing League', 7.5e10, 1.6e6, ICON.cup]
].map(([id, name, cost, rate, icon]) => ({ id, name, cost, rate, icon }));
const ups = [];
const UN = { crew: ['Fast Wrenches', 'Pit Drills', 'Robot Jacks'], sticker: ['Shiny Decals', 'Big Logos', 'Gold Sponsors'], merch: ['Caps', 'Toy Cars', 'Team Jackets'], fans: ['Flags', 'Fan Days', 'Super Fans'], tv: ['Replays', 'Onboard Cams', 'Prime Time'], bus: ['Bunk Beds', 'Kitchen', 'Party Bus'], tunnel: ['Smoke Tests', 'Laser Scans', 'Super Computer'], team: ['Junior Drivers', 'Academy', 'Dream Team'], track: ['Grandstands', 'Night Lights', 'Banked Turns'], cup: ['Trophy Hall', 'World Tour', 'Hall of Fame'] };
gens.forEach(g => UN[g.id].forEach((n, i) => { const need = [10, 25, 50][i]; ups.push({ id: g.id + i, name: n, desc: g.name + ' x2', gen: g.id, x: 2, cost: g.cost * [12, 60, 400][i] * Math.pow(1.15, need), req: S => IDLE.owned(g.id) >= need }); }));
[['Polish Cloth', 50, 2], ['Torque Wrench', 600, 2], ['Pro Tools', 8000, 2], ['Tune Software', 120000, 3], ['Golden Spanner', 3e6, 3]].forEach(([n, c, x], i) => ups.push({ id: 'tap' + i, name: n, desc: 'Tuning x' + x, tap: x, cost: c, icon: ICON.engine, req: S => S.taps >= [0, 30, 100, 250, 500][i] }));
[['Nitro Tank', 1500, 'Nitro lasts longer'], ['Quick Refill', 1.5e5, 'Nitro recharges faster']].forEach(([n, c, d], i) => ups.push({ id: 'nos' + i, name: n, desc: d, cost: c, icon: ICON.car, req: S => S.x.races >= [2, 10][i] }));
[['Team Colours', 5e4, 1.1], ['Racing Fame', 5e6, 1.15], ['Champions', 5e8, 1.2], ['Living Legends', 5e10, 1.25]].forEach(([n, c, x], i) => ups.push({ id: 'all' + i, name: n, desc: 'All cash +' + Math.round((x - 1) * 100) + '%', all: x, cost: c, icon: ICON.cup, req: S => S.tot > c / 5 }));
const PARTS = [{ id: 'eng', n: 'Engine', i: ICON.engine, c: 60 }, { id: 'tyre', n: 'Tyres', i: ICON.tyre, c: 90 }, { id: 'wing', n: 'Wings', i: ICON.wing, c: 140 }, { id: 'drv', n: 'Driver', i: ICON.helmet, c: 220 }];
const LEAGUES = ['ROOKIE', 'CLUB', 'NATIONAL', 'PRO', 'WORLD', 'LEGEND', 'GALAXY'];
const plv = (S, id) => S.x.parts[id] || 0, pcost = (S, p) => p.c * Math.pow(4.2, plv(S, p.id));
const rating = S => PARTS.reduce((a, p) => a + plv(S, p.id), 0);
const mySpeed = S => 1 + rating(S) * .055;
const rivalSpeed = (S, i) => .92 + S.x.league * .26 + i * .035;
const RACE_GAP = 25, LAPS = 2;
let race = null, nitro = 0, nitroCd = 0, wait = 6;
function startRace(S) { race = { cars: [{ me: 1, p: 0, sp: mySpeed(S), col: '#e0503a' }].concat([0, 1, 2, 3, 4].map(i => ({ p: -.02 * (i + 1), sp: rivalSpeed(S, i) * PP.rnd(.95, 1.05), col: ['#3f7ad9', '#5fd35f', '#ffd23f', '#c98cff', '#fff'][i] }))), done: [], t: 0 }; PP.sfx('power'); }
function finish(S) {
  const place = race.done.indexOf(race.cars[0]) + 1, prizes = [10, 6, 4, 2.5, 1.5, 1], prize = (30 + IDLE.rate() * 12) * prizes[place - 1] * Math.pow(3, S.x.league);
  IDLE.earn(prize); S.x.races++; if (place === 1) { S.x.wins++; S.x.lw++; } S.x.lr++;
  IDLE.toast(['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'][place - 1] + ' PLACE! +' + PP.fmt(prize), place === 1 ? '#ffd23f' : '#fff'); PP.sfx(place === 1 ? 'win' : place <= 3 ? 'coin' : 'lose');
  if (S.x.lw >= 3) { if (S.x.league < LEAGUES.length - 1) { S.x.league++; IDLE.toast('PROMOTED to ' + LEAGUES[S.x.league] + ' league!', '#5fd35f'); } S.x.lw = 0; S.x.lr = 0; }
  else if (S.x.lr >= 5) { S.x.lw = 0; S.x.lr = 0; IDLE.toast('Season over: upgrade and try again', '#fff'); }
  race = null; wait = RACE_GAP;
}
const MUS_G = PP.genSong('speedway-tycoon', true);
function update(dt, S) { PP.playSong(MUS_G);
  if (nitroCd > 0) nitroCd -= dt * (IDLE.has('nos1') ? 1.6 : 1); if (nitro > 0) nitro -= dt;
  if (!race) { wait -= dt; if (wait <= 0) startRace(S); return; }
  race.t += dt;
  race.cars.forEach(c => { if (race.done.includes(c)) return; let sp = c.sp * .065; if (c.me && nitro > 0) sp *= 1.45; c.p += sp * dt * (1 + Math.sin(race.t * 2 + c.sp * 9) * .05); if (c.p >= LAPS) race.done.push(c); });
  if (race.done.includes(race.cars[0])) { race.cars.forEach(c => { if (!race.done.includes(c)) race.done.push(c); }); finish(S); }
}
function tap(x, y, S) {
  if (race) { if (nitroCd <= 0) { nitro = IDLE.has('nos0') ? 2.2 : 1.4; nitroCd = 6; PP.sfx('boom'); PP.shake(2); IDLE.toast('NITRO!', '#7fe3ff'); } else PP.sfx('tick'); return; }
  IDLE.earn(IDLE.tapValue(), x, y + 20); PP.sfx('click');
}
const CX = 120, CY = 92, RX = 96, RY = 50;
const posOn = (p, lane) => { const a = p * Math.PI * 2 - Math.PI / 2; return [CX + Math.cos(a) * (RX + lane * 5), CY + Math.sin(a) * (RY + lane * 4)]; };
function scene(g, W, H, S) {
  still('sw', c => { Q(c, 0, 0, 720, 492, '#6ad04a'); for (let x = -500; x < 720; x += 90) tri(c, [[x, 0], [x + 45, 0], [x + 545, 492], [x + 500, 492]], '#7ce05a'); for (let k = 0; k < 50; k++) { const x = (k * 157) % 716, y = 80 + (k * 89) % 400; ln(c, x, y, x - 3, y - 7, '#3a9a3a', 2); ln(c, x + 3, y, x + 6, y - 6, '#3a9a3a', 2); }
    Q(c, 6, 0, 708, 72, K); Q(c, 9, 0, 702, 69, '#8a94c4'); for (const y of [4, 26, 48]) Q(c, 9, y, 702, 19, '#5a62a0'); for (let r = 0; r < 3; r++) for (let i = 0; i < 44; i++) { const x = 18 + i * 16 + (r % 2) * 7, y = 14 + r * 22, q = ['#ff5a5a', '#5a9aff', '#ffd23f', '#6ad86a', '#ffffff', '#c98cff'][(i * 7 + r * 5) % 6]; if (x > 705) continue; el(c, x, y + 6, 6, 5, q); el(c, x, y - 2, 4, 4, ['#f8d0a8', '#d9a074', '#8d5a3b'][(i + r) % 3]); } Q(c, 6, 68, 708, 6, K);
    const X = CX * 3, Y = CY * 3, E9 = (rx, ry, q) => { c.fillStyle = q; c.beginPath(); c.ellipse(X, Y, rx * 3, ry * 3, 0, 0, 7); c.fill(); }; E9(RX + 21.5, RY + 19.5, K); const kb = (rx, ry, n) => { for (let k = 0; k < n; k++) { c.strokeStyle = k % 2 ? '#ffffff' : '#ff5a5a'; c.lineWidth = 7; c.beginPath(); c.ellipse(X, Y, rx * 3, ry * 3, 0, k / n * 6.2832, (k + 1) / n * 6.2832); c.stroke(); } }; E9(RX + 20.6, RY + 18.6, '#ffffff'); kb(RX + 19.4, RY + 17.4, 84); E9(RX + 18, RY + 16, '#62689a'); E9(RX + 16, RY + 14, '#767cae'); E9(RX - 13, RY - 13, '#62689a'); c.setLineDash([18, 18]); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, (RX + 2) * 3, (RY + 1) * 3, 0, 0, 7); c.stroke(); c.setLineDash([]); kb(RX - 14.4, RY - 14.4, 64); E9(RX - 15.6, RY - 15.6, K); E9(RX - 16.4, RY - 16.4, '#7ce05a'); E9(RX - 24, RY - 22, '#8aec68');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) Q(c, X - 12 + i * 6, Y - (RY + 16) * 3 + j * 9, 6, 9, (i + j) % 2 ? K : '#ffffff'); });
  for (const [x, y, k] of [[60, 96, .5], [180, 98, .5], [70, 116, .4], [172, 80, .4]]) ART.stand('bush', x, y, k);
  g.drawImage(art('swp', 252, 126, c => { Q(c, 0, 24, 252, 100, K); Q(c, 4, 28, 244, 92, '#ffffff'); Q(c, 4, 108, 244, 12, '#c8d0ea'); Q(c, 0, 8, 252, 30, K); Q(c, 4, 12, 244, 22, '#ff5a5a'); Q(c, 4, 12, 244, 6, '#ffa8a0'); for (let x = 4; x < 248; x += 30) Q(c, x, 12, 15, 22, 'rgba(255,255,255,.85)'); Q(c, 24, 0, 5, 12, K); tri(c, [[29, 0], [50, 4], [29, 9]], '#ffd23f'); }), CX - 42, CY - 24, 84, 42); PP.text(LEAGUES[S.x.league], CX, CY - 7, { a: 'c', c: '#2a4ab8' }); PP.text('LEAGUE', CX, CY + 3, { a: 'c', c: '#5a6080' });
  const carA = q0 => { const q = q0 === '#fff' ? '#ffffff' : q0; return art('swc' + q, 54, 36, c => { for (const [x, y] of [[8, 0], [34, 0], [8, 27], [34, 27]]) Q(c, x, y, 13, 9, K); Q(c, 0, 5, 8, 26, K); Q(c, 2, 7, 4, 22, ART.mix(q, '#201040', .3)); tri(c, [[4, 7], [36, 6], [53, 13], [53, 23], [36, 30], [4, 29]], K); tri(c, [[7, 10], [35, 9], [50, 15], [50, 21], [35, 27], [7, 26]], q); tri(c, [[7, 10], [35, 9], [46, 13], [7, 14]], ART.mix(q, '#ffffff', .55)); el(c, 27, 18, 10, 7, K); el(c, 27, 18, 7, 5, '#7ff0ff'); el(c, 25, 16, 3, 1, '#ffffff'); Q(c, 9, 16, 8, 4, '#ffffff'); }); };
  if (race) race.cars.slice().reverse().forEach((c, j) => { const lane = (race.cars.indexOf(c) % 3) - 1, [x, y] = posOn(c.p % 1, lane), [x2, y2] = posOn((c.p + .01) % 1, lane), a = Math.atan2(y2 - y, x2 - x); ART.shade(x + 1, y + 3, 8, 2.4, .3);
    if (c.me && nitro > 0) for (let k = 0; k < 6; k++) ART.puff(x - Math.cos(a) * (9 + k * 3.4), y - Math.sin(a) * (9 + k * 3.4), 3.4 - k * .45, k < 2 ? '#ffffff' : k < 4 ? '#7ff0ff' : '#5a9aff'); else ART.puff(x - Math.cos(a) * 11 + Math.sin(PP.time * 20 + j), y - Math.sin(a) * 11, 1.6, 'rgba(255,255,255,.35)');
    ART.put(carA(c.col), x, y, .3334, { rot: a });
    if (c.me) { const b = Math.sin(PP.time * 7) * 1.2; tri(g, [[x - 5.4, y - 17 + b], [x + 5.4, y - 17 + b], [x, y - 9 + b]], K); tri(g, [[x - 3.6, y - 16 + b], [x + 3.6, y - 16 + b], [x, y - 10.8 + b]], '#ffe95a'); } });
  else { const [x, y] = posOn(.75, 0); ART.shade(x + 1, y + 3, 8, 2.4, .3); ART.put(carA('#e0503a'), x, y, .3334, { rot: -Math.PI / 2 }); PP.text('NEXT RACE ' + Math.ceil(wait), CX, CY + 21, { a: 'c', c: '#fff', sh: K }); }
  /* hud */
  PP.box(4, 140, 116, 20, '#24285c', K, '#7a8ad8'); PP.text('CAR RATING ' + rating(S), 62, 143, { a: 'c', c: '#ffd23f' }); PP.text('WINS ' + S.x.lw + '/3  RACE ' + Math.min(5, S.x.lr + (race ? 1 : 0)) + '/5', 62, 151, { a: 'c', c: '#fff' });
  if (race) { const place = [...race.cars].sort((a, b) => b.p - a.p).indexOf(race.cars[0]) + 1; PP.box(176, 140, 60, 20, '#24285c', K, '#7a8ad8'); PP.text('POS ' + place, 206, 143, { a: 'c', c: '#fff' }); ART.bar(180, 151.4, 52, 6, nitroCd > 0 ? 1 - nitroCd / 6 : 1, nitroCd > 0 ? '#5a8aff' : '#7ff0ff'); }
  if (race && S.x.races < 2) { const b = Math.sin(PP.time * 5) * 2; PP.box(124, 120 + b, 110, 14, '#fff', '#2b1d14'); PP.text('TAP FOR NITRO!', 179, 124 + b, { a: 'c', c: '#2b1d14' }); }
}
const garageTab = {
  n: 'GARAGE', badge: S => PARTS.some(p => S.c >= pcost(S, p)),
  f: () => {
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#24285c'); PP.text('RATING ' + rating(S) + '  ' + LEAGUES[S.x.league] + ' LEAGUE', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = PARTS.map(p => { const c = pcost(S, p); return { icon: p.i, title: p.n + '  LV ' + plv(S, p.id), sub: race ? 'Rating +1 from next race' : 'Car rating +1', btn: PP.fmt(c), dis: S.c < c, act: () => { if (IDLE.spend(c)) { S.x.parts[p.id] = plv(S, p.id) + 1; PP.sfx('power'); } } }; });
    rows.push({ icon: ICON.cup, title: 'Win 3 of 5 races', sub: 'to move up a league.', sub2: 'Higher leagues pay x3 more!' });
    IDLE.list('garage', rows, 15);
  }
};
const goals = [
  { t: 'Finish a race', test: S => S.x.races >= 1, r: 50 },
  { t: 'Upgrade the engine', test: S => plv(S, 'eng') >= 1, r: 100 },
  { t: 'Win a race', test: S => S.x.wins >= 1, r: 300 },
  { t: 'Hire 10 pit crew', test: S => IDLE.owned('crew') >= 10, r: 1000 },
  { t: 'Reach the club league', test: S => S.x.league >= 1, r: 3000 },
  { t: 'Car rating 10', test: S => rating(S) >= 10, r: 20000 },
  { t: 'Reach the national league', test: S => S.x.league >= 2, r: 1e5 },
  { t: 'Win 20 races', test: S => S.x.wins >= 20, r: 1e6 },
  { t: 'Reach the pro league', test: S => S.x.league >= 3, r: 1e7 },
  { t: 'Start a new team', test: S => S.resets >= 1, r: 1e6 },
  { t: 'Reach the legend league', test: S => S.x.league >= 5, r: 1e10 },
];
IDLE.start({
  key: 'speedway-tycoon', title: 'SPEEDWAY TYCOON', cur: 'cash', curIcon: ICON.cash, color: '#5fd35f', bg: '#151a22', barColor: '#e8485a', panelColor: '#4a62b8', rowColor: '#eef1f6', iconBg: '#c4ccd8', goalIcon: ICON.cup, upIcon: ICON.car,
  intro: ['Your team races every few', 'seconds. Upgrade the car in', 'the GARAGE, tap for nitro in', 'a race, and win 3 races in', 'a season to move up a league!'],
  gens, ups, goals, tabs: [garageTab], state: { parts: {}, league: 0, races: 0, wins: 0, lw: 0, lr: 0 },
  mult: S => 1 + S.x.league * .5,
  pres: { name: 'Start a new team', btn: 'NEW TEAM', cur: 'trophies', icon: ICON.cup, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ races: S.x.races, wins: S.x.wins }),
  onReset: S => { nitro = nitroCd = 0; race = null; wait = 6; },
  scene, tapScene: tap, update,
});

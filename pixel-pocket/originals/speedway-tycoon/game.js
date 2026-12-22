/* Speedway Tycoon - an original Pixel Pocket idle racing game */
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
  PP.rect(0, 0, W, H, '#3f8a3a'); for (let i = 0; i < 30; i++) PP.rect((i * 53) % W, (i * 31) % H, 2, 1, '#357a30');
  /* grandstand */
  PP.rect(4, 4, 232, 18, '#616161'); for (let i = 0; i < 46; i++) PP.rect(6 + i * 5, 8 + (i % 2) * 6, 3, 4, ['#e0503a', '#3f7ad9', '#ffd23f', '#5fd35f', '#fff'][(i * 7) % 5]);
  /* track */
  g.fillStyle = '#555'; g.beginPath(); g.ellipse(CX, CY, RX + 18, RY + 16, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3f8a3a'; g.beginPath(); g.ellipse(CX, CY, RX - 14, RY - 14, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.setLineDash([6, 6]); g.beginPath(); g.ellipse(CX, CY, RX + 2, RY + 1, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 8; i++) PP.rect(CX - 2 + (i % 2) * 2, CY - RY - 16 + Math.floor(i / 2) * 8, 2, 8, i % 2 ? '#000' : '#fff');
  /* pit building in infield */
  PP.rect(CX - 40, CY - 14, 80, 28, '#cfd8dc'); PP.rect(CX - 40, CY - 18, 80, 5, '#e0503a'); PP.text(LEAGUES[S.x.league], CX, CY - 8, { a: 'c', c: '#22488a' }); PP.text('LEAGUE', CX, CY + 2, { a: 'c', c: '#616161' });
  /* cars */
  if (race) race.cars.slice().reverse().forEach((c, j) => { const lane = (race.cars.indexOf(c) % 3) - 1, [x, y] = posOn(c.p % 1, lane), [x2, y2] = posOn((c.p + .01) % 1, lane), a = Math.atan2(y2 - y, x2 - x);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); PP.rect(-5, -3, 10, 6, c.col); PP.rect(-1, -2, 3, 4, '#7fe3ff'); PP.rect(-5, -4, 3, 1, '#000'); PP.rect(2, -4, 3, 1, '#000'); PP.rect(-5, 3, 3, 1, '#000'); PP.rect(2, 3, 3, 1, '#000'); if (c.me && nitro > 0) PP.rect(-9, -1, 4, 2, '#7fe3ff'); g.restore();
    if (c.me) PP.text('▼'.replace('▼', 'V'), x, y - 12, { a: 'c', c: '#ffd23f' }); });
  else { const [x, y] = posOn(.75, 0); PP.rect(x - 5, y - 3, 10, 6, '#e0503a'); PP.text('NEXT RACE ' + Math.ceil(wait) + 'S', CX, CY + 30, { a: 'c', c: '#fff', sh: '#000' }); }
  /* hud */
  PP.box(4, 140, 110, 20, '#151a22', '#000'); PP.text('CAR RATING ' + rating(S), 59, 143, { a: 'c', c: '#ffd23f' }); PP.text('WINS ' + S.x.lw + '/3  RACE ' + Math.min(5, S.x.lr + (race ? 1 : 0)) + '/5', 59, 151, { a: 'c', c: '#fff' });
  if (race) { const place = [...race.cars].sort((a, b) => b.p - a.p).indexOf(race.cars[0]) + 1; PP.box(176, 140, 60, 20, '#151a22', '#000'); PP.text('POS ' + place, 206, 143, { a: 'c', c: '#fff' }); PP.rect(180, 152, 52, 4, '#333'); PP.rect(180, 152, 52 * (nitroCd > 0 ? 1 - nitroCd / 6 : 1), 4, nitroCd > 0 ? '#2f8fbf' : '#7fe3ff'); }
  if (race && S.x.races < 2) { const b = Math.sin(PP.time * 5) * 2; PP.box(124, 120 + b, 110, 14, '#fff', '#2b1d14'); PP.text('TAP FOR NITRO!', 179, 124 + b, { a: 'c', c: '#2b1d14' }); }
}
const garageTab = {
  n: 'GARAGE', badge: S => PARTS.some(p => S.c >= pcost(S, p)),
  f: () => {
    const S = IDLE.S(); PP.rect(0, IDLE.PANEL_Y, 240, 14, '#151a22'); PP.text('RATING ' + rating(S) + '  ' + LEAGUES[S.x.league] + ' LEAGUE', 6, IDLE.PANEL_Y + 4, { c: '#ffd23f' });
    const rows = PARTS.map(p => { const c = pcost(S, p); return { icon: p.i, title: p.n + '  LV ' + plv(S, p.id), sub: 'Car rating +1', btn: PP.fmt(c), dis: S.c < c, act: () => { if (IDLE.spend(c)) { S.x.parts[p.id] = plv(S, p.id) + 1; PP.sfx('power'); } } }; });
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
  key: 'speedway-tycoon', title: 'SPEEDWAY TYCOON', cur: 'cash', curIcon: ICON.cash, color: '#5fd35f', bg: '#151a22', barColor: '#22488a', panelColor: '#2e3a50', rowColor: '#eef1f6', iconBg: '#c4ccd8', goalIcon: ICON.cup, upIcon: ICON.car,
  intro: ['Your team races every few', 'seconds. Upgrade the car in', 'the GARAGE, tap for nitro in', 'a race, and win 3 races in', 'a season to move up a league!'],
  gens, ups, goals, tabs: [garageTab], state: { parts: {}, league: 0, races: 0, wins: 0, lw: 0, lr: 0 },
  mult: S => 1 + S.x.league * .5,
  pres: { name: 'Start a new team', btn: 'NEW TEAM', cur: 'trophies', icon: ICON.cup, min: 1e7, per: .1, gain: S => S.tot >= 1e7 ? Math.floor(Math.sqrt(S.tot / 1e7)) : 0 },
  keepX: S => ({ races: S.x.races, wins: S.x.wins }),
  onReset: S => { race = null; wait = 6; },
  scene, tapScene: tap, update,
});

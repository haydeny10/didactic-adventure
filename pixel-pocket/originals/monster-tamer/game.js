/* Monster Tamer - an original Pixel Pocket creature adventure */
const W = 320, H = 200;
PP.screen(W, H, '#5aa04a');
const g = PP.x, K = '#1e1e2e';
const TS = 16, MW = 20, MH = 12, MY = 8;
const TCOL = { NORM: '#c8c8b0', LEAF: '#5ad06a', FIRE: '#ff7a3a', WATR: '#4aa0ff', SPRK: '#ffd23f', ROCK: '#c0a070' };
const STRONG = { LEAF: ['WATR', 'ROCK'], FIRE: ['LEAF'], WATR: ['FIRE', 'ROCK'], SPRK: ['WATR'], ROCK: ['FIRE', 'SPRK'], NORM: [] };
const eff = (a, d) => a === 'NORM' ? 1 : STRONG[a].includes(d) ? 2 : (STRONG[d] || []).includes(a) ? .5 : 1;
const MOVES = {
  TACKLE: { t: 'NORM', p: 35, acc: 1 }, GROWL: { t: 'NORM', p: 0, acc: 1, fx: 'growl' }, REST: { t: 'NORM', p: 0, acc: 1, fx: 'rest' }, FOCUS: { t: 'NORM', p: 0, acc: 1, fx: 'focus' },
  'VINE WHIP': { t: 'LEAF', p: 45, acc: .95 }, 'PETAL STORM': { t: 'LEAF', p: 75, acc: .9 },
  EMBER: { t: 'FIRE', p: 45, acc: .95 }, 'FLARE BLITZ': { t: 'FIRE', p: 75, acc: .9 },
  'BUBBLE JET': { t: 'WATR', p: 45, acc: .95 }, 'TIDAL CRASH': { t: 'WATR', p: 75, acc: .9 },
  ZAP: { t: 'SPRK', p: 45, acc: .95 }, 'THUNDER DASH': { t: 'SPRK', p: 75, acc: .9 },
  'PEBBLE TOSS': { t: 'ROCK', p: 45, acc: .95 }, 'BOULDER SLAM': { t: 'ROCK', p: 75, acc: .9 } };
const TM = { LEAF: ['VINE WHIP', 'PETAL STORM'], FIRE: ['EMBER', 'FLARE BLITZ'], WATR: ['BUBBLE JET', 'TIDAL CRASH'], SPRK: ['ZAP', 'THUNDER DASH'], ROCK: ['PEBBLE TOSS', 'BOULDER SLAM'] };
/* bodies (left half, mirrored) */
const BODY = {
  round: ['..oooo', '.obbbb', 'obblbb', 'obbeeb', 'obbepb', 'obbbbb', 'obbbbo', '.obbbb', '..oo.o'],
  tall: ['...ooo', '..obbb', '.obbeb', '.obbpb', '.obbbb', '.obbbo', 'obblld', 'obblld', '.oo.oo'],
  wide: ['......', '...ooo', '.oobbb', 'obbeeb', 'obbepb', 'obbbbo', 'odllll', 'odllll', '.oo..o'] };
const TOP = { leaf: ['....oo', '...oaa', '....oa'], ears: ['.oo...', '.oao..', '.oao..'], flame: ['....oa', '...oaa', '..oaaa'], fin: ['.....o', '....oa', '...oaa'],
  ant: ['oa....', '.o....', '..o...'], spikes: ['...o..', '..oao.', '.oaaao'], horns: ['.o....', '.ao...', '..ao..'], cat: ['......', '.o....', '.oo...'] };
const SP = [
  { n: 'SPROUTLE', t: 'LEAF', b: 'round', tp: 'leaf', c: ['#5ad06a', '#9af08a', '#2a8a3a', '#3ab04a'], s: [26, 10, 11, 9], sup: 'REST' },
  { n: 'MOSSBUN', t: 'LEAF', b: 'tall', tp: 'ears', c: ['#8ad06a', '#d0f0b0', '#4a9a3a', '#ff9ac0'], s: [22, 10, 9, 13], sup: 'GROWL' },
  { n: 'THORNOX', t: 'LEAF', b: 'wide', tp: 'horns', c: ['#3a9a4a', '#7ad07a', '#1a5a2a', '#f0e0a0'], s: [30, 12, 12, 7], sup: 'FOCUS' },
  { n: 'EMBERPUP', t: 'FIRE', b: 'round', tp: 'flame', c: ['#ff8a3a', '#ffd0a0', '#c04a1a', '#ffd23f'], s: [24, 12, 9, 11], sup: 'FOCUS' },
  { n: 'CINDERCAT', t: 'FIRE', b: 'tall', tp: 'cat', c: ['#e04a3a', '#ffb08a', '#8a2a2a', '#ffd23f'], s: [22, 13, 8, 14], sup: 'GROWL' },
  { n: 'MAGMOLE', t: 'FIRE', b: 'wide', tp: 'spikes', c: ['#8a3a2a', '#d06a3a', '#4a1a1a', '#ffb02a'], s: [30, 12, 13, 6], sup: 'REST' },
  { n: 'BUBBLIN', t: 'WATR', b: 'round', tp: 'fin', c: ['#4aa0ff', '#b0e0ff', '#2a5ac0', '#8ae0ff'], s: [26, 10, 11, 10], sup: 'REST' },
  { n: 'DRIPFIN', t: 'WATR', b: 'tall', tp: 'fin', c: ['#3ac0c0', '#b0f0f0', '#1a7a8a', '#ffffff'], s: [22, 11, 9, 13], sup: 'GROWL' },
  { n: 'TIDALOO', t: 'WATR', b: 'wide', tp: 'horns', c: ['#3a5ad0', '#8aa8ff', '#1a2a7a', '#d0e8ff'], s: [32, 12, 12, 7], sup: 'REST' },
  { n: 'ZAPPIT', t: 'SPRK', b: 'round', tp: 'ant', c: ['#ffd23f', '#fff0a0', '#c0901a', '#ff6a3a'], s: [22, 11, 8, 15], sup: 'FOCUS' },
  { n: 'VOLTWING', t: 'SPRK', b: 'tall', tp: 'ears', c: ['#a07aff', '#d8c8ff', '#5a3aa0', '#ffd23f'], s: [24, 13, 9, 14], sup: 'GROWL' },
  { n: 'PEBBLO', t: 'ROCK', b: 'round', tp: 'spikes', c: ['#9a9aaa', '#d0d0d8', '#5a5a6a', '#c0a070'], s: [26, 10, 13, 6], sup: 'FOCUS' },
  { n: 'CRAGGLE', t: 'ROCK', b: 'wide', tp: 'spikes', c: ['#a07a4a', '#d0b08a', '#5a4020', '#7a7a8a'], s: [32, 13, 14, 5], sup: 'GROWL' } ];
const SPI = {}; SP.forEach((s, i) => SPI[s.n] = i);
const IMG = SP.map(s => { const half = TOP[s.tp].concat(BODY[s.b]); const rows = half.map(h => h + h.split('').reverse().join('')); const pal = { o: K, b: s.c[0], l: s.c[1], d: s.c[2], a: s.c[3], e: '#fff', p: K }; return { big: PP.sprite(rows, pal, 4), small: PP.sprite(rows, pal, 2) }; });
const ZONES = [
  { n: 'SUNNY MEADOW', g: '#7ac85a', gg: '#4a9a3a', blk: 'tree', w: ['MOSSBUN', 'ZAPPIT', 'PEBBLO', 'SPROUTLE'], lv: [2, 4], tr: { n: 'RANGER PIP', c: '#3a8a4a', team: [['MOSSBUN', 4], ['ZAPPIT', 5]], pay: 40 } },
  { n: 'RIVERBANK', g: '#6ac06a', gg: '#3a8a4a', blk: 'water', w: ['BUBBLIN', 'DRIPFIN', 'MOSSBUN', 'THORNOX'], lv: [5, 7], tr: { n: 'FISHER MAE', c: '#3a6ad0', team: [['DRIPFIN', 7], ['BUBBLIN', 7], ['THORNOX', 8]], pay: 60 } },
  { n: 'CRYSTAL CAVE', g: '#6a6a7a', gg: '#4a4a5a', blk: 'crystal', w: ['PEBBLO', 'CRAGGLE', 'ZAPPIT', 'VOLTWING'], lv: [8, 10], tr: { n: 'MINER GUS', c: '#c08a3a', team: [['CRAGGLE', 10], ['VOLTWING', 10], ['PEBBLO', 11]], pay: 80 } },
  { n: 'EMBER VOLCANO', g: '#7a5a4a', gg: '#5a3a2a', blk: 'lava', w: ['EMBERPUP', 'CINDERCAT', 'MAGMOLE', 'CRAGGLE'], lv: [11, 13], tr: { n: 'CHEF BLAZE', c: '#d04a3a', team: [['CINDERCAT', 13], ['MAGMOLE', 14], ['EMBERPUP', 13]], pay: 100 } },
  { n: 'STORM PEAK', g: '#8a9ab0', gg: '#5a6a80', blk: 'pine', w: ['VOLTWING', 'TIDALOO', 'THORNOX', 'MAGMOLE'], lv: [14, 16], tr: { n: 'CHAMPION NOVA', c: '#ffd23f', team: [['TIDALOO', 17], ['VOLTWING', 17], ['THORNOX', 17], ['CINDERCAT', 18]], pay: 300, champ: 1 } } ];
function mkMon(name, lv) { const m = { s: SPI[name], lv, xp: 0, atkM: 1, defM: 1 }; calc(m); m.hp = m.max; m.vis = m.hp; m.dhp = m.hp; return m; }
function calc(m) { const b = SP[m.s].s; m.max = Math.floor(b[0] + m.lv * b[0] / 8); m.atk = 5 + m.lv * b[1] / 5; m.def = 5 + m.lv * b[2] / 5; m.spd = 5 + m.lv * b[3] / 5; }
function movesOf(m) { const s = SP[m.s], l = ['TACKLE', TM[s.t][0], s.sup]; if (m.lv >= 8) l.push(TM[s.t][1]); return l; }
const needXp = (m) => m.lv * 8 + 10;
let save = PP.load('monster-tamer', null), map, zone = 0, pl, state = 'title', bt = null, panel = null, flash = 0, pathQ = [], dexView = false, msgT = 0, msg = '';
function freshSave() { return { team: [], zone: 0, coins: 30, orbs: 5, seen: [], caught: [], beaten: [], champ: 0 }; }
function persist() { save.team = team.map(m => ({ s: m.s, lv: m.lv, xp: m.xp, hp: m.hp })); save.zone = zone; PP.save('monster-tamer', save); }
let team = [];
function loadTeam() { team = save.team.map(d => { const m = { s: d.s, lv: d.lv, xp: d.xp, atkM: 1, defM: 1 }; calc(m); m.hp = Math.min(d.hp, m.max); m.vis = m.dhp = m.hp; return m; }); }
function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function buildMap(z) { const r = rng(z * 31 + 7); const m = []; for (let y = 0; y < MH; y++) { m.push([]); for (let x = 0; x < MW; x++) m[y].push((x === 0 || y === 0 || x === MW - 1 || y === MH - 1) ? 2 : 0); }
  const grass = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (m[y] && m[y][x] === 0) m[y][x] = 1; };
  for (let k = 0; k < 9; k++) { const x = 5 + Math.floor(r() * 13), y = 1 + Math.floor(r() * 10); const n = 1 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const xx = x + j % 2, yy = y + Math.floor(j / 2); if (xx < MW - 1 && yy < MH - 1 && yy !== 6 && !(xx < 6 && yy > 3 && yy < 8)) m[yy][xx] = 4; } }
  for (let k = 0; k < 4; k++) { const w = 3 + Math.floor(r() * 3), h = 2 + Math.floor(r() * 2); grass(5 + Math.floor(r() * 11), 1 + Math.floor(r() * 9), w, h); }
  for (let x = 0; x < MW; x++) m[6][x] = 3; grass(8, 5, 4, 3); m[6][MW - 1] = 6; if (z > 0) m[6][0] = 7; m[4][3] = 5; m[5][3] = 3;
  return m; }
const walk = (t) => t === 0 || t === 1 || t === 3 || t === 6 || t === 7;
function enterZone(z, fromRight) { zone = z; map = buildMap(z); const beaten = save.beaten.includes(z); trainer = { x: beaten ? MW - 2 : MW - 2, y: beaten ? 5 : 6, beaten }; if (beaten) map[5][MW - 2] = 3; pl = { x: fromRight ? MW - 2 : 1, y: 6, mx: 0, my: 0, t: 0, dir: fromRight ? 'W' : 'E', moving: false }; if (fromRight) { pl.x = MW - 3; } pl.mx = pl.x; pl.my = pl.y; pathQ = []; state = 'world'; persist(); }
let trainer = null;
function blocked(x, y) { if (x < 0 || y < 0 || x >= MW || y >= MH) return true; if (!walk(map[y][x])) return true; if (trainer && trainer.x === x && trainer.y === y) return true; return false; }
function findPath(tx, ty) { const q = [[pl.x, pl.y]], prev = {}; prev[pl.x + ',' + pl.y] = null; while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (k in prev || blocked(nx, ny)) continue; prev[k] = [x, y]; q.push([nx, ny]); } } const k = tx + ',' + ty; if (!(k in prev)) return []; const out = []; let c = [tx, ty]; while (c && !(c[0] === pl.x && c[1] === pl.y)) { out.unshift(c); c = prev[c[0] + ',' + c[1]]; } return out; }
function tryStep(dx, dy) { pl.dir = dx > 0 ? 'E' : dx < 0 ? 'W' : dy > 0 ? 'S' : 'N'; const nx = pl.x + dx, ny = pl.y + dy;
  if (map[ny] && map[ny][nx] === 5) { panel = 'tent'; pathQ = []; return; }
  if (trainer && !trainer.beaten && nx === trainer.x && ny === trainer.y) { startTrainer(); return; }
  if (blocked(nx, ny)) { pathQ = []; return; } pl.x = nx; pl.y = ny; pl.moving = true; pl.t = 0; }
function arrive() { const t = map[pl.y][pl.x];
  if (t === 6) { if (zone < ZONES.length - 1) { enterZone(zone + 1, false); flash = .4; } return; }
  if (t === 7) { enterZone(zone - 1, true); flash = .4; return; }
  if (trainer && !trainer.beaten && pl.y === trainer.y && trainer.x - pl.x <= 3 && trainer.x > pl.x) { pathQ = []; startTrainer(); return; }
  if (t === 1 && Math.random() < .14) { pathQ = []; const Z = ZONES[zone]; startWild(mkMon(PP.pick(Z.w), PP.ri(Z.lv[0], Z.lv[1]))); } }
/* ---------- battle ---------- */
function alive() { return team.filter(m => m.hp > 0); }
function startWild(m) { bt = { wild: true, foes: [m], fi: 0, me: team.indexOf(alive()[0]), q: [], phase: 'msg', intro: 1 }; seen(m.s); say('A WILD ' + SP[m.s].n + ' APPEARED!'); say('GO, ' + SP[team[bt.me].s].n + '!', () => {}, () => bt.phase = 'menu'); state = 'battle'; flash = .5; PP.sfx('power'); }
function startTrainer() { const T = ZONES[zone].tr; bt = { wild: false, tr: T, foes: T.team.map(([n, l]) => mkMon(n, l)), fi: 0, me: team.indexOf(alive()[0]), q: [], phase: 'msg' }; seen(bt.foes[0].s); say(T.n + ' WANTS TO BATTLE!'); say(T.n + ' SENT OUT ' + SP[bt.foes[0].s].n + '!'); say('GO, ' + SP[team[bt.me].s].n + '!', null, () => bt.phase = 'menu'); state = 'battle'; flash = .5; PP.sfx('power'); }
function seen(s) { if (!save.seen.includes(s)) save.seen.push(s); }
function say(txt, fn, after) { bt.q.push({ txt, fn, after }); if (bt.q.length === 1) showNext(); }
let cur = null, curT = 0;
function showNext() { if (!bt) { cur = null; return; } cur = bt.q[0] || null; curT = 0; if (cur && cur.fn) cur.fn(); }
function advance() { const c = bt.q.shift(); if (c && c.after) c.after(); showNext(); }
const foe = () => bt.foes[bt.fi], me = () => team[bt.me];
function dmgCalc(a, d, mv) { const M = MOVES[mv]; const e = eff(M.t, SP[d.s].t), stab = M.t === SP[a.s].t ? 1.2 : 1; return Math.max(1, Math.floor(((2 * a.lv / 5 + 2) * M.p * (a.atk * a.atkM) / (d.def * d.defM) / 30 + 2) * e * stab * PP.rnd(.85, 1))); }
function act(a, d, mv, mine) { const M = MOVES[mv], an = (mine ? '' : (bt.wild ? 'WILD ' : 'FOE ')) + SP[a.s].n;
  say(an + ' USED ' + mv + '!', () => { a.anim = .35; a.animMine = mine; PP.sfx(M.p ? 'shoot' : 'pop'); });
  if (Math.random() > M.acc) { say('BUT IT MISSED!'); return; }
  if (M.fx === 'growl') { d.atkM = Math.max(.5, d.atkM - .2); say(SP[d.s].n + "'S ATTACK FELL!"); return; }
  if (M.fx === 'focus') { a.atkM = Math.min(2, a.atkM + .25); say(SP[a.s].n + ' IS FIRED UP!'); return; }
  if (M.fx === 'rest') { const h = Math.floor(a.max * .35); a.hp = Math.min(a.max, a.hp + h); const nh = a.hp; say(SP[a.s].n + ' RESTED AND HEALED!', () => { a.vis = nh; PP.sfx('coin'); }); return; }
  const dm = dmgCalc(a, d, mv), e = eff(M.t, SP[d.s].t); d.hp = Math.max(0, d.hp - dm); const nh = d.hp;
  if (e > 1) say("IT'S SUPER EFFECTIVE!", () => { d.vis = nh; d.hurt = .5; PP.sfx('boom'); PP.shake(5); }); else if (e < 1) say("IT'S NOT VERY EFFECTIVE...", () => { d.vis = nh; d.hurt = .5; PP.sfx('hit'); }); else { bt.q[bt.q.length - 1].fn2 = 1; const last = bt.q[bt.q.length - 1], old = last.fn; last.fn = () => { old && old(); setTimeout(() => { d.vis = nh; d.hurt = .5; PP.sfx('hit'); PP.shake(2); }, 250); }; } }
function cpuMove() { const f = foe(), m = me(), ms = movesOf(f); if (Math.random() < .2) return PP.pick(ms); let best = ms[0], bv = -1; for (const mv of ms) { const M = MOVES[mv]; let v = M.p ? M.p * eff(M.t, SP[m.s].t) * M.acc : (M.fx === 'rest' && f.hp < f.max * .4 ? 60 : 15); if (v > bv) { bv = v; best = mv; } } return best; }
function turn(choice) { bt.phase = 'msg'; const m = me(), f = foe(); const fm = cpuMove();
  const meFirst = choice.type !== 'move' || m.spd * PP.rnd(.9, 1.1) >= f.spd * PP.rnd(.9, 1.1) || MOVES[choice.mv].fx;
  const enemyGo = () => { if (f.hp > 0 && me().hp > 0) act(f, me(), fm, false); };
  if (choice.type === 'move') { if (meFirst) { act(m, f, choice.mv, true); if (f.hp > 0) enemyGo(); } else { enemyGo(); if (m.hp > 0) act(m, f, choice.mv, true); } }
  else enemyGo();
  endTurn(); }
function endTurn() { const f = foe(), m = me();
  if (f.hp <= 0) { say((bt.wild ? 'WILD ' : 'FOE ') + SP[f.s].n + ' FAINTED!', () => { f.faint = 1; PP.sfx('lose'); }); gainXp(m, Math.floor(f.lv * 5 * (bt.wild ? 1 : 1.5)));
    if (!bt.wild && bt.fi < bt.foes.length - 1) { say(bt.tr.n + ' SENT OUT ' + SP[bt.foes[bt.fi + 1].s].n + '!', () => { bt.fi++; seen(foe().s); }, () => bt.phase = 'menu'); return; }
    winBattle(); return; }
  if (m.hp <= 0) { say(SP[m.s].n + ' FAINTED!', () => { m.faint = 1; PP.sfx('lose'); }); if (alive().length) say('CHOOSE YOUR NEXT MONSTER!', null, () => { bt.phase = 'swap'; bt.forced = 1; }); else { say('ALL YOUR MONSTERS FAINTED!'); say('YOU RUSHED BACK TO THE TENT.', null, () => blackout()); } return; }
  const last = bt.q[bt.q.length - 1]; if (last) { const o = last.after; last.after = () => { o && o(); if (state === 'battle' && bt.phase === 'msg') bt.phase = 'menu'; }; } else bt.phase = 'menu'; }
function gainXp(m, x) { say(SP[m.s].n + ' GAINED ' + x + ' XP!', () => { m.xp += x; team.forEach(o => { if (o === m || o.hp <= 0) return; o.xp += Math.floor(x * .35); while (o.xp >= needXp(o) && o.lv < 30) { o.xp -= needXp(o); o.lv++; const old = o.max; calc(o); o.hp += o.max - old; o.vis = o.dhp = o.hp; } }); });
  let lv = m.lv, xp = m.xp + x; while (xp >= lv * 8 + 10 && lv < 30) { xp -= lv * 8 + 10; lv++; const L = lv; say(SP[m.s].n + ' GREW TO LEVEL ' + L + '!', () => { const ratio = m.hp / m.max; m.xp -= m.lv * 8 + 10; m.lv = L; const old = m.max; calc(m); m.hp = Math.min(m.max, m.hp + (m.max - old)); m.vis = m.hp; PP.sfx('win'); }); if (L === 8) say(SP[m.s].n + ' LEARNED ' + TM[SP[m.s].t][1] + '!'); } }
function winBattle() { if (bt.wild) { const c = 4 + foe().lv; say('YOU FOUND $' + c + '.', () => save.coins += c, endBattle); }
  else { const T = bt.tr; say('YOU BEAT ' + T.n + '!', () => PP.sfx('win')); say(T.n + ' PAID YOU $' + T.pay + '.', () => { save.coins += T.pay; if (!save.beaten.includes(zone)) save.beaten.push(zone); trainer.beaten = true; trainer.y = 5; map[5][MW - 2] = 3; }, () => { if (T.champ) { save.champ = 1; persist(); state = 'champ'; PP.sfx('win'); } else endBattle(); }); } }
function endBattle() { team.forEach(m => { m.atkM = 1; m.defM = 1; m.faint = 0; m.vis = m.dhp = m.hp; }); state = 'world'; bt = null; persist(); }
function blackout() { team.forEach(m => { m.hp = m.max; m.atkM = 1; m.faint = 0; m.vis = m.dhp = m.hp; }); save.coins = Math.floor(save.coins / 2); bt = null; enterZone(zone, false); pl.x = 3; pl.y = 6; pl.mx = 3; pl.my = 6; persist(); }
function throwOrb() { save.orbs--; bt.phase = 'msg'; const f = foe(); const ch = (1 - f.hp / f.max) * .75 + .15; const ok = Math.random() < ch; const shakes = ok ? 3 : PP.ri(0, 2);
  say('YOU THREW AN ORB!', () => { bt.orb = { t: 0 }; PP.sfx('shoot'); }); for (let i = 0; i < shakes; i++) say('...', () => { PP.sfx('tick'); bt.orb.shake = .3; });
  if (ok) { say('GOTCHA! ' + SP[f.s].n + ' WAS CAUGHT!', () => { PP.sfx('win'); bt.orb.done = 1; if (!save.caught.includes(f.s)) save.caught.push(f.s); });
    if (team.length < 6) say(SP[f.s].n + ' JOINED YOUR TEAM!', () => { f.vis = f.dhp = f.hp; f.anim = 0; f.hurt = 0; f.faint = 0; team.push(f); }, endBattle); else say('YOUR TEAM IS FULL, SO IT WENT TO THE RANCH.', null, endBattle); }
  else { say('OH NO! IT BROKE FREE!', () => { bt.orb = null; PP.sfx('hit'); }); act(f, me(), cpuMove(), false); endTurn(); } }
/* ---------- update ---------- */
const MUS_G = PP.genSong('monster-tamer', false);
function update(dt) { PP.playSong(MUS_G); if (flash > 0) flash -= dt; if (msgT > 0) msgT -= dt;
  if (state === 'title') { if (PP.tapped(110, 120, 100, 18) || PP.hit('Enter', 'Space')) { if (save && save.team && save.team.length) { loadTeam(); enterZone(save.zone || 0, false); } else { save = freshSave(); state = 'starter'; } } if (save && save.team && save.team.length && PP.tapped(110, 144, 100, 14)) { save = freshSave(); state = 'starter'; } return; }
  if (state === 'starter') { ['SPROUTLE', 'EMBERPUP', 'BUBBLIN'].forEach((n, i) => { if (PP.tapped(28 + i * 96, 60, 80, 96)) { team = [mkMon(n, 5)]; save.caught.push(SPI[n]); save.seen.push(SPI[n]); enterZone(0, false); flash = .5; PP.sfx('win'); } }); return; }
  if (state === 'champ') { if (PP.tapped(100, 150, 120, 18) || PP.hit('Enter')) { endBattle(); } return; }
  if (state === 'battle') { updBattle(dt); return; }
  /* world */
  if (panel) { updPanel(); return; }
  if (PP.tapped(W - 52, 0, 28, 9)) { panel = 'team'; return; } if (PP.tapped(W - 22, 0, 22, 8)) { panel = 'dex'; return; }
  if (pl.moving) { pl.t += dt / .16; pl.mx += (pl.x - pl.mx) * Math.min(1, dt * 14); pl.my += (pl.y - pl.my) * Math.min(1, dt * 14); if (pl.t >= 1) { pl.moving = false; pl.mx = pl.x; pl.my = pl.y; arrive(); } return; }
  if (PP.ptr.hit && PP.ptr.y > MY + 2) { const tx = Math.floor(PP.ptr.x / TS), ty = Math.floor((PP.ptr.y - MY) / TS); if (tx >= 0 && ty >= 0 && tx < MW && ty < MH) { if (map[ty][tx] === 5 || (trainer && !trainer.beaten && tx === trainer.x && ty === trainer.y)) { const p = []; for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const q = findPath(tx + dx, ty + dy); if ((q.length || (pl.x === tx + dx && pl.y === ty + dy)) && !blocked(tx + dx, ty + dy)) { pathQ = q.concat([[tx, ty]]); break; } } } else pathQ = findPath(tx, ty); } }
  let dx = 0, dy = 0; if (PP.down('ArrowLeft', 'KeyA')) dx = -1; else if (PP.down('ArrowRight', 'KeyD')) dx = 1; else if (PP.down('ArrowUp', 'KeyW')) dy = -1; else if (PP.down('ArrowDown', 'KeyS')) dy = 1;
  if (dx || dy) { pathQ = []; tryStep(dx, dy); } else if (pathQ.length) { const [nx, ny] = pathQ.shift(); tryStep(nx - pl.x, ny - pl.y); } }
function updPanel() { if (panel === 'tent') { if (PP.tapped(110, 70, 100, 16)) { team.forEach(m => { m.hp = m.max; m.vis = m.dhp = m.hp; }); PP.sfx('win'); msg = 'YOUR TEAM IS FULLY HEALED!'; msgT = 2; persist(); } if (PP.tapped(110, 92, 100, 16) && save.coins >= 15) { save.coins -= 15; save.orbs++; PP.sfx('coin'); persist(); } if (PP.tapped(110, 126, 100, 16) || PP.hit('Escape')) panel = null; return; }
  if (panel === 'team') { team.forEach((m, i) => { if (PP.tapped(20 + (i % 2) * 145, 30 + Math.floor(i / 2) * 44, 136, 40) && i > 0) { const t = team[0]; team[0] = team[i]; team[i] = t; PP.sfx('click'); persist(); } }); if (PP.tapped(130, 172, 60, 16) || PP.hit('Escape')) panel = null; return; }
  if (panel === 'dex') { if (PP.tapped(130, 178, 60, 16) || PP.hit('Escape')) panel = null; } }
function updBattle(dt) { team.forEach(m => { m.dhp += (m.vis - m.dhp) * Math.min(1, dt * 6); if (m.anim > 0) m.anim -= dt; if (m.hurt > 0) m.hurt -= dt; }); bt.foes.forEach(m => { m.dhp += (m.vis - m.dhp) * Math.min(1, dt * 6); if (m.anim > 0) m.anim -= dt; if (m.hurt > 0) m.hurt -= dt; }); if (bt.orb) { bt.orb.t += dt; if (bt.orb.shake > 0) bt.orb.shake -= dt; }
  if (bt.phase === 'msg') { curT += dt; if (cur && (curT > 1.6 || (curT > .25 && (PP.ptr.hit || PP.hit('Space', 'Enter'))))) advance(); return; }
  if (bt.phase === 'menu') { if (PP.tapped(164, 146, 74, 22)) bt.phase = 'moves'; if (PP.tapped(242, 146, 74, 22) && bt.wild && save.orbs > 0) { if (team.length >= 6 && false) return; throwOrb(); } if (PP.tapped(164, 172, 74, 22)) { bt.phase = 'swap'; bt.forced = 0; } if (PP.tapped(242, 172, 74, 22)) { if (!bt.wild) { bt.phase = 'msg'; say("YOU CAN'T RUN FROM A TAMER!", null, () => bt.phase = 'menu'); } else if (Math.random() < .8 || me().spd > foe().spd * 1.3) { bt.phase = 'msg'; say('YOU GOT AWAY SAFELY!', () => PP.sfx('jump'), endBattle); } else { bt.phase = 'msg'; say("YOU COULDN'T GET AWAY!"); turn({ type: 'run' }); } } return; }
  if (bt.phase === 'moves') { const ms = movesOf(me()); ms.forEach((mv, i) => { if (PP.tapped(6 + (i % 2) * 156, 146 + Math.floor(i / 2) * 26, 150, 22)) turn({ type: 'move', mv }); }); if (PP.tapped(W - 44, 128, 40, 14) || PP.hit('Escape')) bt.phase = 'menu'; return; }
  if (bt.phase === 'swap') { team.forEach((m, i) => { if (PP.tapped(6 + (i % 3) * 104, 30 + Math.floor(i / 3) * 52, 100, 48) && m.hp > 0 && i !== bt.me) { const forced = bt.forced; bt.phase = 'msg'; bt.me = i; m.atkM = 1; say('GO, ' + SP[m.s].n + '!', () => PP.sfx('pop')); if (!forced) turn({ type: 'swap' }); else { const l = bt.q[bt.q.length - 1]; l.after = () => bt.phase = 'menu'; } } }); if (!bt.forced && (PP.tapped(130, 170, 60, 16) || PP.hit('Escape'))) bt.phase = 'menu'; } }
/* ---------- draw ---------- */
function drawTile(t, x, y, Z) { const px = x * TS, py = MY + y * TS; g.fillStyle = Z.g; g.fillRect(px, py, TS, TS); if ((x * 7 + y * 3) % 5 === 0) { g.fillStyle = Z.gg; g.fillRect(px + 4, py + 9, 2, 2); }
  if (t === 3 || t === 6 || t === 7 || t === 5) { g.fillStyle = zone === 2 ? '#8a8a9a' : zone === 3 ? '#9a7a5a' : '#e0c890'; g.fillRect(px, py, TS, TS); g.fillStyle = '#00000018'; g.fillRect(px + (x * 5) % 12, py + 4, 2, 2); }
  if (t === 1) { for (let i = 0; i < 3; i++) { const ox = px + 2 + i * 5, sw = Math.sin(PP.time * 3 + x + i) * 1; g.fillStyle = K; g.fillRect(ox + sw - 1, py + 3, 4, 12); g.fillStyle = Z.gg; g.fillRect(ox + sw, py + 4, 2, 10); g.fillStyle = Z.gg; g.fillRect(ox + 2 + sw, py + 8, 2, 6); } }
  if (t === 2 || t === 4) { const kind = t === 2 ? (zone === 2 ? 'rock' : zone === 3 ? 'rock' : zone === 4 ? 'pine' : 'tree') : Z.blk;
    if (kind === 'tree') { g.fillStyle = '#6a4a2a'; g.fillRect(px + 6, py + 10, 4, 6); g.fillStyle = K; g.beginPath(); g.arc(px + 8, py + 7, 7.5, 0, 7); g.fill(); g.fillStyle = '#2a8a3a'; g.beginPath(); g.arc(px + 8, py + 7, 6.5, 0, 7); g.fill(); g.fillStyle = '#4ab04a'; g.fillRect(px + 4, py + 3, 3, 3); }
    else if (kind === 'pine') { g.fillStyle = '#5a3a2a'; g.fillRect(px + 7, py + 12, 2, 4); g.fillStyle = K; g.beginPath(); g.moveTo(px + 8, py); g.lineTo(px + 15, py + 13); g.lineTo(px + 1, py + 13); g.fill(); g.fillStyle = '#3a6a5a'; g.beginPath(); g.moveTo(px + 8, py + 2); g.lineTo(px + 13, py + 12); g.lineTo(px + 3, py + 12); g.fill(); g.fillStyle = '#fff'; g.fillRect(px + 7, py + 2, 2, 2); }
    else if (kind === 'rock') { g.fillStyle = K; g.fillRect(px + 1, py + 4, 14, 12); g.fillStyle = '#7a7a8a'; g.fillRect(px + 2, py + 5, 12, 10); g.fillStyle = '#a0a0b0'; g.fillRect(px + 3, py + 6, 5, 2); }
    else if (kind === 'water') { g.fillStyle = '#3a8ad0'; g.fillRect(px, py, TS, TS); g.fillStyle = '#8ac8f0'; g.fillRect(px + 2 + Math.floor(PP.time * 4 + x) % 6, py + 5, 5, 1); g.fillRect(px + 7, py + 11, 5, 1); }
    else if (kind === 'lava') { g.fillStyle = '#d04a1a'; g.fillRect(px, py, TS, TS); g.fillStyle = '#ffb02a'; g.fillRect(px + 2 + Math.floor(PP.time * 3 + y) % 6, py + 4, 5, 2); g.fillRect(px + 8, py + 11, 4, 2); }
    else if (kind === 'crystal') { g.fillStyle = K; g.beginPath(); g.moveTo(px + 8, py); g.lineTo(px + 14, py + 15); g.lineTo(px + 2, py + 15); g.fill(); g.fillStyle = '#8ae0ff'; g.beginPath(); g.moveTo(px + 8, py + 2); g.lineTo(px + 12, py + 14); g.lineTo(px + 4, py + 14); g.fill(); g.fillStyle = '#fff'; g.fillRect(px + 7, py + 5, 2, 4); } }
  if (t === 5) { g.fillStyle = K; g.beginPath(); g.moveTo(px + 8, py - 1); g.lineTo(px + 17, py + 15); g.lineTo(px - 1, py + 15); g.fill(); g.fillStyle = '#ff6a6a'; g.beginPath(); g.moveTo(px + 8, py + 1); g.lineTo(px + 15, py + 14); g.lineTo(px + 1, py + 14); g.fill(); g.fillStyle = '#fff'; g.fillRect(px + 6, py + 7, 4, 7); g.fillStyle = '#ff6a6a'; g.fillRect(px + 7, py + 9, 2, 1); g.fillRect(px + 7.5, py + 8, 1, 3); }
  if (t === 6 || t === 7) { g.fillStyle = '#ffffff66'; const ax = t === 6 ? px + 10 : px + 4; g.fillRect(ax - 2, py + 7, 4, 2); } }
function person(x, y, dir, col, hat) { const px = Math.round(x * TS), py = Math.round(MY + y * TS); const bob = pl && pl.moving && col === '#d04a4a' ? Math.floor(PP.time * 10) % 2 : 0;
  g.fillStyle = '#00000033'; g.fillRect(px + 3, py + 13, 10, 3); g.fillStyle = K; g.fillRect(px + 3, py + 1 - bob, 10, 14); g.fillStyle = '#f4c8a0'; g.fillRect(px + 4, py + 3 - bob, 8, 5); g.fillStyle = hat; g.fillRect(px + 4, py + 1 - bob, 8, 3); if (dir === 'E') g.fillRect(px + 10, py + 3 - bob, 3, 1); if (dir === 'W') g.fillRect(px + 3, py + 3 - bob, 3, 1);
  g.fillStyle = K; if (dir !== 'N') { if (dir !== 'W') g.fillRect(px + 9, py + 5 - bob, 1, 1); if (dir !== 'E') g.fillRect(px + 6, py + 5 - bob, 1, 1); } g.fillStyle = col; g.fillRect(px + 4, py + 8 - bob, 8, 5); g.fillStyle = '#3a3a5a'; g.fillRect(px + 4, py + 13 - bob, 3, 2); g.fillRect(px + 9, py + 13 - bob, 3, 2); }
function hpBar(x, y, w, m) { const r = Math.max(0, m.dhp / m.max); PP.rect(x, y, w, 5, K); PP.rect(x + 1, y + 1, (w - 2) * r, 3, r > .5 ? '#5ad06a' : r > .2 ? '#ffd23f' : '#ff5a5a'); }
function monCard(m, x, y, w, h, sel) { PP.box(x, y, w, h, m.hp <= 0 ? '#5a4a4a' : sel ? '#ffe9a8' : '#f4ead0', K); g.drawImage(IMG[m.s].small, x + 3, y + (h - 24) / 2); const s = SP[m.s]; PP.text(s.n, x + 30, y + 5, { c: K }); PP.rect(x + 30, y + 14, 26, 9, TCOL[s.t]); PP.text(s.t, x + 31, y + 15, { c: K }); PP.text('LV' + m.lv, x + w - 4, y + 15, { a: 'r', c: K }); const r = m.hp / m.max; PP.rect(x + 30, y + 26, w - 36, 5, K); PP.rect(x + 31, y + 27, (w - 38) * r, 3, r > .5 ? '#5ad06a' : r > .2 ? '#ffd23f' : '#ff5a5a'); if (h > 36) PP.text(m.hp + '/' + m.max, x + 30, y + 33, { c: '#5a4a3a' }); }
function draw() { PP.pad(state === 'world' && !panel && { grid: 1, move: 'WALK' }); g.fillStyle = '#5aa04a'; g.fillRect(0, 0, W, H);
  if (state === 'title') { g.fillStyle = '#7ac85a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.fillStyle = '#4a9a3a'; g.fillRect((i * 53) % W, 120 + (i * 29) % 80, 3, 6); } PP.text('MONSTER', W / 2, 18, { a: 'c', s: 3, c: '#ffd23f', sh: K }); PP.text('TAMER', W / 2, 44, { a: 'c', s: 3, c: '#fff', sh: K }); [0, 3, 6, 9, 12].forEach((s, i) => g.drawImage(IMG[s].big, 12 + i * 60, 70 + Math.sin(PP.time * 3 + i) * 3)); const has = save && save.team && save.team.length; PP.button(has ? 'CONTINUE' : 'NEW ADVENTURE', 110, 120, 100, 18); if (has) PP.button('START OVER', 110, 144, 100, 14, { fill: '#ffb0a0' }); PP.text('CATCH THEM, TRAIN THEM, BEAT THE CHAMPION', W / 2, 182, { a: 'c', c: K }); return; }
  if (state === 'starter') { PP.text('CHOOSE YOUR FIRST MONSTER', W / 2, 20, { a: 'c', s: 1, c: '#fff', sh: K }); ['SPROUTLE', 'EMBERPUP', 'BUBBLIN'].forEach((n, i) => { const x = 28 + i * 96, s = SP[SPI[n]]; PP.box(x, 60, 80, 96, '#f4ead0', K); g.drawImage(IMG[SPI[n]].big, x + 16, 66 + Math.sin(PP.time * 4 + i) * 2); PP.text(n, x + 40, 122, { a: 'c', c: K }); PP.rect(x + 26, 134, 28, 10, TCOL[s.t]); PP.text(s.t, x + 40, 135, { a: 'c', c: K }); }); PP.text('LEAF BEATS WATER, WATER BEATS FIRE, FIRE BEATS LEAF', W / 2, 176, { a: 'c', c: '#fff', sh: K }); return; }
  if (state === 'battle' || state === 'champ') { drawBattle(); if (state === 'champ') { g.fillStyle = '#000000cc'; g.fillRect(0, 0, W, H); PP.text('CHAMPION!', W / 2, 30, { a: 'c', s: 3, c: '#ffd23f', sh: K }); team.forEach((m, i) => g.drawImage(IMG[m.s].small, W / 2 - team.length * 15 + i * 30, 80 + Math.sin(PP.time * 4 + i) * 3)); PP.text('YOU BEAT CHAMPION NOVA!', W / 2, 118, { a: 'c', c: '#fff' }); PP.text('MONSTERS CAUGHT ' + save.caught.length + '/' + SP.length, W / 2, 132, { a: 'c', c: '#8ae0ff' }); PP.button('KEEP EXPLORING', 100, 150, 120, 18); } if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 2})`; g.fillRect(0, 0, W, H); } return; }
  const Z = ZONES[zone]; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) drawTile(map[y][x], x, y, Z);
  if (trainer) { person(trainer.x, trainer.y, trainer.beaten ? 'S' : 'W', Z.tr.c, '#3a3a5a'); if (!trainer.beaten) { const b = Math.abs(Math.sin(PP.time * 4)) * 2; PP.text('!', trainer.x * TS + 8, MY + trainer.y * TS - 9 - b, { a: 'c', c: '#ffd23f', sh: K }); } }
  person(pl.mx, pl.my, pl.dir, '#d04a4a', '#3a6ad0');
  if (pathQ.length) { const [tx, ty] = pathQ[pathQ.length - 1]; g.strokeStyle = '#ffffffaa'; g.strokeRect(tx * TS + 1.5, MY + ty * TS + 1.5, TS - 3, TS - 3); }
  PP.rect(0, 0, W, MY, K); PP.text(Z.n, 2, 1, { c: '#ffd23f' }); PP.text('$' + save.coins + '  ORBS ' + save.orbs, 120, 1, { c: '#fff' }); PP.text('TEAM', W - 50, 1, { c: '#8ae0ff' }); PP.text('DEX', W - 20, 1, { c: '#8ae0ff' });
  if (panel) drawPanel(); if (msgT > 0) { PP.box(60, 150, 200, 18, '#f4ead0', K); PP.text(msg, W / 2, 156, { a: 'c', c: K }); }
  if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 2})`; g.fillRect(0, 0, W, H); } }
function drawPanel() { g.fillStyle = '#000000aa'; g.fillRect(0, 0, W, H);
  if (panel === 'tent') { PP.box(90, 40, 140, 110, '#f4ead0', K); PP.text('REST TENT', W / 2, 50, { a: 'c', c: '#d04a4a' }); PP.button('HEAL TEAM', 110, 70, 100, 16); PP.button('BUY ORB  $15', 110, 92, 100, 16, { disabled: save.coins < 15 }); PP.text('YOU HAVE ' + save.orbs + ' ORBS', W / 2, 113, { a: 'c', c: K }); PP.button('LEAVE', 110, 126, 100, 16, { fill: '#c8c8d8' }); }
  if (panel === 'team') { PP.text('YOUR TEAM - TAP ONE TO MAKE IT LEAD', W / 2, 14, { a: 'c', c: '#fff' }); team.forEach((m, i) => { monCard(m, 20 + (i % 2) * 145, 30 + Math.floor(i / 2) * 44, 136, 40, i === 0); const n = movesOf(m).length; }); PP.button('CLOSE', 130, 172, 60, 16); }
  if (panel === 'dex') { PP.text('MONSTER DEX  CAUGHT ' + save.caught.length + '/' + SP.length, W / 2, 8, { a: 'c', c: '#fff' }); SP.forEach((s, i) => { const x = 8 + (i % 5) * 62, y = 22 + Math.floor(i / 5) * 52; const c = save.caught.includes(i), sn = save.seen.includes(i); PP.box(x, y, 58, 48, c ? '#f4ead0' : '#4a4a5a', K); if (sn) { g.globalAlpha = c ? 1 : .35; g.drawImage(IMG[i].small, x + 17, y + 3); g.globalAlpha = 1; } PP.text(sn ? s.n : '???', x + 29, y + 30, { a: 'c', c: c ? K : '#aaa' }); if (sn) { PP.rect(x + 16, y + 39, 26, 7, TCOL[s.t]); PP.text(s.t, x + 29, y + 39, { a: 'c', c: K }); } }); PP.button('CLOSE', 130, 178, 60, 16); } }
function drawMon(m, x, y, mine) { if (m.faint) return; let dx = 0; if (m.anim > 0) dx = Math.sin((1 - m.anim / .35) * Math.PI) * 14 * (mine ? 1 : -1); if (m.hurt > 0 && Math.floor(m.hurt * 20) % 2) return; const bob = Math.sin(PP.time * 3 + (mine ? 1 : 0)) * 1.5; g.drawImage(IMG[m.s].big, x + dx, y + bob); }
function drawBattle() { const Z = ZONES[zone]; const grd = g.createLinearGradient(0, 0, 0, 140); grd.addColorStop(0, zone === 2 ? '#3a3a5a' : zone === 3 ? '#7a3a3a' : zone === 4 ? '#6a7a9a' : '#8ad0ff'); grd.addColorStop(1, Z.g); g.fillStyle = grd; g.fillRect(0, 0, W, 140);
  g.fillStyle = Z.gg; g.beginPath(); g.ellipse(238, 84, 52, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, 130, 58, 12, 0, 0, 7); g.fill();
  const f = foe(), m = me(); if (bt.orb && !bt.orb.done) { const o = bt.orb, t = Math.min(1, o.t / .5); const ox = 80 + (238 - 80) * t, oy = 110 - Math.sin(t * Math.PI) * 60 + (t >= 1 ? -6 : 0); const sh = o.shake > 0 ? Math.sin(o.shake * 40) * 3 : 0; if (t < 1) drawMon(f, 214, 38, false); g.fillStyle = K; g.beginPath(); g.arc(ox + sh, t >= 1 ? 78 : oy, 6, 0, 7); g.fill(); g.fillStyle = '#ff5a5a'; g.fillRect(ox + sh - 5, (t >= 1 ? 78 : oy) - 5, 10, 5); g.fillStyle = '#fff'; g.fillRect(ox + sh - 5, (t >= 1 ? 78 : oy), 10, 4); g.fillStyle = K; g.fillRect(ox + sh - 5, (t >= 1 ? 78 : oy) - 1, 10, 2); } else if (!(bt.orb && bt.orb.done)) drawMon(f, 214, 38, false);
  drawMon(m, 60, 84, true);
  PP.box(8, 10, 128, 30, '#f4ead0', K); PP.text(SP[f.s].n, 14, 15, { c: K }); PP.text('LV' + f.lv, 130, 15, { a: 'r', c: K }); PP.rect(14, 26, 24, 9, TCOL[SP[f.s].t]); PP.text(SP[f.s].t, 15, 27, { c: K }); hpBar(42, 28, 88, f); if (bt.wild && save.caught.includes(f.s)) { g.fillStyle = '#ff5a5a'; g.fillRect(120, 5, 6, 6); }
  if (!bt.wild) for (let i = 0; i < bt.foes.length; i++) { g.fillStyle = bt.foes[i].hp > 0 ? '#ff5a5a' : '#5a5a6a'; g.fillRect(140 + i * 8, 14, 6, 6); }
  PP.box(184, 96, 130, 38, '#f4ead0', K); PP.text(SP[m.s].n, 190, 101, { c: K }); PP.text('LV' + m.lv, 308, 101, { a: 'r', c: K }); hpBar(190, 112, 118, m); PP.text(Math.ceil(m.dhp) + '/' + m.max, 308, 119, { a: 'r', c: K }); PP.rect(190, 129, 118, 2, '#c8c0a8'); PP.rect(190, 129, 118 * Math.min(1, m.xp / needXp(m)), 2, '#4aa0ff');
  PP.box(0, 140, W, 60, '#3a3a5a', K);
  if (bt.phase === 'msg') { if (cur) P2(cur.txt); }
  else if (bt.phase === 'menu') { PP.text('WHAT WILL', 12, 154, { c: '#fff' }); PP.text(SP[m.s].n + ' DO?', 12, 166, { c: '#ffd23f' }); PP.button('FIGHT', 164, 146, 74, 22, { fill: '#ff8a6a' }); PP.button('ORB x' + save.orbs, 242, 146, 74, 22, { disabled: !bt.wild || save.orbs <= 0, fill: '#ffd23f' }); PP.button('TEAM', 164, 172, 74, 22, { fill: '#8ad06a' }); PP.button('RUN', 242, 172, 74, 22, { fill: '#8ac8ff' }); }
  else if (bt.phase === 'moves') { movesOf(m).forEach((mv, i) => { const M = MOVES[mv], x = 6 + (i % 2) * 156, y = 146 + Math.floor(i / 2) * 26; const e = M.p ? eff(M.t, SP[f.s].t) : 1; PP.button(mv, x, y, 150, 22, { fill: TCOL[M.t] }); PP.text(M.p ? 'POW ' + M.p : M.fx.toUpperCase(), x + 146, y + 3, { a: 'r', c: '#00000088' }); if (e > 1) PP.text('GOOD', x + 4, y + 3, { c: '#1a5a2a' }); if (e < 1) PP.text('WEAK', x + 4, y + 3, { c: '#7a2a2a' }); }); PP.button('BACK', W - 44, 128, 40, 14, { fill: '#c8c8d8' }); }
  else if (bt.phase === 'swap') { g.fillStyle = '#000000bb'; g.fillRect(0, 0, W, H); PP.text(bt.forced ? 'PICK YOUR NEXT MONSTER' : 'SWAP TO WHICH MONSTER?', W / 2, 14, { a: 'c', c: '#fff' }); team.forEach((t, i) => monCard(t, 6 + (i % 3) * 104, 30 + Math.floor(i / 3) * 52, 100, 48, i === bt.me)); if (!bt.forced) PP.button('BACK', 130, 170, 60, 16, { fill: '#c8c8d8' }); }
  PP.drawParts(); }
function P2(t) { const lines = PP.wrap(t, 290); lines.forEach((l, i) => PP.text(l, 14, 154 + i * 12, { c: '#fff' })); if (curT > .25) { const b = Math.floor(PP.time * 3) % 2; g.fillStyle = '#ffd23f'; g.fillRect(W - 18, 186 + b, 6, 4); } }
PP.loop(update, draw);

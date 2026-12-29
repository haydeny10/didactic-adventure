/* only in the test copy: a finished village on both islands and a panel of test buttons */
function unlocked() {
  S.tut = -1; for (const k in TECH) S.lv[k] = 3; for (const k in JOB) if (!/^gard/.test(k)) { S.wk[k] = JOB[k].need; S.paid[k] = 1; }
  for (const p of PZ) S.done[p.id] = 1; for (const p of PZ2) S.done[p.id] = 1; S.done_n = PZ.length; S.done2_n = PZ2.length; for (const s of SIDE) S.side[s.id] = 1; S.fog.fill(1); for (const z of ZONE) S.zone[z.id] = 1; S.open.cove = 1;
  Object.assign(S.f, { grass: 9, lit: 1, wellst: 8, obs: 1, herb: [0, 1, 2, 3, 4, 5], piece: ['pool', 'cave', 'sand', 'trade'], o1: 1, o2: 1, o3: 1, tw: 6, tt: 3, totem: 3, fest: 1, ladder: 1, tools: 1, stewn: 9, pig: 1, sail: 3, pack: 1, lit2: 1, mir: [0, 1, 2, 3], bed: [3, 3, 3], oil: 3, lens: 2, lamp: 1 });
  Object.assign(S.tot, { wood: 300, stone: 200, food: 900, herbs: 40, fish: 60, taro: 60, pump: 40, lei: 12, rope: 8, look: 1, school: 1 }); Object.assign(S, { food: 900, wood: 500, stone: 300, herbs: 30, tech: 5000, cult: 5000, fire: 95, stew: 3, lei: 3, carv: 2, t: DAY * 4.25, spd: 99, hut: [3, 3, 3, 3, 3, 3, 3, 3], deco: DECO.length * .9, dc: DECO.map((d, i) => i) });
  for (const k in COL) { S.colset[k] = 1; for (let i = 1; i <= 6; i++) S.col[k + i] = 2; } S.pl = S.pl.map((q, i) => ({ k: i % 2 ? 'taro' : 'pump', g: .5 + i % 3 * .25 }));
  /* three generations of two big families, and some friends */
  S.V = []; S.past = []; S.rel = {}; let n = 0; const P = (g, age, far) => { const v = person({ g, age, u: (far ? IW + 850 : 430) + (n * 67) % 480, v: (far ? 2230 : 1660) + (n * 41) % (far ? 110 : 420) }); n++; for (const s of SK) v.sk[s] = min(100, kid(v) ? age * 2 : 30 + (n * 23 + s.length * 17) % 60); v.hap = 85; v.hun = 85; return v; }, wed = (a, b) => { a.pa = b.id; b.pa = a.id; return [a, b]; }, born = (p, g, age, far) => { const c = P(g, age, far); c.mum = p[0].id; c.dad = p[1].id; p.forEach(q => q.kids.push(c.id)); return c; };
  for (let f = 0; f < 2; f++) { const top = wed(P(1, 60 + f), P(0, 62)), a = born(top, 1, 36), b = born(top, 0, 33), c = born(top, f, 29, 1), x = wed(a, P(0, 37)), y = wed(P(1, 32), b); born(top, 1 - f, 24, 1); born(x, 0, 11); born(x, 1, 8); born(x, f, 4); born(y, 1, 7); born(y, 0, 3); if (f) wed(c, P(0, 30, 1)); }
  for (let i = 0; i < 4; i++) P(i % 2, 21 + i * 3, i > 1); S.goals = []; goalsFill(); block();
}
const TST = [['Time', [['night', 'Go to night'], ['day', 'Go to morning'], ['tide', 'Low tide'], ['season', 'Next season']]], ['Special days', [['whale', 'Whale visit'], ['race', 'Canoe race'], ['puddle', 'Puddle day'], ['lantern', 'Lantern night']]], ['Village', [['wish', 'Everyone wishes'], ['stuff', 'Fill the stores'], ['year', 'Everyone 5 years older'], ['happy', 'Heal and cheer all']]], ['Play the puzzles', [['tam', 'Tamoani from the start'], ['new', 'Whole game from the start'], ['all', 'Unlock everything again']]]];
const pTest = () => '<p class="lead">This copy has its own save. Your real village is not touched.</p>' + TST.map(([h, l]) => `<h3>${h}</h3><div class="tsg">${l.map(q => `<button data-a="test:${q[0]}">${q[1]}</button>`).join('')}</div>`).join('');
PAN.test = [pTest, 'Test buttons', 'k_build'];
function toTime(p) { S.t += ((p - S.t % DAY / DAY + 1) % 1) * DAY; }
function testAct(k) {
  if (race) return; const see = (o, z) => { const q = O[o]; fly(q.u, oy(q) + 40, z || .85); }; closeP(); S.ev = null; toastQ = []; S.w = 0; S.wT = 700;
  if (k === 'night') toTime(.76); else if (k === 'day') toTime(.16); else if (k === 'tide') { waitFor('tide'); see('q_door'); } else if (k === 'season') { S.spec = null; S.t += SEA; note(SEAS[season()].n + ' has begun.', 'i_cal'); }
  else if (['whale', 'race', 'puddle', 'lantern'].includes(k)) { S.spec = null; if (k === 'lantern') toTime(.76); else if (night()) toTime(.2); S.spd = Math.floor(S.t / SEA); startSpec(k); see({ whale: 'whale', race: 'racest', puddle: 'puddle0', lantern: 'lstand' }[k]); }
  else if (k === 'wish') { let i = 0; for (const v of S.V) if (!v.wish && !babe(v) && i < 8) { newWish(v); if (v.wish) i++; } tabP = 'wish'; showP('puz'); }
  else if (k === 'stuff') { S.food = 900; S.wood = 500; S.stone = 300; S.herbs = 30; S.tech += 2000; S.cult += 2000; S.lei = 3; S.stew = 3; S.carv = 2; S.fire = 95; }
  else if (k === 'year') S.V.forEach(v => { v.age += 5; }); else if (k === 'happy') S.V.forEach(v => { v.hap = v.hp = v.hun = 100; v.sick = 0; });
  else { fresh0(); if (k !== 'new') unlocked(); if (k === 'tam') { for (const p of PZ2) { delete S.done[p.id]; } for (const j in JOB2) { S.wk[j] = 0; S.paid[j] = 0; } S.done.sail = 1; S.done2_n = 1; S.wk.bigc = JOB2.bigc.need; for (const s of ['temple']) delete S.side[s]; Object.assign(S.f, { sail: 3, pack: 1, lit2: 0, mir: [], bed: [0, 0, 0], oil: 0, lens: 0, lamp: 0 }); S.fog = S.fog.map((q, i) => i % FW < 48 ? 1 : 0); S.V.forEach(v => { if (isle(v.u)) { v.u = 520 + v.id * 31 % 260; v.v = 1800; v.task = v.path = null; } }); block(); } sel = follow = null; fogA = null; fogV = -1; critters(); begin(); save(); if (k === 'tam') { fly(O.bigc.u, oy(O.bigc) - 60, .9); note('Drop grown-ups on the long canoe to sail.', 'koko'); } }
  hudK = ''; hud(); save();
}

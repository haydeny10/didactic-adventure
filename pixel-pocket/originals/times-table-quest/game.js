/* Times Table Quest - an original Pixel Pocket learning game */
const g0 = () => EDU.g(), TB = [2, 10, 5, 3, 4, 8, 6, 7, 9, 11, 12, 0];
const SC = [
  ['MEADOW', { sky: ['#6ec8ff', '#d8f4ff'], sun: '#ffe36a', cloud: '#ffffff', far: '#8ad47a', mid: '#5cba5c', gnd: '#4aa04a', deco: ['tree', 'flower', 'flower'], gy: 150 }],
  ['SEASIDE', { sky: ['#4ab8f0', '#c8f4f4'], sun: '#fff0a0', cloud: '#ffffff', far: '#3a9ad8', gnd: '#f0d48a', deco: ['palm', 'rock'], gy: 150 }],
  ['MUSHROOM WOOD', { sky: ['#2c6a6a', '#8ad0a0'], far: '#2a7a5a', mid: '#1f6248', gnd: '#2c5a38', deco: ['pine', 'tree', 'flower'], gy: 150 }],
  ['HOT DESERT', { sky: ['#ff9a5a', '#ffe0a0'], sun: '#fff4c0', far: '#e89a50', mid: '#d88040', gnd: '#e8b060', deco: ['cactus', 'rock'], gy: 150 }],
  ['WINDY HILLS', { sky: ['#8ab4f0', '#f0f4ff'], cloud: '#ffffff', peak: '#7a8ab8', cap: '#ffffff', mid: '#7ab87a', gnd: '#5c9a5c', deco: ['pine', 'rock'], gy: 150 }],
  ['CORAL CAVE', { sky: ['#0e3a6e', '#2a9ab8'], far: '#1a5a88', gnd: '#c8a878', deco: ['coral', 'rock'], gy: 150 }],
  ['CASTLE TOWN', { sky: ['#7a5ac0', '#ffb8a0'], sun: '#ffe0a0', cloud: '#ffd8e0', far: '#5a4a90', gnd: '#6a9a5a', deco: ['house', 'tree'], gy: 150 }],
  ['STORM PEAK', { sky: ['#2a3050', '#7a88b0'], cloud: '#8a94b4', peak: '#3c4668', cap: '#d8e0f8', gnd: '#4a5470', deco: ['rock', 'pine'], gy: 150 }],
  ['SNOWFIELD', { sky: ['#5aa0e0', '#e4f4ff'], cloud: '#ffffff', peak: '#a8c0e4', cap: '#ffffff', gnd: '#f0f6ff', deco: ['pine'], snow: 1, gy: 150 }],
  ['LAVA LAND', { sky: ['#3a1020', '#d8502c'], peak: '#4a1c28', gnd: '#5a2a2c', edge: '#ff8a3a', deco: ['rock'], stone: '#6a3a3c', gy: 150 }],
  ['CRYSTAL MINE', { sky: ['#1c1440', '#5a3c98'], stars: 1, far: '#3a2870', gnd: '#483680', deco: ['crystal', 'rock'], stone: '#6a58a8', gy: 150 }],
  ['STAR TOWER', { sky: ['#0c0c2c', '#4a2a6a'], stars: 1, sun: '#fff4d0', moon: 1, city: '#1c1a44', gnd: '#2c2858', gy: 150 }]];
const TIP = { 2: 'THE 2 TIMES TABLE IS JUST DOUBLING', 10: 'TIMES 10 - THE ANSWER ENDS IN 0', 5: 'TIMES 5 - ANSWERS END IN 5 OR 0', 3: 'TIMES 3 - DOUBLE IT, THEN ADD ONE MORE', 4: 'TIMES 4 - DOUBLE IT, THEN DOUBLE AGAIN', 8: 'TIMES 8 - DOUBLE, DOUBLE, DOUBLE', 6: 'TIMES 6 - DO TIMES 5, THEN ADD ONE MORE', 7: 'TIMES 7 - DO TIMES 5 AND TIMES 2, THEN ADD', 9: 'TIMES 9 - DO TIMES 10, THEN TAKE ONE AWAY', 11: 'TIMES 11 - DO TIMES 10, THEN ADD ONE MORE', 12: 'TIMES 12 - DO TIMES 10 AND TIMES 2, THEN ADD', 0: 'EVERY TABLE MIXED UP - THE FINAL QUEST' };
let q = null, typed = '', mon = { k: 0, hp: 2, max: 2, x: 0, hurt: 0, t: 0 }, spell = null, castT = 0, sulk = 0;
/* monsters: colour, belly, shape */
const MC = [['#7ad05a', '#d4f4a0'], ['#4ab4e8', '#c8f0ff'], ['#e86a8a', '#ffc8d4'], ['#f0a03c', '#ffe4a8'], ['#a878e8', '#e0ccff'], ['#48c0b0', '#c0f8e8'], ['#e85a4a', '#ffc0a8'], ['#7888b8', '#d0d8f0'], ['#b8d8f8', '#ffffff'], ['#ff6a30', '#ffd070'], ['#c870d8', '#f8c8ff'], ['#5a5ad0', '#c0c0ff']];
const beast = (w, v, big) => EDU.art('ttq' + w + '_' + v + big, 64, 64, c => { const [b, l] = MC[w], K = EDU.K, r = big ? 24 : 19, cy = 60 - r, oe = EDU.oe, el = EDU.el, tri = EDU.tri, X = (s, n) => 32 + s * n, two = f => { f(1); f(-1); };
  if (v === 0 || big) two(s => { tri(c, [[X(s, r * .5), cy - r * .7], [X(s, r * .95), cy - r - 9], [X(s, r * .95), cy - r * .3]], K); tri(c, [[X(s, r * .58), cy - r * .7], [X(s, r * .88), cy - r - 5], [X(s, r * .88), cy - r * .4]], '#fff0c8'); });
  if (v === 1) two(s => { EDU.line(c, X(s, 5), cy - r + 2, X(s, 11), cy - r - 9, K, 3); oe(c, X(s, 11), cy - r - 9, 3, 3, l); });
  if (v === 2 || big) two(s => { tri(c, [[X(s, r - 3), cy - 4], [X(s, r + 11), cy - 15], [X(s, r + 11), cy + 9]], K); tri(c, [[X(s, r - 3), cy - 2], [X(s, r + 9), cy - 11], [X(s, r + 9), cy + 6]], l); });
  two(s => oe(c, X(s, r * .5), 60, 6, 3, b)); oe(c, 32, cy, r, r - 1, b); el(c, 32, cy + r * .45, r * .62, r * .45, l); el(c, 26, cy - r * .55, r * .35, r * .16, '#ffffff50');
  for (let i = 0; i < 4; i++) EDU.R(c, 20 + i * 7, cy + r * .3 + (i % 2) * 5, 2, 2, b);
  if (v === 1) { oe(c, 32, cy - 4, 7, 7, '#fff'); el(c, 31, cy - 3, 3, 3, K); EDU.R(c, 32, cy - 5, 2, 2, '#fff'); } else two(s => { oe(c, X(s, r * .38), cy - 4, 4, 4, '#fff'); el(c, X(s, r * .38) - 1, cy - 3, 2, 2, K); if (big) EDU.line(c, X(s, 4), cy - 9, X(s, 14), cy - 12, K, 2); });
  EDU.R(c, 24, cy + 6, 17, 5, K); EDU.R(c, 25, cy + 7, 15, 3, '#8a2438'); [25, 30, 37].forEach(x => tri(c, [[x, cy + 7], [x + 3, cy + 7], [x + 1.5, cy + 10]], '#fff'));
  if (big) { tri(c, [[22, cy - r + 1], [20, cy - r - 11], [27, cy - r - 5], [32, cy - r - 13], [37, cy - r - 5], [44, cy - r - 11], [42, cy - r + 1]], K); tri(c, [[24, cy - r], [22, cy - r - 7], [27, cy - r - 3], [32, cy - r - 10], [37, cy - r - 3], [42, cy - r - 7], [40, cy - r]], '#ffd23f'); } });
const wizard = () => EDU.art('wiz', 56, 74, c => { const K = EDU.K; EDU.tri(c, [[28, 40], [8, 72], [48, 72]], K); EDU.tri(c, [[28, 42], [11, 70], [45, 70]], '#5a4ad8'); EDU.R(c, 26, 48, 4, 22, '#8a7af8'); EDU.R(c, 11, 67, 34, 3, '#ffd23f'); c.drawImage(EDU.animal('cat'), 4, 12); EDU.tri(c, [[30, 0], [10, 27], [46, 27]], K); EDU.tri(c, [[30, 3], [14, 25], [43, 25]], '#5a4ad8'); EDU.oe(c, 28, 27, 20, 3, '#7a6af0'); PP.x = (o => (PP.x = c, PP.text('★', 25, 13, { c: '#ffd23f' }), o))(PP.x); });
function ask(lv) {
  const T = TB[lv.w], mix = T === 0, hi = lv.i === 0 ? 6 : 12; let pool = [];
  for (const t of mix ? [3, 4, 6, 7, 8, 9, 12] : [T]) for (let b = lv.i === 0 ? 1 : 2; b <= hi; b++) pool.push(t + 'x' + b);
  if (lv.boss && !mix && lv.w > 1) { const o = TB.slice(0, lv.w); for (let k = 0; k < 5; k++) pool.push(EDU.pick(o) + 'x' + EDU.ri(3, 9)); pool = [...new Set(pool)]; }
  const id = EDU.next(pool), [a, b] = id.split('x').map(Number), kind = lv.endless || lv.daily || lv.boss ? EDU.pick(['pick', 'miss', 'type']) : ['pick', 'pick', 'miss', 'type'][lv.i] || 'pick';
  const ans = kind === 'miss' ? b : a * b, wr = kind === 'miss' ? [b - 1, b + 1, b + 2, b - 2, a] : [a * (b + 1), a * (b - 1), a * b + 1, a * b - 2, a * b + 10, a + b, (a + 1) * b];
  q = { id, a, b, kind, ans, opts: EDU.opts(ans, wr.filter(n => n > 0)), t: 0, say: a + ' × ' + b + ' = ' + a * b }; typed = '';
  if (mon.hp <= 0 || EDU.asked === 1) { const n = lv.boss ? lv.rounds : 2; mon = { w: lv.w, v: EDU.ri(0, 2), hp: n, max: n, big: lv.boss ? 1 : 0, x: 90, hurt: 0, t: 0 }; }
}
function reply(v, x, y) { if (v === q.ans) { castT = .5; spell = { t: 0, x: 74, y: 92 }; EDU.ok(182, 96, q.id, { wait: 1.05 }); } else { sulk = .6; EDU.no(x, y, q.id, q.say); if (q.kind !== 'type') EDU.mark(q.opts.indexOf(v)); typed = ''; } }
EDU.start({
  id: 'times-table-quest', title: ['TIMES TABLE', 'QUEST'], tint: ['#ffe66a', '#8ae4ff'], per: 5, sayY: 22,
  worlds: SC.map((s, i) => ({ n: s[0], sub: TB[i] ? 'THE ' + TB[i] + ' TIMES TABLE' : 'ALL THE TABLES', scene: s[1], how: TIP[TB[i]] })), how: 'SOLVE THE SUM TO CAST A SPELL',
  skills: TB.filter(t => t).sort((a, b) => a - b).map(t => ({ n: t + ' TIMES TABLE', ids: new RegExp('^' + t + 'x') })),
  make: ask, auto() { reply(q.ans, 120, 200); },
  hero(x, y, t) { EDU.put(wizard(), x - 58, y - 16 + Math.sin(t * 3) * 1.5); EDU.put(beast(Math.floor(t / 9) % 12, Math.floor(t / 3) % 3, 0), x + 56, y - 14 - Math.abs(Math.sin(t * 4)) * 6); },
  update(dt) { mon.t += dt; mon.x = Math.max(0, mon.x - dt * 260); mon.hurt = Math.max(0, mon.hurt - dt); castT = Math.max(0, castT - dt); sulk = Math.max(0, sulk - dt); if (spell) { spell.t += dt * 2.6; const k = spell.t; PP.parts.push({ x: 74 + 104 * k, y: 88 - Math.sin(k * 3.1) * 26, vx: 0, vy: 0, t: .3, c: ['#ffd23f', '#8ae4ff', '#ff8ad0'][Math.floor(k * 20) % 3], g: 0, sz: 2 }); if (k >= 1) { spell = null; mon.hp--; mon.hurt = .4; PP.shake(4); PP.sfx(mon.hp <= 0 ? 'boom' : 'hit'); PP.burst(178, 100, mon.hp <= 0 ? 40 : 16, [MC[mon.w][0], MC[mon.w][1], '#fff'], 110, .8); } } },
  render() {
    const t = EDU.time(), g = g0(); EDU.el(g, 56, 153, 22, 4, '#00000040'); EDU.put(wizard(), 56 + (castT > 0 ? 4 : 0) - (sulk > 0 ? Math.sin(sulk * 40) * 2 : 0), 118 + Math.sin(t * 3)); EDU.line(g, 82, 146, 82 + (castT > 0 ? 6 : 0), 104, '#7a4a2c', 3); EDU.oe(g, 82 + (castT > 0 ? 6 : 0), 101, 4, 4, castT > 0 ? '#fff' : '#8ae4ff');
    if (mon.hp > 0) { const y = 124 - (mon.big ? 6 : 0), hop = Math.abs(Math.sin(mon.t * 3)) * 4; EDU.el(g, 180 + mon.x, 153, 22, 4, '#00000040'); EDU.put(beast(mon.w, mon.v, mon.big), 180 + mon.x + (mon.hurt ? Math.sin(mon.hurt * 60) * 4 : 0), y - hop, mon.big ? 1.35 : 1.1, { sy: 1 + Math.sin(mon.t * 6) * .02 }); PP.box(154, 160, 54, 7, '#3a3a4a', EDU.K); PP.rect(155, 161, 52 * mon.hp / mon.max, 5, '#ff5a72'); }
    if (spell) { const k = spell.t; EDU.oe(g, 74 + 104 * k, 88 - Math.sin(k * 3.1) * 26, 5, 5, '#fff', '#ffd23f'); }
    EDU.panel(12, 172, 216, 38); const s = q.kind === 'miss' ? q.a + ' × ? = ' + q.a * q.b : q.a + ' × ' + q.b + ' = ' + (EDU.busy() ? q.ans : q.kind === 'type' ? typed || '?' : '?'); PP.text(s, 120, 181, { a: 'c', s: 3, c: EDU.K });
    if (q.kind === 'type') { const ks = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'OK']; ks.forEach((k, i) => { const x = 39 + (i % 3) * 56, y = 216 + Math.floor(i / 3) * 25, hit = EDU.btn(k, x, y, 50, 21, { s: 2, fill: k === 'OK' ? '#7ae08a' : k === '←' ? '#ff9ab4' : '#8ad4ff', disabled: EDU.busy(), off: '#8ad4ff' }) || (!EDU.busy() && (/\d/.test(k) ? PP.hit('Digit' + k) : k === 'OK' ? PP.hit('Enter') : PP.hit('Backspace'))); if (hit) { if (k === '←') typed = typed.slice(0, -1); else if (k === 'OK') { if (typed) reply(+typed, 120, 200); } else if (typed.length < 3) typed += k; } }); }
    else { const i = EDU.choices(q.opts.map(String), 220, { h: 40 }); if (i >= 0) reply(q.opts[i], 70 + (i % 2) * 100, 240 + (i >> 1) * 44); }
  } });

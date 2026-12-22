/* Close Enough - an original Pixel Pocket trivia game. Slide to your best guess and fire the arrow. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, k = .5, T = 0, arr = null, held = 0, hint = '', miss = [];
const pick = val => { if (EDU.busy() || arr || q.got) return; arr = { t: 0, val }; PP.sfx('jump'); };
const land = val => { arr = null; const d = Math.abs(val - q.a), x = X(q.a); if (d <= q.tol) { q.got = 1; q.g = val; EDU.ok(X(val), 128, q.id, { wait: 2.1, t: d <= q.tol * .15 ? 'BULLSEYE!' : 'CLOSE ENOUGH!' }); PP.shake(2); } else { hint = val < q.a ? 'MORE THAN ' + f(val) + '!' : 'LESS THAN ' + f(val) + '!'; miss.push(val); EDU.no(X(val), 128, q.id, q.tell); } };
const X = v => 22 + 196 * (v - q.lo) / (q.hi - q.lo), f = v => v >= 10000 ? String(v).replace(/\B(?=(\d{3})+$)/g, ',') : String(v), V = () => { const s = (q.hi - q.lo) / q.step; return q.lo + Math.round(k * s) * q.step; };
TV.start({ id: 'close-enough', title: ['CLOSE', 'ENOUGH'], tint: ['#ffe66a', '#ff8a6a'], how: 'SLIDE THE BOW TO YOUR BEST GUESS, THEN FIRE', sayY: 74, per: 4, auto() { if (!arr) pick(q.a); }, /* question | answer | lowest | highest | step | how close counts */
  worlds: [{ n: 'COUNTING CAMP', sub: 'EASY NUMBERS', scene: sc('park'), d: `HOW MANY LETTERS ARE IN THE ALPHABET?|26|10|40|1|2
  HOW MANY HOURS ARE IN A DAY?|24|6|40|1|2
  HOW MANY WEEKS ARE IN A YEAR?|52|20|80|1|4
  HOW MANY TEETH DO MOST ADULTS HAVE?|32|10|50|1|3
  HOW MANY EGGS ARE IN TWO DOZEN?|24|6|40|1|2
  HOW MANY SQUARES ARE ON A CHESSBOARD?|64|20|100|1|5
  HOW MANY SECONDS ARE IN TWO MINUTES?|120|30|200|5|10
  HOW MANY DAYS ARE IN MARCH?|31|20|40|1|1
  HOW MANY LEGS DO TEN SPIDERS HAVE?|80|20|120|2|4
  HOW MANY CENTS ARE IN 3 DOLLARS?|300|50|500|10|20` }, { n: 'BODY BUTTS', sub: 'YOUR BODY', scene: sc('beach'), d: `HOW MANY BONES DOES AN ADULT HAVE?|206|50|400|2|30
  WHAT IS NORMAL BODY TEMPERATURE IN C?|37|20|60|1|2
  HOW MANY BABY TEETH DO CHILDREN GET?|20|5|40|1|3
  HOW MANY BONES ARE IN ONE HAND AND WRIST?|27|5|50|1|5
  HOW MANY BONES ARE IN ONE FOOT AND ANKLE?|26|5|50|1|5
  HOW MANY RIBS DO MOST PEOPLE HAVE?|24|6|40|1|3
  HOW MANY MINUTES DOES A 2 HOUR FILM LAST?|120|60|200|5|10
  WHAT PERCENT OF AN ADULT IS WATER, ROUGHLY?|60|10|100|2|10
  HOW MANY MUSCLES ARE THERE, ROUGHLY?|600|100|1000|20|100` }, { n: 'WILD RANGE', sub: 'ANIMAL NUMBERS', scene: sc('desert'), d: `HOW MANY KM/H CAN A CHEETAH RUN, ROUGHLY?|100|20|200|5|20
  HOW MANY STOMACH PARTS DO 3 COWS HAVE?|12|2|24|1|1
  HOW MANY HOURS A DAY CAN A KOALA SLEEP?|20|2|24|1|2
  HOW MANY MONTHS IS AN ELEPHANT PREGNANT?|22|2|36|1|3
  HOW LONG IS A BIG BLUE WHALE, IN METRES?|30|5|60|1|5
  HOW TALL IS A TALL GIRAFFE, IN METRES?|5|1|12|1|1
  HOW MANY DAYS UNTIL A HEN'S EGG HATCHES?|21|5|50|1|4
  HOW MANY ARMS DO SIX OCTOPUSES HAVE?|48|10|80|1|2
  HOW MANY DEGREES CAN AN OWL TURN ITS HEAD?|270|30|360|10|40
  HOW MANY YEARS CAN A BOWHEAD WHALE LIVE?|200|20|400|10|50` }, { n: 'WORLD TARGETS', sub: 'EARTH AND PLACES', scene: sc('snow'), d: `HOW MANY COUNTRIES ARE IN THE UN?|193|50|300|1|20
  WHAT PERCENT OF EARTH IS COVERED BY WATER?|71|10|100|1|8
  HOW TALL IS THE EIFFEL TOWER, IN METRES?|330|50|600|10|50
  HOW HIGH IS EVEREST, IN METRES?|8849|2000|15000|50|900
  HOW MANY COUNTRIES DOES AUSTRALIA BORDER BY LAND?|0|0|10|1|0
  HOW MANY COUNTRIES ARE IN AFRICA?|54|10|100|1|8
  HOW MANY STARS ARE ON THE USA FLAG?|50|10|80|1|4
  HOW MANY STRIPES ARE ON THE USA FLAG?|13|3|30|1|2
  AT HOW MANY DEGREES C DOES WATER BOIL AT SEA LEVEL?|100|20|200|5|10
  HOW MANY TIME ZONES DOES CHINA USE?|1|1|12|1|0` }, { n: 'MOON SHOT', sub: 'SPACE AND TIME', scene: sc('space'), d: `IN WHAT YEAR DID PEOPLE FIRST WALK ON THE MOON?|1969|1900|2020|1|6
  HOW MANY DAYS DOES THE MOON TAKE TO CIRCLE EARTH?|27|5|60|1|4
  HOW MANY MINUTES DOES SUNLIGHT TAKE TO REACH US?|8|1|30|1|2
  HOW MANY PEOPLE HAVE WALKED ON THE MOON?|12|1|40|1|3
  HOW MANY YEARS ARE IN A CENTURY?|100|10|200|5|10
  HOW MANY EARTH DAYS IS A YEAR ON MERCURY?|88|10|400|2|30
  HOW MANY PLANETS CIRCLE THE SUN?|8|2|15|1|0
  IN WHAT YEAR DID WORLD WAR 2 END?|1945|1900|2000|1|4
  HOW MANY YEARS ARE IN A MILLENNIUM?|1000|100|2000|50|100
  HOW MANY DAYS ARE IN A LEAP YEAR?|366|300|400|1|2` }],
  make(lv) { const [id, s] = TV.next(lv), p = s.split('|'), n = p.slice(1).map(Number); q = TV.q = { id, Q: p[0], a: n[0], lo: n[1], hi: n[2], step: n[3], tol: Math.max(n[4] > 0 ? 1 : 0, lv.i > 1 ? n[4] * .75 : n[4]), tell: p[1] + ' - ' + p[0] }; k = .5; if (V() === q.a) k = .3; arr = null; hint = ''; miss = []; },
  update(dt) { T += dt; if (arr && (arr.t += dt * 2.4) >= 1) land(arr.val); const st = q.step / (q.hi - q.lo); const d = (PP.right() ? 1 : 0) - (PP.left() ? 1 : 0); if (d && !arr && !q.got) { held += dt; if (held > .1) { held = .03; k = Math.max(0, Math.min(1, k + d * st)); } } else held = .1; },
  hero(x, y, t) { const g = EDU.g(); [22, 16, 10, 4].forEach((r, i) => oe(g, x - 40, y - 8, r, r, ['#fff', '#ff6a5a', '#fff', '#ff6a5a'][i])); EDU.put(TV.buddy('bunny', '#4a9a4a'), x + 40, y - 6 + Math.sin(t * 3) * 2, 1, { flip: 1 }); },
  render() { const g = EDU.g(), B = EDU.busy(), P = PP.ptr; TV.head(q.Q);
    if (!B && !arr && !q.got && P.down && P.y > 176 && P.y < 268) k = Math.max(0, Math.min(1, (P.x - 22) / 196)); const v = V(), x = arr ? X(arr.val) : q.got ? X(q.g) : X(v);
    PP.box(8, 104, 224, 44, '#d8a868', K, '#f0c888'); for (let i = 0; i < 11; i++) { PP.rect(22 + i * 19.6, 104, 1, i % 5 ? 7 : 12, K); } PP.text(f(q.lo), 13, 138, { c: K }); PP.text(f(q.hi), 228, 138, { a: 'r', c: K });
    miss.forEach(m => { const mx = X(m); line(g, mx, 118, mx, 132, '#7a7a8a', 2); }); if (q.got) { const tx = X(q.a); [15, 11, 7, 3].forEach((r, i) => oe(g, tx, 126, r, r, ['#fff', '#ff6a5a', '#fff', '#ff6a5a'][i])); PP.text('↓', tx, 90, { a: 'c', s: 2, c: '#ffe66a', sh: K }); const s = 'ANSWER ' + f(q.a); PP.box(120 - PP.tw(s, 2) / 2 - 6, 154, PP.tw(s, 2) + 12, 20, '#d0ffc8', K); PP.text(s, 120, 158, { a: 'c', s: 2, c: '#1f7a3a' }); } else if (hint) { PP.box(120 - PP.tw(hint, 1.5) / 2 - 6, 154, PP.tw(hint, 1.5) + 12, 17, '#ffd8d0', K); PP.text(hint, 120, 158, { a: 'c', s: 1.5, c: '#c8302c' }); }
    const ay = arr ? 214 - arr.t * 88 : q.got ? 130 : 210; line(g, x, ay, x, ay + 24, '#7a4a2c', 2); tri(g, [[x, ay - 7], [x - 4, ay + 1], [x + 4, ay + 1]], '#5a6a8a'); tri(g, [[x, ay + 18], [x - 5, ay + 28], [x + 5, ay + 28]], '#ff6a5a'); if (!q.got) { g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.arc(x, 236, 19, 3.4, 6.02); g.stroke(); g.strokeStyle = '#a8683a'; g.lineWidth = 3; g.beginPath(); g.arc(x, 236, 19, 3.4, 6.02); g.stroke(); line(g, x - 18, 231, x, arr ? 232 : 238, '#fff'); line(g, x + 18, 231, x, arr ? 232 : 238, '#fff'); EDU.put(EDU.animal('bunny'), x, 254, .62); }
    PP.rect(0, 272, 240, 48, '#1a1a2ab0'); const st = q.step / (q.hi - q.lo); if (EDU.btn('-', 8, 280, 32, 32, { s: 3, fill: '#8ad4ff' })) k = Math.max(0, k - st); if (EDU.btn('+', 200, 280, 32, 32, { s: 3, fill: '#8ad4ff' })) k = Math.min(1, k + st); if (EDU.btn('FIRE ' + f(v), 48, 280, 144, 32, { s: 2, disabled: B || !!arr, off: '#ffc22b' }) || !B && PP.hit('Space', 'Enter')) pick(v); } }); }

/* Crossword Cottage - an original Pixel Pocket crossword with short, friendly clues */
const W = 240, H = 320, g = ST.screen(W, H, '#8a5a3a'), K = '#1a1a2a', snd = n => { if (!ST.quiet) SND.play(n); };
const WORLDS = [{ n: 'FRONT PORCH', c: '#5ab06a' }, { n: 'COSY KITCHEN', c: '#e0903a' }, { n: 'ATTIC LIBRARY', c: '#7a5ac8' }];
/* word|clue, easiest group first. Every clue was written for this game */
const BANK = [`CAT|IT PURRS
DOG|IT WAGS ITS TAIL
SUN|IT SHINES IN THE DAY
MOON|IT GLOWS AT NIGHT
EGG|A HEN LAYS IT
BEE|IT MAKES HONEY
RAIN|WATER FROM THE CLOUDS
SNOW|COLD WHITE FLAKES
FISH|IT SWIMS AND HAS FINS
BIRD|IT HAS FEATHERS AND A BEAK
TREE|IT HAS A TRUNK AND LEAVES
MILK|WHITE DRINK FROM A COW
CAKE|IT HAS CANDLES ON A BIRTHDAY
BOOK|YOU READ IT
SHOE|YOU WEAR IT ON YOUR FOOT
HAT|YOU WEAR IT ON YOUR HEAD
BED|YOU SLEEP IN IT
DOOR|YOU KNOCK ON IT
KEY|IT OPENS A LOCK
CLOCK|IT TELLS THE TIME
TRAIN|IT RUNS ON RAILS
BOAT|IT FLOATS ON WATER
STAR|IT TWINKLES IN THE SKY
APPLE|A CRUNCHY FRUIT FROM A TREE
LEMON|A SOUR YELLOW FRUIT
HOUSE|A PLACE TO LIVE
HORSE|YOU RIDE IT WITH A SADDLE
SHEEP|WOOL COMES FROM IT
DUCK|IT SAYS QUACK
FROG|A GREEN HOPPER BY THE POND
BREAD|YOU MAKE TOAST FROM IT
SPOON|YOU EAT SOUP WITH IT
TABLE|YOU EAT DINNER AT IT
CHAIR|YOU SIT ON IT
GRASS|IT IS GREEN AND NEEDS MOWING
TIGER|A BIG CAT WITH STRIPES
WATER|IT COMES OUT OF A TAP
SOCK|IT GOES ON BEFORE YOUR SHOE
NOSE|YOU SMELL WITH IT
EAR|YOU HEAR WITH IT
HAND|IT HAS FIVE FINGERS
RED|THE COLOUR OF A RIPE TOMATO
TEN|THE NUMBER AFTER NINE
KITE|IT FLIES ON A STRING
NEST|A HOME FOR EGGS`, `ZEBRA|A STRIPY COUSIN OF THE HORSE
PIANO|IT HAS BLACK AND WHITE KEYS
HONEY|SWEET FOOD MADE BY BEES
OCEAN|A VERY BIG SEA
RIVER|IT FLOWS DOWN TO THE SEA
CANDLE|IT HAS A WICK AND A FLAME
BUTTER|YOU SPREAD IT ON TOAST
WINTER|THE COLDEST SEASON
SUMMER|THE HOTTEST SEASON
SPIDER|IT HAS EIGHT LEGS AND SPINS A WEB
RABBIT|IT HOPS AND HAS LONG EARS
MONKEY|IT SWINGS THROUGH THE TREES
GARDEN|WHERE FLOWERS ARE GROWN
KETTLE|IT BOILS WATER FOR TEA
PENCIL|YOU WRITE WITH IT AND SHARPEN IT
ORANGE|A FRUIT AND A COLOUR
CARROT|AN ORANGE VEGETABLE
CASTLE|A KING MAY LIVE HERE
DRAGON|IT BREATHES FIRE IN STORIES
PIRATE|A ROBBER AT SEA
ISLAND|LAND WITH WATER ALL AROUND
TURTLE|IT CARRIES ITS HOME ON ITS BACK
WHALE|THE LARGEST ANIMAL IN THE SEA
EAGLE|A LARGE BIRD OF PREY
ONION|IT MAY MAKE YOU CRY WHEN YOU CUT IT
UNCLE|HE IS MARRIED TO YOUR AUNT
NURSE|SOMEONE WHO CARES FOR THE SICK
OVEN|YOU BAKE A CAKE IN IT
ANCHOR|IT STOPS A SHIP DRIFTING
IGLOO|A HOUSE MADE OF SNOW
ROBOT|A MACHINE THAT DOES JOBS
TEETH|YOU BRUSH THEM TWICE A DAY
LADDER|YOU CLIMB IT TO REACH HIGH UP
TICKET|YOU NEED ONE TO RIDE THE BUS
RIBBON|IT TIES UP A PRESENT
MIRROR|YOU SEE YOURSELF IN IT
EMU|A TALL AUSTRALIAN BIRD THAT CAN NOT FLY
KOALA|IT EATS GUM LEAVES
ACORN|THE NUT OF AN OAK TREE
CLOUD|IT DRIFTS ACROSS THE SKY
TULIP|A SPRING FLOWER GROWN FROM A BULB
NEEDLE|YOU SEW WITH IT
ELBOW|THE BEND IN YOUR ARM
ANT|A TINY INSECT THAT LIVES IN A COLONY
OWL|A BIRD THAT HUNTS AT NIGHT`, `VOLCANO|A MOUNTAIN THAT CAN ERUPT
COMPASS|ITS NEEDLE POINTS NORTH
OCTOPUS|IT HAS EIGHT ARMS AND THREE HEARTS
PYRAMID|A POINTED TOMB IN EGYPT
RAINBOW|SEVEN COLOURS AFTER THE RAIN
LIBRARY|A PLACE TO BORROW BOOKS
DOLPHIN|A CLEVER SEA MAMMAL
TORNADO|A SPINNING COLUMN OF WIND
SATURN|THE PLANET FAMOUS FOR ITS RINGS
DESERT|A PLACE WITH VERY LITTLE RAIN
HARVEST|THE TIME WHEN CROPS ARE GATHERED
ORCHARD|A FIELD OF FRUIT TREES
TELESCOPE|YOU LOOK AT THE STARS WITH IT
LANTERN|A LAMP YOU CAN CARRY
FOSSIL|OLD BONES TURNED TO STONE
ANTLER|A DEER GROWS THIS ON ITS HEAD
MAGNET|IT PULLS ON IRON
EMERALD|A GREEN JEWEL
KNIGHT|A SOLDIER IN ARMOUR
ORBIT|THE PATH OF A PLANET ROUND THE SUN
ATLAS|A BOOK OF MAPS
CACTUS|A SPIKY DESERT PLANT
UMBRELLA|IT KEEPS YOU DRY IN THE RAIN
VIOLIN|A STRING INSTRUMENT PLAYED WITH A BOW
AUTUMN|THE SEASON WHEN LEAVES FALL
ECLIPSE|WHEN THE MOON HIDES THE SUN
GLACIER|A SLOW RIVER OF ICE
NECTAR|SWEET LIQUID INSIDE A FLOWER
ECHO|A SOUND THAT COMES BACK
OASIS|A GREEN SPOT IN THE DESERT
IVORY|WHAT ELEPHANT TUSKS ARE MADE OF
YEAST|IT MAKES BREAD RISE
TIDE|IT COMES IN AND GOES OUT AT THE BEACH
NILE|A LONG RIVER IN AFRICA
SAIL|THE WIND FILLS IT ON A YACHT
EASEL|IT HOLDS A PAINTING UP
QUILL|A PEN MADE FROM A FEATHER
OBOE|A WOODWIND INSTRUMENT
ANVIL|A BLACKSMITH HAMMERS ON IT
IRIS|THE COLOURED PART OF YOUR EYE
SEVEN|DAYS IN A WEEK
EIGHT|LEGS ON A SPIDER
LIZARD|A REPTILE THAT MAY DROP ITS TAIL
TADPOLE|A BABY FROG
CHEETAH|THE FASTEST RUNNER ON LAND`].map(s => s.split('\n').map(l => l.split('|')));
const rng = s => { let q = (s * 7919 + 77) % 2147483647; return () => (q = q * 16807 % 2147483647) / 2147483647; };
let L, wd, G, ws, cols, rows, sel, pos, ent, st, tm, hints, done, bot = false, bt, popW, popT, shake;
/* fit words together: start with a long one and cross the rest through it */
function lay(list, r, max) { const B = {}, out = [], k = (x, y) => x + ',' + y; const can = (w, x, y, d) => { let cross = 0; if (B[k(x - d[0], y - d[1])] || B[k(x + d[0] * w.length, y + d[1] * w.length)]) return -1; for (let i = 0; i < w.length; i++) { const X = x + d[0] * i, Y = y + d[1] * i, c = B[k(X, Y)]; if (c) { if (c !== w[i]) return -1; cross++; } else if (B[k(X + d[1], Y + d[0])] || B[k(X - d[1], Y - d[0])]) return -1; } return cross; }; const put = (q, x, y, a) => { const d = a ? [1, 0] : [0, 1]; [...q[0]].forEach((c, i) => { B[k(x + d[0] * i, y + d[1] * i)] = c; }); out.push({ w: q[0], c: q[1], x, y, a }); }; const box = (w, x, y, a) => { const xs = out.flatMap(o => [o.x, o.a ? o.x + o.w.length - 1 : o.x]), ys = out.flatMap(o => [o.y, o.a ? o.y : o.y + o.w.length - 1]); xs.push(x, a ? x + w.length - 1 : x); ys.push(y, a ? y : y + w.length - 1); return [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1]; };
  put(list[0], 0, 0, 1); for (const q of list.slice(1)) { if (out.length >= max) break; let best = null, bv = 0; for (const o of out) for (let i = 0; i < o.w.length; i++) for (let j = 0; j < q[0].length; j++) if (o.w[i] === q[0][j]) { const a = !o.a, x = o.a ? o.x + i : o.x - j, y = o.a ? o.y - j : o.y + i, c = can(q[0], x, y, a ? [1, 0] : [0, 1]); if (c < 1) continue; const [bw, bh] = box(q[0], x, y, a); if (bw > 10 || bh > 8) continue; const v = c * 4 + 3 - (bw + bh) * .1 + r() * .6; if (v > bv) { bv = v; best = [x, y, a]; } } if (best) put(q, ...best); } return out; }
/* build a world's puzzles in order, always reaching for the words used least so far */
const MADE = []; function puzzle(i) { if (MADE[i]) return MADE[i]; const w = Math.floor(i / 10), k = i % 10, use = {}; for (let q = w * 10; q < i; q++) puzzle(q).forEach(o => { use[o[0]] = (use[o[0]] || 0) + 1; }); const want = 6 + Math.floor(i / 7) + (k > 6 ? 1 : 0); let best = null, bv = 1e9; for (let go = 0; go < 90; go++) { const r = rng(i * 100 + go + 3), key = new Map(BANK[w].map(q => [q, (use[q[0]] || 0) + r() * .9])), pool = BANK[w].slice().sort((p, q) => key.get(p) - key.get(q)).slice(0, 24); pool.sort((p, q) => q[0].length - p[0].length + ((use[p[0]] || 0) - (use[q[0]] || 0)) * 3 + (r() - .5) * 3); const o = lay(pool, r, want), v = (want - o.length) * 5 + o.reduce((a, q) => a + Math.pow(use[q.w] || 0, 2), 0); if (v < bv) { bv = v; best = o; } if (!v) break; } return (MADE[i] = best.map(o => [o.w, o.c, o.x, o.y, o.a])); }
function load(i) { L = i; wd = Math.floor(i / 10); const best = puzzle(i).map(([w, c, x, y, a]) => ({ w, c, x, y, a })); const mx = Math.min(...best.map(o => o.x)), my = Math.min(...best.map(o => o.y)); G = {}; best.forEach(o => { o.x -= mx; o.y -= my; o.cells = [...o.w].map((c, j) => [o.a ? o.x + j : o.x, o.a ? o.y : o.y + j].join()); o.cells.forEach((c, j) => { G[c] = o.w[j]; }); }); cols = Math.max(...best.map(o => o.a ? o.x + o.w.length : o.x + 1)); rows = Math.max(...best.map(o => o.a ? o.y + 1 : o.y + o.w.length)); best.sort((a, b) => a.y - b.y || a.x - b.x); let num = 0; const nm = {}; best.forEach(o => { const c = o.cells[0]; if (!nm[c]) nm[c] = ++num; o.n = nm[c]; }); ws = best; ent = {}; done = new Set(); st = 'play'; tm = 0; hints = 0; bt = .3; popT = 0; shake = 0; choose(0); }
function choose(i) { sel = i; const e = ws[i].cells.findIndex(c => !ent[c]); pos = e < 0 ? 0 : e; }
const locked = c => ws.some((o, i) => done.has(i) && o.cells.includes(c));
function check() { ws.forEach((o, i) => { if (!done.has(i) && o.cells.every((c, j) => ent[c] === o.w[j])) { done.add(i); popW = i; popT = 1; snd('rightanswer'); if (!ST.quiet) o.cells.forEach(c => { const [x, y] = XY(c); PP.burst(x + cs() / 2, y + cs() / 2, 4, ['#ffd23f', '#fff', '#8affa0'], 40, .5); }); } }); if (done.size === ws.length) { st = 'won'; tm = 0; snd('winbig'); return; } if (done.has(sel)) { let n = sel; do n = (n + 1) % ws.length; while (done.has(n)); choose(n); } else if (ws[sel].cells.every(c => ent[c])) { shake = .5; snd('no'); } }
function type(ch) { if (st !== 'play') return; const o = ws[sel], c = o.cells[pos]; if (!locked(c)) { ent[c] = ch; if (!ST.quiet) PP.tone({ f: 420 + (ch.charCodeAt(0) - 65) * 8, d: .04, v: .14, w: 'triangle' }); } /* step to the next empty square of the word */ let n = pos + 1; while (n < o.cells.length && ent[o.cells[n]] && locked(o.cells[n])) n++; pos = Math.min(o.cells.length - 1, n); check(); }
function rub() { const o = ws[sel]; if (ent[o.cells[pos]] && !locked(o.cells[pos])) delete ent[o.cells[pos]]; else { let n = pos - 1; while (n > 0 && locked(o.cells[n])) n--; pos = Math.max(0, n); if (!locked(o.cells[pos])) delete ent[o.cells[pos]]; } snd('swipe'); }
function hint() { const o = ws[sel]; let j = o.cells[pos] && ent[o.cells[pos]] !== o.w[pos] ? pos : o.cells.findIndex((c, q) => ent[c] !== o.w[q]); if (j < 0) return; ent[o.cells[j]] = o.w[j]; hints++; pos = Math.min(o.cells.length - 1, j + 1); snd('magicspell'); check(); }
const cs = () => Math.min(27, 228 / cols, 172 / rows), X0 = () => 120 - cols * cs() / 2, Y0 = () => 53 + (176 - rows * cs()) / 2, XY = c => { const [x, y] = c.split(',').map(Number); return [X0() + x * cs(), Y0() + y * cs()]; };
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], KY = r => 237 + r * 27, KX = (r, i) => [3, 14.8, 38.4][r] + i * 23.6;
function step(dt) { tm += dt; popT = Math.max(0, popT - dt * 1.5); shake = Math.max(0, shake - dt); if (st === 'won') { if (tm > 1.5) { st = 'end'; ST.win(hints ? hints < 4 ? 2 : 1 : 3, hints ? 'FINISHED WITH ' + hints + (hints > 1 ? ' HINTS' : ' HINT') + '. THREE STARS FOR NONE.' : 'EVERY WORD ON YOUR OWN. BRILLIANT!'); } return; } if (st !== 'play') return; if (bot) { bt -= dt; if (bt < 0) { bt = .05; const o = ws[sel]; const j = o.cells.findIndex((c, q) => ent[c] !== o.w[q]); pos = j; type(o.w[j]); } return; }
  for (let i = 0; i < 26; i++) { const c = String.fromCharCode(65 + i); if (PP.hit('Key' + c)) { type(c); return; } } if (PP.hit('Backspace')) rub(); if (PP.hit('Enter', 'Tab', 'Space')) { let n = sel; do n = (n + 1) % ws.length; while (done.has(n)); choose(n); snd('tap'); } const p = PP.ptr; if (!p.hit || p.out) return; if (p.y > 235) { for (let r = 0; r < 3; r++) for (let i = 0; i < ROWS[r].length; i++) if (p.y >= KY(r) - 1 && p.y < KY(r) + 26 && p.x >= KX(r, i) - 1 && p.x < KX(r, i) + 22.6) { type(ROWS[r][i]); return; } if (p.y >= KY(2) - 1) { if (p.x > 203) rub(); else if (p.x < 37) hint(); } return; }
  if (p.y > 50) { const x = Math.floor((p.x - X0()) / cs()), y = Math.floor((p.y - Y0()) / cs()), c = x + ',' + y; if (!G[c]) return; const l = ws.map((o, i) => o.cells.includes(c) ? i : -1).filter(i => i >= 0); const i = l.includes(sel) && l.length > 1 && ws[sel].cells[pos] === c ? l.find(q => q !== sel) : l.includes(sel) ? sel : l[0]; sel = i; pos = ws[i].cells.indexOf(c); snd('tap'); } else if (p.y > 18) { const n = p.x < 34 ? ws.length - 1 : p.x > 206 ? 1 : 0; if (n) { choose((sel + n) % ws.length); snd('tap'); } } }
/* ---------- drawing ---------- */
const RM = [['#c8e8b8', '#b8dca8', '#8a5a34'], ['#ffe0b0', '#f8d49c', '#a8583a'], ['#d8ccf0', '#ccbee8', '#5a3a7a']];
function room(w) { const [a, b] = RM[w]; PP.rect(0, 0, W, H, a); for (let x = 0; x < 10; x++) PP.rect(x * 24, 16, 12, 220, b); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) F.el(x * 48 + (y % 2) * 24 + 6, 40 + y * 44, 2.2, 2.2, '#ffffff90'); }
function view(t) { room(wd); const s = cs(), o = ws[sel]; const cur = new Set(o.cells); Object.keys(G).forEach(c => { const [x, y] = XY(c); PP.rect(x + 1.6, y + 2, s, s, '#00000030'); }); Object.keys(G).forEach(c => { const [x, y] = XY(c), lk = locked(c), on = cur.has(c), at = on && c === o.cells[pos] && st === 'play', wr = shake > 0 && on ? Math.sin(shake * 50) * 1.6 : 0; F.box(x + wr, y, s, s, at ? '#ffd23f' : lk ? '#c8f4c0' : on ? '#fff0b8' : '#fffdf6', K); if (at && Math.sin(t * 6) > 0) PP.rect(x + 4, y + s - 4, s - 8, 1.6, '#c87a10'); if (ent[c]) { const pp = popT > 0 && ws[popW] && ws[popW].cells.includes(c) ? 1 + popT * .3 : 1, z = s / 13 * pp; PP.text(ent[c], x + s / 2 + z * .4 + wr, y + s * .56 - 3.5 * z - (st === 'won' ? Math.abs(Math.sin(t * 6 + x * .05)) * 3 : 0), { a: 'c', s: z, c: lk ? '#1f7a3a' : '#2a2a44' }); } }); const seen = {}; ws.forEach(q => { const c = q.cells[0]; if (seen[c]) return; seen[c] = 1; const [x, y] = XY(c); PP.text(String(q.n), x + 1.8, y + 1.8, { s: .62, c: '#8a6a4a' }); });
  F.box(4, 18, 232, 31, '#fff8e4', K); PP.button('←', 7, 21, 24, 25, { fill: '#8ad4ff', s: 1.4 }); PP.button('→', 209, 21, 24, 25, { fill: '#8ad4ff', s: 1.4 }); PP.text(o.n + (o.a ? ' ACROSS' : ' DOWN') + ' - ' + o.w.length + ' LETTERS', 120, 21.5, { a: 'c', c: '#c8602a', s: .9 }); const l = PP.wrap(o.c, 172); l.slice(0, 2).forEach((q, i) => PP.text(q, 120, (l.length > 1 ? 30 : 34) + i * 9, { a: 'c', c: done.has(sel) ? '#1f7a3a' : K, s: l.length > 1 ? .95 : EDU.fit(q, 172, 1.15) }));
  PP.rect(0, 233, W, 87, K); PP.rect(0, 234.4, W, 86, RM[wd][2]); ROWS.forEach((r, y) => [...r].forEach((c, i) => { const x = KX(y, i), dn = PP.ptr.down && PP.ptr.x >= x && PP.ptr.x < x + 22 && PP.ptr.y >= KY(y) && PP.ptr.y < KY(y) + 25; F.box(x, KY(y) + (dn ? 1.5 : 0), 21.6, 25, dn ? '#ffe08a' : '#fff8ec', K, '#ffffff'); PP.text(c, x + 11.4, KY(y) + 7 + (dn ? 1.5 : 0), { a: 'c', s: 1.6, c: '#2a2a44' }); })); F.box(3, KY(2), 32, 25, '#ffd23f', K, '#fff0a0'); PP.text('HINT', 19, KY(2) + 9, { a: 'c', c: K, s: 1 }); F.box(205, KY(2), 32, 25, '#ffb0a0', K, '#ffe0d8'); PP.text('←', 221, KY(2) + 7, { a: 'c', c: K, s: 1.6 }); }
ST.start({ id: 'crossword-cottage', W, H, title: ['CROSSWORD', 'COTTAGE'], tint: ['#ffffff', '#ffd23f'], big: 4, n: 30, worlds: WORLDS, load, step, view, calm: true, typing: true, free: i => i % 10 === 0, wins: 'ALL FILLED IN!', how: 'READ THE CLUE AND FILL THE SQUARES!',
  tips: { 0: 'READ THE CLUE AT THE TOP, THEN TAP THE LETTERS. A WORD TURNS GREEN WHEN IT IS RIGHT.', 1: 'TAP A SQUARE TO PICK A WORD. TAP IT AGAIN TO SWITCH BETWEEN ACROSS AND DOWN. CROSSING WORDS HELP EACH OTHER!' },
  hud: () => { PP.text('CROSSWORD ' + (L + 1), 26, 5, { c: '#ffe66a' }); PP.text(done.size + ' OF ' + ws.length, 212, 5, { a: 'r', c: '#fff' }); },
  scene: t => { ART.sky(g, 0, 0, W, 160, '#7ac8f4', '#e8f8ff', 12); PP.rect(0, 156, W, 164, '#7ccc52'); F.el(50, 160, 100, 20, '#7ccc52'); F.el(200, 160, 100, 24, '#6cbc48'); for (let i = 0; i < 26; i++) PP.rect((i * 67) % 238, 172 + (i * 41) % 146, 4, 1.6, '#5aa83e'); SPR.put(g, 'cloudwhite', (t * 5) % 290 - 25, 120, .8); SPR.put(g, 'cottage', 196, 158, 1.7); const w = [['C', 0, 0], ['L', 1, 0], ['U', 2, 0], ['E', 3, 0], ['O', 0, 1], ['Z', 0, 2], ['Y', 0, 3], ['A', 3, 1], ['S', 3, 2], ['Y', 3, 3]]; w.forEach(([c, x, y], i) => { const X = 34 + x * 23, Y = 122 + y * 23, on = (t * 2.4) % 14 > i; F.box(X, Y, 23, 23, on ? '#fff0b8' : '#fffdf6', K); if (on) PP.text(c, X + 12, Y + 6, { a: 'c', s: 1.7, c: '#2a2a44' }); }); } });

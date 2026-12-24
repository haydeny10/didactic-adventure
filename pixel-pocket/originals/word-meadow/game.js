/* Word Meadow - an original Pixel Pocket word search with a hidden golden word */
const W = 240, H = 320, g = ST.screen(W, H, '#5aa84a'), K = '#1a1a2a', snd = n => { if (!ST.quiet) SND.play(n); };
const WORLDS = [{ n: 'DAISY FIELD', c: '#5ab84a' }, { n: 'SEASIDE', c: '#3aa8d8' }, { n: 'STARRY HILL', c: '#6a5ac8' }];
/* theme | picture | words to find | the golden word */
const TH = `FARM|cowfull|COW PIG HEN BARN GOAT|HAY
PETS|dogbrown|CAT DOG FISH BIRD PUPPY|PAW
FRUIT|strawberry|APPLE PEAR PLUM LEMON|FIG
COLOURS|rainbow|RED BLUE GREEN PINK GOLD|TAN
IN THE POND|frogfull|FROG DUCK LILY NEWT REED|MUD
WEATHER|raincloud|RAIN SNOW WIND STORM SUNNY|FOG
VEGETABLES|cropcarrot|CARROT PEA ONION LEEK BEAN|YAM
BREAKFAST|breadloaf|TOAST EGG MILK CEREAL JAM|TEA
GARDEN|sunflower|ROSE TULIP SPADE DAISY SEED|BEE
YOUR FACE|kidcap|NOSE MOUTH EYE CHIN CHEEK|LIP
TOYS|teddybear|BALL DOLL TEDDY KITE BLOCKS|TOP
TREES|oak|OAK PINE MAPLE WILLOW BIRCH|ASH
AT THE BEACH|crabred|SAND SHELL TOWEL WAVE BUCKET CRAB|TIDE
SEA LIFE|dolphin|WHALE SHARK OCTOPUS SQUID DOLPHIN|SEAL
BOATS|sailboat|SHIP FERRY CANOE YACHT ANCHOR SAIL|RAFT
PIRATES|treasuresunk|PARROT TREASURE MAP HOOK ISLAND CREW|FLAG
MUSIC|electricguitar|DRUM PIANO FLUTE GUITAR VIOLIN SONG|HARP
KITCHEN|pizza|SPOON KETTLE FRIDGE PLATE OVEN BOWL|FORK
PICNIC|appletree|BLANKET JUICE BASKET PIE SALAD CRISPS|CAKE
SPORTS|football|TENNIS RUGBY HOCKEY CRICKET GOLF SWIM|RACE
AUSTRALIA|kangaroo|KOALA EMU WOMBAT OUTBACK REEF DINGO|BUSH
CLOTHES|cowgirl|SHIRT SOCKS JACKET SCARF DRESS HAT|BOOT
INSECTS|ladybird|ANT BEETLE MOTH CRICKET WASP LADYBIRD|WING
CAMPING|campfire|TENT TORCH CAMPFIRE ROPE LANTERN HIKE|TREK
OUTER SPACE|planetringsgold|PLANET ROCKET COMET STAR ORBIT GALAXY MOON|ALIEN
CASTLE|castle|KNIGHT TOWER QUEEN DRAGON SWORD MOAT ARMOUR|THRONE
IN THE JUNGLE|lionfull|TIGER MONKEY VINE SNAKE LEOPARD TOUCAN JAGUAR|RIVER
TRANSPORT|tramgreen|TRAIN LORRY BICYCLE TRAM AEROPLANE SCOOTER BUS|MOTOR
SCHOOL|schoolbus|PENCIL TEACHER DESK RULER LUNCH PAINT CHALK|MATHS
WINTER|penguinfull|SNOWMAN MITTENS SLEDGE FROST SKATES ICICLE COAT|SCARF
BAKING|birthdaycake|FLOUR SUGAR BUTTER WHISK MUFFIN COOKIE TRAY|ICING
MAGIC|wizard|WAND SPELL WIZARD POTION CLOAK RABBIT TRICK|CHARM
JOBS|fireman|DOCTOR BAKER FARMER PILOT NURSE ARTIST PLUMBER|CHEF
NIGHT TIME|moonface|OWL DREAM PILLOW LAMP STARS SLEEP BLANKET|SNORE
DINOSAURS|trex|FOSSIL TAIL CLAWS HORNS SPIKES TEETH BONES|SCALE
PARTY|balloonred|BALLOON CANDLE PRESENT MUSIC GAMES DANCE CARDS|CROWN`.split('\n').map(r => { const [n, p, w, b] = r.split('|'); return { n, p, w: w.split(' '), b }; });
const N0 = i => i < 6 ? 7 : i < 16 ? 8 : i < 28 ? 9 : 10, DIR = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]], ND = i => i < 6 ? 2 : i < 16 ? 4 : i < 24 ? 6 : 8;
/* letter runs that must never turn up by accident, kept out of sight */
const NO = atob('RlVDS3xTSElUfENVTlR8Q09DS3xESUNLfFRJVHxBUlNFfEFTU3xQSVNTfFdBTkt8U0xVVHxOSUd8RkFHfFNFWHxDVU18VFdBVHxCVU18UE9PfFJBUEV8SE9FfEJPT0J8VklSR3xXSE9SfEdBWXxLSUxMfERJRXxOQVpJfEtLSw==').split('|');
let L, wd, N, T, G, words, found, sel, st, tm, hints, gold, tries, hintC, bot = false, bt, popT, back, lastS;
const line = (x, y, d, n) => Array.from({ length: n }, (_, i) => (y + DIR[d][1] * i) * N + x + DIR[d][0] * i);
function strings() { const o = []; for (let c = 0; c < N * N; c++) for (let d = 0; d < 8; d++) { let s = '', x = c % N, y = Math.floor(c / N); for (let i = 0; i < 10 && x >= 0 && y >= 0 && x < N && y < N; i++, x += DIR[d][0], y += DIR[d][1]) s += G[y * N + x]; o.push([c, d, s]); } return o; }
function build(i) { const l = [...T.w, T.b].sort((a, b) => b.length - a.length); for (let go = 0; go < 400; go++) { G = Array(N * N).fill(''); words = {}; let ok = true; for (const w of l) { let best = null, bv = -1; for (let k = 0; k < 60; k++) { const d = Math.floor(Math.random() * ND(i)), x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N), X = x + DIR[d][0] * (w.length - 1), Y = y + DIR[d][1] * (w.length - 1); if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const q = line(x, y, d, w.length); if (q.some((c, j) => G[c] && G[c] !== w[j])) continue; const cross = q.filter((c, j) => G[c]).length, v = Math.random() + cross * .5 + (d > 3 ? .3 : 0) + (d > 1 ? .2 : 0); if (cross < w.length && v > bv) { bv = v; best = q; } } if (!best) { ok = false; break; } best.forEach((c, j) => { G[c] = w[j]; }); words[w] = best; } if (!ok) continue;
    const mine = l.join(''), pool = 'BCDGHKLMNPRTWYAEIOLRNTS' + mine; const free = G.map((v, c) => v ? -1 : c).filter(c => c >= 0); for (let f = 0; f < 30; f++) { free.forEach(c => { G[c] = pool[Math.floor(Math.random() * pool.length)]; }); const s = strings(); const bad = s.some(([, , q]) => NO.some(b => q.startsWith(b) && !l.some(w => w.includes(b)))); if (bad) continue; if (l.every(w => { const n = s.filter(([, , q]) => q.startsWith(w)).length; return n === (w === [...w].reverse().join('') ? 2 : 1); })) return true; } } return false; }
function load(i) { L = i; wd = Math.floor(i / 12); N = N0(i); T = TH[i]; tries = build(i); found = []; sel = null; st = 'play'; tm = 0; hints = 0; gold = 0; hintC = null; bt = .5; popT = 0; back = []; lastS = ''; }
const cs = () => Math.min(28, 226 / N), X0 = () => 120 - N * cs() / 2, Y0 = () => 40 + (218 - N * cs()) / 2, XY = c => [X0() + (c % N + .5) * cs(), Y0() + (Math.floor(c / N) + .5) * cs()], all = () => T.w.every(w => found.some(f => f.w === w));
const INK = ['#ff8a9a', '#ffc04a', '#8ad86a', '#6ac8f4', '#c89af8', '#ff9ad8', '#7ae0c8'];
function hit(cells) { const s = cells.map(c => G[c]).join(''), r = [...s].reverse().join(''), w = [...T.w, T.b].find(w => w === s || w === r); if (!w || found.some(f => f.w === w)) return false; found.push({ w, c: cells, k: INK[found.length % 7] }); hintC = null; popT = 1; if (w === T.b) { gold = 1; snd('starthree'); ST.tell('THE GOLDEN WORD! ' + w); } else { snd('rightanswer'); } if (!ST.quiet) cells.forEach((c, i) => { const [x, y] = XY(c); PP.burst(x, y, 6, w === T.b ? ['#ffd23f', '#fff6b0'] : [INK[(found.length - 1) % 7], '#fff'], 50, .5); }); if (all()) { if (gold) finish(); else { st = 'gold'; tm = 0; ST.tell('ONE GOLDEN WORD IS STILL HIDING! IT HAS ' + T.b.length + ' LETTERS.', 4); } } return true; }
function finish() { st = 'over'; tm = 0; snd('winbig'); }
const cellAt = (x, y) => { const a = Math.floor((x - X0()) / cs()), b = Math.floor((y - Y0()) / cs()); return a >= 0 && b >= 0 && a < N && b < N ? b * N + a : -1; };
/* snap the finger to the nearest straight line */
function trail(a, x, y) { const [ax, ay] = XY(a), dx = (x - ax) / cs(), dy = (y - ay) / cs(), r = Math.hypot(dx, dy); if (r < .5) return [a]; const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), ux = Math.round(Math.cos(k * Math.PI / 4)), uy = Math.round(Math.sin(k * Math.PI / 4)), n = Math.round((dx * ux + dy * uy) / (ux && uy ? 2 : 1)); const o = []; for (let i = 0; i <= n; i++) { const X = a % N + ux * i, Y = Math.floor(a / N) + uy * i; if (X < 0 || Y < 0 || X >= N || Y >= N) break; o.push(Y * N + X); } return o; }
function hint() { const w = T.w.find(w => !found.some(f => f.w === w)) || (gold ? null : T.b); if (!w) return; hints++; hintC = words[w][0]; snd('hover'); ST.tell(w === T.b ? 'THE GOLDEN WORD STARTS HERE!' : w + ' STARTS HERE!'); }
function step(dt) { tm += dt; popT = Math.max(0, popT - dt * 2); back.forEach(b => { b.t -= dt * 3; }); back = back.filter(b => b.t > 0); if (st === 'over') { if (tm > 1.3) { st = 'end'; ST.win(Math.max(1, 1 + gold + (hints ? 0 : 1)), gold ? hints ? 'YOU FOUND THE GOLDEN WORD. TRY IT WITH NO HINTS!' : 'EVERY WORD, NO HINTS, AND THE GOLDEN ONE TOO!' : 'THE GOLDEN WORD WAS ' + T.b + '. FIND IT FOR ANOTHER STAR.'); } return; }
  if (bot) { bt -= dt; if (bt < 0) { bt = .5; const w = T.w.find(w => !found.some(f => f.w === w)) || T.b; hit(words[w]); } return; } const p = PP.ptr; if (p.hit && !p.out) { const c = cellAt(p.x, p.y); if (c >= 0) { if (sel && sel.tap && sel.a !== c) { const l = trail(sel.a, p.x, p.y); if (l[l.length - 1] === c) { const q = l; sel = null; if (!hit(q)) { back.push({ c: q, t: 1 }); snd('goback'); } return; } } sel = { a: c, l: [c], tap: 0 }; snd('tap'); } }
  if (sel && !sel.tap) { if (p.down) { const l = trail(sel.a, p.x, p.y); if (l.length !== sel.l.length && !ST.quiet) PP.tone({ f: 330 + l.length * 50, d: .05, v: .12, w: 'triangle' }); sel.l = l; } else { if (sel.l.length < 2) { sel.tap = 1; } else { if (!hit(sel.l)) { back.push({ c: sel.l, t: 1 }); snd('goback'); } sel = null; } } } }
/* ---------- drawing ---------- */
const BG = [['#8ad8f8', '#d8f6e0', '#7ac85a', '#5aa844'], ['#6ac8f4', '#e0f8ff', '#f4e0a0', '#e0c078'], ['#1c1c50', '#6a58b0', '#4a5a8a', '#3a4874']];
function field(w, t) { const [a, b, c, d] = BG[w]; ART.sky(g, 0, 0, W, 70, a, b, 10); if (w === 2) for (let i = 0; i < 20; i++) PP.rect((i * 53) % 240, 16 + (i * 17) % 40, 1.2, 1.2, '#fff6b0'); PP.rect(0, 60, W, 260, c); F.el(50, 66, 110, 18, c); F.el(200, 66, 90, 14, c); for (let i = 0; i < 60; i++) PP.rect((i * 67) % 238, 70 + (i * 41) % 248, 4, 1.4, d); }
const cap = (cells, col, w) => { const [x, y] = XY(cells[0]), [X, Y] = XY(cells[cells.length - 1]); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X + .01, Y); g.stroke(); g.lineCap = 'butt'; };
function view(t) { field(wd, t); const s = cs(), x0 = X0(), y0 = Y0(), n = N * s; /* the notice board */ F.box(x0 - 4, y0 - 4, n + 8, n + 8, ['#a8703c', '#c89858', '#5a4a8a'][wd], K, '#ffffff50'); PP.rect(x0, y0, n, n, '#fffaf0'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) PP.rect(x0 + x * s, y0 + y * s, s, s, '#f6ecd8'); g.save(); g.globalAlpha = .75; found.forEach(f => cap(f.c, f.w === T.b ? '#ffd23f' : f.k, s * .74)); back.forEach(b => { g.globalAlpha = b.t * .5; cap(b.c, '#b8b0a8', s * .7); }); g.restore(); if (sel) { cap(sel.l, K, s * .84); cap(sel.l, '#8ae8ff', s * .72); } if (hintC !== null) { const [x, y] = XY(hintC); F.ring(x, y, s * .46 + Math.sin(t * 8), '#ff5a5a', 2.4); }
  const z = Math.min(2.2, s / 12.6), pop = found.length && popT > 0 ? new Set(found[found.length - 1].c) : null; for (let c = 0; c < N * N; c++) { const [x, y] = XY(c), k = pop && pop.has(c) ? z * (1 + popT * .3) : z; PP.text(G[c], x + z * .4, y - 3.5 * k, { a: 'c', s: k, c: '#2a2a44' }); }
  /* theme and words */ F.box(4, 19, 232, 17, '#fff8e4', K); try { SPR.put(g, SPR.heroes.includes(T.p) ? 0 : T.p, 16, 27, .34); } catch (e) { } if (SPR.heroes.includes(T.p)) SPR.blit(g, SPR.hero(T.p, 'idle', 0), 16, 27, .34); else if (SPR.beasts.includes(T.p)) SPR.blit(g, SPR.beast(T.p, 'idle', 0), 16, 25, .34); PP.text(T.n, 28, 24, { c: '#8a4a1a', s: EDU.fit(T.n, 120, 1.2) }); PP.text(gold ? T.b : '?'.repeat(T.b.length), 222, 24, { a: 'r', s: 1.1, c: gold ? '#c88a00' : '#b0a088' }); F.oe(228, 27.5, 3.6, 3.6, '#ffd23f');
  const y1 = 264, cols = 3, cwid = 76; F.box(4, y1 - 3, 232, 57, ['#3a7a34', '#2a7aa8', '#33306a'][wd], K); T.w.forEach((w, i) => { const f = found.find(q => q.w === w), x = 10 + (i % cols) * cwid, y = y1 + 2 + Math.floor(i / cols) * 12; if (f) F.ln(x - 2, y + 3.5, x + PP.tw(w) * 1 + 1, y + 3.5, f.k, 9); PP.text(w, x, y, { c: f ? '#2a2a44' : '#ffffff', s: EDU.fit(w, cwid - 6, 1) }); });
  if (PP.button('HINT', 176, 297, 56, 18, { fill: '#ffd23f', disabled: st === 'over' || st === 'end' })) hint(); if (st === 'gold' && PP.button('DONE', 114, 297, 56, 18, { fill: '#8ae0a0' })) finish(); }
ST.start({ id: 'word-meadow', W, H, title: ['WORD', 'MEADOW'], tint: ['#ffe66a', '#ffffff'], big: 4, n: 36, worlds: WORLDS, load, step, view, calm: true, typing: true, free: i => i % 12 === 0, wins: 'WELL SPOTTED!', how: 'FIND THE WORDS HIDING IN THE GRASS!',
  tips: { 0: 'DRAG ACROSS THE LETTERS TO MARK A WORD FROM THE LIST. YOU CAN ALSO TAP THE FIRST LETTER AND THEN THE LAST.', 1: 'ONE GOLDEN WORD IS NOT ON THE LIST. IT FITS THE THEME, AND IT IS WORTH A STAR!', 6: 'NOW WORDS CAN RUN CORNER TO CORNER AS WELL.', 16: 'WATCH OUT! SOME WORDS RUN BACKWARDS NOW.' },
  hud: () => { PP.text('PUZZLE ' + (L + 1), 26, 5, { c: '#ffe66a' }); PP.text(found.filter(f => f.w !== T.b).length + ' OF ' + T.w.length, 212, 5, { a: 'r', c: '#fff' }); },
  scene: t => { field(0, t); for (let i = 0; i < 9; i++) SPR.put(g, ['daisy', 'tulip', 'poppy'][i % 3], 14 + i * 27, 192 + (i % 2) * 14 + Math.sin(t * 2 + i) * 1.5, .8); [...'FINDME'].forEach((c, i) => { const x = 45 + i * 30, y = 154 + Math.sin(t * 2.4 + i * .8) * 5; F.box(x - 13, y - 13, 26, 26, INK[i], K, '#ffffff90'); PP.text(c, x + 1, y - 7, { a: 'c', s: 2, c: '#2a2a44' }); }); } });

/* Myth Maze - an original Pixel Pocket trivia game. Take the passage with the right answer through the labyrinth. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, hx = 120, hy = 196, mv = null, steps = [[3, 6]], bump = 0, face = 1; const DIR = [[-1, 0], [0, -1], [1, 0], [0, 1]], TH = [['#c8b088', '#8a7450', '#6a5638'], ['#9ab8c8', '#5a7a94', '#3e5a74'], ['#e0b860', '#a87a34', '#7a5420'], ['#8ac0a0', '#4a7a5c', '#325844'], ['#a08ac8', '#5e4a8c', '#42326a']];
const ways = n => n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3], A = w => [[42, 178], [120, 112], [198, 178], [120, 252]][w];
const pick = i => { if (EDU.busy() || mv || EDU.tried.has(i) || q.got) return; const w = ways(q.opts.length)[i]; mv = { i, w, t: 0, ok: i === q.v }; if (w !== 1 && w !== 3) face = DIR[w][0]; PP.sfx('jump'); };
const done = () => { const m = mv, a = A(m.w), r = TV.hit(m.i, a[0], a[1], { wait: 1.1, t: EDU.pickR(['THIS WAY!', 'BRAVE HERO!', 'ONWARD!']) }); if (r > 0) { const l = steps[steps.length - 1], n = [l[0] + DIR[m.w][0], l[1] + DIR[m.w][1]]; steps.push(n); if (steps.length > 30) steps.shift(); } else { mv = { ...m, back: 1, t: 1 }; bump = .6; PP.burst(a[0], a[1], 20, ['#fff', '#c8c8d8'], 80, .6); } };
const theme = () => TH[EDU.lv.w];
TV.start({ id: 'myth-maze', title: ['MYTH', 'MAZE'], tint: ['#ffd88a', '#ff9a6a'], how: 'TAP OR SWIPE DOWN THE RIGHT PASSAGE', wide: 'in', noSky: 1, pick, auto() { if (!mv) pick(q.v); }, begin() { steps = [[0, 0]]; mv = null; }, asked(o) { q = o; mv = null; hx = 120; hy = 184; },
  worlds: [{ n: 'THE LABYRINTH', sub: 'GREEK MONSTERS', scene: sc('desert'), d: `WHAT LIVED IN THE MAZE ON CRETE?|THE MINOTAUR|A DRAGON|A CYCLOPS|A SPHINX
  WHAT DID MEDUSA HAVE FOR HAIR?|SNAKES|FEATHERS|FIRE|GOLD
  HOW MANY EYES DOES A CYCLOPS HAVE?|1|2|3|100
  WHAT KIND OF ANIMAL IS PEGASUS?|WINGED HORSE|SEA SERPENT|LION|GIANT BIRD
  HOW MANY HEADS DID CERBERUS USUALLY HAVE?|3|1|7|9
  A CENTAUR IS HALF HUMAN AND HALF...|HORSE|FISH|GOAT|EAGLE
  THE HYDRA GREW BACK ITS...|HEADS|WINGS|FEET|TAILS
  WHAT DID MEDUSA'S STARE TURN PEOPLE INTO?|STONE|FROGS|GOLD|SAND
  THE SIRENS TRICKED SAILORS WITH THEIR...|SINGING|MAPS|FOOD|JOKES
  WHAT HELPED THESEUS FIND HIS WAY OUT?|A BALL OF THREAD|A MAP|A COMPASS|A DOG` }, { n: 'CLOUD PALACE', sub: 'GREEK GODS', scene: sc('snow'), d: `WHO WAS KING OF THE GREEK GODS?|ZEUS|HADES|HERMES|APOLLO
  WHO RULED THE SEA?|POSEIDON|ARES|ZEUS|APOLLO
  WHAT DID ZEUS THROW?|LIGHTNING|SPEARS OF ICE|ROCKS|APPLES
  WHERE DID THE GREEK GODS LIVE?|MOUNT OLYMPUS|MOUNT FUJI|ATLANTIS|TROY
  WHO WAS GODDESS OF WISDOM?|ATHENA|APHRODITE|HERA|ARTEMIS
  WHO HAD WINGED SANDALS?|HERMES|HADES|ARES|ZEUS
  WHO RULED THE UNDERWORLD?|HADES|POSEIDON|APOLLO|HERMES
  WHAT WEAPON DID POSEIDON CARRY?|TRIDENT|HAMMER|BOW|SWORD
  WHO WAS GODDESS OF LOVE?|APHRODITE|ATHENA|ARTEMIS|DEMETER
  WHO WAS THE GODDESS OF THE HUNT?|ARTEMIS|HERA|APHRODITE|ATHENA` }, { n: 'HEROES HALL', sub: 'HEROES AND QUESTS', scene: sc('dusk'), d: `HOW MANY LABOURS DID HERACLES DO?|12|3|7|20
  WHAT GIANT GIFT TRICKED THE CITY OF TROY?|WOODEN HORSE|GOLD SHIP|STONE LION|SILVER BULL
  WHAT DID JASON GO TO FIND?|GOLDEN FLEECE|HOLY LAMP|MAGIC RING|SILVER SHOES
  WHAT WAS ACHILLES' WEAK SPOT?|HIS HEEL|HIS KNEE|HIS EAR|HIS THUMB
  WHAT DID ICARUS FLY TOO CLOSE TO?|THE SUN|THE MOON|A VOLCANO|A CASTLE
  WHAT HELD ICARUS' WINGS TOGETHER?|WAX|GLUE|ROPE|NAILS
  EVERYTHING KING MIDAS TOUCHED BECAME...|GOLD|STONE|ICE|FIRE
  WHAT WAS LEFT IN PANDORA'S JAR?|HOPE|GOLD|A SNAKE|RAIN
  WHO TOOK 10 YEARS TO SAIL HOME FROM TROY?|ODYSSEUS|JASON|PERSEUS|THESEUS
  WHO HELD UP THE SKY?|ATLAS|JASON|MIDAS|ACHILLES` }, { n: 'FROZEN BRIDGE', sub: 'NORSE MYTHS', scene: sc('night'), d: `WHO CARRIED A MIGHTY HAMMER?|THOR|LOKI|ODIN|BALDER
  WHO WAS THE TRICKSTER?|LOKI|THOR|ODIN|FREYA
  THURSDAY IS NAMED AFTER...|THOR|TYR|ODIN|SATURN
  WHAT WAS THE GODS' HOME CALLED?|ASGARD|OLYMPUS|AVALON|TROY
  THE BRIDGE BIFROST LOOKED LIKE A...|RAINBOW|SNAKE|SWORD|ROAD OF ICE
  HOW MANY EYES DID ODIN HAVE LEFT?|1|2|3|4
  ODIN'S HORSE SLEIPNIR HAD HOW MANY LEGS?|8|4|6|2
  YGGDRASIL IS A GIANT...|TREE|WOLF|SHIP|MOUNTAIN
  WHO TOLD THESE STORIES LONG AGO?|VIKINGS|ROMANS|AZTECS|EGYPTIANS
  WHICH BIRDS BROUGHT ODIN NEWS?|RAVENS|DOVES|EAGLES|OWLS` }, { n: 'SPHINX GATE', sub: 'LEGENDS OF THE WORLD', scene: sc('cave'), d: `WHICH EGYPTIAN GOD HAD A JACKAL HEAD?|ANUBIS|RA|HORUS|THOTH
  RA WAS THE EGYPTIAN GOD OF THE...|SUN|SEA|MOON|WIND
  THE SPHINX HAS A HUMAN HEAD AND A BODY OF A...|LION|HORSE|BIRD|SNAKE
  WHAT DID KING ARTHUR PULL FROM A STONE?|A SWORD|A CROWN|A RING|A KEY
  WHAT WAS KING ARTHUR'S FAMOUS SWORD?|EXCALIBUR|STING|MJOLNIR|EXCELSIOR
  WHO WAS ARTHUR'S WIZARD?|MERLIN|MIDAS|LANCELOT|ROBIN
  WHAT SHAPE WAS ARTHUR'S FAMOUS TABLE?|ROUND|SQUARE|LONG|STAR
  WHO STOLE FROM THE RICH TO HELP THE POOR?|ROBIN HOOD|KING JOHN|MERLIN|BLACKBEARD
  WHICH BIRD IS REBORN FROM ITS ASHES?|PHOENIX|RAVEN|SWAN|ROC
  WHAT IS THE FAMOUS LAKE MONSTER OF SCOTLAND?|NESSIE|BIGFOOT|YETI|KRAKEN` }],
  update(dt) { T += dt; bump = Math.max(0, bump - dt); if (mv) { mv.t += dt * (mv.back ? -2.6 : 2.2); const [ax, ay] = A(mv.w), k = Math.max(0, Math.min(1, mv.t)); hx = TV.lerp(120, ax, k); hy = TV.lerp(184, ay, k); if (mv.back) { if (mv.t <= 0) mv = null; } else if (mv.t >= 1) { if (!q.got) done(); } } },
  hero(x, y, t) { const g = EDU.g(); EDU.put(TV.buddy('cow', '#8a5a3a'), x + 40, y - 8, 1); EDU.put(TV.buddy('lion', '#e8c04a'), x - 40, y - 8 + Math.sin(t * 3) * 2, 1); },
  render() { const g = EDU.g(), t = theme(), P = PP.ptr, W = ways(q.opts.length), B = EDU.busy(); PP.rect(0, 0, 240, 320, t[1]); const brick = (x, y, w, h) => { PP.rect(x, y, w, h, t[1]); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let j = 0; j * 11 < h; j++) for (let i = -1; i * 24 < w; i++) { PP.rect(x + i * 24 + (j % 2) * 12, y + j * 11, 23, 10, (i * 7 + j * 3) % 5 ? t[1] : t[2]); PP.rect(x + i * 24 + (j % 2) * 12, y + j * 11, 23, 1, '#ffffff22'); PP.rect(x + i * 24 + (j % 2) * 12, y + j * 11 + 10, 24, 1, '#00000040'); } g.restore(); }; brick(0, 72, 240, 248);
    const fl = (x, y, w, h) => { PP.rect(x - 2, y - 2, w + 4, h + 4, K); PP.rect(x, y, w, h, t[0]); for (let i = 0; i < w; i += 20) for (let j = 0; j < h; j += 20) if ((i + j) / 20 % 2) PP.rect(x + i, y + j, Math.min(20, w - i), Math.min(20, h - j), '#0000000e'); }; fl(84, 146, 72, 76); W.forEach(w => { if (w === 0) fl(-4, 152, 88, 62); if (w === 2) fl(156, 152, 88, 62); if (w === 1) fl(82, 80, 76, 66); if (w === 3) fl(82, 222, 76, 66); }); PP.rect(86, 148, 68, 72, t[0]); [0, 1, 2, 3].forEach(w => { if (!W.includes(w)) return; if (w === 0) PP.rect(80, 154, 8, 58, t[0]); if (w === 2) PP.rect(152, 154, 8, 58, t[0]); if (w === 1) PP.rect(86, 140, 68, 10, t[0]); if (w === 3) PP.rect(86, 218, 68, 8, t[0]); });
    [[74, 138], [166, 138], [74, 232], [166, 232]].forEach(([x, y], i) => { const f = Math.sin(T * 11 + i * 2) * 1.5; g.globalAlpha = .22; el(g, x, y - 8, 17 + f, 17 + f, '#ffd86a'); g.globalAlpha = 1; PP.rect(x - 1.5, y - 2, 4, 11, '#5a3a24'); oe(g, x, y - 6, 4, 6 + f, '#ff8a3a'); el(g, x, y - 5, 2, 3, '#ffe66a'); });
    q.opts.forEach((o, i) => { const w = W[i], [x, y] = [[42, 184], [120, 104], [198, 184], [120, 266]][w], bw = w % 2 ? 100 : 78; if (EDU.tried.has(i)) { const b = [[2, 156, 26, 54], [90, 82, 60, 14], [212, 156, 26, 54], [90, 274, 60, 14]][w]; brick(...b); } if (TV.sign(i, x, y, bw, 34, { max: 1.5, f: '#fff4d0' })) pick(i); });
    if (!B && !mv && P.hit) q.s = [P.x, P.y]; if (q.s && P.down) { const dx = P.x - q.s[0], dy = P.y - q.s[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > 26) { const w = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 2 : 0 : dy > 0 ? 3 : 1, i = W.indexOf(w); q.s = null; if (i >= 0) pick(i); } } else if (!P.down) q.s = null; ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].forEach((k, w) => { if (PP.hit(k) && W.includes(w)) pick(W.indexOf(w)); });
    if (bump) EDU.put(EDU.animal('cow'), A(mv ? mv.w : 1)[0], A(mv ? mv.w : 1)[1] - 6, .9 * Math.min(1, bump * 3)); el(g, hx, hy + 26, 13, 3, '#00000038'); EDU.put(TV.buddy('lion', '#e8c04a'), hx, hy + Math.sin(T * (mv ? 14 : 3)) * 1.2, .82, { flip: face < 0 });
    PP.box(4, 296, 232, 20, '#1a1a2a', K, '#ffffff30'); PP.text('ROOMS ' + (steps.length - 1), 10, 302, { c: '#ffe66a' }); const n = steps.length, l = steps[n - 1]; steps.slice(-22).forEach((s, i, a) => { const x = 226 - (a.length - 1 - i) * 7; PP.rect(x - 2.5, 303, 6, 6, i === a.length - 1 ? '#ffd23f' : '#7ae08a'); if (i) PP.rect(x - 5, 305.5, 3, 1, '#7ae08a'); }); TV.head(q.Q, 48); } }); }

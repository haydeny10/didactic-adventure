/* Outback Quiz - an original Pixel Pocket trivia game. Throw the boomerang at the sign with the right answer. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, b = null, spin = [0, 0, 0, 0], tick = [];
const boom = () => EDU.art('boomr', 30, 22, c => { line(c, 4, 18, 14, 4, K, 7); line(c, 14, 4, 26, 16, K, 7); line(c, 4, 18, 14, 4, '#b8602c', 5); line(c, 14, 4, 26, 16, '#b8602c', 5); [[8, 13], [14, 5], [21, 11]].forEach(p => R(c, p[0], p[1], 2, 2, '#ffe0a0')); });
const HOLD = ['koala', 'bunny', 'mouse', 'duck'], P = n => n === 3 ? [[62, 116], [178, 116], [120, 188]] : [[62, 116], [178, 116], [62, 190], [178, 190]];
const pick = i => { if (EDU.busy() || b || EDU.tried.has(i) || q.got) return; const [x, y] = P(q.opts.length)[i]; b = { i, x, y, t: 0, hit: 0 }; PP.sfx('jump'); PP.tone({ n: 1, f: 700, e: 1300, d: .4, v: .1 }); };
TV.start({ id: 'outback-quiz', title: ['OUTBACK', 'QUIZ'], tint: ['#ffb84a', '#8ae4ff'], how: 'TAP A SIGN TO THROW THE BOOMERANG', pick, auto() { if (!b) pick(q.v); }, asked(o) { q = o; if (b) b = null; spin = [0, 0, 0, 0]; }, begin() { b = null; },
  worlds: [{ n: 'BILLABONG', sub: 'AUSSIE ANIMALS', scene: sc('desert', { gy: 226, deco: ['tree', 'rock'], leaf: '#8aa858' }), d: `WHAT DO KOALAS EAT?|GUM LEAVES|BAMBOO|FISH|GRASS
  HOW DO KANGAROOS GET AROUND?|HOPPING|SWIMMING|FLYING|CRAWLING
  WHICH ANIMAL HAS A BILL AND LAYS EGGS?|PLATYPUS|WOMBAT|QUOKKA|DINGO
  WHAT IS A BABY KANGAROO CALLED?|JOEY|CUB|CALF|KITTEN
  WHAT SHAPE IS A WOMBAT'S POO?|CUBES|BALLS|STARS|RINGS
  WHICH BIRD SOUNDS LIKE IT IS LAUGHING?|KOOKABURRA|EMU|PENGUIN|PELICAN
  WHICH TALL AUSSIE BIRD CAN'T FLY?|EMU|GALAH|MAGPIE|COCKATOO
  WHAT COVERS AN ECHIDNA?|SPINES|SCALES|FEATHERS|SHELL
  WHAT IS AUSTRALIA'S WILD DOG?|DINGO|WOLF|JACKAL|COYOTE
  WHICH SMILEY ANIMAL LIVES ON ROTTNEST ISLAND?|QUOKKA|KOALA|TASMANIAN DEVIL|DINGO` }, { n: 'RED ROCK TRACK', sub: 'PLACES', scene: sc('desert', { gy: 226, peak: '#c8502c' }), d: `WHAT IS THE CAPITAL OF AUSTRALIA?|CANBERRA|SYDNEY|MELBOURNE|BRISBANE
  WHICH HUGE RED ROCK IS IN THE CENTRE?|ULURU|EVEREST|TABLE MOUNTAIN|FUJI
  WHICH CITY HAS THE OPERA HOUSE WITH SAILS?|SYDNEY|PERTH|HOBART|DARWIN
  WHICH STATE IS AN ISLAND?|TASMANIA|VICTORIA|QUEENSLAND|NEW SOUTH WALES
  WHAT IS THE CAPITAL OF VICTORIA?|MELBOURNE|BENDIGO|GEELONG|ADELAIDE
  WHICH STATE IS THE LARGEST?|WESTERN AUSTRALIA|VICTORIA|TASMANIA|QUEENSLAND
  WHAT IS OFF THE COAST OF QUEENSLAND?|GREAT BARRIER REEF|THE TITANIC|MOUNT FUJI|THE ENGLISH CHANNEL
  WHAT IS AUSTRALIA'S LONGEST RIVER?|MURRAY|YARRA|SWAN|NILE
  WHAT ARE THE TWELVE APOSTLES?|SEA STACKS OF ROCK|MOUNTAINS|TALL TREES|LAKES
  WHICH OCEAN IS WEST OF AUSTRALIA?|INDIAN|PACIFIC|ATLANTIC|ARCTIC` }, { n: 'GOLD CREEK', sub: 'HISTORY', scene: sc('dusk', { gy: 226 }), d: `WHO WERE THE FIRST PEOPLE OF AUSTRALIA?|FIRST NATIONS PEOPLES|ROMANS|VIKINGS|THE DUTCH
  WHAT RUSH BROUGHT CROWDS IN THE 1850S?|GOLD RUSH|SHEEP RUSH|SUGAR RUSH|SILVER RUSH
  WHO MAPPED THE EAST COAST IN 1770?|JAMES COOK|MARCO POLO|COLUMBUS|MAGELLAN
  WHICH ANIMALS ARE ON THE COAT OF ARMS?|KANGAROO AND EMU|KOALA AND DINGO|WOMBAT AND SWAN|LION AND UNICORN
  WHEN DID AUSTRALIA BECOME ONE NATION?|1901|1770|1956|1850
  WHICH CITY HELD THE 2000 OLYMPICS?|SYDNEY|MELBOURNE|PERTH|BRISBANE
  WHICH CITY HELD THE 1956 OLYMPICS?|MELBOURNE|SYDNEY|ADELAIDE|HOBART
  WHAT DAY IS ANZAC DAY?|25 APRIL|1 JANUARY|25 DECEMBER|11 MARCH
  WHO WORE HOME-MADE ARMOUR IN 1880?|NED KELLY|BEN HALL|JAMES COOK|BANJO PATERSON
  WHO WROTE THE WORDS OF WALTZING MATILDA?|BANJO PATERSON|HENRY LAWSON|NED KELLY|MAY GIBBS` }, { n: 'GUMTREE CAMP', sub: 'WORDS AND FOOD', scene: sc('park', { gy: 226, leaf: '#7aa050' }), d: `WHAT IS A BILLY FOR?|BOILING WATER|CATCHING FISH|KEEPING BEES|SLEEPING IN
  WHAT DOES ARVO MEAN?|AFTERNOON|MORNING|BREAKFAST|HOLIDAY
  WHAT ARE THONGS WORN ON?|FEET|HANDS|HEAD|EARS
  WHAT IS A SWAG?|A CAMPING BED|A HAT|A PIE|A DOG
  WHICH NUT COMES FROM AUSTRALIA?|MACADAMIA|WALNUT|PEANUT|HAZELNUT
  WHAT IS IN A TRADITIONAL ANZAC BISCUIT?|OATS|CHEESE|CHOCOLATE|FISH
  A LAMINGTON IS CAKE IN CHOCOLATE AND...|COCONUT|SPRINKLES|NUTS|MINT
  WHAT IS A BILLABONG?|A WATERHOLE|A HOUSE|A SONG|A HILL
  WHAT DOES A JACKAROO WORK ON?|A CATTLE STATION|A SHIP|A TRAIN|AN OIL RIG
  WHAT IS AUSTRALIA'S FLORAL EMBLEM?|GOLDEN WATTLE|ROSE|TULIP|SUNFLOWER` }, { n: 'SOUTHERN STARS', sub: 'TRICKY AUSSIE MIX', scene: sc('night', { gy: 226, deco: ['tree', 'rock'], leaf: '#3a5a48' }), d: `WHICH STARS ARE ON THE AUSTRALIAN FLAG?|SOUTHERN CROSS|THE BIG DIPPER|ORION|ANDROMEDA
  HOW MANY STATES DOES AUSTRALIA HAVE?|6|2|10|12
  WHICH MONTH IS IN SUMMER IN AUSTRALIA?|DECEMBER|JUNE|MARCH|AUGUST
  WHAT KIND OF ANIMAL HAS A POUCH?|MARSUPIAL|REPTILE|RODENT|AMPHIBIAN
  WHICH AUSSIE SNAKE HAS THE STRONGEST VENOM?|INLAND TAIPAN|CARPET PYTHON|GREEN TREE SNAKE|BLUE TONGUE
  WHAT IS A BLUE-TONGUE?|A LIZARD|A FISH|A BIRD|A FROG
  WHAT IS THE BIGGEST LIVING REPTILE?|SALTWATER CROCODILE|GOANNA|SEA TURTLE|PYTHON
  WHICH ANIMAL IS THE LARGEST MARSUPIAL?|RED KANGAROO|KOALA|WOMBAT|QUOLL
  WHAT IS AUSTRALIA'S HIGHEST MOUNTAIN ON THE MAINLAND?|KOSCIUSZKO|ULURU|BOGONG|BULLER
  WHAT DO YOU CALL AUSTRALIA'S WIDE, DRY INLAND?|THE OUTBACK|THE TUNDRA|THE PRAIRIE|THE STEPPE` }],
  update(dt) { T += dt; if (b) { b.t += dt * 1.25; if (!b.hit && b.t >= .5) { b.hit = 1; spin[b.i] = 1; PP.sfx('hit'); TV.hit(b.i, b.x, b.y - 14, { wait: 1.5, t: EDU.pickR(['BONZER!', 'RIPPER!', 'GOOD ONYA!', 'TOO EASY!']) }); } if (b.t >= 1) b = null; } spin = spin.map(s => Math.max(0, s - dt * .9)); },
  hero(x, y, t) { EDU.put(TV.buddy('koala', '#e8a83a'), x - 22, y - 10, 1.1); EDU.put(boom(), x + 40 + Math.cos(t * 3) * 10, y - 16 + Math.sin(t * 3) * 8, 1.2, { rot: t * 9 }); },
  render() { const g = EDU.g(), S = P(q.opts.length); line(g, 120, 252, 118, 90, K, 17); line(g, 120, 252, 118, 90, '#d8c8b0', 14); el(g, 120, 258, 26, 6, '#00000030'); for (let i = 0; i < 8; i++) PP.rect(113 + (i * 5) % 9, 100 + i * 18, 5, 7, '#b8a48a'); [[118, 98, 20], [118, 98, 220], [119, 172, 24], [119, 172, 216]].forEach(l => { const y2 = l[1] - 12; line(g, l[0], l[1], l[2], y2, K, 8); line(g, l[0], l[1], l[2], y2, '#d8c8b0', 5); }); for (let i = 0; i < 16; i++) oe(g, 8 + i * 15, 80 + Math.sin(i * 2) * 5, 12, 8, i % 2 ? '#8ab060' : '#76a050', '#4a6a34');
    q.opts.forEach((o, i) => { const [x, y] = S[i], sw = Math.sin(T * 1.4 + i) * 2.5, sp = spin[i], ax = x + sw, k = sp ? Math.abs(Math.cos(sp * 14)) : 1; line(g, x - 28, y - 30, ax - 28, y - 17, K); line(g, x + 28, y - 30, ax + 28, y - 17, K); if (sp && k < .98) { g.save(); g.translate(ax, y); g.scale(1, Math.max(.1, k)); PP.box(-48, -18, 96, 36, TV.fill(i, '#f0d8a0'), K); g.restore(); } else if (TV.sign(i, ax, y, 96, 36, { f: ['#ffe0a0', '#ffd08a', '#f8d8b0', '#ffe8b8'][i], max: 2 })) pick(i); });
    const thr = b && b.t < .2; EDU.put(TV.buddy('koala', '#e8a83a'), 120, 276, 1.1, { rot: thr ? .15 : 0 }); if (b) { const k = b.t, a = k * 6.283, dx = b.x - 120, dy = b.y - 256, sd = b.x < 120 ? -1 : b.x > 120 ? 1 : .6, f = Math.sin(k * 3.14), sx = Math.sin(a) * 44 * sd; EDU.put(boom(), 120 + dx * f + sx * (1 - Math.abs(f - .5)) * .6, 256 + dy * f, 1, { rot: T * 22 }); } else EDU.put(boom(), 150, 270, .9, { rot: -.6 }); TV.head(q.Q, 48); } }); }

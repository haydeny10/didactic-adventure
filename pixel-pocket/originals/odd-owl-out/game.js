/* Odd Owl Out - an original Pixel Pocket trivia game. Three belong together. One does not. */
{ const { R, oe, el, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, gone = -1, gt = 0;
const pick = i => { const p = P[i], r = TV.hit(i, p[0], p[1], { wait: 2.6, t: 'TWIT-TWOO!' }); if (r > 0) { gone = i; gt = 0; PP.tone({ f: 520, d: .18, v: .15 }); PP.tone({ f: 420, d: .4, v: .15 }); } }, P = [[62, 108], [178, 108], [62, 214], [178, 214]];
TV.start({ id: 'odd-owl-out', title: ['ODD OWL', 'OUT'], tint: ['#ffd88a', '#a8b0ff'], how: 'TAP THE OWL THAT DOES NOT BELONG', pick, sayY: 21, /* odd one | three that match | why */
  worlds: [{ n: 'TWIGGY HOLLOW', sub: 'EASY GROUPS', scene: sc('night'), d: `CARROT|APPLE|PEAR|BANANA|THE OTHERS ARE FRUIT
  CHAIR|DOG|HORSE|RABBIT|THE OTHERS ARE ANIMALS
  SEVEN|RED|GREEN|BLUE|THE OTHERS ARE COLOURS
  SPOON|HAT|SOCK|SHIRT|THE OTHERS ARE CLOTHES
  MONDAY|JUNE|MARCH|AUGUST|THE OTHERS ARE MONTHS
  CIRCLE|SQUARE|TRIANGLE|HEXAGON|THE OTHERS HAVE STRAIGHT SIDES
  PIANO|HAMMER|SAW|SPANNER|THE OTHERS ARE TOOLS
  KNEE|EYE|NOSE|MOUTH|THE OTHERS ARE ON YOUR FACE
  BIKE|CAR|TRUCK|BUS|THE OTHERS HAVE ENGINES
  ICE|MILK|JUICE|WATER|THE OTHERS ARE LIQUIDS` }, { n: 'FEATHER FOREST', sub: 'ANIMALS', scene: sc('dusk'), d: `BAT|ROBIN|EAGLE|SPARROW|THE OTHERS ARE BIRDS
  DOLPHIN|SHARK|SALMON|TUNA|THE OTHERS ARE FISH
  SPIDER|ANT|BEE|BEETLE|THE OTHERS ARE INSECTS
  FROG|SNAKE|LIZARD|CROCODILE|THE OTHERS ARE REPTILES
  PENGUIN|EAGLE|PARROT|DUCK|THE OTHERS CAN FLY
  WOLF|KANGAROO|KOALA|WOMBAT|THE OTHERS ARE MARSUPIALS
  LION|COW|SHEEP|HORSE|THE OTHERS EAT PLANTS
  WHALE|HEN|TURTLE|FROG|THE OTHERS LAY EGGS
  HORSE|PUPPY|KITTEN|CALF|THE OTHERS ARE BABIES
  ELEPHANT|TIGER|LEOPARD|LION|THE OTHERS ARE CATS` }, { n: 'MAP TREE', sub: 'PLACES', scene: sc('snow'), d: `AFRICA|FRANCE|SPAIN|ITALY|THE OTHERS ARE COUNTRIES
  PARIS|JAPAN|CHINA|INDIA|THE OTHERS ARE COUNTRIES
  SAHARA|AMAZON|NILE|THAMES|THE OTHERS ARE RIVERS
  EGYPT|BRAZIL|PERU|CHILE|THE OTHERS ARE IN SOUTH AMERICA
  SYDNEY|PARIS|TOKYO|ROME|THE OTHERS ARE CAPITAL CITIES
  EVEREST|PACIFIC|ATLANTIC|INDIAN|THE OTHERS ARE OCEANS
  CANADA|NIGERIA|KENYA|GHANA|THE OTHERS ARE IN AFRICA
  TASMANIA|ICELAND|CUBA|JAPAN|THE OTHERS ARE COUNTRIES
  EURO|MANDARIN|SPANISH|HINDI|THE OTHERS ARE LANGUAGES
  FIJI|GERMANY|POLAND|AUSTRIA|THE OTHERS ARE IN EUROPE` }, { n: 'BRAINY BRANCH', sub: 'SCIENCE AND NUMBERS', scene: sc('jungle'), d: `9|2|4|8|THE OTHERS ARE EVEN
  THE MOON|MARS|VENUS|SATURN|THE OTHERS ARE PLANETS
  WOOD|IRON|GOLD|COPPER|THE OTHERS ARE METALS
  15|4|9|16|THE OTHERS ARE SQUARE NUMBERS
  CUBE|CIRCLE|SQUARE|TRIANGLE|THE OTHERS ARE FLAT SHAPES
  KILOGRAM|METRE|KILOMETRE|MILLIMETRE|THE OTHERS MEASURE LENGTH
  HEART|FEMUR|SKULL|RIB|THE OTHERS ARE BONES
  COAL|WIND|SUNLIGHT|WAVES|THE OTHERS ARE RENEWABLE
  12|3|5|7|THE OTHERS ARE PRIME NUMBERS
  GRANITE|OXYGEN|HELIUM|NITROGEN|THE OTHERS ARE GASES` }, { n: 'WISE OLD OAK', sub: 'SNEAKY GROUPS', scene: sc('cave'), d: `TABLE|LEVEL|RADAR|KAYAK|THE OTHERS READ THE SAME BACKWARDS
  RUN|QUICKLY|SLOWLY|LOUDLY|THE OTHERS ARE ADVERBS
  VIOLIN|FLUTE|TRUMPET|CLARINET|THE OTHERS ARE BLOWN
  MONET|MOZART|BEETHOVEN|BACH|THE OTHERS WROTE MUSIC
  HAPPY|GLOOMY|SAD|UPSET|THE OTHERS MEAN UNHAPPY
  CHESS|SOCCER|TENNIS|RUGBY|THE OTHERS USE A BALL
  POTATO|LETTUCE|SPINACH|CABBAGE|THE OTHERS ARE LEAVES
  ZEUS|THOR|ODIN|LOKI|THE OTHERS ARE NORSE
  SIX|TEN|TWELVE|TWENTY|THE OTHERS START WITH T
  CAT|MOUSE|GOOSE|CHILD|THE OTHERS HAVE ODD PLURALS` }],
  make(lv) { const [id, s] = TV.next(lv), p = s.split('|'), o = EDU.shuf(p.slice(0, 4)); q = TV.q = { id, opts: o, v: o.indexOf(p[0]), why: p[4], tell: p[0] + ' - ' + p[4] }; gone = -1; }, update(dt) { T += dt; gt += dt; },
  hero(x, y, t) { const g = EDU.g(); line(g, 0, y + 24, 240, y + 18, '#5a3a24', 8); [-60, 0, 60].forEach((d, i) => EDU.put(EDU.animal('owl'), x + d, y - 4 + (i === 1 ? Math.sin(t * 6) * 3 : 0), 1, i === 1 ? { rot: Math.sin(t * 3) * .3 } : {})); },
  render() { const g = EDU.g(); [150, 256].forEach((y, j) => { line(g, 0, y - 4, 240, y + (j ? -8 : 2), K, 13); line(g, 0, y - 4, 240, y + (j ? -8 : 2), '#6a4428', 10); line(g, 0, y - 7, 240, y + (j ? -11 : -1), '#8a5c38', 2); [20, 118, 226].forEach((x, i) => { el(g, x, y + 8, 8, 5, '#3c8a48'); el(g, x + 8, y + 10, 6, 4, '#2c7038'); }); });
    EDU.panel(8, 22, 224, 26); PP.text('WHICH ONE DOES NOT BELONG?', 120, 31, { a: 'c', c: K, s: 1.25 });
    q.opts.forEach((o, i) => { let [x, y] = P[i]; if (i === gone) { x += Math.sin(gt * 5) * 14 * gt; y -= gt * 130; } const f = i === gone ? Math.sin(gt * 30) * 10 : 0; if (i === gone) [-1, 1].forEach(d => { EDU.oe(g, x + d * 30, y - 8 + f * d, 14, 7, '#8a6240'); }); EDU.put(EDU.animal('owl'), x, y - 10 + Math.sin(T * 2 + i) * 1.2, 1.35); if (TV.sign(i, x, y + 30, 100, 28)) pick(i); if (gone < 0 && !EDU.busy() && !EDU.tried.has(i) && PP.tapped(x - 40, y - 46, 80, 60)) pick(i); });
    if (q.got) { EDU.panel(10, 278, 220, 36, '#d8ffd0'); TV.text(q.why, 120, 282, 206, 28, { max: 1.5 }); } } }); }

/* Quiz Tower - an original Pixel Pocket trivia game. Every right answer adds a floor. */
{ const { R, oe, el, K } = EDU, sc = TV.scene; let fl = [], fly = null, cam = 0, wob = 0, T = 0; const FC = ['#ff9ab4', '#8ad4ff', '#ffd75e', '#a4e88a', '#d0b0ff', '#ffb87a'], WHO = ['cat', 'dog', 'bear', 'bunny', 'panda', 'pig', 'fox', 'frog', 'koala', 'mouse', 'owl', 'duck', 'lion', 'tiger', 'penguin', 'monkey'];
const floor = (x, y, f) => { const g = EDU.g(); PP.box(x - 38, y - 26, 76, 27, f.c, K, '#ffffff70'); PP.rect(x - 41, y - 27, 82, 4, K); PP.rect(x - 40, y - 26, 80, 2, '#ffffff90'); PP.box(x - 13, y - 21, 26, 19, '#3a4a7a', K); g.save(); g.beginPath(); g.rect(x - 12, y - 20, 24, 17); g.clip(); EDU.put(EDU.animal(f.a), x, y - 8 + Math.sin(T * 3 + f.s) * 1.5, .5); g.restore(); [-27, 27].forEach(d => { PP.box(x + d - 7, y - 19, 14, 14, '#fff4b0', K); PP.rect(x + d - 1, y - 19, 1, 14, K); }); };
const pick = i => { const x = i % 2 ? 178 : 62, y = 234 + (i >> 1) * 44, r = TV.hit(i, x, y - 10, { wait: 1.5 }); if (r > 0) { fly = { x, y, k: 0, f: { c: TV.COL[i % 4], a: EDU.pickR(WHO), s: Math.random() * 6 } }; PP.sfx('jump'); } if (r < 0) wob = 1; };
TV.start({ id: 'quiz-tower', title: ['QUIZ', 'TOWER'], tint: ['#ffd75e', '#8ae4ff'], how: 'RIGHT ANSWERS BUILD THE TOWER', pick,
  worlds: [{ n: 'GROUND FLOOR', sub: 'WARM UP', scene: sc('park'), d: `HOW MANY DAYS ARE IN A WEEK?|7|5|6|10
  WHAT COLOUR DO BLUE AND YELLOW PAINT MAKE?|GREEN|PURPLE|ORANGE|BROWN
  WHAT DO CATERPILLARS TURN INTO?|BUTTERFLIES|BEES|WORMS|BIRDS
  HOW MANY LEGS DOES A SPIDER HAVE?|8|6|4|10
  WHAT DO WE CALL FROZEN WATER?|ICE|STEAM|FOG|DEW
  WHICH SEASON COMES AFTER WINTER?|SPRING|AUTUMN|SUMMER
  WHAT IS A BABY DOG CALLED?|A PUPPY|A KITTEN|A CUB|A CALF
  WHICH SHAPE HAS THREE SIDES?|TRIANGLE|SQUARE|CIRCLE|HEXAGON
  WHAT DO BEES MAKE?|HONEY|MILK|SILK|JAM
  HOW MANY MONTHS ARE IN A YEAR?|12|10|7|52` }, { n: 'SECOND FLOOR', sub: 'EVERYDAY THINGS', scene: sc('city'), d: `WHAT TOOL TELLS YOU HOW HOT IT IS?|THERMOMETER|RULER|COMPASS|CLOCK
  WHAT IS PAPER MOSTLY MADE FROM?|WOOD|SAND|PLASTIC|STONE
  WHAT DO YOU USE TO FIND NORTH?|COMPASS|THERMOMETER|SCALES|TORCH
  WHAT IS GLASS MADE FROM?|SAND|WOOD|WOOL|CLAY
  WHAT DOES A LIBRARY LEND?|BOOKS|SHOES|FOOD|CARS
  HOW MANY MINUTES ARE IN ONE HOUR?|60|30|100|24
  WHICH ANIMAL DOES WOOL COME FROM?|SHEEP|COW|PIG|HORSE
  WHO FLIES A PLANE?|A PILOT|A SAILOR|A BAKER|A PLUMBER
  WHICH TOOL HITS NAILS?|HAMMER|SAW|SPANNER|BRUSH
  WHAT DO TRAINS RUN ON?|RAILS|ROADS|RIVERS|ROPES` }, { n: 'THIRD FLOOR', sub: 'WIDE WORLD', scene: sc('beach'), d: `WHICH IS THE LARGEST OCEAN?|PACIFIC|ATLANTIC|INDIAN|ARCTIC
  WHICH IS THE HIGHEST MOUNTAIN ON EARTH?|EVEREST|KILIMANJARO|MONT BLANC|FUJI
  HOW MANY CONTINENTS ARE THERE?|7|5|9|12
  WHICH IS THE LARGEST COUNTRY BY AREA?|RUSSIA|AUSTRALIA|INDIA|EGYPT
  WHERE DO PENGUINS LIVE IN THE WILD?|THE SOUTH|THE NORTH POLE|EUROPE|CANADA
  WHICH COUNTRY IS SHAPED LIKE A BOOT?|ITALY|FRANCE|BRAZIL|CHINA
  WHICH DESERT COVERS NORTH AFRICA?|SAHARA|GOBI|ATACAMA|SIMPSON
  WHICH LINE RUNS AROUND EARTH'S MIDDLE?|THE EQUATOR|THE HORIZON|THE AXIS|THE BORDER
  WHAT IS THE CAPITAL OF AUSTRALIA?|CANBERRA|SYDNEY|MELBOURNE|PERTH
  WHICH COUNTRY BUILT THE GREAT WALL?|CHINA|JAPAN|SPAIN|PERU` }, { n: 'FOURTH FLOOR', sub: 'NATURE AND SCIENCE', scene: sc('snow'), d: `WHAT GAS DO WE NEED TO BREATHE IN?|OXYGEN|HELIUM|NEON|STEAM
  WHAT FORCE PULLS THINGS DOWN?|GRAVITY|MAGNETISM|FRICTION|WIND
  WHAT IS THE NEAREST STAR TO EARTH?|THE SUN|THE MOON|MARS|VENUS
  WHAT DO WE CALL MELTED ROCK ABOVE GROUND?|LAVA|SAND|CLAY|COAL
  WHICH PART OF A PLANT SOAKS UP WATER?|ROOTS|PETALS|SEEDS|FRUIT
  WHAT IS THE HARDEST NATURAL MATERIAL?|DIAMOND|GOLD|CHALK|WOOD
  AN ANIMAL THAT EATS ONLY PLANTS IS A...|HERBIVORE|CARNIVORE|OMNIVORE|PREDATOR
  WHICH ORGAN PUMPS BLOOD?|HEART|LUNGS|STOMACH|BRAIN
  HOW LONG DOES EARTH TAKE TO GO ROUND THE SUN?|A YEAR|A DAY|A MONTH|A WEEK
  WHAT IS A BABY FROG CALLED?|TADPOLE|CHICK|GRUB|FAWN` }, { n: 'THE PENTHOUSE', sub: 'TRICKY MIX', scene: sc('night'), d: `HOW MANY STRINGS DOES A VIOLIN HAVE?|4|6|8|3
  WHICH METAL IS LIQUID IN A WARM ROOM?|MERCURY|IRON|GOLD|SILVER
  WHO PAINTED THE MONA LISA?|DA VINCI|PICASSO|VAN GOGH|MONET
  HOW MANY SIDES DOES AN OCTAGON HAVE?|8|6|10|5
  WHAT IS THE LARGEST PLANET CIRCLING OUR SUN?|JUPITER|SATURN|EARTH|NEPTUNE
  WHAT DO WE CALL A SCIENTIST WHO STUDIES STARS?|ASTRONOMER|BOTANIST|GEOLOGIST|CHEMIST
  WHICH IS THE ONLY MAMMAL THAT CAN TRULY FLY?|BAT|FLYING SQUIRREL|SUGAR GLIDER|EMU
  WHAT IS 25 PERCENT AS A FRACTION?|1/4|1/2|1/5|3/4
  WHICH LANGUAGE IS MAINLY SPOKEN IN BRAZIL?|PORTUGUESE|SPANISH|FRENCH|ITALIAN
  WHAT IS THE ROMAN NUMERAL FOR 10?|X|V|L|C` }],
  begin() { fl = [{ c: '#d0b0ff', a: 'bear', s: 0 }]; fly = null; cam = 0; }, update(dt) { T += dt; wob = Math.max(0, wob - dt); cam += (Math.max(0, fl.length - 3) * 26 - cam) * Math.min(1, dt * 4); if (fly && (fly.k += dt * 1.6) >= 1) { fl.push(fly.f); PP.burst(120, 205 - fl.length * 26 + cam, 12, ['#fff', '#ffd23f'], 60, .5); PP.sfx('pop'); fly = null; } },
  hero(x, y, t) { T = t; [['#ff9ab4', 'cat'], ['#8ad4ff', 'panda']].forEach((f, i) => floor(x + Math.sin(t * 1.5) * i * 2, y + 26 - i * 26, { c: f[0], a: f[1], s: i })); },
  render() { const g = EDU.g(), q = TV.q, B = EDU.busy(), wb = wob ? Math.sin(wob * 30) * wob * 4 : 0; g.save(); g.beginPath(); g.rect(0, 18, 240, 190); g.clip(); PP.rect(70, 206 + cam - 2, 100, 30, '#7a7a8a'); fl.forEach((f, i) => { const y = 206 - i * 26 + cam; if (y > 60 && y < 240) floor(120 + wb * i * .5, y, f); }); if (fly) { const k = fly.k, ty = 206 - fl.length * 26 + cam; floor(TV.lerp(fly.x, 120, k), TV.lerp(fly.y, ty, k) - Math.sin(k * 3.14) * 34, fly.f); PP.rect(TV.lerp(fly.x, 120, k), 18, 1, Math.max(0, TV.lerp(fly.y, ty, k) - Math.sin(k * 3.14) * 34 - 45), K); } g.restore();
    TV.head(q.Q); PP.rect(0, 208, 240, 112, '#1a1a2ab0'); for (let i = 0; i < q.opts.length; i++) { const last = q.opts.length === 3 && i === 2; if (TV.sign(i, last ? 120 : i % 2 ? 178 : 62, 236 + (i >> 1) * 46, last ? 224 : 108, 38)) pick(i); } PP.text('FLOORS ' + fl.length, 6, 196, { c: '#fff', sh: K }); } }); }

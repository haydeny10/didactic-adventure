/* Solmarea: every number and word that is easy to change */
/* goods: name, what one sells for */
const GOODS = { fish: ['Fish', 3], orange: ['Oranges', 3], wood: ['Logs', 2], plank: ['Planks', 5], clay: ['Clay', 2], brick: ['Bricks', 6], wheat: ['Wheat', 2], bread: ['Bread', 7], flax: ['Flax', 2], cloth: ['Cloth', 8], grape: ['Grapes', 3], wine: ['Grape juice', 10], sand: ['Sand', 2], glass: ['Glass', 9], pot: ['Pottery', 9], pearl: ['Pearls', 12], lamp: ['Lanterns', 20], jewel: ['Jewels', 38] };
/* the four kinds of folk. need: goods they use, svc: places they like near by, up: what a home costs to move up (for each floor) */
const FOLK = [null,
  { n: 'Fisherfolk', one: 'fisher', room: 3, tax: .8, max: 2, need: ['fish', 'orange'], svc: ['well'], col: '#3f9fc4' },
  { n: 'Makers', one: 'maker', room: 4, tax: 1.05, max: 3, need: ['fish', 'bread', 'cloth'], svc: ['well', 'market'], up: { plank: 3 }, col: '#d98a34' },
  { n: 'Merchants', one: 'merchant', room: 5, tax: 1.4, max: 4, need: ['bread', 'cloth', 'pot', 'wine'], svc: ['market', 'tavern'], up: { plank: 3, brick: 4 }, col: '#b8508c' },
  { n: 'Dreamers', one: 'dreamer', room: 6, tax: 1.9, max: 5, need: ['bread', 'wine', 'lamp', 'jewel'], svc: ['tavern', 'baths', 'theatre'], up: { brick: 5, glass: 4 }, col: '#6c5cc8' }];
const USE = { fish: .020, orange: .014, bread: .016, cloth: .010, pot: .009, wine: .011, lamp: .006, jewel: .0035 }; /* one person, one minute */
/* pieces you can build. k: home, field, work, svc, deco, water. t: folk needed to work there, w: how many, out/inn/r: goods each minute, at: the town level that opens it */
const P = {
  home: { n: 'Home', k: 'home', c: 30, d: 'People move in by themselves. Tap a home to add a floor.' },
  path: { n: 'Paving', k: 'deco', c: 8, b: 0, d: 'Stone paving to join things up and stroll on.' },
  fisher: { n: 'Fishing hut', k: 'work', c: 60, t: 1, w: 4, out: 'fish', r: 3.4, d: 'Catches fish. Everyone eats fish.' },
  orange: { n: 'Orange grove', k: 'field', c: 50, t: 1, w: 3, out: 'orange', r: 2.4, d: 'Sweet oranges for the Fisherfolk.' },
  wood: { n: 'Tree farm', k: 'field', c: 70, t: 1, w: 3, out: 'wood', r: 3, d: 'Grows logs for the sawmill.' },
  saw: { n: 'Sawmill', k: 'work', c: 120, t: 1, w: 4, inn: { wood: 1 }, out: 'plank', r: 2, d: 'Turns logs into planks.' },
  wheat: { n: 'Wheat field', k: 'field', c: 90, t: 1, w: 3, out: 'wheat', r: 3, at: 2, d: 'Golden wheat for the bakery.' },
  bakery: { n: 'Bakery', k: 'work', c: 220, t: 2, w: 5, m: { plank: 8 }, inn: { wheat: 1 }, out: 'bread', r: 2.6, at: 2, d: 'Bakes wheat into warm bread.' },
  flax: { n: 'Flax field', k: 'field', c: 110, t: 1, w: 3, out: 'flax', r: 2.6, at: 2, d: 'Blue flowers that become cloth.' },
  weaver: { n: 'Weaver', k: 'work', c: 280, t: 2, w: 5, m: { plank: 10 }, inn: { flax: 1 }, out: 'cloth', r: 1.8, at: 2, d: 'Weaves flax into bright cloth.' },
  clay: { n: 'Clay pit', k: 'field', c: 140, t: 1, w: 4, out: 'clay', r: 3.4, at: 3, d: 'Red clay for bricks and pots.' },
  kiln: { n: 'Brick kiln', k: 'work', c: 340, t: 2, w: 5, m: { plank: 14 }, inn: { clay: 1, wood: .5 }, out: 'brick', r: 2.2, at: 3, d: 'Bakes clay into bricks.' },
  potter: { n: 'Pottery', k: 'work', c: 420, t: 2, w: 5, m: { plank: 10, brick: 8 }, inn: { clay: 1 }, out: 'pot', r: 1.7, at: 3, d: 'Painted plates and jugs.' },
  vine: { n: 'Vineyard', k: 'field', c: 200, t: 1, w: 4, out: 'grape', r: 2.8, at: 3, d: 'Rows of sweet grapes.' },
  press: { n: 'Juice press', k: 'work', c: 520, t: 2, w: 6, m: { plank: 12, brick: 10 }, inn: { grape: 1 }, out: 'wine', r: 2, at: 3, d: 'Presses grapes into sparkling juice.' },
  sand: { n: 'Sand bank', k: 'field', c: 260, t: 2, w: 3, out: 'sand', r: 3.2, at: 4, d: 'Fine white sand for glass.' },
  glass: { n: 'Glassworks', k: 'work', c: 760, t: 3, w: 6, m: { brick: 18 }, inn: { sand: 1, wood: .5 }, out: 'glass', r: 1.8, at: 4, d: 'Melts sand into clear glass.' },
  lamp: { n: 'Lantern maker', k: 'work', c: 980, t: 3, w: 6, m: { brick: 16, glass: 8 }, inn: { glass: .7, plank: .5 }, out: 'lamp', r: 1.2, at: 5, d: 'Lanterns for long evenings.' },
  pearl: { n: 'Pearl divers', k: 'work', c: 900, t: 2, w: 5, m: { plank: 24 }, out: 'pearl', r: .8, at: 5, d: 'Dives for pearls. The oysters stay happy.' },
  jewel: { n: 'Jeweller', k: 'work', c: 1500, t: 3, w: 6, m: { brick: 20, glass: 14 }, inn: { pearl: .8, glass: .4 }, out: 'jewel', r: .6, at: 5, d: 'Turns pearls into necklaces.' },
  store: { n: 'Storehouse', k: 'work', c: 160, m: { plank: 6 }, cap: 60, d: 'Room for 60 more of every kind of goods.' },
  well: { n: 'Well', k: 'svc', c: 60, rng: 10, d: 'Fresh water for the homes around it.' },
  market: { n: 'Market', k: 'svc', c: 240, m: { plank: 10 }, rng: 12, at: 2, d: 'Stalls and gossip for the homes around it.' },
  tavern: { n: 'Tavern', k: 'svc', c: 480, m: { plank: 12, brick: 10 }, rng: 13, at: 3, d: 'Songs, supper and tall stories.' },
  baths: { n: 'Bath house', k: 'svc', c: 900, m: { brick: 24, glass: 6 }, rng: 15, at: 4, d: 'A domed bath house with warm pools.' },
  theatre: { n: 'Theatre', k: 'svc', c: 1600, m: { brick: 30, glass: 16 }, rng: 17, at: 5, d: 'Red curtains and a full house every night.' },
  bell: { n: 'Clock tower', k: 'svc', c: 700, m: { brick: 20 }, rng: 16, b: 3, at: 3, d: 'Every home that can hear it is a little happier.' },
  light: { n: 'Lighthouse', k: 'svc', c: 1200, m: { brick: 30, glass: 12 }, rng: 0, at: 4, d: 'Trading ships come more often.' },
  mill: { n: 'Windmill', k: 'svc', c: 380, m: { plank: 20 }, rng: 9, at: 2, d: 'Wheat fields and bakeries around it work faster.' },
  garden: { n: 'Lawn', k: 'deco', c: 14, b: .5, d: 'Soft grass.' },
  tree: { n: 'Orange tree', k: 'deco', c: 24, b: 1, d: 'Shade and sweet smells.' },
  cypress: { n: 'Cypress trees', k: 'deco', c: 24, b: 1, d: 'Tall and green all year.' },
  flower: { n: 'Flower beds', k: 'deco', c: 28, b: 1, d: 'Lavender, poppies and daisies.' },
  bench: { n: 'Quiet corner', k: 'deco', c: 30, b: 1, d: 'A bench under a lantern.' },
  cafe: { n: 'Café tables', k: 'deco', c: 48, b: 1.5, d: 'Parasols and little cakes.' },
  fount: { n: 'Fountain', k: 'deco', c: 90, b: 2.5, d: 'Splashing water and wishing coins.' },
  olive: { n: 'Old olive tree', k: 'deco', c: 60, b: 2, at: 2, d: 'It was here before anybody.' },
  statue: { n: 'Octopus statue', k: 'deco', c: 160, b: 3.5, at: 2, d: 'The founder of the town, some say.' },
  gazebo: { n: 'Bandstand', k: 'deco', c: 220, b: 4, at: 3, d: 'Music on summer evenings.' },
  jetty: { n: 'Jetty', k: 'water', c: 20, b: .5, d: 'Wooden boards and a rowing boat. Goes on the water.' },
  bridge: { n: 'Bridge', k: 'water', c: 40, b: 1, d: 'A stone arch. Goes on water between two bits of land.' },
  rock: { n: 'Sea rocks', k: 'water', c: 12, b: .5, d: 'Rocks for the gulls to sit on.' },
  lily: { n: 'Water garden', k: 'water', c: 30, b: 1.5, d: 'Lily pads and pink flowers.' },
  hall: { n: 'Town hall', k: 'work', c: 0, d: 'The heart of the town. Ships tie up beside it.' }
};
const TABS = [['homes', 'Homes', ['home']], ['make', 'Work', ['fisher', 'orange', 'wood', 'saw', 'store', 'wheat', 'bakery', 'flax', 'weaver', 'clay', 'kiln', 'potter', 'vine', 'press', 'sand', 'glass', 'lamp', 'pearl', 'jewel']], ['care', 'Town', ['well', 'market', 'mill', 'tavern', 'bell', 'baths', 'light', 'theatre']], ['pretty', 'Pretty', ['path', 'garden', 'tree', 'cypress', 'flower', 'bench', 'cafe', 'fount', 'olive', 'statue', 'gazebo']], ['water', 'Water', ['jetty', 'bridge', 'rock', 'lily']]];
/* house looks and their paint pots */
const LOOK = { sunny: { n: 'Sunny', roof: '#d4683a', trim: '#f4e2c4', shut: ['#2f7a58', '#2f7a58', '#3a6a9a', '#8a4a2e'], cols: ['#f3c988', '#f0a68a', '#f2dcae', '#e98a62', '#f6e8cc', '#e8b85a', '#d8c4a0', '#f0b8a8'] }, isle: { n: 'White isle', roof: '#f4f2ec', trim: '#ffffff', shut: ['#2468c0', '#2f8fc8', '#2468c0', '#1f56a4'], cols: ['#fbf9f4', '#f4f0e8', '#fbf4e0', '#eaf2f6', '#f8e8e2', '#e6f0e6', '#fdf8d8', '#efe8f6'] }, timber: { n: 'Timber', roof: '#7a4a42', trim: '#5a3a28', shut: ['#7a2f2a', '#3e5a3a', '#4a3a6a', '#7a2f2a'], cols: ['#f4ead2', '#eed8b0', '#f0c8a0', '#dfe4d2', '#f2dede', '#d8e0ea', '#f4e2a8', '#e8d0c0'] }, lagoon: { n: 'Lagoon', roof: '#c2543a', trim: '#fbf2e4', shut: ['#2a5a6a', '#5a3a5a', '#2a6a5a', '#7a3a3a'], cols: ['#d8646a', '#e89a9e', '#5aa8a8', '#f0c4a4', '#c87a9a', '#7fb8c8', '#e8a45a', '#b0a0d0'] } };

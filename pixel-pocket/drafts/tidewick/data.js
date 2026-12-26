/* Tidewick: goods, folk and buildings. Everything is per minute of game time unless it says seconds. */
const GOODS = { plank: ['Planks', 7], brick: ['Bricks', 12], iron: ['Iron', 26], glass: ['Glass', 24], fish: ['Fish', 5], jumper: ['Jumpers', 15], cider: ['Cider', 10], bread: ['Bread', 13], cheese: ['Cheese', 13], candle: ['Candles', 15], jam: ['Marmalade', 20], lantern: ['Lanterns', 44], choc: ['Chocolate', 36], clock: ['Clocks', 78], wood: ['Logs', 3], wool: ['Wool', 6], apple: ['Apples', 4], clay: ['Clay', 5], wheat: ['Wheat', 4], flour: ['Flour', 7], milk: ['Milk', 5], honey: ['Honeycomb', 7], coal: ['Charcoal', 6], ore: ['Iron ore', 9], sand: ['Sand', 5], orange: ['Oranges', 7], cocoa: ['Cocoa', 9] };
/* folk: name, people in a full house, and what they need. use: how much 10 people get through in a minute; p: people it brings; c: coins a minute from a full house */
const FOLK = [null,
  { n: 'Settlers', one: 'Settler', full: 10, col: '#7a8f3c', need: { market: { p: 5, c: 3 }, fish: { use: .2, p: 3, c: 4 }, jumper: { use: .1, p: 2, c: 4 }, cider: { use: .12, c: 7 }, inn: { c: 5 } } },
  { n: 'Crafters', one: 'Crafter', full: 20, col: '#b4572e', need: { market: { p: 5, c: 3 }, fish: { use: .16, p: 3, c: 4 }, jumper: { use: .08, p: 2, c: 5 }, bread: { use: .13, p: 4, c: 8 }, cheese: { use: .1, p: 3, c: 8 }, school: { p: 3, c: 4 }, cider: { use: .1, c: 9 }, inn: { c: 6 }, candle: { use: .07, c: 12 } } },
  { n: 'Merchants', one: 'Merchant', full: 30, col: '#2f6f86', need: { market: { p: 6, c: 4 }, bread: { use: .12, p: 6, c: 10 }, cheese: { use: .1, p: 5, c: 10 }, school: { p: 4, c: 6 }, jam: { use: .08, p: 5, c: 16 }, lantern: { use: .035, p: 4, c: 16 }, candle: { use: .06, c: 13 }, inn: { c: 8 }, playhouse: { c: 18 } } },
  { n: 'Notables', one: 'Notable', full: 40, col: '#7d4a86', need: { market: { p: 8, c: 6 }, bread: { use: .1, p: 6, c: 12 }, school: { p: 4, c: 8 }, jam: { use: .07, p: 6, c: 20 }, playhouse: { p: 6, c: 16 }, choc: { use: .06, p: 6, c: 30 }, lantern: { use: .03, p: 4, c: 18 }, clock: { use: .018, c: 38 }, observatory: { c: 30 } } } ];
/* moving up: what a full house needs to become the next kind */
const UPG = [null, null, { c: 60, plank: 3, brick: 4 }, { c: 220, brick: 5, iron: 2, glass: 3 }, { c: 600, brick: 6, iron: 4, glass: 6 }];
const CATS = [['road', 'Roads'], ['home', 'Homes'], ['make', 'Work'], ['town', 'Town'], ['sea', 'Harbour'], ['nice', 'Pretty']];
/* buildings. at: [folk, how many] must live here first. hands: [folk, how many] work there. t: seconds for one lot */
const B = {
  road: { n: 'Dirt road', k: 'road', w: 1, d: 1, cost: { c: 2 }, s: 'Carts and folk need roads. Drag to draw one.' },
  cobble: { n: 'Cobbled road', k: 'road', w: 1, d: 1, cost: { c: 6, brick: .2 }, at: [2, 60], s: 'Carts go half as fast again, and it looks smart. Draw it over dirt roads.' },
  home: { n: 'Cottage', k: 'home', w: 3, d: 3, cost: { c: 20, plank: 2 }, s: 'Homes need a road and a market nearby. Well looked after folk pay coins.' },
  market: { n: 'Market', k: 'town', w: 5, d: 4, cost: { c: 200, plank: 8 }, up: 8, range: 24, s: 'The heart of a village. Homes must be within reach by road.' },
  inn: { n: 'Inn', k: 'town', w: 4, d: 3, cost: { c: 350, plank: 14 }, up: 12, range: 22, at: [1, 60], s: 'Songs, stories and warm soup. Folk pay for a good evening.' },
  school: { n: 'School', k: 'town', w: 5, d: 4, cost: { c: 800, plank: 12, brick: 20 }, up: 25, range: 24, at: [2, 40], s: 'Crafters’ children need somewhere to learn.' },
  playhouse: { n: 'Playhouse', k: 'town', w: 6, d: 5, cost: { c: 2600, brick: 30, glass: 12, iron: 8 }, up: 60, range: 26, at: [3, 60], s: 'Plays every night, and twice on rainy days.' },
  observatory: { n: 'Observatory', k: 'town', w: 5, d: 5, cost: { c: 9000, brick: 50, iron: 30, glass: 40 }, up: 120, range: 40, at: [4, 100], s: 'A great glass eye on the sky. The pride of the island.' },
  woodcutter: { n: 'Woodcutter', k: 'make', w: 3, d: 3, cost: { c: 60 }, hands: [1, 5], up: 3, t: 15, out: 'wood', trees: 7, s: 'Fells trees nearby and plants new ones. Put it in the forest.' },
  sawmill: { n: 'Sawmill', k: 'make', w: 4, d: 3, cost: { c: 90 }, hands: [1, 8], up: 4, t: 15, in: { wood: 1 }, out: 'plank', s: 'Turns logs into planks.' },
  fishery: { n: 'Fisher’s hut', k: 'make', w: 3, d: 4, shore: 2, cost: { c: 100, plank: 3 }, hands: [1, 12], up: 8, t: 30, out: 'fish', s: 'Stands on the shore with its feet in the sea.' },
  sheep: { n: 'Sheep farm', k: 'make', w: 4, d: 3, field: ['grass', 24, 'sheep'], cost: { c: 160, plank: 4 }, hands: [1, 10], up: 8, t: 30, out: 'wool', at: [1, 30], s: 'Woolly, wandering and well fed.' },
  knitter: { n: 'Knitting house', k: 'make', w: 3, d: 3, cost: { c: 180, plank: 4 }, hands: [1, 14], up: 10, t: 30, in: { wool: 1 }, out: 'jumper', at: [1, 30], s: 'Knits wool into jumpers.' },
  orchard: { n: 'Apple orchard', k: 'make', w: 4, d: 3, field: ['appletree', 20], cost: { c: 150, plank: 4 }, hands: [1, 10], up: 7, t: 30, out: 'apple', north: 1, at: [1, 50], s: 'Rows of apple trees. Does not grow on the cay.' },
  press: { n: 'Cider press', k: 'make', w: 4, d: 3, cost: { c: 220, plank: 5 }, hands: [1, 12], up: 12, t: 30, in: { apple: 1 }, out: 'cider', at: [1, 50], s: 'Squashes apples into cider.' },
  claypit: { n: 'Clay pit', k: 'make', w: 4, d: 4, spot: 'clay', cost: { c: 200, plank: 5 }, hands: [1, 15], up: 8, t: 15, out: 'clay', at: [1, 90], s: 'Must be dug where there is clay. The spots light up.' },
  brickworks: { n: 'Brickworks', k: 'make', w: 4, d: 3, cost: { c: 260, plank: 6 }, hands: [1, 16], up: 12, t: 15, in: { clay: 1 }, out: 'brick', at: [1, 90], s: 'Bakes clay into bricks.' },
  wheat: { n: 'Wheat farm', k: 'make', w: 4, d: 4, field: ['wheat', 32], cost: { c: 260, plank: 8 }, hands: [1, 12], up: 10, t: 30, out: 'wheat', north: 1, at: [2, 20], s: 'Golden fields. Does not grow on the cay.' },
  mill: { n: 'Windmill', k: 'make', w: 3, d: 3, cost: { c: 340, plank: 6, brick: 6 }, hands: [2, 8], up: 12, t: 15, in: { wheat: 1 }, out: 'flour', at: [2, 20], s: 'One windmill can grind for two farms.' },
  bakery: { n: 'Bakery', k: 'make', w: 3, d: 3, cost: { c: 380, brick: 10 }, hands: [2, 12], up: 16, t: 30, in: { flour: 1 }, out: 'bread', at: [2, 20], s: 'The whole street smells of it.' },
  dairy: { n: 'Dairy farm', k: 'make', w: 4, d: 4, field: ['grass', 28, 'cow'], cost: { c: 360, plank: 8, brick: 4 }, hands: [1, 14], up: 14, t: 30, out: 'milk', at: [2, 40], s: 'Contented cows with a view.' },
  creamery: { n: 'Creamery', k: 'make', w: 4, d: 3, cost: { c: 420, brick: 12 }, hands: [2, 14], up: 18, t: 30, in: { milk: 1 }, out: 'cheese', at: [2, 40], s: 'Big yellow wheels of cheese.' },
  bees: { n: 'Bee garden', k: 'make', w: 3, d: 3, field: ['flower', 14], cost: { c: 300, plank: 6 }, hands: [2, 6], up: 10, t: 40, out: 'honey', at: [2, 80], s: 'Bees, flowers and a careful keeper.' },
  chandler: { n: 'Candle maker', k: 'make', w: 3, d: 3, cost: { c: 420, brick: 10 }, hands: [2, 12], up: 18, t: 40, in: { honey: 1 }, out: 'candle', at: [2, 80], s: 'Dips candles from beeswax.' },
  burner: { n: 'Charcoal burner', k: 'make', w: 3, d: 3, cost: { c: 260, plank: 6 }, hands: [1, 10], up: 8, t: 20, in: { wood: 1 }, out: 'coal', at: [2, 110], s: 'Slowly turns logs into charcoal for the furnaces.' },
  mine: { n: 'Iron mine', k: 'make', w: 4, d: 4, spot: 'ore', cost: { c: 700, plank: 12, brick: 12 }, hands: [2, 20], up: 25, t: 20, out: 'ore', at: [2, 110], s: 'Must be dug at the foot of the mountains.' },
  foundry: { n: 'Foundry', k: 'make', w: 5, d: 4, cost: { c: 900, brick: 24 }, hands: [2, 24], up: 35, t: 30, in: { ore: 1, coal: 1 }, out: 'iron', at: [2, 110], s: 'Melts ore with charcoal to make iron.' },
  sandpit: { n: 'Sand pit', k: 'make', w: 4, d: 4, spot: 'sand', cost: { c: 320, plank: 6 }, hands: [1, 10], up: 8, t: 30, out: 'sand', at: [2, 110], s: 'Must be on a sandy spot by the beach.' },
  glassworks: { n: 'Glassworks', k: 'make', w: 4, d: 4, cost: { c: 900, brick: 20, iron: 2 }, hands: [2, 22], up: 32, t: 30, in: { sand: 1, coal: 1 }, out: 'glass', at: [2, 110], s: 'Melts sand into glass.' },
  lampmaker: { n: 'Lantern maker', k: 'make', w: 4, d: 3, cost: { c: 1300, brick: 14, glass: 6 }, hands: [2, 22], up: 40, t: 45, in: { glass: 1, candle: 1 }, out: 'lantern', at: [3, 60], s: 'A candle, some glass and a steady hand.' },
  grove: { n: 'Orange grove', k: 'make', w: 4, d: 3, field: ['orangetree', 20], cost: { c: 500, plank: 10 }, hands: [1, 14], up: 14, t: 30, out: 'orange', south: 1, at: [3, 20], s: 'Only grows on Marrow Cay, in the warm south.' },
  jamhouse: { n: 'Marmalade kitchen', k: 'make', w: 4, d: 3, cost: { c: 800, brick: 14, glass: 4 }, hands: [2, 16], up: 28, t: 30, in: { orange: 1 }, out: 'jam', at: [3, 20], s: 'Bubbling pots of orange peel.' },
  cocoa: { n: 'Cocoa farm', k: 'make', w: 4, d: 3, field: ['cocoatree', 20], cost: { c: 900, plank: 14, brick: 6 }, hands: [1, 18], up: 24, t: 40, out: 'cocoa', south: 1, at: [4, 20], s: 'Only grows on Marrow Cay, in the warm south.' },
  chocolatier: { n: 'Chocolate house', k: 'make', w: 4, d: 3, cost: { c: 1800, brick: 20, glass: 10 }, hands: [3, 20], up: 55, t: 40, in: { cocoa: 1, milk: 1 }, out: 'choc', at: [4, 20], s: 'Cocoa, milk and a secret recipe.' },
  clockmaker: { n: 'Clockmaker', k: 'make', w: 3, d: 3, cost: { c: 2400, brick: 18, glass: 8, iron: 10 }, hands: [3, 24], up: 70, t: 60, in: { iron: 1, glass: 1 }, out: 'clock', at: [4, 60], s: 'Tick, tock, and never a minute late.' },
  depot: { n: 'Storehouse', k: 'sea', w: 4, d: 3, cost: { c: 180, plank: 8 }, up: 6, store: 30, s: 'Carts bring goods here, so build one near far-off farms. Holds 30 more of everything.' },
  harbour: { n: 'Harbour', k: 'sea', w: 7, d: 7, shore: 4, cost: { c: 1200, plank: 30 }, up: 0, store: 50, s: 'Where ships come in.', hide: 1 },
  shipyard: { n: 'Shipyard', k: 'sea', w: 5, d: 6, shore: 3, cost: { c: 1500, plank: 24, brick: 14 }, hands: [2, 20], up: 30, at: [2, 60], s: 'Builds ships, so you can settle Marrow Cay and carry goods.' },
  light: { n: 'Lighthouse', k: 'sea', w: 3, d: 3, cost: { c: 1400, brick: 24, glass: 6 }, up: 15, nice: 16, at: [3, 20], s: 'Guides ships home. Traders call more often.' },
  tower: { n: 'Cannon tower', k: 'sea', w: 2, d: 2, cost: { c: 450, plank: 10, brick: 10 }, up: 6, at: [1, 90], s: 'Fires at raiders by itself. Build it close to the sea, near your harbour.' },
  tree: { n: 'Shade tree', k: 'nice', w: 1, d: 1, cost: { c: 8 }, nice: 2, s: 'Pretty things nearby make folk pay a little more.' },
  hedge: { n: 'Hedge', k: 'nice', w: 1, d: 1, cost: { c: 5 }, nice: 1, s: 'Neat and green. Hedges join up.' },
  flowers: { n: 'Flower bed', k: 'nice', w: 1, d: 1, cost: { c: 10 }, nice: 2, s: 'A splash of colour.' },
  bench: { n: 'Bench', k: 'nice', w: 1, d: 1, cost: { c: 12, plank: 1 }, nice: 2, s: 'For tired legs and good views.' },
  lamp: { n: 'Street lamp', k: 'nice', w: 1, d: 1, cost: { c: 20 }, nice: 2, at: [2, 20], s: 'Glows warmly at night.' },
  well: { n: 'Village well', k: 'nice', w: 2, d: 2, cost: { c: 80, plank: 2 }, nice: 6, s: 'Cold, clear and good for gossip.' },
  fountain: { n: 'Fountain', k: 'nice', w: 3, d: 3, cost: { c: 400, brick: 10 }, nice: 14, at: [2, 60], s: 'Splish, splash.' },
  bandstand: { n: 'Bandstand', k: 'nice', w: 3, d: 3, cost: { c: 700, plank: 10, iron: 4 }, nice: 18, at: [3, 20], s: 'Brass bands on Sundays.' },
  statue: { n: 'Founder’s statue', k: 'nice', w: 2, d: 2, cost: { c: 1200, brick: 8, iron: 6 }, nice: 20, at: [3, 100], s: 'It looks a little like you.' },
};
for (const t in B) B[t].id = t;
/* the footprint after turning: r is 0 to 3 quarter turns */
const foot = (t, r) => r & 1 ? [B[t].d, B[t].w] : [B[t].w, B[t].d];

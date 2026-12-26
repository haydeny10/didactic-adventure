/* Pirate Captain: the crew, what they love and can't stand, what happens on board, goods and goals. No drawing. */
const JOBS = { gun: ['Gunner', 'Cannons ready faster'], nav: ['Navigator', 'Sails faster'], bos: ['Bosun', 'Turns tighter'], car: ['Carpenter', 'Mends the ship at sea'], cok: ['Cook', 'Stores last longer'], fid: ['Fiddler', 'Keeps spirits up'], look: ['Lookout', 'Spots things on the chart'], swd: ['Swashbuckler', 'Stronger in a boarding'], doc: ['Doctor', 'You keep your nerve longer'], trd: ['Trader', 'Better prices in port'] };
/* what moods answer to */
const TAGS = { battle: 'a good battle', gold: 'gold', party: 'parties', new: 'new places', kind: 'mercy', fast: 'going fast', dig: 'digging', calm: 'quiet days', snack: 'proper food', music: 'music', loss: 'losing', trick: 'tricks' };
const CREW = [
  { n: 'Pip', j: 'look', love: ['new', 'snack'], hate: ['calm'], say: 'I can see my mum’s house from up here!', sk: 0, hr: 1, k: 'plain', cl: '#e0a030' },
  { n: 'Big Dot', j: 'gun', love: ['battle', 'snack'], hate: ['kind'], say: 'Is it time for the loud bit?', sk: 2, hr: 0, k: 'apron', cl: '#b8402e' },
  { n: 'Old Tarry', j: 'bos', love: ['calm', 'music'], hate: ['fast'], say: 'I’ve tied knots older than you.', sk: 0, hr: 4, k: 'hat', cl: '#3a5a78' },
  { n: 'Marguerite', j: 'nav', love: ['new', 'fast'], hate: ['loss'], say: 'North is wherever I point.', sk: 3, hr: 0, k: 'dress', cl: '#2f8a7a' },
  { n: 'Splinter', j: 'car', love: ['calm', 'dig'], hate: ['battle'], say: 'Who put that hole there?', sk: 5, hr: 1, k: 'apron', cl: '#8a6a3a' },
  { n: 'Mrs Broth', j: 'cok', love: ['party', 'kind'], hate: ['fast'], say: 'Eat your peas or walk the plank.', sk: 1, hr: 4, k: 'apron', cl: '#d86a7a' },
  { n: 'Fiddle Finn', j: 'fid', love: ['party', 'music'], hate: ['battle'], say: 'This one’s about a sad haddock.', sk: 4, hr: 5, k: 'hat', cl: '#4a9a4a' },
  { n: 'Red Sal', j: 'swd', love: ['battle', 'gold'], hate: ['calm'], say: 'Dibs on the big one.', sk: 0, hr: 5, k: 'dress', cl: '#c83a3a' },
  { n: 'Doctor Newt', j: 'doc', love: ['kind', 'calm'], hate: ['trick'], say: 'Say arrr.', sk: 3, hr: 0, k: 'plain', cl: '#f0ece0' },
  { n: 'Penny Wise', j: 'trd', love: ['gold', 'trick'], hate: ['party'], say: 'Everything has a price. That hat, for one.', sk: 1, hr: 2, k: 'dress', cl: '#7a5ab0' },
  { n: 'Tom Thunder', j: 'gun', love: ['battle', 'party'], hate: ['music'], say: 'PARDON?', sk: 5, hr: 3, k: 'plain', cl: '#40485a' },
  { n: 'Coral', j: 'nav', love: ['dig', 'new'], hate: ['gold'], say: 'The whales told me a short cut.', sk: 2, hr: 3, k: 'dress', cl: '#e87a5a' },
  { n: 'Bosun Bly', j: 'swd', love: ['kind', 'music'], hate: ['trick'], say: 'Swords first, then biscuits.', sk: 4, hr: 1, k: 'hat', cl: '#2a6ab0' },
  { n: 'Granny Gale', j: 'bos', love: ['fast', 'trick'], hate: ['calm'], say: 'I was doing this before you were hatched.', sk: 1, hr: 4, k: 'dress', cl: '#5a3a7a' },
];
const crewOf = j => S.crew.filter(c => CREW[c.i].j === j), power = c => (.55 + .15 * c.lv) * (c.m > 70 ? 1.25 : c.m > 35 ? 1 : .5), bonus = j => crewOf(j).reduce((a, c) => a + power(c), 0), berths = () => KINDS[S.ship.k].crew, onBoard = i => S.crew.some(c => c.i === i);
function mood(tag, n = 1) { for (const c of S.crew) { const q = CREW[c.i], v = q.love.includes(tag) ? 9 * n : q.hate.includes(tag) ? -8 * n : 0; if (v) c.m = Math.max(0, Math.min(100, c.m + v)); } }
const cheer = v => { for (const c of S.crew) c.m = Math.max(0, Math.min(100, c.m + v)); }, avgM = () => S.crew.length ? S.crew.reduce((a, c) => a + c.m, 0) / S.crew.length : 60;
const learn = n => { for (const c of S.crew) { c.xp += n; if (c.lv < 5 && c.xp >= c.lv * 10) { c.xp -= c.lv * 10; c.lv++; EV('level', c); } } };
/* small things that happen at sea: [who must be aboard or 0, words, choice, what it does, choice, what it does] */
const HAPS = [
  [0, 'A seagull has stolen the soup ladle and is sitting on the mast, looking pleased.', 'Chase it', () => { mood('fast'); mood('trick'); return 'You get it back. The gull gets a biscuit.'; }, 'Let it keep it', () => { mood('kind'); mood('calm'); return 'The gull now follows you everywhere. It has a ladle.'; }],
  [0, 'The crew would like a sing-song tonight.', 'Sing!', () => { mood('music'); mood('party'); S.food = Math.max(0, S.food - 6); return 'Eleven verses about a haddock. Some of them rhyme.'; }, 'Early night', () => { mood('calm'); return 'Everyone sleeps very well.'; }],
  [0, 'A rowing boat is drifting past with a very embarrassed fisherman in it.', 'Tow him home', () => { mood('kind', 1.2); S.gold += 10; return 'He pays you in haddock and ten gold.'; }, 'Sell him an oar', () => { mood('trick'); mood('gold'); S.gold += 25; return 'Twenty-five gold. It was his own oar.'; }],
  [0, 'There’s one last biscuit. Everyone is looking at it.', 'Share it out', () => { cheer(3); mood('kind'); return 'A crumb each. A perfect crumb.'; }, 'Race for it', () => { mood('fast'); mood('snack'); return 'Three laps of the deck. The ship’s cat won.'; }],
  [0, 'Someone has painted a moustache on the figurehead.', 'Leave it', () => { mood('trick', 1.2); return 'She looks distinguished.'; }, 'Scrub it off', () => { mood('calm'); return 'Good as new. Slightly startled.'; }],
  [0, 'Whales! A whole family of them, singing off the bow.', 'Follow a while', () => { mood('music'); mood('new'); return 'Even the grumpy ones went quiet.'; }, 'Full sail on', () => { mood('fast'); return 'You wave. A tail waves back.'; }],
  [0, 'The stores smell odd. It could be the cheese.', 'Eat it anyway', () => { S.food = Math.min(100, S.food + 14); mood('snack', -1); return 'It was the cheese. It was fine. Mostly.'; }, 'Throw it over', () => { S.food = Math.max(0, S.food - 5); mood('snack'); return 'Something large in the water said thank you.'; }],
  [0, 'A message in a bottle! “HELP. I am bored. Please send jokes.”', 'Send a joke', () => { mood('kind'); cheer(2); return 'What do you call a pirate with two eyes? Overqualified.'; }, 'Keep the bottle', () => { mood('gold'); S.gold += 8; return 'It’s quite a nice bottle. Eight gold.'; }],
  [0, 'Two of the crew have swapped hats and now nobody knows who’s who.', 'Have them swap back', () => { mood('calm'); return 'Order returns. It’s less fun.'; }, 'Everybody swap!', () => { mood('party'); mood('trick'); return 'You are now wearing a teapot.'; }],
  [1, 'Big Dot wants to fire a cannon for her birthday.', 'Boom!', () => { mood('battle'); mood('party'); EV('boom'); return 'It’s her fourth birthday this month.'; }, 'Cake instead', () => { mood('snack'); mood('calm'); return 'She blew the candles out from across the deck.'; }],
  [6, 'Finn has written a song about you. Do you want to hear it?', 'Go on, then', () => { mood('music', 1.3); return 'It’s mostly about your hat.'; }, 'Maybe later', () => { mood('calm'); return 'He hums it anyway.'; }],
  [5, 'Mrs Broth asks: stew tonight, or the good pudding?', 'Pudding!', () => { mood('snack', 1.4); S.food = Math.max(0, S.food - 8); return 'Seconds were had. Thirds were attempted.'; }, 'Stew', () => { S.food = Math.min(100, S.food + 5); return 'Sensible. Lumpy.'; }],
  [9, 'Penny has found a map of “definitely real gold” for 20 coins.', 'Buy it', () => { mood('trick'); if (S.gold < 20) return 'You haven’t got 20 coins. She’s disappointed in you.'; S.gold -= 20; const w = Math.random() < .5; if (w) S.gold += 70; return w ? 'It WAS real gold. Seventy pieces!' : 'It’s a drawing of a duck.'; }, 'No thanks', () => { mood('calm'); return 'She sells it to Pip.'; }],
  [0, 'The wheel squeaks. It’s driving everyone round the bend.', 'Oil it', () => { mood('calm'); cheer(2); return 'Silence. Beautiful silence.'; }, 'Tune it', () => { mood('music'); return 'It now squeaks in F sharp.'; }],
];
/* goods: name, usual price, colour */
const GOODS = { sugar: ['Sugar', 12, '#f4ece0'], cocoa: ['Cocoa', 18, '#7a4628'], silk: ['Silk', 30, '#c85a9a'], spice: ['Spice', 24, '#d8782a'], teapot: ['Teapots', 42, '#5a9ac8'] }, GKS = Object.keys(GOODS);
const price = (g, p, day = S.day) => Math.max(3, Math.round(GOODS[g][1] * (.55 + hash(GKS.indexOf(g) * 7 + p * 31, 900) * .9 + (hash(GKS.indexOf(g) + p * 5, 950 + Math.floor(day)) - .5) * .3))), sellP = (g, p) => Math.round(price(g, p) * (.9 + Math.min(.35, bonus('trd') * .16))), buyP = (g, p) => Math.ceil(price(g, p) * 1.12), held = () => GKS.reduce((a, g) => a + (S.hold[g] || 0), 0), room = () => KINDS[S.ship.k].hold + S.ship.up.hold * 6;
/* the four rivals, each with a quarter of the King's map */
const RIVALS = [
  { n: 'Captain Marmalade', ship: 'The Sticky Fingers', at: [-46, -82], k: 'brig', lv: 2, fame: 12, col: '#f08a24', tr: '#3a2a22', em: 1, say: 'You’ll never catch me. I’ve got orange sails.', lose: 'Fine! Have the map. It’s only got jam on one side.', pace: 1.2, shot: 'chain' },
  { n: 'The Gherkin Twins', ship: 'Vinegar and Brine', at: [-150, -30], k: 'brig', lv: 3, fame: 40, col: '#6aa83a', tr: '#e8e0b0', em: 2, two: 1, say: 'There’s two of us. We counted. Twice.', lose: 'He did it. No, HE did it. Here, take the map.', shot: 'round' },
  { n: 'Lady Flint', ship: 'The Cold Shoulder', at: [110, -128], k: 'galleon', lv: 4, fame: 85, col: '#2a2430', tr: '#c8323c', em: 3, say: 'I don’t shout, darling. My cannons do it for me.', lose: 'How tiresome. Take the map. And do something about that hat.', shot: 'pepper' },
  { n: 'Admiral Stiffcollar', ship: 'The Very Tidy', at: [128, 58], k: 'galleon', lv: 5, fame: 140, col: '#f4f2ea', tr: '#2a4a8a', em: 4, navy: 1, say: 'By order of absolutely everybody, stop that at once!', lose: 'This will go in my report. In very small writing.', shot: 'round' },
];
/* the captain's log: what to do next */
const GOALS = [
  ['Drop anchor at Barnacle Bay', () => S.st.dock > 0, 30], ['Fish a bottle out of the sea', () => S.st.bottle > 0, 20], ['Dig up your first treasure', () => fnd() >= 1, 50], ['Take on a sailor at a tavern', () => S.crew.length >= 3, 30], ['Beat a pirate ship', () => S.st.pir >= 1, 60], ['Visit three ports', () => S.seenP.length >= 3, 50], ['Sell some cargo', () => S.st.sold >= 1, 30],
  ['Win a boarding without losing half your nerve', () => S.st.clean >= 1, 60], ['Fit something new at a shipyard', () => S.st.fit >= 1, 40], ['Throw a party in port', () => S.st.party >= 1, 40], ['Dig up three treasures', () => fnd() >= 3, 100], ['Beat Captain Marmalade', () => S.boss.includes(0), 150], ['Command a bigger ship', () => S.ship.k !== 'sloop', 100], ['Let somebody go with a smile', () => S.st.mercy >= 1, 40],
  ['See all eight ports', () => S.seenP.length >= 8, 120], ['Beat the Gherkin Twins', () => S.boss.includes(1), 250], ['Have six in your crew', () => S.crew.length >= 6, 100], ['Dig up eight treasures', () => fnd() >= 8, 250], ['Beat Lady Flint', () => S.boss.includes(2), 400], ['Win ten ship battles', () => S.st.pir + S.st.navy >= 10, 200], ['Beat Admiral Stiffcollar', () => S.boss.includes(3), 600], ['Find the Moon King’s treasure', () => S.done, 1000], ['Dig up all sixteen chests', () => fnd() >= 16, 1000],
], fnd = () => Object.keys(S.found).length;
/* what is in the sixteen chests besides gold */
const TRINK = ['a brass telescope', 'a ruby the size of a plum', 'a stuffed parrot called Kevin', 'the world’s oldest sandwich', 'a crown (a bit small)', 'a left boot, solid gold', 'a singing teacup', 'a map of the inside of a whale', 'a silver spoon collection', 'a very small cannon', 'an emerald frog', 'a clock that runs backwards', 'a pearl necklace for a giant', 'somebody’s homework, 200 years late', 'a glass eye that winks', 'a golden rubber duck'];

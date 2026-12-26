/* Rocket Riviera: where you can go, who flies, and what they say */
const PLACES = [
  { id: 'cloud', n: 'The Cloud Tops', d: 14, km: '10 km', c: 40, col: '#f8f6ff', f: 'Big passenger jets fly about this high.' },
  { id: 'edge', n: 'The Edge of Space', d: 62, km: '100 km', c: 90, col: '#7fb8f0', f: 'Many people say space begins 100 km up. The sky is black here, even at noon.' },
  { id: 'stop', n: 'The Rest Stop', d: 120, km: '400 km', c: 170, col: '#c8d0dc', f: 'Real space stations fly about this high. They go round the Earth in an hour and a half.' },
  { id: 'moon', n: 'The Moon', d: 210, km: '384,000 km', c: 320, col: '#c9c6c0', f: 'There’s no wind on the Moon, so footprints can last for millions of years.' },
  { id: 'mars', n: 'Mars', d: 330, km: 'About 225 million km', c: 600, col: '#d8764a', f: 'Mars has a volcano nearly three times as tall as Mount Everest.' },
  { id: 'europa', n: 'Europa, by Jupiter', d: 480, km: 'About 630 million km', c: 1100, col: '#e6e0d4', f: 'Scientists think there’s a salty ocean under Europa’s ice.' },
  { id: 'titan', n: 'Titan, by Saturn', d: 650, km: 'About 1.4 billion km', c: 2000, col: '#e8b45a', f: 'Titan has rivers and lakes, but they’re liquid methane, not water.' },
  { id: 'triton', n: 'Triton, by Neptune', d: 850, km: 'About 4.4 billion km', c: 3500, col: '#d8c8d8', f: 'Triton goes round Neptune the opposite way to the planet’s spin.' },
  { id: 'comet', n: 'The Comet Café', d: 1080, km: 'Quite far', c: 6000, col: '#9ad8e8', f: 'Comets are made of ice, dust and rock. The café is made up. The cakes are lovely.' },
  { id: 'far', n: 'The Farthest Lighthouse', d: 1350, km: 'As far as it goes', c: 15000, col: '#7a6ac8', f: 'Somebody has to keep the light on.' }];
const CREW = [ { id: 'brina', n: 'Captain Brina', at: 0, d: 'A steady hand. Less wobble.', st: 3 }, { id: 'cat', n: 'Anchovy the cat', at: 1, d: 'Chases stars. They come closer.', mag: .8 }, { id: 'odo', n: 'Odo the baker', at: 2, d: 'Packs an extra bottle. 8% more fuel.', fuel: .08 }, { id: 'dog', n: 'Biscuit the dog', at: 3, d: 'Everybody tips him. 15% more coins.', pay: .15 }, { id: 'lux', n: 'Lux of Lantern Rock', at: 4, d: 'Turbo fills up faster.', turbo: 1 }, { id: 'ferro', n: 'Old Ferro', at: 6, d: 'Shrugs off bumps.', tough: 1 } ];
const UPG = { push: ['Stronger engines', '8% more push', 8, 90], fuel: ['Bigger tanks', '10% more fuel', 8, 80], light: ['Lighter build', '3.5% less weight', 8, 110], steady: ['Steering', 'Less wobble', 5, 70], mag: ['Star net', 'Stars come closer', 5, 70], crane: ['Taller crane', 'One more section', 8, 150] };
const upC = (k, l) => Math.round(UPG[k][3] * 2.05 ** l / 5) * 5;
const TALK = { hi: ['brina', 'Ahoy again! We’ve built a town on the sea. Next stop, the sky.'], hi2: ['brina', 'It’s only a small rocket so far. Every flight pays for a better one.'], hi3: ['brina', 'Press Launch, then tap when the needle’s in the green.'], back: ['brina', 'Splendid! Let’s spend those coins. Tap Build to add to the rocket.'], light: ['brina', 'It’s too heavy to leave the ground. Try a stronger engine or take something off.'], shop: ['brina', 'The workshop makes every rocket better, not just this one.'] };

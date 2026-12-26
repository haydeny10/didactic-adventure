/* Dragon Rider: things to do. Two for every island, and a last race. Each gives one to three stars for time. */
const ringAt = (x, z, h) => [x, max(gy(x, z), gy(x + 3, z), gy(x - 3, z), gy(x, z + 3), gy(x, z - 3)) + h, z], loop = (i, n, k, hs, a0 = 0, turns = 1) => { const [X, Z] = isle(i), q = ISLES[i]; return Array.from({ length: n }, (_, j) => { const a = a0 + j / n * 6.283 * turns, w = 1 + .16 * sin(j * 2.1 + i); return ringAt(X + cos(a) * q.rx * k * w, Z + sin(a) * q.rz * k * w, hs[j % hs.length]); }); }, cross = (a, b, n, hs, bend = 0) => { const [x, z] = isle(a), [X, Z] = isle(b), l = hypot(X - x, Z - z); return Array.from({ length: n }, (_, j) => { const u = (j + .6) / (n + .2), s = sin(u * PI * 2) * bend; return ringAt(mix(x, X, u) - (Z - z) / l * s, mix(z, Z, u) + (X - x) / l * s, hs[j % hs.length]); }); }, spots = (i, n, k, h, a0 = .4) => { const [X, Z] = isle(i), q = ISLES[i]; return Array.from({ length: n }, (_, j) => { let a = a0 + j / n * 6.283, r = k; for (let t = 0; t < 20; t++) { const x = X + cos(a) * q.rx * r, z = Z + sin(a) * q.rz * r; const H = hAt(x, z), st = max(...[[4, 0], [-4, 0], [0, 4], [0, -4]].map(([u, v]) => abs(hAt(x + u, z + v) - H))); if (H > .4 && st < 1.7 && !HOUSES.some(o => hypot(o.x - x, o.z - z) < 4.5)) return [x, gy(x, z) + h, z]; r *= .94; if (t % 4 === 3) a += .16; } return [X, gy(X, Z) + h, Z]; }); };
const QS = [
  ['first', 0, 'race', 'First Flight', 'Fly through the rings round Nestholm. No hurry!', () => loop(0, 10, .72, [9, 11, 8, 12])],
  ['sheep1', 0, 'sheep', 'Woolly Runaways', 'Four sheep have wandered off. Swoop low to pick one up, then drop it at the village.', () => spots(0, 4, .62, 0, .2)],
  ['cay', 1, 'race', 'Marigold Dash', 'Low and quick over the sand.', () => loop(1, 11, .95, [4, 7, 5], .5)],
  ['fruit', 1, 'eat', 'Fruit Salad', 'Show us how hungry a dragon can be: eat eight fruits.', () => 8],
  ['heron1', 2, 'beacon', 'Light the Beacons', 'Five beacons have gone out. Breathe on each one.', () => spots(2, 5, .8, 2.6)],
  ['heron2', 2, 'race', 'Heron Heights', 'Up over the peak and down again.', () => loop(2, 12, .7, [6, 13, 9, 17])],
  ['sorrel1', 3, 'parcel', 'Hot Pies', 'These pies are for Lantern Reach. Get them there while they’re warm!', () => 4],
  ['sorrel2', 3, 'cloud', 'Rain on the Washing', 'Six grumpy clouds won’t leave our washing alone. Puff them away.', () => spots(3, 6, .75, 11)],
  ['lantern1', 4, 'beacon', 'Harbour Lights', 'Six lamps for the harbour. The ships are nearly home.', () => spots(4, 6, .85, 2.6, 1)],
  ['lantern2', 4, 'race', 'The Long Way Round', 'Out over the open sea to Fernholm.', () => cross(4, 9, 12, [8, 14, 6, 11], 26)],
  ['black1', 5, 'balloon', 'Balloon Bandits', 'Five bandits in balloons have our spoons. Pop them!', () => spots(5, 5, 1.05, 15)],
  ['black2', 5, 'race', 'Feather Rock', 'Tight turns round the black rocks.', () => loop(5, 13, .82, [5, 12, 8, 15], .3)],
  ['raven1', 6, 'kite', 'The Lost Kite', 'My kite flew off somewhere on this island. You’ll feel warmer as you get close.', () => spots(6, 1, .7, 6, 2.6)],
  ['raven2', 6, 'race', 'Ravensholt Rush', 'Through the hills and past the big castle.', () => loop(6, 14, .78, [7, 14, 6, 18], 1)],
  ['dun1', 7, 'sheep', 'Dunmarrow Flock', 'Six sheep this time. They’ve gone everywhere.', () => spots(7, 6, .7, 0, .9)],
  ['dun2', 7, 'parcel', 'A Letter for the Queen', 'Take it to the castle on Highmere. It’s a long flight, so glide when you can.', () => 8],
  ['high1', 8, 'cloud', 'The Queen’s Picnic', 'Eight clouds have come without an invitation.', () => spots(8, 8, .8, 13)],
  ['high2', 8, 'race', 'Royal Gallop', 'The hardest course in the kingdom, they say.', () => loop(8, 16, .8, [5, 13, 7, 18, 10], 0, 1)],
  ['fern1', 9, 'kite', 'Granny’s Hat', 'The wind took Granny’s best hat. It’s stuck high up somewhere on Fernholm.', () => spots(9, 1, .75, 7, 4.2)],
  ['fern2', 9, 'beacon', 'Pine Lanterns', 'Eight lanterns among the pines, please.', () => spots(9, 8, .75, 3.4)],
  ['amber1', 10, 'eat', 'The Big Lunch', 'I bet you can’t eat twelve.', () => 12],
  ['amber2', 10, 'race', 'Skerry Sprint', 'All the way from here to Sorrel Point.', () => cross(10, 3, 13, [6, 12, 9, 15], 18)],
  ['gull1', 11, 'balloon', 'The Balloon Fleet', 'Eight of them! Somebody has to stop this.', () => spots(11, 8, 1.35, 16)],
  ['gull2', 11, 'race', 'Grimble’s Challenge', 'Old Grimble, the grey dragon, has never lost a race. Beat him home!', () => [...cross(11, 5, 4, [9, 13]), ...cross(5, 1, 5, [8, 12], 10), ...cross(1, 0, 6, [9, 14, 11], 12)]],
].map(([id, isle_, k, n, say, f], i) => ({ id, i: isle_, k, n, say, f, no: i }));
/* no ring asks for a climb that is too steep */ const ease = P => { const Q = P.map(p => [...p]); for (let k = 0; k < 8; k++) for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], m = hypot(a[0] - b[0], a[2] - b[2]) * .32; if (a[1] < b[1] - m) a[1] = b[1] - m; if (b[1] < a[1] - m * 1.6) b[1] = a[1] - m * 1.6; } return Q; }; const QICON = { race: 'Rings', sheep: 'Sheep', eat: 'Fruit', beacon: 'Beacons', parcel: 'Delivery', cloud: 'Clouds', balloon: 'Balloons', kite: 'Search' };
/* times for three stars and two, from how far there is to fly */
const parOf = (q, P) => { const v = VILL[q.i]; let l = 0; if (Array.isArray(P)) { let a = [v.x, v.y + 8, v.z]; for (const p of P) { l += hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); a = p; if (q.k === 'sheep') { l += hypot(p[0] - v.x, p[2] - v.z) * 1; a = [v.x, v.y + 5, v.z]; } } } if (q.k === 'parcel') l = hypot(VILL[P].x - v.x, VILL[P].z - v.z) + 20; const t = { race: l / 11.5 + P.length * .6 + 5, sheep: l / 11 + P.length * 6, beacon: l / 11 + P.length * 3.4, cloud: l / 10 + P.length * 4, balloon: l / 10 + P.length * 5, parcel: l / 15 + 6, kite: 55, eat: P * 6.5 }[q.k]; return [Math.round(t), Math.round(t * 1.6)]; };

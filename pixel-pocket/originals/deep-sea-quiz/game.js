/* Deep Sea Quiz - an original Pixel Pocket trivia game. Steer the little submarine into the bubble with the right answer. */
{ const { R, oe, el, tri, line, K } = EDU; let sub, bub = [], T = 0, tgt = null, fish = []; const DEEP = [['#4ad0f0', '#1c88c8'], ['#38b8d8', '#1a6aa8'], ['#2a88c0', '#123e80'], ['#1c4a90', '#0a1c4c'], ['#0c1c48', '#040818']];
const boat = () => EDU.art('dsub', 58, 44, c => { line(c, 30, 12, 30, 4, K, 5); line(c, 30, 5, 38, 5, K, 5); line(c, 30, 12, 30, 5, '#ffd23f', 3); line(c, 30, 5, 37, 5, '#ffd23f', 3); oe(c, 29, 26, 22, 13, '#ffc22b'); el(c, 27, 20, 14, 4, '#ffe88a'); R(c, 22, 10, 16, 6, K); R(c, 23, 11, 14, 5, '#ff7a5a'); oe(c, 36, 26, 8, 8, '#bff0ff'); c.drawImage(EDU.animal('penguin'), 26, 16, 20, 20); [14, 22].forEach(x => oe(c, x, 28, 2, 2, '#bff0ff')); R(c, 3, 20, 5, 13, K); R(c, 4, 21, 3, 11, '#ff7a5a'); });
const reset = () => { const n = TV.q.opts.length; bub = TV.q.opts.map((_, i) => ({ x: n === 3 ? [58, 182, 120][i] : [58, 182, 58, 182][i], y: n === 3 ? [130, 130, 204][i] : [126, 126, 204, 204][i], s: i * 1.7 })); tgt = null; };
const pos = i => { const b = bub[i]; return [b.x + Math.sin(T * .8 + b.s) * 5, b.y + Math.sin(T * 1.3 + b.s) * 5]; };
const pick = i => { if (EDU.busy() || EDU.tried.has(i)) return; tgt = null; const [x, y] = pos(i), r = TV.hit(i, x, y); if (r) { PP.burst(x, y, 24, ['#d8fbff', '#fff', '#8ae0ff'], 90, .7); PP.sfx('pop'); } if (r < 0) sub.v = 60; };
TV.start({ id: 'deep-sea-quiz', title: ['DEEP SEA', 'QUIZ'], tint: ['#8af0ff', '#ffd23f'], how: 'TAP A BUBBLE TO SAIL THE SUB THERE', noSky: 1, pick,
  worlds: [['SUNNY SHALLOWS', 'REEF LIFE', `WHAT DOES A CLOWNFISH HIDE IN?|A SEA ANEMONE|A CORAL CAVE|A CLAM|SEAWEED
  HOW MANY ARMS DOES AN OCTOPUS HAVE?|8|6|10|5
  WHAT IS A CORAL REEF BUILT BY?|TINY ANIMALS|PLANTS|FISH|SAND
  WHERE IS THE GREAT BARRIER REEF?|AUSTRALIA|JAPAN|BRAZIL|ITALY
  WHAT DO CRABS HAVE ON THEIR FRONT LEGS?|CLAWS|FINS|FEATHERS|WINGS
  WHICH SEA ANIMAL CAN MAKE A PEARL?|OYSTER|CRAB|SHARK|SEAL
  HOW DO FISH BREATHE?|WITH GILLS|WITH LUNGS|WITH SCALES|WITH FINS
  WHAT DO SEAHORSES HOLD ON WITH?|THEIR TAILS|THEIR FINS|THEIR EARS|THEIR TEETH
  WHAT DOES A PUFFERFISH DO WHEN SCARED?|PUFFS UP|SINGS|GLOWS|FLIES
  MOST STARFISH HAVE HOW MANY ARMS?|5|3|8|2`], ['BLUE BAY', 'BIG SWIMMERS', `WHAT IS THE BIGGEST ANIMAL EVER KNOWN?|BLUE WHALE|ELEPHANT|WHITE SHARK|T-REX
  WHAT IS THE BIGGEST FISH?|WHALE SHARK|WHITE SHARK|TUNA|SWORDFISH
  WHAT IS A GROUP OF WHALES CALLED?|A POD|A HERD|A PRIDE|A FLOCK
  WHY DO WHALES COME TO THE SURFACE?|TO BREATHE AIR|TO DRINK|TO SLEEP ONLY|TO GET WARM
  AN ORCA IS A KIND OF WHAT?|DOLPHIN|SHARK|SEAL|FISH
  WHAT DOES A BLUE WHALE MOSTLY EAT?|TINY KRILL|SEALS|SEAWEED|BIG FISH
  WHICH WHALE HAS A LONG, SPIRAL TUSK?|NARWHAL|HUMPBACK|ORCA|BELUGA
  WHERE DO SEA TURTLES LAY EGGS?|ON BEACHES|IN CORAL|IN TREES|ON THE SEA BED
  HOW DO DOLPHINS FIND FISH IN THE DARK?|WITH SOUND|WITH TORCHES|BY SMELL|BY TASTE
  WHAT IS A BABY WHALE CALLED?|A CALF|A PUP|A CUB|A CHICK`], ['WRECK REEF', 'SHIPS AND SEAS', `WHICH OCEAN IS THE BIGGEST?|PACIFIC|ATLANTIC|INDIAN|ARCTIC
  WHAT MAKES THE SEA TASTE THE WAY IT DOES?|SALT|SUGAR|SAND|LEMON
  WHAT PULLS THE TIDES IN AND OUT?|THE MOON|THE WIND|WHALES|BOATS
  WHAT IS THE FRONT OF A SHIP CALLED?|THE BOW|THE STERN|THE MAST|THE DECK
  WHAT KEEPS A SHIP FROM DRIFTING AWAY?|AN ANCHOR|A SAIL|A FLAG|A BELL
  WHAT WARNS SHIPS ABOUT ROCKS AT NIGHT?|A LIGHTHOUSE|A CASTLE|A WINDMILL|A BRIDGE
  WHAT CAN CAUSE A TSUNAMI?|AN EARTHQUAKE|A RAINBOW|A SNOWSTORM|A LOUD NOISE
  WHICH OCEAN IS AROUND THE NORTH POLE?|ARCTIC|INDIAN|PACIFIC|SOUTHERN
  ABOUT HOW MUCH OF EARTH IS COVERED BY SEA?|71 PERCENT|20 PERCENT|50 PERCENT|95 PERCENT
  WHICH SHIP SANK IN 1912 AFTER HITTING ICE?|TITANIC|ENDEAVOUR|SANTA MARIA|BEAGLE`], ['TWILIGHT ZONE', 'SEA SURVIVORS', `WHAT DOES A SQUID SQUIRT TO ESCAPE?|INK|MILK|JELLY|SAND
  WHAT KEEPS SEALS WARM?|BLUBBER|FEATHERS|WOOL|SHELLS
  WHAT DO WE CALL ANIMALS THAT MAKE LIGHT?|BIOLUMINESCENT|NOCTURNAL|EXTINCT|TROPICAL
  WHAT DOES A HERMIT CRAB LIVE IN?|AN EMPTY SHELL|A NEST|A WEB|A LEAF
  HOW DOES A CUTTLEFISH HIDE?|CHANGES COLOUR|CLIMBS TREES|GROWS HAIR|DIGS WITH TEETH
  WHAT COVERS A SHARK'S SKIN?|TINY TOOTH SHAPES|FUR|FEATHERS|WOOL
  HOW DO SEA OTTERS CRACK SHELLS?|WITH ROCKS|WITH TUSKS|WITH HORNS|WITH ICE
  WHAT DO SEA OTTERS SOMETIMES DO AS THEY REST?|HOLD PAWS|DIG HOLES|HANG UPSIDE DOWN|SING
  SEAWEED IS A TYPE OF WHAT?|ALGAE|MOSS|GRASS|CORAL
  WHICH SEA CREATURE CAN GROW BACK LOST ARMS?|STARFISH|SHARK|SEAL|TURTLE`], ['MIDNIGHT TRENCH', 'THE DEEP DARK', `WHAT IS THE DEEPEST PART OF THE OCEAN?|MARIANA TRENCH|GREAT BARRIER REEF|ENGLISH CHANNEL|RED SEA
  WHY IS THE DEEP SEA DARK?|SUNLIGHT CAN'T REACH|THE WATER IS INK|IT IS ALWAYS NIGHT|FISH BLOCK IT
  WHICH FISH DANGLES A GLOWING LURE?|ANGLERFISH|GOLDFISH|SALMON|CLOWNFISH
  WHAT IS THE DEEP SEA LIKE?|COLD AND DARK|HOT AND SUNNY|WINDY|FULL OF TREES
  WHAT WARMS THE WATER AT DEEP SEA VENTS?|HEAT INSIDE EARTH|THE SUN|WHALES|SUBMARINES
  WHAT PRESSES HARDER THE DEEPER YOU GO?|WATER PRESSURE|SUNLIGHT|SOUND|THE WIND
  WHAT DO SUBS USE TO 'SEE' WITH SOUND?|SONAR|RADIO|A TELESCOPE|A COMPASS
  WHAT FALLS SLOWLY TO THE DEEP AS FOOD?|MARINE SNOW|RAIN|HAIL|PEARLS
  THE BIGGEST SQUID ARE GIANT AND WHAT?|COLOSSAL|TITANIC|SUPER|MEGA
  A PERSON WHO STUDIES THE SEA IS AN...|OCEANOGRAPHER|ASTRONOMER|ARCHAEOLOGIST|ACROBAT`]].map((w, i) => ({ n: w[0], sub: w[1], d: w[2], scene: { sky: DEEP[i], gnd: i < 3 ? '#e0c480' : '#2c3a68', deco: ['coral', 'rock'], stars: i > 3 } })),
  begin() { sub = { x: 120, y: 268, f: 1, v: 0 }; fish = [...Array(8)].map((_, i) => ({ x: i * 40, y: 90 + (i * 53) % 190, v: (i % 2 ? 1 : -1) * (10 + i * 3), c: ['#ff9a5a', '#ffd23f', '#ff7ab0', '#8af08a'][i % 4] })); }, asked: reset,
  update(dt, w) { T += dt; fish.forEach(f => { f.x += f.v * dt; if (f.x > 260) f.x = -20; if (f.x < -20) f.x = 260; }); let gx = 120, gy = 274; if (tgt !== null) { [gx, gy] = pos(tgt); } const dx = gx - sub.x, dy = gy - sub.y, d = Math.hypot(dx, dy), s = Math.min(d, 190 * dt); if (d > 1) { sub.x += dx / d * s; sub.y += dy / d * s; if (Math.abs(dx) > 4) sub.f = dx > 0 ? 1 : -1; } if (tgt !== null && d < 22) pick(tgt); if (Math.random() < dt * 5) PP.parts.push({ x: sub.x - 24 * sub.f, y: sub.y, vx: 0, vy: -20, t: .8, l: .8, c: '#ffffff90', s: 2 }); },
  hero(x, y, t) { EDU.put(boat(), x, y - 14 + Math.sin(t * 2) * 5, 1.8); },
  render() { const g = EDU.g(), w = EDU.lv.w, q = TV.q, B = EDU.busy(), c = DEEP[w]; g.drawImage(EDU.scene(TV.cfg.worlds[w].scene), 0, 30, 240, 320); PP.rect(0, 0, 240, 40, c[0]); if (w < 3) for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); const x = 30 + i * 60 + Math.sin(T * .5 + i) * 12; g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x - 30, 320); g.lineTo(x - 80, 320); g.fill(); } fish.forEach(f => { const s = f.v > 0 ? 1 : -1; el(g, f.x, f.y, 6, 3, w > 3 ? '#3a4a78' : f.c); tri(g, [[f.x - 5 * s, f.y], [f.x - 11 * s, f.y - 4], [f.x - 11 * s, f.y + 4]], w > 3 ? '#3a4a78' : f.c); PP.rect(f.x + 3 * s, f.y - 1, 1, 1, w > 3 ? '#ffe66a' : K); });
    if (w > 2) { g.save(); g.globalAlpha = .16; g.fillStyle = '#fff8b0'; g.beginPath(); g.moveTo(sub.x + 20 * sub.f, sub.y); g.lineTo(sub.x + 160 * sub.f, sub.y - 60); g.lineTo(sub.x + 160 * sub.f, sub.y + 50); g.fill(); g.restore(); }
    bub.forEach((b, i) => { const [x, y] = pos(i), bad = EDU.tried.has(i), ok = q.got && i === q.v; if (bad) { g.globalAlpha = .4; } oe(g, x, y, 47, 31, ok ? '#a8ffb0' : '#c8f4ff', ok ? '#1f8a42' : '#2a6ab0'); el(g, x - 20, y - 18, 10, 4, '#ffffff'); TV.text(q.opts[i], x, y - 22, 80, 44, { max: 2 }); g.globalAlpha = 1; if (!B && !bad && (PP.tapped(x - 50, y - 34, 100, 68) || PP.hit('Digit' + (i + 1)))) { tgt = i; PP.sfx('click'); } });
    EDU.put(boat(), sub.x, sub.y, 1, { flip: sub.f < 0 }); TV.head(q.Q, 50, '#e8fbff'); } }); }

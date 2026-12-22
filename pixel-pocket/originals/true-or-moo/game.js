/* True or Moo - an original Pixel Pocket trivia game. Swipe right if it is true, left if it is a load of moo. */
{ const sc = TV.scene, { R, oe, el, K } = EDU; let q = {}, dx = 0, drag = null, off = 0, T = 0, mood = 0;
const cow = () => TV.buddy('cow', '#e8506a');
const pick = v => { const r = v === q.v; if (EDU.busy() || q.got) return; if (r) { q.got = 1; off = v ? 1 : -1; mood = 1; EDU.ok(120, 150, q.id, { wait: 2.6, t: v ? 'TRUE!' : 'MOO! NOT TRUE' }); if (!v) { PP.tone({ f: 170, e: 120, d: .5, v: .22 }); } } else { mood = -1; EDU.no(120, 150, q.id, (q.v ? 'TRUE - ' : 'NOT TRUE - ') + q.Q); dx = 0; } };
TV.start({ id: 'true-or-moo', title: ['TRUE', 'OR MOO'], tint: ['#ffffff', '#ff9ab4'], how: 'SWIPE RIGHT FOR TRUE, LEFT FOR MOO', wide: 'in',
  worlds: [{ n: 'BARNYARD', sub: 'FARM ANIMALS', scene: sc('park'), d: `A HEN CAN LAY EGGS WITHOUT A ROOSTER|T|THE EGGS JUST WON'T HATCH.
  ALL COWS HAVE HORNS|F|SOME BREEDS NEVER GROW HORNS.
  PIGS ROLL IN MUD TO COOL DOWN|T|PIGS CAN HARDLY SWEAT, SO MUD HELPS.
  A MALE DUCK IS CALLED A DRAKE|T|FEMALES ARE JUST CALLED DUCKS OR HENS.
  SHEEP LAY EGGS|F|SHEEP ARE MAMMALS. THEY HAVE LAMBS.
  GOATS ARE GOOD CLIMBERS|T|SOME EVEN CLIMB INTO TREES FOR FRUIT.
  HORSES CAN ONLY SLEEP LYING DOWN|F|HORSES CAN DOZE STANDING UP.
  A BABY GOAT IS CALLED A KID|T|AND A GROUP OF GOATS IS A HERD.
  CHOCOLATE MILK COMES FROM BROWN COWS|F|IT IS PLAIN MILK WITH COCOA ADDED.
  TURKEYS ARE BIRDS|T|WILD ONES CAN EVEN FLY A SHORT WAY.` }, { n: 'WILD PLAINS', sub: 'WILD ANIMALS', scene: sc('desert'), d: `NO TWO ZEBRAS HAVE THE SAME STRIPES|T|STRIPES ARE LIKE FINGERPRINTS.
  CAMELS STORE WATER IN THEIR HUMPS|F|THE HUMPS STORE FAT.
  A GIRAFFE HAS 7 NECK BONES, LIKE YOU|T|EACH ONE IS JUST VERY LONG.
  OSTRICHES BURY THEIR HEADS IN SAND|F|THEY LOWER THEIR HEADS TO TEND EGGS.
  LIONS LIVE IN GROUPS CALLED PRIDES|T|MOST OTHER CATS LIVE ALONE.
  ELEPHANTS ARE THE BIGGEST LAND ANIMALS|T|THE AFRICAN BUSH ELEPHANT IS THE BIGGEST.
  CHEETAHS ROAR LIKE LIONS|F|CHEETAHS PURR AND CHIRP INSTEAD.
  A GROUP OF WOLVES IS CALLED A PACK|T|A PACK IS USUALLY A FAMILY.
  POLAR BEARS EAT PENGUINS IN THE WILD|F|THEY LIVE AT OPPOSITE ENDS OF EARTH.
  A RHINO'S HORN IS MADE OF BONE|F|IT IS KERATIN, LIKE YOUR NAILS.` }, { n: 'DUCK POND', sub: 'WET AND SLIMY', scene: sc('jungle', { water: 1 }), d: `A FROG STARTS LIFE AS A TADPOLE|T|TADPOLES BREATHE THROUGH GILLS.
  DOLPHINS ARE FISH|F|DOLPHINS ARE MAMMALS AND BREATHE AIR.
  AN OCTOPUS HAS THREE HEARTS|T|AND ITS BLOOD IS BLUE.
  SHARKS HAVE LOTS OF BONES|F|SHARK SKELETONS ARE CARTILAGE.
  STARFISH ARE FISH|F|THEY ARE RELATED TO SEA URCHINS.
  MALE SEAHORSES CARRY THE EGGS|T|THEY KEEP THEM IN A POUCH.
  SNAILS HAVE A SHELL FROM WHEN THEY HATCH|T|THE SHELL GROWS WITH THEM.
  CROCODILES ARE MAMMALS|F|CROCODILES ARE REPTILES.
  JELLYFISH HAVE NO BRAIN|T|THEY HAVE A SIMPLE NET OF NERVES.
  ALL TURTLES CAN LEAVE THEIR SHELLS|F|THE SHELL IS PART OF THE SKELETON.` }, { n: 'MOONLIT MEADOW', sub: 'NIGHT AND SKY', scene: sc('night'), d: `BATS ARE BLIND|F|BATS CAN SEE, AND HEAR EVEN BETTER.
  AN OWL CAN'T ROLL ITS EYES|T|OWLS TURN THEIR WHOLE HEAD INSTEAD.
  ALL BIRDS CAN FLY|F|EMUS, PENGUINS AND KIWIS CAN'T.
  BATS ARE MAMMALS|T|THEY FEED THEIR PUPS MILK.
  A MOTH IS A KIND OF BIRD|F|MOTHS ARE INSECTS.
  FIREFLIES ARE REALLY BEETLES|T|THEY MAKE LIGHT IN THEIR TAILS.
  HUMMINGBIRDS CAN FLY BACKWARDS|T|THEIR WINGS CAN MOVE IN A FIGURE 8.
  PENGUINS HAVE FEATHERS|T|THEY ARE SMALL, THICK AND WATERPROOF.
  WOLVES HOWL BECAUSE OF THE MOON|F|THEY HOWL TO TALK TO EACH OTHER.
  AN EAGLE'S NEST IS CALLED AN EYRIE|T|EYRIES ARE BUILT UP HIGH.` }, { n: 'TALL TALE HILL', sub: 'FAMOUS MYTHS', scene: sc('dusk'), d: `GOLDFISH FORGET THINGS IN 3 SECONDS|F|THEY CAN REMEMBER FOR MONTHS.
  BULLS GET ANGRY AT THE COLOUR RED|F|THEY REACT TO THE CAPE MOVING.
  LIGHTNING CAN STRIKE A PLACE TWICE|T|TALL TOWERS GET HIT MANY TIMES.
  TOMATOES ARE A KIND OF FRUIT|T|THEY GROW FROM A FLOWER AND HOLD SEEDS.
  YOUR HAIR GROWS BACK THICKER IF YOU CUT IT|F|IT JUST FEELS BLUNT AT THE TIPS.
  SOME BANANAS HAVE SEEDS|T|WILD BANANAS HAVE BIG, HARD SEEDS.
  TOADS GIVE YOU WARTS|F|WARTS COME FROM A VIRUS.
  HONEY CAN LAST FOR YEARS|T|IT HAS VERY LITTLE WATER IN IT.
  THE SUN GOES ROUND THE EARTH|F|EARTH GOES ROUND THE SUN.
  A CHAMELEON CAN CHANGE COLOUR|T|MOSTLY TO SHOW MOOD AND CONTROL HEAT.` }],
  make(lv) { const [id, s] = TV.next(lv), p = s.split('|'); q = { id, Q: p[0], v: p[1] === 'T', why: p[2] }; TV.q = q; dx = 0; off = 0; drag = null; mood = 0; }, auto() { pick(q.v); },
  update(dt) { T += dt; if (off) dx += off * dt * 500; else if (!drag) dx *= Math.max(0, 1 - dt * 10); },
  hero(x, y, t) { EDU.put(cow(), x, y - 4, 1.2, { rot: Math.sin(t * 2) * .06 }); },
  render() { const g = EDU.g(), B = EDU.busy(), P = PP.ptr; if (!B) { if (P.hit && P.y > 30 && P.y < 262) drag = P.x; if (drag !== null) { if (P.down) dx = P.x - drag; else { if (Math.abs(dx) > 44) pick(dx > 0); drag = null; } } if (PP.hit('ArrowRight')) pick(true); if (PP.hit('ArrowLeft')) pick(false); }
    PP.rect(0, 226, 240, 94, '#1a1a2a50'); EDU.put(cow(), 120, 238 + Math.sin(T * 3) * 1.5, 1.35, { rot: mood < 0 ? Math.sin(T * 20) * .05 : dx * .0012 });
    if (off && q.got) { EDU.panel(14, 74, 212, 74, q.v ? '#d8ffd0' : '#ffe0e8'); PP.text(q.v ? 'TRUE!' : 'A LOAD OF MOO!', 120, 82, { a: 'c', s: 2, c: q.v ? '#1f8a42' : '#d0305a' }); TV.text(q.why, 120, 104, 196, 38, { max: 1.5 }); }
    g.save(); g.translate(120 + dx, 116 + Math.abs(dx) * .06); g.rotate(dx * .0016); PP.box(-91, -62, 186, 130, '#00000050', '#00000050'); PP.box(-94, -66, 188, 130, dx > 24 ? '#d8ffd0' : dx < -24 ? '#ffd8e2' : '#fff8e4', K, '#ffffff'); PP.rect(-88, -60, 176, 14, '#ffc22b'); PP.text('TRUE OR MOO?', 0, -57, { a: 'c', c: K }); TV.text(q.Q, 0, -42, 168, 98, { max: 2 }); g.restore();
    if (EDU.btn('← MOO', 10, 276, 104, 36, { s: 2, fill: '#ff9ab4', disabled: B, off: '#ff9ab4' })) pick(false); if (EDU.btn('TRUE →', 126, 276, 104, 36, { s: 2, fill: '#8af08a', disabled: B, off: '#8af08a' })) pick(true); } }); }

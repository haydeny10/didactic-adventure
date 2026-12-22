/* Spin Quiz Carnival - an original Pixel Pocket trivia game. Spin the wheel to choose a topic. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene, CT = ['ANIMALS', 'SPACE', 'STORIES', 'SPORT', 'WORDS'], CC = ['#7ad86a', '#8a7af0', '#ff8ac0', '#ffb03c', '#4ac0e8'], PZ = ['bear', 'bunny', 'panda', 'unicorn', 'frog', 'penguin', 'octopus', 'koala', 'pig', 'tiger']; let q = {}, T = 0, ang = 0, st = 'spin', sp = null, prizes = [], bulb = 0;
const icon = (i, x, y, z = 1) => { const g = EDU.g(); if (i === 0) EDU.put(EDU.animal('cat'), x, y, .42 * z); if (i === 1) { oe(g, x, y, 6 * z, 6 * z, '#ffd88a'); el(g, x, y, 10 * z, 2 * z, '#fff'); } if (i === 2) { PP.box(x - 8 * z, y - 6 * z, 16 * z, 12 * z, '#fff', K); PP.rect(x, y - 6 * z, 1, 12 * z, K); PP.rect(x - 6 * z, y - 2 * z, 4 * z, 1, K); PP.rect(x + 2 * z, y - 2 * z, 4 * z, 1, K); } if (i === 3) { oe(g, x, y, 7 * z, 7 * z, '#fff'); el(g, x, y, 2.5 * z, 2.5 * z, K); [[-6, -3], [6, -3], [0, 6]].forEach(p => PP.rect(x + p[0] * z - 1, y + p[1] * z - 1, 2, 2, K)); } if (i === 4) PP.text('ABC', x, y - 5 * z, { a: 'c', s: 1.25 * z, c: '#fff', sh: K }); };
const spin = () => { if (sp || st !== 'spin') return; const seg = 6.283 / 5, tgt = -1.5708 - (q.cat + .5) * seg + (Math.random() - .5) * seg * .6; let a = tgt; while (a < ang + 12.5) a += 6.283; sp = { a0: ang, a1: a, t: 0, n: 0 }; PP.sfx('jump'); };
const pick = i => { const r = TV.hit(i, i % 2 ? 178 : 62, 240 + (i >> 1) * 40, { wait: 1.4, t: 'WINNER!' }); if (r > 0) prizes.push(PZ[(prizes.length + EDU.lv.w * 3) % PZ.length]); };
TV.start({ id: 'spin-quiz-carnival', title: ['SPIN QUIZ', 'CARNIVAL'], tint: ['#ffe66a', '#ff8ac0'], how: 'SPIN THE WHEEL, THEN ANSWER THE QUESTION', pick, sayY: 21, begin() { prizes = []; },
  worlds: [['TICKET GATE', 'EASY MIX', 'dusk', `WHAT SOUND DOES A LION MAKE?|ROAR|TWEET|MOO|HISS
  WHAT DOES A PANDA LIKE TO EAT?|BAMBOO|FISH|CHEESE|PIZZA
  WHAT DO WE SEE IN THE SKY ON A CLEAR NIGHT?|STARS|CORAL|WORMS|SNAILS
  WHAT DO ASTRONAUTS TRAVEL IN?|SPACECRAFT|SUBMARINES|TRAINS|CANOES
  WHO WORE A RED HOOD AND MET A WOLF?|RED RIDING HOOD|GOLDILOCKS|CINDERELLA|RAPUNZEL
  HOW MANY LITTLE PIGS BUILT HOUSES?|3|2|5|7
  WHAT DO YOU KICK IN SOCCER?|A BALL|A PUCK|A BAT|A HOOP
  WHAT DO SWIMMERS WEAR ON THEIR EYES?|GOGGLES|SKATES|GLOVES|CAPES
  WHICH WORD RHYMES WITH CAT?|HAT|DOG|CUP|SUN
  WHICH LETTER COMES AFTER D?|E|C|F|B`], ['HALL OF MIRRORS', 'FUN MIX', 'night', `WHAT IS THE TALLEST ANIMAL?|GIRAFFE|ELEPHANT|HORSE|BEAR
  WHICH ANIMAL CARRIES ITS BABY IN A POUCH?|KANGAROO|TIGER|ZEBRA|OTTER
  WHICH PLANET IS KNOWN AS THE RED PLANET?|MARS|VENUS|NEPTUNE|SATURN
  WHICH PLANET HAS THE BRIGHTEST RINGS?|SATURN|EARTH|MARS|MERCURY
  WHO CLIMBED A BEANSTALK?|JACK|ALADDIN|PINOCCHIO|HANSEL
  WHAT DID CINDERELLA LOSE AT THE BALL?|A SHOE|A RING|A HAT|A GLOVE
  HOW MANY PLAYERS ARE ON A SOCCER TEAM ON THE FIELD?|11|7|9|15
  WHAT DO YOU HIT WITH A RACQUET IN BADMINTON?|SHUTTLECOCK|PUCK|MARBLE|FRISBEE
  WHAT IS THE OPPOSITE OF ANCIENT?|MODERN|OLD|DUSTY|LARGE
  WHICH WORD IS A NOUN?|TABLE|RUN|HAPPY|SLOWLY`], ['BIG TOP', 'TRICKY MIX', 'city', `WHICH BIRD IS THE LARGEST?|OSTRICH|EAGLE|EMU|SWAN
  HOW MANY HUMPS DOES A DROMEDARY CAMEL HAVE?|1|2|3|0
  WHO WAS THE FIRST PERSON TO WALK ON THE MOON?|NEIL ARMSTRONG|YURI GAGARIN|JAMES COOK|BUZZ ALDRIN
  WHAT DO WE CALL A ROCK FROM SPACE THAT LANDS ON EARTH?|METEORITE|COMET|SATELLITE|PLANET
  WHAT GREW LONGER WHEN PINOCCHIO LIED?|HIS NOSE|HIS EARS|HIS FEET|HIS HAIR
  WHAT KIND OF BIRD DID THE UGLY DUCKLING BECOME?|SWAN|EAGLE|GOOSE|HERON
  IN WHICH SPORT DO YOU SCORE A TRY?|RUGBY|TENNIS|GOLF|CRICKET
  HOW MANY RINGS ARE ON THE OLYMPIC FLAG?|5|4|6|3
  WHAT IS THE PLURAL OF MOUSE?|MICE|MOUSES|MEESE|MOUSE
  WHICH WORD MEANS VERY SMALL?|TINY|HUGE|BRAVE|LOUD`], ['GHOST TRAIN', 'BRAINY MIX', 'cave', `WHAT DO WE CALL AN ANIMAL WITH A BACKBONE?|VERTEBRATE|INSECT|MOLLUSC|FUNGUS
  WHICH MAMMAL LAYS EGGS?|PLATYPUS|BAT|WHALE|KOALA
  WHAT IS OUR GALAXY CALLED?|THE MILKY WAY|ANDROMEDA|ORION|THE BIG DIPPER
  WHO WAS THE FIRST PERSON IN SPACE?|YURI GAGARIN|NEIL ARMSTRONG|SALLY RIDE|AMELIA EARHART
  WHO WROTE ROMEO AND JULIET?|SHAKESPEARE|DICKENS|AESOP|HOMER
  WHO TOLD THE FABLE OF THE TORTOISE AND THE HARE?|AESOP|SHAKESPEARE|GRIMM|DICKENS
  WHAT IS A SCORE OF ZERO CALLED IN TENNIS?|LOVE|DUCK|NIL|BLANK
  HOW LONG IS A MARATHON?|42 KM|10 KM|21 KM|100 KM
  WHAT IS A WORD WITH THE SAME MEANING CALLED?|SYNONYM|ANTONYM|PRONOUN|RHYME
  WHICH WORD IS AN ADJECTIVE?|FURRY|JUMP|QUICKLY|WINDOW`], ['GRAND FINALE', 'EXPERT MIX', 'space', `WHAT IS THE FASTEST LAND ANIMAL?|CHEETAH|LION|HORSE|OSTRICH
  WHAT IS A GROUP OF CROWS CALLED?|A MURDER|A SCHOOL|A PRIDE|A HERD
  WHICH PLANET SPINS ON ITS SIDE?|URANUS|EARTH|MARS|SATURN
  WHAT IS THE HOTTEST PLANET?|VENUS|MERCURY|MARS|JUPITER
  WHO WROTE ALICE'S ADVENTURES IN WONDERLAND?|LEWIS CARROLL|JULES VERNE|MARK TWAIN|AESOP
  WHO WROTE AROUND THE WORLD IN 80 DAYS?|JULES VERNE|LEWIS CARROLL|SHAKESPEARE|GRIMM
  IN GOLF, WHAT IS ONE UNDER PAR CALLED?|BIRDIE|EAGLE|BOGEY|ACE
  WHERE WERE THE FIRST MODERN OLYMPICS HELD?|ATHENS|PARIS|LONDON|ROME
  A WORD THAT READS THE SAME BACKWARDS IS A...|PALINDROME|HOMOPHONE|SYNONYM|VOWEL
  WHAT DOES THE PREFIX 'SUB' MEAN?|UNDER|OVER|AGAIN|AGAINST`]].map(w => ({ n: w[0], sub: w[1], scene: sc(w[2]), d: w[3] })),
  asked(o) { q = o; q.cat = +o.id.split('-')[1] >> 1; st = 'spin'; sp = null; }, auto() { if (st === 'spin') { st = 'ask'; ang = -1.57 - (q.cat + .5) * 1.2566; } pick(q.v); },
  update(dt) { T += dt; if (sp) { sp.t += dt / 2.1; const k = 1 - Math.pow(1 - Math.min(1, sp.t), 3); ang = sp.a0 + (sp.a1 - sp.a0) * k; const n = Math.floor(ang / .4); if (n !== sp.n) { sp.n = n; PP.tone({ f: 900, d: .02, v: .07 }); } if (sp.t >= 1.15) { sp = null; st = 'ask'; PP.sfx('power'); PP.burst(120, 80, 20, [CC[q.cat], '#fff'], 80, .7); } } else if (st === 'spin') ang += dt * .15; },
  hero(x, y, t) { ['bear', 'unicorn', 'panda'].forEach((a, i) => EDU.put(EDU.animal(a), x - 60 + i * 60, y - 6 + Math.abs(Math.sin(t * 3 + i)) * -8, 1)); },
  render() { const g = EDU.g(), wheel = (x, y, r) => { oe(g, x, y, r + 8, r + 8, '#c8302c'); for (let i = 0; i < 20; i++) { const a = i * .314; el(g, x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), 2, 2, (i + Math.floor(T * 6)) % 2 ? '#fff8b0' : '#ffb03c'); } for (let i = 0; i < 5; i++) { const a = ang + i * 1.2566; g.fillStyle = CC[i]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, a + 1.2566); g.fill(); g.strokeStyle = K; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } for (let i = 0; i < 5; i++) { const a = ang + (i + .5) * 1.2566; icon(i, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r / 62); } oe(g, x, y, r * .15, r * .15, '#ffd23f'); tri(g, [[x - 9, y - r - 14], [x + 9, y - r - 14], [x, y - r + 6]], K); tri(g, [[x - 6, y - r - 12], [x + 6, y - r - 12], [x, y - r + 3]], '#ffe66a'); };
    PP.rect(0, 232, 240, 88, '#1a1a2a80'); for (let i = 0; i < 12; i++) tri(g, [[i * 20, 18], [i * 20 + 20, 18], [i * 20 + 10, 28]], i % 2 ? '#ff5a72' : '#fff');
    if (st === 'spin') { wheel(120, 142, 76); if (EDU.btn(sp ? 'SPINNING...' : 'SPIN!', 50, 246, 140, 34, { s: 2, disabled: !!sp, off: '#ffc22b' }) || PP.hit('Space', 'Enter') || PP.tapped(36, 58, 168, 168)) spin(); PP.text('PRIZES WON ' + prizes.length, 120, 292, { a: 'c', c: '#fff', sh: K, s: 1.5 }); }
    else { PP.box(60, 28, 120, 20, CC[q.cat], K, '#ffffff80'); PP.text(CT[q.cat], 120, 32, { a: 'c', s: 2, c: '#fff', sh: K }); EDU.panel(8, 54, 224, 56); TV.text(q.Q, 120, 58, 212, 48); PP.box(14, 120, 212, 74, '#8a4a2a', K); PP.rect(14, 154, 212, 3, K); PP.rect(14, 118, 212, 10, '#c8302c'); for (let i = 0; i < 11; i++) PP.rect(16 + i * 20, 118, 10, 10, '#fff'); prizes.slice(-10).forEach((p, i) => EDU.put(EDU.animal(p), 36 + (i % 5) * 42, 144 + Math.floor(i / 5) * 34 - (i === Math.min(9, prizes.length - 1) && q.got ? Math.abs(Math.sin(T * 9)) * 6 : 0), .6)); if (!prizes.length) PP.text('WIN PRIZES FOR YOUR SHELF', 120, 138, { a: 'c', c: '#ffe0b0' });
      q.opts.forEach((o, i) => { const l = q.opts.length === 3 && i === 2; if (TV.sign(i, l ? 120 : i % 2 ? 178 : 62, 224 + (i >> 1) * 46, l ? 224 : 110, 38)) pick(i); }); PP.text('PRIZES ' + prizes.length, 120, 300, { a: 'c', c: '#fff', sh: K }); } } }); }

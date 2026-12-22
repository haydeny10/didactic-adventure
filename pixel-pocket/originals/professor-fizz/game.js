/* Professor Fizz - an original Pixel Pocket trivia game. Drag the right flask into the bubbling pot. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, drag = -1, pos = [], fizz = 0, mix = '#7ae08a', boom = 0, made = 0;
const home = i => q.opts.length === 3 ? [[44, 262], [120, 262], [196, 262]][i] : [[62, 226], [178, 226], [62, 284], [178, 284]][i], PX = 120, PY = 150, LQ = ['#ff7aa0', '#5ac0ff', '#ffd23f', '#8ae06a'];
const prof = () => EDU.art('pfz', 60, 66, c => { c.drawImage(TV.buddy('owl', '#ffffff'), 0, 0); [18, 30].forEach(x => { EDU.R(c, x, 18, 11, 1, K); EDU.R(c, x, 28, 11, 1, K); EDU.R(c, x, 18, 1, 11, K); EDU.R(c, x + 11, 18, 1, 11, K); }); R(c, 29, 44, 2, 14, '#a8b0c0'); R(c, 24, 50, 4, 5, '#5ac0ff'); });
const pick = i => { const r = TV.hit(i, PX, PY - 10, { wait: 1.5, t: EDU.pickR(['FIZZ!', 'EUREKA!', 'BUBBLE POP!', 'IT GLOWS!']) }); if (r > 0) { fizz = 1.5; mix = LQ[i]; made++; for (let k = 0; k < 26; k++) PP.parts.push({ x: PX + (Math.random() - .5) * 50, y: PY - 6, vx: (Math.random() - .5) * 60, vy: -60 - Math.random() * 90, t: 1.2, l: 1.2, c: EDU.pickR([mix, '#fff', '#ffe66a']), s: 3 }); } if (r < 0) { boom = .8; PP.burst(PX, PY - 16, 24, ['#5a5a6a', '#8a8a9a', '#3a3a48'], 80, .8); } };
TV.start({ id: 'professor-fizz', title: ['PROFESSOR', 'FIZZ'], tint: ['#8af0c8', '#ffe66a'], how: 'DRAG THE RIGHT FLASK INTO THE POT', pick, begin() { made = 0; mix = '#7ae08a'; }, asked(o) { q = o; pos = o.opts.map((_, i) => null); drag = -1; },
  worlds: [{ n: 'STARTER LAB', sub: 'SOLIDS, LIQUIDS, GASES', scene: sc('dusk'), d: `WHICH OF THESE IS A LIQUID?|JUICE|ROCK|AIR|WOOD
  WHICH OF THESE IS A GAS?|AIR|MILK|SAND|ICE
  ICE TURNS INTO WATER WHEN IT...|MELTS|FREEZES|BOILS|SHINES
  WATER TURNS INTO ICE WHEN IT...|FREEZES|MELTS|BOILS|STIRS
  WHAT HAPPENS TO PUDDLES ON A HOT DAY?|THEY EVAPORATE|THEY FREEZE|THEY GROW|THEY BURN
  WHICH KEEPS ITS OWN SHAPE?|A SOLID|A LIQUID|A GAS|STEAM
  WATER DROPS ON A COLD GLASS COME FROM...|THE AIR|THE GLASS|THE TABLE|THE SUN
  WHAT DOES SUGAR DO IN WARM WATER?|DISSOLVES|FLOATS AWAY|EXPLODES|FREEZES
  WATER FREEZES AT HOW MANY DEGREES C?|0|10|50|100
  WHAT GAS FILLS PARTY BALLOONS THAT FLOAT?|HELIUM|OXYGEN|STEAM|SMOKE` }, { n: 'PUSH AND PULL ROOM', sub: 'FORCES AND MAGNETS', scene: sc('city'), d: `WHAT DO MAGNETS STICK TO?|IRON|WOOD|PLASTIC|GLASS
  TWO NORTH POLES OF MAGNETS WILL...|PUSH APART|STICK|MELT|SPIN
  WHAT SLOWS THINGS DOWN WHEN THEY RUB?|FRICTION|GRAVITY|LIGHT|SOUND
  WHAT BRINGS A BALL BACK DOWN?|GRAVITY|MAGNETISM|FRICTION|STATIC
  A PUSH OR A PULL IS CALLED A...|FORCE|SPEED|WEIGHT|SHAPE
  WHICH SURFACE HAS THE LEAST FRICTION?|ICE|CARPET|SAND|GRASS
  WHAT DO WE CALL THE ENDS OF A MAGNET?|POLES|TIPS|CORNERS|POINTS
  WHAT PUSHES BACK ON A FALLING PARACHUTE?|AIR RESISTANCE|GRAVITY|MAGNETISM|SUNLIGHT
  WHY DO THINGS FLOAT?|WATER PUSHES UP|THEY ARE BLUE|THEY ARE WARM|THEY ARE FLAT
  WHO IS FAMOUS FOR A STORY ABOUT AN APPLE AND GRAVITY?|NEWTON|EINSTEIN|DARWIN|EDISON` }, { n: 'LIGHT AND SOUND STUDIO', sub: 'LIGHT AND SOUND', scene: sc('night'), d: `WHAT IS A DARK SHAPE MADE BY BLOCKED LIGHT?|SHADOW|RAINBOW|ECHO|MIRROR
  HOW MANY COLOURS DO WE SAY A RAINBOW HAS?|7|5|3|12
  WHICH TRAVELS FASTER?|LIGHT|SOUND|A JET|A CAR
  A SOUND THAT BOUNCES BACK IS AN...|ECHO|OCTAVE|ORBIT|ALARM
  WHAT DOES A MIRROR DO TO LIGHT?|REFLECTS IT|EATS IT|COOLS IT|COLOURS IT
  WHAT DOES A PRISM DO TO WHITE LIGHT?|SPLITS IT|STOPS IT|HEATS IT|HIDES IT
  SOUND CAN'T TRAVEL THROUGH...|EMPTY SPACE|WATER|WOOD|AIR
  WHY DO WE SEE LIGHTNING BEFORE THUNDER?|LIGHT IS FASTER|THUNDER IS SHY|SOUND IS LOUDER|CLOUDS MOVE
  LET LIGHT STRAIGHT THROUGH, LIKE A WINDOW?|TRANSPARENT|OPAQUE|SOLID|SHINY
  LOUDNESS IS MEASURED IN...|DECIBELS|METRES|GRAMS|LITRES` }, { n: 'GREENHOUSE', sub: 'LIVING THINGS', scene: sc('jungle'), d: `WHAT DO PLANTS NEED TO MAKE FOOD?|SUNLIGHT|MOONLIGHT|SUGAR|SOUND
  WHAT GAS DO PLANTS TAKE IN TO MAKE FOOD?|CARBON DIOXIDE|HELIUM|NEON|STEAM
  WHAT MAKES LEAVES GREEN?|CHLOROPHYLL|PAINT|SOIL|SALT
  WHAT DO BEES CARRY FROM FLOWER TO FLOWER?|POLLEN|HONEY|SEEDS|WATER
  THE TINY BUILDING BLOCKS OF LIVING THINGS ARE...|CELLS|BRICKS|PIXELS|GRAINS
  WHAT DO WE CALL A SCIENTIST WHO STUDIES PLANTS?|BOTANIST|PILOT|DENTIST|CHEMIST
  WHAT IS A TREE THAT LOSES ITS LEAVES IN AUTUMN?|DECIDUOUS|EVERGREEN|TROPICAL|EXTINCT
  HOW CAN YOU TELL A TREE'S AGE?|COUNT ITS RINGS|COUNT ITS LEAVES|TASTE THE BARK|SHAKE IT
  WHO WROTE ABOUT EVOLUTION?|DARWIN|NEWTON|GALILEO|EDISON
  WHAT DO WE CALL ANIMALS THAT NO LONGER EXIST?|EXTINCT|ENDANGERED|NOCTURNAL|TAME` }, { n: 'TOP SECRET LAB', sub: 'CLEVER CHEMISTRY', scene: sc('cave'), d: `H2O IS THE FORMULA FOR...|WATER|SALT|SUGAR|AIR
  WHAT IS TABLE SALT MADE OF?|SODIUM AND CHLORINE|IRON AND GOLD|CARBON AND TIN|SUGAR AND SAND
  WHAT ARE THE TINY BITS THAT MAKE UP EVERYTHING?|ATOMS|CRUMBS|PIXELS|SEEDS
  WHAT DOES THE SYMBOL FE STAND FOR?|IRON|FEATHERS|GOLD|FOIL
  WHAT DOES THE SYMBOL AU STAND FOR?|GOLD|SILVER|AUSTRALIA|COPPER
  WHAT IS THE RED COATING ON OLD IRON?|RUST|PAINT|CLAY|MOSS
  LEMON JUICE IS AN...|ACID|ALKALI|ALLOY|ATOM
  MOST OF THE AIR IS MADE OF...|NITROGEN|OXYGEN|HELIUM|STEAM
  MIXING METALS MAKES AN...|ALLOY|ACID|ATOM|ISLAND
  DIAMONDS ARE MADE OF...|CARBON|GLASS|ICE|SALT` }],
  update(dt, w) { T += dt; fizz = Math.max(0, fizz - dt); boom = Math.max(0, boom - dt); if (Math.random() < dt * 6) PP.parts.push({ x: PX + (Math.random() - .5) * 50, y: PY - 16, vx: 0, vy: -18, t: .7, l: .7, c: mix, s: 2 }); },
  hero(x, y, t) { const g = EDU.g(); EDU.put(prof(), x - 24, y - 12 + Math.sin(t * 2) * 2, 1.1); flask(x + 40, y + 2, '#8af06a', 1.1, Math.sin(t * 5) * .15); },
  render() { const g = EDU.g(), P = PP.ptr, B = EDU.busy(); PP.rect(0, 178, 240, 142, '#7a5a48'); PP.rect(0, 178, 240, 5, '#a07c60'); PP.rect(0, 183, 240, 1, K); for (let i = 0; i < 6; i++) PP.rect(0, 200 + i * 22, 240, 1, '#6a4c3c'); TV.head(q.Q);
    EDU.put(prof(), 40, 148 + (boom ? Math.sin(T * 40) : 0), 1); PP.text('MIXED ' + made, 206, 82, { a: 'c', c: '#fff', sh: K }); [0, 1, 2].forEach(i => { const c = ['#ff8a5a', '#5ad0e8', '#c87af0'][i]; if (made > i * 3) { PP.box(196 + i * 0, 98 + i * 26, 22, 20, '#ffffff40', K); PP.rect(198, 98 + i * 26 + 8, 18, 10, c); } });
    const wb = fizz ? Math.sin(T * 30) * 1.5 : 0; [-20, 20].forEach(d => line(g, PX + d, PY + 14, PX + d * 1.3, 180, K, 4)); for (let i = 0; i < 4; i++) { const f = Math.sin(T * 9 + i * 2) * 3; tri(g, [[PX - 18 + i * 10, 178], [PX - 14 + i * 10, 166 + f], [PX - 9 + i * 10, 178]], i % 2 ? '#ffd23f' : '#ff7a3a'); } oe(g, PX + wb, PY, 34, 20, boom ? '#5a5a68' : '#4a5470'); oe(g, PX + wb, PY - 14, 32, 7, mix); for (let i = 0; i < 5; i++) { const k = (T * .9 + i * .21) % 1; oe(g, PX - 22 + i * 11 + wb, PY - 14 - k * 4, 3 * k + 1, 3 * k + 1, mix, '#ffffff90'); } el(g, PX - 16, PY - 2, 5, 8, '#ffffff28');
    const w = q.opts.length === 3 ? 72 : 106; if (!B && P.hit && !q.got) { drag = -1; q.opts.forEach((_, i) => { const [x, y] = home(i); if (!EDU.tried.has(i) && PP.inRect(P, x - w / 2, y - 30, w, 58)) drag = i; }); if (drag >= 0) PP.sfx('click'); }
    if (drag >= 0 && !P.down) { const near = Math.hypot(P.x - PX, P.y - PY) < 52 || P.y < 186 && Math.abs(P.x - PX) < 70, [x, y] = home(drag); if (near) pick(drag); else if (Math.hypot(P.x - x, P.y - y) < 34) EDU.say('DRAG IT UP INTO THE POT', 1.4); drag = -1; }
    q.opts.forEach((o, i) => { let [x, y] = home(i); const bad = EDU.tried.has(i); PP.box(x - w / 2, y - 26, w, 52, bad ? '#6a6a78' : '#ffffff28', '#00000050'); if (drag === i) { x = P.x; y = P.y - 14; } if (q.got && i === q.v) return; if (w < 80) { flask(x, y - 10, bad ? '#8a8a98' : LQ[i], .7, drag === i ? .3 : 0); PP.box(x - 34, y + 3, 68, 22, bad ? '#8a8a98' : '#fff8e4', K); TV.text(o, x, y + 4, 62, 20, { max: 1.5 }); } else { flask(x - 38, y, bad ? '#8a8a98' : LQ[i], .85, drag === i ? .3 : 0); PP.box(x - 23, y - 15, 74, 30, bad ? '#8a8a98' : '#fff8e4', K); TV.text(o, x + 14, y - 13, 68, 26, { max: 1.5 }); } if (!B && PP.hit('Digit' + (i + 1)) && !bad) pick(i); }); } });
function flask(x, y, c, z = 1, r = 0) { const g = EDU.g(), a = EDU.art('flk' + c, 32, 40, k => { R(k, 11, 2, 10, 14, K); R(k, 12, 3, 8, 14, '#e8f8ff'); R(k, 9, 1, 14, 4, K); R(k, 10, 2, 12, 2, '#c88a5a'); tri(k, [[11, 14], [21, 14], [31, 38], [1, 38]], K); tri(k, [[12, 15], [20, 15], [29, 36], [3, 36]], '#e8f8ff'); tri(k, [[9, 22], [23, 22], [29, 36], [3, 36]], c); el(k, 11, 31, 2, 2, '#ffffff90'); el(k, 20, 27, 1, 1, '#ffffff90'); }); EDU.put(a, x, y, z, { rot: r }); } }

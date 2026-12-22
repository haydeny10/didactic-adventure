/* Inventor Alley - an original Pixel Pocket trivia game. Grab the right crate off the moving belts to build a robot. */
{ const { R, oe, el, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, parts = 0, claw = null, off = 0;
const rob = (x, y, n, z = 1) => { const g = EDU.g(), c = '#8aa4c8', B = (a, b, w, h, f) => PP.box(x + a * z, y + b * z, w * z, h * z, f, K, '#ffffff50'); const gh = (a, b, w, h) => { g.globalAlpha = .22; PP.box(x + a * z, y + b * z, w * z, h * z, '#fff', K); g.globalAlpha = 1; }; const P = [() => { B(-11, 22, 8, 12, c); B(3, 22, 8, 12, c); B(-14, 32, 12, 5, '#5a6a8a'); B(2, 32, 12, 5, '#5a6a8a'); }, () => B(-14, -2, 28, 25, '#ff9a4a'), () => { B(-23, 0, 8, 18, c); B(15, 0, 8, 18, c); }, () => { B(-13, -24, 26, 20, c); }, () => { [-6, 6].forEach(d => oe(g, x + d * z, y - 15 * z, 3 * z, 3 * z, '#bff8ff')); PP.rect(x - 5 * z, y - 8 * z, 10 * z, 1.5 * z, K); }, () => { PP.rect(x - z, y - 32 * z, 2 * z, 8 * z, K); oe(g, x, y - 34 * z, 3 * z, 3 * z, Math.sin(T * 6) > 0 ? '#ff5a5a' : '#ffb0a0'); }, () => { oe(g, x, y + 9 * z, 6 * z, 6 * z, '#ffe66a'); PP.text('★', x + .5, y + 9 * z - 4, { a: 'c', c: '#e8762c' }); }]; const G = [[-11, 22, 22, 14], [-14, -2, 28, 25], [-23, 0, 46, 18], [-13, -24, 26, 20]]; G.forEach((v, i) => { if (i >= n) gh(...v); }); P.slice(0, n).forEach(f => f()); };
const X = i => { const row = i >> 1, s = ((i % 2) * 150 + 60 + (row ? -1 : 1) * off * 30) % 300; return (s + 300) % 300 - 30; }, Y = i => 178 + (i >> 1) * 72;
const pick = i => { const x = Math.max(40, Math.min(200, X(i))), r = TV.hit(i, x, Y(i) - 20, { wait: 1.5, t: 'CLUNK! GREAT PART' }); if (r > 0) { claw = { i, x: X(i), y: Y(i), k: 0 }; } };
TV.start({ id: 'inventor-alley', title: ['INVENTOR', 'ALLEY'], tint: ['#ffb84a', '#8ae4ff'], how: 'TAP THE CRATE WITH THE RIGHT ANSWER', pick, begin() { parts = 1; claw = null; },
  worlds: [{ n: 'TINKER SHED', sub: 'WHAT IS IT FOR?', scene: sc('park'), d: `WHAT DOES A FRIDGE DO?|KEEPS FOOD COLD|COOKS FOOD|WASHES CLOTHES|TELLS TIME
  WHAT MAKES TINY THINGS LOOK BIGGER?|MICROSCOPE|TELESCOPE|MIRROR|PERISCOPE
  WHAT MAKES FAR AWAY THINGS LOOK CLOSER?|TELESCOPE|MICROSCOPE|MIRROR|LAMP
  WHAT DOES AN UMBRELLA KEEP OFF YOU?|RAIN|SOUND|DUST|SLEEP
  WHAT DID PEOPLE USE FOR LIGHT BEFORE BULBS?|CANDLES|TORCH APPS|LASERS|SCREENS
  WHAT WARNS YOU ABOUT A FIRE?|SMOKE ALARM|DOORBELL|TOASTER|KETTLE
  WHAT SPINS TO LIFT A HELICOPTER?|ROTOR BLADES|WHEELS|SAILS|WINGS
  WHAT DO WE CALL A MACHINE THAT DOES JOBS FOR US?|ROBOT|STATUE|PUPPET|TOY BOX
  WHAT DOES A SOLAR PANEL TURN INTO POWER?|SUNLIGHT|RAIN|SAND|SOUND
  WHICH INVENTION SLOWS A SKYDIVER?|PARACHUTE|KITE|BALLOON|ROCKET` }, { n: 'COG STREET', sub: 'WHO MADE IT?', scene: sc('city'), d: `WHO FLEW THE FIRST POWERED AEROPLANE?|WRIGHT BROTHERS|MARIE CURIE|JAMES COOK|ISAAC NEWTON
  WHO GOT THE FIRST US TELEPHONE PATENT?|ALEXANDER BELL|THOMAS EDISON|HENRY FORD|GALILEO
  WHO INVENTED THE WORLD WIDE WEB?|TIM BERNERS-LEE|ALBERT EINSTEIN|JAMES WATT|NIKOLA TESLA
  WHO MADE A WAY FOR BLIND PEOPLE TO READ BY TOUCH?|LOUIS BRAILLE|ALEXANDER BELL|HENRY FORD|ISAAC NEWTON
  WHO MADE CARS CHEAPER WITH A MOVING LINE?|HENRY FORD|WRIGHT BROTHERS|GALILEO|LOUIS BRAILLE
  WHO DISCOVERED PENICILLIN?|ALEXANDER FLEMING|THOMAS EDISON|JAMES WATT|TIM BERNERS-LEE
  WHO DISCOVERED RADIUM WITH HER HUSBAND?|MARIE CURIE|ADA LOVELACE|AMELIA EARHART|FLORENCE NIGHTINGALE
  WHO WROTE AN EARLY COMPUTER PROGRAM IN THE 1840S?|ADA LOVELACE|MARIE CURIE|AMELIA EARHART|JANE GOODALL
  WHO SOLD LONG-LASTING LIGHT BULBS IN 1880?|THOMAS EDISON|GALILEO|LOUIS BRAILLE|HENRY FORD
  WHO GREATLY IMPROVED THE STEAM ENGINE?|JAMES WATT|ISAAC NEWTON|TIM BERNERS-LEE|MARIE CURIE` }, { n: 'IDEA LANE', sub: 'WHERE AND WHEN?', scene: sc('desert'), d: `WHERE WAS PAPER FIRST MADE?|CHINA|FRANCE|AUSTRALIA|BRAZIL
  WHO WROTE ON PAPYRUS LONG AGO?|EGYPTIANS|VIKINGS|AZTECS|MAORI
  WHERE WAS GUNPOWDER FOR FIREWORKS INVENTED?|CHINA|EGYPT|ITALY|CANADA
  WHICH CAME FIRST?|THE WHEEL|THE CLOCK|THE TRAIN|THE CAMERA
  WHICH CAME LAST?|SMARTPHONE|RADIO|TELEVISION|TELEPHONE
  WHAT DID THE ROMANS USE TO CARRY WATER TO TOWNS?|AQUEDUCTS|TRUCKS|PIPE ORGANS|KITES
  WHAT DID ANCIENT PEOPLE USE TO TELL TIME BY SHADOW?|SUNDIAL|HOURGLASS|WRISTWATCH|CALENDAR
  WHAT POWERED THE FIRST RAILWAY ENGINES?|STEAM|PETROL|BATTERIES|SUNLIGHT
  WHAT SHAPE ARE THE BUMPS IN BRAILLE?|DOTS|LINES|STARS|SQUARES
  WHERE DID THE GAMES CALLED OLYMPICS BEGIN?|GREECE|USA|JAPAN|INDIA` }, { n: 'GADGET ROW', sub: 'HOW DOES IT WORK?', scene: sc('dusk'), d: `WHAT STORES ELECTRICITY IN A TORCH?|BATTERY|BULB|SWITCH|LENS
  WHAT BENDS LIGHT IN A PAIR OF GLASSES?|LENSES|HINGES|SCREWS|MIRRORS
  WHAT DOES A COMPASS NEEDLE USE?|MAGNETISM|WIND|STEAM|HEAT
  WHAT DOES A PULLEY HELP YOU DO?|LIFT THINGS|SEE THINGS|HEAR THINGS|COOL THINGS
  A SEESAW IS WHICH SIMPLE MACHINE?|LEVER|SCREW|WEDGE|PULLEY
  A RAMP IS ALSO CALLED A SLOPED OR INCLINED...|PLANE|WHEEL|GEAR|LEVER
  WHAT TURNS SOUND INTO AN ELECTRIC SIGNAL?|MICROPHONE|SPEAKER|LAMP|MOTOR
  WHAT DO SATELLITES HELP YOUR MAP APP FIND?|WHERE YOU ARE|THE TIME OF DAY|YOUR NAME|THE WEATHER IN SPACE
  WHAT DO GEARS HAVE AROUND THE EDGE?|TEETH|HAIR|TYRES|BELLS
  WHAT DOES A WIND TURBINE MAKE?|ELECTRICITY|WIND|RAIN|OIL` }, { n: 'FUTURE FACTORY', sub: 'COMPUTERS AND CODE', scene: sc('space'), d: `WHAT DO WE CALL A MISTAKE IN CODE?|BUG|ANT|KNOT|CRACK
  WHAT TWO DIGITS DOES BINARY USE?|0 AND 1|1 AND 2|5 AND 10|8 AND 9
  WHAT DO WE CALL A SET OF STEPS TO SOLVE A PROBLEM?|ALGORITHM|KEYBOARD|PIXEL|VIRUS
  WHAT IS A TINY DOT ON A SCREEN CALLED?|PIXEL|BYTE|CHIP|ICON
  CODE THAT REPEATS IS IN A WHAT?|LOOP|KNOT|LADDER|BOX
  WHICH PART IS THE 'BRAIN' OF A COMPUTER?|PROCESSOR|MOUSE|SCREEN|SPEAKER
  HOW MANY BITS ARE IN ONE BYTE?|8|2|10|100
  WHAT MAKES A STRONG PASSWORD?|LONG AND SECRET|YOUR NAME|1234|YOUR BIRTHDAY
  WHAT DO WE PRINT SOLID OBJECTS WITH?|3D PRINTER|SCANNER|TYPEWRITER|CAMERA
  WHAT SHOULD YOU DO IF A STRANGER ONLINE ASKS WHERE YOU LIVE?|TELL A TRUSTED ADULT|TELL THEM|SEND A PHOTO|ASK THEM TO VISIT` }],
  update(dt, w) { T += dt; if (!w && !q.got) off += dt * (EDU.lv.i > 2 ? 1.2 : .8); if (claw && (claw.k += dt * 1.1) >= 1) { parts = parts >= 7 ? 1 : parts + 1; claw = null; PP.sfx('power'); PP.burst(120, 122, 16, ['#ffd23f', '#fff'], 70, .6); } },
  hero(x, y, t) { T = t; rob(x, y - 10 + Math.sin(t * 3) * 2, 7, 1.1); },
  render() { const g = EDU.g(); q = TV.q; PP.rect(0, 146, 240, 174, '#5a4a5a'); for (let i = 0; i < 40; i++) PP.rect((i * 24 + (i % 10 > 4 ? 12 : 0)) % 240, 150 + Math.floor(i / 10) * 44, 22, 1, '#4a3c4c'); TV.head(q.Q); PP.box(88, 138, 64, 8, '#8a8a9a', K); rob(120, 109, parts, .75); PP.text('ROBOT ' + Math.min(parts, 7) + '/7', 8, 82, { c: '#fff', sh: K });
    [0, 1].forEach(r => { const y = 178 + r * 72 + 22; PP.box(-4, y, 248, 14, '#3a3a4a', K); for (let i = 0; i < 16; i++) { const x = ((i * 18 + (r ? -1 : 1) * off * 30) % 288 + 288) % 288 - 20; PP.rect(x, y + 3, 9, 7, '#5a5a6e'); } for (let i = 0; i < 8; i++) oe(g, 14 + i * 30, y + 18, 4, 4, '#8a8aa0'); });
    q.opts.forEach((o, i) => { if (claw && claw.i === i) return; if (q.got && i === q.v) return; const x = X(i), y = Y(i), bad = EDU.tried.has(i); PP.box(x - 56, y - 22, 112, 44, TV.fill(i, ['#e8b070', '#d8a060', '#e0b880', '#d09858'][i]), K, '#ffffff60'); PP.rect(x - 53, y - 19, 106, 2, '#00000030'); PP.rect(x - 53, y + 17, 106, 2, '#00000030'); TV.text(o, x, y - 17, 102, 34, { max: 2, c: bad ? '#4a4a58' : K }); if (!EDU.busy() && !bad && (PP.tapped(x - 56, y - 24, 112, 48) || PP.hit('Digit' + (i + 1)))) pick(i); });
    if (claw) { const k = claw.k, x = TV.lerp(claw.x, 120, k * 1.4), y = TV.lerp(claw.y, 104, k * 1.4) - Math.sin(Math.min(1, k * 1.4) * 3.14) * 20; line(g, x, 20, x, y - 24, K, 3); line(g, x, y - 24, x - 12, y - 14, '#c8c8d8', 3); line(g, x, y - 24, x + 12, y - 14, '#c8c8d8', 3); const z = 1 - k * .7; PP.box(x - 50 * z, y - 18 * z, 100 * z, 36 * z, '#7af08a', K); if (z > .7) TV.text(q.opts[claw.i], x, y - 16 * z, 90 * z, 32 * z, { max: 1.5 }); } } }); }

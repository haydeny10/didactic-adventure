/* Quiz Kicks - an original Pixel Pocket trivia game. Shoot at the corner with the right answer. */
{ const { R, oe, el, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, shot = null, kp = { x: 120, y: 168, r: 0 }, goals = 0, cheer = 0;
const P = n => n === 3 ? [[58, 112], [182, 112], [120, 112]] : [[58, 108], [182, 108], [58, 154], [182, 154]];
const pick = i => { if (EDU.busy() || shot || EDU.tried.has(i) || q.got) return; const [x, y] = P(q.opts.length)[i]; shot = { i, x, y, t: 0, ok: i === q.v }; PP.sfx('hit'); };
const land = () => { const s = shot, r = TV.hit(s.i, s.x, s.y, { wait: 1.4, t: 'GOAL!' }); shot = r > 0 ? { ...s, t: 1, in: 1 } : null; if (r > 0) { goals++; cheer = 1.4; PP.shake(4); PP.burst(s.x, s.y, 24, ['#ff5a7a', '#ffd23f', '#5ac8ff', '#7af08a'], 110, .9); } };
TV.start({ id: 'quiz-kicks', title: ['QUIZ', 'KICKS'], tint: ['#ffffff', '#7af08a'], how: 'KICK AT THE RIGHT ANSWER TO BEAT THE KEEPER', begin() { goals = 0; shot = null; }, asked(o) { q = o; shot = null; kp = { x: 120, y: 172, r: 0 }; }, pick, auto() { if (!shot) pick(q.v); },
  worlds: [{ n: 'PARK PITCH', sub: 'BALL GAMES', scene: sc('park', { gy: 190 }), d: `WHICH PLAYER CAN USE HANDS IN SOCCER?|GOALKEEPER|STRIKER|DEFENDER|CAPTAIN
  WHERE DO YOU AIM THE BALL IN BASKETBALL?|HOOP|NET ON GROUND|WICKET|HOLE
  WHAT DO CRICKETERS HIT THE BALL WITH?|A BAT|A RACQUET|A STICK|A CLUB
  WHAT DO GOLFERS HIT THE BALL WITH?|A CLUB|A BAT|A RACQUET|A GLOVE
  WHAT COLOUR IS THE CARD FOR BEING SENT OFF?|RED|GREEN|BLUE|WHITE
  WHAT GOES OVER THE NET IN TENNIS?|A BALL|A PUCK|A DISC|A DART
  WHAT DO YOU KNOCK DOWN IN BOWLING?|PINS|WICKETS|HOOPS|FLAGS
  HOW MANY PLAYERS PER SIDE ON A BASKETBALL COURT?|5|6|11|9
  WHAT SHAPE IS A RUGBY BALL?|OVAL|ROUND|SQUARE|FLAT
  WHAT DOES A REFEREE BLOW?|A WHISTLE|A HORN|A KISS|A BUBBLE` }, { n: 'BEACH ARENA', sub: 'WATER AND WINTER', scene: sc('beach', { gy: 190 }), d: `WHICH STROKE DO YOU SWIM FACE UP?|BACKSTROKE|BUTTERFLY|BREASTSTROKE|FREESTYLE
  WHAT DO SURFERS RIDE?|WAVES|HILLS|HORSES|CLOUDS
  WHAT DO YOU WEAR ON YOUR FEET FOR ICE HOCKEY?|SKATES|SKIS|FINS|SPIKES
  WHAT IS HIT IN ICE HOCKEY?|A PUCK|A BALL|A PIN|A DISCUS
  WHAT DO ROWERS PULL ON?|OARS|SAILS|REINS|ROPES
  WHICH SPORT SLIDES STONES ON ICE?|CURLING|LUGE|HOCKEY|SKATING
  WHICH IS THE FASTEST SWIMMING STROKE?|FREESTYLE|BACKSTROKE|BREASTSTROKE|DOGGY PADDLE
  WHAT GIVES A SAILING BOAT ITS POWER?|WIND|ENGINE|PEDALS|OARS
  HOW MANY SKIS DOES A SKIER WEAR?|2|1|3|4
  WHAT DO DIVERS JUMP FROM?|A BOARD|A HORSE|A BIKE|A NET` }, { n: 'TRACK STADIUM', sub: 'RUN, JUMP, THROW', scene: sc('city', { gy: 190 }), d: `WHAT DO RELAY RUNNERS PASS ON?|A BATON|A BALL|A FLAG|A SHOE
  WHICH MEDAL IS FOR SECOND PLACE?|SILVER|GOLD|BRONZE|COPPER
  WHICH SPORT USES A SAND PIT?|LONG JUMP|HIGH JUMP|JAVELIN|HURDLES
  WHAT IS THROWN LIKE A SPEAR?|JAVELIN|DISCUS|HAMMER|SHOT
  HOW LONG IS ONE LAP OF A RUNNING TRACK?|400 M|100 M|200 M|1000 M
  WHAT DO HURDLERS JUMP OVER?|BARRIERS|PEOPLE|PUDDLES|HORSES
  WHAT FLEXIBLE THING DO VAULTERS USE?|A POLE|A ROPE|A LADDER|A NET
  A MARATHON IS ABOUT HOW FAR?|42 KM|10 KM|5 KM|100 KM
  HOW MANY EVENTS ARE IN A TRIATHLON?|3|5|7|10
  HOW MANY EVENTS ARE IN A DECATHLON?|10|3|5|7` }, { n: 'COURT CENTRAL', sub: 'RULES AND SCORES', scene: sc('dusk', { gy: 190 }), d: `HOW MANY POINTS IS A LONG SHOT IN BASKETBALL?|3|2|5|1
  WHAT DOES 'LOVE' MEAN IN TENNIS?|ZERO|TEN|A TIE|A WIN
  HOW MANY RUNS IS A BALL HIT OVER THE ROPE ON THE FULL?|6|4|1|10
  WHAT IS THREE GOALS BY ONE PLAYER CALLED?|HAT-TRICK|HOME RUN|KNOCKOUT|TOUCHDOWN
  HOW MANY PLAYERS ARE IN A CRICKET TEAM?|11|9|15|7
  WHAT TOP BELT COLOUR DO KARATE STUDENTS AIM FOR?|BLACK|WHITE|YELLOW|GREEN
  HOW MANY PINS ARE USED IN TENPIN BOWLING?|10|9|12|6
  WHAT DO YOU CALL A TIED SCORE AT 40 IN TENNIS?|DEUCE|DRAW|LOVE|LET
  HOW LONG IS A PROFESSIONAL SOCCER MATCH?|90 MINUTES|60 MINUTES|80 MINUTES|120 MINUTES
  HOW MANY PLAYERS PER SIDE ON A NETBALL COURT?|7|5|11|9` }, { n: 'WORLD FINAL', sub: 'SPORTS HISTORY', scene: sc('night', { gy: 190 }), d: `HOW OFTEN ARE THE SUMMER OLYMPICS HELD?|EVERY 4 YEARS|EVERY YEAR|EVERY 2 YEARS|EVERY 10 YEARS
  WHERE DID THE ANCIENT OLYMPICS HAPPEN?|GREECE|ITALY|EGYPT|CHINA
  WHAT DID ANCIENT OLYMPIC WINNERS GET?|LEAF WREATH|GOLD MEDAL|A CAR|A CROWN OF GOLD
  SUMO WRESTLING COMES FROM WHERE?|JAPAN|INDIA|BRAZIL|FRANCE
  WHERE WAS BASKETBALL INVENTED?|USA|AUSTRALIA|SPAIN|CHINA
  WHICH BIKE RACE GOES AROUND FRANCE?|TOUR DE FRANCE|LE MANS|THE ASHES|THE DERBY
  THE ASHES IS A SERIES IN WHICH SPORT?|CRICKET|RUGBY|TENNIS|GOLF
  TAEKWONDO COMES FROM WHERE?|KOREA|ITALY|MEXICO|KENYA
  WHO PLAYS IN THE PARALYMPICS?|ATHLETES WITH A DISABILITY|ONLY CHILDREN|ONLY RUNNERS|ONLY COACHES
  WHERE IS THE MELBOURNE CUP HELD?|AUSTRALIA|ENGLAND|USA|CANADA` }],
  update(dt) { T += dt; cheer = Math.max(0, cheer - dt); if (shot && !shot.in) { shot.t = Math.min(1, shot.t + dt * 2.2); const s = shot, kx = s.ok ? 240 - s.x : s.x, ky = s.ok ? 150 : s.y + 6; if (s.x === 120) { kp.x += ((s.ok ? 70 : 120) - kp.x) * Math.min(1, dt * 7); kp.y += (ky - kp.y) * Math.min(1, dt * 7); } else { kp.x += (kx - kp.x) * Math.min(1, dt * 7); kp.y += (ky - kp.y) * Math.min(1, dt * 7); } kp.r = (kp.x - 120) * .014; if (s.t >= 1) land(); } else if (!shot) { kp.x += (120 + Math.sin(T * 2) * 10 - kp.x) * Math.min(1, dt * 5); kp.y += (172 - kp.y) * Math.min(1, dt * 5); kp.r *= .9; } },
  hero(x, y, t) { const b = Math.abs(Math.sin(t * 3)), g = EDU.g(); EDU.put(TV.buddy('fox', '#ff5a5a'), x - 24, y - 10, 1.1); oe(g, x + 30, y + 8 - b * 40, 8, 8, '#fff'); el(g, x + 30, y + 8 - b * 40, 3, 3, K); },
  render() { const g = EDU.g(), B = EDU.busy(); PP.rect(0, 190, 240, 130, '#4aa84a'); for (let i = 0; i < 7; i++) if (i % 2) PP.rect(0, 190 + i * 19, 240, 19, '#44a044'); PP.rect(0, 190, 240, 1, '#fff'); line(g, 40, 190, 10, 236, '#ffffffc0', 2); line(g, 200, 190, 230, 236, '#ffffffc0', 2); PP.rect(10, 235, 220, 2, '#ffffffc0'); el(g, 120, 270, 3, 2, '#fff');
    for (let i = 0; i < 20; i++) { const h = cheer ? Math.abs(Math.sin(T * 10 + i)) * 4 : 0; el(g, 6 + i * 12, 86 - h, 4, 5, ['#ff7a9a', '#ffd23f', '#7ac8ff', '#a4e88a', '#c8a0ff'][i % 5]); el(g, 6 + i * 12, 80 - h, 3, 3, ['#f4c8a0', '#8a5a3a', '#d8a070'][i % 3]); }
    PP.rect(18, 86, 204, 104, '#1a2a4a90'); for (let i = 0; i < 21; i++) PP.rect(20 + i * 10, 88, 1, 102, '#ffffff30'); for (let i = 0; i < 11; i++) PP.rect(20, 88 + i * 10, 200, 1, '#ffffff30'); PP.rect(14, 82, 212, 6, K); PP.rect(14, 82, 6, 110, K); PP.rect(220, 82, 6, 110, K); PP.rect(15, 83, 210, 4, '#fff'); PP.rect(15, 83, 4, 108, '#fff'); PP.rect(221, 83, 4, 108, '#fff');
    TV.head(q.Q, 50); q.opts.forEach((o, i) => { const [x, y] = P(q.opts.length)[i], w = q.opts.length === 3 ? [58, 58, 62][i] + (i < 2 ? 14 : 0) : 72; if (TV.sign(i, i === 2 && q.opts.length === 3 ? 120 : x, y, q.opts.length === 3 ? 58 : 72, q.opts.length === 3 ? 38 : 38, { max: 1.5 })) pick(i); });
    EDU.put(TV.buddy('bear', '#ffd23f'), kp.x, kp.y - 16, .95, { rot: kp.r }); [-1, 1].forEach(d => oe(g, kp.x + d * (17 + Math.abs(kp.r) * 6), kp.y - 18 - Math.abs(kp.r) * 14, 5, 5, '#fff'));
    let bx = 120, by = 268, z = 9; if (shot) { const k = shot.t; bx = TV.lerp(120, shot.x, k); by = TV.lerp(268, shot.y, k) - Math.sin(k * 3.14) * 18; z = 9 - k * 3.5; } el(g, bx, shot ? Math.max(by + 10, 200) : 278, z, 2, '#00000040'); oe(g, bx, by, z, z, '#fff'); el(g, bx, by, z * .35, z * .35, K); for (let i = 0; i < 5; i++) { const a = T * (shot && !shot.in ? 12 : 0) + i * 1.257; el(g, bx + Math.cos(a) * z * .8, by + Math.sin(a) * z * .8, 1, 1, K); }
    EDU.put(TV.buddy('fox', '#ff5a5a'), shot ? 104 : 88, 284, 1.05); PP.box(178, 294, 56, 20, '#1a1a2a', K, '#ffffff30'); PP.text('GOALS ' + goals, 206, 300, { a: 'c', c: '#ffe66a' }); } }); }

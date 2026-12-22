/* Band Runner - an original Pixel Pocket trivia game. Change lanes and run through the gate with the right answer. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, lane = 1, px = 120, z = 1, run = 0, hop = 0, band = [], sx = null, rush = 0;
const HOR = 86, BOT = 292, LX = i => [-1, 0, 1][i], N = () => q.opts.length, off = i => N() === 2 ? [-.6, .6][i] : [-1, 0, 1][i], S = d => 1 / (1 + d * 5), XY = (o, d) => { const s = S(d); return [120 + o * 78 * s, HOR + (BOT - HOR) * s, s]; };
const kid = (k, c) => TV.buddy(k, c), CRW = [['bear', '#e8506a'], ['frog', '#ffb03c'], ['panda', '#4ac060'], ['pig', '#8a6af0'], ['koala', '#ff8ac0'], ['lion', '#3aa8d8']];
const pick = i => { const r = TV.hit(i, 120 + off(i) * 70, 200, { wait: 1.1, t: 'IN TUNE!' }); if (r > 0) { [523, 659, 784].forEach((f, k) => PP.tone({ f, d: .18 + k * .08, v: .12 })); if (band.length < 6) band.push(band.length); hop = 1; } if (r < 0) { hop = -.6; z = 1; rush = 0; } };
const go = i => { const n = Math.max(0, Math.min(N() - 1, i)); if (n !== lane) { lane = n; PP.sfx('click'); } };
TV.start({ id: 'band-runner', title: ['BAND', 'RUNNER'], tint: ['#ff8af0', '#8af0ff'], how: 'SWIPE OR TAP TO CHANGE LANE. TAP YOUR LANE TO SPRINT', wide: 'in', max: 3, pick, noSky: 1, begin() { band = []; lane = 1; run = 0; },
  worlds: [['DRUM STREET', 'INSTRUMENTS', ['#5ac0ff', '#ffe0f0'], '#8a7ab8', `WHICH INSTRUMENT DO YOU HIT WITH STICKS?|DRUM|FLUTE|VIOLIN
  WHAT DO YOU PLAY A VIOLIN WITH?|A BOW|A STICK|A HAMMER
  WHICH INSTRUMENT HAS BLACK AND WHITE KEYS?|PIANO|TRUMPET|GUITAR
  WHICH INSTRUMENT DO YOU BLOW?|FLUTE|HARP|DRUM
  HOW MANY STRINGS DOES A USUAL GUITAR HAVE?|6|4|10
  WHAT DO YOU SHAKE TO MAKE A SOUND?|MARACAS|PIANO|CELLO
  WHICH IS A STRING INSTRUMENT?|HARP|TUBA|CYMBAL
  WHICH IS THE BIGGEST?|DOUBLE BASS|VIOLIN|UKULELE
  WHAT DO DRUMMERS CRASH TOGETHER?|CYMBALS|BOWS|KEYS
  WHICH ONE HAS A BELL SHAPED END?|TRUMPET|TRIANGLE|PIANO`], ['MELODY MILE', 'NOTES AND SOUND', ['#6a4ad0', '#ff9ad0'], '#5a4a9a', `A HIGH SOUND HAS A HIGH WHAT?|PITCH|COLOUR|WEIGHT
  THE STEADY PULSE IN MUSIC IS THE...|BEAT|TUNE|WORDS
  HOW FAST MUSIC GOES IS CALLED ITS...|TEMPO|PITCH|KEY
  HOW MANY LINES ARE ON A MUSIC STAFF?|5|4|7
  WHICH LETTERS NAME THE MUSIC NOTES?|A TO G|A TO Z|M TO P
  WHAT MAKES A SOUND?|VIBRATIONS|COLOURS|SMELLS
  THE TUNE OF A SONG IS ALSO CALLED THE...|MELODY|TEMPO|REST
  WHAT IS A SILENCE IN MUSIC CALLED?|A REST|A NAP|A GAP YEAR
  SHORT STRINGS SOUND...|HIGHER|LOWER|THE SAME
  NOTES PLAYED TOGETHER MAKE A...|CHORD|SCALE|SOLO`], ['ORCHESTRA PARK', 'THE ORCHESTRA', ['#3ab890', '#f0ffd0'], '#4a8a6a', `WHO LEADS AN ORCHESTRA?|CONDUCTOR|DRUMMER|SINGER
  WHAT DOES A CONDUCTOR HOLD?|A BATON|A BOW|A DRUM
  A TRUMPET BELONGS TO WHICH FAMILY?|BRASS|STRINGS|WOODWIND
  A CELLO BELONGS TO WHICH FAMILY?|STRINGS|BRASS|PERCUSSION
  A CLARINET BELONGS TO WHICH FAMILY?|WOODWIND|BRASS|STRINGS
  A XYLOPHONE BELONGS TO WHICH FAMILY?|PERCUSSION|WOODWIND|STRINGS
  WHICH IS THE SMALLEST AND HIGHEST?|PICCOLO|TUBA|BASSOON
  HOW MANY PEOPLE PLAY IN A QUARTET?|4|3|8
  WHICH BRASS INSTRUMENT HAS A SLIDE?|TROMBONE|TRUMPET|TUBA
  WHICH INSTRUMENT USES A REED?|CLARINET|VIOLIN|TIMPANI`], ['WORLD STAGE', 'MUSIC AROUND THE WORLD', ['#ff8a4a', '#ffe8a0'], '#b8683a', `WHO FIRST PLAYED THE DIDGERIDOO?|ABORIGINAL PEOPLE|VIKINGS|ROMANS
  WHERE ARE BAGPIPES A FAMOUS SIGHT?|SCOTLAND|JAPAN|BRAZIL
  THE SITAR IS FROM WHICH REGION?|SOUTH ASIA|SOUTH AMERICA|EUROPE
  WHICH DANCE IS BRAZIL FAMOUS FOR?|SAMBA|POLKA|WALTZ
  FLAMENCO COMES FROM WHERE?|SPAIN|CHINA|CANADA
  STEEL PANS COME FROM WHERE?|TRINIDAD|RUSSIA|EGYPT
  REGGAE MUSIC BEGAN IN...|JAMAICA|FRANCE|INDIA
  JAZZ BEGAN IN WHICH CITY?|NEW ORLEANS|PARIS|TOKYO
  THE UKULELE IS LINKED TO WHERE?|HAWAII|ICELAND|KENYA
  THE DJEMBE DRUM IS FROM...|WEST AFRICA|ALASKA|ITALY`], ['ENCORE AVENUE', 'MUSIC MASTERS', ['#141440', '#8a3a9a'], '#3a2a6a', `WHO KEPT COMPOSING AFTER GOING DEAF?|BEETHOVEN|MOZART|VIVALDI
  WHO WROTE MUSIC WHEN HE WAS ONLY 5?|MOZART|HAYDN|HOLST
  WHO WROTE THE FOUR SEASONS?|VIVALDI|BACH|CHOPIN
  WHO WROTE THE NUTCRACKER BALLET?|TCHAIKOVSKY|MOZART|HANDEL
  FORTE MEANS PLAY...|LOUDLY|SOFTLY|SLOWLY
  PIANO, AS A MUSIC WORD, MEANS PLAY...|SOFTLY|LOUDLY|FAST
  A STORY SUNG ON STAGE IS AN...|OPERA|ANTHEM|ORCHARD
  A COUNTRY'S OFFICIAL SONG IS ITS...|ANTHEM|LULLABY|JINGLE
  WHAT IS A SONG TO SEND A BABY TO SLEEP?|LULLABY|MARCH|ANTHEM
  A WALTZ COUNTS IN GROUPS OF...|3|4|5`]].map(w => ({ n: w[0], sub: w[1], d: w[4], sky2: w[2], rd: w[3], scene: { sky: w[2], city: '#3a3060', gnd: w[3], stars: w[0] === 'ENCORE AVENUE' } })),
  asked(o) { q = o; z = 1; rush = 0; if (lane >= o.opts.length) lane = o.opts.length - 1; }, auto() { lane = q.v; pick(q.v); },
  update(dt, w) { T += dt; run += dt * (rush ? 2.4 : 1); hop += (0 - hop) * Math.min(1, dt * 4); px += (120 + off(lane) * 78 - px) * Math.min(1, dt * 11); const P = PP.ptr; if (!w && !q.got) { if (P.hit) sx = [P.x, P.y, 0]; if (sx && P.down && Math.abs(P.x - sx[0]) > 24) { go(lane + (P.x > sx[0] ? 1 : -1)); sx = [P.x, P.y, 1]; } if (sx && !P.down) { if (!sx[2] && (sx[1] > 78 || sx[1] < 0)) { const t = N() === 2 ? (sx[0] < 120 ? 0 : 1) : sx[0] < 85 ? 0 : sx[0] > 155 ? 2 : 1; if (t === lane) rush = 1; else go(t); } sx = null; } if (PP.hit('ArrowLeft')) go(lane - 1); if (PP.hit('ArrowRight')) go(lane + 1); if (PP.hit('ArrowUp', 'Space')) rush = 1; z -= dt * (rush ? .9 : (.075 + EDU.lv.i * .008)); if (z <= .02) { if (EDU.tried.has(lane)) { z = 1; rush = 0; } else pick(lane); } } else if (q.got) z -= dt * .5; },
  hero(x, y, t) { CRW.slice(0, 3).forEach((c, i) => EDU.put(kid(...c), x - 56 + i * 56, y - 10 - Math.abs(Math.sin(t * 6 + i)) * 6, 1)); },
  render() { const g = EDU.g(), w = TV.cfg.worlds[EDU.lv.w]; g.drawImage(EDU.scene(w.scene), 0, -146, 240, 320); PP.rect(0, HOR, 240, 320 - HOR, w.rd); for (let i = 0; i < 14; i++) { const d = ((i / 14 - run * .35) % 1 + 1) % 1, y = XY(0, d)[1], y2 = XY(0, Math.max(0, d - .035))[1]; PP.rect(0, y, 240, Math.max(1, y2 - y), '#ffffff12'); } g.fillStyle = '#2c2a4a'; g.beginPath(); const a = XY(-1.62, 1), b = XY(1.62, 1); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(260, 320); g.lineTo(-20, 320); g.fill(); (N() === 2 ? [0] : [-.5, .5]).forEach(o => { for (let i = 0; i < 12; i++) { const d = ((i / 12 - run * .35) % 1 + 1) % 1, p = XY(o, d), r = XY(o, Math.max(0, d - .05)); line(g, p[0], p[1], r[0], r[1], '#ffffffa0', Math.max(1, p[2] * 3)); } });
    [...Array(8)].map((_, i) => [((i / 8 - run * .35) % 1 + 1) % 1, i]).sort((a, b) => b[0] - a[0]).forEach(([d, i]) => { if (d < .03) return; [-1, 1].forEach(sd => { const [x, y, s] = XY(sd * 2.1, d), c = TV.COL[(i + (sd > 0 ? 2 : 0)) % 4]; if (i % 2) { const w2 = 30 * s, h = 46 * s; PP.box(x - w2 / 2, y - h, w2, h, '#3a3450', K); oe(g, x, y - h * .7, 7 * s, 7 * s, c); oe(g, x, y - h * .28, 10 * s, 10 * s, c); el(g, x, y - h * .28, 4 * s, 4 * s, K); } else { const h = 58 * s, b = Math.sin(T * 5 + i) * 2 * s; line(g, x + 5 * s, y - h + b, x + 5 * s, y - 8 * s, K, Math.max(1, 3 * s)); line(g, x + 5 * s, y - h + b, x + 16 * s, y - h + 9 * s + b, K, Math.max(1, 4 * s)); oe(g, x, y - 8 * s, 7 * s, 5 * s, c); } }); });
    const gate = i => { if (z < -.12) return; const [x, y, s] = XY(off(i), Math.max(-.1, z)), W = Math.max(24, (N() === 2 ? 88 : 74) * Math.min(1.05, s)), H = 84 * s, bad = EDU.tried.has(i), c = TV.fill(i); if (z < .02 && q.got) g.globalAlpha = Math.max(0, 1 + z * 8); PP.rect(x - W / 2, y - H, 5 * s, H, K); PP.rect(x + W / 2 - 5 * s, y - H, 5 * s, H, K); PP.rect(x - W / 2 + s, y - H, 3 * s, H, c); PP.rect(x + W / 2 - 4 * s, y - H, 3 * s, H, c); g.globalAlpha = 1; };
    if (!(z < -.1)) q.opts.forEach((_, i) => gate(i));
    band.forEach((c, i) => { const bx = px + ((i % 3) - 1) * 30, by = 298 + Math.floor(i / 3) * 14; EDU.put(kid(...CRW[c]), bx, by - Math.abs(Math.sin(run * 9 + i)) * 4, .55); }); el(g, px, 274, 18, 4, '#00000040'); EDU.put(kid('cat', '#ffd23f'), px, 246 - Math.abs(Math.sin(run * 9)) * 6 - hop * 20, 1);
    TV.head(q.Q, 44); const ns = N(); q.opts.forEach((o, i) => { const w2 = ns === 2 ? 108 : 72, x = ns === 2 ? [62, 178][i] : [44, 120, 196][i]; PP.box(x - w2 / 2, 72, w2, 30, TV.fill(i), K, i === lane ? '#fff' : '#ffffff40'); if (i === lane) PP.text('↓', x, 104, { a: 'c', s: 1.5, c: '#fff', sh: K }); TV.text(o, x, 74, w2 - 6, 26, { max: 1.5, c: EDU.tried.has(i) ? '#4a4a58' : K }); }); } }); }

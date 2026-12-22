/* Riddle Dragon - an original Pixel Pocket trivia game. Spell the answer to each riddle to feed the dragon. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, tiles = [], at = 0, chomp = 0, sad = 0, fly = [], fire = 0;
const drag = (o) => EDU.art('rdrg' + o, 96, 84, c => { const b = '#6ac85a', d = '#3a8a3a', y = '#ffe08a'; line(c, 30, 66, 8, 74, K, 13); line(c, 8, 74, 2, 62, K, 8); line(c, 30, 66, 8, 74, b, 10); line(c, 8, 74, 3, 64, b, 5); [[1, 54], [10, 60]].forEach(p => tri(c, [[p[0] - 1, p[1] + 9], [p[0] + 2, p[1] - 3], [p[0] + 8, p[1] + 7]], '#ff7a5a')); tri(c, [[34, 46], [10, 16], [46, 34]], K); tri(c, [[34, 44], [14, 20], [44, 34]], '#ff9a6a'); line(c, 32, 40, 18, 24, '#c85a3a', 2); oe(c, 42, 60, 20, 19, b); el(c, 46, 63, 12, 14, y); for (let i = 0; i < 4; i++) R(c, 37, 53 + i * 6, 20, 1, '#d8b04a'); oe(c, 32, 79, 8, 4, b); oe(c, 52, 79, 8, 4, b); line(c, 48, 44, 58, 32, K, 16); line(c, 48, 44, 58, 32, b, 13); oe(c, 62, 25, 17, 14, b); [[50, 10], [64, 8]].forEach(p => { tri(c, [[p[0] - 4, p[1] + 6], [p[0] - 2, p[1] - 8], [p[0] + 5, p[1] + 5]], K); tri(c, [[p[0] - 2, p[1] + 5], [p[0] - 1, p[1] - 5], [p[0] + 3, p[1] + 4]], '#fff4d0'); }); if (o) { oe(c, 78, 23, 13, 6, b); oe(c, 75, 38, 11, 5, b); R(c, 70, 28, 18, 8, '#8a2a3a'); el(c, 78, 35, 6, 2, '#ff7a90'); for (let i = 0; i < 4; i++) tri(c, [[72 + i * 4, 28], [75 + i * 4, 28], [73.5 + i * 4, 32]], '#fff'); } else { oe(c, 77, 30, 14, 9, b); R(c, 70, 34, 18, 1, K); tri(c, [[82, 35], [85, 35], [83.5, 39]], '#fff'); } R(c, 85, o ? 20 : 25, 2, 2, d); oe(c, 62, 20, 5, 6, '#fff'); R(c, 63, 18, 3, 5, K); R(c, 63, 18, 1, 1, '#fff'); el(c, 58, 32, 3, 2, '#ff9a9a'); });
const tap = i => { const t = tiles[i]; if (EDU.busy() || t.used || q.got) return; if (t.c === q.A[at]) { t.used = 1; fly.push({ c: t.c, x: t.x, y: t.y, i: at, k: 0 }); at++; PP.tone({ f: 420 + at * 60, d: .08, v: .14 }); if (at >= q.A.length) { q.got = 1; chomp = 1.6; EDU.ok(140, 130, q.id, { wait: 1.9, t: 'YUM! ' + q.A }); } } else { t.sh = .4; sad = .8; EDU.no(t.x, t.y, q.id, q.A + ' - ' + q.Q); } };
TV.start({ id: 'riddle-dragon', title: ['RIDDLE', 'DRAGON'], tint: ['#8af06a', '#ffb84a'], how: 'SOLVE THE RIDDLE AND TAP THE LETTERS IN ORDER', sayY: 21, rounds: (w, i, b) => b ? 7 : 5,
  worlds: [{ n: 'HATCHLING CAVE', sub: 'EASY RIDDLES', scene: sc('park', { gy: 172 }), d: `I HAVE HANDS BUT I CAN'T CLAP. WHAT AM I?|CLOCK
  I AM FULL OF KEYS BUT OPEN NO DOORS. WHAT AM I?|PIANO
  THE MORE YOU DRY WITH ME, THE WETTER I GET.|TOWEL
  I AM TALL WHEN YOUNG AND SHORT WHEN OLD, AND I GLOW.|CANDLE
  I FOLLOW YOU ALL DAY BUT VANISH IN THE DARK.|SHADOW
  I HAVE LOTS OF TEETH BUT I NEVER BITE.|COMB
  I FALL FROM THE SKY BUT NEVER GET HURT.|RAIN
  YOU MUST BREAK ME BEFORE YOU CAN EAT ME.|EGG
  I HAVE A SPINE AND PAGES BUT NO BONES.|BOOK
  I GO UP WHEN THE RAIN COMES DOWN.|UMBRELLA` }, { n: 'MOSSY DEN', sub: 'ANIMAL RIDDLES', scene: sc('jungle', { gy: 172 }), d: `I CARRY MY HOUSE ON MY BACK AND LEAVE A SILVER TRAIL.|SNAIL
  I WEAR STRIPES BUT I AM NOT A TIGER. I LOOK LIKE A HORSE.|ZEBRA
  I HANG UPSIDE DOWN TO SLEEP AND FLY AT NIGHT.|BAT
  I SPIN A TRAP FROM SILK AND WAIT.|SPIDER
  I WAS A TADPOLE ONCE. NOW I CROAK.|FROG
  I HAVE A POUCH BUT NO MONEY. I LOVE TO HOP.|KANGAROO
  I AM DRESSED IN BLACK AND WHITE AND SLIDE ON MY TUMMY.|PENGUIN
  I MAKE A DAM WITH MY TEETH AND TAIL.|BEAVER
  I AM A FISH SHAPED LIKE A CHESS KNIGHT.|SEAHORSE
  I SAY MY OWN NAME ALL SPRING LONG. I AM ALSO IN CLOCKS.|CUCKOO` }, { n: 'SMOKY LAIR', sub: 'THINGS AROUND YOU', scene: sc('dusk', { gy: 172 }), d: `I HAVE FOUR LEGS BUT NEVER WALK. YOU EAT DINNER ON ME.|TABLE
  I SHOW YOUR FACE BUT HAVE NO FACE OF MY OWN.|MIRROR
  I HAVE A NECK BUT NO HEAD. I HOLD DRINKS.|BOTTLE
  I HAVE AN EYE BUT I CAN'T SEE. I HELP YOU SEW.|NEEDLE
  I GET SMALLER EVERY TIME I TAKE A BATH.|SOAP
  I TRAVEL THE WORLD BUT STAY IN MY CORNER ON A LETTER.|STAMP
  I HAVE CITIES BUT NO HOUSES, AND RIVERS BUT NO WATER.|MAP
  I GO UP AND DOWN BUT I NEVER MOVE.|STAIRS
  I AM FULL OF HOLES BUT I HOLD WATER.|SPONGE
  I RUN ALL AROUND THE GARDEN BUT I NEVER MOVE.|FENCE` }, { n: 'STARRY PEAK', sub: 'NATURE RIDDLES', scene: sc('night', { gy: 172 }), d: `I HAVE A MOUTH BUT NEVER SPEAK, AND A BED BUT NEVER SLEEP.|RIVER
  I REPEAT EVERY WORD YOU SAY IN A CAVE.|ECHO
  I HAVE NO WINGS BUT I FLY. I HAVE NO EYES BUT I CRY.|CLOUD
  YOU CAN FEEL ME AND HEAR ME, BUT YOU CAN'T SEE ME BLOW.|WIND
  I AM WHITE AND COLD. NO TWO OF ME LOOK QUITE THE SAME.|SNOWFLAKE
  I CHANGE SHAPE ALL MONTH BUT I AM ALWAYS ROUND.|MOON
  I HAVE BARK BUT I NEVER BITE.|TREE
  I SLEEP FOR YEARS, THEN WAKE AND THROW FIRE.|VOLCANO
  I COME AFTER RAIN IN SEVEN COLOURS.|RAINBOW
  I HAVE FIVE POINTS IN PICTURES, BUT I AM A BALL OF FIRE.|STAR` }, { n: 'GOLDEN HOARD', sub: 'SNEAKY RIDDLES', scene: sc('cave', { gy: 172 }), d: `THE MORE YOU TAKE FROM ME, THE BIGGER I GET.|HOLE
  I BELONG TO YOU, BUT OTHERS USE ME MORE THAN YOU DO.|NAME
  SAY MY NAME AND I AM GONE.|SILENCE
  I AM ALWAYS COMING BUT I NEVER ARRIVE TODAY.|TOMORROW
  IF YOU SHARE ME, YOU NO LONGER HAVE ME.|SECRET
  THE MORE OF THESE YOU TAKE, THE MORE YOU LEAVE BEHIND.|FOOTSTEPS
  YOU CAN CATCH ME BUT YOU CAN'T THROW ME. ACHOO!|COLD
  FEED ME AND I LIVE. GIVE ME A DRINK AND I DIE.|FIRE
  I GO UP EVERY YEAR AND NEVER COME DOWN.|AGE
  YOU MUST KEEP ME AFTER YOU GIVE ME.|PROMISE` }],
  make(lv) { const [id, s] = TV.next(lv), [Q, a] = s.split('|'); q = TV.q = { id, Q, A: a, tell: a + ' - ' + Q }; const ex = Math.min(lv.i, 10 - a.length > 0 ? 10 - a.length : 0), bag = [...a], pool = [...'AEIOURSTLNDMP'].filter(c => !a.includes(c)); for (let i = 0; i < ex; i++) bag.push(pool.splice(EDU.ri(0, pool.length - 1), 1)[0]); at = 0; if (lv.i < 1) at = 1; fly = []; const l = at ? (bag.splice(0, 1), bag) : bag, n = l.length, per = n > 5 ? Math.ceil(n / 2) : n, w = Math.min(40, 226 / per); tiles = EDU.shuf(l).map((c, i) => { const r = Math.floor(i / per), k = r ? n - per : Math.min(per, n); return { c, x: 120 + (i % per - (k - 1) / 2) * w, y: (n > per ? 256 : 272) + r * 38, w: w - 4 }; }); chomp = 0; },
  auto() { const i = tiles.findIndex(t => !t.used && t.c === q.A[at]); if (i >= 0) tap(i); }, update(dt) { T += dt; chomp = Math.max(0, chomp - dt); sad = Math.max(0, sad - dt); tiles.forEach(t => { if (t.sh) t.sh = Math.max(0, t.sh - dt); }); fly.forEach(f => f.k = Math.min(1, f.k + dt * 5)); if (!q.got && !EDU.busy()) for (let c = 65; c < 91; c++) if (PP.hit('Key' + String.fromCharCode(c))) { const s = String.fromCharCode(c), i = tiles.findIndex(t => !t.used && t.c === s); if (i >= 0) tap(i); } },
  hero(x, y, t) { EDU.put(drag(Math.sin(t * 2) > .5 ? 1 : 0), x, y - 16 + Math.sin(t * 2) * 2, 1); },
  render() { const g = EDU.g(), n = q.A.length, w = Math.min(28, 220 / n); PP.rect(0, 238, 240, 82, '#1a1a2a90'); EDU.panel(8, 22, 224, 70, '#fff4d0'); TV.text(q.Q, 120, 27, 210, 60, { max: 2 }); EDU.put(drag(chomp > .5 && Math.sin(T * 18) > 0 ? 1 : 0), 120 + (sad ? Math.sin(T * 40) * 2 : 0), 152 + Math.sin(T * 2.4) * 1.5 - (chomp ? Math.abs(Math.sin(T * 9)) * 8 : 0), 1.15); if (chomp > .4) for (let i = 0; i < 3; i++) el(g, 184 + i * 14 + (T * 60) % 12, 128 + Math.sin(T * 14 + i) * 5, 6 + i * 2, 5 + i, ['#ffe66a', '#ffb03c', '#ff6a3a'][i]);
    [...q.A].forEach((c, i) => { const x = 120 + (i - (n - 1) / 2) * w; PP.box(x - w / 2 + 1, 206, w - 2, 28, i < at ? '#ffe08a' : '#ffffff70', K); const f = fly.find(o => o.i === i); if (i < at) { const k = f ? f.k : 1; PP.text(c, TV.lerp(f ? f.x : x, x, k) + .5, TV.lerp(f ? f.y - 8 : 213, 213, k), { a: 'c', s: w < 24 ? 1.5 : 2, c: K }); } });
    tiles.forEach((t, i) => { if (t.used) return; const s = t.sh ? Math.sin(t.sh * 50) * 3 : 0; PP.rect(t.x - t.w / 2 + 2 + s, t.y - 14, t.w, 33, '#00000060'); PP.box(t.x - t.w / 2 + s, t.y - 17, t.w, 33, t.sh ? '#ff9a8a' : TV.COL[i % 4], K, '#ffffff80'); PP.text(t.c, t.x + s + .5, t.y - 9, { a: 'c', s: 2.5, c: K }); if (PP.tapped(t.x - t.w / 2 - 2, t.y - 19, t.w + 4, 37)) tap(i); }); } }); }

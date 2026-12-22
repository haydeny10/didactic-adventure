/* Kitchen Catch - an original Pixel Pocket trivia game. Slide the chef under the right answer and let the wrong ones fall. */
{ const { R, oe, el, tri, line, K } = EDU, sc = TV.scene; let q = {}, T = 0, cx = 120, fall = [], got = [], sq = 0;
const chef = () => EDU.art('kchef', 66, 82, c => { oe(c, 33, 8, 8, 7, '#fff'); oe(c, 24, 12, 7, 6, '#fff'); oe(c, 42, 12, 7, 6, '#fff'); el(c, 33, 12, 12, 7, '#fff'); R(c, 21, 14, 25, 10, K); R(c, 22, 14, 23, 9, '#f4f4fa'); c.drawImage(TV.buddy('pig', '#ffffff'), 3, 16); });
const lanes = n => n === 2 ? [66, 174] : [44, 120, 196];
const pick = i => { const f = fall[i]; if (!f) return; const r = TV.hit(i, f.x, 214, { wait: 1.3, t: 'YUM!' }); if (r > 0) { got.push(q.opts[i]); sq = 1; } if (r < 0) { f.gone = 1; PP.burst(f.x, 214, 16, ['#b8c84a', '#8a9a3a'], 70, .5); } };
TV.start({ id: 'kitchen-catch', title: ['KITCHEN', 'CATCH'], tint: ['#ff8a6a', '#ffe66a'], how: 'SLIDE TO CATCH THE RIGHT ANSWER', wide: 'in', max: 3, pick, begin() { cx = 120; got = []; },
  worlds: [{ n: 'BREAKFAST BAR', sub: 'WHERE FOOD COMES FROM', scene: sc('park'), d: `WHAT IS BREAD MADE FROM?|FLOUR|CHEESE|HONEY|EGGSHELL
  WHAT IS CHEESE MADE FROM?|MILK|FLOUR|APPLES|RICE
  WHERE DO POTATOES GROW?|UNDERGROUND|ON TREES|IN THE SEA|ON BUSHES
  WHAT ARE CHIPS MADE FROM?|POTATOES|CARROTS|BREAD|CORN
  WHICH INSECT GIVES US HONEY?|BEE|ANT|MOTH|FLY
  WHAT IS A RAISIN BEFORE IT IS DRIED?|GRAPE|CHERRY|PLUM|OLIVE
  WHAT IS POPCORN MADE FROM?|CORN|RICE|WHEAT|BEANS
  WHAT GIVES US EGGS FOR BREAKFAST?|HENS|COWS|SHEEP|PIGS
  WHAT IS KETCHUP MADE FROM?|TOMATOES|CARROTS|BERRIES|PEPPERS
  WHERE DO APPLES GROW?|ON TREES|UNDERGROUND|ON VINES|IN PONDS` }, { n: 'SOUP STATION', sub: 'FRUIT AND VEG', scene: sc('jungle'), d: `WHICH OF THESE IS A ROOT?|CARROT|LETTUCE|PEA|APPLE
  WHICH FRUIT WEARS ITS SEEDS OUTSIDE?|STRAWBERRY|BANANA|APPLE|MELON
  WHAT MAKES YOU CRY WHEN YOU CUT IT?|ONION|POTATO|CELERY|PEAR
  A PRUNE IS A DRIED WHAT?|PLUM|GRAPE|FIG|PEACH
  WHICH VEGETABLE LOOKS LIKE A TINY TREE?|BROCCOLI|CARROT|LEEK|BEAN
  WHAT ARE PICKLES USUALLY MADE FROM?|CUCUMBERS|PEAS|BANANAS|CORN
  WHICH FRUIT IS VERY SOUR AND YELLOW?|LEMON|BANANA|MANGO|PEAR
  A MUSHROOM IS A KIND OF WHAT?|FUNGUS|FRUIT|NUT|ROOT
  WHICH IS A BEAN?|SOY|KIWI|BEETROOT|LEMON
  WHAT DO WE CALL THE SKIN OF AN ORANGE?|PEEL|SHELL|CRUST|BARK` }, { n: 'WORLD KITCHEN', sub: 'FOOD AROUND THE WORLD', scene: sc('dusk'), d: `WHERE DID SUSHI AS WE KNOW IT COME FROM?|JAPAN|ITALY|MEXICO|EGYPT
  WHICH COUNTRY GAVE US PIZZA MARGHERITA?|ITALY|INDIA|CHINA|BRAZIL
  WHERE DO TACOS COME FROM?|MEXICO|FRANCE|JAPAN|KENYA
  WHERE IS KIMCHI A FAVOURITE?|KOREA|SPAIN|CANADA|PERU
  WHERE DID CROISSANTS BECOME FAMOUS?|FRANCE|CHINA|CHILE|GHANA
  PAELLA IS A RICE DISH FROM WHERE?|SPAIN|RUSSIA|JAPAN|IRELAND
  WHERE IS HAGGIS A NATIONAL DISH?|SCOTLAND|GREECE|INDIA|CUBA
  FETA CHEESE COMES FROM WHERE?|GREECE|MEXICO|KOREA|KENYA
  WHERE DO PIEROGI DUMPLINGS COME FROM?|POLAND|BRAZIL|EGYPT|JAPAN
  WHAT IS TOFU MADE FROM?|SOYBEANS|FISH|RICE|EGGS` }, { n: 'HEALTHY HATCH', sub: 'WHAT FOOD DOES', scene: sc('beach'), d: `WHICH MINERAL HELPS BUILD BONES?|CALCIUM|SALT|SUGAR|GOLD
  WHAT DOES PROTEIN HELP YOUR BODY DO?|GROW AND REPAIR|FLOAT|CHANGE COLOUR|SLEEP LESS
  ORANGES ARE WELL KNOWN FOR WHICH VITAMIN?|VITAMIN C|VITAMIN D|VITAMIN K|VITAMIN Z
  WHAT SHOULD YOU DRINK MOST?|WATER|SOFT DRINK|SYRUP|COFFEE
  WHY WASH YOUR HANDS BEFORE EATING?|TO GET RID OF GERMS|TO WARM THEM|TO SMELL NICE|TO DRY THEM
  WHERE SHOULD MILK BE KEPT?|IN THE FRIDGE|ON THE WINDOW|IN THE CAR|UNDER THE BED
  WHAT DOES FIBRE HELP YOU DO?|DIGEST FOOD|SEE COLOURS|HEAR WELL|GROW TALLER FAST
  WHICH FOOD GIVES YOU LOTS OF PROTEIN?|BEANS|LETTUCE|JELLY|SUGAR
  WHY IS SUGAR BAD FOR TEETH?|GERMS TURN IT TO ACID|IT IS TOO COLD|IT IS SHARP|IT IS STICKY PAINT
  BREAD, RICE AND PASTA GIVE YOU WHAT?|ENERGY|METAL|OXYGEN|LIGHT` }, { n: 'CHEF SCHOOL', sub: 'KITCHEN SCIENCE', scene: sc('city'), d: `WHAT MAKES BREAD DOUGH RISE?|YEAST|SALT|PEPPER|OIL
  WHAT DOES WATER TURN INTO WHEN IT BOILS?|STEAM|ICE|OIL|SMOKE
  WHAT DO YOU GET WHEN YOU CHURN CREAM?|BUTTER|YOGHURT|CUSTARD|FLOUR
  WHAT DOES SIMMER MEAN?|COOK GENTLY|FREEZE|CHOP UP|BURN
  WHAT DO CHEFS USE TO FLATTEN DOUGH?|ROLLING PIN|WHISK|LADLE|SIEVE
  WHAT DOES A WHISK DO?|MIXES IN AIR|CUTS MEAT|PEELS FRUIT|BOILS WATER
  CHOCOLATE IS MADE FROM WHICH BEAN?|CACAO|COFFEE|KIDNEY|BROAD
  WHAT DOES A COLANDER DO?|DRAINS WATER|CHOPS NUTS|MELTS BUTTER|TOASTS BREAD
  WHAT HAPPENS TO AN EGG WHEN IT IS HEATED?|IT GOES SOLID|IT MELTS|IT FREEZES|IT TURNS BLUE
  WHAT SPICE COMES FROM TREE BARK?|CINNAMON|PEPPER|MUSTARD|GINGER` }],
  asked(o, lv) { q = o; fall = lanes(o.opts.length).map((x, i) => ({ x, y: 130 - [0, 22, 10][i], v: 24 + lv.i * 5 + (lv.w || 0) * 2, gone: 0 })); }, auto() { const f = fall[q.v]; cx = f.x; pick(q.v); },
  update(dt, w) { T += dt; sq = Math.max(0, sq - dt * 3); const P = PP.ptr; if (P.down && (P.out || P.y > 78)) cx += (Math.max(30, Math.min(210, P.x)) - cx) * Math.min(1, dt * 14); if (PP.left()) cx -= 150 * dt; if (PP.right()) cx += 150 * dt; cx = Math.max(30, Math.min(210, cx)); if (w || q.got) return; fall.forEach((f, i) => { if (f.gone) return; f.y += f.v * dt; if (f.y > 204 && f.y < 226 && Math.abs(f.x - cx) < 34) pick(i); else if (f.y > 330) f.y = 80; }); },
  hero(x, y, t) { EDU.put(chef(), x, y - 16, 1); },
  render() { const g = EDU.g(), B = EDU.busy(); PP.rect(0, 262, 240, 58, '#d88a5a'); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) PP.rect(i * 20, 262 + j * 20, 20, 20, '#c87848'); PP.rect(0, 260, 240, 3, K);
    fall.forEach((f, i) => { if (f.gone || q.got && i === q.v) return; if (q.got) f.y += 5; const w = q.opts.length === 2 ? 98 : 72, x = f.x, y = f.y; el(g, x, 268, 16, 3, '#00000028'); line(g, x - w / 2 + 6, y - 12, x, y - 34, K); line(g, x + w / 2 - 6, y - 12, x, y - 34, K); oe(g, x, y - 34, 18, 9, TV.COL[i]); PP.rect(x - 19, y - 33, 38, 5, TV.COL[i]); for (let k = -2; k < 3; k++) PP.rect(x + k * 8, y - 42 + Math.abs(k), 1, 13, '#00000030'); PP.rect(x - 19, y - 28, 38, 1, K); PP.box(x - w / 2, y - 14, w, 30, '#fff', K, '#fff'); TV.text(q.opts[i], x, y - 12, w - 6, 26, { max: 1.5 }); });
    TV.head(q.Q); EDU.put(chef(), cx, 266, 1, { sx: 1 + sq * .1, sy: 1 - sq * .1 }); const py = 226; PP.box(cx - 30, py, 60, 9, '#8a94a8', K, '#d8e0f0'); PP.box(cx - 25, py + 8, 50, 6, '#6a7488', K); if (q.got) { TV.text(q.opts[q.v], cx < 60 ? 60 : cx > 180 ? 180 : cx, py - 22, 110, 18, { max: 2, c: '#fff', sh: K }); }
    if (B && !q.got) return; PP.text('CAUGHT ' + got.length, 6, 308, { c: '#fff', sh: K }); } }); }

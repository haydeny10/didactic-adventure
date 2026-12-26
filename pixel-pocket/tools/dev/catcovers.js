/* Draws a cover picture for every category page: node pixel-pocket/tools/dev/catcovers.js [slugs]
   -> site/thumbs/cat/<slug>.webp (wide, top of the page), <slug>-s.webp (small card), <slug>.jpg (share picture)
   A line is: slug: [place, where along it, time, weather, things]. Things stand in a row, the first one in the middle, the next to its right, then left and so on. Small cards show the first three.
   The look (smooth characters, soft background, thick round lettering) is the same as the game covers: the painting tools are borrowed from covers.js.
   knight:cheer = person and pose | horse = animal | knight+horse = riding | ^dragonred = in the air | anything else = a picture from the library */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../../originals/'), OUT = path.join(__dirname, '../../site/thumbs/cat/');
const S = {
  'learning-games': ['classroom', 60, '', '', 'teacher:point student:cheer kidpurple:wave bookstack globestand ^planetblue'],
  'trivia-games': ['library', 20, '', '', 'librarian:point kidgreen:cheer wizard:idle trophygold bookstack ^question ^exclaim'],
  'puzzle-games': ['bedroom', 40, '', '', 'jigsawpiece toyblocks kidpurple:cheer hourglass robotguy:idle ^question'],
  'logic-puzzles': ['laboratory', 60, '', '', 'scientist:point robotguy:idle jigsawpiece detective:idle hourglass ^question'],
  'arcade-games': ['nightcity', 30, '', '', 'gamepad kidcap:cheer robotguy:dance alienpurple coinstack ^spacefighter ^alienfighter'],
  'strategy-games': ['battlement', 60, '', '', 'king:point chessknightwhite chessknightblack knight:idle archer:idle'],
  'skill-games': ['fairground', 90, '', '', 'archer:hit archerytarget acrobat:cheer bowlingpin spinningtop ^balloonred'],
  'shooter-games': ['space', 240, '', '', '^spacefighter ^alienfighter ^mothership ^asteroidbig ^boomhuge'],
  'classic-games': ['livingroom', 60, '', '', 'chesskingwhite chessqueenblack dicered#4 draughtkingred pawnblue dominoblock'],
  'platformer-games': ['skyislands', 20, '', '', 'kidcap:jump coinbig slimeblue foxred:jump mushroomred'],
  'board-games': ['livingroom', 200, '', '', 'chessknightwhite dicewhite#4 chesskingblack pawnred pawnyellow draughtkingwhite'],
  'sports-games': ['suburb', 40, '', '', 'footballblue:hit football tennisstar:hit hoopster:cheer cricketer:hit trophygold ^volleyball'],
  'adventure-games': ['ruinsjungle', 30, '', '', 'explorer:point knight+horse archaeologist:idle treasuresunk lionfull ^parrotgreen'],
  'card-games': ['throneroom', 60, '', '', 'cardaspades cardkhearts cardqdiamonds cardjoker cardbackblue'],
  'racing-games': ['fairground', 260, 'sunset', '', 'racecar racedriver:cheer finishflag motorbike gokart'],
  'pixel-games': ['kingdom', 40, '', '', 'knight:cheer slimeblue trex wizard:hit coinbig'],
  'cat-games': ['village', 120, '', '', 'catorange kitten catblack catsiamese yoyo ^butterflyblue'],
  'two-player-games': ['suburb', 250, '', '', 'footballred:hit footballblue:hit- football kidgreen:cheer kidpurple:cheer chesskingwhite'],
  'space-games': ['moonsurface', 60, '', '', 'astronaut:wave moonlander alienpurple moonrover ^spaceshuttle ^planetringsgold'],
  'relaxing-games': ['beach', 60, 'sunset', '', 'catorange:sleep gardener:idle potsunflower beachhut dogbrown:sleep ^butterflyorange'],
  'idle-games': ['cave', 60, '', '', 'miner:hit goldpile cartgems orediamond minercandlehat'],
  'survival-games': ['forest', 60, 'night', 'fireflies', 'campfire camper:idle tentgreen zombie:walk wolfgrey'],
  'animal-games': ['savanna', 60, '', '', 'elephantfull giraffefull lionfull zebrafull koalafull ^toucan'],
  '3d-games': ['spaceship', 60, '', '', 'puzzlecube robotguy:cheer toyblocks astronaut:idle ^planetgaspurple'],
  'brain-games': ['laboratory', 200, '', '', 'bossbrain scientist:cheer puzzlecube chessknightwhite ^energybolt'],
  'kids-games': ['fairground', 60, '', '', 'kidpurple:cheer kidgreen:cheer unicorn teddybear wheelgirl:wave ^balloonbunch'],
  'car-games': ['city', 60, '', '', 'carred taxi hotrod policecar jeepgreen'],
  'ball-games': ['suburb', 90, '', '', 'basketball volleyball football hoopster:cheer tennisball bowlingball'],
  'jumping-games': ['mountains', 60, '', '', 'kangaroo:jump rabbitfull:jump kidgreen:jump frogfull ^cloudwhite'],
  'fighting-games': ['dungeonhall', 60, '', '', 'knight:hit orcguard:hit- prizefighter:hit karatekid:hit skullbone'],
  'magic-games': ['kingdom', 200, 'night', 'sparkles', 'wizard:hit cauldronbubble witch:hit fairy+unicorn crystalpink'],
  'building-games': ['village', 320, '', '', 'builder:hit bulldozer toyblocks builderwoman:cheer cranetruck'],
  'management-games': ['city', 200, '', '', 'shopkeeper:wave cashregister cafeshop chef:idle moneybag'],
  'casual-games': ['candyland', 60, '', '', 'cupcake kidpurple:wave gummybear donutpink catorange ^balloonpink'],
  'pixel-pocket-originals': ['farm', 30, '', '', 'robotguy:cheer trex pirate:cheer cowgirl+pony wizard:wave ^airballoon'],
  'solitaire-games': ['livingroom', 330, '', '', 'cardahearts cardkspades card10diamonds cardbackred cardqclubs'],
  'word-games': ['library', 180, '', '', 'student:point bookstack scroll postie:idle envelope ^speechbubble'],
  'math-games': ['classroom', 220, '', '', 'teacher:point badgemath student:cheer dicewhite#5 toyblocks'],
  'cooking-games': ['kitchen', 30, '', '', 'chef:cheer pancakes baker:idle pizza soupbowl'],
  'farm-games': ['farm', 330, '', '', 'farmer:idle cowfull tractor pigfull chickenfull ^bumblebee'],
  'water-games': ['harbour', 200, '', '', 'sailor:wave pirateship dolphin crabred shipcaptain:idle ^seagull'],
  'winter-games': ['snowfield', 30, 'day', 'snow', 'snowman skier:cheer penguinfull polarbear sleigh'],
  'one-button-games': ['nightcity', 200, '', '', 'btnplay kidcap:jump robottoy ninja:jump coinbig'],
  'dice-games': ['throneroom', 200, '', '', 'dicered#4 dicewhite#5 diceblue#2 dicegold#3 jester:cheer'],
  'tower-defense-games': ['battlement', 200, '', '', 'stonetower archer:hit knight:hit slimeblue orcguard:walk- ^dragonred'],
  'pirate-games': ['beach', 320, '', '', 'pirate:cheer treasuresunk pirateship parrotgreen crabred'],
  'tycoon-games': ['fairground', 400, '', '', 'carousel moneybag ferriswheel ringmaster:wave icecreamstand ^balloonbunch'],
  'dinosaur-games': ['volcanoland', 60, '', '', 'trex stegosaurus babydino triceratops dinoegg ^pterodactyl'],
  'train-games': ['mountains', 300, '', '', 'steamengine traincarriage boxcar dieselengine signpost'],
  'fishing-games': ['harbour', 30, '', '', 'fisherman:hit fishcooked rowboat goldfish catorange ^seagull'],
  'football-games': ['suburb', 420, '', '', 'footballred:hit football goalnet footballblue:cheer goalkeeper:cheer'],
  'golf-games': ['mountains', 420, '', '', 'golfer:hit golfball windmill koalafull beaver'],
  'physics-games': ['suburb', 520, '', '', 'toyblocks spinningtop cranetruck magnet bowlingball ^balloonblue'],
  'robot-games': ['spaceship', 220, '', '', 'robotguy:cheer robottoy robodog robotmaid:wave robotarm ^deliverydrone'],
  'spooky-games': ['graveyard', 30, '', '', 'ghostcute jackolantern witch:hit cauldronbubble mummywrap ^batblack'],
  'flying-games': ['skyislands', 330, '', '', '^biplanered ^airballoon ^helicopter ^jetliner ^eagle'],
  'drawing-games': ['classroom', 400, '', '', 'easel artist:hit paintset crayons kidgreen:cheer'],
  'music-games': ['nightcity', 420, '', '', 'rockstar:hit popsinger:cheer drumtoy electricguitar dj:dance ^notedouble'],
  'hidden-object-games': ['bedroom', 220, '', '', 'detective:point magnifier toychest bookstack catblack ^question'],
  'marble-games': ['livingroom', 460, '', '', 'marblesbag kidpurple:point toyblocks spinningtop yoyo'],
  'knight-games': ['kingdom', 420, '', '', 'knight+horse castle princess:wave dragonred paladin:hit'],
  'phone-games': ['suburb', 160, '', '', 'phonesmart kidcap:cheer mum:wave gamepad catorange'],
  'all-games': ['fairground', 520, '', '', 'kidpurple:cheer trex knight+horse robotguy:cheer pirate:cheer ^airballoon'],
  'new-games': ['farm', 180, '', '', 'giftred kidgreen:cheer sealstar giftblue robotguy:wave ^shootingstar']
};
const want = process.argv.slice(2), todo = Object.fromEntries(Object.entries(S).filter(([k]) => !want.length || want.includes(k)));
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => /Canvas2D/.test(m.text()) || console.log(m.text())); await p.setContent('<body>');
  const cs = fs.readFileSync(path.join(__dirname, 'covers.js'), 'utf8'), extras = JSON.parse(/const extras = (".*");/.exec(cs)[1]), kit = cs.slice(cs.indexOf('const Z = 3, W = 320'), cs.indexOf('window.cover = (id, s)'));
  await p.addScriptTag({ content: ['kit.js', 'sprites.js', 'sprites2.js', 'sprites3.js', 'places.js', 'letters.js'].map(f => fs.readFileSync(R + f, 'utf8')).join('\n') + ';Object.assign(window,{PP,SPR,PLACE,LET});' + extras });
  await p.evaluate(async () => { await document.fonts.load('900 40px PPClear'); await document.fonts.ready; window.IMG = {}; });
  const out = await p.evaluate(([S, kit]) => { const T = new Function(kit + ';return { cv, box, big, flat, ring, pic, plan, name, shift, INK };')(), { cv, box, big, flat, ring, pic, plan, name, INK } = T, res = {};
    const LOOK = ['gold', 'candy', 'ocean', 'jungle', 'royal', 'fire', 'bubble', 'sporty'];
    /* w, h: the finished size; max: how many stand on the ground */
    const paint = (id, spec, w, h, max, title) => { const [bg, x, time, wx, things] = spec, c = cv(w, h), g = c.g, k0 = Math.max(w / 320, h / 200), pw = w / k0, ph = h / k0, B = cv(w, h);
      B.g.save(); B.g.scale(k0, k0); PLACE.paint(B.g, bg, { w: Math.ceil(pw), h: Math.ceil(ph), x, time: time || 'day', t: 3, clean: true }); if (wx) PLACE.weather(B.g, wx, 3, Math.ceil(pw), Math.ceil(ph)); B.g.restore(); g.save(); g.filter = 'blur(3px) saturate(1.35) contrast(1.04)'; g.drawImage(B, -8, -6, w + 16, h + 12); g.restore();
      const top = title ? 150 : h * .07, base = h - h * .035, room = base - top, cx = w / 2, cy = top + room * .55;
      g.save(); g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + .1; g.fillStyle = 'rgba(255,250,220,.55)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); g.lineTo(cx + Math.cos(a + .18) * w, cy + Math.sin(a + .18) * w); g.fill(); } g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(cx, cy, 10, cx, cy, h * .85); q.addColorStop(0, 'rgba(255,248,210,.62)'); q.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.restore();
      const v = g.createRadialGradient(cx, h * .55, h * .5, cx, h * .55, w * .72); v.addColorStop(0, 'rgba(20,8,60,0)'); v.addColorStop(1, 'rgba(20,8,60,.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
      const get = t => { let flip = 0; if (/[-+]$/.test(t)) { flip = t.endsWith('-'); t = t.slice(0, -1); } const n = t.split(/[:#]/)[0], p0 = pic(SPR.HEROES[n] || SPR.BEASTS[n] || t.includes('+') ? (SPR.BEASTS[n] && !t.includes(':') ? n + ':walk' : t) : t); if (!p0) { console.log(id, 'no picture called', t); return 0; } const [, , a, b] = box(p0); return { p0, a, b, flip }; };
      const L = things.split(' '), air = L.filter(t => t[0] === '^').map(t => get(t.slice(1))).filter(Boolean), all = L.filter(t => t[0] !== '^').map(get).filter(Boolean), row = all.slice(0, max);
      const put = (o, X, Y, k, star, up) => { let im = big(o.p0, k); if (o.flip) { const m = cv(im.width, im.height); m.g.translate(im.width, 0); m.g.scale(-1, 1); m.g.drawImage(im, 0, 0); im = m; } const x0 = X - im.width / 2, y0 = up ? Y - im.height / 2 : Y - im.height, e = h / 720 * (star ? 1.25 : 1.1); if (!up) { g.save(); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(14,8,48,.5)'; g.beginPath(); g.ellipse(X, Y - 2, im.width * .46, Math.max(7, im.width * .06), 0, 0, 7); g.fill(); g.restore(); } g.save(); g.filter = 'blur(7px)'; g.globalAlpha = .42; g.drawImage(flat(im, INK), x0 + 5, y0 + 9); g.restore(); if (star) ring(g, im, x0, y0, '#fff', Math.max(5, 11 * e)); ring(g, im, x0, y0, INK, Math.max(2.6, 5.4 * e)); const M = cv(im.width, im.height); M.g.drawImage(im, 0, 0); M.g.globalCompositeOperation = 'source-atop'; const u = M.g.createLinearGradient(0, 0, 0, im.height); u.addColorStop(0, 'rgba(255,250,220,.2)'); u.addColorStop(.4, 'rgba(255,250,220,0)'); u.addColorStop(.62, 'rgba(40,10,90,0)'); u.addColorStop(1, 'rgba(40,10,90,.24)'); M.g.fillStyle = u; M.g.fillRect(0, 0, im.width, im.height); g.drawImage(M, x0, y0); };
      if (!row.length) { const F = air.slice(0, w < h * 2 ? 3 : 5), n = F.length, ord = F.map((o, i) => ({ o, s: !i, X: cx + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * w * (n > 3 ? .215 : .33) : 0), Y: cy + (i ? (i % 2 ? -1 : 1) * room * .13 : 0) })); ord.reverse().forEach(q => { const t = room * (q.s ? .86 : .56); put(q.o, q.X, q.Y, Math.min(t / q.o.b, w * (n > 3 ? .3 : .52) * (q.s ? 1 : .7) / q.o.a), q.s, 1); }); }
      else { /* the first stands in front in the middle, the rest a little smaller beside and behind it */ const small = w < h * 1.6, star = row[0], sk = Math.min(room / star.b, w * (small ? .56 : .3) / star.a), sw = star.a * sk, side = [[], []]; row.slice(1).forEach((o, i) => side[i % 2].push(o)); const at = []; side.forEach((l, s) => { const free = w / 2 - sw * .42, n = l.length; let ks = l.map((o, i) => Math.min(room * (.74 - i * .05) / o.b, w * .4 / o.a)); const need = l.reduce((a, o, i) => a + o.a * ks[i], 0), f = Math.min(1, free * (small ? 1.22 : 1.04) / need); ks = ks.map(k => k * Math.max(f, .62)); let X = sw * .42; const extra = Math.max(0, free - l.reduce((a, o, i) => a + o.a * ks[i], 0)) / (n + 1); l.forEach((o, i) => { X += extra; const ww = o.a * ks[i]; at.push({ o, X: cx + (s ? -1 : 1) * (X + ww / 2), k: ks[i], i }); X += ww; }); });
        air.slice(0, small ? 1 : 2).forEach((o, i) => { const kA = Math.min(room * .3 / o.b, w * .13 / o.a) * (small ? 1.25 : 1); put(o, i ? w * .1 : w * .9, top + room * (small ? .16 : .15), kA, 0, 1); });
        at.sort((a, b) => b.i - a.i).forEach(q => put(q.o, q.X, base - h * .025, q.k)); put(star, cx, base, sk, 1); }
      if (title) { const P = plan(title); let z = P.z, K = title.replace(/ /g, '').length; const one = { ls: [title.toUpperCase()], z: [Math.min(128, 860 / (K * .74 + 1))] }; name(g, one, LOOK[[...id].reduce((a, q) => a + q.charCodeAt(0), 0) % LOOK.length], id); g.font = '900 25px PPClear'; const u = 'pixelpocketgames.com', uw = g.measureText(u).width + 34; g.fillStyle = INK; g.beginPath(); g.roundRect(w - uw - 14, h - 52, uw, 38, 19); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(u, w - uw + 3, h - 25); }
      return c.toDataURL('image/png'); };
    for (const k in S) { const [spec, nm] = S[k]; res[k] = paint(k, spec, 960, 324, 5); res[k + '-s'] = paint(k, spec, 768, 576, 3); res[k + '-share'] = paint(k, spec, 960, 504, 5, nm); } return res; }, [Object.fromEntries(Object.entries(todo).map(([k, v]) => [k, [v, ({ 'all-games': 'Free games', '3d-games': '3D games', 'two-player-games': '2 player games', 'pixel-pocket-originals': 'Our own games', 'math-games': 'Maths games' })[k] || k.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())]])), kit]);
  const DIR = process.env.OUT ? process.env.OUT + '/' : OUT; fs.mkdirSync(DIR, { recursive: true }); fs.mkdirSync('/tmp/cats', { recursive: true }); for (const n in out) fs.writeFileSync(`/tmp/cats/${n}.png`, Buffer.from(out[n].split(',')[1], 'base64')); await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
import sys
for n in sys.argv[2:]:
    im = Image.open(f'/tmp/cats/{n}.png').convert('RGB')
    if n.endswith('-share'): im.save(f'{sys.argv[1]}{n[:-6]}.jpg', quality=84, optimize=True)
    else:
        if n.endswith('-s'): im = im.resize((384, 288), Image.LANCZOS)
        im.save(f'{sys.argv[1]}{n}.webp', 'WEBP', quality=86, method=6)
`, DIR, ...Object.keys(out)]); console.log(Object.keys(todo).length, 'categories drawn'); })();

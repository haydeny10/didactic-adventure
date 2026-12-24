/* Draws a cover picture for every category page: node pixel-pocket/tools/dev/catcovers.js [slugs]
   -> site/thumbs/cat/<slug>.webp (wide, top of the page), <slug>-s.webp (small card), <slug>.jpg (share picture)
   A line is: slug: [place, where along it, time, weather, things]. Things stand in a row, the first one in the middle, the next to its right, then left and so on. Small cards show the first three.
   knight:cheer = person and pose | horse = animal | knight+horse = riding | ^dragonred = in the air | anything else = a picture from the library */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), R = path.join(__dirname, '../../originals/'), OUT = path.join(__dirname, '../../site/thumbs/cat/');
const S = {
  'learning-games': ['classroom', 60, '', '', 'teacher:point student:cheer kidpurple:wave bookstack globestand ^planetblue'],
  'trivia-games': ['library', 20, '', '', 'librarian:point kidgreen:cheer wizard:idle trophygold bookstack ^question ^exclaim'],
  'puzzle-games': ['bedroom', 40, '', '', 'puzzlecube jigsawpiece kidpurple:cheer toyblocks robotguy:idle ^question'],
  'logic-puzzles': ['laboratory', 60, '', '', 'scientist:point robotguy:idle puzzlecube detective:idle hourglass ^question'],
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
  'marble-games': ['livingroom', 460, '', '', 'marblesbag kidpurple:point tokenblue spinningtop crystalblue'],
  'knight-games': ['kingdom', 420, '', '', 'knight+horse castle princess:wave dragonred paladin:hit'],
  'phone-games': ['suburb', 160, '', '', 'phonesmart kidcap:cheer mum:wave gamepad catorange'],
  'all-games': ['fairground', 520, '', '', 'kidpurple:cheer trex knight+horse robotguy:cheer pirate:cheer ^airballoon'],
  'new-games': ['farm', 180, '', '', 'giftred kidgreen:cheer sealstar giftblue robotguy:wave ^shootingstar']
};
const want = process.argv.slice(2), todo = Object.fromEntries(Object.entries(S).filter(([k]) => !want.length || want.includes(k)));
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => /Canvas2D/.test(m.text()) || console.log(m.text())); await p.setContent('<body>'); await p.addScriptTag({ content: ['sprites.js', 'sprites2.js', 'sprites3.js', 'places.js', 'letters.js'].map(f => fs.readFileSync(R + f, 'utf8')).join('\n') + ';Object.assign(window,{SPR,PLACE,LET})' });
  const out = await p.evaluate(S => { const box = {}, bounds = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 999, x1 = 0, y0 = 999, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; }, img = t => { let flip = 0; if (/[-+]$/.test(t)) { flip = t.endsWith('-'); t = t.slice(0, -1); } let c; if (t.includes('+')) c = SPR.ride(...t.split('+'), 0); else { const [n, q] = t.split(/[:#]/); if (SPR.HEROES[n]) c = SPR.hero(n, q || 'idle', q === 'cheer' || q === 'hit' || q === 'wave' ? 1 : 0); else if (SPR.BEASTS[n]) c = SPR.beast(n, q || 'walk', 0); else if (SPR.S[n]) c = SPR.get(n, n.startsWith('boom') ? 3 : +q || 0); else return null; } const B = bounds(c), o = document.createElement('canvas'); o.width = B[2]; o.height = B[3]; const g = o.getContext('2d'); if (flip) { g.translate(o.width, 0); g.scale(-1, 1); } g.drawImage(c, -B[0], -B[1]); return o; };
    const paint = (spec, w, h, max, title) => { const [bg, x, time, wx, things] = spec, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; PLACE.paint(g, bg, { w, h: Math.max(h, 110), x, time: time || 'day', t: 3, clean: true }); if (h < 110) { g.clearRect(0, 0, w, h); const q = document.createElement('canvas'); q.width = w; q.height = 130; PLACE.paint(q.getContext('2d'), bg, { w, h: 130, x, time: time || 'day', t: 3, clean: true }); g.drawImage(q, 0, h - 130); }
      const L = things.split(' '), air = L.filter(t => t[0] === '^').map(t => [t, img(t.slice(1))]).filter(v => v[1]), all = L.filter(t => t[0] !== '^').map(t => [t, img(t)]).filter(v => v[1]), miss = L.filter(t => !img(t.replace('^', ''))); let row = all.slice(0, max), gap = 6; const width = r => r.reduce((a, v) => a + v[1].width, 0) + gap * (r.length - 1); while (row.length > 1 && width(row) > w - 6) row.pop(); gap = Math.min(w > 200 ? 20 : 8, Math.max(4, (w - 10 - row.reduce((a, v) => a + v[1].width, 0)) / (row.length + 1))); const ord = []; row.forEach((v, i) => i % 2 ? ord.push(v) : ord.unshift(v)); if (row.length % 2 === 0 && w < 200) ord.reverse(); let X = (w - width(ord)) / 2; const base = h - (title ? 5 : 7); ord.forEach(([, s]) => { g.fillStyle = 'rgba(16,14,50,.22)'; const r = s.width * .42; for (let k = -2; k <= 2; k++) { const z = Math.sqrt(1 - (k / 2.6) ** 2) * r; g.fillRect(Math.round(X + s.width / 2 - z), base - 1 + k, Math.round(z * 2), 1); } g.drawImage(s, Math.round(X), base - s.height); X += s.width + gap; });
      const flyers = !all.length, F = air.slice(0, flyers ? (w < 200 ? 2 : 5) : w < 200 ? 0 : 2); F.forEach(([, s], i) => { let ax, ay; if (flyers) { ax = (i + .5) * w / F.length; ay = (title ? 100 : h / 2) + (i % 2 ? -14 : 12); if (title && h > 150) ay = 112 + (i % 2 ? -14 : 14); } else { ax = i ? 30 : w - 34; ay = title ? 74 : 26; } g.drawImage(s, Math.round(ax - s.width / 2), Math.round(ay - s.height / 2)); }); if (wx) PLACE.weather(g, wx, 3, w, h);
      if (title) { let z = 4; while (z > 1 && LET.width(title, { font: 'gold', size: z }) > w - 16) z--; LET.write(g, title, w / 2, 12, { font: 'gold', size: z, align: 'center' }); const u = 'pixelpocketgames.com', uw = LET.width(u, { size: 1 }) + 12; SPR.panel(g, 'blue', Math.round(w / 2 - uw / 2), 48, uw, 17); LET.write(g, u, w / 2, 52, { size: 1, align: 'center' }); } return [c, miss]; }, up = (c, k) => { const o = document.createElement('canvas'); o.width = c.width * k; o.height = c.height * k; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png'); }, res = {};
    for (const k in S) { const [spec, name] = S[k], [a, miss] = paint(spec, 320, 108, 5); if (miss.length) console.log(k, 'no picture called', miss.join(' ')); res[k] = up(a, 3); res[k + '-s'] = up(paint(spec, 128, 96, 3)[0], 3); res[k + '-share'] = up(paint(spec, 320, 168, 5, name)[0], 3); } return res; }, Object.fromEntries(Object.entries(todo).map(([k, v]) => [k, [v, ({ 'all-games': 'Free games', '3d-games': '3D games', 'two-player-games': '2 player games', 'pixel-pocket-originals': 'Our own games', 'math-games': 'Maths games' })[k] || k.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())]])));
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync('/tmp/cats', { recursive: true }); for (const n in out) fs.writeFileSync(`/tmp/cats/${n}.png`, Buffer.from(out[n].split(',')[1], 'base64')); await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
import sys
for n in sys.argv[2:]:
    im = Image.open(f'/tmp/cats/{n}.png').convert('RGB')
    if n.endswith('-share'): im.save(f'{sys.argv[1]}{n[:-6]}.jpg', quality=82, optimize=True)
    else: im.save(f'{sys.argv[1]}{n}.webp', 'WEBP', lossless=True, quality=100, method=6)
`, OUT, ...Object.keys(out)]); console.log(Object.keys(todo).length, 'categories drawn'); })();

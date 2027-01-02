#!/usr/bin/env python3
"""Build the search-friendly pages of pixelpocketgames.com.

Reads the game list from site/index.html, so the pages always match the store.
Run from anywhere:  python3 tools/build_pages.py
Writes:
  site/<game id>/index.html      one page per game (title, description, how to play, FAQ, similar games)
  site/<category>/index.html     category pages such as /puzzle-games/ and /cat-games/ (see HUBS)
  site/all-games/index.html      every game A to Z
  site/guides/<game id>/         how-to pages (the words are in guides.py), plus the list at site/guides/
  site/thumbs/g/<id>.jpg|.webp   small pictures; site/thumbs/c/<id>.webp  page-sized covers
  site/sitemap.xml
These pages are for the website only; they are not part of the Claude artifact.
"""
import hashlib, html, json, pathlib, re, subprocess, datetime, urllib.parse
from PIL import Image
from guides import GUIDES

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / 'site'
SITE = 'https://pixelpocketgames.com'

js = r"""
const s = require('fs').readFileSync(process.argv[1], 'utf8');
const grab = (start, end) => { const a = s.indexOf(start); const b = s.indexOf(end, a); return s.slice(a, b + end.length); };
eval(grab('const GAMES = [', '\n  ];').replace('const GAMES', 'var GAMES'));
eval(grab('GAMES.forEach(g => { if (!g.by)', '}); });'));
eval(grab('const NEEDS_KB = [', '];').replace('const', 'var'));
eval(grab('const NEEDS_MOUSE = [', '];').replace('const', 'var'));
eval(grab('const NEEDS_BIG = [', '];').replace('const', 'var'));
eval(grab('const TAGS = {', '};').replace('const', 'var'));
eval(grab('const PICKS = [', '];').replace('const', 'var'));
GAMES.forEach(g => { g.needs = NEEDS_KB.includes(g.id) ? 'kb' : NEEDS_MOUSE.includes(g.id) ? 'mouse' : NEEDS_BIG.includes(g.id) ? 'big' : ''; g.tl = TAGS[g.id] || []; });
console.log(JSON.stringify({games: GAMES, picks: PICKS}));
"""
data = json.loads(subprocess.check_output(['node', '-e', js, str(STORE / 'index.html')]))
GAMES, PICKS = data['games'], data['picks']
RESERVED = {'games', 'thumbs', 'index.html', '404.html', 'all-games', 'guides'}

e = lambda t: html.escape(str(t), quote=True)
rank = lambda g: PICKS.index(g['id']) if g['id'] in PICKS else 10000 + GAMES.index(g)
path = lambda g: f"/games/{g.get('dir') or g['id']}/"
NEED = {'kb': ('⌨️', 'Needs a keyboard'), 'mouse': ('🖱️', 'Needs a mouse'), 'big': ('🖥️', 'Best on a big screen')}
BASIC = {'Mobile', 'Mouse', '2D', '1 Player'}
LOGO = ('<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="24" y="6" width="72" height="108" rx="16" fill="#4DA8FF"/>'
        '<rect x="33" y="16" width="54" height="42" rx="7" fill="#26324A"/><rect x="45" y="28" width="8" height="8" fill="#3CCB9B"/>'
        '<rect x="67" y="28" width="8" height="8" fill="#3CCB9B"/><rect x="49" y="44" width="22" height="5" fill="#3CCB9B"/>'
        '<rect x="34" y="76" width="20" height="7" rx="2" fill="#26324A"/><rect x="40.5" y="69.5" width="7" height="20" rx="2" fill="#26324A"/>'
        '<circle cx="74" cy="76" r="6" fill="#FF6B5B"/><circle cx="84" cy="85" r="6" fill="#FFC845"/></svg>')

CSS = """*{box-sizing:border-box;margin:0}
:root{--bg:#FFF8EE;--ink:#26324A;--soft:#5B6478;--line:#F1E4CF;--acc:#FFC845;--link:#1F6FC4}
body{background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif}
a{color:var(--link)}
h1,h2,.brand{font-family:Fredoka,Nunito,sans-serif}
header{display:flex;align-items:center;gap:14px;padding:10px 20px;background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}
.brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:22px;color:var(--ink);text-decoration:none}
.brand svg{width:34px;height:34px}.brand b{color:#1F6FC4}
.all{margin-left:auto;font-weight:800;text-decoration:none;background:#FFF1DD;padding:8px 16px;border-radius:999px;color:var(--ink)}
main{max-width:1100px;margin:0 auto;padding:18px 20px 40px}
.crumbs{font-size:14px;color:var(--soft);margin-bottom:10px}.crumbs a{text-decoration:none}
h1{font-size:34px;line-height:1.15}
.by{color:var(--soft);font-weight:700;margin:4px 0 14px}
.stage{position:relative;background:#000;border-radius:20px;overflow:hidden;aspect-ratio:4/3;max-height:72vh;width:100%;box-shadow:0 5px 0 var(--line)}
.stage img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.75)}
.stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
.go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:10px;border:0;cursor:pointer;
  background:var(--acc);color:var(--ink);font:700 28px Fredoka,sans-serif;padding:14px 40px;border-radius:999px;box-shadow:0 6px 0 #D9A21E}
.go:hover{transform:translate(-50%,-52%)}
.fsbar{display:none}
.stage.full{position:fixed;inset:0;z-index:99;width:auto;max-height:none;aspect-ratio:auto;height:100vh;height:100dvh;border-radius:0;box-shadow:none;display:flex;flex-direction:column;background:#26324A;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
.stage.full iframe{position:static;flex:1;height:auto;min-height:0}
.stage.full .fsbar{display:flex;align-items:center;justify-content:space-between;gap:12px;height:42px;padding:0 8px 0 14px;color:#fff;font-weight:800;font-size:15px}
.fsbar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fsbar button{flex:none;border:0;cursor:pointer;background:var(--acc);color:var(--ink);font:800 15px Nunito,sans-serif;padding:5px 16px;border-radius:999px}
@media (orientation:landscape) and (max-height:500px){.stage.full{flex-direction:row}.stage.full .fsbar{order:2;height:auto;align-items:flex-start;padding:8px}.fsbar span{display:none}}
.need{display:inline-block;margin:12px 0 0;background:#FFE3DF;color:#8A2A1F;font-weight:800;font-size:14px;padding:4px 12px;border-radius:999px}
.cols{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;margin-top:22px}
.card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:20px 22px;margin-bottom:16px}
.card h2{font-size:21px;margin-bottom:6px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.tags span{background:#EAF5FF;color:#1B4F8A;font-weight:800;font-size:13px;padding:3px 12px;border-radius:999px}
.credit{font-size:14px;color:var(--soft)}
.more h2{font-size:21px;margin-bottom:10px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid a{display:block;text-decoration:none;color:var(--ink);font-weight:800;font-size:14px}
.grid img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:14px;display:block;margin-bottom:4px;box-shadow:0 3px 0 var(--line)}
footer{text-align:center;color:var(--soft);font-size:13px;padding:20px;border-top:1px solid var(--line)}
.tags a{background:#EAF5FF;color:#1B4F8A;font-weight:800;font-size:13px;padding:3px 12px;border-radius:999px;text-decoration:none}
.facts{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin-top:4px}.facts dt{color:var(--soft);font-weight:800}.facts dd{margin:0}
.embed textarea{width:100%;height:84px;font:13px/1.4 monospace;border:1px solid var(--line);border-radius:12px;padding:8px;margin-top:8px;resize:none;background:#FFFBF4}
.btn{display:inline-block;border:0;cursor:pointer;background:var(--acc);color:var(--ink);font:700 15px Nunito,sans-serif;padding:8px 18px;border-radius:999px;margin-top:8px;box-shadow:0 3px 0 #D9A21E}
.share{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}.share .sl{font-weight:800;font-size:14px;text-decoration:none;background:#fff;border:1px solid var(--line);padding:6px 12px;border-radius:999px;color:var(--ink)}.share span{color:var(--soft);font-weight:700;font-size:14px}
.faq h3{font-size:16px;margin-top:12px;font-family:Nunito,sans-serif;font-weight:800}.faq p{margin-top:2px}
.intro{max-width:760px;color:var(--soft);font-size:17px;margin:6px 0 18px}
.hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.hub a{display:block;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;text-decoration:none;color:var(--ink);box-shadow:0 4px 0 var(--line)}
.hubpic{display:block;width:100%;height:auto;aspect-ratio:320/108;object-fit:cover;border-radius:18px;margin:0 0 14px;background:#D9ECF7}
.hub img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;display:block}
.hub b{display:block;padding:8px 12px 0;font-size:16px}.hub small{display:block;padding:2px 12px 12px;color:var(--soft);font-size:13px;line-height:1.4}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 0}
.chips a{background:#fff;border:1px solid var(--line);font-weight:800;font-size:14px;padding:6px 14px;border-radius:999px;text-decoration:none;color:var(--ink)}
.next{margin-top:18px}.next h2{font-size:21px;margin-bottom:8px}.nextrow{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.nextrow a{display:block;text-decoration:none;color:var(--ink);font-weight:800;font-size:14px}.nextrow img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:14px;display:block;margin-bottom:4px;box-shadow:0 3px 0 var(--line)}
.az h2{font-size:22px;margin:22px 0 6px}.az ul{columns:3 220px;padding-left:18px}.az li{margin:2px 0}
.guide{max-width:820px}.guide .stage{max-height:none;margin-bottom:18px}.guide .stage img{filter:none}
.guide .card p,.guide .card ul,.guide .tw{margin-top:8px}.guide .card ul{padding-left:20px}.guide .card li{margin:5px 0}
.tw{overflow-x:auto}.tw table{border-collapse:collapse;width:100%;font-size:15px}.tw th{text-align:left;background:#FFF1DD;font-weight:800}.tw th,.tw td{padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.toc a{background:#EAF5FF;color:#1B4F8A;font-weight:800;font-size:14px;padding:5px 14px;border-radius:999px;text-decoration:none}
.play{font-size:18px;padding:11px 28px;text-decoration:none}
@media (max-width:820px){.cols{grid-template-columns:1fr}h1{font-size:28px}.stage{aspect-ratio:3/4}.stage:not(.full):has(>img){aspect-ratio:4/3}.stage.warm:not(.full):has(>img){aspect-ratio:3/4;background:#26324A}.stage.warm img{object-fit:contain}.grid{grid-template-columns:repeat(4,1fr)}}
@media (max-width:480px){.tw table{font-size:14px}.tw th,.tw td{padding:7px 5px}.guide .card{padding:16px 16px}.nextrow{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr 1fr}.all span{display:none}.hub{grid-template-columns:1fr 1fr;gap:10px}.hub small{display:none}}"""



# ---------- search keywords ----------
# What people would type to find each game. Without an entry here the kind of game comes from its tags.
KW = {
    'biralo': 'Pixel Cat Platformer', 'pawfect-stack-chaos': 'Cat Stacking Puzzle', 'pawfect-stack-order': 'Witch Stacking Puzzle', 'midnight-paws': 'Mouse Stealth', 'witches-cauldron': 'Cat Tower Defense', 'rin-the-cat-sorceress': 'Bullet Hell', 'go-home': 'Cat Isometric Puzzle', 'mor-chess-2': 'Abstract Chess', 'plunder-survivors': 'Pirate Survivors', 'super-benji': 'Space Wave Shooter', 'khan': 'Deck Building Adventure', 'magik-404': 'Card Magic Duel', 'dusk': 'Card Drafting', 'superstitious-story': 'Card Swipe Story', 'petty-kingdoms': 'Map Conquest Strategy', 'dioretsa': 'Local Multiplayer Space Shooter', 'go-forth-and-conquer': 'Pixel Knight Platformer', 'medieval-merchant': 'Medieval Trading', 'entangolf': 'Puzzle Golf', 'putt-till-you-die': 'Mini Golf', '404-rally': '3D Droid Racing', '13th-guy': '3D Obstacle Race',
    'huecorn': 'Unicorn Platformer', 'tower-blocks': 'Tower Stacking', 'ball-sort': 'Ball Sort Puzzle', 'sky-jumper': 'Jumping',
    'moon-lander': 'Lunar Lander', '2048': '2048 Number Puzzle', 'spider-solitaire': 'Spider Solitaire Card', 'tripeaks': 'TriPeaks Solitaire',
    'box-pusher': 'Sokoban Box Puzzle', 'radius-raid': 'Space Shooter', 'gem-cascade': 'Match 3', 'minesweeper': 'Minesweeper',
    'four-in-a-row': 'Four in a Row', 'tic-tac-toe': 'Tic-Tac-Toe',
    'sea-battle': 'Sea Battle', 'nonogram': 'Nonogram Picture Puzzle', 'mini-sudoku': 'Mini Sudoku', 'code-breaker': 'Code Breaker',
    'slide-15': '15 Sliding Puzzle', 'memory': 'Memory Match', 'akari': 'Light Up Logic Puzzle',
    'queens': 'Queens Logic Puzzle', 'calcudoku': 'Calcudoku Math Puzzle', 'hex': 'Hex Board',
    'jigsaw-sudoku': 'Jigsaw Sudoku', 'zip': 'Number Path Puzzle',
    'kakuro': 'Kakuro Math Puzzle',
    'chess': 'Chess', 'star-battle': 'Star Battle Logic Puzzle', 'second-look': 'Spot the Difference', 
    
    
    
    
    
    'balote': 'Pixel Football', 'frescobol': 'Beach Paddle Ball', 'laundry': 'Pixel Catching', 'mini-ramp': 'Skateboarding',
    'snowball-fight': '2 Player Snowball Fight', 'stari-most': 'Bridge Diving', 'tie-break': 'Pixel Tennis', 'thirteen-steps': 'Escape Puzzle',
    'pocket-maine': 'Airline Management', 'space-huggers': '2 Player Platform Shooter', 'chalk-and-awe': 'Pixel Climbing',
    'stolen-sword': 'Sword Runner', 'norman': 'Necromancer Survival', 'rewire': 'Wire Puzzle', 'last-spartan': '3D Arena Fighting',
    'tiny-yurts': 'Village Building Puzzle', 'witchcat': 'Cat Witch Puzzle', 'callisto': '3D Platformer', 'offline-paradise': 'Platform Runner',
    'spacecraft': '3D Space Racing', 'wandering-wraith': 'Ghost Platformer', 'dead-again': 'Zombie Shooter', 'deathrider': 'Motorbike Shooter',
    'onoff': 'Puzzle Platformer', 'xx142': '3D Escape Puzzle', 'black-hole-square': 'Sliding Block Puzzle', 'underrun': '3D Robot Shooter',
    'sos': 'Pixel Space Shooter', 'bee-kind': 'Bee Platformer', 'fourfold': '3D Block Puzzle', 'dewdrop-farm': 'Pixel Farming',
    'highway-404': 'Pixel Car Racing', 'cooking-for-skully': 'Cooking', 'space-golf': 'Space Golf', 'shuttledeck': 'Space Card',
    'reversed': 'One Button Platformer', 'roll-tanks': 'Tank Strategy', 'figadore': 'Cat Puzzle Platformer', 'dante': '3D Puzzle Adventure',
    'corinium': 'Pixel Adventure', 'coding-golf': 'Pixel Golf', 'soyuz-404': 'Point and Click Space Adventure', 'afterlife': 'Cosy Management',
    'battle-commander': 'Medieval Battle Strategy', 'bounty-islands': 'Island Strategy', 'backpacking': 'Backpack Battle',
    'cursed-mirror': 'Monster Arena', 'runekeeper': 'Rune Magic Strategy', 'blast': 'Space Defense Shooter', 'unavoidable': '3D Story Adventure',
    'neptune-blue': '3D Space Racing', 'colour-ring': '3D Colour Matching', 'wash-the-cat': 'Cat Logic Puzzle', 'six-and-seven': 'Pixel Shooter Adventure',
    '13-hours': 'One Button Timing', 'blackcat-hacker': 'Cat Platformer', 'thirteen-cards': 'Card Battle', 'then-it-was-gone': 'Hard Pixel Platformer',
    'invertagon': 'Colour Logic Puzzle', 'nibelungs': 'Pixel Action Adventure', 'black-cat-potions': 'Cat Potion Shop',
    'galactic-backfire': 'Space Shooter', 'star-crasher': '3D Space Adventure', 'elematter': 'Tower Defense', 'vier': 'Wizard Shooter',
    'enmeshed': 'Network Puzzle', 'last-bastion': 'Tower Survival Shooter', 'andromeda-invaders': 'Retro Space Shooter',
    'klondike': 'Klondike Solitaire', 'sudoku': 'Sudoku', 'star-quarry': 'Idle Space Mining', 'space-junk-co': 'Idle Space Clicker',
    'isle-of-ember': 'Island Survival Strategy', 'nugget-gully': 'Gold Rush Clicker', 'million-acre-farm': 'Idle Farming', 'koi-thaw': 'Idle Fish Merge', 'impossible-crossing': 'Hard Dodging', 'wattlebrook-farm': 'Cosy Farm', 'vailani-falls': 'Island Village Life', 'castle-siege': '3D Castle Defense', 'emu-express': 'Endless Runner', 'echidna-crossing': 'Road Crossing', 'marina-muddle': 'Sliding Traffic Jam Puzzle', 'pipe-possum': 'Pipe Puzzle', 'nine-nests': 'Ultimate Tic-Tac-Toe', 'wander-maze': 'Maze', 'paddock-count': 'Fillomino Number Puzzle', 'pearl-loop': 'Pearl Loop Puzzle', 'ferry-friends': 'River Crossing Puzzle', 'icing-on-top': 'Icing Drawing Game', 'meadow-tiles': 'Tile Laying Game', 'tram-lines': 'Tram Network Game', 'petal-words': 'Letter Wheel Word Game', 'five-second-fair': 'Tiny Games Party', 'side-by-side': 'Monte Carlo Solitaire', 'bakers-dozen': 'Solitaire Card Game', 'top-dog': 'President Card Game', 'who-lives-where': 'Clue Logic Puzzle', 'soda-slide': 'Drink Serving Game', 'bouncy-blanket': 'Bouncing Rescue Game', 'penny-pier': 'Idle Coin Pusher', 'star-weaver': 'Idle Star Drawing', 'pumpkin-splash': 'Idle Farm Game', 'boulder-burrow': 'Rock Digging Game', 'popcorn-blast': 'Maze Blaster Game', 'bounce-busters': 'Ball Splitting Game', 'snow-claim': 'Area Claiming Game', 'paint-hopper': 'Block Hopping Game', 'blob-drop': 'Falling Blobs Puzzle', 'bowls-club': 'Lawn Bowls Game', 'paddle-pals': 'Table Tennis Game', 'flower-beds': 'Suguru Number Puzzle', 'sleepy-snake': 'Snake Logic Puzzle', 'slime-spread': 'Slime Board Game', 'penguin-charge': 'Breakthrough Board Game', 'berry-burst': 'Same Colour Popping Game', 'last-acorn': 'Nim Brain Game', 'cake-tower': 'Tower of Hanoi Game', 'knights-trot': 'Knights Tour Puzzle', 'thermo-garden': 'Thermometer Puzzle', 'tank-tally': 'Water Tank Puzzle', 'mosaic-maker': 'Mosaic Number Puzzle', 'foggy-fleet': 'Battleship Logic Puzzle', 'crumb-chase': 'Maze Chase', 'marble-serpent': 'Marble Shooter', 'mill-meadow': 'Nine Men’s Morris', 'bridge-the-bay': 'Islands and Bridges Puzzle', 'donut-five': 'Five in a Row', 'choc-block': 'Rectangles Logic Puzzle', 'toast-town': 'Idle Bakery', 'ring-rescue': 'Beach Lifeguard', 'speedy-paws': 'Speed Card Game', 'stamp-street': 'Idle Post Office', 'marching-mice': 'Arrow Sign Puzzle', 'memory-marsh': 'Path Memory', 'boxy-blooms': 'Dots and Boxes', 'camp-clues': 'Tents and Trees Puzzle', 'lickety-lizard': 'Idle Chameleon Game', 'bendy-bus': 'Growing Bus Game', 'tug-titans': 'Tug of War', 'flip-flock': 'Reversi Board Game', 'secret-scrolls': 'Code Breaking Word Puzzle', 'picket-loop': 'Loop Logic Puzzle', 'dragon-scales': 'Idle Weighing Game', 'snowball-rumble': 'Rolling Snowball', 'snack-tracks': 'Connect the Pairs Puzzle', 'quilt-quest': 'Block Puzzle', 'shuttle-swat': 'Badminton', 'crossword-cottage': 'Crossword', 'glass-garden': 'Idle Stained Glass Puzzle', 'soggy-socks': 'Idle Sock Matching', 'dragon-draughts': 'Draughts (Checkers)', 'free-cell': 'FreeCell Solitaire', 'word-meadow': 'Word Search', 'critter-cue': 'Pool', 'dough-re-mi': 'Idle Biscuit Bakery', 'paint-pot-town': 'Idle Colour Mixing', 'wobble-zoo': 'See-Saw Balance Puzzle', 'lap-legends': 'Swimming Race', 'sevens-street': 'Sevens Card Game', 'glow-jellies': 'Idle Jellyfish Game', 'cosmic-radio': 'Idle Space Radio', 'tilty-turtles': 'Sliding Turtle Puzzle', 'disc-grove': 'Disc Golf', 'mancala-safari': 'Mancala', 'splashy-seals': 'Idle Seal Show', 'merry-mall': 'Idle Shopping Mall', 'noon-and-moon': 'Sun and Moon Puzzle', 'flag-dash': 'Capture the Flag', 'gaps-solitaire': 'Gaps Solitaire', 'piggy-shake': 'Idle Piggy Bank', 'fizz-fountain': 'Idle Drink Pouring', 'pillow-fort': 'Pillow Fight Strategy', 'tigers-and-goats': 'Traditional Board', 'letter-ladder': 'Word Ladder', 'hatch-hill': 'Idle Dinosaur Egg', 'grapple-galaxy': 'Idle Space Mining', 'regatta-bay': 'Sailing Race', 'dice-walker': 'Dice Rolling Puzzle', 'jump-rope-jam': 'Skipping Rope', 'buttercup-dairy': 'Idle Cow Milking', 'treasure-tides': 'Idle Treasure Sailing', 'hocus-hats': 'Follow the Hat', 'star-strider': 'Planet Hopping', 'quack-quest': 'Duckling Rescue', 'firefly-fields': 'Idle Firefly Linking', 'monkey-mangoes': 'Idle Fruit Catching', 'dizzy-tops': 'Spinning Top Battle', 'paper-dragon': 'Dragon Shooter', 'gloop-leap': 'Sticky Jumping Puzzle', 'puff-parade': 'Idle Balloon Pump', 'hungry-hollow': 'Idle Slingshot Feeding', 'twinkle-tangle': 'Untangle Puzzle', 'castaway-cay': 'Island Survival', 'comet-bender': 'Gravity Puzzle', 'mole-patrol': 'Number Clue Puzzle', 'whirly-town': 'Idle Power Wheel', 'cloud-keeper': 'Idle Rain Garden', 'joey-toss': 'Kangaroo Platformer', 'zorp-talk': 'Alien Language Puzzle', 'tumble-twigs': 'Pick-Up Sticks', 'dusty-museum': 'Idle Museum', 'candy-cascade': 'Idle Candy Drop', 'ricochet-ranch': 'Trick Shot', 'fanorona': 'Madagascar Board Game', 'anvil-alley': 'Idle Blacksmith', 'blast-off-hamster': 'Idle Rocket Launch', 'parcel-planet': 'Idle Parcel Sorting', 'dandelion-day': 'Chain Reaction', 'silk-spinner': 'One-Line Puzzle', 'hen-haven': 'Idle Chicken Farm', 'coin-critters': 'Idle Animal Farm', 'asteroid-crew': 'Idle Asteroid Mining', 'dino-double': 'Dinosaur Merge', 'tent-to-tower': 'Idle City Building', 'nibble-trail': 'Caterpillar Puzzle', 'boo-brigade': 'Haunted House Prank', 'bargain-bazaar': 'Haggling Shop', 'sniff-squad': 'Dog Detective', 'puddle-pals': 'Virtual Pet', 'little-gulper': 'Fish Growing', 'rune-scribe': 'Spell Drawing', 'dojo-dash': 'Two-Button Dojo', 'rescue-radio': 'Emergency Control Room', 'dolphin-daze': 'Dolphin Jumping', 'salty-crew': 'Pirate Crew Battle', 'dino-joust': 'Dinosaur Jousting', 'zoo-beats': 'Animal Music Maker', 'bush-vet': 'Australian Animal Vet', 'little-league-boss': 'Football Manager', 'outback-rider': 'Outback Horse Riding', 'boss-bash': 'Boss Battle', 'stocking-stuffer': 'Christmas Packing Puzzle', 'costume-corner': 'Dress Up Memory', 'core-driller': 'Drill Mining', 'compass-quest': 'Map Reading', 'symmetry-studio': 'Symmetry', 'rhyme-rowers': 'Rhyming Words', 'space-dock': 'Spaceship Docking', 'little-planet': 'Planet Growing', 'star-shepherd': 'Star Herding', 'music-box': 'Music Listening', 'playground-marbles': 'Marbles', 'conker-clash': 'Conkers', 'fern-brave': 'Sword Adventure', 'wild-voyage': 'Choose Your Own Story', 'summit-trek': 'Mountain Expedition', 'hive-rivals': 'Bee Swarm Strategy', 'toybox-tactics': 'Toy Auto Battle', 'auction-attic': 'Auction Bidding', 'trolley-dash': 'Supermarket Racing', 'monster-truck': 'Monster Truck Stunt', 'marble-gp': 'Marble Race', 'high-bar': 'Gymnastics', 'ice-keeper': 'Ice Hockey Goalkeeper', 'sub-hunter': 'Submarine Shooter', 'spook-spotter': 'Ghost Torch', 'train-guard': 'Train Turret Shooter', 'dune-worm': 'Giant Worm', 'plate-spinners': 'Plate Spinning', 'pocket-giant': 'Shrink and Grow Platformer', 'brolly-hop': 'Umbrella Platformer', 'frost-fox': 'Ice Fox Platformer', 'poker-squares': 'Solo Card Puzzle', 'aces-up': 'Aces Solitaire', 'cheeky-cheat': 'Bluffing Card', 'snowman-words': 'Guess the Word', 'chime-time': 'Memory Bells', 'konane': 'Hawaiian Board', 'surakarta': 'Loop Capture Board', 'goose-race': 'Goose Dice Race', 'fish-tank-fill': 'Water Logic', 'magnet-match': 'Magnet Logic', 'cinema-seats': 'Seating Puzzle', 'lasso-ranch': 'Cowboy Lasso', 'fair-slice': 'Cake Cutting', 'jigsaw-attic': 'Jigsaw', 'powder-play': 'Falling Sand', 'high-dive': 'Diving', 'sleigh-drop': 'Christmas Sleigh', 'crate-escape': 'Arrow Tap Puzzle', 'safe-cracker': 'Safe Cracking', 'junction-jam': 'Traffic Light', 'mandala-maker': 'Mandala Drawing', 'room-rummage': 'Find the Items', 'boomerang-bay': 'Boomerang Throwing', 'skim-stone': 'Stone Skipping', 'big-top-juggle': 'Juggling', 'bobsleigh-blitz': 'Bobsleigh Racing', 'fox-fencers': 'Fencing Duel', 'topple-town': 'Domino Toppling', 'table-kick': 'Table Football', 'chameleon-creep': 'Colour Matching Sneak', 'bat-sense': 'Bat Cave', 'snip-shop': 'Hair Salon', 'going-up': 'Lift Operator', 'croquet-garden': 'Croquet', 'flapjack-flip': 'Pancake Tossing', 'water-ways': 'Water Digging', 'tightrope-trot': 'Tightrope Balancing', 'claw-corner': 'Claw Machine', 'twister-town': 'Tornado', 'drop-zone': 'Skydiving', 'spot-the-swap': 'Spot the Difference', 'window-washers': 'Window Cleaning', 'ice-hole': 'Ice Fishing', 'paper-fold': 'Origami Puzzle', 'locked-lighthouse': 'Escape Room', 'photo-safari': 'Wildlife Photography', 'beaver-dam': 'Time Management', 'raptor-relay': 'Dinosaur Racing', 'shunting-yard': 'Train Sorting', 'marble-works': 'Marble Run', 'crane-king': 'Crane Loading', 'paper-round': 'Newspaper Delivery', 'crossbar-kings': 'Free Kick', 'reel-rivals': 'Fishing Contest', 'sky-control': 'Air Traffic Control', 'steam-summit': 'Steam Train Driving', 'echo-escape': 'Time Loop Puzzle', 'pocket-five': 'Football', 'signal-box': 'Train Switching', 'egg-dash': 'Dinosaur Platformer', 'hidden-harbour': 'Hidden Object', 'wrecking-day': 'Demolition', 'coaster-cove': 'Theme Park Tycoon', 'kick-off-park': 'Football Tycoon', 'whistle-stop': 'Train Station Tycoon', 'popcorn-palace': 'Cinema Tycoon', 'splash-lagoon': 'Water Park Tycoon', 'suds-and-shine': 'Car Wash Tycoon', 'snowdrop-lodge': 'Ski Resort Tycoon', 'pine-lake-camp': 'Campground Tycoon', 'grand-seaside-hotel': 'Hotel Tycoon', 'quiz-tower': 'General Knowledge Quiz', 'true-or-moo': 'True or False Quiz', 'dino-clues': 'Dinosaur Quiz', 'deep-sea-quiz': 'Ocean Quiz', 'bug-hotel': 'Insect Quiz', 'shadow-zoo': 'Animal Guessing', 'higher-lower-heroes': 'Higher or Lower', 'close-enough': 'Number Guessing', 'odd-owl-out': 'Odd One Out', 'match-mates': 'Matching Quiz', 'inventor-alley': 'Inventions Quiz', 'kitchen-catch': 'Food Quiz', 'spin-quiz-carnival': 'Spin the Wheel Quiz', 'band-runner': 'Music Quiz', 'quiz-kicks': 'Sports Quiz', 'professor-fizz': 'Science Quiz', 'myth-maze': 'Mythology Quiz', 'outback-quiz': 'Australia Quiz', 'riddle-dragon': 'Riddle', 'record-podium': 'Ordering Quiz', 'harbour-haul': 'Fishing Harbour Tycoon', 'toy-town-works': 'Toy Factory Tycoon', 'paw-spa': 'Pet Salon Tycoon', 'magic-market': 'Potion Shop Tycoon', 'cosmic-canteen': 'Space Diner Tycoon', 'dino-ranger': 'Dinosaur Park Tycoon', 'ice-pop-island': 'Ice Cream Tycoon', 'suitcase-express': 'Airport Tycoon', 'library-lane': 'Library Tycoon', 'gem-hollow': 'Mining Tycoon', 'times-table-quest': 'Times Tables', 'fraction-pizzeria': 'Fractions', 'corner-shop-change': 'Money', 'number-line-frog': 'Adding and Subtracting', 'shape-shipyard': 'Shapes', 'measure-mission': 'Measuring', 'spelling-bee-garden': 'Spelling', 'sound-safari': 'Alphabet', 'sentence-express': 'Sentence', 'word-twins': 'Homophones', 'globe-hopper': 'World Map', 'flag-factory': 'World Flags', 'time-train': 'History Timeline', 'body-builders': 'Human Body', 'food-chain-island': 'Food Chain', 'circuit-sparks': 'Electric Circuit', 'planet-parade': 'Solar System', 'recycle-rush': 'Recycling', 'tick-tock-town': 'Telling the Time', 'pocket-money-planner': 'Money Skills', 'balloon-kaboom': 'Balloon Pop', 'calculation': 'Solitaire Card', 'accordion-solitaire': 'Solitaire Card', 'bingo-night': 'Bingo', 'fruit-slice': 'Fruit Slicing', 'word-guess': 'Five Letter Word', 'pinata-party': 'Party Timing', 'valet-parking': 'Car Parking', 'scorpion-solitaire': 'Solitaire Card', 'type-rocket': 'Typing', 'dodgeball-dash': 'Dodgeball', 'prize-alley': 'Arcade Ball Rolling', 'scoop-drop': 'Ice Cream Catching', 'forty-thieves': 'Solitaire Card', 'bumper-boats': 'Bumper Boat', 'trampoline-tricks': 'Trampoline', 'surf-champ': 'Surfing', 'home-run-hero': 'Baseball Batting', 'whist': 'Whist Card', 'sushi-train': 'Sushi Cooking', 'kayak-rapids': 'Kayak Racing', 'moo-beam': 'UFO Farm Arcade', 'tractor-pull': 'Tractor Pulling', 'euchre': 'Euchre Card', 'carrom': 'Carrom Board', 'jet-pup': 'Jetpack Dog Platformer', 'slot-racers': 'Slot Car Racing', 'canfield': 'Solitaire Card', 'senet': 'Ancient Egyptian Board', 'cribbage': 'Cribbage Card', 'meteor-storm': 'Space Rock Shooter', 'speedboat-splash': 'Speedboat Racing', 'lava-leap': 'Lava Climbing', 'seahaven-towers': 'Solitaire Card', 'spades': 'Spades Card', 'yacht-dice': 'Dice', 'royal-game-of-ur': 'Ancient Board', 'little-knight': 'Castle Platformer', 'mahjong-garden': 'Mahjong Solitaire', 'fleet-strike': 'Naval Battle', 'planet-putt': 'Space Mini Golf', 'blob-blaster': 'Arena Shooter', 'dirt-kings': 'Top-Down Rally Racing', 'beleaguered-castle': 'Solitaire Card', 'snakes-and-ladders': 'Snakes and Ladders Board', 'pogo-peak': 'Pogo Stick', 'trail-rider': 'Dirt Bike', 'carnival-corks': 'Carnival Shooting Gallery', 'yukon-solitaire': 'Solitaire Card', 'viking-tafl': 'Hnefatafl Game', 'bubble-hop': 'Bubble Platformer', 'sled-dogs': 'Dog Sled Race', 'sky-squadron': 'Plane Shooting Game', 'gnome-guard': 'Garden Defence Game', 'cannon-cove': 'Pirate Cannon Game', 'curling-cup': 'Curling Game', 'field-day': 'Track and Field Game', 'tug-boat': 'Tugboat Game', 'plank-bridge': 'Bridge Building Game', 'frog-pond': 'Frog Hopping Game', 'squirrel-stash': 'Memory Game', 'treetop-zipline': 'Zipline Game', 'snow-plough': 'Route Puzzle Game', 'river-raft': 'River Rafting Game', 'dog-agility': 'Dog Agility Game', 'little-bot': 'Coding Puzzle Game', 'mountain-goat': 'Mountain Climbing Game', 'firework-show': 'Fireworks Game', 'space-miner': 'Space Miner Game', 'rock-climber': 'Rock Climbing Game', 'kite-flyer': 'Kite Flying Game', 'hedgehog-roll': 'Hedgehog Platformer Game', 'weather-wizard': 'Weather Logic Puzzle', 'dominoes': 'Dominoes Game', 'paper-plane': 'Paper Plane Flying Game', 'lighthouse-keeper': 'Lighthouse Keeper Game', 'ant-colony': 'Ant Colony Game', 'beach-cricket': 'Beach Cricket Game', 'lunar-rover': 'Lunar Rover Driving Game', 'soapbox-racer': 'Soapbox Racer', 'mower-mayhem': 'Mower Mayhem Lawn Mowing Game', 'treasure-map': 'Treasure Map Digging Puzzle', 'rescue-copter': 'Rescue Copter Helicopter Game', 'bonsai-garden': 'Bonsai Garden Game', 'sand-castle': 'Sand Castle Game', 'lantern-lost': 'Lantern Lost Maze Game', 'bounce-bunny': 'Bounce Bunny Platformer', 'shadow-shapes': 'Shadow Shapes Puzzle', 'fox-and-geese': 'Board', 'halma': 'Halma Board Game', 'peg-solitaire': 'Peg Solitaire', 'gin-rummy': 'Gin Rummy', 'dungeon-deck': 'Card Dungeon Crawler', 'magnet-boots': 'Gravity Platformer', 'nebula-rally': 'Space Racing', 'moon-shield': 'Missile Defense', 'star-trader': 'Space Trading', 'stargazer': 'Constellation Game', 'ski-jump': 'Ski Jumping', 'skate-park': 'Skateboarding', 'bug-catcher': 'Bug Catching', 'fire-rescue': 'Firefighting', 'sheep-herder': 'Sheep Herding', 'orbit-hopper': 'Planet Hopping', 'tank-treads': 'Tank Battle', 'broom-post': 'Mail Delivery', 'pottery-pals': 'Pottery', 'cave-flyer': 'One Button Flying', 'gear-works': 'Gear Puzzle', 'frozen-path': 'Ice Sliding Puzzle', 'gem-heist': 'Stealth Puzzle', 'marble-tilt': 'Tilt Maze', 'mirror-twins': 'Mirror Puzzle', 'mini-golf-quest': 'Mini Golf', 'bowling-bash': 'Bowling', 'neon-hockey': 'Neon Air Hockey', 'tennis-rally': 'Tennis', 'penalty-shootout': 'Penalty Shootout', 'rocket-builder': 'Rocket Building', 'deep-sea-explorer': 'Submarine Exploration', 'darts-pro': 'Darts', 'detective-case': 'Detective Mystery Puzzle', 'pixel-paint': 'Colour by Number', 'spell-duel': 'Spell Card Duel', 'tiny-town': 'Town Building', 'balloon-drift': 'Hot Air Balloon', 'penguin-slide': 'Penguin Sliding', 'sumo-slam': '2 Player Sumo', 'laser-lab': 'Laser Mirror Puzzle', 'volley-birds': '2 Player Volleyball', 'rhythm-drums': 'Rhythm Drum', 'dragon-hatchery': 'Dragon Raising', 'mine-cart-madness': 'Mine Cart Runner', 'dino-dig': 'Dinosaur Fossil Digging', 'ninja-rope': 'Ninja Rope Swing', 'pizza-rush': 'Pizza Delivery', 'aquarium-life': 'Fish Tank Aquarium', 'word-crafter': 'Word Puzzle', 'monster-tamer': 'Monster Taming RPG', 'hoop-shot': 'Basketball Shooting', 'ghost-mansion': 'Haunted House Adventure', 'tiny-farm-valley': 'Pixel Farming', 'robot-rumble': '2 Player Robot Fighting', 'pet-hotel': 'Pet Care Management', 'sky-pirates': 'Airship Shooter', 'block-builder': 'Block Building', 'stickman-archer': 'Stickman Archery', 'train-tracks': 'Train Track Puzzle', 'stack-kitchen': 'Burger Stacking Cooking', 'pixel-parkour': 'Parkour Platformer', 'fishing-frenzy': 'Fishing', 'dungeon-dice': 'Dice Roguelike', 'pinball-pocket': 'Pinball', 'merge-garden': 'Merge Garden Puzzle', 'jelly-jam': 'Match 3', 'bubble-pop-blast': 'Bubble Shooter', 'tower-keep': 'Tower Defense', 'paint-wars': '2 Player Paint Battle', 'whisker-survivors': 'Cat Horde Survival', 'rising-tide': 'Rising Water Platformer', 'slime-siege': '3D Slime Shooter', 'comet-run': '3D Space Dodge', 'cube-four': '3D Four in a Row', 'star-hop': 'Chinese Checkers', 'backgammon': 'Backgammon', 'ludo-party': 'Ludo Board Game', 'pyramid-solitaire': 'Pyramid Solitaire', 'golf-solitaire': 'Golf Solitaire', 'hearts': 'Hearts Card Game', 'wild-eights': 'Crazy Eights Card Game', 'kitty-go-fish': 'Go Fish Card Game', 'snap-dash': 'Snap Card Game', 'neon-highway': 'Retro 3D Racing', 'kart-kittens': 'Cat Kart Racing', 'slalom-peak': 'Ski Slalom Racing', 'rapids-rush': 'Kayak Racing Game', 'warp-tube': '3D Tunnel Racing', 'rooftop-cats': 'Cat Platform Race', 'pony-derby': 'Horse Racing Game', 'drag-strip': 'Drag Racing Game', 'pedal-peaks': 'BMX Bike Racing', 'duel-drift': '2 Player Drift Racing', 'derby-smash': 'Demolition Derby', 'cat-cafe': 'Cat Cafe Idle', 'bakery-bliss': 'Bakery Idle Game', 'honey-hollow': 'Bee Idle Game', 'deep-dig': 'Mining Idle Game', 'potion-lab': 'Potion Idle Game', 'orbit-colony': 'Space Colony Idle', 'dungeon-delvers': 'Dungeon Idle RPG', 'whisker-wharf': 'Cat Fishing Idle', 'last-light': 'Campfire Survival Idle', 'frost-camp': 'Winter Survival Idle', 'garden-grove': 'Garden Idle Game', 'lemon-stand': 'Lemonade Stand Idle', 'speedway-tycoon': 'Racing Manager Idle', 'factory-line': 'Factory Idle Game', 'lucky-charm': 'Card Battler', 'coup-ahoo': 'Pirate Dice',
    'casual-crusade': 'Tile Deck Building', 'retrohaunt': 'Puzzle Adventure', 'choch': 'Neon Tunnel', 'the-neatness': 'Line Puzzle',
    'brewing-disaster': 'Deck Building Duel', 'catculus': 'Cat Maths Puzzle', 'infernal-throne': 'Metroidvania Platformer',
    'dwarfs-there-and-back-again': 'Idle Adventure', 'first-contact': 'Idle Space Defense', 'number-knight': 'Number Tower Puzzle',
    'catapoolt': 'Cat Slingshot', 'magna-carta': 'Word Puzzle', 'xiicur-surviivors': 'Survivor Shooter', 'blind-fear': 'Space Shooter',
    'galaxies': 'Symmetry Logic Puzzle', 'do-not-make-13': 'Rule Discovery Puzzle', 'black-cat-on-a-hot-tin-roof': 'Cat Runner',
    'the-mongol-horde': 'Tower Defense', 'meow-mountain': 'Cat Adventure', 'packabunchas': 'Packing Puzzle', 'super-castle-game': 'Castle Building Puzzle',
    'space-garden': 'Space Garden Shooter', 'kuro-neko-market': 'Cat Shop',
}
BASE = [('Racing', 'Racing'), ('Cards', 'Card'), ('Board', 'Board'), ('Platformer', 'Platformer'), ('Shooter', 'Shooter'),
        ('Sports', 'Sports'), ('Logic', 'Logic Puzzle'), ('Puzzle', 'Puzzle'), ('Strategy', 'Strategy'), ('Adventure', 'Adventure'),
        ('Skill', 'Skill'), ('Arcade', 'Arcade')]


def kind(g):
    if g['id'] in KW: return re.sub(r'\s+[Gg]ames?$', '', KW[g['id']])
    return next((b for t, b in BASE if t in g['tags']), 'Browser')


def low(t):
    """small letters for the middle of a sentence, but names and shapes like 3D keep their capitals"""
    t = t.lower()
    for a, b in (('australia', 'Australia'), ('pixel pocket', 'Pixel Pocket'), ('christmas', 'Christmas'), ('sudoku', 'sudoku')): t = t.replace(a, b)
    return re.sub(r'\b([23])d\b', r'\1D', t)


def friends(g): return 'With friends' in g['tl'] or '2 Player' in g['tl']


def seo_title(g):
    k = kind(g)
    t = f"{g['name']} – Play Free Online" if k.lower() in g['name'].lower() else f"{g['name']} – Free {k} Game Online"
    if len(t) > 65: t = t.replace(' Game Online', ' Game')
    return t + ' | Pixel Pocket' if len(t) <= 46 else t


def sentences(text, room):
    out = ''
    for s in re.split(r'(?<=[.!?])\s+', text):
        if len(out) + len(s) + 1 > room: break
        out = (out + ' ' + s).strip()
    return out or text[:room - 1].rsplit(' ', 1)[0] + '…'


def seo_desc(g):
    tail = ' Free on phone or computer, no download.' if not g['needs'] else ' Free in your browser, no download.'
    if friends(g): tail = ' Play the computer or a friend, free.'
    k = low(kind(g)); d = sentences(re.sub(r'\s*(From js13k \d{4}|\d+(st|nd|rd|th) place at js13k \d{4})\.?$', '', g['text']), 158 - len(tail)) + tail
    return d if len(d) >= 80 else f"Play {g['name']}, a{'n' if k[0] in 'aeio' else ''} {k} game. {d}"


# ---------- category pages ----------
# slug, label, test, intro. A page is only made when it has at least 5 games.
def T(tag): return lambda g: tag in g['tags']
def L(*tags): return lambda g: any(t in g['tl'] for t in tags)
def I(ids): ids = set(ids.split()); return lambda g: g['id'] in ids
def P(ids):
    """hand-picked theme page: only these games, shown in this order"""
    o = ids.split(); f = lambda g: g['id'] in o
    f.order = o; return f
HUBS = [
    ('learning-games', 'Learning', T('Learning'), 'Free learning games for kids: times tables, fractions, spelling, telling the time, maps, flags, history, science and money. No ads and no sign-up needed. Missed questions come back later, and a grown-ups page shows what needs practice.'),
    ('trivia-games', 'Trivia and quiz', L('Trivia'), 'Free trivia and quiz games for kids and families: animals, dinosaurs, oceans, science, music, sport, myths, Australia, riddles and general knowledge. Tap, throw, catch, run and spin your way through nearly 1000 questions.'),
    ('puzzle-games', 'Puzzle', T('Puzzle'), 'Free puzzle games to play in your browser: logic grids, sliding blocks, word puzzles, maths puzzles and clever little brain teasers from game jams. No download, no sign-up needed and no ads.'),
    ('logic-puzzles', 'Logic', T('Logic'), 'Sudoku, nonograms, Kakuro, Star Battle, fence loops and dozens more pure logic puzzles, plus prize-winning puzzle games that teach their own rules. Every puzzle can be solved by thinking, never guessing.'),
    ('arcade-games', 'Arcade', T('Arcade'), 'Quick, fun arcade games for a spare minute or a long session: shooters, runners, reflex games and retro classics. They load in seconds and play right in your browser.'),
    ('strategy-games', 'Strategy', T('Strategy'), 'Plan ahead in free strategy games: tower defense, deck builders, idle empires, island survival and classic board games against the computer.'),
    ('skill-games', 'Skill', T('Skill'), 'Games that test your timing, aim and reflexes. Easy to learn, hard to master, and perfect for beating your own best score.'),
    ('shooter-games', 'Shooter', T('Shooter'), 'Free shooting games with no ads: space shooters, survivor-style horde games, retro invaders and arena blasters. Most work with a keyboard, mouse or touch.'),
    ('classic-games', 'Classic', T('Classic'), 'The classics you know, free and clean: chess, checkers, solitaire, Minesweeper, 2048, Sudoku and more, with no clutter and no ads.'),
    ('platformer-games', 'Platformer', T('Platformer'), 'Run, jump and explore in free platform games, from cute pixel-art adventures to tough jump-and-run challenges and a mini Metroidvania.'),
    ('board-games', 'Board', T('Board'), 'Free board games online: chess, checkers, Reversi, Four in a Row, Mancala, Hex and more. Play the computer or pass the device to a friend.'),
    ('sports-games', 'Sports', T('Sports'), 'Free sports games: mini golf, bowling, basketball, pool, tennis, skateboarding and air hockey, all quick to pick up and great on a phone.'),
    ('adventure-games', 'Adventure', T('Adventure'), 'Story-driven adventure games to explore in your browser: pixel-art quests, puzzle adventures and short games packed with secrets.'),
    ('card-games', 'Card', T('Cards'), 'Free card games: Klondike, Spider, FreeCell and TriPeaks solitaire, plus deck-building duels and card battlers from game jams.'),
    ('racing-games', 'Racing', T('Racing'), 'Free racing games: dodge traffic, drift round corners and race through space, right in your browser with no download.'),
    ('pixel-games', 'Pixel art', L('Pixel'), 'Hand-made pixel-art games: platformers, shooters, farming, tower defense and adventures with a proper retro look. All free, with no ads.'),
    ('cat-games', 'Cat', L('Cat'), 'Games starring cats: puzzle cats, platforming cats, potion-brewing cats, maths cats and one very round slingshot cat. Free to play in your browser.'),
    ('two-player-games', '2 player', lambda g: friends(g), 'Two-player games to play with a friend on the same device: chess, Four in a Row, Hex, Tic-Tac-Toe, snowball fights and more. Most also let you play the computer.'),
    ('space-games', 'Space', L('Space'), 'Games set among the stars: space shooters, idle space mining, lunar landing, space golf and puzzle games about galaxies.'),
    ('relaxing-games', 'Relaxing', L('Relaxing'), 'Calm, cosy games with no timers and no stress: sorting puzzles, farming, gentle logic puzzles and peaceful management games.'),
    ('idle-games', 'Idle and clicker', L('Incremental'), 'Idle and clicker games that keep growing while you are away: hatch dinosaurs, fill a hen farm, build a tent into a tower, crack asteroids, run a gold rush town, collect space junk and send dwarfs on adventures.'),
    ('survival-games', 'Survival', L('Horde Survival', 'Survival'), 'Survive wave after wave: survivor-style shooters, arena fights and island survival. How long can you last?'),
    ('animal-games', 'Animal', L('Animal'), 'Games with animals: cats, bees, moles, fish, unicorns and more. Cute, free and fun for all ages.'),
    ('3d-games', '3D', L('3D'), 'Free 3D games that run right in your browser: platformers, space racing, puzzle boxes and arena fights, each small enough to load in seconds.'),
    ('brain-games', 'Brain', L('Brain'), 'Free brain games to keep your mind sharp: logic grids, number puzzles, word games, memory tests and clever puzzle games that make you think. Play in your browser with no download.'),
    ('kids-games', 'Kids', lambda g: any(t in g['tl'] for t in ('Cute', 'Easy', 'Animal', 'Relaxing', 'Cat')) and not any(t in g['tl'] for t in ('Gun', 'Zombie', 'Horde Survival', 'War', 'Difficult', 'Fighting')) and 'Shooter' not in g['tags'] and g['id'] not in ('putt-till-you-die', 'afterlife'), 'Friendly, cute games for kids and families: animals, colouring, gentle puzzles and cosy management games. No ads, no chat, no sign-up needed and nothing scary, just safe free games in the browser.'),
    ('car-games', 'Car', L('Car'), 'Free car games: race through traffic, drift round corners, drag race, deliver pizzas and smash cars in a demolition derby. Play on a computer or phone with no download.'),
    ('ball-games', 'Ball', L('Ball'), 'Free ball games: basketball, pool, bowling, mini golf, volleyball, pinball, air hockey and more. Quick to learn and fun to master.'),
    ('jumping-games', 'Jumping', L('Jumping', 'Platform'), 'Jump, hop and leap through free jumping games: pixel platformers, one-button hoppers, parkour runs and tough jump-and-run challenges.'),
    ('fighting-games', 'Fighting', L('Fighting', 'Arena', 'Battle'), 'Free fighting and battle games: sumo, robot brawls, arena fights, card battles and duels against the computer or a friend.'),
    ('magic-games', 'Magic', L('Magic', 'Fantasy'), 'Spells, potions, dragons and wizards: free fantasy and magic games including card duels, potion shops and magical adventures.'),
    ('building-games', 'Building', L('Building'), 'Build towns, castles, rockets and villages in free building games. Plan, place and watch your creation grow.'),
    ('management-games', 'Management', L('Management', 'Business'), 'Run your own shop, farm, hotel, airline or racing team in free management and tycoon games. Earn money, upgrade and grow your business.'),
    ('casual-games', 'Casual', L('Casual'), 'Easy, relaxed casual games for a quick break: simple controls, short rounds and lots of fun. Free in your browser, on phone or computer.'),
    ('pixel-pocket-originals', 'Pixel Pocket original', lambda g: bool(g.get('own')), 'Games made by Pixel Pocket, found nowhere else: rocket building, deep sea diving, darts, detective mysteries, colour by number, idle games, racing games and much more. All free, with no ads.'),
    ('solitaire-games', 'Solitaire', I('bakers-dozen side-by-side free-cell gaps-solitaire spider-solitaire tripeaks klondike pyramid-solitaire golf-solitaire peg-solitaire yukon-solitaire beleaguered-castle mahjong-garden seahaven-towers canfield forty-thieves scorpion-solitaire calculation accordion-solitaire aces-up poker-squares'), 'Free solitaire games online: Klondike, Spider, FreeCell, TriPeaks, Pyramid, Golf, Yukon, Forty Thieves, Scorpion and more patience card games, plus Mahjong and Peg Solitaire. Undo, hints and no ads.'),
    ('word-games', 'Word', I('petal-words secret-scrolls crossword-cottage word-meadow letter-ladder spelling-bee-garden sentence-express word-twins sound-safari word-crafter type-rocket word-guess magna-carta snowman-words rhyme-rowers'), 'Free word games to play in your browser: guess the hidden word, find words in a grid, spell words from falling letters and type words to save your moon base. Great for spelling and vocabulary.'),
    ('math-games', 'Maths', I('paddock-count last-acorn flower-beds tank-tally thermo-garden times-table-quest fraction-pizzeria corner-shop-change number-line-frog shape-shipyard measure-mission tick-tock-town 2048 mini-sudoku calcudoku jigsaw-sudoku kakuro sudoku calculation catculus number-knight zip do-not-make-13'), 'Free maths and number games: times tables, fractions, Sudoku, Kakuro, Calcudoku, 2048, number paths and clever counting puzzles. Fun practice for adding, multiplying and thinking ahead, for kids and grown-ups.'),
    ('cooking-games', 'Cooking', I('icing-on-top soda-slide popcorn-blast cake-tower choc-block donut-five mill-meadow toast-town dough-re-mi fizz-fountain cooking-for-skully black-cat-potions cat-cafe bakery-bliss lemon-stand stack-kitchen pizza-rush sushi-train scoop-drop flapjack-flip cosmic-canteen ice-pop-island fraction-pizzeria fair-slice kitchen-catch'), 'Free cooking games: stack burgers, deliver pizzas, serve sushi, scoop ice cream, run a bakery and brew potions. Quick, colourful kitchen games with no ads.'),
    ('farm-games', 'Farm', I('million-acre-farm wattlebrook-farm pipe-possum meadow-tiles paddock-count pumpkin-splash popcorn-blast berry-burst flower-beds picket-loop flip-flock hen-haven buttercup-dairy quack-quest monkey-mangoes cloud-keeper coin-critters ricochet-ranch outback-rider dewdrop-farm honey-hollow garden-grove merge-garden tiny-farm-valley sheep-herder bonsai-garden mower-mayhem gnome-guard moo-beam tractor-pull bug-catcher lasso-ranch'), 'Free farm and garden games: grow crops, keep bees, herd sheep, mow lawns, pull tractors and look after your own little farm. Cosy, colourful and free in your browser.'),
    ('water-games', 'Water and boat', I('koi-thaw vailani-falls pipe-possum marina-muddle echidna-crossing ferry-friends pearl-loop pumpkin-splash penny-pier foggy-fleet tank-tally bridge-the-bay ring-rescue lap-legends glow-jellies tilty-turtles splashy-seals regatta-bay castaway-cay treasure-tides quack-quest salty-crew dolphin-daze little-gulper whisker-wharf rapids-rush fishing-frenzy aquarium-life deep-sea-explorer sand-castle lighthouse-keeper beach-cricket river-raft cannon-cove tug-boat speedboat-splash kayak-rapids bumper-boats surf-champ sea-battle fleet-strike frog-pond stari-most reel-rivals splash-lagoon sub-hunter harbour-haul wild-voyage skim-stone water-ways beaver-dam high-dive'), 'Free water games: race speedboats and kayaks, surf big waves, go fishing, explore the deep sea, build sand castles and battle on the high seas. Splash in right from your browser.'),
    ('winter-games', 'Winter', I('koi-thaw snow-claim penguin-charge snowball-rumble sniff-squad stocking-stuffer snowball-fight frost-camp slalom-peak penguin-slide frozen-path ski-jump snow-plough curling-cup sled-dogs sleigh-drop powder-play frost-fox bobsleigh-blitz ice-keeper ice-hole snowdrop-lodge summit-trek snowman-words'), 'Free winter games: ski jump, slalom race, slide with penguins, race sled dogs, clear snow, play curling and have a snowball fight. Cosy snowy fun with no download.'),
    ('one-button-games', 'One-button', I('echidna-crossing emu-express jump-rope-jam grapple-galaxy tower-blocks stolen-sword reversed 13-hours ninja-rope dragon-hatchery penguin-slide orbit-hopper cave-flyer ski-jump treetop-zipline slot-racers black-cat-on-a-hot-tin-roof'), 'Free one-button games: tap, click or press one key to play. Simple to learn, perfect on a phone and surprisingly hard to put down.'),
    ('dice-games', 'Dice', I('dice-walker dungeon-dice snakes-and-ladders yacht-dice royal-game-of-ur senet coup-ahoo ludo-party backgammon goose-race'), 'Free dice games online: Yacht dice, Backgammon, Ludo, Snakes and Ladders, the ancient Royal Game of Ur and Senet, and dice-rolling adventures. Roll against the computer or a friend.'),
    ('tower-defense-games', 'Tower defense', I('castle-siege elematter tower-keep the-mongol-horde witches-cauldron gnome-guard last-bastion'), 'Free tower defense games: build towers, place defenders and stop wave after wave of enemies. Plan your defences and play right in your browser.'),
    ('pirate-games', 'Pirate', I('secret-scrolls salty-crew treasure-tides sky-pirates treasure-map cannon-cove coup-ahoo plunder-survivors wild-voyage'), 'Free pirate games: fire cannons, dig for buried treasure, sail airships, bluff at pirate dice and survive a pirate horde. Ahoy, no download needed.'),
    # theme pages (Dec 2026): every game picked by hand, best ones first
    ('tycoon-games', 'Tycoon', P('million-acre-farm pumpkin-splash penny-pier tent-to-tower dino-ranger coaster-cove ice-pop-island splash-lagoon suitcase-express cosmic-canteen magic-market popcorn-palace gem-hollow paw-spa toy-town-works kick-off-park whistle-stop suds-and-shine snowdrop-lodge pine-lake-camp grand-seaside-hotel library-lane harbour-haul tiny-town pet-hotel star-quarry deep-dig bakery-bliss cat-cafe factory-line speedway-tycoon whisker-wharf potion-lab honey-hollow nugget-gully garden-grove lemon-stand orbit-colony pocket-maine'), 'Free tycoon games: build a theme park, dinosaur park, airport, hotel, water park or toy factory from one little stall. Serve customers, hire helpers, buy upgrades and watch your business grow. No download and no ads.'),
    ('dinosaur-games', 'Dinosaur', P('hatch-hill dino-double dino-joust dino-ranger egg-dash raptor-relay dino-dig dusty-museum dino-clues toybox-tactics'), 'Free dinosaur games: run your own dino park, race raptors, rescue eggs from a volcano, dig up fossils and guess the dinosaur from its clues. Fun for kids and dino fans, with no download.'),
    ('train-games', 'Train', P('echidna-crossing tram-lines steam-summit train-tracks whistle-stop signal-box shunting-yard train-guard sentence-express time-train'), 'Free train games: drive a steam train up a mountain, lay tracks, switch signals, sort wagons and run a busy station. Two learning games on rails too. Play in your browser with no download.'),
    ('fishing-games', 'Fishing', P('reel-rivals fishing-frenzy ice-hole wattlebrook-farm harbour-haul whisker-wharf kitty-go-fish little-gulper aquarium-life fish-tank-fill kuro-neko-market'), 'Free fishing games: cast from the dock, fish through the ice, reel in a big one against rivals and sell the catch at the harbour. Plus fish tanks to look after and a cosy game of Go Fish.'),
    ('football-games', 'Football', P('little-league-boss pocket-five penalty-shootout crossbar-kings kick-off-park table-kick quiz-kicks'), 'Free football games, also called soccer: play five-a-side, bend free kicks, win penalty shootouts, spin the table football rods and run your own football ground. Quick matches on phone or computer.'),
    ('golf-games', 'Golf', P('disc-grove mini-golf-quest planet-putt croquet-garden space-golf coding-golf entangolf putt-till-you-die golf-solitaire'), 'Free golf games: mini golf with windmills, golf in space with real gravity, full top-down holes and puzzle golf. There is croquet and a golf card game too. No download needed.'),
    ('physics-games', 'Physics', L('Physics'), 'Free physics games: topple dominoes, swing wrecking balls, build bridges, roll marbles, launch rockets and stack things until they fall. Real bounce, weight and balance in your browser.'),
    ('robot-games', 'Robot', P('robot-rumble little-bot star-quarry inventor-alley measure-mission magnet-boots toybox-tactics underrun'), 'Free robot games: build a battle robot, write simple code to steer a little bot, send mining robots underground and learn how machines work. Play in your browser with no download.'),
    ('spooky-games', 'Spooky', P('boo-brigade ghost-mansion spook-spotter rune-scribe lantern-lost little-knight magic-market black-cat-potions afterlife deathrider cursed-mirror witchcat witches-cauldron six-and-seven'), 'Free spooky games: catch giggling ghosts, explore a haunted mansion, brew potions, build a ghost town and face skeletons in the graveyard. Halloween fun at any time of year.'),
    ('flying-games', 'Flying', P('blast-off-hamster sky-pirates paper-plane rescue-copter sky-squadron sky-control balloon-drift cave-flyer jet-pup broom-post kite-flyer bat-sense drop-zone globe-hopper dragon-hatchery moo-beam'), 'Free flying games: glide a paper plane, pilot a rescue helicopter, sail a pirate airship, float in a hot air balloon, race dragons and guide planes in to land. Take off right from your browser.'),
    ('drawing-games', 'Drawing and art', P('icing-on-top pearl-loop star-weaver snow-claim mosaic-maker glass-garden paint-pot-town mandala-maker pixel-paint pottery-pals symmetry-studio flag-factory snip-shop bonsai-garden block-builder sand-castle shadow-shapes paint-wars'), 'Free drawing and art games: make mandalas, colour by numbers, shape pottery, paint matching halves, style hair and build a pixel town. Calm, creative fun with no download and no ads.'),
    ('music-games', 'Music', P('zoo-beats music-box rhythm-drums chime-time band-runner'+' firework-show'), 'Free music games: play the drums on the beat, mend old music boxes, copy the chimes, answer music questions and burst fireworks right on time. Turn your sound on and play in your browser.'),
    ('hidden-object-games', 'Hidden object', P('sniff-squad hidden-harbour room-rummage spot-the-swap locked-lighthouse detective-case treasure-map second-look dino-dig squirrel-stash'), 'Free hidden object and search games: find things in messy rooms and a busy harbour, spot the difference, hunt for clues, solve mysteries and dig for buried treasure. No download and no ads.'),
    ('marble-games', 'Marble', P('marble-serpent marble-gp playground-marbles marble-works marble-tilt star-hop peg-solitaire'), 'Free marble games: race marbles down wild courses, knock them out of the ring, build marble runs and tilt a wooden maze. Plus two classic marble board games to think over.'),
    ('knight-games', 'Knight and dragon', P('castle-siege knights-trot dragon-draughts anvil-alley paper-dragon dino-joust boss-bash rune-scribe little-knight fern-brave dragon-hatchery spell-duel dungeon-dice tower-keep dungeon-delvers riddle-dragon number-knight cursed-mirror the-mongol-horde super-castle-game'), 'Free knight and dragon games: storm a haunted castle, swing a sword through old ruins, raise baby dragons, defend a keep and roll dice against a fire-breathing boss. Adventure with no download.'),
    ('phone-games', 'Phone', lambda g: not g['needs'], 'Free games that work on your phone or tablet with touch controls. No app to install: open the page and play.'),
]


def hub_of(g):
    for slug, label, test, _ in HUBS[:15]:
        if test(g) and slug != 'logic-puzzles': return slug, label
    return None


PICV = '?v=3'   # raise this, and the ?v= in site/index.html, when many covers change: browsers keep pictures for a day
def picture(base, alt, w, h, lazy=True, prio=False):
    return (f'<img src="{base}.webp{PICV}" alt="{e(alt)}" width="{w}" height="{h}"'
            + (' loading="lazy"' if lazy else '') + (' fetchpriority="high"' if prio else '') + '>')


def head(title, desc, url, image, ld, alt='', size=(960, 720)):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#FFF8EE">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pixel Pocket">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="{size[0]}">
<meta property="og:image:height" content="{size[1]}">
<meta property="og:image:alt" content="{e(alt or title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{image}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
{''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("</", "<\\\\/")}</script>' for x in ld)}
<style>{CSS}@media(pointer:coarse){{textarea{{font-size:16px!important}}}}</style>
</head>
<body>
<header><a class="brand" href="/">{LOGO}<span><b>Pixel</b> Pocket</span></a><a class="all" href="/all-games/">🎮 <span>All {len(GAMES)} games</span></a></header>
"""


def foot():
    links = ' · '.join(f'<a href="/{slug}/">{e(label)} games</a>' for slug, label, *_ in LIVE_HUBS)
    return f"""<footer><p>Pixel Pocket · Free games in your browser · <a href="/">pixelpocketgames.com</a> · <a href="/all-games/">All games A–Z</a> · <a href="/guides/">Game guides</a> · <a href="/privacy/">Privacy</a></p>
<p style="margin-top:8px">{links}</p></footer>
<script src="/account.js" defer></script>
"""


def crumbs_ld(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}


BROAD = {'phone-games', 'pixel-games', 'pixel-pocket-originals', 'casual-games', 'kids-games', 'puzzle-games', 'arcade-games', 'skill-games', 'strategy-games'}
def hubs_of(g): return {s for s, l, t, i in LIVE_HUBS if s not in BROAD and t(g)}


def similar(g, n=8):
    mine = set(g['tags']) | (set(g['tl']) - BASIC)
    mh = hubs_of(g)
    score = lambda x: -(3 * len(set(x['tags']) & set(g['tags'])) + len((set(x['tl']) - BASIC) & mine) + 4 * len(hubs_of(x) & mh))
    return sorted([x for x in GAMES if x is not g], key=lambda x: (score(x), rank(x)))[:n]


def faq(g):
    phone = ('Yes. It works on phones and tablets with touch controls, as well as on a computer.' if not g['needs'] else
             f"It is best on a computer: {g['name']} { {'kb': 'needs a keyboard', 'mouse': 'needs a mouse', 'big': 'comes out very small on a phone'}[g['needs']]}.")
    made = ('It is an original game made for Pixel Pocket.' if g.get('own') else
            f"{g['name']} was made by {g['by']} and is shared under the {g['lic']}. The source code is public at {g['src']}.")
    q = [(f"Is {g['name']} free?", 'Yes. It is completely free to play in your browser, with no download, no sign-up needed and no ads.'),
         (f"Can I play {g['name']} on my phone?", phone),
         (f"How do you play {g['name']}?", g['how']),
         (f"Who made {g['name']}?", made)]
    if friends(g): q.insert(2, (f"Can I play {g['name']} with a friend?", 'Yes. Two people can play on the same device, or you can play against the computer.'))
    return q


def controls(g):
    h = g['how'].lower(); out = []
    if any(k in h for k in ('arrow', 'key', 'space', 'wasd', 'enter', 'shift')): out.append('Keyboard')
    if any(k in h for k in ('mouse', 'click')): out.append('Mouse')
    if not g['needs'] and any(k in h for k in ('tap', 'touch', 'phone', 'drag', 'screen', 'hold')): out.append('Touch')
    return ', '.join(out) or ('Mouse or touch' if not g['needs'] else 'Keyboard')


def share_links(g, url):
    q = lambda t: urllib.parse.quote(t, safe='')
    msg = f"Play {g['name']} free on Pixel Pocket"
    links = [('Facebook', f"https://www.facebook.com/sharer/sharer.php?u={q(url)}"), ('WhatsApp', f"https://wa.me/?text={q(msg + ' ' + url)}"),
             ('X', f"https://twitter.com/intent/tweet?text={q(msg)}&url={q(url)}")]
    return ''.join(f'<a class="sl" href="{e(h)}" target="_blank" rel="noopener">{n}</a>' for n, h in links)


def warms(g):
    """our kit games open on their own title screen, so the page loads them by itself: one Play button, not two"""
    return bool(g.get('own')) and not g['needs'] and (STORE.parent / 'originals' / g['id'] / 'game.js').exists()


def page(g):
    warm = ("\n/* this game has its own title screen: load it once the page is ready, unless the reader is saving data */\n"
            "addEventListener('load', () => setTimeout(() => { if (!(navigator.connection && navigator.connection.saveData)) play(1); }, 300));") if warms(g) else ''
    others = similar(g, 12)
    hub = hub_of(g)
    url = f"{SITE}/{g['id']}/"
    tags = g['tags'] + [t for t in g['tl'] if t not in BASIC and t not in g['tags']]
    taglink = {label.lower(): slug for slug, label, *_ in LIVE_HUBS}
    taglink.update({'cards': 'card-games', 'pixel': 'pixel-games', '2 player': 'two-player-games', 'with friends': 'two-player-games',
                    'incremental': 'idle-games', 'horde survival': 'survival-games', 'logic': 'logic-puzzles'})
    taglink = {k: v for k, v in taglink.items() if v in LIVE_SLUGS}
    tag_html = ''.join(f'<a href="/{taglink[t.lower()]}/">{e(t)}</a>' if t.lower() in taglink else f'<span>{e(t)}</span>' for t in tags)
    phone = 'Works on phones and tablets.' if not g['needs'] else NEED[g['needs']][1] + '.'
    credit = (f"“{e(g['name'])}” · {e(g['note'])}." if g.get('own') else
              f"“{e(g['name'])}” by <a href=\"{e(g['site'])}\" rel=\"nofollow\">{e(g['by'])}</a> · source "
              f"<a href=\"https://{e(g['src'])}\" rel=\"nofollow\">{e(g['src'])}</a> · {e(g['lic'])} · {e(g['note'])}.")
    qs = faq(g)
    game_ld = {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': g['name'], 'url': url,
               'description': g['text'], 'image': f"{SITE}{path(g)}cover.png", 'thumbnailUrl': f"{SITE}/thumbs/g/{g['id']}.jpg",
               'genre': [kind(g)] + g['tags'], 'keywords': ', '.join(tags), 'inLanguage': 'en', 'isAccessibleForFree': True,
               'gamePlatform': ['Web browser'] + ([] if g['needs'] else ['Mobile web browser']),
               'applicationCategory': 'Game', 'operatingSystem': 'Any',
               'playMode': ['SinglePlayer', 'MultiPlayer'] if friends(g) else 'SinglePlayer',
               'author': ({'@type': 'Organization', 'name': 'Pixel Pocket', 'url': SITE} if g.get('own') else
                          {'@type': 'Person', 'name': g['by'], 'url': g['site']}),
               'publisher': {'@type': 'Organization', 'name': 'Pixel Pocket', 'url': SITE},
               'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock'}}
    trail = [('Pixel Pocket', '/')] + ([(f'{hub[1]} games', f'/{hub[0]}/')] if hub else []) + [(g['name'], f"/{g['id']}/")]
    faq_ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qs]}
    devices = 'Phone, tablet and computer' if not g['needs'] else {'kb': 'Computer (keyboard)', 'mouse': 'Computer (mouse)', 'big': 'Computer or tablet'}[g['needs']]
    facts = [('Genre', kind(g) + ' · ' + ', '.join(g['tags'])), ('Players', '1 or 2 players' if friends(g) else '1 player'), ('Devices', devices),
             ('Controls', controls(g)), ('Made by', 'Pixel Pocket (original game)' if g.get('own') else f"{g['by']} · {g['lic']}"), ('Price', 'Free, no ads, no sign-up needed')]
    facts_html = '<dl class="facts">' + ''.join(f'<dt>{e(a)}</dt><dd>{e(b)}</dd>' for a, b in facts) + '</dl>'
    embed_code = (f'<iframe src="{SITE}{path(g)}" width="800" height="600" style="border:0;max-width:100%" '
                  f'allow="fullscreen; autoplay; gamepad" title="{e(g["name"])}"></iframe>'
                  f'<p><a href="{url}">Play {e(g["name"])} free on Pixel Pocket</a></p>')
    embed_html = (f'<section class="card embed"><h2>Put {e(g["name"])} on your site</h2><p>{e(g["name"])} is a Pixel Pocket original. '
                  f'You are welcome to embed it on your website or blog for free. Copy this code:</p>'
                  f'<textarea id="emb" readonly aria-label="Embed code">{e(embed_code)}</textarea>'
                  f'<button class="btn" id="embcopy" type="button">Copy code</button></section>') if g.get('own') else ''
    crumb_html = ' › '.join(f'<a href="{u}">{e(n)}</a>' for n, u in trail[:-1]) + f' › {e(g["name"])}'
    return head(seo_title(g), seo_desc(g), url, f"{SITE}/thumbs/c/{g['id']}.jpg", [game_ld, crumbs_ld(trail), faq_ld], g['alt']) + f"""<main>
  <nav class="crumbs" aria-label="Breadcrumb">{crumb_html}</nav>
  <h1>{e(g['name'])}</h1>
  <p class="by">A free {e(low(kind(g)))} game by {e(g['by'])} · play in your browser</p>
  <div class="stage{' warm' if warm else ''}" id="stage">
    {picture('/thumbs/c/' + g['id'], g['alt'], 960, 720, lazy=False, prio=True)}
    <button class="go" id="go" type="button"{' style="top:80%"' if g.get("own") else ""} aria-label="Play {e(g['name'])}">▶ Play</button>
    <div class="fsbar"><span>{e(g['name'])}</span><button id="fsx" type="button">✕ Close</button></div>
  </div>
  {f'<p class="need">{NEED[g["needs"]][0]} {NEED[g["needs"]][1]}</p>' if g['needs'] else ''}
  <div class="share"><button class="btn" id="fs" type="button">⛶ Full screen</button><button class="btn" id="share" type="button">🔗 Share this game</button>{share_links(g, url)}<span id="shared" aria-live="polite"></span></div>
  <section class="next"><h2>Play next</h2><div class="nextrow">{''.join(f'<a href="/{x["id"]}/">{picture("/thumbs/g/" + x["id"], "", 320, 240)}<b>{e(x["name"])}</b></a>' for x in others[:4])}</div></section>
  <div class="cols">
    <div>
      <section class="card"><h2>How to play {e(g['name'])}</h2><p>{e(g['how'])}</p>{guide_link(g)}</section>
      <section class="card"><h2>Game details</h2>{facts_html}</section>
      <section class="card"><h2>About {e(g['name'])}</h2><p>{e(g['text'])}</p><p style="margin-top:8px">{phone} No download, no sign-up needed and no ads.</p>
        <div class="tags">{tag_html}</div></section>
      <section class="card faq"><h2>Questions</h2>{''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in qs)}</section>
      {embed_html}
      <section class="card"><h2>Credits</h2><p class="credit">{credit} This game belongs to its creator and is shown with its licence. Made it? <a href="mailto:hello@pixelpocketgames.com?subject={e('Pixel Pocket: ' + g['name'])}">Email us</a> for a credit fix or takedown.</p></section>
    </div>
    <aside class="more"><h2>More games like {e(g['name'])}</h2><div class="grid">
      {''.join(f'<a href="/{x["id"]}/">{picture("/thumbs/g/" + x["id"], "", 320, 240)}{e(x["name"])}</a>' for x in others[4:])}
    </div><p style="margin-top:14px">{f'<a href="/{hub[0]}/">More {e(low(hub[1]))} games →</a><br>' if hub else ''}<a href="/all-games/">All {len(GAMES)} games →</a></p></aside>
  </div>
</main>
{foot()}<script>
const stage = document.getElementById('stage');
function play(quiet) {{
  if (stage.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = '{path(g)}?v=2'; f.title = {json.dumps(g['name'] + ' game')};
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin'); f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
  if (quiet === 1) {{ f.style.visibility = 'hidden'; f.addEventListener('load', () => setTimeout(() => {{ f.style.visibility = ''; tidy(); }}, 250), {{ once: true }}); stage.appendChild(f); }}
  else {{ tidy(); stage.appendChild(f); f.focus(); }}
  function tidy() {{ [...stage.children].forEach(x => {{ if (x.className !== 'fsbar' && x !== f) x.remove(); }}); }}
}}
document.getElementById('go').addEventListener('click', play);{warm}
/* real full screen where the browser allows it (not on iPhones), otherwise the game fills the window; the phone's back button closes it */
function full(on) {{
  if (on === stage.classList.contains('full')) return;
  stage.classList.toggle('full', on); document.documentElement.style.overflow = on ? 'hidden' : '';
  if (on) {{ play(); history.pushState({{ full: 1 }}, ''); if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {{}}); stage.querySelector('iframe').focus(); }}
  else {{ if (document.fullscreenElement) document.exitFullscreen().catch(() => {{}}); if (history.state && history.state.full) history.back(); }}
}}
document.getElementById('fs').addEventListener('click', () => full(true));
document.getElementById('fsx').addEventListener('click', () => full(false));
addEventListener('popstate', () => full(false));
document.addEventListener('keydown', ev => {{ if (ev.key === 'Escape') full(false); }});
document.addEventListener('fullscreenchange', () => {{ if (!document.fullscreenElement) full(false); }});
document.getElementById('share').addEventListener('click', async () => {{
  const d = {{title: {json.dumps(g['name'] + ' – free on Pixel Pocket')}, url: {json.dumps(url)}}}, o = document.getElementById('shared');
  try {{ if (navigator.share) {{ await navigator.share(d); return; }} await navigator.clipboard.writeText(d.url); o.textContent = 'Link copied!'; }}
  catch (err) {{ if (err && err.name !== 'AbortError') o.textContent = d.url; }}
}});
const ec = document.getElementById('embcopy');
if (ec) ec.addEventListener('click', async () => {{ const t = document.getElementById('emb'); t.select();
  try {{ await navigator.clipboard.writeText(t.value); ec.textContent = 'Copied!'; }} catch (err) {{ document.execCommand('copy'); ec.textContent = 'Copied!'; }} }});
</script>
</body>
</html>
"""


def privacy_page():
    """What the site keeps about people. Change this whenever worker/index.js or site/account.js keeps something new."""
    parts = [
        ('The short version', ['You can play every game without an account.', 'We never sell anything about players, and there are no ads that follow you around.',
                               'If a grown-up signs in to save games, we keep as little as we can.']),
        ('If you just play', ['Your scores, levels and favourites are kept in your own browser, on your own device. They are not sent to us, unless you choose to join a leaderboard.',
                              'Like every website, our host (Cloudflare) sees your internet address for a moment so it can send you the page, and gives us simple counts of visits.',
                              'Our lettering comes from Google Fonts, so Google sees that a page was opened.']),
        ('If a grown-up signs in', ['Signing in is only for people aged 18 or over. They can then add players, with made-up nicknames, for their family.',
                                    'We keep: the account number Google gives us, the nicknames and pictures you choose, the saved games, and the last day you visited.',
                                    'Google also sends us your name, email address and photo when you sign in. We do not keep them.',
                                    'We use one cookie to remember that you are signed in and one to show the right button. Nothing is used for ads.',
                                    'Saved games are kept by Cloudflare for us, and may be stored outside your country.']),
        ('If you join a leaderboard', ['Some games have a leaderboard. You only go on it if you pick a username and press the button.',
                                       'We keep: the username, your best tries and times, and the last day you played. Everybody can see the username, tries and times. No email or account is needed.',
                                       'You can change your username or take yourself off the leaderboard in the game, straight away. Names nobody has played under for two years are deleted by themselves.',
                                       'If players report a username we hide it, and keep a note that it was reported.']),
        ('For kids', ['Please ask a grown-up before signing in, and never use your real name as a nickname or a leaderboard username.', 'Nicknames are only seen by people signed in to your family\'s account. Leaderboard usernames are seen by everybody. There is no chat.']),
        ('Seeing and deleting it', ['In the account window, a grown-up can delete a player, or the whole account, straight away. Backup copies are gone within 30 days.',
                                    'Accounts nobody has used for two years are deleted by themselves.',
                                    'To ask anything, or to have something looked at or removed, email hello@pixelpocketgames.com.'])]
    url = f'{SITE}/privacy/'
    body = ''.join(f'<section class="card"><h2>{e(h)}</h2><ul>' + ''.join(f'<li>{e(x)}</li>' for x in li) + '</ul></section>' for h, li in parts)
    return head('Privacy – Pixel Pocket', 'What Pixel Pocket keeps about players, in plain words: nothing if you just play, and very little if you join a leaderboard or a grown-up signs in to save games.', url, f'{SITE}/store-thumb.png', [crumbs_ld([('Pixel Pocket', '/'), ('Privacy', '/privacy/')])]) + f"""<main>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › Privacy</nav>
  <h1>Privacy</h1><p class="by">In plain words, for kids and grown-ups</p>
  <div style="max-width:760px">{body}</div>
</main>
{foot()}</body>
</html>
"""


def blurb(g):
    t = re.split(r'(?<=[.!?])\s', g['text'])[0]
    return t if len(t) <= 110 else t[:107].rsplit(' ', 1)[0] + '…'


# cover pictures for the categories: drawn by tools/dev/catcovers.js
def has_cover(slug): return (STORE / 'thumbs' / 'cat' / f'{slug}.webp').exists()
def banner(slug): return f'<img class="hubpic" src="/thumbs/cat/{slug}.webp?v=3" alt="" width="960" height="324">\n  ' if has_cover(slug) else ''


def hub_page(slug, label, games, intro):
    url = f"{SITE}/{slug}/"
    lab = ' '.join(w[:1].upper() + w[1:] for w in label.split())
    title = f"{len(games)} Free {lab} Games Online – No Download | Pixel Pocket"
    if len(title) > 70: title = f"{len(games)} Free {lab} Games Online | Pixel Pocket"
    if len(title) > 70: title = f"Free {lab} Games Online | Pixel Pocket"
    desc = sentences(intro, 158)
    item_ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': f'Free {low(label)} games', 'url': url,
               'description': intro, 'mainEntity': {'@type': 'ItemList', 'numberOfItems': len(games), 'itemListElement': [
                   {'@type': 'ListItem', 'position': i + 1, 'url': f"{SITE}/{g['id']}/", 'name': g['name']} for i, g in enumerate(games)]}}
    trail = [('Pixel Pocket', '/'), (f'{label} games', f'/{slug}/')]
    top = ', '.join(g['name'] for g in games[:3])
    phones = sum(1 for g in games if not g['needs'])
    hq = [(f'Are these {low(label)} games free?', f'Yes. All {len(games)} {low(label)} games on Pixel Pocket are free to play in your browser, with no download, no sign-up needed and no ads.'),
          (f'Can I play {low(label)} games on my phone?', f'Yes, {phones} of them work on phones and tablets with touch controls. Look for games without the keyboard badge.'),
          (f'What are the best {low(label)} games here?', f'Popular picks include {top}. Every game is played and checked before it goes in the store.')]
    faq_ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in hq]}
    cards = ''.join(f'<a href="/{g["id"]}/">{picture("/thumbs/g/" + g["id"], g["alt"], 320, 240, lazy=i > 7)}<b>{e(g["name"])}</b><small>{e(blurb(g))}</small></a>'
                    for i, g in enumerate(games))
    chips = ''.join(f'<a href="/{s}/">{e(l)} games</a>' for s, l, *_ in LIVE_HUBS if s != slug)
    cov = has_cover(slug)
    return head(title, desc, url, f"{SITE}/thumbs/cat/{slug}.jpg" if cov else f"{SITE}/thumbs/c/{games[0]['id']}.jpg", [item_ld, crumbs_ld(trail), faq_ld], **({'alt': f'Pixel art cover for the {low(label)} games on Pixel Pocket', 'size': (960, 504)} if cov else {})) + f"""<main>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › {e(label)} games</nav>
  {banner(slug)}<h1>Free {e(low(label))} games</h1>
  <p class="intro">{e(intro)}</p>
  <div class="hub">{cards}</div>
  <section class="card faq" style="margin-top:26px"><h2>Questions</h2>{''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in hq)}</section>
  <div class="chips">{chips}</div>
</main>
{foot()}</body>
</html>
"""


# ---------- how-to pages ----------
def guide_link(g):
    return f'<p style="margin-top:10px"><a class="btn" style="text-decoration:none" href="/guides/{g["id"]}/">📖 Tips and guide</a></p>' if g['id'] in GUIDES else ''


def guide_block(b):
    if isinstance(b, str): return f'<p>{b}</p>'
    if isinstance(b, list): return '<ul>' + ''.join(f'<li>{x}</li>' for x in b) + '</ul>'
    row = lambda r, t: '<tr>' + ''.join(f'<{t}>{x}</{t}>' for x in r) + '</tr>'
    return '<div class="tw"><table><thead>' + row(b[0], 'th') + '</thead><tbody>' + ''.join(row(r, 'td') for r in b[1:]) + '</tbody></table></div>'


def guide_page(g, today):
    d = GUIDES[g['id']]; url = f"{SITE}/guides/{g['id']}/"; pic = f"{SITE}/thumbs/c/{g['id']}.jpg"
    trail = [('Pixel Pocket', '/'), ('Game guides', '/guides/'), (g['name'], f"/guides/{g['id']}/")]
    org = {'@type': 'Organization', 'name': 'Pixel Pocket', 'url': SITE}
    ld = {'@context': 'https://schema.org', '@type': 'Article', 'headline': d['title'], 'description': d['desc'], 'image': pic, 'url': url,
          'dateModified': today, 'inLanguage': 'en', 'author': org, 'publisher': org, 'about': {'@type': 'VideoGame', 'name': g['name'], 'url': f"{SITE}/{g['id']}/"}}
    slug = lambda h: re.sub(r'[^a-z0-9]+', '-', h.lower()).strip('-')
    play = f'<p style="margin:14px 0 20px"><a class="btn play" href="/{g["id"]}/">▶ Play {e(g["name"])}</a></p>'
    others = [x for x in similar(g, len(GAMES)) if x['id'] in GUIDES][:4]
    return head(d['title'], d['desc'], url, pic, [ld, crumbs_ld(trail)], g['alt']) + f"""<main class="guide">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › <a href="/guides/">Game guides</a> › {e(g['name'])}</nav>
  <h1>{e(d['title'])}</h1>
  <p class="intro">{d['intro']}</p>
  <div class="stage">{picture('/thumbs/c/' + g['id'], g['alt'], 960, 720, lazy=False, prio=True)}</div>
  {play}
  <nav class="toc" aria-label="In this guide">{''.join(f'<a href="#{slug(h)}">{e(h)}</a>' for h, _ in d['parts'])}</nav>
  {''.join(f'<section class="card" id="{slug(h)}"><h2>{e(h)}</h2>{"".join(guide_block(b) for b in bs)}</section>' for h, bs in d['parts'])}
  <section class="card" id="controls"><h2>Controls</h2><p>{e(g['how'])}</p></section>
  {play}
  <section class="next"><h2>More guides</h2><div class="nextrow">{''.join(f'<a href="/guides/{x["id"]}/">{picture("/thumbs/g/" + x["id"], "", 320, 240)}<b>{e(x["name"])}</b></a>' for x in others)}</div></section>
</main>
{foot()}</body>
</html>
"""


def guides_index():
    gs = sorted([g for g in GAMES if g['id'] in GUIDES], key=lambda g: list(GUIDES).index(g['id'])); url = f'{SITE}/guides/'
    intro = 'Tips, tables and tricks for our own games: how to earn three stars, beat the bosses and spend your coins well.'
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Game guides', 'url': url, 'description': intro}
    cards = ''.join(f'<a href="/guides/{g["id"]}/">{picture("/thumbs/g/" + g["id"], g["alt"], 320, 240, lazy=i > 7)}<b>{e(g["name"])}</b><small>{e(GUIDES[g["id"]]["title"].split(": ", 1)[-1])}</small></a>' for i, g in enumerate(gs))
    return head('Game Guides: Tips and How to Win | Pixel Pocket', intro, url, f"{SITE}/thumbs/c/{gs[0]['id']}.jpg", [ld, crumbs_ld([('Pixel Pocket', '/'), ('Game guides', '/guides/')])]) + f"""<main>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › Game guides</nav>
  <h1>Game guides</h1>
  <p class="intro">{e(intro)}</p>
  <div class="hub">{cards}</div>
</main>
{foot()}</body>
</html>
"""


def az_page():
    url = f"{SITE}/all-games/"
    groups = {}
    for g in sorted(GAMES, key=lambda g: g['name'].lower().lstrip('the ') if False else g['name'].lower()):
        k = g['name'][0].upper(); groups.setdefault(k if k.isalpha() else '0–9', []).append(g)
    body = ''.join(f'<h2>{e(k)}</h2><ul>' + ''.join(f'<li><a href="/{g["id"]}/">{e(g["name"])}</a> · {e(low(kind(g)))}</li>' for g in v) + '</ul>'
                   for k, v in sorted(groups.items(), key=lambda kv: (kv[0] != '0–9', kv[0])))
    chips = ''.join(f'<a href="/{s}/">{e(l)} games</a>' for s, l, *_ in LIVE_HUBS)
    intro = f'Every game on Pixel Pocket, A to Z: {len(GAMES)} free browser games with no ads, no downloads and no sign-up needed.'
    return head(f'All {len(GAMES)} Free Games A–Z | Pixel Pocket', intro, url, f"{SITE}/store-thumb.png",
                [crumbs_ld([('Pixel Pocket', '/'), ('All games', '/all-games/')])]) + f"""<main>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Pixel Pocket</a> › All games</nav>
  {banner('all-games')}<h1>All games A–Z</h1>
  <p class="intro">{e(intro)}</p>
  <div class="chips" style="margin:0 0 10px">{chips}</div>
  <div class="az">{body}</div>
</main>
{foot()}</body>
</html>
"""


def img(src, dst, size, q):
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        im = Image.open(src).convert('RGB')
        if im.size != size: im = im.resize(size, Image.LANCZOS)
        if dst.suffix == '.webp': im.save(dst, 'WEBP', quality=q, method=6)
        else: im.save(dst, quality=q, optimize=True)


LIVE_HUBS = [(s, l, t, i) for s, l, t, i in HUBS if sum(1 for g in GAMES if t(g)) >= 5]
LIVE_SLUGS = {s for s, *_ in LIVE_HUBS}


# The sitemap's "last changed" dates are real: a page keeps its date until its own words change (counts, menus and
# "more games" lists do not count). Google stops believing dates that all move together. Kept in tools/changed.json.
CHANGED = pathlib.Path(__file__).with_name('changed.json')
def last_changed():
    old = json.loads(CHANGED.read_text()) if CHANGED.exists() else {}; new = {}; today = datetime.date.today().isoformat()
    def when(loc, html):
        t = ''.join(re.findall(r'<title>.*?</title>|<meta name="description"[^>]*>', html, re.S)); m = html.find('<main'); t += html[m:] if m >= 0 else ''
        t = re.split(r'<aside|<footer', t)[0]; t = re.sub(r'<section class="next".*?</section>', '', t, flags=re.S); t = re.sub(r'<[^>]+>|\?v=\d+|20\d\d-\d\d-\d\d', ' ', t); t = re.sub(r'\s+', ' ', re.sub(r'\d+ (free )?(games|originals)', 'games', t))
        h = hashlib.md5(t.encode()).hexdigest()[:12]; o = old.get(loc); new[loc] = o if o and o[0] == h else [h, today]; return new[loc][1]
    def save(): CHANGED.write_text('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(new.items())) + '\n}\n')
    return when, save


def main():
    for d in ('g', 'c'): (STORE / 'thumbs' / d).mkdir(parents=True, exist_ok=True)
    ids = {g['id'] for g in GAMES}
    assert not ids & LIVE_SLUGS and not ids & RESERVED, ids & (LIVE_SLUGS | RESERVED)
    for g in GAMES:
        d = STORE / g['id']; d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(page(g), encoding='utf-8')
        cov = STORE / path(g).strip('/') / 'cover.png'
        img(cov, STORE / 'thumbs' / 'g' / f"{g['id']}.jpg", (320, 240), 82)
        img(cov, STORE / 'thumbs' / 'g' / f"{g['id']}.webp", (320, 240), 80)
        img(cov, STORE / 'thumbs' / 'c' / f"{g['id']}.webp", (960, 720), 80)
        img(cov, STORE / 'thumbs' / 'c' / f"{g['id']}.jpg", (960, 720), 82)
    for slug, label, test, intro in LIVE_HUBS:
        o = getattr(test, 'order', None)
        games = sorted([g for g in GAMES if test(g)], key=(lambda g: o.index(g['id'])) if o else rank)
        (STORE / slug).mkdir(exist_ok=True)
        (STORE / slug / 'index.html').write_text(hub_page(slug, label, games, intro), encoding='utf-8')
    home = STORE / 'index.html'; h = home.read_text(encoding='utf-8')
    a, b = h.index('<!--hubs-->') + len('<!--hubs-->'), h.index('<!--/hubs-->')
    links = ' · '.join(f'<a href="/{s}/">{e(l)} games</a>' for s, l, *_ in LIVE_HUBS) + ' · <a href="/all-games/">All games A–Z</a> · <a href="/guides/">Game guides</a>'
    h = h[:a] + links + h[b:]
    # the "Pick a theme" cards on the front page: one per hand-picked theme page
    IC = {'tycoon-games': '🏗️', 'dinosaur-games': '🦖', 'train-games': '🚂', 'fishing-games': '🎣', 'football-games': '⚽', 'golf-games': '⛳', 'physics-games': '🧱', 'robot-games': '🤖', 'spooky-games': '👻', 'flying-games': '✈️',
          'drawing-games': '🎨', 'music-games': '🎵', 'hidden-object-games': '🔎', 'marble-games': '🔮', 'knight-games': '🐉', 'winter-games': '❄️', 'cooking-games': '🍳', 'farm-games': '🚜', 'cat-games': '🐱', 'pirate-games': '🏴‍☠️'}
    BG = ['#DDEEFF', '#FFE3DF', '#FFF0C7', '#D9F5EA']; live = {s: (l, sum(1 for g in GAMES if t(g))) for s, l, t, _ in LIVE_HUBS}
    cards = ''.join(f'<a class="cat" href="/{s}/" style="background:{BG[i % 4]}">{f'<img src="/thumbs/cat/{s}-s.webp?v=3" alt="" width="384" height="288" loading="lazy">' if has_cover(s) else f'<span class="big" aria-hidden="true">{ic}</span>'}<b>{e(live[s][0])}</b><small>{live[s][1]} games</small></a>' for i, (s, ic) in enumerate(x for x in IC.items() if x[0] in live))
    a, b = h.index('/*kinds*/') + 9, h.index('/*/kinds*/')
    h = h[:a] + ','.join(json.dumps(g['id']) + ':' + json.dumps(kind(g), ensure_ascii=False) for g in GAMES if g['id'] in KW) + h[b:]
    a, b = h.index('<!--themes-->') + len('<!--themes-->'), h.index('<!--/themes-->')
    home.write_text(h[:a] + cards + h[b:], encoding='utf-8')
    hp = STORE / '_headers'; hs = hp.read_text(encoding='utf-8')
    # One rule for every game: a rule per game went past Cloudflare's limit of 100 _headers rules.
    block = '# embed-start (written by build_pages.py: game files may be embedded on other sites; store pages stay SAMEORIGIN)\n/games/*\n  ! X-Frame-Options\n  X-Robots-Tag: noindex, indexifembedded\n# embed-end\n'
    if '# embed-start' in hs: hs = hs[:hs.index('# embed-start')] + block + hs[hs.index('# embed-end') + len('# embed-end\n'):]
    else: hs = hs.rstrip('\n') + '\n\n' + block
    hp.write_text(hs, encoding='utf-8')
    (STORE / 'all-games').mkdir(exist_ok=True)
    (STORE / 'all-games' / 'index.html').write_text(az_page(), encoding='utf-8')
    when, save = last_changed()
    byid = {g['id']: g for g in GAMES}
    for i in GUIDES:
        (STORE / 'guides' / i).mkdir(parents=True, exist_ok=True)
        (STORE / 'guides' / i / 'index.html').write_text(guide_page(byid[i], when(f'/guides/{i}/', guide_page(byid[i], '2000-01-01'))), encoding='utf-8')
    (STORE / 'guides' / 'index.html').write_text(guides_index(), encoding='utf-8')
    (STORE / 'privacy').mkdir(exist_ok=True); (STORE / 'privacy' / 'index.html').write_text(privacy_page(), encoding='utf-8')
    u = lambda loc, extra='': f'  <url><loc>{SITE}{loc}</loc><lastmod>' + when(loc, (STORE / loc.strip('/') / 'index.html').read_text(encoding='utf-8')) + f'</lastmod>{extra}</url>'
    urls = [u('/'), u('/all-games/'), u('/privacy/')] + [u(f'/{s}/') for s, *_ in LIVE_HUBS] + [u('/guides/')] + [u(f'/guides/{i}/') for i in GUIDES] + \
           [u(f'/{g["id"]}/', f'<image:image><image:loc>{SITE}{path(g)}cover.png</image:loc></image:image>') for g in GAMES]
    (STORE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                                       'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + '\n'.join(urls) + '\n</urlset>\n'); save()
    print(f'{len(GAMES)} game pages, {len(LIVE_HUBS)} category pages, sitemap with {len(urls)} addresses')


if __name__ == '__main__':
    main()

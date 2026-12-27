# Dragon Rider (private draft)

A 3D flying and smashing game. On 27 Dec 2026 he asked for it to be "a more destruction game" where the dragon destroys cities, "but it needs to have a point". The point: Baron Brasspot built clockwork cities on top of all twelve villages, took the gold and caged 19 baby dragons. Smash 70% of a city, open its cages, topple its clock tower (and a tin giant on three islands) and the village comes back, with its two old flying jobs. Gold buys five upgrades at the nest. Only machines live in the cities: nobody is hurt.

Build: `bash chk.sh` (builds `Dragon_Rider.html`, checks for repeated names). Work copy: /home/claude/dragon; the version before the cities is in git (868aae594). Save key `dragon-rider-save-v1`: old saves keep their dragon, gold and stars and hear the story once.

- `city.js` the cities and how they fight, no drawing (`plan`, `City`, `TIER`, `ORDER`). Never change the order things are put down in `plan`: saves remember fallen buildings by number. Toughness by tier is `this.hp`.
- `raid.js` fireballs, ramming, roar, upgrades (`UP`), winning, knocked out, and drawing all of it. `phys.js` is the stone engine from Knock It Down.
- `land.js`, `scene.js`, `models.js`, `castle.js`, `gfx.js` from Tidewick. `isles.js` villages, nest, fruit, golden scales. `dragon.js` every bone of the dragon. `quests.js` the 24 jobs. `game.js` flight, camera, jobs. `ui.js` menus, chart, thumbs.

Tests: `raidbot.js .5` a test player frees all twelve islands (about 25 s for the first, 100 s for the last; a person takes a few times longer); `plan.js` every city stands up by itself; `auto.js` flies every job; `real.js 390 844` and `844 390` real thumbs; `live.js file`; `shot.js` pictures.

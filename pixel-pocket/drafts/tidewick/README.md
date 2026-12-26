# Tidewick (private draft)

An island city builder: roads, homes, farms, workshops, four kinds of folk, ships and a second island. All our own: engine, land, models, name, words, music, code.

Build: `python3 build.py` makes `Tidewick.html`, one file. Save key `tidewick-save-v1` (options `tidewick-options-v1`).

| File | What it does |
|---|---|
| `gfx.js` | Drawing engine (from Solmarea, changed). Land is material 20, thatch 19. `kind`/`add` draw many copies, near and far shapes |
| `land.js` | The islands, forest, clay/sand/ore spots. **Never change the seeds, sizes or numbers: saves use its squares** |
| `data.js` | Goods, folk, buildings, prices |
| `scene.js` | Land and tree shapes, what is painted on the ground, coloured squares when placing |
| `models.js` | Every building (`MD`), field crops (`FD`), smoke and sails (`FX`). Front is +z, one unit is one square |
| `sim.js` | The town itself, no screen needed: placing, roads, carts, needs, ships, trader, letters, goals (`GOALS`) |
| `life.js` | Folk, carts, animals, ships, birds, smoke, ground colours |
| `sea.js` | Raiders, the Kestrel (guard ship you steer and fire), cannon towers, upgrades. The raider clock is `raid` in `sim.js` |
| `things.js` | Menu pictures, made from the models |
| `ui.js`, `style.css`, `index.src.html`, `audio.js` | Menus, fingers, saving, sound |

Tests: `node bot.js 170 6 out.json` (a very fast test player; reaches every kind of folk), `node touch.js` (real taps through the opening), `node monkey.js 45 [save]`, `node perf.js save.json`, `node fight.js` (28 sea battles, with and without upgrades), `SAVE=x.json node shot.js '[js...]'` (pictures in /tmp), `node look.js` (a bare model page), `bash chk.sh` (clashing names), `node map.js save.json`.

Rules: nobody leaves for good, nothing burns, nothing to buy, an empty purse gets a gift. Settlers do settler jobs, so moving a home up is refused when those hands are needed.

Sea battles: nobody is hurt, a beaten raider sails off and leaves a chest, a beaten Kestrel is mended in 45 seconds and the next raider is easier. Raiders can be switched off under Ships.

Test copy: `python3 tester.py` (after `build.py`) makes `Tidewick_all_unlocked.html`: everything open, a big town (`test_town.json`), its own save and a Test button (`tester.js`). `node testtest.js` presses every button. Update both pages together.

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

- `fleettest.js [old save]` checks the sea without a screen (ways between ports, battles, trade, loans, settling, old saves); `fleetui.js` does it all with real finger taps (`W=844 H=390` for sideways).

Rules: nobody leaves for good, nothing burns, nothing to buy, an empty purse gets a gift. Settlers do settler jobs, so moving a home up is refused when those hands are needed.

Sea battles: nobody is hurt, a beaten raider sails off and leaves a chest, a beaten Kestrel is mended in 45 seconds and the next raider is easier. Raiders can be switched off under Ships.

Test copy: `python3 tester.py` (after `build.py`) makes `Tidewick_all_unlocked.html`: everything open, a big town (`test_town.json`), its own save and a Test button (`tester.js`). `node testtest.js` presses every button. Update both pages together.

## The wider sea (added late on 26 Dec 2026)
- Six islands in `land.js` (`ISLES`): 0 Tidewick, 1 Marrow Cay, 2 Heron Isle (0 to 2 can be ours), 3 Sorrel Point and 4 Lantern Reach (traders), 5 Blackfeather Rock (pirates). The map grew from 192 to 288 squares; `grown()` in `sim.js` moves old saves across, so never remove it, and never change `N`, `ISLES` or `PORTS` again.
- `fleet.js` has no screen in it: other folk's towns (`npcTown`), ways over the sea (`seaPath`), ships and orders (`order`), battles, the fort, trade routes (`routeStep`, `worth` stops a ship buying at a loss), settling (`KIT` must be on board) and loans.
- `sea.js` draws it and holds the ships sheet (`shipSheet`) and command mode (`cmd`, `cmdTap`). There is no steering by hand any more: he asked for it to go.
- `foot()` functions must have names that are not used in another file: all files share one space.

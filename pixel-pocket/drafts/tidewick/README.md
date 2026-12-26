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
| `sea.js` | What the sea looks like, command mode, and the Ships, Traders, Lords and Pirates pages |
| `things.js` | Menu pictures, made from the models |
| `ui.js`, `style.css`, `index.src.html`, `audio.js` | Menus, fingers, saving, sound |

- `fleettest.js [old save]` checks the sea without a screen (ways between ports, battles, trade, loans, settling, old saves); `fleetui.js` does it all with real finger taps (`W=844 H=390` for sideways).

Rules: nobody leaves for good, nothing burns, nothing to buy, an empty purse gets a gift. Settlers do settler jobs, so moving a home up is refused when those hands are needed.

Sea battles: nobody is hurt, a beaten raider sails off and leaves coins, a beaten ship limps home and is mended. Raiders and war fleets can be switched off under Ships, Pirates.

Test copy: `python3 tester.py` (after `build.py`) makes `Tidewick_all_unlocked.html`: everything open, a big town (`test_town.json`), its own save and a Test button (`tester.js`). `node testtest.js` presses every button. Update both pages together.

## The wider sea (added late on 26 Dec 2026)
- Six islands in `land.js` (`ISLES`): 0 Tidewick, 1 Marrow Cay, 2 Heron Isle (0 to 2 can be ours), 3 Sorrel Point and 4 Lantern Reach (traders), 5 Blackfeather Rock (pirates). The map grew from 192 to 288 squares; `grown()` in `sim.js` moves old saves across, so never remove it, and never change `N`, `ISLES` or `PORTS` again.
- `fleet.js` has no screen in it: other folk's towns (`npcTown`), ways over the sea (`seaPath`), ships and orders (`order`), battles, the fort, trade routes (`routeStep`, `worth` stops a ship buying at a loss), settling (`KIT` must be on board) and loans.
- `sea.js` draws it and holds the ships sheet (`shipSheet`) and command mode (`cmd`, `cmdTap`). There is no steering by hand any more: he asked for it to go.
- `foot()` functions must have names that are not used in another file: all files share one space.

## Medieval town, walls and lords (27 Dec 2026)
- `castle.js`: every medieval model (houses, three sizes of castle, wall pieces `w1s` to `w3g`). It takes the place of same-named looks in `models.js`. **The first designs are kept in `original-look/`** (models and both playable pages) for use in other games: don't delete them.
- `walls.js`: `ring(is, 'town' or 'castle')` works out a closed line round things, `layWall`, `unwall`, `wallParts` (where towers and gates go), `guarded` (homes safe inside pay 10% more), `growCastle`.
- `lords.js`: Lord Corvin (Ravensholt), Duchess Elspeth (Dunmarrow), Baron Osric (Highmere). `rel` -100 to 100, allies, wars, gifts, favours, demands. Their towns grow with `g`.
- The map is 480 squares and has 12 islands. `ISLES` holds where the first six used to be and `MOVED` where they went; each keeps its exact shape so old towns fit. `grown()` moves 192 and 288 square saves across. Never change `N`, `ISLES`, `MOVED` or `PORTS`.
- Tests: `lordtest.js [old save]` (no screen), `castletest.js` (real taps, `W=844 H=390` for sideways), `sheetm.js [names]` (a picture of every building).
- The test player in `bot.js` never finds room for a castle because it keeps its street grid clear, so its goals stop there.
- `fulltown.js` plans the finished kingdom (great castle in the middle, six walled islands, 12 ships, two allies) and writes `full_town.json`; `tester.py` then makes `Tidewick_finished_kingdom.html` as well (own save `tidewick-full-v1`; workshops there never run short of hands). Run it again after any change to `land.js` places or building sizes.

## New game screen (27 Dec 2026)
- `setup.js`: `S.no` (islands left out), `S.diff` (0 Peaceful, 1 Easy, 2 Normal, 3 Hard; the numbers are in `DIFF`), `S.free` (free building). Old saves have none of these and play as Normal with every island. `setIsles` sinks islands and brings them back; use `isOn(i)` before showing or using any island, lord or trader. `GNEED` skips goals that make no sense in a game.
- Tidewick and Marrow Cay are always in. The screen itself is `setupBox` in `ui.js`. Free building has its own save (the story key plus `-free`), so it never touches the story.
- Test: `setuptest.js` (real taps, `W=844 H=390` for sideways).

## Guided start and help (27 Dec 2026)
- `help.js` (no screen): `wrongs()` makes the "What needs a hand?" list, worst first; `upInfo` and `upMany` move up many homes at once (homes near a school go first, jobs are never left short). `guide.js`: Tobin's guided start (`S.gd`), "Show me how" on every goal card (`goalStep` says what to tap next), the list page and the bulk buttons. Old saves have no `S.gd`, so no guide starts by itself.
- `taps.js`: buttons answer on finger-lift, even after a quick swipe or if the page was drawn again under the finger. Keep it before `ui.js`.
- Fixed at the same time: the clay, sand and ore pits stopped the game when an island with such a spot was left out; a trade ship whose load did not fit at the far end sailed about full for ever.
- Tests: `guidetest.js [goals]` (a new player who only does what Tobin points at; `W=844 H=390` sideways), `helptest.js [save]`, `diag.js save` (the list for a saved town), `goalcheck.js save minutes`, `live.js file`, `snd.js file`.
- All 45 goals were reached under the real rules by `bot.js 170 7` (44 of them in one run) plus about four more minutes of saving glass for the last one. About 80 to 130 minutes for a tidy player who never stops; a person takes longer. Following only Tobin's pointing reaches about goal 30 of 45; after that the player has to plan the town.

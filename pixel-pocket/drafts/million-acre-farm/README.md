# Million Acre Farm

An idle farming game that gets enormous. You start with one paddock and your finger. When all 24 paddocks of a map are yours, the whole farm shrinks into ONE paddock of a map 25 times bigger. Five maps later you own exactly 1,000,000 acres, and you can zoom from the whole island right back down to the first patch. One finger, nothing to buy, nothing can be lost.

- Save key `million-acre-farm-save-v1`. The order of `LAND`, `CROP`, `UK`, `MARK` and `GOALS` is saved: only add at the end. `NF`, `NB` and the 25 places on a map never change.
- Build: `python3 build.py` makes `Million_Acre_Farm.html`; then `python3 tester.py` makes `Million_Acre_Farm_test.html` with jump-ahead buttons in the menu and its own save.

| File | What it holds |
|---|---|
| `src/rules.js` | the whole game without pictures: land, 15 crops, machines, carts, prices, places, rain, crows, golden paddocks, goals, saves. Tells the rest through `evt(kind, data)` |
| `src/gl.js` | the picture engine. Own parts: whole paddocks drawn from a small height picture (`GL.map`), 576 plants for each paddock close by, roads, woods, beach and sea in the ground itself, curved earth |
| `src/shapes.js`, `src/models.js` | every model, made by code |
| `src/people.js` | the chunky people, copied from `drafts/toy-people/src/` |
| `src/view.js` | camera, maps inside maps (each is drawn 6 times bigger than the one inside, `R6`; `rebase()` swaps the map when you zoom), machines, weather |
| `src/ui.js`, `style.css`, `index.src.html` | words, buttons, fingers, the move to a bigger map, the finish, the loop |
| `src/audio.js` | 22 sounds and five tunes, one a map |

Tests (each part about a minute, up to four at once):
- `ALL=1 SEED=11 node bot.js .25` plays it all with the finger cutting a quarter of the time: a million acres after about 4 h 20, every goal after about 5 h. `.05` is a lazy player (about 4 h 55). Run it after any price change.
- `node real.js phone a` and `b` (also small, side, desk) uses real taps, pinches and swipes. `node mash.js 1` (also 3, 4) taps at random, plays every sound and loads broken saves. `node testcopy.js` presses the test buttons. `node perf.js` measures. `PIC=1 node shot.js folder 390 844 'name|code'` takes pictures.

Fonts: Grandstander and Andika, both under the SIL Open Font License.

## In the store (2 Jan 2027)
`cover.js` makes `cover.png`, a photo of the real game (after `build.py`). `site_page.py` copies the game and cover to the store; then `build_thumbs.py` and `build_pages.py` if the cover changed.

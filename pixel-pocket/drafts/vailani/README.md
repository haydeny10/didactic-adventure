# Vailani Falls
A village life game for Pixel Pocket. Everything in it (island, people, puzzles, words, music, code) was made for this game.

**Live in the store since 29 Dec 2026** (`site_page.py` copies the built game and cover there).

- `Vailani_Falls.html` is the whole game in one file: no libraries, no outside requests, no ads. Saves in localStorage under `vailani-falls-v1` (a spare copy sits beside it). Keep old saves working.
- `data.js` words and numbers (names, ideas, puzzles, hints). `sim.js` the village itself, no drawing. `view.js` drawing and fingers. `ui.js` panels, helper, sound, main loop. `style.css`, `index.src.html`. `python3 build.py` joins them.
- `art/`: `land.c` sculpts the island (`land.sh`), `m_*.js` are the 3D models, `make.js` draws them into `art/out/` (make the folder first; about 10 minutes for all), `psheet.py` the people, `pack.py` writes `art.js`.
- Tests: `node simtest.js 12` (a bot plays 12 hours), `node touch.js` (real finger drags, the lesson, saving, damaged save, coming back after 8 hours), `node monkey.js 60` (random fingers and frame time), `node shot.js` (pictures), `node cover.js` (pictures into `pics/`).
- Cover (his request, 30 Dec 2026, a new one with the people big): `node poster.js` puts the 3D villagers (`pics/hero_*.png`, drawn by `node art/hero.js <folder> 10`, then saved as PNG) in front of a photo of the waterfall.
- Rules: nobody goes hungry while you are away, time away counts up to 24 hours, nothing to buy, villagers always say why they cannot do something.

## Second big update (29 Dec 2026: he picked ideas 1, 2, 3, 7, 8 and 9)
- **Two islands in one world.** Vailani is u 0 to 2400, Tamoani u 2400 to 4800 (`IW`, `isle(u)`). People only cross by canoe (`voyage`). `camI` is the island on screen. Fog is 96 x 68 squares; `unpack` turns old 48-wide saves into the new size.
- `more.js` holds the rules (seasons, tides, little jobs `GOAL`, wishes `WISH`, garden plots, the secrets, everything on Tamoani as `q_*`, special days). `more_ui.js` holds its drawing, the canoe race and the panels (Puzzles tabs, Families, Seasons). The words of the nine Tamoani puzzles are `PZ2` in `data.js`.
- `art2.js` is the second picture sheet and Tamoani's land, made by `art/pack2.py` (names in `art/new.txt`).
- A village day is 2 hours at normal speed and holds two seasons. Buttons offer to wait for night or low tide.
- Special days: whale visit, canoe race, puddle day, lantern night. They last about ten minutes and come round again.
- The first island's festival now takes the test player about 50 to 60 minutes (it could be hours before).
- The page itself must never scroll: a shut panel is hidden, and `ui.js` puts any scroll back.
- Extra tests: `node isletest.js` (all nine Tamoani puzzles, secrets, special days, four days on, save and load, 24 hours away), `node newtap.js` (real taps and drags on everything new; `late_state.js` sets up a finished village). `simtest.js` plays both islands.
- Not picked by him, so not built: decorating the village more, pets, more surprises.
- **Unlocked test copy** (he asked, 29 Dec 2026): `python3 tester.py` after `build.py` makes `Vailani_all_unlocked.html` (`tester.js`: both islands finished, 31 people, own save, a yellow Test button). Update both pages together.

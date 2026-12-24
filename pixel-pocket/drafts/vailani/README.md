# Vailani Falls
A village life game for Pixel Pocket. Everything in it (island, people, puzzles, words, music, code) was made for this game.

**Not in the store until the owner says yes.**

- `Vailani_Falls.html` is the whole game in one file: no libraries, no outside requests, no ads. Saves in localStorage under `vailani-falls-v1` (a spare copy sits beside it). Keep old saves working.
- `data.js` words and numbers (names, ideas, puzzles, hints). `sim.js` the village itself, no drawing. `view.js` drawing and fingers. `ui.js` panels, helper, sound, main loop. `style.css`, `index.src.html`. `python3 build.py` joins them.
- `art/`: `land.c` sculpts the island (`land.sh`), `m_*.js` are the 3D models, `make.js` draws them into `art/out/` (make the folder first; about 10 minutes for all), `psheet.py` the people, `pack.py` writes `art.js`.
- Tests: `node simtest.js 12` (a bot plays 12 hours), `node touch.js` (real finger drags, the lesson, saving, damaged save, coming back after 8 hours), `node monkey.js 60` (random fingers and frame time), `node shot.js` (pictures), `node cover.js` (cover and pictures into `pics/`).
- Rules: nobody goes hungry while you are away, time away counts up to 24 hours, nothing to buy, villagers always say why they cannot do something.

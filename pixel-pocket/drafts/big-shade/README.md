# Big Shade (draft, not in the store)
3D game: wombats in hard hats cut back one enormous tree, ten storeys up, then the trunk back down.
- `base.js` sums and shape building, `gl.js` drawing (WebGL 2, no libraries), `tree.js` storeys, valley and the whole tree, `folk.js` wombats, tools and animals, `audio.js`, `game.js` rules, crew and controls, `index.src.html`, `style.css`.
- `python3 build.py` makes `Big_Shade.html`. Save key `big-shade-save-v1`. Limbs come from a seed, so do not change the order of dice rolls in `Storey` once he has played.
- Tests: `node bot.js` (plays the whole game, prints minutes per storey), `node touch.js` (real taps, random play on all storeys, damaged saves), `node shot.js '["js"]'` (pictures; `at(4)` opens storey 5, `at(4,1)` its trunk).

# Walking City (draft, not in the store)
A town on the back of a giant turtle. Asked for on 27 Dec 2026 as the tenth marquee game. All our own: story, names, art, tunes, code.

- `python3 build.py` makes `Walking_City.html` (one file); `bash chk.sh` builds, checks and lists repeated names.
- `land.js` the land, villages, song stones. `walk.js` all the rules, no drawing. `shell.js` the turtle, buildings and things. `game.js` camera, town, weather. `ui.js` menus, song keys, ending. `extra.js` tunes and sounds. `taps.js` must load before `game.js`.
- Save key `walking-city-save-v1`. Never change the land's seeds, or the order of `PL` and `NODE`: saves use their numbers.
- Rules: nobody is hurt, she never starves, nothing to buy with real money.
- Tests: `node real.js [w h]` (real fingers, start to ending), `node bot.js 4` (finishes in about 46 minutes; a person takes longer), `node facts.js` (every place can be reached), `node perf.js`, `node snd.js $PWD/Walking_City.html`, `node live.js $PWD/Walking_City.html`.
- `clearP` in `game.js` lifts the camera over hills.

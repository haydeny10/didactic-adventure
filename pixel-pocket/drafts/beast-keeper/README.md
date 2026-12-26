# Beast Keeper (private draft)

A gentle 3D game about ten shy, magical animals. Walk a wild valley, follow footprints, find three clues for each animal (what it eats, when it comes out, how to behave), creep up on it, and meet it three times: offer food, do the right thing, breathe with it. Then build it a home. Each friend opens new country: light for the Dark Hollow, a ride over water, fire for the ice wall, a float up the cliffs. Pat them on two days and a little one turns up. With all ten home, the Old Hill wakes.

Build: `bash chk.sh` (builds `Beast_Keeper.html`, checks for repeated names). Work copy: /home/claude/beast. Save key: `beast-keeper-save-v1` (keeps places, item numbers and ids: never change the size or seeds in `land.js`, or the order of `SP`, `FOOD`, `STUFF`).

- `land.js` the valley, 320 x 320. `node map.js` draws it flat to /tmp/map.ppm; bright = reachable from the start.
- `wild.js` all the rules, no drawing: `SP` the animals, `wall` what stops you, `wayTo` tracks, `beasts` how they notice you (noise, sight, wind), meetings, homes, goals.
- `keeper.js` the keeper (the figure from Giant at the Gate, small). `zoo.js` every animal in parts (`RIG`, `drawBeast`), tracks, plants, homes, the Old Hill. `game.js` camera and scene. `ui.js` notebook, map, meetings, thumb stick, ending. `taps.js` from The Long Road.

Tests: `node gate.js` (each animal can be reached with the right helpers and not before), `node bot.js 3 .9` (a test keeper finishes in about an hour; a person will take longer), `real.js 390 844` and `real.js 844 390` (real taps), `live.js file`, `snd.js file` (every tune and sound), `shot.js` pictures.

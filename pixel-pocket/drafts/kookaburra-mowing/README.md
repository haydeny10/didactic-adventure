# Kookaburra Mowing Co (one big paddock)
The owner scrapped the eight gardens on 26 Dec 2026: he wants one massive patch of grass, and the whole game is to mow it, starting small and upgrading. The old version is in git history.
- `field.js` the 240 m paddock (3 x 3 corners of 80 m, everything placed by hand). `paddock.js` the game. `machines.js` shears, tractor, Paddock Monster, robot. `models.js`, `shapes.js` the rest of the models.
- `gl.js` engine, `post.js` + `looks.py` the six looks (Cartoon is the default, picked in the pause menu), `pad.py` changes the engine for the bigger ground. `python3 build.py` makes `Kookaburra_Mowing.html`.
- Save key `kookaburra-paddock-v1`. Mown grass is saved as runs of squares (about 5 KB, 50 KB at worst). Never change `GN`, `HALF`, `plant(7)` or where things stand: saves use its squares.
- Tests: `node bot.js .5` (a driver mows it all: about an hour), `node tap.js` (real thumbs, saving, damaged saves, mashing), `node shot.js '["js",...]'` pictures in /tmp/s0.png on.
- Prices are in `MACH` and `XTRA`. Shears, trimmer, push mower, ride-on, tractor, Paddock Monster; each has 5 Wider and 5 Faster steps.

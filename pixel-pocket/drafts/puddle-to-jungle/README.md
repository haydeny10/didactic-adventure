# Puddle to Jungle

A 3D watering game for one finger. One spring in a round desert. Fill a can, walk over dry ground and it pours by itself: dust turns to mud, mud to grass, and fruit trees, flowers and animals come up where you poured. Eight rings of land (Dusty Flat to Black Ash), each with its own ground, plants and fruit; 24 animals that wait in burrows until it is green; 19 dry waterholes that become new places to fill up; eight places to build; a water cart, water truck, giant sprinkler and rain plane; a herd of eight little elephants; orders, golden butterflies, and at the end the Big Rain and a cloud ride you play. Then a new desert (rose, moonlit, copper) with better pay. Dewey the frog hops along.

- `python3 build.py` makes `Puddle_to_Jungle.html` (one file). `python3 tester.py` after it makes `Puddle_to_Jungle_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `puddle-to-jungle-save-v1`. Keep old saves working. Never change the size of the land (`GS`, `NX`, `R0`, `RW`), where waterholes, places and trees stand, or the order of `KIND`, `VEH`, `TOWN`, `FINDS`, `GOALS`: wet ground is saved point by point.

## Files (`src/`)
- `rules.js`: water, land, prices, machines, elephants, cloud ride, goals and saving. No drawing, so the bot can play it. `DEEP` is how many litres a square metre of each land drinks.
- `gl.js` draws. Corner kind 8 is the land: its colour comes from the ring it is in and from a small picture of how wet it is (`GL.wet`), so green spreads smoothly.
- `models.js` holds every model: `PLANT` and `SHRUB` (one a land), `BEAST` (24 animals from two builders, `beast` and `bird`), `PLACEM` (eight places), people, elephants and machines.
- `view.js` is the camera, colours (`LOOKS`), animals, day and night and the cloud ride. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four marimba tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` plays to the end: about 2 hours of perfect play, about 2 h 30 for a relaxed player (`.7`).
- `node real.js phone` (also `ending`, `mash`, `saves`, `small`, `sideways`, `computer`): real fingers, two or three at a time. `computer` uses the best picture and takes a few minutes here.
- `node testcopy.js` presses every jump-ahead button. `node shot.js outdir W H 'name|js'` takes pictures (`rich(land,{...})` sets a desert up).

## Rules
- Nothing can be lost or failed, nothing to buy. Green ground never dries out again.
- Away pay is half speed, up to 8 hours, and needs an elephant.

# Clatterbang Yard

A 3D scrapyard game for one finger. Walk up to a heap and your magnet pulls the junk off piece by piece onto a wobbly stack on your back; tip it into the crusher and pick up your pay. Eight rows with 24 kinds of junk (pots and tins to space junk), a magnet trolley, a crane that lifts whole wrecks into the press, a truck with jaws that eats them, and a mega magnet. Under the biggest heap in every row lies a part of Big Mavis, a giant robot: dig it out, drag it home on a rope, bolt it on. Helper drones, an art shed, orders with presents, 16 lost treasures, 16 wrecks, golden glints. At the end you switch on the power and ride on her shoulder through a canyon, smashing towers. Then a new yard (pink, mossy, neon) with better pay. Gherkin the goat comes along.

- `python3 build.py` makes `Clatterbang_Yard.html` (one file). `python3 tester.py` after it makes `Clatterbang_Yard_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `clatterbang-yard-save-v1`. Keep old saves working. Never change the size of the junk grid (`GS`, `LR`, `NZ`, `NX`), `makeJunk` or the order of `KIND`, `VEH`, `TOWN`, `FINDS`, `WRECKS`: junk is saved column by column.

## Files (`src/`)
- `rules.js`: junk, magnets, machines, wrecks, rope, robot, drones, the ride, prices, goals and saving. No drawing, so the bot can play it. `H` is how many pieces lie on top of each other in a column.
- `gl.js` draws. Material kinds: 8 yard ground, 12 canyon, 13 corrugated tin, 14 brick, 15 old paint with rust.
- `models.js` holds every model (`j0` to `j23` junk, `w0` to `w7` wrecks, `t0` to `t15` treasures, `r...` robot parts).
- `view.js` is the camera, heaps, people, machines, `mavis` (the robot), day and night, and the ride. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four junk band tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` plays to the end: about 3 hours for a careful player.
- `node real.js phone` (also `ending`, `mash`, `saves`, `small`, `sideways`, `computer`, and `phoneB`, `smallB`, `sidewaysB`, `computerB` for the big machines): real fingers, two at a time.
- `node testcopy.js` presses every jump-ahead button (about a minute). `node shot.js outdir W H 'name|js'` takes pictures (`rich(row,{...})` sets a yard up).

## Rules
- Nothing can be lost or failed, nothing to buy. Heaps fill up again slowly (a balloon drops more junk), never on top of you or something you are digging out.
- Away pay is half speed, up to 8 hours, and needs a drone.

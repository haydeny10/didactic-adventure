# Dig Out Day

A 3D snow clearing game for one finger. A mountain town is buried. Walk into the snow and you roll a snowball that really grows, leave a real path behind you, and push it to the ice works for pay. Eight streets with eight kinds of snow (powder to glacier ice), 24 houses and eight big places that slide their snow off and light up, 16 cars, 24 people and pets waving a mitten out of the snow, a snow blower, a plough truck, a snow muncher and a giant groomer, a crew of eight, a workshop that makes things out of ice, orders, golden glows, and at the top a chairlift with a ski run you play (flags, ramps, snowmen, best score). Then a new town (pink, mint, starry night) with better pay. Pip the penguin comes along.

- `python3 build.py` makes `Dig_Out_Day.html` (one file). `python3 tester.py` after it makes `Dig_Out_Day_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `dig-out-day-save-v1`. Keep old saves working. Never change the size of the snow grid (`GS`, `LR`, `NZ`, `NX`), where houses and cars stand, or the order of `KIND`, `VEH`, `TOWN`, `FINDS`: snow is saved point by point.

## Files (`src/`)
- `rules.js`: snow, digging, prices, machines, crew, ski run, goals and saving. No drawing, so the bot can play it. `outOf(house)` is how far out a house is; at 1 `melt` takes the rest.
- `gl.js` draws. Corner kind 12 is snow coloured by its street, 13 is plain snow, 14 is clear ice.
- `models.js` holds every model and `chunkMesh`, which makes a 16 x 16 piece of snow again when something in it changes (`DIRTY`, `carve`). Glass is split out of each house so windows can light up.
- `view.js` is the camera, people, day and night, and the ski run picture. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four music box tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` plays to the end and lists the minutes: just under 3 hours for a careful player.
- `node real.js phone` (also `ending`, `mash`, `saves`, `small`, `sideways`, `computer`): real fingers, two or three at a time.
- `node testcopy.js` presses every jump-ahead button. `node shot.js outdir W H 'name|js'` takes pictures (`dug(x0,x1,z0,z1)` clears a patch, `rich(street,{...})` sets a town up).

## Rules
- Nothing can be lost or failed, nothing to buy. Streets stay clean; only the drifts at the sides blow full again, so there is always something to shovel.
- A machine wedged between a car and a house may squeeze through (`jam`).
- Away pay is half speed, up to 8 hours, and needs a crew.

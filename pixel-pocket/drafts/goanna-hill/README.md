# Goanna Hill

A 3D opal digging game for one finger. Walk into an outback hill and you dig by yourself: the hill really gets hollowed out. Follow the colour, carry opals to the washer, collect the pay, upgrade. Eight kinds of rock, a wheelbarrow, a scoop ute, a drill rig and a giant digger that all cut their own tunnels, a crew of eight, lanterns that hang themselves, a workshop, orders from townsfolk, 24 old bones that stand up as eight skeletons in the main street, ten town places, glowing opals, and the Rainbow Heart at the end. Then a new hill (white, dusk, golden) with better pay. Digby the goanna comes along.

- `python3 build.py` makes `Goanna_Hill.html` (one file). `python3 tester.py` after it makes `Goanna_Hill_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `goanna-hill-save-v1`. Keep old saves working. Never change the size of the rock grid (`GS`, `LR`, `NZ`, `NX`), or the order of `KIND`, `VEH`, `TOWN`, `FINDS`: dug rock is saved point by point.

## Files (`src/`)
- `rules.js`: rock, digging, prices, machines, crew, goals and saving. No drawing, so the bot can play it.
- `gl.js` draws. `rockTop` sinks the rock round you, so you can always see in; the same function is used for shadows. Opal is `opal` and `cell`.
- `models.js` holds every model and `chunkMesh`, which makes a 12 x 12 piece of the hill again when something in it is dug (`DIRTY`, `carve`).
- `view.js` is the camera, people, lanterns and the dark (`mood`). `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` plays to the end and lists the minutes: about 3 hours for a careful player.
- `node real.js phone` (also `ending`, `mash`, `saves`, `small`, `sideways`, `computer`): real fingers, two or three at a time.
- `node testcopy.js` presses every jump-ahead button. `node shot.js outdir W H 'name|js'` takes pictures (`tun([[x,z],...])` digs a tunnel).

## Rules
- Nothing can be lost or failed, nothing to buy. When a rock is nearly empty it settles and fills again (`rumble`), keeping the ways through.
- Away pay is half speed, up to 8 hours, and needs a crew.

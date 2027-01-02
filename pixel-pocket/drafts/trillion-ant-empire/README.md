# Trillion Ant Empire (draft, not in the store)

A 3D idle game for one finger. Draw a trail from the nest to a biscuit crumb and your ants carry it home. Five maps later a trillion ants carry off the Moon. About 2 h 10 for a careful player.

## How it plays
- **Draw a trail** from the nest (or a little hill, a second door that opens where food used to be) to any food. Ants walk exactly along your line. Swipe over honeydew on the way and the trail pays more. Puddles and rocks push the line round them.
- Swipe along a trail to cheer: double quick for a while. Tap food and the ants find their own (longer) way.
- Five maps, each 6 times bigger: Back Step, Picnic, Park, Town, Whole World. 24 things on each (45 kinds), three friends each to win over with presents, clovers that never run out, 8 upgrades a map, 44 goals.
- Small food is eaten bite by bite, buildings are taken apart brick by brick, big things are lifted and walked home whole.
- Falling crumbs, golden beetle (x3 pay), grumpy stag beetle (tap to shoo), marching band (every trail cheers itself).
- Ending: a trillion ants make one giant ant that carries the Moon away. One of them has the first crumb.

## Files
- `src/rules.js` the whole game without pictures. `src/gl.js` the picture engine (walking legs, bites, puddle mirrors, five grounds). `src/models.js` every model. `src/view.js` the scene and camera. `src/audio.js` sounds and five tunes. `src/ui.js` buttons, fingers, loop. `people.js` is the Toy People template, `base.js`, `shapes.js`, `taps.js` are shared.
- `python3 build.py` makes `Trillion_Ant_Empire.html`, then `python3 tester.py` makes the test copy with jump-ahead buttons. `sh chk.sh` builds and checks for slips.

## Tests
- `SEED=11 node bot.js .25` plays it all (after any price change). `node real.js phone|small|side|desk a|b` real fingers. `node mash.js 1`, `node testcopy.js`, `node perf.js`.
- `node shot.js folder 390 844 'name|world(1,.5);see(1,60);run(1)'` takes pictures.

## Keep
- Save key `trillion-ant-empire-save-v1`. What is left of each thing is saved by its number: never change the seeds or numbers that place things (`PL`, `OB`) or the order of `KIND`, `PAL_`, `UP`.

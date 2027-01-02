# Billion Fish Reef (draft, not in the store)

A 3D idle game for one finger. One bit of coral in a rock pool becomes a whole ocean with a billion fish. About 2 h 20 for a careful player.

## How it plays
- **Fish / Plant switch** at the bottom left. Fish: hold, and your school follows the finger and nibbles algae off the coral for pearls. Plant: swipe over sand next to coral.
- Five maps, each 6 times bigger than the one before: Rock Pool, Lagoon, Great Reef, Coral Coast (you come up out of the water), Whole Ocean (seen from space).
- 12 kinds of coral, 30 kinds of fish that each want a favourite coral (Fish book), 15 old things that wake when coral grows all round them, helpers (shrimp, parrotfish, turtle, manta ray, whale), 7 upgrades a map, 47 goals.
- Treasure bubbles, golden seahorse (x3 pay), prickly starfish (tap to shoo), coral moon (algae x3).
- Ending: a billion fish swim as one giant fish, except one.

## Files
- `src/rules.js` the whole game without pictures. `src/gl.js` the picture engine (water, caustics, fish that bend). `src/models.js` every model. `src/view.js` the scene and camera. `src/audio.js` sounds and five tunes. `src/ui.js` buttons, fingers, loop. `people.js` is the Toy People template, `base.js`, `shapes.js`, `taps.js` are shared.
- `python3 build.py` makes `Billion_Fish_Reef.html`, then `python3 tester.py` makes the test copy with jump-ahead buttons. `sh chk.sh` builds and checks for slips.

## Tests
- `SEED=11 node bot.js .25` plays it all (after any price change). `node real.js phone|small|side|desk a|b` real fingers. `node mash.js 1`, `node testcopy.js`, `node perf.js`.
- `node shot.js folder 390 844 'name|world(1,.5);see(1,60);run(1)'` takes pictures.

## Keep
- Save key `billion-fish-reef-save-v1`. Coral is saved square by square: never change `hash2`, `edgeR`, the grid numbers, where old things stand (`MARK`) or the order of `COL`, `BOOK`, `UP`.

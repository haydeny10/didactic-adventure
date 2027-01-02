# Biggest Bakery Ever

Fifth of the "how big can it get" games. One huge squashy dough, a belt, and twelve ovens to build along it. Five maps, each 6 times bigger and wrapped round the one before: kitchen, lane, market town, city, whole world. About 1 h 50 for a casual player. Private until the owner says yes.

- **Knead**: rub the dough; over 60% full it is "plump" and pays half as much again. Empty dough means the ovens only get what the helpers knead.
- **Top**: hold a finger over warm bakes to shake on sugar, seeds, jam, chocolate or stardust (one new topping a map). Fills orders (30) and the bake book (300 pages).
- **Look**: move about. Two fingers always move, turn and zoom.
- Events: dough bubbles, the Golden Whisk (x3), gulls on the belt, the night bake (x2).
- Ending: 999,999,999 people fed, the last hungry one is you. The sun bakes one giant bun. Then a new bakery that pays double.

## Files
- `src/rules.js` the whole game without pictures. Save key `biggest-bakery-ever-save-v1`. Never change the layout numbers or the order of the lists (`BAKE`, `TOPS`, `WHO`, `UP`): saves use them. Only add at the end.
- `src/view.js` everything you see. The dough is a small spring grid (`press`, `doughStep`, `doughShape`), drawn again each frame by `GL.redo`.
- `src/gl.js` drawing. Material 25 is bread crust (`f` = how baked), 26 is dough.
- `src/models.js` 20 bakes, 5 toppings, 5 ovens, helpers, scenery. `src/people.js` Toy People. `src/audio.js` five tunes and all sounds. `src/ui.js` buttons and fingers. `src/taps.js` see The Long Road.
- `python3 build.py` makes `Biggest_Bakery_Ever.html`; `python3 tester.py` after it makes the test copy.

## Tests
- `SEED=11 node bot.js .25` after any price change (about 110 minutes; `.05` lazy, `.6` keen).
- `node real.js phone|small|side|desk a|b` real fingers. `node mash.js 1` random taps, sounds, broken saves. `node testcopy.js` every test button. `node perf.js 0|1|2` speed. `node shot.js` pictures. `sh chk.sh` builds and checks for slips.

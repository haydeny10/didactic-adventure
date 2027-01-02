# Million Mile Railway (draft, not in the store)

A 3D idle railway game for one finger. Lead a track crane from town to town, ride your trains, and go from a toy train on a rug to a million miles of track that ends on the Moon. About 1 h 45 for a careful player.

## How it plays
- **Build:** hold a finger and the crane rolls towards it, leaving double track. Track costs money by length, more over water and through hills. "Take up the last bit" gives the money back.
- **Ride:** the nearest train, seen from behind. Hold to shovel coal, keep the needle in the gold (stops pay x4). Too hot and the valve blows. A quick tap is the whistle.
- **Look:** one finger moves the map. Two fingers always move, turn and zoom.
- Every town joined makes every stop pay more. Five maps, each 6 times bigger: Playroom, Garden, Valley, Whole Country, Whole World. 12 towns and 4 sights on each, 30 passengers with somewhere to go, 8 upgrades a map, 46 goals.
- Waiting crowds (tap), the Royal Train (tap, pay x3), sheep on the line (tap), the night express (double speed).
- Ending: the whole world is 761,145 miles, so the last 238,855 go up to the Moon. Then home to the rug.

## Files
- `src/rules.js` the whole game without pictures. `src/gl.js` the picture engine (five grounds, water from a map picture, mirrors in the water). `src/models.js` every model. `src/view.js` the scene, cameras and the Moon line. `src/audio.js` sounds and five tunes. `src/ui.js` buttons, fingers, loop. `people.js` is the Toy People template, `base.js`, `shapes.js`, `taps.js` are shared.
- `python3 build.py` makes `Million_Mile_Railway.html`, then `python3 tester.py` makes the test copy. `sh chk.sh` builds and checks for slips.

## Tests
- `SEED=11 node bot.js .25` plays it all (after any price change). `node real.js phone|small|side|desk a|b` real fingers. `node mash.js 1`, `node testcopy.js`, `node perf.js`.
- `node shot.js folder 390 844 'name|world(1,7);see(1,60);run(1)'` takes pictures. `autoLay(map, towns)` lays a line by itself.

## Keep
- Save key `million-mile-railway-save-v1`. The track is saved as its turns, one letter for each half metre, so never change `ST`, `DH`, `HOME`, the seeds that place towns, sights, water and hills, or the order of `TOWN`, `SIGHT`, `WHO`, `UP`.
- Do not use the class name `up` on labels: it is the shop row.

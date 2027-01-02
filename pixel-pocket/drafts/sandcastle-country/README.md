# Sandcastle Country

Sixth of the "how big can it get" games. Real sand you dig with a finger, one pail, twelve castles on each of five maps, each 6 times bigger and wrapped round the one before: first patch, Shelly Beach, the Long Bay, the Sand Shire, Sandcastle Country. A billion buckets in all. About 1 h 50 for a casual player. Private until the owner says yes.

- **Dig**: swirl a finger in the sand to fill the pail, slide over to the flag and it tips out by itself. Helpers (crabs, turtles, pelicans, octopuses, giant crabs) carry sand too.
- **Moats**: dig all the way round a finished castle, the sea fills it and it pays more.
- **Shapes**: three for every map, changed any time. 30 visitors have wishes (shapes side by side, moats). 30 lost treasures turn up from digging by hand.
- Events: the Golden Pail (x3), a puppy, lantern night (helpers x2), high tide (x2) which leaves shells behind.
- Ending: 999,999,999 buckets, and Old Crab tips the last one where the first one went. Then the tide can come in (a clean beach that pays double), or wait.

## Files
- `src/rules.js` the whole game without pictures. Save key `sandcastle-country-save-v1`. Never change the order of the lists or the number of castles, wishes and treasures: saves use them.
- `src/view.js` everything you see. The sand is a height grid (`carve`, `sandStep`, `sandSet`); holes are not saved, moats are.
- `src/gl.js` drawing. `E.map` takes the sand heights; material 27 is the sand you can dig, 30 castle sand, 24 moat water. The sea is `L.sea`.
- `src/models.js` 15 castles, 30 treasures, helpers, scenery. `src/people.js` Toy People. `src/audio.js` five tunes and all sounds. `src/ui.js` buttons and fingers. `src/taps.js` see The Long Road.
- `python3 build.py` makes `Sandcastle_Country.html`; `python3 tester.py` after it makes the test copy.

## Tests
- `SEED=11 node bot.js .25` after any price change (about 110 minutes; `.6` keen, about 72).
- `node real.js phone|small|side|desk a|b|c` real fingers. `node mash.js 1` random taps, sounds, broken saves. `node testcopy.js` every test button. `node perf.js 0|1|2` speed. `node shot.js` pictures (`world(map, castles)`, `swirl`, `see`, `run`). `sh chk.sh` builds and checks for slips.

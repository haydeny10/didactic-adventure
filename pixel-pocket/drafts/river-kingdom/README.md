# River Kingdom (private draft)

A 3D water game: dig channels and real water follows them downhill to fields, mills, ponds and moats, then keep the houses dry in the spring flood. Asked for on 27 Dec 2026 (number 5 of his marquee picks). 24 valleys in four lands, and free play on any valley you have finished. The store's Water Ways is a flat 2D puzzle; this one is about slopes, gates and floods.

Build: `bash chk.sh` (builds `River_Kingdom.html` and checks for repeated names). Work copy: /home/claude/river. Save key: `river-kingdom-save-v1`.

- `water.js` the land and water, no drawing (runs in node): `step` moves the water, `dig` cuts a channel that never climbs, `bank`, `gate`, and `look` decides when a goal is happy.
- `levels.js` the valleys. `pars.js` barrows of earth for each, from the test player. Changing `Land` changes every valley: run `bot.js` again.
- `land.js` draws the land and water straight from the numbers, plus trees, wheat, wheels, gates. `castle.js` and `models_full.js` are the Tidewick buildings.
- `game.js` time, people, flood; `ui.js` tools and menus.

Tests: `bot.js 0 23` (a simple digger; it can't use gates or banks, so a few valleys show one goal short), `real.js 390 844`, `real.js 844 390`, `live.js file`, `shot.js`.

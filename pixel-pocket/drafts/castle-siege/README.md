# Castle Siege (private draft)

A 3D castle defence game: build walls, gates and towers by day, keep a giant cake safe from raiders by night. Walls crumble where they are hit. Asked for on 27 Dec 2026 (number 7 of his marquee picks). Nobody is hurt: raiders are bonked, watchers float down on parachutes.

Build: `python3 build.py` makes `Castle_Siege.html`, one file. Work copy: /home/claude/siege. Save key: `castle-siege-save-v1` (saved every day, not in the night).

- `phys.js`, `stones.js` the crumbling stones, from Knock It Down (`stones.js` here also has lamplight). `gfx.js`, `shapes.js`, `models.js`, `audio.js` from Tidewick.
- `sim.js` the whole game with no drawing: raiders (`FOE`), towers (`TOW`), walls and traps (`ITEM`), who comes each night (`wave`), the way to the cake (`field`: raiders weigh a way round against bashing through, and prefer gates). Hardness: `TOUGH`, `GROW`. Each retry of a night makes it 8% easier.
- `world.js` the island in four seasons and every model. `fx.js` dust. `game.js` drawing and time. `ui.js` menus and building.

Tests: `bot.js 30 [hard] [casual]` plays all nights; `real.js 390 844` and `real.js 844 390` real taps, then random ones; `live.js file` runs it with its own clock; `shot.js` pictures.

# The Long Road (private draft)

A 3D caravan trading journey. Fourteen towns on one land (farms, coast, desert, red rocks, snow), 20 goods to buy cheap and sell dear, a wagon you really pack (shapes that stack; heavy things at the bottom, nothing on fragile things, smelly things apart), twelve travellers with three-part tales and two endings each, 16 things that happen on the road, camps, news, and a great lantern to light at the far end. Then the road stays open.

Build: `bash chk.sh` (builds `The_Long_Road.html`, checks for repeated names). Work copy: /home/claude/road. Save key: `long-road-save-v1` (keeps the town and road numbers, so never reorder `TOWN`, `EDGE`, `GOOD` or the ids in `FOLKS`).

- `land.js` the whole land, 400 x 400: towns, roads, river, coast, mountains, what grows. `node map.js` draws it flat to /tmp/map.ppm. `places.js` houses in each town and the bridge.
- `road.js` all the rules, no drawing: goods, prices, packing (`dropY`, `trouble`, `bestSpot`, `tidy`), what blocks the way (`BARS`), travelling, camps, goals. `tales.js` every tale, event and piece of news, all written for this game.
- `cara.js` wagons, horses, folk, desert, cliff and lantern buildings. `gfx.js` ground takes its colour from the land (sand, snow, red rock). `scene.js` makes fine trees only near the camera (`nearTrees`). `game.js` camera, caravan, camp fire. `ui.js` cards, packing by finger, the map.
- `taps.js` makes buttons answer straight after a quick swipe. Use it in every new 3D game.

Tests: `node bot.js 3` (the lantern is lit after about 45 to 60 minutes, everything after about two hours); `real.js 390 844` and `real.js 844 390` (real taps); `live.js file`; `shot.js` pictures.

# Dragon Rider (private draft)

A 3D flying game. Hatch an egg, name the dragon, fly over twelve islands, do 24 jobs (rings, beacons, sheep, clouds, balloons, deliveries, searches, a race against Grimble), eat fruit to grow through four ages, find 60 golden scales. Asked for on 27 Dec 2026 (number 10 of his marquee picks). The store's Dragon Hatchery is a 2D idle game, so this is a different kind.

Build: `bash chk.sh` (builds `Dragon_Rider.html`, checks for repeated names). Work copy: /home/claude/dragon. Save key: `dragon-rider-save-v1`.

- `land.js`, `scene.js`, `models.js`, `castle.js`, `gfx.js` from Tidewick (the same land, with our own new island names). `isles.js` villages, nest, fruit, golden scales. Changing it moves the scales people have found.
- `dragon.js` every bone of the dragon (`drawDragon`). `quests.js` the jobs and star times. `game.js` flight (`fly`), breath, jobs, drawing. `ui.js` menus, chart, thumbs.

Tests: `auto.js` an autopilot flies every job; `real.js 390 844` and `real.js 844 390` real thumbs, then random ones; `live.js file`; `shot.js` pictures (start with `go(.1)`).

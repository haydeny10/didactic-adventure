# Pirate Captain (private draft)

A 3D open-sea adventure. Sail fourteen islands with the wind, line up broadsides, board ships and duel their captains, hire a crew with moods, trade, and dig up sixteen chests from hand-drawn maps. Four rivals each hold a quarter of the Moon King's map; Inky, a ticklish giant octopus, sits on the treasure. Asked for on 27 Dec 2026 (number 9 of his marquee picks). The store's Sky Pirates, Salty Crew, Treasure Tides and Cannon Cove are different kinds.

Build: `bash chk.sh` (builds `Pirate_Captain.html`, checks for repeated names). Work copy: /home/claude/pirate. Save key: `pirate-captain-save-v1`.

- `land.js` the islands (own map, `arm` and `bay` give each its shape), `places.js` ports, rocks, chests, the way round. Never change either: chests are saved by number.
- `crew.js` sailors, moods, small events, goods, rivals, goals, trinkets. `rules.js` sailing, cannons, other captains, boarding (`Duel`), prices, digging, Inky. No drawing in these four, so `bot.js` can play them.
- `ship.js` hulls, sails, emblems, people, Inky. `isles.js` ports as drawn. `game.js` effects, cameras, picture. `acts.js` the changing button, duels, digging, lessons. `ui.js` menus, maps, chart, thumbs.

Tests: `node bot.js 4 .7` plays the whole story (35 to 50 minutes for the bot); `real.js 390 844` and `real.js 844 390` real taps, then random ones; `live.js file`; `shot.js` pictures (start with `go(.1)`).

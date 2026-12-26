# Skyhold (private draft)

A 3D building game on nine floating islands. Everything has weight: an island's height comes from weight against lift, and its lean from where the weight sits. Rain nets like it low, windmills high; bridges only reach islands at about the same height. Haul in islands, then raise the sunken Crown with balloons. A giant goose sits down now and then. Asked for on 27 Dec 2026 (number 3 of his marquee picks). Story (21 goals) and free building.

Build: `bash chk.sh` (builds `Skyhold.html`, checks for repeated names). Work copy: /home/claude/sky. Save keys: `skyhold-save-v1`, `skyhold-save-v1-free`.

- `sky.js` all the rules, no drawing: islands `ISL`, buildings `BD`, goals `CHT`, `heft`, `levelAt`, `leanAt`, `preview`, bridges, hauling, folk, trade, goose. Never change an island's shape: saves use its square numbers.
- `gfx.js` Tidewick's engine with island ground (material 21), rock (22) and a sea of clouds. `isle.js` islands, buildings, goose, airship. `game.js` picture, camera, the kingdom behind the title (`demo`). `ui.js` menus, height ruler, lean dial, building.

Tests: `node bot.js 150` plays the story (about 40 minutes for the bot); `real.js 390 844` and `real.js 844 390`; `live.js file`; `shot.js` pictures.

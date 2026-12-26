# Knock It Down (private draft)

A 3D catapult game. Castles crumble stone by stone, towers lean and topple, guards float down on parachutes. Asked for on 27 Dec 2026 (number 8 of his ten marquee picks). Nobody is ever hurt.

Build: `python3 build.py` makes `Knock_It_Down.html`, one file. Work copy: /home/claude/knock. Save key: `knock-it-down-save-v1`.

- `phys.js` the stones (no drawing, runs in node). A block stands still until knocked loose or nothing holds it up (`check`). A part that loses its footing on one side leans over as one piece (`tip`, `lean`), then breaks up. Any change here can change every level: run `t2.js` and `bot.js` again.
- `castles.js` the pieces (T tower, K keep, W wall, G gate, S scaffold, B powder, P pile), the 40 levels, the catapult.
- `pars.js` shots for three stars, from `bot.js` (its best of three runs, plus one).
- `gfx.js`, `shapes.js`, `models.js`, `audio.js` come from Tidewick. `stones.js` draws tumbling blocks, other turning shapes and soft dust. `world.js` is the five lands.
- `game.js` play; `ui.js` menus, map, castle builder, castle of the day, share codes. Codes from friends are checked number by number in `readCode`.

Tests: `t2.js` (no castle falls by itself), `t3.js` (200 days of daily castles, speed when everything falls), `bot.js from to` (plays levels), `real.js 390 844` and `real.js 844 390` (real taps, then random ones), `shot.js name w h "js" ...` (pictures in /tmp).

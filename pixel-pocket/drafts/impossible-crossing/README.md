# Impossible Crossing (in the store since 31 Dec 2026)
The owner's own very hard dodging game, given a new look on 31 Dec 2026: a mouse crossing a kitchen at night.
- It is meant to be very hard (his words). Don't make levels easier: speeds, paths and hit areas in `src/rules.js` are his, unchanged.
- `src/`: `head.html` (page, words, menus), `view.js` (screen fit; the kitchen turns on tall screens), `rules.js` (levels and rules), `draw.js` (pictures), `ui.js` (touch, menus, loop).
- `python3 build.py` makes the game and an all-unlocked test copy. Save key `impossible-crossing-v1`.
- `node test.js [picture folder]`: buttons, saving and fit on four screen sizes.
- `node solve.js 1,2,3 [beam] [start seconds]`: finds a route with the cats awake and plays it in the real game. All 30 levels were won on 31 Dec 2026. Run it again if any level changes; 1500 is enough for most, 5000 for 19, 22, 24, 28 and 30.

## Leaderboard (31 Dec 2026)
- `src/board.js` is the game's side, `../../worker/board.js` the server (`/api/board/impossible-crossing`), `../../worker/names.js` the username rules (rude words, phone numbers, our own names).
- A list per level (fewest tries, or fastest) and one for the whole game (most levels, then fewest tries, then time). One row a player. Tries = bonks + 1. Tries and time carry on until the level is cleared, even after leaving or a reload (`save.run`); `save.recs` holds the best runs.
- Joining is optional. A random key in `impossible-crossing-player-v1` proves the name is theirs; the server keeps only its fingerprint. Wins made offline are sent next time.
- The server refuses times shorter than a straight run to the cheese (`least`, from `node least.js`: run it again if a level or the speed changes). A determined cheat could still send a believable score.
- Three reports hide a name behind "Mystery Mouse" until its owner picks a new one. To hide one by hand, in the Cloudflare D1 console: `UPDATE board_names SET hidden = 1 WHERE name = '...'`.
- Another game can use it: add a line to `GAMES` in `worker/board.js` and copy `src/board.js`.
- `python3 drafts/impossible-crossing/site_page.py` (from `pixel-pocket`, after `build.py`) puts the game and `cover.png` (from `node cover.js`) in the store folder. The board cannot work on the claude.ai page, only on the site.
- Tests, with `npx wrangler dev --config wrangler.jsonc --port 8788` running: `node board.server.test.mjs` and `node board.test.js [picture folder]`.

# Live Canoe Race (private test of live online play)
Up to four friends race live, each on their own phone. Unlisted page: https://pixelpocketgames.com/canoe-race/ (`noindex`, not in the store, menus or sitemap).

- `../../worker/race-rules.js`: the race's rules, shared by the server and the page. `../../worker/race.js`: the rooms (Cloudflare Durable Object `RaceRoom`, bound as `RACE` in `wrangler.jsonc`), `/api/race/new` and `/api/race/<CODE>`.
- `game.js`, `style.css`, `index.src.html`: the page. `python3 -B drafts/canoe-race/build.py` (from `pixel-pocket`) writes `site/canoe-race/index.html`. Build again after any change to the rules.
- Only strokes travel (about one a second a player). Every phone works out the same race from them; the server checks each stroke's time and decides the places.
- Kept: nothing about a person. Names come from lists by number, shouts are ready-made, no typing. A room is wiped about three hours after it is made, once it is empty.
- Empty canoes are paddled by the computer. A phone that drops out comes back to its own seat.
- Pictures: `art/cr.js` (a copy of Vailani's `art/` folder is needed beside it) and `art/dolls.js`, then `pack.py <out folder>`.
- Tests, with `npx wrangler dev --config wrangler.jsonc --port 8788` running: `node server.test.mjs` and `node four.test.js http://localhost:8788 <folder>`.
- Before opening it to everyone: limit how many rooms one visitor can make, and check Cloudflare's free allowance. A cheat could still send perfect strokes.
- The free allowance runs out for races only: the site and the login do not use it.

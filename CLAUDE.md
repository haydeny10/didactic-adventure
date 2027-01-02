# Pixel Pocket – notes for Claude

Pixel Pocket is a free HTML5 game store live at https://pixelpocketgames.com (673 games, 512 of them our own originals).
The owner writes casually with typos. Keep replies short and plain, and give short progress updates during long work.

## Hosting and deploy
- A Git-connected Cloudflare Worker ("pixelpocket-sit"). `wrangler.jsonc` serves `./pixel-pocket/site`.
- Pushing to branch `claude/hello-qryvxm` deploys it live in about 90–150 s.
- Commit on the session's own `claude/...` branch, push it, then also push `HEAD:claude/hello-qryvxm` (the owner allows this).
- Before each commit, run `git checkout -- pixel-pocket/tools/__pycache__`.
- Check it's live afterwards: wait about 170 s, then open `https://pixelpocketgames.com/<id>/` with WebFetch (the shell can no longer reach the site).
- A release sometimes fails and Cloudflare tries it again by itself, and the second try works (twice on 31 Dec 2026). If "Workers Builds" says failure, wait 3 to 6 minutes and look again before changing anything: `gh api "repos/OWNER/REPO/commits/<sha>/check-runs?filter=all"` lists every try.
- If the site does not change after a push, look at the "Workers Builds" check: `gh api repos/OWNER/REPO/commits/<sha>/check-runs`. On 26 Dec 2026 it refused a release because `site/_redirects` had over 100 rules after the first one with a star. Plain rules go first, star rules last.
- No pull requests unless asked. No subagents unless asked. Never put model names in commits.

## Hard rules (owner's standing instructions)
- **Rainbow Reef** (`/rainbow-reef`) must NOT go in the store until the owner says it's finished.
- **Huecorn** (a PewPlay game) stays in the store, but never add more PewPlay games.
- Never put the owner's real name or email on anything published.
  - Own games are credited "by Pixel Pocket".
  - The public contact is hello@pixelpocketgames.com.
- Don't contact game developers on the owner's behalf.
- Third-party games:
  - Read or scan every file before publishing.
  - Strip or reject outside code, analytics, ads, tracking, monetization, crypto, clones, trademarks and unclear or non-commercial licences.
  - No outside ads or tracking inside games. The owner will add their own site ads later.
- Content must be family-friendly and high quality. Pixel art is good; basic-looking games are not.
- Don't recreate specific existing games, and don't reference real games, brands or people.
  - Avoid trademark names such as Sokoban, Picross, Skee-Ball, Wordle and Timberman.
- Before building a new game, check its **name, id AND game type** against the store, to avoid duplicates and near-duplicates.
- Never ask for a Cloudflare API token (the owner declined). I can't sign up for or pay for services.
- Call artifacts "updated" or "created", not "published".

## Front page and game pages (rebuilt 26 Dec 2026 after the site review)
- Tests: `node pixel-pocket/tools/dev/front.js` (Back button, addresses, search, first load on a slow phone) and `node pixel-pocket/tools/dev/levels.js [ids]` (opens every level of every level game and finds missing pictures and sounds). **Run both before every release:** six games once went live frozen because a rival's picture name was wrong.
- `SPR.beast('tortoise')` now gives the plain picture when there is no moving animal of that name. A wrong picture or sound name only writes a warning, it no longer stops the game. To ask whether a picture exists, use `SPR.S[name]`, never try/catch.
- The front page uses real addresses: a game is `/id/`, a category its own page address, a tag `/#tag=Physics`, a search `/#q=farm`. `goTo()` records them; never move one iframe about (`newFrame()` makes a fresh one), or Back breaks.
- Tiles load `thumbs/g/<id>.webp`. The old sheets (`thumbs/s*.webp`) are not used any more. The first big picture is written into the HTML so it shows straight away; change it there too if `STAR` changes.
- Our own games start loading by themselves (one Play button). Outside games wait for Play.
- Search forgives typos and knows words that mean the same: add to `ALIKE` in `site/index.html`.
- `NEEDS_BIG` lists outside games that are too small on a phone.
- Roulette is now called Colour Ring (`/colour-ring/`, folder still `games/roulette`).
- Home screen icons come from `tools/dev/icons.js`; `manifest.webmanifest` is step one towards an Android app.
- When ads are added, "no ads" must go from about 750 pages (it is in `build_pages.py` and `site/index.html`) on the same day.

- **Google indexing (checked 28 Dec 2026).** 746 pages are meant to be indexed (the sitemap). Every game's bare frame (`/games/...`) is `noindex, indexifembedded` on purpose, so about 670 "Excluded by noindex" in Search Console is right. Frames load as `/games/<id>/?v=2`, never `.../index.html`: Cloudflare redirects that, which gave Google an extra redirect page per game.
- Sitemap dates are real: `build_pages.py` keeps them in `tools/changed.json` and moves a date only when that page's own words change. Commit that file.

## Making an original game
- Each game lives in `pixel-pocket/originals/<id>/`:
  - `meta.json` holds `{title, bg, uses, desc}`.
  - `game.js` holds the game code.
- Shared kit: `originals/kit.js` (idle games also use `idle.js`). It provides:
  - drawing, text and boxes: `PP.screen`, `PP.x`, `PP.text`, `PP.rect`, `PP.box`, `PP.button`;
  - input: `PP.ptr`, `PP.down`, `PP.hit`, `PP.tapped`, touch buttons (`PP.vbuttons`, `PP.drawV`, `PP.isTouch`);
  - sound: `PP.sfx`, `PP.tone`;
  - effects: `PP.burst`, `PP.floatText`, `PP.shake`;
  - saving: `PP.load`, `PP.save`;
  - the main loop: `PP.loop(update, draw)`;
  - the card helpers `CARDS`.
- Touch in the empty space around the game (phones): set `PP.wide` right after `PP.screen(...)`.
  - `'in'` for hold, swipe or drag-from-anywhere games; `'free'` for aiming or walking towards the finger; leave it out for board, card and tap-a-thing games.
  - `PP.tapped` never fires for those touches. A HUD check like `ptr.y > 18` needs `|| PP.ptr.out` in `'free'` games.
  - `PP.vbuttons` + `PP.drawV()` buttons move under the game by themselves and get bigger when there is room.
  - `PP.pad(state === 'play' && { b: [['FIRE', 'Space']], move: 'DRIVE' })` as the first line of render draws the owner's favourite phone controls below the game: a direction pad (acts as the arrow keys, exact direction in `PP.axis`) and 0-2 round buttons that hold a key. `grid: 1` = one direction at a time, `grid: 2` = plus key repeat. Use it in any new game where you move around freely.
  - Other `PP.wide` games show a "touch here too" note until the space is used.
- Text boxes on the site need 16px text on phones, or iPhones zoom the page in.
- Music:
  - `PP.playSong(song)` plays a looping 16-step tune.
  - `PP.genSong(seed, calm)` makes a tune automatically.
  - Every original calls one of these at the top of `update`.
  - Hand-written songs use the format `{sc:[midi scale], m:['16-char bars, digits index sc, . = rest'], b:[bass root per bar], w, st, tr, v, drums}`.
- Build: `cd pixel-pocket/originals && python3 ../tools/build_originals.py <ids>`. This writes `site/games/<id>/index.html` with the kit inlined.
- Kit font gotchas:
  - No °, ✓. '←' works. (Since 26 Dec 2026 the letters are round and clear, ':' and ',' work.)
  - A letter takes 6 px across and about 7 px down.
- Never name a JS function `draw(...)` and never declare a global named `top`.
- `setTimeout` doesn't fire in synchronous test sims, so use in-game timers instead.
- Quality bar:
  - several levels or stages with stars;
  - a bot or solver run to check difficulty;
  - screenshots checked for overlapping or cut-off text;
  - juice: particles, shake, flashes;
  - a title screen.

## Sprite library (use this first for new games)
- `originals/sprites.js` (`SPR`, add it to `uses`) holds 456 original pictures with 1067 frames in one matching style: people, animals, dinosaurs, monsters, birds, sea life, bugs, vehicles, buildings, nature, food, treasure and tools, music, sport, buttons, effects and 32x32 tiles. Works alone or with the other kits.
- `originals/sprites2.js` adds 625 more (1081 pictures and 3682 frames in all). Load it after the first: `"uses": ["sprites.js","sprites2.js"]`, only when a game needs it (about 110 KB). It has 97 more people (3 in wheelchairs), 59 more animals (many Australian), and the categories Small animals, More vehicles, More buildings, More nature, Space, Planets, Explosions, Mining and Equipment.
  - `planet...` pictures are globes with 8 frames that spin: `{ f: Math.floor(t * 6) % 8 }`. `boom...` pictures are explosions: play frames 0 to 7 once, then stop.
- **More of the library (24 Dec 2026). About 110 KB or less each, so only add the files a game needs, in this order: `sprites.js, sprites2.js, sprites3.js, places.js, letters.js, sounds.js`.** How to use each one is at the top of its file.
  - `sprites.js`: people also have wave, point, dance, sit, sleep, swim, climb, push and carry (`SPR.POSES`); animals have eat, sleep and jump (`SPR.BPOSES`). `SPR.ride('knight', 'horse', f)` for riding, `SPR.face('chef', 'happy')` for big talking heads (12 moods in `SPR.MOODS`).
  - `sprites3.js`: clothes for `SPR.wear('chef', { hat: 'crowngold', hand: 'sword' })` (choices in `SPR.WEAR`), 18 big bosses (96 px; frames 0-1 stand, 2-3 attack, 4 hurt), indoor things, more food, toys, crops, sea life, dinosaurs, Christmas, Easter, Halloween, party, 52 playing cards, dice, board pieces, badges, map icons, plus `SPR.panel` (boxes and buttons) and `SPR.meter` (bars).
  - `places.js` (needs sprites 1 and 2): 35 scrolling backgrounds with `PLACE.paint` (day, dawn, sunset, night; `clean: true` leaves out the things in front), 12 kinds of `PLACE.weather`, 47 ground sets that join up by themselves with `PLACE.map`.
  - `letters.js`: 26 looks of big and small letters with `LET.write`, and unlike the kit font it has ':' and ',' and lower case.
  - `sounds.js`: 188 effects (`SND.play('coinbig')`) and 30 tunes (`PP.playSong(SND.songs.jungle)`). Nobody has listened to every one, so ask the owner which he likes.
- Promo pictures (banners, social posts, icons) are in `pixel-pocket/promo/` and come from `tools/dev/promo.js`. They say "550 free games", so update that number.
- `SPR.put(g, 'castle', x, y, k, { f, flip, rot })`, `SPR.blit(g, SPR.hero('knight', 'walk', t * 7), x, y, k)`, `SPR.beast('horse', 'walk', f)`, `SPR.tile('grass')`. The full list is at the top of the file. Everything faces right; use whole-number sizes.
- A new sprite is one short line of shapes; the outline and shading are added by themselves. Look at it on a sheet before using it.
- Pictures of everything: `catalogue/index.html` (not on the live site). If sprites are added, update the owner's catalogue page too.
- Don't let new games all look the same: change colours, sizes, backgrounds and mix in game-specific art.
- Never draw a red cross on white (a protected emblem): medical things use a green cross. Keep characters away from famous ones.

### Realistic sprites (24 Dec 2026)
- `originals/real.js` (`REAL`, about 340 KB) holds 100 finer, softly lit pictures the owner asked for ("more realistic and clearer"): 26 people, 26 animals, 18 trees, 14 rocks, 16 houses. `REAL.put(g, 'horse', x, y, k, { flip })` stands one on a point. One pose each. Don't mix them with `SPR` in one scene.
- They are small 3D models in `pixel-pocket/realart/` (`people.js`, `animals.js`, `trees.js`, `rocks.js`, `houses.js`, drawn by `engine.js`). `node build.js animals horse` draws a test sheet to `/tmp/real.png`; `node build.js all && python3 pack.py` remakes `real.js`, the labelled sheet and the zip. New poses only need new joint positions.

## Fernwood Carbon Canopy (draft, NOT in the store)
- The owner's own lumber tractor game, redesigned for him on 24 Dec 2026 (same game, new pixel art and fixes). It lives in `pixel-pocket/drafts/fernwood/`: edit `game.src.html`, `rigs.js` (the five aerial tractors, trailer and saw; `show.js` draws them side by side) and `bake.js`, run `node build.js`, test with `real.js` (real taps), `monkey.js` and `bot.js`. `goals.json` comes from `bot.js set`. Don't put it on the site until he says yes, and don't make another lumber game. Trees are solid and hitting an animal costs a quarter of the load (his requests). The Modern Tractor is the main one (his pick); the other four are saved as gem unlocks. `saws()` sets the blades: one, two from saw level 4, three from level 8.

- **Fernwood now uses the realistic style for its whole world (owner's request, 24 Dec 2026).** `realbake.js` draws its trees, giants, animals (two steps), people, yard buildings and ground plants with the `realart/` engine and writes `real_sheet.png` + `real_at.json`; squash the sheet to `real_q.png` (256 colours, Pillow FASTOCTREE), then `node build.js`. `bake.js` only draws the menu pictures now. Still not on the site.
- The owner's catalogue page (`catalogue/index.html`) lets him copy and paste: Copy picture, Save picture, Copy all frames, whole sets as one picture, and lists of names. When it changes, update his artifact "Pixel Pocket art catalogue" (same files, without `../originals/`).

## Wattlebrook Farm (the owner's marquee game, LIVE in the store since 30 Dec 2026, his yes)
- Store page `/wattlebrook-farm/`. After changes, from `pixel-pocket/drafts/wattlebrook`: `build.py`, `tester.py`; then from `pixel-pocket`: `python3 drafts/wattlebrook/site_page.py`; if the cover changed, `build_thumbs.py` and `build_pages.py`. Cover made by `art/cover.js`, not in `covers.txt`. Keep saves working: strangers play it now.
- Asked for on 24 Dec 2026: a farm game in the spirit of Hay Day (our own art, characters and name), old sprite library, a big angled map to drag around, something to come back to daily and keep track of. It comes before batches of small games.
- Lives in `pixel-pocket/drafts/wattlebrook/`: `items.js` (all crops, animals, makers, decorations, projects), `game.js` (engine), `atlas.js` (all pictures, made by `art/pack.py`), `style.css`, `index.src.html`; `python3 build.py` makes `Wattlebrook_Farm.html`, one file. Its work copy was /home/claude/farm (paths in the scripts point there; the font path points at /tmp, use the woff2 beside it). Its own page and canvas, not `kit.js`. Save key `wattlebrook-farm-save-v1`: keep old saves working, he is already playing it.
- **Art (owner's brief, 24 Dec 2026): soft 3D clay-toy look on a true isometric grid, dense detail, no harsh outlines, no pixel sprites.** All 480 pictures are small 3D models in `art/` (`toy.js` renderer; `m_build.js`, `m_nature.js`, `m_things.js`, `m_life.js`, `m_items.js` for menu icons). `node make.js names` (or `new`, `all` = 10 minutes) draws into `art/out/` (make the folder first), `sheet.py names` shows them, `pack.py` joins them, then `build.py`. One tile is 45.25 units; pictures are 2 px a unit. Old picture names are mapped to new ones by `NM` in `game.js`. `node art/cover.js` makes the 960x720 cover.
- Gems are saved as `acorns` (old name). Land needs coins and deeds; deeds, timber, bricks and rope take no barn room (they once jammed the barn).
- Tests: `node real.js` (real finger swipes), `node monkey.js`, `perf.js`, `grown.js` (a level 27 farm for pictures) and `bot.js` (`(40,4,5)` = 40 days, 4 visits a day, 5 minutes; reaches about level 31). `skew` moves the clock.
- Rules: nothing dies, a missed day costs nothing, streaks never reset, nothing to buy.
- In: fields, flowers, berries, fruit trees, 7 animals, bees, 13 makers, orders, visitors, stall, river boat (level 12), land, barn and silo, morning check-in with 30 projects, weekly show, farm book, 42 quests, 12 goals with three stars, honesty box coins while away.
- Added on Christmas night 2026 (`story.js` holds the words and numbers, `more.js` the code, drawn models in `art/m_more.js`): fishing off the jetty (19 kinds, worms, 3 rods), the old town over the road (10 buildings, 3 jobs each, then a train), 48 letters from 16 friends (hearts), a daily surprise (6 kinds), 7 pets, breeding with 21 rare colours, hats, roof, barn and fence colours, names, rain and snow (crops grow 30% faster), seasons that change every Monday (this week, 21 Dec 2026, is summer), night lights, photo button.
- `tester.py` makes `Wattlebrook_all_unlocked.html` from the built game: level 60, everything open, own save, extra test buttons (clock, and seasons, rain, night under the weather button). Update both artifacts together.
- It had an unlisted page at the same address from 25 Dec 2026; saves made there carry on in the store.
- `real2.js` tests all of the above with real taps. Test pages must run in late morning (the time zone trick at the top), or the day changes half way.
- Not done: other farms to visit (kids' privacy), special holiday events.

## Vailani Falls (second flagship, LIVE in the store since 29 Dec 2026, his yes)
- Store page `/vailani-falls/`. After changes, from `pixel-pocket`: `python3 drafts/vailani/build.py`, `python3 drafts/vailani/tester.py`, `python3 drafts/vailani/site_page.py`; if the cover changed, `build_thumbs.py` and `build_pages.py`. Its cover (new 30 Dec 2026, his request) is made by `poster.js`: big 3D villagers in front of the waterfall; not in `covers.txt`. Keep the title away from the top edge, wide screens crop it, and raise `?v=` when it changes. Keep saves working: strangers play it now.
- Asked for on 25 Dec 2026: an island village life game "based on" a classic he likes, but all our own: names, art, puzzles, words, music, code. His brief: better graphics, a larger island, a map you can move around.
- Lives in `pixel-pocket/drafts/vailani/` (work copy /home/claude/vai); its `README.md` explains every file, the art steps and the tests. `python3 build.py` makes `Vailani_Falls.html`, one file. Save key `vailani-falls-v1`: keep old saves working once he has played.
- Avoid the older game's own words and people (no gong, golden child, Isola, Esteemed Elder, Trainee/Adept/Master). Ours: Koko the gecko, Beginner/Capable/Skilled/Expert, Island Keeper, 16 puzzles in `data.js`.
- Rules: nobody goes hungry while away, away time counts up to 24 hours, nothing to buy, villagers always say why not, the lesson can be skipped.
- His private page: https://claude.ai/artifact/ACGKvvNvDhEw2mvc65NrhP (slug 4a74dfe7-4d4f-4ae5-9865-d6a38460dff2). Update it after changes.
- An object under a dropped villager beats a person standing by it (`dropOn` in `sim.js` and `what` in `view.js` must agree). The bot in `simtest.js` finishes the first island in about an hour.
- **Second island and more (his picks, 29 Dec 2026):** Tamoani with nine puzzles (25 in all), little jobs, villager wishes, seasons and special days, family tree, more secrets. New code is in `more.js` and `more_ui.js`; tests `isletest.js` and `newtap.js`. He did not pick more decorating, pets or more surprises. Old saves were tested and still load.
- Unlocked test copy (he asked, 29 Dec 2026): `python3 tester.py` after `build.py`; page https://claude.ai/artifact/WG8QoLHFxKsbGFvQ5G4Gj4 (slug ecf5be95-3acf-4bd1-828a-74d8dc95ffcb). Update both pages together.

- **Seven reels (he asked, 29 Dec 2026):** all on the unlisted page https://pixelpocketgames.com/reels/vailani-falls/, each with its own page, Save video and words to paste. Made by `promo/reels/vailani/` (see its `README.md`); copy that kit for reels of other flat (2D) games. He posts them himself.

## Live Canoe Race (first live online game, unlisted test)
- He picked "live online" on 29 Dec 2026. Four friends race by room code: https://pixelpocketgames.com/canoe-race/. Not in the store, menus or sitemap until he says yes. Lives in `pixel-pocket/drafts/canoe-race/`; its `README.md` explains files and tests.
- Rooms run in `worker/race.js` (Durable Object `RaceRoom`). Use the same way for other live games. Never remove or rename that class in `wrangler.jsonc` without its own migration step, or releases stop working.
- Rules for all online play: no typed chat, no real names, friends by code only, the server decides who won.

## Solmarea (draft, third flagship, NOT in the store yet)
- Asked for on 26 Dec 2026: a 3D water city builder, "like" a clip he sent (tap the sea and a town rises) with a layered economy like a classic he named. All our own: engine, models, name, words, music. Private until he says yes.
- Lives in `pixel-pocket/drafts/solmarea/` (work copy /home/claude/sol); its `README.md` explains every file and test. `python3 build.py` makes `Solmarea.html`. Save key `solmarea-save-v1`: keep old saves working. Never change `grid.js`: saved towns use its plot numbers.
- Rules: nobody leaves for good, nothing breaks, nothing to buy, higher folk can do lower jobs, missing planks can always be bought with coins.
- Two ways to play: story (four kinds of folk, 18 goods, ships, orders, voyages, 29 goals) and free building.
- His private page: https://claude.ai/artifact/E4x7Hwc9dGhkMKLKH1jgp6 (slug 69d3fee6-32cc-4ca2-9528-f8d16da95db7). Update it after changes.

## Rocket Riviera (draft, NOT in the store yet)
- Asked for on 26 Dec 2026: "keep the same models, but make it into a rocket builder" that you can launch. Solmarea stays as it is. Houses, barrels and lighthouse tops stack into a rocket; ten places from the Cloud Tops to the Farthest Lighthouse; a dice button builds a random rocket. Private until he says yes.
- He then asked for it to look like an actual rocket: `real.js` draws every piece as real hardware (the default); the houses are still there under Menu, Rocket style. Page: https://claude.ai/artifact/G9V6dxCnh8bHvfDbpTqW1E (slug 7aa85877-39fc-4b56-a6d3-905dd7aacb21).
- Lives in `pixel-pocket/drafts/rocket-riviera/` (work copy /home/claude/rok); see its `README.md`. Save key `rocket-riviera-save-v1`. The store also has the older 2D Rocket Builder: ask him before replacing it.

## Kookaburra Mowing Co (draft, NOT in the store yet)
- Rebuilt on 26 Dec 2026: he did not like the levels and wants ONE massive patch of grass, starting small and upgrading to go faster. Never bring levels or jobs back. 240 m paddock, six machines (shears, trimmer, push mower, ride-on, tractor, Paddock Monster), robot helpers, nine corners, 18 lost things; about an hour to mow it all, then it can grow back. Private until he says yes. The older 2D Mower Mayhem stays.
- Lives in `pixel-pocket/drafts/kookaburra-mowing/` (work copy /home/claude/pad); see its `README.md`. Save key `kookaburra-paddock-v1`. Never change the field's size, seed or where things stand: mown squares are saved.
- Page: https://claude.ai/artifact/UsPA9YpgerYhVeBnm5SbA7 (slug e1af9666-21a8-4374-9c83-f2bbdb6401c0).
- Looks: Cartoon is the default; Real, Clay, Low poly, Storybook and Pixel are in the pause menu. `drafts/mowing-looks/` is the older test page.
- Buttons over a 3D game must answer on `pointerup`: a tap straight after a quick swipe may never become a click.

## Big jobs: Drain the Lake, Mud Clean Up, Put Out the Sun (drafts, NOT in the store yet)
- Asked for on 26 Dec 2026: "more ideas like that" after the mowing game, "high quality very good details". One giant job, a silly tool to start, upgrades, helpers, things to find, a joke at the end. Private until he says yes.
- `pixel-pocket/drafts/big-jobs/` (work copy /home/claude/big): `kit/` is shared, each game has its own folder; `README.md` explains files, tests, save keys and the ideas not built yet. Start the next one from the kit, and give it a new main action.
- Pages: Drain the Lake https://claude.ai/artifact/Gu5JQwnPaZLhjg21APccgE (slug 80be67f2-9704-4c6b-ab3f-eba0d76437c7), Mud Clean Up https://claude.ai/artifact/HKGofNpUkixRuy1cVMxEnR (slug 841f58a6-daed-43db-ae80-935b0936b936), Put Out the Sun https://claude.ai/artifact/5pzKq7jL4BfkKSFPAhFUMa (slug 2717d6e2-e30b-44b5-b0e3-40fa0de3a845), Destroy the World https://claude.ai/artifact/NN8FQse7hLjf4nu6HyQ7Eq (slug ad02ff80-fa42-441a-8b63-cf1deca73552), Eat the Giant Cake https://claude.ai/artifact/8mhTRnPEATYcjBfwC1tWgi (slug 3eeda0d0-1e85-4b4f-b466-45b13eb91c6b), Clean Up the Ocean https://claude.ai/artifact/92Ta2R4f6KeEHDX9S9kvec (slug 40fd3a1d-b680-4e98-bd2b-6eb971b71fd1).

## Big Shade (draft, NOT in the store yet)
- Asked for on 26 Dec 2026 "like" a clip of a giant-tree chopping game. All our own: wombat crew, name, engine, art. Ten storeys up, then the trunk comes down; animals to carry to a basket, tool stall, crew of five. A test wombat finishes in about 29 minutes. Private until he says yes.
- Lives in `pixel-pocket/drafts/big-shade/` (work copy /home/claude/shade); see its `README.md`. Save key `big-shade-save-v1`.
- Page: https://claude.ai/artifact/12C98VqrjvucnsbEPK2v5U (slug 002a9bf0-6cfc-4a17-a2a5-f2b7d78650bf).
- Android: he asked on 26 Dec 2026 how hard it is. Told: add to home screen works now; Google Play needs his own account (US$25), 12 testers for 14 days, and may show his legal name. Waiting for him to say if he wants an app made.

## Tidewick (draft, fourth flagship, NOT in the store yet)
- Asked for on 26 Dec 2026: "high quality", based on an island city game he named and a beginners' video of it. All our own: land, engine, models, name, words, music. Roads, about 48 buildings, 27 goods, four kinds of folk (Settlers, Crafters, Merchants, Notables), carts, ships, 12 islands, castles and walls, 45 goals. Private until he says yes.
- Lives in `pixel-pocket/drafts/tidewick/` (work copy /home/claude/tide); its `README.md` explains every file and test. `python3 build.py` makes `Tidewick.html`. Save key `tidewick-save-v1`: keep old saves working. Never change the numbers in `land.js`: saves use its squares.
- Rules: nobody leaves for good, nothing burns, nothing to buy, an empty purse gets a gift.
- Twelve islands, spread well apart (his request, 26 Dec 2026): six of ours to settle, two trader towns (routes and loans with interest), the pirates' fort, and three computer lords who become friends or enemies (`lords.js`). Ships follow taps, many at once: he asked for the hand steering to be removed, so never bring it back. Settling needs a ship loaded with everything on the list. Gentle: nobody is hurt, fleets can be switched off. `grown()` moves old saves to the bigger map.
- Medieval look (his request, 26 Dec 2026): houses, a castle that grows twice, walls drawn by finger or wrapped round the town, gates where roads cross. **He wants the first designs kept for other games: they are in `drafts/tidewick/original-look/`.**
- New game screen (his request, 27 Dec 2026): story or free building (its own save), 2 to 12 islands, rivals Peaceful, Easy, Normal or Hard (`setup.js`).
- **Guided start, "Show me how" on goal cards, "What needs a hand?" list (the ! button) and moving up many homes at once: built 27 Dec 2026** (`help.js`, `guide.js`; see its `README.md`). All 45 goals were proved possible with the test player.
- Unlocked test copy (he asked, 26 Dec 2026): `python3 tester.py` after `build.py`; page https://claude.ai/artifact/P7BtJtGaLwJDuy1riy8MFR (slug b3063895-5f79-443e-97c5-bcbd1172fd8c). Update all three pages together.
- Finished kingdom, fully upgraded (he asked, 26 Dec 2026): `fulltown.js` plans it, `tester.py` builds it; page https://claude.ai/artifact/E4MAHnd6UiMbAig7wHThyU (slug 69be7541-8c30-4430-ab57-e483a2892d3b).
- Page: https://claude.ai/artifact/9M85g2VXJbmbAmztB7qrdA (slug 43985925-de03-4b57-943e-41eff6b80d75). Solmarea stays as it is.

## Clearer graphics for all originals (live 26 Dec 2026, he said yes)
- He asked for clearer picture, writing, graphics and characters in every original. It is all in the shared kits, so new games get it by themselves.
- **Writing**: `PP.text` draws round letters (font built into `kit.js`) at the old width, so layouts do not move. ':' ',' and lower case input are fine now, all shown as capitals. Per-letter titles place letters with `PP.lx(word, k, size)`.
- **Characters and things**: `SPR` pictures are lists of shapes, so `makeFine` in `sprites.js` paints them again with true curves when shown big. `EDU.art` and `ART.bg` pictures are painted again the same way (`el`, `tri`, `line` draw true curves when the context has `.hd`). `PP.redo(canvas, f)` gives any picture a finer twin; `PP.still(canvas)` marks a dot picture whose steps may be rounded off; `PP.round(canvas)` does it once; `PP.soft` is a box with soft corners.
- In an `EDU.art` painter use only the `c` it is given, with relative moves (no `setTransform`, no pixel reading), because it can run twice.
- **Sharpness**: the picture is 6 times the game's size on sharp phones, 3 otherwise (`PP.best`). `PP.tuner` drops it when a phone is slow and puts it back if that did not help. `ppc-lite` in storage remembers a slow phone.
- `tools/dev/clear/` holds `clear.js` and `patch.py`, which made the change. They are history: do NOT run `patch.py` again, edit the kits.
- Balloon Kaboom and Bubble Pop Blast have their own painters (`paintF`, `orb`) with true round balloons.
- Step 3, redrawing the weakest few, is not started.

## Livelier games (step 2, built 26 Dec 2026, he said yes to building it)
- `originals/live.js` (`LIVE`) goes into every original by itself, right after `kit.js`. It draws a moving scene in the empty space round the game (28 kinds), confetti and rays on `PP.sfx('win')`, a darker mood on `'lose'`, a soft rim and glowing sparks.
- **Every new game needs its id in `originals/around.txt`** (one line per scene). Without it the game gets the plain "dream" scene.
- In a game: `LIVE.theme = 'snow'` and `LIVE.bg = '#8ab0e0'` change the scene while playing; `LIVE.air('clouds', camX, camY)` (also shafts, dust, leaves, petals, embers, snow, fireflies, stars) goes in render before the score bar; `LIVE.shadow`, `LIVE.glow`, `LIVE.cheer()`.
- It has its own dice, so solver and bot results do not change. A slow phone gets slower scenery first; only then does `PP.tuner` make the game coarser (`LIVE.fair`). `ppc-scene` in storage remembers it.
- The most popular kit games got their own light and weather, Tank Treads got round tanks, and Little Knight got sprite characters, real flames and moonlight. Star Quarry has its own page and none of this.

## Learning games
- 23 learning games use `originals/learn.js` (`"uses": ["learn.js"]`): tall 240x320 screen, world maps, stars, big-test levels, daily, endless, mistake tracking and a grown-ups page.
- A game calls `EDU.start({...})`; the options are explained at the top of `learn.js`. `make(lv)` sets a question, `auto()` answers it correctly for tests.
- `EDU.sim(world, level)` plays a level with right answers and returns the stars. Check facts, spelling and that only one answer is right.
- They have their own store tag, `Learning` (first tag), menu category and `/learning-games/` page.

- 20 more are trivia games using `originals/trivia.js` on top (`"uses": ["learn.js","trivia.js"]`), each with its own way to play. `TV.start({worlds:[{n,sub,scene,d}], pick, render})`; `d` is one `QUESTION|RIGHT|WRONG|WRONG|WRONG` per line. They carry the `Trivia` tag and have a `/trivia-games/` page.

## Walk-around tycoon games
- 19 tycoon games use `originals/tycoon.js` (`"uses": ["learn.js","tycoon.js"]`): 3 places, 9 stars, workers, upgrades, rush hour.
- `TY.start({items, nodes, pads, maps, ...})` sets one up; copy a small game such as `ice-pop-island` to begin.
- The kit also has rides visitors sit in, shows that start for everybody at once, trains people board, breakdowns with a `fix` helper, room service (`ask`) and cars as customers. The options are explained at the top of `tycoon.js`. Give every new tycoon its own twist and map shape: the owner doesn't want them to feel the same.
- Used so far: harbour, toy factory, pet salon, potion shop, space diner, dinosaur park, ice pops, airport, library, mine, theme park, football ground, train station, cinema, water park, car wash, ski lodge, campground, hotel.
- `TY.go(map, padsBuilt, cash)` jumps into a place, and `TY.look(x, y)` holds still without buttons for covers.
- After changing `tycoon.js`, run `node tools/dev/tyclick.js` (from `pixel-pocket`): it clicks UPGRADES and GOALS for real in all of them. A tap that opens a window must never be seen by that window in the same frame, or it shuts again at once (the owner found this on 24 Dec 2026).
- `TY.sim(map, seconds)` lets a bot play and returns what it built. Every place should be fully built in about 15 minutes.

## Level games (stage kit)
- 41 games from Dec 2026 use `originals/stage.js` (`"uses": ["learn.js","art.js","stage.js"]`): title, level map with stars, tips, pause and end cards. `ST.start({ id, title, n, worlds, load, step, view, scene, hud, tips, pad })`, then `ST.win(stars, note)` or `ST.lose(why)`. Options are at the top of the file. `F` draws crisp outlined shapes.
- Tests: `ST.go(i)`, `ST.clear()`, `ST.quiet = true`, `ST.tick(dt)`; most games have a `bot` flag or a `brain()` that plays.
- `originals/phys.js` is a small physics engine (boxes and balls that stack and tumble), used by Wrecking Day and Marble Works.
- The store shows games in a 3:4 frame on phones. A game that needs `PP.pad` must be short (about 240x186 or 320x180) so the pad fits underneath; tall 240x320 games need their buttons inside the picture.
- Used so far: five-a-side, free kicks, dino platformer, dino relay, boat fishing, ice fishing, train switching, steam train driving, wagon sorting, time-loop puzzle, marble run, paper folding, escape room, hidden object, air traffic, harbour crane, wrecking ball, paper round, photo safari, beaver dam, claw machine, growing tornado, skydiving, spot the difference, window cleaning, lift operator, croquet, pancake tossing, water digging, tightrope, domino toppling, table football, chameleon sneaking, bat sonar, hair salon, boomerang, stone skimming, juggling, bobsleigh, fencing, count-the-items room search.
- Puzzle levels in Echo Escape, Shunting Yard, Marble Works, Paper Fold, Water Ways (`SEED`), Topple Town (`BUD`), Croquet Garden and Boomerang Bay came from solvers, so don't hand-edit them without solving again.
- `originals/things.js` holds 48 small object drawings and eight painted places, shared with Hidden Harbour's look (used by Spot the Swap). It was copied out of `hidden-harbour/game.js`, which still has its own copy.
- Room Rummage (`room-rummage/game.js`) has a furniture builder (`builder`: beds, drawers, cupboards, shelves and so on) and 39 item drawings (`IT`). A new room is one line in `ROOM` plus a list of counts in `LV`; the game places everything by itself.
- Bobsleigh Blitz medal times (`GOLD`) come from its test driver, so run it again if the physics change.

- Options added later: `free: i => true` (that level is always unlocked) and `hush: true` (no background tune while playing, for listening games).

### The 49 games of 23-24 Dec 2026
- Two more kits came out of this batch, both on top of `stage.js`:
  - `originals/duel.js` (`DU.start`): two-player board games against 12 animal rivals with look-ahead, undo and hints (`DU.bot` tests). Used by Konane and Surakarta.
  - `originals/plat.js` (`PL.start`): platform levels made of pieces of land, with 3 hearts and gems. `PL.solve(level)` proves a level can be finished (`PL.bot` tests). Used by Pocket Giant, Brolly Hop and Frost Fox.
- Used so far (added): sleigh present dropping, crate escape, safe cracking, junction traffic, mandala drawing, lassoing, fair slicing, jigsaws, snowboarding powder, high diving, Konane, Surakarta, goose race dice game, fish tank filling, magnets, cinema seating, poker squares, aces up, cheat (cards), snowman word guessing, bell chimes, giant hero platformer, umbrella platformer, fox platformer, submarine hunting, ghost spotting, train guard, sand worm, plate spinning, trolley dash, monster truck, marble racing, high bar gymnastics, ice hockey goalie, sword adventure quests, choose-your-own story, mountain expedition, bee swarm conquest, toy auto battle, auctions, spaceship docking, planet growing, star herding, music box mending, ring marbles, conkers, map directions, symmetry painting, rhyming race.
- Levels proved by solvers, so don't hand-edit them without solving again: Fair Slice (`SOL`), Cinema Seats (`SEED`), Toybox Tactics, Summit Trek and all `plat.js` pieces.
- Star targets in Little Planet (`PARS`) come from its test gardener.
- All tunes in Music Box Mender and all poems in Rhyme Rowers were written for the site. Keep it that way.

### One better game a day (his plan, 30 Dec 2026)
- 500 is reached, so no more big batches of small games. About one game a day on the site, each of higher quality than the ones made in the push to 500.

### Road to 500 originals (owner's goal, 24 Dec 2026; reached 26 Dec 2026)
- The owner wants 500 of our own games (the count on the front page's "Pixel Pocket originals" card). Build in small batches, each tested, none like a game we already have.
- The owner said yes (24 Dec 2026, "keep ticking them on, no need to keep asking me") to putting each new batch of our own games live once it is tested. This covers new games only: ask before replacing or removing things already on the site.
- Batch 1: Outback Rider (horse riding with bosses), Boss Bash (18 boss fights, four heroes), Stocking Stuffer (Christmas packing puzzle), Costume Corner (dress up from photo, memory and riddles), Core Driller (dig, sell, upgrade).
- Batch 2: Salty Crew (drag pirates between ship jobs), Dino Joust (rhythm, aim, block), Zoo Beats (copy a beat by ear and eye, plus a music studio), Bush Vet (eight gentle animal care jobs), Little League Boss (football manager with watchable matches).
- Batch 3: Little Gulper (eat smaller fish and grow), Rune Scribe (draw shapes to cast spells), Dojo Dash (two-button strikes), Rescue Radio (emergency control room with road finding), Dolphin Daze (one-button leaping; a ghost swim lays out every ring, so all can be reached).
- Batch 4: Nibble Trail (growing caterpillar puzzles, solver-made), Boo Brigade (you are the ghost), Bargain Bazaar (haggling by reading faces), Sniff Squad (dog follows smell trails, colour and shape), Puddle Pals (virtual pet with 12 grown-ups; its own screens, not `stage.js` levels; `raise(kind, way)` tests how it grows up).
- Batch 6 also had Dandelion Day (one-tap chain reactions; `GOAL` comes from its test player) and Silk Spinner (walk every line once; webs come from a solver, so don't hand-edit them).
- Batch 7: Dusty Museum (idle, rub dirt off treasures), Candy Cascade (idle, drop sweets through pegs), Ricochet Ranch (bounce shots; `SEED` holds dice seeds proved by its `solve`, so don't hand-edit), Fanorona (on `duel.js`).
- Batch 8: Whirly Town (idle, spin a wheel in circles), Cloud Keeper (idle, drag a cloud between the sea and the plants), Joey Toss (on `plat.js`; throw the joey onto buttons; `est` and `guess` help `PL.solve`, and all 15 levels were proved with every gem), Zorp Talk (work out an alien language; `known` proves every word can be worked out), Tumble Twigs (pick-up sticks with rescue levels).
- Batch 9: Puff Parade (idle, pump up and down, let go in time), Hungry Hollow (idle, slingshot snacks), Twinkle Tangle (untangle wires; a new solvable tangle every try), Castaway Cay (island survival; `PAR` is the test player's day plus one, so run it again if anything about gathering changes), Comet Bender (gravity; `make` builds every level from a flight that works, by seed, so any change to it changes the levels).
- Batch 10: Firefly Fields (idle, draw a line through one colour; each colour has its own mark), Monkey Mangoes (idle, slide a cart to catch), Dizzy Tops (spinning tops: launch, lean, dash), Paper Dragon (shooter; the tail is the power and tears off where it is hit), Gloop Leap (sticky leaps; `SEED` holds dice seeds with the fewest leaps from its `solve`, so any change to `room` or `fly` means finding them again).
- Batch 11: Buttercup Dairy (idle, tug left and right in time), Treasure Tides (idle, draw a route for the ship), Hocus Hats (follow the hat; `choose` and `ask`), Star Strider (run round little planets; `MAPS` comes from `tools/dev/makers/star-strider.js`, so don't hand-edit), Quack Quest (lead ducklings home past foxes). Cover pictures drawn by code are in `tools/dev/makers/pics11.js`: copy it for the next batch.
- Batch 12: Hatch Hill (idle, flip gates to roll eggs into the nest with their mark), Grapple Galaxy (idle, swinging hook), Regatta Bay (sailing; `polar` is the speed at each angle to the wind, `heading` is the sailor's brain for rivals and tests), Dice Walker (`MAPS` comes from `tools/dev/makers/dice-walker.js`, so don't hand-edit), Jump Rope Jam (tap to hop, hold to leap). A new `img=` cover picture needs its words in `PICS` in `cover_words.py`.
- Batch 13: Piggy Shake (idle, drag to shake), Fizz Fountain (idle, hold to pour to a line), Pillow Fort (three-lane battle; `choose` is the brain for both sides, `rate` sets the difficulty), Tigers and Goats (Bagh Chal, on `duel.js`; the player is the goats in odd rounds), Letter Ladder (words, pictures and proved ladders come from `tools/dev/makers/letter-ladder.js`). `ST.start({ typing: true })` stops the R key restarting a level in games where you type.
- Batch 14: Splashy Seals (idle, tap to keep balls up), Merry Mall (idle, pick what the shopper wants off the shelf), Noon and Moon (`MAPS` comes from `tools/dev/makers/noon-and-moon.js`) and Gaps Solitaire (`DEAL` seeds from `tools/dev/makers/gaps-solitaire.js`), so don't hand-edit either; Flag Dash (capture the flag; `brain` plays every animal, and the circle round each flag that defenders keep out of stops 0-0 draws). When adding ids to `ROWS`, match the whole row line: a loose match once broke a game's tag.
- Batch 15: Glow Jellies (idle, draw a ring round things), Cosmic Radio (idle, slide a dial until the wave is clear), Tilty Turtles (`MAPS` from `tools/dev/makers/tilty-turtles.js`) and Disc Grove (`MAPS` from `tools/dev/makers/disc-grove.js`, which borrows the flight rules between `/*<*/` and `/*>*/`, so a change there means making the holes again), Mancala Safari (`think` is the brain for both sides).
- Batch 16: Dough Re Mi (idle, pack biscuits onto dough), Paint Pot Town (idle, mix real colours), Wobble Zoo (see-saw balance; `make` builds every level by seed and `solve` proves it), Lap Legends (swimming; `sloppy` sets how good the test swimmer is), Sevens Street (the card game Sevens; `sly` is how clever the rivals are).
- Batch 17: Soggy Socks (idle, find the matching pair), Dragon Draughts (draughts/checkers on `duel.js`), Free Cell (`DEAL` comes from `tools/dev/makers/free-cell.js`, which borrows the rules between `/*<*/` and `/*>*/`), Word Meadow (word search; a new grid every time, `NO` keeps rude words out of the filler letters), Critter Cue (pool; `think` is the brain, `ERR` how far off rivals aim, `sloppy` the same for the test player).
- Batch 18: Snack Tracks (join the pairs without crossing; `make` cuts one long walk into tracks, so the board can always be filled), Quilt Quest (block puzzle; `canAll` checks that every three patches dealt can be placed), Shuttle Swat (badminton; `skill` is the rival, `wild` how careless the test player is), Crossword Cottage (words and clues in `BANK`, all written for the game; `puzzle` lays them out), Glass Garden (idle, turn stained glass pieces; windows are painted in `WIN`).
- Batch 19: Flip Flock (Reversi on `duel.js`; small board for rounds 1 to 4), Secret Scrolls (every letter is a picture; messages in `MSG`, all written for the game), Picket Loop (loop puzzle; `MAPS` comes from `tools/dev/makers/picket-loop.js`, one answer each, so don't hand-edit), Dragon Scales (idle, balance with weights 1 2 4 8 16), Snowball Rumble (roll, grow, smash; `SEED` and `GOAL` come from its test roller, so any change to sizes, speed or `load` means finding them again). In `covers.txt` the y of a thing is its bottom edge; under a two-line title keep tops below about 112.
- Batch 20: Boxy Blooms (Dots and Boxes on `duel.js`; each edge is a cell), Camp Clues (tents and trees; `MAPS` comes from `tools/dev/makers/camp-clues.js`, one answer each, so don't hand-edit), Lickety Lizard (idle, tap flying bugs; began as a frog but Frog Pond already does that), Bendy Bus (a snake game: the bus grows with passengers; `brain` is the test driver), Tug Titans (tug of war; `S(i)` sets each team, `bot = .35` plays with a person's slow reactions).
- Batch 21: Toast Town (idle, tap each bake while it is golden), Ring Rescue (lifeguard, lead the drifting swimmers), Speedy Paws (the card game Speed), Stamp Street (idle, stamp moving letters in the middle), Mill Meadow and Donut Five (on `duel.js`), Bridge the Bay and Choc Block (`MAPS` from makers of the same names, one answer each), Marching Mice (arrow signs; `MAPS` comes from `tools/dev/makers/marching-mice.js`, which proves fewer signs can't do it), Memory Marsh (remember the glowing stones).
- Batch 22: Thermo Garden, Tank Tally, Mosaic Maker, Foggy Fleet (all on the new `originals/logic.js` kit: paint-a-square and write-a-number puzzles; `MAPS` come from `tools/dev/makers/logic22.js`, one answer each, so don't hand-edit), Crumb Chase (maze chase; `maze` builds by seed, `brain` is the test mouse), Marble Serpent (marble shooter; `bot = 1.3` plays with a person's pace). `tools/dev/makers/snap.js` cuts a cover picture out of a game's own screen.
- Batch 23: Flower Beds and Sleepy Snake (on `logic.js`; `MAPS` from `tools/dev/makers/logic23.js`), Slime Spread and Penguin Charge (on `duel.js`), Berry Burst (popping bunches; `PAR` is [a careless player, a good one] from its test player), Last Acorn (Nim with three rule sets; `best` is the secret), Cake Tower (tower puzzle; `dist` knows the fewest moves), Knights Trot (each field is cut from a random trip, so it can always be done).
- Batch 24: Boulder Burrow (falling rocks; `SEED` holds dice seeds its test mole finished with every gem, so any change to `make` or `drop` means finding them again), Popcorn Blast (cobs that pop in four directions), Bounce Busters (splitting balls), Snow Claim (draw a line, claim the ice; hidden pictures), Paint Hopper (hop on blocks), Blob Drop (falling pairs and chains; `think` is the brain for both sides), Bowls Club (lawn bowls; `phys` holds the curl, `pick` is the brain), Paddle Pals (table tennis; `heat` speeds up long rallies). In games with a stage bar on top, draw hearts and counters in `hud`, not `view`, or the bar covers them.
- Batch 25: Side by Side (Monte Carlo patience) and Bakers Dozen (`SEED` from `tools/dev/makers/deals25.js`; every deal can be won), Top Dog (President; `think` is the brain, `sly` how clever), Who Lives Where (clue puzzles; `MAPS` from `tools/dev/makers/who-lives-where.js`), Soda Slide (serving drinks), Bouncy Blanket (`clash` makes sure nobody lands where the blanket cannot get to in time), and three idle games: Penny Pier (coin pusher), Star Weaver (join the stars), Pumpkin Splash (aim a hose).
- Batch 26 (reached 500): Paddock Count (on `logic.js`) and Pearl Loop (`MAPS` from `tools/dev/makers/logic26.js`), Ferry Friends (river crossings; `path` finds the fewest trips), Icing On Top (follow the dots), Meadow Tiles (`PAR` is [one star, best] from its test player), Tram Lines (network game; `reach` finds the way with changes), Petal Words (letter wheel; `MAPS` from `tools/dev/makers/petal-words.js`, where `NO` keeps out unkind words), Five Second Fair (18 tiny games in `GM`: each has `s` words, `i` set-up, `u` step, `v` picture, `b` test finger; adding one is one line).
- **Check types with `node tools/dev/names.js [word]` before building.** It lists every game, including outside ones that a quick search misses.
- **Where ours and an outside game are the same type, keep ours and remove theirs (owner's choice, 26 Dec 2026).** Done that day for nine: Reversi (now Flip Flock), Slitherlink (Picket Loop), Dots and Boxes (Boxy Blooms), Tents (Camp Clues), Snake (Bendy Bus), Nine Men's Morris (Mill Meadow), Bridges (Bridge the Bay), Gomoku (Donut Five), Rectangles (Choc Block). Old addresses are sent to ours by `site/_redirects`. The six older pairs went the same way that afternoon (his words: "Keep our own games"): Checkers (Dragon Draughts), FreeCell (Free Cell), Mancala (Mancala Safari), Sun & Moon (Noon and Moon), Word Search (Word Meadow), Pocket Pool (Critter Cue). Minesweeper and Mole Patrol both stay (his earlier choice). A `kw` with an apostrophe breaks `build_pages.py`.
- **The 23 plain games by one outside maker (the `ikyk` folder) went on 26 Dec 2026** (his words: "Anything that you think is worth recreating do it please and anything that isn't deleted it"). Six were rebuilt as our own, the rest point to our nearest game in `_redirects`. The other outside games stay.
- Batch 27: Emu Express (endless runner; every sixth run is endless, star distances in `GOAL`), Echidna Crossing (road crossing; `think` looks ahead, `danger` says what happens at any moment), Marina Muddle (sliding boats; `MAPS` from `tools/dev/makers/marina-muddle.c`, so don't hand-edit), Pipe Possum (pipe turning; gardens grow by seed, so any change to `grow` changes them), Nine Nests (ultimate noughts and crosses on `duel.js`), Wander Maze (new maze every try; bones, key and burrows are never put behind the picnic). Cover pictures: `tools/dev/makers/pics27.js`.
- **Releasing a batch in one go:** `NODE_PATH=/opt/npm-tools/node_modules python3 -B tools/dev/release.py batch.json` from `pixel-pocket` adds the games, front page row, theme pages, covers, descriptions, thumbnails and pages. The extra fields are at the top of the file; `--again` redoes only the covers and pages. Code-drawn `img=` pictures are 3 times size, so 0.33 to 0.5 fits a cover.
- Song names must be in `SND.songs` (adventure, beachday, bedtime, castle, cavern, circus, citystreets, cooking, farmyard, jungle, outbackroad, outerspace, pirates, puzzle, racing, robots, shopping, sneaky, snowday, spooky, sports, thinking, underwater...). A wrong name used to mean silence; `mogul.js` now makes a tune up instead.
- After writing an idle game, open every tab in a test: a wrong picture name only crashes when its tab is drawn.
- Mole Patrol (number clues, `logic` proves no lawn needs a guess) went live on 24 Dec 2026: the owner chose to have both it and the third-party Minesweeper.
- To check a game TYPE against the store, print all names from `site/index.html`, not just a search of the words: third-party games such as Minesweeper sit outside `site/games/`.
- `covers.txt` can use `img=name` for a picture in `tools/dev/pics/`, for art only one game has. For drawings that stretch and wobble, use real curves (see the top of `puddle-pals/game.js`): `F.el` leaves stripes when stretched.
- Test with quick real taps on a phone screen, not only mouse drags: a fast tap can set `PP.ptr.hit` without `PP.ptr.down` ever being seen.
- These use the sprite library straight on `stage.js`: `"uses": ["learn.js","art.js","stage.js","sprites.js","sprites2.js","sprites3.js","places.js","sounds.js"]`. Copy one to begin. On a 320x180 screen, 48 px sprites look right at size 2/3 and bosses at 1.
- Each has a `bot` flag. Run a bot over every level before release; give things that move towards the player extra room, or two can arrive at once.

## Shop (idle) games
- 14 shop games use `originals/idle.js` (`"uses": ["learn.js","art.js","idle.js"]`). It smooths the 8x8 letter icons by itself, draws the menus, and shrinks text that would run under a button. Each game only draws its own `scene()` (240x164).
- `IDLE.close()` shuts the welcome box in tests; `tools/dev/redraw/idlecover.js` photographs just the scene for covers.

### Big-scene idle games (mogul kit, 24 Dec 2026)
- The owner wants more idle games now that saves follow the player: animals that make coins, eggs and dinosaurs that upgrade, houses that grow into malls, space mining.
- `originals/mogul.js` (`MO.start`, options at the top) gives a big living scene, mission strip, buy list, levelled upgrades, places, starting again for stars, daily gift, a bonus visitor and pay while away (60%, up to 12 hours). `MO.ladder` is a tested price list for ten things. Saved coins are `MO.S.c`, a game's own things `MO.S.x`.
- `MO.sim(seconds, skill, 0)` plays by itself and lists the minutes to each milestone. Aim for a first new start (`star.min`) after 20 to 35 minutes of bot time.
- Used so far: Hen Haven (scoop eggs, 14 eggs), Coin Critters (swipe coins, fill orders), Asteroid Crew (tap cracks, giants, forge), Dino Double (merging), Tent to Tower (streets of buildings). Then Anvil Alley (hit when the rings meet), Blast Off Hamster (hold, let go, steer), Parcel Planet (flick to match). Give the next ones a new main action too.
- `MO.steps` gives a tab where one thing gets better and better (recipes, towns) and doubles everything each time.

## Art upgrades
- To make an older game look nicer without changing how it plays, use `originals/art.js` (`"uses": ["learn.js","art.js"]`): `ART.start` gives a 3x finer picture, `EDU.art` + `ART.put` draw sprites, `ART.bg` caches a background. Leave the update and physics code alone and only replace the drawing.

- Since Dec 2026 the shared kit itself draws at 3x detail (outlined titles, bevelled buttons, padlocks, nicer particles) and `cards.js` has redrawn cards, so all 247 originals got a lift. Hand-redrawn on top of that: Gnome Guard, Mini Golf Quest, Hoop Shot, Slalom Peak, Fruit Slice, Stickman Archer, Kite Flyer, Valet Parking, Moon Shield, Paper Plane, Broom Post, Jet Pup, Sky Squadron, Trail Rider, Pogo Peak, Treetop Zipline, Type Rocket, Penalty Shootout, Paint Wars, Meteor Storm, Blob Blaster, Dodgeball Dash, Bumper Boats, Kayak Rapids, Rapids Rush, Moo Beam, Rocket Builder, Derby Smash, Speedboat Splash, Slot Racers, Kart Kittens, Space Miner, Drag Strip, Sumo Slam, Mountain Goat, Ninja Rope, Penguin Slide, Tractor Pull, Sled Dogs, Pony Derby, Field Day, Rooftop Cats, Volley Birds, Planet Putt, Orbit Hopper, Rising Tide, Ski Jump, Surf Champ, Skate Park, Soapbox Racer, Dog Agility, Hedgehog Roll, Lava Leap, Mine Cart Madness, Rescue Copter, Beach Cricket, Home Run Hero, Tennis Rally, Bowling Bash, Trampoline Tricks, Darts Pro, Curling Cup, Neon Hockey, Carnival Corks, River Raft, Warp Tube, Snow Plough, Comet Run, Neon Highway, Duel Drift, Pedal Peaks, Pizza Rush, Nebula Rally, Bounce Bunny, Squirrel Stash, Bubble Hop, Frog Pond, Rock Climber, Little Bot, Magnet Boots, Ghost Mansion, Plank Bridge, Mower Mayhem, Sheep Herder, Fire Rescue, Tug Boat, Lunar Rover, Marble Tilt, Deep Sea Explorer, Bug Catcher, Slime Siege, Cannon Cove, Pinball Pocket, Pinata Party, Balloon Drift, Firework Show, Jelly Jam, Rhythm Drums, Fishing Frenzy, Snap Dash, Bakery Bliss, Whisker Wharf, Cat Café, Lemon Stand, Garden Grove, Honey Hollow, Potion Lab, Deep Dig, Dungeon Delvers, Factory Line, Frost Camp, Last Light, Orbit Colony, Speedway Tycoon, Cube Four, Star Hop, Laser Lab, Mirror Twins, Scoop Drop, Merge Garden, Bingo Night, Carrom, Fleet Strike, Prize Alley, Pet Hotel, Tiny Town, Train Tracks, Block Builder, Stack Kitchen, Sushi Train, Sand Castle, Pixel Paint, Bonsai Garden, Dungeon Dice, Spell Duel, Dino Dig, Treasure Map, Aquarium Life, Tower Keep, Weather Wizard, Detective Case, Lighthouse Keeper, Pottery Pals, Frozen Path, Shadow Shapes, Stargazer, Gear Works, Dragon Hatchery, Star Trader, Dungeon Deck, Gem Heist, Lantern Lost, Dirt Kings, Ant Colony, Tiny Farm Valley, Monster Tamer.
- `ART.stand('tree'|'pine'|'palm'|'bush'|'rock'|'cloud', x, y, k)` draws ready-made scenery. Also `ART.hills` + `ART.roll` (endless scrolling land), `ART.tinted`, `ART.fowl` + `ART.flap` (birds), `ART.hotair`, `ART.heart`, `ART.hud`, `ART.bar`, `ART.kayak` + `ART.paddle`, `ART.crowd` (grandstand strip for `ART.roll`), `ART.planet`, `ART.space` + `ART.twinkle`.
- Never flash a whole sprite white over and over (harsh, and bad for photosensitive players); use a small wobble.
- After a redraw, run old and new `update()` with the same seeded dice and keys and check the results match. Empty lists of random snow, clouds or stars first, because they can use up dice before the seed is set, and make `PP.hit` fire at random moments as well as holding keys.

## Player login (live since 24 Dec 2026)
- Google sign-in for grown-ups, up to 6 players by nickname, saves follow the player. Playing never needs it.
- `worker/index.js` answers `/api/*` (Cloudflare D1), `site/account.js` is the window and the save swapping, `/privacy/` comes from `privacy_page()` in `build_pages.py`. If either starts keeping something new, change the privacy page too.
- Off until the ids are filled in: `GOOGLE_ID` in `account.js`, and the two ids in `wrangler.jsonc`, which then replaces `wrangler.jsonc`. Run `build_pages.py` at the same time so every page loads `account.js`.
- `localStorage` keys starting `ppc-` stay on the device; every other key is a save and travels.
- Tests are in `tools/dev/login/`.
- At go-live, change "no sign-up" wording on the site to "no sign-up needed".

## Testing helpers (`pixel-pocket/tools/dev/`)
- `PORT=8400 W=960 H=600 OUT=/tmp/pp-shots node pixel-pocket/tools/dev/play.js pixel-pocket/site/games <id> <name> '<json actions>'`
  - Actions are `["s"]` (screenshot), `["e", js]` (run code in the game) and `["w", ms]` (wait).
  - It prints page errors and any outside network requests (`ext`).
  - Always set W=960 H=600. Without them the window is another size, so clicks land in the wrong place and shots look stretched.
- `node pixel-pocket/tools/dev/touch.js 3 [ids]` taps and drags randomly in every original on a phone screen and lists crashes (about a minute; `W=844 H=340` for sideways).
- `node pixel-pocket/tools/dev/pad.js [ids]` presses the phone pad and buttons for real in every game that has them.
- `node pixel-pocket/tools/dev/home.js` checks the home page loads (port 8771).
- **Bigger, bolder covers (his pick, 26 Dec 2026).** `covers.js` now paints all 501 at full size: smooth characters, the group zoomed up round its star, a soft background and thick round lettering. The lines in `covers.txt` work as before, plus an optional zoom at the end. Faces must not hide behind the name; two round things side by side can look rude, so check. After a big change raise `?v=` in `build_pages.py` (`PICV`) and `site/index.html`, or people see old covers for a day.
- **Covers of our own games are drawn, not screenshots** (owner's request, 24 Dec 2026). Every new game needs one line in `tools/dev/covers.txt` (one big star, a few things beside it, a place, a lettering look), then `node pixel-pocket/tools/dev/covers.js <ids>`, `python3 -B pixel-pocket/tools/dev/cover_words.py` (writes the matching `alt`), `build_thumbs.py` and `build_pages.py`. Look at it before it goes live: the name must read clearly at phone size and the picture must match the game.
- Old way, for third-party games only: put a 960×600 screenshot at `$SHOTS/rc_<id>-0.png`, add the id to the dict `C` in `tools/dev/c_race.py`, then run `SHOTS=/tmp/pp-shots python3 pixel-pocket/tools/dev/c_race.py <ids>`.

## Adding games to the store
1. Write a batch file: `[{id,name,tags[2],tl[10],kw,alt,text,how,pick:0,kb:0}]`.
   - `kw` is a SHORT kind phrase (e.g. "Car Parking"), because it goes into page titles.
   - Tags must use "Cards", not "Card".
   - Set `kb:1` only for games with no touch controls.
2. Run `python3 pixel-pocket/tools/dev/add2.py batch.json`.
3. Run `cd pixel-pocket/tools && python3 build_pages.py`. This builds the small pictures, the game pages, the collection pages and the sitemap.
- Store tags in use: Learning, Arcade, Puzzle, Skill, Strategy, Logic, Sports, Adventure, Shooter, Racing, Classic, Cards, Platformer, Relaxing, Board, Space.
- Collection ("hub") pages are defined in `HUBS` in `tools/build_pages.py`.
- 15 theme pages (tycoon, dinosaur, train, fishing, football, golf, physics, robot, spooky, flying, drawing, music, hidden object, marble, knight) use `P('ids...')` in `HUBS`: hand-picked, shown in that order. **When you add a game, add its id to every theme list it fits** (also winter, cooking, water, farm and so on). The "Pick a theme" cards on the front page are written by `build_pages.py` (`IC`).
- Category pictures match the new covers since 26 Dec 2026: `catcovers.js` borrows its painting tools from `covers.js`. Raise their `?v=` too when they change.
- **Every category has a cover picture** in `site/thumbs/cat/` (wide, small `-s` and share `.jpg`), drawn by `node pixel-pocket/tools/dev/catcovers.js [slugs]`. A new category needs one line in that file; run it before `build_pages.py`. The front page's own categories find theirs through `COVER` in `site/index.html`.
- How-to pages live at `/guides/<id>/`. The words are in `tools/guides.py` (12 games so far) and `build_pages.py` builds them. Take every number from the game's code, and update the guide if the rules change. Keep tables to about 3 columns so they fit a phone.
- **Star Quarry keeps its original cover** (owner's choice, 24 Dec 2026: he tried a drawn one and preferred the old). Don't redraw it. Ask before redrawing Space Junk Co, Nugget Gully, Isle of Ember or Last Bastion.
- When a cover changes, rewrite that game's `alt` in `site/index.html` to match it, then rebuild the pages.

### Bug list fixed on 24 Dec 2026
- `PP.load(key, null)` works now: six games (aquarium, block builder, dragons, monster tamer, farm, town) had never loaded their saves. After any kit change, save, reload and check the numbers match.
- `idle.js`: money earned while away is paid at once, and nothing behind a pop-up can be pressed. A game can give `away(S, secs)` to move its own clock on. Money is `S.c`.
- `tycoon.js`: stock, passengers and loose cash are kept between visits (`inv`, `pile`). U, G and Esc work. `calm` (Gem Hollow 1.7) makes customers more patient.
- Looked at and left alone: Kayak Rapids gold times, Library Lane prices, one harmless line in Garden Grove.

## Status and ideas (Dec 2026)
- Upgraded so far:
  - Tank Treads: 36 arenas, 3 worlds, Iron King bosses, music.
  - Sky Pirates: themed skies and weather, boss banners.
  - Pixel Parkour: three times of day.
  - Little Knight: torch lighting.
  - Robot Rumble: 4 arenas with hazards, 12 rivals, stars, flamer, drill, spider legs, spiked armour, power-ups.
  - Cave Flyer: rock textures and scenery per zone, headlamp, icicles, geysers, swinging lamps, close-call bonus.
  - Whisker Survivors: 3 maps, 3 cats, 7 weapons with evolutions, charging bosses, chests, stars.
  - Bubble Pop Blast: rebuilt tall for phones, 48 levels, 4 worlds, 4 bosses, eggs, special bubbles, coins, bird book, daily board, endless Bubble Storm.
  - Gnome Guard, Mini Golf Quest, Hoop Shot: new art only (same rules and physics), using `originals/art.js`.
- **Vailani Falls** has the big spot at the top of the home page (his request, 30 Dec 2026: "Put the village game front and centre"). It is `STAR` in `site/index.html`, and the first big picture in the HTML must match. **Impossible Crossing is pinned in the spot beside it every day (his request, 1 Jan 2027; he calls it "the world's hardest game", but never write that name on the site): `PIN` in the same file. Million Acre Farm is pinned third since 2 Jan 2027.** Balloon Kaboom had it before and now leads the "Best of Pixel Pocket" row.
- **Front page rows show only our own games** (owner's request, 24 Dec 2026). They are set in `ROWS` in `site/index.html`: title, where "View all" goes, hand-picked first games, and a rule that fills the rest. No game shows in two rows. Third-party games stay in the menu, search and category pages.
- Next upgrade candidates: any popular original that still looks basic (compare its screenshots with the ones above).
- Growth ideas not done yet:
  - a daily challenge with streaks;
  - more how-to guide pages (12 done);
  - a social clip pack;
  - itch.io listings (the owner posts them).
- Waiting on the owner:
  - Search Console: resubmit the sitemap and "Validate fix";
  - Cloudflare "Always Use HTTPS";
  - Email Routing.

### Login status (24 Dec 2026)
- LIVE since 24 Dec 2026 with the owner's yes. To switch it off fast: set `GOOGLE_ID = ''` in `site/account.js` and push.
- Still to do by the owner: sign in once for real, Google app set to "In production", and a kids' privacy check by someone who knows Australian rules.

## Marquee games (his picks, 27 Dec 2026)
- From a list of 20 he picked nine to build in the Tidewick 3D style, for the front page one day: Skyhold (floating islands with weight), River Kingdom (real flowing water), Castle Siege (design by day, defend by night), Knock It Down (catapults, castles that crumble stone by stone, castle builder), Pirate Captain, Dragon Rider, Giant at the Gate, The Long Road (caravan), Beast Keeper. The tenth spot is open: Walking City (a town on a giant turtle) was suggested. Village in a Bottle was not picked, so it is on hold.
- One at a time, each finished and tested, each private with its own page until he says yes. Knock It Down first (work copy /home/claude/knock), then Castle Siege on the same stone engine.
- **Knock It Down** (built 27 Dec 2026, private): `pixel-pocket/drafts/knock-it-down/`, see its `README.md`. 40 castles, castle of the day, castle builder with share codes. Save key `knock-it-down-save-v1`. Page: https://claude.ai/artifact/9JimFYxUYsyc5DobySe2wU (slug 43427d9e-8344-4482-9bec-957cc938fa53). `phys.js` and `stones.js` are the crumbling stone engine: reuse them.
- **Castle Siege** (LIVE in the store since 28 Dec 2026, his yes; the defended thing stays a CAKE, his wife likes it): after changes run `build.py`, copy to the draft folder, `python3 drafts/castle-siege/site_page.py`, `build_thumbs.py`, `build_pages.py`. Its cover is a photo of the game (`cover.js`), not in `covers.txt`. Keep saves working. `pixel-pocket/drafts/castle-siege/`, see its `README.md`. Build by day, keep the giant cake safe by night, 30 nights over four seasons. Save key `castle-siege-save-v1`. Page: https://claude.ai/artifact/M4umic2DQFSdZwpWf2qSFC (slug a2828699-f498-49b7-b326-f0fc0a2a66cb).
- **River Kingdom** (built 27 Dec 2026, private): `pixel-pocket/drafts/river-kingdom/`, see its `README.md`. Real flowing water, 24 valleys. Save key `river-kingdom-save-v1`. Page: https://claude.ai/artifact/8e6dgHCskMexcyNZJ1ofLc (slug 3dddf60f-d0c4-4a01-ab76-ce90ab8a4919).
- **Dragon Rider** (built 27 Dec 2026, private): `pixel-pocket/drafts/dragon-rider/`, see its `README.md`. **Turned into a city-smashing game on 27 Dec 2026 (his request, "it needs to have a point")**: free twelve villages from the baron's clockwork cities, save 19 baby dragons, buy upgrades; the 24 flying jobs open as islands are freed. Save key `dragon-rider-save-v1`. Page: https://claude.ai/artifact/9tGRwR3WzdztM7FBYjyJGd (slug 47f18cf4-82ed-4228-a11f-5a4a6742522e).
- **Pirate Captain** (built 27 Dec 2026, private): `pixel-pocket/drafts/pirate-captain/`, see its `README.md`. Fourteen islands of its own, broadsides, boarding duels, crew moods, 16 chests, four rivals, Inky. Save key `pirate-captain-save-v1`. Page: https://claude.ai/artifact/Wd65LhN4P26AKF8DZxaydD (slug efe2eca0-d16f-45f7-b48a-125018957c2c).
- **Skyhold** (built 27 Dec 2026, private): `pixel-pocket/drafts/skyhold/`, see its `README.md`. Nine floating islands, weight, lift and lean, story and free building. Save key `skyhold-save-v1`. Page: https://claude.ai/artifact/WKnuDGAbYMposirFzzGJjr (slug ed78b22d-1daf-41c7-a1bb-4bb825b2d1a1).
- **Giant at the Gate** (built 27 Dec 2026, private): `pixel-pocket/drafts/giant-at-the-gate/`, see its `README.md`. Read the giant's face, hands, middle and feet, then make the right present; 24 days, 10 giants. Save key `giant-gate-save-v1`. Page: https://claude.ai/artifact/YSckSzCw1Th1ZeKJwtjcWc (slug fe9eec83-4281-4852-a0e3-dcf75dc19361).
- **The Long Road** (built 27 Dec 2026, private): `pixel-pocket/drafts/the-long-road/`, see its `README.md`. Caravan trading over one big land, a wagon you pack by hand, twelve travellers' tales, a lantern to light. Save key `long-road-save-v1`. Page: https://claude.ai/artifact/W1rktJnAuamQ5QNYG69Ezu (slug eaf7af4b-f92e-4bfc-9fc0-3a43a9eaf822).
- **Put `taps.js` (from `the-long-road`) in every new 3D game, before `game.js`.** Without it a tap straight after a quick swipe can be lost, and a tap on the picture can press a card that has just opened. All nine marquee games have it since 27 Dec 2026. Test with quick swipes (see `drag` in its `real.js`).
- **Beast Keeper** (built 27 Dec 2026, private): `pixel-pocket/drafts/beast-keeper/`, see its `README.md`. Track ten shy animals, win their trust, build them homes; each one opens new country. Save key `beast-keeper-save-v1`. Page: https://claude.ai/artifact/4poC3yLgs1TubCM8ZmAZNo (slug 1ef7d6cf-4da1-4ad6-a016-04e91dba4458).
- **Walking City** (built 27 Dec 2026, private; he said yes to it as the tenth): `pixel-pocket/drafts/walking-city/`, see its `README.md`. A town on a giant turtle that walks through nine lands, eight song stones, an ending. Save key `walking-city-save-v1`. Never change the land's seeds or the order of `PL` and `NODE`. Page: https://claude.ai/artifact/49TXSt3u1no9QVE3VtvctB (slug 1979b674-46fb-4c56-9d81-36553778a07c).
- All ten marquee games are built. Waiting on him: which ones go in the store and on the front page.
- **Test every 3D game at all three picture settings (`quality` 0, 1 and 2).** On 27 Dec 2026 he found Castle Siege's raiders vanishing: on lighter graphics, people more than about 30 away were drawn with nothing left. `thin` in `kind` (`gfx.js`) fixes it in every game that has it.
- **Reels for Instagram** are filmed from the real games with `pixel-pocket/promo/reels/` (Castle Siege done 28 Dec 2026). He could not open the 28 MB file on his iPhone: give every reel its own unlisted page like `site/reels/castle-siege/` (Save video, Copy link), with the video under 25 MB (Cloudflare's limit), best about 13 MB.
- He is checking the 23 waiting games himself (27 Dec 2026) and sends fixes one at a time. Nothing goes in the store until he says that game is good.
- Run `snd.js` (in `beast-keeper`) on every new 3D game: it plays every tune and sound, and a missing one stops the game.
- How the four were made: copy `gfx.js`, `stones.js` (`kindQ`, `addQ`, `soft`), `fx.js`, `audio.js`, `build.py`, `chk.sh`, `shot.js`, `real.js`, `live.js` from the nearest game; keep the rules in a file with no drawing so a bot can play it in node; give every game its own colours, button shapes, tunes and sounds.

## Hearthwick (draft, NOT in the store yet)
- Asked for on 28 Dec 2026: a habit tracker in the medieval 3D style, with a kingdom for each part of life (Fitness, Home, Money, Work and two you name yourself) round a castle. His rules: for adults, **no ready-made habits**, each habit's own building grows by itself, decorating opens after chapter 2, a missed day brings a warning (bushfire, cyclone, king tide, storm) that turns away if the habit is done, three missed in a row breaks the building and it must be mended before it grows. Private until he says yes.
- Lives in `pixel-pocket/drafts/hearthwick/` (work copy /home/claude/hearth); see its `README.md`. Save key `hearthwick-save-v1`: keep old saves working. Practice town in the menu skips days without touching his real one.
- Page: https://claude.ai/artifact/Rfpj4xUt3zWCFNh5MhKiBm (slug c7c700bc-0f26-452f-9f74-76fd0898b104).
- **Version 2 (his requests, 28 Dec 2026):** starts as one town; six more islands he opens and names himself, joined by white bridges; every habit on any island feeds the main castle; 20 building families; redrawn people. Never go back to pre-named kingdoms.
- Buildings are full size at 66 times done and gold at 100; habits not done every day need fewer (his yes, 28 Dec 2026).
- Its `gfx.js` fixes old views showing in the sea; the other 3D games may still have that fault.
- **On his phone as an app (his request, 28 Dec 2026):** unlisted page https://pixelpocketgames.com/hearthwick/ with icon, offline copy and calendar reminder, made by `drafts/hearthwick/site_page.py`. Update it and his private page together. Its town is saved as `ppc-hearthwick-save` so the login never uploads it: never rename it. Not in the store, menus or sitemap.
- He wants it on Google Play and the App Store one day. Told: Play first (one-off fee, 12 testers for 14 days), Apple needs real app features (reminders, widget, offline) and shows his legal name.
- Before it goes in the store: habit names are personal, so sort out saves and the privacy page first.

## Wattlebrook Farm colouring book (for his Etsy shop)
- Asked for on 29 Dec 2026: a colouring book to sell on Etsy. 39 pages (30 to colour, 5 puzzles, cover, name page, award, answers), made from the Wattlebrook models. Lives in `pixel-pocket/colouring-book/`, see its `README.md`; shop words are in `LISTING.md`.
- US Letter file uses American spelling, A4 file uses ours. **Never commit the PDFs or put them on the site: the repository is public and he is selling them.** Send them to him in the chat.
- He posts the listing himself. Etsy wants AI help mentioned in the listing.

## Impossible Crossing (LIVE in the store since 31 Dec 2026, his yes)
- Store page `/impossible-crossing/`. After changes, from `pixel-pocket`: `python3 drafts/impossible-crossing/build.py`, `python3 drafts/impossible-crossing/site_page.py`; if the cover changed (`node drafts/impossible-crossing/cover.js`, not in `covers.txt`), `build_thumbs.py` and `build_pages.py`. Keep saves working: strangers play it now.
- The owner made this very hard dodging game himself; on 31 Dec 2026 he said yes to fixing it and giving it a new look (it was too close to an existing game): a mouse in a kitchen at night. **It is meant to be very hard: never make it easier.**
- Lives in `pixel-pocket/drafts/impossible-crossing/`; see its `README.md`. `python3 build.py` makes the game and an all-unlocked test copy. Save key `impossible-crossing-v1`. `solve.js` proved all 30 levels can be won.
- His private page (all levels open): https://claude.ai/artifact/9HLHZEcSgRGbumrxBXZzf9 (slug 4310e509-918b-4c7f-b408-f2f31ecaa908). The store has `Impossible_Crossing.html`, where levels unlock one by one.
- **Leaderboard (his request, 31 Dec 2026):** made-up username, tries and time, per level and whole game. It only works on the site, not on the private page. `worker/board.js` can serve other games too; the privacy page covers it.
- **Six reels (his request, 31 Dec 2026):** unlisted page https://pixelpocketgames.com/reels/impossible-crossing/, each with Save video and words to paste. Made by `promo/reels/impossible-crossing/` (see its `README.md`); he posts them himself. If the game's look or levels change, the reels can be filmed again with `all.sh`. **He wants hype titles for reels (31 Dec 2026): "Can you beat level 1?", "Can you finish it?", "Is this the hardest game ever?"** Never the exact name "World's Hardest Game", which is somebody else's game.

## Impossible Lap (draft, NOT in the store yet)
- Asked for on 31 Dec 2026: "simple games like this" (Impossible Crossing), with 2D animation. One button, 30 very hard levels: a chook laps Big Kev the croc's paddling pool to get her eggs back. Private until he says yes.
- Lives in `pixel-pocket/drafts/impossible-lap/`; see its `README.md`. Save key `impossible-lap-v1`. Levels come from `make.js`, so don't hand-edit.
- Page (all levels open): https://claude.ai/artifact/DY8MmWQkBVE9f6ypLeynKW (slug 6586415e-e4cc-468d-9e83-5a600cd40535). Update it after changes.

## Koi Thaw (LIVE in the store since 2 Jan 2027, his yes)
- Store page `/koi-thaw/`. After changes, from `pixel-pocket`: `python3 drafts/koi-thaw/build.py`, `python3 drafts/koi-thaw/site_page.py`; if the cover changed (`node drafts/koi-thaw/cover.js`, not in `covers.txt`), `build_thumbs.py` and `build_pages.py`. Keep saves working: strangers play it now.
- Asked for on 1 Jan 2027 with a clip of somebody else's idle game: "Make this". Our own version of the loop: koi bump the ice of a frozen pond until it shatters; buy, merge three, upgrade, eight ponds in about two hours. Never use the clip's name, arrows or diamond tiles.
- **Two "Can you escape?" reels (his request, 2 Jan 2027; he adds his own voiceover):** unlisted page https://pixelpocketgames.com/reels/koi-thaw/, each with Save video, voiceover lines with times and words to paste. Made by `promo/reels/koi-thaw/` (see its `README.md`). Keep music low and give him lines to read when he says he will do a voiceover.
- Lives in `pixel-pocket/drafts/koi-thaw/`; see its `README.md`. Save key `koi-thaw-v1`.
- Page: https://claude.ai/artifact/Lj1q5wcr2xyhaupRL1MwV3 (slug 9fbb6240-ed4f-428b-aacc-f8b7eae6d372). Test copy with jump-ahead buttons: https://claude.ai/artifact/6wuFEdgvCeybRGQUxbgvTw (slug 30280de4-b8e2-48db-b5bf-fa8406e50d66). Update both together.

## Googol Sheep (draft, NOT in the store yet)
- Asked for on 1 Jan 2027: an idle clicker with "a ridiculous high number", challenging people to get to the end. Count sheep to a googol (a 1 with 100 zeros): about 27 days of popping in, about 13 hours of perfect non-stop play. Private until he says yes.
- Lives in `pixel-pocket/drafts/googol-sheep/`; see its `README.md`. Save key `googol-sheep-v1`. The count must never go down, and the end must stay reachable: run `node balance.js` after any price change.
- Page: https://claude.ai/artifact/M9Qamthjs7F9WMotbzA6Qb (slug a32341a8-5515-4671-820a-be2e600fd204). Test copy with jump-ahead buttons: https://claude.ai/artifact/LnvxJYaqM5xrj8trcmebKF (slug a0475aad-845e-4a8e-bb12-f82e0b53ef12). Update both together.

## Outback Odyssey (draft, NOT in the store yet)
- His pick on 1 Jan 2027, the first of the "massive games" (one at a time, finished and tested): a huge 3D Australia to drive around in an old ute with a dog. He said the driving was good ("Looks good continue"), so the story, people, jobs, parts, camping, lost things and photos were built the same day. Later candidates he was told about: The Deep (submarine), Iron Horse Valley (railway), Dinosaur Valley.
- Lives in `pixel-pocket/drafts/outback-odyssey/`; see its `README.md`. Save key `outback-odyssey-save-v1`. Never change the land's seed, coast or town order.
- Page: https://claude.ai/artifact/GNTT7h4RZAkDnLmxTLGMWz (slug 7c77ffe7-66f0-4d12-a19e-270afa516323). Test copy with jump-ahead buttons in the menu (`python3 tester.py` after `build.py`): https://claude.ai/artifact/6K9oH4CP7NCbCfMjh8yLD2 (slug 2b0680c7-7912-460f-80dc-45b6b75e1e15). Update both together.
- The order of the lists in `src/story.js` is saved: only add at the end. Nothing can be failed for good.
- He found the first steering not sensitive enough (1 Jan 2027): it is sharper now, with a Calm to Quick slider in the menu (`S.steer`). `node steertest.js` measures it. Don't make it slower again.

## Sawdust Creek (draft, NOT in the store yet)
- Asked for on 1 Jan 2027: an idle chopping game where you carry wood from the forest to the mill with your own character and can drive vehicles (his request overrides the older "no more lumber games" line; Fernwood and Big Shade stay as they are). 3D, one finger, six forests, quad, log truck, harvester, crew, town, treehouse ending, then new valleys by season. **Expanded the same day ("Yep, we can go expand"):** nine forests (cherry, redwood and a moonwood where it is always night), a helicopter, a workshop with ten things to make, orders from townsfolk with presents, 27 lost things, deer and rabbits, twelve town places with a Ferris wheel. About 3 h 25 for a careful first valley. The order of `FINDS`, `KIND`, `VEH` and `TOWN` is saved: only add at the end. `node oldsave.js older-rules.js` checks old saves.
- Lives in `pixel-pocket/drafts/sawdust-creek/`; see its `README.md`. Save key `sawdust-creek-save-v1`. Run `node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/UVUJWSdRrgxT2xCFftkxdW (slug dea0650e-1251-4718-877f-a9af05481ba9). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/UdgAdiB2akjgfGiihKsMHt (slug dfc5a810-32e4-4080-86ad-09510be38853). Update both together.

## Goanna Hill (draft, NOT in the store yet)
- Asked for on 1 Jan 2027 ("Build out the first two", from a list of games like Sawdust Creek): opal digging. You tunnel into an outback hill that really gets hollowed out; pick, wheelbarrow, scoop ute, drill rig, giant digger; 24 old bones that become skeletons in the main street; the Rainbow Heart at the end. About 3 hours for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/goanna-hill/`; see its `README.md`. Save key `goanna-hill-save-v1`. Never change the rock grid's size or the order of its lists: dug rock is saved point by point. Run `node bot.js 1` after any price or rock change (it once proved the last room was sealed off).
- Page: https://claude.ai/artifact/S3GiygPLQdU3PMDJEvGnWV (slug cac5a4e6-7e2c-4f15-aab2-b4875721040a). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/DrvTDHdUT1KxwXoUNbwGNV (slug 68260cb0-b092-49d3-98ee-bb4da967426a). Update both together.

## Dig Out Day (draft, NOT in the store yet)
- Asked for on 1 Jan 2027 ("Build out the first two", the second of them): a mountain town buried in snow. Roll snowballs to the ice works, dig out 24 houses, eight big places, 16 cars and 24 people and pets; snow blower, plough truck, snow muncher, giant groomer; a ski run to play at the end. Just under 3 hours for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/dig-out-day/`; see its `README.md`. Save key `dig-out-day-save-v1`. Never change the snow grid's size, where houses stand or the order of its lists: snow is saved point by point. Run `node bot.js 1` after any price or layout change (it found two places where a machine got stuck).
- Page: https://claude.ai/artifact/FcCKAnR5LpQnsuNM1A2gQC (slug 7649f1fa-930a-42be-81db-3c89b70fd2f5). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/RoM2K8o2dLV5xa3QQphoLV (slug c8d3e171-f68c-48ee-a5f3-c2312d1aaa32). Update both together.

## Pelican Jetty (draft, NOT in the store yet)
- Asked for on 1 Jan 2027 ("Make the next two", the fishing harbour from the ideas list): row out, circle a school with your net of floats, haul it in, sell on the jetty. Eight waters hidden in fog, 24 fish, four boats, skippers, 16 tangled sea friends, eight giants to photograph and let go, islands to build on, and Burble the friendly sea monster to ride at the end. About 2 h 40 for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/pelican-jetty/`; see its `README.md`. Save key `pelican-jetty-save-v1`. The order of its lists is saved: only add at the end. Run `node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/K4hrpJc5QszgPAaf9CJauu (slug 9248e849-ba39-49da-803e-a3ab909727f8). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/7SG7CBKFy7WqDK2DjKsa2x (slug 341dbc70-49c6-4ef6-b4e9-a695ff592cc5). Update both together.

## Clatterbang Yard (draft, NOT in the store yet)
- Asked for on 1 Jan 2027 ("Make the next two", the scrapyard from the ideas list): pull junk off heaps with a magnet, crush it, sell the metal; crane that lifts wrecks into a press, truck that eats them, mega magnet; eight robot parts to dig out and drag home; ride Big Mavis the giant robot at the end. About 3 hours for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/clatterbang-yard/`; see its `README.md`. Save key `clatterbang-yard-save-v1`. Never change the junk grid's size, `makeJunk` or the order of its lists: junk is saved column by column. Run `node bot.js 1` after any price or layout change.
- Page: https://claude.ai/artifact/1tfC6YcSZ5WGumpjSNCr8r (slug 073677ef-6c01-46bc-8c03-eeab926ee053). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/N7KdkETmDB3VsjLxD9z7Yf (slug aaf1db99-44f5-4a37-bd6c-e4bfde80722c). Update both together.

## Briarstead (draft, NOT in the store yet)
- Asked for on 1 Jan 2027: a forest where you build an old-fashioned town; walk anywhere, hunt, mine, collect, and win five villages over by helping them. **No fighting, no sneaking.** His words on looks: "highly detailed, not cartoonish", and desktop only is fine for this one. About 3 h 40 of perfect play to finish. Private until he says yes.
- **Made much bigger the same day (his requests):** land over twice the size, nine villages, about 20 more buildings, a wild horse to tame and ride with a saddle you make, horse carts and coaches on the tracks (you can ride along), people with choices, presents, hearts and orders, a notice board with eleven kinds of job, fishing, weather, better walking, running, clothes and faces. He asked about Unreal: no, it stays in the browser.
- Lives in `pixel-pocket/drafts/briarstead/`; see its `README.md` (the built files are not in git, `build.py` makes them). Save key `briarstead-save-v1`. Never change the land's seed or the order things are made in. Run `node bot.js` after any price change, and `node real.js 1` to `4` and `node tour.js 1` to `4` before updating.
- Page: https://claude.ai/artifact/L4BMGX5QdPQjcT8MJcoo5f (slug 9a4f3e71-7df0-4bec-8dd5-61bcaf775806). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/86T9yCo3VeP2g6AFXd36Wf (slug 3972cece-80da-45e9-b98a-3ffec15110bc). Update both together.

## Puddle to Jungle (draft, NOT in the store yet)
- Made overnight on 1 Jan 2027 ("Go back to making the reminding games over night"; the desert to jungle idea from the list): carry water from a spring to dry land and grass, fruit trees and 24 animals come back where you pour. Round map of eight lands, water cart to rain plane, little elephants, cloud ride at the end. About 2 h 30 for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/puddle-to-jungle/`; see its `README.md`. Save key `puddle-to-jungle-save-v1`. Never change the land's size, where things stand or the order of its lists: wet ground is saved point by point. Run `node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/RqWcXFsbCTPQi3HMue3KfS (slug c9214732-98f0-4c70-aea7-8727919b6e5d). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/R16hcrcJ6Ugvxvwqr62LVe (slug c25ed73d-8c05-4078-977e-731b95ece941). Update both together.

## Follow Me, Bees (draft, NOT in the store yet)
- Made on 1 Jan 2027 (the beekeeper from the ideas list; he then asked to "keep making games along those lines, but keep them unique" with ten graphics features: procedural geometry, GPU instancing, PBR, planar reflections, inverse kinematics, particles, subsurface scattering, volumetric light, per-object motion blur, ACES colours). All ten are in it. Lead a swarm through 19 flower fields, carry honey to the shop, trike, van, six-legged walking hive, a bumblebee that flies, bear cubs, then fly with the queen. About 2 h 30 for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/follow-me-bees/`; see its `README.md`. **Its `src/gl.js` is the new picture engine: start the next 3D games from it, each with its own look.** On 2 Jan 2027 the owner found the camera too close and the picture sometimes blurry in this game, Dust Off a Dinosaur and Knit a Mountain: walking camera distance is now 12 to 13 (`D` in `camera`), whoever the camera follows is never motion-blurred, and Auto picture (`STEPS`, `tune` in `ui.js`) goes back to sharp by itself. Copy those into new games. Save key `follow-me-bees-save-v1`. The order of its lists is saved: only add at the end. Run `SEED=11 node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/JYt6tJTxLUEj9ii4GPrYx2 (slug 8e1ee80f-2d70-4be9-9d31-446824bb237b). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/45MZo65UKMU2hczPqanKkv (slug 18e710a0-c328-4ccc-902a-5e6884febb93). Update both together.

## Dust Off a Dinosaur (draft, NOT in the store yet)
- Made on 1 Jan 2027 (the dinosaur idea from the same list, with the same ten graphics features). Sweep sand off twelve digs in a red canyon, carry big bones to a museum garden, build twelve whole skeletons that visitors pay to see; brush bike, bone truck, elephant vacuum, flying buffalo balloon, meerkats; a lantern parade of walking skeletons at the end. About 2 h 15 for a casual player. Private until he says yes.
- Lives in `pixel-pocket/drafts/dust-off-a-dinosaur/`; see its `README.md`. Save key `dust-off-a-dinosaur-save-v1`. The order of its lists is saved: only add at the end. Run `SEED=11 node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/Ei7C4KhUZVYBnoEDAQ7shd (slug 6f041cbd-a9c8-4130-92ac-3342f74679bc). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/KdAYWWqFhMNJqfByrr9kCj (slug 96d12720-8dd9-42c9-8bb4-d45d18d325a4). Update both together.

## Knit a Mountain (draft, NOT in the store yet)
- Made on 1 Jan 2027 (his yes to the idea, with the same ten graphics features). A giant made of mountain is shivering: shear sheep in twelve colours, sell or knit the wool, and he gets socks, mittens, a jumper, a scarf and a hat in colours and patterns the player picks. Snow melts as he warms up. Scooter, wagon, sheep wash and an eight-legged needle granny; sheepdogs; then he stands up and you ride on his shoulder. Four mountains in turn. About 2 h 15 for a careful player. Private until he says yes.
- Lives in `pixel-pocket/drafts/knit-a-mountain/`; see its `README.md`. Save key `knit-a-mountain-save-v1`. The order of its lists is saved: only add at the end. Run `SEED=11 node bot.js 1` after any price change.
- Page: https://claude.ai/artifact/TdAdTXFQXV9YKTmmZXs3Nf (slug d79a5090-1d56-40ef-b8e1-3dc9745621e0). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/UofevcYN4sJKDKxNQmsYUS (slug e12ac74d-e619-4b5d-9214-c2fc8b03c843). Update both together.

## Toy People (the character template for new 3D games)
- Asked for on 1 Jan 2027 after Knit a Mountain: "The graphics look good, but I prefer the old character design. Can you do a template of that". The old design is the chunky, big-headed people from Sawdust Creek to Puddle to Jungle. **Use these for the people in new 3D games**, with the newer picture engine, never the slimmer kind. With the owner's yes they replaced the slimmer people in Follow Me Bees, Dust Off a Dinosaur and Knit a Mountain the same day.
- Lives in `pixel-pocket/drafts/toy-people/`; `src/people.js` is the template, `src/folk.js` makes them walk about, sit and carry, and the `README.md` says how to add it to a game. 12 ready people, 15 hats, 8 hair styles, 6 outfits, 11 moves, 7 faces.
- Page where he can dress people up: https://claude.ai/artifact/1aRRwo3pcA2VYgNfaaQ7Bw (slug 04aa9998-75df-4371-86d4-4dd33088429a). "Copy recipe" gives a line he can paste in the chat: give it to `TOY.look`.

## Million Acre Farm (LIVE in the store since 2 Jan 2027, his yes)
- Store page `/million-acre-farm/`, and pinned on the front page beside Vailani Falls and Impossible Crossing ("put it in the store on the main page"). After changes, from `pixel-pocket`: `python3 drafts/million-acre-farm/build.py`, `python3 drafts/million-acre-farm/tester.py`, `python3 drafts/million-acre-farm/site_page.py`; if the cover changed (`node drafts/million-acre-farm/cover.js`, a photo of the game, not in `covers.txt`), `build_thumbs.py` and `build_pages.py`. Keep saves working: strangers play it now.
- Asked for on 2 Jan 2027: "Make a large scale farming idle game". One paddock and a finger; when all 24 paddocks of a map are bought, the whole farm becomes one paddock of a map 25 times bigger; five maps make exactly 1,000,000 acres, and you can zoom right back to the first patch. 15 crops, scythers to sky harvesters, 15 places, 43 goals, a giant loaf at the end. About 4 h 20 to a million acres.
- Lives in `pixel-pocket/drafts/million-acre-farm/`; see its `README.md`. Save key `million-acre-farm-save-v1`. The order of its lists is saved: only add at the end. Run `ALL=1 SEED=11 node bot.js .25` after any price change.
- Page: https://claude.ai/artifact/8u96DggwgyUKHKMGrXHfcP (slug 3ff7a1dd-798e-4977-989d-f91eb15b4b1c). Test copy with jump-ahead buttons in the menu: https://claude.ai/artifact/1ybDwNJTCMZ2v6gt63jDiA (slug 07e6bde8-7f47-4c90-9b94-5c9954bedb13). Update both together.

## The "how big can it get" games (his "Build them all", 2 Jan 2027)
- After Million Acre Farm he asked for more in that style and said yes to all seven: Light Up the World, Billion Fish Reef, Trillion Ant Empire, Million Mile Railway, Biggest Bakery Ever, Sandcastle Kingdom, Grow a Galaxy. One at a time, each finished and tested, each with its own look and main action, private until he says yes to that game.
- **Light Up the World** (built 2 Jan 2027, draft, NOT in the store yet): `pixel-pocket/drafts/light-up-the-world/`, see its `README.md`. Draw strings of lights, lane to spinning planet, a billion lights, about 2 h 40. Save key `light-up-the-world-save-v1`. Never re-run `makelayout.js` or reorder its lists. Its `gl.js` lights the whole scene from a light map: use it for any night game. Page: https://claude.ai/artifact/A8ZcE7dVLwRwaaD4AzLmmX (slug 49f08ca0-51fd-422a-8bea-5693f928cc2e). Test copy: https://claude.ai/artifact/NDQAU3g33uDHU8eSMMhq82 (slug abcb1ca7-df53-4671-9d3f-ed1643498a17). Update both together.
- **Billion Fish Reef** (built 2 Jan 2027, draft, NOT in the store yet): `pixel-pocket/drafts/billion-fish-reef/`, see its `README.md`. Your school follows your finger and nibbles pearls off coral, a Fish / Plant switch, 30 fish and 15 old things, rock pool to whole ocean, about 2 h 20. Save key `billion-fish-reef-save-v1`. Coral is saved square by square: never change the grid or reorder its lists. Its `gl.js` does water, light nets and fish that bend: use it for any underwater game. Page: https://claude.ai/artifact/DMLP59mS8tsgCj6JQr7BMq (slug 64047ba6-31d7-40a2-abd1-4465b57e7940). Test copy: https://claude.ai/artifact/WwUUzxQWUSPX2GAHpr4sec (slug f2741f1e-c50f-4195-a83e-dc7d04cea3f5). Update both together.
- **Trillion Ant Empire** (built 2 Jan 2027, draft, NOT in the store yet): `pixel-pocket/drafts/trillion-ant-empire/`, see its `README.md`. Draw a trail from the nest to food and the ants carry it home, back step to whole world, 45 things, about 2 h 10, a trillion ants take the Moon. Save key `trillion-ant-empire-save-v1`. Never change the seeds that place things or reorder its lists. Its `gl.js` does walking legs, things eaten bite by bite and puddle mirrors. Page: https://claude.ai/artifact/AQoXJhHN4j6AnXcj9FfbWS (slug 4c350670-e352-448a-be8e-51207e4b3d43). Test copy: https://claude.ai/artifact/WEPAqN59x39u4F8esNWr68 (slug ecb75a45-4a30-4df1-a760-390659fd03e5). Update both together.
- **Million Mile Railway** (built 2 Jan 2027, draft, NOT in the store yet): `pixel-pocket/drafts/million-mile-railway/`, see its `README.md`. Lead a track crane with your finger, ride the trains and shovel coal, toy rug to whole world, then up to the Moon for exactly a million miles, about 1 h 45. Save key `million-mile-railway-save-v1`. Track is saved turn by turn: never change the turn size, the seeds that place towns or the order of its lists. Page: https://claude.ai/artifact/5X42B7eSnEMvQsj43SKSzW (slug 2496baa1-f865-4c5a-af73-4b57cdf6d5eb). Test copy: https://claude.ai/artifact/PEUJQHXtmUtUUrviQaUiph (slug b40a8b34-6323-4590-860e-75788f98f7fa). Update both together.
- **Biggest Bakery Ever** (built 2 Jan 2027, draft, NOT in the store yet): `pixel-pocket/drafts/biggest-bakery-ever/`, see its `README.md`. Rub one huge squashy dough, build ovens along a belt, shake toppings over warm bakes for orders and a bake book; kitchen to whole world, a billion people fed, about 1 h 50. Save key `biggest-bakery-ever-save-v1`. Never change the layout numbers or reorder its lists. Its `view.js` has a soft dough you can push about and its `gl.js` has bread crust: use them for any squashy or baked thing. Page: https://claude.ai/artifact/ACB6wRceNEA7YbUqPgcLEm (slug 4a71a7bc-e5b2-40e5-a3c3-e81e46c268f2). Test copy: https://claude.ai/artifact/WmzuzaaqJ5WRmE6spjJPqY (slug f1217005-9d4d-4ba3-beed-d420de1d3fbf). Update both together.
- **Sandcastle Country** (built 2 Jan 2027, draft, NOT in the store yet; the "Sandcastle Kingdom" idea, renamed): `pixel-pocket/drafts/sandcastle-country/`, see its `README.md`. Dig real sand with a finger, fill a pail, tip out castles, dig moats that fill with sea; 60 castles, a billion buckets, then the tide comes in, about 1 h 50. Save key `sandcastle-country-save-v1`. Never reorder its lists. Its `view.js` and `gl.js` have sand you can really dig: use them for any digging game. Page: https://claude.ai/artifact/MGNdM4aezfLR2L5sYNVyoS (slug a41c41f5-3f64-403f-8e5c-84db839d9ef5). Test copy: https://claude.ai/artifact/LUtZN4XLRC3gWSA4RZ8FZu (slug 9dc27d75-0543-4294-a24a-f14a5343f7c4). Update both together.

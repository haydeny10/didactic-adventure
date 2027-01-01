# Outback Odyssey (draft, not in the store)

A huge 3D country to drive around in an old ute with Pickle the kelpie in the tray. All our own: engine, models, land, names, words, tunes.

**Step 1 (1 Jan 2027, done): the world and the driving.** 13 km across, 67 km of roads, 24 towns, nine kinds of country, day and night, animals, map with a guide line, radio, three views.
**Step 2 (1 Jan 2027, done, after his "Looks good continue"):** a person in all 24 towns, a noticeboard with new jobs every day, ute parts, camping with ten star stories, 40 lost things Pickle can sniff out, 18 photos, eight Big Things, and the story: find Pop's sixteen old friends, lend each a hand, light twelve lanterns, then the bush dance under the red rock. About 40 minutes of jobs plus the driving between them.
**Step 3:** what he asks for after playing it.

- **Nothing can be failed for good**: late or squashed cargo still pays half, races give more time after each try. Passengers ride in the front, never standing in the tray.
- `src/story.js` every word and number: people (`FOLK`, same order as `TOWN`), the story (`PAL`), cargo, parts (`SHOP`), lost things, photos, star stories. **Saves use the order of these lists: only add at the end.**
- `src/jobs.js` the rules, no drawing: where people stand, the seven kinds of step (go, find, herd, gates, speed, snap, chase), lost thing places, the dance floor. What happens goes out through `evt`.
- `src/people.js` models of people, objects, camp, gates, Big Things. `src/life.js` draws them and holds camp, photos, the dance and the talking camera. Photos he takes are kept small in `outback-odyssey-album-v1`.
- `node playtest.js [friends] [days]` a test driver plays every friend's job and the noticeboard jobs (`node playtest.js -1 1` = one day of every town). `node chat.js [phone,computer] [a|b]` real taps through the talking, lists, camp, photo, save in the middle of a job, and the ending. `node people.js out.png 0 8` draws the people.
- `python3 tester.py` after `build.py` makes `Outback_Odyssey_test.html` with jump-ahead buttons in the menu and its own save.

- `python3 build.py` makes `Outback_Odyssey.html`, one file. Save key `outback-odyssey-save-v1`: keep old saves working.
- `src/world.js` land, coast, roads, towns, plants, ground colours. No drawing, so node can read it. **Never change SEED, DEG, the coast or the order of TOWN**: saves use them. `node map.js out.ppm` draws the country from above.
- `src/drive.js` how the ute moves (`SURF` = grip, speed, pull and drag for each kind of ground; four springs). `node drivetest.js` drives every road both ways.
- `src/gfx.js` the WebGL2 engine: land squares that get finer close up, shadows, water, sky, dust. Road paint comes from a distance picture (`paintMaps`), not from strips.
- `src/models.js` every model. The ute's nose points to +z, house fronts to +x. Parts with colour `PAINT` / `W_A` take the chosen paint. `node sheet.js out.png gap per turn names...` lays models out to look at.
- `src/audio.js` engine sound, effects (`FX`), five tunes (`SONGS`). `src/game.js` loop, animals, camera, light, controls. `src/ui.js` words, map, menu. `taps.js` comes from the-long-road.
- Tests: `node real.js` (real fingers, four screens, all three picture settings), `node long.js` (long drives, timings, every sound), `node shot.js dir W H 'name|js'` (pictures).

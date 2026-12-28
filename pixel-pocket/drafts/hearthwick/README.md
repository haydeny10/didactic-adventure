# Hearthwick (draft, not in the store)
A habit tracker that is a game: every habit grows a building in a medieval realm. Asked for on 28 Dec 2026. All our own: words, land, new models, tunes, code. Buildings, walls and people come from Tidewick.

- `python3 build.py` makes `Hearthwick.html` (one file; the list of files is `ld.txt`). `bash chk.sh` builds, checks and lists repeated names.
- `rules.js` all the rules, no drawing. Growth, cracks and coins are worked out again from the list of days ticked (`sim`), so un-ticking and ticking yesterday always add up. Never store them.
- `land.js` seven islands (never change sizes or seeds: decorations are saved by place). `world.js` new shapes: first sizes, grand last sizes, rulers, rubble. `game.js` camera, drawing, disasters. `ui.js` pages and fingers. `extra.js` tunes and sounds.
- Save key `hearthwick-save-v1` (practice town `hearthwick-practice-v1`; options start `ppc-` so they stay on the device).
- His rules: for adults; no ready-made habits; the building for that habit grows by itself; decorating opens after chapter 2; a missed day brings a warning (bushfire, cyclone, king tide, storm); doing the habit turns it away; three missed in a row and it breaks; each time done mends one crack before it can grow again. A building never gets smaller. No weight, calorie or bank figures.
- Sizes at 3, 7, 21, 45 and 90 times. Ten chapters, the last at 100 days. A day runs from 3am. Yesterday can still be ticked.
- Before it goes in the store: habit names are personal and saves travel with a signed-in player, so either keep this save on the device or change the privacy page. A website cannot send reminders on an iPhone; an app could.
- Tests: `node simtest.js` (rules, and four kinds of people for 260 days), `node real.js [w h]` (real fingers), `node snd.js $PWD/Hearthwick.html`, `node live.js $PWD/Hearthwick.html`, `node perf.js`, `node sheet.js` (every picture), `node shot.js name w h 'js' ...` with `mk(days, kingdoms, habits each, missed)` from `setup.js`.

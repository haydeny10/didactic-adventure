# Hearthwick (draft, not in the store)
A habit tracker that is a game: every habit grows a building in a medieval realm. Asked for on 28 Dec 2026. All our own: words, land, new models, tunes, code. Buildings, walls and people come from Tidewick.

- `python3 build.py` makes `Hearthwick.html` (one file; the list of files is `ld.txt`). `bash chk.sh` builds, checks and lists repeated names.
- `rules.js` all the rules, no drawing. Growth, cracks and coins are worked out again from the list of days ticked (`sim`), so un-ticking and ticking yesterday always add up. Never store them.
- `land.js` seven islands (never change sizes or seeds: decorations are saved by place). `world.js` new shapes: first sizes, grand last sizes, rulers, rubble. `game.js` camera, drawing, disasters. `ui.js` pages and fingers. `extra.js` tunes and sounds.
- Save key `hearthwick-save-v1` (practice town `hearthwick-practice-v1`; options start `ppc-` so they stay on the device).
- His rules: for adults; no ready-made habits; the building for that habit grows by itself; decorating opens after chapter 2; a missed day brings a warning (bushfire, cyclone, king tide, storm); doing the habit turns it away; three missed in a row and it breaks; each time done mends one crack before it can grow again. A building never gets smaller. No weight, calorie or bank figures.
- Sizes at 3, 7, 21, 45 and 66 times (his yes, 28 Dec 2026: 66 days is the average in the 2010 London study), then gold at 100 (`kind(name + '$')`). Habits not done every day need fewer, so they take about as many weeks (`stepsF`); `setFreq` keeps a building as grown as it was when the rhythm changes (`h.o`). Ten chapters, the last at 100 days. A day runs from 3am. Yesterday can still be ticked.
- Before it goes in the store: habit names are personal and saves travel with a signed-in player, so either keep this save on the device or change the privacy page. A website cannot send reminders on an iPhone; an app could.
- Tests: `node simtest.js` (rules, and four kinds of people for 260 days), `node real.js [w h]` (real fingers), `node snd.js $PWD/Hearthwick.html`, `node live.js $PWD/Hearthwick.html`, `node perf.js`, `node sheet.js` (every picture), `node shot.js name w h 'js' ...` with `mk(days, kingdoms, habits each, missed)` from `setup.js`.

## Version 2 (28 Dec 2026, his requests)
- Starts as ONE town on the main island; he names it. Six more islands, joined by white marble bridges, are opened and named by the player (own name and colour). Never pre-name them. Old saves keep Fitness, Home, Money and Work (`mend`).
- Each island is its own place: 8 habit plots (12 on the main one), own land look, and houses that gather by themselves (`around`), Hamlet to City.
- Every habit done on ANY island sends a stone cart over the bridge; the castle grows through 8 sizes (`CSTONE`).
- 20 building families of 5 sizes (`LINES`). People redrawn in `folk.js`; `COARSE` makes the light far-away copies (`l0`...), or a phone draws far too much.
- `gfx.js` has a 24-bit reflection depth and `LEQUAL` sky: without it old views showed in the sea. Tidewick-style games may have the same fault.
- More tests: `perf2.js` (what costs most), `faces.js` (people up close), `gold.js` (golden buildings and the two big moments).

## On a phone like an app (28 Dec 2026, his request)
- Unlisted, installable page: https://pixelpocketgames.com/hearthwick/ . After `chk.sh`: copy to the draft folder, then from `pixel-pocket` run `python3 drafts/hearthwick/site_page.py` (icon and share picture: `node appicon.js`, then copy to `appicon.png` and `share.jpg`). Test: `node apptest.js <site folder>`.
- `app.js` holds the install steps, the daily reminder (calendar files in `/hearthwick-reminders/`, outside the app so iPhones open them in the browser) and "I already have a town". It is only switched on by `window.HW_APP`, which the site page sets.
- On the site the town is saved as `ppc-hearthwick-save`: `ppc-` keys are never uploaded by the login. Keep that name, he may have a real town in it.
- `sw.js` opens the saved copy first and fetches a new version for the next time it is opened.

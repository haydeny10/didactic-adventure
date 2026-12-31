# Impossible Crossing reels (six, filmed 31 Dec 2026)
Filmed from the real game, one frame at a time, with its own sounds over our own tunes (`originals/sounds.js`; the game itself has no music). 16 to 22 seconds, 1080x1920.
- Every run is really played in the game, so every win and loss is real. `reels.js`: the six reels, shot by shot. `kit.js`: camera, words, speech bubble, end card, sound. `film.js`: runs it, and says WRONG ENDING if a run does not end as planned.
- `routes.json`: winning routes and real losses. To make it again: `ROUTES=/folder node solve.js 1,2,3` in `drafts/impossible-crossing`, then `ROUTES=/folder node prep.js` here (levels 1 and 28 needed a second start time, 5.3 and 3.1).
- First run `python3 build.py` in `drafts/impossible-crossing`. `OUT=/some/folder ./look.sh roast 1,3,8` makes a sheet of test frames. `OUT=... ./all.sh [reels]` films and joins everything (about 5 minutes). `python3 pages.py $OUT` makes the save pages in `site/reels/`.

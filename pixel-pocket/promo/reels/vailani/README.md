# Vailani Falls reels (seven, filmed 29 Dec 2026)
Filmed from the real game, one frame at a time, with its own sounds and tune. 16 to 19 seconds, 1080x1920.
- `reels.js`: the seven reels, shot by shot (what is set up, camera, finger, words). `kit.js`: the finger, camera, words, end card and sound. `film.js`: runs it.
- First run `python3 build.py` and `python3 tester.py` in `drafts/vailani` (the unlocked copy is what gets filmed).
- Fonts (free, not kept here): `npm pack @fontsource/lilita-one @fontsource/nunito`, then put `lilita-one-latin-400-normal.woff2` and `nunito-latin-800-normal.woff2` in `$OUT/fonts`.
- `OUT=/some/folder ./look.sh pick 0.1,3,8` makes a sheet of test frames. `OUT=... ./all.sh [reels]` films everything (about 4 minutes) and joins it. `python3 pages.py $OUT` makes the save pages in `site/reels/`.
- Names that clash with the game's own (`big`, `cap`, `pop`, `meter`) stop it or change the game: check first.
- The paddle bar in the race is drawn by `padMeter`, because the game's own is a web page box the film cannot see.

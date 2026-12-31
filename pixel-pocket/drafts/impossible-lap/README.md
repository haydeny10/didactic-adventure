# Impossible Lap (draft, NOT in the store yet)
Asked for on 31 Dec 2026: "simple games like this" (Impossible Crossing) "with 2d animation". One button: a chook runs round a croc's paddling pool, tap to hop between the outside and inside of the rim, get every egg, run through the nest. Very hard on purpose.
- `src/`: `head.html` (page, menus), `rules.js` (rules, no drawing), `levels.js` (made by `make.js`, don't hand-edit), `draw.js` (all pictures, drawn live), `ui.js` (saving, sound, words, loop).
- `python3 build.py` makes the game and an all-unlocked test copy. Save key `impossible-lap-v1`.
- `node make.js` finds the 30 levels again (about 6 minutes). Each is proved winnable; a test player with shaky timing sets the difficulty (wins about 8 in 10 tries at level 1, 1 in 10 at level 30). Run it again if anything in `rules.js` changes.
- `node test.js [picture folder]` wins all 30 in the real page and checks buttons, saving and fit on four screens.
- Not done: store page, cover, leaderboard.

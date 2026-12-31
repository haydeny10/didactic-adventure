# Impossible Crossing (draft)
The owner's own very hard dodging game, given a new look on 31 Dec 2026: a mouse crossing a kitchen at night.
- It is meant to be very hard (his words). Don't make levels easier: speeds, paths and hit areas in `src/rules.js` are his, unchanged.
- `src/`: `head.html` (page, words, menus), `view.js` (screen fit; the kitchen turns on tall screens), `rules.js` (levels and rules), `draw.js` (pictures), `ui.js` (touch, menus, loop).
- `python3 build.py` makes the game and an all-unlocked test copy. Save key `impossible-crossing-v1`.
- `node test.js [picture folder]`: buttons, saving and fit on four screen sizes.
- `node solve.js 1,2,3 [beam] [start seconds]`: finds a route with the cats awake and plays it in the real game. All 30 levels were won on 31 Dec 2026. Run it again if any level changes; 1500 is enough for most, 5000 for 19, 22, 24, 28 and 30.

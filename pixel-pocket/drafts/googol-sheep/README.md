# Googol Sheep (draft, NOT in the store yet)
Asked for on 1 Jan 2027: "make an idle clicker, unlimited or a ridiculous high number, challenge people to get to the end". You can't sleep, so you count sheep. The end is a googol, a 1 with 100 zeros. After it you can keep counting to 1e300, where the counter stops.
- `src/`: `head.html` (page), `base.js` (how much a nap helps, made by `balance.js`), `rules.js` (rules, no drawing), `facts.js` (how big each number is, checked against usual figures), `draw.js` (all pictures, drawn live), `ui.js` (saving, sound, panel, loop), `tester.js` (jump-ahead buttons, test copy only).
- `python3 build.py` makes `Googol_Sheep.html` and `Googol_Sheep_test.html`. Save keys `googol-sheep-v1` and `googol-sheep-test-v1`. Never change the order of `HELP`: saves use it.
- The count never goes down. A nap starts wool, helpers and upgrades again and makes everything stronger. Every zero gives a star (100 in all) for things that last.
- 12 helpers, 3 upgrades, 7 star things, golden sheep (3 kinds of luck), 10 places with an outfit each plus the morning, 36 number facts, a sheep of 100 stars in the sky. Nothing to buy with money.
- `node balance.js`: a test player goes to the end. Five visits a day of 12 minutes takes about 27 days; never stopping takes about 13 hours at the very best. `node balance.js find` works out `base.js` again after a price change (about a minute).
- `node test.js [picture folder]`: real taps, saving, away pay, every place, the ending and fit on four screens.
- Not done: store page, cover, leaderboard.

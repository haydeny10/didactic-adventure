# Koi Thaw (LIVE in the store since 2 Jan 2027, the owner's yes)
Asked for on 1 Jan 2027 with a clip of somebody else's idle game (arrows bouncing in a hole, chipping tiles, merging): "Make this". Same kind of loop, all our own: koi in a frozen pond bump the ice until it shatters, and a living pond shows underneath. Never use the clip's name, arrows, diamond tiles or layout.
- `src/`: `head.html` (page), `base.js` (how thick each pond's ice is, made by `balance.js`), `rules.js` (rules, no drawing), `draw.js` (all pictures, drawn live), `ui.js` (saving, sound, panel, loop), `tester.js` (jump-ahead buttons, test copy only).
- `python3 build.py` makes `Koi_Thaw.html` and `Koi_Thaw_test.html`. Save keys `koi-thaw-v1` and `koi-thaw-test-v1`. Saves hold each piece of ice by its place in the list, so never change `SIZE` or the order in `openPond`.
- 12 koi colours, 6 coin upgrades, 6 pearl upgrades, 16 lost things (two a pond), 8 ponds, then wild ponds for ever. Nothing dies, nothing to buy, coins while away (4 to 12 hours).
- `node balance.js check`: a test player goes through all the ponds (about two hours of play). `node balance.js` finds the ice again after a price change (about 90 seconds).
- `node test.js [picture folder]`: buttons, saving, away pay, every pond and fit on four screens.
- Store: `node cover.js` draws the cover, `python3 drafts/koi-thaw/site_page.py` (from `pixel-pocket`) copies the game and cover to the site. Keep saves working: strangers play it now.
- The store shows it in a small 3:4 frame on phones (about 350x467): the Merge buttons must fit there without scrolling.

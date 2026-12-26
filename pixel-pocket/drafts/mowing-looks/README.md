# Mowing Looks (art style test, not in the store)
Kookaburra Mowing Co drawn six ways: Real, Cartoon, Clay, Low poly, Storybook, Pixel. The owner picks one.
- To build: copy everything from `../kookaburra-mowing/` into a work folder (was /home/claude/looks), copy these files over the top, run `python3 build.py`.
- `looks.py` patches the mowing engine's text, `post.js` has the colours (`PAL`) and the finishing pass (ink, paint, dots), `shapes.js` the rounder trees and mower, `pick.js` the row of buttons.
- Own save key `kookaburra-looks-v1`, so the real game's save is never touched. `tap.js` tests it with real taps.

# Follow Me, Bees (draft, not in the store)

Asked for on 1 Jan 2027 (the beekeeper idea from the "games like Sawdust Creek" list, then "keep making games along those lines, but keep them unique", with a list of ten graphics features). Walk through flower fields with a swarm behind you. The bees fill the hive in each field; you carry the jars to the honey shop. Nineteen fields in a honeycomb, each with its own flower and honey. Trike, van, a six-legged walking hive, then Big Bumble, who flies. Bear cubs carry jars. At the end a giant bud opens and the queen takes you flying through 24 flower hoops; then the next valley (Honeydew, Blossom, Moonlit, Amber).

About 2 h 15 of perfect play, 2 h 30 to 3 h for a careful player (`SEED=11 node bot.js 1`; the second number is how many star bonuses you start with).

| File | What it is |
|---|---|
| `src/base.js` | maths, the mesh builder |
| `src/rules.js` | all the rules and numbers, no drawing, so a bot can play it |
| `src/gl.js` | the picture engine, new for this game (see below) |
| `src/models.js` | every model, built from code: 19 flowers, trees, the keeper's hat, cubs, houses, machines |
| `src/people.js`, `src/folk.js` | the chunky people, copied from `drafts/toy-people/src/`: change them there first, then copy both into every game that has them |
| `src/view.js` | camera, light, joints that reach (IK), what goes where, the flight |
| `src/ui.js`, `src/style.css`, `index.src.html` | buttons, cards, menu, saving |
| `src/audio.js`, `src/taps.js` | sounds and four tunes; taps that never get lost |

`python3 build.py` makes `Follow_Me_Bees.html`, one file. `python3 tester.py` (after it) makes the unlocked test copy.

## The engine, reusable for the next games
- Everything is an instance: `GL.put(mesh, matrix, tint, glow, castsShadow)` between `GL.clear()` and `GL.frame()`.
- `GL.who(id)` before putting a moving thing: the engine remembers where each part was, and blurs only what moves. `GL.cut()` after any jump.
- Materials are the last number of a corner (list at the top of the main shader): rough and metal maths, light through petals, leaves, skin, fur and honey, woven straw, planks, cloth, glass.
- Ponds are true mirrors (a second picture from under the water). Sun shafts are marched through the shadow picture. Bees and petals are moved on the graphics card (1500 + 600).
- ACES film colours, with a lift and gain for each valley in `LOOKS` (`view.js`).
- `GL.set({ms, sh, mirror, shafts, mb, bees, petals})`: three picture settings in `quality()` (`ui.js`). It also turns itself down on a slow phone.

## Keep in mind
- Save key `follow-me-bees-save-v1`: keep old saves working. Never change the order of `KIND`, `VEH`, `TOWN`, `NPC` or `FINDS`, nor the honeycomb.
- Nothing is lost for good and nothing is to buy.
- After any price change run `node bot.js 1`.

## Tests
`node real.js phone,phone2`, then `ending,mash`, `saves,small`, `sideways`, `computer,computer2` (real fingers; two at a time, they are slow without a graphics card). `node testcopy.js` presses every jump-ahead button. `PIC=0..2 node shot.js outdir 390 800 'name|js'` takes pictures.

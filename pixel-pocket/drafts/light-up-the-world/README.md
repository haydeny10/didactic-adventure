# Light Up the World

An idle game for one finger. It is night everywhere and you have one lamp. Draw strings of lights from place to place, sweep up the glow, and when all 28 places of a map shine, the whole map shrinks into ONE light of a map 6 times bigger: lane, village, city, country, and a planet you can spin. It ends on exactly 1,000,000,000 lights, when the Moon puts on a sleeping mask and the sun comes up. Nothing to buy, nothing can be lost.

- Save key `light-up-the-world-save-v1`. The order of `LAND`, `NAMES`, `MARK`, `COL`, `UK` and `GOALS` is saved: only add at the end. Never run `makelayout.js` again once people play: `src/layout.js` holds where places stand and who can be joined, and saves use those numbers.
- Build: `python3 build.py` makes `Light_Up_the_World.html`; then `python3 tester.py` makes `Light_Up_the_World_test.html` with jump-ahead buttons in the menu and its own save.

| File | What it holds |
|---|---|
| `src/layout.js` | places and joins of the five maps (made by `makelayout.js`) |
| `src/rules.js` | the whole game without pictures: lighting, strings, runners, prices, 12 colours, 15 landmarks, fireflies, shooting stars, possum, festivals, goals, saves. Tells the rest through `evt(kind, data)` |
| `src/gl.js` | the picture engine. Own part: the LIGHT MAP. `GL.lens` says what it covers, `GL.lamp` adds a pool of light, and everything in the world is lit from it, water too. `GL.map` is the land and sea of the globe |
| `src/models.js`, `shapes.js` | every model, made by code. Material 17 is a wall of windows and 18 is lamp glass: both come on with the instance's last number |
| `src/people.js` | the chunky people, copied from `drafts/toy-people/src/` |
| `src/view.js` | camera, maps inside maps (`R6`, `rebase()`), the globe (`Q` turns it; `W()` and `M()` put things on it), strings, runners, the Moon |
| `src/ui.js`, `style.css`, `index.src.html` | words, buttons, fingers, painting with light, the finish, the loop |
| `src/audio.js` | 21 sounds and five tunes, one a map |

Tests (each part about a minute, up to four at once):
- `SEED=11 node bot.js 1` plays it all: a billion lights after about 2 to 2 h 40. Run it after any price change.
- `node real.js phone a` and `b` (also small, side, desk) uses real taps, pinches and swipes. `node mash.js 1` (also 2, 4) taps at random, plays every sound and loads broken saves. `node testcopy.js` presses the test buttons. `node perf.js` measures. `PIC=1 node shot.js folder 390 844 'name|code'` takes pictures.

Fonts: Bagel Fat One and Nunito, both under the SIL Open Font License.

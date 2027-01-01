# Knit a Mountain

A giant made of mountain is shivering. Shear woolly sheep, sell some of the wool, knit the rest, and watch the snow melt as he warms up. When all twelve things are knitted you ring a bell, he stands up, and you go for a walk on his shoulder. One finger, nothing to buy, nothing can be lost.

- Save key `knit-a-mountain-save-v1`. The order of `KIND`, `GARM`, `PATS`, `VEH`, `TOWN`, `FINDS`, `NPC` and `CAST` is saved: only add at the end. Never change the pastures' places.
- Build: `python3 build.py` makes `Knit_a_Mountain.html`; then `python3 tester.py` makes `Knit_a_Mountain_test.html` with jump-ahead buttons in the menu and its own save.

| File | What it holds |
|---|---|
| `src/base.js` | small maths helpers |
| `src/rules.js` | the whole game without pictures: land, sheep, wool, knitting, prices, dogs, orders, goals, saves, the walk at the end |
| `src/gl.js` | the picture engine (from Follow Me, Bees). Own parts: snow that melts with `wild` (material 8), knitting drawn stitch by stitch (material 20: colours in `ga`, `gb`, rows shown in `gb.w`), old rock (21), ice, northern lights. A glow of -1 in `GL.put` lays snow on a thing |
| `src/models.js` | every model, made by code |
| `src/people.js`, `src/folk.js` | the chunky people, copied from `drafts/toy-people/src/`: change them there first, then copy both into every game that has them |
| `src/view.js` | camera, light, people, sheep, machines. `giant()` draws him; his clothes use the same joints |
| `src/ui.js`, `style.css`, `index.src.html` | words, buttons, the wardrobe (colours and patterns), the loop |
| `src/audio.js` | all sounds and four tunes |

Ten picture features: shapes made by code, instancing, PBR materials, mirrored ice, limbs that bend by themselves (people, dogs, eight needle legs, the giant), particles, light through wool and ears, light shafts, blur on fast things, ACES colours.

Tests (each under a minute; run two or three at once):
- `SEED=11 node bot.js 1` plays it all: about 2 h 15 for a careful player, `.7` is a casual one (2 h 30). Run it after any price change.
- `node real.js phone` (also phone2 to phone5, small2 to 4, sideways2 to 4, computer2, computer3, ending, mash, saves) uses real taps.
- `node testcopy.js 1` and `2` press the test buttons. `node perf.js` measures. `node shot.js` takes pictures.

Fonts: Grandstander and Andika, both under the SIL Open Font License.

# Dust Off a Dinosaur (draft, not in the store)

Made on 1 Jan 2027 (the dinosaur idea from the "games like Sawdust Creek" list; then "keep making games along those lines, but keep them unique", with ten graphics features). Sweep the sand off a dig and little fossils fill your sack while big bones come to light. Carry the bones to the museum garden and stand them up; visitors pay to see them. Twelve digs up a red canyon, twelve dinosaurs of eight bones each, 24 stone eggs. Brush bike, bone truck, Big Snoot (an elephant vacuum with a trunk that reaches) and the Puffalo (a flying buffalo balloon that blows sand away). Meerkats dig for you. At the end you ring the moon gong, Old Tall Tom wakes up, and you lead a parade of skeletons down the canyon by lantern light; then the next canyon (Rust, Rose, Starlight, Honey).

About 2 h of perfect play, 2 h 15 for a casual player (`SEED=11 node bot.js 1`; `.7` is casual).

| File | What it is |
|---|---|
| `src/base.js` | maths, the mesh builder |
| `src/dino.js` | the twelve dinosaurs: facts, joints, every bone's place, how they lie in the ground (`LAID`) |
| `src/rules.js` | all the rules and numbers, no drawing, so a bot can play it |
| `src/gl.js` | the picture engine from Follow Me, Bees, plus loose sand (17), bone (18), canyon rock (8), stone bridges that fade when you go under (19) and grains that spray, get sucked up or blown away |
| `src/models.js` | every model, built from code |
| `src/people.js`, `src/folk.js` | the chunky people, copied from `drafts/toy-people/src/`: change them there first, then copy both into every game that has them |
| `src/view.js` | camera, light, people, walking skeletons (`walker`), the parade |
| `src/ui.js`, `src/style.css`, `index.src.html` | buttons, cards, menu, saving |
| `src/audio.js`, `src/taps.js` | sounds and four tunes; taps that never get lost |

`python3 build.py` makes `Dust_Off_a_Dinosaur.html`, one file. `python3 tester.py` (after it) makes the unlocked test copy.

## Keep in mind
- Save key `dust-off-a-dinosaur-save-v1`: keep old saves working. Never change the order of `PIECE`, `DINO`, `KIND`, `VEH`, `TOWN`, `NPC` or `FINDS`.
- Dinosaur facts and how to say the names are in `dino.js`. Check any change against a real source.
- Nothing is lost for good and nothing is to buy. Bones left in a parked machine hop to the next one you get into.
- After any price change run the bot.

## Tests
`node real.js phone`, `phone2`, `phone3`, `phone4`, then the same for `small`, `sideways`, `computer` (1, 2, 3), and `ending,mash,saves`. Two or three at a time. `node testcopy.js 1` and `2` press every jump-ahead button. `node perf.js` times a frame. `PIC=0..2 node shot.js outdir 390 800 'name|js'` takes pictures.

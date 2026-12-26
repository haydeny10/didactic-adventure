# Giant at the Gate (private draft)

A reading-people game with a town round it. Giants stroll in through the gate and will not say what is wrong: look at the face, hands, middle and feet, work out the wish and its two details, then the town makes the present and carts it in. Too slow and the giant sits down on something. 24 days, 10 giants, 7 kinds of wish, thank-you favours, a finale with Queen Magna.

Build: `bash chk.sh` (builds `Giant_at_the_Gate.html`, checks for repeated names). Work copy: /home/claude/giant. Save key: `giant-gate-save-v1`.

- `town.js` all the rules, no drawing: `WISH` (with every clue), `GIANTS`, `BLD`, `PLOT`, `FAVOUR`, `OPEN`/`NEEDS` by day, `pairOn` (days with two visitors). Every wish must have a set of clues no other wish has: `bot.js` checks this.
- `giant.js` the giants (joints, faces, hats, clue props), presents and buildings. `land.js` the valley. `game.js` picture, camera, folk, what the giant does. `ui.js` cards, first lesson, touch.
- A tap on the town must not press the card it opens: `downOn` in `ui.js` stops that.

Tests: `node bot.js` plays all 24 days (about 32 minutes; careful player gets every star); `real.js 390 844` and `real.js 844 390` (real taps); `live.js file`; `shot.js` pictures.

# Sawdust Creek

An idle walk-around wood chopping game in 3D. Walk into the forest, trees are chopped by themselves, logs stack on your back, carry them to the mill, collect the pay, upgrade. Nine forests, a quad and trailer, a log truck, a harvester that cuts as you drive, a helicopter that cuts from the air, a crew of eight, a workshop, orders from townsfolk (every third brings a free upgrade), 27 lost things, a town of twelve buildings, and a treehouse at the end. Then a new valley in the next season (autumn, winter, spring) with better pay.

- `python3 build.py` makes `Sawdust_Creek.html` (one file). `python3 tester.py` after it makes `Sawdust_Creek_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `sawdust-creek-save-v1`. Keep old saves working.

## Files (`src/`)
- `rules.js`: all the prices, forests, machines, crew, goals and saving. No drawing, so the bot can play it.
- `gl.js` draws (light, shadows, ground, sky). `models.js` holds every model. `view.js` is the camera, people, dog, flying logs and sawdust. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` (careful player) or `node bot.js .6` (casual) plays to the end and lists the minutes: about 3 h 25 for a careful player. `node bot.js .8 2` is a second valley.
- `node real.js [phone,small,sideways,computer]` real fingers: chop, sell, buy, gate, drive, menus, saves, damaged saves, every sound and tune, random mashing. Pictures 0, 1 and 2.
- `node oldsave.js old/rules.js` loads saves made by an older version.
- `node testcopy.js` presses every jump-ahead button.
- `node shot.js outdir W H 'name|js'` takes pictures.

## Rules
- Nothing can be lost or failed, nothing to buy. Trees always grow back. The great tree is never cut.
- Away pay is half speed, up to 8 hours, and needs a crew.

## Found by the owner on his iPhone (1 Jan 2027)
- Money labels once shared the class name `pop` with the full-screen cards, so each one laid a dark sheet over the game. Labels are `.lab.mon` now; `real.js` checks that no label can cover the screen.
- Trees in front of the player turn to glass (`melt` in `gl.js`, a real see-through pass) instead of breaking into dots. Mark a new tree model with `.melt = 1`.
- After "Stay here a while", the "Next valley" pad by the treehouse asks again (`nextPad` in `ui.js`).

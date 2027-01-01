# Sawdust Creek

An idle walk-around wood chopping game in 3D. Walk into the forest, trees are chopped by themselves, logs stack on your back, carry them to the mill, collect the pay, upgrade. Six forests, a quad and trailer, a log truck, a harvester that cuts as you drive, a crew of eight, a town of eight buildings, and a treehouse at the end. Then a new valley in the next season (autumn, winter, spring) with better pay.

- `python3 build.py` makes `Sawdust_Creek.html` (one file). `python3 tester.py` after it makes `Sawdust_Creek_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `sawdust-creek-save-v1`. Keep old saves working.

## Files (`src/`)
- `rules.js`: all the prices, forests, machines, crew, goals and saving. No drawing, so the bot can play it.
- `gl.js` draws (light, shadows, ground, sky). `models.js` holds every model. `view.js` is the camera, people, dog, flying logs and sawdust. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` (careful player) or `node bot.js .6` (casual) plays to the end and lists the minutes: about 2 h 35 and 2 h 55. `node bot.js .8 2` is a second valley.
- `node real.js [phone,small,sideways,computer]` real fingers: chop, sell, buy, gate, drive, menus, saves, damaged saves, every sound and tune, random mashing. Pictures 0, 1 and 2.
- `node testcopy.js` presses every jump-ahead button.
- `node shot.js outdir W H 'name|js'` takes pictures.

## Rules
- Nothing can be lost or failed, nothing to buy. Trees always grow back. The great tree is never cut.
- Away pay is half speed, up to 8 hours, and needs a crew.

# Big jobs: one enormous job, silly little tools, then upgrades (drafts, NOT in the store yet)
Asked for on 26 Dec 2026 after the mowing game: more games like that. Built: Drain the Lake, Mud Clean Up, Put Out the Sun, Destroy the World, Eat the Giant Cake, Clean Up the Ocean. Private until the owner says yes.
- `kit/` is shared: `gl.js` engine (patched at build by `looks.py`, `pad.py`, `kit.py`), `job.js` (shop, upgrades, saving, menus, thumbs, looks), `land.js` (a piece of land), `aim.js`, models, sound, `page.html`, styles.
- Each game folder has `game.py` (title, colours, shader changes, file list) and its own files. The game fills in `JOB`: see any of the three. `python3 build.py lake` (or `mud`, `sun`) makes one HTML file.
- Tests: `node bot_lake.js`, `bot_mud.js`, `bot_sun.js`, `bot_world.js`, `bot_cake.js`, `bot_ocean.js` play a whole game and list the minutes to each upgrade. `node tap.js Page.html key '{...}'` uses real thumbs, saves, damaged saves, mashing and the ending. `node shot.js Page.html '["js",...]'` takes pictures to /tmp/st/p.png (make /tmp/st first). `node tri.js Page.html "begin()"` counts triangles.
- Saves: `drain-the-lake-v1`, `mud-clean-up-v1`, `put-out-the-sun-v1`, `destroy-the-world-v1`, `eat-the-cake-v1`, `clean-the-ocean-v1`. Once he has played, never move the hollows (`HOL`), change the town layout, or change grid sizes.
- Running joke: each job turns out to have had an easy way all along (the plug, the switch).
- Ideas he was given and has not had built: Fill the Lake, Dig to the Other Side, Melt the Iceberg, Green the Desert, Pop a Billion Bubbles, Flatten the Mountain, Vacuum the Giant's House, Paint the Whole City, Light Up the Night.

- Cake: the cake is the green channel of the map (25 m = 255); the sides crumble so you never end up down a slot. Ocean: one piece of rubbish per map square, drawn from `IT` each frame (`GL.items`); the water shader blurs the same map to know how dirty it is.

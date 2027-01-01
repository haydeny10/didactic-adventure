# Pelican Jetty

A 3D fishing harbour game for one finger. Scoop sprats in the shallows, sell them on the jetty, buy a rowing boat and trail a net of orange floats behind you: row a ring round a school and the whole lot hops aboard. Eight waters in a row (Sandy Shallows to Star Water), each hidden in sea fog until you light its beacon, each with three fish, an island to build on, two sea friends tangled in rope and one giant to wrestle, photograph and let go. Four boats, a fleet of eight skippers, a jetty kitchen, orders with presents, golden schools. At the end you ring a bell and meet Burble, a friendly sea monster you can ride through hoops. Then the next bay (mango sunset, lagoon green, moonlight) with better pay. Bill the pelican comes along.

- `python3 build.py` makes `Pelican_Jetty.html` (one file). `python3 tester.py` after it makes `Pelican_Jetty_test.html` with jump-ahead buttons in the menu and its own save.
- Save key `pelican-jetty-save-v1`. Keep old saves working. Only add at the end of `KIND`, `FISH`, `VEH`, `TOWN`, `FINDS`, `BIGS`, `GOALS`.

## Files (`src/`)
- `rules.js`: the bay, fish, net, boats, giants, fleet, monster ride, prices, goals and saving. No drawing, so the bot can play it. `bedY(x, z)` is the height of sand, sea bed and hills.
- `gl.js` draws. There is no water shape: anything below height 0 is painted as if seen through the sea (`wet`), in the colour of its water, so hulls, posts and beaches get their own foam line.
- `models.js` holds every model (`FI` is the 24 fish). `view.js` is the camera, people, net, fish, day and night, and the ride. `ui.js` is the words, buttons, fingers and loop. `audio.js` makes every sound and four island tunes. `taps.js` makes quick taps work.

## Tests
- `node bot.js 1` plays to the end: about 2 h 40 for a careful player, a bit over 3 h for a casual one.
- `node real.js phone` (also `ending`, `mash`, `saves`, `small`, `sideways`, `computer`), two at a time: real fingers, a real ring round a school, a real wrestle with a giant.
- `node testcopy.js` presses every jump-ahead button. `node shot.js outdir W H 'name|js'` takes pictures (`rich(water,{...})` sets a bay up, `boat(i,x,z)` puts you in a boat).

## Rules
- Nothing can be lost or failed, nothing to buy, no fish is shown hurt. A giant that slips away is still out there.
- Away pay is half speed, up to 8 hours, and needs a skipper.

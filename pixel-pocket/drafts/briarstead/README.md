# Briarstead (draft, not in the store)

A realistic 3D village game made for a computer with a mouse and keys (a phone works, with a lighter picture). Roam a forest valley, chop, mine, hunt and gather, build an old-fashioned village anywhere, win over nine villages by helping them, and raise a castle. You tame a wild horse, make a saddle and ride; people answer back, like presents, come along and follow orders; a notice board has eleven kinds of job; horse carts and coaches travel the tracks. No fighting, no sneaking, nothing to buy.

## Files
- `src/core.js` the picture: light, shadows, sky haze, water, sharpening; `rig.js` people and animals that move; `land.js` the valley and where every tree stands; `plant.js` trees and grass; `world.js` ground, forest, time of day; `build.js` every building; `rules.js` all numbers and rules, with no drawing; `town.js` buildings in the world, townsfolk, villages, animals, sparks; `audio.js` all sound and three tunes; `main.js` the game you play; `more.js` carts and coaches, people who come along, jobs out in the world, fishing, dancing, the People and Jobs windows; `talk.js` every conversation; `rain.js` weather; `build2.js` the newer buildings, landmarks, wagons and saddles; `style.css` menus; `taps.js` shared tap helper; `view.js`, `look.js` picture tests.
- `art/` the painted surfaces (`tex/`), people (`fig/`) and animals (`beast/`), already made. `python3 art/human.py DATA art/fig [names]` remakes people (`DATA` is `package/assets` of the npm package `ara3d-data`), `python3 art/beasts.py art/beast [names]` animals. Cloth painted plain grey is dyed in the game, yellow is a headscarf.
- `python3 build.py DL` makes `Briarstead.html`. `DL` is a folder with the npm packages `three` 0.188.0 (`three/`), `esbuild` (`esbuild/`) and `@esbuild/linux-x64` (`_esbuild_linux-x64/`), each unpacked with its `package/` folder inside.
- `python3 tester.py` afterwards makes `Briarstead_test.html`: own save, jump-ahead buttons in the menu. `fulltown.js` is the town plan it uses.

## Tests
- `node bot.js` plays the whole story without a picture (47 goals, about 3 h 40 of perfect play). Run it after any price change.
- `node real.js 1`, `2`, `3`, `4`: real keys and mouse, every village and sound, every test button, a phone. Each takes about a minute, and they can run at the same time.
- `node tour.js 1`, `2`, `3`, `4`: walks through jobs, people and orders, carts and shops, horse, fishing and weather by itself.
- Open with `#q=0`, `1` or `2` to force a picture quality. Check all three.

## Keep
- Save key `briarstead-save-v1`. Never change the land's seed, the order trees, rocks, bushes and chests are made in, or the village order: saves use their numbers. Villages are saved by id, buildings by name. The land grew from 640 to 960 m on 1 Jan 2027; old saves still load (`fix` in `rules.js`).
- Hunted animals puff into food and hides. Nothing dies on screen, no blood.

## Where things come from
three.js (MIT), tree shapes from ez-tree (MIT), people shaped from MakeHuman data (CC0, by way of ara3d-data), fonts Almendra SC and Gentium Book Plus (Open Font License). Surfaces, buildings, animals, land, sounds and tunes were made for this game.

# Toy People (character template)

The chunky, big-headed people from Sawdust Creek to Puddle to Jungle, rebuilt for the newer picture engine (the one that started with Follow Me, Bees). The owner prefers these to slimmer people, so **use them for the people in new 3D games**. Follow Me Bees, Dust Off a Dinosaur and Knit a Mountain were changed over to them on 1 Jan 2027.

`src/people.js` is the template. It holds 12 ready-made people (`TOY.CAST`), 15 hats, 8 hair styles, 6 outfits, 11 moves and 7 faces.

To use it in a game:
1. Copy `src/people.js` into the game's `src/` and load it after `gl.js` and the shape helpers at the top of `models.js` (`src/shapes.js` here is that top part on its own).
2. Call `buildToy()` once, where the game builds its other models.
3. Get colours with `TOY.look(TOY.CAST[0])`, `TOY.look(TOY.pick(7))` (a stranger, always the same for the same number) or `TOY.look({...})`.
4. Draw with `toy(place, colours, { walk, ph, t, pose, face })`. It hands back both hands, the head and the body, so tools and baskets can be held.

For a game where you walk about, also copy `src/folk.js` (load it before `view.js`) and call `person(o, c, q, dt, k)`: feet that stay planted, seats, handlebars, baskets, and lighter parts for people far away. The three games above use it.

- `toy` can also be told where the hands and feet go: `hands: [left, right]`, `feet: [left, right]` (places in the world, or null), and `lean`.
- `lo: 1` draws with about a third of the triangles.
- `TOY.pick(i, { hats, necks, tops })` keeps strangers to clothes that suit the place.
- A game's own hat: put `hat_name` and `hat_name2` (the part in the second colour) in `TOY.M` before `buildToy()`. See `HATS_` in the bees and dinosaur `models.js`.
- Their heads are big and their arms short: check roofs, counters, awnings and handlebars.

They stand on y = 0, face +z and are about 1.9 tall. One person is about 11,000 triangles, so draw far-off crowds sparingly on light graphics.

The page lets the owner dress someone up and press **Copy recipe**. What they paste is a plain description: give it to `TOY.look`.

- `python3 build.py` makes `Toy_People.html`. `src/page.js` is only the page, not needed in games.
- `node real.js` and `node real.js 1100 700` press everything for real. `node shot.js` takes pictures.
- Fonts: Grandstander and Andika, both under the SIL Open Font License.
- The page on Claude needs its `downloads` permission (already set) for Save picture.

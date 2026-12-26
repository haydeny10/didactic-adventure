# Kookaburra Mowing Co (draft, not in the store)
First-person 3D mowing. Own WebGL 2 engine, no libraries, one file.
- `gl.js` engine and shaders (grass is worked out per square, height and stripes come from a 384x384 map), `models.js` shapes, `gardens.js` the eight gardens, `audio.js`, `game.js` rules and controls, `index.src.html`, `style.css`, `pics/` job pictures (`picjs.sh` packs them).
- `python3 build.py` makes `Kookaburra_Mowing.html`. Save key `kookaburra-mowing-v1`.
- Tests: `node touch.js` (real taps), `node monkey.js` (random play in every garden), `node reach.js` (every blade can be reached), `node shot.js '["js"]'` (pictures; `job("villa","rider")` opens a garden).

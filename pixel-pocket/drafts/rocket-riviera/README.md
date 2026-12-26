# Rocket Riviera (draft, 3D rocket builder)
Same engine, houses, people and town as Solmarea (`../solmarea/`), turned into a rocket builder. `python3 build.py` makes `Rocket_Riviera.html`, one file.
- Copied from Solmarea: `grid.js`, `town.js`, `data.js` (looks), `life.js`, `audio.js`, `gfx.js` (with things that can tilt, `RK`, and outer space, `SPACE`), `things.js` (picture maker).
- `parts.js`: every rocket piece, how it is drawn, and the flight maths (`flyStep`, `guess`). `withCell` borrows one square plot so rooms are the town's own houses. `places.js`: ten places, crew, upgrades, words. `game.js`: building, countdown, flight, landing, saving.
- `real.js` (26 Dec 2026, his request "look like an actual rocket"): the same pieces drawn as real rocket hardware. This is the normal look; Menu, Rocket style, Houses brings back the house rockets. Colours are `LIV`, saved as `R.k`.
- Save key `rocket-riviera-save-v1`: keep old saves working.
- Tests: `node touch.js` (real taps), `node monkey.js`, `bash econ.sh` (a saver: flights and minutes to each place, about 55 flights without turbo or cans), `node shot.js '["js"]'` (pictures, `ff(n)` skips ahead).

# Solmarea (draft, 3D water city builder)
`python3 build.py` makes `Solmarea.html`, one file, no outside requests, no libraries.
- `grid.js` uneven plots (seeded: never change it, saved towns use plot numbers). `gfx.js` WebGL 2 engine: shadows, sea, reflections, sky, day and night. Material numbers are in its shaders.
- `town.js` turns plots into joined-up buildings. Small bits go in a "fine" mesh that is skipped far away.
- `data.js` numbers (goods, folk, pieces, looks), `story.js` words, goals, levels, voyages, `sim.js` the economy (runs without a screen), `life.js` people, pets, boats, `audio.js` music and sounds, `things.js` menu pictures drawn from the models, `ui.js` the rest.
- Save key `solmarea-save-v1` (story and free towns, plus `-spare`): keep old saves working.
- Tests: `node bot.js 130 8 out.json` (plays the economy: minutes, seconds between moves, saves a town), `node touch.js` (real taps), `W=844 H=390 node monkey.js out.json`, `node shot.js '["js", ...]'` (pictures to /tmp/s0.png; `ff(n)` skips ahead).
- The tests use software drawing, so real phone speed is unknown. The game lowers its own quality when slow (`pace`).

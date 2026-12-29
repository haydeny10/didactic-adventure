/* The canoe race's rules, used by the server and (copied in by drafts/canoe-race/build.py) by every player's page, so all of them work out the same race from the same strokes. */
export const LEN = 1500, SLOW = .55, LIMIT = 80;
export const phase = t => t * .78 + t * t * .0045; // how many times the marker has gone round; it slowly speeds up
export const when = p => (Math.sqrt(.78 * .78 + 4 * .0045 * p) - .78) / (2 * .0045);
export const grade = t => { const f = phase(t) % 1; return f >= .84 && f <= .95 ? 2 : f >= .72 ? 1 : 0; };
/* walk through one canoe's strokes (seconds since the start) up to time t. done = the moment it crossed the line, or 0 */
export function sail(strokes, t) {
  let x = 0, v = 0, at = 0, lap = -1, run = 0, g = -1, done = 0;
  const glide = to => { const go = v * (1 - Math.exp(-SLOW * (to - at))) / SLOW; if (!done && x + go >= LEN) done = at - Math.log(1 - (LEN - x) * SLOW / v) / SLOW; x += go; v *= Math.exp(-SLOW * (to - at)); at = to; };
  for (const s of strokes) { if (s > t) break; glide(s); const n = Math.floor(phase(s)); g = n === lap ? 0 : grade(s); lap = n; run = g === 2 ? run + 1 : 0; if (g) v += g === 2 ? run >= 3 ? 34 : 30 : 22; else v *= .84; }
  glide(t); return { x, v, run, g, done };
}
